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
  profileEdges?: Array<{ start: Vec3; end: Vec3 }>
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


function defaultMemberAxis(part: RackPart): { start: Vec3; end: Vec3 } | undefined {
  if (part.axis) return part.axis
  if (part.kind === 'upright') return {
    start: { x: part.x + part.width / 2, y: part.y + part.depth / 2, z: part.z },
    end: { x: part.x + part.width / 2, y: part.y + part.depth / 2, z: part.z + part.height },
  }
  if (part.kind === 'beam' || part.kind === 'horizontal') return {
    start: { x: part.x, y: part.y + part.depth / 2, z: part.z + part.height / 2 },
    end: { x: part.x + part.width, y: part.y + part.depth / 2, z: part.z + part.height / 2 },
  }
  return undefined
}

function rotateByQuaternion(point: Vec3, q: Quaternion): Vec3 {
  const ix = q.w * point.x + q.y * point.z - q.z * point.y
  const iy = q.w * point.y + q.z * point.x - q.x * point.z
  const iz = q.w * point.z + q.x * point.y - q.y * point.x
  const iw = -q.x * point.x - q.y * point.y - q.z * point.z
  return {
    x: ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y,
    y: iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z,
    z: iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x,
  }
}

function buildProfileWireframe(part: RackPart, axisFrame: NonNullable<PartGeometry3D['axisFrame']>, contours: Vec3[][]) {
  const edges: Array<{ start: Vec3; end: Vec3 }> = []
  const halfLength = axisFrame.length / 2
  const { orientation, midpoint } = axisFrame
  for (const contour of contours) {
    const local = contour.slice(0, -1).map(point => ({ x: point.x - (part.sectionProfile!.widthMm / 2), y: point.y - (part.sectionProfile!.depthMm / 2), z: 0 }))
    const startRing = local.map(point => {
      const rotated = rotateByQuaternion({ ...point, z: -halfLength }, orientation)
      return { x: midpoint.x + rotated.x, y: midpoint.y + rotated.y, z: midpoint.z + rotated.z }
    })
    const endRing = local.map(point => {
      const rotated = rotateByQuaternion({ ...point, z: halfLength }, orientation)
      return { x: midpoint.x + rotated.x, y: midpoint.y + rotated.y, z: midpoint.z + rotated.z }
    })
    for (let i = 0; i < local.length; i++) {
      const next = (i + 1) % local.length
      edges.push({ start: startRing[i], end: startRing[next] })
      edges.push({ start: endRing[i], end: endRing[next] })
      edges.push({ start: startRing[i], end: endRing[i] })
    }
  }
  return edges
}

export function rackPartToGeometry3D(part: RackPart): PartGeometry3D {
  const values = [part.x, part.y, part.z, part.width, part.depth, part.height]
  if (!values.every(Number.isFinite)) throw new Error(`Part ${part.id} contains non-finite geometry`)
  if (part.width <= 0 || part.depth <= 0 || part.height <= 0) {
    throw new Error(`Part ${part.id} must have positive dimensions`)
  }
  const axis = defaultMemberAxis(part)
  if (axis) {
    const axisValues = [axis.start.x, axis.start.y, axis.start.z, axis.end.x, axis.end.y, axis.end.z]
    if (!axisValues.every(Number.isFinite)) throw new Error(`Part ${part.id} contains a non-finite axis`)
  }
  const sectionContours = part.sectionProfile ? createSectionContours(part.sectionProfile) : undefined
  const axisFrame = axis ? deriveAxisFrame(part.id, axis) : undefined
  return {
    partId: part.id,
    kind: part.kind,
    origin: { x: part.x, y: part.y, z: part.z },
    size: { x: part.width, y: part.depth, z: part.height },
    ...(sectionContours ? { sectionContours } : {}),
    ...(axis ? {
      axis: { start: { ...axis.start }, end: { ...axis.end } },
      axisFrame,
    } : {}),
    ...(sectionContours && axisFrame ? { profileEdges: buildProfileWireframe(part, axisFrame, sectionContours) } : {}),
  }
}

export function rackPartsToGeometry3D(parts: readonly RackPart[]): PartGeometry3D[] {
  return parts.map(rackPartToGeometry3D)
}
