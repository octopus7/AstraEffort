import {t} from './languages.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {fromGLB} from './glb-stage.js';
import * as shared from './shared-three.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A single context supplies independent live canvases. Inactive cards retain the last
// frame when scrolled away instead of using a WebGL context per card.
const local=new Map();
window.cottageAsset=(id,data)=>local.get(id)?.(data);
async function download(card){
  if(location.protocol!=='file:'){
    const res=await fetch(card.asset);
    if(!res.ok)throw Error('HTTP '+res.status+' '+card.asset);
    return res.arrayBuffer();
  }
  return new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    const finish=()=>{local.delete(card.id);tag.remove()};
    local.set(card.id,data=>{
      finish();
      const raw=atob(data), bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      resolve(bytes.buffer);
    });
    tag.onerror=()=>{finish();reject(Error(t.localError))};
    tag.src='dist/local/'+card.id.replace('/','-')+'.js';document.head.append(tag);
  });
}
let extraCases;
export async function loadExtras(onProgress){
  if(!extraCases){
    if(!window.cottageExtras)await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='dist/extra.js';
      tag.onload=()=>{tag.remove();resolve()};
      tag.onerror=()=>{tag.remove();reject(Error(tag.src))};
      document.head.append(tag);
    });
    extraCases=window.cottageExtras(shared,{RoundedBoxGeometry});
  }
  let loaded=0;
  const results=await Promise.allSettled(extraCases.cards.map(async card=>{
    if(!card.bytes){
      const bytes=await download(card);
      if(bytes.byteLength!==card.assetBytes)throw Error('Incomplete file: '+card.asset);
      // Reuse the embedded PNG in the inspector, including the GLB variants.
      let png=bytes;
      if(card.type==='glb'){
        const end=20+new DataView(bytes).getUint32(12,true);
        const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,end-20)));
        const image=gltf.images[0];
        const view=gltf.bufferViews[image.bufferView];
        png=new Uint8Array(bytes,end+8+(view.byteOffset||0),view.byteLength);
      }
      card.previewURL=URL.createObjectURL(new Blob([png],{type:'image/png'}));
      card.bytes=bytes;
    }
    onProgress(++loaded,extraCases.cards.length);
  }));
  const failure=results.find(r=>r.status==='rejected');
  if(failure)throw failure.reason;
  return extraCases;
}
async function loadAtlas(card){
  const img=new Image();
  img.src=card.previewURL;await img.decode();return img;
}

const up=new T.Vector3(0,1,0);
function dispose(scene){
  const resources=new Set();
  scene.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.shadow)resources.add(o.shadow);
    if(o.material)for(const mat of [o.material].flat()){
      resources.add(mat);
      for(const v of Object.values(mat))if(v?.isTexture)resources.add(v);
      for(const v of Object.values(mat.uniforms||{}))if(v?.value?.isTexture)resources.add(v.value);
    }
  });
  for(const item of resources)item.dispose();
  scene.clear();
}

