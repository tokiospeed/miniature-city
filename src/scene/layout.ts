/** Road half-width and the avenue centerlines that hold the city together. */
export const HALF = 28;

export const VX = [-600, -250, 250, 600] as const;
export const HY = [-560, -220, 220, 580] as const;

export interface Block {
  x: number;
  y: number;
  w: number;
  d: number;
}

/** ix, iy in 0..2 — west to east, north to south. */
export function block(ix: number, iy: number): Block {
  const x = VX[ix] + HALF;
  const x2 = VX[ix + 1] - HALF;
  const y = HY[iy] + HALF;
  const y2 = HY[iy + 1] - HALF;
  return { x, y, w: x2 - x, d: y2 - y };
}

export function front(x: number, y: number, w = 0, d = 0) {
  return x + w + y + d;
}

/** Ground drawings that must paint after the stone pads and the avenues. */
export function onSlab(sort: number, lift = 0) {
  return sort + 2200 + lift;
}
