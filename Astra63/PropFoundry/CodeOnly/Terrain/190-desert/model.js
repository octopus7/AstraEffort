import * as THREE from 'three';

// 모래 물결 바닥 • place on a 4 m square grid, without rotating alternate
// tiles. The high point is y=0. Opposite sides share heights and normals.
export const view = [.48,.91,1];

const tau=Math.PI*2;
const s=a=>Math.sin(a*tau);
const c=a=>Math.cos(a*tau);
const clip=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const hue=n=>new THREE.Color(n);
const palette=[0xb86336,0xcb7c43,0xe19851,0xeeb164,0xffce7a,0xffdf96].map(hue);

function wash(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const pen=canvas.getContext('2d');
  let seed=3307;
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const img=pen.createImageData(768,768);
  const p=img.data;
  // The continuous paint field keeps the fine edge of the slip face crisp
  // even when a crest lies between two rows of vertices.
  for(let y=0,k=0;y<768;y++)for(let x=0;x<768;x++){
    const co=ripples((x+.5)/768,1-(y+.5)/768)[1];
    co.multiplyScalar(.56).convertLinearToSRGB();
    p[k++]=co.r*255;p[k++]=co.g*255;p[k++]=co.b*255;p[k++]=255;
  }
  // Groups of tiny, wind-sorted grains instead of full-screen white noise.
  pen.putImageData(img,0,0);
  for(let i=0;i<2300;i++){
    const x=roll()*768,y=roll()*768,n=roll()*7+1;
    const slope=(roll()-.5)*.6;
    for(let j=0;j<n;j++){
      const dx=(roll()-.5)*25, a=.31+roll()*1.07;
      const px=x+dx,py=y+dx*slope+roll()*5;
      pen.fillStyle=roll()<.55?'rgba(113,62,39,.15)':'rgba(255,235,169,.17)';
      pen.beginPath();
      pen.ellipse(px,py,a*1.35,a*.63,slope,0,tau);
      pen.fill();
    }
  }
  for(let i=0;i<180;i++){
    const x=roll()*768,y=roll()*768;
    const n=1+roll()*3;
    for(let j=0;j<n;j++){
      const a=roll()*1.91+.9;
      const px=x+(roll()-.5)*19,py=y+(roll()-.5)*12;
      pen.fillStyle='rgba(162,79,42,.30)';
      pen.beginPath();
      pen.ellipse(px,py,a,a*.86,-.42,0,tau);pen.fill();
      pen.fillStyle='rgba(255,231,174,.44)';
      pen.beginPath();
      pen.ellipse(px,py-a*.35,a*.81,a*.62,-.42,0,tau);pen.fill();
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

// Two wind trains interfere, producing tapered ends, forks and occasional
// sheltered areas. Integer frequencies keep every displacement periodic.
function ripples(u,v){
  const cross=s(u-v+.06),deep=c(2*v+u-.17),drift=c(u+v+.21);
  const w=v+.031*cross+.014*s(2*u+v)+.009*s(3*u-v-.13)
              +.007*c(3*v+2*u)+.0025*s(5*u-4*v);
  const a=9*w-u+.10*deep, b=11*w+.21*s(2*u+v)+.097*c(3*u-2*v);
  const t=clip(.34+.28*s(u+v+.19)+.21*c(2*u-v-.24)+.12*s(v*2+.09));
  const x=mix(c(a),c(b),t),z=mix(s(a),s(b),t);
  const amp=Math.hypot(x,z),q=Math.atan2(z,x);
  const phase=q+.23*Math.sin(q)+.46*(1-Math.cos(q));
  const crest=.5+.5*Math.cos(phase);
  const strength=amp**.64;
  const ridge=.5+strength*(crest-.5);
  const slip=Math.max(0,Math.sin(phase))**2*strength;
  const foot=Math.max(0,-Math.sin(phase))**2*strength;
  const patch=.47*drift+.33*deep+.20*cross;
  const y=.033*patch+.012*c(v-2*u)+(.069+.015*drift+.006*s(2*u))*ridge;
  const value=clip(.289+.48*ridge+.193*foot-.446*slip+.065*patch+.019*s(7*u-4*v));
  const idx=value*4.999;
  const col=palette[idx|0].clone().lerp(palette[(idx|0)+1],idx%1);
  const glint=clip((ridge-.89)*10);
  col.lerp(palette[5],glint*.63);
  return [y,col];
}

export function createProp(){
  const root=new THREE.Group();
  root.name='모래 물결 바닥';
  const N=104;
  const lattice=[];
  let top=-Infinity;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const sample=ripples(i/N,j/N);
    top=Math.max(top,sample[0]);
    lattice.push(sample);
  }
  const at=(i,j)=>lattice[((j+N)%N)*N+(i+N)%N];
  const height=(i,j)=>at(i,j)[0]-top;
  const pos=[],uv=[],normal=[],colors=[],index=[];
  function vertex(x,y,z,n,co,u,v){
    pos.push(x,y,z); normal.push(...n); colors.push(co.r,co.g,co.b); uv.push(u,v);
    return pos.length/3-1;
  }
  const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d);
  const white=hue(0xffffff);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const u=i/N,v=j/N;
    const nx=height(i-1,j)-height(i+1,j), nz=height(i,j-1)-height(i,j+1);
    const n=new THREE.Vector3(nx,8/N,nz).normalize().toArray();
    const vtx=vertex(u*4-2,height(i,j),v*4-2,n,white,u,v);
    if(i&&j)quad(vtx-N-2,vtx-1,vtx,vtx-N-1);
  }
  const bottom=-.215;
  const sides=[
    [i=>[i,N],[0,0,1]], [i=>[N,N-i],[1,0,0]],
    [i=>[N-i,0],[0,0,-1]], [i=>[0,i],[-1,0,0]]
  ];
  const sideColors=[0xbd763f,0xd48b48,0xb96a39,0xb76737,0x99532f].map(hue);
  for(const [coord,n] of sides){
    for(let k=0;k<=N;k++){
      const [i,j]=coord(k),u=i/N,v=j/N;
      const relief=.004*s(3*u+4*v)+.009*c(v-u+.31);
      const y=height(i,j);
      const ys=[y,y-.014,mix(y-.014,bottom,.57)+relief*.52,mix(y-.014,bottom,.66)+relief*.52,bottom];
      for(let l=0;l<ys.length;l++){
        const color=sideColors[l].clone().multiplyScalar(1+relief*4);
        if(l===0)color.lerp(at(i,j)[1],.39);
        const n0=vertex(u*4-2,ys[l],v*4-2,n,color.multiplyScalar(1.28),.377+k/N*.008,.30+ys[l]*.02);
        if(k&&l)quad(n0-6,n0-5,n0,n0-1);
      }
    }
  }
  const base=pos.length/3;
  for(const [x,z] of [[-2,-2],[2,-2],[2,2],[-2,2]]){
    vertex(x,bottom,z,[0,-1,0],hue(0x704027),x/4+.5,z/4+.5);
  }
  quad(base,base+1,base+2,base+3);
  const geometry=new THREE.BufferGeometry();
  for(const [key,values,stride] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',colors,3]]){
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,stride));
  }
  geometry.setIndex(index);
  const material=new THREE.MeshStandardMaterial({
    name:'Wind-rippled apricot sand • sorted quartz grains',map:wash(),vertexColors:true,roughness:.936
  });
  const dune=new THREE.Mesh(geometry,material);
  dune.name='Four-metre ripple field';
  root.add(dune);
  return root;
}
