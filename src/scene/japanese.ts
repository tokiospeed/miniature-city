import {
  bamboo,
  fence,
  flowerBed,
  gravel,
  lantern,
  moonBridge,
  pagoda,
  pond,
  ribbon,
  torii,
  windows,
  box,
  curledRoof,
  steps,
} from "../iso/arch";
import { C } from "../iso/palette";
import { block, front, onSlab } from "./layout";
import { build, treeAt } from "./make";
import type { Item } from "./types";

export function japaneseItems(): Item[] {
  const items: Item[] = [];
  const b = block(0, 0);

  items.push(build("japanese", 0.02, onSlab(front(b.x + 16, b.y + 16, b.w - 32, b.d - 32)), gravel(b.x + 18, b.y + 18, b.w - 36, b.d - 150), "ground"));

  // Moss garden in the foreground of the block.
  items.push(build("japanese", 0.08, onSlab(front(b.x + 20, b.y + 140, b.w - 40, 110), 400), [
    ...box({
      x: b.x + 16, y: b.y + 130, z: 0.35, w: b.w - 34, d: 130, h: 0.2,
      left: C.moss, right: C.lawn, top: C.lawn, layer: "foundation",
    }),
  ], "ground"));

  const pondPts: [number, number, number][] = [
    [b.x + 70, b.y + 150, 0.7],
    [b.x + 150, b.y + 140, 0.7],
    [b.x + 190, b.y + 175, 0.7],
    [b.x + 170, b.y + 220, 0.7],
    [b.x + 100, b.y + 230, 0.7],
    [b.x + 60, b.y + 200, 0.7],
  ];
  items.push(build("japanese", 0.12, onSlab(front(b.x + 60, b.y + 140, 130, 90), 1200), pond(pondPts), "ground"));

  items.push(build("japanese", 0.18, front(b.x + 90, b.y + 168, 70, 16), moonBridge(b.x + 96, b.x + 168, b.y + 178, 12, 14), "object"));

  // Pagoda, the vertical accent, set to the back-left.
  items.push(build("japanese", 0.22, front(b.x + 28, b.y + 24, 58, 48), pagoda(b.x + 30, b.y + 26, 54, 5), "object"));

  // Temple hall.
  const tx = b.x + 112;
  const ty = b.y + 34;
  items.push(build("japanese", 0.32, front(tx, ty, 100, 62), temple(tx, ty), "object"));

  items.push(build("japanese", 0.42, front(b.x + 150, b.y + 150, 30, 8), torii(b.x + 148, b.y + 154, 32, 26), "object"));
  items.push(build("japanese", 0.48, front(b.x + 168, b.y + 210, 26, 8), torii(b.x + 170, b.y + 214, 26, 20), "object"));

  items.push(build("japanese", 0.5, front(b.x + 40, b.y + 120), [
    ...lantern(b.x + 48, b.y + 128),
    ...lantern(b.x + 200, b.y + 150),
    ...lantern(b.x + 230, b.y + 210),
    ...lantern(b.x + 80, b.y + 236),
    ...fence(b.x + 24, b.y + 250, 80, "x"),
    ...bamboo(b.x + 24, b.y + 70, 6),
    ...bamboo(b.x + 250, b.y + 40, 4),
    ...flowerBed(b.x + 210, b.y + 120, 6, [C.blossom, C.blossomLite, C.white]),
  ], "object"));

  items.push(build("japanese", 0.16, onSlab(front(b.x + 40, b.y + 250), 700), ribbon([
    [b.x + 200, b.y + 250],
    [b.x + 180, b.y + 210],
    [b.x + 150, b.y + 180],
    [b.x + 130, b.y + 120],
    [b.x + 160, b.y + 80],
  ], 8, C.stoneDark, "foundation"), "ground"));

  const cherries: [number, number, number][] = [
    [b.x + 46, b.y + 168, 1.05],
    [b.x + 58, b.y + 214, 0.9],
    [b.x + 210, b.y + 188, 1.15],
    [b.x + 236, b.y + 150, 0.95],
    [b.x + 250, b.y + 230, 1.1],
    [b.x + 100, b.y + 250, 0.85],
    [b.x + 40, b.y + 110, 1],
    [b.x + 220, b.y + 78, 0.9],
  ];
  for (const [x, y, s] of cherries) {
    items.push(treeAt(x, y, "cherry", "japanese", 0.62, s, x + y));
  }
  items.push(treeAt(b.x + 36, b.y + 48, "pine", "japanese", 0.66, 1.15, 2));
  items.push(treeAt(b.x + 250, b.y + 36, "pine", "japanese", 0.68, 1, 3));

  return items;
}

function temple(x: number, y: number) {
  const w = 96;
  const d = 58;
  const h = 22;
  return [
    ...box({
      x: x - 4, y: y - 3, z: 0, w: w + 8, d: d + 6, h: 5,
      left: C.woodDark, right: C.wood, top: C.woodLite, layer: "foundation", ink: true,
    }),
    ...steps(x + 34, y + d + 3, 28, 14, 4, 0),
    ...box({
      x: x + 4, y: y + 4, z: 5, w: w - 8, d: d - 8, h: h,
      left: C.cream, right: C.white, top: C.wood, layer: "mass", ink: true,
    }),
    // Timber grid.
    ...windows("left", x + 4, y + d - 4, [
      { u: 6, v: 3, w: 14, h: 12, panes: [3, 3] },
      { u: 26, v: 2, w: 18, h: 14, door: true, sill: false },
      { u: 50, v: 3, w: 14, h: 12, panes: [3, 3] },
      { u: 70, v: 3, w: 12, h: 12, panes: [2, 3], glow: true },
    ]),
    ...windows("right", x + w - 4, y + 4, [
      { u: 6, v: 3, w: 12, h: 12, panes: [2, 3] },
      { u: 24, v: 3, w: 12, h: 12, panes: [2, 3], glow: true },
      { u: 42, v: 2, w: 10, h: 14, door: true, sill: false },
    ]),
    // Posts along the veranda.
    ...[8, 30, 52, 74].flatMap((u) => box({
      x: x + u, y: y + d - 2, z: 5, w: 2.2, d: 2.2, h: h,
      left: C.toriiDeep, right: C.torii, top: C.woodDark, layer: "mass",
    })),
    ...curledRoof(x - 6, y - 6, w + 12, d + 10, h + 5, 16, 14, 5, C.tile, C.navyDeep, C.wood),
  ];
}
