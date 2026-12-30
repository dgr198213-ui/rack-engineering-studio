import { describe, expect, it } from 'vitest'
import {
  assessDamage,
  generateRatingPlate,
  generateRatingPlateContent,
  validateAisleWidth,
  validateProtector,
  BEAM_DAMAGE_LIMITS,
} from './damageAssessmentEN15635'
import { createConventionalRack } from '../domain/rackSystem'

describe('EN 15635 damage assessment', () => {
  function makeUpright() {
    return {
      id: 'part:upright-1',
      semanticKey: 'frame:1:upright:front',
      name: 'Montante 1 frente',
      kind: 'upright' as const,
      x: 0, y: 0, z: 0,
      width: 90, depth: 90, height: 6000,
    }
  }

  function makeBeam() {
    return {
      id: 'part:beam-1',
      semanticKey: 'bay:1:level:1:beam:front',
      name: 'Larguero vano 1 nivel 1 frente',
      kind: 'beam' as const,
      x: 0, y: 0, z: 1500,
      width: 2700, depth: 100, height: 120,
    }
  }

  it('assesses green level damage on upright', () => {
    const upright = makeUpright()
    const assessment = assessDamage(upright, 2, 'deformacion')
    expect(assessment.level).toBe('verde')
    expect(assessment.requiresAction).toBe('vigilancia')
  })

  it('assesses amber level damage on upright', () => {
    const upright = makeUpright()
    const assessment = assessDamage(upright, 7, 'deformacion')
    expect(assessment.level).toBe('ambar')
    expect(assessment.requiresAction).toBe('actuacion-pronta')
  })

  it('assesses red level damage on upright', () => {
    const upright = makeUpright()
    const assessment = assessDamage(upright, 15, 'deformacion')
    expect(assessment.level).toBe('rojo')
    expect(assessment.requiresAction).toBe('actuacion-inmediata')
  })

  it('uses beam limits for beams', () => {
    const beam = makeBeam()
    const assessment = assessDamage(beam, 10, 'deformacion')
    expect(assessment.level).toBe('ambar') // Beam amber limit is 15mm
    expect(assessment.limitMm).toBe(BEAM_DAMAGE_LIMITS.amber.maxDeformationMm)
  })

  it('generates rating plate', () => {
    const system = createConventionalRack({
      x: 0, y: 0, bayCount: 2, bayWidthMm: 2700, depthMm: 1100, heightMm: 6000,
      levels: 3, palletsPerLevel: 2, palletWidthMm: 1200, palletDepthMm: 1000,
      uprightWidthMm: 90, bracePanels: 4, includeAnchors: true, includeProtectors: true,
    }, 'test-rack')
    const plate = generateRatingPlate(system)
    expect(plate.systemId).toBe('test-rack')
    expect(plate.maxLoadPerLevelKg).toBe(1000) // 2 pallets × 500kg
    expect(plate.maxLoadPerBayKg).toBe(3000) // 1000kg × 3 levels
    expect(plate.numberOfLevels).toBe(3)
  })

  it('generates rating plate content', () => {
    const system = createConventionalRack({
      x: 0, y: 0, bayCount: 2, bayWidthMm: 2700, depthMm: 1100, heightMm: 6000,
      levels: 3, palletsPerLevel: 2, palletWidthMm: 1200, palletDepthMm: 1000,
      uprightWidthMm: 90, bracePanels: 4, includeAnchors: true, includeProtectors: true,
    }, 'test-rack')
    const plate = generateRatingPlate(system)
    const content = generateRatingPlateContent(plate)
    expect(content).toContain('PLACA DE CARACTERISTICAS')
    expect(content).toContain('1000 kg')
    expect(content).toContain('UNE-EN 15635:2010')
  })
})

describe('NTP safety requirements', () => {
  it('validates one-way aisle width', () => {
    const result = validateAisleWidth(3000, 2000, 'one-way')
    expect(result.valid).toBe(true) // 2000 + 1000 = 3000
  })

  it('rejects insufficient one-way aisle width', () => {
    const result = validateAisleWidth(2500, 2000, 'one-way')
    expect(result.valid).toBe(false)
    expect(result.issues.length).toBeGreaterThan(0)
  })

  it('validates two-way aisle width', () => {
    const result = validateAisleWidth(3500, 2000, 'two-way')
    expect(result.valid).toBe(true) // 2000 + 1400 = 3400
  })

  it('validates protector requirements', () => {
    const result = validateProtector(350, 50)
    expect(result.valid).toBe(true) // ≥300mm, ≥40 kg·m
  })

  it('rejects insufficient protector', () => {
    const result = validateProtector(250, 30)
    expect(result.valid).toBe(false)
    expect(result.issues.length).toBe(2)
  })
})
