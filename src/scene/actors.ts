import type { Actor } from "./types";
import { person } from "./make";

let n = 0;
function id() {
  n += 1;
  return `actor-${n}`;
}

function crowd(
  path: [number, number][],
  district: Actor["district"],
  count: number,
  speed: number,
  variants: number[],
  above = false,
  closed = true,
): Actor[] {
  return variants.slice(0, count).map((variant, i) => person(
    id(),
    path,
    district,
    speed * (0.82 + (i % 5) * 0.08),
    i * 17 + variant * 3,
    variant,
    above,
    closed,
  ));
}

export function actors(): Actor[] {
  const people: Actor[] = [
    ...crowd([[-150, 40], [150, 40], [150, 155], [-150, 155]], "railway", 6, 16, [0, 1, 2, 3, 4, 5]),
    ...crowd([[0, 160], [-20, 110], [0, 40], [16, 90]], "railway", 3, 13, [1, 4, 6], false, false),
    ...crowd([[-520, 176], [-200, 176], [200, 176], [520, 176]], "streets", 7, 18, [0, 2, 5, 7, 1, 3, 4]),
    ...crowd([[-520, -236], [-180, -236], [180, -236], [520, -236]], "streets", 5, 17, [4, 0, 2, 6, 5]),
    ...crowd([[-560, -80], [-560, 80], [-300, 80], [-300, -80]], "park", 4, 14, [2, 3, 6, 1]),
    ...crowd([[-80, 300], [40, 360], [160, 330], [80, 270]], "park", 4, 12, [1, 2, 6, 3]),
    ...crowd([[-480, 40], [-400, 80], [-460, 140], [-520, 100]], "park", 3, 11, [6, 2, 4]),
    ...crowd([[-500, -360], [-420, -300], [-360, -240], [-460, -200], [-520, -280]], "japanese", 5, 11, [6, 2, 0, 1, 7]),
    ...crowd([[340, 140], [460, 148], [600, 136], [700, 120]], "waterfront", 4, 13, [1, 5, 2, 0]),
    ...crowd([[320, -20], [400, -10], [480, 0], [420, 16]], "waterfront", 3, 12, [4, 1, 6]),
    ...crowd([[360, 430], [460, 470], [560, 450], [500, 400]], "waterfront", 3, 12, [5, 3, 2]),
    ...crowd([[-160, -360], [-40, -340], [80, -370], [40, -300], [-80, -310]], "commercial", 5, 14, [0, 4, 1, 7, 2]),
    ...crowd([[300, -360], [380, -330], [460, -300], [400, -250], [320, -280]], "entertainment", 5, 13, [1, 3, 5, 6, 0]),
    // On the suspension bridge deck.
    ...crowd([[560, -390], [650, -378], [740, -366], [800, -356]], "entertainment", 3, 12, [0, 2, 4], true, false),
    // On the green pedestrian bridge.
    ...crowd([[-142, -488], [-104, -488]], "commercial", 2, 10, [1, 5], true, false),
  ];

  const cars: Actor[] = [
    car("streets", [[-560, 208], [560, 208], [560, -208], [-560, -208]], 42, 0, Cbus(0), "car"),
    car("streets", [[-560, 232], [200, 232], [560, 232], [560, 400], [-200, 400], [-560, 400]], 36, 40, Cbus(1), "car"),
    car("streets", [[540, -520], [540, 520], [260, 520], [260, -520]], 40, 15, Cbus(2), "car"),
    car("streets", [[-540, 500], [-540, -500], [-260, -500], [-260, 500]], 38, 70, Cbus(3), "car"),
    car("streets", [[-400, -572], [400, -572], [400, -548], [-400, -548]], 34, 10, Cbus(4), "car"),
    car("commercial", [[-180, -548], [180, -548], [180, -236], [-180, -236]], 32, 25, Cbus(5), "bus"),
    car("streets", [[-200, 208], [200, 208], [260, 80], [260, -180], [-200, -208], [-260, 40]], 44, 55, Cbus(6), "car"),
    car("entertainment", [[300, -548], [540, -548], [540, -250], [300, -250]], 30, 5, Cbus(2), "car"),
    car("waterfront", [[300, 208], [560, 208], [560, 400], [300, 560], [300, 240]], 28, 33, Cbus(0), "bus"),
    car("park", [[-540, 208], [-300, 208], [-300, -180], [-540, -180]], 33, 12, Cbus(4), "car"),
  ];

  const boats: Actor[] = [
    car("waterfront", [[700, -420], [760, -80], [740, 220], [780, 480], [820, 200], [790, -200]], 18, 0, "#F4E7D4", "boat"),
    car("waterfront", [[820, 400], [760, 80], [800, -300], [740, -480]], 16, 40, C.navy, "boat"),
    car("waterfront", [[400, 70], [520, 60], [660, 55], [560, 80], [420, 90]], 14, 8, C.woodLite, "boat"),
  ];

  return [...people, ...cars, ...boats];
}

const C = {
  navy: "#2C3A4A",
  woodLite: "#C4A27A",
};

function Cbus(i: number) {
  return ["#2C3A4A", "#D98978", "#E6C97A", "#8EA086", "#F4E7D4", "#C46A58", "#C9BFAE"][i % 7];
}

function car(
  district: Actor["district"],
  path: [number, number][],
  speed: number,
  phase: number,
  color: string,
  kind: "car" | "bus" | "boat",
): Actor {
  return {
    id: id(),
    kind,
    district,
    path,
    speed,
    phase,
    variant: 0,
    color,
    closed: true,
  };
}
