import type { Project } from '../domain/model'

export function serializeProject(project: Project): string {
  return JSON.stringify(project, null, 2)
}

export function parseProject(raw: string): Project {
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== 'object') throw new Error('El archivo no contiene un objeto de proyecto.')
  const project = value as Partial<Project>
  if (
    project.schemaVersion !== 1 ||
    project.units !== 'mm' ||
    typeof project.id !== 'string' ||
    typeof project.name !== 'string' ||
    !Array.isArray(project.layers) ||
    !Array.isArray(project.entities)
  ) {
    throw new Error('Formato no compatible. Se requiere un proyecto RES v1 con unidades en milímetros.')
  }

  const validTypes = new Set(['wall', 'column', 'door', 'zone', 'rackBay', 'rackFrame', 'rackComponent'])
  const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
  const validBounds = (bounds: unknown) => {
    if (!bounds || typeof bounds !== 'object') return false
    const rect = bounds as Record<string, unknown>
    return ['x', 'y', 'width', 'height'].every(key => isFiniteNumber(rect[key])) && (rect.width as number) > 0 && (rect.height as number) > 0
  }
  for (const entity of project.entities) {
    if (
      !entity ||
      typeof entity !== 'object' ||
      !validTypes.has((entity as { type?: string }).type ?? '') ||
      typeof (entity as { id?: string }).id !== 'string'
    ) {
      throw new Error('El proyecto contiene una entidad no válida.')
    }
    const item = entity as Record<string, unknown>
    if (item.type === 'rackFrame' && (!validBounds(item.bounds) || !isFiniteNumber(item.levels) || item.levels < 1 || !isFiniteNumber(item.uprightWidthMm) || item.uprightWidthMm <= 0 || !isFiniteNumber(item.bracePanels) || item.bracePanels < 1)) {
      throw new Error('El bastidor contiene dimensiones o parámetros no válidos.')
    }
    if (item.type === 'rackBay' && (!validBounds(item.bounds) || !isFiniteNumber(item.levels) || item.levels < 1 || !isFiniteNumber(item.palletsPerLevel) || item.palletsPerLevel < 1 || !isFiniteNumber(item.palletWidthMm) || item.palletWidthMm <= 0 || !isFiniteNumber(item.palletDepthMm) || item.palletDepthMm <= 0)) {
      throw new Error('El vano convencional contiene dimensiones o parámetros no válidos.')
    }
    if (item.type === 'rackComponent' && (!validBounds(item.bounds) || !['beam', 'diagonal', 'horizontal', 'basePlate', 'anchor', 'protector'].includes(String(item.componentKind)) || !isFiniteNumber(item.thicknessMm) || item.thicknessMm <= 0)) {
      throw new Error('El componente de estantería contiene parámetros no válidos.')
    }
  }
  for (const layer of project.layers) {
    if (!layer || typeof layer.id !== 'string' || typeof layer.name !== 'string') {
      throw new Error('El proyecto contiene una capa no válida.')
    }
  }
  return project as Project
}
