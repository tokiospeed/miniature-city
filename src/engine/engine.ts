import { box, shade } from "../iso/arch";
import { clamp, iso, pointAlong, smooth } from "../iso/math";
import { C } from "../iso/palette";
import { city } from "../scene/city";
import type { Actor, District, Shape } from "../scene/types";

export const DURATION = 98;

const SPAN: Record<District, [number, number]> = {
  grid: [0.4, 4.8],
  railway: [2.2, 17.2],
  streets: [15.2, 26.2],
  waterfront: [24.6, 39.2],
  japanese: [36.8, 51.2],
  park: [48.6, 62.2],
  commercial: [60, 74.2],
  entertainment: [71.2, 86.4],
};

const CAM = [
  { t: 0, x: 8, y: 36, z: 2.65 },
  { t: 9, x: 4, y: 18, z: 2.25 },
  { t: 16, x: 0, y: 8, z: 1.28 },
  { t: 24, x: 20, y: 0, z: 0.86 },
  { t: 28, x: 430, y: 40, z: 1.48 },
  { t: 37, x: 470, y: 120, z: 1.18 },
  { t: 41, x: -430, y: -370, z: 1.52 },
  { t: 50, x: -400, y: -280, z: 1.22 },
  { t: 54, x: -430, y: 20, z: 1.32 },
  { t: 61, x: -20, y: 340, z: 1.12 },
  { t: 65, x: 10, y: -390, z: 1.4 },
  { t: 73, x: 40, y: -340, z: 1.05 },
  { t: 77, x: 430, y: -390, z: 1.38 },
  { t: 86, x: 560, y: -340, z: 1.05 },
  { t: 93, x: 60, y: -20, z: 0.78 },
  { t: 98, x: 30, y: 10, z: 0.66 },
];

const PHASES: [number, string][] = [
  [0, "The Canvas"],
  [2.2, "The First Building"],
  [15.2, "The City Grid"],
  [24.6, "The Waterfront"],
  [36.8, "The Japanese Garden"],
  [48.6, "The Park"],
  [60, "The Commercial Quarter"],
  [71.2, "The Promenade"],
  [86.4, "The City"],
];

const SVG_NS = "http://www.w3.org/2000/svg";

const LOOKS = [
  { body: "#2C3A4A", legs: "#241C18", hat: "#1B2733", dress: false, child: false },
  { body: "#C4624A", legs: "#3C3832", hat: "", dress: false, child: false },
  { body: "#8EA086", legs: "#8EA086", hat: "", dress: true, child: false },
  { body: "#E6C97A", legs: "#3C3832", hat: "", dress: false, child: true },
  { body: "#F4E7D4", legs: "#4A4038", hat: "#C45C4A", dress: false, child: false },
  { body: "#3A3E44", legs: "#2A2E32", hat: "#6B5344", dress: false, child: false },
  { body: "#E8B9C4", legs: "#E8B9C4", hat: "", dress: true, child: false },
  { body: "#6E7D5E", legs: "#3C3832", hat: "", dress: false, child: false },
];

export interface Engine {
  destroy: () => void;
  toggle: () => boolean;
  restart: () => void;
  setSpeed: (speed: number) => void;
  seek: (t: number) => void;
  playing: () => boolean;
}

type BuildRef = {
  district: District;
  order: number;
  solid: boolean;
  wire: SVGGElement | null;
  wirePaths: SVGPathElement[];
  parts: Map<string, SVGGElement[]>;
};

type TreeRef = {
  district: District;
  order: number;
  seed: number;
  kind: string;
  x: number;
  y: number;
  grow: SVGGElement;
  canopy: SVGGElement | null;
};

