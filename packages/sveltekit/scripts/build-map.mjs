// Builds the static map of Götaplatsen used by the site.
//
//   node scripts/build-map.mjs            re-process the stored OpenStreetMap extract
//   node scripts/build-map.mjs --fetch    download a fresh extract first (one request to Overpass)
//
// Input:  scripts/gotaplatsen.osm.json   raw OpenStreetMap extract (© OpenStreetMap contributors, ODbL)
// Output: src/lib/map/gotaplatsen.json   projected geometry as SVG path data, 1 unit = 1 metre
//
// The site never talks to a map service: it only imports the output file.
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const RAW = path.join(here, 'gotaplatsen.osm.json');
const QUERY = path.join(here, 'gotaplatsen.overpassql');
const OUT = path.join(here, '../src/lib/map/gotaplatsen.json');

// --- Projection -------------------------------------------------------------
// Local metres around the Poseidon fountain, rotated so that Kungsportsavenyn
// runs horizontally, with Konstmuseet at the left end.
const ORIGIN = { lat: 57.69717, lon: 11.97958 };
const AXIS_BEARING = 142; // compass bearing of the avenue, looking towards the museum
// Visible frame in rotated metres: x = along the avenue, away from the museum; y = down the page.
// Generous on purpose: the page decides how much of it to show.
const FRAME = { minX: -150, maxX: 230, minY: -215, maxY: 215 };

const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON = 111320 * Math.cos((ORIGIN.lat * Math.PI) / 180);
const rot = (AXIS_BEARING * Math.PI) / 180;

const project = ({ lat, lon }) => {
	const east = (lon - ORIGIN.lon) * M_PER_DEG_LON;
	const north = (lat - ORIGIN.lat) * M_PER_DEG_LAT;
	// "along" points up the avenue towards the museum, "across" to its right.
	const along = east * Math.sin(rot) + north * Math.cos(rot);
	const across = east * Math.cos(rot) - north * Math.sin(rot);
	return [-along, -across];
};

// --- Load -------------------------------------------------------------------
if (process.argv.includes('--fetch')) {
	const res = await fetch('https://overpass-api.de/api/interpreter', {
		method: 'POST',
		headers: { 'User-Agent': 'static-map-build/1.0' },
		body: new URLSearchParams({ data: fs.readFileSync(QUERY, 'utf8') })
	});
	if (!res.ok) throw new Error(`Overpass request failed: ${res.status}`);
	fs.writeFileSync(RAW, JSON.stringify(await res.json()));
}

const osm = JSON.parse(fs.readFileSync(RAW, 'utf8'));
const nodes = new Map();
const ways = new Map();
// The extract lists some elements twice: once with tags, once as bare geometry
// pulled in by a relation. Keep the tagged copy.
for (const el of osm.elements) {
	const index = el.type === 'node' ? nodes : el.type === 'way' ? ways : null;
	if (index && !(index.get(el.id)?.tags && !el.tags)) index.set(el.id, el);
}

// --- Geometry helpers -------------------------------------------------------
const r1 = (n) => Math.round(n * 10) / 10;
const wayPoints = (way) => way.nodes.map((id) => project(nodes.get(id)));
const isClosed = (way) => way.nodes.length > 3 && way.nodes[0] === way.nodes.at(-1);

const inFrame = (points, margin = 0) =>
	points.some(
		([x, y]) =>
			x >= FRAME.minX - margin &&
			x <= FRAME.maxX + margin &&
			y >= FRAME.minY - margin &&
			y <= FRAME.maxY + margin
	);

const toPath = (points, close) =>
	points.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('') + (close ? 'Z' : '');

