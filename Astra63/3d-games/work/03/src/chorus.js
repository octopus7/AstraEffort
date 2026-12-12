import {pond,sin,cos,TAU,clamp} from './game.js'
import {camera,tint} from './draw.js'

const phrases=[[0,2],[1,0,2],[2,0,1,2]]
export function startChorus(verse=0){
  return {verse,phase:verse===3?'done':'show',step:0,delay:.68,lit:-1,pulse:[1,1,1]}
}
function sing(q,i,sound){
  q.lit=i
  q.pulse[i]=0
  sound('frog',i)
}
// The demonstration runs on the game clock. There is no deadline for replies.
export function conduct(q,dt,sound){
  for(let i=0;i<3;i++)q.pulse[i]+=dt
  let changed=false
  if(q.lit!==-1&&q.pulse[q.lit]>.49){q.lit=-1;changed=true}
  if(q.phase==='echo'||q.phase==='done'||(q.delay-=dt)>0)return changed
  if(q.phase==='show'){
    if(q.step===phrases[q.verse].length){
      q.step=0;q.phase='echo'
    }else{
      sing(q,phrases[q.verse][q.step++],sound)
      q.delay+=.77
    }
  }else{
    q.step=0;q.phase='show';q.delay=.38
  }
  return true
}
export function answer(q,i,sound){
  if(q.phase!=='echo')return false
  sing(q,i,sound)
  const phrase=phrases[q.verse]
  if(i!==phrase[q.step]){
    q.phase='retry';q.delay=1.07
  }else if(++q.step===phrase.length){
    q.phase=++q.verse===3?'done':'next'
    q.delay=1.15
    sound(q.verse===3?'crown':'ring')
    return true
  }
  return false
}
export function chorusHud(q,root,replay){
  const done=q.phase==='done',echo=q.phase==='echo',clear=done||q.phase==='next'
  root.querySelector('header span').textContent='Verse '+(q.verse+Number(!clear))+' / 3'
  const cue=root.querySelector('#verse')
  cue.firstElementChild.textContent={show:'Watch the frogs',echo:'Your turn',retry:'Try again',next:'Well played!',done:'Rainbow unlocked!'}[q.phase]
  const dots=cue.lastElementChild
  dots.hidden=done
  if(!done)dots.innerHTML=Array.from(phrases[q.verse-Number(clear)],(_,i)=>'<i'+(i<q.step?' class="on"':'')+'></i>').join('')
  root.querySelectorAll('#chorus button').forEach((b,i)=>{
    b.classList.toggle('playing',i===q.lit)
    b.hidden=done
    b.disabled=!echo
  })
  replay.hidden=!done&&!echo
  replay.firstElementChild.textContent=done?'Play again':'Repeat'
}

