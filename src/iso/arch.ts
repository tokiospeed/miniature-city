import { C } from "./palette";
import { groundEllipse, hash, line, poly, pt } from "./math";
import type { Shape } from "../scene/types";

type P3 = [number, number, number];
type Face = "left" | "right";

const INK = C.ink;

function shp(partial: Shape): Shape {
  return partial;
}

export function box(o: {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  left: string;
  right: string;
  top: string;
  layer?: Shape["layer"];
  ink?: boolean;
  op?: number;
}): Shape[] {
  const z = o.z ?? 0;
  const layer = o.layer ?? "mass";
  const x = o.x;
  const y = o.y;
  const w = o.w;
  const d = o.d;
  const h = o.h;
  // Visible faces: max-y (screen left, darker) and max-x (screen right, lighter), plus top.
  const left: P3[] = [
    [x, y + d, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ];
  const right: P3[] = [
    [x + w, y, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x + w, y, z + h],
  ];
  const top: P3[] = [
    [x, y, z + h],
    [x + w, y, z + h],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ];
  const stroke = INK;
  return [
    shp({ k: "p", d: poly(left), fill: o.left, stroke, sw: 0, so: 0.55, layer, ink: o.ink, op: o.op }),
    shp({ k: "p", d: poly(right), fill: o.right, stroke, sw: 0, so: 0.55, layer, ink: o.ink, op: o.op }),
    shp({ k: "p", d: poly(top), fill: o.top, stroke, sw: 0, so: 0.45, layer, ink: o.ink, op: o.op }),
  ];
}

export function platform(x: number, y: number, w: number, d: number, top: string): Shape[] {
  return box({
    x, y, z: -13, w, d, h: 13,
    left: C.stoneDeep,
    right: C.stoneDark,
    top,
    layer: "foundation",
    ink: true,
  });
}

/** Horizontal brick courses on both visible faces, as one hairline path. */
export function courses(x: number, y: number, z: number, w: number, d: number, h: number, step = 3.4): Shape {
  let dstr = "";
  for (let zz = z + step; zz < z + h - 0.8; zz += step) {
    dstr += line([x, y + d, zz], [x + w, y + d, zz]);
    dstr += line([x + w, y, zz], [x + w, y + d, zz]);
  }
  return shp({ k: "p", d: dstr, fill: "none", stroke: INK, sw: 0, so: 0.18, layer: "mass" });
}

export function quoins(x: number, y: number, z: number, w: number, d: number, h: number): Shape[] {
  const out: Shape[] = [];
  const band = 4.2;
  const qh = 3.2;
  for (let zz = z; zz < z + h - 1; zz += qh * 2) {
    out.push(
      ...box({
        x: x - 0.4, y: y + d - 0.3, z: zz, w: band, d: 0.8, h: qh,
        left: C.stoneLite, right: C.stone, top: C.stoneLite, layer: "mass",
      }),
      ...box({
        x: x + w - band + 0.2, y: y + d - 0.3, z: zz, w: band, d: 0.8, h: qh,
        left: C.stoneLite, right: C.stone, top: C.stoneLite, layer: "mass",
      }),
      ...box({
        x: x + w - 0.3, y: y + d - band, z: zz, w: 0.8, d: band, h: qh,
        left: C.stone, right: C.stoneLite, top: C.stoneLite, layer: "mass",
      }),
      ...box({
        x: x + w - 0.3, y, z: zz, w: 0.8, d: band, h: qh,
        left: C.stone, right: C.stoneLite, top: C.stoneLite, layer: "mass",
      }),
    );
  }
  return out;
}

function facePoly(face: Face, u0: number, u1: number, v0: number, v1: number, x: number, y: number, arch = false): P3[] {
  // left face sits on constant y (the max-y wall). u runs along x, v along z.
  if (!arch) {
    if (face === "left") {
      return [
        [x + u0, y, v0],
        [x + u1, y, v0],
        [x + u1, y, v1],
        [x + u0, y, v1],
      ];
    }
    return [
      [x, y + u0, v0],
      [x, y + u1, v0],
      [x, y + u1, v1],
      [x, y + u0, v1],
    ];
  }
  const w = u1 - u0;
  const r = w / 2;
  const cu = (u0 + u1) / 2;
  const pts: P3[] = [];
  const push = (u: number, v: number) => {
    pts.push(face === "left" ? [x + u, y, v] : [x, y + u, v]);
  };
  push(u0, v0);
  push(u1, v0);
  const segs = 7;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI;
    push(cu + Math.cos(a) * r, v1 + Math.sin(a) * r);
  }
  return pts;
}

export interface Win {
  u: number;
  v: number;
  w: number;
  h: number;
  arch?: boolean;
  door?: boolean;
  panes?: [number, number];
  glow?: boolean;
  shutter?: string;
  sill?: boolean;
}

export function windows(face: Face, originX: number, originY: number, wins: Win[]): Shape[] {
  const out: Shape[] = [];
  let munt = "";
  for (const win of wins) {
    const u0 = win.u;
    const u1 = win.u + win.w;
    const v0 = win.v;
    const v1 = win.v + win.h;
    const frame = facePoly(face, u0, u1, v0, v1, originX, originY, win.arch);
    const glass = win.door ? "#4A372F" : win.glow ? "#E7D7B0" : C.glassDeep;
    out.push(shp({
      k: "p",
      d: poly(frame),
      fill: win.door ? "#3E302B" : "#2C3840",
      stroke: INK,
      sw: 0,
      so: 0.7,
      layer: "opening",
    }));
    const inset = 0.7;
    const g = facePoly(
      face,
      u0 + inset,
      u1 - inset,
      v0 + inset,
      v1 - (win.door ? 0.4 : inset),
      originX,
      originY,
      win.arch,
    );
    out.push(shp({
      k: "p",
      d: poly(g),
      fill: glass,
      stroke: "none",
      layer: "opening",
      op: win.glow ? 0.92 : 1,
      fx: win.glow ? "glow" : undefined,
    }));
    if (!win.door) {
      const cols = win.panes?.[0] ?? 2;
      const rows = win.panes?.[1] ?? 2;
      const yFace = face === "left" ? originY : originX;
      for (let c = 1; c < cols; c++) {
        const u = u0 + (win.w * c) / cols;
        const a: P3 = face === "left" ? [originX + u, yFace, v0 + 1] : [yFace, originY + u, v0 + 1];
        const b: P3 = face === "left" ? [originX + u, yFace, v1 - 0.6] : [yFace, originY + u, v1 - 0.6];
        munt += line(a, b);
      }
      for (let r = 1; r < rows; r++) {
        const v = v0 + (win.h * r) / rows;
        const a: P3 = face === "left" ? [originX + u0 + 0.8, yFace, v] : [yFace, originY + u0 + 0.8, v];
        const b: P3 = face === "left" ? [originX + u1 - 0.8, yFace, v] : [yFace, originY + u1 - 0.8, v];
        munt += line(a, b);
      }
    } else {
      const mid = (u0 + u1) / 2;
      const a: P3 = face === "left" ? [originX + mid, originY, v0 + 1] : [originX, originY + mid, v0 + 1];
      const b: P3 = face === "left" ? [originX + mid, originY, v1 - 1] : [originX, originY + mid, v1 - 1];
      munt += line(a, b);
      const rail = v0 + win.h * 0.42;
      const c: P3 = face === "left" ? [originX + u0 + 1, originY, rail] : [originX, originY + u0 + 1, rail];
      const d: P3 = face === "left" ? [originX + u1 - 1, originY, rail] : [originX, originY + u1 - 1, rail];
      munt += line(c, d);
    }
    if (win.sill !== false && !win.door) {
      if (face === "left") {
        out.push(shp({
          k: "p",
          d: poly([
            [originX + u0 - 0.6, originY, v0],
            [originX + u1 + 0.6, originY, v0],
            [originX + u1 + 0.6, originY + 1.5, v0 - 0.2],
            [originX + u0 - 0.6, originY + 1.5, v0 - 0.2],
          ]),
          fill: C.stone,
          stroke: INK,
          sw: 0,
          so: 0.4,
          layer: "opening",
        }));
      } else {
        out.push(shp({
          k: "p",
          d: poly([
            [originX, originY + u0 - 0.6, v0],
            [originX, originY + u1 + 0.6, v0],
            [originX + 1.5, originY + u1 + 0.6, v0 - 0.2],
            [originX + 1.5, originY + u0 - 0.6, v0 - 0.2],
          ]),
          fill: C.stoneLite,
          stroke: INK,
          sw: 0,
          so: 0.4,
          layer: "opening",
        }));
      }
    }
    if (win.shutter) {
      const sw = 1.7;
      if (face === "left") {
        out.push(shp({
          k: "p",
          d: poly(facePoly("left", u0 - sw - 0.3, u0 - 0.3, v0, v1, originX, originY)),
          fill: win.shutter,
          stroke: INK, sw: 0, so: 0.45, layer: "opening",
        }));
        out.push(shp({
          k: "p",
          d: poly(facePoly("left", u1 + 0.3, u1 + sw + 0.3, v0, v1, originX, originY)),
          fill: win.shutter,
          stroke: INK, sw: 0, so: 0.45, layer: "opening",
        }));
      }
    }
  }
  if (munt) {
    out.push(shp({ k: "p", d: munt, fill: "none", stroke: INK, sw: 0, so: 0.55, layer: "opening" }));
  }
  return out;
}

