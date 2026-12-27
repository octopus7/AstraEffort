import type { Motion, Pose, V } from '../types'
import { rad, wave } from '../pose'
import { add, at, ease, hold, mixV, on, path, pulse, reach, stand, take } from './motion'
import { C, part, scene } from './art'
import * as A from './lifehobbyArt'

const group='lifehobby'
const center:V=[0,0,0]

// L041 • The pick follows the face of the instrument, not the world axes.
// Three independent rhythms drive the downstroke, shoulders and transfer of weight.
const guitarPos=(t:number):V=>[-.131+.045*wave(t),1.037+.02*wave(2*t,.14),.226+.009*wave(t,.17)]
const guitarRot=(t:number):V=>[-9-3*wave(2*t),2+4*wave(t,.12),14+4*wave(t,.1)]
const fret=path(
  [0,[.512,-.025,.077]],[.2,[.512,-.025,.077]],[.28,[.415,-.025,.077]],
  [.45,[.415,-.025,.077]],[.54,[.459,-.025,.077]],[.7,[.459,-.025,.077]],
  [.8,[.512,-.025,.077]],[1,[.512,-.025,.077]],
)
function pickPos(t:number):V {
  const phase=t*6+.043*wave(6*t,.22)
  return [.034+.028*wave(phase,.24),-.093*wave(phase)*(.92+.11*wave(3*t)),.118+.008*wave(phase,.2)]
}
const guitar=take(group,'acoustic-guitar','통기타 스트로크',3.84,true,t=>{
  const sway=wave(t), beat=wave(2*t,.18), down=wave(6*t)
  const p=stand(0,0,5,.065,.201,.065)
  p.move=[.046*sway,-.071+.014*beat,.009*wave(t,.22)]
  p.spine=[2.5+2*beat,-3+3*wave(t,.14),-2.7*sway]
  p.chest=[1.5,8+1.8*down,2*beat]
  p.neck=[4+2.6*wave(3*t,.94),6+8*wave(t,.91),2]
  p.head=[6+4*wave(t,.06),8+9*wave(t,.89),-5+3*sway]
  reach(p,'L',on(guitarPos(t),guitarRot(t),fret(t)),1,[.7,-1,-.16],undefined,-39)
  reach(p,'R',on(guitarPos(t),guitarRot(t),pickPos(t)),1,[-.86,-.13,1.57],undefined,-22+12*down)
  return p
},[[.04,'줄 쓸어내리기'],[.24,'왼손 자리 옮기기'],[.45,'올려 치기'],[.78,'첫 운지로 돌아오기']],
['기타','악기','연주'],{
  preview:.302,yaw:-14,pitch:8,height:2.1,focus:[.055,.914,.08],
  prop:scene('lifehobby-guitar',
    part('Guitar',A.guitar,guitarPos,guitarRot),
    part('Pick',b=>b.face([[-.02,.012],[.012,.025],[.023,-.002],[-.006,-.026]],-.037,.014,C.teal),pickPos,
      t=>[0,0,14*wave(6*t)],'Guitar')),
  contacts:[['R','Pick',center],['L','Guitar',fret(.1),0,.2],['L','Guitar',fret(.35),.28,.45],
    ['L','Guitar',fret(.6),.54,.7],['L','Guitar',fret(.9),.8,1]],
})


// L042 • Brush tip, palette and painted dabs share one canvas coordinate system.
const canvas:V=[-.42,1.316,.47], canvasRot:V=[-8,132,0]
const palettePos=(t:number):V=>[.237+.064*ease(t,.16,.4),1.105-.064*ease(t,.17,.44),.399+.026*wave(t)]
const paletteRot:V=[5,-4,-7]
const paintSpot:V=[-.124,.021,.024]
const stroke=(f:number):V=>[.228-.413*f,-.034-.033*wave(f*.6),.025]
const strokeAt=(f:number)=>on(canvas,canvasRot,stroke(f))
const brushLift=path([.149,on(palettePos(.149),paletteRot,paintSpot)],
  [.237,[-.066,1.217,.53]],[.31,add(strokeAt(0),[.12,.035,.047])],[.39,strokeAt(0)])
const brushRest=path([.754,strokeAt(1)],[.824,add(strokeAt(1),[.092,.068,-.081])],
  [.934,[-.112,1.267,.417]],[1,[-.097,1.258,.411]])
