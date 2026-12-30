import { describe, expect, it } from 'vitest'
import { runOcctBooleanPoc } from './occtKernelPoc'

describe('OCCT-WASM isolated kernel proof of concept', () => {
  it('performs valid booleans and preserves dimensions through STEP round-trip', async () => {
    const result = await runOcctBooleanPoc()

    expect(result.valid).toEqual([true, true, true, true, true, true])
    expect(result.volumesMm3.first).toBeCloseTo(1000, 5)
    expect(result.volumesMm3.union).toBeCloseTo(1500, 5)
    expect(result.volumesMm3.difference).toBeCloseTo(500, 5)
    expect(result.volumesMm3.intersection).toBeCloseTo(500, 5)
    expect(result.volumesMm3.stepRoundTrip).toBeCloseTo(1500, 5)
    expect(result.unionBounds.xmin).toBeCloseTo(0, 6)
    expect(result.unionBounds.xmax).toBeCloseTo(15, 6)
    expect(result.unionBounds.ymin).toBeCloseTo(0, 6)
    expect(result.unionBounds.ymax).toBeCloseTo(10, 6)
    expect(result.unionBounds.zmin).toBeCloseTo(0, 6)
    expect(result.unionBounds.zmax).toBeCloseTo(10, 6)
    expect(result.stepHeaderValid).toBe(true)
    expect(result.stepLength).toBeGreaterThan(100)
  }, 30_000)
})
