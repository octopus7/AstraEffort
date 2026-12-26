import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.84,.49,1.24];

export function createProp(){
  const group=new THREE.Group();
  const pi=Math.PI,s=Math.sin,c=Math.cos,A=Math.abs,cap=x=>Math.min(1,Math.max(0,x));
  let seed=360;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const gauss=x=>Math.exp(-x*x);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function material(name,color,opts={}){return new THREE.MeshStandardMaterial({name,color,roughness:.93,...opts})}
  function add(g,m){const obj=new THREE.Mesh(g,m);group.add(obj);return obj}
  function canvas(lint){
    if(typeof document==='undefined')return null;
    const a=document.createElement('canvas'),W=a.width=1024,H=a.height=1024;
    const ctx=a.getContext('2d'),img=ctx.createImageData(W,H),data=img.data;
    const fibers=Array.from({length:1024},()=>rand()-.5);
    for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
      const u=x/W,v=y/H;
      const wind=.8*s(32*u+12*v)+.33*c(29*v-u*8)+.5*s(61*u-4*v);
      const stripe=s(108*v+wind*2.5+s(12*v+5*u));
      const wave=4*s(35*v+wind)+6*s(89*v-u*2+wind)+2*c(91*u+7*wind);
      const slub=lint?9*stripe+wave+2*s(257*v+8*wind)+24*(rand()-.5):
        wave*.65+fibers[x>>2]*13+fibers[y>>2]*11+24*(rand()-.5)
        +((x%4===0||y%4===0)?-15:8)+((x+y)%8===3?9:0);
      const val=lint?231:216;
      const sel=A(.5-u),bar=!lint&&(A(sel-.36)<.006||A(sel-.34)<.002);
      data[k]=(bar?111:val)+slub;
      data[k+1]=(bar?116:val)+slub;
      data[k+2]=(bar?143:val)+slub;data[k+3]=255;
    }
    ctx.putImageData(img,0,0);
    ctx.lineWidth=1.2;
    for(let i=0;i<(lint?32000:13000);i++){
      const x=rand()*W,y=rand()*H;
      ctx.strokeStyle=i%3?'#fffceb68':'#76513430';ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+3,y-7+rand()*14,x+4+rand()*10,y-4+rand()*8);
      ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(a);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=8;return tex;
  }
  const lint=material('Teased raw cotton',0xf7ebd8,{map:canvas(true),vertexColors:true,side:THREE.DoubleSide});
  const cloth=material('Faded flax bale bagging with indigo tracers',0xdab682,{map:canvas(false),vertexColors:true,side:THREE.DoubleSide});
  const band=material('Oxidised blue iron hoop',0xffffff,{vertexColors:true,metalness:.48,roughness:.53,side:THREE.DoubleSide});
  const clip=material('Worn iron bale tie clasp',0x8c6345,{metalness:.53,roughness:.48});
  const black=material('Creased iron return',0x414343,{metalness:.5,roughness:.4});
  const stitch=material('Torn flax yarn',0xc19962);
  function patch(w,h,material,fn){
    const pos=[],uv=[],rgb=[],index=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const [p,U,V,L]=fn(i/w,j/h,i,j);
      pos.push(p.x,p.y,p.z);uv.push(U,V);
      if(typeof L==='number')rgb.push(L,L,L);else rgb.push(L.r,L.g,L.b);
      const k=i+j*(w+1);
      if(i<w&&j<h)index.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2);
    }
    const g=new THREE.BufferGeometry();
    for(let [s,values,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(s,new THREE.Float32BufferAttribute(values,n));
    g.setIndex(index);g.computeVertexNormals();return add(g,material);
  }
  // A soft, squared bale section. Six ties indent the lint where it leaves the press.
  const ties=[-.563,-.347,-.115,.115,.344,.558];
  const tieX=(j,t)=>ties[j]+.008*s(t*pi/4+j*2.7)+.004*c(t*pi/2+j);
  function weight(x,t){
    let dist=2;
    for(let j=0;j<6;j++)dist=Math.min(dist,A(x-tieX(j,t)));
    return gauss(dist/.056);
  }
  function section(t){
    const a=(t+8)%8,b=a<=4?a:8-a,k=b<=2?b:4-b;
    const round=Math.pow(Math.max(0,.38-A(1-k)),2)/1.52;
    const y=(b<=2?1:-1)*(Math.min(1,2-k)-round);
    const z=(a<4?1:-1)*(Math.min(k,1)-round);
    return [y,z];
  }
  function surface(x,t,layer=0,lift=0){
    const [Y,Z]=section(t),a=t*pi/4;
    const res=weight(x,t),corner=cap((A(x)-.605)/.094);
    const end=Math.sqrt(Math.max(.00002,1-corner*corner));
    const puff=(1-res)*end,fiber=(layer===0?1:.38)*(1-res);
    const line=Y+.035*s(14*x+4*Z)+.019*c(19*x+2*Z);
    const crimp=.008*s(x*36+a*4)+.005*c(x*67-7*a)+.005*c(a*13-21*x);
    const lintWave=.013*s(line*25)+.005*c(line*43+x*9)+.007*s(8*x+21*a)+.005*s(11*a+72*x);
    const pressure=.028*res;
    const size=.35-pressure-.022*corner+.017*puff+layer+lift;
    const capLine=Y*end+.044*s(7*Z*end)+.036*c(4*Y*end+Z*end);
    const bulgeX=Math.sign(x)*corner*(.014*s(capLine*19+Z*end)+.011*c(Z*end*12+Y*end)+.006*s(capLine*32+8*Z*end));
    const X=x+bulgeX+Math.sign(x)*corner*corner*layer*1.7;
    const ySize=size+.015+fiber*crimp+.006*s(13*x+5*a);
    const tuft=.021*Math.pow(.5+.5*c(25*Y+26*x+s(21*x-7*Y)),3)*gauss(Y/.53);
    const zSize=size-.009+fiber*(lintWave+tuft)+.007*s(13*x-3*a);
    const Y0=.378+Y*end*ySize;
    const Z0=Z*end*zSize;
    return V(X,Math.max(0,Y0),Z0);
  }
  const cols=[-.699,-.695,-.682,-.665,-.642];
  for(let j=0;j<=60;j++)cols.push(-.62+1.24*j/60);
  cols.push(.642,.665,.682,.695,.699);
  const core=cols.slice(5,-5);
  for(let i=1;i<=10;i++){
    const e=.605+.094*s(.16+(pi/2-.16)*i/10);
    core.unshift(-e);core.push(e);
  }
  patch(core.length-1,72,lint,(u,v,i)=>{
    const t=(v-.5)*8,x=core[i],p=surface(x,t);
    const l=.92-.23*weight(x,t)+.05*s(p.y*42+x*9)+.06*c(x*31+.7*t)-.18*gauss(p.y/.16);
    return A(x)>.65?[p,.5+p.z,p.y,l]:[p,x*.67+.5,v*2,l];
  });
  // Top and bottom pack cloths. Leave the lint visible along the open sides.
  function reach(x,side,bottom){
    const wave=.068*s(27*x+side)+.046*c(41*x+side*3)+.023*c(79*x+bottom);
    const rip=.21*gauss((x+.21*side)/.06)+.16*gauss((x-.43*side)/.048);
    return (bottom?1.36:1.47)+wave-rip*(bottom?.45:1);
  }
  function edge(x,side,bottom){
    return (bottom?4:0)+side*reach(x,side,bottom);
  }
  function blanket(x,t,h){
    const ruffle=(.006*s(49*x+t*3)+.005*c(x*31-t*7))*(1-weight(x,t));
    const q=surface(x,t,.024,ruffle+.004*h*gauss((1-h)/.08));
    return q;
  }
  for(const bottom of [0,1]){
    patch(cols.length-5,22,cloth,(u,v,i,j)=>{
      const x=cols[i+2],side=v<.5?-1:1,f=A(2*v-1);
      const t=(bottom?4:0)+side*(f*1.425+(reach(x,side,bottom)-1.425)*f*f);
      const p=blanket(x,t,f);
      const color=.97-.18*weight(x,t)+.055*s(8*t-21*x)-.19*gauss(p.y/.12)+(j===0||j===22?-.32:0);
      return [p,u,v,color];
    });
    for(let side of [-1,1]){
      patch(cols.length-5,2,cloth,(u,v,i)=>{
        const x=cols[i+2],t=edge(x,side,bottom);
        const p=blanket(x,t,1);
        p.y+=v*(bottom?-.007:.007);p.z-=v*side*(bottom?-1:1)*.028;
        return [p,u,v*.1,.76-v*.33];
      });
      for(let k=0;k<23;k++){
        const x=-.63+1.26*rand(),t=edge(x,side,bottom),p=blanket(x,t,1);
        if(weight(x,t)>.45)continue;
        const a=V(.012*(rand()-.5),-(.008+.019*rand()),side*(bottom?-1:1)*.008);
        const curve=new THREE.QuadraticBezierCurve3(p,p.clone().addScaledVector(a,.5).add(V(.006,0,0)),p.clone().add(a));
        add(new THREE.TubeGeometry(curve,2,.0015,3,false),stitch);
      }
    }
  }
  function plate(at,w,h,d,material,theta=0){
    const obj=add(new RoundedBoxGeometry(w,h,d,1,.002),material);
    obj.position.copy(at);obj.rotation.z=theta;
  }
  for(let j=0;j<6;j++){
    // Blue-black hoop iron, rubbed and oxidised along the turned edges.
    const hue=['#473a30','#a9754e','#596168','#495459','#7e674e','#433829'];
    const width=[-.019,-.017,-.015,.014,.017,.019];
    patch(5,64,band,(u,v,i)=>{
      const t=v*8,x=tieX(j,t)+width[i],rim=i===0||i===5;
      const p=surface(x,t,.039,rim?-.021:0);
      const color=new THREE.Color(hue[i]).multiplyScalar(.93+.14*c(7*t+j)+.07*s(19*t+j*9));
      return [p,u,v,color];
    });
    const t=2+.165*s(j*3.6),x=tieX(j,t),p=surface(x,t,.039);
    plate(p.clone().add(V(0,.002,.004)),.039,.112,.009,black,.015);
    for(const side of [-1,1]){
      plate(p.clone().add(V(side*.026,0,.01)),.008,.057,.011,clip);
      plate(p.clone().add(V(0,side*.026,.013)),.058,.01,.013,clip);
    }
    plate(p.clone().add(V(0,.003,.019)),.036,.022,.006,clip);
  }
  return group;
}
