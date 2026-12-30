import type { Dimension, Point, Rect } from './model'

export function dimensionLength(dimension: Dimension): number {
  return Math.hypot(dimension.end.x - dimension.start.x, dimension.end.y - dimension.start.y)
}

export function dimensionOffsetPoints(dimension: Dimension): { start: Point; end: Point } {
  const dx = dimension.end.x - dimension.start.x
  const dy = dimension.end.y - dimension.start.y
  const length = dimensionLength(dimension) || 1
  const ox = -dy / length * dimension.offsetMm
  const oy = dx / length * dimension.offsetMm
  return {
    start: { x: dimension.start.x + ox, y: dimension.start.y + oy },
    end: { x: dimension.end.x + ox, y: dimension.end.y + oy },
  }
}

export function dimensionBounds(dimension: Dimension): Rect {
  const offset = dimensionOffsetPoints(dimension)
  const xs = [dimension.start.x, dimension.end.x, offset.start.x, offset.end.x]
  const ys = [dimension.start.y, dimension.end.y, offset.start.y, offset.end.y]
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const minY = Math.min(...ys), maxY = Math.max(...ys)
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) }
}

export function dimensionLabel(dimension: Dimension): string {
  const formatted = Math.round(dimensionLength(dimension)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return dimension.label?.trim() || `${formatted} mm`
}
