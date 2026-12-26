import * as THREE from 'three';

// 2 m half bay. X = -1..1, sill datum Y = 0, height 3 m, Z = +/-.125.
// +Z faces the street. Cut stretchers continue through the ends on alternate courses.
export const view=[.53,.284,1];

// The clay texture is shared by the whole bond. Colours, joint shadows and the
// areas of damp near the foot are carried by the individual bricks' vertices.
function firedClay() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas'), n=768;
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'), img=ctx.createImageData(n,n);
  let seed=594859;
  function random() { seed=seed*16807%2147483647; return seed/2147483647; }
  const noise=new Float32Array(n*n);
  for(const [count,weight,aspect] of [[8,13,2],[21,16,2],[48,11,1],[96,8,2],[192,10,1]]) {
    const m=count*aspect,values=new Float32Array(count*m);
    for(let i=0;i<values.length;i++)values[i]=random()-.5;
    for(let y=0;y<n;y++) {
      const v=y*m/n, j=Math.floor(v),a=v-j,lo=count*j,hi=count*((j+1)%m);
      for(let x=0;x<n;x++){
        const u=x*count/n,i=Math.floor(u),k=(i+1)%count,b=u-i;
        noise[y*n+x]+=weight*((1-a)*((1-b)*values[lo+i]+b*values[lo+k])+a*((1-b)*values[hi+i]+b*values[hi+k]));
      }
    }
  }
  for(let i=0;i<noise.length;i++){
    const c=239+noise[i]+(random()-.5)*14;
    img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=c;
    img.data[i*4+3]=255;
  }
  ctx.putImageData(img,0,0);
  for(let i=0;i<2600;i++){
    const x=n*random(),y=n*random(),s=.4+random()**4*2.1;
    ctx.fillStyle=i%3===1?'rgba(255,250,231,.6)':'rgba(100,70,66,.18)';
    ctx.beginPath();ctx.ellipse(x,y,s*(1+random()),s*.69,(random()-.5)*1.6,0,Math.PI*2);ctx.fill();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Sand grains and hand struck folds';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Row house | half bay in rubbed red brick';
  let seed=594;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  const clay=firedClay();
  const base=new THREE.Color(0xa7543c);
  const brick=new THREE.MeshStandardMaterial({
    name:'Hand moulded red clay with iron rich headers',color:0xffffff,vertexColors:true,
    metalness:0,roughness:.84,map:clay
  });
  const mortar=new THREE.MeshStandardMaterial({
    name:'Raked warm limestone mortar',color:0xbda994,roughness:.97,map:clay
  });
  const bed=new THREE.Mesh(new THREE.BoxGeometry(1.972,2.977,.224),mortar);
  bed.name='Continuous mortar bed';bed.position.y=1.5;root.add(bed);
  const pos=[],normal=[],uv=[],rgb=[],index=[];
  const colour=new THREE.Color();
  function vertex(x,y,z,nx,ny,nz,s,t,v){
    const l=Math.hypot(nx,ny,nz);
    pos.push(x,y,z);normal.push(nx/l,ny/l,nz/l);
    uv.push(s,t);rgb.push(colour.r*v,colour.g*v,colour.b*v);
  }
  function block(x0,x1,row,half,j) {
    const left=x0< -1, right=x1>1;
    const a=left?-1:x0+.004+rand()*.002;
    const b=right?1:x1-.004-rand()*.002;
    const y0=row===0?0:row*.125+.0045+rand()*.002;
    const y1=row===23?3:(row+1)*.125-.0045-rand()*.002;
    const cx=(a+b)*.5,cy=(y0+y1)*.5;
    const face=half?.125:.121+rand()*.0037;
    const datum=half?.125:.1215+rand()*.0034;
    const rough=.003+rand()*.0025;
    const baseValue=.99+.22*rand();
    colour.copy(base);
    if(row<2)colour.lerp(new THREE.Color(0x694037),.59-.21*row);
    if(row===2) colour.lerp(new THREE.Color(0x743829),.48);
    if(half) {
      const accent=(j%2===0);
      if(row===20)colour.set(accent?0x8d4130:0xc1774a);
      else if(row===3)colour.set(accent?0x904630:0xab553f);
      else colour.set(accent?0x9f4634:0xb05d40);
    } else if(row===19||row===21)colour.lerp(new THREE.Color(0x813626),.37);
    colour.offsetHSL((rand()-.5)*.017,(rand()-.5)*.065,(rand()-.5)*.05);
    const cracks=Array.from({length:4},()=>.003+rand()*.005+Math.pow(rand(),10)*.012);
    const lean=(row===23||row===0)?0:(rand()-.5)*.0033;
    const u0=rand(),v0=rand();
    const toner=Array.from({length:8},()=>.94+rand()*.1);
    // The two front bevel loops blend into the flat bed. Unequal mitres suggest
    // knocks from transport and handling. Cut ends stay square to the bay boundary.
    for(const side of [1,-1]) {
      const z=side===1?face:datum;
      const offset=pos.length/3;
      for(const [inset,back,slope,light] of [[rough+.0016,0,.045,1],[.0013,.0018,.67,1.015],[0,rough+.003,2.8,.8]]) {
        const xA=a+(left?0:inset),xB=b-(right?0:inset);
        const bottom=y0+inset,top=y1-inset;
        const r=cracks.map((c,k)=>((k===0||k===3)&&left||(k===1||k===2)&&right)?.00015:c+inset*.38);
        const ring=[[xA+r[0],bottom,-.29,-1],[xB-r[1],bottom,.29,-1],
          [xB,bottom+r[1],1,-.29],[xB,top-r[2],1,.29],
          [xB-r[2],top,.29,1],[xA+r[3],top,-.29,1],
          [xA,top-r[3],-1,.29],[xA,bottom+r[0],-1,-.29]];
        for(let k=0;k<8;k++){
          const [x,y,nx,ny]=ring[k];
          const yy=y+lean*((x-cx)/(b-a));
          const c=light*baseValue*toner[k]*(ny<0?.955:1);
          vertex(x,yy,side*(z-back),nx*slope,ny*slope,side,u0+x,v0+yy,c);
        }
      }
      const center=pos.length/3;
      vertex(cx,cy,side*z,0,0,side,cx+u0,cy+v0,baseValue*1.035);
      for(let k=0;k<8;k++){
        const next=(k+1)%8;
        index.push(center,offset+(side>0?k:next),offset+(side>0?next:k));
        for(let l=0;l<2;l++){
          const p=offset+k+l*8,q=offset+next+l*8;
          if(side===1)index.push(p,p+8,q,q,p+8,q+8);
          else index.push(p,q,p+8,q,q+8,p+8);
        }
      }
    }
    // Square reveals at the ends use a separate UV plane, without smearing the grain.
    const start=pos.length/3-50;
    for(let i=0;i<8;i++){
      const p=start+16+i,q=start+16+(i+1)%8;
      const v=pos.length/3;
      const nx=pos[q*3+1]-pos[p*3+1],ny=pos[p*3]-pos[q*3];
      const vertical=Math.abs(nx)>Math.abs(ny);
      for(const p0 of [p,p+25,q,q+25]){
        const x=pos[3*p0],y=pos[3*p0+1],z=pos[3*p0+2];
        vertex(x,y,z,nx,ny,0,u0+z,v0+(vertical?y:x),.96*baseValue);
      }
      index.push(v,v+1,v+2,v+1,v+3,v+2);
    }
  }
  for(let row=0;row<24;row++) {
    const half=row===3||row===20||row===23;
    const step=half?.125:.25;
    const start=-1-(half?.0625:row%2===0?0:.125);
    for(let j=0;start+j*step<1;j++)block(start+j*step,start+(j+1)*step,row,half,j);
  }
  const geo=new THREE.BufferGeometry();
  geo.setIndex(index);
  for(const [key,a,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',rgb,3]]) {
    if(!a.every(Number.isFinite))throw new Error('Invalid brick '+key);
    geo.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  }
  const field=new THREE.Mesh(geo,brick);
  field.name='Running bond, plinth and patterned header courses';
  root.add(field);
  return root;
}
