export type ParametricIssue = {
  code: string
  field: string
  message: string
}

export type ParameterUnit = 'mm' | 'count' | 'boolean' | 'text' | 'percent'

export type ParameterDefinition = {
  key: string
  label: string
  unit: ParameterUnit
  required: boolean
  min?: number
  max?: number
  defaultValue?: number | boolean | string
  description?: string
}

export type TypologyId = 'conventional' | 'cantilever' | 'drive-in' | 'push-back' | 'pallet-live' | 'mezzanine'

export type TypologyDefinition = {
  id: TypologyId
  name: string
  description: string
  parameters: readonly ParameterDefinition[]
  validate: (values: Record<string, number | boolean | string>) => ParametricIssue[]
}

const conventionalParameters: readonly ParameterDefinition[] = [
  { key: 'bayCount', label: 'Número de vanos', unit: 'count', required: true, min: 1, max: 100, defaultValue: 3 },
  { key: 'bayWidthMm', label: 'Ancho de vano', unit: 'mm', required: true, min: 500, max: 6000, defaultValue: 2700 },
  { key: 'depthMm', label: 'Profundidad', unit: 'mm', required: true, min: 300, max: 3000, defaultValue: 1100 },
  { key: 'heightMm', label: 'Altura', unit: 'mm', required: true, min: 500, max: 30000, defaultValue: 6000 },
  { key: 'levels', label: 'Número de niveles', unit: 'count', required: true, min: 1, max: 30, defaultValue: 4 },
  { key: 'palletsPerLevel', label: 'Palets por nivel', unit: 'count', required: true, min: 1, max: 4, defaultValue: 2 },
  { key: 'palletWidthMm', label: 'Ancho de palet', unit: 'mm', required: true, min: 100, max: 3000, defaultValue: 1200 },
  { key: 'palletDepthMm', label: 'Fondo de palet', unit: 'mm', required: true, min: 100, max: 3000, defaultValue: 1000 },
  { key: 'uprightWidthMm', label: 'Ancho gráfico de montante', unit: 'mm', required: true, min: 40, max: 300, defaultValue: 90 },
  { key: 'bracePanels', label: 'Diagonales por bastidor', unit: 'count', required: true, min: 1, max: 50, defaultValue: 10 },
  { key: 'includeAnchors', label: 'Mostrar símbolos de anclaje', unit: 'boolean', required: true, defaultValue: true },
  { key: 'includeProtectors', label: 'Mostrar protectores', unit: 'boolean', required: true, defaultValue: true },
] as const

function validateConventionalValues(values: Record<string, number | boolean | string>, parameters: readonly ParameterDefinition[] = conventionalParameters): ParametricIssue[] {
  const issues: ParametricIssue[] = []
  for (const param of parameters) {
    const value = values[param.key]
    if (param.required && (value === undefined || value === null)) {
      issues.push({ code: 'PARAM_REQUIRED', field: param.key, message: `${param.label} es obligatorio.` })
      continue
    }
    if (param.unit === 'boolean') {
      if (typeof value !== 'boolean') issues.push({ code: 'PARAM_INVALID_BOOLEAN', field: param.key, message: `${param.label} debe ser booleano.` })
      continue
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      issues.push({ code: 'PARAM_NOT_FINITE', field: param.key, message: `${param.label}: debe ser un número finito.` })
      continue
    }
    if (param.min !== undefined && value < param.min) issues.push({ code: 'PARAM_BELOW_MIN', field: param.key, message: `${param.label}: mínimo ${param.min}.` })
    if (param.max !== undefined && value > param.max) issues.push({ code: 'PARAM_ABOVE_MAX', field: param.key, message: `${param.label}: máximo ${param.max}.` })
    if (param.unit === 'count' && !Number.isInteger(value)) issues.push({ code: 'PARAM_NOT_INTEGER', field: param.key, message: `${param.label}: debe ser entero.` })
  }
  if (issues.length) return issues
  const bayWidth = values.bayWidthMm as number
  const uprightWidth = values.uprightWidthMm as number
  const palletsPerLevel = values.palletsPerLevel as number
  const palletWidth = values.palletWidthMm as number
  const palletDepth = values.palletDepthMm as number
  const depth = values.depthMm as number
  const height = values.heightMm as number
  const levels = values.levels as number
  const clearBayWidth = bayWidth - uprightWidth
  const palletSlotWidth = clearBayWidth / palletsPerLevel
  if (palletSlotWidth <= 0 || palletWidth > palletSlotWidth) {
    issues.push({ code: 'PALLET_WIDTH_EXCEEDS_SLOT', field: 'palletWidthMm', message: 'El ancho del palet supera el espacio disponible por posición.' })
  }
  if (palletDepth > depth) {
    issues.push({ code: 'PALLET_DEPTH_EXCEEDS_RACK', field: 'palletDepthMm', message: 'El fondo del palet supera la profundidad del sistema.' })
  }
  if (height / (levels + 1) < 150) {
    issues.push({ code: 'LEVEL_PITCH_TOO_SMALL', field: 'levels', message: 'La separación vertical es inferior a 150 mm.' })
  }
  return issues
}

