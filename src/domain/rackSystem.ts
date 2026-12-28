import type { RackPart, RackSystem } from './model'
export type RackInput=Omit<RackSystem,'id'|'name'|'layerId'|'type'|'bounds'|'parts'>&{x:number;y:number}
function makeParts(input:RackInput):RackPart[]{
 const parts: RackPart[]=[]
 const add=(kind:RackPart['kind'],name:string,x:number,y:number,z:number,width:number,depth:number,height:number)=>parts.push({id:`${kind}-${parts.length+1}`,kind,name,x,y,z,width,depth,height})
 const {bayCount,bayWidthMm,depthMm,heightMm,levels,uprightWidthMm,palletsPerLevel,palletWidthMm,palletDepthMm}=input
 const post=Math.max(70,uprightWidthMm),frontY=depthMm-post,beamDepth=100,beamHeight=120,base=160
 // Each frame is two uprights, two footplates and its bracing in the depth/height plane.
 for(let frame=0;frame<=bayCount;frame++){
  const x=frame*bayWidthMm
  for(const [side,y] of [['frente',frontY],['fondo',0]] as const){
   add('upright',`Montante ${frame+1} ${side}`,x-post/2,y,0,post,post,heightMm)
   add('basePlate',`Placa base ${frame+1} ${side}`,x-post/2,y-post/2,0,base,base,12)
   if(input.includeAnchors)for(const ax of [x-post/2+25,x+post/2-25])add('anchor',`Anclaje ${frame+1} ${side}`,ax-12,y+post/2-12,0,24,24,45)
  }
  for(let panel=0;panel<input.bracePanels;panel++){
   const z0=panel*heightMm/input.bracePanels,z1=(panel+1)*heightMm/input.bracePanels
   const y0=post/2,y1=depthMm-post/2
   add('diagonal',`Diagonal bastidor ${frame+1} ${panel+1}`,x-post/4,y0,z0,post/2,Math.abs(y1-y0),Math.abs(z1-z0))
   add('horizontal',`Travesaño bastidor ${frame+1} ${panel+1}`,x-post/2,y0,(z0+z1)/2-25,post,depthMm-post,50)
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
 return parts
}
export function createConventionalRack(input:RackInput,id:string):RackSystem{return{id,name:'Sistema convencional',layerId:'equipment',type:'rackSystem',bounds:{x:input.x,y:input.y,width:input.bayCount*input.bayWidthMm,height:input.depthMm},bayCount:input.bayCount,bayWidthMm:input.bayWidthMm,depthMm:input.depthMm,heightMm:input.heightMm,levels:input.levels,palletsPerLevel:input.palletsPerLevel,palletWidthMm:input.palletWidthMm,palletDepthMm:input.palletDepthMm,uprightWidthMm:input.uprightWidthMm,bracePanels:input.bracePanels,includeAnchors:input.includeAnchors,includeProtectors:input.includeProtectors,parts:makeParts(input)}}
export function regenerateRackSystem(system:RackSystem):RackSystem{
 const input={...system,x:system.bounds.x,y:system.bounds.y}
 return{...system,bounds:{...system.bounds,width:system.bayCount*system.bayWidthMm,height:system.depthMm},parts:makeParts(input)}
}
