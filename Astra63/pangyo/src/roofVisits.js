// Positions are on the walkable floor, looking at a feature, in metres.
// The probe height distinguishes a terrace from the roof above it.
import {surfaceAt,buildings} from './roofPlan.js'
import {momo} from './roofRiver.js'
import {ncCourt} from './officePlan.js'

// Use the actual parcel for full roofs. Intermediate terraces and adjoining
// towers need smaller bounds so a landing never selects the next building.
function footprint(a,b){
 const roof=buildings.find(roof=>roof.a===a&&roof.b===b)
 return [a,b,roof.c,roof.d]
}

const visits=[
 ['현대백화점 하늘정원','현대백화점 판교점 · 10층','흰 자작나무 사이로 잔디마당을 가로질러 보세요.',
  [51.8,53,293.4],[55,54.4,272],footprint(-5.5,231.5)],
 ['그래비티 조선 부스트','판교역 남서편 · 19층','유리 돔과 유리 하우스에 불이 켜지는 저녁 풍경을 감상하세요.',
  [-128.6,72.56,145.77],[-132,74.3,152.18],footprint(-142.5,143.5)],
 ['카카오 판교아지트','판교역 중앙광장 · 4·5층','두 동을 잇는 정원에서 나무 사이로 광장을 내려다보세요.',
  [-91.12,17.16,-83.6],[-70.4,18.74,-78.4],[-138,-97.5,-49.97,-71.4]],
 ['모모카페 테라스','코트야드 메리어트 · 8층','투명 난간을 따라 걸으면 운중천 건너 테크노밸리가 보입니다.',
  [-54.12,28.4,-325.21],[-69.14,29.26,-325.41],[momo.left,momo.edge,momo.right,momo.wall]],
 ['엔씨 하늘정원','엔씨소프트 판교 R&D센터 · 12층','서가가 보이는 유리벽을 따라 하늘이 열린 중정을 둘러보세요.',
  [-256.9,46.15,-513.79],[-253.5,48.1,-522.45],ncCourt],
 ['NHN 플레이뮤지엄','플레이뮤지엄 · 10층','주황색 꽃을 지나 작은 물길을 따라 목교까지 걸어 보세요.',
  [-651,41.2,-687.25],[-648.75,42.13,-697.5],footprint(-681,-724.5)],
 ['넥슨 옥상 트랙','넥슨코리아 · 옥상','결승선을 지나 농구장과 텃밭을 한 바퀴 돌아보세요.',
  [-680.8,42.6,-789.7],[-693.6,42.35,-791.3],footprint(-762.5,-830)],
 ['SK케미칼 에코가든','SK케미칼 에코랩 · 옥상','나란히 심은 채소들 사이로 작은 노란 이름표를 찾아보세요.',
  [-222.5,37.28,-907.6],[-233.2,38.09,-909.5],footprint(-280.5,-921)],
 ['스마일팜','스마일게이트 판교 캠퍼스 · 옥상','노란 벽화를 따라 텃밭 스물한 곳을 둘러보세요.',
  [57.62,44.79,-896.94],[57.74,45.47,-903.33],footprint(27,-910)],
 ['위믹스타워 풋살장','옛 다산타워 · 옥상','그물 사이로 들어가 녹색 코트의 중앙선을 넘어 보세요.',
  [45.6,43.2,-683.51],[57.16,44,-692.16],[39.5,-701,66.5,-679]],
 ['한컴타워 한샘','한컴타워 · 옥상','야생화 사이에 자리 잡은 작은 샘과 수면 위의 수초를 찾아보세요.',
  [51.42,43.2,-654.14],[46.75,43.92,-657.42],[39.5,-667,66.5,-648]],
 ['W스퀘어 채플 정원','판교 W스퀘어 · 8층','흰 울타리 옆 디딤돌을 따라 채플홀로 이어지는 잔디밭을 걸어 보세요.',
  [-15.71,33.36,-634],[-5.21,36.1,-646.8],footprint(-22,-678)]
]

export const roofTilt=level=>-.32*Math.min(1,Math.max(0,(level-4)/48))
export const roofStops=visits.map(([name,area,guide,[x,y,z],[u,v,w]])=>{
 const level=surfaceAt(x,z,y).h
 const pitch=Math.atan2(v-level-1.68,Math.hypot(x-u,z-w))-roofTilt(level)
 return [name,x,z,Math.atan2(x-u,z-w),pitch,area,guide,level]
})

// Follow a walk around the deck, but don't change the route when flying over it.
export function inVisit(s,i,pad=.46){
 const [a,b,c,d]=visits[i][5]
 return s.x>=a-pad&&s.z>=b-pad&&s.x<=c+pad&&s.z<=d+pad
}
export function nearbyRoof(s){
 if(!s.onRoof)return -1
 for(let i=0;i<roofStops.length;i++){
  if(Math.abs(s.level-roofStops[i][7])<=4.5&&inVisit(s,i))return i
 }
 return -1
}
