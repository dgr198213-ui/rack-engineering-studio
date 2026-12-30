import type { RackSystem, RackPart } from '../domain/model'

export type DamageLevel = 'verde' | 'ambar' | 'rojo'

export type DamageAssessment = {
  partId: string
  partKind: RackPart['kind']
  damageType: 'deformacion' | 'grieta' | 'corrosion' | 'desalineacion' | 'otro'
  measurementMm: number
  limitMm: number
  level: DamageLevel
  requiresAction: 'vigilancia' | 'actuacion-pronta' | 'actuacion-inmediata'
  description: string
}

export type RatingPlate = {
  systemId: string
  systemName: string
  maxLoadPerLevelKg: number
  maxLoadPerBayKg: number
  numberOfLevels: number
  bayWidthMm: number
  heightMm: number
  depthMm: number
  manufacturer?: string
  standardReference: string
  issueDate: string
}

/**
 * Damage assessment limits per UNE-EN 15635 section 9.5
 * For uprights (puntales) in APR systems
 */
export const UPRIGHT_DAMAGE_LIMITS = {
  green: { maxDeformationMm: 3, description: 'Solo requiere vigilancia' },
  amber: { maxDeformationMm: 10, description: 'Daños peligrosos que exigen actuación cuanto antes' },
  red: { maxDeformationMm: Infinity, description: 'Daños graves que exigen actuación inmediata' },
} as const

/**
 * Damage assessment limits for beams (largueros)
 */
export const BEAM_DAMAGE_LIMITS = {
  green: { maxDeformationMm: 5, description: 'Solo requiere vigilancia' },
  amber: { maxDeformationMm: 15, description: 'Daños peligrosos que exigen actuación cuanto antes' },
  red: { maxDeformationMm: Infinity, description: 'Daños graves que exigen actuación inmediata' },
} as const

/**
 * Assesses damage on a part per EN 15635.
 */
export function assessDamage(
  part: RackPart,
  measuredDeformationMm: number,
  damageType: DamageAssessment['damageType'],
): DamageAssessment {
  const isUpright = part.kind === 'upright' || part.kind === 'cantileverColumn'
  const isBeam = part.kind === 'beam' || part.kind === 'cantileverArm'
  
  const limits = isUpright ? UPRIGHT_DAMAGE_LIMITS : isBeam ? BEAM_DAMAGE_LIMITS : UPRIGHT_DAMAGE_LIMITS
  
  let level: DamageLevel
  let requiresAction: DamageAssessment['requiresAction']
  let limitMm: number
  let description: string
  
  if (measuredDeformationMm <= limits.green.maxDeformationMm) {
    level = 'verde'
    requiresAction = 'vigilancia'
    limitMm = limits.green.maxDeformationMm
    description = limits.green.description
  } else if (measuredDeformationMm <= limits.amber.maxDeformationMm) {
    level = 'ambar'
    requiresAction = 'actuacion-pronta'
    limitMm = limits.amber.maxDeformationMm
    description = limits.amber.description
  } else {
    level = 'rojo'
    requiresAction = 'actuacion-inmediata'
    limitMm = limits.amber.maxDeformationMm
    description = limits.red.description
  }
  
  return {
    partId: part.id,
    partKind: part.kind,
    damageType,
    measurementMm: measuredDeformationMm,
    limitMm,
    level,
    requiresAction,
    description,
  }
}

/**
 * Generates a rating plate (placa de características) per EN 15635 Annex B.
 */
export function generateRatingPlate(system: RackSystem): RatingPlate {
  // Calculate max load per level based on pallet configuration
  const palletWeightKg = 500 // Typical loaded pallet
  const maxLoadPerLevelKg = system.palletsPerLevel * palletWeightKg
  const maxLoadPerBayKg = maxLoadPerLevelKg * system.levels
  
  return {
    systemId: system.id,
    systemName: system.name,
    maxLoadPerLevelKg,
    maxLoadPerBayKg,
    numberOfLevels: system.levels,
    bayWidthMm: system.bayWidthMm,
    heightMm: system.heightMm,
    depthMm: system.depthMm,
    standardReference: 'UNE-EN 15635:2010',
    issueDate: new Date().toISOString().split('T')[0],
  }
}

/**
 * Generates rating plate content as formatted text.
 */
