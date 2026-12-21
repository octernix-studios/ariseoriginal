/**
 * Size chart shown on /shop. One table per garment type, in centimetres.
 *
 * ⚠️ PLACEHOLDER measurements: typical values for these cuts, NOT the client's. Replace every
 * number with the real garment measurements before checkout goes live.
 */
import type { Size } from "./products";

export type SizeChart = {
  title: string;
  /** How to read the table, e.g. body vs garment measurement. */
  note: string;
  rows: { label: string; values: Partial<Record<Size, string>> }[];
};

export const sizeChartSizes: Size[] = ["S", "M", "L"];

export const sizeCharts: SizeChart[] = [
  {
    title: "Hoodies",
    note: "Garment measurements. Relaxed fit: take your usual size.",
    rows: [
      { label: "Chest", values: { S: "112", M: "118", L: "124" } },
      { label: "Length", values: { S: "68", M: "70", L: "72" } },
    ],
  },
  {
    title: "Waffle henley",
    note: "Garment measurements. Regular fit: take your usual size.",
    rows: [
      { label: "Chest", values: { S: "102", M: "108", L: "114" } },
      { label: "Length", values: { S: "68", M: "70", L: "72" } },
    ],
  },
  {
    title: "Compression",
    note: "Body measurements. Snug, second-skin fit: between sizes, size up.",
    rows: [
      { label: "Chest", values: { S: "86–94", M: "94–102", L: "102–110" } },
      { label: "Waist", values: { S: "70–78", M: "78–86", L: "86–94" } },
    ],
  },
  {
    title: "Joggers",
    note: "Waist is the relaxed elastic, body measurement. Length is the garment, waist to hem.",
    rows: [
      { label: "Waist", values: { S: "72–80", M: "80–88", L: "88–96" } },
      { label: "Length", values: { S: "98", M: "100", L: "102" } },
    ],
  },
];
