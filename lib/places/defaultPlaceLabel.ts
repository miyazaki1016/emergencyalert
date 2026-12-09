/**
 * 見張り地点の登録で、名前が未入力だったときに使うデフォルトの地点名。
 *
 * 所有者の要望（Issue #469）：登録地点名を入れなかったら、表示されている
 * 住所の先頭をデフォルトの名前として付ける。住所が取得できていない場合は
 * 従来の表示名（「地図指定地点」「現在地」など）へフォールバックする。
 */

/**
 * 住所文字列の先頭要素を取り出す。先頭要素を取り出せない場合は null。
 *
 * 住所は逆ジオコーディング（Nominatim の display_name）由来で、
 * 「田上台四丁目, 田上台, 武・田上, 鹿児島市, …」のように区切りのある
 * 連なりを想定する。区切りのない連結表記は先頭要素を切り分けられないため
 * 対象外とし、呼び出し側のフォールバックに委ねる。
 */
export function firstAddressSegment(displayAddress: string): string | null {
  const trimmed = displayAddress.trim();
  if (!trimmed) return null;
  // 住所が取れなかったときの座標表示（「緯度 .. / 経度 ..」）は住所ではない。
  if (trimmed.startsWith("緯度")) return null;
  const head = trimmed.split(/[、,]/)[0]?.trim() ?? "";
  if (!head || head === trimmed) return null;
  return head;
}

/**
 * 登録する地点名を決める。入力があれば入力を優先し、空欄（空白のみを含む）
 * なら住所の先頭要素、それも無ければ表示名を使う。
 */
export function resolvePlaceLabel(
  rawLabel: string,
  displayAddress: string,
  displayName: string,
): string {
  const typed = rawLabel.trim();
  if (typed) return typed;
  const fromAddress = firstAddressSegment(displayAddress);
  if (fromAddress) return fromAddress;
  const name = displayName.trim();
  if (name) return name;
  return "地図指定地点";
}
