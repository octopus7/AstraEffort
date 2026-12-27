import type { Motion } from '../types'
import rifle from './rifle'
import sidearm from './sidearm'
import tactical from './tactical'
import field from './field'
import handling from './handling'
import mobile from './mobile'
import obstacle from './obstacle'
import combatives from './combatives'
import teamwork from './teamwork'
import rescueCarry from './rescueCarry'
import rescueCare from './rescueCare'
import prone from './prone'
import drill from './drill'
import signals from './signals'
import scout from './scout'
import engineer from './engineer'
import casualty from './casualty'
import cargo from './cargo'
import stretcher from './stretcher'
import vehicle from './vehicle'
import hatch from './hatch'
export { dressModern } from './uniform'
export { equipModern, modernReach } from './guns'

const motions: Motion[] = [
  ...rifle, ...sidearm, ...tactical, ...field,
  ...handling, ...mobile, ...obstacle, ...combatives,
  ...teamwork, ...rescueCarry, ...rescueCare, ...prone, ...drill,
  ...signals, ...scout, ...engineer, ...casualty,
  ...cargo, ...stretcher, ...vehicle, ...hatch,
]
export default motions
