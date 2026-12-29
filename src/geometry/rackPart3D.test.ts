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
    expect(rackPartToGeometry3D(diagonal).axis).toEqual(diagonal.axis)
  })

  it('converts collections without changing their order', () => {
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