export function hipRoof(
  x: number, y: number, w: number, d: number, z: number, rise: number,
  color: string, dark: string, oh = 2.2, tiles = false,
): Shape[] {
  const x0 = x - oh;
  const y0 = y - oh;
  const x1 = x + w + oh;
  const y1 = y + d + oh;
  const W = x1 - x0;
  const D = y1 - y0;
  const z1 = z + rise;
  const out: Shape[] = [];
  let ridgeA: P3;
  let ridgeB: P3;
  if (W >= D) {
    const inset = D / 2;
    const cy = (y0 + y1) / 2;
    ridgeA = [x0 + inset, cy, z1];
    ridgeB = [x1 - inset, cy, z1];
  } else {
    const inset = W / 2;
    const cx = (x0 + x1) / 2;
    ridgeA = [cx, y0 + inset, z1];
    ridgeB = [cx, y1 - inset, z1];
  }
  const nw: P3 = [x0, y0, z];
  const ne: P3 = [x1, y0, z];
  const se: P3 = [x1, y1, z];
  const sw: P3 = [x0, y1, z];
  const slopes: { pts: P3[]; fill: string }[] = [
    { pts: [nw, ne, ridgeB, ridgeA], fill: color },
    { pts: [ne, se, ridgeB, ridgeA], fill: color },
    { pts: [se, sw, ridgeA, ridgeB], fill: dark },
    { pts: [sw, nw, ridgeA, ridgeB], fill: dark },
  ];
  // Draw far slopes first.
  const order = [0, 3, 1, 2];
  for (const i of order) {
    const s = slopes[i];
    out.push(shp({
      k: "p", d: poly(s.pts), fill: s.fill, stroke: INK, sw: 0, so: 0.55,
      layer: "roof", ink: true,
    }));
  }
  out.push(shp({
    k: "p", d: line(ridgeA, ridgeB), fill: "none", stroke: C.slateLite, sw: 0, so: 0.7, layer: "roof",
  }));
  if (tiles) {
    let t = "";
    for (const frac of [0.28, 0.52, 0.74]) {
      const a: P3 = [
        sw[0] + (ridgeA[0] - sw[0]) * frac,
        sw[1] + (ridgeA[1] - sw[1]) * frac,
        sw[2] + (ridgeA[2] - sw[2]) * frac,
      ];
      const b: P3 = [
        se[0] + (ridgeB[0] - se[0]) * frac,
        se[1] + (ridgeB[1] - se[1]) * frac,
        se[2] + (ridgeB[2] - se[2]) * frac,
      ];
      t += line(a, b);
    }
    out.push(shp({ k: "p", d: t, fill: "none", stroke: INK, sw: 0, so: 0.16, layer: "roof" }));
  }
  return out;
}

export function gableRoof(
  x: number, y: number, w: number, d: number, z: number, rise: number,
  along: "x" | "y", color: string, dark: string, wall: string, oh = 2,
): Shape[] {
  const out: Shape[] = [];
  if (along === "x") {
    const x0 = x - oh, x1 = x + w + oh, y0 = y - oh, y1 = y + d + oh;
    const yc = (y + d / 2);
    const z1 = z + rise;
    const a: P3 = [x0, y0, z];
    const b: P3 = [x1, y0, z];
    const c: P3 = [x1, yc, z1];
    const dpt: P3 = [x0, yc, z1];
    const e: P3 = [x0, y1, z];
    const f: P3 = [x1, y1, z];
    out.push(shp({ k: "p", d: poly([a, b, c, dpt]), fill: color, stroke: INK, sw: 0, so: 0.5, layer: "roof", ink: true }));
    out.push(shp({ k: "p", d: poly([e, f, c, dpt]), fill: dark, stroke: INK, sw: 0, so: 0.5, layer: "roof", ink: true }));
    // Visible gable end on the max-x wall.
    out.push(shp({
      k: "p",
      d: poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d / 2, z1]]),
      fill: wall, stroke: INK, sw: 0, so: 0.55, layer: "roof", ink: true,
    }));
    out.push(shp({ k: "p", d: line(dpt, c), fill: "none", stroke: C.slateLite, sw: 0, so: 0.65, layer: "roof" }));
  } else {
    const x0 = x - oh, x1 = x + w + oh, y0 = y - oh, y1 = y + d + oh;
    const xc = x + w / 2;
    const z1 = z + rise;
    out.push(shp({
      k: "p",
      d: poly([[x0, y0, z], [x0, y1, z], [xc, y1, z1], [xc, y0, z1]]),
      fill: dark, stroke: INK, sw: 0, so: 0.5, layer: "roof", ink: true,
    }));
    out.push(shp({
      k: "p",
      d: poly([[x1, y0, z], [x1, y1, z], [xc, y1, z1], [xc, y0, z1]]),
      fill: color, stroke: INK, sw: 0, so: 0.5, layer: "roof", ink: true,
    }));
    out.push(shp({
      k: "p",
      d: poly([[x, y + d, z], [x + w, y + d, z], [x + w / 2, y + d, z1]]),
      fill: wall, stroke: INK, sw: 0, so: 0.55, layer: "roof", ink: true,
    }));
  }
  return out;
}

export function mansard(
  x: number, y: number, w: number, d: number, z: number,
  steep: number, inset: number, cap: number,
  slate: string, dark: string,
): Shape[] {
  const oh = 2.4;
  const x0 = x - oh, y0 = y - oh, x1 = x + w + oh, y1 = y + d + oh;
  const ix0 = x + inset, iy0 = y + inset, ix1 = x + w - inset, iy1 = y + d - inset;
  const z1 = z + steep;
  const out: Shape[] = [];
  const faces: { pts: P3[]; fill: string }[] = [
    { pts: [[x0, y0, z], [x1, y0, z], [ix1, iy0, z1], [ix0, iy0, z1]], fill: slate },
    { pts: [[x1, y0, z], [x1, y1, z], [ix1, iy1, z1], [ix1, iy0, z1]], fill: slate },
    { pts: [[x0, y1, z], [x1, y1, z], [ix1, iy1, z1], [ix0, iy1, z1]], fill: dark },
    { pts: [[x0, y0, z], [x0, y1, z], [ix0, iy1, z1], [ix0, iy0, z1]], fill: dark },
  ];
  for (const f of [0, 3, 1, 2]) {
    out.push(shp({
      k: "p", d: poly(faces[f].pts), fill: faces[f].fill, stroke: INK, sw: 0, so: 0.5,
      layer: "roof", ink: true,
    }));
  }
  // Slate courses on the two visible steep faces.
  let coursesPath = "";
  for (const frac of [0.22, 0.4, 0.58, 0.76]) {
    const a: P3 = [x0 + (ix0 - x0) * frac, y1 + (iy1 - y1) * frac, z + (z1 - z) * frac];
    const b: P3 = [x1 + (ix1 - x1) * frac, y1 + (iy1 - y1) * frac, z + (z1 - z) * frac];
    coursesPath += line(a, b);
    const c: P3 = [x1 + (ix1 - x1) * frac, y0 + (iy0 - y0) * frac, z + (z1 - z) * frac];
    const dpt: P3 = [x1 + (ix1 - x1) * frac, y1 + (iy1 - y1) * frac, z + (z1 - z) * frac];
    coursesPath += line(c, dpt);
  }
  out.push(shp({ k: "p", d: coursesPath, fill: "none", stroke: C.white, sw: 0, so: 0.14, layer: "roof" }));
  out.push(...hipRoof(ix0, iy0, ix1 - ix0, iy1 - iy0, z1, cap, C.navyDeep, C.navy, 0.4, false));
  return out;
}

