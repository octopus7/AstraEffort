import type { Motion } from '../types'
import { groups as released, school } from './released'
import { englishTitles } from './lang'
import romanceDaily from './daily'
import romanceAffection from './affection'
import romanceEvent from './events'
import romanceReconcile from './reconcile'

// Authoring and QA only. R001–R008 and R041–R064 await contact and replay checks.
// R001, R002 and R007 also stay out of the shared mannequin catalog.
export const groups={
  romanceDaily:school('romanceDaily',romanceDaily,englishTitles,true),
  ...released,
  romanceAffection:school('romanceAffection',romanceAffection,englishTitles,true),
  romanceEvent:school('romanceEvent',romanceEvent,englishTitles,true),
  romanceReconcile:school('romanceReconcile',romanceReconcile,englishTitles,true),
}
const motions:Motion[]=Object.values(groups).flatMap(group=>group.items)
export default motions
