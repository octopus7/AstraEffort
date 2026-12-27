export const survivorGroups={
  shotgun:{label:'펌프 산탄총',color:'#ffb36d',sky:'#4b352a',family:'outlandGuns',
    aliases:'산탄총 샷건 펌프 액션 shotgun pump scattergun ショットガン'},
  revolver:{label:'리볼버',color:'#ffc692',sky:'#4e3336',family:'outlandGuns',
    aliases:'권총 회전식 실린더 revolver pistol handgun 拳銃'},
  hunting:{label:'사냥총',color:'#cfde91',sky:'#3b412e',family:'outlandGuns',
    aliases:'저격총 소총 사냥 볼트액션 스코프 hunting rifle scope sniper ライフル'},
  salvage:{label:'폐허 수색',color:'#efb888',sky:'#493a32',family:'survival',
    aliases:'회수 고철 루팅 자원 수집 scavenging salvage scrap loot 廃材'},
  workshop:{label:'수리·제작',color:'#ffd47c',sky:'#493f30',family:'survival',
    aliases:'수리 정비 제작 공구 작업대 workshop repair craft 工作'},
  water:{label:'식수 확보',color:'#85dcf4',sky:'#234452',family:'survival',
    aliases:'물 식수 급수 생수 water hydration refill 給水'},
  camp:{label:'야영·취사',color:'#ff9b72',sky:'#503531',family:'survival',
    aliases:'야영 식량 요리 캠핑 휴식 camp cooking food キャンプ'},
  roaming:{label:'황무지 탐사',color:'#78e3ce',sky:'#244741',family:'survival',
    aliases:'정찰 탐험 여행 황무지 탐색 expeditions wasteland exploration 荒野'},
} as const
export type SurvivorGroup=keyof typeof survivorGroups
export function isSurvivor(group?:string):group is SurvivorGroup{
  return !!group && Object.hasOwn(survivorGroups,group)
}
