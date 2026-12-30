import type { AngularDimension, Dimension, DimensionChain, Entity, Layer, Point, Project } from './model'
import { angularDimensionSweep, dimensionChainSegments, dimensionLabel, dimensionOffsetPoints } from './dimensions'

type Pair = [number, string]
const pair = (code: number, value: string | number): Pair => [code, String(value)]
const ascii = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '?').replace(/[\\<>;]/g, ' ')
const layerName = (layer: Layer | undefined, id: string) => ascii((layer?.name || id).replace(/\s+/g, '_')).slice(0, 31) || '0'
const pointPairs = (point: Point): Pair[] => [pair(10, point.x), pair(20, point.y), pair(30, 0)]
const lineEntity = (start: Point, end: Point, layer: string): Pair[] => [pair(0, 'LINE'), pair(8, layer), ...pointPairs(start), pair(11, end.x), pair(21, end.y), pair(31, 0)]
const textEntity = (point: Point, text: string, height: number, layer: string): Pair[] => [pair(0, 'TEXT'), pair(8, layer), ...pointPairs(point), pair(40, height), pair(1, ascii(text)), pair(50, 0)]
const rectangleEntities = (x: number, y: number, width: number, height: number, layer: string): Pair[][] => {
  const a = { x, y }, b = { x: x + width, y }, c = { x: x + width, y: y + height }, d = { x, y: y + height }
  return [[a,b],[b,c],[c,d],[d,a]].map(([start,end]) => lineEntity(start,end,layer))
}
function linearDimensionEntities(dimension: Dimension, layer: string): Pair[][] {
  const offset = dimensionOffsetPoints(dimension)
  const middle = { x: (offset.start.x + offset.end.x) / 2, y: (offset.start.y + offset.end.y) / 2 }
  return [
    lineEntity(dimension.start, offset.start, layer),
    lineEntity(dimension.end, offset.end, layer),
    lineEntity(offset.start, offset.end, layer),
    textEntity(middle, dimensionLabel(dimension), Math.max(50, Math.min(150, Math.hypot(dimension.end.x - dimension.start.x, dimension.end.y - dimension.start.y) * .04)), layer),
  ]
}
function angularDimensionEntities(dimension: AngularDimension, layer: string): Pair[][] {
  const { startAngle, endAngle, sweep, degrees } = angularDimensionSweep(dimension)
  const start = sweep >= 0 ? startAngle : endAngle
  const end = sweep >= 0 ? endAngle : startAngle
  const midAngle = startAngle + sweep / 2
  const labelPoint = { x: dimension.vertex.x + Math.cos(midAngle) * dimension.radiusMm * 1.15, y: dimension.vertex.y + Math.sin(midAngle) * dimension.radiusMm * 1.15 }
  return [
    lineEntity(dimension.vertex, dimension.start, layer),
    lineEntity(dimension.vertex, dimension.end, layer),
    [pair(0,'ARC'),pair(8,layer),...pointPairs(dimension.vertex),pair(40,dimension.radiusMm),pair(50,start*180/Math.PI < 0 ? start*180/Math.PI+360 : start*180/Math.PI),pair(51,end*180/Math.PI < 0 ? end*180/Math.PI+360 : end*180/Math.PI)],
    textEntity(labelPoint, dimension.label?.trim() || `${degrees.toFixed(1)} deg`, Math.max(50, Math.min(150, dimension.radiusMm * .15)), layer),
  ]
}
function dimensionChainEntities(chain: DimensionChain, layer: string): Pair[][] {
  return dimensionChainSegments(chain).flatMap(segment => linearDimensionEntities(segment, layer))
}
function entityGeometry(entity: Entity, layer: string): Pair[][] {
  if (entity.type === 'wall') return [lineEntity(entity.start, entity.end, layer)]
  if (entity.type === 'dimension') return linearDimensionEntities(entity, layer)
  if (entity.type === 'angularDimension') return angularDimensionEntities(entity, layer)
  if (entity.type === 'dimensionChain') return dimensionChainEntities(entity, layer)
  if (entity.type === 'rackSystem') {
    return entity.parts.flatMap(part => {
      if (part.kind === 'diagonal' && part.axis) return [lineEntity({ x: entity.bounds.x + part.axis.start.x, y: entity.bounds.y + part.axis.start.y }, { x: entity.bounds.x + part.axis.end.x, y: entity.bounds.y + part.axis.end.y }, layer)]
      return rectangleEntities(entity.bounds.x + part.x, entity.bounds.y + part.y, Math.max(1, part.width), Math.max(1, part.depth), layer)
    })
  }
  if ('bounds' in entity) return rectangleEntities(entity.bounds.x, entity.bounds.y, entity.bounds.width, entity.bounds.height, layer)
  return []
}

export function projectToDxf(project: Project): string {
  const visibleLayers = project.layers.filter(layer => layer.visible)
  const layerById = new Map(visibleLayers.map(layer => [layer.id, layer]))
  const entities = project.entities.filter(entity => layerById.has(entity.layerId))
  const layerRecords: Pair[][] = visibleLayers.map(layer => [
    pair(0,'LAYER'),pair(2,layerName(layer,layer.id)),pair(70,0),pair(62,7),pair(6,'CONTINUOUS'),
  ])
  const geometry = entities.flatMap(entity => entityGeometry(entity, layerName(layerById.get(entity.layerId), entity.layerId)))
  const records: Pair[] = [
    pair(0,'SECTION'),pair(2,'HEADER'),
    pair(9,'$ACADVER'),pair(1,'AC1009'),
    pair(9,'$INSUNITS'),pair(70,4),
    pair(0,'ENDSEC'),
    pair(0,'SECTION'),pair(2,'TABLES'),
    pair(0,'TABLE'),pair(2,'LTYPE'),pair(70,1),
    pair(0,'LTYPE'),pair(2,'CONTINUOUS'),pair(70,0),pair(3,'Solid line'),pair(72,65),pair(73,0),pair(40,0),
    pair(0,'ENDTAB'),
    pair(0,'TABLE'),pair(2,'LAYER'),pair(70,layerRecords.length),
    ...layerRecords.flat(),
    pair(0,'ENDTAB'),pair(0,'ENDSEC'),
    pair(0,'SECTION'),pair(2,'ENTITIES'),
    ...geometry.flat(),
    pair(0,'ENDSEC'),pair(0,'EOF'),
  ]
  return records.map(([code,value]) => `${code}\n${value}`).join('\n') + '\n'
}
