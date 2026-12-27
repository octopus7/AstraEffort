import type { Motion } from '../types'
import { groups, type LifeGroup } from './groups'
import { englishTitles } from './lang'
import lifecook from './lifecook'
import lifeclean from './lifeclean'
import lifefarm from './lifefarm'
import lifefix from './lifefix'
import lifeshop from './lifeshop'
import lifehobby from './lifehobby'
import lifepets from './lifepets'
import lifevisit from './lifevisit'

export { groups, isLife, type LifeGroup } from './groups'

// Keep the card sequence independent of the gallery's sort order and filters.
const takes:Record<LifeGroup, Motion[]>={
  lifecook, lifeclean, lifefarm, lifefix, lifeshop, lifehobby, lifepets, lifevisit,
}
const life:Motion[]=(Object.keys(groups) as LifeGroup[]).flatMap(group=>takes[group]).map((m,i)=>{
  const code='L'+String(i+1).padStart(3,'0')
  return {...m,en:englishTitles[code]}
})
export default life