type Mover = {
  actor: Actor;
  root: SVGGElement;
  along: number;
  meshes: Partial<Record<"x" | "y", SVGGElement>>;
  legL: SVGGElement | null;
  legR: SVGGElement | null;
  dress: boolean;
  scale: number;
};

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function paint(parent: SVGGElement, shapes: Shape[]) {
  for (const shape of shapes) {
    if (shape.k === "e") {
      parent.append(el("ellipse", {
        cx: shape.cx ?? 0,
        cy: shape.cy ?? 0,
        rx: shape.rx ?? 0,
        ry: shape.ry ?? 0,
        fill: shape.fill,
        stroke: shape.stroke ?? "none",
      }));
    } else if (shape.d) {
      const node = el("path", {
        d: shape.d,
        fill: shape.fill,
        stroke: shape.stroke ?? "none",
        "stroke-opacity": shape.so ?? 0.6,
      });
      node.setAttribute("class", shape.sw === 0 ? "sf" : "s");
      parent.append(node);
    }
  }
}

function band(p: number, a: number, b: number) {
  return smooth(clamp((p - a) / (b - a), 0, 1));
}

function districtProgress(district: District, t: number) {
  const [a, b] = SPAN[district];
  return clamp((t - a) / (b - a), 0, 1);
}

function phaseName(t: number) {
  let name = PHASES[0][1];
  for (const [at, label] of PHASES) if (t >= at) name = label;
  return name;
}

function camera(t: number, live: number) {
  let i = 0;
  while (i < CAM.length - 2 && t > CAM[i + 1].t) i += 1;
  const a = CAM[i];
  const b = CAM[Math.min(CAM.length - 1, i + 1)];
  const span = Math.max(0.001, b.t - a.t);
  const u = smooth(clamp((t - a.t) / span, 0, 1));
  let x = a.x + (b.x - a.x) * u;
  let y = a.y + (b.y - a.y) * u;
  let z = a.z + (b.z - a.z) * u;
  if (t >= DURATION - 0.05) {
    x += Math.sin(live * 0.13) * 26;
    y += Math.cos(live * 0.11) * 16;
    z += Math.sin(live * 0.09) * 0.015;
  }
  return { x, y, z };
}

function vehicleShapes(kind: "car" | "bus", heading: "x" | "y", color: string): Shape[] {
  const long = kind === "bus" ? 36 : 16;
  const short = kind === "bus" ? 9.2 : 7.2;
  const h = kind === "bus" ? 7.4 : 3.5;
  const w = heading === "x" ? long : short;
  const d = heading === "x" ? short : long;
  const body = box({
    x: -w / 2,
    y: -d / 2,
    z: 1.15,
    w,
    d,
    h,
    left: shade(color, 0.78),
    right: color,
    top: shade(color, 1.05),
    layer: "detail",
  });
  const cabW = heading === "x" ? long * (kind === "bus" ? 0.72 : 0.42) : short * 0.62;
  const cabD = heading === "x" ? short * 0.62 : long * (kind === "bus" ? 0.62 : 0.38);
  const cab = box({
    x: heading === "x" ? -long * (kind === "bus" ? 0.28 : 0.02) : -cabW / 2,
    y: heading === "y" ? -long * (kind === "bus" ? 0.22 : 0.02) : -cabD / 2,
    z: 1.15 + h - 0.2,
    w: cabW,
    d: cabD,
    h: kind === "bus" ? 2.4 : 2.5,
    left: "#8FADA8",
    right: "#D7E7E1",
    top: shade(color, 1.02),
    layer: "detail",
  });
  return [...body, ...cab];
}

function boatShapes(heading: "x" | "y", color: string): Shape[] {
  const long = 28;
  const short = 9;
  const w = heading === "x" ? long : short;
  const d = heading === "x" ? short : long;
  return [
    ...box({
      x: -w / 2, y: -d / 2, z: 0.8, w, d, h: 3.1,
      left: shade(color, 0.75), right: color, top: shade(color, 1.08), layer: "detail",
    }),
    ...box({
      x: heading === "x" ? -4 : -3.2,
      y: heading === "y" ? -2 : -3.2,
      z: 3.8,
      w: heading === "x" ? 12 : 6.4,
      d: heading === "y" ? 12 : 6.4,
      h: 3.4,
      left: C.navyDeep,
      right: C.glass,
      top: C.cream,
      layer: "detail",
    }),
  ];
}

