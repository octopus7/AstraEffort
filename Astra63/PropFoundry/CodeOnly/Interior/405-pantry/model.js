import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Full picking crate. Outside dimensions 52.6 × 34.4 cm, floor centered at y=0.
export const view = [.59,.67,1];
const {PI,cos,sin} = Math;
const TAU=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=hex=>new THREE.Color(hex);

function randomSeries(seed) {
  return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}

function add(group,geo,label,options) {
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,...options});
  mat.name=label;
  const object=new THREE.Mesh(geo,mat);
  object.name=label;
  group.add(object);
}

function pine() {
  if (typeof document === 'undefined') return null;
  const c=document.createElement('canvas');
  c.width=1024;
  c.height=512;
  const ctx=c.getContext('2d'), rand=randomSeries(971);
  ctx.fillStyle='#f0cd97';
  ctx.fillRect(0,0,c.width,c.height);
  const knots=[[240,80,45,19],[611,195,34,12],[817,311,46,18],[320,432,27,10]];
  function brush(coords,tint) {
    ctx.fillStyle=tint;
    ctx.beginPath();
    for (const [x,y] of coords) ctx.lineTo(x,y);
    ctx.closePath(); ctx.fill();
  }
  function warp(x,y) {
    let v=y+5*sin(x*.009+y*.042)+2*cos(x*.021-y*.06);
    for (const [a,b,w,h] of knots) {
      const dx=(x-a)/w,dy=(y-b)/h;
      v+=Math.sign(dy)*h*1.3*Math.exp(-.31*dx*dx-.64*Math.abs(dy));
    }
    return v;
  }
  for (let i=0;i<490;++i) {
    const length=i<44?970:37+525*rand();
    const wide=i<44?7+rand()*29:.52+2.15*rand()**2;
    const x=rand()*1224-180,y=rand()*528-8;
    const shade=i<44?(i%2?'#8c53231c':'#fffbe23a'):(i%3?'#92401b42':'#ffffdf6b');
    const bottom=[],top=[];
    for (let j=0;j<=36;++j) {
      const t=j/36,X=x+t*length,Y=warp(X,y);
      const w=sin(t*PI)**.64*wide*(.7+.24*rand()+.2*sin(X*.03));
      bottom.push([X,Y-w]);
      top.push([X,Y+w]);
    }
    brush(top.concat(bottom.reverse()),shade);
  }
  for (const [x,y,w,h] of knots) {
    for (const [k,c] of ['#77361380','#eac487','#bf7e51','#f1c789','#925634','#b77b41','#67432c'].entries()) {
      const s=1.2-k*.162,ps=[];
      for (let j=0;j<27;++j) {
        const t=TAU*j/27;
        const r=s*(1+.106*sin(3*t)+.052*cos(5*t+.17*k));
        ps.push([x+r*w*cos(t)+k*.57,y+r*h*sin(t)-.044*r*w*cos(t)]);
      }
      brush(ps,c);
    }
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function boxwork(root) {
  const boards=[], fasteners=[];
  const rand=randomSeries(405);
  function sawn(pts,depth,center,rotation,tint,slot=false) {
    const shape=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    if (slot) {
      const hole = new THREE.Path();
      hole.moveTo(-.048,.141);
      hole.lineTo(.048,.141);
      hole.absarc(.048,.158,.017,-PI/2,PI/2,false);
      hole.lineTo(-.048,.175);
      hole.absarc(-.048,.158,.017,PI/2,PI*1.5,false);
      shape.holes.push(hole);
    }
    const bevel=.0021;
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5});
    g.clearGroups();
    g.translate(0,0,-depth*.5+bevel);
    const {position:p,normal:n,uv}=g.attributes;
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const colors=[], repeatU=(max.x-min.x)/.552,repeatV=(max.y-min.y)/.293;
    const u0=(1-repeatU)*rand(),v0=(1-repeatV)*rand(),flip=rand()>.5;
    for (let i=0;i<p.count;++i) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
      const dx=Math.abs(nx)>.85?-z*nx:0;
      const dy=Math.abs(ny)>.85?-z*ny:0;
      const u=u0+(x+dx-min.x)/.552, v=v0+(y+dy-min.y)/.293;
      uv.setXY(i,flip?1-u:u,v);
      const wear=slot && Math.abs(x)<.076 && Math.abs(y-.158)<.025 ? .76 : 1;
      const shade=(.72+.25*(y-min.y)/(max.y-min.y))*wear;
      const light=(Math.abs(nz)>.99?1:Math.abs(nz)>.23?1.22:.82)*shade;
      const color=col(tint).multiplyScalar(light);
      colors.push(color.r,color.g,color.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
    g.translate(...center);
    boards.push(g);
  }
  function plank(w,h,d,center,rotation,color) {
    const x=w/2-.0022,y=h/2-.0022;
    const pts=[[-x,-y+.002],[-x+.004,-y],[x-.006,-y],[x,-y+.003],
      [x,y-.004],[x-.003,y],[-x+.002,y],[-x,y-.002]];
    sawn(pts,d,center,rotation,color);
  }
  function nail(x,y,z,angle) {
    const geo=new THREE.LatheGeometry([
      [0,-.002],[.0076,-.002],[.0076,.0003],[.0055,.0006],
      [.0052,.0022],[.0038,.003],[0,.0032]
    ].map(([r,h])=>new THREE.Vector2(r,h)),8).toNonIndexed();
    const p=geo.attributes.position;
    const colors=[];
    for (let i=0;i<p.count;i++) {
      const color=col(p.getY(i)<.0005?0x61412d:p.getY(i)<.0025?0x45484a:0x8c8b81);
      colors.push(color.r,color.g,color.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.rotateX(PI/2);
    geo.rotateZ(rand()*TAU);
    geo.rotateY(angle);
    geo.translate(x,y,z);
    fasteners.push(geo);
  }
  for (let i=0;i<6;++i)
    plank(.513,.0549,.014,[0,.007,(i-2.5)*.056],[-PI/2,0,0],i%2?0xc99568:0xc4a27a);
  for (const side of [-1,1]) {
    for (const end of [-1,1]) {
      plank(.136,.028,.027,[end*.232,.082,side*.141],[0,0,PI/2],0xab825d);
    }
    for (let i=0;i<2;++i) {
      const y=.043+i*.071;
      plank(.526,.058,.016,[0,y,side*.164],[0,side<0?PI:0,0],
        i===0?0xd5af86:0xf9dfba);
      for (const end of [-1,1]) {
        nail(end*.233,y+.012,.172*side,side<0?PI:0);
        nail(end*.23,y-.013,.172*side,side<0?PI:0);
      }
    }
    // Taller end boards have a true routed grip and rounded shoulders.
    sawn([[-.153,.019],[-.148,.016],[.147,.016],[.153,.02],[.153,.136],
      [.146,.144],[.125,.147],[.115,.154],[.107,.179],[.099,.191],
      [.088,.196],[-.088,.196],[-.098,.192],[-.107,.182],[-.116,.155],
      [-.127,.147],[-.145,.143],[-.153,.137]],.016,[.255*side,0,0],
      [0,side*PI/2,0],0xdfbb90,true);
    for (const end of [-1,1])
      for (const y of [.045,.115]) nail(.263*side,y,.139*end,side*PI/2);
  }
  const map=pine();
  add(root,mergeGeometries(boards),'Honey pine • rough sawn shipping slats',{
    roughness:.81,map,color:map?0xf4eee4:0xedc58f
  });
  add(root,mergeGeometries(fasteners),'Cut tacks • aged zinc',{roughness:.54,metalness:.61});
}

function batch() {
  const pos=[],color=[],uv=[],index=[];
  function vertex(p,c,u,v) {
    pos.push(p.x,p.y,p.z);
    color.push(c.r,c.g,c.b);
    uv.push(u,v);
    return pos.length/3-1;
  }
  function face(a,b,c) { index.push(a,b,c); }
  function strip(lo,hi,n) {
    for (let i=0;i<n;++i) {
      const j=(i+1)%n;
      face(lo+i,lo+j,hi+i);
      face(hi+i,lo+j,hi+j);
    }
  }
  function geometry() {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }
  return {vertex,face,strip,geometry};
}

// Width, height, and degree of lobe definition along a tomato's profile.
// The dimple at each pole is part of the revolved surface.
const sections = [
  [.24,-.804,.2],[.5,-.752,.23],[.773,-.595,.44],[.929,-.348,.52],
  [.992,-.091,.65],[.985,.211,.82],[.89,.501,.97],[.74,.696,1],
  [.546,.807,.98],[.371,.828,.8],[.245,.784,.53],[.134,.707,.27]
];
const varieties = [
  [0x8f1123,0xe12b1c,0xfc4b24,0xab2b17],
  [0x810b21,0xd51d19,0xf63622,0x9a1c14],
  [0x9a1a1b,0xe94017,0xff7020,0xb85114],
  [0x78112b,0xc91e20,0xf54329,0xb12317],
  [0xac2d0d,0xfa7714,0xffa329,0xb8861d]
];

function harvest(group) {
  const rand=randomSeries(2705);
  const flesh=batch(),green=batch(), fruit=[];
  function tomato(x,y,z,radius,kind,layer,tiltX,tiltZ) {
    fruit.push({x,y,z,radius,kind,layer,tiltX,tiltZ});
  }
  // Tint the fruit where it nestles against neighbours and the wooden rails.
  function paintFruit(item) {
    const {x,y,z,radius,kind,layer,tiltX,tiltZ}=item;
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX,TAU*rand(),tiltZ,'ZXY'));
    const center=V(x,y,z),squash=.939+.091*rand();
    const project=p=>p.multiply(V(radius,radius*squash,radius)).applyQuaternion(q).add(center);
    const [shadow,base,light,umbilicus]=varieties[kind].map(col);
    const lobes=rand()>.45?5:6,phase=TAU*rand(),bend=rand()*.044;
    const shade=layer===0?.49:layer===1?.77:1;
    function occlusion(p) {
      if (!layer) return 1;
      let amount=1;
      for (const other of fruit) {
        if (other===item) continue;
        const dx=other.x-p.x,dy=other.y-p.y,dz=other.z-p.z;
        const ds=dx*dx+dy*dy*1.24+dz*dz;
        if (ds>.007) continue;
        const dist=Math.max(0,Math.sqrt(ds)-other.radius);
        amount*=1-(dy>0?.69:.43)*Math.max(0,1-dist/.033)**1.52;
      }
      const gap=Math.min(.247-Math.abs(p.x),.156-Math.abs(p.z));
      if (p.y<.155) amount*=.47+.53*THREE.MathUtils.clamp((p.y-.14+gap)/.05,0,1);
      return Math.max(.19,amount);
    }
    const pole=flesh.vertex(project(V(0,-.712,0)),shadow.clone().multiplyScalar(shade),.5,0);
    const n=layer===0?12:24;
    let previous;
    for (let k=0;k<sections.length;++k) {
      if (!layer && k%2) continue;
      const [r,h,f]=sections[k];
      const tone=h<.06?shadow.clone().lerp(base,(h+.82)/.88):
        base.clone().lerp(light,(h-.06)*1.1);
      if (k>8) tone.lerp(umbilicus,(k-8)*.319);
      let first;
      for (let j=0;j<n;++j) {
        const a=TAU*j/n;
        const valley=.5-.5*cos(a*lobes+phase+.34*h);
        const rad=r*(1+.017*sin(3*a+phase)+.025*cos(2*a)-f*.063*valley**2);
        const p=project(V(rad*cos(a)+bend*h,h-.069*f*valley**2,-rad*sin(a)));
        const c=tone.clone().multiplyScalar(shade*(1.045-.085*valley+.062*sin(a+1.24))*occlusion(p));
        const i=flesh.vertex(p,c,j/n,(k+1)/13);
        if (!j) first=i;
      }
      if (previous===undefined) {
        for (let j=0;j<n;++j) flesh.face(pole,first+(j+1)%n,first+j);
      } else flesh.strip(previous,first,n);
      previous=first;
    }
    const top=flesh.vertex(project(V(0,.619,0)),umbilicus.clone().multiplyScalar(.5*shade),.5,1);
    for (let j=0;j<n;j++) flesh.face(previous+j,previous+(j+1)%n,top);
    if (!layer) return;

    const herb=col(0x3e701d).lerp(col(0x79a022),rand());
    for (let i=0;i<lobes;++i) {
      const angle=i*TAU/lobes-phase/lobes;
      const d=V(cos(angle),0,-sin(angle)), width=V(-sin(angle),0,-cos(angle));
      const arc=rand()*.34-.17;
      const foot=green.vertex(project(V(0,.652,0)),col(0x213413),.5,0);
      for (let j=0;j<3;++j) {
        const length=[.154,.355,.556][j],h=[.747,.868,.845][j];
        const w=[.111,.097,.054][j]*(.84+.29*rand());
        for (let b=-1;b<=1;++b) {
          const p=d.clone().multiplyScalar(length).addScaledVector(width,w*b+arc*length**2);
          p.y=h+(b===0?.051:0)+b*.014;
          const c=herb.clone().multiplyScalar((.57+j*.24)*(b===0?1.2:.76));
          green.vertex(project(p),c,(b+1)/2,.24+j*.25);
        }
      }
      const l=.65+.19*rand();
      const end=d.clone().multiplyScalar(l).addScaledVector(width,arc*l**2);
      end.y=.771-(l-.68)*.95+.098*rand();
      const tip=green.vertex(project(end),herb.clone().multiplyScalar(1.21),.5,1);
      for (let k=1;k<=2;++k) {
        green.face(foot,foot+k+1,foot+k);
        for (let j=0;j<6;j+=3) {
          green.face(foot+k+j,foot+k+j+1,foot+k+j+3);
          green.face(foot+k+j+3,foot+k+j+1,foot+k+j+4);
        }
        green.face(foot+k+6,foot+k+7,tip);
      }
    }
    const lean=.33*(rand()-.5),height=1.02+.25*rand();
    let lo;
    for (let i=0;i<3;++i) {
      const r=[.119,.071,.05][i],h=[.63,.85,height][i];
      let first;
      for (let j=0;j<6;++j) {
        const a=j*TAU/6;
        const p=V(r*cos(a)+lean*i*i*.29,h,-r*sin(a)+.04*i);
        const v=green.vertex(project(p),herb.clone().multiplyScalar(.43+i*.375),j/6,i/2);
        if (!j) first=v;
      }
      if (lo!==undefined) green.strip(lo,first,6);
      lo=first;
    }
    const cut=green.vertex(project(V(1.16*lean,height,.08)),col(0xcace73),.5,.5);
    for (let i=0;i<6;++i) green.face(lo+i,lo+(i+1)%6,cut);
  }
  for (let row=-1;row<=1;++row) {
    for (let pos=-2;pos<=2;++pos) {
      const x=pos*.092,z=row*.096;
      tomato(x,.051,z,.0458,1,0,0,0);
      const type=(row===1 && pos===1)?2:Math.floor(rand()*4);
      const tipForward = row===1 && pos===-1 ? 1.89 : row===1 && pos===1 ? -.42 : .6*row;
      tomato(x+.003*(rand()-.5),.121+.005*rand(),z+.007*(rand()-.5),
        .044+.0038*rand(),type,1,tipForward+.53*(rand()-.5),-.19*pos+.75*(rand()-.5));
    }
  }
  for (const [a,b,t,tx,tz,r] of [
    [-1.5,.5,0,.74,.17,.047],[-.5,.5,3,-.62,-.52,.046],[.5,.5,0,.16,.21,.047],
    [1.5,.5,1,1.1,-.1,.045],[-1.5,-.5,2,.25,-.5,.046],
    [-.5,-.5,0,-.27,.45,.048],[.5,-.5,4,.025,-.52,.047],[1.5,-.5,3,-.26,-.56,.044]
  ]) tomato(a*.092+.005*(rand()-.5),.176+rand()*.008,b*.096,r,t,2,tx,tz);
  for (const item of fruit) paintFruit(item);
  add(group,flesh.geometry(),'Heirloom tomatoes • vermilion blush',{roughness:.42,color:0xf4d5bc});
  add(group,green.geometry(),'Green calyxes and cut stems',{side:THREE.DoubleSide,roughness:.775});
}

export function createProp() {
  const crate=new THREE.Group();
  crate.name='토마토 나무상자';
  boxwork(crate);
  harvest(crate);
  return crate;
}
