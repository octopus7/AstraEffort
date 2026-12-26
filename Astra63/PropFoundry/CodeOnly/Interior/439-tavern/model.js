import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 주사위 놀이판 — a pub game with two bone dice and nine pivoting shutters.
// The two dice show six. Three and six have already been knocked down.
export const view = [.394,1.075,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='주사위 놀이판';
  const {PI,cos,sin,abs,max,min,sqrt}=Math, tau=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  let seed=439;
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const R=(a,b)=>a+random()*(b-a);

  // Hand-brushed grain along the long axis of the rails and flippers.
  function paintedMap(felt) {
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    const w=c.width=1024,h=c.height=felt?768:256;
    const g=c.getContext('2d');
    let s=8551;
    const f=()=> (s=Math.imul(s,16807)>>>0)/4294967296;
    if(felt) {
      const b=g.createRadialGradient(480,479,40,500,470,623);
      b.addColorStop(0,'#206d54');b.addColorStop(.57,'#155e50');b.addColorStop(1,'#093b39');
      g.fillStyle=b;g.fillRect(0,0,w,h);
      for(let i=0;i<3100;i++) {
        const x=f()*w,y=f()*h;
        g.beginPath();g.ellipse(x,y,2+f()*9,1+f()*3,f()-.4,0,tau);
        g.fillStyle=i%2?'rgba(4,31,28,.075)':'rgba(189,241,192,.041)';
        g.fill();
      }
      for(let n=0;n<3;n++) {
        const inset=19+n*11;
        g.beginPath();g.roundRect(inset,inset,w-inset*2,h-inset*2,34);
        g.lineWidth=n===0?5:n===1?3.4:2;
        g.setLineDash(n===1?[10,8]:[]);
        g.strokeStyle=n===0?'#082e30':n===1?'#b39762':'#477861';
        g.stroke();
      }
    } else {
      g.fillStyle='#f5eadb';g.fillRect(0,0,w,h);
      for(let i=0;i<133;i++) {
        const x=f()*1300-384,y=f()*286-15,r=67+750*f(),k=(f()-.46)*38,th=1+f()*5;
        g.beginPath();g.moveTo(x,y);
        g.bezierCurveTo(x+r*.42,y+k,x+r*.66,y-k,x+r,y+4);
        g.bezierCurveTo(x+r*.58,y-k+th,x+r*.39,y+k+th,x,y);
        g.fillStyle=i%3?'rgba(106,46,19,.19)':'rgba(255,255,228,.73)';g.fill();
      }
      for(const [x,y] of [[248,68],[826,181]]) for(let j=0;j<4;j++) {
        g.beginPath();g.ellipse(x+j*6,y,12+15*j,3+j*3,.014,0,tau);
        g.lineWidth=1.08;g.strokeStyle='rgba(134,57,27,.25)';g.stroke();
      }
    }
    const map=new THREE.CanvasTexture(c);
    map.name=felt?'Faded baize and stitched binding':'Quarter-sawn timber';
    map.anisotropy=4;
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const batches=[];
  function batch(name,roughness,metalness=0,map=null) {
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map});
    const b={material,p:[],n:[],c:[],uv:[],ids:[]};
    batches.push(b);
    return b;
  }
  const wood=batch('Waxed walnut and maple grain',.52,.01,paintedMap(false));
  const metal=batch('Rubbed brass and darkened screw slots',.338,.59);
  const felt=batch('Bottle green wool baize',.955,0,paintedMap(true));
  const ivory=batch('Worn polished bone',.285,.017);
  const paint=batch('Recessed lampblack and cinnabar pips',.565);
  const walnut=0x793b27, warm=0x9e5125, dark=0x4b2620, maple=0xd8914b;
  const gold=0xe4a752, brass=0xb27335, ebony=0x2b1a19;
  let world=new THREE.Matrix4(), normalMatrix=new THREE.Matrix3();
  function place(x,y,z,e,fn) {
    const old=world, oldNormal=normalMatrix;
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...e));
    world=world.clone().multiply(new THREE.Matrix4().compose(V(x,y,z),q,V(1,1,1)));
    normalMatrix=new THREE.Matrix3().getNormalMatrix(world);
    fn();world=old;normalMatrix=oldNormal;
  }
  function push(b,v,n,color,u,t) {
    const id=b.p.length/3;
    v.applyMatrix4(world);n.applyMatrix3(normalMatrix).normalize();
    b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);
    b.c.push(color.r,color.g,color.b);b.uv.push(u,t);
    return id;
  }
  function mesh(b,g,c,dimensions) {
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    const start=b.p.length/3, first=R(0,.13),second=R(0,.19);
    const color=C(c);
    for(let i=0;i<p.count;i++) {
      const v=V(0,0,0).fromBufferAttribute(p,i),d=V(0,0,0).fromBufferAttribute(n,i);
      let u=uv.getX(i),t=uv.getY(i),shade=1;
      if(dimensions) {
        const [x,y,z]=dimensions;
        if(b===wood) {
          const X=v.x/x,Y=v.y/y,Z=v.z/z;
          if(x>=y && x>=z) {u=first+(.5+X)*.87;t=second+(.5+Y+.49*Z)*.72;}
          else if(y>=z) {u=first+(.5+Y)*.74;t=second+(.5+X+.45*Z)*.71;}
          else {u=first+(.5+Z)*.87;t=second+(.5+X+.74*Y)*.71;}
          shade=1+.105*Y+.05*X+.117*(abs(d.x)+abs(d.y)+abs(d.z)-1);
        } else if(b===felt) {
          u=.5+v.x/x; t=.5-v.z/z;
        }
      }
      push(b,v,d,color.clone().multiplyScalar(shade),u,t);
    }
    if(g.index) for(const i of g.index.array)b.ids.push(start+i);
    else for(let i=0;i<p.count;i++) b.ids.push(start+i);
  }
  function box(b,x,y,z,w,h,d,c,r=.0012,n=1) {
    place(x,y,z,[],()=>mesh(b,new RoundedBoxGeometry(w,h,d,n,min(r,.48*min(w,h,d))),c,[w,h,d]));
  }
  function pin(b,x,y,z,r,h,c,e=[],n=12,ratio=1) {
    place(x,y,z,e,()=>mesh(b,new THREE.CylinderGeometry(r*ratio,r,h,n),c));
  }
  function screw(x,y,z,r=.0033,e=[]) {
    place(x,y,z,e,()=>{
      pin(metal,0,.0003,0,r,.0012,gold,[],10,.81);
      place(0,.00097,0,[0,R(-PI,PI),0],()=>mesh(paint,new THREE.BoxGeometry(r*1.08,.00018,r*.174),ebony));
    });
  }

  // The tray has a rebated floor and a higher stop behind the moving tiles.
  box(wood,0,.0082,0,.41,.013,.28,walnut,.0044,2);
  box(wood,0,.0142,0,.423,.009,.294,warm,.003);
  box(felt,0,.0192,.0008,.389,.0054,.261,felt.material.map?0xffffff:0x19644e,.0023);
  for(const s of [-1,1]) {
    box(wood,.204*s,.0326,0,.021,.046,.296,walnut,.0037,2);
    box(wood,.204*s,.0547,0,.022,.0067,.292,warm,.0029);
    box(wood,.214*s,.025,0,.002,.0029,.278,maple,.00062);
    box(wood,.203*s,.066,-.099,.0188,.041,.087,walnut,.0037,2);
    box(wood,.204*s,.086,-.1,.021,.005,.087,warm,.0021);
    box(wood,.199*s,.052,-.053,.011,.012,.08,dark,.0027);
    for(const j of [-1,1]) {
      const z=j*.116;
      box(wood,.176*s,.0025,z,.039,.005,.028,dark,.002);
      box(metal,.204*s,.0558,j<0?-.036:.112,.0228,.0066,.019,brass,.0014);
      screw(.204*s,.0591,j<0?-.036:.112,.00345);
    }
  }
  box(wood,0,.0325,.138,.394,.045,.021,walnut,.0028,2);
  box(wood,0,.055,.138,.394,.006,.022,warm,.0023);
  box(wood,0,.0245,.1487,.396,.0031,.0018,maple,.0007);
  box(wood,0,.043,.1491,.394,.0014,.0018,dark,.0005);
  box(wood,0,.048,-.138,.396,.076,.021,walnut,.0036,2);
  box(wood,0,.086,-.138,.396,.006,.022,warm,.00265);
  box(wood,0,.0814,-.119,.385,.011,.016,dark,.0027);
  for(const s of [-1,1]) {
    // Brass corner protectors wrap around the front ends.
    box(metal,.1895*s,.0324,.1494,.049,.045,.003,brass,.00145);
    box(metal,.209*s,.0325,.151,.004,.044,.001,gold,.00045);
    box(metal,.2147*s,.0324,.134,.0023,.045,.033,brass,.001);
    box(metal,.204*s,.0565,.138,.023,.0043,.021,gold,.0014);
    for(const y of [.0215,.0435]) {
      screw(.176*s,y,.151,.00355,[PI/2,0,0]);
      screw(.2158*s,y,.129,.00323,[0,0,-s*PI/2]);
    }
    for(const y of [.022,.067]) {
      box(wood,.205*s,y,-.148,.012,.009,.003,maple,.0012);
      box(wood,.214*s,y,-.137,.003,.009,.011,maple,.0012);
    }
    box(metal,.204*s,.0851,-.128,.022,.0079,.022,brass,.0018);
    screw(.204*s,.0893,-.128,.00385);
  }

  const pipMap=[
    [],[[0,0]],[[-1,1],[1,-1]],[[-1,1],[0,0],[1,-1]],
    [[-1,-1],[-1,1],[1,-1],[1,1]],
    [[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],
    [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]
  ];
  pipMap.push([...pipMap[6],[0,0]],[...pipMap[6],[0,1],[0,-1]],[...pipMap[6],[0,1],[0,-1],[0,0]]);
  const hingeY=.046, hingeZ=-.078;
  pin(metal,0,hingeY,hingeZ,.004,.437,gold,[0,0,PI/2],16);
  for(const s of [-1,1]) {
    pin(metal,.215*s,hingeY,hingeZ,.009,.0048,brass,[0,0,PI/2],16);
    screw(.2176*s,hingeY,hingeZ,.0053,[0,0,-s*PI/2]);
  }
  const pitch=.0422;
  for(let i=0;i<=9;i++) pin(metal,(i-4.5)*pitch,hingeY,hingeZ,.0093,.0025,gold,[0,0,PI/2],14);
  for(let j=1;j<=9;j++) {
    const down=j===3 || j===6;
    const angle=down?1.801:R(-.62,-.58);
    place((j-5)*pitch,hingeY,hingeZ,[angle,0,0],()=>{
      const amber=C(maple,R(.79,1.03));
      box(wood,0,.034,0,.0388,.079,.0158,amber,.0037,2);
      pin(wood,0,0,0,.0094,.0392,warm,[0,0,PI/2]);
      box(wood,0,.042,.0078,.0334,.052,.0018,walnut,.00085);
      box(wood,0,.042,.0087,.0314,.05,.0016,0xd29a55,.00072);
      pin(metal,0,.011,.00785,.00194,.0009,gold,[PI/2,0,0],8,.76);
      // Pip groups remain legible without printed numerals.
      for(const [x,y] of pipMap[j]) {
        pin(paint,.0099*x,.042+.012*y,.00949,j===1?.0049:.00317,.00045,j===1?0xa41518:0x281716,[PI/2,0,0],12,.89);
      }
      box(wood,0,.042,-.008,.0329,.051,.0016,walnut,.00072);
      for(const y of [.02,.064]) box(wood,0,y,-.0089,.03,.0025,.0007,maple,.00028);
      pin(metal,0,.04,-.0089,.0046,.0011,gold,[-PI/2,0,0],12,.83);
    });
  }

  // Each die is an actual rounded cube with dished, ink-filled recesses.
  // All six faces are present. Opposite faces add up to seven.
  function die(x,z,size,angle,orientation) {
    place(x,.0219+size/2,z,[0,angle,0],()=>{
      place(0,0,0,orientation,()=>{
        const bone=C(0xdecba8), a=.3975, radius=.5-a;
        const values=[[[0,0,0],3],[[0,PI,0],4],[[0,PI/2,0],1],[[0,-PI/2,0],6],
          [[-PI/2,0,0],5],[[PI/2,0,0],2]];
        const quad=(b,a,e,f,g)=>b.ids.push(a,e,f,a,f,g);
        for(const [rot,value] of values) place(0,0,0,rot,()=>{
          function vert(b,x,y,d,c,n=V(0,0,1)) {
            return push(b,V(x*size,y*size,(.5-d)*size),n,c,x+.5,y+.5);
          }
          const bounds=[-.5,-.457,-.426,-a,a,.426,.457,.5];
          const corners=bounds.map(y=>bounds.map(x=>{
            const u=max(-a,min(a,x)),v=max(-a,min(a,y));
            const n=V(x-u,y-v,radius).normalize();
            return vert(ivory,u+n.x*radius,v+n.y*radius,radius*(1-n.z),C(bone,.88+.12*n.z),n);
          }));
          for(let i=0;i<7;i++) for(let j=0;j<7;j++) {
            if(i===3&&j===3)continue;
            quad(ivory,corners[i][j],corners[i][j+1],corners[i+1][j+1],corners[i+1][j]);
          }
          const gap=2*a/3;
          for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
            const cx=i*gap,cy=j*gap;
            const plain=(u,v)=>vert(ivory,cx+u*gap*.5,cy+v*gap*.5,0,bone);
            if(!pipMap[value].some(([u,v])=>u===i&&v===j)) {
              quad(ivory,plain(-1,-1),plain(1,-1),plain(1,1),plain(-1,1));
              continue;
            }
            const N=16, R=value===1?.099:.075, ink=C(value===1?0xb4221e:0x241b1f);
            const rim=[],lip=[],rimInk=[],deep=[],bed=[];
            for(let h=0;h<N;h++) {
              const a=tau*h/N,u=cos(a),v=sin(a),k=max(abs(u),abs(v));
              rim.push(plain(u/k,v/k));
              lip.push(vert(ivory,cx+u*R,cy+v*R,0,C(bone,.824)));
              rimInk.push(vert(paint,cx+u*R,cy+v*R,0,C(ink,1.53),V(-u,-v,.74)));
              deep.push(vert(paint,cx+u*R*.803,cy+v*R*.803,.018,C(ink,.81),V(-u*.58,-v*.58,1)));
              bed.push(vert(paint,cx+u*R*.461,cy+v*R*.461,.026,ink));
            }
            const center=vert(paint,cx,cy,.026,ink);
            for(let h=0;h<N;h++) {
              const k=(h+1)%N;
              quad(ivory,rim[h],rim[k],lip[k],lip[h]);
              quad(paint,rimInk[h],rimInk[k],deep[k],deep[h]);
              quad(paint,deep[h],deep[k],bed[k],bed[h]);
              paint.ids.push(bed[h],bed[k],center);
            }
          }
        });
      });
    });
  }
  die(-.103,.051,.048,-.098,[]);
  die(.023,.061,.048,.94,[0,0,PI/2]);

  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(b.ids);
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    root.add(mesh);
  }
  return root;
}
