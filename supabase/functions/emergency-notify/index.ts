import { createClient } from "jsr:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import {
  planNotifications,
  type EmergencyItem,
  type NotifyTarget,
} from "./logic.ts";

// Emergency Mode notifications (case #448): after each JMA XML ingest
// run, the ingest workflow invokes this function. It diffs the current
// face (level 5) / band (level 4) items in jma_emergency_current
// against the jma_emergency_notifications ledger and pushes each NEW
// item once to the subscribers whose watch targets it covers, over
// the same web-push base as watch-rain. Invocation is authenticated
// with the same WATCH_CRON_TOKEN as watch-rain.
const VAPID_PUBLIC_KEY = "BBOurfjBkBMea0Hx90WiF83hmif8qv8LI1hFOx6AthWJQhkIWnhnUUZ0LYm7tyYg_3q1Aq3YP6mbJOtKjWA-Nec";

type CurrentRow = {
  category: string;
  area_code: string;
  area_name: string;
  kind_name: string;
  first_report_datetime: string;
};

type TargetRow = {
  id: string;
  owner_id: string;
  label: string | null;
  latitude: number;
  longitude: number;
};

// The target's municipality code comes from the GSI reverse geocoder
// (the same source the water-points lookup uses). A lookup failure
// leaves the code null and the target simply does not match this run
// — a location is never guessed.
async function municipalityCode(lat: number, lon: number): Promise<string | null> {
  try {
    const url = `https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${lat}&lon=${lon}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const json = await response.json() as { results?: { muniCd?: string } };
    const code = json.results?.muniCd;
    return typeof code === "string" && /^\d{5}$/.test(code) ? code : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  const expected = Deno.env.get("WATCH_CRON_TOKEN");
  if (!expected || req.headers.get("x-watch-token") !== expected) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!url || !serviceKey || !vapidPrivateKey) {
    return Response.json({ error: "server_config" }, { status: 500 });
  }
  webpush.setVapidDetails("mailto:emergencyalert@example.com", VAPID_PUBLIC_KEY, vapidPrivateKey);
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });

  const { data: currentRows, error: currentError } = await db
    .from("jma_emergency_current")
    .select("category,area_code,area_name,kind_name,first_report_datetime")
    .is("cancelled_at", null)
    .limit(500);
  if (currentError) return Response.json({ error: "current_query_failed" }, { status: 500 });

  const { data: ledgerRows, error: ledgerError } = await db
    .from("jma_emergency_notifications")
    .select("item_key")
    .limit(1000);
  if (ledgerError) return Response.json({ error: "ledger_query_failed" }, { status: 500 });
  const ledgerKeys = new Set((ledgerRows ?? []).map(row => row.item_key as string));

  const { data: targetRows, error: targetError } = await db
    .from("watch_targets")
    .select("id,owner_id,label,latitude,longitude")
    .eq("enabled", true)
    .eq("notifications_enabled", true)
    .limit(100);
  if (targetError) return Response.json({ error: "target_query_failed" }, { status: 500 });

  const targets: NotifyTarget[] = [];
  for (const row of (targetRows ?? []) as TargetRow[]) {
    targets.push({
      id: row.id,
      ownerId: row.owner_id,
      label: row.label,
      municipalityCode: await municipalityCode(row.latitude, row.longitude),
    });
  }

  const items: EmergencyItem[] = ((currentRows ?? []) as CurrentRow[]).map(row => ({
    category: row.category,
    areaCode: row.area_code,
    areaName: row.area_name,
    kindName: row.kind_name,
    firstReportDatetime: row.first_report_datetime,
  }));

  const plan = planNotifications(items, ledgerKeys, targets);

  const subscriptionsByOwner = new Map<string, Array<{ id: string; endpoint: string; p256dh: string; auth: string }>>();
  async function subscriptionsFor(ownerId: string) {
    const cached = subscriptionsByOwner.get(ownerId);
    if (cached) return cached;
    const { data, error } = await db
      .from("push_subscriptions")
      .select("id,endpoint,p256dh,auth")
      .eq("owner_id", ownerId);
    if (error) throw new Error("SUBSCRIPTION_QUERY_FAILED");
    const subs = data ?? [];
    subscriptionsByOwner.set(ownerId, subs);
    return subs;
  }

  let sent = 0;
  let failed = 0;
  const results: Array<Record<string, unknown>> = [];
  const now = new Date().toISOString();

  // Per new item: send first, then record the item in the ledger. A
  // crash between the two can re-send that one item on the next run;
  // the reverse order could silently lose a life-safety notification,
  // which is the worse failure.
  for (const upsert of plan.ledgerUpserts) {
    const itemSends = plan.sends.filter(send => send.itemKey === upsert.itemKey);
    let itemDelivered = 0;
    for (const send of itemSends) {
      const subs = await subscriptionsFor(send.target.ownerId);
      let delivered = 0;
      for (const sub of subs) {
        const payload = JSON.stringify({
          title: send.title,
          body: send.body,
          url: "/emergency",
          data: { eventType: "EMERGENCY", category: send.item.category, kindName: send.item.kindName },
        });
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
            { timeout: 5000 },
          );
          delivered++;
          sent++;
        } catch (error) {
          failed++;
          const code = Number((error as { statusCode?: number })?.statusCode ?? 0);
          if (code === 404 || code === 410) {
            await db.from("push_subscriptions").delete().eq("id", sub.id);
          }
        }
      }
      if (delivered > 0) {
        itemDelivered += delivered;
        await db.from("notification_deliveries").insert({
          owner_id: send.target.ownerId,
          target_id: send.target.id,
          event_type: "EMERGENCY",
          urgency: "DISASTER",
          title: send.title,
          body: send.body,
          delivered_at: now,
          delivered_count: delivered,
        });
      }
    }
    const { error: insertError } = await db.from("jma_emergency_notifications").insert({
      item_key: upsert.itemKey,
      category: upsert.item.category,
      area_code: upsert.item.areaCode,
      area_name: upsert.item.areaName,
      kind_name: upsert.item.kindName,
      tier: upsert.tier,
      first_seen_at: upsert.item.firstReportDatetime,
      notified_at: itemDelivered > 0 ? now : null,
    });
    if (insertError) console.warn("[emergency-notify] ledger_insert_failed", upsert.itemKey);
    results.push({ itemKey: upsert.itemKey, tier: upsert.tier, targets: itemSends.length, delivered: itemDelivered });
  }

  if (plan.ledgerDeletes.length > 0) {
    const { error: deleteError } = await db
      .from("jma_emergency_notifications")
      .delete()
      .in("item_key", plan.ledgerDeletes);
    if (deleteError) console.warn("[emergency-notify] ledger_delete_failed");
  }

  return Response.json({
    ok: true,
    items: items.length,
    newItems: plan.ledgerUpserts.length,
    sent,
    failed,
    results,
  });
});
