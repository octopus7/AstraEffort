import type { Motion, Pose, V } from '../types'
import { clamp, wave } from '../pose'
import { ease, frameTime, hold, on, path, pulse, reach, stand, take } from './motion'
import { C, part, scene } from './art'
import * as art from './lifecleanArt'

const group='lifeclean'
const zero:V=[0,0,0]

// Loose leaves and paper accelerate briefly as the bristles pick them up.
function brushTravel(x:number) {
  const k=clamp(x), width=.16
  const edge=(v:number)=>v*v*(2*width-v)/(width*width)
  return k<width?edge(k):k>1-width?1-edge(1-k):k
}

// Two sweeps, with a second shorter stroke to catch the stragglers. The
// right hand supplies the push and the upper left hand acts as a fulcrum.
const ferrule=path(
  [0,[-.268,.288,.62]],[.16,[-.66,.308,.66]],[.235,[-.68,.224,.674]],
  [.47,[.226,.224,.615]],[.534,[.275,.242,.586]],[.635,[.034,.318,.617]],
  [.704,[-.322,.306,.687]],[.765,[-.344,.224,.721]],[.894,[.19,.224,.659]],
  [.948,[.274,.23,.638]],[1,[.216,.272,.612]],
)
const sweepSide=(t:number)=>(ferrule(t)[0]+.2)/.48
function rake(t:number):V {
  const [x,,z]=ferrule(t)
  const pitch=-16-(z-.625)*36+5*ease(x,-.66,-.41)+2.4*ease(x,-.052,.168)
  return [pitch,0,Math.asin((x-.121-.101*sweepSide(t))/1.087)*180/Math.PI]
}
const topGrip:V=[0,1.008,0], lowGrip:V=[0,.809,0]
const sweep=take(group,'yard-sweep','마당 빗자루질',3.8,false,t=>{
  const s=sweepSide(t), push=pulse(t,.13,.31,.556)+pulse(t,.7,.829,.99)
  const p=stand(-.02,0,-5,.12,.209,-.107)
  p.move=[-.014+.084*s,-.122-.043*push,.044+.026*push-.026*s]
  p.root=[3,-6+7*s,0]
  p.spine=[10+5*push,4*s,-3*s]
  p.chest=[7+2*push,2*s,-3*s]
  p.head=[8-5*push,7*s-5,2*s]
  reach(p,'R',on(ferrule(t),rake(t),lowGrip),1,[-1,-.55,-.59])
  reach(p,'L',on(ferrule(t),rake(t),topGrip),1,[1,-.92,-.3])
  return p
},[[.16,'빗자루 빼기'],[.235,'빗살 내리기'],[.42,'낙엽 모으기'],[.765,'남은 잎 겨냥'],[.935,'마무리 쓸기']],
['빗자루','낙엽','마당','쓸기'],{
  preview:.244,yaw:-26,pitch:15,height:2.18,focus:[-.028,.87,.235],
  contacts:[['L','Broom',topGrip],['R','Broom',lowGrip]],
  prop:scene('lifeclean-yard',
    part('Broom',art.broom,ferrule,rake),
    part('BroomFan',art.broomFan,ferrule,t=>[0,-65+10*sweepSide(t),0]),
    ...[-.484,-.403,-.261,-.15,.014,.135,-.153,-.028].map((start,i)=>{
      const late=i>=6
      const travel=(t:number)=>brushTravel((ferrule(Math.min(late?.937:.508,Math.max(late?.765:.235,t)))[0]+.07-start)/(.328-start))
      const z=late?.826-i*.004:.554+.033*i
      return part('Leaf'+i,b=>art.leaf(b,i),t=>{
        const a=travel(t)
        return [start+(.336+(i%3)*.036-start)*a,.012+.022*wave(a*.5)+.004*(i%3)*a,z+(.573+i*.022-z)*a]
      },t=>[0,i*57+(i%2?96:-69)*travel(t),0])
    }),
  ),
})

