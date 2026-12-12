import {WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, PlaneGeometry, SphereGeometry, Mesh, Vector2, Vector3, Vector4, ShaderMaterial, WebGLRenderTarget, Data3DTexture, DataTexture, TextureLoader, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, AdditiveBlending, BackSide, BufferGeometry, Float32BufferAttribute} from 'three'
import {lamps,flares,random,PI,walls,steam} from './mesh.js'
import {town} from './town.js'
import {foundry} from './iron.js'
import {tracks} from './tracks.js'
import {drains} from './street.js'
import {orchard} from './blossom.js'
import {trainAt,ferryAt} from './rail.js'
import {nightBoat} from './ferry.js'
import {skyFlowers} from './hanabi.js'
import {windowCat} from './window-cat.js'
import {noodleBar} from './noodle-bar.js'
import {brew} from './coffee.js'
import {arcadeScreens} from './arcade.js'
import {labels} from './drinks.js'
import {dispenser} from './soda.js'
import {tabby} from './tabby.js'
import {passerby} from './fox.js'
import {carp} from './carp.js'
import {pond} from './pond.js'
import {ornaments} from './bells.js'
import {rainAt,shadeGLSL} from './weather.js'
import {rainfall} from './awning.js'
import {dew} from './florist.js'
import {ferris} from './wheel.js'
import {boardwalk} from './boardwalk.js'
import {musicBoxes} from './music-boxes.js'
import {nightMarket} from './market.js'
import * as shader from './world.glsl.js'

function illumination(){
  const nx=128,ny=40,nz=128,field=new Uint8Array(nx*ny*nz*4)
  for(const [x,y,z,r,g,b,p,rad] of lamps){
    let cx=(x+32)*2-.5,cy=(y+1)*2-.5,cz=(z+36)*2-.5,R=rad*2
    for(let k=Math.max(0,Math.ceil(cz-R));k<=Math.min(nz-1,cz+R);k++)
      for(let j=Math.max(0,Math.ceil(cy-R));j<=Math.min(ny-1,cy+R);j++)
        for(let i=Math.max(0,Math.ceil(cx-R));i<=Math.min(nx-1,cx+R);i++){
          const d2=((i-cx)**2+(j-cy)**2+(k-cz)**2)/(R*R)
          if(d2>1)continue
          const f=p*132*(1-d2)**2/(1+6*d2),off=((k*ny+j)*nx+i)*4
          field[off]=Math.min(255,field[off]+r*f)
          field[off+1]=Math.min(255,field[off+1]+g*f)
          field[off+2]=Math.min(255,field[off+2]+b*f)
        }
  }
  let tex=new Data3DTexture(field,nx,ny,nz)
  tex.minFilter=tex.magFilter=LinearFilter;tex.needsUpdate=true
  return tex
}
// Bake soft ground occlusion around fixed footprints. Grid origin matches lightAt().
function contact(){
  const size=1024,unit=size/64,pixels=new Uint8Array(size*size)
  pixels.fill(255)
  for(const [x0,z0,x1,z1] of walls){
    const left=(x0+32)*unit,right=(x1+32)*unit,top=(z0+36)*unit,bottom=(z1+36)*unit
    let m=7
    for(let j=Math.max(0,Math.floor(top-m));j<Math.min(size,bottom+m);j++){
      for(let i=Math.max(0,Math.floor(left-m));i<Math.min(size,right+m);i++){
        const dx=Math.max(0,left-i-.5,i+.5-right),dz=Math.max(0,top-j-.5,j+.5-bottom)
        const factor=1-.57*Math.exp(-(dx*dx+dz*dz)*.114)
        pixels[i+j*size]=Math.min(pixels[i+j*size],Math.round(factor*255))
      }
    }
  }
  const tex=new DataTexture(pixels,size,size,RedFormat)
  tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}