function brushTip(t:number):V {
  if(t<=.149) return add(on(palettePos(t),paletteRot,paintSpot),[0,.123*(1-ease(t,0,.105)),0])
  if(t<.39) return brushLift(t)
  if(t<=.754) return strokeAt(ease(t,.39,.754))
  return brushRest(t)
}
const brushRot=path([0,[-52,192,0]],[.136,[-48,202,0]],[.237,[-42,186,0]],[.31,[10,142,0]],
  [.39,[11,130,0]],[.65,[-7,148,0]],[.77,[-12,163,0]],[1,[28,180,0]])
const brushSocket:V=[0,0,.141]
const paletteSocket:V=[.083,.005,-.043]
const paint=take(group,'easel-painting','이젤에 노을 칠하기',3.78,false,t=>{
  const load=pulse(t,0,.127,.274), draw=hold(t,.158,.358,.77,.963), far=ease(t,.39,.76)
  const p=stand(.115,0,-14,.064,.187,-.088)
  p.move=[.114-.071*draw,-.069-.031*load+.015*draw,.014+.049*draw]
  p.spine=[4+6*load,-3-7*draw,1.5+2.8*draw]
  p.chest=[2,7*load-14*draw+10*far,2*load]
  p.head=[14+13*load-11*draw,11*load-9*draw+3*far,-5+8*draw]
  p.neck=[4+4*load,4-8*draw,3-3*draw]
  reach(p,'R',on(brushTip(t),brushRot(t),brushSocket),1,[-1,-.76,.08],undefined,-17+24*draw)
  reach(p,'L',on(palettePos(t),paletteRot,paletteSocket),1,[.72,-1,-.41],undefined,49)
  return p
},[[.105,'물감 묻히기'],[.39,'붓끝 대기'],[.57,'노을 그리기'],[.77,'붓 떼기'],[.956,'그림 살피기']],
['미술','붓','풍경화'],{
  preview:.486,yaw:66,pitch:14,height:2.16,focus:[-.047,.93,.235],
  contacts:[['L','Palette',paletteSocket],['R','Paintbrush',brushSocket]],
  prop:scene('lifehobby-painting',part('Easel',A.easel,canvas,canvasRot),
    part('Palette',A.palette,palettePos,paletteRot),part('Paintbrush',A.brush,brushTip,brushRot),
    ...Array.from({length:11},(_,i)=>part('Ribbon'+i,
      b=>b.ball(center,[.032,.013+.004*wave(i*.07),.004],i<6?C.lemon:0xffd67f,8),
      t=>add(stroke(i/10),[0,0,-.023*(1-ease(t,.38,.39)*ease(ease(t,.39,.754),i/10-.035,i/10+.025))]),
      [0,0,15*wave(i*.06,.23)],'Easel'))),
})

// L043 • Lower onto the bent front leg, seat the viewfinder under one eye,
// extend the lens, then ease the camera away to review the shot.
function shootBody(t:number) {
  const low=hold(t,.066,.427,.698,.968), focus=hold(t,.14,.425,.734,.892)
  const settle=pulse(t,.535,.589,.682), check=ease(t,.763,.964)
  const p=stand(0,0,-18,.087,.223,.184)
  // The back heel lifts about the planted toe on the low shot.
  const heel=rad(62*low), shift=.156*(1-Math.cos(heel))+.08*Math.sin(heel)
  p.ankleR=on(p.ankleR!,p.footR!,[0,.156*Math.sin(heel)+.08*(Math.cos(heel)-1),shift])
  p.footR![0]=62*low
  p.move=[.068*low,-.086-.277*low-.012*settle,.117*low]
  p.spine=[4+6*low,-4*low,-2+3*low]
  p.chest=[2+3*low,-9*focus,1-2*low]
  p.neck=[1-6*focus+8*check,-1,0]
  p.head=[9-16*focus+13*check,1-2*focus,2-5*focus]
  return p
}
const cameraLocal=path([0,[-.041,.016,.32]],[.14,[-.05,.032,.327]],
  [.31,[-.043,.212,.316]],[.433,[-.042,.383,.195]],
  [.725,[-.042,.383,.195]],[.877,[-.036,.066,.367]],[1,[-.047,.019,.346]])
