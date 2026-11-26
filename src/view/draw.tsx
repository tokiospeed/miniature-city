import { memo } from "react";
import { blob } from "../iso/arch";
import { screenOf } from "../iso/math";
import { C } from "../iso/palette";
import { city } from "../scene/city";
import type { Build, CarouselSpec, ClockSpec, FerrisSpec, Item, Shape, TreeSpec } from "../scene/types";

const LAYERS = ["foundation", "mass", "opening", "roof", "detail"] as const;

function classFor(sw: Shape["sw"]) {
  if (sw === 2) return "sb";
  if (sw === 0) return "sf";
  return "s";
}

function ShapeEl({ s }: { s: Shape }) {
  const cls = s.stroke && s.stroke !== "none" ? classFor(s.sw) : undefined;
  if (s.k === "e") {
    return (
      <ellipse
        cx={s.cx}
        cy={s.cy}
        rx={s.rx}
        ry={s.ry}
        fill={s.fill}
        stroke={s.stroke ?? "none"}
        className={cls}
        opacity={s.op}
        strokeOpacity={s.so}
        data-fx={s.fx}
      />
    );
  }
  return (
    <path
      d={s.d}
      fill={s.fill}
      stroke={s.stroke ?? "none"}
      className={cls}
      opacity={s.op}
      strokeOpacity={s.so}
      data-fx={s.fx}
    />
  );
}

function Parts({ shapes }: { shapes: Shape[] }) {
  const wire = shapes.filter((s) => (s.ink || s.wireOnly) && s.k === "p" && s.d);
  return (
    <>
      <g data-part="wire">
        {wire.map((s, i) => (
          <path key={i} d={s.d} pathLength={100} />
        ))}
      </g>
      {LAYERS.map((layer) => {
        const group = shapes.filter((s) => s.layer === layer && !s.wireOnly);
        if (!group.length) return null;
        return (
          <g data-part={layer} key={layer}>
            {group.map((s, i) => (
              <ShapeEl key={i} s={s} />
            ))}
          </g>
        );
      })}
    </>
  );
}

function BuildView({ build }: { build: Build }) {
  const solid = build.shapes.some((s) => !s.wireOnly);
  return (
    <g data-build data-district={build.district} data-order={build.order} data-solid={solid ? "1" : "0"}>
      <Parts shapes={build.shapes} />
    </g>
  );
}

function Round({ seed }: { seed: number }) {
  return (
    <>
      <path d="M-1.6,0 L-0.55,-15 L0.7,-15 L1.7,0 Z" fill={C.trunk} />
      <g data-canopy>
        <path d={blob(0, -27, 15.5, seed)} fill={C.leafDeep} stroke={C.ink} className="sf" strokeOpacity={0.35} />
        <path d={blob(-3, -33, 11.5, seed + 2, 0.8)} fill={C.leaf} />
        <path d={blob(2.5, -37, 7.5, seed + 5, 0.72)} fill={C.leafLite} />
      </g>
    </>
  );
}

function Cherry({ seed }: { seed: number }) {
  return (
    <>
      <path d="M-1.2,0 L-0.3,-14 L0.5,-14 L1.3,0 Z" fill={C.trunk} />
      <g data-canopy>
        <path d="M0,-6 L-7,-16 M0,-8 L6,-18 M-1,-12 L-2,-22 M1,-10 L4,-20" fill="none" stroke={C.trunk} className="sf" strokeOpacity={0.7} />
        <path d={blob(-2, -26, 13, seed)} fill={C.blossomDeep} stroke={C.ink} className="sf" strokeOpacity={0.22} />
        <path d={blob(4, -32, 10, seed + 1.7, 0.84)} fill={C.blossom} />
        <path d={blob(-1, -36, 6.5, seed + 3, 0.75)} fill={C.blossomLite} />
      </g>
    </>
  );
}

function Pine() {
  return (
    <>
      <path d="M-1.1,0 L-0.4,-12 L0.5,-12 L1.2,0 Z" fill={C.trunk} />
      <g data-canopy>
        <path d="M0,-44 L-9,-22 L9,-22 Z" fill={C.oliveDeep} stroke={C.ink} className="sf" strokeOpacity={0.3} />
        <path d="M0,-32 L-12,-14 L12,-14 Z" fill={C.olive} stroke={C.ink} className="sf" strokeOpacity={0.25} />
        <path d="M0,-20 L-14,-2 L14,-2 Z" fill={C.sage} stroke={C.ink} className="sf" strokeOpacity={0.25} />
      </g>
    </>
  );
}

