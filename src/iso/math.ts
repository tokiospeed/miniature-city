/** True 30° architectural isometric. +x runs down-right, +y down-left, +z up. */
export const COS = Math.cos(Math.PI / 6);
export const SIN = Math.sin(Math.PI / 6);

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function smooth(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * COS, (x + y) * SIN - z];
}

export function pt(x: number, y: number, z = 0): string {
  const [sx, sy] = iso(x, y, z);
  return `${sx.toFixed(1)},${sy.toFixed(1)}`;
}

export function poly(points: Array<[number, number, number]>, close = true): string {
  let d = "";
  for (let i = 0; i < points.length; i++) {
    const [x, y, z] = points[i];
    d += `${i === 0 ? "M" : "L"}${pt(x, y, z)}`;
  }
  return close ? `${d}Z` : d;
}

export function line(a: [number, number, number], b: [number, number, number]): string {
  return `M${pt(a[0], a[1], a[2])}L${pt(b[0], b[1], b[2])}`;
}

/** Screen-space ellipse of a circle lying on the ground plane. */
export function groundEllipse(x: number, y: number, r: number) {
  const [cx, cy] = iso(x, y, 0);
  return {
    cx,
    cy,
    rx: r * COS * Math.SQRT2,
    ry: r * SIN * Math.SQRT2,
  };
}

export function screenOf(x: number, y: number, z = 0) {
  const [sx, sy] = iso(x, y, z);
  return { sx, sy };
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function dist(a: [number, number], b: [number, number]) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

export function pathLength(points: [number, number][]) {
  let l = 0;
  for (let i = 1; i < points.length; i++) l += dist(points[i - 1], points[i]);
  return l;
}

/** Walk a polyline. Closed paths loop. Open paths ping-pong so nothing teleports. */
export function pointAlong(points: [number, number][], distance: number, closed = true) {
  const segs: { len: number; a: [number, number]; b: [number, number] }[] = [];
  const n = points.length;
  const count = closed ? n : Math.max(0, n - 1);
  for (let i = 0; i < count; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    segs.push({ len: dist(a, b), a, b });
  }
  const total = segs.reduce((sum, s) => sum + s.len, 0);
  if (total < 0.001 || segs.length === 0) {
    return { x: points[0][0], y: points[0][1], dx: 1, dy: 0, total: 0 };
  }
  let d = distance;
  if (closed) {
    d = ((distance % total) + total) % total;
  } else {
    const cycle = total * 2;
    d = ((distance % cycle) + cycle) % cycle;
    if (d > total) d = cycle - d;
  }
  for (const s of segs) {
    if (d <= s.len || s === segs[segs.length - 1]) {
      const t = s.len === 0 ? 0 : Math.min(1, d / s.len);
      return {
        x: s.a[0] + (s.b[0] - s.a[0]) * t,
        y: s.a[1] + (s.b[1] - s.a[1]) * t,
        dx: s.b[0] - s.a[0],
        dy: s.b[1] - s.a[1],
        total,
      };
    }
    d -= s.len;
  }
  const s = segs[segs.length - 1];
  return { x: s.b[0], y: s.b[1], dx: 1, dy: 0, total };
}