const cameraPos=(t:number)=>at(shootBody(t),cameraLocal(t))
const cameraRot=path([0,[7,-17,-4]],[.246,[3,-23,2]],[.436,[-1,-31,-3]],
  [.573,[-3,-31,-3]],[.61,[-1,-31,-3]],[.72,[-3,-31,-3]],[.91,[29,-14,0]],[1,[27,-13,3]])
const shutter:V=[-.108,.006,0], lens:V=[.081,-.049,.073]
const photograph=take(group,'camera-shot','카메라 셔터 누르기',3.22,false,t=>{
  const p=shootBody(t)
  reach(p,'R',on(cameraPos(t),cameraRot(t),shutter),1,[-1,-.96,.12],undefined,-24)
  reach(p,'L',on(cameraPos(t),cameraRot(t),lens),1,[1,-.85,.24],undefined,59)
  return p
},[[.159,'카메라 들기'],[.43,'뷰파인더 맞추기'],[.587,'셔터 누르기'],[.931,'사진 확인']],
['촬영','사진','카메라'],{
  preview:.588,yaw:-57,pitch:9,height:2.06,focus:[-.03,.871,.112],
  contacts:[['R','Camera',shutter],['L','Camera',lens]],
  prop:scene('lifehobby-photo',part('Camera',A.camera,cameraPos,cameraRot),
    part('FocusRing',A.focusRing,t=>[0,0,.082+.054*hold(t,.146,.398,.723,.883)],
      t=>[0,0,74*hold(t,.173,.404,.716,.902)],'Camera'),
    part('Flash',A.glint,t=>{
      const f=pulse(t,.548,.589,.641)
      return [0,.103*f,.012+.174*f]
    },undefined,'Camera')),
})

// L044 • The page turns about its stitched edge. Its free corner is the
// contact target through the whole sweep, including the arc above the binding.
const bookPos=(t:number):V=>[.022*wave(t,.04),.872+.016*wave(t,.762),.43+.019*wave(t,.72)]
const bookRot=(t:number):V=>[43-5*wave(t,.9),-4+6*wave(t),-3*wave(t,.27)]
const spine:V=[0,0,-.024]
const corner:V=[-.177,.036,0], bookGrip:V=[.197,-.076,.002], bookStart:V=[-.189,-.067,0]
const leafRot=(t:number):V=>[0,-179.5*ease(t,.296,.704),0]
function turnPos(t:number) {
  const cornerPos=on(spine,leafRot(t),corner)
  // The sheet falls the last third under its own weight as the hand clears it.
  const w=hold(t,.111,.293,.5,.822)
  const sweep=mixV(bookStart,cornerPos,w)
  sweep[0]-=.082*pulse(t,.5,.575,.776)
  sweep[2]-=.101*pulse(t,.5,.681,.822)+.047*pulse(t,.113,.203,.289)
  return on(bookPos(t),bookRot(t),sweep)
}
const read=take(group,'turn-page','독서 중 책장 넘기기',3.82,false,t=>{
  const turn=hold(t,.11,.348,.71,.906), cross=pulse(t,.403,.704,.902)
  const p:Pose={move:[.025*cross,-.417,-.016+.045*turn],root:[0,2,0],
    ankleL:[.194,.08,.457],ankleR:[-.144,.08,.382],footL:[0,14,0],footR:[0,-7,0],
    spine:[7+3*turn,2+4*turn,-2*cross],chest:[2,9*cross,-1.5*turn],
    neck:[9,-4+5*turn,-2],head:[18-6*turn,-7+14*cross+4*wave(t*2),-4+3*turn]}
  reach(p,'L',on(bookPos(t),bookRot(t),bookGrip),1,[.91,-1,-.19],undefined,37)
  reach(p,'R',turnPos(t),1,[-1,-1,-.51-.71*turn],undefined,-38+62*turn)
  return p
},[[.116,'모서리 짚기'],[.31,'책장 들기'],[.505,'책장 넘기기'],[.712,'종이 펴기'],[.947,'다시 읽기']],
['독서','책','앉기'],{
  preview:.51,yaw:48,pitch:13,height:1.74,focus:[0,.712,.143],
  contacts:[['L','Book',bookGrip],['R','Page',corner,.293,.5],['R','Book',bookStart,.822,1]],
  prop:scene('lifehobby-book',part('ReadingChair',A.chair),part('Book',A.book,bookPos,bookRot),
    part('Page',A.page,spine,leafRot,'Book')),
})

