export type Segment = { start: { x: number; y: number }; end: { x: number; y: number } }

/** Geometría esquemática de diagonales en el plano local del bastidor (mm). */
export function createFrameBracing(widthMm: number, heightMm: number, uprightWidthMm: number, panels: number): Segment[] {
  if (![widthMm, heightMm, uprightWidthMm, panels].every(Number.isFinite) || widthMm <= 2 * uprightWidthMm || heightMm <= 0 || uprightWidthMm <= 0 || panels < 1) return []
  const clearWidth = widthMm - 2 * uprightWidthMm; const panelCount = Math.max(1, Math.floor(panels)); const panelWidth = clearWidth / panelCount
  return Array.from({ length: panelCount }, (_, index) => ({ start: { x: uprightWidthMm + index * panelWidth, y: index % 2 === 0 ? 0 : heightMm }, end: { x: uprightWidthMm + (index + 1) * panelWidth, y: index % 2 === 0 ? heightMm : 0 } }))
}

