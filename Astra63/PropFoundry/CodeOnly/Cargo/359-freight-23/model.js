import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[1.83,.72,1];
const tau=Math.PI*2;

function paintedSurface(name,w,h,draw){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const texture=new THREE.CanvasTexture(canvas);
  texture.name=name;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=8;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  return texture;
}

// Relief and mill scale on hot rolled reinforcing stock.
function scaleMap(rnd){
  return paintedSurface('Rolled ribs, mottled mill scale and bloom',1536,256,(c,w,h)=>{
    c.fillStyle='#a8b1ba'; c.fillRect(0,0,w,h);
    for(let k=0;k<1900;k++){
      const y=rnd()*h;
      c.fillStyle=k%3?'rgba(33,44,61,.14)':'rgba(204,225,229,.24)';
      c.fillRect(rnd()*w,y,rnd()*120,rnd()*4);
    }
    for(let k=0;k<70;k++){
      const x=rnd()*w,y=rnd()*h;
      const amp=5+rnd()*43;
      for(let b=0;b<70;b++){
        c.fillStyle=b%3?'rgba(107,58,39,.19)':'rgba(205,117,68,.23)';
        const dx=amp*(rnd()+rnd()-1),dy=.5*amp*(rnd()+rnd()-1);
        c.fillRect(x+dx,y+dy,rnd()*13+1,rnd()*6+1);
      }
    }
    for(let side=0;side<2;side++){
      const y=side*128;
      for(let i=-1;i<=20;i++){
        const x=i*w/20+side*38;
        for(const [dx,width,clr] of [[4,17,'rgba(29,37,49,.56)'],[1,13,'#7a8288'],
            [-3,7,'#bfc3c6'],[-6,3,'#d0d5d2']]){
          c.beginPath();
          c.moveTo(x+dx,y+9);
          c.quadraticCurveTo(x-18+dx,y+35,x+dx-45,y+119);
          c.lineWidth=width;
          c.strokeStyle=clr;
          c.stroke();
        }
      }
      c.fillStyle='#69727b'; c.fillRect(0,y,w,8);
      c.fillStyle='#c5cbcc'; c.fillRect(0,y,w,3);
    }
    for(let i=0;i<18000;i++){
      c.fillStyle=i%2?'rgba(42,52,61,.27)':'rgba(162,99,61,.26)';
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*6,1+rnd()*2);
    }
  });
}
function dunnageMap(rnd){
  return paintedSurface('Coarse cut oak',768,192,(c,w,h)=>{
    c.fillStyle='#e4c291'; c.fillRect(0,0,w,h);
    for(let i=0;i<570;i++){
      const x=rnd()*w-140,y=rnd()*h;
      c.strokeStyle=i%2?'rgba(101,48,26,.25)':'rgba(251,211,161,.55)';
      c.lineWidth=.6+rnd()*2.2;
      c.beginPath(); c.moveTo(x,y);
      c.bezierCurveTo(x+70,y+rnd()*8,x+90,y+3,x+145+rnd()*181,y);
      c.stroke();
    }
  });
}