export function dormer(x: number, y: number, z: number, w = 11, h = 9): Shape[] {
  const d = 7;
  const out: Shape[] = [];
  out.push(...box({
    x, y, z, w, d, h,
    left: C.cream, right: C.beige, top: C.slate, layer: "roof", ink: true,
  }));
  out.push(...gableRoof(x, y, w, d, z + h, 6, "x", C.slate, C.navyDeep, C.cream, 1.2));
  out.push(...windows("left", x, y + d, [{ u: 2.2, v: 2, w: w - 4.4, h: h - 3.4, arch: true, panes: [2, 2] }]));
  return out;
}

export function chimney(x: number, y: number, z: number, w = 5, d = 4, h = 12): Shape[] {
  const out = box({
    x, y, z, w, d, h,
    left: C.brickDeep, right: C.brick, top: C.stoneDark, layer: "roof", ink: true,
  });
  out.push(...box({
    x: x - 0.6, y: y - 0.5, z: z + h - 1.4, w: w + 1.2, d: d + 1, h: 1.6,
    left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "roof",
  }));
  return out;
}

export function cornice(x: number, y: number, z: number, w: number, d: number): Shape[] {
  return box({
    x: x - 1.8, y: y - 1.6, z, w: w + 3.6, d: d + 3.2, h: 2.4,
    left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "mass", ink: true,
  });
}

export function steps(x: number, yFace: number, width: number, depth: number, count: number, z = 0): Shape[] {
  const out: Shape[] = [];
  const sd = depth / count;
  const sh = 1.35;
  for (let i = 0; i < count; i++) {
    // i = 0 is the lowest step, nearest the camera.
    const yy = yFace + depth - (i + 1) * sd;
    out.push(...box({
      x, y: yy, z: z + i * sh, w: width, d: sd + 0.2, h: sh,
      left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "foundation",
    }));
  }
  return out;
}

export function awning(face: Face, x: number, y: number, z: number, u: number, w: number, depth = 8, a = C.coral, b = C.cream): Shape[] {
  const stripes = 5;
  const out: Shape[] = [];
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const u0 = u + i * sw;
    const u1 = u0 + sw;
    const fill = i % 2 === 0 ? a : b;
    let pts: P3[];
    if (face === "left") {
      pts = [
        [x + u0, y, z],
        [x + u1, y, z],
        [x + u1, y + depth, z - 2.4],
        [x + u0, y + depth, z - 2.4],
      ];
    } else {
      pts = [
        [x, y + u0, z],
        [x, y + u1, z],
        [x + depth, y + u1, z - 2.4],
        [x + depth, y + u0, z - 2.4],
      ];
    }
    out.push(shp({ k: "p", d: poly(pts), fill, stroke: INK, sw: 0, so: 0.4, layer: "detail" }));
  }
  return out;
}

export function signboard(face: Face, x: number, y: number, z: number, u: number, w: number, h: number, fill: string): Shape[] {
  if (face === "left") {
    return box({
      x: x + u, y: y + 0.4, z, w, d: 1.4, h,
      left: fill, right: C.stoneDark, top: fill, layer: "detail", ink: true,
    });
  }
  return box({
    x: x + 0.4, y: y + u, z, w: 1.4, d: w, h,
    left: C.stoneDark, right: fill, top: fill, layer: "detail", ink: true,
  });
}

function rowWins(
  length: number,
  floors: number,
  floorH: number,
  z0: number,
  winW: number,
  winH: number,
  gap: number,
  margin: number,
  arch: boolean,
  skipCenterDoor: boolean,
  doorW: number,
  shutter?: string,
): Win[] {
  const usable = length - margin * 2;
  const count = Math.max(1, Math.floor((usable + gap) / (winW + gap)));
  const total = count * winW + (count - 1) * gap;
  const start = (length - total) / 2;
  const wins: Win[] = [];
  const mid = length / 2;
  for (let f = 0; f < floors; f++) {
    const v = z0 + f * floorH + Math.max(1.5, (floorH - winH) * 0.46);
    for (let i = 0; i < count; i++) {
      const u = start + i * (winW + gap);
      if (skipCenterDoor && f === 0 && u < mid && u + winW > mid) continue;
      const glow = f > 0 && hash(u * 3 + f * 17 + length) > 0.62;
      wins.push({
        u, v, w: winW, h: Math.min(winH, floorH - 3),
        arch: arch && f === 0,
        panes: arch ? [2, 2] : [2, f === floors - 1 ? 2 : 2],
        glow,
        shutter: shutter && f > 0 && i % 2 === 0 ? shutter : undefined,
      });
    }
  }
  if (skipCenterDoor) {
    wins.push({
      u: mid - doorW / 2,
      v: z0,
      w: doorW,
      h: Math.min(floorH - 1.2, 13),
      door: true,
      arch,
      sill: false,
    });
  }
  return wins;
}

export interface Bldg {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  left: string;
  right: string;
  stone?: number;
  floors?: number;
  winW?: number;
  winH?: number;
  gap?: number;
  arch?: boolean;
  front?: Face;
  door?: boolean;
  courses?: boolean;
  quoin?: boolean;
  shutter?: string;
  awning?: { color: string; alt?: string };
  sign?: string;
  flowers?: boolean;
  roof:
    | { type: "hip"; rise: number; color: string; dark: string; oh?: number }
    | { type: "gable"; rise: number; along: "x" | "y"; color: string; dark: string }
    | { type: "flat"; color: string; parapet: string; pent?: boolean }
    | { type: "mansard"; steep: number; inset: number; cap: number; slate: string; dark: string };
  chimneys?: number;
}

