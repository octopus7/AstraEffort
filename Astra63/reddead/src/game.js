import {ground, floorY, road, river, onBridge, mix, smooth, clamp} from './land.js'
export const topics={
 ink:[1,3,'물에 번진 잉크'],law:[-6.5,120,'보안관 베일'],stable:[6.5,106,'마구간 주인'],
 tracks:[-9,-32,'깨진 편자 자국'],cloth:[-21.7,-62,'철조망의 붉은 천'],
 proof:[-5,-175,'인쇄공 토비'],fork:[5,-103,'갈림길'],bridge:[30,-27,'철교'],ford:[-36,-9,'버드나무 여울'],
 home:[0,95,'마을 입구'],print:[6.5,146,'머시 인쇄소'],witness:[-6,143,'우물가의 메이'],
}
const {sin,cos,hypot,abs,atan2,max,min}=Math
export const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
export const distance=(s,[x,z])=>hypot(s.x-x,s.z-z)
export const dir=(s,[x,z])=>atan2(x-s.x,s.z-z)
export const opening=()=>({
 version:1,x:0,z:7.4,yaw:.77,time:0,speed:0,turn:0,stamina:1,mounted:true,
 horseX:0,horseZ:7.4,horseYaw:.77,call:false,
 law:false,ink:false,stable:false,tracks:false,cloth:false,witness:false,proof:false,
 wet:0,fade:0,rainAt:155,phase:'search',ending:null,danger:0,route:null,
 chaseTime:0,goal:'ink',travel:0
})
export function saveData(s){
 return JSON.stringify({...s,speed:0,turn:0,call:false})
}
export function restore(raw){
 try{
  const o=JSON.parse(raw)
  if(o?.version===1&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&['search','read','chase','choose','end'].includes(o.phase))return {...opening(),...o}
 }catch{}
 return opening()
}
export function objectives(s){
 const {phase,ending,z,x}=s
 if(ending&&s.epilogue)return ['머시 크리크','여정 완료　·　계곡 자유 탐험']
 if(ending)return [ending==='print'?'잉크가 마르기 전에':'빚 없는 아침',ending==='print'?'호외를 읽는 주민과 이야기하기':'문을 닫은 인쇄소에 들르기',ending==='print'?'witness':'print']
 if(phase==='choose')return ['넬의 선택','보안관에게 인도하거나 인쇄소로 호위하기','law','print']
 if(phase==='read')return ['두 장의 서명','수첩에서 교정쇄를 대조한 뒤 토비와 출발하기','proof']
 if(phase==='chase'){
  if(z>26)return ['마지막 질주','마을의 종탑을 향해 달리기','home']
  if(z<-110)return ['기마대가 쫓아온다','남쪽 갈림길까지 달리기','fork']
  if(z>0)return ['강을 건너라','강을 벗어나 마을로 돌아가기','home']
  if(x>18)return ['철교 위로','높은 속도를 유지해 추격을 따돌리기','bridge']
  if(x< -20)return ['버드나무 그늘로','서쪽 여울의 얕은 물 건너기','ford']
  return ['두 갈래 길','동쪽 철교로 질주하거나 서쪽 여울에 숨기','bridge','ford']
 }
 if(s.cloth||z< -78)return ['멈추지 않는 물레방아','북쪽 폐제재소에서 인쇄공 찾기','proof']
 if(s.tracks||s.fade>=1||z< -39)return ['비가 지운 길','철조망에 걸린 붉은 천 조사하기','cloth']
 if(s.ink||s.law||s.stable||z< -5)return ['사라진 인쇄공','개울 북쪽에서 깨진 편자 자국 찾기','tracks',...(!s.law&&z>0?['law']:[])]
 return ['붉은 물길','잉크를 조사하거나 남쪽 보안관을 만나기','ink','law']
}
export function nearby(s){
 let options=s.ending?['witness','print','law','stable']:s.phase==='choose'?['law','print']:s.phase==='chase'?[]:
 ['ink','tracks','cloth','stable','law','proof','witness','print']
 return options.filter(k=>!(k==='tracks'&&s.fade===1)&&distance(s,topics[k])<(k==='ink'||k==='tracks'?7:5.5)).sort((a,b)=>distance(s,topics[a])-distance(s,topics[b]))[0]
}
export function conversation(s,k){
 const {tracks,law,cloth,ending,ink}=s
 if(ending==='law')return {witness:['아침에 보안관이 인쇄기를 가져갔어. 이젠 물이 어디로 가는지 누가 써 줄까.'],print:['봉인한 종이 밑에 토비의 마지막 한 줄이 남았다. “우리는 도둑맞은 강을 보았다.”'],law:['약속대로 빚은 없소. 이 일은 여기서 잊어주시오.'],stable:['압류표는 뗐어. 녀석, 이제야 네 말이 됐군.']}[k]
 if(ending==='print')return {witness:['어제는 내 남편이 급료를 술로 다 썼다더니, 전부 베일의 장부에 있었잖아.','오늘은 우물 말고 역 앞에 모이기로 했어. 넬, 이건 네 몫이야.'],print:['잉크를 두 통이나 썼어요. 그래도 내일 또 찍을 겁니다.'],law:['이 마을에서 다시 우편 일을 할 수 있을 것 같소?'],stable:['기사 잘 읽었어. 하지만 마흔여덟 달러는 여전히 네 빚이야.']}[k]
 if(s.phase==='choose')return k==='law'?['넬, 토비를 내게 넘기면 압류표를 떼 주겠소. 교정쇄도 두고 가시오.','인쇄공을 넘기고 빚을 갚을까?']:['한 번만 손잡이를 당겨 줘요. 첫 장은 넬, 당신이 가져요.','호외를 인쇄하고 압류를 감수할까?']
 switch(k){
 case 'ink':return [law?'급료 자루라면 왜 이런 색이 빠질까. 인쇄소 냄새다.':'풀 한 포기 젖지 않았는데 물이 흐른다. 붉은 인쇄 잉크 냄새가 난다.','물가 건너 북쪽 흙길에 발자국이 있다.']
 case 'tracks':return [s.stable?'왼쪽 뒷굽의 이가 빠졌다. 마구간에서 들은 그대로야.':'네 걸음마다 한 번씩 끊기는 자국. 왼쪽 뒷편자가 깨진 말이다.','주인이 고삐를 잡고 걸었나 봐. 자국이 북서쪽 철조망으로 이어진다.']
 case 'cloth':return [tracks?'발자국이 여기서 끊겼다. 대신 철사에 앞치마 한 조각이 걸려 있다.':'웃옷 자락인 줄 알았는데, 잉크가 밴 앞치마다.','북쪽에서 물레방아 소리가 난다. 폐제재소에 물이 돌아왔나?']
 case 'stable':return ['어젯밤 토비한테 밤색 말을 빌려 줬어. 왼쪽 뒷편자가 깨진 녀석이지.',tracks?'벌써 봤다고? 그럼 철조망 옆 샛길로 가.':'개울 건너 북쪽에서 자국을 찾아봐. 비가 오면 소리라도 들어.','넬, 네 말 압류 기한은 내일까지야. 나도 어쩔 수 없어.']
 case 'law':return law?['돈과 인쇄공, 둘 다 돌아와야 하오.']:['철도 급료가 사라졌소. 토비라는 인쇄공이 돈을 들고 달아났지.',cloth?'북쪽 제재소라고? 혼자서는 그 자루를 못 옮길 텐데.':ink||tracks?'벌써 흔적을 찾았군. 그러면 더 빠르겠어.':'개울 건너로 갔다더군. 마구간에 들러 보면 알 거요.','데려오면 당신 빚 48달러를 없애 주겠소. 내 서명도 여기 있소.']
 case 'print':return ['인쇄기만 식어 있다. 탁자 위에는 붉은 잉크로 쓴 활자 시편이 널려 있다.']
 case 'witness':return ['우물은 말랐는데 철도 급수탑은 넘쳐나. 북쪽 제재소 수문을 열었다니까.','비가 퍼부어도 그 물레방아 소리는 들릴 거야.']
 case 'proof':return s.proof?['각자 말을 타고 가요. 갈림길에서 왼쪽은 철교, 오른쪽은 여울이에요.','준비됐어요? 회사 기마대가 오기 전에 출발해야 해요.']:[
 cloth?'제 앞치마를 보셨군요. 물길을 열다가 철사에 걸렸어요.':'우편 기수군요. 저 물레방아가 돈다는 게 무슨 뜻인지 아세요?',
 '회사가 농가의 물을 가로챘어요. 수문을 조금 열었더니 물이 돌아왔죠. 사라진 급료도 이 장부에 있어요.',
 law?'당신이 받은 의뢰서를 꺼내 봐요. 그 밑의 이름과 이 장부를 대조해 봐요.':'여기 다른 기수에게 보낸 의뢰서 사본도 있어요. 장부와 같은 서명이죠.',
 '저랑 마을로 돌아가요. 이걸 호외로 찍으면 모두 알게 될 거예요.']
 }
}
export function finishTalk(s,key){
 if(s.ending){
   if(!s.epilogue&&key===(s.ending==='print'?'witness':'print')){s.epilogue=true;return 'epilogue'}
   return 'done'
 }
 if(s.phase==='choose'){
   s.ending=key;s.phase='end';s.speed=0;s.wet=0;s.danger=0
   Object.assign(s,{x:0,z:131,yaw:key==='law'?2.96:1.87,horseX:2.5,horseZ:130,horseYaw:-2.4,mounted:false,call:false})
   return 'end'
 }
 if(key==='proof'&&s.proof){startChase(s);return 'ride'}
 if(key!=='print')s[key]=true
 if(key==='cloth')s.rainAt=min(s.rainAt,s.time)
 if(key==='proof'){s.phase='read';return 'book'}
 return key==='law'?'book':'done'
}
export function startChase(s){
 Object.assign(s,{phase:'chase',mounted:true,call:false,x:-4,z:-169,yaw:Math.PI,horseX:-4,horseZ:-169,horseYaw:Math.PI,stamina:1,speed:0,turn:0,danger:0,route:null,chaseTime:0})
}
export function blocked(x,z,blocks,pad=.53){
 if(abs(x)>122||z< -216||z>185)return true
 for(const r of blocks)if(x>r[0]-pad&&x<r[2]+pad&&z>r[1]-pad&&z<r[3]+pad)return true
 return false
}
function passable(x,z,u,w,blocks,pad){
 const n=Math.ceil(hypot(x-u,z-w)/.26)
 for(let i=1;i<=n;i++)if(blocked(mix(x,u,i/n),mix(z,w,i/n),blocks,pad))return false
 return true
}
export function mount(s,blocks){
 if(s.phase==='chase')return false
 if(s.mounted){
   for(const a of [-1.57,1.57,3.14,0]){
    const x=s.x+1.46*sin(s.yaw+a),z=s.z-1.46*cos(s.yaw+a)
    if(passable(s.x,s.z,x,z,blocks,.33)&&abs(floorY(s.x,s.z)-floorY(x,z))<.65){s.x=x;s.z=z;s.mounted=false;s.speed=0;return true}
   }
 }else if(hypot(s.horseX-s.x,s.horseZ-s.z)<3.8&&passable(s.x,s.z,s.horseX,s.horseZ,blocks,.32)&&abs(floorY(s.horseX,s.horseZ)-floorY(s.x,s.z))<1){
   s.call=false;s.x=s.horseX;s.z=s.horseZ;s.speed=0;s.yaw=s.horseYaw;s.mounted=true;return true
 }
 return false
}
export function updateSim(s,input,blocks,dt){
 if(!(dt>0))return
 const {forward=0,steer=0,run=false,slow=false,trot=false}=input
 s.time+=dt
 if(s.z< -92)s.rainAt=min(s.rainAt,s.time-5)
 s.wet=s.ending?0:smooth(0,13,s.time-s.rainAt)
 s.fade=smooth(3,36,s.time-s.rainAt)
 const m=s.mounted,h=floorY(s.x,s.z),water=h<.02
 const slope=(floorY(s.x+sin(s.yaw),s.z-cos(s.yaw))-h)
 const accel=water?.58:1
 const pace=m?(slow?2.08:trot?4:run&&s.stamina>.04?12.4:6.45):(run?4.7:1.85)
 const speed=forward===1?pace*accel*clamp(1-slope*.76,.54,1.05):forward===-1?(s.speed>1?0:-1.8):0
 s.turn=mix(s.turn,steer,1-Math.exp(-dt*(m?8:15)))
 s.yaw+=s.turn*(m?mix(1.9,1.1,abs(s.speed)/13):2.87)*dt
 const brake=m?(forward===-1?11:6.4)*clamp(1+slope*.7,.6,1.33):15
 s.speed+=clamp(speed-s.speed,-brake*dt,(m?5.3:12)*dt)
 s.stamina=clamp(s.stamina+dt*(m&&s.speed>8?-.041:(s.speed>4?.013:.07)))
 const x=s.x+sin(s.yaw)*s.speed*dt,z=s.z-cos(s.yaw)*s.speed*dt
 const pad=m?.5:.32
 const valid=(a,b)=>!blocked(a,b,blocks,pad)&&abs(floorY(a,b)-h)<.62
 const lastX=s.x,lastZ=s.z
 if(valid(x,s.z))s.x=x
 if(valid(s.x,z))s.z=z
 const step=hypot(s.x-lastX,s.z-lastZ)
 s.travel+=step
 if(step<abs(s.speed*dt)*.3)s.speed*=.63
 if(m){s.horseX=s.x;s.horseZ=s.z;s.horseYaw=s.yaw}
 else if(s.call){
   const a=dir({x:s.horseX,z:s.horseZ},[s.x,s.z])
   s.horseYaw+=angle(s.horseYaw,a)*min(dt*6,1)
   if(hypot(s.horseX-s.x,s.horseZ-s.z)>2.25){
    const nx=s.horseX+sin(a)*dt*5,nz=s.horseZ-cos(a)*dt*5
    if(!blocked(nx,nz,blocks,.44)&&abs(floorY(nx,nz)-floorY(s.horseX,s.horseZ))<.55){
     s.horseX=nx;s.horseZ=nz
    }else s.call=false
   }else s.call=false
 }
 if(s.phase!=='chase')return
 s.chaseTime+=dt
 if(abs(s.z-river(s.x))<4){
   if(onBridge(s.x,s.z))s.route='bridge'
   else if(abs(s.x+36)<13)s.route='ford'
   else s.route='open'
 }
 const safe=s.x< -19&&abs(s.z)<53
 const exposed=s.x>20&&abs(s.z)<50
 const ridingHome=clamp((s.z-lastZ)/dt,0,14)
 const pursuit=safe?2.35:exposed?9.9:7.2
 if(s.chaseTime>3)s.danger=clamp(s.danger+(pursuit-ridingHome)*dt/66,0,1)
 if(s.danger>=1)return 'caught'
 if(s.z>=89){
  s.phase='choose';s.danger=0
  return 'escape'
 }
}
export function surface(s){
 const {x,z}=s
 return onBridge(x,z)?'wood':ground(x,z)<.03?'water':ground(x,z)<.6||s.wet>.48?'mud':road(x,z)<2.4?'gravel':'grass'
}