// Stitch the member ways of a multipolygon into closed rings of node ids.
const stitchRings = (memberWays) => {
	const open = memberWays.map((w) => [...w.nodes]);
	const rings = [];
	while (open.length) {
		const ring = open.shift();
		while (ring[0] !== ring.at(-1)) {
			const i = open.findIndex((w) => w[0] === ring.at(-1) || w.at(-1) === ring.at(-1));
			if (i === -1) break;
			const next = open.splice(i, 1)[0];
			if (next[0] !== ring.at(-1)) next.reverse();
			ring.push(...next.slice(1));
		}
		if (ring[0] === ring.at(-1)) rings.push(ring);
	}
	return rings.map((ring) => ring.map((id) => project(nodes.get(id))));
};

// Every area (closed way or multipolygon) as { tags, rings }.
const areas = [];
const usedInRelation = new Set();
for (const el of osm.elements) {
	if (el.type !== 'relation' || el.tags?.type !== 'multipolygon') continue;
	const members = el.members.filter((m) => m.type === 'way' && ways.has(m.ref));
	const rings = [
		...stitchRings(members.filter((m) => m.role !== 'inner').map((m) => ways.get(m.ref))),
		...stitchRings(members.filter((m) => m.role === 'inner').map((m) => ways.get(m.ref)))
	];
	if (rings.length) areas.push({ tags: el.tags, rings });
	// Untagged member ways only exist to carry the relation's outline.
	for (const m of members) if (!ways.get(m.ref).tags) usedInRelation.add(m.ref);
}
for (const way of ways.values()) {
	if (!way.tags || usedInRelation.has(way.id) || !isClosed(way)) continue;
	areas.push({ tags: way.tags, rings: [wayPoints(way)] });
}

const areaPath = (area) => area.rings.map((ring) => toPath(ring, true)).join('');
const pickAreas = (test) =>
	areas.filter((a) => test(a.tags) && a.rings.some((ring) => inFrame(ring, 20)));
const pickLines = (test) =>
	[...ways.values()]
		.filter((w) => w.tags && test(w.tags, w))
		.map(wayPoints)
		.filter((points) => inFrame(points, 20));
const joinPaths = (paths) => paths.join('');

// Area-weighted centre of a ring, so labels land on the mass of a building.
const ringArea = (ring) =>
	ring.reduce((sum, [x, y], i) => {
		const [nx, ny] = ring[(i + 1) % ring.length];
		return sum + (x * ny - nx * y);
	}, 0) / 2;

const centroid = (ring) => {
	const area = ringArea(ring);
	let cx = 0;
	let cy = 0;
	ring.forEach(([x, y], i) => {
		const [nx, ny] = ring[(i + 1) % ring.length];
		const cross = x * ny - nx * y;
		cx += (x + nx) * cross;
		cy += (y + ny) * cross;
	});
	return [r1(cx / (6 * area)), r1(cy / (6 * area))];
};

// --- Layers -----------------------------------------------------------------
const isBuilding = (t) => t.building && t.building !== 'roof';
// OpenStreetMap name -> label shown on the map.
const LANDMARKS = {
	'Göteborgs konstmuseum': 'Konstmuseet',
	'Göteborgs Konserthus': 'Konserthuset',
	'Göteborgs Stadsteater': 'Stadsteatern',
	'Stadsbiblioteket på Götaplatsen': 'Stadsbiblioteket',
	'Göteborgs konsthall': 'Konsthallen'
};
const isLandmark = (t) => t.name in LANDMARKS;

const roadLines = (kinds) =>
	joinPaths(
		pickLines((t, w) => kinds.includes(t.highway) && !t.area && !(isClosed(w) && t.place)).map(
			(p) => toPath(p, false)
		)
	);