function TreeView({ tree }: { tree: TreeSpec }) {
  const { sx, sy } = screenOf(tree.x, tree.y, 0);
  return (
    <g
      data-tree
      data-district={tree.district}
      data-order={tree.order}
      data-seed={tree.seed}
      data-kind={tree.kind}
      data-x={tree.x}
      data-y={tree.y}
      transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${tree.scale.toFixed(3)})`}
    >
      <g data-grow>
        <ellipse cx={4} cy={2.5} rx={13} ry={5.2} fill="#000" opacity={0.06} />
        {tree.kind === "pine" ? <Pine /> : tree.kind === "cherry" ? <Cherry seed={tree.seed} /> : <Round seed={tree.seed} />}
      </g>
    </g>
  );
}

function FerrisView({ spec }: { spec: FerrisSpec }) {
  const { sx, sy } = screenOf(spec.x, spec.y, spec.z);
  const r = spec.r;
  const spokes = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    spokes.push(
      <line
        key={i}
        x1={sx}
        y1={sy}
        x2={sx + Math.cos(a) * r}
        y2={sy + Math.sin(a) * r}
        stroke={C.ink}
        className="sf"
        strokeOpacity={0.75}
      />,
    );
  }
  const colors = [C.coral, C.cream, C.sage, C.navy, C.yellow, C.blossom, C.terracotta, C.slateLite, C.gold, C.white];
  return (
    <g data-build data-district={spec.district} data-order={spec.order} data-solid="1">
      <Parts shapes={spec.supports} />
      <g data-part="detail">
        <g data-ferris-spin data-cx={sx} data-cy={sy}>
          <circle cx={sx} cy={sy} r={r} fill="none" stroke={C.ink} className="sb" />
          <circle cx={sx} cy={sy} r={r * 0.16} fill="none" stroke={C.inkSoft} className="sf" />
          <circle cx={sx} cy={sy} r={4.5} fill={C.gold} stroke={C.ink} className="sf" />
          {spokes}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={`h${i}`} cx={sx + Math.cos(a) * r} cy={sy + Math.sin(a) * r} r={1.5} fill={C.charcoal} />;
          })}
        </g>
        <g data-ferris-cabins data-cx={sx} data-cy={sy} data-r={r}>
          {colors.map((color, i) => (
            <g key={i} data-cabin>
              <rect x={-5.5} y={1} width={11} height={7.5} rx={1.4} fill={color} stroke={C.ink} className="sf" />
              <path d="M-6.5,1 L0,-4.2 L6.5,1 Z" fill={C.navyDeep} stroke={C.ink} className="sf" />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

function CarouselView({ spec }: { spec: CarouselSpec }) {
  const colors = [C.coral, C.cream, C.navy, C.sage, C.yellow, C.blossom];
  return (
    <g data-build data-district={spec.district} data-order={spec.order} data-solid="1">
      <Parts shapes={spec.shapes} />
      <g data-part="detail">
        <g data-carousel data-x={spec.x} data-y={spec.y} data-r={spec.r}>
          {colors.map((color, i) => (
            <g key={i} data-horse>
              <line x1={0} y1={0} x2={0} y2={-11} stroke={C.gold} className="s" />
              <ellipse cx={0} cy={-12} rx={5} ry={2.5} fill={color} stroke={C.ink} className="sf" />
              <circle cx={3.2} cy={-13.2} r={1.5} fill={C.skin} />
              <path d="M-1.2,-12.2 L1.2,-15.4 L3.4,-12.4" fill={C.navy} />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

function ClockView({ spec }: { spec: ClockSpec }) {
  const base = screenOf(spec.x, spec.y, 0);
  const head = screenOf(spec.x, spec.y, 23);
  return (
    <g data-build data-district={spec.district} data-order={spec.order} data-solid="1">
      <g data-part="detail">
        <line x1={base.sx} y1={base.sy} x2={head.sx} y2={head.sy} stroke={C.charcoal} className="s" />
        <circle cx={head.sx} cy={head.sy + 8} r={3.2} fill={C.charcoal} />
        <circle cx={head.sx} cy={head.sy} r={8.2} fill={C.cream} stroke={C.gold} className="s" />
        <circle cx={head.sx} cy={head.sy} r={6.6} fill={C.white} stroke={C.ink} className="sf" />
        {[0, 90, 180, 270].map((deg) => {
          const a = (deg * Math.PI) / 180;
          return (
            <circle
              key={deg}
              cx={head.sx + Math.cos(a) * 5.2}
              cy={head.sy + Math.sin(a) * 5.2}
              r={0.6}
              fill={C.ink}
            />
          );
        })}
        <g data-hour data-cx={head.sx} data-cy={head.sy}>
          <line x1={head.sx} y1={head.sy} x2={head.sx} y2={head.sy - 3.6} stroke={C.ink} className="s" />
        </g>
        <g data-minute data-cx={head.sx} data-cy={head.sy}>
          <line x1={head.sx} y1={head.sy} x2={head.sx + 5} y2={head.sy} stroke={C.ink} className="sf" />
        </g>
        <circle cx={head.sx} cy={head.sy} r={0.9} fill={C.gold} />
      </g>
    </g>
  );
}

function DrawItem({ item }: { item: Item }) {
  if (item.kind === "build") return <BuildView build={item.build} />;
  if (item.kind === "tree") return <TreeView tree={item.tree} />;
  if (item.kind === "ferris") return <FerrisView spec={item.ferris} />;
  if (item.kind === "carousel") return <CarouselView spec={item.carousel} />;
  return <ClockView spec={item.clock} />;
}

export const Scene = memo(function Scene() {
  return (
    <g id="world">
      <ellipse id="shadow-rail" cx={0} cy={36} rx={210} ry={78} fill="#000" opacity={0} filter="url(#soft)" />
      <ellipse id="shadow-city" cx={40} cy={20} rx={180} ry={70} fill="#000" opacity={0} filter="url(#soft)" />
      {city.ground.map((item, i) => (
        <DrawItem key={`g${i}`} item={item} />
      ))}
      {city.objects.map((item, i) => (
        <DrawItem key={`o${i}`} item={item} />
      ))}
      <g id="life-boats" />
      <g id="life-ground" />
      {city.over.map((item, i) => (
        <DrawItem key={`v${i}`} item={item} />
      ))}
      <g id="life-above" />
      <g id="life-petals" />
      <g id="life-smoke" />
    </g>
  );
});