export function building(b: Bldg): Shape[] {
  const stone = b.stone ?? 5;
  const out: Shape[] = [];
  out.push(...box({
    x: b.x, y: b.y, z: 0, w: b.w, d: b.d, h: stone,
    left: C.stoneDark, right: C.stone, top: C.stoneLite,
    layer: "foundation", ink: true,
  }));
  out.push(...box({
    x: b.x, y: b.y, z: stone, w: b.w, d: b.d, h: b.h - stone,
    left: b.left, right: b.right, top: b.left,
    layer: "mass", ink: true,
  }));
  if (b.courses !== false) out.push(courses(b.x, b.y, stone, b.w, b.d, b.h - stone));
  if (b.quoin) out.push(...quoins(b.x, b.y, stone, b.w, b.d, b.h - stone));
  out.push(...cornice(b.x, b.y, b.h, b.w, b.d));

  const floors = b.floors ?? Math.max(1, Math.round((b.h - stone) / 13));
  const floorH = (b.h - stone) / floors;
  const front = b.front ?? "left";
  const winW = b.winW ?? 7.2;
  const winH = b.winH ?? Math.min(9.5, floorH * 0.58);
  const length = front === "left" ? b.w : b.d;
  const wins = rowWins(length, floors, floorH, stone, winW, winH, b.gap ?? 5.5, 5, !!b.arch, b.door !== false, 8, b.shutter);
  if (front === "left") out.push(...windows("left", b.x, b.y + b.d, wins));
  else out.push(...windows("right", b.x + b.w, b.y, wins));

  // Side facade, quieter, no door.
  const side = front === "left" ? "right" : "left";
  const sideLen = side === "left" ? b.w : b.d;
  const sideWins = rowWins(sideLen, floors, floorH, stone, Math.min(winW, 6.4), winH, 4.5, 4, !!b.arch, false, 8);
  if (side === "left") out.push(...windows("left", b.x, b.y + b.d, sideWins));
  else out.push(...windows("right", b.x + b.w, b.y, sideWins));

  if (b.awning) {
    const aw = b.awning;
    const u = 6;
    const ww = length - 12;
    const z = stone + floorH - 0.4;
    if (front === "left") out.push(...awning("left", b.x, b.y + b.d, z, u, ww, 9, aw.color, aw.alt ?? C.cream));
    else out.push(...awning("right", b.x + b.w, b.y, z, u, ww, 9, aw.color, aw.alt ?? C.cream));
    if (b.sign) {
      if (front === "left") out.push(...signboard("left", b.x, b.y + b.d, z + 1.5, length * 0.34, length * 0.32, 6, b.sign));
      else out.push(...signboard("right", b.x + b.w, b.y, z + 1.5, length * 0.34, length * 0.32, 6, b.sign));
    }
  }

  if (b.roof.type === "hip") {
    out.push(...hipRoof(b.x, b.y, b.w, b.d, b.h + 2.2, b.roof.rise, b.roof.color, b.roof.dark, b.roof.oh ?? 3, true));
  } else if (b.roof.type === "gable") {
    out.push(...gableRoof(b.x, b.y, b.w, b.d, b.h + 2.2, b.roof.rise, b.roof.along, b.roof.color, b.roof.dark, b.left, 2.6));
  } else if (b.roof.type === "flat") {
    out.push(...box({
      x: b.x - 0.6, y: b.y - 0.6, z: b.h + 2.2, w: b.w + 1.2, d: b.d + 1.2, h: 3.2,
      left: b.roof.parapet, right: b.roof.color, top: b.roof.parapet, layer: "roof", ink: true,
    }));
    out.push(...box({
      x: b.x + 2, y: b.y + 2, z: b.h + 3.2, w: b.w - 4, d: b.d - 4, h: 1.3,
      left: b.roof.color, right: b.roof.color, top: C.stoneLite, layer: "roof",
    }));
    if (b.roof.pent) {
      out.push(...box({
        x: b.x + b.w * 0.55, y: b.y + b.d * 0.25, z: b.h + 4.6, w: b.w * 0.22, d: b.d * 0.28, h: 6,
        left: C.warmGray, right: C.stone, top: C.stoneDark, layer: "roof",
      }));
    }
  } else {
    out.push(...mansard(b.x, b.y, b.w, b.d, b.h + 2.2, b.roof.steep, b.roof.inset, b.roof.cap, b.roof.slate, b.roof.dark));
  }

  const chim = b.chimneys ?? 0;
  for (let i = 0; i < chim; i++) {
    const fx = 0.2 + i * 0.22;
    out.push(...chimney(b.x + b.w * fx, b.y + b.d * 0.28, b.h + 2, 4.2, 3.4, 9 + (i % 2) * 3));
  }

  if (b.flowers) {
    const pots = 3;
    for (let i = 0; i < pots; i++) {
      const u = b.w * (0.22 + i * 0.22);
      out.push(...box({
        x: b.x + u, y: b.y + b.d, z: stone + floorH * 1.15, w: 4.5, d: 2, h: 1.6,
        left: C.terracotta, right: C.brickLite, top: C.olive, layer: "detail",
      }));
    }
  }
  return out;
}

/** Glass curtain-wall mid-rise. */
export function glassHouse(x: number, y: number, w: number, d: number, h: number, floors = 6): Shape[] {
  const out: Shape[] = [];
  out.push(...box({
    x, y, z: 0, w, d, h: 4,
    left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
  }));
  out.push(...box({
    x, y, z: 4, w, d, h: h - 4,
    left: C.glassDeep, right: C.glass, top: C.slate, layer: "mass", ink: true,
  }));
  const floorH = (h - 4) / floors;
  let grid = "";
  const colsL = Math.max(3, Math.round(w / 11));
  const colsR = Math.max(2, Math.round(d / 11));
  for (let f = 1; f < floors; f++) {
    const z = 4 + f * floorH;
    grid += line([x, y + d, z], [x + w, y + d, z]);
    grid += line([x + w, y, z], [x + w, y + d, z]);
  }
  for (let c = 1; c < colsL; c++) {
    const xx = x + (w * c) / colsL;
    grid += line([xx, y + d, 5], [xx, y + d, h - 1]);
  }
  for (let c = 1; c < colsR; c++) {
    const yy = y + (d * c) / colsR;
    grid += line([x + w, yy, 5], [x + w, yy, h - 1]);
  }
  out.push(shp({ k: "p", d: grid, fill: "none", stroke: C.navy, sw: 0, so: 0.45, layer: "opening" }));
  // A few warm offices.
  const glows: Shape[] = [];
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < colsL; c++) {
      if (hash(f * 19 + c * 7 + x) < 0.72) continue;
      const u0 = (w * c) / colsL + 1.2;
      const u1 = (w * (c + 1)) / colsL - 1.2;
      const v0 = 4 + f * floorH + 1.3;
      const v1 = 4 + (f + 1) * floorH - 1.1;
      glows.push(shp({
        k: "p",
        d: poly(facePoly("left", u0, u1, v0, v1, x, y + d)),
        fill: "#E7D7B0",
        stroke: "none",
        layer: "opening",
        op: 0.55,
        fx: "glow",
      }));
    }
  }
  out.push(...glows);
  out.push(...box({
    x: x - 0.8, y: y - 0.6, z: h, w: w + 1.4, d: d + 1.2, h: 2.4,
    left: C.navy, right: C.slate, top: C.navyDeep, layer: "roof", ink: true,
  }));
  // Ground floor entrance.
  out.push(...windows("left", x, y + d, [{ u: w / 2 - 6, v: 0.2, w: 12, h: 12, door: true, sill: false }]));
  return out;
}

export function curledRoof(
  x: number, y: number, w: number, d: number, z: number,
  rise: number, oh: number, curl: number, color: string, dark: string, under: string,
): Shape[] {
  const x0 = x - oh, x1 = x + w + oh, y0 = y - oh, y1 = y + d + oh;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const W = x1 - x0, D = y1 - y0;
  const z1 = z + rise;
  let ridgeA: P3;
  let ridgeB: P3;
  if (W >= D) {
    const inset = D / 2;
    ridgeA = [x0 + inset, my, z1];
    ridgeB = [x1 - inset, my, z1];
  } else {
    const inset = W / 2;
    ridgeA = [mx, y0 + inset, z1];
    ridgeB = [mx, y1 - inset, z1];
  }
  const sw: P3 = [x0, y1, z + curl];
  const sm: P3 = [mx, y1, z];
  const se: P3 = [x1, y1, z + curl];
  const em: P3 = [x1, my, z];
  const ne: P3 = [x1, y0, z + curl];
  const nm: P3 = [mx, y0, z];
  const nw: P3 = [x0, y0, z + curl];
  const wm: P3 = [x0, my, z];
  const out: Shape[] = [];
  // Underside lip, slightly lower, drawn first.
  const drop = (p: P3): P3 => [p[0], p[1], p[2] - 1.6];
  out.push(shp({ k: "p", d: poly([drop(sw), drop(sm), drop(se), ridgeB, ridgeA]), fill: under, stroke: "none", layer: "roof", op: 0.95 }));
  out.push(shp({ k: "p", d: poly([drop(se), drop(em), drop(ne), ridgeB]), fill: under, stroke: "none", layer: "roof" }));
  const slopes: { pts: P3[]; fill: string }[] = [
    { pts: [nw, nm, ne, ridgeB, ridgeA], fill: color },
    { pts: [ne, em, se, ridgeB], fill: color },
    { pts: [sw, sm, se, ridgeB, ridgeA], fill: dark },
    { pts: [nw, wm, sw, ridgeA], fill: dark },
  ];
  for (const s of slopes) {
    out.push(shp({ k: "p", d: poly(s.pts), fill: s.fill, stroke: INK, sw: 0, so: 0.48, layer: "roof", ink: true }));
  }
  // Tile ribs on the near slope.
  let ribs = "";
  for (const frac of [0.3, 0.55, 0.78]) {
    const a: P3 = [sw[0] + (ridgeA[0] - sw[0]) * frac, sw[1] + (ridgeA[1] - sw[1]) * frac, sw[2] + (ridgeA[2] - sw[2]) * frac];
    const b: P3 = [se[0] + (ridgeB[0] - se[0]) * frac, se[1] + (ridgeB[1] - se[1]) * frac, se[2] + (ridgeB[2] - se[2]) * frac];
    ribs += line(a, b);
  }
  out.push(shp({ k: "p", d: ribs, fill: "none", stroke: C.white, sw: 0, so: 0.12, layer: "roof" }));
  out.push(shp({ k: "p", d: line(ridgeA, ridgeB), fill: "none", stroke: C.gold, sw: 0, so: 0.7, layer: "roof" }));
  return out;
}

