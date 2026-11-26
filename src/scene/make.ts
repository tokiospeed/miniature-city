import { hash } from "../iso/math";
import { front } from "./layout";
import { uid, type Actor, type District, type Item, type Pass, type Shape, type TreeSpec } from "./types";

export function build(district: District, order: number, sort: number, shapes: Shape[], pass: Pass = "object"): Item {
  return {
    kind: "build",
    sort,
    pass,
    build: { id: uid(district), district, order, shapes },
  };
}

export function treeAt(
  x: number,
  y: number,
  kind: TreeSpec["kind"],
  district: District,
  order: number,
  scale = 1,
  seed = 0,
): Item {
  return {
    kind: "tree",
    sort: front(x, y),
    pass: "object",
    tree: {
      id: uid("tree"),
      district,
      order,
      x,
      y,
      kind,
      scale,
      seed,
    },
  };
}

export function treeRow(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  n: number,
  kind: TreeSpec["kind"],
  district: District,
  order: number,
  scale = 1,
): Item[] {
  const items: Item[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const jitter = (hash(seedKey(x, y)) - 0.5) * 8;
    items.push(treeAt(
      x + (y1 === y0 ? 0 : jitter * 0.15),
      y + (x1 === x0 ? 0 : jitter * 0.15),
      kind,
      district,
      order + i * 0.015,
      scale * (0.86 + hash(x * 0.2 + y + i) * 0.28),
      x * 0.13 + y * 0.07 + i * 4,
    ));
  }
  return items;
}

function seedKey(x: number, y: number) {
  return x * 0.17 + y * 0.11;
}

export function person(
  id: string,
  path: [number, number][],
  district: District,
  speed: number,
  phase: number,
  variant: number,
  above = false,
  closed = true,
): Actor {
  return { id, kind: "person", district, path, speed, phase, variant, color: "", above, closed };
}