// L045 • Wet clay is pulled out of the spinning bowl. The lower end of
// the narrow tube stays inside the body, even at maximum extension.
const wheel:V=[0,.551,.462]
const rise=(t:number)=>ease(t,.28,.706)
const lipPos=(t:number):V=>add(wheel,[0,.187+.117*rise(t),0])
const palmPath=path([0,[.147,.102,.021]],[.148,[.137,.076,.017]],[.28,[.113,.144,.014]],
  [.383,[.094,.166,.005]],[.766,[.094,.166,.005]],[.88,[.127,.168,.014]],[1,[.157,.151,-.018]])
const lipGrip:V=[.094,-.021,.005]
const pottery=take(group,'pottery-wheel','물레로 화병 빚기',4.62,false,t=>{
  const press=hold(t,.014,.202,.74,.933), lift=rise(t), finish=lift*(1-press)
  const p:Pose={move:[.013*wave(t),-.453,.028+.019*press],root:[0,0,0],
    ankleL:[.343,.08,.405],ankleR:[-.333,.08,.345],footL:[0,17,0],footR:[0,-18,0],
    poleL:[.61,.5,.58],poleR:[-.611,.5,.596],
    spine:[18+7*press-10*lift,2*wave(t),.7*wave(t,.21)],chest:[9-5*lift,2-6*finish,-2*press],
    neck:[8-3*press,-4*wave(t),0],head:[14-7*lift,-3+5*finish,3+4*finish]}
  for(const s of [-1,1]){
    const [x,y,z]=palmPath(t)
    const lag=s<0?.021*pulse(t,.062,.231,.379):0
    reach(p,s<0?'R':'L',add(wheel,[x*s,y+.117*lift-lag,z]),1,[1.04*s,-1,-.48],undefined,s*23)
  }
  return p
},[[.14,'흙 다잡기'],[.28,'어깨 좁히기'],[.51,'목 뽑아 올리기'],[.73,'입구 다듬기'],[.914,'손 떼기']],
['도예','물레','점토'],{
  preview:.616,yaw:34,pitch:16,height:1.616,focus:[0,.693,.197],
  contacts:[['L','PotRim',lipGrip,.383,.766],['R','PotRim',[-.094,-.021,.005],.383,.766]],
  prop:scene('lifehobby-pottery',
    part('WheelStand',A.wheelStand),part('ThrowingWheel',A.wheel,wheel,t=>[0,1260*t,0]),
    part('PotRim',A.vaseNeck,lipPos)),
})

// L046 • A three-stage telescoping leader pays out during the forward snap.
// Inextensible individual pieces overlap, so the glTF needs no scale keys.
const reelPos=path([0,[-.188,1.062,.341]],[.167,[-.205,1.14,.298]],
  [.387,[-.307,1.537,.019]],[.451,[-.292,1.529,.046]],[.595,[-.193,1.327,.52]],
  [.677,[-.204,1.201,.59]],[.815,[-.22,1.181,.481]],[1,[-.196,1.105,.38]])
const reelRot=path([0,[52,-9,-5]],[.156,[46,-7,-5]],[.404,[-47,5,5]],[.452,[-41,6,5]],
  [.54,[12,-5,7]],[.643,[74,-9,11]],[.77,[64,-8,3]],[1,[51,-7,-3]])
const rodSide:V=[0,-.219,0], tip:V=[0,.788,.021]
const lineRot=path([0,[188,-9,0]],[.144,[174,-7,0]],[.335,[128,5,2]],
  [.452,[213,5,2]],[.547,[268,-5,0]],[.612,[382,-9,0]],[.778,[459,-9,0]],[1,[507,-7,0]])
