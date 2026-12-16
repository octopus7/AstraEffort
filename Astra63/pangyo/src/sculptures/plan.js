// The photographs establish which square each work belongs to. These points
// fit our street mesh and keep the viewing position off the plinth.
const N=Math.PI,W=-N/2
export const art=[
 {id:'garden',name:'한화 옥상정원',area:'한화비전 판교',guide:'적갈색 산책로를 따라 두 잔디마당과 나무 데크를 둘러보세요.',
  x:-115,z:-1085,view:[-116.4,-1073.6,.07],roof:true},
 {id:'globe',name:'더 맨',area:'넥슨 맞은편 · 김경환',guide:'한쪽 무릎을 꿇은 로봇이 두 손으로 푸른 지구를 받치고 있습니다.',
  x:-775,z:-761,yaw:N,scale:1.22,w:5.6,d:5.6,view:[-770,-773,.21]},
 {id:'traveler',name:'여행을 꿈꾸는 자',area:'아이디스타워 · 김경민',guide:'카메라를 들고 성큼 발을 내딛는 초록 재킷의 여행자를 만나보세요.',
  x:35,z:-806,yaw:W,w:1.4,d:2.5,view:[29,-804,.05]},
 {id:'startPair',name:'시작',area:'한컴타워 · 김원근',guide:'정장 차림의 두 사람을 돌아보며 손에 든 작은 소품을 찾아보세요.',
  x:34,z:-650,yaw:W,w:1.6,d:3.4,view:[28,-651,.01]},
 {id:'unity',name:'하나되어',area:'SK케미칼 일대 · 한진섭',guide:'다섯 사람이 하나로 이어지는 돌의 윤곽을 따라 걸어보세요.',
  x:-239,z:-926,yaw:N,w:2.75,d:1.05,view:[-241,-931,-.02]},
 {id:'thinker',name:'로뎅 이후 111년',area:'현대백화점 · 이용백',guide:'턱을 괸 인물의 흰 표면 사이로 주변 풍경이 비칩니다.',
  x:28,z:126.5,yaw:N,w:2.4,d:2.7,view:[23,122,.04]},
 {id:'mosaic',name:'모자이크 타워',area:'알파리움 라 스트리트',guide:'6m 높이의 타워를 한 바퀴 돌며 세 면에 새겨진 무늬를 비교해 보세요.',
  x:-226,z:11,yaw:.66,w:2.5,d:2.5,view:[-226,20,.135]},
 {id:'horses',name:'사이버 호스',area:'유스페이스 광장 · 김희완',guide:'여러 겹으로 휜 은빛 금속 띠가 달리는 말 네 마리의 윤곽을 그립니다.',
  x:-423,z:-754,yaw:N,w:12.8,d:3.8,view:[-421,-766,.035]},
 {id:'flowers',name:'노래하는 꽃들',area:'유스페이스 광장 · 안성희',guide:'초록 줄기 위로 펼쳐지는 주황빛 꽃 다섯 송이를 올려다보세요.',
  x:-407,z:-779,yaw:0,w:10.1,d:4,view:[-405,-766,.2]},
 {id:'shell',name:'그곳',area:'유스페이스 광장',guide:'파란 고둥 뒤로 돌아가 나선의 안쪽과 바깥쪽을 살펴보세요.',
  x:-372,z:-754,yaw:N,w:6,d:2.8,view:[-369,-763,.155]},
 {id:'stones',name:'거대한 평온',area:'NHN 앞 · 최병훈',guide:'매끈한 흑백 돌 여섯 개가 둘씩 짝을 이룬 야외 의자입니다.',
  x:-649,z:-734,yaw:N,w:7.5,d:4,view:[-648,-741,-.19]}
]
export const artStops=art.map(({name,area,guide,x,z,view:[u,v,pitch]})=>
 [name,u,v,Math.atan2(u-x,v-z),pitch,area,guide])

// Keep the paths between the tulips and the seats open.
export const artBases=art.filter(a=>!a.roof).flatMap(({id,x,z,w,d})=>{
 if(id==='flowers')return [[-3.61,1.48],[-1.92,-1.72],[-.21,.54],[1.34,-1.4],[3.57,.93]]
  .map(([u,v])=>[x+u,z+v,.74,.74])
 if(id==='stones')return [[-2.57,.16],[.17,-1.25],[2.58,.66]].map(([u,v])=>[x-u,z-v,2.42,1.68])
 return [[x,z,w,d]]
})
