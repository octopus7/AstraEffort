import * as T from 'three';

// Snapshot the visible meshes relative to the model's parent. Viewer scale,
// camera and shadow plane never become part of the download.
function snapshot(root){
 const materials=[],textures=[],sources=new Map(),ids=new Map(),parts=[];
 function pixels(map){
  if(!map)return null;
  if(sources.has(map))return sources.get(map);
  if(map.matrixAutoUpdate)map.updateMatrix();
  const {width,height,data}=map.image;
  let rgba;
  if(map.isDataTexture){
   if(data.BYTES_PER_ELEMENT!==1||data.length!==width*height*4)throw Error('Expected RGBA8');
   rgba=new Uint8ClampedArray(data);
  }else{
   const c=document.createElement('canvas');c.width=width;c.height=height;
   const ctx=c.getContext('2d');ctx.drawImage(map.image,0,0);
   rgba=ctx.getImageData(0,0,width,height).data;
  }
  const index=textures.length;
  textures.push({width,height,rgba,srgb:map.colorSpace===T.SRGBColorSpace,flip:map.flipY,
   matrix:map.matrix.toArray(),wrapS:map.wrapS,wrapT:map.wrapT});
  sources.set(map,index);return index;
 }
 let total=0,wind=false;
 function visit(o,parent){
  if(!o.visible)return;
  if(o.matrixAutoUpdate)o.updateMatrix();
  const matrix=new T.Matrix4().multiplyMatrices(parent,o.matrix);
  if(o.isMesh){
   if(o.isSkinnedMesh||o.isInstancedMesh)throw Error('Expected static meshes');
   const g=o.geometry;
   const limit=g.index?.count??g.attributes.position.count;
   const groups=Array.isArray(o.material)?g.groups:[{start:0,count:limit}];
   for(const group of groups){
    const m=Array.isArray(o.material)?o.material[group.materialIndex]:o.material;
    if(!m?.visible)continue;
    if(!ids.has(m)){
     ids.set(m,materials.length);
     materials.push({name:m.name,color:m.color.toArray(),map:pixels(m.map),emission:pixels(m.emissiveMap),
      glow:m.emissive?.toArray()||[0,0,0],intensity:m.emissiveIntensity??1,
      roughness:m.roughness??1,metalness:m.metalness??0,opacity:m.opacity,transparent:m.transparent,
      alphaTest:m.alphaTest,side:m.side===T.DoubleSide?T.DoubleSide:T.FrontSide});
    }
    const start=Math.max(group.start,g.drawRange.start);
    const end=Math.min(group.start+group.count,g.drawRange.start+g.drawRange.count,limit);
    if(end-start<3)continue;
    parts.push({matrix,g,m,start,end,id:ids.get(m)});
    total+=Math.floor((end-start)/3);
    if(g.attributes.windWeight)wind=true;
   }
  }
  for(const child of o.children)visit(child,matrix);
 }
 visit(root,new T.Matrix4());
 const position=new Float32Array(total*9),normal=new Float32Array(total*9),material=new Uint32Array(total);
 const sourceUV=new Float32Array(total*6),color=new Float32Array(total*12),weights=wind?new Float32Array(total*3):null;
 const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()],a=new T.Vector3(),b=new T.Vector3(),indices=[0,0,0];
 let faces=0;
 for(const {matrix,g,m,start,end,id} of parts){
  const attr=g.attributes,back=m.side===T.BackSide,order=(matrix.determinant()<0)!==back?[0,2,1]:[0,1,2];
  const nm=new T.Matrix3().getNormalMatrix(matrix);
  for(let j=start;j+2<end;j+=3){
   for(let k=0;k<3;k++){
    const i=j+order[k];
    indices[k]=g.index?g.index.getX(i):i;
    points[k].fromBufferAttribute(attr.position,indices[k]).applyMatrix4(matrix);
    const p=points[k];p.set(Math.fround(p.x),Math.fround(p.y),Math.fround(p.z));
   }
   a.subVectors(points[1],points[0]).cross(b.subVectors(points[2],points[0]));
   if(!a.lengthSq())continue;
   a.normalize();
   for(let k=0;k<3;k++){
    const i=indices[k],v=faces*3+k;
    points[k].toArray(position,v*3);
    if(attr.normal){
     b.fromBufferAttribute(attr.normal,i).applyNormalMatrix(nm);
     if(back)b.negate();
    }else b.copy(a);
    (b.lengthSq()?b:a).toArray(normal,v*3);
    for(let c=0;c<4;c++)color[v*4+c]=m.vertexColors&&attr.color?.itemSize>c?attr.color.getComponent(i,c):1;
    sourceUV[v*2]=attr.uv?.getX(i)??0;sourceUV[v*2+1]=attr.uv?.getY(i)??0;
    if(wind)weights[v]=attr.windWeight?.getX(i)??0;
   }
   material[faces++]=id;
  }
 }
 if(!faces)throw Error('No visible triangles');
 return {position:position.subarray(0,faces*9),normal:normal.subarray(0,faces*9),weights:weights?.subarray(0,faces*3),
  material:material.subarray(0,faces),materials,textures,sourceUV,color};
}

