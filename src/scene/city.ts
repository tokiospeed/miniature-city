import { actors } from "./actors";
import { commercialItems } from "./commercial";
import { entertainmentItems } from "./entertainment";
import { gridItems, groundItems } from "./ground";
import { japaneseItems } from "./japanese";
import { treeRow } from "./make";
import { parkItems } from "./park";
import { railwayItems } from "./railway";
import type { CityData, Item } from "./types";
import { waterfrontItems } from "./waterfront";

function buildCity(): CityData {
  const items: Item[] = [
    ...gridItems(),
    ...groundItems(),
    ...railwayItems(),
    ...waterfrontItems(),
    ...japaneseItems(),
    ...parkItems(),
    ...commercialItems(),
    ...entertainmentItems(),
    ...treeRow(-530, 164, -250, 164, 4, "round", "streets", 0.68, 0.72),
    ...treeRow(250, 164, 540, 164, 4, "round", "streets", 0.7, 0.72),
    ...treeRow(-520, -252, -250, -252, 3, "round", "streets", 0.72, 0.66),
    ...treeRow(270, -252, 540, -252, 3, "cherry", "streets", 0.74, 0.68),
    ...treeRow(-210, -248, 200, -248, 4, "round", "streets", 0.7, 0.62),
  ];
  const bySort = (a: Item, b: Item) => a.sort - b.sort;
  return {
    ground: items.filter((item) => item.pass === "ground").sort(bySort),
    objects: items.filter((item) => item.pass === "object").sort(bySort),
    over: items.filter((item) => item.pass === "over").sort(bySort),
    actors: actors(),
    smokes: [
      { x: -52, y: -96, z: 86 },
      { x: 52, y: -98, z: 90 },
    ],
  };
}

export const city: CityData = buildCity();