const palletLiveParameters: readonly ParameterDefinition[] = [
  ...conventionalParameters.map(param => param.key === 'depthMm'
    ? { ...param, label: 'Profundidad del canal dinámico', max: 10000, defaultValue: 2600 }
    : param),
  { key: 'palletLiveDepthPositions', label: 'Posiciones de palet en profundidad', unit: 'count', required: true, min: 1, max: 8, defaultValue: 2, description: 'Posiciones representadas por canal; cada posición debe admitir el fondo del palet.' },
  { key: 'palletLiveSlopePercent', label: 'Pendiente gráfica del canal (%)', unit: 'percent', required: true, min: 0.5, max: 5, defaultValue: 2, description: 'Parámetro visual editable. No es un valor normativo ni sustituye la especificación del fabricante o la validación del sistema de rodillos.' },
] as const

function validatePalletLiveValues(values: Record<string, number | boolean | string>): ParametricIssue[] {
  const issues = validateConventionalValues(values, palletLiveParameters)
  const positions = values.palletLiveDepthPositions
  if (typeof positions !== 'number' || !Number.isInteger(positions) || positions < 1 || positions > 8) {
    issues.push({ code: 'PALLET_LIVE_DEPTH_POSITIONS_INVALID', field: 'palletLiveDepthPositions', message: 'Las posiciones de pallet live deben ser un entero entre 1 y 8.' })
  }
  if (issues.length) return issues
  const clearDepth = (values.depthMm as number) - 2 * Math.max(70, values.uprightWidthMm as number)
  if (clearDepth / (positions as number) < (values.palletDepthMm as number)) {
    issues.push({ code: 'PALLET_LIVE_PALLET_DEPTH_EXCEEDS_SLOT', field: 'palletLiveDepthPositions', message: 'El fondo del palet no cabe en cada posición útil del canal dinámico.' })
  }
  return issues
}

const cantileverParameters: readonly ParameterDefinition[] = [
  { key: 'armCount', label: 'Número de brazos por nivel', unit: 'count', required: true, min: 1, max: 20, defaultValue: 2 },
  { key: 'armLengthMm', label: 'Longitud de brazo', unit: 'mm', required: true, min: 300, max: 3000, defaultValue: 1200 },
  { key: 'columnCount', label: 'Número de columnas', unit: 'count', required: true, min: 2, max: 20, defaultValue: 3 },
  { key: 'columnSpacingMm', label: 'Separación entre columnas', unit: 'mm', required: true, min: 500, max: 6000, defaultValue: 2000 },
  { key: 'depthMm', label: 'Profundidad', unit: 'mm', required: true, min: 300, max: 3000, defaultValue: 900 },
  { key: 'heightMm', label: 'Altura', unit: 'mm', required: true, min: 500, max: 30000, defaultValue: 6000 },
  { key: 'levels', label: 'Número de niveles', unit: 'count', required: true, min: 1, max: 30, defaultValue: 4 },
  { key: 'uprightWidthMm', label: 'Ancho de columna', unit: 'mm', required: true, min: 40, max: 300, defaultValue: 120 },
] as const

