import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AppWindow } from "../store/useShellStore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type SnapRegion =
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

const TOPBAR_HEIGHT = 32;

/** Screen rect a window occupies when snapped to a region. */
export const getSnapRect = (region: SnapRegion) => {
  const w = globalThis.innerWidth;
  const h = globalThis.innerHeight - TOPBAR_HEIGHT;
  const halfW = w / 2;
  const halfH = h / 2;
  switch (region) {
    case "left":
      return { x: 0, y: TOPBAR_HEIGHT, width: Math.floor(halfW), height: h };
    case "right":
      return {
        x: Math.ceil(halfW),
        y: TOPBAR_HEIGHT,
        width: Math.floor(halfW),
        height: h,
      };
    case "top":
      return { x: 0, y: TOPBAR_HEIGHT, width: w, height: Math.floor(halfH) };
    case "bottom":
      return {
        x: 0,
        y: TOPBAR_HEIGHT + Math.ceil(halfH),
        width: w,
        height: Math.floor(halfH),
      };
    case "top-left":
      return {
        x: 0,
        y: TOPBAR_HEIGHT,
        width: Math.floor(halfW),
        height: Math.floor(halfH),
      };
    case "top-right":
      return {
        x: Math.ceil(halfW),
        y: TOPBAR_HEIGHT,
        width: Math.floor(halfW),
        height: Math.floor(halfH),
      };
    case "bottom-left":
      return {
        x: 0,
        y: TOPBAR_HEIGHT + Math.ceil(halfH),
        width: Math.floor(halfW),
        height: Math.floor(halfH),
      };
    case "bottom-right":
      return {
        x: Math.ceil(halfW),
        y: TOPBAR_HEIGHT + Math.ceil(halfH),
        width: Math.floor(halfW),
        height: Math.floor(halfH),
      };
  }
};

/** Which snap region a pointer position falls into (null if not near an edge/corner). */
export const detectSnapRegion = (p: {
  x: number;
  y: number;
}): SnapRegion | null => {
  const w = globalThis.innerWidth;
  const h = globalThis.innerHeight;
  const edge = 32;
  const nearLeft = p.x <= edge;
  const nearRight = p.x >= w - edge;
  const nearTop = p.y <= TOPBAR_HEIGHT + edge;
  const nearBottom = p.y >= h - edge;

  const parts: string[] = [];
  if (nearTop) parts.push("top");
  else if (nearBottom) parts.push("bottom");
  if (nearLeft) parts.push("left");
  else if (nearRight) parts.push("right");

  return (parts.join("-") as SnapRegion) || null;
};

/**
 * Dynamic workspaces: the number of workspaces is derived from actual window
 * usage instead of being hardcoded. There is always one empty trailing
 * workspace so users can drag windows into a "new" workspace.
 */
export const getWorkspaceCount = (
  windows: AppWindow[],
  activeWorkspace: number,
): number => {
  const highestUsed = windows.reduce(
    (max, w) => Math.max(max, w.workspaceId),
    0,
  );
  const highest = Math.max(highestUsed, activeWorkspace);
  // Completely empty desktop => a single workspace (indicator hidden).
  if (highest === 0 && windows.length === 0) return 1;
  // Otherwise: highest used workspace + the trailing empty one.
  return Math.max(highest + 2, 2);
};
