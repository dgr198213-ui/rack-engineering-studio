import type { RackSystem, Vec3 } from '../domain/model'
import { buildRackAssembly3D, type RackAssembly3D } from './assembly3D'
import type { SolidMesh3D } from './rackPart3D'

function computeNormal(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }
  const ac = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z }
  const nx = ab.y * ac.z - ab.z * ac.y
  const ny = ab.z * ac.x - ab.x * ac.z
  const nz = ab.x * ac.y - ab.y * ac.x
  const len = Math.hypot(nx, ny, nz) || 1
  return { x: nx / len, y: ny / len, z: nz / len }
}

function meshToSTL(mesh: SolidMesh3D): string {
  const lines: string[] = ['solid rack_part']
  for (const [ia, ib, ic] of mesh.triangles) {
    const a = mesh.vertices[ia]
    const b = mesh.vertices[ib]
    const c = mesh.vertices[ic]
    const n = computeNormal(a, b, c)
    lines.push(`  facet normal ${n.x} ${n.y} ${n.z}`)
    lines.push('    outer loop')
    lines.push(`      vertex ${a.x} ${a.y} ${a.z}`)
    lines.push(`      vertex ${b.x} ${b.y} ${b.z}`)
    lines.push(`      vertex ${c.x} ${c.y} ${c.z}`)
    lines.push('    endloop')
    lines.push('  endfacet')
  }
  lines.push('endsolid rack_part')
  return lines.join('\n')
}

function assemblyToSTL(assembly: RackAssembly3D): string {
  const lines: string[] = ['solid rack_assembly']
  for (const component of assembly.components) {
    if (!component.solidMesh) continue
    const mesh = component.solidMesh
    for (const [ia, ib, ic] of mesh.triangles) {
      const a = mesh.vertices[ia]
      const b = mesh.vertices[ib]
      const c = mesh.vertices[ic]
      const n = computeNormal(a, b, c)
      lines.push(`  facet normal ${n.x} ${n.y} ${n.z}`)
      lines.push('    outer loop')
      lines.push(`      vertex ${a.x} ${a.y} ${a.z}`)
      lines.push(`      vertex ${b.x} ${b.y} ${b.z}`)
      lines.push(`      vertex ${c.x} ${c.y} ${c.z}`)
      lines.push('    endloop')
      lines.push('  endfacet')
    }
  }
  lines.push('endsolid rack_assembly')
  return lines.join('\n')
}

/**
 * Exports a rack system as an ASCII STL file containing all triangulated
 * solid meshes. Coordinates are in millimetres.
 * Note: STL has no units; consumers must interpret coordinates as mm.
 */
export function rackSystemToSTL(system: RackSystem): string {
  const assembly = buildRackAssembly3D(system)
  return assemblyToSTL(assembly)
}

/**
 * Exports a single part geometry as an ASCII STL file.
 */
export function partGeometryToSTL(part: { solidMesh?: SolidMesh3D }): string | null {
  if (!part.solidMesh) return null
  return meshToSTL(part.solidMesh)
}
