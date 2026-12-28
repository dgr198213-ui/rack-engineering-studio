import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import type { Entity, Point, RackSystem, Rect } from '../domain/model'
import { worldToScreen, screenToWorld } from '../geometry/transform'

export type Tool = 'select' | 'column' | 'wall' | 'door' | 'zone' | 'rackBay' | 'rackFrame' | 'rackBeam' | 'rackDiagonal' | 'rackHorizontal' | 'rackBasePlate' | 'rackAnchor' | 'rackProtector'
export type View = 'plan' | 'elevation' | 'profile'
type Props = {
  entities: Entity[]; scale: number; origin: Point; tool: Tool; selectedId: string | null; view: View
  onPlace: (point: Point) => void; onSelect: (id: string | null) => void
  onMove: (id: string, delta: Point) => void
}

function projectedBounds(entity: Entity, view: View): Rect | null {
  if (entity.type !== 'rackSystem') return view === 'plan' && entity.type !== 'wall' ? entity.bounds : null
  if (view === 'plan') return entity.bounds
  if (view === 'elevation') return { x: entity.bounds.x, y: 0, width: entity.bayCount * entity.bayWidthMm, height: entity.heightMm }
  return { x: entity.bounds.y, y: 0, width: entity.depthMm, height: entity.heightMm }
}
function drawSystem(ctx: CanvasRenderingContext2D, s: RackSystem, b: Rect, point: (p: Point) => Point, selected: boolean, view: View) {
 const tl=point({x:b.x,y:b.y+b.height}),br=point({x:b.x+b.width,y:b.y}),w=br.x-tl.x,h=br.y-tl.y,sx=w/b.width,sy=h/b.height,post=Math.max(3,s.uprightWidthMm*sx)
 ctx.save();ctx.fillStyle=selected?'rgba(13,148,136,.10)':'rgba(29,78,216,.06)';ctx.strokeStyle=selected?'#0d9488':'#1d4ed8';ctx.lineWidth=2;ctx.fillRect(tl.x,tl.y,w,h);ctx.strokeRect(tl.x,tl.y,w,h)
 if(view==='plan'){ctx.fillStyle='#334155';for(let i=0;i<=s.bayCount;i++)ctx.fillRect(tl.x+i*s.bayWidthMm*sx-post/2,tl.y,post,h);ctx.strokeStyle='#64748b';ctx.lineWidth=1;for(let i=0;i<s.bayCount;i++)for(let j=0;j<s.palletsPerLevel;j++){const slot=s.bayWidthMm/(s.palletsPerLevel+1),pw=Math.min(s.palletWidthMm,slot*.9),pd=Math.min(s.palletDepthMm,s.depthMm*.9);ctx.strokeRect(tl.x+(i*s.bayWidthMm+slot*(j+1)-pw/2)*sx,tl.y+(s.depthMm-pd)*sy/2,pw*sx,pd*sy)}}
 if(view==='elevation'){ctx.fillStyle='#334155';for(let i=0;i<=s.bayCount;i++)ctx.fillRect(tl.x+i*s.bayWidthMm*sx-post/2,tl.y,post,h);ctx.strokeStyle='#0f766e';ctx.lineWidth=Math.max(2,40*sx);for(let l=0;l<s.levels;l++){const y=tl.y+h-(l+1)*h/s.levels;ctx.beginPath();ctx.moveTo(tl.x,y);ctx.lineTo(tl.x+w,y);ctx.stroke()}ctx.strokeStyle='#64748b';ctx.lineWidth=Math.max(1,25*sx);for(let bay=0;bay<s.bayCount;bay++)for(let j=0;j<Math.max(1,s.bracePanels);j++){const x1=tl.x+(bay*s.bayWidthMm+j*s.bayWidthMm/s.bracePanels)*sx,x2=tl.x+(bay*s.bayWidthMm+(j+1)*s.bayWidthMm/s.bracePanels)*sx;ctx.beginPath();ctx.moveTo(x1,j%2?tl.y:tl.y+h);ctx.lineTo(x2,j%2?tl.y+h:tl.y);ctx.stroke()}ctx.fillStyle='rgba(100,116,139,.25)';for(let l=0;l<s.levels;l++)for(let bay=0;bay<s.bayCount;bay++)for(let j=0;j<s.palletsPerLevel;j++){const slot=s.bayWidthMm/(s.palletsPerLevel+1),pw=Math.min(s.palletWidthMm,slot*.82),ph=Math.min(s.palletDepthMm,900),x=tl.x+(bay*s.bayWidthMm+slot*(j+1)-pw/2)*sx,y=tl.y+h-(l+1)*h/s.levels-ph*sy;ctx.fillRect(x,y,pw*sx,ph*sy);ctx.strokeRect(x,y,pw*sx,ph*sy)}}
 if(view==='profile'){ctx.fillStyle='#334155';ctx.fillRect(tl.x,tl.y,post,h);ctx.fillRect(tl.x+w-post,tl.y,post,h);ctx.strokeStyle='#64748b';ctx.lineWidth=Math.max(1,25*sx);for(let j=0;j<Math.max(1,s.bracePanels);j++){ctx.beginPath();ctx.moveTo(tl.x+post,j%2?tl.y:tl.y+h);ctx.lineTo(tl.x+w-post,j%2?tl.y+h:tl.y);ctx.stroke()}ctx.strokeStyle='#0f766e';ctx.lineWidth=Math.max(2,40*sx);for(let l=0;l<s.levels;l++){const y=tl.y+h-(l+1)*h/s.levels;ctx.beginPath();ctx.moveTo(tl.x,y);ctx.lineTo(tl.x+w,y);ctx.stroke()}}
 if(s.includeAnchors){ctx.fillStyle='#b45309';ctx.fillRect(tl.x-3,tl.y+h-4,Math.max(6,80*sx),Math.max(4,40*sy));ctx.fillRect(tl.x+w-post,tl.y+h-4,Math.max(6,80*sx),Math.max(4,40*sy))}if(s.includeProtectors&&view==='plan'){ctx.fillStyle='#f59e0b';for(let i=0;i<=s.bayCount;i++)ctx.fillRect(tl.x+i*s.bayWidthMm*sx-4,tl.y+h-10,8,10)}ctx.restore()
}
function hitTest(entities: Entity[], point: Point, tolerance: number, view: View): Entity | undefined {
  return [...entities].reverse().find(entity => {
    if (entity.type === 'wall') {
      const dx = entity.end.x - entity.start.x, dy = entity.end.y - entity.start.y
      const length2 = dx * dx + dy * dy
      const t = length2 ? Math.max(0, Math.min(1, ((point.x - entity.start.x) * dx + (point.y - entity.start.y) * dy) / length2)) : 0
      return Math.hypot(point.x - (entity.start.x + t * dx), point.y - (entity.start.y + t * dy)) <= Math.max(tolerance, entity.thickness / 2)
    }
    const b = projectedBounds(entity, view)
    return !!b && point.x >= b.x - tolerance && point.x <= b.x + b.width + tolerance && point.y >= b.y - tolerance && point.y <= b.y + b.height + tolerance
  })
}