function noise(){
  const n=256,a=new Uint8Array(n*n*4)
  for(let i=0;i<a.length;i++)a[i]=random()*256
  const src=a.slice()
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let t=(y*n+x)*4
    for(let ch of [1,2]){
      let f=0,w=0
      for(let d=ch==1?2:4;d<=64;d*=2){
        const i=x-x%d,j=y-y%d
        const m=(x-i)/d,l=(y-j)/d
        const p=(x,y)=>src[(((y%n)*n+x%n)*4+ch)]
        const s=1/(1+.018*d)
        f+=s*((1-l)*((1-m)*p(i,j)+m*p(i+d,j))+l*((1-m)*p(i,j+d)+m*p(i+d,j+d)))
        w+=s
      }
      a[t+ch]=Math.min(255,Math.max(0,(f/w-127)*2.3+127))
    }
  }
  let tex=new DataTexture(a,n,n)
  tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;tex.generateMipmaps=true
  tex.wrapS=tex.wrapT=RepeatWrapping;tex.needsUpdate=true
  return tex
}
function glow(scene,uniforms){
  let a=[],b=[],d=[]
  for(let [x,y,z,r,g,h,size,p] of flares){
    for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      a.push(x,y,z);b.push(r*p,g*p,h*p);d.push(u,v,size)
    }
  }
  const geo=new BufferGeometry()
  for(let [s,f] of [['position',a],['tint',b],['corner',d]])geo.setAttribute(s,new Float32BufferAttribute(f,3))
  const m=new Mesh(geo,new ShaderMaterial({uniforms,vertexShader:`
    attribute vec3 tint,corner;
    varying vec3 col;
    varying vec2 st;
    void main(){
      st=corner.xy;vec4 pos=viewMatrix*vec4(position,1.);
      col=tint*smoothstep(.1,1.5,-pos.z)*exp(.035*pos.z);
      pos.xy+=corner.xy*corner.z*.61;
      pos.z+=min(corner.z*.161,.36);
      gl_Position=projectionMatrix*pos;
    }`,fragmentShader:`
    varying vec3 col;
    varying vec2 st;
    void main(){float f=max(1.-length(st),0.);gl_FragColor=vec4(col*f*f*f,1.);}
    `,transparent:true,depthWrite:false,blending:AdditiveBlending}))
  m.frustumCulled=false;scene.add(m)
}
function vapor(scene,uniforms){
  // Each pot has its own origin. Sweep two scrolling fields through an expanding plume.
  const mat=new ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);
        origin.xy+=vec2(position.x,position.y+.475)*modelMatrix[0].x;
        gl_Position=projectionMatrix*origin;
      }
    `,fragmentShader:`
      varying vec2 st;
      uniform sampler2D grit;
      uniform float clock;
      uniform mat4 modelMatrix;
      void main(){
        vec2 q=st*vec2(.26,.3)+vec2(modelMatrix[3].z*.094,0.);
        float a=texture2D(grit,q+vec2(clock*.024,-clock*.092)).b;
        float b=texture2D(grit,q*.61+vec2(-clock*.021,-clock*.068)).b;
        float center=st.x-.5+(.5-b)*st.y*.57+sin(6.28*st.y-clock*1.2)*.046;
        float form=1.-smoothstep(.04,.137+.36*st.y,abs(center));
        float fade=smoothstep(0.,.108,st.y)*(1.-st.y)*(1.-st.y);
        gl_FragColor=vec4(vec3(.99,.83,.74)*.52*form*fade*(a*.44+b*.66),1.);
      }
    `})
  const g=new PlaneGeometry(.97,.95)
  let wand
  for(const center of steam){
    const puff=new Mesh(g,mat)
    if(center[4])wand=puff
    puff.position.set(...center);puff.scale.setScalar(center[3]);puff.renderOrder=170;scene.add(puff)
  }
  return heat=>{
    if(!wand)return
    wand.visible=heat>.01
    if(wand.visible)wand.scale.setScalar(heat*.653)
  }
}
function drizzle(scene,uniforms){
  const geo=new BufferGeometry()
  const xyz=[],uv=[]
  for(let i=0;i<1900;i++){
    let x=random(),y=random(),z=random()
    for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      xyz.push(x,y,z);uv.push(u,v)
    }
  }
  geo.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const rain=new Mesh(geo,new ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,vertexShader:`
    ${shadeGLSL}
    uniform float clock,shower;
    uniform vec3 cap;
    uniform highp sampler3D lightmap;
    varying vec3 streak;
    void main(){
      vec3 drop=position*vec3(21.,10.,21.);
      drop.y=mod(drop.y-clock*(8.2+position.x*1.4),10.);
      drop.x+=drop.y*(.074+.024*cos(clock*.63));
      drop.xz=mod(drop.xz-cameraPosition.xz+10.5,21.)+cameraPosition.xz-10.5;
      vec4 p=viewMatrix*vec4(drop,1.);
      float alpha=smoothstep(.3,2.,-p.z)*(1.-smoothstep(6.,11.,-p.z))*(.151+.153*position.z)*(1.-uv.y);
      vec2 block=abs(mod(drop.xz+vec2(10.5,14.5),21.)-10.5);
      float awning=step(2.78,min(block.x,block.y))*step(3.53,max(block.x,block.y))*step(drop.y,2.59);
      if(drop.z>20.39)awning=step(drop.z,23.49)*step(22.86,drop.z)*step(3.52,block.x)*step(drop.y,3.31);
      float market=step(drop.x,-26.788)*step(-27.86,drop.z)*step(drop.z,20.182)*step(drop.y,5.05);
      if(block.y<3.35&&drop.x< -24.44&&drop.y<3.722&&drop.z> -27.97)market=1.;
      awning=max(awning,fabric(drop.xz)*step(drop.y,2.53));
      awning=max(awning,pierRoof(drop.xz)*step(drop.y,3.38));
      float radius=length(drop.xz-cap.xz);
      awning=max(awning,step(radius,.834)*step(drop.y,cap.y-.287*radius));
      vec3 glow=texture(lightmap,(drop+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb;
      streak=alpha*shower*(1.-awning)*(1.-market)*(vec3(.63,.73,.88)+glow*1.24);
      p.xy+=vec2((uv.x-.5)*.006*max(1.,-p.z*.37)+uv.y*.014,uv.y*.137);
      gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    varying vec3 streak;
    void main(){gl_FragColor=vec4(streak,1.);}
  `}))
  rain.frustumCulled=false;rain.renderOrder=200;scene.add(rain)
  return rain
}
export class NoGraphics extends Error {}
export class MissingAtlas extends Error {}
export async function makeView(canvas){
  // Classify only a missing WebGL 2 context. Exceptions after creation have other causes.
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})??canvas.getContext('webgl2')
  if(gl===null)throw new NoGraphics('WebGL 2 context unavailable')
  const renderer=new WebGLRenderer({canvas,context:gl})
  const scene=new Scene(),cam=new PerspectiveCamera(65,1,.041,158),mirror=cam.clone()
  // Resolve the main camera only. Reflections are already blurred by the surface shader.
  const output=new WebGLRenderTarget(4,4,{resolveDepthBuffer:false}),ref=new WebGLRenderTarget(4,4)
  const touch=matchMedia('(pointer:coarse)').matches
  const supported=type=>gl.getInternalformatParameter(gl.RENDERBUFFER,type,gl.SAMPLES)
  const color=supported(gl.RGBA8),depth=supported(gl.DEPTH_COMPONENT24)
  const choices=[4,2].filter(n=>color.includes(n)&&depth.includes(n))
  // Start the two longest shader links while the CPU builds the blocks. Match the offscreen
  // render target so the first reflected pass and floor reuse the very same programs.
  const uniform={}
  const material=(v,f,opts)=>new ShaderMaterial({uniforms:uniform,vertexShader:v,fragmentShader:f,...opts})
  const lit=material(shader.vert,shader.frag)
  const road=material(shader.plainVert,shader.road)
  const night=material(shader.plainVert,shader.sky,{side:BackSide,depthWrite:false})
  renderer.setRenderTarget(ref)
  renderer.compile(new Mesh(new BufferGeometry(),[lit,road,night]),cam,scene)
  renderer.setRenderTarget(null)
  gl.flush()
  const aa=new WebGLRenderTarget(4,4,{depthBuffer:false}),bb=aa.clone()
  const atlas=new TextureLoader().loadAsync('./lights.webp').catch(()=>null)
  const impacts=Array.from({length:6},()=>new Vector3())
  const pads=Array.from({length:4},()=>new Vector3())
  const paws=Array.from({length:4},()=>new Vector3(0,0,-100))
  const rings=Array.from({length:3},()=>new Vector3(0,0,-100))
  const screens=arcadeScreens()
  Object.assign(uniform,{
    fox:{value:new Vector4()},cap:{value:new Vector3()},
    boots:{value:[new Vector3(),new Vector3()]},bootWave:{value:[new Vector3(0,0,-99),new Vector3(0,0,-99)]},
    chime:{value:new Float32Array(14)},
    ferry:{value:new Vector3()},bands:{value:new Float32Array(16)},attract:{value:screens.texture},labels:{value:labels()},
    impacts:{value:impacts},catShadow:{value:new Vector4()},ripples:{value:rings},pawPrints:{value:paws},feet:{value:pads},shower:{value:1},smoothEdge:{value:0},
    atlas:{value:null},grit:{value:noise()},lightmap:{value:null},clock:{value:0},
    mirrored:{value:ref.texture},pixelSize:{value:new Vector2()},sceneMap:{value:output.texture},bloom:{value:bb.texture}
  })
  const train=town(scene,lit),boat=nightBoat(scene,lit),flowers=skyFlowers(scene)
  const soda=dispenser(scene,lit)
  scene.add(train)
  boardwalk(scene,lit)
  const port=musicBoxes(scene,lit,uniform.chime.value)
  const market=nightMarket(scene,lit)
  const wheel=ferris(scene,lit)
  const cat=windowCat(scene,lit),walker=tabby(scene,lit,uniform.catShadow.value,paws,pads)
  const chef=noodleBar(scene,lit),bells=ornaments(scene,lit),leaves=dew(scene,lit)
  const gardenPool=pond(scene,lit)
  const sky=new Mesh(new SphereGeometry(92,18,9),night)
  sky.renderOrder=-50;scene.add(sky)
  orchard(scene,lit,uniform)
  uniform.lightmap.value=illumination()
  uniform.contactMap={value:contact()}
  const wand=vapor(scene,uniform),brewCoffee=brew(scene,lit)
  glow(scene,uniform)
  const rain=drizzle(scene,uniform),drips=rainfall(scene,lit,impacts)
  const plates=Array.from({length:3},()=>new Vector3())
  uniform.plates={value:plates}
  uniform.iron={value:foundry()}
  const floor=new Mesh(new PlaneGeometry(129,129),road)
  floor.rotation.x=-PI*.5;floor.renderOrder=100;scene.add(floor)
  const mark=tracks(floor,uniform)
  const fox=passerby(scene,lit,uniform,mark)
  const silk=carp(scene,lit,uniform.clock)
  const screen=new Scene(),orth=new OrthographicCamera(-1,1,1,-1,0,1)
  const finish=material(shader.finalVert,shader.finalFrag,{depthTest:false,depthWrite:false})
  const image=new Mesh(new PlaneGeometry(2,2),finish);image.frustumCulled=false;screen.add(image)
  const blur=new ShaderMaterial({vertexShader:shader.finalVert,fragmentShader:shader.bloomFrag,depthTest:false,depthWrite:false,
    uniforms:{inputMap:{value:null},extract:{value:0},stepDir:{value:new Vector2()},pixelSize:uniform.pixelSize}})
  // Queue the remaining effects before geometry uploads and the first synchronous draw.
  renderer.setRenderTarget(ref)
  renderer.compile(scene,cam)
  renderer.compile(new Mesh(image.geometry,blur),orth,screen)
  renderer.setRenderTarget(null)
  renderer.compile(screen,orth)
  gl.flush()
  let w,h,slow=0,previous=0,economy=false
  function sampling(){
    const cap=economy?0:touch?w*h>1400000?0:2:4
    const samples=choices.find(n=>n<=cap)||0
    if(output.samples!==samples){
      output.dispose()
      output.samples=samples
    }
    uniform.smoothEdge.value=samples?0:1
  }
  function size(scale=1){
    const ar=innerWidth/innerHeight
    const ratio=Math.min(devicePixelRatio,Math.sqrt(1950000/(innerWidth*innerHeight)))*scale
    w=Math.max(64,Math.floor(innerWidth*ratio));h=Math.max(64,Math.floor(innerHeight*ratio))
    renderer.setSize(w,h,false)
    output.setSize(w,h);ref.setSize(Math.ceil(w*.51),Math.ceil(h*.51))
    sampling()
    aa.setSize(Math.ceil(w/4),Math.ceil(h/4));bb.setSize(aa.width,aa.height)
    uniform.pixelSize.value.set(1/w,1/h)
    for(const c of [cam,mirror]){
      // Preserve more of the nearby storefronts on tall phones, with a continuous transition at 1:1.
      c.fov=66+Math.max(0,Math.min(26,48*(1-ar)));c.aspect=ar;c.updateProjectionMatrix()
    }
  }
  size()
  function pass(src,dst,x,y,first){
    image.material=blur
    blur.uniforms.inputMap.value=src.texture
    blur.uniforms.extract.value=first
    blur.uniforms.stepDir.value.set(x/aa.width,y/aa.height)
    renderer.setRenderTarget(dst);renderer.render(screen,orth)
  }
  function draw(player,time,audio,dt){
    const {x,y,z,pitch,yaw}=player
    // A sustained run of slow frames can retire MSAA. A single hitch or a tab switch cannot.
    if(output.samples){
      const gap=time-previous
      slow=document.hidden?0:Math.max(0,slow+(gap>.028?Math.min(gap,.05):-2*gap))
      if(slow>2.15){economy=true;sampling()}
    }
    previous=time
    // Only three sites can be within range at once. Fade the rim before retiring its slot.
    let k=0
    for(const [u,v,id] of drains)if(k<3&&(x-u)**2+(z-v)**2<72.25)plates[k++].set(u,v,id)
    while(k<3)plates[k++].set(77,77,0)
    uniform.clock.value=time
    uniform.shower.value=rainAt(time)
    soda.update(player,audio)
    screens.update(time,audio)
    if(audio.bands)uniform.bands.value=audio.bands
    bells(time,audio)
    cat(x,z,time,y)
    wand(brewCoffee(audio))
    drips(audio)
    leaves(audio)
    walker(x,z,time,audio,y,yaw,pitch)
    port(time,audio,x,z)
    fox(player,time,dt,audio)
    silk(time)
    gardenPool(time,audio,x,z,dt)
    flowers(time)
    wheel(time)
    market(time,audio)
    chef(time,audio,x,z)
    const hull=ferryAt(time)
    uniform.ferry.value.set(hull.x,hull.z,hull.dir)
    boat.position.set(hull.x,.035*Math.sin(time*2.71),hull.z)
    boat.rotation.set(.023*Math.sin(time*1.79),0,.011*Math.sin(time*2))
    boat.visible=Math.abs(hull.x)<59.6
    boat.scale.x=hull.dir
    const pose=trainAt(time)
    train.position.set(pose.x,4.275,pose.z)
    train.scale.x=pose.dir
    cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,0,'YXZ')
    mirror.position.set(x,-y,z);mirror.rotation.set(-pitch,yaw,0,'YXZ')
    rain.visible=floor.visible=false
    renderer.setRenderTarget(ref);renderer.render(scene,mirror)
    rain.visible=floor.visible=true
    renderer.setRenderTarget(output);renderer.render(scene,cam)
    pass(output,aa,1,0,1);pass(aa,bb,0,1,0)
    renderer.setRenderTarget(null);image.material=finish;renderer.render(screen,orth)
  }
  uniform.atlas.value=await atlas
  if(!uniform.atlas.value)throw new MissingAtlas("Could not load lights.webp")
  uniform.atlas.value.flipY=false;uniform.atlas.value.anisotropy=4;uniform.atlas.value.needsUpdate=true
  let lastStep=0
  function footfall(x,z,clock,audio,yaw,side,vx,vz){
    if(audio.surface==='puddle'||audio.surface==='iron')rings[lastStep++%3].set(x,z,clock)
    mark(x,z,clock,audio,yaw,side,vx,vz)
  }
  return {size,draw,footfall,soda,impacts,cat:uniform.catShadow.value,paws,get samples(){return output.samples}}
}

