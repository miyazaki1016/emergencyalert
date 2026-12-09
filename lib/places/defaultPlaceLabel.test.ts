import { describe, expect, it } from "vitest";
import { firstAddressSegment, resolvePlaceLabel } from "./defaultPlaceLabel";

// Issue #469 の実例：鹿児島市田上台の地図ピン登録で表示された住所。
const kagoshimaAddress =
  "田上台四丁目, 田上台, 武・田上, 鹿児島市, 鹿児島県, 892-8677, 日本";
const coordinateDisplay = "緯度 31.57386 / 経度 130.52033";

describe("firstAddressSegment", () => {
  it("住所の先頭要素を返す", () => {
    expect(firstAddressSegment(kagoshimaAddress)).toBe("田上台四丁目");
  });

  it("読点区切りでも先頭要素を返す", () => {
    expect(firstAddressSegment("田上台四丁目、田上台、鹿児島市")).toBe("田上台四丁目");
  });

  it("座標表示は住所として扱わない", () => {
    expect(firstAddressSegment(coordinateDisplay)).toBeNull();
  });

  it("区切りのない連結表記の住所は先頭要素を取り出さない", () => {
    expect(firstAddressSegment("鹿児島県鹿児島市田上台四丁目")).toBeNull();
  });

  it("空の住所は null", () => {
    expect(firstAddressSegment("")).toBeNull();
    expect(firstAddressSegment("   ")).toBeNull();
  });
});

describe("resolvePlaceLabel", () => {
  it("入力した名前がそのまま優先される", () => {
    expect(resolvePlaceLabel(" 自宅 ", kagoshimaAddress, "地図指定地点")).toBe("自宅");
  });

  it("名前が空欄なら住所の先頭が付く", () => {
    expect(resolvePlaceLabel("", kagoshimaAddress, "地図指定地点")).toBe("田上台四丁目");
  });

  it("名前が空白のみでも住所の先頭が付く", () => {
    expect(resolvePlaceLabel("   ", kagoshimaAddress, "地図指定地点")).toBe("田上台四丁目");
  });

  it("住所が取得できない場合は表示名へフォールバックする", () => {
    expect(resolvePlaceLabel("", coordinateDisplay, "地図指定地点")).toBe("地図指定地点");
    expect(resolvePlaceLabel("", coordinateDisplay, "現在地")).toBe("現在地");
  });

  it("住所も表示名もなければ従来表示になる", () => {
    expect(resolvePlaceLabel("", "", "")).toBe("地図指定地点");
  });
});
