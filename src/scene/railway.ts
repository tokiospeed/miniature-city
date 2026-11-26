import {
  awning,
  bench,
  box,
  chimney,
  clockPediment,
  cornice,
  courses,
  dormer,
  flowerBed,
  hipRoof,
  lamp,
  mansard,
  parkedCar,
  quoins,
  steps,
  vaultPavilion,
  windows,
} from "../iso/arch";
import { line } from "../iso/math";
import { C } from "../iso/palette";
import { front, onSlab } from "./layout";
import { build, treeAt, treeRow } from "./make";
import type { Item } from "./types";

export function railwayItems(): Item[] {
  const items: Item[] = [];
  const mx = -78;
  const my = -118;
  const mw = 156;
  const md = 92;
  const mh = 54;

  items.push(build("railway", 0.05, front(mx, my, mw, md), stationShapes(mx, my, mw, md, mh), "object"));

  // Wings — lower, hip-roofed, brick with stone base.
  items.push(build("railway", 0.14, front(-158, -104, 80, 70), wing(-158, -104, 80, 70, 34), "object"));
  items.push(build("railway", 0.2, front(78, -104, 80, 70), wing(78, -104, 80, 70, 34), "object"));

  // Iron-and-glass train shed, off the left shoulder so the hall does not hide it.
  items.push(build(
    "railway",
    0.28,
    front(-214, -168, 70, 48),
    vaultPavilion(-214, -146, 62, 20, 16),
    "object",
  ));

  items.push(build("railway", 0.1, front(-22, -26, 44, 18), steps(-22, -26, 44, 18, 6), "object"));

  // Plaza paving, slightly proud of the plinth.
  items.push(build("railway", 0.02, onSlab(front(-190, -20, 380, 190)), plaza(), "ground"));

  items.push(build("railway", 0.62, front(-8, 48, 16, 16), statue(), "object"));

  const lamps: typeof items = [];
  const lampPts: [number, number][] = [
    [-150, 20], [-150, 90], [-150, 155],
    [150, 20], [150, 90], [150, 155],
    [-70, 168], [0, 168], [70, 168],
    [-90, -8], [90, -8],
  ];
  const lampShapes = lampPts.flatMap(([x, y]) => lamp(x, y, 20));
  lamps.push(build("railway", 0.7, front(0, 160), lampShapes, "object"));
  items.push(...lamps);

  const benchShapes = [
    ...bench(-120, 78),
    ...bench(-120, 122),
    ...bench(108, 78),
    ...bench(108, 122),
    ...bench(-40, 150),
    ...bench(26, 150),
  ];
  items.push(build("railway", 0.74, front(0, 150), benchShapes, "object"));

  items.push(build("railway", 0.66, front(-24, 70), [
    ...flowerBed(-4, 86, 14, [C.coral, C.blossom, C.yellow, C.cream]),
    ...flowerBed(18, 112, 9, [C.sage, C.blossomLite, C.yellow]),
  ], "object"));

  items.push(
    ...treeRow(-168, 36, -168, 150, 4, "round", "railway", 0.72, 1.05),
    ...treeRow(168, 36, 168, 150, 4, "round", "railway", 0.74, 1.05),
    treeAt(-120, 168, "round", "railway", 0.78, 0.9, 3),
    treeAt(120, 168, "round", "railway", 0.8, 0.92, 5),
    treeAt(-190, -40, "round", "railway", 0.76, 1.1, 8),
    treeAt(176, -30, "round", "railway", 0.77, 1.05, 9),
  );

  const cars = [
    ...parkedCar(-150, 158, "x", C.navy),
    ...parkedCar(-128, 158, "x", C.cream),
    ...parkedCar(96, 158, "x", C.coral),
    ...parkedCar(118, 158, "x", C.sage),
    ...parkedCar(-190, 40, "y", C.yellowDeep),
    ...parkedCar(176, 48, "y", C.warmGray),
  ];
  items.push(build("railway", 0.84, front(0, 170), cars, "object"));

  items.push({
    kind: "clock",
    sort: front(-48, 62),
    pass: "object",
    clock: { x: -48, y: 62, district: "railway", order: 0.78 },
  });

  return items;
}