function makePerson(variant: number) {
  const look = LOOKS[variant % LOOKS.length];
  const g = el("g", { class: "actor" });
  const sc = look.child ? 0.78 : 1;
  g.append(el("ellipse", { cx: 0, cy: 1.4, rx: 3.4 * sc, ry: 1.35 * sc, fill: "#000", opacity: 0.08 }));
  const hip =  -0.2 * sc;
  let legL: SVGGElement | null = null;
  let legR: SVGGElement | null = null;
  if (!look.dress) {
    legL = el("g", {});
    legL.append(el("line", { x1: 0, y1: 0, x2: 0, y2: 4.6 * sc, stroke: look.legs, "stroke-width": 1.15, "stroke-linecap": "round" }));
    legL.setAttribute("transform", `translate(${-1.15 * sc} ${hip})`);
    legR = el("g", {});
    legR.append(el("line", { x1: 0, y1: 0, x2: 0, y2: 4.6 * sc, stroke: look.legs, "stroke-width": 1.15, "stroke-linecap": "round" }));
    legR.setAttribute("transform", `translate(${1.15 * sc} ${hip})`);
    g.append(legL, legR);
  }
  const body = look.dress
    ? `M${-2.4 * sc},${-6.4 * sc} L0,${-1.2 * sc} L${2.4 * sc},${-6.4 * sc} L${2.6 * sc},${0.6 * sc} L${-2.6 * sc},${0.6 * sc} Z`
    : `M${-2.15 * sc},${-1.1 * sc} L0,${-6.5 * sc} L${2.15 * sc},${-1.1 * sc} L${1.5 * sc},${0.5 * sc} L${-1.5 * sc},${0.5 * sc} Z`;
  g.append(el("path", { d: body, fill: look.body, stroke: C.ink, "stroke-width": 0.45, "stroke-opacity": 0.55 }));
  g.append(el("circle", { cx: 0, cy: -7.5 * sc, r: 1.65 * sc, fill: look.child ? C.skin : C.skin, stroke: C.ink, "stroke-width": 0.35 }));
  if (look.hat) {
    g.append(el("ellipse", { cx: 0, cy: -8.7 * sc, rx: 2.1 * sc, ry: 0.7 * sc, fill: look.hat }));
    g.append(el("rect", { x: -1.1 * sc, y: -10.2 * sc, width: 2.2 * sc, height: 1.5 * sc, rx: 0.4, fill: look.hat }));
  }
  return { g, legL, legR, dress: look.dress, scale: look.child ? 1.15 : 1.45 };
}

function makeMover(actor: Actor): Mover {
  if (actor.kind === "person") {
    const made = makePerson(actor.variant);
    return {
      actor, root: made.g, along: actor.phase * 6,
      meshes: {}, legL: made.legL, legR: made.legR, dress: made.dress, scale: made.scale,
    };
  }
  const root = el("g", { class: "actor" });
  const meshes: Partial<Record<"x" | "y", SVGGElement>> = {};
  for (const heading of ["x", "y"] as const) {
    const g = el("g", {});
    const shapes = actor.kind === "boat"
      ? boatShapes(heading, actor.color || C.cream)
      : vehicleShapes(actor.kind, heading, actor.color || C.navy);
    paint(g, shapes);
    g.style.display = "none";
    root.append(g);
    meshes[heading] = g;
  }
  return {
    actor, root, along: actor.phase * 8,
    meshes, legL: null, legR: null, dress: false, scale: 1,
  };
}

