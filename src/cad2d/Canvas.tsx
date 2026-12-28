import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import type { Entity, Point } from '../domain/model'
import { worldToScreen, screenToWorld } from '../geometry/transform'

export type Tool = 'select' | 'column' | 'wall' | 'door' | 'zone' | 'rackBay' | 'rackFrame' | 'rackBeam' | 'rackDiagonal' | 'rackHorizontal' | 'rackBasePlate' | 'rackAnchor' | 'rackProtector'
type Props = {
  entities: Entity[]; scale: number; origin: Point; tool: Tool; selectedId: string | null
  onPlace: (point: Point) => void; onSelect: (id: string | null) => void
  onMove: (id: string, delta: Point) => void
}

function hitTest(entities: Entity[], point: Point, tolerance: number): Entity | undefined {
  return [...entities].reverse().find(entity => {
    if (entity.type === 'wall') {
      const dx = entity.end.x - entity.start.x, dy = entity.end.y - entity.start.y
      const length2 = dx * dx + dy * dy
      const t = length2 ? Math.max(0, Math.min(1, ((point.x - entity.start.x) * dx + (point.y - entity.start.y) * dy) / length2)) : 0
      return Math.hypot(point.x - (entity.start.x + t * dx), point.y - (entity.start.y + t * dy)) <= Math.max(tolerance, entity.thickness / 2)
    }
    const b = entity.bounds
    return point.x >= b.x - tolerance && point.x <= b.x + b.width + tolerance && point.y >= b.y - tolerance && point.y <= b.y + b.height + tolerance
  })
}

