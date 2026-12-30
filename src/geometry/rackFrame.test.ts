import { describe, it, expect } from 'vitest'
import { createFrameBracing, createHorizontalBracing } from './rackFrame'

describe('rack frame geometry', () => {
  it('creates one diagonal segment per panel', () => { expect(createFrameBracing(1100, 6000, 90, 4)).toHaveLength(4) })
  it('returns no geometry for invalid dimensions', () => { expect(createFrameBracing(100, 6000, 90, 4)).toEqual([]) })
  it('keeps brace coordinates within the frame', () => { for (const segment of createFrameBracing(1100, 6000, 90, 4)) for (const point of [segment.start, segment.end]) { expect(point.x).toBeGreaterThanOrEqual(90); expect(point.x).toBeLessThanOrEqual(1010); expect(point.y).toBeGreaterThanOrEqual(0); expect(point.y).toBeLessThanOrEqual(6000) } })

  it('creates alternating zigzag bracing in the horizontal plan plane', () => {
    const braces = createHorizontalBracing(6000, 1100, 4)
    expect(braces).toHaveLength(4)
    expect(braces[0].start).toEqual({ x: 0, y: 0 })
    expect(braces[0].end).toEqual({ x: 1500, y: 1100 })
    expect(braces[1].start).toEqual({ x: 1500, y: 1100 })
    expect(braces[1].end).toEqual({ x: 3000, y: 0 })
  })

})
