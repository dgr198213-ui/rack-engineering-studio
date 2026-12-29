import type { RackPart } from './model'

const csvCell = (value: string | number) => {
  const text = String(value)
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export type PartScheduleRow = {
  kind: RackPart['kind']
  description: string
  quantity: number
  widthMm: number
  depthMm: number
  heightMm: number
}

export function buildPartSchedule(parts: readonly RackPart[]): PartScheduleRow[] {
  const grouped = new Map<string, PartScheduleRow>()
  for (const part of parts) {
    const key = [part.kind, part.name.replace(/\s+(vano|nivel|posición)\s+\d+.*$/i, ''), part.width, part.depth, part.height].join('|')
    const row = grouped.get(key)
    if (row) row.quantity += 1
    else grouped.set(key, {
      kind: part.kind,
      description: part.name.replace(/\s+(vano|nivel|posición)\s+\d+.*$/i, ''),
      quantity: 1,
      widthMm: part.width,
      depthMm: part.depth,
      heightMm: part.height,
    })
  }
  return [...grouped.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.description.localeCompare(b.description))
}

export function partScheduleToCsv(rows: readonly PartScheduleRow[]): string {
  const header = ['Tipo', 'Descripción', 'Cantidad', 'Ancho (mm)', 'Fondo (mm)', 'Altura (mm)']
  const lines = [header, ...rows.map(row => [row.kind, row.description, row.quantity, row.widthMm, row.depthMm, row.heightMm])]
  return '\uFEFF' + lines.map(line => line.map(csvCell).join(';')).join('\r\n')
}
