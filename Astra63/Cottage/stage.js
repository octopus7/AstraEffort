import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function mount(canvas, createCottage, atlas=null) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,0.01,1000);
  const target = new THREE.Vector3();
  const start = performance.now();
  const {size} = createCottage({renderer, scene, camera, target, atlas});
  if (!(size>0)) throw Error('createCottage must return {size: positiveNumber}');
  const buildMs = +(performance.now()-start).toFixed(1);
  const controls = new OrbitControls(camera,canvas);
  controls.target.copy(target);
  controls.minZoom=.45; controls.maxZoom=6;
  controls.update(); controls.saveState();
  const originalOffset=camera.position.clone().sub(target);
  function render(){renderer.render(scene,camera)}
  function resize(){
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w || !h) return;
    const x=size*.5*Math.max(1,w/h), y=size*.5*Math.max(1,h/w);
    Object.assign(camera,{left:-x,right:x,top:y,bottom:-y});
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setSize(w,h,false);
    render();
  }
  function angle(a=0){
    controls.reset();
    camera.position.copy(originalOffset).applyAxisAngle(new THREE.Vector3(0,1,0),a).add(target);
    controls.update(); render();
  }
  resize();
  controls.addEventListener('change',render);
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  function dispose(){
    observer.disconnect(); controls.dispose();
    const assets=new Set();
    scene.traverse(obj=>{
      if(obj.geometry)assets.add(obj.geometry);
      if(obj.shadow)assets.add(obj.shadow);
      if(obj.material)for(const mat of [obj.material].flat()){
        assets.add(mat);
        for(const t of Object.values(mat))if(t?.isTexture)assets.add(t);
      }
    });
    assets.forEach(o=>o.dispose());
    renderer.dispose();
  }
  return {renderer,scene,camera,controls,render,angle,dispose,buildMs};
}