const tipPos=(t:number)=>on(reelPos(t),reelRot(t),tip)
const paid=(t:number)=>.284+.536*ease(t,.608,.933)
const cast=take(group,'fishing-cast','낚싯대 던지기',3.23,false,t=>{
  const back=hold(t,.124,.393,.456,.595), push=hold(t,.436,.632,.705,.955)
  const p=stand(0,0,-8,.083,.222,.193)
  p.move=[-.037*back+.063*push,-.083-.035*back-.069*push,-.077*back+.11*push]
  p.root=[0,-8-11*back+9*push,0]
  p.spine=[4-12*back+7*push,-6*back+5*push,3+4*back-6*push]
  p.chest=[-3-7*back+4*push,-6*back+7*push,-2.1*push]
  p.neck=[4-5*push,9*back,-1.2]
  p.head=[-2-7*back-8*pulse(t,.524,.69,.916)+11*ease(t,.741,1),-2+11*back-14*push,3*back]
  reach(p,'R',reelPos(t),1,[-1,-.68,-.32],undefined,-28+18*back)
  reach(p,'L',on(reelPos(t),reelRot(t),rodSide),1,[.64+push*.6,-1,-.33+push*.62],undefined,35)
  return p
},[[.132,'찌 겨누기'],[.41,'낚싯대 당기기'],[.56,'앞으로 휘두르기'],[.66,'줄 풀기'],[.92,'찌 살피기']],
['낚시','캐스팅','야외'],{
  preview:.574,yaw:-57,pitch:8,height:2.86,focus:[-.114,1.196,.267],
  contacts:[['R','Rod',center],['L','Rod',rodSide]],
  prop:scene('lifehobby-fishing',part('Rod',A.rod,reelPos,reelRot),
    part('Leader',b=>b.rod(center,[0,.28,0],.0024,C.white,5),tipPos,lineRot),
    ...[1,2].map(i=>part('Line'+i,b=>b.rod(center,[0,.28,0],.0024-i*.00021,C.white,5),
      t=>[0,(paid(t)-.28)*.5*i,0],undefined,'Leader')),
    part('Bobber',A.bobber,t=>[0,paid(t),0],undefined,'Leader')),
})

// L047 • Needle points cross at the working edge. One hand steadies the
// live stitches as the other dips under the yarn, hooks and draws it back.
const scarfPos=(t:number):V=>[.026*wave(t,.22),.621+.027*wave(3*t,.18),.432+.018*wave(t)]
const scarfRot=(t:number):V=>[-7-3*wave(3*t),7*wave(t),4*wave(3*t,.17)]
const knitting=(s:number,t:number):V=>[.018*wave(3*t)-.024*s,.042+.021*wave(3*t,s*.15),s*.009]
const needleRot=(s:number,t:number):V=>[0,s*9+7*wave(3*t,s*.21),
  (s>0?0:180)-s*(16+(s>0?9:19)*wave(3*t,s*.21))]
const yarnGrip:V=[.173,0,0]
const yarnStart=(t:number)=>on(scarfPos(t),scarfRot(t),[.087,.006,0])
function yarnRot(t:number):V {
  const [x,y,z]=yarnStart(t), dx=A.coralBall[0]-x, dz=A.coralBall[2]-z
  return [0,Math.atan2(-dz,dx)/rad(1),Math.atan2(A.coralBall[1]-y,Math.hypot(dx,dz))/rad(1)]
}
const knit=take(group,'knit-scarf','털실로 목도리 뜨기',3.26,true,t=>{
  const sway=wave(t,.1), pull=wave(3*t,.86)
  const p:Pose={move:[.016*sway,-.706,.002*pull],root:[0,2,0],
    ankleL:[.093,.08,.537],ankleR:[-.065,.08,.361],footL:[0,-48,0],footR:[0,47,0],
    poleL:[.613,.313,.257],poleR:[-.65,.307,.283],
    spine:[9+2*pull,1-4*sway,-2*sway],chest:[4+2*wave(3*t),4*pull,-2*pull],
    neck:[9,-2*sway,0],head:[15+2*pull,4*sway,-4+3*sway]}
  for(const s of signs) {
    const hand=on(knitting(s,t),needleRot(s,t),yarnGrip)
    reach(p,s===1?'L':'R',on(scarfPos(t),scarfRot(t),hand),1,[s,-.81,-.69],undefined,s*(21+18*pull))
  }
  return p
},[[.056,'바늘 찔러 넣기'],[.17,'실 감기'],[.283,'고리 빼기'],[.589,'다음 코 뜨기']],
['뜨개질','목도리','털실'],{
  preview:.083,yaw:-26,pitch:15,height:1.35,focus:[.044,.544,.168],
  contacts:[['L','NeedleL',yarnGrip],['R','NeedleR',yarnGrip]],
  prop:scene('lifehobby-knitting',part('YarnBasket',A.basket),part('Scarf',A.scarf,scarfPos,scarfRot),
    part('WorkingYarn',b=>b.pipe(.004,C.red,center,[.14,-.028,.017],[.31,-.047,.017],
      [.485,-.033,.008],[.654,0,0]),yarnStart,yarnRot),
    ...[-1,1].map(s=>part(s>0?'NeedleL':'NeedleR',A.needle,t=>knitting(s,t),t=>needleRot(s,t),'Scarf'))),
})