function stationShapes(x: number, y: number, w: number, d: number, h: number) {
  const stone = 8;
  const shapes = [
    ...box({
      x, y, z: 0, w, d, h: stone,
      left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
    }),
    ...box({
      x, y, z: stone, w, d, h: h - stone,
      left: C.brickDark, right: C.brick, top: C.brickDeep, layer: "mass", ink: true,
    }),
    courses(x, y, stone, w, d, h - stone, 3.1),
    ...quoins(x, y, stone, w, d, h - stone),
    // String course splitting the two window registers.
    ...box({
      x: x - 0.6, y: y - 0.4, z: 30, w: w + 1.2, d: d + 0.8, h: 1.7,
      left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "mass",
    }),
    ...cornice(x, y, h, w, d),
    ...mansard(x, y, w, d, h + 2.2, 18, 11, 8, C.slate, C.navyDeep),
  ];

  const arches = [14, 34, 54, 102, 122, 142].map((u) => ({
    u, v: stone + 1, w: 13, h: 16, arch: true, panes: [2, 3] as [number, number],
  }));
  arches.push({ u: w / 2 - 9, v: stone, w: 18, h: 20, arch: true, panes: [2, 3] });
  // The center one is the door — replace panes entry by rewriting.
  const doorU = w / 2 - 9;
  const wins = arches.map((a) => a.u === doorU
    ? { u: a.u, v: stone, w: 18, h: 20, arch: true, door: true, sill: false }
    : a);
  shapes.push(...windows("left", x, y + d, wins));

  // Upper register.
  const upper = [];
  for (let i = 0; i < 9; i++) {
    upper.push({ u: 10 + i * 16, v: 34, w: 9, h: 12, arch: true, panes: [2, 2] as [number, number], glow: i % 2 === 0 });
  }
  shapes.push(...windows("left", x, y + d, upper));

  shapes.push(...windows("right", x + w, y, [
    { u: 8, v: stone + 1, w: 12, h: 16, arch: true, panes: [2, 3] },
    { u: 28, v: stone + 1, w: 12, h: 16, arch: true, panes: [2, 3] },
    { u: 50, v: stone, w: 14, h: 18, arch: true, door: true, sill: false },
    { u: 70, v: stone + 1, w: 12, h: 16, arch: true, panes: [2, 3] },
    { u: 12, v: 34, w: 8, h: 11, arch: true, panes: [2, 2], glow: true },
    { u: 32, v: 34, w: 8, h: 11, arch: true, panes: [2, 2] },
    { u: 54, v: 34, w: 8, h: 11, arch: true, panes: [2, 2], glow: true },
    { u: 72, v: 34, w: 8, h: 11, arch: true, panes: [2, 2] },
  ]));

  // Dormers along the long slope and the end slope.
  for (const u of [18, 46, 78, 110, 136]) {
    shapes.push(...dormer(x + u, y + d - 6, h + 8, 12, 8));
  }
  shapes.push(...dormer(x + w - 8, y + 18, h + 10, 10, 8));
  shapes.push(...dormer(x + w - 8, y + 48, h + 10, 10, 8));

  shapes.push(...chimney(x + 22, y + 20, h + 16, 5, 4, 11));
  shapes.push(...chimney(x + w - 34, y + 18, h + 18, 5, 4, 14));
  shapes.push(...chimney(x + w * 0.48, y + 16, h + 20, 4.4, 3.6, 10));

  shapes.push(...clockPediment(x, y + d, h + 1, w));

  // Entrance canopy — a slim glass marquee over the central door.
  shapes.push(...awning("left", x, y + d, 30, w / 2 - 16, 32, 10, C.navy, C.slate));

  return shapes;
}

function wing(x: number, y: number, w: number, d: number, h: number) {
  const stone = 6;
  return [
    ...box({
      x, y, z: 0, w, d, h: stone,
      left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "foundation", ink: true,
    }),
    ...box({
      x, y, z: stone, w, d, h: h - stone,
      left: C.brickDeep, right: C.brickLite, top: C.brick, layer: "mass", ink: true,
    }),
    courses(x, y, stone, w, d, h - stone, 3.2),
    ...cornice(x, y, h, w, d),
    ...windows("left", x, y + d, [
      { u: 8, v: 7, w: 10, h: 14, arch: true, panes: [2, 2] },
      { u: 24, v: 7, w: 10, h: 14, arch: true, door: true, sill: false },
      { u: 40, v: 7, w: 10, h: 14, arch: true, panes: [2, 2] },
      { u: 56, v: 7, w: 10, h: 14, arch: true, panes: [2, 2], glow: true },
      { u: 12, v: 24, w: 8, h: 7, panes: [2, 2] },
      { u: 30, v: 24, w: 8, h: 7, panes: [2, 2], glow: true },
      { u: 48, v: 24, w: 8, h: 7, panes: [2, 2] },
    ]),
    ...windows("right", x + w, y, [
      { u: 8, v: 7, w: 10, h: 14, arch: true, panes: [2, 2] },
      { u: 28, v: 7, w: 12, h: 14, arch: true, door: true, sill: false },
      { u: 50, v: 7, w: 10, h: 14, arch: true, panes: [2, 2] },
      { u: 14, v: 24, w: 8, h: 7, panes: [2, 2] },
      { u: 36, v: 24, w: 8, h: 7, panes: [2, 2], glow: true },
    ]),
    ...hipRoof(x, y, w, d, h + 2.2, 14, C.slate, C.navy, 2.4, true),
    ...chimney(x + 12, y + 14, h + 8, 4, 3.2, 8),
  ];
}

function plaza() {
  const shapes = [
    ...box({
      x: -200, y: -18, z: 0.3, w: 400, d: 196, h: 0.15,
      left: C.stone, right: C.stoneLite, top: "#EFE6D8", layer: "foundation",
    }),
  ];
  let d = "";
  for (let i = 0; i <= 8; i++) {
    const x = -180 + i * 44;
    d += line([x, -8, 0.6], [x, 168, 0.6]);
  }
  for (let i = 0; i <= 5; i++) {
    const y = -4 + i * 32;
    d += line([-186, y, 0.6], [186, y, 0.6]);
  }
  shapes.push({ k: "p", d, fill: "none", stroke: C.stoneDeep, sw: 0, so: 0.28, layer: "detail" });
  return shapes;
}

function statue() {
  return [
    ...box({
      x: -7, y: 70, z: 0, w: 14, d: 12, h: 3,
      left: C.stoneDeep, right: C.stone, top: C.stoneLite, layer: "mass", ink: true,
    }),
    ...box({
      x: -4, y: 73, z: 3, w: 8, d: 6, h: 7,
      left: C.stoneDark, right: C.stone, top: C.stoneLite, layer: "mass", ink: true,
    }),
    ...box({
      x: -1.4, y: 75, z: 10, w: 2.8, d: 2.2, h: 7,
      left: C.navyDeep, right: C.navy, top: C.slate, layer: "detail", ink: true,
    }),
  ];
}