const skins=[0xff7395,0x7ddb45,0xffb322],ink=0x232046
export function frog(m,x,y,z,i,t,age,close,k=.425){
  const skin=skins[i],shade=tint(skin,.73)
  const hop=sin(Math.PI*clamp(age/.47,0,1)),face=age<.44
  const wave=sin(t*3+i*4)
  const b=m.box.bind(m)
  // Broad lily pad, a floating rim and the shadow between the feet.
  m.frame(x,y+.009*wave,z,0,k)
  b(0,0,0,1.48,.11,.88,0x21865a)
  b(0,.018,.012,1.16,.129,1.25,0x61bc3a)
  b(0,.025,.015,.68,.128,1.45,0x98d437)
  b(0,.094,.02,.96,.025,.71,0x389347)
  if(age<.79){
    for(let j=0;j<12;j++){
      const a=TAU*j/12,r=.71+age*.49,v=(1-age/.79)
      b(cos(a)*r,.014,sin(a)*r,.27*v,.043,.05,0xc5ffff,-a+1.57,0,0,1)
      if(age<.48&&j%2===1)b(cos(a)*r,.11+hop*(.36+.16*cos(j)),sin(a)*r,.063,.088,.058,0xe4ffff,0,a,0,1)
    }
  }
  m.frame(x,y+.009*wave+k*(.11+hop*.61),z,(i-1)*.29,k)
  const h=.63+.022*wave+.065*hop
  b(0,.29,0,.84,.45,.64,shade)
  b(0,.31,.17,.68,.43,.54,0xffefbc)
  b(0,h,.02,1.11,.463,.76,skin)
  b(0,h-.15,.28,.94,.151,.284,0xffedbd)
  const blink=!face&&sin(t*2.68+i*4)>.994
  for(const d of [-1,1]){
    b(.469*d,.176,-.093,.385,.275,.51,shade,0,-d*.31)
    b(.389*d,.19,.234,.139,.343,.213,skin,0,d*(hop*.9-.3))
    b(.329*d,.062,.385,.295,.127,.285,skin,.19*d)
    b(.364*d,h+.251,.052,.335,.344,.511,skin)
    if(face||blink){
      b(.353*d,h+.225,.299,.285,.195,.164,skin)
      b(.356*d,h+.254,.389,.173,.04,.033,ink)
      for(const side of [-1,1])b(.356*d+.09*side,h+.216,.389,.037,.064,.03,ink)
    }else{
      b(.353*d,h+.225,.302,.29,.296,.166,0xfffced)
      b(.32*d,h+.22,.397,.157,.201,.06,ink)
      b(.32*d-.029,h+.27,.433,.051,.055,.024,0xffffff,0,0,0,1)
    }
    b(.426*d,h-.021,.41,.134,.069,.049,i?0xff7c66:0xff3b65)
    if(close){
      b(.177*d,h+.027,.411,.049,.052,.049,ink)
      b(.563*d,h+.043,.137,.038,.079,.085,shade)
      b(.566*d,h-.052,.03,.038,.054,.063,shade)
    }
  }
  b(0,h-.012,.422,.319,face?.178:.046,.038,ink)
  if(face)b(0,h-.061,.448,.204,.055,.022,0xff6991)
  // Little flower, pond king's crown and a two-leaf sprout.
  if(i===1){
    b(0,h+.296,.03,.38,.113,.26,0xff9e10)
    for(let j=-1;j<=1;j++)b(j*.145,h+.383,.03,.091,j?.138:.221,.26,0xffdb33)
    b(0,h+.3,.172,.092,.092,.055,0xff5068,0,.785)
  }else if(i===0){
    for(let j=0;j<4;j++)b(.06+.091*cos(j*1.57),h+.32+.091*sin(j*1.57),.225,.105,.108,.155,0xfff8f1)
    b(.06,h+.32,.31,.109,.109,.083,0xffbc10)
  }else{
    for(const d of [-1,1])b(d*.115,h+.333,.07,.26,.09,.16,d===1?0x91e037:0x36ac54,0,d*.55)
  }
  if(face){
    const x=i===2?-.68:i===1?.877:.68,u=h+.408+age*.277
    b(x,u,0,.219,.16,.1,0xffef52,0,.22,0,1)
    b(x+.089,u+.22,0,.064,.4,.089,0xffed4c,0,0,0,1)
    b(x+.205,u+.348,0,.209,.097,.097,0xffeb27,0,-.26,0,1)
  }
}
export function rainbow(m,x,y,z,r){
  m.frame(x,y,z,0,r)
  const bands=[0xff667b,0xffa74d,0xffed61,0x79ef87,0x59d6ff,0x928aff,0xd788ff]
  for(let i=0;i<bands.length;i++){
    const outer=1-i*.024,inner=outer-.024
    const p=(j,k)=>[cos(j*Math.PI/36)*k,sin(j*Math.PI/36)*k,0]
    for(let j=0;j<36;j++)m.facet(p(j,inner),p(j,outer),p(j+1,outer),p(j+1,inner),bands[i],1)
  }
  if(r>10)for(const side of [-1,1]){
    for(let j=-2;j<=2;j++){
      const h=.14+.067*cos(j*1.72+side*.5)
      m.box(side*(.915+j*.075),0,.04,.102,h,.121,0xedfaff,0,0,0,2)
    }
  }
}
function lilies(m,x,z,t){
  const b=m.box.bind(m)
  for(const side of [-1,1]){
    m.frame(x+.704*side,.274+.009*sin(t*2+side),z+.664-.024*side,t*.072+side*.38,.69)
    b(0,0,0,.529,.057,.337,0x45b24b)
    b(0,.012,0,.328,.049,.52,0x9add42)
    for(let j=0;j<7;j++){
      const a=TAU*j/7,r=.114+.012*cos(t)
      b(sin(a)*r,.094,cos(a)*r,.093,.105,.155,j%2?0xff9bbe:0xffd3eb,-a,0,-.54)
    }
    b(0,.146,0,.143,.143,.142,0xffc21d)
    m.frame(x+side*1.092,.32,z-.163)
    for(let j=-1;j<=1;j++){
      const h=.486+.16*cos(j*4+side*.6)
      b(j*.071,h/2,0,.046,h,.061,0x5fa537,0,-j*.105)
      b(j*.104,h,0,.068,.14,.068,j?0xffb635:0xffe278,0,-j*.106)
    }
  }
  m.frame(x,.278,z)
  for(let j=0;j<14;j++){
    const f=Math.max(0,sin(t*3+j*2.43))
    if(f>0)b(cos(j*8.1)*.506,.003,j*.085+.5+.042*sin(t*2+j),f*.124,.011,.018,0xcdffff,0,0,0,1)
  }
}
export function pondLife(m,s,t,q,ratio){
  const {x,z}=pond
  if(!q&&s.island!==1&&Math.hypot(s.x-x,s.z-z)>21)return
  const done=q?.phase==='done'
  lilies(m,x,z,t)
  for(let i=0;i<3;i++){
    const age=q&&!done?q.pulse[i]:(t+(3-i)*(done?.36:1.44))%(done?1.82:4.32)
    frog(m,x+(i-1)*.756,.284,z+.106+(i===1?-.045:.022),i,t,age,!!q)
  }
  if(q){
    const fov=ratio<1?1.26:1.03
    const d=Math.max(2.53/ratio,1.7)/2/Math.tan(fov/2)
    if(done)rainbow(m,x,-.114,z-1.22,1.68)
    return camera(x,.55+d*.218,z+.106+d,0,.155,fov,ratio)
  }
}
