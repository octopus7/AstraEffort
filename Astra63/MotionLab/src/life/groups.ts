import { aliases } from './lang'

// Order is the stable numbering contract, eight cards per school, L001–L064.
export const groups={
  lifecook:{label:'요리',color:'#ffc586',sky:'#503630',family:'life',
    aliases:'주방 조리 식사 음식 요리사 부엌 '+aliases.lifecook},
  lifeclean:{label:'청소',color:'#86e0ee',sky:'#234451',family:'life',
    aliases:'집안일 가사 정리정돈 집 청결 '+aliases.lifeclean},
  lifefarm:{label:'농사',color:'#b6e482',sky:'#34472e',family:'life',
    aliases:'농장 텃밭 정원 농작물 재배 원예 '+aliases.lifefarm},
  lifefix:{label:'수리',color:'#ffae79',sky:'#4d3b32',family:'life',
    aliases:'보수 정비 작업 공구 공방 고치기 '+aliases.lifefix},
  lifeshop:{label:'상점 응대',color:'#7fe3c3',sky:'#21473f',family:'life',
    aliases:'가게 상인 점원 판매 접객 마트 계산대 '+aliases.lifeshop},
  lifehobby:{label:'취미',color:'#cfb6ff',sky:'#3f3555',family:'life',
    aliases:'여가 놀이 예술 창작 휴식 '+aliases.lifehobby},
  lifepets:{label:'반려동물 돌보기',color:'#ffd689',sky:'#4e3c2c',family:'life',
    aliases:'애완동물 펫 동물 돌봄 집사 반려견 반려묘 '+aliases.lifepets},
  lifevisit:{label:'이웃 교류',color:'#ffb4c1',sky:'#513445',family:'life',
    aliases:'이웃집 마을 동네 교류 주민 친구 만남 사교 '+aliases.lifevisit},
} as const

export type LifeGroup=keyof typeof groups
export function isLife(group?:string):group is LifeGroup {
  return !!group && Object.hasOwn(groups,group)
}
