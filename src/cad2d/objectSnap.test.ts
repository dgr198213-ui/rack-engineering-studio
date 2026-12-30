import { describe, expect, it } from 'vitest'
import type { Entity } from '../domain/model'
import { findObjectSnap } from './objectSnap'

const wall = (id: string, start: { x: number; y: number }, end: { x: number; y: number }): Entity => ({
  id, name: id, layerId: 'building', type: 'wall', start, end, thickness: 100,
})

describe('findObjectSnap', () => {
  it('snaps to a wall endpoint', () => {
    const result = findObjectSnap([wall('w1', { x: 0, y: 0 }, { x: 1000, y: 0 })], { x: 8, y: 5 }, 20)
    expect(result).toMatchObject({ point: { x: 0, y: 0 }, kind: 'endpoint', entityIds: ['w1'] })
  })

  it('snaps to a wall midpoint', () => {
    const result = findObjectSnap([wall('w1', { x: 0, y: 0 }, { x: 1000, y: 0 })], { x: 505, y: 3 }, 20)
    expect(result).toMatchObject({ point: { x: 500, y: 0 }, kind: 'midpoint' })
  })

  it('snaps to the intersection of two finite wall segments', () => {
    const entities = [
      wall('horizontal', { x: 0, y: 500 }, { x: 1000, y: 500 }),
      wall('vertical', { x: 500, y: 0 }, { x: 500, y: 1000 }),
    ]
    const result = findObjectSnap(entities, { x: 505, y: 496 }, 20)
    expect(result).toMatchObject({ point: { x: 500, y: 500 }, kind: 'intersection', entityIds: ['horizontal', 'vertical'] })
  })

  it('snaps to a rectangular entity centre', () => {
    const entity: Entity = {
      id: 'zone-1', name: 'Zone', layerId: 'zones', type: 'zone',
      bounds: { x: 100, y: 200, width: 400, height: 600 }, purpose: 'Storage',
    }
    const result = findObjectSnap([entity], { x: 301, y: 501 }, 10)
    expect(result).toMatchObject({ point: { x: 300, y: 500 }, kind: 'center' })
  })

  it('returns null outside tolerance and for invalid input', () => {
    const entities = [wall('w1', { x: 0, y: 0 }, { x: 1000, y: 0 })]
    expect(findObjectSnap(entities, { x: 100, y: 100 }, 10)).toBeNull()
    expect(findObjectSnap(entities, { x: Number.NaN, y: 0 }, 10)).toBeNull()
  })
})
