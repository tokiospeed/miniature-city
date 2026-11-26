import {
  bandstand,
  bench,
  flowerBed,
  fountain,
  hedge,
  lamp,
  pond,
  ribbon,
} from "../iso/arch";
import { C } from "../iso/palette";
import { block, front, onSlab } from "./layout";
import { build, treeRow, treeAt } from "./make";
import type { Item } from "./types";
import { box } from "../iso/arch";

export function parkItems(): Item[] {
  const items: Item[] = [];
  const west = block(0, 1);
  const south = block(1, 2);
  const sw = block(0, 2);

  // Lawns arrive with the park, over the stone pads.
  for (const b of [west, south, sw]) {
    items.push(build("park", 0.04, onSlab(front(b.x, b.y, b.w, b.d)), [
      ...box({
        x: b.x + 14, y: b.y + 14, z: 0.45, w: b.w - 28, d: b.d - 28, h: 0.2,
        left: "#9AAD88", right: "#B4C6A0", top: "#C3D2AE", layer: "foundation", ink: true,
      }),
    ], "ground"));
  }

  // West park pond.
  items.push(build("park", 0.1, onSlab(front(west.x + 70, west.y + 70, 120, 90), 1100), pond([
    [west.x + 80, west.y + 80, 0.8],
    [west.x + 170, west.y + 70, 0.8],
    [west.x + 200, west.y + 120, 0.8],
    [west.x + 160, west.y + 170, 0.8],
    [west.x + 90, west.y + 160, 0.8],
    [west.x + 60, west.y + 120, 0.8],
  ]), "ground"));

  items.push(build("park", 0.14, onSlab(front(west.x + 24, west.y + 180, 40, 140), 1100), ribbon([
    [west.x + 36, west.y + 48],
    [west.x + 34, west.y + 160],
    [west.x + 40, west.y + 250],
    [west.x + 120, west.y + 300],
    [west.x + 220, west.y + 270],
    [west.x + 250, west.y + 210],
  ], 11, C.stoneLite, "foundation"), "ground"));

  items.push(build("park", 0.2, front(west.x + 150, west.y + 30, 40, 30), fountain(west.x + 200, west.y + 50, 14), "object"));

  // South formal garden.
  items.push(build("park", 0.18, onSlab(front(south.x + 40, south.y + 40), 1100), ribbon([
    [south.x + 30, south.y + 40],
    [south.x + 120, south.y + 80],
    [south.x + 200, south.y + 60],
    [south.x + 300, south.y + 90],
    [south.x + 360, south.y + 160],
    [south.x + 300, south.y + 230],
    [south.x + 160, south.y + 250],
    [south.x + 50, south.y + 200],
  ], 12, C.stone, "foundation"), "ground"));

  items.push(build("park", 0.24, front(south.x + 160, south.y + 120, 30, 30), fountain(south.x + 200, south.y + 150, 18), "object"));
  items.push(build("park", 0.3, front(south.x + 40, south.y + 40, 40, 30), bandstand(south.x + 46, south.y + 48, 40, 30), "object"));

  // SW meadow pond, smaller.
  items.push(build("park", 0.16, onSlab(front(sw.x + 80, sw.y + 80, 80, 60), 1100), pond([
    [sw.x + 90, sw.y + 90, 0.8],
    [sw.x + 160, sw.y + 80, 0.8],
    [sw.x + 180, sw.y + 130, 0.8],
    [sw.x + 120, sw.y + 150, 0.8],
    [sw.x + 70, sw.y + 120, 0.8],
  ]), "ground"));

  const beds: [number, number, string[]][] = [
    [west.x + 40, west.y + 40, [C.blossom, C.yellow, C.cream]],
    [west.x + 230, west.y + 150, [C.coral, C.blossomLite, C.sage]],
    [south.x + 80, south.y + 130, [C.blossom, C.coral, C.yellow]],
    [south.x + 280, south.y + 180, [C.sage, C.blossom, C.cream]],
    [south.x + 150, south.y + 220, [C.yellow, C.coral, C.blossomLite]],
    [sw.x + 40, sw.y + 200, [C.blossom, C.white, C.sage]],
    [sw.x + 200, sw.y + 40, [C.coral, C.yellow, C.lawn]],
  ];
  items.push(build("park", 0.55, front(south.x, south.y + 200), beds.flatMap(([x, y, colors]) => flowerBed(x, y, 8, colors)), "object"));

  items.push(build("park", 0.5, front(west.x + 20, west.y + 200), [
    ...bench(west.x + 70, west.y + 200),
    ...bench(west.x + 150, west.y + 60),
    ...bench(south.x + 120, south.y + 180),
    ...bench(south.x + 250, south.y + 120),
    ...bench(sw.x + 140, sw.y + 170),
    ...lamp(west.x + 50, west.y + 230, 16),
    ...lamp(west.x + 220, west.y + 40, 16),
    ...lamp(south.x + 70, south.y + 70, 16),
    ...lamp(south.x + 300, south.y + 80, 16),
    ...lamp(sw.x + 60, sw.y + 60, 16),
    ...hedge(south.x + 130, south.y + 100, 28, 8, 5),
    ...hedge(south.x + 250, south.y + 150, 8, 26, 5),
    // Picnic blankets.
    ...box({ x: west.x + 210, y: west.y + 200, z: 0.6, w: 12, d: 8, h: 0.3, left: C.coral, right: C.blossom, top: C.coral, layer: "detail" }),
    ...box({ x: sw.x + 160, y: sw.y + 200, z: 0.6, w: 11, d: 8, h: 0.3, left: C.sage, right: C.lawn, top: C.sage, layer: "detail" }),
    ...box({ x: south.x + 300, y: south.y + 210, z: 0.6, w: 10, d: 7, h: 0.3, left: C.navy, right: C.slate, top: C.navy, layer: "detail" }),
  ], "object"));

  // Allées of pink trees — the park's signature.
  items.push(
    ...treeRow(west.x + 36, west.y + 36, west.x + 36, west.y + west.d - 30, 6, "cherry", "park", 0.58, 1),
    ...treeRow(west.x + west.w - 36, west.y + 40, west.x + west.w - 36, west.y + west.d - 36, 5, "round", "park", 0.6, 0.95),
    ...treeRow(south.x + 30, south.y + 36, south.x + south.w - 30, south.y + 36, 6, "cherry", "park", 0.62, 0.9),
    ...treeRow(south.x + 40, south.y + south.d - 36, south.x + south.w - 40, south.y + south.d - 36, 5, "cherry", "park", 0.64, 1.05),
    ...treeRow(sw.x + 30, sw.y + 40, sw.x + sw.w - 30, sw.y + 50, 4, "round", "park", 0.6, 1),
    ...treeRow(sw.x + 34, sw.y + 80, sw.x + 34, sw.y + sw.d - 30, 5, "cherry", "park", 0.66, 0.95),
    treeAt(west.x + 120, west.y + 120, "pine", "park", 0.7, 1.1, 7),
    treeAt(west.x + 90, west.y + 250, "round", "park", 0.68, 0.9, 2),
    treeAt(west.x + 230, west.y + 240, "cherry", "park", 0.7, 0.85, 4),
    treeAt(south.x + 90, south.y + 180, "cherry", "park", 0.7, 0.9, 6),
    treeAt(sw.x + 210, sw.y + 70, "round", "park", 0.68, 0.95, 8),
    treeAt(sw.x + 80, sw.y + 230, "cherry", "park", 0.72, 1, 10),
  );

  return items;
}
