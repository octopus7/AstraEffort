import type { Motion } from './types'
import sword from './motions/sword'
import arcane from './motions/arcane'
import rogue from './motions/rogue'
import guardian from './motions/guardian'
import berserker from './motions/berserker'
import lancer from './motions/lancer'
import cleric from './motions/cleric'
import travel from './motions/travel'
import agility from './motions/agility'
import reaction from './motions/reaction'
import social from './motions/social'
import archer from './motions/archer'
import greatsword from './motions/greatsword'
import monk from './motions/monk'
import hammer from './motions/hammer'
import boss from './motions/boss'
import daily from './motions/daily'
import stance from './motions/stance'
import spellblade from './motions/spellblade'
import dragoon from './motions/dragoon'
import druid from './motions/druid'
import ritual from './motions/ritual'
import undead from './motions/undead'
import traverse from './motions/traverse'
import lantern from './motions/lantern'
import duelist from './motions/duelist'
import craft from './motions/craft'
import transitions from './motions/transitions'
import rest from './motions/rest'
import dance from './motions/dance'
import grimoire from './motions/grimoire'
import alchemy from './motions/alchemy'
import modernMotions from './modern'
import { fromModel } from './generators'
import apocalypse, { groups as apocalyptic } from './apocalypse'
import romance, { groups as romantic } from './romance/released'
import life, { groups as everyday } from './life'

const astra63 = (motions:readonly Motion[])=>fromModel('ast63',motions)
const modern = astra63(modernMotions)

function register<T extends Record<string,{family:string}>>(groups:T,items:readonly Motion[]){
  const batch=astra63(items)
  const keys=Object.keys(groups)
  const result=Object.fromEntries(keys.map(key=>[key,{
    ...groups[key],items:batch.filter(m=>m.group===key),
  }])) as { [K in keyof T]:Omit<T[K],'items'> & {items:typeof batch} }
  if(keys.flatMap(k=>result[k].items).some((m,i)=>m!==batch[i]) || batch.some(m=>!Object.hasOwn(groups,m.group)))
    throw new Error('Group order must preserve motion codes')
  return result
}

