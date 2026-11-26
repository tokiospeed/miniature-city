import { building, crosswalk, glassHouse, lamp, pedestrianBridge, tableSet } from "../iso/arch";
import { C } from "../iso/palette";
import { HY, block, front, onSlab } from "./layout";
import { build, treeAt } from "./make";
import type { Item } from "./types";
import { bench, flowerBed, ribbon, stall } from "../iso/arch";

export function commercialItems(): Item[] {
  const items: Item[] = [];
  const b = block(1, 0);

  // Pedestrian court opening toward the south-east, so the facades face us.
  items.push(build("commercial", 0.04, onSlab(front(b.x + 70, b.y + 120, 280, 120)), ribbon([
    [b.x + 80, b.y + 250],
    [b.x + 140, b.y + 200],
    [b.x + 220, b.y + 180],
    [b.x + 300, b.y + 150],
    [b.x + 360, b.y + 120],
  ], 22, C.stoneLite, "foundation"), "ground"));

  // Back-left tower, cream.
  items.push(build("commercial", 0.08, front(b.x + 16, b.y + 16, 70, 58), building({
    x: b.x + 18, y: b.y + 18, w: 68, d: 52, h: 92,
    left: C.cream, right: C.beige, stone: 6, floors: 7, winW: 6.4, winH: 8, gap: 4,
    door: true, quoin: true, flowers: true,
    roof: { type: "flat", color: C.stone, parapet: C.warmGray, pent: true },
    chimneys: 0,
  }), "object"));

  // Brick townhouse.
  items.push(build("commercial", 0.14, front(b.x + 18, b.y + 84, 58, 48), building({
    x: b.x + 20, y: b.y + 86, w: 52, d: 46, h: 64,
    left: C.brickDark, right: C.brick, floors: 5, door: true, arch: true, shutter: C.sageDeep,
    roof: { type: "gable", rise: 16, along: "x", color: C.slate, dark: C.navyDeep },
    chimneys: 2,
  }), "object"));

  // Coral shop at the near end of the west row — fully visible.
  items.push(build("commercial", 0.22, front(b.x + 22, b.y + 150, 56, 40), building({
    x: b.x + 24, y: b.y + 148, w: 58, d: 40, h: 30,
    left: C.coral, right: "#E3A090", floors: 2, door: true, courses: false,
    awning: { color: C.coral, alt: C.cream }, sign: C.brickDeep,
    roof: { type: "hip", rise: 11, color: C.terracotta, dark: C.brickDeep },
    chimneys: 1,
  }), "object"));

  // Glass mid-rise on the north edge.
  items.push(build("commercial", 0.18, front(b.x + 110, b.y + 16, 86, 50), glassHouse(b.x + 112, b.y + 18, 84, 48, 78, 6), "object"));

  // Sage bookshop.
  items.push(build("commercial", 0.26, front(b.x + 210, b.y + 20, 62, 44), building({
    x: b.x + 210, y: b.y + 22, w: 64, d: 44, h: 36,
    left: C.sage, right: "#C2D0B4", floors: 3, door: true, shutter: C.oliveDeep,
    awning: { color: C.olive, alt: C.cream }, sign: C.oliveDeep,
    roof: { type: "gable", rise: 14, along: "y", color: C.oliveDeep, dark: C.sageDeep },
    chimneys: 1,
  }), "object"));

  // Yellow cafe.
  items.push(build("commercial", 0.32, front(b.x + 286, b.y + 28, 50, 40), building({
    x: b.x + 286, y: b.y + 30, w: 50, d: 40, h: 26,
    left: C.yellow, right: "#F0DC9A", floors: 2, door: true, courses: false,
    awning: { color: C.yellowDeep, alt: C.cream }, sign: C.coral,
    roof: { type: "hip", rise: 10, color: C.warmGray, dark: C.stoneDeep },
  }), "object"));

  // Navy narrow tower — skyline accent at the back-right.
  items.push(build("commercial", 0.12, front(b.x + 348, b.y + 14, 40, 46), building({
    x: b.x + 348, y: b.y + 16, w: 40, d: 44, h: 108,
    left: C.navy, right: C.slate, floors: 8, winW: 5.5, winH: 8, gap: 3.2, door: true,
    roof: { type: "flat", color: C.navyDeep, parapet: C.slate, pent: true },
  }), "object"));

  // A second shop closing the court, still set back from the south edge.
  items.push(build("commercial", 0.36, front(b.x + 300, b.y + 90, 70, 36), building({
    x: b.x + 300, y: b.y + 92, w: 72, d: 36, h: 32,
    left: C.beige, right: C.cream, floors: 2, door: true, arch: true,
    awning: { color: C.navy, alt: C.white }, sign: C.navy,
    roof: { type: "mansard", steep: 12, inset: 6, cap: 6, slate: C.slate, dark: C.navyDeep },
  }), "object"));

  // Green pedestrian bridge between the cream tower and the glass house.
  items.push(build(
    "commercial",
    0.48,
    front(b.x + 70, b.y + 36, 50, 10) + 400,
    pedestrianBridge(b.x + 78, b.y + 40, 42, 36, "x"),
    "over",
  ));

  items.push(build("commercial", 0.52, onSlab(front(b.x + 160, HY[1], 40, 20)), [
    crosswalk(b.x + 150, HY[1] - 18, "x", 36, 22),
  ], "ground"));

  items.push(build("commercial", 0.58, front(b.x + 140, b.y + 160), [
    ...tableSet(b.x + 150, b.y + 180),
    ...tableSet(b.x + 170, b.y + 196),
    ...tableSet(b.x + 250, b.y + 170),
    ...tableSet(b.x + 268, b.y + 188),
    ...bench(b.x + 140, b.y + 220),
    ...bench(b.x + 230, b.y + 210),
    ...lamp(b.x + 120, b.y + 200, 18),
    ...lamp(b.x + 200, b.y + 160, 18),
    ...lamp(b.x + 340, b.y + 140, 18),
    ...flowerBed(b.x + 190, b.y + 230, 7, [C.coral, C.yellow, C.sage]),
    ...stall(b.x + 200, b.y + 228, 16, 11, C.coral),
    ...stall(b.x + 330, b.y + 200, 16, 11, C.navy),
  ], "object"));

  items.push(
    treeAt(b.x + 130, b.y + 210, "round", "commercial", 0.66, 0.8, 1),
    treeAt(b.x + 240, b.y + 200, "round", "commercial", 0.68, 0.85, 2),
    treeAt(b.x + 360, b.y + 150, "cherry", "commercial", 0.7, 0.75, 3),
    treeAt(b.x + 100, b.y + 150, "round", "commercial", 0.64, 0.7, 4),
  );

  return items;
}
