import type { Motion } from '../types'
import { categories, type RomanceGroup } from './groups'
import { aliases, englishTitles } from './releaseLang'
import romanceTalk from './talk'
import romanceFlutter from './flutter'
import romanceEmotion from './emotion'
import romanceDate from './dates'

// Only approved modules may enter the browser bundle and the animation archive.
// A permanent eight-slot block per school preserves IDs when a whole block is held.
export function school<G extends RomanceGroup>(group:G,source:Motion[],titles=englishTitles,excludeFromRelease=false) {
  const offset=Object.keys(categories).indexOf(group)*8
  if(source.length!==8) throw new Error('Expected eight motions in '+group)
  const items=source.map((motion,i)=>{
    const catalogCode='R'+String(offset+i+1).padStart(3,'0')
    if(!titles[catalogCode]||motion.group!==group)throw new Error('Invalid romance motion '+catalogCode)
    return {...motion,catalogCode,en:titles[catalogCode],excludeFromRelease}
  })
  return {...categories[group],aliases:categories[group].aliases+' '+aliases[group],items}
}

export const groups={
  romanceTalk:school('romanceTalk',romanceTalk),
  romanceFlutter:school('romanceFlutter',romanceFlutter),
  romanceEmotion:school('romanceEmotion',romanceEmotion),
  romanceDate:school('romanceDate',romanceDate),
}
export default Object.values(groups).flatMap(g=>g.items)
