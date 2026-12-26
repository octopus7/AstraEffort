import * as T from 'three';

// Bake object transforms (including mirrored copies) to a Y-up triangle stream.
// Face corners: position(3), normal(3), linear vertex color(4), original UV(2), optional wind(1).
export async function capture(createProp) {
 const textures=new Map(),materials=new Map(),runs=[];
 let used=0,triangles=0;
 async function flush(){
   if(!used)return;
   const bytes=new Uint8Array(vertices.buffer,0,4*used);
   let b='';for(let i=0;i<bytes.length;i+=24576)b+=String.fromCharCode(...bytes.subarray(i,i+24576));
   await window.append(btoa(b));used=0;
 }
 function texture(t){
   if(!t)return null;
   if(textures.has(t))return textures.get(t);
   if(t.matrixAutoUpdate)t.updateMatrix();
   const im=t.image;
   const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
   if(!c.width||!c.height)throw Error('Missing texture pixels');
   const ctx=c.getContext('2d');
   if(t.isDataTexture)ctx.putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);
   else ctx.drawImage(im,0,0);
   const result={index:textures.size,matrix:t.matrix.toArray(),wrap:[t.wrapS,t.wrapT],flip:t.flipY,srgb:t.colorSpace===T.SRGBColorSpace,png:c.toDataURL().split(',')[1]};
   textures.set(t,result);return result;
 }
 function mat(m){
   if(materials.has(m))return materials.get(m);
   const k=materials.size;
   materials.set(m,{key:k,name:m.name||'Surface '+(k+1),color:m.color.toArray(),metal:m.metalness||0,rough:m.roughness??1,opacity:m.opacity,
    blend:m.transparent,cut:m.alphaTest||0,both:m.side===T.DoubleSide,glow:m.emissive?.clone().multiplyScalar(m.emissiveIntensity).toArray()||[0,0,0],
    tex:texture(m.map)?.index??null,emitTex:texture(m.emissiveMap)?.index??null});
   return materials.get(m);
 }
 const root=createProp(),objects=[];
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{if(o.isMesh)objects.push(o)});
 const hasWind=objects.some(o=>o.geometry.attributes.windWeight);
 const vertices=new Float32Array((hasWind?39:36)*4096);
 const p=new T.Vector3(),n=new T.Vector3();
 for(const o of objects){
   if(o.isInstancedMesh||o.isSkinnedMesh)throw Error('Expected static mesh');
   const g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals();
   const {position,normal,color,uv}=g.attributes,count=g.index?.count??position.count;
   const normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld),mirror=o.matrixWorld.determinant()<0;
   for(const {start,count:len,materialIndex} of Array.isArray(o.material)?g.groups:[{start:0,count}]){
    const m=Array.isArray(o.material)?o.material[materialIndex]:o.material;
    if(!m.visible)continue;
    const {key}=mat(m),back=m.side===T.BackSide,order=mirror!==back?[0,2,1]:[0,1,2],begin=triangles;
    for(let j=Math.max(start,g.drawRange.start);j+2<Math.min(count,start+len,g.drawRange.start+g.drawRange.count);j+=3){
     if(used===vertices.length)await flush();
     for(const a of order){
      const i=g.index?g.index.getX(j+a):j+a;
      p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);if(back)n.negate();
      p.toArray(vertices,used);n.toArray(vertices,used+3);
      for(let l=0;l<4;l++)vertices[used+6+l]=m.vertexColors&&color&&color.itemSize>l?color.getComponent(i,l):1;
      vertices[used+10]=uv?.getX(i)||0;vertices[used+11]=uv?.getY(i)||0;used+=12;
      if(hasWind)vertices[used++]=g.attributes.windWeight?.getX(i)??0;
     }
     triangles++;
    }
    if(triangles>begin)runs.push([key,triangles-begin]);
   }
 }
 await flush();
 for(const t of textures.values()){await window.pixelFile(t.index,t.png);delete t.png}
 return {triangles,runs,hasWind,materials:[...materials.values()],textures:[...textures.values()]};
}
