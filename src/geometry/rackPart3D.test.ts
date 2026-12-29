import { describe, expect, it } from 'vitest'
import type { RackPart } from '../domain/model'
import { rackPartToGeometry3D, rackPartsToGeometry3D } from './rackPart3D'

const upright: RackPart = {
  id: 'upright-1', name: 'Montante', kind: 'upright',
  x: 10, y: 20, z: 0, width: 90, depth: 90, height: 6000,
}

describe('renderer-neutral rack part geometry', () => {
  it('derives a 3D box primitive in millimetres', () => {
    expect(rackPartToGeometry3D(upright)).toEqual({
      partId: 'upright-1', kind: 'upright',
      origin: { x: 10, y: 20, z: 0 },
      size: { x: 90, y: 90, z: 6000 },
    })
  })

  it('preserves explicit diagonal axes', () => {
    const diagonal: RackPart = {
      ...upright, id: 'diagonal-1', kind: 'diagonal',
      axis: { start: { x: 100, y: 0, z: 0 }, end: { x: 100, y: 1000, z: 3000 } },
    }
    const geometry = rackPartToGeometry3D(diagonal)\n    expect(geometry.axis).toEqual(diagonal.axis)\n    expect(geometry.axisFrame?.length).toBeCloseTo(Math.hypot(1000, 3000))\n    expect(geometry.axisFrame?.direction.x).toBe(0)\n    expect(geometry.axisFrame?.direction.y).toBeCloseTo(1 / Math.sqrt(10))\n    expect(geometry.axisFrame?.direction.z).toBeCloseTo(3 / Math.sqrt(10))\n    expect(geometry.axisFrame?.midpoint).toEqual({ x: 100, y: 500, z: 1500 })
  })

  it('rejects a zero-length axis', () => {\n    expect(() => rackPartToGeometry3D({\n      ...upright, axis: { start: { x: 1, y: 2, z: 3 }, end: { x: 1, y: 2, z: 3 } },\n    })).toThrow(/non-zero length/)\n  })\n\n  it('converts collections without changing their order', () => {
    expect(rackPartsToGeometry3D([upright])).toHaveLength(1)
    expect(rackPartsToGeometry3D([upright])[0].partId).toBe('upright-1')
  })

  it('rejects invalid dimensions and non-finite axes', () => {
    expect(() => rackPartToGeometry3D({ ...upright, width: 0 })).toThrow(/positive dimensions/)
    expect(() => rackPartToGeometry3D({
      ...upright, axis: { start: { x: 0, y: 0, z: 0 }, end: { x: Number.NaN, y: 0, z: 0 } },
    })).toThrow(/non-finite axis/)
  })
})
