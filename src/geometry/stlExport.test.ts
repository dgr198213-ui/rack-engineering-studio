import { describe, expect, it } from 'vitest'
import { rackSystemToSTL, partGeometryToSTL } from './stlExport'
import { createConventionalRack } from '../domain/rackSystem'
import { rackPartToGeometry3D } from './rackPart3D'

describe('stlExport', () => {
  function makeRack() {
    return createConventionalRack({
      x: 0, y: 0, bayCount: 2, bayWidthMm: 2700, depthMm: 1100, heightMm: 6000,
      levels: 3, palletsPerLevel: 2, palletWidthMm: 1200, palletDepthMm: 1000,
      uprightWidthMm: 90, bracePanels: 4, includeAnchors: true, includeProtectors: true,
    }, 'test-rack')
  }

  it('exports a rack system as valid ASCII STL', () => {
    const system = makeRack()
    const stl = rackSystemToSTL(system)
    
    expect(stl).toContain('solid rack_assembly')
    expect(stl).toContain('endsolid rack_assembly')
    expect(stl).toContain('facet normal')
    expect(stl).toContain('vertex')
    expect(stl.split('facet normal').length - 1).toBeGreaterThan(0)
  })

  it('exports a single part geometry as STL', () => {
    const system = makeRack()
    const upright = system.parts.find(p => p.kind === 'upright')
    expect(upright).toBeDefined()
    
    const geometry = rackPartToGeometry3D(upright!)
    const stl = partGeometryToSTL(geometry)
    
    expect(stl).not.toBeNull()
    expect(stl).toContain('solid rack_part')
    expect(stl).toContain('endsolid rack_part')
  })

  it('returns null for parts without solid mesh', () => {
    const result = partGeometryToSTL({})
    expect(result).toBeNull()
  })
})