// The cuffs turn in opposition; the centre stays above the pail as water
// beads fall. Resting beads are concealed inside the rag or under the water.
const ragPos=path(
  [0,[-.027,1.18,.4]],[.162,[.026,1.066,.468]],[.334,[-.006,.981,.482]],
  [.499,[.028,1.141,.45]],[.704,[.009,.985,.477]],[.812,[-.013,1.003,.471]],[1,[.022,1.138,.419]],
)
const squeeze=(t:number)=>hold(t,.116,.301,.365,.514)-hold(t,.527,.696,.804,.975)
const ragTilt=(t:number):V=>[0,6*wave(t*2),10*squeeze(t)+3*wave(t*3)]
const cuff=(s:number):V=>[s*.141,0,0]
const wringTime=3.62, dropFlight=frameTime(.068,wringTime)
const wring=take(group,'wring-rag','물걸레 비틀어 짜기',wringTime,false,t=>{
  const u=squeeze(t), f=Math.abs(u), p=stand(.01,0,-3,.07,.165,.007)
  p.poleL=[.32,.5,.358]
  p.poleR=[-.32,.5,.358]
  p.move=[.029*wave(2*t+.06),-.061-.037*f,.008+.025*f]
  p.spine=[6+7*f,2-5*u,4*u]
  p.chest=[4+4*f,8*u,-7*u]
  p.head=[21-8*f,-5*u,3*u]
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    reach(p,side,on(ragPos(t),ragTilt(t),cuff(s)),1,[s*.95,-.75-.4*u*s,-.34],undefined,s*58*u)
  }
  return p
},[[.135,'양끝 고쳐 잡기'],[.303,'첫 물 짜기'],[.505,'손목 풀기'],[.723,'반대로 비틀기'],[.956,'힘 빼기']],
['걸레','양동이','물짜기','세탁'],{
  preview:.344,yaw:32,pitch:16,height:2.1,focus:[0,.891,.193],
  contacts:[['L','CuffLeft',zero],['R','CuffRight',zero]],
  prop:scene('lifeclean-wring',
    part('WashPail',art.washPail,[0,0,.055]),
    part('Rag',b=>art.washRag(b,0),ragPos,ragTilt),
    part('CuffLeft',b=>art.washRag(b,1),cuff(1),t=>[64*squeeze(t),0,0],'Rag'),
    part('CuffRight',b=>art.washRag(b,-1),cuff(-1),t=>[-64*squeeze(t),0,0],'Rag'),
    ...[.223,.26,.294,.35,.615,.65,.697,.728,.789].map(t=>frameTime(t,wringTime)).map((start,i)=>
      part('Drop'+i,b=>b.ball([0,0,0],[.012,.025,.012],0x7ddafd,7),t=>{
        const [x,y,z]=ragPos(Math.min(start,t)), a=clamp((t-start)/dropFlight)
        return [x+((i%3)-1)*.038,y-(y-.68)*a*a,z+.011*wave(i*.314)]
      })),
  ),
})

// Both kneecaps stay near the same floor points while the pelvis rocks over
// them. The planted palm is counterweight to the scrubbing stroke.
const scrubCycle=(t:number)=>wave(t*2,-.233)
const brushPos=(t:number):V=>[-.224+.085*wave(t,.08)+.022*wave(t*2),0,.455+.153*scrubCycle(t)]
const brace:V=[.241,.065,.413], handle:V=[0,.151,0]
const scrub=take(group,'floor-scrub','솔로 바닥 문지르기',2.41,true,t=>{
  const s=wave(2*t,-.2), a=wave(t,.038), z=-.095+.058*s
  const p:Pose={
    move:[.013*a,.067+Math.sqrt(.44**2-.075**2-(z+.051)**2)-.96,z],
    root:[53+3*s,-2,0],spine:[29+a,0,0],chest:[11-s,-5+3*s,2*a],head:[-43,2+8*a,0],
    ankleL:[.178,.17434,-.478],ankleR:[-.178,.17434,-.478],
    poleL:[.178,.067,-.051],poleR:[-.178,.067,-.051],footL:[69,10,0],footR:[69,-10,0],
  }
  reach(p,'R',on(brushPos(t),zero,handle),1,[-.78,-1,-.37])
  reach(p,'L',brace,1,[.87,-.94,-.5])
  return p
},[[.074,'솔 누르기'],[.243,'앞으로 밀기'],[.49,'몸 쪽으로 당기기'],[.739,'옆줄 문지르기']],
['청소솔','바닥','거품','무릎 꿇기'],{
  preview:.268,yaw:-53,pitch:21,height:1.61,focus:[0,.351,.092],
  contacts:[['L','KneeCloth',brace],['R','Scrubber',handle]],
  prop:scene('lifeclean-scrub',
    part('KneeCloth',b=>{
      b.box(.237,.014,.408,.206,.026,.182,C.coral,.025)
      b.box(.307,.026,.408,.015,.005,.17,C.cream)
    }),
    part('Foam',art.suds),
    part('Scrubber',art.scrubBrush,brushPos,t=>[0,12*wave(t,.11)+4*wave(2*t),0]),
    part('Bubbles',b=>{
      for(const i of [-1,0,1]) b.ball([.054*i,.021,.126],[.03,.017,.024],C.white,8)
    },t=>brushPos(t-.021)),
  ),
})