// L048 • A six-throw cascade. Every ball follows gravity for 2.24 beats,
// lands on the outside of the opposite palm and travels with it to release.
const signs=[-1,1]
// At the gallery's 60 fps, 25 frames per beat puts each of the six
// releases and each 56-frame flight on exact sample boundaries.
const cycle=2.5, flight=56/25, catchTime=flight-1
const airSeconds=flight*cycle/6
// Neighbouring keys beyond the loop preserve the upward hand velocity at release.
const before:V=[.142,1.018,.358], after:V=[.109,1.166,.361], launch:V=[.121,1.096,.359]
const palm=path([-.08,before],[0,launch],[.08,after],[.237,[.133,1.216,.39]],[.691,[.297,1.234,.387]],
  [1.16,[.353,1.161,.345]],[catchTime,[.367,1.096,.338]],[1.32,[.37,1.022,.331]],
  [1.515,[.308,.954,.325]],[1.796,[.18,.971,.348]],[1.92,before],[2,launch],[2.08,after])
const handAt=(s:number,beats:number):V=>{
  const [x,y,z]=palm((beats+(s===1?1:0))%2)
  return [s*x,y,z]
}
const ballOffset:V=[0,.075,.036], ballGrip:V=[0,-.075,-.036]
const ballAt=(i:number,t:number):V=>{
  const age=(6*t-i+6)%6, u=age%3
  const sign=((i+(age<3?0:1))%2===0?-1:1)
  if(u>=flight) return add(handAt(-sign,t*6),ballOffset)
  const release=handAt(sign,i+(age<3?0:3)), caught=handAt(-sign,i+(age<3?0:3)+flight)
  const k=u/flight
  const pos=add(mixV(release,caught,k),ballOffset)
  pos[1]+=4.905*airSeconds**2*k*(1-k)
  return pos
}
const juggle=take(group,'juggling','세 공 저글링',cycle,true,t=>{
  const beat=wave(6*t,.782), sway=wave(3*t,.15)
  const p=stand(0,0,0,.07,.188,-.058)
  p.move=[.032*sway,-.067+.016*beat,.013*wave(3*t)]
  p.spine=[-1.5+1.4*beat,.9*sway,-1.5*sway]
  p.chest=[-.5+.9*beat,4*wave(3*t,.4),1.3*sway]
  p.neck=[-7,1.4*sway,-1]
  p.head=[-10-3*wave(6*t,.052),8*wave(3*t,.217),1.9*sway]
  for(const s of signs) reach(p,s>0?'L':'R',handAt(s,6*t),1,[s*.58,-1,-.66],undefined,s*65)
  return p
},[[0,'오른손 던지기'],[1/6,'왼손 던지기'],[flight/6,'바깥쪽에서 받기'],[.5,'안쪽으로 올리기']],
['저글링','공놀이','묘기'],{
  preview:.091,yaw:-11,pitch:6,height:2.56,focus:[0,1.102,.191],
  contacts:[['L','Cherry',ballGrip,flight/6,.5],['R','Cherry',ballGrip,(3+flight)/6,1],
    ['L','Lemon',ballGrip,(flight-2)/6,1/6],['R','Lemon',ballGrip,(1+flight)/6,4/6],
    ['R','Mint',ballGrip,(flight-1)/6,2/6],['L','Mint',ballGrip,(2+flight)/6,5/6]],
  prop:scene('lifehobby-juggling',...['Cherry','Lemon','Mint'].map((name,i)=>
    part(name,b=>A.ball(b,[C.red,C.gold,0x18bfa8][i]),t=>ballAt(i,t)))),
})

export default [guitar,paint,photograph,read,pottery,cast,knit,juggle] satisfies Motion[]