export const schools = {
  sword: {label:'검술',color:'#f1c486',sky:'#354051',family:'melee',
    aliases:'기사 한손검 칼 베기 sword blade knight',items:astra63(sword)},
  arcane: {label:'원소 마법',color:'#b9a4ff',sky:'#363157',family:'spells',
    aliases:'마법사 주문 시전 맨손 마력 mage spell casting',items:astra63(arcane)},
  rogue: {label:'쌍단검',color:'#ef99b3',sky:'#442d42',family:'melee',
    aliases:'암살자 도적 자객 단도 칼 dagger assassin',items:astra63(rogue)},
  guardian: {label:'검방패',color:'#9dcaff',sky:'#213c55',family:'melee',
    aliases:'수호자 기사 방어 방패 가드 검 shield guard',items:astra63(guardian)},
  berserker: {label:'전투도끼',color:'#ffa279',sky:'#503534',family:'melee',
    aliases:'전사 광전사 중무기 도끼 axe warrior',items:astra63(berserker)},
  lancer: {label:'창술',color:'#7fdddb',sky:'#1e424b',family:'melee',
    aliases:'창병 창기사 장창 랜스 spear lance',items:astra63(lancer)},
  cleric: {label:'신성 마법',color:'#f3db99',sky:'#494334',family:'spells',
    aliases:'사제 치유 마법사 지팡이 축복 지원 staff priest holy',items:astra63(cleric)},
  travel: {label:'이동',color:'#8bdbb6',sky:'#213f40',family:'mobility',
    aliases:'걷기 달리기 이동 동작 locomotion',items:astra63(travel)},
  agility: {label:'회피',color:'#84d4ff',sky:'#243b50',family:'mobility',
    aliases:'도약 점프 회피기 구르기 dodge',items:astra63(agility)},
  reaction: {label:'피격',color:'#f7a38f',sky:'#46303c',family:'enemy',
    aliases:'반응 피격 상태 이상 hit damage',items:astra63(reaction)},
  social: {label:'감정 표현',color:'#e2b2f6',sky:'#3d3553',family:'role',
    aliases:'감정 표현 인사 상호작용 제스처 emote gesture',items:astra63(social)},
  archer: {label:'궁술',color:'#a6d589',sky:'#263e31',family:'melee',
    aliases:'활 궁수 화살 사격 bow arrow ranger',items:astra63(archer)},
  greatsword: {label:'대검',color:'#dda3ff',sky:'#343358',family:'melee',
    aliases:'양손검 중검 전사 양손 대검 knight heavy sword',items:astra63(greatsword)},
  monk: {label:'격투',color:'#ffc286',sky:'#4c3633',family:'melee',
    aliases:'권법 발차기 무술 수도사 격투가 주먹 맨손 martial kick',items:astra63(monk)},
  hammer: {label:'전투망치',color:'#ffc26f',sky:'#44372d',family:'melee',
    aliases:'해머 철퇴 둔기 전투 망치 양손 warhammer',items:astra63(hammer)},
  boss: {label:'어둠의 군주',color:'#df93f0',sky:'#442747',family:'enemy',
    aliases:'보스 마왕 흑마법 흑기사 죽음 암흑 마법사 dark king',items:astra63(boss)},
  daily: {label:'생활',color:'#a9dba9',sky:'#2a4137',family:'role',
    aliases:'상호작용 일상 NPC 상인 작업 interaction',items:astra63(daily)},
  stance: {label:'대기',color:'#abd4ed',sky:'#283d4c',family:'role',
    aliases:'대기 상태 기본 서기 루프 idle pose',items:astra63(stance)},
  spellblade: {label:'마검술',color:'#9bcbff',sky:'#203451',family:'spells',
    aliases:'마검사 속성 부여 검 마법검 enchant',items:astra63(spellblade)},
  dragoon: {label:'용기사',color:'#ef9679',sky:'#48333a',family:'melee',
    aliases:'창 용창기사 공중 용사 dragon spear',items:astra63(dragoon)},
  druid: {label:'자연 마법',color:'#9ae09e',sky:'#1c4036',family:'spells',
    aliases:'정령사 드루이드 자연 주술사 nature shaman',items:astra63(druid)},
  ritual: {label:'별의 의식',color:'#b4adff',sky:'#2c3357',family:'spells',
    aliases:'점성술사 의식 천체 시간 마법 별빛 astral ritual',items:astra63(ritual)},
  undead: {label:'언데드',color:'#bcd37e',sky:'#38432f',family:'enemy',
    aliases:'언데드 좀비 몬스터 적 괴물 zombie monster',items:astra63(undead)},
  traverse: {label:'지형 이동',color:'#a4cdea',sky:'#2b414d',family:'mobility',
    aliases:'지형 모험 등반 수영 파쿠르 parkour',items:astra63(traverse)},
  lantern: {label:'등불 탐험',color:'#ffcd83',sky:'#4b3633',family:'role',
    aliases:'모험가 랜턴 횃불 던전 탐험 dungeon light',items:astra63(lantern)},
  duelist: {label:'결투 검술',color:'#efbc8a',sky:'#443649',family:'melee',
    aliases:'검사 펜싱 검 찌르기 콤보 연계 fencing rapier',items:astra63(duelist)},
  craft: {label:'채집·제작',color:'#e1bd82',sky:'#46372d',family:'role',
    aliases:'노동 도끼 망치 대장장이 채광 장작 직업 crafting',items:astra63(craft)},
  transitions: {label:'자세 전환',color:'#9ddfda',sky:'#2c4247',family:'mobility',
    aliases:'이동 시작 정지 선회 회전 웅크리기 turn crouch locomotion',items:astra63(transitions)},
  rest: {label:'휴식',color:'#b8d6ff',sky:'#303751',family:'role',
    aliases:'자기 일어나기 눕기 잠 쪼그려 앉기 sleep sit breathing',items:astra63(rest)},
  dance: {label:'춤·공연',color:'#faa5cf',sky:'#4b304d',family:'role',
    aliases:'무용 춤 공연 무도회 축제 감정 댄스 dance',items:astra63(dance)},
  grimoire: {label:'마법서',color:'#cfa4ff',sky:'#3a3452',family:'spells',
    aliases:'책 마법사 학자 읽기 주문서 spellbook tome',items:astra63(grimoire)},
  alchemy: {label:'연금술',color:'#d8a1ff',sky:'#403057',family:'role',
    aliases:'포션 물약 연금술사 약병 회복 소비 아이템 potion bottle',items:astra63(alchemy)},
  rifle: {label:'소총',color:'#a0d9ba',sky:'#283e3c',family:'military',
    aliases:'소총 병사 라이플 군인 rifle',items:modern.filter(m=>m.group==='rifle')},
  sidearm: {label:'권총',color:'#aacff1',sky:'#283846',family:'military',
    aliases:'권총 피스톨 보조무기 pistol',items:modern.filter(m=>m.group==='sidearm')},
  tactical: {label:'전술 이동',color:'#d6cc97',sky:'#384038',family:'military',
    aliases:'전술 기동 이동 자세 tactical',items:modern.filter(m=>m.group==='tactical')},
  field: {label:'현장 행동',color:'#c3d1a5',sky:'#2f3e36',family:'military',
    aliases:'현장 수신호 병사 군인 field',items:modern.filter(m=>m.group==='field')},
  handling: {label:'소총 조작',color:'#ffcd96',sky:'#443831',family:'military',
    aliases:'소총 조작 장비 rifle handling',items:modern.filter(m=>m.group==='handling')},
  mobile: {label:'권총 기동',color:'#85d9e8',sky:'#223e48',family:'military',
    aliases:'권총 달리기 기동 pistol mobile',items:modern.filter(m=>m.group==='mobile')},
  obstacle: {label:'장애물',color:'#b0dabe',sky:'#2b403d',family:'military',
    aliases:'장애물 이동 등반 훈련 parkour traversal',items:modern.filter(m=>m.group==='obstacle')},
  combatives: {label:'근접 대응',color:'#f3ada1',sky:'#473233',family:'military',
    aliases:'근접전 격투 맨손 근접 대응 cqc melee',items:modern.filter(m=>m.group==='combatives')},
  teamwork: {label:'전우 협동',color:'#8ce2d9',sky:'#244044',family:'military',
    aliases:'동료 협동 2인 팀워크 teamwork',items:modern.filter(m=>m.group==='teamwork')},
  rescue: {label:'동료 구조',color:'#f8baa4',sky:'#423635',family:'military',
    aliases:'2인 구조 구호 부상자 부축 rescue',items:modern.filter(m=>m.group==='rescue')},
  prone: {label:'포복·엎드림',color:'#b1d79c',sky:'#303e33',family:'military',
    aliases:'포복 엎드리기 소총 낮은 자세 prone',items:modern.filter(m=>m.group==='prone')},
  drill: {label:'제식',color:'#bdd1fc',sky:'#303950',family:'military',
    aliases:'제식 훈련 행진 열병식 drill',items:modern.filter(m=>m.group==='drill')},
  signals: {label:'지상 유도',color:'#ffab8f',sky:'#493437',family:'military',
    aliases:'지상 유도 유도봉 신호 항공기 marshalling signals',items:modern.filter(m=>m.group==='signals')},
  scout: {label:'관측',color:'#99dcf2',sky:'#284151',family:'military',
    aliases:'쌍안경 망원경 정찰 관측 binoculars recon',items:modern.filter(m=>m.group==='scout')},
  engineer: {label:'공병',color:'#e6c992',sky:'#403c31',family:'military',
    aliases:'공병 야전삽 삽 작업 engineer shovel',items:modern.filter(m=>m.group==='engineer')},
  casualty: {label:'부상·반응',color:'#f69ea7',sky:'#462e3d',family:'military',
    aliases:'부상 반응 피격 충격 피해 casualty injury',items:modern.filter(m=>m.group==='casualty')},
  cargo: {label:'상자 운반',color:'#f0cc8d',sky:'#44392c',family:'military',
    aliases:'보급품 상자 운반 짐 화물 이인 협동 crate cargo carry',items:modern.filter(m=>m.group==='cargo')},
  stretcher: {label:'들것 이송',color:'#83ddce',sky:'#244043',family:'military',
    aliases:'바퀴 들것 이송 후송 부상자 구호 구조 stretcher gurney casualty',items:modern.filter(m=>m.group==='stretcher')},
  vehicle: {label:'차량 승하차',color:'#a8d0f5',sky:'#263e53',family:'military',
    aliases:'차체 승하차 차량 탑승 하차 자동차 트럭 truck vehicle boarding',items:modern.filter(m=>m.group==='vehicle')},
  hatch: {label:'문·해치',color:'#f6ae84',sky:'#453532',family:'military',
    aliases:'출입문 열기 닫기 해치 출입구 잠금 door hatch access',items:modern.filter(m=>m.group==='hatch')},
  ...register(apocalyptic,apocalypse),
  ...register(romantic,romance),
  ...register(everyday,life),
} as const
