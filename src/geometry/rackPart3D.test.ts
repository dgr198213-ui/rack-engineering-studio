import { describe, expect, it } from 'vitest'
import type { RackPart } from '../domain/model'
import { rackPartToGeometry3D, rackPartsToGeometry3D } from './rackPart3D'

const upright: RackPart = {
  id: 'upright-1', name: 'Montante', kind: 'upright',
  x: 10, y: 20, z: 0, width: 90, depth: 90, height: 6000,
}

describe('renderer-neutral rack part geometry', () => {
  it('derives a 3D box primitive in millimetres', () => {
    expect(rackPartToGeometry3D(upright)).toMatchObject({
      partId: 'upright-1', kind: 'upright',
      origin: { x: 10, y: 20, z: 0 },
      size: { x: 90, y: 90, z: 6000 },
    })
  })

  it('derives a normalized frame for diagonal axes', () => {
    const diagonal: RackPart = {
      ...upright, id: 'diagonal-1', kind: 'diagonal',
      axis: { start: { x: 100, y: 0, z: 0 }, end: { x: 100, y: 1000, z: 3000 } },
    }
    const geometry = rackPartToGeometry3D(diagonal)
    expect(geometry.axis).toEqual(diagonal.axis)
    expect(geometry.axisFrame?.length).toBeCloseTo(Math.hypot(1000, 3000))
    expect(geometry.axisFrame?.direction.x).toBe(0)
    expect(geometry.axisFrame?.direction.y).toBeCloseTo(1 / Math.sqrt(10))
    expect(geometry.axisFrame?.direction.z).toBeCloseTo(3 / Math.sqrt(10))
    expect(geometry.axisFrame?.midpoint).toEqual({ x: 100, y: 500, z: 1500 })
    expect(geometry.axisFrame?.orientation.w).toBeGreaterThan(0)
    expect(Math.hypot(geometry.axisFrame!.orientation.x, geometry.axisFrame!.orientation.y, geometry.axisFrame!.orientation.z, geometry.axisFrame!.orientation.w)).toBeCloseTo(1)
  })

  it('handles an axis pointing in the negative Z direction', () => {
    const geometry = rackPartToGeometry3D({
      ...upright, axis: { start: { x: 0, y: 0, z: 10 }, end: { x: 0, y: 0, z: -10 } },
    })
    expect(geometry.axisFrame?.orientation).toEqual({ x: 1, y: 0, z: 0, w: 0 })
  })

  it('rejects a zero-length axis', () => {
    expect(() => rackPartToGeometry3D({
      ...upright, axis: { start: { x: 1, y: 2, z: 3 }, end: { x: 1, y: 2, z: 3 } },
    })).toThrow(/non-zero length/)
  })

  it('converts collections without changing their order', () => {
    expect(rackPartsToGeometry3D([upright])).toHaveLength(1)
    expect(rackPartsToGeometry3D([upright])[0].partId).toBe('upright-1')
  })


  it('preserves generic parametric section contours in renderer-neutral geometry', () => {
    const profiled = rackPartToGeometry3D({
      ...upright,
      sectionProfile: { shape: 'c-channel', widthMm: 90, depthMm: 70, thicknessMm: 2, lipMm: 12, provenance: 'generic-illustrative', manufacturer: null },
    })
    expect(profiled.sectionContours).toHaveLength(1)
    expect(profiled.sectionContours?.[0][0]).toEqual(profiled.sectionContours?.[0].at(-1))
    expect(profiled.axisFrame?.length).toBe(6000)
    expect(profiled.profileEdges?.length).toBe(36)
  })

  it('rejects invalid dimensions and non-finite axes', () => {
    expect(() => rackPartToGeometry3D({ ...upright, width: 0 })).toThrow(/positive dimensions/)
    expect(() => rackPartToGeometry3D({
      ...upright, axis: { start: { x: 0, y: 0, z: 0 }, end: { x: Number.NaN, y: 0, z: 0 } },
    })).toThrow(/non-finite axis/)
  })
})