const blade=path(
  [0,[-.277,1.344,.511]],[.144,[-.436,1.839,.596]],[.198,[-.431,1.845,.661]],
  [.392,[-.392,1.081,.661]],[.439,[-.343,1.046,.66]],[.494,[-.258,1.167,.513]],
  [.61,[-.069,1.798,.562]],[.66,[-.051,1.841,.661]],[.867,[-.032,1.077,.661]],
  [.908,[.022,1.047,.657]],[1,[-.105,1.285,.476]],
)
const bladeTilt=(t:number):V=>[0,0,-7+7*hold(t,.138,.197,.396,.488)+7*hold(t,.593,.659,.864,.967)]
const bladeGrip:V=[0,-.132,-.132], frameGrip:V=[.35,1.322,.606]
const windowWipe=take(group,'window-squeegee','유리창 물기 훑기',4.14,false,t=>{
  const [x,y]=blade(t), high=clamp((y-1.043)/.79)
  const p=stand(0,0,1,.092,.195,-.096)
  p.move=[x*.134,-.22+.178*high,.076+.018*high]
  p.root=[2,-4+6*high,1]
  p.spine=[12-10*high,5,2*high]
  p.chest=[8-16*high,-4+9*high,4*(high-.3)]
  p.head=[15-39*high,32*x-2,-3]
  reach(p,'L',frameGrip,1,[1,-.77,-.44])
  reach(p,'R',on(blade(t),bladeTilt(t),bladeGrip),1,[-1,-.39,-.63])
  return p
},[[.146,'위쪽 겨냥'],[.199,'고무날 밀착'],[.408,'첫 줄 훑기'],[.661,'옆줄 밀착'],[.894,'물기 걷기']],
['유리창','스퀴지','창문','물기'],{
  preview:.241,yaw:-12,pitch:12,height:2.33,focus:[-.089,.951,.353],
  contacts:[['L','Window',frameGrip],['R','Squeegee',bladeGrip]],
  prop:scene('lifeclean-pane',
    part('Window',art.pane),
    part('Squeegee',art.squeegee,blade,bladeTilt),
    ...[-.462,-.081].map((x,i)=>part('Beads'+i,b=>{
      for(const j of [-1,0,1]){
        b.ball([j*.094,.028*wave(.227*j),0],[.011,.031,.007],C.sky,8)
        b.ball([j*.094+.038,-.046,0],[.009,.016,.008],0x9be2f7,7)
      }
    },t=>{
      const bladeY=blade(Math.max(i?.66:.198,Math.min(i?.9:.431,t)))[1]-.065
      // Beads compress against the rubber lip before moving with the blade.
      const wet=Math.max(0,.028-Math.abs(1.597-bladeY))
      return [x,Math.min(1.597,bladeY)-wet*wet/.112-.106*ease(t,i?.889:.422,i?.961:.49),.662]
    })),
  ),
})

// Lift the heels from the ball of each foot, a little before the duster
// rises for the return pass. The tuft trails the shaft during a reversal.
const shelfStroke=(t:number)=>wave(t,-.22)
const rise=(t:number)=>(1+wave(t,-.025))*.5
const featherLift=(t:number)=>ease(rise(t),.399,.991)
const dustPos=(t:number):V=>[-.353+.317*shelfStroke(t),1.747+.093*featherLift(t),.343+.031*wave(t,.293)]
const dustTilt=(t:number):V=>[0,7*shelfStroke(t),0]
const dust=take(group,'shelf-dust','선반 위 먼지 털기',2.88,true,t=>{
  const s=shelfStroke(t), lift=rise(t+.052)
  const p=stand(0,0,-17,.052,.144,-.099)
  p.move=[-.071+.075*s,-.051+.04*lift,.096+.01*lift]
  p.root=[0,-15+5*s,0]
  p.spine=[4+3*s,-4+3*s,2-2*s]
  p.chest=[-2,9+6*s,1-2*s]
  p.head=[-20+3*s,8+10*s,-4+3*s]
  for(const side of ['L','R'] as const) {
    const a=lift*(side==='L'?23:16), foot=p[`foot${side}`]!
    const before=on(zero,foot,[0,-.08,.156])
    foot[0]=a
    const after=on(zero,foot,[0,-.08,.156])
    const ankle=p[`ankle${side}`]!
    for(const i of [0,1,2]) ankle[i]+=before[i]-after[i]
  }
  reach(p,'R',dustPos(t),1,[-1,-.26,-.96])
  reach(p,'L',[.287-.039*s,1.014-.047*s,.079-.084*lift],1,[1,-.6,-.5])
  return p
},[[.056,'팔 뻗기'],[.22,'먼지떨이 들기'],[.493,'끝에서 돌리기'],[.755,'선반 쓸기']],
['먼지떨이','선반','까치발'],{
  preview:.819,yaw:61,pitch:13,height:2.29,focus:[-.177,.961,.326],
  contacts:[['R','Duster',zero]],
  prop:scene('lifeclean-dust',
    part('Bookcase',art.books),
    part('Duster',art.duster,dustPos,dustTilt),
    part('Plume',art.plume,[0,.139,.244],t=>[-6*featherLift(t),-18*wave(t,.03),0],'Duster'),
  ),
})

