export type District =
  | "grid"
  | "railway"
  | "streets"
  | "waterfront"
  | "japanese"
  | "park"
  | "commercial"
  | "entertainment";

export type LayerName = "foundation" | "mass" | "opening" | "roof" | "detail";

export type Fx = "jet" | "ripple" | "glow";

export interface Shape {
  k: "p" | "e";
  d?: string;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  fill: string;
  stroke?: string;
  /** 0 fine, 1 normal, 2 bold */
  sw?: 0 | 1 | 2;
  op?: number;
  so?: number;
  layer: LayerName;
  ink?: boolean;
  /** Outline only — used for the plan grid. */
  wireOnly?: boolean;
  fx?: Fx;
}

export interface Build {
  id: string;
  district: District;
  /** Stagger start inside the district, 0–0.6. */
  order: number;
  shapes: Shape[];
}

export interface TreeSpec {
  id: string;
  district: District;
  order: number;
  x: number;
  y: number;
  kind: "round" | "cherry" | "pine";
  scale: number;
  seed: number;
}

export interface FerrisSpec {
  x: number;
  y: number;
  z: number;
  r: number;
  district: District;
  order: number;
  supports: Shape[];
}

export interface CarouselSpec {
  x: number;
  y: number;
  r: number;
  district: District;
  order: number;
  shapes: Shape[];
}

export interface ClockSpec {
  x: number;
  y: number;
  district: District;
  order: number;
}

export type Pass = "ground" | "object" | "over";

export type Item =
  | { kind: "build"; sort: number; pass: Pass; build: Build }
  | { kind: "tree"; sort: number; pass: "object"; tree: TreeSpec }
  | { kind: "ferris"; sort: number; pass: "object"; ferris: FerrisSpec }
  | { kind: "carousel"; sort: number; pass: "object"; carousel: CarouselSpec }
  | { kind: "clock"; sort: number; pass: "object"; clock: ClockSpec };

export interface Actor {
  id: string;
  kind: "person" | "car" | "bus" | "boat";
  district: District;
  path: [number, number][];
  speed: number;
  phase: number;
  variant: number;
  color: string;
  above?: boolean;
  closed?: boolean;
}

export interface CityData {
  ground: Item[];
  objects: Item[];
  over: Item[];
  actors: Actor[];
  smokes: { x: number; y: number; z: number }[];
}

let seq = 0;
export function uid(prefix: string) {
  seq += 1;
  return `${prefix}-${seq}`;
}
