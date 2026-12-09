// Pure decision logic for Emergency Mode notifications (case #448).
//
// When a disaster-level JMA item newly appears at the face (level 5)
// or band (level 4) tier and covers one of the user's watch targets,
// it is pushed once through the existing MY web-push base. Layer
// (level 3) items never notify. The tier classification mirrors
// `tierFor` in lib/weather/jmaXml/jmaEmergency.ts — keep the two in
// step; the display and the notification must never disagree about
// what level an item is.

export type EmergencyTier = "face" | "band" | "layer";

export type EmergencyItem = {
  category: string;
  areaCode: string;
  areaName: string;
  kindName: string;
  firstReportDatetime: string;
};

export type NotifyTarget = {
  id: string;
  ownerId: string;
  label: string | null;
  municipalityCode: string | null;
};

export type PlannedSend = {
  itemKey: string;
  item: EmergencyItem;
  tier: "face" | "band";
  target: NotifyTarget;
  title: string;
  body: string;
};

export type LedgerUpsert = {
  itemKey: string;
  item: EmergencyItem;
  tier: "face" | "band";
};

export type NotifyPlan = {
  sends: PlannedSend[];
  ledgerUpserts: LedgerUpsert[];
  ledgerDeletes: string[];
};

const FULLWIDTH_DIGITS = "１２３４５";

// The alert level a kind name carries as its レベルN prefix, or
// null when the name carries none. Mirrors `levelOfKindName` in
// lib/weather/jmaXml/jmaEmergency.ts.
export function levelOfKindName(kindName: string): number | null {
  const match = kindName.match(/レベル([1-5１-５])/);
  if (!match) return null;
  const digit = match[1];
  return digit >= "1" && digit <= "5" ? Number(digit) : FULLWIDTH_DIGITS.indexOf(digit) + 1;
}

export function tierFor(category: string, kindName: string): EmergencyTier {
  if (category === "tsunami") return "face";
  if (kindName.endsWith("特別警報")) return "face";
  if (category === "river_flood" && kindName.includes("氾濫発生情報")) return "face";
  const level = levelOfKindName(kindName);
  if (level === 5) return "face";
  if (level === 4) return "band";
  if (level === 3) return "layer";
  if (category === "sediment") return "band";
  if (category === "river_flood" && kindName.includes("氾濫危険情報")) return "band";
  if (category === "senjo_forecast") return "band";
  if (category === "snow_flash") return "band";
  return "layer";
}

export function itemKey(item: EmergencyItem): string {
  return `${item.category}|${item.areaCode}|${item.kindName}`;
}

// v1 target matching. The rule per category uses only codes whose
// meaning is established from real telegrams:
// - weather / sediment: warning areas are municipality-based, so the
//   first five digits of the area code are the municipality code.
// - senjo_forecast: areas are sub-prefecture zones; no municipality
//   membership table exists in this project, so v1 matches the whole
//   prefecture (first two digits). The message names the zone, so an
//   over-wide match is visible to the reader.
// - river_flood / tsunami: area codes are river-system / coastal-zone
//   codes with no municipality structure, and no official membership
//   table is at hand. v1 does not match them rather than inventing a
//   mapping (the project's data principle: never create data). They
//   still show on the face/band and the /emergency list.
// - snow_flash: the telegram speaks only of the prefecture, and its
//   notification hookup (matching rule and wording) is a separate
//   later step (case #474 Phase 2). Until that step decides, it does
//   not match — like river_flood and tsunami, it still shows on the
//   band and the /emergency list.
export function matchesTarget(item: EmergencyItem, municipalityCode: string | null): boolean {
  if (!municipalityCode) return false;
  if (item.category === "weather" || item.category === "sediment") {
    return item.areaCode.slice(0, 5) === municipalityCode;
  }
  if (item.category === "senjo_forecast") {
    return item.areaCode.slice(0, 2) === municipalityCode.slice(0, 2);
  }
  return false;
}

// The wording is the official issuance, verbatim: the marker carries
// the tier (🚨 face / ⚠️ band, the 2026-12-07 allocation) and the
// body is "<area>に<kind>が発表されました". Nothing is paraphrased.
export function buildMessage(item: EmergencyItem, tier: "face" | "band"): { title: string; body: string } {
  const marker = tier === "face" ? "🚨" : "⚠️";
  return {
    title: `${marker} ${item.kindName}`,
    body: `${item.areaName}に${item.kindName}が発表されました`,
  };
}

// Diff the current face/band items against the notified ledger.
// An item whose key is already in the ledger never sends again while
// it stays in effect (updates and continuations are silent). A key
// that escalates (kind name changes) is a new key and sends. Ledger
// rows whose item has left the current face/band state are deleted,
// so a genuinely new occurrence of the same item notifies again.
export function planNotifications(
  items: EmergencyItem[],
  ledgerKeys: ReadonlySet<string>,
  targets: NotifyTarget[],
): NotifyPlan {
  const sends: PlannedSend[] = [];
  const ledgerUpserts: LedgerUpsert[] = [];
  const activeKeys = new Set<string>();
  for (const item of items) {
    const tier = tierFor(item.category, item.kindName);
    if (tier === "layer") continue;
    const key = itemKey(item);
    activeKeys.add(key);
    if (ledgerKeys.has(key)) continue;
    ledgerUpserts.push({ itemKey: key, item, tier });
    for (const target of targets) {
      if (!matchesTarget(item, target.municipalityCode)) continue;
      const { title, body } = buildMessage(item, tier);
      sends.push({ itemKey: key, item, tier, target, title, body });
    }
  }
  const ledgerDeletes = [...ledgerKeys].filter(key => !activeKeys.has(key));
  return { sends, ledgerUpserts, ledgerDeletes };
}
