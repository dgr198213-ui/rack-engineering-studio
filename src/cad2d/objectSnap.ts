import type { Entity, Point } from '../domain/model'

export type ObjectSnapKind = 'endpoint' | 'intersection' | 'midpoint' | 'center' | 'corner'
export type ObjectSnap = { point: Point; kind: ObjectSnapKind; entityIds: readonly string[] }
type Candidate = ObjectSnap & { priority: number }

function finitePoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y)
}

function addRectCandidates(entity: Entity, candidates: Candidate[]) {
  if (!('bounds' in entity)) return
  const { x, y, width, height } = entity.bounds
  if (![x, y, width, height].every(Number.isFinite) || width < 0 || height < 0) return
  const points: Array<{ point: Point; kind: ObjectSnapKind; priority: number }> = [
    { point: { x, y }, kind: 'corner', priority: 3 },
    { point: { x: x + width, y }, kind: 'corner', priority: 3 },
    { point: { x: x + width, y: y + height }, kind: 'corner', priority: 3 },
    { point: { x, y: y + height }, kind: 'corner', priority: 3 },
    { point: { x: x + width / 2, y }, kind: 'midpoint', priority: 2 },
    { point: { x: x + width, y: y + height / 2 }, kind: 'midpoint', priority: 2 },
    { point: { x: x + width / 2, y: y + height }, kind: 'midpoint', priority: 2 },
    { point: { x, y: y + height / 2 }, kind: 'midpoint', priority: 2 },
    { point: { x: x + width / 2, y: y + height / 2 }, kind: 'center', priority: 4 },
  ]
  for (const candidate of points) candidates.push({ ...candidate, entityIds: [entity.id] })
}

function wallIntersection(a: Extract<Entity, { type: 'wall' }>, b: Extract<Entity, { type: 'wall' }>): Point | null {
  const rx = a.end.x - a.start.x, ry = a.end.y - a.start.y
  const sx = b.end.x - b.start.x, sy = b.end.y - b.start.y
  const denominator = rx * sy - ry * sx
  if (Math.abs(denominator) < 1e-9) return null
  const qpx = b.start.x - a.start.x, qpy = b.start.y - a.start.y
  const t = (qpx * sy - qpy * sx) / denominator
  const u = (qpx * ry - qpy * rx) / denominator
  if (t < 0 || t > 1 || u < 0 || u > 1) return null
  const point = { x: a.start.x + t * rx, y: a.start.y + t * ry }
  return finitePoint(point) ? point : null
}

/** Finds the nearest CAD object snap within a world-space tolerance in millimetres. */
export function findObjectSnap(entities: readonly Entity[], cursor: Point, toleranceMm: number): ObjectSnap | null {
  if (!finitePoint(cursor) || !Number.isFinite(toleranceMm) || toleranceMm < 0) return null
  const candidates: Candidate[] = []
  const walls = entities.filter((entity): entity is Extract<Entity, { type: 'wall' }> => entity.type === 'wall' && finitePoint(entity.start) && finitePoint(entity.end))
  for (const wall of walls) {
    candidates.push(
      { point: wall.start, kind: 'endpoint', entityIds: [wall.id], priority: 0 },
      { point: wall.end, kind: 'endpoint', entityIds: [wall.id], priority: 0 },
      { point: { x: (wall.start.x + wall.end.x) / 2, y: (wall.start.y + wall.end.y) / 2 }, kind: 'midpoint', entityIds: [wall.id], priority: 2 },
    )
  }
  for (const entity of entities) addRectCandidates(entity, candidates)
  for (let i = 0; i < walls.length; i++) {
    for (let j = i + 1; j < walls.length; j++) {
      const point = wallIntersection(walls[i], walls[j])
      if (point) candidates.push({ point, kind: 'intersection', entityIds: [walls[i].id, walls[j].id], priority: 1 })
    }
  }
  const eligible = candidates
    .filter(candidate => finitePoint(candidate.point))
    .map(candidate => ({ candidate, distance: Math.hypot(candidate.point.x - cursor.x, candidate.point.y - cursor.y) }))
    .filter(item => item.distance <= toleranceMm)
    .sort((a, b) => a.distance - b.distance || a.candidate.priority - b.candidate.priority)
  if (!eligible.length) return null
  const { point, kind, entityIds } = eligible[0].candidate
  return { point: { ...point }, kind, entityIds }
}