// Each section follows the previous one with a delay. Use relative angles
// at the seams, so the swaying hem can lag behind the hands without tearing.
const towelPos=(t:number):V=>[
  .029*wave(t,.227),1.235+.233*wave(t,-.169)-.05*wave(2*t,-.092),
  .451+.106*wave(t,-.414),
]
const towelTilt=(t:number):V=>[0,5*wave(t,.142),6*wave(t,-.293)]
const towelPitch=(t:number,i:number)=>{
  const f=t-i*.044
  return -18+34*wave(f,-.075)+11*wave(f*2,.192)-i*3
}
const corner=(s:number):V=>[.294*s,0,0]
const towel=take(group,'snap-towel','수건 털어 펴기',2.07,true,t=>{
  const a=wave(t,-.101), b=wave(t,-.405)
  const p=stand(0,0,4,.063,.183,.119)
  p.move=[.023*b,-.086+.037*a,.025+.035*b]
  p.spine=[6-6*a,-3+4*b,3*a]
  p.chest=[4-7*a,2-5*b,-4*a]
  p.head=[11-9*a,-5*b,-4*a]
  for(const side of ['L','R'] as const){
    const s=side==='L'?1:-1
    reach(p,side,on(towelPos(t),towelTilt(t),corner(s)),1,[s*.91,-.66,-.67])
  }
  return p
},[[.081,'수건 모서리 당기기'],[.348,'양팔 올리기'],[.592,'아래로 털기'],[.795,'아랫단 펴기']],
['수건','빨래','널기','털기'],{
  preview:.604,yaw:-43,pitch:12,height:2.19,focus:[0,.891,.287],
  contacts:[['R','TowelRod',corner(-1)],['L','TowelRod',corner(1)]],
  prop:scene('lifeclean-towel',
    part('TowelRod',b=>b.rod([-.324,0,0],[.324,0,0],.013,C.teal,8),towelPos,towelTilt),
    ...Array.from({length:5},(_,i)=>part('Fold'+i,b=>art.towelRow(b,i),[0,i?-art.panelLength:0,0],
      t=>[towelPitch(t,i)-(i?towelPitch(t,i-1):0),0,0],i?'Fold'+(i-1):'TowelRod')),
  ),
})

// Keep the bottom of the sack inside the cylindrical opening during the
// vertical pull, then clear the lip before swinging the sack to the side.
const binPos:V=[-.118,0,.536]
const sackPos=path(
  [0,[-.118,.754,.536]],[.244,[-.118,.754,.536]],[.34,[-.118,.784,.536]],
  [.564,[-.118,1.223,.536]],[.639,[-.182,1.314,.521]],[.778,[-.546,1.273,.379]],
  [.906,[-.624,.998,.124]],[1,[-.564,.883,.052]],
)
const swing=path([0,zero],[.581,zero],[.723,[-5,13,9]],[.828,[-8,24,-13]],[.95,[6,29,2]],[1,[1,25,-3]])
const knotR:V=[-.052,.012,0], knotL:V=[.052,.012,0]
const rubbish=take(group,'lift-bin-bag','쓰레기봉투 꺼내기',3.94,false,t=>{
  const bend=hold(t,0,.238,.317,.582), turn=ease(t,.577,.887), pull=pulse(t,.325,.58,.81)
  const p=stand(0,0,-8,.07,.243,-.043)
  p.poleR=[-.393,.422,.244]
  p.poleL=[.316,.411,.369]
  p.footR=[0,-29,0]
  p.footL=[0,16,0]
  p.move=[-.055*bend-.09*turn,-.079-.218*bend+.019*pull-.024*turn,.025+.02*pull+.014*bend]
  p.root=[6*bend,-5-14*turn,0]
  p.spine=[4+13*bend-6*pull,-4-9*turn,-4*turn]
  p.chest=[4+10*bend-3*pull,3-10*turn,-3*turn]
  p.head=[13+2*bend-6*pull,-3-22*turn,4*turn]
  reach(p,'R',on(sackPos(t),swing(t),knotR),ease(t,.01,.231),[-1,-.48,-.73])
  reach(p,'L',on(sackPos(t),swing(t),knotL),hold(t,.049,.248,.621,.851),[1,-.68,-.67],[.337,-.325,.243])
  return p
},[[.238,'매듭 잡기'],[.32,'다리로 버티기'],[.561,'봉투 들어 올리기'],[.693,'한 손으로 넘기기'],[.909,'옆으로 빼기']],
['쓰레기','봉투','휴지통','분리수거'],{
  preview:.742,yaw:-26,pitch:17,height:2.13,focus:[-.099,.885,.162],
  contacts:[['R','Sack',knotR,.234,1],['L','Sack',knotL,.25,.62]],
  prop:scene('lifeclean-bin',part('Bin',art.bin,binPos),part('Sack',art.sack,sackPos,swing)),
})

