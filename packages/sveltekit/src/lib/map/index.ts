import map from './gotaplatsen.json'

/**
 * Static map of Götaplatsen, generated once by `scripts/build-map.mjs`.
 * Coordinates are metres: x along Kungsportsavenyn (away from Konstmuseet,
 * which sits at the left), y down the page, with the Poseidon fountain near
 * the origin.
 */
export const placeMap = map as {
  source: string
  extractedAt: string | null
  projection: {
    origin: { lat: number; lon: number }
    axisBearing: number
    metresPerDegLat: number
    metresPerDegLon: number
  }
  viewBox: [number, number, number, number]
  layers: Record<
    | "square"
    | "steps"
    | "green"
    | "buildings"
    | "landmarks"
    | "water"
    | "streets"
    | "lanes"
    | "paths"
    | "stairs"
    | "tram",
    string
  >
  trees: [number, number][]
  labels: { name: string; at: [number, number] }[]
  poseidon: [number, number] | null
}

/** Convert a surveyed position (WGS84) to map coordinates. */
export const toMap = (lat: number, lon: number): { x: number; y: number } => {
  const { origin, axisBearing, metresPerDegLat, metresPerDegLon } =
    placeMap.projection
  const east = (lon - origin.lon) * metresPerDegLon
  const north = (lat - origin.lat) * metresPerDegLat
  const rot = (axisBearing * Math.PI) / 180
  return {
    x: -(east * Math.sin(rot) + north * Math.cos(rot)),
    y: -(east * Math.cos(rot) - north * Math.sin(rot)),
  }
}
