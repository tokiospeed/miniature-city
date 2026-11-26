import { line } from "../iso/math";
import { C } from "../iso/palette";
import { roadMarks } from "../iso/arch";
import { HALF, HY, VX, block, front } from "./layout";
import { build } from "./make";
import type { Item, Shape } from "./types";
import { platform } from "../iso/arch";

const y0 = HY[0] - HALF - 8;
const y1 = HY[3] + HALF + 8;
const x0 = VX[0] - HALF - 8;
const x1 = VX[3] + HALF + 8;

function slab(ix: number, iy: number, top: string, district: Item extends never ? never : "railway" | "streets", order: number): Item {
  const b = block(ix, iy);
  return build(district, order, front(b.x, b.y, b.w, b.d), platform(b.x, b.y, b.w, b.d, top), "ground");
}

export function groundItems(): Item[] {
  const items: Item[] = [];
  // The first floating block.
  items.push(slab(1, 1, C.stone, "railway", 0));

  const pads: [number, number, number][] = [
    [0, 0, 0.02], [1, 0, 0.08], [2, 0, 0.14],
    [0, 1, 0.05], [2, 1, 0.18],
    [0, 2, 0.1], [1, 2, 0.16], [2, 2, 0.22],
  ];
  for (const [ix, iy, order] of pads) {
    items.push(slab(ix, iy, C.ground, "streets", order));
  }

  // Avenues. They lock the floating blocks into one model.
  let r = 0;
  for (const vx of VX) {
    const x = vx - HALF - 1;
    const w = HALF * 2 + 2;
    const d = y1 - y0;
    items.push(build(
      "streets",
      0.28 + r * 0.04,
      front(x, y0, w, d) + 2,
      platform(x, y0, w, d, C.road),
      "ground",
    ));
    items.push(build(
      "streets",
      0.55,
      front(x, y0, w, d) + 3,
      [roadMarks(vx - 6, y0 + 20, vx - 6, y1 - 20)],
      "ground",
    ));
    r += 1;
  }
  r = 0;
  for (const hy of HY) {
    const y = hy - HALF - 1;
    const d = HALF * 2 + 2;
    const w = x1 - x0;
    items.push(build(
      "streets",
      0.36 + r * 0.04,
      front(x0, y, w, d) + 2,
      platform(x0, y, w, d, C.road),
      "ground",
    ));
    items.push(build(
      "streets",
      0.6,
      front(x0, y, w, d) + 3,
      [roadMarks(x0 + 20, hy + 6, x1 - 20, hy + 6)],
      "ground",
    ));
    r += 1;
  }
  return items;
}

export function gridItems(): Item[] {
  const shapes: Shape[] = [];
  for (const x of VX) {
    shapes.push({
      k: "p",
      d: line([x, y0, 0.2], [x, y1, 0.2]),
      fill: "none",
      stroke: C.inkSoft,
      sw: 0,
      layer: "detail",
      wireOnly: true,
      ink: true,
    });
  }
  for (const y of HY) {
    shapes.push({
      k: "p",
      d: line([x0, y, 0.2], [x1, y, 0.2]),
      fill: "none",
      stroke: C.inkSoft,
      sw: 0,
      layer: "detail",
      wireOnly: true,
      ink: true,
    });
  }
  for (let ix = 0; ix < 3; ix++) {
    for (let iy = 0; iy < 3; iy++) {
      const b = block(ix, iy);
      shapes.push({
        k: "p",
        d: line([b.x, b.y, 0], [b.x + b.w, b.y, 0])
          + line([b.x + b.w, b.y, 0], [b.x + b.w, b.y + b.d, 0])
          + line([b.x + b.w, b.y + b.d, 0], [b.x, b.y + b.d, 0])
          + line([b.x, b.y + b.d, 0], [b.x, b.y, 0]),
        fill: "none",
        stroke: C.ink,
        sw: 0,
        layer: "detail",
        wireOnly: true,
        ink: true,
      });
    }
  }
  return [build("grid", 0, -1000, shapes, "ground")];
}