const panPos=path([0,[.027,0,.583]],[.725,[.027,0,.583]],[.867,[.022,.125,.576]],[1,[-.01,.358,.519]])
const panTilt=(t:number):V=>[0,0,-13*ease(t,.735,1)]
const whiskPos=path(
  [0,[-.305,.099,.555]],[.097,[-.367,0,.535]],[.229,[-.083,0,.553]],
  [.266,[-.008,.024,.566]],[.312,[.103,.023,.57]],[.386,[.115,.044,.566]],
  [.509,[-.293,.061,.63]],[.562,[-.303,0,.622]],[.671,[-.089,0,.617]],
  [.706,[-.009,.024,.602]],[.772,[.119,.051,.594]],
  [.836,[.071,.161,.594]],[1,[-.153,.403,.527]],
)
const whiskTilt=(t:number):V=>[0,4*wave(t,1/3),-19*ease(t,.813,.994)]
const panHandle:V=[.335,.244,0], whiskHandle:V=[-.095,.219,0]
const collect=take(group,'fill-dustpan','쓰레받기에 쓸어 담기',3.68,false,t=>{
  const s=whiskPos(t)[0], up=ease(t,.841,1)
  const p=stand(0,0,0,.511,.284,.012)
  p.move=[-.006+.093*s,-.542+.222*up,-.04+.049*up]
  p.root=[28-12*up,0,0]
  p.spine=[23-5*up,-4*s,-4*s]
  p.chest=[21-8*up,-4+8*s,5*s]
  p.head=[-24+11*up,21*s,-2]
  p.poleL=[.449,.32,.37]
  p.poleR=[-.449,.32,.37]
  p.footL=[0,28,0]
  p.footR=[0,-28,0]
  reach(p,'L',on(panPos(t),panTilt(t),panHandle),1,[1,-.61,-.66])
  reach(p,'R',on(whiskPos(t),whiskTilt(t),whiskHandle),1,[-1,-.87,-.54])
  return p
},[[.092,'손빗자루 내리기'],[.31,'첫 줌 담기'],[.558,'남은 조각 모으기'],[.763,'턱 넘기기'],[.954,'받이 들기']],
['쓰레받기','손빗자루','줍기','쪼그려 앉기'],{
  preview:.574,yaw:-25,pitch:23,height:1.68,focus:[0,.497,.215],
  contacts:[['L','Dustpan',panHandle],['R','HandBrush',whiskHandle]],
  prop:scene('lifeclean-pan',
    part('Dustpan',art.dustpan,panPos,panTilt),
    part('HandBrush',art.handBrush,whiskPos,whiskTilt),
    ...[-.288,-.244,-.15,-.092,-.264,-.204,-.125].map((start,i)=>{
      const late=i>=4, end=.125+.018*(i%4)
      const travel=(t:number)=>brushTravel((whiskPos(Math.min(late?.772:.349,Math.max(late?.562:.097,t)))[0]+.039-start)/(end-start))
      return part('Scrap'+i,b=>b.box(0,0,0,.042,.011,.032,[C.coral,C.gold,C.leaf,C.maple][i%4],.006),t=>{
        const a=travel(t),x=start+(end-start)*a
        return [x,.009+.022*ease(x,-.038,.007),-.103+.036*i+.009*wave(.5*a)]
      },t=>[0,i*81+62*travel(t),0],'Dustpan')
    }),
  ),
})

const cleaning:Motion[]=[sweep,wring,scrub,windowWipe,dust,towel,rubbish,collect]
export default cleaning