export function generateRatingPlateContent(plate: RatingPlate): string {
  return [
    'PLACA DE CARACTERISTICAS',
    '========================',
    'SEGUN UNE-EN 15635:2010',
    '',
    `SISTEMA: ${plate.systemName}`,
    `ID: ${plate.systemId}`,
    '',
    'CARGAS MAXIMAS ADMISIBLES:',
    `  Por nivel: ${plate.maxLoadPerLevelKg} kg`,
    `  Por vano: ${plate.maxLoadPerBayKg} kg`,
    '',
    'DIMENSIONES:',
    `  Numero de niveles: ${plate.numberOfLevels}`,
    `  Ancho de vano: ${plate.bayWidthMm} mm`,
    `  Altura: ${plate.heightMm} mm`,
    `  Profundidad: ${plate.depthMm} mm`,
    '',
    `Fecha de emision: ${plate.issueDate}`,
    'Norma: UNE-EN 15635:2010',
    '',
    '---',
    'La placa debe colocarse en lugar visible,',
    'preferiblemente en las cabeceras de las estanterias.',
  ].join('\n')
}

/**
 * NTP 298/852 safety requirements for aisles and protections.
 */
export const NTP_SAFETY_REQUIREMENTS = {
  aisleWidth: {
    oneWay: { vehiclePlusM: 1.0, minMm: 1200 },
    twoWay: { vehiclePlusM: 1.40, minMm: 1200 },
    secondaryMinMm: 1000,
  },
  protectors: {
    minHeightMm: 300,
    minEnergyAbsorptionKgM: 40,
    color: 'vistoso',
  },
  railings: {
    minHeightMm: 1000,
    minResistanceKgPerM: 150,
    midRail: true,
    toeBoard: true,
  },
  lighting: {
    recommendedLux: 150,
    minimumLux: 60,
  },
  verticalDeviation: {
    maxRatio: 1 / 200, // of upright height
  },
  rearStops: {
    minHeightMm: 125,
  },
  safetyFactor: {
    minBreakageSafety: 1.8,
  },
  maxRackDimensions: {
    maxWidthM: 4,
    maxLoadPerBeamPairTn: 4.5,
  },
  deflectionLimits: {
    metal: 1 / 200,
    other: 1 / 150,
  },
  horizontalForces: {
    ratio: 1 / 200, // of max load per shelf
    manualMinKg: 5,
    mechanicalMinKg: 35,
  },
} as const

/**
 * Validates aisle width per NTP requirements.
 */
export function validateAisleWidth(
  aisleWidthMm: number,
  vehicleWidthMm: number,
  direction: 'one-way' | 'two-way' = 'one-way',
): { valid: boolean; issues: string[] } {
  const issues: string[] = []
  const req = NTP_SAFETY_REQUIREMENTS.aisleWidth
  
  if (direction === 'one-way') {
    const minWidth = vehicleWidthMm + req.oneWay.vehiclePlusM * 1000
    if (aisleWidthMm < minWidth) {
      issues.push(`Pasillo de sentido único debe ser al menos ${minWidth} mm (vehículo + 1 m)`)
    }
  } else {
    const minWidth = vehicleWidthMm + req.twoWay.vehiclePlusM * 1000
    if (aisleWidthMm < minWidth) {
      issues.push(`Pasillo de doble sentido debe ser al menos ${minWidth} mm (vehículo + 1.40 m)`)
    }
  }
  
  if (aisleWidthMm < req.oneWay.minMm) {
    issues.push(`Anchura mínima de pasillo: ${req.oneWay.minMm} mm`)
  }
  
  return { valid: issues.length === 0, issues }
}

/**
 * Validates protector requirements per NTP.
 */
export function validateProtector(
  heightMm: number,
  energyAbsorptionKgM: number,
): { valid: boolean; issues: string[] } {
  const issues: string[] = []
  const req = NTP_SAFETY_REQUIREMENTS.protectors
  
  if (heightMm < req.minHeightMm) {
    issues.push(`Protector debe tener al menos ${req.minHeightMm} mm de altura`)
  }
  if (energyAbsorptionKgM < req.minEnergyAbsorptionKgM) {
    issues.push(`Protector debe absorber al menos ${req.minEnergyAbsorptionKgM} kg·m de energía`)
  }
  
  return { valid: issues.length === 0, issues }
}
