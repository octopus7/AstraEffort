import {t} from './lang/text.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,0.035);
 room.dispose();pm.dispose();return {renderer,env}
}
export function mount(canvas,prop,interactive=false,pool=null){
 const {renderer,env}=pool||studio(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0.01,40);
 const obj=prop.createProp();
 if(!obj?.isObject3D)throw Error('createProp must return a Group');
 const wrap=new T.Group();wrap.add(obj);scene.add(wrap);
 scene.environment=env.texture;scene.environmentIntensity=.62;
 scene.add(new T.HemisphereLight(0xfff6e5,0xd2c2ea,.85));
 function light(color,power,x,y,z){
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l
 }
 const key=light(0xffeed7,2.05,-3,5,4);
 key.castShadow=true;key.shadow.mapSize.setScalar(pool?768:1536);
 Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:14});
 key.shadow.normalBias=.003;key.shadow.bias=-.00018;key.shadow.radius=2;
 light(0xb8dfff,1.5,2,3,-4);
 light(0xdce9ff,.65,4,1,2);
 const box=new T.Box3().setFromObject(obj,true),center=box.getCenter(new T.Vector3()),dims=box.getSize(new T.Vector3());
 const scale=2/Math.max(...dims);
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid bounds');
 wrap.scale.setScalar(scale);wrap.position.copy(center).multiplyScalar(-scale);wrap.updateMatrixWorld(true);
 const dir=new T.Vector3(...(prop.view||[.55,.38,1])).normalize().multiplyScalar(7);
 camera.position.copy(dir);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 let triangles=0,meshes=0;
 const projected=new T.Box3(),p=new T.Vector3(),m=new T.Matrix4();
 obj.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=!o.material.transparent;o.receiveShadow=true;
  const g=o.geometry,a=g.attributes.position;
  meshes++;triangles+=(g.index?.count||a.count)/3;
  m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
  for(let i=0;i<a.count;i++)projected.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(m));
 });
 if(!triangles)throw Error('No rendered triangles');
 const size=projected.getSize(new T.Vector3()),focus=projected.getCenter(new T.Vector3());
 focus.z=0;focus.applyQuaternion(camera.quaternion);
 const span=Math.max(size.x,size.y)*.566;
 // Fade the ground shadow just before the edge of the transparent thumbnail.
 // Without the feather the square render target leaves a dark rectangular seam.
 const ground=new T.ShadowMaterial({opacity:.21,transparent:true,depthWrite:false});
 ground.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 screenPos;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\nscreenPos = gl_Position.xy / gl_Position.w;');
  shader.fragmentShader='varying vec2 screenPos;\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',
   'gl_FragColor.a *= 1.0-smoothstep(0.66,0.99,max(abs(screenPos.x),abs(screenPos.y)));\n#include <tonemapping_fragment>');
 };
 const shadow=new T.Mesh(new T.PlaneGeometry(12,12),ground);
 shadow.rotation.x=-Math.PI/2;shadow.position.y=-dims.y*scale*.5-.008;shadow.receiveShadow=true;scene.add(shadow);
 let controls,observer,stateButton;
 const detached=new Set();
 function render(){renderer.render(scene,camera)}
 function resize(){
   const ratio=canvas.width/canvas.height;
   camera.right=span*Math.max(1,ratio);camera.left=-camera.right;
   camera.top=span*Math.max(1,1/ratio);camera.bottom=-camera.top;camera.updateProjectionMatrix();
 }
 function show(angle=0){
   const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle);
   const target=angle?new T.Vector3():focus;
   camera.position.copy(dir).applyQuaternion(rot).add(target);camera.lookAt(target);camera.zoom=angle?.82:1;
   if(controls){controls.target.copy(target);controls.update()}
   resize();render();
 }
 if(interactive){
  controls=new OrbitControls(camera,canvas);controls.minZoom=.35;controls.maxZoom=8;controls.enablePan=true;
  controls.addEventListener('change',render);
  const dock=canvas.closest('.viewer')?.querySelector('.dock');
  if(dock&&typeof prop.setState==='function'){
   let active=false;
   stateButton=document.createElement('button');
   stateButton.id='prop-state';stateButton.type='button';
   stateButton.textContent=t('상태 전환');stateButton.setAttribute('aria-pressed','false');
   stateButton.onclick=()=>{
    active=!active;
    obj.traverse(o=>{if(o.isMesh)detached.add(o)});
    prop.setState(obj,active);
    obj.traverse(o=>{
     if(!o.isMesh)return;
     detached.delete(o);
     o.castShadow=!o.material.transparent;
     o.receiveShadow=true;
    });
    stateButton.setAttribute('aria-pressed',String(active));
    stateButton.textContent=active?t('기본 상태로'):t('상태 전환');
    // Keep the user's orbit. Pull back only for props that expand beyond the initial frame.
    wrap.position.copy(center).multiplyScalar(-scale);
    wrap.scale.setScalar(scale);
    if(active){
     wrap.updateMatrixWorld(true);
     const bounds=new T.Box3();
     obj.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o,true)});
     const extent=Math.max(...bounds.getSize(new T.Vector3()));
     if(extent>2.02){
      const factor=2/extent;
      wrap.scale.multiplyScalar(factor);
      wrap.position.sub(bounds.getCenter(new T.Vector3())).multiplyScalar(factor);
     }
    }
    render();
   };
   dock.prepend(stateButton);
  }
  observer=new ResizeObserver(()=>{const r=Math.min(window.devicePixelRatio,2);if(canvas.clientHeight>0){renderer.setSize(Math.round(canvas.clientWidth*r),Math.round(canvas.clientHeight*r),false);resize();render()}});
  observer.observe(canvas);show();
 }
 function dispose(){
  stateButton?.remove();
  observer?.disconnect();controls?.dispose();key.shadow.dispose();
  const release=o=>{if(!o.isMesh)return;o.geometry.dispose();for(const a of [o.material].flat()){for(const t of Object.values(a))if(t?.isTexture)t.dispose();a.dispose()}};
  scene.traverse(release);
  detached.forEach(release);detached.clear();
  renderer.renderLists.dispose();
  if(!pool){env.dispose();renderer.dispose();renderer.forceContextLoss()}
 }
 return {object:obj,renderer,show,dispose,info:{triangles,meshes,dimensions:dims.toArray().map(n=>+n.toFixed(4)),view:dir.clone().normalize().toArray()}};
}