function compute(data,url,signal){
 return new Promise((resolve,reject)=>{
  const worker=new Worker(url,{type:'module'});
  const stop=()=>{worker.terminate();signal?.removeEventListener('abort',abort)};
  const abort=()=>{stop();reject(new DOMException('Cancelled','AbortError'))};
  if(signal?.aborted)return abort();
  signal?.addEventListener('abort',abort,{once:true});
  worker.onerror=e=>{stop();reject(Error(e.message))};
  worker.onmessage=({data})=>{stop();data.error?reject(Error(data.error)):resolve(data)};
  const {position,material,materials,textures,sourceUV,color}=data;
  worker.postMessage({position,material,materials,textures,sourceUV,color},
   [sourceUV.buffer,color.buffer,...textures.map(t=>t.rgba.buffer)]);
 });
}
function toCanvas(bytes,size){
 const c=document.createElement('canvas');c.width=c.height=size;
 c.getContext('2d').putImageData(new ImageData(bytes,size,size),0,0);
 return c;
}
function texture(c){
 const map=new T.CanvasTexture(c);
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;
 return map;
}

export async function prepare(root,{workerURL=new URL('./worker.js',import.meta.url),signal}={}){
 const data=snapshot(root);
 const {uv,size,rgba,emission}=await compute(data,workerURL,signal);
 const {position,normal,weights,material,materials}=data;
 const atlas=toCanvas(rgba,size);
 const glow=emission?toCanvas(emission,size):null;
 async function glb(){
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
  const geo=new T.BufferGeometry(),base=texture(atlas),light=glow&&texture(glow);
  geo.setAttribute('position',new T.BufferAttribute(position,3));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(weights)geo.setAttribute('windWeight',new T.BufferAttribute(weights,1));
  const groups=materials.map(()=>[]);
  for(let f=0;f<material.length;f++)groups[material[f]].push(3*f,3*f+1,3*f+2);
  const index=new Uint32Array(material.length*3),mats=[];
  let offset=0;
  for(const [id,list] of groups.entries()){
   if(!list.length)continue;
   const {name,glow,intensity,roughness,metalness,opacity,transparent,alphaTest,side,emission}=materials[id];
   geo.addGroup(offset,list.length,mats.length);
   index.set(list,offset);offset+=list.length;
   mats.push(new T.MeshStandardMaterial({name,map:base,roughness,metalness,opacity,transparent,alphaTest,side,
    emissive:new T.Color(...glow),emissiveIntensity:intensity,emissiveMap:emission==null?null:light}));
  }
  geo.setIndex(new T.BufferAttribute(index,1));
  try{
   const mesh=new T.Mesh(geo,mats);
   mesh.name=root.name||'Prop';
   const bytes=await new GLTFExporter().parseAsync(mesh,{binary:true});
   return new Blob([bytes],{type:'model/gltf-binary'});
  }finally{
   geo.dispose();mats.forEach(m=>m.dispose());base.dispose();light?.dispose();
  }
 }
 return {atlas,uv,size,triangles:material.length,glb};
}
