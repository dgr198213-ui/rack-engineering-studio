import { describe, expect, it } from 'vitest'
import {
  createDriveInRack,
  createPushBackRack,
  createPalletLiveRack,
  createMezzanineRack,
  regenerateRackSystem,
} from './rackSystem'

const baseInput = {
  x: 0, y: 0,
  bayCount: 2,
  bayWidthMm: 2700,
  depthMm: 1100,
  heightMm: 6000,
  levels: 3,
  palletsPerLevel: 2,
  palletWidthMm: 1200,
  palletDepthMm: 1000,
  uprightWidthMm: 90,
  bracePanels: 4,
  includeAnchors: true,
  includeProtectors: true,
}

describe('drive-in rack', () => {
  it('creates a drive-in rack with correct typology', () => {
    const system = createDriveInRack(baseInput, 'test-drivein')
    expect(system.typology).toBe('drive-in')
    expect(system.name).toBe('Sistema drive-in')
  })

  it('generates guide rails and rear-only beams', () => {
    const system = createDriveInRack(baseInput, 'test-drivein')
    const guideRails = system.parts.filter(p => p.name.includes('Guía drive-in'))
    const beams = system.parts.filter(p => p.kind === 'beam')
    const frontBeams = beams.filter(b => b.name.includes('frente'))
    const rearBeams = beams.filter(b => b.name.includes('fondo'))
    
    expect(guideRails.length).toBeGreaterThan(0)
    expect(frontBeams).toHaveLength(0) // Drive-in has no front beams
    expect(rearBeams.length).toBeGreaterThan(0)
  })

  it('regenerates correctly', () => {
    const system = createDriveInRack(baseInput, 'test-drivein')
    const regenerated = regenerateRackSystem(system)
    expect(regenerated.typology).toBe('drive-in')
    expect(regenerated.parts.length).toBe(system.parts.length)
  })
})

describe('push-back rack', () => {
  it('creates a push-back rack with correct typology', () => {
    const system = createPushBackRack(baseInput, 'test-pushback')
    expect(system.typology).toBe('push-back')
    expect(system.name).toBe('Sistema push-back')
  })

  it('generates push-back rails and carts', () => {
    const system = createPushBackRack(baseInput, 'test-pushback')
    const rails = system.parts.filter(p => p.name.includes('Carril inclinado push-back'))
    const carts = system.parts.filter(p => p.name.includes('Carro push-back'))
    const pallets = system.parts.filter(p => p.name.includes('Palet push-back'))
    const slopedRails = rails.filter(p => p.axis && p.axis.start.z !== p.axis.end.z)
    
    expect(rails).toHaveLength(baseInput.bayCount * baseInput.levels * baseInput.palletsPerLevel * 2)
    expect(slopedRails).toHaveLength(rails.length)
    expect(carts).toHaveLength(baseInput.bayCount * baseInput.levels * baseInput.palletsPerLevel)
    expect(pallets).toHaveLength(carts.length)
  })

  it('generates multiple cart and pallet positions when channel depth is configured', () => {
    const system = createPushBackRack({ ...baseInput, depthMm: 2600, pushBackDepthPositions: 2 }, 'test-pushback-depth')
    const carts = system.parts.filter(p => p.name.includes('Carro push-back'))
    const pallets = system.parts.filter(p => p.name.includes('Palet push-back'))
    expect(carts).toHaveLength(baseInput.bayCount * baseInput.levels * baseInput.palletsPerLevel * 2)
    expect(pallets).toHaveLength(carts.length)
    expect(system.pushBackDepthPositions).toBe(2)
  })

  it('regenerates correctly', () => {
    const system = createPushBackRack(baseInput, 'test-pushback')
    const regenerated = regenerateRackSystem(system)
    expect(regenerated.typology).toBe('push-back')
  })
})

describe('pallet-live rack', () => {
  it('creates a pallet-live rack with correct typology', () => {
    const system = createPalletLiveRack(baseInput, 'test-palletlive')
    expect(system.typology).toBe('pallet-live')
    expect(system.name).toBe('Sistema pallet live')
  })

  it('generates roller channels', () => {
    const system = createPalletLiveRack(baseInput, 'test-palletlive')
    const channels = system.parts.filter(p => p.name.includes('Canal de rodillos'))
    const pallets = system.parts.filter(p => p.kind === 'pallet')
    
    expect(channels.length).toBeGreaterThan(0)
    expect(pallets.length).toBeGreaterThan(0)
  })

  it('has inclined beams (front higher than rear)', () => {
    const system = createPalletLiveRack(baseInput, 'test-palletlive')
    const frontBeams = system.parts.filter(p => p.kind === 'beam' && p.name.includes('frente'))
    const rearBeams = system.parts.filter(p => p.kind === 'beam' && p.name.includes('fondo'))
    
    if (frontBeams.length > 0 && rearBeams.length > 0) {
      expect(frontBeams[0].z).toBeGreaterThan(rearBeams[0].z)
    }
  })

  it('regenerates correctly', () => {
    const system = createPalletLiveRack(baseInput, 'test-palletlive')
    const regenerated = regenerateRackSystem(system)
    expect(regenerated.typology).toBe('pallet-live')
  })
})

describe('mezzanine rack', () => {
  it('creates a mezzanine rack with correct typology', () => {
    const system = createMezzanineRack(baseInput, 'test-mezzanine')
    expect(system.typology).toBe('mezzanine')
    expect(system.name).toBe('Entreplanta')
  })

  it('generates platform and railings on top of conventional parts', () => {
    const system = createMezzanineRack(baseInput, 'test-mezzanine')
    const platform = system.parts.find(p => p.name.includes('Plataforma'))
    const railings = system.parts.filter(p => p.name.includes('Barandilla'))
    const uprights = system.parts.filter(p => p.kind === 'upright' && !p.name.includes('Barandilla'))
    
    expect(platform).toBeDefined()
    expect(railings.length).toBeGreaterThan(0)
    expect(uprights.length).toBeGreaterThan(0) // Conventional uprights still exist
  })

  it('has increased height for platform', () => {
    const system = createMezzanineRack(baseInput, 'test-mezzanine')
    expect(system.heightMm).toBeGreaterThan(baseInput.heightMm)
  })

  it('regenerates correctly', () => {
    const system = createMezzanineRack(baseInput, 'test-mezzanine')
    const regenerated = regenerateRackSystem(system)
    expect(regenerated.typology).toBe('mezzanine')
  })
})