export function startEngine(svg: SVGSVGElement, onPlaying: (playing: boolean) => void): Engine {
  const world = svg.querySelector("#world") as SVGGElement;
  const boats = svg.querySelector("#life-boats") as SVGGElement;
  const groundLife = svg.querySelector("#life-ground") as SVGGElement;
  const above = svg.querySelector("#life-above") as SVGGElement;
  const petalsLayer = svg.querySelector("#life-petals") as SVGGElement;
  const smokeLayer = svg.querySelector("#life-smoke") as SVGGElement;
  boats.replaceChildren();
  groundLife.replaceChildren();
  above.replaceChildren();
  petalsLayer.replaceChildren();
  smokeLayer.replaceChildren();
  const shadowRail = svg.querySelector("#shadow-rail") as SVGEllipseElement;
  const shadowCity = svg.querySelector("#shadow-city") as SVGEllipseElement;
  const phaseEl = document.getElementById("phase-label");
  const progressEl = document.getElementById("progress-fill");
  const seekEl = document.getElementById("seek") as HTMLInputElement | null;

  const params = new URLSearchParams(location.search);
  let sim = params.has("t") ? clamp(parseFloat(params.get("t") || "0"), 0, DURATION) : 0;
  let live = 0;
  let playing = params.get("pause") !== "1";
  let speed = 1;
  let seeking = false;
  let last = performance.now();
  let raf = 0;
  let vw = svg.clientWidth || window.innerWidth;
  let vh = svg.clientHeight || window.innerHeight;

  const builds: BuildRef[] = [];
  svg.querySelectorAll<SVGGElement>("[data-build]").forEach((node) => {
    const parts = new Map<string, SVGGElement[]>();
    node.querySelectorAll<SVGGElement>(":scope > [data-part], :scope > g > [data-part]").forEach((part) => {
      // Parts() is a fragment, so data-part nodes are direct children.
      const name = part.dataset.part || "";
      const list = parts.get(name) ?? [];
      list.push(part);
      parts.set(name, list);
    });
    // Ferris nests a detail group as a direct child; fragment children are direct too.
    // Also catch any data-part that is a descendant but not already recorded, without
    // descending into nested builds (there are none).
    node.querySelectorAll<SVGGElement>("[data-part]").forEach((part) => {
      const name = part.dataset.part || "";
      const list = parts.get(name) ?? [];
      if (!list.includes(part)) list.push(part);
      parts.set(name, list);
    });
    const wire = parts.get("wire")?.[0] ?? null;
    builds.push({
      district: (node.dataset.district || "railway") as District,
      order: parseFloat(node.dataset.order || "0"),
      solid: node.dataset.solid !== "0",
      wire,
      wirePaths: wire ? [...wire.querySelectorAll("path")] : [],
      parts,
    });
  });

  const trees: TreeRef[] = [];
  svg.querySelectorAll<SVGGElement>("[data-tree]").forEach((node) => {
    const grow = node.querySelector("[data-grow]") as SVGGElement | null;
    if (!grow) return;
    trees.push({
      district: (node.dataset.district || "park") as District,
      order: parseFloat(node.dataset.order || "0.6"),
      seed: parseFloat(node.dataset.seed || "0"),
      kind: node.dataset.kind || "round",
      x: parseFloat(node.dataset.x || "0"),
      y: parseFloat(node.dataset.y || "0"),
      grow,
      canopy: grow.querySelector("[data-canopy]"),
    });
  });

  const districtNow: Record<string, number> = {};

  const movers: Mover[] = city.actors.map((actor) => {
    const mover = makeMover(actor);
    const parent = actor.kind === "boat" ? boats : actor.above ? above : groundLife;
    parent.append(mover.root);
    mover.root.style.opacity = "0";
    return mover;
  });

  type Petal = { el: SVGEllipseElement; tree: TreeRef; seed: number; life: number };
  const petals: Petal[] = [];
  for (const tree of trees) {
    if (tree.kind !== "cherry") continue;
    for (let i = 0; i < 4; i++) {
      const petal = el("ellipse", { rx: 1.5, ry: 0.9, fill: i % 2 ? C.blossom : C.blossomDeep, opacity: 0 });
      petalsLayer.append(petal);
      petals.push({ el: petal, tree, seed: tree.seed + i * 1.7, life: (tree.seed * 0.17 + i * 0.23) % 1 });
    }
  }

  type Puff = { el: SVGEllipseElement; x: number; y: number; z: number; seed: number; age: number; dur: number };
  const puffs: Puff[] = [];
  city.smokes.forEach((smoke, s) => {
    for (let i = 0; i < 3; i++) {
      const puff = el("ellipse", { fill: "#D9D0C4", opacity: 0 });
      smokeLayer.append(puff);
      puffs.push({
        el: puff, x: smoke.x, y: smoke.y, z: smoke.z,
        seed: s * 4 + i, age: i * 1.1, dur: 3.4 + i * 0.4,
      });
    }
  });

  const jets = [...svg.querySelectorAll<SVGPathElement>("[data-fx='jet']")];
  const ripples = [...svg.querySelectorAll<SVGEllipseElement>("[data-fx='ripple']")].map((node) => ({
    node,
    rx: parseFloat(node.getAttribute("rx") || "10"),
    ry: parseFloat(node.getAttribute("ry") || "5"),
  }));
  const glows = [...svg.querySelectorAll<SVGElement>("[data-fx='glow']")];

  const ferrisSpin = svg.querySelector<SVGGElement>("[data-ferris-spin]");
  const ferrisCabins = svg.querySelector<SVGGElement>("[data-ferris-cabins]");
  const cabins = ferrisCabins ? [...ferrisCabins.querySelectorAll<SVGGElement>("[data-cabin]")] : [];
  const carousel = svg.querySelector<SVGGElement>("[data-carousel]");
  const horses = carousel ? [...carousel.querySelectorAll<SVGGElement>("[data-horse]")] : [];
  const hourHand = svg.querySelector<SVGGElement>("[data-hour]");
  const minuteHand = svg.querySelector<SVGGElement>("[data-minute]");

  function resize() {
    vw = svg.clientWidth || window.innerWidth;
    vh = svg.clientHeight || window.innerHeight;
    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
  }

  function applyBuild(t: number) {
    for (const node of builds) {
      const dp = districtProgress(node.district, t);
      districtNow[node.district] = dp;
      if (node.district === "grid") {
        const draw = smooth(clamp(t / 4.2, 0, 1));
        const fade = 1 - smooth(clamp((t - 16) / 14, 0, 1));
        if (node.wire) {
          node.wire.style.opacity = String(draw * fade * 0.5);
          const off = String((1 - draw) * 100);
          for (const path of node.wirePaths) path.style.strokeDashoffset = off;
        }
        continue;
      }
      const p = clamp((dp - node.order) / 0.62, 0, 1);
      const draw = band(p, 0, 0.4);
      let wireOp = 0;
      if (!node.solid) wireOp = clamp(p / 0.25, 0, 1);
      else if (p < 0.08) wireOp = p / 0.08;
      else if (p < 0.58) wireOp = 1;
      else wireOp = clamp(1 - (p - 0.58) / 0.34, 0, 1);
      if (node.wire) {
        node.wire.style.opacity = String(wireOp * 0.72);
        const off = String((1 - draw) * 100);
        for (const path of node.wirePaths) path.style.strokeDashoffset = off;
      }
      const set = (name: string, amt: number, rise: number) => {
        const groups = node.parts.get(name);
        if (!groups) return;
        for (const group of groups) {
          if (name === "wire") continue;
          group.style.opacity = String(amt);
          group.setAttribute("transform", `translate(0 ${(1 - amt) * rise})`);
        }
      };
      set("foundation", band(p, 0.02, 0.28), 16);
      set("mass", band(p, 0.14, 0.52), 30);
      set("opening", band(p, 0.4, 0.68), 8);
      set("roof", band(p, 0.48, 0.8), 22);
      set("detail", band(p, 0.66, 0.96), 8);
    }
  }

  function applyTrees(liveTime: number) {
    for (const tree of trees) {
      const dp = districtNow[tree.district] ?? 0;
      const grown = smooth(clamp((dp - tree.order) / 0.36, 0, 1));
      const sway = Math.sin(liveTime * 1.15 + tree.seed) * 1.55;
      tree.grow.style.opacity = String(grown);
      tree.grow.setAttribute("transform", `scale(${(0.25 + 0.75 * grown).toFixed(3)} ${Math.max(0.02, grown).toFixed(3)})`);
      tree.canopy?.setAttribute("transform", `rotate(${sway.toFixed(2)})`);
    }
  }

  function lifeOpacity(district: District) {
    const dp = districtNow[district] ?? 0;
    return smooth(clamp((dp - 0.8) / 0.2, 0, 1));
  }

  function applyActors(dt: number, liveTime: number) {
    for (const mover of movers) {
      const actor = mover.actor;
      const opacity = lifeOpacity(actor.district);
      mover.root.style.opacity = String(opacity);
      if (opacity <= 0.001) continue;
      let hold = false;
      if (actor.kind === "car" || actor.kind === "bus") {
        const period = 240;
        const local = ((mover.along % period) + period) % period;
        const red = Math.floor(liveTime / 3.5 + actor.phase * 0.2) % 2 === 0;
        if (red && local > period - 36 && local < period - 8) hold = true;
      }
      if (!hold) mover.along += dt * actor.speed;
      const sample = pointAlong(actor.path, mover.along, actor.closed !== false);
      const [sx, sy] = iso(sample.x, sample.y, 0);
      if (actor.kind === "person") {
        const phase = liveTime * (mover.dress ? 2.2 : 6.2) + actor.phase;
        const bob = mover.dress ? Math.sin(phase) * 0.25 : Math.abs(Math.sin(phase)) * 0.7;
        const face = sample.dx - sample.dy >= 0 ? 1 : -1;
        const sc = mover.scale;
        mover.root.setAttribute("transform", `translate(${sx.toFixed(2)} ${(sy - bob).toFixed(2)}) scale(${(face * sc).toFixed(3)} ${sc})`);
        if (!mover.dress && mover.legL && mover.legR) {
          const swing = Math.sin(phase) * 26;
          if (!mover.legL.dataset.hip) mover.legL.dataset.hip = mover.legL.getAttribute("transform") || "translate(0 0)";
          if (!mover.legR.dataset.hip) mover.legR.dataset.hip = mover.legR.getAttribute("transform") || "translate(0 0)";
          mover.legL.setAttribute("transform", `${mover.legL.dataset.hip} rotate(${swing.toFixed(1)})`);
          mover.legR.setAttribute("transform", `${mover.legR.dataset.hip} rotate(${(-swing).toFixed(1)})`);
        }
      } else {
        const heading = Math.abs(sample.dx) >= Math.abs(sample.dy) ? "x" : "y";
        const bob = actor.kind === "boat" ? Math.sin(liveTime * 1.4 + actor.phase) * 1.1 : 0;
        mover.root.setAttribute("transform", `translate(${sx.toFixed(2)} ${(sy - bob).toFixed(2)})`);
        for (const key of ["x", "y"] as const) {
          const mesh = mover.meshes[key];
          if (mesh) mesh.style.display = key === heading ? "" : "none";
        }
      }
    }
  }

  function applyFerris(liveTime: number) {
    if (!ferrisSpin || !ferrisCabins) return;
    const cx = parseFloat(ferrisSpin.dataset.cx || "0");
    const cy = parseFloat(ferrisSpin.dataset.cy || "0");
    const r = parseFloat(ferrisCabins.dataset.r || "50");
    const ang = liveTime * 0.32;
    ferrisSpin.setAttribute("transform", `rotate(${((ang * 180) / Math.PI).toFixed(2)} ${cx} ${cy})`);
    cabins.forEach((cabin, i) => {
      const a = ang + (i / cabins.length) * Math.PI * 2;
      cabin.setAttribute("transform", `translate(${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)})`);
    });
  }

  function applyCarousel(liveTime: number) {
    if (!carousel) return;
    const x = parseFloat(carousel.dataset.x || "0");
    const y = parseFloat(carousel.dataset.y || "0");
    const r = parseFloat(carousel.dataset.r || "16");
    horses.forEach((horse, i) => {
      const a = liveTime * 0.75 + (i / horses.length) * Math.PI * 2;
      const bob = Math.abs(Math.sin(a * 2)) * 1.5;
      const [sx, sy] = iso(x + Math.cos(a) * r, y + Math.sin(a) * r, 3.2 + bob);
      horse.setAttribute("transform", `translate(${sx.toFixed(2)} ${sy.toFixed(2)})`);
    });
  }

  function applyClock(liveTime: number) {
    if (hourHand) {
      const cx = hourHand.dataset.cx;
      const cy = hourHand.dataset.cy;
      hourHand.setAttribute("transform", `rotate(${(liveTime * 2).toFixed(2)} ${cx} ${cy})`);
    }
    if (minuteHand) {
      const cx = minuteHand.dataset.cx;
      const cy = minuteHand.dataset.cy;
      minuteHand.setAttribute("transform", `rotate(${(liveTime * 24).toFixed(2)} ${cx} ${cy})`);
    }
  }

  function applyFx(liveTime: number, dt: number) {
    const dash = String(-(liveTime * 22) % 28);
    for (const jet of jets) {
      jet.style.strokeDasharray = "3 8";
      jet.style.strokeDashoffset = dash;
    }
    ripples.forEach((ripple, i) => {
      const pulse = 1 + Math.sin(liveTime * 1.3 + i) * 0.08;
      ripple.node.setAttribute("rx", (ripple.rx * pulse).toFixed(2));
      ripple.node.setAttribute("ry", (ripple.ry * pulse).toFixed(2));
      ripple.node.style.opacity = String(0.28 + Math.sin(liveTime * 1.6 + i) * 0.16);
    });
    glows.forEach((glow, i) => {
      glow.style.opacity = String(0.42 + Math.sin(liveTime * 0.9 + i * 0.7) * 0.18);
    });
    const rail = districtNow.railway ?? 0;
    shadowRail.setAttribute("opacity", (0.16 * clamp(rail * 1.4, 0, 1)).toFixed(3));
    const spread = smooth(clamp((sim - 14) / 40, 0, 1));
    shadowCity.setAttribute("opacity", (0.14 * spread).toFixed(3));
    shadowCity.setAttribute("rx", String(220 + spread * 620));
    shadowCity.setAttribute("ry", String(80 + spread * 230));

    for (const petal of petals) {
      const grown = parseFloat(petal.tree.grow.style.opacity || "0");
      petal.life += dt * 0.22;
      if (petal.life > 1) petal.life -= 1;
      const [sx, sy] = iso(petal.tree.x, petal.tree.y, 0);
      const fall = petal.life;
      const drift = Math.sin(liveTime * 1.3 + petal.seed) * 12 * fall;
      petal.el.setAttribute("cx", (sx + Math.cos(petal.seed) * 6 + drift).toFixed(2));
      petal.el.setAttribute("cy", (sy - 28 + fall * 42).toFixed(2));
      petal.el.setAttribute("transform", `rotate(${(fall * 180 + petal.seed * 20).toFixed(1)} ${petal.el.getAttribute("cx")} ${petal.el.getAttribute("cy")})`);
      const fade = Math.sin(Math.min(1, fall) * Math.PI);
      petal.el.setAttribute("opacity", (fade * grown * 0.85).toFixed(3));
    }

    for (const puff of puffs) {
      puff.age += dt;
      if (puff.age > puff.dur) puff.age = 0;
      const u = puff.age / puff.dur;
      const [sx, sy] = iso(puff.x + Math.sin(liveTime + puff.seed) * 1.5, puff.y, puff.z + u * 16);
      puff.el.setAttribute("cx", (sx + Math.sin(liveTime * 0.8 + puff.seed) * 4).toFixed(2));
      puff.el.setAttribute("cy", sy.toFixed(2));
      puff.el.setAttribute("rx", (2.2 + u * 6).toFixed(2));
      puff.el.setAttribute("ry", (1.3 + u * 3.2).toFixed(2));
      puff.el.setAttribute("opacity", ((1 - u) * 0.28 * clamp(rail, 0, 1)).toFixed(3));
    }
  }

  function applyHud() {
    if (phaseEl) phaseEl.textContent = phaseName(sim);
    const pct = `${(sim / DURATION) * 100}%`;
    if (progressEl) progressEl.style.width = pct;
    if (seekEl && !seeking) seekEl.value = String(sim);
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing && sim < DURATION) sim = Math.min(DURATION, sim + dt * speed);
    if (playing) live += dt * speed;
    const cam = camera(sim, live);
    const [lx, ly] = iso(cam.x, cam.y, 0);
    world.setAttribute("transform", `translate(${vw / 2} ${vh / 2}) scale(${cam.z}) translate(${(-lx).toFixed(2)} ${(-ly).toFixed(2)})`);
    world.style.setProperty("--zoom", cam.z.toFixed(4));
    applyBuild(sim);
    applyTrees(live);
    applyActors(playing ? dt * speed : 0, live);
    applyFerris(live);
    applyCarousel(live);
    applyClock(live);
    applyFx(live, playing ? dt * speed : 0);
    applyHud();
    raf = requestAnimationFrame(frame);
  }

  function onSeekStart() {
    seeking = true;
  }
  function onSeek(event: Event) {
    const value = parseFloat((event.target as HTMLInputElement).value);
    sim = clamp(value, 0, DURATION);
  }
  function onSeekEnd() {
    seeking = false;
  }
  function onKey(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "BUTTON") && event.code !== "Space") return;
    if (event.code === "Space") {
      event.preventDefault();
      playing = !playing;
      onPlaying(playing);
    } else if (event.key === "r" || event.key === "R") {
      sim = 0;
      live = 0;
      for (const mover of movers) mover.along = mover.actor.phase * 6;
      if (!playing) {
        playing = true;
        onPlaying(true);
      }
    }
  }
  function onResize() {
    resize();
  }

  resize();
  seekEl?.addEventListener("pointerdown", onSeekStart);
  seekEl?.addEventListener("input", onSeek);
  seekEl?.addEventListener("pointerup", onSeekEnd);
  seekEl?.addEventListener("change", onSeekEnd);
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  onPlaying(playing);
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      seekEl?.removeEventListener("pointerdown", onSeekStart);
      seekEl?.removeEventListener("input", onSeek);
      seekEl?.removeEventListener("pointerup", onSeekEnd);
      seekEl?.removeEventListener("change", onSeekEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    },
    toggle() {
      playing = !playing;
      onPlaying(playing);
      return playing;
    },
    restart() {
      sim = 0;
      live = 0;
      for (const mover of movers) mover.along = mover.actor.phase * 6;
      if (!playing) {
        playing = true;
        onPlaying(true);
      }
    },
    setSpeed(next: number) {
      speed = next;
    },
    seek(t: number) {
      sim = clamp(t, 0, DURATION);
    },
    playing: () => playing,
  };
}
