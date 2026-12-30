import { describe, expect, it } from 'vitest'
import { dimensionBounds, dimensionLabel, dimensionLength, dimensionOffsetPoints } from './dimensions'
import type { Dimension } from './model'

const dimension: Dimension = {
  id: 'dim-1', name: 'Cota 3000', layerId: 'annotations', type: 'dimension',
  start: { x: 0, y: 0 }, end: { x: 3000, y: 0 }, offsetMm: 250,
}

describe('2D dimensions', () => {
  it('calculates true plan distance and formats the automatic label in millimetres', () => {
    expect(dimensionLength(dimension)).toBe(3000)
    expect(dimensionLabel(dimension)).toBe('3.000 mm')
  })

  it('supports a custom label without changing the measured geometry', () => {
    expect(dimensionLabel({ ...dimension, label: 'Luz libre' })).toBe('Luz libre')
    expect(dimensionLength({ ...dimension, label: 'Luz libre' })).toBe(3000)
  })

  it('computes parallel offset points and bounding box', () => {
    expect(dimensionOffsetPoints(dimension)).toEqual({
      start: { x: 0, y: 250 }, end: { x: 3000, y: 250 },
    })
    expect(dimensionBounds(dimension)).toEqual({ x: 0, y: 0, width: 3000, height: 250 })
  })
})
