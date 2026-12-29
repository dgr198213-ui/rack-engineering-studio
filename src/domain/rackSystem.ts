import type { RackPart, RackSystem } from './model'
import { createFrameBracing } from '../geometry/rackFrame'
export type RackInput=Omit<RackSystem,'id'|'name'|'layerId'|'type'|'bounds'|'parts'>&{x:number;y:number}
function makeParts(input:RackInput):RackPart[]{
 const parts: RackPart[]=[]
 const add=(kind:RackPart['kind'],name:string,x:number,y:number,z:number,width:number,depth:number,height:number)=>parts.push({id:`${kind}-${parts.length+1}`,kind,name,x,y,z,width,depth,height})
 const {bayCount,bayWidthMm,depthMm,heightMm,levels,uprightWidthMm,palletsPerLevel,palletWidthMm,palletDepthMm}=input
 const post=Math.max(70,uprightWidthMm),frontY=depthMm-post,beamDepth=100,beamHeight=120,base=160
 const braceSegments=createFrameBracing(depthMm,heightMm,post,input.bracePanels)
 // Each frame is two uprights, two footplates and its bracing in the depth/height plane.
 for(let frame=0;frame<=bayCount;frame++){
  const x=frame*bayWidthMm
  for(const [side,y] of [['frente',frontY],['fondo',0]] as const){
   add('upright',`Montante ${frame+1} ${side}`,x-post/2,y,0,post,post,heightMm)
   add('basePlate',`Placa base ${frame+1} ${side}`,x-post/2,y-post/2,0,base,base,12)
   if(input.includeAnchors)for(const ax of [x-post/2+25,x+post/2-25])add('anchor',`Anclaje ${frame+1} ${side}`,ax-12,y+post/2-12,0,24,24,45)
  }
  for(let panel=0;panel<braceSegments.length;panel++){
   const segment=braceSegments[panel]
   const start={x,y:segment.start.x,z:segment.start.y}
   const end={x,y:segment.end.x,z:segment.end.y}
   add('diagonal',`Diagonal bastidor ${frame+1} ${panel+1}`,x-post/4,Math.min(start.y,end.y),Math.min(start.z,end.z),post/2,Math.abs(end.y-start.y),Math.abs(end.z-start.z))
   parts[parts.length-1].axis={start,end}
   const midZ=(segment.start.y+segment.end.y)/2
   add('horizontal',`Travesaño bastidor ${frame+1} ${panel+1}`,x-post/2,post/2,midZ-25,post,depthMm-post,50)
  }
  if(input.includeProtectors&&frame>0)add('protector',`Protector ${frame+1}`,x-post/2,frontY-post/2,0,post+180,post+100,450)
 }
 // Each bay receives front and rear beams at every load level, plus pallet footprints.
 for(let bay=0;bay<bayCount;bay++){
  const x=bay*bayWidthMm+post/2,width=bayWidthMm-post
  for(let level=0;level<levels;level++){
   const z=(level+1)*heightMm/(levels+1)
   add('beam',`Larguero vano ${bay+1} nivel ${level+1} frente`,x,frontY-20,z,width,beamDepth,beamHeight)
   add('beam',`Larguero vano ${bay+1} nivel ${level+1} fondo`,x,-beamDepth+20,z,width,beamDepth,beamHeight)
   const slot=width/palletsPerLevel,pw=Math.min(palletWidthMm,slot*.88),pd=Math.min(palletDepthMm,depthMm*.82)
   for(let p=0;p<palletsPerLevel;p++)add('pallet',`Palet vano ${bay+1} nivel ${level+1} posición ${p+1}`,x+slot*p+(slot-pw)/2,(depthMm-pd)/2,z+beamHeight,pw,pd,120)
  }
 }
 // Keep beam-to-frame topology explicit without inventing manufacturer hook geometry.
 for (const beam of parts.filter(part => part.kind === 'beam')) {
  const match = beam.name.match(/Larguero vano (\\d+) nivel (\\d+) (frente|fondo)/)
  if (!match) continue
  const bay = Number(match[1])
  const side = match[3]
  const left = parts.find(part => part.kind === 'upright' && part.name === `Montante ${bay} ${side}`)
  const right = parts.find(part => part.kind === 'upright' && part.name === `Montante ${bay + 1} ${side}`)
  if (left && right) beam.connections = [
   { targetPartId: left.id, role: 'beam-end-left', family: 'generic-beam-to-upright', manufacturerDetail: 'unspecified' },
   { targetPartId: right.id, role: 'beam-end-right', family: 'generic-beam-to-upright', manufacturerDetail: 'unspecified' },
  ]
 }
 return parts
}
export function createConventionalRack(input:RackInput,id:string):RackSystem{const post=Math.max(70,input.uprightWidthMm);return{id,name:'Sistema convencional',layerId:'equipment',type:'rackSystem',bounds:{x:input.x-post/2,y:input.y-post/2,width:input.bayCount*input.bayWidthMm+post,height:input.depthMm+post},bayCount:input.bayCount,bayWidthMm:input.bayWidthMm,depthMm:input.depthMm,heightMm:input.heightMm,levels:input.levels,palletsPerLevel:input.palletsPerLevel,palletWidthMm:input.palletWidthMm,palletDepthMm:input.palletDepthMm,uprightWidthMm:input.uprightWidthMm,bracePanels:input.bracePanels,includeAnchors:input.includeAnchors,includeProtectors:input.includeProtectors,parts:makeParts(input)}}
export function regenerateRackSystem(system:RackSystem):RackSystem{
 const input={...system,x:system.bounds.x,y:system.bounds.y}
 const post=Math.max(70,system.uprightWidthMm);return{...system,bounds:{...system.bounds,width:system.bayCount*system.bayWidthMm+post,height:system.depthMm+post},parts:makeParts(input)}
}
