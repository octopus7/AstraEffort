import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export async function fromGLB(buffer){
  const {scene:model}=await new GLTFLoader().parseAsync(buffer,'');
  return ({renderer,scene,camera,target})=>{
    scene.background=new T.Color(0xe4d9d0);
    scene.add(model);
    model.traverse(o=>{if(o.isMesh) o.castShadow=o.receiveShadow=true});
    const bounds=new T.Box3().setFromObject(model,true);
    bounds.getCenter(target);
    const span=bounds.getSize(new T.Vector3());
    const radius=span.length()*.5;
    const direction=new T.Vector3(.48,.235,1).normalize();
    camera.position.copy(target).addScaledVector(direction,radius*4);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // Fit actual projected geometry instead of the model's empty bounding box corners.
    const screen=new T.Box3(), mat=new T.Matrix4(), vertex=new T.Vector3();
    model.traverse(o=>{
      if(!o.isMesh)return;
      mat.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
      const points=o.geometry.attributes.position;
      for(let i=0;i<points.count;i++)screen.expandByPoint(vertex.fromBufferAttribute(points,i).applyMatrix4(mat));
    });
    const offset=screen.getCenter(new T.Vector3());offset.z=0;
    offset.applyQuaternion(camera.quaternion);
    target.add(offset);camera.position.add(offset);
    const dims=screen.getSize(new T.Vector3());
    const sun=new T.DirectionalLight(0xffedd7,2.12);
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(new T.Vector3(-.84,1.65,1.1),radius*2);
    sun.castShadow=true;
    sun.shadow.mapSize.set(1536,1536);
    Object.assign(sun.shadow.camera,{left:-radius,right:radius,bottom:-radius,top:radius,near:.01,far:radius*8});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=radius*.003; sun.shadow.bias=-.00025;
    const rim=new T.DirectionalLight(0xfff1d9,1.25);
    rim.position.set(2,3,-3);
    const sky=new T.HemisphereLight(0xfffaff,0xffdfc4,1.68);
    scene.add(sun,sun.target,sky,rim);
    return {size:Math.max(dims.x,dims.y)*1.08};
  }
}
