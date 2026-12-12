import * as T from 'three'
import {Parts,group,canvas,rng,gradientTexture} from './geometry.js'
import {clamp,volleySpacing,volleyTime} from './combat.js'
import {floor} from './surface.js'
import {organic} from './organic.js'

const sides=[-1,1],pink='+#ff4584',hot='+#ff94ab'
// Project the same branching trunks onto the opaque membrane and the
// existing translucent capillary layer. A dark lip remains after shutdown.
function vessels(c,lit){
  const r=rng(742)
  c.save();c.translate(512,33);c.scale(25.6,25.6)
  c.lineJoin=c.lineCap='round'
  function arc(k,z,flip){
    const x=2.26+r()*2.73,t=r()*2.1-1
    c.save();c.translate(0,z);c.scale(k,flip)
    const fork=new Path2D()
    fork.moveTo(12,1);fork.bezierCurveTo(8.7,4.31,x+2,-1.66,x,t)
    const end=new Path2D()
    end.moveTo(x+.12,t-.081);end.bezierCurveTo(x-1.04,t+.72,x+.57,t+1.75,x-2,t+3.1)
    const filaments=new Path2D()
    filaments.moveTo(x-1.95,t+3.06)
    filaments.quadraticCurveTo(x-2.82,t+3.37,x-2.7,t+4.86)
    filaments.moveTo(x-2,t+3.1);filaments.quadraticCurveTo(x-2.61,t+3.64,x-3.85,t+3.31)
    filaments.moveTo(x-.51,t+1.85);filaments.bezierCurveTo(x+.8,t+1.67,x+.86,t+2.6,x+3.28,t+2.43)
    const spur=new Path2D()
    spur.moveTo(x+.18,t-.11);spur.bezierCurveTo(x-.87,t+.54,x-1.22,t-.54,x-1.9,t-.68)
    spur.quadraticCurveTo(x-2.86,t-.79,x-3.2,t-2.13)
    function draw(path,w){
      if(lit){
        for(const [d,ink] of [[1.9,'#fc1a643b'],[.47,'#f61066dc'],[.108,'#ffafd7']]){
          c.lineWidth=w*d;c.strokeStyle=ink;c.stroke(path)
        }
      }else{
        for(const [d,ink,off] of [[1.6,'#140c275e',.16],[1.19,'#1d0b29',0],[.86,'#76204b',0],[.17,'#ef82b5',-.3]]){
          c.translate(0,off*w);c.lineWidth=w*d;c.strokeStyle=ink;c.stroke(path);c.translate(0,-off*w)
        }
      }
    }
    const w=.26+.108*r()
    draw(filaments,.059);draw(spur,.095);draw(end,w*.54);draw(fork,w);c.restore()
  }
  for(const k of sides)for(let i=0;i<8;i++)arc(k,i*7.6+2.1*k,i%2?-1:1)
  c.restore()
}

