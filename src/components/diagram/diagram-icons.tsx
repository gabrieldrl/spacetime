import type { SVGProps } from "react";

const ICON = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Light rays: the two dashed 45° lines of light through a point. */
export function LightRaysIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...ICON} {...props}>
      <path d="M5 5l14 14M19 5L5 19" strokeDasharray="3 3" />
    </svg>
  );
}

/** Unit ticks: an axis with marks along it. */
export function UnitTicksIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...ICON} {...props}>
      <path d="M3 15h18M6 15v-4M10 15v-4M14 15v-4M18 15v-4" />
    </svg>
  );
}