export function pagoda(x: number, y: number, base: number, tiers = 5): Shape[] {
  const out: Shape[] = [];
  let z = 0;
  const depth0 = base * 0.78;
  for (let i = 0; i < tiers; i++) {
    const s = 1 - i * 0.14;
    const w = base * s;
    const d = depth0 * s;
    const ox = x + (base - w) / 2;
    const oy = y + (depth0 - d) / 2;
    const body = i === 0 ? 15 : 10;
    out.push(...box({
      x: ox + 3, y: oy + 2.4, z, w: w - 6, d: d - 4.8, h: body,
      left: i % 2 ? C.toriiDeep : C.brickDeep,
      right: C.torii,
      top: C.woodDark,
      layer: "mass",
      ink: true,
    }));
    // A small opening on the near face of each tier.
    out.push(...windows("left", ox + 3, oy + d - 2.4, [{
      u: (w - 6) * 0.32,
      v: 2.2,
      w: (w - 6) * 0.36,
      h: body * 0.48,
      arch: false,
      panes: [2, 2],
      sill: true,
    }]));
    const roofZ = z + body;
    const oh = 12 + (tiers - i) * 1.3;
    out.push(...curledRoof(ox, oy, w, d, roofZ, 8.5, oh, 4.2 + i * 0.2, C.tile, C.navyDeep, C.wood));
    z = roofZ + 7.2;
  }
  // Spire.
  const cx = x + base / 2;
  const cy = y + depth0 / 2;
  out.push(shp({
    k: "p",
    d: line([cx, cy, z], [cx, cy, z + 18]),
    fill: "none", stroke: C.gold, sw: 1, so: 0.9, layer: "detail",
  }));
  const fin = groundEllipse(cx, cy, 3.2);
  // Lift the finial.
  out.push(shp({
    k: "e", cx: fin.cx, cy: fin.cy - z - 16, rx: 3.2, ry: 3.2,
    fill: C.gold, stroke: INK, sw: 0, so: 0.5, layer: "detail",
  }));
  return out;
}

export function torii(x: number, y: number, w = 28, h = 24): Shape[] {
  const out: Shape[] = [];
  const p = 2.2;
  // Pillars.
  out.push(...box({ x, y, z: 0, w: p, d: p, h, left: C.toriiDeep, right: C.torii, top: C.torii, layer: "mass", ink: true }));
  out.push(...box({ x: x + w - p, y, z: 0, w: p, d: p, h, left: C.toriiDeep, right: C.torii, top: C.torii, layer: "mass", ink: true }));
  // Kasagi — upper lintel, slightly curved by a raised center via two slabs.
  out.push(...box({
    x: x - 4, y: y - 0.6, z: h - 3.2, w: w + 8, d: p + 1.4, h: 2.4,
    left: C.toriiDeep, right: C.torii, top: C.navyDeep, layer: "roof", ink: true,
  }));
  out.push(...box({
    x: x - 1, y: y - 0.2, z: h - 7.2, w: w + 2, d: p + 0.6, h: 2,
    left: C.toriiDeep, right: C.torii, top: C.torii, layer: "roof",
  }));
  // Nuki tie.
  out.push(...box({
    x: x + p, y: y + 0.3, z: h * 0.62, w: w - p * 2, d: 1.4, h: 1.5,
    left: C.toriiDeep, right: C.torii, top: C.torii, layer: "mass",
  }));
  return out;
}

export function lantern(x: number, y: number): Shape[] {
  const out: Shape[] = [];
  out.push(...box({ x, y, z: 0, w: 4.2, d: 4.2, h: 1.6, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "detail" }));
  out.push(...box({ x: x + 1.4, y: y + 1.4, z: 1.6, w: 1.5, d: 1.5, h: 4.5, left: C.stoneDark, right: C.stone, top: C.stone, layer: "detail" }));
  out.push(...box({ x: x + 0.4, y: y + 0.4, z: 6.1, w: 3.4, d: 3.4, h: 3.2, left: C.warmGray, right: C.stoneLite, top: C.stone, layer: "detail", ink: true }));
  // Warm light in the chamber.
  out.push(shp({
    k: "p",
    d: poly(facePoly("left", 0.7, 2.6, 6.7, 8.6, x + 0.4, y + 3.8)),
    fill: C.yellow, stroke: "none", layer: "detail", op: 0.85, fx: "glow",
  }));
  out.push(...box({ x: x - 0.3, y: y - 0.2, z: 9.3, w: 4.8, d: 4.6, h: 1.5, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "detail" }));
  return out;
}

export function lamp(x: number, y: number, h = 22): Shape[] {
  const out: Shape[] = [];
  out.push(...box({
    x: x - 1.3, y: y - 1.3, z: 0, w: 2.6, d: 2.6, h: 1.2,
    left: C.charcoal, right: "#4C5158", top: C.charcoal, layer: "detail",
  }));
  out.push(shp({
    k: "p",
    d: line([x, y, 1], [x, y, h]),
    fill: "none", stroke: C.charcoal, sw: 1, so: 0.9, layer: "detail",
  }));
  out.push(...box({
    x: x - 1.8, y: y - 1.6, z: h, w: 3.6, d: 3.2, h: 4.2,
    left: "#2A3038", right: "#3C4450", top: C.charcoal, layer: "detail", ink: true,
  }));
  out.push(shp({
    k: "p",
    d: poly(facePoly("left", 0.4, 3.2, h + 0.6, h + 3.4, x - 1.8, y + 1.6)),
    fill: C.yellow, stroke: "none", layer: "detail", op: 0.9, fx: "glow",
  }));
  out.push(shp({
    k: "p",
    d: poly(facePoly("right", 0.4, 2.8, h + 0.6, h + 3.4, x + 1.8, y - 1.6)),
    fill: "#F0D48A", stroke: "none", layer: "detail", op: 0.75, fx: "glow",
  }));
  return out;
}

export function bench(x: number, y: number, along: "x" | "y" = "x"): Shape[] {
  const w = along === "x" ? 14 : 5;
  const d = along === "x" ? 5 : 14;
  const out: Shape[] = [];
  // Legs.
  out.push(...box({ x, y: y + d - 1.2, z: 0, w: 1.1, d: 1.1, h: 3.2, left: C.charcoal, right: "#555", top: "#555", layer: "detail" }));
  out.push(...box({ x: x + w - 1.2, y: y + d - 1.2, z: 0, w: 1.1, d: 1.1, h: 3.2, left: C.charcoal, right: "#555", top: "#555", layer: "detail" }));
  out.push(...box({
    x, y, z: 3.2, w, d, h: 0.9,
    left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail", ink: true,
  }));
  out.push(...box({
    x, y: y + d - 0.9, z: 4.1, w, d: 0.9, h: 3.4,
    left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail",
  }));
  return out;
}

export function hedge(x: number, y: number, w: number, d: number, h = 7): Shape[] {
  return box({
    x, y, z: 0, w, d, h,
    left: C.oliveDeep, right: C.sage, top: C.lawn, layer: "detail", ink: true,
  });
}

export function flowerBed(x: number, y: number, r: number, colors: string[]): Shape[] {
  const out: Shape[] = [];
  const bed = groundEllipse(x, y, r);
  out.push(shp({ k: "e", ...bed, fill: C.moss, stroke: INK, sw: 0, so: 0.25, layer: "detail" }));
  for (let i = 0; i < colors.length; i++) {
    const a = (i / colors.length) * Math.PI * 2;
    const e = groundEllipse(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.28);
    out.push(shp({ k: "e", ...e, fill: colors[i], stroke: "none", layer: "detail", op: 0.95 }));
  }
  return out;
}

export function pond(points: P3[], lite = C.waterLite): Shape[] {
  const out: Shape[] = [];
  out.push(shp({ k: "p", d: poly(points), fill: C.water, stroke: C.waterDeep, sw: 1, so: 0.7, layer: "foundation", ink: true }));
  // Inner ripple guide — a smaller inset is approximated by the same polygon scaled toward centroid in screen later.
  // A couple of highlight strokes across the water.
  if (points.length >= 4) {
    const a = points[0];
    const b = points[Math.floor(points.length / 2)];
    const mid: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4, 0.6];
    const mid2: P3 = [mid[0] + 18, mid[1] - 6, 0.6];
    out.push(shp({
      k: "p",
      d: line(mid, mid2),
      fill: "none",
      stroke: lite,
      sw: 1,
      so: 0.65,
      layer: "detail",
      fx: "jet",
    }));
  }
  return out;
}

