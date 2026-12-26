import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.37,.23,1];
const V=(...args)=>new THREE.Vector3(...args);
const C=x=>new THREE.Color(x);
const TAU=Math.PI*2,up=V(0,1,0);
const around=(a,r=1,h=0)=>V(r*Math.cos(a),h,r*Math.sin(a));

export function createProp(){
  const group=new THREE.Group();
  group.name='Newly planted lime sapling';
  let seed=1899;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const batch=(name,roughness=.87,metalness=0)=>({
    pos:[],col:[],idx:[],mat:new THREE.MeshStandardMaterial({
      name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide
    })
  });
  const trunk=batch('Young linden | silvery brown bark');
  const twig=batch('Woody shoots and ochre leaf stalks');
  const blade=batch('Linden foliage | spring green, folded blades',.78);
  const grain=batch('Hewn oak stakes | split grain');
  const rope=batch('Hand tied hemp cord');
  const band=batch('Bottle green wool bark guard');
  const iron=batch('Blackened iron fasteners',.54,.6);
  function point(batch,p,c){
    batch.pos.push(...p.toArray());
    batch.col.push(...c.toArray());
    return batch.pos.length/3-1;
  }
  function finish(batch){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(batch.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(batch.col,3));
    g.setIndex(batch.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,batch.mat);
    mesh.name=batch.mat.name;
    group.add(mesh);
  }
  function tube(b,points,radii,sides,c,contrast=.12,rough=0){
    let xAxis,base;
    const seedAngle=rand()*TAU;
    for(let i=0;i<points.length;i++){
      const p=points[i], tangent=(points[i+1]||p).clone().sub(points[i-1]||p).normalize();
      if(!xAxis) xAxis=Math.abs(tangent.z)>.9?V(1,0,0):V(0,0,1);
      xAxis.addScaledVector(tangent,-xAxis.dot(tangent)).normalize();
      const zAxis=tangent.clone().cross(xAxis);
      const start=b.pos.length/3;
      const col=C(Array.isArray(c)?c[i]:c);
      for(let j=0;j<sides;j++){
        const a=TAU*j/sides, rad=(Array.isArray(radii)?radii[i]:radii)*(1+rough*Math.sin(3*a+seedAngle+.2*i));
        const q=p.clone().addScaledVector(xAxis,rad*Math.cos(a)).addScaledVector(zAxis,rad*Math.sin(a));
        q.y=Math.max(0,q.y);
        point(b,q,col.clone().multiplyScalar(1+contrast*Math.cos(a*5+seedAngle+i*.26)));
        if(i){
          const k=(j+1)%sides;
          b.idx.push(base+j,base+k,start+j,start+j,base+k,start+k);
        }
      }
      if(!i||i===points.length-1){
        const top=point(b,p,col);
        for(let j=0;j<sides;j++){
          const u=start+j,v=start+(j+1)%sides;
          if(i)b.idx.push(top,u,v);
          else b.idx.push(top,v,u);
        }
      }
      base=start;
    }
  }

  // A pair of axe-trimmed stakes, the cross rail and its forged square nails.
  const railY=.94;
  for(const s of [-1,1]){
    const h=1.093+.025*s;
    const x=s*.294;
    const oak=[0x624130,0x835331,0xad7240,0xb97c48,0xba844f,0xe7b978,0xf1c78e];
    const axis=[0,.08,.31,.74,h-.043,h-.01,h].map(y=>V(x,y,-.107));
    tube(grain,axis,[.044,.045,.043,.042,.043,.041,.032],10,oak,.19,.036);
    for(let i=0;i<19;i++){
      const a=TAU*(i+rand()*.5)/19;
      const y=.07+rand()*.88;
      const l=Math.min(.063+rand()*.22,h-y-.063);
      const col=C(rand()<.63?0x89512d:0xd99b5c);
      const q=V(x,y,-.107).add(V(Math.sin(a),0,Math.cos(a)).multiplyScalar(.0426));
      const v=V(Math.cos(a),0,-Math.sin(a));
      const k=point(grain,q.clone().addScaledVector(v,-.002),col);
      point(grain,q.clone().addScaledVector(v,.003).addScaledVector(up,l*.36),col);
      point(grain,q.clone().addScaledVector(v,.004).addScaledVector(up,l),col);
      grain.idx.push(k,k+1,k+2);
    }
    // Dished square washers with a rounded hammered head at the front.
    const washer=new THREE.Mesh(new RoundedBoxGeometry(.041,.041,.008,1,.002),
      new THREE.MeshStandardMaterial({name:'Weathered iron nail plates',color:0x4e5851,roughness:.59,metalness:.55}));
    washer.position.set(x,railY,-.026);
    washer.rotation.z=.083*s;
    group.add(washer);
    tube(iron,[V(x,railY,-.024),V(x,railY,-.014),V(x,railY,-.011)],[.012,.012,.007],8,0xa28257);
    tube(iron,[V(x,railY,-.145),V(x,railY,-.153),V(x,railY,-.156)],[.015,.014,.009],8,0x76644b);
  }
  const rail=new THREE.Mesh(new RoundedBoxGeometry(.711,.083,.044,2,.006),
    new THREE.MeshStandardMaterial({name:'Brushed honey oak cross rail',color:0xba7e44,roughness:.85}));
  rail.position.set(0,railY,-.051);
  group.add(rail);
  for(let i=0;i<12;i++){
    const x=-.313+.48*rand(),y=railY+(rand()-.5)*.068;
    const c=C(i%3?0x945e36:0xe8b673);
    const k=point(grain,V(x,y,-.0288),c);
    point(grain,V(x+.08,y+.003,-.0288),c);
    point(grain,V(x+.11+rand()*.056,y+.002,-.0288),c);
    grain.idx.push(k,k+1,k+2);
  }

  // The wool strip keeps the binding from abrading the living cambium.
  tube(band,[.866,.876,1.004,1.012].map(y=>V(.006,y,.008)),
    [.04,.047,.047,.04],18,[0x284740,0x437366,0x3d6759,0x385c4b]);
  for(const y of [.88,.997])
    tube(rope,[V(.006,y-.002,.008),V(.006,y+.002,.008)],.0476,18,0xc7ae75);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const dy=(j-1)*.015;
      const points=[
        V(.082*s,.889,-.091+dy),V(.082*s,.903,-.026+dy),V(.077*s,.912,.009+dy),
        V(.031*s,.922+dy*.75,.054),V(-.022*s,.948+dy*.75,.058),V(-.067*s,.972,-.003+dy),
        V(-.069*s,.989,-.027+dy),V(-.073*s,.992,-.083+dy),
        V(-.053*s,.972,-.09),V(.056*s,.919,-.09),V(.082*s,.889,-.091+dy)
      ];
      tube(rope,points,.0067,6,j===1?0xc89556:0xe5b978,.15);
    }
  }
  tube(rope,[V(.04,.916,.055),V(.066,.916,.047),V(.073,.894,.059),
    V(.066,.874,.048),V(.071,.856,.038)],[.009,.012,.008,.007,.005],7,0xba8346);

  const leader=[V(0,0,0),V(.008,.075,0),V(.019,.28,-.015),V(.008,.54,-.01),V(.006,.94,.008),
    V(-.015,1.29,.018),V(.018,1.51,-.01),V(-.024,1.74,.002),V(-.012,1.94,.028),
    V(.05,2.16,.005),V(.04,2.4,-.04),V(.084,2.64,-.008),V(.111,2.81,.013)];
  const colors=[0x594330,0x805637,0x916341,0x80583c,0x806549,0x85613c,0x88603c,
    0x815333,0x8d5c30,0x9e6036,0x905b2f,0x946536,0xb78943];
  tube(trunk,leader,[.067,.046,.036,.032,.03,.027,.024,.021,.018,.015,.012,.008,.003],12,colors,.23,.058);
  for(let j=0;j<6;j++){
    const a=TAU*j/6+rand()*.4;
    tube(trunk,[around(a,.021,.127),around(a,.048,.048),around(a,.077,.016),around(a+.13,.106+rand()*.03,.002)],
      [.014,.019,.017,.003],7,0x654633,.19,.12);
  }
  for(let j=0;j<41;j++){
    const i=2+Math.floor(rand()*7),t=rand(),p=leader[i].clone().lerp(leader[i+1],t);
    const a=TAU*rand(),r=[0,0,.036,.032,.03,.027,.024,.021,.018][i]-.003*t;
    const q=p.add(around(a,r)),w=around(a+Math.PI/2,.006+rand()*.006);
    const col=C(j%3?0xc69a60:0x55371f);
    const k=point(trunk,q.clone().sub(w),col);
    point(trunk,q.clone().addScaledVector(up,.002).add(around(a,.001)),col);
    point(trunk,q.clone().add(w),col);
    point(trunk,q.clone().addScaledVector(up,-.002).add(around(a,.001)),col);
    trunk.idx.push(k,k+1,k+2,k+2,k+3,k);
  }

  // Each heart-shaped lamina has two folded wings, a bowed central vein,
  // and new paler leaf tissue towards its point.
  function leaf(p,a,L,age){
    const lift=rand()*.69-.16+.2*age;
    const f=around(a,1,lift).normalize();
    const w=around(a+Math.PI/2).applyAxisAngle(f,(rand()-.5)*1.2);
    const n=w.clone().cross(f).normalize();
    const pet=p.clone().addScaledVector(f,L*.195).addScaledVector(up,L*.091);
    tube(twig,[p,pet],[.00165,.0011],3,0xaf8a38);
    const pal=[0x206842,0x398239,0x4b9039,0x669e32,0x388244,0x528c30];
    const col=C(pal[Math.floor(rand()*pal.length)]).lerp(C(0xa4bf39),.37*age)
      .multiplyScalar(.72+.31*rand()+.14*age);
    if(age>.83 && rand()>.67)col.lerp(C(0xcd8b32),.53);
    const vein=col.clone().lerp(C(0xdac863),.38);
    const curl=.12+rand()*.22, width=.75+rand()*.23;
    const curve=t=>pet.clone().addScaledVector(f,L*t).addScaledVector(n,L*(.125*Math.sin(t*Math.PI)-curl*t*t));
    const coord=[[0,0],[-.036,.254],[.045,.39],[.19,.45],[.25,.405],[.3,.457],[.48,.382],[.512,.328],[.58,.343],[.808,.133],[1,0]];
    const base=point(blade,pet,col.clone().multiplyScalar(.67));
    const middle=point(blade,curve(.384),col);
    const tip=point(blade,curve(1),col.clone().multiplyScalar(1.28));
    for (const side of [-1,1]){
      let prev=base;
      for(let j=1;j<coord.length;j++){
        const [t,d]=coord[j];
        const q=curve(t).addScaledVector(w,d*L*width*side).addScaledVector(n,L*(d*.208+.017*side*Math.sin(9*t)));
        const k=j===coord.length-1?tip:point(blade,q,col.clone().multiplyScalar((.81+.39*t)*(side<0?1:.91)));
        if(side<0)blade.idx.push(middle,k,prev);
        else blade.idx.push(middle,prev,k);
        prev=k;
      }
    }
    const k=point(blade,pet.clone().addScaledVector(n,.0008),vein);
    point(blade,curve(.384).addScaledVector(n,.0008).addScaledVector(w,.00155),vein);
    point(blade,curve(.384).addScaledVector(n,.0008).addScaledVector(w,-.00155),vein);
    point(blade,curve(1).addScaledVector(n,.0004),col);
    blade.idx.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  function spray(start,a,len,rise,depth,age){
    const path=[start],radii=[depth ? .005 : .012];
    const count=depth?5:8;
    const sweep=(rand()-.5)*.86;
    for(let i=1;i<=count;i++){
      const t=i/count;
      const p=start.clone().add(around(a+sweep*t,len*t,rise*(.55*t+.45*t*t)));
      p.y+=(rand()-.5)*.036;
      path.push(p);radii.push((depth ? .005 : .011)*(1-.85*t));
    }
    tube(twig,path,radii,depth?4:6,depth?0x956633:0x795034);
    for(let i=depth?1:3;i<=count;i++){
      const adir=a+sweep*i/count;
      const side=i%2===0?-1:1;
      leaf(path[i],adir+side*(.93+rand()*.58),(.124+.058*rand())*(1-age*.17),
        age*.69+.28*i/count);
      if(!depth&&(i===3||i===4||i===6))
        spray(path[i],adir+side*1.13,len*(.34+.19*rand()),.099+rand()*.157,1,age);
    }
    leaf(path[count],a+sweep,.115+rand()*.054,.81+age*.19);
  }
  const limbs=[
    [5,.02,3.26,.62,.43],[5,.28,.55,.64,.385],[5,.61,4.73,.56,.47],
    [6,.03,1.98,.55,.44],[6,.41,5.82,.65,.495],[6,.89,3.41,.604,.51],
    [7,.04,.96,.597,.429],[7,.46,4.56,.547,.447],[7,.68,2.47,.562,.416],
    [8,.03,.14,.51,.437],[8,.28,3.65,.444,.426],[8,.47,1.6,.46,.416],
    [9,.04,5.22,.414,.359],[9,.12,2.91,.371,.408],[9,.51,.5,.317,.36],
    [10,.06,4.04,.256,.352],[10,.39,2.09,.214,.284],[10,.67,6.19,.216,.283]
  ];
  for(const [i,t,a,len,rise] of limbs){
    const p=leader[i].clone().lerp(leader[i+1],t);
    spray(p,a,len,rise,0,(p.y-1.27)/1.44);
  }
  for(let i=0;i<8;i++)leaf(leader[11].clone().lerp(leader[12],i/7),i*2.4,.112+i*.002,.96);
  spray(leader[6],1.32,.48,.317,0,.18);
  spray(leader[6].clone().lerp(leader[7],.75),.34,.507,.31,0,.29);
  spray(leader[8].clone().lerp(leader[9],.7),.7,.378,.34,0,.46);
  [trunk,twig,blade,grain,rope,band,iron].forEach(finish);
  return group;
}
