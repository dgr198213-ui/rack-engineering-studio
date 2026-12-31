import { describe, expect, it } from 'vitest'
import type { Entity } from '../domain/model'
import { findObjectSnap } from './objectSnap'

const wall = (id: string, start: { x: number; y: number }, end: { x: number; y: number }): Entity => ({
  id, name: id, layerId: 'building', type: 'wall', start, end, thickness: 100,
})

describe('findObjectSnap', () => {
  it('snaps to a finite wall endpoint and midpoint', () => {
    const entity = wall('w1', { x: 0, y: 0 }, { x: 1000, y: 0 })
    expect(findObjectSnap([entity], { x: 8, y: 5 }, 20)).toMatchObject({ point: { x: 0, y: 0 }, kind: 'endpoint', entityIds: ['w1'] })
    expect(findObjectSnap([entity], { x: 505, y: 3 }, 20)).toMatchObject({ point: { x: 500, y: 0 }, kind: 'midpoint' })
  })

  it('snaps to intersections of finite wall segments only', () => {
    const entities = [wall('h', { x: 0, y: 500 }, { x: 1000, y: 500 }), wall('v', { x: 500, y: 0 }, { x: 500, y: 1000 })]
    expect(findObjectSnap(entities, { x: 505, y: 496 }, 20)).toMatchObject({ point: { x: 500, y: 500 }, kind: 'intersection', entityIds: ['h', 'v'] })
    expect(findObjectSnap([wall('short', { x: 0, y: 0 }, { x: 100, y: 0 }), wall('outside', { x: 200, y: -50 }, { x: 200, y: 50 })], { x: 200, y: 0 }, 1)).toBeNull()
  })

  it('snaps to rectangular entity corners, midpoints and centre', () => {
    const entity: Entity = { id: 'zone', name: 'Zone', layerId: 'zones', type: 'zone', bounds: { x: 100, y: 200, width: 400, height: 600 }, purpose: 'Storage' }
    expect(findObjectSnap([entity], { x: 101, y: 201 }, 10)).toMatchObject({ point: { x: 100, y: 200 }, kind: 'corner' })
    expect(findObjectSnap([entity], { x: 300, y: 200 }, 10)).toMatchObject({ point: { x: 300, y: 200 }, kind: 'midpoint' })
    expect(findObjectSnap([entity], { x: 300, y: 500 }, 10)).toMatchObject({ point: { x: 300, y: 500 }, kind: 'center' })
  })

  it('rejects candidates outside tolerance and invalid inputs', () => {
    const entities = [wall('w1', { x: 0, y: 0 }, { x: 1000, y: 0 })]
    expect(findObjectSnap(entities, { x: 100, y: 100 }, 10)).toBeNull()
    expect(findObjectSnap(entities, { x: Number.NaN, y: 0 }, 10)).toBeNull()
    expect(findObjectSnap(entities, { x: 0, y: 0 }, Number.NaN)).toBeNull()
  })
})
