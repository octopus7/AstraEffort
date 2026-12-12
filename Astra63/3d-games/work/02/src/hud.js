import {dashTime,pulseTime,magSize,volleyTime,inLane,inBite,maxMultiplier,chainDuration,biteTime,sporeTime,rootTime} from './combat.js'
import {labelSpace} from './labels.js'
import {chargeTime} from './wisp.js'
const gold='#ffbf36',cyan='#5efaff',white='#f4f9ff',red='#ff415f',dark='#071223d9'
const scores=new Intl.NumberFormat('en-US')
export function drawHUD({ctx:c,run,width:w,height:h,touch,project,aimX,aimY,target,hurt,hint,effects,auto,danger,melee,area,trapped,incoming,pulseThreat,dashThreat,volley,gate}){
  const p=run.player,port=h>w,u=Math.max(.64,Math.min(w/1280,h/720)),cx=w/2,cy=h/2
  const narrow=touch&&!port&&w>=552&&w<650&&h<=520
  const smallRow=touch&&!port&&w<552&&h<=520
  const px=x=>x*u,edge=px(narrow?24:32)
  c.clearRect(0,0,w,h)
  function box(x,y,a,b,color){
    c.fillStyle=color;c.fillRect(x,y,a,b)
  }
  function text(msg,x,y,size,color=white,align='left',body=false){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
    c.font=(body?'600 ':'700 ')+px(size)+'px '+(body?'Raj':'Barlow')+', sans-serif'
    c.shadowColor=color.startsWith('#0')?'transparent':'#0009';c.shadowBlur=3;c.shadowOffsetY=1.5
    c.fillText(msg,x,y)
    c.shadowBlur=c.shadowOffsetY=0
  }
  function line(x,y,x2,y2,color,width){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function bevel(x,y,width,height,cut,color){
    c.fillStyle=color
    c.beginPath()
    c.moveTo(x+cut,y);c.lineTo(x+width,y);c.lineTo(x+width,y+height-cut)
    c.lineTo(x+width-cut,y+height);c.lineTo(x,y+height);c.lineTo(x,y+cut)
    c.closePath();c.fill()
  }
  function pip(x,y,a,b,skew,color){
    c.fillStyle=color
    c.beginPath();c.moveTo(x+skew,y);c.lineTo(x+a+skew,y)
    c.lineTo(x+a,y+b);c.lineTo(x,y+b);c.closePath();c.fill()
  }
  function burstMark(x,y,r,color){
    c.beginPath()
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,s=i%2?.36*r:r
      c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)
    }
    c.closePath();c.strokeStyle=color;c.lineWidth=px(2);c.stroke()
  }
  function circle(x,y,r,color,l){
    c.beginPath();c.arc(x,y,Math.max(.1,r),0,Math.PI*2)
    if(l){c.lineWidth=l;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function glow(x,y,r,color){
    const grad=c.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
    circle(x,y,r,grad)
  }
  const wide=narrow||!port&&w/u>965
  const radioEnd=run.index===0?2.8:run.index===2?1.5:3.6
  const slots=labelSpace(w,h,u,wide,port)
  const boss=run.enemies.find(e=>e.boss)
  const burst=effects.find(f=>f.kind==='score'&&f.count>1)
  const top=px(smallRow?16:28)
  const compact=narrow||w/u<565,scoreWidth=compact?88:wide?144:122
  const base=214+scoreWidth,chain=compact?131:wide?170:149
  const a=cx-px((base+chain+8)/2),y=wide?top:px(smallRow?83:103)
  const room=wide?a-edge-px(6):w*.59
  const full=wide&&room>=px(282)&&!boss&&h/u>=640
  if(burst&&full)slots.guard(edge+px(137),top+px(98),px(138),px(23))
  const raid=area||run.spores
  // On a short two-row display the boss gauge fits between the map
  // title and pause controls. A third row would cover the boss itself.
  const topBoss=boss&&smallRow&&w>=472
  const shortCore=port&&h<670&&boss&&area
  const sideAlert=boss&&(wide||topBoss)
  const slim=sideAlert&&w/u<1060
  const raidX=sideAlert?edge+px(slim?119:170):cx
  const raidY=px(shortCore?214:boss&&!sideAlert?gate?252:239:narrow&&!raid&&!boss?97:wide?109:smallRow?153:185)
  const overlap=boss?.kind==='x'&&incoming?.urgent
  const wispAlert=incoming&&!raid&&!danger&&!boss
  const meleeAlert=melee&&!raid&&!boss
  if(raid||wispAlert||overlap||meleeAlert)slots.guard(raidX,raidY,px(slim?121:174),px(26))
  if(!run.wait)slots.guard(aimX,aimY,px(24),px(24))
  function trail(s,tail,r,amber=false){
    const a=Math.atan2(s.y-tail.y,s.x-tail.x)
    const dx=Math.sin(a)*r,dy=-Math.cos(a)*r
    const g=c.createLinearGradient(tail.x,tail.y,s.x,s.y)
    g.addColorStop(0,amber?'#ff431000':'#dc107000')
    g.addColorStop(.64,amber?'#ff6615b8':'#ec0a67be')
    g.addColorStop(1,'#fff7b8')
    c.beginPath();c.moveTo(tail.x,tail.y);c.lineTo(s.x+dx,s.y+dy)
    c.lineTo(s.x-dx,s.y-dy);c.closePath();c.fillStyle=g;c.fill()
    for(const k of [-1,1])line(tail.x,tail.y,s.x+dx*k*.78,s.y+dy*k*.78,g,px(2))
    if(amber){
      const x=tail.x*.78+s.x*.22,y=tail.y*.78+s.y*.22
      line(x,y,s.x,s.y,'#ffef9a9a',r*.28)
    }
  }
  function brackets(s,r,eta,vertical=false){
    // Triangles above and below the queen's bolt leave its siblings clear.
    // At a screen edge replace the pair with an arrow towards the threat.
    const d=r*1.32+px(3+Math.min(.62,eta)*(vertical?7:14))
    const near=vertical&&Math.min(s.x,w-s.x)<px(11)
    const side=s.x<w/2?1:-1
    for(const k of [-1,1]){
      if(near&&k!==side)continue
      const x=near?(side===1?px(6):w-px(6)):s.x
      const ax=near?k:vertical?0:k,ay=vertical&&!near?k:0
      const a=near?0:d,b=a+px(10)
      c.beginPath();c.moveTo(x+ax*a,s.y+ay*a)
      c.lineTo(x+ax*b-ay*px(9),s.y+ay*b-ax*px(9))
      c.lineTo(x+ax*b+ay*px(9),s.y+ay*b+ax*px(9))
      c.closePath();c.strokeStyle='#3c0c24';c.lineWidth=px(3);c.stroke()
      c.fillStyle=eta<.25?white:gold;c.fill()
    }
  }
  // Only draw the segment in front of the marine. The dotted trace moves
  // towards the original aim point, including when the camera strafes.
  for(const {o,delay,eta} of incoming?.shots||[]){
    const at=t=>project(o.x+o.vx*t,o.y+o.vy*t,o.z+o.vz*t)
    const remain=o.flight-o.age,s=at(0),end=at(remain*.87)
    if(remain>.16){
      c.globalAlpha=eta===Infinity?.38:1
      c.setLineDash([px(7),px(6)])
      c.lineDashOffset=-run.time*px(49)
      line(s.x,s.y,end.x,end.y,'#610d4ac9',px(3.8))
      line(s.x,s.y,end.x,end.y,'#ff8ba5',px(1.8))
      c.setLineDash([]);c.lineDashOffset=0
      c.globalAlpha=1
    }
    const q=1-delay/chargeTime
    const r=Math.max(px(7),s.r*.26)*(.43+.57*q)
    if(delay){
      // The open rings collapse around the bolt as the claw tips rise.
      for(let j=0;j<3;j++){
        const a=run.time*4+j*2*Math.PI/3
        c.beginPath();c.arc(s.x,s.y,px(8)+(1-q)*s.r*.5+r,a,a+1.45)
        c.lineWidth=px(4);c.strokeStyle='#9b194e';c.stroke()
        c.lineWidth=px(2);c.strokeStyle='#ffedbb';c.stroke()
      }
    }else if(o.age>.001)trail(s,at(-Math.min(o.age,.34)),r)
    slots.guard(s.x,s.y,r*2,r*2)
    glow(s.x,s.y,r*3.6,'#ff0862')
    circle(s.x,s.y,r*1.3,'#6f0e47')
    circle(s.x,s.y,r*1.14,'#ff2369')
    circle(s.x,s.y,r*.86,'#ff9953')
    circle(s.x,s.y,r*.65,'#fffee4')
    circle(s.x-r*.21,s.y-r*.25,r*.36,white)
    if(eta<.62)brackets(s,r,eta)
  }
  const marks=run.enemies.map(e=>{
    const s=project(e.x,e.y,e.z)
    return {e,s,rad:s.r*e.size}
  })
  // Anchor the warning close to its own creature, even in a pack.
  const crest=({s,rad})=>s.y-Math.max(px(56),rad*.8)
  const focus=melee&&marks.find(m=>m.e===melee.foe)
  const icon=m=>slots.place(m.s.x,crest(m),px(22),px(22))
  const first=focus&&icon(focus)
  for(const m of marks){
    const {e,s,rad}=m
    const y=e.bite?crest(m)+px(25):s.y-rad*(e.boss?2.16:1.45)
    if(e.warn>0&&!e.air){
      const cleared=e.bite&&!inBite(p,e.bite)
      if(e.boss)continue
      const pos=m===focus?first:icon(m)
      const markY=pos?.y??y-px(27),markX=pos?.x??s.x
      if(Math.abs(markX-s.x)>px(8)||Math.abs(markY-y)>px(42)){
        line(s.x,y,markX,markY,dark,px(4.5))
        line(s.x,y,markX,markY,cleared?cyan:gold,px(2))
      }
      const remaining=e.warn/biteTime
      circle(markX,markY,px(20),dark,px(4))
      c.beginPath();c.arc(markX,markY,px(20),-.5*Math.PI,(2*remaining-.5)*Math.PI)
      c.lineWidth=px(3);c.strokeStyle=cleared?cyan:remaining>.29?gold:white;c.stroke()
      c.beginPath()
      c.moveTo(markX,markY-px(17));c.lineTo(markX+px(15),markY)
      c.lineTo(markX,markY+px(17));c.lineTo(markX-px(15),markY);c.closePath()
      c.fillStyle=cleared?'#034e5d':'#b31836';c.fill()
      c.lineWidth=px(2);c.strokeStyle=cleared?cyan:'#ffb366';c.stroke()
      if(cleared){
        c.beginPath();c.moveTo(markX-px(7),markY);c.lineTo(markX-px(2),markY+px(5));c.lineTo(markX+px(7),markY-px(6))
        c.lineWidth=px(3);c.strokeStyle=white;c.stroke()
      }else text('!',markX,markY-px(1),22,white,'center')
    }
    if(!e.boss){
      const l=Math.max(px(32),rad*.87)
      // Keep the current target and urgent warnings legible in a crowd.
      if(e!==target&&e.warn<=0&&marks.some(m=>m.e!==e&&
        Math.abs(s.x-m.s.x)<l*.5+m.rad*.8&&Math.abs(y-m.s.y)<m.rad*.7))continue
      const selected=target===e&&!e.boss&&e.warn<=0
      if(selected){
        c.beginPath()
        c.moveTo(s.x-px(8),y-px(15));c.lineTo(s.x,y-px(6));c.lineTo(s.x+px(8),y-px(15))
        c.closePath();c.fillStyle=gold;c.fill();c.strokeStyle='#1e1327';c.lineWidth=px(1.5);c.stroke()
      }
      pip(s.x-l/2-px(2),y-px(2),l+px(4),px(8),px(2),'#080f24df')
      pip(s.x-l/2,y,l*e.hp/e.full,px(4),px(1.5),e.warn>0||selected?gold:'#ff4772')
    }
  }
  // Two inward notches identify the source of the countdown. Keep the
  // centre open for the reticle and the world-space impact cross.
  if(focus){
    const {s,rad,e}=focus
    const rx=Math.max(px(31),rad*.63)+px(8*e.warn/biteTime),ry=px(12)
    c.beginPath()
    for(const k of [-1,1]){
      const x=s.x+k*rx
      c.moveTo(x+k*px(9),s.y-ry);c.lineTo(x,s.y);c.lineTo(x+k*px(9),s.y+ry)
    }
    c.strokeStyle='#371122';c.lineWidth=px(7);c.stroke()
    c.strokeStyle='#ff7449';c.lineWidth=px(4);c.stroke()
    c.strokeStyle='#ffe7ae';c.lineWidth=px(1.3);c.stroke()
  }
  let bracket
  for(const o of volley?.paths||[]){
    const s=project(o.x,o.y,o.z),r=Math.max(px(7),s.r*.234),hot=o===volley.threat
    slots.guard(s.x,s.y,2*r,2*r)
    const t=Math.min(o.age,.41)
    trail(s,project(o.x-o.vx*t,o.y-o.vy*t,o.z-o.vz*t),r*1.12,true)
    glow(s.x,s.y,r*3.8,'#ff691c')
    circle(s.x,s.y,r*1.36,'#5f1934')
    circle(s.x,s.y,r*1.23,hot?'#ff3b18':'#ff8414')
    circle(s.x,s.y,r*.98,hot?white:'#ffd247')
    circle(s.x,s.y,r*.73,hot?'#ff9820':'#fff9c9')
    circle(s.x-r*.1,s.y-r*.13,r*.46,white)
    if(hot)bracket={s,r}
  }
  if(bracket)brackets(bracket.s,bracket.r,volley.time,true)
  const awards=[],contacts=[]
  for(const f of effects){
    if(f.kind==='score'){
      if(f!==burst)awards.push(f)
      continue
    }
    if(f.kind==='contact'){contacts.push(f);continue}
    c.globalAlpha=Math.min(1,1.4*f.t/f.max)
    if(f.kind==='spark'){
      if(f.y<0)continue
      const a=project(f.x,f.y,f.z),b=project(f.x-f.vx*.048,f.y-f.vy*.048,f.z-f.vz*.048)
      line(a.x,a.y,b.x,b.y,f.color,Math.min(5,1.3+a.r*.027))
    }
  }
  // A confirmed shot stays at the end of its beam even after a kill
  // immediately acquires a different target. Pulse has its own feedback.
  for(const f of contacts){
    const {x,y}=project(f.x,f.y,f.z),life=f.t/f.max
    const inner=px(f.kill?5+4*(1-life):4),outer=inner+px(f.kill?12:7)
    c.globalAlpha=Math.min(1,life*2.4)
    if(f.kill){
      slots.guard(x,y,px(28),px(28))
      circle(x,y,px(21+11*(1-life)),'#ffd26d98',px(2))
      glow(x,y,px(22),gold)
    }
    c.beginPath()
    for(const k of [-1,1])for(const j of [-1,1]){
      c.moveTo(x+k*inner,y+j*inner);c.lineTo(x+k*outer,y+j*outer)
    }
    c.strokeStyle='#190e29e0';c.lineWidth=px(f.kill?8:5);c.stroke()
    c.strokeStyle=f.kill?gold:white;c.lineWidth=px(f.kill?4.5:2.6);c.stroke()
    circle(x,y,px(f.kill?4:2.5),white)
  }
  if(awards.length){
    if(touch){
      slots.guard(w*.16,h,w*.16,port?h*.16+w*.26:h*.19+Math.max(105,h*.24))
      slots.guard(w*.84,h,w*.16,port?h*.16+w*.34:h*.23+Math.max(76,h*.16)+Math.max(49,h*.10))
    }
    for(const {e,s,rad} of marks){
      slots.guard(s.x,s.y,rad*.83,rad*.82)
      if(!e.boss)slots.guard(s.x,s.y-rad*1.45,Math.max(px(18),rad*.48),px(14))
    }
    if(boss&&!topBoss)slots.guard(cx,px(wide?112:190),px(160),px(36))
    if(hint&&!raid)slots.guard(cx,px(port?227:180),px(180),px(26))
    else if(run.time<radioEnd)slots.guard(cx,px(wide?102:179),px(220),px(22))
    for(const f of awards){
      const multi=f.multi>1,amt='+'+scores.format(f.amount)
      const label=px(amt.length*11+15),badge=px(multi?33:0)
      const a=(label+badge)*.5,b=px(14)
      const prev=f.spot?.w===w&&f.spot.h===h?f.spot:null
      const rise=(1-f.t/f.max)*px(45)
      const s=prev||project(f.x,f.y,f.z)
      const spot=slots.place(s.x,s.y-rise,a,b)
      if(!spot)continue
      f.spot={w,h,x:spot.x,y:spot.y+rise}
      const x=spot.x-a,y=spot.y
      c.globalAlpha=Math.min(1,2*f.t/f.max)
      bevel(x+badge,y-b,label,b*2,px(4),'#070f26ed')
      text(amt,x+badge+label*.5,y-px(1),23,white,'center')
      if(multi){
        pip(x,y-b,px(35),b*2,px(4),f.multi===maxMultiplier?gold:cyan)
        text('x'+f.multi,x+px(17),y-px(1),21,'#091224','center')
      }
    }
  }
  c.globalAlpha=1
  if(hurt>0||p.hp<=25){
    const vignette=c.createRadialGradient(cx,cy,h*.25,cx,cy,w*.65)
    vignette.addColorStop(0,'#fc182700');vignette.addColorStop(1,'#ff1444')
    c.globalAlpha=Math.max(hurt,.18);box(0,0,w,h,vignette);c.globalAlpha=1
  }
  const strip=c.createLinearGradient(0,0,0,px(145))
  strip.addColorStop(0,'#020918c2');strip.addColorStop(1,'#02091300')
  box(0,0,w,px(145),strip)
  const lower=c.createLinearGradient(0,h,0,h-px(113))
  lower.addColorStop(0,'#02081ae6');lower.addColorStop(1,'#02091e00')
  box(0,h-px(113),w,px(113),lower)
  pip(edge,top+px(1),px(41),px(33),px(6),gold)
  text('0'+(run.index+1),edge+px(23),top+px(16),25,'#081324','center')
  text(run.mission.name.toUpperCase(),edge+px(57),top+px(15),narrow||topBoss?27:32)
  // A pulse result belongs to the score, not to a single moving creature.
  // Reuse the zone line on compact screens, out of the aiming corridor.
  if(!burst||full)text(run.mission.zone.toUpperCase(),edge+px(2),top+px(50),18,'#d7e8fd','left',true)
  if(burst){
    const x=edge,y=top+px(full?98:48),dy=px(full?21:12)
    const width=Math.min(room,px(full?274:221)),tag=px(full?96:56)
    const time=burst.t/burst.max
    const amount='+'+scores.format(burst.amount)
    c.globalAlpha=Math.min(1,burst.t*4.8)
    bevel(x,y-dy,width,dy*2,px(5),'#05152df7')
    pip(x,y-dy,tag,dy*2,px(5),time>.9?white:cyan)
    if(full)burstMark(x+px(19),y,px(10),'#071324')
    text('PULSE',x+px(full?63:28),y-px(.6),full?23:18,'#071324','center')
    text(burst.count+' KILLS',x+tag+px(full?11:5),y-px(.6),full?23:18,white)
    const size=full?27:room<px(195)&&amount.length>=7?16:19
    text(amount,x+width-px(full?12:5),y-px(.6),size,gold,'right')
    box(x+tag,y+dy-px(2),(width-tag-px(5))*time,px(2),cyan)
    c.globalAlpha=1
  }
  bevel(a,y,px(base),px(41),px(8),dark)
  text('WAVE  '+(run.wave+1)+' / '+run.mission.waves.length,a+px(16),y+px(19),20,gold)
  line(a+px(103),y+px(10),a+px(99),y+px(29),'#526179',px(1.4))
  const tx=a+px(124),ty=y+px(19)
  circle(tx,ty,px(7),white,px(1.6))
  circle(tx,ty,px(2.1),white)
  for(const k of [-1,1]){
    line(tx+k*px(6),ty,tx+k*px(11),ty,white,px(1.8))
    line(tx,ty+k*px(6),tx,ty+k*px(11),white,px(1.8))
  }
  text(run.kills+' / '+run.total,a+px(201),y+px(19),19,white,'right',true)
  line(a+px(215),y+px(10),a+px(211),y+px(29),'#526179',px(1.4))
  if(!compact)text('SCORE',a+px(226),y+px(19),wide?18:16,'#cfdef2')
  text(scores.format(run.score),a+px(base-14),y+px(18),wide?25:22,white,'right')
  box(a,y+px(40),px(base-8),px(2),'#a6bbceb3')
  box(a,y+px(40),px(base-8)*run.kills/run.total,px(2),gold)
  const x=a+px(base+8),max=run.multiplier===maxMultiplier,accent=max?gold:cyan
  const active=run.combo>0,badge=compact?43:53
  bevel(x,y,px(chain),px(41),px(8),max?'#341d10ef':dark)
  pip(x,y,px(badge),px(41),px(7),active?accent:'#345273')
  text('x'+run.multiplier,x+px(badge/2),y+px(18),compact?26:31,active?'#081426':white,'center')
  const offset=x+px(badge+7),len=px(chain-badge-21)
  text('STREAK',offset,y+px(15),compact?15:17,active?white:'#c6d5e9')
  text(run.streak,offset+len,y+px(15),21,active?accent:white,'right')
  box(offset,y+px(28),len,px(5),'#516079')
  if(active){
    box(offset,y+px(28),len*run.combo/chainDuration,px(5),run.combo<.74?'#ff8056':accent)
    for(let j=1;j<=2;j++)box(offset+len*j/3,y+px(28),px(1.6),px(5),dark)
  }
  if(boss){
    const bx=cx-px(160),by=topBoss?top:px(wide?79:shortCore?151:157),wild=boss.hp<boss.full*.5
    const short=shortCore||topBoss||wide&&h/u<650
    const warn=boss.warn>0,wall=run.sweep,safe=gate?.inside
    bevel(bx,by,px(320),px(wall?short?55:69:short?36:49),px(8),dark)
    text(boss.name.toUpperCase()+(wild?'  II':''),bx+px(14),by+px(short?12:17),short?18:20,white)
    const cue=volley?.label
    const brake=safe&&!gate.onTrack&&!overlap&&!danger&&!p.boost
    const label=wall?brake?'STOP':safe?'IN GAP':wall.x<p.x?'<< LEFT':'RIGHT >>':
      cue&&volley.threat?cue:warn?'VOLLEY  '+(Math.ceil(boss.warn*10)/10).toFixed(1)+'s':
      cue||(wild?'FRENZY':Math.ceil(100*boss.hp/boss.full)+'%')
    const topY=by+px(short?12:17)
    text(label,bx+px(wall?243:305),topY,short?18:19,safe&&!brake?'#59ffb8':wall||warn||cue?gold:wild?'#ff7e9c':white,'right')
    const barY=by+px(short?23:32)
    box(bx+px(14),barY,px(292),px(7),'#49304e')
    box(bx+px(14),barY,px(292)*boss.hp/boss.full,px(7),wild?'#ff8b46':'#fb477f')
    box(cx-px(1),barY,px(2),px(7),dark)
    if(wall){
      const urgent=!gate.onTrack&&gate.time<.48
      bevel(bx+px(252),topY-px(10),px(56),px(22),px(5),urgent?'#b51d41':'#28415d')
      text((Math.ceil(gate.time*10)/10).toFixed(1)+'s',bx+px(280),topY,short?17:19,white,'center',true)
      const bar=px(19),y=by+px(short?38:49),here=cx+p.x*bar,next=cx+gate.x*bar
      box(bx+px(14),y,px(292),px(9),'#b82952')
      box(cx+(wall.x-wall.half)*bar,y,wall.half*bar*2,px(9),'#44ffae')
      if(Math.abs(here-next)>px(11)){
        const col=gate.onTrack?cyan:gold
        line(here,y+px(4),next,y+px(4),'#181729a6',px(4))
        line(here,y+px(4),next,y+px(4),col,px(1.6))
        circle(next,y+px(4),px(7),dark)
        circle(next,y+px(4),px(4),col,px(2.4))
      }
      box(here-px(4.5),y-px(6),px(9),px(21),dark)
      box(here-px(2.5),y-px(4),px(5),px(17),white)
    }else if(warn)box(bx,by+px(short?33:46),px(311)*boss.warn/volleyTime,px(3),gold)
  }
  const msg=hint
  if(raid){
    const risk=area?trapped:inLane(p.x,raid)
    const left=raid.x>5.35||raid.x>=-5.35&&(p.x<raid.x||p.x===raid.x&&p.x>0)
    const call=area?risk?run.index===1&&p.pulse<=0?'PULSE / MOVE':p.dash<=0?'DASH OUT':'MOVE OUT':'CLEAR':
      risk?left?'<< MOVE LEFT':'MOVE RIGHT >>':'LANE CLEAR'
    const title=area?run.index===1?'RELAY LOCK':run.index===2?area.pack?'RAPTOR AMBUSH':'THORN ROOTS':
      run.index===3?'CORE STRIKE':'DECK STRIKE':'SPORE RAIN'
    const col=risk?'#ffbe51':'#70ffbc',bg=risk?'#b01b40':'#12614e'
    const width=px(slim?238:340),tab=px(slim?100:run.index===2?151:area?124:111)
    const x=raidX-width/2,y=raidY
    bevel(x,y-px(21),width,px(42),px(7),'#071124ee')
    pip(x,y-px(21),tab,px(42),px(7),bg)
    text(title,x+tab*.5+px(3),y-px(2),slim?18:21,white,'center')
    text(call,x+(width+tab-px(slim?38:50))/2,y-px(2),slim?18:22,col,'center')
    text((Math.ceil(raid.t*10)/10).toFixed(1)+'s',x+width-px(slim?9:16),y-px(2),slim?18:20,white,'right',true)
    box(x+px(7),y+px(18),(width-px(14))*raid.t/(area?rootTime:sporeTime),px(3),col)
  }else if(meleeAlert){
    const {foe,action}=melee,y=raidY,x=cx-px(164)
    const title=run.index?foe.name.toUpperCase():'DANGER'
    bevel(x,y-px(21),px(328),px(42),px(7),'#071124f5')
    pip(x,y-px(21),px(103),px(42),px(7),'#c41840')
    text(title,x+px(55),y-px(2),22,white,'center')
    text(action,x+px(184),y-px(2),21,gold,'center')
    if(melee.help&&melee.dash){
      bevel(x+px(253),y-px(14),px(62),px(26),px(4),gold)
      text(touch?'TAP':'SPACE',x+px(284),y-px(2),18,dark,'center')
    }else text((Math.ceil(foe.warn*10)/10).toFixed(1)+'s',x+px(312),y-px(2),20,white,'right',true)
    box(x+px(7),y+px(18),px(314)*foe.warn/biteTime,px(3),'#ff7449')
  }else if(overlap){
    const x=sideAlert?edge:cx-px(100),y=raidY-px(19)
    bevel(x,y,px(199),px(38),px(6),'#081325f5')
    pip(x,y,px(121),px(38),px(6),'#b41246')
    text('WISP FIRE',x+px(61),y+px(18),21,white,'center')
    text((Math.ceil(incoming.time*10)/10).toFixed(1)+'s',x+px(159),y+px(18),21,gold,'center',true)
    box(x+px(6),y+px(35),px(187)*Math.min(1,incoming.time/incoming.span),px(3),gold)
  }else if(wispAlert){
    const {time,span,urgent}=incoming
    const ink=urgent?'#ffcc73':'#67ffdb'
    bevel(cx-px(139),raidY-px(20),px(278),px(40),px(7),'#060f23f2')
    pip(cx-px(139),raidY-px(20),px(111),px(40),px(7),urgent?'#bb114a':'#075d60')
    text('WISP FIRE',cx-px(81),raidY-px(2),21,white,'center')
    text(urgent?incoming.crossing?'TURN BACK':'SIDESTEP':'PATH CLEAR',cx+px(urgent?32:57),raidY-px(2),22,ink,'center')
    if(urgent)text((Math.ceil(time*10)/10).toFixed(1)+'s',cx+px(125),raidY-px(2),20,white,'right',true)
    box(cx-px(132),raidY+px(17),px(264)*(urgent?Math.min(1,time/span):1),px(3),ink)
  }else if(msg&&run.index>=3){
    const txt=msg.toUpperCase(),l=px(Math.max(152,txt.length*9.4+30)),x=wide?edge:cx-l/2
    const top=wide?px(burst&&full?154:101):h-px(port?197:156)
    bevel(x,top,l,px(36),px(6),dark)
    text(txt,x+l/2,top+px(17),20,gold,'center')
  }else if(msg){
    const y=px(port?227:180)
    const l=px(Math.max(213,12.5*msg.length))
    box(cx-l/2,y-px(20),l,px(44),dark)
    text(msg.toUpperCase(),cx,y,25,gold,'center')
  }else if(run.time<radioEnd&&!boss&&!danger){
    const y=wide&&run.index===4?h-px(145):px(wide?102:smallRow?147:179)
    c.globalAlpha=Math.min(1,(radioEnd-run.time)*2)
    const l=Math.min(w-16,px(run.mission.radio.length*8.8+25))
    const bg=c.createLinearGradient(cx-l*.58,0,cx+l*.58,0)
    bg.addColorStop(0,'#08132400');bg.addColorStop(.14,'#081324c4')
    bg.addColorStop(.86,'#081324c4');bg.addColorStop(1,'#08132400')
    box(cx-l*.58,y-px(17),l*1.16,px(35),bg)
    text(run.mission.radio,cx,y,Math.min(20,(w-20)/u/run.mission.radio.length*2.12),white,'center',true)
    c.globalAlpha=1
  }
  if(!run.wait){
    const col=target?gold:white
    c.shadowBlur=3;c.shadowColor='#030811'
    for(const k of [-1,1]){
      line(aimX+k*px(9),aimY,aimX+k*px(19),aimY,col,px(2.7))
      line(aimX,aimY+k*px(9),aimX,aimY+k*px(19),col,px(2.7))
    }
    circle(aimX,aimY,px(2.2),col);c.shadowBlur=0
    if(auto&&target)circle(aimX,aimY,px(15),'#ffde967e',px(1))
  }
  const bottom=h-px(31),hp=wide?214:158,health=p.hp>30?cyan:red
  box(edge+px(3),bottom-px(42),px(24),px(8),health)
  box(edge+px(11),bottom-px(50),px(8),px(24),health)
  text(p.hp,edge+px(37),bottom-px(40),40)
  text('/ 100',edge+px(96),bottom-px(37),20,'#cfdef5')
  for(let i=0;i<10;i++){
    const x=edge+px(i*hp/10),len=px(hp/10-2.7)
    pip(x,bottom-px(11),len,px(11),px(3),'#414e66')
    if(p.hp>10*i)pip(x,bottom-px(11),len*Math.min(1,p.hp/10-i),px(11),px(3),health)
  }
  const ammo=wide?204:149
  text(p.reload>0?'RELOADING':'PULSE RIFLE',w-edge,bottom-px(38),19,p.reload>0?gold:white,'right')
  text(String(p.ammo).padStart(2,'0'),w-edge-px(97),bottom-px(41),40,p.ammo<6?gold:white,'right')
  for(let j=0;j<magSize;j++)pip(w-edge-px(ammo*(1-j/magSize)+1),bottom-px(11),px(ammo/magSize-1.5),px(11),px(3),j<(p.reload>0?magSize*(1-p.reload/1.18):p.ammo)?gold:'#515970')
  const yy=port?bottom-px(102):bottom-px(23)
  if(!touch)for(const [name,key,left,timer,length] of [['DASH','SPACE',-1,p.dash,dashTime],['PULSE','E',1,p.pulse,pulseTime]]){
    const alert=(left>0?pulseThreat:dashThreat)&&timer<=0
    const x=cx+px(left*78),ink=timer>0?'#97a4ba':alert?gold:cyan
    bevel(x-px(72),yy-px(23),px(144),px(44),px(7),alert?'#541524ed':dark)
    box(x-px(72),yy+px(21),px(137),px(2),'#404c60')
    box(x-px(72),yy+px(21),px(137)*(1-Math.max(timer,0)/length),px(2),alert?gold:cyan)
    if(left>0)burstMark(x-px(49),yy,px(12),ink)
    else for(const offset of [-56,-48]){
      line(x+px(offset),yy-px(9),x+px(offset+6),yy,ink,px(3.5))
      line(x+px(offset),yy+px(9),x+px(offset+6),yy,ink,px(3.5))
    }
    text(name,x-px(30),yy-px(2),19,timer>0?'#b4c1d5':white)
    if(timer>0)text(timer.toFixed(1)+'s',x+px(45),yy-px(1),17,white,'center',true)
    else{
      const ww=px(left>0?23:43)
      bevel(x+px(44)-ww/2,yy-px(13),ww,px(23),px(3),alert?gold:'#41516a')
      text(key,x+px(44),yy-px(2),15,alert?'#071324':white,'center')
    }
  }
  if(run.time<6&&!touch&&!run.wait&&!raid&&!danger&&wide&&p.dash<=0&&!(p.step&&run.shots)){
    c.globalAlpha=Math.min(1,(6-run.time)*2)
    const y=yy-px(48)
    bevel(cx-px(150),y-px(17),px(300),px(34),px(5),'#071324de')
    for(const [label,verb,x,gap,used] of [['WASD','Move',-140,47,p.step],['LMB','Fire',-48,36,!auto&&run.shots],['HOLD F','Auto-fire',25,55,auto&&run.shots]]){
      const ink=used?cyan:gold
      bevel(cx+px(x),y-px(11),px(gap-5),px(22),px(3),ink)
      text(label,cx+px(x+(gap-5)/2),y-px(1),16,'#071324','center')
      text(verb,cx+px(x+gap),y,16,used?cyan:white,'left',true)
    }
    c.globalAlpha=1
  }
}
