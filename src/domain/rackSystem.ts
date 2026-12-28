import type { RackSystem, Rect } from './model'

export type RackSystemInput = Omit<RackSystem, 'id' | 'name' | 'layerId' | 'type' | 'bounds'> & { x: number; y: number }

export function createConventionalRack(input: RackSystemInput, id: string): RackSystem {
  const run = input.bayCount * input.bayWidthMm
  return {
    id, name: 'Sistema convencional', layerId: 'equipment', type: 'rackSystem',
    bounds: { x: input.x, y: input.y, width: run, height: input.depthMm },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm,
    heightMm: input.heightMm, levels: input.levels, palletsPerLevel: input.palletsPerLevel,
    palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels,
    includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
  }
}

export function rackSystemFootprint(system: RackSystem): Rect { return { ...system.bounds, width: system.bayCount * system.bayWidthMm, height: system.depthMm } }
export function rackSystemElevation(system: RackSystem): Rect { return { x: system.bounds.x, y: 0, width: system.bayCount * system.bayWidthMm, height: system.heightMm } }
export function rackSystemProfile(system: RackSystem): Rect { return { x: system.bounds.y, y: 0, width: system.depthMm, height: system.heightMm } }
