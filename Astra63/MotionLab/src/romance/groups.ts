/** The declaration order is also the permanent R001–R064 code order. */
export const categories = {
  romanceDaily:{label:'일상 행동',color:'#ffcf9d',sky:'#503847',family:'romanceSolo',
    aliases:'카페 외출 휴대폰 출근 일상 준비 routines casual everyday mobile'},
  romanceTalk:{label:'대화·리액션',color:'#9adedb',sky:'#26434b',family:'romanceSolo',
    aliases:'대화 반응 말하기 대답 감정 리액션 듣기 conversation reply gestures reaction'},
  romanceFlutter:{label:'설렘·부끄러움',color:'#ffa9c1',sky:'#50314c',family:'romanceSolo',
    aliases:'짝사랑 설렘 설레임 부끄러움 수줍음 수줍은 shy crush butterflies blush'},
  romanceEmotion:{label:'마음 표현',color:'#d7c1fc',sky:'#383456',family:'romanceSolo',
    aliases:'마음 감정 표현 표정 기분 감정연기 feeling emote emotion'},
  romanceDate:{label:'데이트',color:'#ffdf97',sky:'#4f403a',family:'romancePair',
    aliases:'데이트 연인 커플 함께 dating couple outing'},
  romanceAffection:{label:'애정 표현',color:'#ffb2b7',sky:'#513140',family:'romancePair',
    aliases:'애정 표현 애인 친밀감 스킨십 사랑 연인 커플 affection love romance'},
  romanceEvent:{label:'특별한 날',color:'#ffbf98',sky:'#4f3640',family:'romancePair',
    aliases:'이벤트 기념일 특별한 날 연인 커플 event anniversary surprise occasion'},
  romanceReconcile:{label:'갈등·화해',color:'#aecdfc',sky:'#343956',family:'romancePair',
    aliases:'싸움 다툼 갈등 화해 연인 커플 reconciliation argument conflict'},
} as const

export type RomanceGroup=keyof typeof categories
export const isRomance=(group?:string):group is RomanceGroup=>!!group && Object.hasOwn(categories,group)
