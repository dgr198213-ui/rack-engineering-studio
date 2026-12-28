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

  const validTypes = new Set(['wall', 'column', 'door', 'zone', 'rackBay', 'rackFrame'])
  for (const entity of project.entities) {
    if (
      !entity ||
      typeof entity !== 'object' ||
      !validTypes.has((entity as { type?: string }).type ?? '') ||
      typeof (entity as { id?: string }).id !== 'string'
    ) {
      throw new Error('El proyecto contiene una entidad no válida.')
    }
  }
  for (const layer of project.layers) {
    if (!layer || typeof layer.id !== 'string' || typeof layer.name !== 'string') {
      throw new Error('El proyecto contiene una capa no válida.')
    }
  }
  return project as Project
}
