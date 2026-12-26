import {unwrap} from './unwrap.js';

const decode=Float32Array.from({length:256},(_,i)=>{
 const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
});
const gamma=Uint8ClampedArray.from({length:65536},(_,i)=>{
 const x=i/65535;return 255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
});
const encode=x=>gamma[Math.max(0,Math.min(65535,Math.round(x*65535)))];
function wrap(x,mode){
 if(mode===1000)return x-Math.floor(x);
 if(mode===1002)return 1-Math.abs(x-2*Math.floor(x/2)-1);
 return Math.min(1,Math.max(0,x));
}
function sample(map,u,v,out){
 const m=map.matrix;
 const x=wrap(u*m[0]+v*m[3]+m[6],map.wrapS);
 const y=wrap(u*m[1]+v*m[4]+m[7],map.wrapT);
 const offset=4*(Math.min(map.width-1,Math.floor(x*map.width))+
   map.width*Math.min(map.height-1,Math.floor((map.flip?1-y:y)*map.height)));
 for(let i=0;i<4;i++){
  const byte=map.rgba[offset+i];
  out[i]*=i<3&&map.srgb?decode[byte]:byte/255;
 }
}

function bake({position,material,materials,textures,sourceUV,color}){
 const {uv,size,charts}=unwrap(position,material);
 const rgba=new Uint8ClampedArray(size*size*4),coverage=new Uint8Array(size*size);
 const emission=materials.some(m=>m.emission!=null)?new Uint8ClampedArray(rgba.length):null;
 const pixel=new Float32Array(4);
 function shade(face,index,x,y,z){
  const mat=materials[material[face]],s=face*6,i=s*2;
  const u=sourceUV[s]*x+sourceUV[s+2]*y+sourceUV[s+4]*z;
  const v=sourceUV[s+1]*x+sourceUV[s+3]*y+sourceUV[s+5]*z;
  const dest=index*4;
  for(let k=0;k<4;k++)pixel[k]=(mat.color[k]??1)*(color[i+k]*x+color[i+4+k]*y+color[i+8+k]*z);
  if(mat.map!=null)sample(textures[mat.map],u,v,pixel);
  for(let k=0;k<3;k++)rgba[dest+k]=encode(pixel[k]);
  rgba[dest+3]=pixel[3]*255;
  if(mat.emission!=null){
   pixel.fill(1);sample(textures[mat.emission],u,v,pixel);
   for(let k=0;k<3;k++)emission[dest+k]=encode(pixel[k]);
   emission[dest+3]=255;
  }
  coverage[index]=1;
 }
 // Rasterize each UV triangle, interpolating its original surface coordinates.
 for(let f=0;f<material.length;f++){
  const s=f*6;
  const ax=uv[s]*size-.5,ay=uv[s+1]*size-.5,bx=uv[s+2]*size-.5,by=uv[s+3]*size-.5,cx=uv[s+4]*size-.5,cy=uv[s+5]*size-.5;
  const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  if(!(det>0))throw Error('Invalid UV triangle');
  const lastX=Math.floor(Math.max(ax,bx,cx)),lastY=Math.floor(Math.max(ay,by,cy));
  let covered=false;
  for(let y=Math.ceil(Math.min(ay,by,cy));y<=lastY;y++){
   for(let x=Math.ceil(Math.min(ax,bx,cx));x<=lastX;x++){
    const b=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det;
    const c=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/det;
    if(b<0||c<0||b+c>1)continue;
    shade(f,y*size+x,1-b-c,b,c);covered=true;
   }
  }
  if(!covered){
   const center=Math.round((ay+by+cy)/3)*size+Math.round((ax+bx+cx)/3);
   if(!coverage[center])shade(f,center,1/3,1/3,1/3);
  }
 }
 // Extend edge colors only inside each island's own padded rectangle.
 const base32=new Uint32Array(rgba.buffer),light32=emission&&new Uint32Array(emission.buffer);
 for(const {x,y,w,h} of charts){
  for(let pass=1;pass<=3;pass++){
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const dst=j*size+i;
    if(coverage[dst])continue;
    const neighbor=i>x&&coverage[dst-1]&&coverage[dst-1]<=pass?dst-1:
     i<x+w-1&&coverage[dst+1]&&coverage[dst+1]<=pass?dst+1:
     j>y&&coverage[dst-size]&&coverage[dst-size]<=pass?dst-size:
     j<y+h-1&&coverage[dst+size]&&coverage[dst+size]<=pass?dst+size:-1;
    if(neighbor<0)continue;
    base32[dst]=base32[neighbor];
    if(light32)light32[dst]=light32[neighbor];
    coverage[dst]=pass+1;
   }
  }
 }
 return {uv,size,rgba,emission};
}

self.onmessage=({data})=>{
 try{
  const result=bake(data);
  const buffers=[result.uv.buffer,result.rgba.buffer];
  if(result.emission)buffers.push(result.emission.buffer);
  self.postMessage(result,buffers);
 }catch(e){self.postMessage({error:e.message})}
};