export function ribbon(points: [number, number][], width: number, color: string, layer: Shape["layer"] = "foundation"): Shape[] {
  const left: P3[] = [];
  const right: P3[] = [];
  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const px = -dy * width * 0.5;
    const py = dx * width * 0.5;
    left.push([points[i][0] + px, points[i][1] + py, 0.55]);
    right.push([points[i][0] - px, points[i][1] - py, 0.55]);
  }
  return [shp({ k: "p", d: poly([...left, ...right.reverse()]), fill: color, stroke: INK, sw: 0, so: 0.18, layer })];
}

export function fountain(x: number, y: number, r = 16): Shape[] {
  const out: Shape[] = [];
  const basin = groundEllipse(x, y, r);
  const rim = groundEllipse(x, y, r * 0.78);
  const inner = groundEllipse(x, y, r * 0.42);
  out.push(shp({ k: "e", ...basin, fill: C.stoneDark, stroke: INK, sw: 0, so: 0.35, layer: "foundation" }));
  out.push(shp({ k: "e", cx: basin.cx, cy: basin.cy - 2, rx: basin.rx * 0.92, ry: basin.ry * 0.92, fill: C.water, stroke: C.waterDeep, sw: 0, so: 0.4, layer: "mass" }));
  out.push(shp({ k: "e", ...rim, fill: "none", stroke: C.white, sw: 0, so: 0.35, layer: "detail", fx: "ripple" }));
  out.push(...box({
    x: x - 3, y: y - 3, z: 0, w: 6, d: 6, h: 7,
    left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "mass", ink: true,
  }));
  out.push(...box({
    x: x - 5, y: y - 5, z: 7, w: 10, d: 10, h: 1.6,
    left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "mass",
  }));
  out.push(shp({
    k: "e", cx: inner.cx, cy: inner.cy - 9, rx: inner.rx, ry: inner.ry,
    fill: C.waterLite, stroke: "none", layer: "detail", op: 0.8,
  }));
  out.push(shp({
    k: "p",
    d: line([x, y, 9], [x, y, 24]),
    fill: "none", stroke: C.waterLite, sw: 1, so: 0.85, layer: "detail", fx: "jet",
  }));
  out.push(shp({
    k: "p",
    d: line([x - 1.2, y, 9], [x - 3, y + 1, 20]),
    fill: "none", stroke: C.water, sw: 0, so: 0.7, layer: "detail", fx: "jet",
  }));
  out.push(shp({
    k: "p",
    d: line([x + 1.2, y, 9], [x + 3.2, y - 1, 20]),
    fill: "none", stroke: C.water, sw: 0, so: 0.7, layer: "detail", fx: "jet",
  }));
  return out;
}

export function stall(x: number, y: number, w = 16, d = 10, stripe: string = C.coral): Shape[] {
  const out: Shape[] = [];
  out.push(...box({
    x, y, z: 0, w, d, h: 4.2,
    left: C.woodDark, right: C.wood, top: C.woodLite, layer: "mass", ink: true,
  }));
  // Poles.
  out.push(...box({ x: x + 0.4, y: y + d - 1, z: 0, w: 1, d: 1, h: 11, left: C.woodDark, right: C.wood, top: C.wood, layer: "mass" }));
  out.push(...box({ x: x + w - 1.4, y: y + d - 1, z: 0, w: 1, d: 1, h: 11, left: C.woodDark, right: C.wood, top: C.wood, layer: "mass" }));
  out.push(...awning("left", x, y + d, 11, 0, w, d * 0.85, stripe, C.cream));
  // Goods on the counter.
  out.push(...box({ x: x + 2, y: y + 2, z: 4.2, w: 3.2, d: 3, h: 2.4, left: C.sageDeep, right: C.sage, top: C.lawn, layer: "detail" }));
  out.push(...box({ x: x + 6.4, y: y + 2.4, z: 4.2, w: 2.6, d: 2.6, h: 2, left: C.terracotta, right: C.coral, top: C.cream, layer: "detail" }));
  return out;
}

export function crate(x: number, y: number, s = 5, h = 5): Shape[] {
  return box({
    x, y, z: 0, w: s, d: s * 0.8, h,
    left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail", ink: true,
  });
}

export function tableSet(x: number, y: number): Shape[] {
  const out: Shape[] = [];
  const top = groundEllipse(x, y, 3.2);
  out.push(shp({ k: "e", cx: top.cx, cy: top.cy - 3.2, rx: top.rx, ry: top.ry * 0.9, fill: C.cream, stroke: INK, sw: 0, so: 0.35, layer: "detail" }));
  out.push(...box({ x: x - 0.5, y: y - 0.5, z: 0, w: 1, d: 1, h: 3.2, left: C.charcoal, right: "#555", top: "#555", layer: "detail" }));
  return out;
}

