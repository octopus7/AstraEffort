import { Group, type Object3D } from 'three'
import type { SceneProp, V } from '../types'
import type { Frame } from './direction'
import { keepsake } from './keepsakes'
import { accessory } from './accessories'

export type Kit =
  | 'phone' | 'draft' | 'coffee' | 'tote' | 'watch' | 'umbrella' | 'map' | 'tissue'
  | 'fork' | 'bite' | 'earbudL' | 'earbudR'
  | 'bouquet' | 'giftRose' | 'giftTeal' | 'ringBox' | 'letter' | 'cake' | 'flames' | 'ticket' | 'print'

function model(kind:Kit):Object3D {
  switch(kind){
    case 'bouquet': case 'giftRose': case 'giftTeal': case 'ringBox':
    case 'letter': case 'cake': case 'flames': case 'ticket': case 'print':
      return keepsake(kind)
  }
  return accessory(kind)
}
const cache=new Map<Kit,Object3D>()
const zero:V=[0,0,0]

/** A prop remains in the same scene hierarchy before, during and after each
 * handover. Its two animated channels use the performers' world coordinates. */
export function propScene(kits:Record<string,Kit>,scene:(t:number)=>Frame):SceneProp {
  const parts=Object.entries(kits)
  return {
    id:'romance-'+parts.map(([name,kind])=>name+'-'+kind).join('-').toLowerCase(),
    create(){
      const root=new Group()
      root.name='RomanceProps'
      for(const [name,kind] of parts){
        let source=cache.get(kind)
        if(!source)cache.set(kind,source=model(kind))
        const pivot=new Group()
        pivot.name=name
        pivot.add(source.clone())
        root.add(pivot)
      }
      return root
    },
    tracks:parts.map(([name])=>({
      name,
      position:t=>scene(t).props![name].position,
      rotation:t=>scene(t).props![name].rotation??zero,
    })),
  }
}
