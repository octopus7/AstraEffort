import * as THREE from 'three';

// Half factory bay. 2 m X × 4 m Y × 0.35 m Z, bottom centre on the 1 m grid.
// +Z faces the street. Flush X cuts at ±1 m meet the 4 m wall's 250 × 125 mm bond.
export const view = [.65,.32,1];

function kilnTexture() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),n=384;
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n);
  let seed=430027;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const field=Float32Array.from({length:128*128},()=>random()-.5);
  // Periodic value noise, varying from patches of salt to tiny sand inclusions.
  const noise=(x,y,w,h)=>{
    const u=x*w/n,v=y*h/n,i=Math.floor(u),j=Math.floor(v);
    const t=u-i,q=v-j;
    const a=t*t*(3-2*t),b=q*q*(3-2*q);
    const f=(p,k)=>field[(p%w)+(k%h)*128];
    return ((1-a)*f(i,j)+a*f(i+1,j))*(1-b)+((1-a)*f(i,j+1)+a*f(i+1,j+1))*b;
  };
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
    const dust=noise(x,y,5,8)*25+noise(x,y,21,19)*19;
    const sand=noise(x,y,51,112)*26+(random()-.5)*26;
    const pit=random();
    const t=230+dust+sand+(pit<.014?-58:pit>.985?21:0);
    img.data[k]=t; img.data[k+1]=t+dust*.18; img.data[k+2]=t+dust*.27; img.data[k+3]=255;
  }
  ctx.putImageData(img,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Fired clay grit and lime bloom';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  return texture;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Half-bay factory brick infill';
  const map=kilnTexture();
  const brick=new THREE.MeshStandardMaterial({name:'Oxide-red fired clay',color:0xffffff,
    vertexColors:true,map,roughness:.87});
  const lime=new THREE.MeshStandardMaterial({name:'Raked warm lime mortar',color:0xc0b39d,
    map,roughness:.96});
  const core=new THREE.BoxGeometry(1.976,3.998,.318);
  const mortar=new THREE.Mesh(core,lime);
  mortar.name='Lime bedding';
  mortar.position.y=2;
  const uv=core.attributes.uv,p=core.attributes.position;
  for(let i=0;i<uv.count;i++){
    const axis=Math.floor(i/8);
    uv.setXY(i,(axis===0?p.getZ(i):p.getX(i))*1.54,(axis===1?p.getZ(i):p.getY(i))*1.54);
  }
  root.add(mortar);

  // The kiln variation is tied to the course and wrapped at the cut through a brick.
  const pos=[],tex=[],tints=[];
  function vertex(v,axis){
    pos.push(v[0],v[1],v[2]);
    tex.push(((axis===0?v[2]:v[0])+v[6])*1.54,((axis===1?v[2]:v[1])+v[7])*1.54);
    tints.push(v[3],v[4],v[5]);
  }
  function tri(a,b,c,axis=2){
    vertex(a,axis); vertex(b,axis); vertex(c,axis);
  }
  function quad(a,b,c,d,axis=2){
    tri(a,b,c,axis); tri(a,c,d,axis);
  }
  for(let row=0;row<32;row++){
    const header=(row%7===3 || row===31);
    const count=header?16:8, step=2/count, offset=row%2?.5:0;
    for(let k=0;k<count+offset;k++){
      let seed=(((row*5453+(k%count)*1097+13)*26947)>>>0);
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const signed=()=>random()*2-1;
      const start=-1+(k-offset)*step,end=start+step;
      const cutL=start< -1,cutR=end>1;
      const x0=cutL?-1:start+.0048+.0016*signed();
      const x1=cutR?1:end-.0048+.0016*signed();
      const y0=row===0?0:row*.125+.005+.0019*signed();
      const y1=row===31?4:(row+1)*.125-.005+.0019*signed();
      const corners=Array.from({length:4},()=>.002+random()*.005+(random()<.091?random()*.014:0));
      const bevel=.003+random()*.0035;
      const depth=(header?.174:.172)+.001*signed();
      const patches=[random()*.6,random()*.6];
      const tone=signed(),firing=signed(),rare=random();
      const scale=(row<3?.88:header?.965:1)*(rare<.047?.77:rare>.948?1.126:1);
      const red=167+tone*11+firing*6;
      const green=84+tone*9-firing*5;
      const blue=60+tone*9-firing*4;
      const tint=new THREE.Color().setRGB(red/255,green/255,blue/255,THREE.SRGBColorSpace);
      tint.multiplyScalar(scale*1.23);
      // Individual clipped corners keep the raked joints legible at grazing angles.
      function ring(side,face){
        const d=face?bevel:0;
        const l=x0+(cutL?0:d),r=x1-(cutR?0:d),b=y0+d,t=y1-d;
        const [bl,br,tr,tl]=corners;
        const z=side*(depth-(face?0:bevel*1.3));
        return [[l+bl,b],[r-br,b],[r,b+br],[r,t-tr],[r-tr,t],[l+tl,t],[l,t-tl],[l,b+bl]]
          .map(([x,y],i)=>{
            const light=(face?1:.78)*(1+.042*Math.sin(x*12+y*4)+.03*Math.sin(i*1.86+firing));
            const stain=(y<.41?Math.max(0,.35-y)*.34:0);
            return [x,y,z,tint.r*light*(1-stain),tint.g*light,tint.b*light,
              patches[0]+(cutL?2:0),patches[1]];
          });
      }
      const rim=ring(1,false),face=ring(1,true),back=ring(-1,true),rear=ring(-1,false);
      for(let i=1;i<7;i++){
        tri(face[0],face[i],face[i+1]);
        tri(back[0],back[i+1],back[i]);
      }
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        quad(rim[i],rim[j],face[j],face[i]);
        quad(rear[i],back[i],back[j],rear[j]);
        const projection=Math.abs(rim[i][0]-rim[j][0])>Math.abs(rim[i][1]-rim[j][1])?1:0;
        // A stretcher and a half-header return across the thickness at each end.
        if((i===2 && end>=1)||(i===6 && start<=-1)){
          const split=(row%2===0?.059:-.059)*(i===2?1:-1);
          const edgeAt=(p,z,recess=0)=>[p[0]+(i===2?-recess:recess),p[1],z,...p.slice(3)];
          const gap=(p,z)=>[p[0]+(i===2?-.005:.005),p[1],z,.458,.382,.313,p[6],p[7]];
          const a=rim[i],b=rim[j];
          const A=edgeAt(a,split+.008),B=edgeAt(b,split+.008);
          const C=edgeAt(a,split+.004,.005),D=edgeAt(b,split+.004,.005);
          const E=edgeAt(a,split-.004,.005),F=edgeAt(b,split-.004,.005);
          const G=edgeAt(a,split-.008),H=edgeAt(b,split-.008);
          quad(a,A,B,b,0);
          quad(A,C,D,B,0);
          quad(gap(a,C[2]),gap(a,E[2]),gap(b,F[2]),gap(b,D[2]),0);
          quad(E,G,H,F,0);
          quad(G,rear[i],rear[j],H,0);
          quad(A,G,E,C,1); quad(B,D,F,H,1);
        } else quad(rim[i],rear[i],rear[j],rim[j],projection);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
  g.computeVertexNormals();
  const leaves=new THREE.Mesh(g,brick);
  leaves.name='Thirty-two courses of common bond';
  root.add(leaves);
  return root;
}
