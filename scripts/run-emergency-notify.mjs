const { SUPABASE_URL, WATCH_CRON_TOKEN } = process.env;
if (!WATCH_CRON_TOKEN || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL ?? "")) {
  throw new Error("Missing emergency-notify invocation configuration");
}

const response = await fetch(new URL("/functions/v1/emergency-notify", SUPABASE_URL), {
  method: "POST",
  headers: { "x-watch-token": WATCH_CRON_TOKEN },
  redirect: "error",
  signal: AbortSignal.timeout(180_000),
});
if (!response.ok) throw new Error(`emergency-notify HTTP ${response.status}`);
const body = await response.json();
if (body?.ok !== true || !Number.isSafeInteger(body.newItems) || !Number.isSafeInteger(body.sent)
    || !Number.isSafeInteger(body.failed) || !Array.isArray(body.results)
    || body.newItems !== body.results.length) {
  throw new Error("Invalid emergency-notify result");
}
// Push failures are reported in the log but do not fail the ingest
// run: the state ingest already succeeded, and a failed item stays
// visible here for the next patrol instead of reddening every run.
console.log(JSON.stringify({ items: body.items, newItems: body.newItems, sent: body.sent, failed: body.failed }));
