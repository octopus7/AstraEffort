import {camera} from './draw.js'
import {islands,sin,cos} from './game.js'
import {whale} from './whales.js'
import {frog} from './chorus.js'
import {fox} from './grove.js'
import {kite,star} from './kite.js'
import {traveler} from './actors.js'
import {chick} from './friends.js'

export const activities=['Cloudwhales','Frog Chorus','Blossom Fox','Star Kite']
export const places=['Telescope','Frog pond','Pink bud','Kite reel','Lanterns']
const count=n=>n.toString(2).replace(/0/g,'').length
export const capes=['Red Cape','Blue Cape']
export function files(roster){
  const reset=[]
  document.getElementById('files').innerHTML=roster.files.map((slot,i)=>{
    const s=slot.saved
    const stats=s?[s.found.size,s.taken.size,s.rings.size,s.sights+Number(s.verse===3)+Number(s.blooms===7)+Number(s.stars===31)]:[0,0,0,0]
    const counts=['gem','coin','hoop','diary'].map((symbol,j)=>
      '<span><em class="'+symbol+'" role="img" aria-label="'+['Crystals','Coins','Rings','Journal'][j]+'"></em>'+stats[j]+'/'+[3,30,8,4][j]+'</span>').join('')
    if(s)reset.push('<button id="reset'+i+'" data-reset="'+i+'" aria-label="Start over as '+capes[i]+'">Start Over</button>')
    return '<button id="pick'+i+'" class="postcard" data-pick="'+i+'"><i class="picture"><kbd>'+(i+1)+'</kbd></i>'+
      '<div><b>'+capes[i]+'</b><small>'+islands[s?.island||0].name+'</small><div class="inventory">'+counts+'</div>'+
      '<strong>'+(s?'Continue':'New Journey')+'</strong></div></button>'
  }).join('')+reset.join('')
}
export function entries(s){
  const progress=[s.sights,s.verse,count(s.blooms),count(s.stars)]
  const goal=[1,3,3,5],units=['sighting','verses','blooms','stars']
  let total=0
  document.getElementById('entries').innerHTML=activities.map((name,i)=>{
    const done=progress[i]===goal[i]
    total+=Number(done)
    const label=!i&&done?s.bells===15?'Ride again':s.bells?count(s.bells)+' / 4 bells':'Ride the calf':done?'Visit again':s.visit&&s.course===i?'On trail':progress[i]?'Continue':'Find trail'
    return '<button data-visit="'+i+'" class="postcard '+(done?'stamped':'')+'"><i class="picture"><kbd>'+(i+1)+'</kbd></i>'+
      '<div><small>'+islands[i].name+'</small><b>'+name+'</b>'+
      '<span>'+progress[i]+' / '+goal[i]+' '+units[i]+'</span><strong>'+label+'</strong></div></button>'
  }).join('')
  document.querySelector('#journal span').textContent=total+'/4'
  document.querySelector('#book p').hidden=total===4
  document.getElementById('invite').hidden=total!==4
}
// Compose each illustration in the space reserved by the page. The near-
// orthographic lens keeps the miniature animals centred even in the corners.
export function album(m,render,w,h,t,travelers){
  const cam=camera(0,15,24,0,0,.156,w/h)
  const unit=48/(h*cam.lens[1]),b=m.box.bind(m)
  for(let j=0;j<21;j++){
    const a=j*2.4
    m.frame(unit*w*.51*sin(a),15+unit*h*.514*cos(a),-2,0,.0011*unit*Math.min(w,h))
    b(0,0,0,137,17,39,0xb3ecff,0,0,0,1)
    b(17,11,0,71,33,34,0xd1f7ff,0,0,0,1)
    b(-29,7,0,53,23,40,0xc0f5ff,0,0,0,1)
  }
  for(const [i,slot] of document.querySelectorAll(travelers?'#files .picture':'#entries i').entries()){
    const r=slot.getBoundingClientRect()
    const x=(r.x+r.width*.5-w*.5)*unit,y=15+(h*.5-r.y-r.height*.5)*unit
    const W=r.width*unit,H=r.height*unit,k=Math.min(W,H*(i===1?.942:1.187))
    const z=-.44,far=1-z/24
    // Sky, pixel sun, clouds and a different low horizon for each postcard.
    m.frame(x*far,15+(y-15)*far,z,0,far)
    const sky=(travelers?[0xff9678,0x49c4ff]:[0x28b3fe,0x69d7d7,0xffabc0,0xffb14e])[i]
    const ground=(travelers?[0xffce71,0x9bfbff]:[0x9be8ff,0x46b58a,0xe76694,0xff8644])[i]
    b(0,0,0,W+.018,H+.018,.01,sky,0,0,0,1)
    for(let j=-1;j<=1;j++)b(W*(travelers?.336:.271),H*.202+j*k*.075,.015,k*(j?.173:.243),k*.076,.01,0xffeba0,0,0,0,1)
    for(let side of [-1,1]){
      const a=.361*side+.037*sin(t*.65+i)
      b(a*W,.074*H*side,.027,W*.195,.07*H,.01,0xfffae0,0,0,0,1)
      b(a*W,.074*H*side+H*.054,.028,W*.114,.058*H,.012,0xfffae0,0,0,0,1)
    }
    for(let j=-5;j<=5;j++){
      const high=(.074+.136*Math.abs(sin(j*1.82+i)))*H
      b(W*j/11,(high-H)/2,.046,W*.092,high,.016,ground,0,0,0,1)
    }
    const bob=.028*k*sin(2*t+i)
    if(travelers){
      // Small drifting outcrops frame the traveler's floating podium.
      for(const side of [-1,1]){
        const x=side*W*.401,y=-H*.194+.024*k*sin(1.5*t+side)
        const r=Math.min(.156*W,.217*H)
        for(let j=0;j<3;j++)b(x,y-r*j*.14,.081,r*(1-.244*j),r*.151,.023,[0x98da67,0xb3796e,0x845b77][j],0,0,0,1)
        b(x,y+r*.2,.09,r*.091,r*.31,.022,0x885740,0,0,0,1)
        for(let j=0;j<3;j++)b(x,y+r*(.31+.14*j),.115,r*(.57-.163*j),r*.16,.019,i?0x24a59a:0xf45361,0,0,0,1)
        b(x-side*r*.35,y-r*.46,.11,r*.098,r*.93,.058,0x94faff,0,0,0,1)
      }
      const s=travelers[i].saved
      const scale=Math.min(H*.359,W*(s?.rings.size===8?.213:s?.friends.length?.26:.32))
      const bottom=y-Math.min(H*.34,scale*1.26)
      const width=Math.min(3.21,W*.9/scale)
      m.frame(x,bottom,0,0,scale)
      b(0,-.17,0,width-.24,.22,1.1,i?0x256dd0:0xb3313c)
      b(0,-.054,0,width,.101,1.27,0xffda53)
      b(0,-.005,0,width-.44,.04,1.11,0xfff5cd)
      for(let j=-2;j<=2;j++)b(width*.188*j,-.176,.565,.128,.128,.04,0xffec8c,0,.785)
      traveler(m,x,bottom+.02*scale,0,Math.PI+(i?-.35:.35)+.165*sin(t*1.68+i),t,
        {...s,blue:!!i,taken:s?.taken||noCoins,ground:true,run:0,portrait:true,
          lift:s?null:.83+.28*sin(4.1*t+i*2),won:!!s?.gateOpen||s?.rings.size===8},scale)
      for(const f of s?.friends||[]){
        const d=f.bird.side
        chick(m,f.bird,t+.59*d,{x:x+1.21*scale*d,y:bottom+.704*scale,z:.21*scale,yaw:d*.41,age:4},scale*.86)
      }
    }else if(i===0){
      m.frame(x+.072*k,y+bob,0,.29,k*.066)
      whale(m,t,false,true)
    }else if(i===1){
      frog(m,x,y-k*.347,0,1,t,(t+.74)%2.7,true,k*.36)
    }else if(i===2){
      fox(m,{fox:{x:x-.113*k,y:y-.311*k,z:0,yaw:.34,side:1,born:0,hop:-4},run:0,elapsed:4},t,k*.305)
    }else{
      kite(m,[x,y+.114*k+bob,0],-.09,.088,t,k*.284,.18*sin(t*2),false)
      for(const side of [-1,1])star(m,x+side*.338*k,y+side*.144*k,0,0,k*.057,t)
    }
  }
  render(cam,[],m,t,'atlasBook')
  return cam
}
const noCoins=new Set()
