import type { RackSystem, Vec3 } from '../domain/model'
import { rackPartsToGeometry3D, type PartGeometry3D } from './rackPart3D'

export type Bounds3D = { min: Vec3; max: Vec3; size: Vec3 }

/** A renderer-neutral assembly derived from one parametric rack-system aggregate. */
export type RackAssembly3D = {
  systemId: string
  units: 'mm'
  components: PartGeometry3D[]
  bounds: Bounds3D
}

export function buildRackAssembly3D(system: RackSystem): RackAssembly3D {
  if (system.parts.length === 0) throw new Error(`Rack system ${system.id} has no parts`)
  const ids = new Set<string>()
  for (const part of system.parts) {
    if (ids.has(part.id)) throw new Error(`Duplicate rack part id: ${part.id}`)
    ids.add(part.id)
  }

  const components = rackPartsToGeometry3D(system.parts)
  const min = { x: Infinity, y: Infinity, z: Infinity }
  const max = { x: -Infinity, y: -Infinity, z: -Infinity }

  for (const component of components) {
    const halfWidth = component.axis ? Math.max(component.size.x, component.size.y) / 2 : 0
    const points = component.axis
      ? [component.axis.start, component.axis.end]
      : [
          component.origin,
          {
            x: component.origin.x + component.size.x,
            y: component.origin.y + component.size.y,
            z: component.origin.z + component.size.z,
          },
        ]
    for (const point of points) {
      min.x = Math.min(min.x, point.x - halfWidth)
      min.y = Math.min(min.y, point.y - halfWidth)
      min.z = Math.min(min.z, point.z - halfWidth)
      max.x = Math.max(max.x, point.x + halfWidth)
      max.y = Math.max(max.y, point.y + halfWidth)
      max.z = Math.max(max.z, point.z + halfWidth)
    }
  }

  return {
    systemId: system.id,
    units: 'mm',
    components,
    bounds: {
      min,
      max,
      size: { x: max.x - min.x, y: max.y - min.y, z: max.z - min.z },
    },
  }
}