// Scutes on a membrane. Keep the centre cool so the hot danger marks stand out.
function tissue(scene){
  const r=rng(717),w=1024,h=1536
  const skin=canvas(w,h,c=>{
    c.fillStyle='#2b2344';c.fillRect(0,0,w,h)
    for(let j=-1;j<39;j++)for(let i=-1;i<17;i++){
      const x=(i+(j&1)*.5)*69+9*r(),y=j*42+7*r(),f=.79+r()*.25
      c.save();c.translate(x,y);c.scale(f,f);c.rotate((r()-.5)*.37)
      c.beginPath();c.moveTo(-32,-4)
      c.bezierCurveTo(-26,-25,-1,-33,28,-16)
      c.quadraticCurveTo(48,2,4,27)
      c.bezierCurveTo(-4,32,-32,9,-32,-4)
      const g=c.createLinearGradient(-10,-21,6,27)
      g.addColorStop(0,'#684569');g.addColorStop(.14,'#544267')
      g.addColorStop(.8,r()<.53?'#45395d':'#37335b');g.addColorStop(1,'#31274f')
      c.fillStyle=g;c.fill()
      c.strokeStyle='#1a102cd4';c.lineWidth=3.8;c.stroke()
      c.strokeStyle='#b5779c99';c.lineWidth=1.4;c.stroke()
      // Long curved fibres fuse at the heel of each scute. Keep the old
      // seed sequence for the vascular network on the layer above it.
      c.clip()
      const tilt=8*Math.sin(j*13+i*6)
      for(let k=-8;k<=8;k++){
        const a=k*4.4
        const strand=new Path2D()
        strand.moveTo(a*1.38,-32)
        strand.bezierCurveTo(a+tilt-21,-5,a+tilt+12,17,a*.33+4,32)
        c.strokeStyle='#1b0f2f73';c.lineWidth=2.6;c.stroke(strand)
        c.translate(-.96,0)
        c.strokeStyle=k%3?'#ea99c13f':'#d0aaf06d';c.lineWidth=.92;c.stroke(strand)
        c.translate(.96,0)
      }
      c.beginPath();c.moveTo(-27,-7);c.quadraticCurveTo(-18,-26,6,-20)
      c.strokeStyle='#edcee994';c.lineWidth=1.5;c.stroke()
      c.restore()
    }
    for(let i=0;i<6500;i++){
      c.fillStyle=i%2?'#1e113951':'#ff86ca2b'
      c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)
    }
    vessels(c,false)
  })
  const capillaries=canvas(w,h,c=>{
    c.lineCap=c.lineJoin='round'
    function vein(x,y,a,len,width,forks){
      let prev=a
      for(let i=0;i<7;i++){
        const next=a+(r()-.5)*1.16,d=len/7
        const X=x+d*Math.cos(next),Y=y+d*Math.sin(next)
        c.beginPath();c.moveTo(x,y)
        c.quadraticCurveTo(x+.52*d*Math.cos(prev),y+.52*d*Math.sin(prev),X,Y)
        const t=width*(1-i/7)
        for(const [size,col] of [[4,'#e8106621'],[1.6,'#e7166970'],[.65,'#ff589a'],[.2,'#ffbad0']]){
          c.lineWidth=size*t;c.strokeStyle=col;c.stroke()
        }
        if(forks&&(i===1||i===3))vein(X,Y,next+(i===1?1:-1)*.92,len*.49,t*.73,forks-1)
        x=X;y=Y;prev=next
      }
    }
    for(const k of sides)for(let i=0;i<15;i++)
      vein(w*.5+k*321,i*112+41*r(),(k===1?Math.PI:0)+(r()-.5)*1.65,170+r()*192,8+5*r(),2)
    vessels(c,true)
  })
  skin.anisotropy=capillaries.anisotropy=4
  const membrane=floor(scene,skin,40,60,-.01,-17,.84,.085)
  const veins=new T.Mesh(membrane.geometry,new T.MeshBasicMaterial({map:capillaries,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  // Pressurised waves travel in from the walls, carried by the same
  // branches as the base glow. Their opacity fades out with the queen.
  veins.material.customProgramCacheKey=()=>'capillaries'
  veins.material.onBeforeCompile=s=>{
    s.uniforms.pulse=scene.userData.pulse
    s.uniforms.zone=scene.userData.lighting.uniforms.zone
    s.fragmentShader='uniform float pulse;uniform vec4 zone;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 vessels=(vMapUv-.5)*vec2(40.,60.);
      float beat=.5+.5*sin(pulse+abs(vessels.x)*1.83+vessels.y*.84);
      float crest=beat*beat*beat*beat;
      outgoingLight*=vec3(.56,.38,.62)+vec3(1.41,1.37,1.05)*crest;
      outgoingLight+=vec3(.68,.33,.47)*crest*smoothstep(.52,.85,diffuseColor.r);
      if(zone.w>0.){
        float d=distance(vec2(vessels.x,-vessels.y-17.),zone.xy);
        diffuseColor.a*=1.-.96*zone.w*(1.-smoothstep(zone.z+.032,zone.z+.57,d));
      }
      #include <opaque_fragment>`)
  }
  veins.rotation.copy(membrane.rotation);veins.position.set(0,.006,-17)
  scene.add(veins)
  return veins.material
}

function eye(scene){
  const socket=group(scene,5.6,7.12,-36),p=new Parts(socket)
  p.rock(0x31172f,0,-2.7,-5,25,24,11)
  for(const k of sides)for(let j=0;j<9;j++){
    const x=k*(.75+j*1.25),h=14-j*1.44
    p.fang(j%2?0x611e47:0x361a43,[x,0,-3],[x*1.43,h+1.6,-6],2.85)
    p.rock(0x562041,x,-3,-2,3.9,11-j*.6,4)
    p.fang(0xb0465d,[x,-3,-.1],[x*1.6,-7.4,-.2],1.32)
  }
  p.ball(0x140e26,0,0,-.74,16,8.4,4)
  for(const k of sides){
    for(let i=0;i<16;i++){
      const x=i-7.5,y=k*(3.77-.046*x*x)
      p.rock(i%3?0x652345:0x852950,x,y,.2,2.1,1.65,1.96,0,.11,-k*x*.11)
      p.fang(0xe08685,[x,y,.98],[x*.96,y*.71,1.62],.48)
      p.fang(pink,[x,y*1.18,.1],[x*1.14,y*1.78,-.15],.24)
    }
  }
  p.finish(false)
  const u={phase:{value:0},look:{value:0},charge:{value:0}}
  const iris=new T.Mesh(new T.SphereGeometry(.5,48,28),new T.ShaderMaterial({
    uniforms:u,vertexShader:`varying vec3 n;
    void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;
    uniform float phase,look,charge;
    void main(){
      vec2 p=n.xy*vec2(1.97,1.);
      p.x-=look;
      float a=atan(p.y,p.x),r=length(p);
      float ray=sin(a*31.+sin(a*12.+r*4.)*2.)+sin(a*82.+sin(4.*r+phase)*.71)*.54;
      float glow=1.-smoothstep(.36,1.29,r+.093*ray);
      vec3 col=mix(vec3(.32,.006,.07),vec3(1.,.117,.018),glow);
      col+=vec3(.69,.43,.046)*glow*(.75+.28*ray+charge*.7);
      col*=.28+.72*smoothstep(.16,.61,n.z);
      float slit=abs(p.x)+.39*p.y*p.y-(.244+.023*sin(phase)-charge*.057);
      col=mix(vec3(.034,.003,.046),col,smoothstep(-.005,.026,slit));
      col+=vec3(1.,.84,.54)*(1.-smoothstep(.006,.08,abs(slit-.044)));
      col+=vec3(1.,.97,.88)*(1.-smoothstep(.12,.16,length(p-vec2(-.22,.32))));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
  iris.position.z=.94;socket.add(iris)
  const halo=new T.Sprite(new T.SpriteMaterial({map:gradientTexture([[0,'#ff8c3bc9'],[.5,'#ff42195d'],[1,'#ff0a1800']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  halo.position.z=3.1;socket.add(halo)
  return (t,sight,energy,charge)=>{
    const blink=Math.min(1,Math.abs((t+1.2)%5.2-2.6)*6)
    const open=energy*(.035+.965*blink)
    u.phase.value=t*2;u.look.value=.061*sight+.11*Math.sin(t*2.1)
    u.charge.value=charge
    iris.scale.set(13.5,Math.max(.008,6.33*open),3.35)
    halo.scale.set(22,13*open,1);halo.material.opacity=(.15+.39*charge)*open
    iris.visible=halo.visible=energy>0
  }
}

function carapace(scene){
  const p=new Parts(scene),r=rng(345)
  p.materials=organic(scene,false)
  for(const k of sides)for(let j=0;j<10;j++){
    const z=9-j*5.54,x=k*(15+.85*r()),h=7.4+r()*4.7
    p.rock(0x251a40,x,-.54,z,10,5.9,10)
    p.rock(0x532044,x+k*3,2,z,8,h,8)
    for(let i=0;i<5;i++){
      const a=i*.31,b=a+.31
      const point=t=>[x+k*(Math.cos(t)*8-8),1+h*Math.sin(t),z-3*t]
      const start=point(a),end=point(b),width=2.46-.33*i
      p.pipe(0x451d44,start,end,width)
      p.rock(0x67274f,...start,width*1.22,width*1.26,width*1.26,0,r(),k*a)
      p.fang(0xba5d70,start,[start[0]-k*2,start[1]-.86,start[2]-.35],width*.65)
      p.pipe(pink,[start[0],start[1],start[2]+width*.51],[end[0],end[1],end[2]+width*.46],.135)
      if(i===4)p.fang(0xe59288,end,[end[0]-k*3.4,end[1]-.84,end[2]-1.5],1.14)
    }
    for(let i=0;i<3;i++){
      const xx=k*(11.4+1.4*r()),zz=z+i*1.52-2.18,H=1.2+2.3*r()
      p.rock(0x291d43,xx,.28,zz,2.18,1.31,2.13)
      p.pod(i===1?hot:pink,xx,H*.46,zz,1.27,H,1.22,.12,.12+i*.57+j*2.39,k*.09)
      for(const s of sides)p.fang(0x733050,[xx,.55,zz+s*.53],[xx-.62*k,H*.86,zz+s*.5],.76)
      p.fang(0x412045,[xx,.14,zz],[xx-.91*k,H*.64,zz],1.18)
    }
    for(let i=0;i<6;i++){
      const H=.25+r()*.76
      p.rock(i%2?0x4c2b51:0x281837,k*(10.12+r()*1.4),0,z+r()*6,2*H,H,2.5*H,0,r(),0)
    }
  }
  p.finish(false)
}

// Draw along each horizontal velocity, through the exact point saved when the
// queen starts charging. Depth testing keeps the signs behind the marine.
function volley(scene){
  const tape=canvas(96,768,(c,w,h)=>{
    const glow=c.createLinearGradient(0,0,w,0)
    for(const [at,col] of [[0,'#2d081c00'],[.22,'#210917b2'],[.34,'#64111fea'],[.434,'#ff6a09'],[.475,'#fff4a0'],[.525,'#fff4a0'],[.566,'#ff6a09'],[.66,'#64111fea'],[.78,'#210917b2'],[1,'#2d081c00']])glow.addColorStop(at,col)
    c.fillStyle=glow;c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      const y=102+i*116
      c.beginPath();c.moveTo(21,y);c.lineTo(48,y+24);c.lineTo(75,y)
      c.lineWidth=17;c.strokeStyle='#400e24';c.stroke()
      c.lineWidth=9;c.strokeStyle='#ffea7a';c.stroke()
    }
  })
  const mat=new T.MeshBasicMaterial({map:tape,fog:false,transparent:true,depthWrite:false})
  const geo=new T.PlaneGeometry(1.02,1).rotateX(-Math.PI/2).translate(0,0,.5)
  const lines=[]
  let n=0
  function path(x,z,dx,dz,length,w,live){
    let m=lines[n++]
    if(!m){
      m=new T.Mesh(lines.length?geo.clone():geo,lines.length?mat.clone():mat)
      m.renderOrder=1;scene.add(m);lines.push(m)
    }
    m.material.opacity=live?.89:1
    m.visible=true
    m.position.set(x,.061,z)
    m.rotation.y=Math.atan2(dx,dz)
    m.scale.set(w,1,length)
    // Crop the spent part of a path so that the chevrons keep their
    // spacing all the way to the marine, even as a new volley charges.
    const uv=m.geometry.attributes.uv,v=live?Math.min(1,length/14):1
    if(uv.getY(0)!==v){uv.setY(0,v);uv.setY(1,v);uv.needsUpdate=true}
  }
  return (q,run)=>{
    n=0
    if(q?.lock&&q.warn>0)for(let i=-1;i<=1;i++){
      const dx=q.lock.x+i*volleySpacing-q.x,dz=q.lock.z-q.z
      path(q.x,q.z,dx,dz,Math.hypot(dx,dz)+2.25,1.06+.15*Math.sin(q.warn*21),false)
    }
    for(const o of run.orbs)if(o.queen){
      const t=(run.player.z+1.15-o.z)/o.vz
      if(t>0)path(o.x,o.z,o.vx,o.vz,Math.hypot(o.vx,o.vz)*t,.89,true)
    }
    for(let i=n;i<lines.length;i++)lines[i].visible=false
  }
}

export function hive(scene){
  const phase=scene.userData.pulse={value:0}
  const veins=tissue(scene),gaze=eye(scene),paths=volley(scene)
  carapace(scene)
  let shutdown,last=0
  return run=>{
    const q=run.enemies.find(e=>e.kind==='q')
    const t=run.time
    if(run.wave&&!q)shutdown??=t
    const alive=shutdown==null?1:clamp(1-(t-shutdown)*1.36,0,1)
    const charging=q?.warn>0?1-q.warn/volleyTime:0
    phase.value+=Math.max(0,t-last)*(q&&q.hp<q.full*.5?9:4)
    last=t
    const beat=Math.sin(phase.value)
    veins.opacity=alive*(.49+.19*beat+.16*charging)
    scene.userData.glow=alive*(.78+.19*beat+.11*charging)
    gaze(t,run.player.x,alive,charging)
    paths(q,run)
  }
}
