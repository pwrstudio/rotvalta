/**
 * Where the round image overlays sit on the map, in map metres
 * (see `#lib/map/index.ts`). Positions and sizes are composed by hand.
 */
export type OverlaySlot = { x: number; y: number; r: number }

/** One overlay per projection point, joined to it by a line. Keyed by point id. */
export const connectedSlots: Record<string, OverlaySlot> = {
  "1": { x: 31, y: 33, r: 11 },
  "2": { x: 27, y: -37, r: 13 },
  "3": { x: 57, y: 31, r: 9 },
  "4": { x: 67, y: -41, r: 12 },
  "5": { x: 99, y: 33, r: 10 },
}

/**
 * The same overlays on a phone: larger, and spread above and below the
 * projection points to use the height of a portrait screen.
 */
export const connectedSlotsPhone: Record<string, OverlaySlot> = {
  "1": { x: 33, y: 44, r: 17 },
  "2": { x: 36, y: -42, r: 17 },
  "3": { x: 60, y: 69, r: 16 },
  "4": { x: 80, y: -48, r: 19 },
  "5": { x: 97, y: 38, r: 17 },
}

/** Overlays that float freely over the plan. Not shown on a phone. */
export const floatingSlots: OverlaySlot[] = [
  { x: -50, y: 4, r: 14 },
  { x: -27, y: -27, r: 9 },
  { x: -14, y: 36, r: 8 },
  { x: -86, y: -60, r: 12 },
  { x: -72, y: 64, r: 11 },
  { x: 2, y: -48, r: 10 },
  { x: 100, y: -32, r: 9 },
]
