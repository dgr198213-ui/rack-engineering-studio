import type { RackPart, RackSystem, RackPartOverride } from './model'
import { createFrameBracing, createHorizontalBracing } from '../geometry/rackFrame'

export type RackInput = Omit<RackSystem, 'id' | 'name' | 'layerId' | 'type' | 'bounds' | 'parts' | 'partOverrides' | 'suppressedPartKeys'> & { x: number; y: number }

function makeParts(input: RackInput): RackPart[] {
  const parts: RackPart[] = []
  const add = (semanticKey: string, kind: RackPart['kind'], name: string, x: number, y: number, z: number, width: number, depth: number, height: number, sectionProfile?: RackPart['sectionProfile']) => {
    parts.push({ id: `part:${semanticKey}`, semanticKey, kind, name, x, y, z, width, depth, height, ...(sectionProfile ? { sectionProfile } : {}) })
  }
  const { bayCount, bayWidthMm, depthMm, heightMm, levels, uprightWidthMm, palletsPerLevel, palletWidthMm, palletDepthMm } = input
  const post = Math.max(70, uprightWidthMm), frontY = depthMm - post, beamDepth = 100, beamHeight = 120, base = 160
  const braceSegments = createFrameBracing(depthMm, heightMm, post, input.bracePanels)
  const planBraceSegments = createHorizontalBracing(bayCount * bayWidthMm, depthMm, bayCount)
  const uprightSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: post, depthMm: Math.max(50, post * 0.78), thicknessMm: 2.5, lipMm: 12, provenance: 'generic-illustrative', manufacturer: null }
  const braceSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: 40, depthMm: 28, thicknessMm: 2, lipMm: 8, provenance: 'generic-illustrative', manufacturer: null }
  const beamSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: beamHeight, depthMm: beamDepth * 0.5, thicknessMm: 2.5, provenance: 'generic-illustrative', manufacturer: null }

  for (let frame = 0; frame <= bayCount; frame++) {
    const x = frame * bayWidthMm
    for (const [side, y] of [['front', frontY], ['rear', 0]] as const) {
      add(`frame:${frame + 1}:upright:${side}`, 'upright', `Montante ${frame + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y, 0, post, post, heightMm, uprightSection)
      add(`frame:${frame + 1}:base-plate:${side}`, 'basePlate', `Placa base ${frame + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y - post / 2, 0, base, base, 12)
      if (input.includeAnchors) {
        for (const [anchorIndex, ax] of [x - post / 2 + 25, x + post / 2 - 25].entries()) {
          add(`frame:${frame + 1}:anchor:${side}:${anchorIndex + 1}`, 'anchor', `Anclaje ${frame + 1} ${side} ${anchorIndex + 1}`, ax - 12, y + post / 2 - 12, 0, 24, 24, 45)
        }
      }
    }
    if (input.includeProtectors && frame > 0) {
      add(`frame:${frame + 1}:protector:front`, 'protector', `Protector ${frame + 1}`, x - post / 2, frontY - post / 2, 0, post + 180, post + 100, 450)
    }

    // Frame bracing lies in the vertical Y-Z plane, between the two uprights.
    // The diagonals alternate direction from node to node to form one continuous zigzag.
    const braceThickness = Math.max(20, post / 4)
    for (let panel = 0; panel < braceSegments.length; panel++) {
      const segment = braceSegments[panel]
      const start = { x, y: segment.start.x, z: segment.start.y }
      const end = { x, y: segment.end.x, z: segment.end.y }
      const key = `frame:${frame + 1}:panel:${panel + 1}`
      add(`${key}:diagonal`, 'diagonal', `Diagonal bastidor ${frame + 1} ${panel + 1}`,
        x - braceThickness / 2, Math.min(start.y, end.y), Math.min(start.z, end.z),
        braceThickness, Math.abs(end.y - start.y), Math.abs(end.z - start.z), braceSection)
      parts[parts.length - 1].axis = { start, end }
    }

    // Top and bottom horizontal ties complete the frame lattice.
    for (const [position, z] of [['inferior', braceThickness], ['superior', heightMm - 2 * braceThickness]] as const) {
      const start = { x, y: post / 2, z: z + braceThickness / 2 }
      const end = { x, y: depthMm - post / 2, z: z + braceThickness / 2 }
      add(`frame:${frame + 1}:tie:${position}`, 'horizontal', `Travesaño bastidor ${frame + 1} ${position}`,
        x - braceThickness / 2, post / 2, z, braceThickness, depthMm - post, braceThickness, braceSection)
      parts[parts.length - 1].axis = { start, end }
    }
  }

  // Separate longitudinal stability system in the horizontal plan plane.
  // This is schematic geometry and remains distinct from each frame's vertical lattice.
  const planBraceZ = heightMm - post / 2
  for (let panel = 0; panel < planBraceSegments.length; panel++) {
    const segment = planBraceSegments[panel]
    const start = { x: segment.start.x, y: segment.start.y, z: planBraceZ }
    const end = { x: segment.end.x, y: segment.end.y, z: planBraceZ }
    const thickness = Math.max(20, post / 4)
    add(`plan-bracing:panel:${panel + 1}`, 'diagonal', `Diagonal horizontal planta ${panel + 1}`,
      Math.min(start.x, end.x), Math.min(start.y, end.y), planBraceZ - thickness / 2,
      Math.abs(end.x - start.x), Math.abs(end.y - start.y), thickness, braceSection)
    parts[parts.length - 1].axis = { start, end }
  }

  for (let bay = 0; bay < bayCount; bay++) {
    const x = bay * bayWidthMm + post / 2, width = bayWidthMm - post
    for (let level = 0; level < levels; level++) {
      const z = (level + 1) * heightMm / (levels + 1)
      for (const side of ['front', 'rear'] as const) {
        add(`bay:${bay + 1}:level:${level + 1}:beam:${side}`, 'beam', `Larguero vano ${bay + 1} nivel ${level + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x, side === 'front' ? frontY + (post - beamDepth) / 2 : (post - beamDepth) / 2, z, width, beamDepth, beamHeight, beamSection)
      }
      const slot = width / palletsPerLevel, pw = Math.min(palletWidthMm, slot * .88), pd = Math.min(palletDepthMm, depthMm * .82)
      for (let pallet = 0; pallet < palletsPerLevel; pallet++) {
        add(`bay:${bay + 1}:level:${level + 1}:pallet:${pallet + 1}`, 'pallet', `Palet vano ${bay + 1} nivel ${level + 1} posición ${pallet + 1}`, x + slot * pallet + (slot - pw) / 2, (depthMm - pd) / 2, z + beamHeight, pw, pd, 120)
      }
    }
  }

  for (const beam of parts.filter(part => part.kind === 'beam')) {
    const match = beam.semanticKey?.match(/^bay:(\d+):level:(\d+):beam:(front|rear)$/)
    if (!match) continue
    const bay = Number(match[1]), level = Number(match[2]), side = match[3]
    const left = parts.find(part => part.semanticKey === `frame:${bay}:upright:${side}`)
    const right = parts.find(part => part.semanticKey === `frame:${bay + 1}:upright:${side}`)
    if (!left || !right) continue
    const connectorIds: string[] = []
    for (const [end, frameNumber, upright] of [['left', bay, left], ['right', bay + 1, right]] as const) {
      const connectorKey = `bay:${bay}:level:${level}:beam:${side}:connector:${end}`
      const connectorX = end === 'left' ? beam.x - 10 : beam.x + beam.width - 2
      const connectorY = upright.y + (post - 70) / 2
      const connectorZ = beam.z + beam.height / 2 - 70
      add(connectorKey, 'connector', `Conector bastidor ${frameNumber} vano ${bay} nivel ${level} ${side === 'front' ? 'frente' : 'fondo'}`, connectorX, connectorY, connectorZ, 12, 70, 140)
      const connector = parts[parts.length - 1]
      connectorIds.push(connector.id)
      connector.connections = [
        { targetPartId: beam.id, role: 'connector-to-beam', family: 'generic-beam-connector', manufacturerDetail: 'unspecified' },
        { targetPartId: upright.id, role: 'connector-to-upright', family: 'generic-connector-to-upright', manufacturerDetail: 'unspecified' },
      ]
      // Three generic hook tabs represent engagement into upright slots.
      // Their shape and pitch remain illustrative until a manufacturer detail is selected.
      for (let hook = 0; hook < 3; hook++) {
        const hookX = end === 'left' ? connectorX - 18 : connectorX + 12
        const hookKey = `${connectorKey}:hook:${hook + 1}`
        add(hookKey, 'connectorHook', `Garra conector bastidor ${frameNumber} vano ${bay} nivel ${level} ${hook + 1}`,
          hookX, connectorY + 29, connectorZ + 18 + hook * 42, 18, 12, 14)
        parts[parts.length - 1].connections = [
          { targetPartId: connector.id, role: 'hook-to-connector', family: 'generic-hook-to-connector', manufacturerDetail: 'unspecified' },
        ]
      }
      const pinKey = `${connectorKey}:locking-pin`
      add(pinKey, 'lockingPin', `Seguro larguero bastidor ${frameNumber} vano ${bay} nivel ${level}`, connectorX + 2, connectorY + 29, connectorZ + 116, 8, 12, 24)
      parts[parts.length - 1].connections = [
        { targetPartId: connector.id, role: 'locking-pin-to-connector', family: 'generic-locking-pin', manufacturerDetail: 'unspecified' },
      ]
    }
    beam.connections = [
      { targetPartId: connectorIds[0], role: 'beam-end-left', family: 'generic-beam-connector', manufacturerDetail: 'unspecified' },
      { targetPartId: connectorIds[1], role: 'beam-end-right', family: 'generic-beam-connector', manufacturerDetail: 'unspecified' },
    ]
  }
  return parts
}

function makeCantileverParts(input: RackInput): RackPart[] {
  const parts: RackPart[] = []
  const add = (semanticKey: string, kind: RackPart['kind'], name: string, x: number, y: number, z: number, width: number, depth: number, height: number, sectionProfile?: RackPart['sectionProfile']) => {
    parts.push({ id: `part:${semanticKey}`, semanticKey, kind, name, x, y, z, width, depth, height, ...(sectionProfile ? { sectionProfile } : {}) })
  }
  const { depthMm, heightMm, levels, uprightWidthMm } = input
  const armCount = input.armCount ?? 2
  const armLengthMm = input.armLengthMm ?? 1200
  const columnCount = input.columnCount ?? 3
  const columnSpacingMm = input.columnSpacingMm ?? 2000
  const post = Math.max(70, uprightWidthMm)
  const base = 200
  
  const columnSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: post, depthMm: post, thicknessMm: 3, provenance: 'generic-illustrative', manufacturer: null }
  const armSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: 80, depthMm: 60, thicknessMm: 2.5, lipMm: 10, provenance: 'generic-illustrative', manufacturer: null }
  
  // Columns along the row
  for (let col = 0; col < columnCount; col++) {
    const x = col * columnSpacingMm
    for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
      add(`column:${col + 1}:${side}`, 'cantileverColumn', `Columna ${col + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y, 0, post, post, heightMm, columnSection)
      add(`column:${col + 1}:base:${side}`, 'basePlate', `Placa base columna ${col + 1} ${side}`, x - post / 2, y - post / 2, 0, base, base, 15)
      if (input.includeAnchors) {
        for (const [anchorIndex, ax] of [x - post / 2 + 30, x + post / 2 - 30].entries()) {
          add(`column:${col + 1}:anchor:${side}:${anchorIndex + 1}`, 'anchor', `Anclaje columna ${col + 1} ${side} ${anchorIndex + 1}`, ax - 12, y + post / 2 - 12, 0, 24, 24, 45)
        }
      }
    }
  }
  
  // Arms at each level, on both sides of each column
  for (let col = 0; col < columnCount; col++) {
    const x = col * columnSpacingMm
    for (let level = 0; level < levels; level++) {
      const z = (level + 1) * heightMm / (levels + 1)
      for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
        for (let arm = 0; arm < armCount; arm++) {
          const armY = side === 'front' ? y + post + arm * (armLengthMm / armCount) : y - post - (arm + 1) * (armLengthMm / armCount)
          const armX = x - 40
          add(`column:${col + 1}:level:${level + 1}:arm:${side}:${arm + 1}`, 'cantileverArm', `Brazó cantiléver columna ${col + 1} nivel ${level + 1} ${side} ${arm + 1}`,
            armX, armY, z, 80, armLengthMm / armCount - 20, 100, armSection)
        }
      }
    }
  }
  
  return parts
}

function makeDriveInParts(input: RackInput): RackPart[] {
  const parts: RackPart[] = []
  const add = (semanticKey: string, kind: RackPart['kind'], name: string, x: number, y: number, z: number, width: number, depth: number, height: number, sectionProfile?: RackPart['sectionProfile']) => {
    parts.push({ id: `part:${semanticKey}`, semanticKey, kind, name, x, y, z, width, depth, height, ...(sectionProfile ? { sectionProfile } : {}) })
  }
  const { bayCount, bayWidthMm, depthMm, heightMm, levels, uprightWidthMm, palletsPerLevel, palletWidthMm, palletDepthMm } = input
  const post = Math.max(70, uprightWidthMm)
  const beamDepth = 100, beamHeight = 120, base = 160
  const uprightSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: post, depthMm: Math.max(50, post * 0.78), thicknessMm: 2.5, lipMm: 12, provenance: 'generic-illustrative', manufacturer: null }
  const beamSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: beamHeight, depthMm: beamDepth * 0.5, thicknessMm: 2.5, provenance: 'generic-illustrative', manufacturer: null }
  const railSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: 60, depthMm: 40, thicknessMm: 2, provenance: 'generic-illustrative', manufacturer: null }

  // Uprights and base plates (similar to conventional)
  for (let frame = 0; frame <= bayCount; frame++) {
    const x = frame * bayWidthMm
    for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
      add(`frame:${frame + 1}:upright:${side}`, 'upright', `Montante ${frame + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y, 0, post, post, heightMm, uprightSection)
      add(`frame:${frame + 1}:base-plate:${side}`, 'basePlate', `Placa base ${frame + 1} ${side}`, x - post / 2, y - post / 2, 0, base, base, 12)
      if (input.includeAnchors) {
        for (const [anchorIndex, ax] of [x - post / 2 + 25, x + post / 2 - 25].entries()) {
          add(`frame:${frame + 1}:anchor:${side}:${anchorIndex + 1}`, 'anchor', `Anclaje ${frame + 1} ${side} ${anchorIndex + 1}`, ax - 12, y + post / 2 - 12, 0, 24, 24, 45)
        }
      }
    }
  }

  // Drive-in: rails on the floor for forklift guidance, beams only at rear
  for (let bay = 0; bay < bayCount; bay++) {
    const x = bay * bayWidthMm + post / 2, width = bayWidthMm - post
    // Floor guide rails
    for (const railY of [post, depthMm - post - 40]) {
      add(`bay:${bay + 1}:guide-rail:${railY}`, 'horizontal', `Guía drive-in vano ${bay + 1}`, x, railY, 0, width, 40, 20, railSection)
    }
    for (let level = 0; level < levels; level++) {
      const z = (level + 1) * heightMm / (levels + 1)
      // Only rear beam (drive-in has no front beam for forklift access)
      add(`bay:${bay + 1}:level:${level + 1}:beam:rear`, 'beam', `Larguero vano ${bay + 1} nivel ${level + 1} fondo`, x, (post - beamDepth) / 2, z, width, beamDepth, beamHeight, beamSection)
      // Pallets stored deeper in the bay
      const slot = width / palletsPerLevel, pw = Math.min(palletWidthMm, slot * .88), pd = Math.min(palletDepthMm, depthMm * .82)
      for (let pallet = 0; pallet < palletsPerLevel; pallet++) {
        add(`bay:${bay + 1}:level:${level + 1}:pallet:${pallet + 1}`, 'pallet', `Palet vano ${bay + 1} nivel ${level + 1} posición ${pallet + 1}`, x + slot * pallet + (slot - pw) / 2, (depthMm - pd) / 2 + post, z + beamHeight, pw, pd, 120)
      }
    }
  }
  return parts
}

function makePushBackParts(input: RackInput): RackPart[] {
  const parts: RackPart[] = []
  const add = (semanticKey: string, kind: RackPart['kind'], name: string, x: number, y: number, z: number, width: number, depth: number, height: number, sectionProfile?: RackPart['sectionProfile']) => {
    parts.push({ id: `part:${semanticKey}`, semanticKey, kind, name, x, y, z, width, depth, height, ...(sectionProfile ? { sectionProfile } : {}) })
  }
  const { bayCount, bayWidthMm, depthMm, heightMm, levels, uprightWidthMm, palletsPerLevel, palletWidthMm, palletDepthMm } = input
  const post = Math.max(70, uprightWidthMm)
  const beamDepth = 100, beamHeight = 120, base = 160
  const depthPositions = input.pushBackDepthPositions ?? 1
  const clearDepth = depthMm - 2 * post
  const depthSlot = clearDepth / depthPositions
  const uprightSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: post, depthMm: Math.max(50, post * 0.78), thicknessMm: 2.5, lipMm: 12, provenance: 'generic-illustrative', manufacturer: null }
  const beamSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: beamHeight, depthMm: beamDepth * 0.5, thicknessMm: 2.5, provenance: 'generic-illustrative', manufacturer: null }
  const railSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: 50, depthMm: 30, thicknessMm: 2, provenance: 'generic-illustrative', manufacturer: null }

  // Structural frames and base plates.
  for (let frame = 0; frame <= bayCount; frame++) {
    const x = frame * bayWidthMm
    for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
      add(`frame:${frame + 1}:upright:${side}`, 'upright', `Montante ${frame + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y, 0, post, post, heightMm, uprightSection)
      add(`frame:${frame + 1}:base-plate:${side}`, 'basePlate', `Placa base ${frame + 1} ${side}`, x - post / 2, y - post / 2, 0, base, base, 12)
      if (input.includeAnchors) {
        for (const [anchorIndex, ax] of [x - post / 2 + 25, x + post / 2 - 25].entries()) {
          add(`frame:${frame + 1}:anchor:${side}:${anchorIndex + 1}`, 'anchor', `Anclaje ${frame + 1} ${side} ${anchorIndex + 1}`, ax - 12, y + post / 2 - 12, 0, 24, 24, 45)
        }
      }
    }
  }

  // Each storage lane has two inclined rails. Their axes rise towards the loading face.
  for (let bay = 0; bay < bayCount; bay++) {
    const x = bay * bayWidthMm + post / 2, width = bayWidthMm - post
    const slot = width / palletsPerLevel
    const palletWidth = Math.min(palletWidthMm, slot * 0.88)
    for (let level = 0; level < levels; level++) {
      const beamZ = (level + 1) * heightMm / (levels + 1)
      for (const side of ['front', 'rear'] as const) {
        add(`bay:${bay + 1}:level:${level + 1}:beam:${side}`, 'beam', `Larguero vano ${bay + 1} nivel ${level + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x, side === 'front' ? depthMm - post + (post - beamDepth) / 2 : (post - beamDepth) / 2, beamZ, width, beamDepth, beamHeight, beamSection)
      }
      const railRise = Math.min(120, Math.max(30, clearDepth * 0.04))
      // Gravity flow is towards the loading face: the rear is higher than the front.
      const railFrontZ = beamZ + beamHeight + 20
      const railRearZ = railFrontZ + railRise
      for (let lane = 0; lane < palletsPerLevel; lane++) {
        const palletX = x + slot * lane + (slot - palletWidth) / 2
        const railOffsets = [palletX + palletWidth * 0.12, palletX + palletWidth * 0.78]
        for (const [railIndex, railX] of railOffsets.entries()) {
          const key = `bay:${bay + 1}:level:${level + 1}:pushback-rail:lane:${lane + 1}:${railIndex + 1}`
          add(key, 'horizontal', `Carril inclinado push-back vano ${bay + 1} nivel ${level + 1} canal ${lane + 1} carril ${railIndex + 1}`,
            railX, post, railFrontZ, 40, clearDepth, railRise, railSection)
          parts[parts.length - 1].axis = {
            start: { x: railX + 20, y: post, z: railRearZ },
            end: { x: railX + 20, y: depthMm - post, z: railFrontZ },
          }
        }
        // Each depth position gets a schematic cart and a pallet load above it.
        for (let position = 0; position < depthPositions; position++) {
          const y = post + depthSlot * position + (depthSlot - Math.min(palletDepthMm, depthSlot * 0.9)) / 2
          const cartDepth = Math.min(palletDepthMm, depthSlot * 0.75)
          const cartKey = `bay:${bay + 1}:level:${level + 1}:cart:lane:${lane + 1}:depth:${position + 1}`
          add(cartKey, 'horizontal', `Carro push-back vano ${bay + 1} nivel ${level + 1} canal ${lane + 1} profundidad ${position + 1}`,
            palletX + palletWidth * 0.1, y, railRearZ - railRise * ((y - post) / Math.max(1, clearDepth)), palletWidth * 0.8, cartDepth, 70)
          const palletKey = `bay:${bay + 1}:level:${level + 1}:pallet:lane:${lane + 1}:depth:${position + 1}`
          add(palletKey, 'pallet', `Palet push-back vano ${bay + 1} nivel ${level + 1} canal ${lane + 1} profundidad ${position + 1}`,
            palletX, y + 10, railLowZ + railRise * (1 - (y - post) / Math.max(1, clearDepth)) + 70,
            palletWidth, Math.min(palletDepthMm, depthSlot * 0.9), 120)
        }
      }
    }
  }
  return parts
}

function makePalletLiveParts(input: RackInput): RackPart[] {
  const parts: RackPart[] = []
  const add = (semanticKey: string, kind: RackPart['kind'], name: string, x: number, y: number, z: number, width: number, depth: number, height: number, sectionProfile?: RackPart['sectionProfile']) => {
    parts.push({ id: `part:${semanticKey}`, semanticKey, kind, name, x, y, z, width, depth, height, ...(sectionProfile ? { sectionProfile } : {}) })
  }
  const { bayCount, bayWidthMm, depthMm, heightMm, levels, uprightWidthMm, palletsPerLevel, palletWidthMm, palletDepthMm } = input
  const post = Math.max(70, uprightWidthMm)
  const beamDepth = 100, beamHeight = 120, base = 160
  const uprightSection: NonNullable<RackPart['sectionProfile']> = { shape: 'c-channel', widthMm: post, depthMm: Math.max(50, post * 0.78), thicknessMm: 2.5, lipMm: 12, provenance: 'generic-illustrative', manufacturer: null }
  const beamSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: beamHeight, depthMm: beamDepth * 0.5, thicknessMm: 2.5, provenance: 'generic-illustrative', manufacturer: null }
  const rollerSection: NonNullable<RackPart['sectionProfile']> = { shape: 'rectangular-hollow', widthMm: 40, depthMm: 40, thicknessMm: 1.5, provenance: 'generic-illustrative', manufacturer: null }

  // Standard uprights and frames
  for (let frame = 0; frame <= bayCount; frame++) {
    const x = frame * bayWidthMm
    for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
      add(`frame:${frame + 1}:upright:${side}`, 'upright', `Montante ${frame + 1} ${side === 'front' ? 'frente' : 'fondo'}`, x - post / 2, y, 0, post, post, heightMm, uprightSection)
      add(`frame:${frame + 1}:base-plate:${side}`, 'basePlate', `Placa base ${frame + 1} ${side}`, x - post / 2, y - post / 2, 0, base, base, 12)
      if (input.includeAnchors) {
        for (const [anchorIndex, ax] of [x - post / 2 + 25, x + post / 2 - 25].entries()) {
          add(`frame:${frame + 1}:anchor:${side}:${anchorIndex + 1}`, 'anchor', `Anclaje ${frame + 1} ${side} ${anchorIndex + 1}`, ax - 12, y + post / 2 - 12, 0, 24, 24, 45)
        }
      }
    }
  }

  // Pallet live: inclined roller channels for gravity flow
  const slopeDrop = depthMm * 0.05 // 5% slope
  for (let bay = 0; bay < bayCount; bay++) {
    const x = bay * bayWidthMm + post / 2, width = bayWidthMm - post
    for (let level = 0; level < levels; level++) {
      const zFront = (level + 1) * heightMm / (levels + 1) + slopeDrop
      const zRear = (level + 1) * heightMm / (levels + 1)
      // Front and rear beams at different heights (inclined)
      add(`bay:${bay + 1}:level:${level + 1}:beam:front`, 'beam', `Larguero vano ${bay + 1} nivel ${level + 1} frente`, x, depthMm - post + (post - beamDepth) / 2, zFront, width, beamDepth, beamHeight, beamSection)
      add(`bay:${bay + 1}:level:${level + 1}:beam:rear`, 'beam', `Larguero vano ${bay + 1} nivel ${level + 1} fondo`, x, (post - beamDepth) / 2, zRear, width, beamDepth, beamHeight, beamSection)
      // Roller channels
      const slot = width / palletsPerLevel
      for (let pallet = 0; pallet < palletsPerLevel; pallet++) {
        const channelX = x + slot * pallet + slot / 2 - 50
        const channelLength = depthMm - post * 2
        add(`bay:${bay + 1}:level:${level + 1}:roller-channel:${pallet + 1}`, 'horizontal', `Canal de rodillos vano ${bay + 1} nivel ${level + 1} posición ${pallet + 1}`,
          channelX, post, zRear + beamHeight, 100, channelLength, 40, rollerSection)
        // Pallet on the channel
        add(`bay:${bay + 1}:level:${level + 1}:pallet:${pallet + 1}`, 'pallet', `Palet vano ${bay + 1} nivel ${level + 1} posición ${pallet + 1}`,
          channelX - 50, post + channelLength / 2 - palletDepthMm / 2, zRear + beamHeight + 40, palletWidthMm, palletDepthMm, 120)
      }
    }
  }
  return parts
}

function makeMezzanineParts(input: RackInput): RackPart[] {
  // Mezzanine: conventional rack + additional platform on top
  const parts = makeParts(input)
  const { bayCount, bayWidthMm, depthMm, heightMm, uprightWidthMm } = input
  const post = Math.max(70, uprightWidthMm)
  const platformZ = heightMm
  const platformThickness = 50
  const railingHeight = 1000
  
  // Platform deck
  parts.push({
    id: 'part:mezzanine:platform',
    semanticKey: 'mezzanine:platform',
    kind: 'horizontal',
    name: 'Plataforma entreplanta',
    x: 0, y: 0, z: platformZ,
    width: bayCount * bayWidthMm, depth: depthMm, height: platformThickness,
  })
  
  // Railing posts around the platform
  const railPostSpacing = 1500
  const railPostCount = Math.ceil((bayCount * bayWidthMm) / railPostSpacing)
  for (let i = 0; i <= railPostCount; i++) {
    const x = Math.min(i * railPostSpacing, bayCount * bayWidthMm - post)
    for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
      parts.push({
        id: `part:mezzanine:railing:${side}:${i + 1}`,
        semanticKey: `mezzanine:railing:${side}:${i + 1}`,
        kind: 'upright',
        name: `Barandilla ${side} ${i + 1}`,
        x, y, z: platformZ + platformThickness,
        width: post / 2, depth: post / 2, height: railingHeight,
      })
    }
  }
  
  // Railing top rails
  for (const [side, y] of [['front', depthMm - post], ['rear', 0]] as const) {
    parts.push({
      id: `part:mezzanine:toprail:${side}`,
      semanticKey: `mezzanine:toprail:${side}`,
      kind: 'horizontal',
      name: `Barandilla superior ${side}`,
      x: 0, y, z: platformZ + platformThickness + railingHeight - 50,
      width: bayCount * bayWidthMm, depth: post / 2, height: 50,
    })
  }
  
  return parts
}

function inferLegacyOverrides(previousParts: readonly RackPart[], generatedParts: readonly RackPart[]): RackPartOverride[] {
  const generatedByName = new Map(generatedParts.map(part => [`${part.kind}|${part.name}`, part]))
  const fields = ['name', 'x', 'y', 'z', 'width', 'depth', 'height', 'sectionProfile'] as const
  const inferred: RackPartOverride[] = []
  for (const oldPart of previousParts) {
    if (oldPart.semanticKey) continue
    const base = generatedByName.get(`${oldPart.kind}|${oldPart.name}`)
    if (!base?.semanticKey) continue
    const patch: RackPartOverride['patch'] = {}
    for (const field of fields) {
      const oldValue = oldPart[field], baseValue = base[field]
      if (JSON.stringify(oldValue) !== JSON.stringify(baseValue)) {
        if (field === 'sectionProfile') patch.sectionProfile = (oldValue as RackPart['sectionProfile']) ?? null
        else Object.assign(patch, { [field]: oldValue })
      }
    }
    if (Object.keys(patch).length) inferred.push({ semanticKey: base.semanticKey, patch })
  }
  return inferred
}

function applyPartOverrides(parts: RackPart[], overrides: readonly RackPartOverride[]): RackPart[] {
  const byKey = new Map(overrides.map(override => [override.semanticKey, override.patch]))
  return parts.map(part => {
    if (!part.semanticKey) return part
    const patch = byKey.get(part.semanticKey)
    if (!patch) return part
    const { sectionProfile, ...otherPatch } = patch
    const next: RackPart = { ...part, ...otherPatch }
    if (sectionProfile === null) delete next.sectionProfile
    else if (sectionProfile !== undefined) next.sectionProfile = sectionProfile
    return next
  })
}

export function getOrphanedRackOverrideKeys(system: Pick<RackSystem, 'parts' | 'partOverrides'>): string[] {
  const available = new Set(system.parts.map(part => part.semanticKey).filter((key): key is string => Boolean(key)))
  return (system.partOverrides ?? []).filter(override => !available.has(override.semanticKey)).map(override => override.semanticKey)
}

export function createConventionalRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  return {
    id, name: 'Sistema convencional', layerId: 'equipment', type: 'rackSystem', typology: 'conventional',
    bounds: { x: input.x - post / 2, y: input.y - post / 2, width: input.bayCount * input.bayWidthMm + post, height: input.depthMm + post },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm, heightMm: input.heightMm,
    levels: input.levels, palletsPerLevel: input.palletsPerLevel, palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels, includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
    partOverrides: [], suppressedPartKeys: [], parts: makeParts(input),
  }
}

export function createCantileverRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  const columnCount = input.columnCount ?? 3
  const columnSpacingMm = input.columnSpacingMm ?? 2000
  const armLengthMm = input.armLengthMm ?? 1200
  const totalWidth = (columnCount - 1) * columnSpacingMm + post + armLengthMm * 2
  return {
    id, name: 'Sistema cantiléver', layerId: 'equipment', type: 'rackSystem', typology: 'cantilever',
    bounds: { x: input.x - post / 2 - armLengthMm, y: input.y - post / 2 - armLengthMm, width: totalWidth, height: input.depthMm + post + armLengthMm * 2 },
    bayCount: columnCount - 1, bayWidthMm: columnSpacingMm, depthMm: input.depthMm, heightMm: input.heightMm,
    levels: input.levels, palletsPerLevel: 0, palletWidthMm: 0, palletDepthMm: 0,
    uprightWidthMm: input.uprightWidthMm, bracePanels: 0, includeAnchors: input.includeAnchors, includeProtectors: false,
    armCount: input.armCount ?? 2, armLengthMm, columnCount, columnSpacingMm,
    partOverrides: [], suppressedPartKeys: [], parts: makeCantileverParts(input),
  }
}

export function createDriveInRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  return {
    id, name: 'Sistema drive-in', layerId: 'equipment', type: 'rackSystem', typology: 'drive-in',
    bounds: { x: input.x - post / 2, y: input.y - post / 2, width: input.bayCount * input.bayWidthMm + post, height: input.depthMm + post },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm, heightMm: input.heightMm,
    levels: input.levels, palletsPerLevel: input.palletsPerLevel, palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels, includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
    partOverrides: [], suppressedPartKeys: [], parts: makeDriveInParts(input),
  }
}

export function createPushBackRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  return {
    id, name: 'Sistema push-back', layerId: 'equipment', type: 'rackSystem', typology: 'push-back',
    bounds: { x: input.x - post / 2, y: input.y - post / 2, width: input.bayCount * input.bayWidthMm + post, height: input.depthMm + post },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm, heightMm: input.heightMm,
    levels: input.levels, palletsPerLevel: input.palletsPerLevel, palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels, includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
    pushBackDepthPositions: input.pushBackDepthPositions ?? 1,
    partOverrides: [], suppressedPartKeys: [], parts: makePushBackParts(input),
  }
}

export function createPalletLiveRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  return {
    id, name: 'Sistema pallet live', layerId: 'equipment', type: 'rackSystem', typology: 'pallet-live',
    bounds: { x: input.x - post / 2, y: input.y - post / 2, width: input.bayCount * input.bayWidthMm + post, height: input.depthMm + post },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm, heightMm: input.heightMm,
    levels: input.levels, palletsPerLevel: input.palletsPerLevel, palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels, includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
    partOverrides: [], suppressedPartKeys: [], parts: makePalletLiveParts(input),
  }
}

export function createMezzanineRack(input: RackInput, id: string): RackSystem {
  const post = Math.max(70, input.uprightWidthMm)
  const totalHeight = input.heightMm + 1050 // platform + railing
  return {
    id, name: 'Entreplanta', layerId: 'equipment', type: 'rackSystem', typology: 'mezzanine',
    bounds: { x: input.x - post / 2, y: input.y - post / 2, width: input.bayCount * input.bayWidthMm + post, height: input.depthMm + post },
    bayCount: input.bayCount, bayWidthMm: input.bayWidthMm, depthMm: input.depthMm, heightMm: totalHeight,
    levels: input.levels, palletsPerLevel: input.palletsPerLevel, palletWidthMm: input.palletWidthMm, palletDepthMm: input.palletDepthMm,
    uprightWidthMm: input.uprightWidthMm, bracePanels: input.bracePanels, includeAnchors: input.includeAnchors, includeProtectors: input.includeProtectors,
    partOverrides: [], suppressedPartKeys: [], parts: makeMezzanineParts(input),
  }
}

export function regenerateRackSystem(system: RackSystem): RackSystem {
  const post = Math.max(70, system.uprightWidthMm)
  // bounds stores the outer extent (origin minus half an upright), not the generator origin.
  const input = { ...system, x: system.bounds.x + post / 2, y: system.bounds.y + post / 2 }
  const typology = system.typology ?? 'conventional'
  let generated: RackPart[]
  switch (typology) {
    case 'cantilever': generated = makeCantileverParts(input); break
    case 'drive-in': generated = makeDriveInParts(input); break
    case 'push-back': generated = makePushBackParts(input); break
    case 'pallet-live': generated = makePalletLiveParts(input); break
    case 'mezzanine': generated = makeMezzanineParts(input); break
    default: generated = makeParts(input)
  }
  const inferred = inferLegacyOverrides(system.parts, generated)
  const overrides = [...(system.partOverrides ?? [])]
  for (const candidate of inferred) {
    if (!overrides.some(item => item.semanticKey === candidate.semanticKey)) overrides.push(candidate)
  }
  const suppressed = new Set(system.suppressedPartKeys ?? [])
  const parts = applyPartOverrides(generated.filter(part => !part.semanticKey || !suppressed.has(part.semanticKey)), overrides)
  if (typology === 'cantilever') {
    const columnCount = system.columnCount ?? 3
    const columnSpacingMm = system.columnSpacingMm ?? 2000
    const armLengthMm = system.armLengthMm ?? 1200
    const totalWidth = (columnCount - 1) * columnSpacingMm + post + armLengthMm * 2
    return {
      ...system,
      bounds: { ...system.bounds, width: totalWidth, height: system.depthMm + post + armLengthMm * 2 },
      partOverrides: overrides,
      suppressedPartKeys: [...suppressed],
      parts,
    }
  }
  if (typology === 'mezzanine') {
    return {
      ...system,
      bounds: { ...system.bounds, width: system.bayCount * system.bayWidthMm + post, height: system.depthMm + post },
      partOverrides: overrides,
      suppressedPartKeys: [...suppressed],
      parts,
    }
  }
  return {
    ...system,
    bounds: { ...system.bounds, width: system.bayCount * system.bayWidthMm + post, height: system.depthMm + post },
    partOverrides: overrides,
    suppressedPartKeys: [...suppressed],
    parts,
  }
}
