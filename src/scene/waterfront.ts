import {
  bench,
  crate,
  flowerBed,
  footBridge,
  lamp,
  pond,
  ribbon,
  rippleEllipse,
  stall,
  tableSet,
  vaultPavilion,
  waterPoly,
} from "../iso/arch";
import { building } from "../iso/arch";
import { C } from "../iso/palette";
import { block, front, onSlab } from "./layout";
import { build, treeAt, treeRow } from "./make";
import type { Item } from "./types";

export function waterfrontItems(): Item[] {
  const items: Item[] = [];
  const east = block(2, 1);
  const quay = block(2, 2);

  // River, drawn beneath the pier and the eastern embankment.
  items.push(build("waterfront", 0.02, -9000, [
    ...waterPoly([
      [648, -640, 0.3],
      [900, -620, 0.3],
      [930, -200, 0.3],
      [910, 280, 0.3],
      [880, 700, 0.3],
      [640, 680, 0.3],
      [636, 200, 0.3],
      [650, -180, 0.3],
    ], true),
    rippleEllipse(760, -80, 28),
    rippleEllipse(800, 160, 22),
    rippleEllipse(740, 360, 18),
    rippleEllipse(820, -360, 16),
  ], "ground"));

  // Canal cut into the waterfront block, opening to the river.
  items.push(build("waterfront", 0.08, front(east.x, 36, 560, 78) + 30, [
    ...pond([
      [360, 28, 0.8],
      [700, 18, 0.8],
      [760, 48, 0.8],
      [720, 108, 0.8],
      [380, 112, 0.8],
      [340, 70, 0.8],
    ]),
    rippleEllipse(520, 68, 16),
    rippleEllipse(640, 60, 12),
  ], "ground"));

  // Quay promenade on the near bank, stopping before the river.
  items.push(build("waterfront", 0.12, onSlab(front(350, 130, 220, 18)), ribbon([
    [360, 136], [460, 144], [555, 136],
  ], 11, C.woodLite, "foundation"), "ground"));

  // The market pavilion — curved green glass.
  items.push(build(
    "waterfront",
    0.16,
    front(300, -170, 150, 64),
    vaultPavilion(300, -138, 148, 30, 28),
    "object",
  ));

  // Restaurants along the canal, low enough that the pavilion roof stays visible behind them.
  items.push(build("waterfront", 0.28, front(312, -48, 52, 36), building({
    x: 312, y: -48, w: 52, d: 34, h: 24,
    left: C.cream, right: C.beige, floors: 2, door: true,
    awning: { color: C.coral, alt: C.cream }, sign: C.coral,
    roof: { type: "hip", rise: 10, color: C.terracotta, dark: C.brickDeep },
    courses: false,
  }), "object"));

  items.push(build("waterfront", 0.34, front(372, -40, 48, 32), building({
    x: 372, y: -40, w: 46, d: 30, h: 20,
    left: C.sage, right: "#A9B99A", floors: 1, door: true, winH: 8,
    awning: { color: C.sageDeep, alt: C.cream }, sign: C.olive,
    roof: { type: "gable", rise: 9, along: "x", color: C.slate, dark: C.navy },
    courses: false, chimneys: 1,
  }), "object"));

  items.push(build("waterfront", 0.4, front(428, -52, 58, 36), building({
    x: 428, y: -52, w: 58, d: 34, h: 28,
    left: C.beige, right: C.cream, floors: 2, door: true,
    awning: { color: C.navy, alt: C.cream }, sign: C.navy,
    roof: { type: "hip", rise: 11, color: C.navy, dark: C.navyDeep },
    courses: true,
  }), "object"));

  // Stalls on the quay.
  const stallColors = [C.coral, C.yellow, C.sage, C.navy, C.blossomDeep];
  stallColors.forEach((color, i) => {
    const x = 360 + i * 28;
    items.push(build("waterfront", 0.46 + i * 0.03, front(x, 126, 16, 10), stall(x, 128, 16, 10, color), "object"));
  });

  items.push(build("waterfront", 0.62, front(470, 20, 12, 90), footBridge(478, 24, 92, "y", 11), "over"));

  // Far pier garden, where the suspension bridge will land.
  items.push(build("entertainment", 0.2, front(748, -470, 120, 170), [
    ...waterPoly([
      [760, -460, 1],
      [870, -450, 1],
      [880, -300, 1],
      [760, -310, 1],
    ]).map((s) => ({ ...s, fill: C.lawn, stroke: C.olive })),
  ], "ground"));

  items.push(build("waterfront", 0.55, front(500, 20), [
    ...lamp(350, 140, 16),
    ...lamp(470, 138, 16),
    ...lamp(590, 132, 16),
    ...lamp(700, 120, 16),
    ...bench(400, 146),
    ...bench(540, 140),
    ...tableSet(340, -8),
    ...tableSet(360, 2),
    ...tableSet(500, -6),
    ...tableSet(516, 4),
    ...flowerBed(330, 150, 7, [C.blossom, C.yellow, C.cream]),
    ...crate(640, 130, 5, 4),
    ...crate(646, 134, 4, 6),
    ...crate(634, 138, 4.5, 3.5),
  ], "object"));

  items.push(
    ...treeRow(330, -20, 500, -8, 4, "round", "waterfront", 0.7, 0.85),
    ...treeRow(360, 150, 680, 156, 5, "round", "waterfront", 0.74, 0.8),
    treeAt(760, -80, "round", "waterfront", 0.78, 1.15, 4),
    treeAt(820, 40, "pine", "waterfront", 0.8, 1.05, 6),
  );

  // Low market sheds on the near quay so the canal still reads behind them.
  items.push(build("waterfront", 0.38, front(quay.x + 20, quay.y + 150, 70, 36), building({
    x: quay.x + 24, y: quay.y + 150, w: 70, d: 40, h: 22,
    left: C.woodDark, right: C.wood, floors: 1, door: true, courses: false,
    awning: { color: C.yellow, alt: C.cream }, sign: C.terracotta,
    roof: { type: "gable", rise: 10, along: "x", color: C.terracotta, dark: C.brickDeep },
  }), "object"));

  items.push(build("waterfront", 0.44, front(quay.x + 110, quay.y + 170, 54, 30), building({
    x: quay.x + 110, y: quay.y + 176, w: 52, d: 30, h: 18,
    left: C.cream, right: C.beige, floors: 1, door: true, courses: false,
    awning: { color: C.coral, alt: C.white }, sign: C.coral,
    roof: { type: "hip", rise: 8, color: C.slate, dark: C.navy },
  }), "object"));

  items.push(build("waterfront", 0.5, front(quay.x + 180, quay.y + 120), [
    ...stall(quay.x + 180, quay.y + 200, 15, 10, C.sage),
    ...stall(quay.x + 210, quay.y + 214, 15, 10, C.navy),
    ...stall(quay.x + 150, quay.y + 230, 15, 10, C.blossomDeep),
    ...crate(quay.x + 250, quay.y + 210, 6, 5),
    ...crate(quay.x + 258, quay.y + 206, 4, 7),
    ...bench(quay.x + 40, quay.y + 250),
    ...lamp(quay.x + 80, quay.y + 240, 15),
    ...lamp(quay.x + 200, quay.y + 250, 15),
  ], "object"));

  items.push(
    ...treeRow(quay.x + 30, quay.y + 40, quay.x + 200, quay.y + 70, 4, "round", "waterfront", 0.72, 0.9),
    treeAt(quay.x + 230, quay.y + 180, "cherry", "waterfront", 0.8, 1, 11),
  );

  return items;
}