function validateCantileverValues(values: Record<string, number | boolean | string>): ParametricIssue[] {
  const issues: ParametricIssue[] = []
  for (const param of cantileverParameters) {
    const value = values[param.key]
    if (param.required && (value === undefined || value === null)) {
      issues.push({ code: 'PARAM_REQUIRED', field: param.key, message: `${param.label} es obligatorio.` })
      continue
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      issues.push({ code: 'PARAM_NOT_FINITE', field: param.key, message: `${param.label}: debe ser un número finito.` })
      continue
    }
    if (param.min !== undefined && value < param.min) issues.push({ code: 'PARAM_BELOW_MIN', field: param.key, message: `${param.label}: mínimo ${param.min}.` })
    if (param.max !== undefined && value > param.max) issues.push({ code: 'PARAM_ABOVE_MAX', field: param.key, message: `${param.label}: máximo ${param.max}.` })
    if (param.unit === 'count' && !Number.isInteger(value)) issues.push({ code: 'PARAM_NOT_INTEGER', field: param.key, message: `${param.label}: debe ser entero.` })
  }
  if (issues.length) return issues
  const armLength = values.armLengthMm as number
  const depth = values.depthMm as number
  if (armLength > depth * 2) {
    issues.push({ code: 'ARM_LENGTH_EXCEEDS_DEPTH', field: 'armLengthMm', message: 'La longitud del brazo es excesiva respecto a la profundidad.' })
  }
  return issues
}

export const TYPOLOGY_REGISTRY: Readonly<Record<TypologyId, TypologyDefinition>> = {
  conventional: {
    id: 'conventional',
    name: 'Convencional',
    description: 'Estantería convencional con largueros y montantes. Palets almacenados por nivel.',
    parameters: conventionalParameters,
    validate: validateConventionalValues,
  },
  cantilever: {
    id: 'cantilever',
    name: 'Cantiléver',
    description: 'Estantería de cantiléver para materiales largos (tuberías, perfiles, madera). Brazos sin montante frontal.',
    parameters: cantileverParameters,
    validate: validateCantileverValues,
  },
  'drive-in': {
    id: 'drive-in',
    name: 'Drive-in',
    description: 'Estantería drive-in de compactación. Carretillas entran dentro de la estructura.',
    parameters: conventionalParameters,
    validate: validateConventionalValues,
  },
  'push-back': {
    id: 'push-back',
    name: 'Push-back',
    description: 'Estantería push-back con carriles inclinados y carros deslizantes.',
    parameters: conventionalParameters,
    validate: validateConventionalValues,
  },
  'pallet-live': {
    id: 'pallet-live',
    name: 'Pallet live',
    description: 'Estantería de flujo dinámico con rodillos o carriles.',
    parameters: palletLiveParameters,
    validate: validatePalletLiveValues,
  },
  mezzanine: {
    id: 'mezzanine',
    name: 'Entreplanta',
    description: 'Entreplanta métallique sobre estantería convencional.',
    parameters: conventionalParameters,
    validate: validateConventionalValues,
  },
}

export function listTypologies(): readonly TypologyDefinition[] {
  return Object.values(TYPOLOGY_REGISTRY)
}

export function getTypology(id: TypologyId): TypologyDefinition {
  return TYPOLOGY_REGISTRY[id]
}

export function validateTypologyValues(id: TypologyId, values: Record<string, number | boolean | string>): ParametricIssue[] {
  return TYPOLOGY_REGISTRY[id].validate(values)
}

export function getDefaultValues(id: TypologyId): Record<string, number | boolean | string> {
  const definition = TYPOLOGY_REGISTRY[id]
  const defaults: Record<string, number | boolean | string> = {}
  for (const param of definition.parameters) {
    if (param.defaultValue !== undefined) defaults[param.key] = param.defaultValue
  }
  return defaults
}
