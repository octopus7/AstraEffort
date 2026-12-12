import {Mesh,renderer,camera,fitWings} from './draw.js'
import {streams,spray} from './streams.js'
import {shrineLights} from './relics.js'
import {companions,titleFlock} from './friends.js'
import {walkPath,trail} from './trail.js'
import {atlas} from './atlas.js'
import {album} from './journal.js'
import {lanternNight,lanternStand} from './night.js'
import {celebration} from './finale.js'
import {crossing,passing} from './whales.js'
import {ride,rescueView,calfTilt} from './ride.js'
import {shellShore,crossingView} from './turtles.js'
import {distantShip,deck} from './airship.js'
import {groveLife} from './grove.js'
import {festival,fieldKite} from './kite.js'
import {pondLife,rainbow} from './chorus.js'
import {sin,cos,clamp,wrap,islands,inside,obstacles,destination,gate,atSeal} from './game.js'
import {makeIsland,makePads,makeLookout,backdrop,clouds} from './scenery.js'
import {traveler,life,items,castleMotion,sails,slipstream} from './actors.js'
function ease(v){
  v=clamp(v,0,1)
  return v*v*(3-2*v)
}
export function world(canvas) {
  const {render}=renderer(canvas)
  const moving=new Mesh(8192)
  const made=[]
  const isle=i=>made[i]||(made[i]=makeIsland(i))
  const copy=(mesh,ox=0,oy=0,oz=0,size=1,unlit=false)=>({mesh,ox,oy,oz,size,unlit})
  const sky=copy(clouds(),0,0,0,1,true),far=copy(backdrop(),0,0,0,1,true)
  const castle=copy(isle(4),17.2,-.2,-37.2,1.055)
  castle.turn=-.255
  const title=[makeLookout(),castle,copy(isle(3),-28,-10,-53,.86),far,sky]
  let game,finish
  function prepare(reset=false) {
    if(reset){particles.length=0;shift=0;cameraHeight=1.44;zoom=1}
    game??=[...islands.map((s,i)=>copy(isle(i),s.x,s.y,s.z)),makePads(),far,sky]
  }
  let cameraHeight=1.44,shift=0,zoom=1
  const particles=[]
  function splash(s){
    for(let j=0;j<17;j++){
      const a=j*2.4+s.stride,h=.4+Math.random()*1.33
      const dx=cos(a),dz=sin(a)
      particles.push({x:s.x+dx*.165,y:s.y+.105,z:s.z+dz*.165,color:j%3?0xf4ffff:0x94efff,
        vx:dx*h-s.vx*.13,vz:dz*h-s.vz*.13,vy:1.28+Math.random()*1.67,
        k:.045+Math.random()*.057,t:0,water:true})
    }
  }
  function burst(x,y,z,color,count=19){
    for(let j=0;j<count;j++){
      const a=Math.random()*6.28,v=1.2+Math.random()*3.8
      particles.push({x,y,z,color:j%3?color:0xfffee4,vx:v*sin(a),vz:v*cos(a),vy:Math.random()*6.7+1,k:Math.random()*.113+.055,t:0})
    }
  }
  function paint(t,state,dt,quality=1,map=false,file=null,watch=null){
    const width=canvas.clientWidth,height=canvas.clientHeight,ratio=width/height
    const px=Math.min(devicePixelRatio,Math.sqrt(2400000/(width*height)),2)*quality
    const w=Math.ceil(width*px),h=Math.ceil(height*px)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    moving.count=0
    if(map==='trips')return album(moving,render,width,height,t,file)
    if(map==='book')return album(moving,render,width,height,t)
    if(map)return atlas(moving,state,isle,render,width,height,t)
    let cam,mode
    sky.ox=sin(t*.022)*5
    if(state?.won){
      finish??=celebration(isle,far,sky,render)
      return finish(moving,state,t,width,height,document.querySelector('#cover article').getBoundingClientRect())
    }
    if(!state){
      const portrait=ratio<1.05
      const compact=clamp((1.68-ratio)*1.2,0,1)
      const yaw=portrait?.022:0
      cam=camera(.095*sin(.22*t),2.22+.029*sin(.43*t),6.25,yaw,.032,.952,ratio)
      const scale=portrait?.72:1.055
      castle.ox=portrait?ratio*8.23:17.2-compact*5.5
      castle.oy=portrait?-3.55:-.2
      castle.size=scale
      moving.frame(castle.ox,castle.oy,castle.oz,castle.turn,scale)
      castleMotion(moving,t,file)
      for(const q of streams)if(q.island===4)spray(moving,q,t)
      moving.frame(-28,-10,-53-1.3*.86,0,.86)
      sails(moving,t)
      const compactTitle=!portrait&&height<=410&&width<706
      traveler(moving,portrait?-.62:compactTitle?.38:file?-.43:-.68,0,0,.54,t,file,portrait?.81:1.02)
      if(file)titleFlock(moving,file,t,portrait,compactTitle)
      life(moving,t,true)
      mode='title'+width+','+height
      render(cam,title,moving,t,mode,true)
    }else{
      prepare()
      const s=state,heading=s.yaw
      if(watch?.night)return lanternNight(moving,s,watch,ratio,render,isle,far)
      if(s.verse===3&&!watch?.chorus)rainbow(moving,0,-5.3,-33,28.2)
      if(watch){
        const t=watch.time
        if(watch.kite||watch.chorus||watch.ride||watch.turtle||watch.ship){
          moving.frame(0,3,-21);castleMotion(moving,t,s)
        }
        moving.frame(20,1.65,-.3);sails(moving,t)
        for(const q of streams)if(q.island===3){
          moving.frame(20,1.65,1);spray(moving,q,t)
        }
        if(watch.turtle||watch.ride||watch.ship){
          for(const q of streams)if(q.island!==3){
            const o=islands[q.island]
            moving.frame(o.x,o.y,o.z);spray(moving,q,t)
          }
          cam=watch.ship?deck(moving,s,watch,ratio):watch.turtle?crossingView(moving,s,watch.turtle,ratio):ride(moving,s,watch.ride,ratio)
        }else if(watch.chorus){
          moving.frame(0,.2,4);spray(moving,streams[0],t)
          cam=pondLife(moving,s,t,watch.chorus,ratio)
        }else cam=watch.kite?festival(moving,s,watch.kite,ratio):crossing(moving,s,t,watch.song,ratio)
        render(cam,game,moving,t,'game')
        return cam
      }
      const narrow=ratio<.95
      // Lift and widen the view over the arc, keeping the landing zone
      // visible above the glider. Ease back to the walking camera on approach.
      const phase=s.flight?s.flightTime/s.flight.duration:0
      const arc=sin(Math.PI*phase)**2
      const descent=Math.max(0,phase*2-1)*sin(Math.PI*phase)
      const c=cos(heading),f=sin(heading)
      // Open the view towards Crownspire over Windward Point. The last
      // stretch of the crossing blends back to a close view of the shrine.
      const vista=ease((s.z-3.65)/3.25)*ease((c-.52)/.42)*(1-ease((s.pitch-.36)/.23))
      const arrival=vista*ease((12.55-s.z)/5.65)
      // Look down the first coin trail from above the trees. Blend into
      // the regular view before takeoff or when turning toward a side path.
      const runway=s.island===0&&!s.flight?vista*ease((s.z-19.05)/6.75)*ease((31.4-s.z)/3.5)*
        ease((5-Math.abs(s.x))/2.8)*ease((c-.59)/.34):0
      // Swing outside the arch while looking across Sunwell. The path
      // stays in front of the traveler as the nearest pillar moves aside.
      const side=s.island===1?ease((Math.abs(f)-.58)/.4)*ease((s.pitch-.39)/.27)*ease((4.3-Math.abs(s.x))/3.7):0
      const shoulder=-f*side*(narrow?2.1:2.7)
      // Reserve more headroom when the objective sits below the counters.
      const header=height<=550?(width>=740?70:112):width<=1160?146:85
      const extra=clamp(header/height-(narrow?.175:.12),0,.15)
      const boom=s.pitch-vista*(Math.min(.169,.706*(s.pitch-.015))+.06*ease((s.pitch-.255)/.115))
      // Make space below the quest on short screens as the crest comes
      // into view. Fade out with distance and when the player looks away.
      const court=ease((12.5-Math.hypot(s.x,s.z-gate.z))/5.8)*ease((.54-s.pitch)/.26)*ease((c-.18)/.52)
      const seal=s.found.size<3?ease((6.5-Math.hypot(s.x,s.z-gate.z))/4.74)*ease((c-.22)/.5)*ease((.65-s.pitch)/.29):0
      const pitch=boom+runway*.159+vista*(.102*arc-.66*extra)-(.046+.53*extra)*arrival-court*clamp((height<=550?92:152)/height-.158,0,.097)
      const ringView=narrow&&s.flight?.open?arc*clamp((.65-ratio)*5,0,1):0
      const foxView=s.fox?clamp((.68-ratio)*1.14,0,.275)*ease((s.elapsed-s.fox.born)*2.6):0
      const fov=(narrow?1.17:1.003)+.144*runway+foxView+.112*arc+vista*(.15-.022*arc+1.45*extra)+.108*ringView+.105*arrival+.19*side+.107*seal
      let distance=(narrow?6.15:6.25)+1.24*arc+.88*arrival+3*seal+.98*runway
      const cp=cos(boom),sp=sin(boom)
      const target=s.y+1.84+(s.flight?.035*s.vy:0)
      const follow=s.flight?16:s.ground?16:7
      cameraHeight+=(target-cameraHeight)*(1-Math.exp(-dt*follow))
      if(Math.abs(target-cameraHeight)>3.6||s.rescue)cameraHeight=target
      // Limit the zoom so the player and their footing remain visible.
      for(let d=.32;d<=distance;d+=.16){
        const x=s.x-f*d*cp,z=s.z+c*d*cp
        if(obstacles.some(o=>inside(x,z,o,o.h>4?.96:.37)&&cameraHeight+d*sp<o.y+.35)){
          distance=Math.max(d-.25,5.17);break
        }
      }
      shift=shift===0?distance:Math.min(distance,shift+dt*(s.flight?8:4.5+10*seal))
      const lift=arc*2.2+1.45*descent+(.53+.73*arc)*vista+.95*arrival+3.11*runway
      const bank=(s.flight?.shift||0)*(narrow?.16:.68)-(s.flight?.side||0)*.48*ringView*(1-Math.abs(s.flight?.bank||0))
      cam=camera(s.x-f*shift*cp-c*(bank+shoulder),cameraHeight+shift*sp+lift,s.z+c*shift*cp-f*(bank+shoulder),
        heading+Math.atan2(shoulder,shift*cp+2.2),pitch-.142*side,fov,ratio)
      const hands=s.call?.hands
      if(hands){
        const h=1-hands,d=4.21
        const width=Math.max(.461,.489/ratio)
        cam=camera(cam.eye[0]*h+(s.x-d*f)*hands,cam.eye[1]*h+(s.y+1.27+d*.105)*hands,
          cam.eye[2]*h+(s.z+d*c)*hands,heading+(cam.yaw-heading)*h,cam.pitch*h+.105*hands,
          fov*h+2*Math.atan(width)*hands,ratio)
        cam.fill=hands
      }
      // From the elevated opening, the treetops already frame the screen.
      // Keep the local cutout around the traveler but leave the edges solid.
      if(!s.flight)cam.focus=[s.x,s.y,s.z,hands?1:1-.84*runway]
      moving.frame(0,3,-21);castleMotion(moving,t,s)
      passing(moving,s,t,cam)
      distantShip(moving,s,t,cam)
      fieldKite(moving,s,t)
      lanternStand(moving,s,t)
      pondLife(moving,s,t)
      shrineLights(moving,s,t)
      moving.frame(20,1.65,1-1.3);sails(moving,t)
      for(const q of streams){
        const o=islands[q.island]
        moving.frame(o.x,o.y,o.z)
        spray(moving,q,t)
      }
      moving.background=moving.count/20
      const r=s.rescue
      const petals=groveLife(moving,s,t)
      const guide=r||s.flight||atSeal(s)&&!s.returnPad&&!s.follow?null:destination(s)
      if(guide&&(s.visit||guide.coin!=null||guide.to!=null||guide===gate)){
        cam.path=walkPath(s,guide)
        if(!petals&&cam.path&&(s.island!==0||s.course!=null||s.windRoute||s.follow||s.lookPad||guide.to===1&&!s.found.size))cam.pathLength=trail(moving,s,cam.path,t)
      }
      items(moving,s,t,guide)
      if(hands||r)moving.background=moving.count/5
      if(r){
        cam=rescueView(moving,s,cam,ratio)
        cam.focus=[s.x,s.y,s.z,1+.988*(1-ease((r.q-.11)/.36))]
      }
      companions(moving,s,t)
      shellShore(moving,s,t,cam)
      life(moving,t,false)
      if(s.flight&&s.glide)slipstream(moving,s,t)
      const first=moving.count
      const rider=r&&!s.glide&&r.q<.5?{...s,ground:!r.q&&r.time>.26,ride:!r.q,tilt:calfTilt(r),portrait:true,lift:r.spin?.98:.37+.26*sin(r.time*6)}:s
      const face=hands?s.face+wrap(s.yaw+Math.PI-s.face)*hands:s.face
      traveler(moving,s.x,s.y+.058,s.z,face,t,hands?{...s,hands,portrait:true}:rider)
      // Track the outward sweep immediately, then ease back as the wings fold.
      zoom=narrow&&(s.glide||zoom<.999)?fitWings(cam,moving,first,1-(1-zoom)*Math.exp(-dt*7)):1
      moving.frame()
      for(let j=particles.length-1;j>=0;j--){
        const p=particles[j];p.t+=dt
        if(p.t>(p.water?.42:.9)){particles.splice(j,1);continue}
        p.vy-=dt*11;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz
        // Flight sparkles pass the camera during descent. Let them dwindle
        // before the near plane can magnify them into full-screen blocks.
        const depth=(p.x-cam.eye[0])*cam.look[0]+(p.y-cam.eye[1])*cam.look[1]+(p.z-cam.eye[2])*cam.look[2]
        if(depth<.48)continue
        const w=p.k*(1.05-p.t*(p.water?2.29:1))*Math.min(1,(depth-.48)*.34)
        moving.box(p.x,p.y,p.z,w,w*1.6,w,p.color,p.t*8,p.t*5,0,1)
      }
      mode='game';render(cam,game,moving,t,mode)
    }
    return cam
  }
  return {paint,prepare,burst,splash}
}