const layers = {
	// Paved pedestrian surfaces: the square itself and neighbouring plazas.
	square: joinPaths(
		pickAreas(
			(t) => t['area:highway'] === 'pedestrian' || t.place === 'square' || t.highway === 'pedestrian'
		).map(areaPath)
	),
	steps: joinPaths(pickAreas((t) => t['area:highway'] === 'steps').map(areaPath)),
	green: joinPaths(
		pickAreas(
			(t) => t.leisure === 'park' || ['grass', 'forest'].includes(t.landuse) || t.natural === 'wood'
		).map(areaPath)
	),
	buildings: joinPaths(pickAreas((t) => isBuilding(t) && !isLandmark(t)).map(areaPath)),
	landmarks: joinPaths(pickAreas((t) => isBuilding(t) && isLandmark(t)).map(areaPath)),
	water: joinPaths(pickAreas((t) => t.amenity === 'fountain' || t.natural === 'water').map(areaPath)),
	streets: roadLines(['tertiary', 'secondary', 'residential', 'unclassified']),
	lanes: roadLines(['service']),
	paths: roadLines(['footway', 'path', 'cycleway']),
	stairs: roadLines(['steps']),
	tram: joinPaths(pickLines((t) => t.railway === 'tram').map((p) => toPath(p, false)))
};

const trees = [...nodes.values()]
	.filter((n) => n.tags?.natural === 'tree')
	.map(project)
	.filter((p) => inFrame([p], 5))
	.map(([x, y]) => [r1(x), r1(y)]);

// --- Labels -----------------------------------------------------------------
const pointInRings = ([px, py], rings) => {
	let inside = false;
	for (const ring of rings) {
		for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
			const [xi, yi] = ring[i];
			const [xj, yj] = ring[j];
			if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
		}
	}
	return inside;
};

const distanceToEdges = ([px, py], rings) => {
	let best = Infinity;
	for (const ring of rings) {
		for (let i = 0; i < ring.length - 1; i++) {
			const [ax, ay] = ring[i];
			const [bx, by] = ring[i + 1];
			const dx = bx - ax;
			const dy = by - ay;
			const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
			best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
		}
	}
	return best;
};

// Put a label in the bulkiest part of its building: the spot furthest from any
// wall. Where a whole stretch is equally deep (a plain rectangle), take the
// point of that stretch nearest the building's centre.
const labelPoint = (rings) => {
	const outer = rings.reduce((a, b) => (Math.abs(ringArea(b)) > Math.abs(ringArea(a)) ? b : a));
	const xs = outer.map((p) => p[0]);
	const ys = outer.map((p) => p[1]);
	const candidates = [];
	for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1) {
		for (let y = Math.min(...ys); y <= Math.max(...ys); y += 1) {
			if (pointInRings([x, y], rings)) candidates.push({ x, y, depth: distanceToEdges([x, y], rings) });
		}
	}
	const deepest = Math.max(...candidates.map((c) => c.depth));
	const [cx, cy] = centroid(outer);
	const best = candidates
		.filter((c) => c.depth >= deepest - 1.5)
		.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0];
	return [r1(best.x), r1(best.y)];
};

const labels = Object.entries(LANDMARKS).map(([osmName, name]) => {
	const area = areas.find((a) => a.tags.name === osmName && isBuilding(a.tags));
	return { name, at: labelPoint(area.rings) };
});

const poseidon = [...nodes.values()].find((n) => n.tags?.name === 'Poseidon');

const out = {
	source: 'OpenStreetMap contributors (ODbL)',
	extractedAt: osm.osm3s?.timestamp_osm_base ?? null,
	projection: { origin: ORIGIN, axisBearing: AXIS_BEARING, metresPerDegLat: M_PER_DEG_LAT, metresPerDegLon: r1(M_PER_DEG_LON) },
	viewBox: [FRAME.minX, FRAME.minY, FRAME.maxX - FRAME.minX, FRAME.maxY - FRAME.minY],
	layers,
	trees,
	labels,
	poseidon: poseidon ? project(poseidon).map(r1) : null
};

fs.writeFileSync(OUT, JSON.stringify(out));
const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} kB`;
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${kb(JSON.stringify(out))})`);
for (const [name, d] of Object.entries(layers)) console.log(`  ${name.padEnd(10)} ${kb(d)}`);
console.log(`  trees      ${trees.length}`);
console.log(`  labels     ${labels.map((l) => `${l.name} ${l.at}`).join(' | ')}`);
