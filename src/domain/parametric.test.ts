import { describe, expect, it } from 'vitest'
import { getRackSystemQuantities, validateConventionalRack } from './parametric'
import { createConventionalRack } from './rackSystem'

const validInput = {
  x: 0, y: 0, bayCount: 3, bayWidthMm: 2700, depthMm: 1100, heightMm: 6000,
  levels: 4, palletsPerLevel: 2, palletWidthMm: 1200, palletDepthMm: 1000,
  uprightWidthMm: 90, bracePanels: 4, includeAnchors: true, includeProtectors: true,
}

describe('conventional rack parametric definition', () => {
  it('accepts the current default configuration', () => {
    expect(validateConventionalRack(validInput)).toEqual([])
  })

  it('rejects non-finite and out-of-range values', () => {
    const issues = validateConventionalRack({ ...validInput, bayCount: 1.5, heightMm: Number.NaN })
    expect(issues.map(issue => issue.code)).toContain('PARAM_NOT_INTEGER')
    expect(issues.map(issue => issue.code)).toContain('PARAM_NOT_FINITE')
  })

  it('rejects a pallet wider than its allocated bay position', () => {
    const issues = validateConventionalRack({ ...validInput, palletWidthMm: 1400 })
    expect(issues.map(issue => issue.code)).toContain('PALLET_WIDTH_EXCEEDS_SLOT')
  })

  it('rejects a pallet deeper than the rack', () => {
    const issues = validateConventionalRack({ ...validInput, palletDepthMm: 1200 })
    expect(issues.map(issue => issue.code)).toContain('PALLET_DEPTH_EXCEEDS_RACK')
  })

  it('derives a component quantity schedule from generated parts', () => {
    const rack = createConventionalRack(validInput, 'rack-1')
    const quantities = getRackSystemQuantities(rack)
    expect(quantities.total).toBe(rack.parts.length)
    expect(quantities.byKind.upright).toBe(8)
    expect(quantities.byKind.beam).toBe(24)
    expect(quantities.byKind.pallet).toBe(24)
  })
})
