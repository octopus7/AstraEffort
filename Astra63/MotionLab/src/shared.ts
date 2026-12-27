// A reusable clip has one ID, one sample function and one set of props.
// Its source keeps its permanent card code; availability is independent of that code.
export const prefixes = {fantasy:'M',modern:'W',apocalypse:'A',romance:'R',life:'L'} as const
export type SourceTheme = keyof typeof prefixes
export const sources=Object.keys(prefixes) as SourceTheme[]
export const sharedKinds={
  movement:'이동·자세',gestures:'몸짓·교류',work:'도구·작업',
  assist:'협동·구조',recovery:'휴식·회복',explore:'탐색·장애물',
} as const
export type SharedKind=keyof typeof sharedKinds
export type Sharing={kind:SharedKind;themes:readonly SourceTheme[]}
export const sharedById=new Map<string,Sharing>()

function share(kind:SharedKind,themes:readonly SourceTheme[],...ids:string[]){
  for(const id of ids){
    if(sharedById.has(id))throw new Error('Duplicate shared motion '+id)
    sharedById.set(id,{kind,themes})
  }
}

const field:SourceTheme[]=['fantasy','modern','apocalypse']
const home:SourceTheme[]=['life','romance']
const camp:SourceTheme[]=['fantasy','apocalypse','life']
const repair:SourceTheme[]=['modern','apocalypse','life']

share('movement',sources,'wayfarer-walk','ridgeline-run','dawn-sprint','listening-turn-left',
  'snap-turn-right','sentry-about-face','running-brake','drive-into-run','runner-reversal')
share('movement',field,'enter-concealment','leave-concealment')
share('gestures',sources,'familiar-wave','great-hall-laugh','encore-applause',
  'modern-teamwork-handshake','modern-teamwork-high-five','romance-double-nod',
  'romance-wave-off','romance-startled-gasp','romance-weigh-the-options','romance-cup-an-ear',
  'romance-illustrate-a-point','romance-raise-a-hand')
// Held shared gestures R001, R002 and R007 stay in the authoring project only.
share('gestures',home,
  'romance-share-umbrella','romance-map-together','life-visit-lemon-toast','life-visit-bench-laugh',
  'life-hobby-turn-page','life-visit-sendoff')
share('recovery',sources,'spent-breath','winded-recovery','recline-at-camp','sleeping-watch',
  'wake-at-dawn','sunrise-stretch','modern-casualty-exhausted')
share('recovery',field,'wounded-return','reaction-fall','reaction-rise','reaction-dizzy',
  'modern-casualty-limp','modern-casualty-collapse')
share('work',camp,'kindle-campfire','hearthside-warmth','kindling-block','anvil-planish',
  'apocalypse-camp-firewood','apocalypse-water-pump','apocalypse-water-well',
  'life-cook-kettle-stir','life-cook-skewer-turn')
share('work',repair,'apocalypse-workshop-saw','apocalypse-workshop-nail','apocalypse-workshop-coupling',
  'apocalypse-workshop-inflate','modern-engineer-toss','modern-engineer-level','modern-engineer-tamp')
share('work',home,'life-cook-tea-pour','life-shop-gift-wrap')
share('assist',sources,'modern-rescue-escort','modern-rescue-hand-up','modern-rescue-lower','modern-rescue-tap')
share('assist',field,'modern-teamwork-boost','modern-field-drag','modern-rescue-piggyback')
share('assist',repair,'modern-cargo-lift','modern-cargo-walk','modern-cargo-sidestep',
  'modern-cargo-duck','modern-cargo-turn','modern-cargo-step','modern-cargo-recover','modern-cargo-lower')
share('explore',field,'modern-obstacle-ladder','modern-obstacle-vault','modern-obstacle-crawl',
  'modern-obstacle-shimmy','modern-obstacle-drop','modern-obstacle-beam','modern-obstacle-step',
  'modern-obstacle-swing','reedwater-wade','tidepool-breaststroke')
share('explore',repair,'modern-hatch-push','modern-hatch-pull','modern-hatch-slide',
  'apocalypse-roaming-flashlight','apocalypse-roaming-map')