export function footBridge(x: number, y: number, span: number, axis: "x" | "y", deck = 10): Shape[] {
  const out: Shape[] = [];
  if (axis === "y") {
    // Span runs along y. Deck and two railings.
    out.push(...box({
      x, y, z: 4, w: deck, d: span, h: 1.3,
      left: C.woodDark, right: C.wood, top: C.woodLite, layer: "mass", ink: true,
    }));
    out.push(...box({ x: x - 0.4, y, z: 5.2, w: 0.8, d: span, h: 2.4, left: C.charcoal, right: "#555", top: "#666", layer: "detail" }));
    out.push(...box({ x: x + deck - 0.4, y, z: 5.2, w: 0.8, d: span, h: 2.4, left: C.charcoal, right: "#555", top: "#666", layer: "detail" }));
    // Arch of the opening underneath, suggested by two abutments.
    out.push(...box({ x: x - 1, y: y - 1, z: 0, w: deck + 2, d: 3, h: 4, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation" }));
    out.push(...box({ x: x - 1, y: y + span - 2, z: 0, w: deck + 2, d: 3, h: 4, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation" }));
  } else {
    out.push(...box({
      x, y, z: 4, w: span, d: deck, h: 1.3,
      left: C.woodDark, right: C.wood, top: C.woodLite, layer: "mass", ink: true,
    }));
    out.push(...box({ x, y: y - 0.4, z: 5.2, w: span, d: 0.8, h: 2.4, left: C.charcoal, right: "#555", top: "#666", layer: "detail" }));
    out.push(...box({ x, y: y + deck - 0.4, z: 5.2, w: span, d: 0.8, h: 2.4, left: C.charcoal, right: "#555", top: "#666", layer: "detail" }));
  }
  return out;
}

export function moonBridge(x0: number, x1: number, y: number, width: number, archH: number): Shape[] {
  const segs = 12;
  const edge = (yOff: number, zOff = 0): P3[] => {
    const pts: P3[] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const xx = x0 + (x1 - x0) * t;
      const z = Math.sin(Math.PI * t) * archH + zOff;
      pts.push([xx, y + yOff, z]);
    }
    return pts;
  };
  const a = edge(0, 0);
  const b = edge(width, 0);
  const deck: P3[] = [...a, ...[...b].reverse()];
  const out: Shape[] = [];
  out.push(shp({ k: "p", d: poly(deck), fill: C.torii, stroke: INK, sw: 0, so: 0.55, layer: "mass", ink: true }));
  // Railings follow the arch.
  let rail = "";
  const r1 = edge(-0.4, 3.1);
  const r2 = edge(width + 0.4, 3.1);
  for (let i = 0; i < r1.length - 1; i++) rail += line(r1[i], r1[i + 1]);
  for (let i = 0; i < r2.length - 1; i++) rail += line(r2[i], r2[i + 1]);
  for (let i = 0; i < r1.length; i += 2) rail += line(a[i], r1[i]);
  out.push(shp({ k: "p", d: rail, fill: "none", stroke: C.toriiDeep, sw: 1, so: 0.8, layer: "detail" }));
  // Underside shadow.
  const under: P3[] = [...edge(0, -1.4), ...edge(width, -1.4).reverse()];
  out.push(shp({ k: "p", d: poly(under), fill: C.toriiDeep, stroke: "none", layer: "foundation", op: 0.85 }));
  return out;
}

export function suspensionBridge(
  x0: number, y0: number, x1: number, y1: number,
): Shape[] {
  const out: Shape[] = [];
  const towerH = 78;
  const tw = 7;
  const td = 7;
  // Towers.
  for (const [tx, ty] of [[x0, y0], [x1, y1]] as const) {
    out.push(...box({
      x: tx, y: ty, z: 0, w: tw, d: td, h: towerH,
      left: C.navyDeep, right: C.slate, top: C.slateLite, layer: "mass", ink: true,
    }));
    out.push(...box({
      x: tx - 2, y: ty - 1.4, z: towerH, w: tw + 4, d: td + 3, h: 3,
      left: C.navy, right: C.slateLite, top: C.gold, layer: "roof",
    }));
    // Cross portal.
    out.push(...box({
      x: tx + 0.4, y: ty + 0.4, z: towerH * 0.62, w: tw - 0.8, d: td - 0.8, h: 2,
      left: C.gold, right: C.yellow, top: C.gold, layer: "detail",
    }));
  }
  const samples = 16;
  const deckZ = 16;
  const sag = 26;
  const cable = (ox: number, oy: number): P3[] => {
    const pts: P3[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = x0 + tw / 2 + ox + (x1 - x0) * t;
      const y = y0 + td / 2 + oy + (y1 - y0) * t;
      const z = towerH - 1 - Math.sin(Math.PI * t) * sag;
      pts.push([x, y, z]);
    }
    return pts;
  };
  const c1 = cable(-1.6, -1.2);
  const c2 = cable(1.6, 1.2);
  let cables = "";
  for (let i = 0; i < c1.length - 1; i++) {
    cables += line(c1[i], c1[i + 1]);
    cables += line(c2[i], c2[i + 1]);
  }
  // Suspenders.
  for (let i = 1; i < c1.length - 1; i++) {
    const t = i / samples;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    cables += line(c1[i], [x, y, deckZ + 1]);
  }
  out.push(shp({ k: "p", d: cables, fill: "none", stroke: C.charcoal, sw: 0, so: 0.75, layer: "detail" }));
  // Deck as a series of short boxes following the span so it stays isometric.
  const pieces = 10;
  for (let i = 0; i < pieces; i++) {
    const t0 = i / pieces;
    const t1 = (i + 1) / pieces;
    const xa = x0 + (x1 - x0) * t0;
    const ya = y0 + (y1 - y0) * t0;
    const xb = x0 + (x1 - x0) * t1;
    const yb = y0 + (y1 - y0) * t1;
    const mx = (xa + xb) / 2;
    const my = (ya + yb) / 2;
    const len = Math.hypot(xb - xa, yb - ya);
    // Approximate each segment as a short slab aligned to the dominant axis.
    if (Math.abs(xb - xa) >= Math.abs(yb - ya)) {
      out.push(...box({
        x: Math.min(xa, xb), y: my - 6, z: deckZ, w: Math.abs(xb - xa) + 0.4, d: 12, h: 1.5,
        left: C.warmGray, right: C.stone, top: C.stoneLite, layer: "mass",
      }));
    } else {
      out.push(...box({
        x: mx - 6, y: Math.min(ya, yb), z: deckZ, w: 12, d: Math.abs(yb - ya) + 0.4, h: 1.5,
        left: C.warmGray, right: C.stone, top: C.stoneLite, layer: "mass",
      }));
    }
    void len;
  }
  // Abutments.
  out.push(...box({ x: x0 - 4, y: y0 - 4, z: 0, w: 16, d: 16, h: deckZ, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true }));
  out.push(...box({ x: x1 - 4, y: y1 - 4, z: 0, w: 16, d: 16, h: deckZ, left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true }));
  return out;
}

export function pedestrianBridge(x: number, y: number, span: number, z: number, axis: "x" | "y"): Shape[] {
  const deck = 8;
  const out: Shape[] = [];
  if (axis === "x") {
    out.push(...box({
      x, y, z, w: span, d: deck, h: 1.4,
      left: C.sageDeep, right: C.sage, top: C.lawn, layer: "mass", ink: true,
    }));
    out.push(...box({ x, y: y - 0.3, z: z + 1.4, w: span, d: 0.7, h: 2.6, left: C.oliveDeep, right: C.sage, top: C.sage, layer: "detail" }));
    out.push(...box({ x, y: y + deck - 0.4, z: z + 1.4, w: span, d: 0.7, h: 2.6, left: C.oliveDeep, right: C.sage, top: C.sage, layer: "detail" }));
  } else {
    out.push(...box({
      x, y, z, w: deck, d: span, h: 1.4,
      left: C.sageDeep, right: C.sage, top: C.lawn, layer: "mass", ink: true,
    }));
  }
  return out;
}

export function vaultPavilion(x: number, y: number, len: number, halfW: number, archH: number): Shape[] {
  const out: Shape[] = [];
  const zBase = 4;
  out.push(...box({
    x: x - 2, y: y - halfW - 2, z: 0, w: len + 4, d: halfW * 2 + 4, h: zBase,
    left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
  }));
  const ribs = 8;
  const segs = 8;
  const archAt = (xx: number): P3[] => {
    const pts: P3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI;
      const yy = y + Math.cos(a) * halfW;
      const z = zBase + Math.sin(a) * archH;
      pts.push([xx, yy, z]);
    }
    return pts;
  };
  // Glass bays, back to front (increasing x).
  for (let r = 0; r < ribs; r++) {
    const x0 = x + (len * r) / ribs;
    const x1 = x + (len * (r + 1)) / ribs;
    const a = archAt(x0);
    const b = archAt(x1);
    for (let i = 0; i < segs; i++) {
      const glass = i > 0 && i < segs - 1 ? C.glassLite : C.glass;
      out.push(shp({
        k: "p",
        d: poly([a[i], a[i + 1], b[i + 1], b[i]]),
        fill: glass,
        stroke: C.sageDeep,
        sw: 0,
        so: 0.35,
        layer: "mass",
        op: 0.88,
      }));
    }
  }
  // Ribs.
  let ribPath = "";
  for (let r = 0; r <= ribs; r++) {
    const xx = x + (len * r) / ribs;
    const a = archAt(xx);
    for (let i = 0; i < a.length - 1; i++) ribPath += line(a[i], a[i + 1]);
  }
  // Ridge.
  ribPath += line([x, y, zBase + archH], [x + len, y, zBase + archH]);
  out.push(shp({ k: "p", d: ribPath, fill: "none", stroke: C.navy, sw: 1, so: 0.55, layer: "opening" }));
  // Near gable arch filled lightly so the end reads.
  const near = archAt(x + len);
  const end: P3[] = [[x + len, y - halfW, zBase], [x + len, y + halfW, zBase], ...[...near].reverse()];
  out.push(shp({ k: "p", d: poly(end), fill: C.cream, stroke: INK, sw: 0, so: 0.45, layer: "opening", op: 0.55 }));
  out.push(...windows("right", x + len, y - halfW, [
    { u: halfW - 6, v: 0.4, w: 12, h: 12, arch: true, door: true, sill: false },
  ]));
  // Interior floor hint.
  out.push(shp({
    k: "p",
    d: poly([
      [x + 2, y - halfW + 3, zBase + 0.2],
      [x + len - 2, y - halfW + 3, zBase + 0.2],
      [x + len - 2, y + halfW - 3, zBase + 0.2],
      [x + 2, y + halfW - 3, zBase + 0.2],
    ]),
    fill: C.woodLite,
    stroke: "none",
    layer: "foundation",
    op: 0.65,
  }));
  return out;
}

export function bandstand(x: number, y: number, w = 36, d = 28): Shape[] {
  const out: Shape[] = [];
  out.push(...box({
    x, y, z: 0, w, d, h: 4,
    left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
  }));
  const posts: [number, number][] = [[2, 2], [w - 4, 2], [2, d - 4], [w - 4, d - 4]];
  for (const [px, py] of posts) {
    out.push(...box({
      x: x + px, y: y + py, z: 4, w: 2, d: 2, h: 14,
      left: C.cream, right: C.white, top: C.stone, layer: "mass", ink: true,
    }));
  }
  out.push(...hipRoof(x - 2, y - 2, w + 4, d + 4, 18, 12, C.slate, C.navyDeep, 2, true));
  out.push(...box({ x: x + 1, y: y + d - 1.2, z: 5, w: w - 2, d: 0.7, h: 2.2, left: C.charcoal, right: "#555", top: "#666", layer: "detail" }));
  return out;
}

export function clockPediment(x: number, yFace: number, z: number, w: number): Shape[] {
  const out: Shape[] = [];
  const cx = x + w / 2;
  const base = 22;
  const h = 16;
  out.push(shp({
    k: "p",
    d: poly([
      [cx - base / 2, yFace + 0.6, z],
      [cx + base / 2, yFace + 0.6, z],
      [cx, yFace + 0.6, z + h],
    ]),
    fill: C.stoneLite,
    stroke: INK,
    sw: 0,
    so: 0.6,
    layer: "roof",
    ink: true,
  }));
  // A little depth on the pediment.
  out.push(shp({
    k: "p",
    d: poly([
      [cx + base / 2, yFace + 0.6, z],
      [cx + base / 2, yFace + 3, z],
      [cx, yFace + 3, z + h],
      [cx, yFace + 0.6, z + h],
    ]),
    fill: C.stone,
    stroke: INK, sw: 0, so: 0.4, layer: "roof",
  }));
  const r = 5.2;
  const cz = z + 6.4;
  const pts: P3[] = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * r, yFace + 0.9, cz + Math.sin(a) * r]);
  }
  out.push(shp({ k: "p", d: poly(pts), fill: C.cream, stroke: C.gold, sw: 1, so: 0.9, layer: "detail" }));
  // Hands at 10:10.
  out.push(shp({
    k: "p",
    d: line([cx, yFace + 1.1, cz], [cx - 1.6, yFace + 1.1, cz + 2.6]),
    fill: "none", stroke: INK, sw: 1, so: 0.9, layer: "detail",
  }));
  out.push(shp({
    k: "p",
    d: line([cx, yFace + 1.1, cz], [cx + 2.4, yFace + 1.1, cz + 1.1]),
    fill: "none", stroke: INK, sw: 0, so: 0.9, layer: "detail",
  }));
  return out;
}

export function parkedCar(x: number, y: number, heading: "x" | "y", color: string): Shape[] {
  const len = heading === "x" ? 16 : 8;
  const wid = heading === "x" ? 8 : 16;
  const out: Shape[] = [];
  out.push(...box({
    x, y, z: 1.2, w: len, d: wid, h: 3.2,
    left: shade(color, 0.82), right: color, top: shade(color, 1.08), layer: "detail", ink: true,
  }));
  const cabX = heading === "x" ? x + 4 : x + 0.8;
  const cabY = heading === "x" ? y + 0.7 : y + 3.5;
  const cabW = heading === "x" ? 7 : 6.4;
  const cabD = heading === "x" ? 6.6 : 7;
  out.push(...box({
    x: cabX, y: cabY, z: 4.4, w: cabW, d: cabD, h: 2.8,
    left: C.glassDeep, right: C.glassLite, top: shade(color, 1.05), layer: "detail",
  }));
  return out;
}

export function shade(hex: string, amount: number) {
  const n = hex.replace("#", "");
  const r = Math.max(0, Math.min(255, Math.round(parseInt(n.slice(0, 2), 16) * amount)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(n.slice(2, 4), 16) * amount)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(n.slice(4, 6), 16) * amount)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function roadMarks(x0: number, y0: number, x1: number, y1: number): Shape {
  let d = "";
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.floor(len / 18);
  for (let i = 0; i < steps; i += 2) {
    const t0 = i / steps;
    const t1 = (i + 0.7) / steps;
    d += line(
      [x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0, 0.7],
      [x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1, 0.7],
    );
  }
  return shp({ k: "p", d, fill: "none", stroke: C.cream, sw: 1, so: 0.55, layer: "detail" });
}

export function crosswalk(x: number, y: number, axis: "x" | "y", length = 26, width = 18): Shape {
  let d = "";
  const stripes = 6;
  for (let i = 0; i < stripes; i++) {
    const t = i / stripes;
    if (axis === "x") {
      const yy = y + t * length;
      d += line([x, yy, 0.8], [x + width, yy, 0.8]);
    } else {
      const xx = x + t * length;
      d += line([xx, y, 0.8], [xx, y + width, 0.8]);
    }
  }
  return shp({ k: "p", d, fill: "none", stroke: C.white, sw: 2, so: 0.7, layer: "detail" });
}

export function gravel(x: number, y: number, w: number, d: number): Shape[] {
  const out: Shape[] = [];
  out.push(shp({
    k: "p",
    d: poly([[x, y, 0.4], [x + w, y, 0.4], [x + w, y + d, 0.4], [x, y + d, 0.4]]),
    fill: "#E7E0D2",
    stroke: "none",
    layer: "foundation",
  }));
  let waves = "";
  for (let i = 1; i < 7; i++) {
    const yy = y + (d * i) / 7;
    const amp = 3;
    waves += `M${pt(x + 4, yy, 0.6)}`;
    for (let k = 1; k <= 6; k++) {
      const xx = x + 4 + ((w - 8) * k) / 6;
      const zz = 0.6;
      const oy = yy + Math.sin(k * 1.3 + i) * amp;
      waves += `L${pt(xx, oy, zz)}`;
    }
  }
  out.push(shp({ k: "p", d: waves, fill: "none", stroke: C.stoneDeep, sw: 0, so: 0.35, layer: "detail" }));
  return out;
}

export function fence(x: number, y: number, length: number, axis: "x" | "y"): Shape[] {
  const out: Shape[] = [];
  const posts = Math.floor(length / 14);
  for (let i = 0; i <= posts; i++) {
    const t = posts === 0 ? 0 : i / posts;
    const px = axis === "x" ? x + length * t : x;
    const py = axis === "y" ? y + length * t : y;
    out.push(...box({
      x: px, y: py, z: 0, w: 1.3, d: 1.3, h: 8,
      left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail",
    }));
  }
  if (axis === "x") {
    out.push(...box({ x, y: y + 0.3, z: 4.6, w: length, d: 0.6, h: 0.7, left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail" }));
    out.push(...box({ x, y: y + 0.3, z: 2.4, w: length, d: 0.6, h: 0.7, left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail" }));
  } else {
    out.push(...box({ x: x + 0.3, y, z: 4.6, w: 0.6, d: length, h: 0.7, left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail" }));
    out.push(...box({ x: x + 0.3, y, z: 2.4, w: 0.6, d: length, h: 0.7, left: C.woodDark, right: C.wood, top: C.woodLite, layer: "detail" }));
  }
  return out;
}

export function bamboo(x: number, y: number, n = 5): Shape[] {
  const out: Shape[] = [];
  let stalks = "";
  for (let i = 0; i < n; i++) {
    const ox = x + i * 2.1;
    const h = 16 + (i % 3) * 4;
    stalks += line([ox, y, 0], [ox + 0.4, y - 0.2, h]);
    const e = groundEllipse(ox, y - 1, 3.4);
    out.push(shp({
      k: "e", cx: e.cx, cy: e.cy - h + 2, rx: 7, ry: 3.2,
      fill: C.sage, stroke: "none", layer: "detail", op: 0.9,
    }));
  }
  out.push(shp({ k: "p", d: stalks, fill: "none", stroke: C.oliveDeep, sw: 1, so: 0.8, layer: "detail" }));
  return out;
}

export function treeShadow(x: number, y: number, r: number): Shape {
  const e = groundEllipse(x + 2, y + 2, r);
  return shp({ k: "e", cx: e.cx + 4, cy: e.cy + 3, rx: e.rx, ry: e.ry, fill: C.shadow, op: 0.06, stroke: "none", layer: "foundation" });
}

export function waterPoly(points: P3[], deep = false): Shape[] {
  return [
    shp({
      k: "p",
      d: poly(points),
      fill: deep ? C.waterDeep : C.water,
      stroke: C.waterDeep,
      sw: 0,
      so: 0.4,
      layer: "foundation",
      ink: true,
    }),
  ];
}

export function rippleEllipse(x: number, y: number, r: number): Shape {
  const e = groundEllipse(x, y, r);
  return shp({
    k: "e", ...e, fill: "none", stroke: C.waterLite, sw: 0, so: 0.55, layer: "detail", fx: "ripple",
  });
}

/** Irregular canopy blob in local screen space (y up negative). */
export function blob(cx: number, cy: number, r: number, seed: number, squash = 0.86): string {
  const n = 7;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const rr = r * (0.84 + hash(seed + i * 2.1) * 0.28);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    d += `Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  return `${d}Z`;
}

export { facePoly };