export function engine(cards,factories,canvas,progress,buttonChanged){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle=0,lastTime=0,dirty=true,focused=null,controls=null,animating=false;
  let heldUntil=0,pending=false,previous=null,queueIndex=0,inspectDirty=false;
  const loaded=new Map();
  const ctx=canvas.getContext('2d',{alpha:false});
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      const c=cards[Number(e.target.dataset.index)];
      c.visible=e.isIntersecting&&e.intersectionRatio>0;
      if(c.visible)c.redraw=true;
    }
    refresh();
  },{threshold:[0,.01]});
  for(const c of cards)observer.observe(c.element);
  function refresh(){dirty=true;requestAnimation()}
  function requestAnimation(){if(!pending){pending=true;requestAnimationFrame(tick)}}
  function fail(c,error){
    console.error(c.id,error);
    c.failed=true;
    c.element.dataset.ready='error';
    c.element.querySelector('.view').insertAdjacentHTML('beforeend','<span class="error">'+t.renderError+'</span>');
    if(c===focused)progress.textContent=error.message;
  }
  function remember(c,s){
    loaded.delete(c);loaded.set(c,s);
    // Keep visible scenes; reclaim the least recent offscreen scene first.
    if(loaded.size>7)for(const [key,value] of loaded){
      if(key!==focused&&!key.visible&&key!==c){
        dispose(value.scene);loaded.delete(key);break;
      }
    }
  }
  async function prepare(c){
    if(loaded.has(c)||c.loading||c.failed)return;
    c.loading=true;
    try{
      let make=factories[c.id],atlas=null;
      if(c.type==='glb')make=await fromGLB(c.bytes);
      if(c.type==='textured')atlas=await loadAtlas(c);
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1000),target=new T.Vector3();
      renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;
      renderer.outputColorSpace=T.SRGBColorSpace;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
      const {size}=make({scene,camera,target,renderer,atlas});
      if(!Number.isFinite(size)||size<=0)throw Error(t.cameraError);
      camera.lookAt(target);
      const materials=new Set();
      const shadows=[];
      scene.traverse(o=>{
        if(o.shadow&&o.castShadow){
          shadows.push({light:o,original:o.shadow.mapSize.clone()});
          o.shadow.mapSize.min(new T.Vector2(1024,1024));
        }
        if(o.material)for(const mat of [o.material].flat())materials.add(mat);
      });
      // User shaders can legitimately use the same Three program key across variants.
      for(const m of materials){
        if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile){
          const key=m.customProgramCacheKey();
          m.customProgramCacheKey=()=>c.id+'-'+key;
        }
      }
      const s={scene,camera,target,size,offset:camera.position.clone().sub(target),shadows,
        tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,
        shadowsOn:renderer.shadowMap.enabled,shadowType:renderer.shadowMap.type,refreshShadow:true};
      const ready=[];
      scene.traverse(o=>{if(o.geometry?.userData.ready)ready.push(o.geometry.userData.ready)});
      if(ready.length)await Promise.all(ready);
      remember(c,s);
      c.redraw=true;
      if(c===focused)setup(c,s);
    }catch(e){fail(c,e)}
    finally{c.loading=false;refresh()}
  }
  function paint(c,s,output,w,h,detail=false){
    if(w<1||h<1)return;
    const {camera,scene,target,size,offset}=s;
    if(!detail){
      camera.zoom=1;
      camera.position.copy(offset).applyAxisAngle(up,angle).add(target);
      camera.lookAt(target);
    }
    const span=.5*size*(detail?1.10:1.12);
    camera.right=span*Math.max(1,w/h);camera.top=span*Math.max(1,h/w);
    camera.left=-camera.right;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.toneMapping=s.tone;renderer.toneMappingExposure=s.exposure;
    renderer.shadowMap.enabled=s.shadowsOn;
    renderer.shadowMap.type=s.shadowType;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=s.refreshShadow;
    s.refreshShadow=false;
    if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false);
    renderer.render(scene,camera);
    if(output.canvas.width!==w||output.canvas.height!==h){
      output.canvas.width=w;output.canvas.height=h;
    }
    output.drawImage(renderer.domElement,0,0);
    if(!detail){
      c.element.dataset.ready='true';c.redraw=false;
    }
  }
  function tick(time){
    pending=false;
    if(document.hidden)return;
    const dt=Math.min((time-lastTime)*.001,.14);
    if(focused){
      const s=loaded.get(focused);
      if(!s||!controls)return;
      if(animating&&time>=heldUntil){controls.autoRotate=true;controls.update(dt)}
      else controls.autoRotate=false;
      if(inspectDirty){
        const dpr=Math.min(devicePixelRatio||1,2);
        paint(focused,s,ctx,Math.round(canvas.clientWidth*dpr),Math.round(canvas.clientHeight*dpr),true);
        inspectDirty=false;
      }
      lastTime=time;
      if(animating)requestAnimation();
      return;
    }
    const visible=cards.filter(c=>c.visible&&!c.element.hidden&&!c.failed);
    if(!visible.length)return;
    const next=visible.find(c=>!loaded.has(c)&&!c.loading);
    if(next&&cards.filter(c=>c.loading).length<3){
      prepare(next);
      requestAnimation();
      return;
    }
    if(!dirty&&time-lastTime<40){if(playing)requestAnimation();return}
    lastTime=time;
    if(playing&&time>heldUntil)angle-=dt*.215;
    const frameStart=performance.now();
    const first=queueIndex%visible.length;
    for(let i=0;i<visible.length;i++){
      const c=visible[(first+i)%visible.length];
      const s=loaded.get(c);
      if(!s||(!playing&&!c.redraw&&!dirty))continue;
      try{paint(c,s,c.ctx,576,432)}catch(e){fail(c,e)}
      queueIndex=(first+i+1)%visible.length;
      if(playing&&performance.now()-frameStart>26)break;
    }
    dirty=false;
    if(playing)requestAnimation();
  }
  function quality(s,full){
    for(const {light,original} of s.shadows){
      const wanted=full?original:original.clone().min(new T.Vector2(1024,1024));
      const shadow=light.shadow;
      if(!shadow.mapSize.equals(wanted)){
        shadow.map?.dispose();shadow.map=null;shadow.mapSize.copy(wanted);
        s.refreshShadow=true;
      }
    }
  }
  function setup(c,s){
    quality(s,true);
    const cam=s.camera;
    cam.zoom=1;cam.position.copy(s.offset).add(s.target);cam.lookAt(s.target);
    controls=new OrbitControls(cam,canvas);
    controls.target.copy(s.target);controls.minZoom=.55;controls.maxZoom=7;
    controls.autoRotateSpeed=1.5;controls.update();controls.saveState();
    if(!previous){
      cam.position.copy(s.offset).applyAxisAngle(up,angle).add(s.target);
    }else{
      const relative=previous.offset.clone().normalize().multiplyScalar(s.offset.length());
      const shift=previous.pan.clone().multiplyScalar(s.size);
      controls.target.add(shift);cam.position.copy(controls.target).add(relative);
      cam.zoom=previous.zoom;cam.updateProjectionMatrix();
    }
    controls.update();
    controls.addEventListener('change',()=>{inspectDirty=true;requestAnimation()});
    controls.addEventListener('start',()=>{animating=false;controls.autoRotate=false;buttonChanged()});
    progress.textContent='';inspectDirty=true;requestAnimation();
  }
  function release(keep){
    previous=null;
    if(controls){
      const s=loaded.get(focused);
      if(keep)previous={offset:s.camera.position.clone().sub(controls.target),zoom:s.camera.zoom,
        pan:controls.target.clone().sub(s.target).divideScalar(s.size)};
      controls.dispose();controls=null;quality(s,false);
    }
    focused=null;
  }
  new ResizeObserver(()=>{inspectDirty=true;requestAnimation()}).observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  renderer.domElement.addEventListener('webglcontextrestored',()=>{for(const s of loaded.values())s.refreshShadow=true;inspectDirty=true;refresh()});
  heldUntil=performance.now()+1700;
  return {
    observe(card){observer.observe(card.element)},
    get playing(){return playing},get animating(){return animating},
    toggle(){playing=!playing;refresh()},
    reset(){angle=0;heldUntil=performance.now()+1800;refresh()},
    open(c){
      const switching=!!focused;
      release(switching);focused=c;
      if(!switching)animating=playing;
      heldUntil=performance.now()+1000;
      progress.textContent=t.preparing;
      ctx.fillStyle='#ded2c9';ctx.fillRect(0,0,canvas.width,canvas.height);
      if(c.failed)progress.textContent=t.failed;
      else if(loaded.has(c))setup(c,loaded.get(c));
      else prepare(c);
    },
    close(){release(false);refresh()},
    motion(){animating=!animating;heldUntil=0;requestAnimation()},
    home(){if(controls){animating=false;controls.autoRotate=false;controls.reset();inspectDirty=true;requestAnimation()}},
    zoom(multiplier){
      if(!controls)return;
      const cam=controls.object;
      cam.zoom=T.MathUtils.clamp(cam.zoom*multiplier,controls.minZoom,controls.maxZoom);
      cam.updateProjectionMatrix();inspectDirty=true;requestAnimation();
    }
  };
}
