import {
  bench,
  box,
  building,
  flowerBed,
  hipRoof,
  lamp,
  ribbon,
  stall,
  suspensionBridge,
  tableSet,
} from "../iso/arch";
import { C } from "../iso/palette";
import { groundEllipse } from "../iso/math";
import { block, front, onSlab } from "./layout";
import { build, treeAt, treeRow } from "./make";
import type { Item } from "./types";

export function entertainmentItems(): Item[] {
  const items: Item[] = [];
  const b = block(2, 0);

  items.push(build("entertainment", 0.04, onSlab(front(b.x + 40, b.y + 80, 220, 160), 80), ribbon([
    [b.x + 40, b.y + 230],
    [b.x + 110, b.y + 180],
    [b.x + 180, b.y + 150],
    [b.x + 140, b.y + 100],
    [b.x + 200, b.y + 60],
  ], 18, "#EFE4D4", "foundation"), "ground"));

  // Radial plaza paving in front of the wheel.
  const plaza = groundEllipse(b.x + 150, b.y + 170, 46);
  items.push(build("entertainment", 0.08, onSlab(front(b.x + 100, b.y + 120, 90, 90)), [
    {
      k: "e",
      cx: plaza.cx,
      cy: plaza.cy,
      rx: plaza.rx,
      ry: plaza.ry,
      fill: "#E8DCCB",
      stroke: C.ink,
      sw: 0,
      so: 0.25,
      layer: "foundation",
    },
  ], "ground"));

  // Ticket hall and cafes kept low and toward the near edge.
  items.push(build("entertainment", 0.18, front(b.x + 24, b.y + 150, 48, 32), building({
    x: b.x + 26, y: b.y + 156, w: 48, d: 30, h: 22,
    left: C.coral, right: "#E7B0A2", floors: 1, door: true, courses: false,
    awning: { color: C.torii, alt: C.cream }, sign: C.torii,
    roof: { type: "hip", rise: 9, color: C.slate, dark: C.navy },
  }), "object"));

  items.push(build("entertainment", 0.24, front(b.x + 180, b.y + 188, 70, 32), building({
    x: b.x + 186, y: b.y + 190, w: 74, d: 32, h: 24,
    left: C.cream, right: C.beige, floors: 2, door: true,
    awning: { color: C.yellow, alt: C.white }, sign: C.coral,
    roof: { type: "gable", rise: 10, along: "x", color: C.terracotta, dark: C.brickDeep },
    courses: false,
  }), "object"));

  items.push(build("entertainment", 0.3, front(b.x + 40, b.y + 40, 36, 28), building({
    x: b.x + 36, y: b.y + 36, w: 40, d: 28, h: 28,
    left: C.navy, right: C.slate, floors: 2, door: true, courses: false,
    roof: { type: "flat", color: C.navyDeep, parapet: C.slate },
  }), "object"));

  // Ferris wheel sits back in the block so the plaza opens in front of it.
  const fx = b.x + 120;
  const fy = b.y + 78;
  const fz = 70;
  items.push({
    kind: "ferris",
    sort: front(fx, fy, 40, 40),
    pass: "object",
    ferris: {
      x: fx + 16,
      y: fy + 10,
      z: fz,
      r: 50,
      district: "entertainment",
      order: 0.34,
      supports: [
        ...box({
          x: fx, y: fy, z: 0, w: 36, d: 28, h: 6,
          left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
        }),
        ...box({
          x: fx + 2, y: fy + 4, z: 0, w: 5, d: 5, h: fz,
          left: C.navyDeep, right: C.slate, top: C.slateLite, layer: "mass", ink: true,
        }),
        ...box({
          x: fx + 28, y: fy + 16, z: 0, w: 5, d: 5, h: fz,
          left: C.navyDeep, right: C.slate, top: C.slateLite, layer: "mass", ink: true,
        }),
        ...box({
          x: fx + 2, y: fy + 6, z: fz - 4, w: 30, d: 8, h: 3,
          left: C.navy, right: C.slateLite, top: C.gold, layer: "roof",
        }),
      ],
    },
  });

  // Carousel on the plaza.
  const cx = b.x + 200;
  const cy = b.y + 150;
  const roof = hipRoof(cx - 16, cy - 14, 32, 26, 16, 12, C.coral, C.toriiDeep, 2, false);
  items.push({
    kind: "carousel",
    sort: front(cx, cy, 20, 20),
    pass: "object",
    carousel: {
      x: cx,
      y: cy,
      r: 16,
      district: "entertainment",
      order: 0.42,
      shapes: [
        ...box({
          x: cx - 18, y: cy - 14, z: 0, w: 36, d: 28, h: 3,
          left: C.woodDark, right: C.wood, top: C.cream, layer: "foundation", ink: true,
        }),
        ...box({
          x: cx - 1.2, y: cy - 1.2, z: 3, w: 2.4, d: 2.4, h: 14,
          left: C.gold, right: C.yellow, top: C.gold, layer: "mass", ink: true,
        }),
        ...roof,
      ],
    },
  });

  // Suspension bridge from the east edge of the fairground to the far pier.
  items.push(build(
    "entertainment",
    0.5,
    front(520, -420, 280, 80) + 500,
    suspensionBridge(540, -400, 790, -360),
    "over",
  ));

  items.push(build("entertainment", 0.56, front(b.x + 90, b.y + 200), [
    ...stall(b.x + 90, b.y + 210, 15, 10, C.yellow),
    ...stall(b.x + 112, b.y + 224, 15, 10, C.sage),
    ...bench(b.x + 160, b.y + 220),
    ...bench(b.x + 40, b.y + 200),
    ...lamp(b.x + 70, b.y + 180, 18),
    ...lamp(b.x + 230, b.y + 160, 18),
    ...lamp(b.x + 150, b.y + 120, 18),
    ...tableSet(b.x + 230, b.y + 200),
    ...tableSet(b.x + 248, b.y + 214),
    ...flowerBed(b.x + 40, b.y + 230, 7, [C.blossom, C.yellow, C.coral]),
  ], "object"));

  items.push(
    ...treeRow(b.x + 30, b.y + 30, b.x + b.w - 30, b.y + 28, 4, "round", "entertainment", 0.64, 0.8),
    treeAt(b.x + 250, b.y + 80, "cherry", "entertainment", 0.68, 0.9, 5),
    treeAt(b.x + 60, b.y + 120, "round", "entertainment", 0.66, 0.85, 6),
    treeAt(800, -330, "round", "entertainment", 0.72, 0.9, 8),
    treeAt(840, -400, "pine", "entertainment", 0.74, 1, 9),
  );

  // A tiny cafe on the far pier.
  items.push(build("entertainment", 0.6, front(790, -430, 36, 24), building({
    x: 792, y: -440, w: 36, d: 24, h: 18,
    left: C.cream, right: C.beige, floors: 1, door: true, courses: false,
    awning: { color: C.sage, alt: C.cream },
    roof: { type: "hip", rise: 8, color: C.slate, dark: C.navy },
  }), "object"));

  return items;
}