export default function Canvas({ entities, scale, origin, tool, selectedId, onPlace, onSelect, onMove }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: string; last: Point } | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.max(1, Math.round(rect.width * ratio))
      canvas.height = Math.max(1, Math.round(rect.height * ratio))
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, rect.width, rect.height)
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, rect.width, rect.height)
      const step = 1000 * scale
      if (step > 5) {
        const ox = ((-origin.x * scale) % step + step) % step
        const oy = ((origin.y * scale) % step + step) % step
        ctx.strokeStyle = '#edf1f5'; ctx.lineWidth = 1
        for (let x = ox; x < rect.width; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, rect.height); ctx.stroke() }
        for (let y = rect.height - oy; y > 0; y -= step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rect.width, y); ctx.stroke() }
      }
      const point = (p: Point) => worldToScreen(p, { origin, scale }, rect.height)
      for (const entity of entities) {
        const selected = entity.id === selectedId
        if (entity.type === 'wall') {
          const a = point(entity.start), b = point(entity.end)
          ctx.strokeStyle = selected ? '#0d9488' : '#334155'; ctx.lineWidth = Math.max(2, entity.thickness * scale)
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          if (selected) { ctx.setLineDash([5, 4]); ctx.lineWidth = 1; ctx.strokeStyle = '#0d9488'; ctx.stroke(); ctx.setLineDash([]) }
        } else {
          const topLeft = point({ x: entity.bounds.x, y: entity.bounds.y + entity.bounds.height })
          const width = entity.bounds.width * scale, height = entity.bounds.height * scale
          if (entity.type === 'column') { ctx.fillStyle = selected ? '#0d9488' : '#475569'; ctx.fillRect(topLeft.x, topLeft.y, width, height) }
          if (entity.type === 'rackFrame') {
            ctx.strokeStyle = selected ? '#0d9488' : '#1e40af'; ctx.lineWidth = 2; ctx.strokeRect(topLeft.x, topLeft.y, width, height)
            const post = Math.max(5, entity.uprightWidthMm * scale)
            ctx.fillStyle = selected ? '#0d9488' : '#334155'; ctx.fillRect(topLeft.x, topLeft.y, post, height); ctx.fillRect(topLeft.x + width - post, topLeft.y, post, height)
            const clear = width - 2 * post; const panels = Math.max(1, Math.floor(entity.bracePanels))
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1, 35 * scale)
            for (let i = 0; i < panels; i++) { const x1 = topLeft.x + post + clear * i / panels; const x2 = topLeft.x + post + clear * (i + 1) / panels; ctx.beginPath(); ctx.moveTo(x1, i % 2 === 0 ? topLeft.y + height : topLeft.y); ctx.lineTo(x2, i % 2 === 0 ? topLeft.y : topLeft.y + height); ctx.stroke() }
            for (let level = 1; level < entity.levels; level++) { const y = topLeft.y + height * level / entity.levels; ctx.strokeStyle = '#0f766e'; ctx.lineWidth = Math.max(2, 45 * scale); ctx.beginPath(); ctx.moveTo(topLeft.x + post, y); ctx.lineTo(topLeft.x + width - post, y); ctx.stroke() }
          }
          if (entity.type === 'rackComponent') {
            ctx.save()
            ctx.strokeStyle = selected ? '#0d9488' : '#475569'
            ctx.fillStyle = selected ? 'rgba(13,148,136,.24)' : 'rgba(71,85,105,.18)'
            ctx.lineWidth = Math.max(1, entity.thicknessMm * scale)
            if (entity.componentKind === 'diagonal') {
              ctx.beginPath(); ctx.moveTo(topLeft.x, topLeft.y + height); ctx.lineTo(topLeft.x + width, topLeft.y); ctx.stroke()
            } else if (entity.componentKind === 'anchor') {
              const radius = Math.max(3, Math.min(width, height) / 2)
              ctx.beginPath(); ctx.arc(topLeft.x + width / 2, topLeft.y + height / 2, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
            } else {
              ctx.fillRect(topLeft.x, topLeft.y, width, height)
              ctx.strokeRect(topLeft.x, topLeft.y, width, height)
              if (entity.componentKind === 'basePlate') {
                ctx.beginPath(); ctx.moveTo(topLeft.x + width * .25, topLeft.y + height * .25); ctx.lineTo(topLeft.x + width * .75, topLeft.y + height * .75); ctx.moveTo(topLeft.x + width * .75, topLeft.y + height * .25); ctx.lineTo(topLeft.x + width * .25, topLeft.y + height * .75); ctx.stroke()
              }
            }
            ctx.restore()
          }
          if (entity.type === 'rackBay') {
            ctx.strokeStyle = selected ? '#0d9488' : '#1d4ed8'; ctx.lineWidth = 2; ctx.strokeRect(topLeft.x, topLeft.y, width, height)
            const post = Math.max(5, 70 * scale)
            ctx.fillStyle = selected ? '#0d9488' : '#1e40af'
            for (const px of [topLeft.x, topLeft.x + width - post]) for (const py of [topLeft.y, topLeft.y + height - post]) ctx.fillRect(px, py, post, post)
            const palletW = Math.min(1200, entity.bounds.width / Math.max(1, entity.palletsPerLevel)) * scale
            const palletD = Math.min(entity.palletDepthMm, entity.bounds.height - 100) * scale
            const gap = Math.max(0, (width - palletW * entity.palletsPerLevel) / (entity.palletsPerLevel + 1))
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1
            for (let i = 0; i < entity.palletsPerLevel; i++) { const px = topLeft.x + gap * (i + 1) + palletW * i; ctx.strokeRect(px, topLeft.y + (height - palletD) / 2, palletW, palletD) }
          }
          if (entity.type === 'door') { ctx.strokeStyle = selected ? '#0d9488' : '#0f766e'; ctx.lineWidth = 3; ctx.strokeRect(topLeft.x, topLeft.y, width, height); ctx.beginPath(); ctx.moveTo(topLeft.x, topLeft.y + height); ctx.lineTo(topLeft.x + width, topLeft.y); ctx.stroke() }
          if (entity.type === 'zone') { ctx.fillStyle = selected ? 'rgba(13,148,136,.18)' : 'rgba(14,165,233,.12)'; ctx.fillRect(topLeft.x, topLeft.y, width, height); ctx.strokeStyle = selected ? '#0d9488' : '#0284c7'; ctx.setLineDash([6, 4]); ctx.strokeRect(topLeft.x, topLeft.y, width, height); ctx.setLineDash([]); ctx.fillStyle = '#075985'; ctx.font = '12px sans-serif'; ctx.fillText(entity.purpose, topLeft.x + 5, topLeft.y + 16) }
          if (selected) { ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(topLeft.x - 4, topLeft.y - 4, width + 8, height + 8); ctx.setLineDash([]) }
          ctx.fillStyle = '#334155'; ctx.font = '10px sans-serif'; ctx.fillText(entity.name, topLeft.x + 3, topLeft.y + height + 12)
        }
      }
      const zero = point({ x: 0, y: 0 }); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(zero.x - 8, zero.y); ctx.lineTo(zero.x + 8, zero.y); ctx.moveTo(zero.x, zero.y - 8); ctx.lineTo(zero.x, zero.y + 8); ctx.stroke()
    }
    draw()
    const observer = new ResizeObserver(draw); observer.observe(canvas)
    return () => observer.disconnect()
  }, [entities, scale, origin, selectedId])

  function worldPoint(event: MouseEvent<HTMLCanvasElement> | PointerEvent<HTMLCanvasElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return screenToWorld({ x: event.clientX - bounds.left, y: event.clientY - bounds.top }, { origin, scale }, bounds.height)
  }
  function place(event: MouseEvent<HTMLCanvasElement>) {
    if (tool !== 'select') onPlace(worldPoint(event))
  }
  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (tool !== 'select') return
    const point = worldPoint(event)
    const found = hitTest(entities, point, 120 / scale)
    onSelect(found?.id ?? null)
    if (found) { drag.current = { id: found.id, last: point }; event.currentTarget.setPointerCapture(event.pointerId) }
  }
  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) return
    const point = worldPoint(event)
    const delta = { x: point.x - drag.current.last.x, y: point.y - drag.current.last.y }
    if (Math.abs(delta.x) + Math.abs(delta.y) > 0) { onMove(drag.current.id, delta); drag.current.last = point }
  }
  function pointerUp(event: PointerEvent<HTMLCanvasElement>) {
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  return <canvas ref={ref} className={`drawing-canvas ${tool === 'select' ? 'cursor-default' : ''}`} onDoubleClick={place} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} aria-label="Lienzo CAD; doble clic para insertar y arrastrar para mover elementos" />
}
