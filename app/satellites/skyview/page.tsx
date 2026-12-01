import type { Metadata } from "next";
import SkyView from "./SkyView";

// Sky viewer (case #416): the satellite layer's "hold it up to the sky"
// page. Sensor overlay (camera + orientation + GPS), not WebXR — see
// SkyView for the approach and its fallbacks.
export const metadata: Metadata = {
  title: "空にかざして見る | さきどり",
  description:
    "スマホを空に向けると、ISSがこれから通る道がカメラの映像に重なって見えます。軌道データ（TLE）からの計算による表示です。",
};

export default function SkyViewPage() {
  return <SkyView />;
}