export function createProp(){
  const rack=new THREE.Group();
  rack.name='Five lots of reinforcing bar on chocked bearers';
  let seed=311771;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function material(name,color,roughness,metalness,extra={}){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
    m.name=name;
    return m;
  }
  function mesh(g,m,x=0,y=0,z=0){
    const part=new THREE.Mesh(g,m);
    part.position.set(x,y,z);
    rack.add(part);
    return part;
  }
  const bars=material('Hot rolled blue steel',0xe8ecf2,.56,.55,
    {vertexColors:true,map:scaleMap(rnd)});
  const shearMap=paintedSurface('Rolled lips and shear scratches',128,128,(c,w,h)=>{
    const tone=c.createRadialGradient(64,64,8,64,64,63);
    tone.addColorStop(0,'#fafaf8');
    tone.addColorStop(.75,'#e7e2db');
    tone.addColorStop(.88,'#fff9f1');
    tone.addColorStop(1,'#a99f96');
    c.fillStyle=tone; c.fillRect(0,0,w,h);
    for(let k=0;k<230;k++){
      c.fillStyle=k%3?'rgba(50,48,47,.22)':'rgba(255,255,255,.45)';
      c.fillRect((k*57)%129,(k*43)%127,2+(k*9)%26,.5+k%2);
    }
  });
  const cut=material('Sheared steel ends',0xffffff,.52,.52,{vertexColors:true,map:shearMap});
  const bands=material('Blued hoop iron',0x214752,.49,.61);
  const seal=material('Copper washed binding clips',0xb56c38,.46,.63);
  const pin=material('Peened iron',0x555252,.66,.62);
  const map=dunnageMap(rnd);
  const timber=material('Creosoted oak runners',0x97613e,.79,0,{map});
  const packing=material('Rough ash chocks',0xba834e,.82,0,{map});

  // Shared buffers retain the sheared end and edge finish of each individual rod.
  function buffer(){return {pos:[],n:[],uv:[],c:[],tri:[]}}
  const shank=buffer(),end=buffer();
  function emit(b,m){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(b.tri);
    mesh(g,m);
  }
  function vertex(b,x,y,z,nx,ny,nz,u,v,color){
    b.pos.push(x,y,z); b.n.push(nx,ny,nz); b.uv.push(u,v);
    b.c.push(color.r,color.g,color.b);
  }
  const rad=.023, pitch=.0467, row=pitch*Math.sqrt(3)/2;
  const half=rad+2*row;
  const cuts=[0x929d9e,0x9d9c95,0x88959c,0xa99986,0x8696a0];
  const body=[0x9daec2,0x869eb1,0x99a8b3,0xb59d8f,0x8ca0b2];
  function rod(x,y,z,outside,pack){
    const len=2.708+rnd()*.065;
    const shift=rnd(),roll=rnd();
    const ends=[x-len/2,x+len/2];
    const shade=new THREE.Color(body[Math.floor(rnd()*body.length)])
      .multiplyScalar((.94+rnd()*.36)*(outside?1:.78));
    const tone=new THREE.Color(cuts[Math.floor(rnd()*cuts.length)])
      .multiplyScalar(.99+rnd()*.53);
    if((pack===3||pack===1)&&rnd()<.24) tone.lerp(new THREE.Color(0xa95835),.74);
    const n=outside?16:12;
    const first=shank.pos.length/3;
    for(const sign of [-1,1]){
      const X=ends[sign===1?1:0];
      const firstCap=end.pos.length/3;
      vertex(end,X,y,z,sign,0,0,.5,.5,tone);
      for(let k=0;k<=n;k++){
        const a=tau*k/n,ny=Math.cos(a),nz=Math.sin(a);
        const Y=y+rad*ny,Z=z+rad*nz;
        vertex(shank,X-sign*.0022,Y,Z,0,ny,nz,shift+X/.84,k/n+roll,shade);
        const rim=tone.clone().multiplyScalar(1.22+rnd()*.49);
        const color=tone.clone().multiplyScalar(.86+.12*rnd());
        vertex(end,X,y+ny*.0206,z+nz*.0206,sign,0,0,.5+.485*ny,.5+.485*nz,color);
        vertex(end,X,y+ny*.0206,z+nz*.0206,.805*sign,.593*ny,.593*nz,.5,.5,rim);
        vertex(end,X-sign*.0022,Y,Z,.4*sign,.9165*ny,.9165*nz,ny,nz,
          shade.clone().multiplyScalar(.58));
        if(k<n){
          const j=firstCap+k*3+1;
          if(sign>0)end.tri.push(firstCap,j,j+3,j+1,j+2,j+4,j+2,j+5,j+4);
          else end.tri.push(firstCap,j+3,j,j+1,j+4,j+2,j+2,j+4,j+5);
          if(sign<0){
            const i=first+k;
            shank.tri.push(i,i+1,i+n+1,i+n+1,i+1,i+n+2);
          }
        }
      }
    }
  }
  function tie(x,y,z){
    // Thin folded strap following tangent lines between the six corner rods.
    const positions=[], index=[];
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      for(let j=0;j<=4;j++){
        const b=a+(j/4-.5)*tau/6;
        for(const [u,r] of [[-.018,.0228],[-.018,.0258],[-.016,.0272],
          [.016,.0272],[.018,.0258],[.018,.0228]]) {
          positions.push(x+u,y+2*pitch*Math.sin(a)+r*Math.sin(b),
            z+2*pitch*Math.cos(a)+r*Math.cos(b));
        }
      }
    }
    for(let k=0;k<30;k++){
      for(let j=0;j<6;j++){
        const a=6*k+j,b=6*k+(j+1)%6,c=6*((k+1)%30)+j,d=6*((k+1)%30)+(j+1)%6;
        index.push(a,b,c,c,b,d);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(index);
    g.computeVertexNormals();
    mesh(g,bands);
    const h=y+half+.0044;
    mesh(new RoundedBoxGeometry(.044,.008,.067,1,.002),seal,x,h,z);
    for(const s of [-1,1]){
      mesh(new THREE.CylinderGeometry(.005,.0065,.003,8),pin,x,h+.005,z+s*.018);
    }
  }

  const bearH=.093, spacerH=.063, stride=.253;
  for(let tier=0;tier<2;tier++){
    const base=bearH+tier*(2*half+spacerH);
    for(let i=0;i<3-tier;i++){
      const z=(i-1+tier/2)*stride;
      const x=.025*Math.sin((i+tier*2)*3.87);
      for(let k=-2;k<=2;k++){
        const n=5-Math.abs(k);
        for(let j=0;j<n;j++){
          rod(x+.076*(rnd()-.5),base+half+row*k,z+pitch*(j-(n-1)/2),
            Math.abs(k)===2||!j||j===n-1,i+3*tier);
        }
      }
      for(const dx of [-1.105,.027,1.103]) tie(x+dx+randOffset(),base+half,z);
    }
    for(const x of [-.808,.808]){
      const h=tier?spacerH:bearH;
      const length=tier?.656:.916;
      const width=tier?.104:.134;
      const beam=new RoundedBoxGeometry(width,h,length,1,.006);
      const p=beam.attributes.position,n=beam.attributes.normal,uv=beam.attributes.uv;
      const a=rnd()*.4;
      for(let k=0;k<p.count;k++) {
        uv.setXY(k,p.getZ(k)+p.getX(k)*.25+a,
          Math.abs(n.getY(k))>.6?p.getX(k)*6:p.getY(k)*7);
      }
      mesh(beam,tier?packing:timber,x,base-h/2,0);
      for(const sign of [-1,1]){
        const z=sign*(stride*(1-.5*tier)+.069);
        const shape=new THREE.Shape();
        shape.moveTo(0,0); shape.lineTo(.119,0); shape.lineTo(.119,.064);
        shape.lineTo(.051,.064); shape.closePath();
        const chock=new THREE.ExtrudeGeometry(shape,{depth:width*.76,
          bevelSize:.002,bevelThickness:.002,bevelSegments:1});
        const block=mesh(chock,packing,x+sign*width*.38,base+.002,z);
        block.rotation.y=-sign*Math.PI/2;
        for(const dx of [-.022,.022]){
          mesh(new THREE.CylinderGeometry(.007,.0078,.0042,8),pin,
            x+dx,base+.07,z+sign*.088);
        }
      }
    }
  }
  function randOffset(){return .051*(rnd()-.5)}
  emit(shank,bars);
  emit(end,cut);
  const center=new THREE.Box3().setFromObject(rack,true).getCenter(new THREE.Vector3());
  rack.position.x=-center.x;
  return rack;
}
