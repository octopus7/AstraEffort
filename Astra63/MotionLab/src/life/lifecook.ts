import type { Motion, Pose, V } from '../types'
import { clamp, rad, wave } from '../pose'
import { add, at, ease, frameTime, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import { C, part, scene } from './art'
import * as kitchen from './lifecookArt'

const group='lifecook'
const origin:V=[0,0,0]

// L001. In the pan the pancake rides the cooking surface. In flight it
// describes a ballistic arc between two independently authored pan poses.
const pan=path([0,[-.219,1.048,.35]],[.18,[-.296,.968,.249]],
  [.26,[-.277,1.049,.425]],[.3,[-.254,1.162,.46]],[.354,[-.234,1.248,.373]],
  [.484,[-.25,1.187,.29]],[.592,[-.236,1.118,.366]],[.675,[-.233,.971,.395]],
  [.814,[-.273,1.097,.306]],[1,[-.223,1.082,.381]])
const panTilt=path([0,[0,1,1]],[.18,[10,-9,5]],[.265,[6,-3,0]],
  [.3,[-2,0,0]],[.365,[-16,4,-4]],[.51,[2,3,0]],[.592,[0,-4,0]],
  [.675,[8,-6,3]],[.814,[-3,-2,1]],[1,[4,3,-3]])
const serving=path([0,[.274,1.079,.312]],[.22,[.343,1.03,.284]],
  [.4,[.41,1.106,.251]],[.646,[.33,1.014,.276]],[1,[.195,1.133,.414]])
const seated=(t:number)=>on(pan(t),panTilt(t),[0,-.016,.29])
const flipTime=2.48, launch=.3, landing=.592
function flying(t:number) {
  if(t<=launch||t>=landing) return seated(t)
  const u=(t-launch)/(landing-launch)
  const p=mixV(seated(launch),seated(landing),u)
  p[1]+=.5*9.81*((landing-launch)*flipTime)**2*u*(1-u)
  return p
}
function turnCake(t:number):V {
  if(t<launch) return panTilt(t)
  if(t>landing) return add(panTilt(t),[-180,0,0])
  const u=clamp((t-launch)/(landing-launch))
  return [-2-178*u,-4*u,8*wave(u*.5)]
}

const flip=take(group,'pancake-flip','팬케이크 공중 뒤집기',flipTime,false,t=>{
  const p=stand(0,0,-5,.06,.178,-.085)
  const wind=pulse(t,0,.195,.335), up=pulse(t,.22,.371,.602), dip=pulse(t,.555,.669,.847)
  const follow=pulse(t,.238,.46,.657), serve=ease(t,.716,1)
  p.move=[-.031*wind+.027*up-.022*dip,-.055-.046*wind+.024*up-.059*dip,.04*up+.038*serve]
  p.spine=[6+6*wind-7*up+8*dip,-4*wind+6*up,4*wind-4*up]
  p.chest=[2-5*follow,-7+11*serve-9*wind,3*dip]
  p.head=[23-36*follow+4*dip-9*serve,-5+12*serve,-4+6*follow]
  reach(p,'R',pan(t),1,[-.82,-1,-.37],undefined,-18+panTilt(t)[0])
  reach(p,'L',serving(t),1,[.63,-1,-.45],undefined,53)
  return p
},[[.18,'팬 당기기'],[launch,'튀겨 올리기'],[.446,'공중에서 반 바퀴'],[landing,'팬으로 받기'],[.86,'균형 잡기']],
['프라이팬','팬케이크','아침 식사'],{
  preview:.439, yaw:28,pitch:11,focus:[0,.998,.2],height:2.29,
  prop:scene(group+'-pancake',part('Skillet',kitchen.skillet,pan,panTilt),
    part('Pancake',kitchen.pancake,flying,turnCake),part('Breakfast',kitchen.breakfast,serving)),
  contacts:[['R','Skillet',origin],['L','Breakfast',origin]],
})

// L002. Advance the blade only on the upstroke. The four carrot coins roll
// off the cut in sequence, keeping their changing support radius on the board.
const cuts=[.218,.406,.583,.749]
const bladeX=(i:number)=>-.133+.036*i
const knife=path([0,[-.196,1.079,.323]],...cuts.flatMap<[number,V]>((time,i)=>[
  [time-.079,[bladeX(i),1.121+.008*(i%2),.326]],
  [time,[bladeX(i),.987,.347]],[time+.016,[bladeX(i),.987,.354]],
]),[.872,[-.118,1.128,.314]],[1,[-.234,1.019,.312]])
const knifeAngle=path([0,[6,-4,0]],...cuts.flatMap<[number,V]>((time)=>[
  [time-.081,[7,0,0]],[time,[0,0,0]],[time+.019,[0,0,0]],
]),[.906,[4,-12,-5]],[1,[0,-11,-5]])
const stop:V=[.118,.999,.471]
const coins=cuts.map((time,i)=>{
  const radius=.025+.0033*i, x=bladeX(i)-.018
  const tip=(t:number)=>ease(t,time,time+.142)
  return part('CarrotCoin'+i,b=>kitchen.slice(b,radius),t=>{
    const k=tip(t), a=k*Math.PI/2
    return [x-(.094-.007*i)*k,.907+radius*Math.cos(a)+.019*Math.sin(a),
      .471+(i%2?-.044:.048)*k]
  },t=>[0,(i%2?12:-12)*tip(t),90*tip(t)])
})
const chop=take(group,'carrot-chop','당근 리듬 썰기',3.14,false,t=>{
  const p=stand(0,0,4,.067,.169,-.039)
  const active=hold(t,0,.15,.776,1), shift=ease(t,.132,.789)
  const hit=cuts.reduce((s,u)=>s+pulse(t,u-.087,u+.014,u+.096),0)
  p.move=[-.043*active+.039*shift,-.056-.026*active-.012*hit,.039+.011*hit]
  p.spine=[10+6*active+1.4*hit,-7+7*shift,1+4*active-4*shift]
  p.chest=[6+1.7*hit,-5*active+3*shift,-2*active]
  p.head=[15+2*active+1.7*hit,-10+8*shift,-4+2*shift]
  reach(p,'R',knife(t),1,[-.87,-.63,-.7],undefined,-10+9*hit)
  reach(p,'L',stop,1,[.78,-.8,-.39],undefined,-25)
  return p
},[[.1,'칼날 맞추기'],[cuts[0],'첫 썰기'],[cuts[2],'간격 좁히기'],[cuts[3],'마지막 썰기'],[.91,'칼 빼기']],
['도마','채소','칼질','당근'],{
  preview:.341,yaw:-38,pitch:18,focus:[0,.954,.222],height:2.26,
  prop:scene(group+'-carrot',part('ChoppingBlock',kitchen.block),part('Carrot',kitchen.carrotTop),
    part('ChefKnife',kitchen.chefKnife,knife,knifeAngle),...coins),
  contacts:[['R','ChefKnife',origin],['L','Carrot',stop]],
})

// L003. Two offset strokes per loop. Three overlapping lobes spread under
// the palms, with a raised lip that folds back over the centre on release.
const push=(t:number)=>.5-.5*wave(2*t,.25)
const fold=(t:number)=>.5-.5*wave(2*t,.43)
const kneadX=(t:number)=>.045*wave(t,-.14)-.015
const kneadZ=(t:number)=>.393+.113*push(t)
const dough=(t:number):V=>[kneadX(t),.918-.047*push(t),kneadZ(t)]
const doughAngle=(t:number):V=>[11*wave(2*t),-10*wave(t,-.02),5*wave(t)]
const palmL:V=[.074,.059,-.019],palmR:V=[-.074,.059,-.019]
const knead=take(group,'dough-fold','반죽 밀고 접기',3.12,true,t=>{
  const p=stand(0,0,1,.086,.194,.056)
  const load=push(t+.02), rock=wave(t,-.16)
  p.move=[.046*rock,-.07-.041*load,.02+.056*load]
  p.spine=[17+10*load,4*rock,-4*rock]
  p.chest=[4+6*load,-8*wave(t,-.04),-4*wave(t,-.04)]
  p.head=[18-8*load,-4*rock,3*rock]
  reach(p,'R',on(dough(t),doughAngle(t),palmR),1,[-.78,-.74,-.66],undefined,30+14*fold(t))
  reach(p,'L',on(dough(t),doughAngle(t),palmL),1,[.82,-.75,-.61],undefined,-30-14*fold(t))
  return p
},[[.04,'반죽 잡기'],[.25,'손바닥으로 밀기'],[.46,'끝 접기'],[.75,'다시 누르기'],[.94,'둥글게 모으기']],
['빵','밀가루','반죽'],{
  preview:.235,yaw:-23,pitch:15,height:2.23,focus:[0,.938,.176],
  prop:scene(group+'-dough',part('Bakery',kitchen.bakery),
    part('DoughFold',b=>b.ball(origin,[.13,.041,.073],0xffdda0,14),dough,doughAngle),
    part('DoughBase',b=>b.ball(origin,[.137,.042,.098],0xf9cf8f,14),
      t=>[kneadX(t),.87,kneadZ(t)-.03*push(t)]),
    part('DoughLip',b=>b.ball(origin,[.119,.036,.056],0xffe3a7,14),
      t=>[kneadX(t),.876+.023*(1-push(t)),kneadZ(t)+.041+.041*fold(t)])),
  contacts:[['L','DoughFold',palmL],['R','DoughFold',palmR]],
})

// L004. The blade drags through the stew while the upper end of the spoon
// tracks a wider circle. Both hands share its frame but brace at different heights.
const stirBeat=(t:number)=>2*t+.028*wave(t)
const ladle=(t:number):V=>[.039+.084*wave(stirBeat(t)),.922+.016*wave(t),.548+.084*wave(stirBeat(t),.25)]
const ladleAngle=(t:number):V=>[-22+9*wave(stirBeat(t),.38),5*wave(t),23-13*wave(stirBeat(t),.07)]
const lower:V=[0,.253,0], upper:V=[0,.475,0]
const stir=take(group,'kettle-stir','큰 솥 휘젓기',4.18,true,t=>{
  const p=stand(0,0,-3,.072,.195,.08)
  const sway=wave(stirBeat(t),-.06), front=wave(stirBeat(t),.21)
  p.move=[-.018+.045*sway,-.071-.014*front,.013+.025*front]
  p.spine=[10+5*front,10*sway,-6*sway]
  p.chest=[2+3*front,8*sway+5,-4*sway]
  p.head=[21-4*front,-7*sway,-3*wave(t)]
  reach(p,'R',on(ladle(t),ladleAngle(t),upper),1,[-1,-.51,-.52],undefined,-11)
  reach(p,'L',on(ladle(t),ladleAngle(t),lower),1,[.87,-.89,-.45],undefined,6)
  return p
},[[.025,'가장자리 훑기'],[.25,'안쪽으로 당기기'],[.46,'바닥 긁기'],[.69,'크게 돌리기'],[.91,'국물 섞기']],
['스튜','국자','가마솥','끓이기'],{
  preview:.199,yaw:-41,pitch:16,height:2.28,focus:[0,.963,.218],
  prop:scene(group+'-crock',part('Crock',kitchen.crock),
    part('Stew',kitchen.stew,[0,.978,.548],t=>[0,360*t+12*wave(2*t),0]),
    part('Ladle',kitchen.ladle,ladle,ladleAngle)),
  contacts:[['L','Ladle',lower],['R','Ladle',upper]],
})

// L005. A hand crank, not a generic wrist twist. Each short shower of
// pepper leaves the moving mill and comes to rest on the omelette.
const mill=path([0,[.166,1.028,.326]],[.17,[.058,1.153,.439]],
  [.385,[.026,1.172,.468]],[.58,[-.027,1.127,.463]],[.749,[-.049,1.159,.446]],
  [.867,[-.011,1.183,.459]],[1,[.126,1.064,.349]])
const crankAngle=(t:number):V=>[0,8+720*ease(t,.109,.852),0]
const knob:V=[-.128,.323,0], support:V=[.016,.094,0]
const pepperTime=3.65, pepperFlight=frameTime(.063,pepperTime)
const flakes=[.26,.44,.617,.733].map((beat,i)=>{
  const time=frameTime(beat,pepperTime)
  const [x,y,z]=mill(time)
  const h=.978+.042*Math.sqrt(1-(x/.143)**2-((z-.447)/.104)**2)
  return part('GroundPepper'+i,b=>{
    for(let j=0;j<5;j++){
      const a=j*2.4
      b.ball([.016*Math.cos(a),.002*(j%2),.019*Math.sin(a)],[.005,.004,.005],C.cocoa,5)
    }
  },t=>{
    if(t<time) return add(mill(t),[0,.014,0])
    const k=clamp((t-time)/pepperFlight)
    return [x,y+.014+(h-y-.013)*k*k,z]
  })
})
const pepper=take(group,'pepper-grind','후추 갈아 뿌리기',pepperTime,false,t=>{
  const p=stand(.031,0,-7,.056,.163,.051)
  const working=hold(t,.017,.17,.827,.994)
  const turn=rad(crankAngle(t)[1]), shift=wave(t)
  p.move=[.023+.035*shift,-.06+.009*Math.cos(turn),.033+.035*working]
  p.spine=[7+3*working+2*Math.sin(turn),-3+5*shift,-5*shift]
  p.chest=[5+5*Math.sin(turn),8*Math.sin(turn)-2,6*Math.cos(turn)]
  p.head=[24-4*Math.sin(turn),7-4*shift,-6*Math.cos(turn)]
  reach(p,'L',add(mill(t),support),1,[.8,-.86,-.42],undefined,13)
  reach(p,'R',on(mill(t),crankAngle(t),knob),1,[-.96,-.64,-.37],undefined,-19*Math.cos(turn))
  return p
},[[.17,'후추통 들기'],[.26,'손잡이 돌리기'],[.44,'후추 뿌리기'],[.733,'마지막 한 바퀴'],[.92,'향 확인하기']],
['후추','양념','오믈렛','간 맞추기'],{
  preview:.486,yaw:48,pitch:13,height:2.33,focus:[0,.97,.203],
  prop:scene(group+'-pepper',part('Omelette',kitchen.dining),part('Mill',kitchen.mill,mill),
    part('Crank',kitchen.crank,origin,crankAngle,'Mill'),...flakes),
  contacts:[['L','Mill',support],['R','Crank',knob]],
})

// L006. Lift clear of the hot rail before turning the skewer, then let
// the rim take the weight. The second skewer gets a slower inspection.
const pickR=(t:number)=>hold(t,.071,.171,.324,.422)
const pickL=(t:number)=>hold(t,.44,.566,.785,.897)
const turnR=(t:number)=>ease(t,.169,.321)
const turnL=(t:number)=>ease(t,.603,.784)
const skewR=(t:number):V=>[-.143-.054*pickR(t),.903+.133*pickR(t),.244+.026*pickR(t)]
const skewL=(t:number):V=>[.145+.039*pickL(t),.903+.212*pickL(t),.244+.039*pickL(t)]
const skewAngleR=(t:number):V=>[-12*pickR(t),4*pickR(t),-180*turnR(t)]
const skewAngleL=(t:number):V=>[-7*pickL(t),-10*pickL(t),180*turnL(t)]
const grill=take(group,'skewer-turn','숯불 꼬치 돌려 굽기',4.24,false,t=>{
  const p=stand(0,0,0,.074,.187,-.066)
  const r=pickR(t), l=pickL(t), shift=hold(t,.318,.594,.744,.976)
  p.move=[-.036+.073*shift,-.082+.024*r+.033*l,.023+.013*r-.021*l]
  p.spine=[14-7*r-10*l,-4+11*shift,4-9*shift]
  p.chest=[5-4*l,-8+15*shift,2-4*shift]
  p.head=[18-3*r-8*l,-9+14*shift,3*r-7*l]
  reach(p,'R',skewR(t),1,[-.8,-.77,-.52],undefined,r*(66-137*turnR(t)))
  reach(p,'L',skewL(t),1,[.75,-.74,-.53],undefined,l*(-71+140*turnL(t)))
  return p
},[[.132,'오른쪽 꼬치 들기'],[.264,'뒤집어 굽기'],[.422,'불 위에 놓기'],[.59,'익은 면 살피기'],[.887,'나란히 놓기']],
['바비큐','꼬치','숯불','굽기'],{
  preview:.627,yaw:29,pitch:18,height:2.27,focus:[0,.945,.236],
  prop:scene(group+'-skewers',part('Brazier',kitchen.brazier),
    part('SkewerR',kitchen.skewer,skewR,skewAngleR),part('SkewerL',kitchen.skewer,skewL,skewAngleL)),
  contacts:[['R','SkewerR',origin],['L','SkewerL',origin]],
})

// L007. Tilt around the tip, so that the jet stays centred in the moving
// cup. Short overlapping segments drain into the cup as the pot rolls back.
const cup=path([0,[.306,1.019,.296]],[.306,[.232,1.05,.418]],
  [.693,[.232,1.05,.418]],[.855,[.279,1.094,.354]],[1,[.156,1.182,.491]])
const spout=path([0,[-.004,1.102,.272]],[.146,[.04,1.236,.315]],
  [.348,[.115,1.206,.418]],[.703,[.115,1.206,.418]],[.836,[.037,1.243,.325]],
  [1,[-.015,1.074,.318]])
const tiltPot=path([0,[0,0,-4]],[.147,[0,0,-17]],[.345,[0,0,-51]],
  [.652,[0,0,-68]],[.758,[0,0,-38]],[.893,[0,0,-7]],[1,[0,0,1]])
const teapot=(t:number)=>on(spout(t),tiltPot(t),[-.394,-.031,0])
const tea=0xb25b21
const stream=Array.from({length:6},(_,i)=>{
  const start=.36+.006*i, stop=.644+.006*i
  const release=(t:number)=>ease(t,start,start+.026)
  return part('TeaStream'+i,b=>b.rod([0,-.017,0],[0,.017,0],.008,tea,7),
    t=>{
      const hidden=on(spout(t),tiltPot(t),[-.026,0,0])
      const pouring=add(spout(t),[0,-.011-.029*i,0])
      const drained=add(cup(t),[-.117,-.024,0])
      return mixV(mixV(hidden,pouring,release(t)),drained,ease(t,stop,stop+.033))
    },t=>[0,0,(90+tiltPot(t)[2])*(1-release(t))])
})
const pour=take(group,'tea-pour','찻잔에 차 따르기',4.42,false,t=>{
  const p=stand(.012,0,6,.057,.156,.078)
  const tip=hold(t,.035,.35,.688,.932), offer=ease(t,.72,.996)
  p.move=[.01-.036*tip+.016*offer,-.066+.017*tip,.033+.023*offer]
  p.spine=[7-3*tip+6*offer,-5*tip,-5*offer+3*tip]
  p.chest=[3+3*tip,3-7*tip+10*offer,-5*tip]
  p.head=[21+4*tip-17*offer,11-14*offer,-6*tip+4*offer]
  reach(p,'R',teapot(t),1,[-1,-.66,-.39],undefined,-14+tiltPot(t)[2]*.73)
  reach(p,'L',cup(t),1,[.65,-1,-.48],undefined,12)
  return p
},[[.152,'찻주전자 들기'],[.35,'주둥이 맞추기'],[.394,'차 따르기'],[.662,'물줄기 끊기'],[.973,'찻잔 내밀기']],
['홍차','찻주전자','찻잔','다과'],{
  preview:.515,yaw:32,pitch:11,height:2.27,focus:[0,.956,.166],
  prop:scene(group+'-tea',part('TeaPot',kitchen.pot,teapot,tiltPot),part('TeaCup',kitchen.teaCup,cup),
    part('Brew',b=>b.rod([0,-.01,0],[0,0,0],.068,tea,18),
      t=>[-.117,-.005+.046*ease(t,.397,.675),0],undefined,'TeaCup'),...stream),
  contacts:[['L','TeaCup',origin],['R','TeaPot',origin]],
})

// L008. The scoop and lip are moving targets. Compute the bowl, spoon and
// head from the same clock so scrubbing works just like forward playback.
const bowl=path([0,[.091,1.042,.394]],[.179,[.064,1.097,.406]],
  [.419,[.111,1.149,.326]],[.669,[.111,1.138,.336]],
  [.774,[.124,1.087,.352]],[1,[.09,1.044,.389]])
const bowlGrip:V=[.052,-.018,-.017]
const spoonAngle=path([0,[0,-12,-17]],[.137,[0,0,-37]],[.266,[0,11,-31]],
  [.434,[0,51,-5]],[.608,[0,61,-6]],[.678,[0,57,7]],
  [.741,[0,44,0]],[.911,[0,9,-12]],[1,[0,-2,-19]])
function tastingPose(t:number) {
  const p=stand(-.013,0,-3,.048,.15,.057)
  const scoop=pulse(t,.01,.17,.341), blow=pulse(t,.332,.472,.581)
  const sip=hold(t,.456,.612,.68,.774), nod=pulse(t,.78,.858,.935)
  p.move=[-.014+.025*scoop-.023*sip,-.052-.016*scoop-.015*nod,.022+.012*blow]
  p.spine=[5+6*scoop+4*blow+3*sip-3*nod,6*scoop-4*sip,1+2*scoop-3*sip]
  p.chest=[2+4*blow+4*nod,-6*blow,3*nod]
  p.neck=[5+4*blow-4*sip,4*scoop,1]
  p.head=[20-8*blow-14*sip-18*ease(t,.706,.784)+19*nod,3-6*sip,-3*blow+5*nod]
  return p
}
const scoopTrack=path([0,[-.111,.172,-.008]],[.11,[-.046,.138,.001]],
  [.156,[-.019,.104,.007]],[.227,[.012,.107,.008]],
  [.308,[-.018,.212,-.006]],[.773,[-.151,.218,.009]],[1,[-.106,.159,-.009]])
function spoon(t:number,p:Pose=tastingPose(t)):V {
  const sip=hold(t,.492,.61,.679,.777)
  const lip=on([0,.09,0],p.head!,[-.009,-.03,.145])
  const mouth=at(p,on([0,.26,0],p.neck!,lip))
  const cooling=add(mouth,[-.038*(1-sip),-.034*(1-sip),.076*(1-sip)])
  const tip=mixV(add(bowl(t),scoopTrack(t)),cooling,hold(t,.237,.414,.699,.815))
  return on(tip,spoonAngle(t),[-.144,.019,0])
}
const taste=take(group,'soup-taste','수프 맛보고 끄덕이기',4.64,false,t=>{
  const p=tastingPose(t)
  reach(p,'L',add(bowl(t),bowlGrip),1,[.7,-.94,-.43],undefined,56)
  reach(p,'R',spoon(t,p),1,[-.89,-.84,-.44],undefined,-8+spoonAngle(t)[2]*.6)
  return p
},[[.162,'한 숟갈 뜨기'],[.456,'입김으로 식히기'],[.624,'맛보기'],[.738,'숟가락 내리기'],[.858,'고개 끄덕이기']],
['수프','시식','숟가락','끄덕임'],{
  preview:.557,yaw:43,pitch:11,height:2.24,focus:[0,.966,.13],
  prop:scene(group+'-soup',part('SoupBowl',kitchen.soupBowl,bowl),
    part('Spoon',kitchen.spoon,spoon,spoonAngle),
    part('Spoonful',b=>b.ball(origin,[.029,.005,.022],0xe27932,9),
      t=>[.144,-.019+.012*hold(t,.145,.202,.641,.684),0],undefined,'Spoon')),
  contacts:[['L','SoupBowl',bowlGrip],['R','Spoon',origin]],
})

const motions:Motion[]=[flip,chop,knead,stir,pepper,grill,pour,taste]
export default motions