// One renderer for all thumbnails. Keep only a bounded cache of flat, locally rendered frames.
export function thumbnails(load){
 const source=document.createElement('canvas'), cache=new Set(), visible=new Set();
 source.width=source.height=384;
 let pool,running=false;
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting)visible.add(target);else visible.delete(target);
    if(cache.has(target)){cache.delete(target);cache.add(target)}
  }
  if(!running)pump();
 });
 const onscreen=c=>{
   const b=c.getBoundingClientRect();
   return c.isConnected&&b.bottom>0&&b.top<innerHeight&&b.width>0;
 };
 async function pump(){
   running=true;
   try{
    while(!document.hidden&&!document.querySelector('dialog[open]')){
     const c=[...visible].find(x=>!x.dataset.drawn&&onscreen(x));
     if(!c)break;
     let stage;
     try{
      const mod=await load(c.dataset.prop,c.dataset.v);
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(!onscreen(c)||document.hidden||document.querySelector('dialog[open]'))continue;
      pool??=studio(source);
      stage=mount(source,mod,false,pool);stage.show();
      c.width=c.height=source.width;
      c.getContext('2d').drawImage(source,0,0);
      c.dataset.drawn='yes';cache.add(c);
      for(const old of cache){
       if(cache.size<=40)break;
       if(!visible.has(old)){cache.delete(old);old.width=old.height=1;delete old.dataset.drawn}
      }
     }catch(e){
      console.error(c.dataset.prop,e);c.dataset.drawn='error';
      if(c.nextElementSibling)c.nextElementSibling.textContent=t('3D 로딩 실패');
     }finally{stage?.dispose()}
    }
   }finally{running=false}
 }
 const resume=()=>{if(!running)pump()};
 document.addEventListener('visibilitychange',resume);
 document.querySelector('dialog').addEventListener('close',resume);
 const watched=new Set();
 return ()=>{
  for(const c of watched)if(!c.isConnected){observer.unobserve(c);watched.delete(c);visible.delete(c);cache.delete(c);c.width=c.height=1;delete c.dataset.drawn}
  for(const c of document.querySelectorAll('canvas[data-prop]'))if(!watched.has(c)){watched.add(c);observer.observe(c)}
 };
}

