import type { RackPart, Vec3 } from '../domain/model'
import { createSectionContours } from './sectionProfiles'

/**
 * Renderer-independent display geometry. All coordinates and dimensions are mm.
 * This is not a section model and carries no resistance or connection stiffness.
 */
export type Quaternion = { x: number; y: number; z: number; w: number }

export type PartGeometry3D = {
  partId: string
  kind: RackPart['kind']
  origin: Vec3
  size: Vec3
  axis?: { start: Vec3; end: Vec3 }
  axisFrame?: { length: number; direction: Vec3; midpoint: Vec3; orientation: Quaternion }
  sectionContours?: Vec3[][]
}

function deriveAxisFrame(partId: string, axis: { start: Vec3; end: Vec3 }) {
  const dx = axis.end.x - axis.start.x
  const dy = axis.end.y - axis.start.y
  const dz = axis.end.z - axis.start.z
  const length = Math.hypot(dx, dy, dz)
  if (length <= Number.EPSILON) throw new Error(`Part ${partId} axis must have non-zero length`)
  const direction = { x: dx / length, y: dy / length, z: dz / length }
  // Quaternion rotating the local +Z axis onto the member axis.
  const cross = { x: -direction.y, y: direction.x, z: 0 }
  const w = 1 + direction.z
  const quaternionLength = Math.hypot(cross.x, cross.y, cross.z, w)
  const orientation = direction.z < -1 + 1e-10
    ? { x: 1, y: 0, z: 0, w: 0 }
    : { x: cross.x / quaternionLength, y: cross.y / quaternionLength, z: cross.z / quaternionLength, w: w / quaternionLength }
  return {
    length,
    direction,
    orientation,
    midpoint: {
      x: (axis.start.x + axis.end.x) / 2,
      y: (axis.start.y + axis.end.y) / 2,
      z: (axis.start.z + axis.end.z) / 2,
    },
  }
}

export function rackPartToGeometry3D(part: RackPart): PartGeometry3D {
  const values = [part.x, part.y, part.z, part.width, part.depth, part.height]
  if (!values.every(Number.isFinite)) throw new Error(`Part ${part.id} contains non-finite geometry`)
  if (part.width <= 0 || part.depth <= 0 || part.height <= 0) {
    throw new Error(`Part ${part.id} must have positive dimensions`)
  }
  const axis = part.axis
  if (axis) {
    const axisValues = [axis.start.x, axis.start.y, axis.start.z, axis.end.x, axis.end.y, axis.end.z]
    if (!axisValues.every(Number.isFinite)) throw new Error(`Part ${part.id} contains a non-finite axis`)
  }
  return {
    partId: part.id,
    kind: part.kind,
    origin: { x: part.x, y: part.y, z: part.z },
    size: { x: part.width, y: part.depth, z: part.height },
    ...(part.sectionProfile ? { sectionContours: createSectionContours(part.sectionProfile) } : {}),
    ...(axis ? {
      axis: { start: { ...axis.start }, end: { ...axis.end } },
      axisFrame: deriveAxisFrame(part.id, axis),
    } : {}),
  }
}

export function rackPartsToGeometry3D(parts: readonly RackPart[]): PartGeometry3D[] {
  return parts.map(rackPartToGeometry3D)
}