export default function Canvas({ entities, scale, origin, tool, selectedId, view, onPlace, onSelect, onMove }: Props) {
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
        if (entity.type === 'rackSystem') { const b=projectedBounds(entity,view); if(b){drawSystem(ctx,entity,b,point,selected,view);const p=point({x:b.x,y:b.y+b.height});ctx.fillStyle='#334155';ctx.font='11px sans-serif';ctx.fillText(entity.name,p.x+4,p.y-5)} continue }
        if (view !== 'plan') continue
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
  }, [entities, scale, origin, selectedId, view])

  function worldPoint(event: MouseEvent<HTMLCanvasElement> | PointerEvent<HTMLCanvasElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return screenToWorld({ x: event.clientX - bounds.left, y: event.clientY - bounds.top }, { origin, scale }, bounds.height)
  }
  function place(event: MouseEvent<HTMLCanvasElement>) {
    if (tool !== 'select' && view === 'plan') onPlace(worldPoint(event))
  }
  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (tool !== 'select') return
    const point = worldPoint(event)
    const found = hitTest(entities, point, 120 / scale, view)
    onSelect(found?.id ?? null)
    if (found && view === 'plan') { drag.current = { id: found.id, last: point }; event.currentTarget.setPointerCapture(event.pointerId) }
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
