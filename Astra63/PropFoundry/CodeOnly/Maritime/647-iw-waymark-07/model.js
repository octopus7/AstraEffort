import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Canal company towpath waystone. Set into the ground to the toe at y=0.
// Both faces give the same world directions. The lock is west along -X.
export const view=[.47,.34,1];
export function createProp(){
  const root=new THREE.Group(), pieces=new Map();
  const vector=(...p)=>new THREE.Vector3(...p);
  const pi=Math.PI;
  function finish(){
    for(const [material,geometries] of pieces){
      const mesh=new THREE.Mesh(mergeGeometries(geometries),material);
      mesh.name=material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name,color,roughness=.75,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});
    m.name=name;
    return m;
  }
  function add(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(angle) g.rotateY(angle);
    add(m,g,x,y,z);
  }
  function rod(m,a,b,r,n=8){
    const p=vector(...a),q=vector(...b),dir=q.sub(p);
    p.addScaledVector(dir,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vector(0,1,0),dir.normalize()));
    add(m,g,p.x,p.y,p.z);
  }
  function panel(m,outline,z,d,b=.003){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b});
    add(m,g,0,0,z);
  }
  // Each planar face uses a metric projection on its dominant plane.
  function facets(m,positions){
    const uv=[];
    for(let i=0;i<positions.length;i+=9){
      const get=k=>new THREE.Vector3().fromArray(positions,i+k*3);
      const n=get(1).sub(get(0)).cross(get(2).sub(get(0)));
      const [x,y,z]=n.toArray().map(Math.abs);
      for(let j=0;j<3;j++){
        const p=get(j);
        if(y>=x&&y>=z) uv.push(p.x,p.z);
        else if(x>=z) uv.push(p.z,p.y);
        else uv.push(p.x,p.y);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(m,g);
  }
  root.name='Canal towpath waystone';
  const lime=paint('Chiselled buff limestone',0xae987a,.89);
  const sun=paint('Dressed stone tablet',0xc9b493,.89);
  const shadow=paint('Weathered quirk moulding',0x816e55,.92);
  const base=paint('Rain darkened limestone',0x908270,.91);
  const damp=paint('Water line staining',0x766f5d,.93);
  const flecks=[0xac9579,0xbba585,0xe2ceaa,0x968366].map((v,i)=>paint('Mineral grains '+i,v,.93));
  const moss=[0x6a6b46,0x80804e,0x90915b].map((v,i)=>paint('Dry lichen '+i,v,.92));
  const cast=paint('Deep teal iron lettering',0x184445,.51,.36);
  const teal=paint('Canal green enamel',0x1a5d5c,.46,.28);
  const red=paint('Oxide red enamel',0x993a26,.49,.24);
  const metal=paint('Patinated bronze',0x694832,.6,.53);
  const brass=paint('Brushed gold brass',0xd19c51,.41,.54);
  const cream=paint('Ivory sign enamel',0xffe4ac,.5,.11);
  const hull=paint('Canal boat vermilion',0xca4828,.52,.23);
  const aqua=paint('Blue green water enamel',0x6ec0b1,.42,.32);
  let seed=2117;
  function rand(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  // Slab-serif capitals cut for this casting. Coordinates in fourteenths of the cap height.
  const glyph={
    A:[11,'0 0 0 2 1 2 4.3 14 6.7 14 10 2 11 2 11 0 6.4 0 6.4 2 7.5 2 7 4 4 4 3.5 2 4.6 2 4.6 0',
       '4.35 6 6.65 6 5.5 10.8'],
    B:[10,'0 0 0 2 1 2 1 12 0 12 0 14 7.7 14 10 11.7 10 8.8 8.2 7.3 10 5.7 10 2.3 7.7 0',
       '3.5 12 6.8 12 7.6 11 7.6 9.2 6.5 8.3 3.5 8.3','3.5 6.1 6.6 6.1 7.6 5.2 7.6 3 6.6 2 3.5 2'],
    C:[10,'10 5 10 2.7 7.4 0 2.6 0 0 2.7 0 11.3 2.6 14 7.4 14 8.2 13.3 8.2 14 10 14 10 9.1 7.5 9.1 7.5 10.7 6.4 11.8 3.7 11.8 2.5 10.6 2.5 3.4 3.7 2.2 6.4 2.2 7.5 3.3 7.5 5'],
    H:[11,'0 0 0 2 1 2 1 12 0 12 0 14 4.5 14 4.5 12 3.5 12 3.5 8.3 7.5 8.3 7.5 12 6.5 12 6.5 14 11 14 11 12 10 12 10 2 11 2 11 0 6.5 0 6.5 2 7.5 2 7.5 6.1 3.5 6.1 3.5 2 4.5 2 4.5 0'],
    I:[6,'0 0 0 2 1.7 2 1.7 12 0 12 0 14 6 14 6 12 4.3 12 4.3 2 6 2 6 0'],
    K:[11,'0 0 0 2 1 2 1 12 0 12 0 14 4.5 14 4.5 12 3.5 12 3.5 8 7.1 12 6.3 12 6.3 14 11 14 11 12 10 12 5.8 7.4 10.1 2 11 2 11 0 6.1 0 6.1 2 7 2 3.5 6.4 3.5 2 4.5 2 4.5 0'],
    L:[9,'0 0 0 2 1 2 1 12 0 12 0 14 5.1 14 5.1 12 3.6 12 3.6 2.3 6.8 2.3 6.8 5 9 5 9 0'],
    N:[11,'0 0 0 2 1 2 1 12 0 12 0 14 3.6 14 7.6 5.1 7.6 12 6.5 12 6.5 14 11 14 11 12 10 12 10 0 7.4 0 3.4 8.7 3.4 2 4.5 2 4.5 0'],
    O:[10,'0 2.3 0 11.6 2.4 14 7.6 14 10 11.6 10 2.3 7.6 0 2.4 0','2.6 3.3 3.7 2.2 6.4 2.2 7.5 3.3 7.5 10.7 6.4 11.8 3.7 11.8 2.6 10.7'],
    P:[10,'0 0 0 2 1 2 1 12 0 12 0 14 7.6 14 10 11.6 10 7.7 7.6 5.4 3.5 5.4 3.5 2 5 2 5 0','3.5 7.5 6.5 7.5 7.5 8.6 7.5 10.8 6.5 11.8 3.5 11.8'],
    S:[10,'0 0 0 4.8 2.3 4.8 2.3 3.3 3.5 2.1 6.5 2.1 7.5 3.2 7.5 4.6 6.7 5.5 2.2 6.6 0 8.7 0 11.5 2.5 14 7 14 8.1 13.3 8.1 14 10 14 10 9.5 7.7 9.5 7.7 10.6 6.4 11.9 3.5 11.9 2.5 10.9 2.5 9.8 3.3 9 7.9 7.8 10 5.7 10 2.4 7.6 0 3.2 0 2 1 2 0'],
    T:[10,'0 14 10 14 10 9.8 7.8 9.8 7.8 11.8 6.3 11.8 6.3 2 7.7 2 7.7 0 2.3 0 2.3 2 3.7 2 3.7 11.8 2.2 11.8 2.2 9.8 0 9.8'],
    W:[15,'0 14 4.6 14 4.6 12 3.5 12 4.8 4.6 6.6 12.1 8.4 12.1 10.2 4.6 11.5 12 10.4 12 10.4 14 15 14 15 12 14 12 11.5 0 9.2 0 7.5 6.3 5.8 0 3.5 0 1 12 0 12']
  };
  function legend(word,m,x,y,z,w,h){
    const step=w/([...word].reduce((a,c)=>a+glyph[c][0]+2.15,0)-2.15);
    let base=x-w*.5;
    for(const c of word){
      const [width,shell,...holes]=glyph[c];
      const points=data=>{
        const numbers=data.split(' ').map(Number), pts=[];
        for(let i=0;i<numbers.length;i+=2) pts.push(new THREE.Vector2(base+numbers[i]*step,y+(numbers[i+1]/14-.5)*h));
        return pts;
      };
      const shape=new THREE.Shape(points(shell));
      for(const hole of holes) shape.holes.push(new THREE.Path(points(hole)));
      const g=new THREE.ExtrudeGeometry(shape,{depth:.005,bevelEnabled:true,bevelSize:.0006,bevelThickness:.00085,bevelSegments:1});
      add(m,g,0,0,z);
      base+=(width+2.15)*step;
    }
  }

  // A splayed foot and a mitred drip edge, cut from the same block.
  function course(m,a,b){
    const ring=([y,x,z,c])=>[[-x+c,y,z],[x-c,y,z],[x,y,z-c],[x,y,-z+c],[x-c,y,-z],[-x+c,y,-z],[-x,y,-z+c],[-x,y,z-c]];
    const lo=ring(a),hi=ring(b),v=[];
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      v.push(...lo[i],...lo[k],...hi[k],...lo[i],...hi[k],...hi[i]);
    }
    if(a[0]===0) for(let i=2;i<8;i++) v.push(...lo[0],...lo[i],...lo[i-1]);
    if(b[0]===.196) for(let i=2;i<8;i++) v.push(...hi[0],...hi[i-1],...hi[i]);
    facets(m,v);
  }
  const heel=[[0,.397,.196,.043],[.073,.399,.197,.046],[.139,.399,.197,.046],
              [.15,.39,.19,.042],[.158,.39,.19,.042],[.196,.359,.161,.032]];
  for(let i=1;i<heel.length;i++) course([damp,base,base,shadow,lime][i-1],heel[i-1],heel[i]);

  // Rounded crown with dressed shoulders and a double recessed border.
  function tablet(d){
    const half=[[.342-d,.192+d],[.321-d,.825],[.312-d,.854],[.279-d,.881],[.267-d,.918]];
    for(let i=0;i<12;i++){
      const a=i*pi/24;
      half.push([( .267-d)*Math.cos(a),.932+(.267-d)*Math.sin(a)]);
    }
    return [...half,[0,1.199-d],...half.slice().reverse().map(([x,y])=>[-x,y])];
  }
  panel(lime,tablet(0),-.137,.274,.027);

  // Broad arrow survey cuts in the two flanks.
  for(const s of [-1,1]){
    const point=(y,z)=>[s*(.369-.021*(y-.192)/.633),y,z];
    rod(shadow,point(.523,-.091),point(.523,.091),.006);
    for(let i=-1;i<=1;i++) rod(shadow,point(.518,0),point(.431,.069*i),.006);
    for(let i=0;i<76;i++){
      const y=.216+rand()*.572,z=(rand()-.5)*.255;
      const a=point(y,z),b=point(y+.004+rand()*.013,z+.006),c=point(y+.006,z+.009+rand()*.018);
      const face=[a,b,c].map(([x,y,z])=>[x+s*.0005,y,z]);
      if(s<0) face.reverse();
      facets(flecks[Math.floor(rand()*4)],face.flat());
    }
  }
  function screw(x,y,z,r=.011){
    rod(metal,[x,y,z-.003],[x,y,z+.002],r*1.19,10);
    rod(brass,[x,y,z+.001],[x,y,z+.006],r,10);
    box(metal,x,y,z+.006,r*1.4,.0019,.001);
  }
  function arrow(y,dir,word,colour){
    const contour=f=>[
      [-.28,-.049],[-.264,-.067],[.151,-.067],[.151,-.104],
      [.288,0],[.151,.104],[.151,.067],[-.264,.067],[-.28,.049]
    ].map(([a,b])=>[a*f*dir,y+b*f]);
    panel(metal,contour(1),.177,.008,.005);
    panel(brass,contour(.985),.186,.004,.0026);
    panel(colour,contour(.951),.191,.005,.0019);
    legend(word,cream,-.049*dir,y,.197,.304,.072);
    screw(-.235*dir,y,.199);
    screw(.197*dir,y,.199);
  }
  // Company seal. Raised narrowboat with a tiller, foredeck, chimney and wake.
  function seal(){
    const cy=.993;
    const disk=(m,z,thick,r)=>rod(m,[0,cy,z],[0,cy,z+thick],r,48);
    disk(metal,.176,.012,.165);
    disk(brass,.188,.009,.156);
    disk(cast,.196,.006,.146);
    add(brass,new THREE.TorusGeometry(.155,.005,6,44),0,cy,.196);
    const relief=(m,z,pts,b=.001)=>panel(m,pts.map(([x,y])=>[x,cy+y]),z,.004,b);
    relief(hull,.203,[[-.126,.003],[-.069,-.003],[.068,-.003],[.125,.012],[.098,-.031],[-.098,-.031]]);
    relief(cream,.208,[[-.122,-.003],[-.078,-.008],[.067,-.008],[.119,.005],[.112,-.006],[.068,-.017],[-.077,-.017],[-.114,-.012]]);
    relief(brass,.203,[[-.091,.002],[-.083,.043],[-.022,.043],[-.013,.002]]);
    relief(cream,.207,[[-.094,.043],[-.09,.05],[-.013,.05],[-.01,.043]]);
    relief(hull,.203,[[-.072,.051],[-.078,.084],[-.062,.084],[-.057,.051]]);
    box(cream,-.07,cy+.085,.207,.025,.008,.009,.001);
    for(const x of [-.066,-.038]) box(cast,x,cy+.024,.21,.017,.019,.007,.002);
    relief(cream,.204,[[0,.002],[.012,.026],[.061,.026],[.081,.002]]);
    for(let j=0;j<3;j++) box(teal,.022+j*.016,cy+.014,.209,.003,.023,.003);
    for(const y of [-.054,-.083]){
      const f=y<-.06?.7:1;
      for(let j=0;j<12;j++){
        const p=i=>[(-.106+.212*i/12)*f,cy+y+.005*Math.cos(i*pi/2),.208];
        rod(y<-.06?aqua:cream,p(j),p(j+1),.0043,6);
      }
    }
    for(const s of [-1,1]){
      const x=.113*s;
      rod(brass,[x,cy+.001,.208],[x,cy+.026,.208],.0035);
      rod(brass,[x-.007,cy+.026,.208],[x+.007,cy+.026,.208],.0035);
    }
    for(const s of [-1,1]) screw(0,cy+s*.127,.204,.007);
  }

  // Both readings are upright. The two arrows reverse when seen from the canal.
  for(const side of [1,-1]){
    const first=new Map([...pieces].map(([m,g])=>[m,g.length]));
    panel(shadow,tablet(.014),.163,.004,.003);
    panel(sun,tablet(.029),.165,.004,.008);
    legend('TOWPATH',cast,0,.75,.177,.539,.079);
    arrow(.569,-side,'LOCK',teal);
    arrow(.362,side,'BASIN',red);
    seal();
    // Occasional inclusions in the stone. Keep their scale below the letter strokes.
    for(let i=0;i<188;i++){
      const y=.221+.88*rand(),x=(rand()-.5)*(y>.84?.44:.55);
      const r=.0017+.0045*rand();
      facets(flecks[Math.floor(rand()*4)],[x-r,.001+y,.1773,x+.005,y-r*.63,.1773,x+r*.18,y+.002,.1773]);
    }
    for(const sign of [-1,1]){
      for(let j=0;j<15;j++){
        const x=sign*(.306-rand()*.128);
        const y=.016+.057*rand();
        const r=.004+.013*rand();
        const z=.196+y*.001/.073+.0004;
        const pts=[];
        for(let k=0;k<7;k++){
          const a=k*pi*2/7,rr=r*(.67+.45*rand());
          pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.63]);
        }
        panel(moss[(j+1)%3],pts,z-.0006,.0014,0);
      }
    }
    if(side<0) for(const [m,list] of pieces)
      for(let i=first.get(m)||0;i<list.length;i++) list[i].rotateY(pi);
  }
  return finish();
}
