import { describe, it, expect } from 'vitest'
import { createFrameBracing } from './rackFrame'

describe('rack frame geometry', () => {
  it('creates one diagonal segment per panel', () => { expect(createFrameBracing(1100, 6000, 90, 4)).toHaveLength(4) })
  it('returns no geometry for invalid dimensions', () => { expect(createFrameBracing(100, 6000, 90, 4)).toEqual([]) })
  it('keeps brace coordinates within the frame', () => { for (const segment of createFrameBracing(1100, 6000, 90, 4)) for (const point of [segment.start, segment.end]) { expect(point.x).toBeGreaterThanOrEqual(90); expect(point.x).toBeLessThanOrEqual(1010); expect(point.y).toBeGreaterThanOrEqual(0); expect(point.y).toBeLessThanOrEqual(6000) } })

})
