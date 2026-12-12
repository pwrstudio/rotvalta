export type ProjectionPoint = {
  id: string
  /** Map coordinates in metres, see `#lib/map/index.ts`. */
  x: number
  y: number
  title: string
}

/**
 * The points on the square where the work is projected onto the ground.
 *
 * PROVISIONAL: these five positions are read off a screenshot of the lighting
 * plan. Six masts stand along the avenue just north of the square, three on
 * each side; five of them carry a projection. The sixth (far end, Konserthuset
 * side, marked magenta in the plan) has none and is left out here.
 * Replace the positions with surveyed ones when the lighting drawings are
 * available; `toMap(lat, lon)` converts WGS84 coordinates.
 */
export const projectionPoints: ProjectionPoint[] = [
  { id: "1", x: 44, y: 10.5, title: "Projektion 1" },
  { id: "2", x: 44, y: -11, title: "Projektion 2" },
  { id: "3", x: 67, y: 10.5, title: "Projektion 3" },
  { id: "4", x: 67, y: -11, title: "Projektion 4" },
  { id: "5", x: 89.5, y: 10.5, title: "Projektion 5" },
]
