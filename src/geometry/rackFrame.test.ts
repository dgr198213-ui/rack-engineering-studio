import { describe, it, expect } from 'vitest'
import { createFrameBracing } from './rackFrame'

describe('rack frame geometry', () => {
  it('creates a continuous depth-spanning zigzag that advances up the frame', () => {
    const braces = createFrameBracing(1100, 6000, 90, 10)
    expect(braces).toHaveLength(10)
    expect(braces[0].start).toEqual({ x: 90, y: 0 })
    expect(braces[0].end).toEqual({ x: 1010, y: 600 })
    expect(braces[1].start).toEqual(braces[0].end)
    expect(braces[1].end).toEqual({ x: 90, y: 1200 })
    expect(braces[2].start).toEqual(braces[1].end)
    expect(braces.every(segment => segment.end.y > segment.start.y)).toBe(true)
  })
  it('returns no geometry for invalid dimensions', () => {
    expect(createFrameBracing(100, 6000, 90, 4)).toEqual([])
    expect(createFrameBracing(1100, 6000, 90, 0)).toEqual([])
    expect(createFrameBracing(1100, 6000, 90, 2.5)).toEqual([])
  })
  it('keeps brace coordinates within the frame', () => {
    for (const segment of createFrameBracing(1100, 6000, 90, 10)) {
      for (const point of [segment.start, segment.end]) {
        expect(point.x).toBeGreaterThanOrEqual(90)
        expect(point.x).toBeLessThanOrEqual(1010)
        expect(point.y).toBeGreaterThanOrEqual(0)
        expect(point.y).toBeLessThanOrEqual(6000)
      }
    }
  })
})
