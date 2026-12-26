import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Promenade settee with cast ends, pressed steel laths and a pierced fan back.
export const view = [.63, .425, 1];

export function createProp() {
  const root = new THREE.Group();
  const pi = Math.PI;
  const paint = (name,color,metalness=.43,roughness=.46) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const iron = paint('Deep juniper cast iron',0x20514d);
  const rim = paint('Worn raised enamel',0x4b8173);
  const leaf = paint('Verdigris relief',0x397366);
  const dark = paint('Graphite iron fittings',0x263e42,.6,.48);
  const bronze = paint('Aged bronze hardware',0xad7136,.68,.39);
  const gold = paint('Polished brass high points',0xe3b264,.69,.32);
  const laths = [0x356963,0x356d64,0x30615b,0x366b63].map((c,i)=>paint('Green stove enamel '+(i+1),c));
  function group(parent,x,y,z) {
    const o = new THREE.Group();
    parent.add(o);
    o.position.set(x,y,z);
    return o;
  }
  function add(o,geo,mat,x=0,y=0,z=0) {
    const m = new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);
    o.add(m);
    return m;
  }
  function box(o,x,y,z,w,h,d,r,m) {
    return add(o,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function boss(o,x,y,z,w,h,d,m,n=12) {
    const mesh = add(o,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    mesh.scale.set(w,h,d);
    return mesh;
  }
  // Variable width cast bars. Each control point describes the centre and width
  // in the local elevation. Rounded arrises catch narrow highlights on both faces.
  function bar(o,path,depth,mat,n,z=0) {
    const curve = new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.41);
    const bevel = [[1,.61],[.64,1],[-.64,1],[-1,.61],[-1,-.61],[-.64,-1],[.64,-1],[1,-.61]];
    const pos=[],idx=[];
    for(let i=0;i<=n;i++) {
      const p = curve.getPoint(i/n), t=curve.getTangent(i/n);
      const k = p.z*.5 / Math.hypot(t.x,t.y);
      for(const [a,b] of bevel)pos.push(p.x-t.y*a*k,p.y+t.x*a*k,z+b*depth*.5);
      if(i<n) for(let j=0;j<8;j++){
        const a=i*8+j, b=i*8+(j+1)%8;
        idx.push(a,b,b+8,b+8,a+8,a);
      }
    }
    for(let i=1;i<7;i++)idx.push(0,i+1,i,8*n,8*n+i,8*n+i+1);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();
    add(o,g,mat);
  }
  function roundel(o,x,y,z,r,thick,m) {
    add(o,new THREE.TorusGeometry(r,thick,7,32),m,x,y,z);
  }
  // Two end frames. Positive horizontal coordinate in this elevation is forward.
  for(const hand of [-1,1]){
    const s=group(root,.836*hand,0,0);
    s.rotation.y=-pi/2;
    const arch=[[-.256,.029,.078],[-.218,.096,.047],[-.179,.235,.052],[-.107,.31,.063],
      [.034,.344,.048],[.183,.313,.064],[.26,.229,.047],[.284,.088,.045],[.316,.029,.078]];
    bar(s,arch,.064,iron,27);
    bar(s,arch.map(([x,y])=>[x,y,.012]),.009,leaf,27,-hand*.031);
    bar(s,[[-.177,.24,.055],[-.166,.332,.049],[-.209,.484,.061],[-.248,.694,.047],[-.289,.895,.055]],.068,iron,13);
    bar(s,[[.254,.208,.048],[.239,.318,.057],[.281,.451,.07],[.257,.551,.046],[.284,.638,.043]],.062,iron,14);
    bar(s,[[-.214,.457,.05],[-.03,.42,.062],[.15,.422,.055],[.331,.456,.05]],.072,iron,12);
    // Cast volutes brace the arm rests and the seat apron.
    bar(s,[[-.129,.432,.034],[-.073,.363,.023],[.04,.352,.019],[.161,.377,.023],[.2,.437,.029]],.041,leaf,13);
    bar(s,[[-.215,.492,.036],[-.166,.531,.023],[-.111,.638,.028],[.008,.698,.032]],.039,iron,11);
    bar(s,[[.259,.566,.04],[.19,.56,.026],[.16,.609,.019],[.188,.651,.023],[.225,.644,.031],[.227,.62,.036]],.049,leaf,14);
    const arm=[[-.244,.713,.063],[-.133,.697,.038],[.025,.707,.038],[.199,.717,.047],[.278,.7,.052],
      [.305,.652,.048],[.278,.608,.035],[.242,.62,.045]];
    bar(s,arm,.086,iron,27);
    bar(s,arm.slice(0,6).map(([x,y])=>[x,y,.009]),.01,rim,18,-hand*.042);
    boss(s,.245,.625,-hand*.041,.021,.021,.008,bronze);
    boss(s,-.29,.895,0,.041,.038,.041,iron);
    boss(s,-.29,.912,0,.03,.027,.03,bronze);
    for(const x of [-.251,.31]){
      box(s,x,.013,0,.119,.026,.093,.011,dark);
      box(s,x,.028,0,.091,.016,.075,.007,iron);
      for(const j of [-1,1]) boss(s,x+j*.047,.026,0,.009,.006,.009,bronze,8);
    }
    for(const [x,y,r] of [[-.204,.445,.021],[.275,.445,.021],[-.244,.709,.023],[.035,.34,.029],[-.285,.88,.021]]){
      boss(s,x,y,-hand*.034,r*1.3,r*1.3,.011,leaf);
      boss(s,x,y,-hand*.042,r*.81,r*.81,.009,bronze);
      boss(s,x,y,-hand*.048,r*.46,r*.46,.006,gold,8);
    }
  }
  const rail=add(root,new THREE.CylinderGeometry(.021,.021,1.682,12),dark,0,.34,.035);
  rail.rotation.z=pi/2;
  for(const x of [-.79,.79,-.028,.028]){
    add(root,new THREE.CylinderGeometry(.031,.031,.034,12),bronze,x,.34,.035).rotation.z=pi/2;
  }
  const saddle=group(root,0,0,0);
  saddle.rotation.y=-pi/2;
  bar(saddle,[[-.208,.462,.038],[-.074,.43,.046],[.036,.413,.067],[.194,.428,.048],[.331,.463,.039]],.038,iron,12);
  bar(saddle,[[.035,.405,.064],[.035,.341,.051]],.044,iron,3);
  // Front and rear laths curve upward slightly for drainage and support.
  for(let i=0;i<7;i++) {
    const t=i-3,z=.067+t*.075,y=.456+.003*t*t;
    const plank=group(root,0,y,z);
    plank.rotation.x=-Math.atan(.08*t);
    box(plank,0,0,0,1.932,.033,.066,.01,laths[[0,2,1,0,3,2,1][i]]);
    box(plank,0,.014,.026,1.91,.004,.006,.0019,rim);
    for(const x of [-.836,.836])boss(plank,x,.016,0,.012,.005,.012,bronze,8);
  }
  const back=group(root,0,.481,-.172);
  back.rotation.x=-.212;
  const height=x=>.396+.078*Math.exp(-((x/.37)**2));
  const crown=Array.from({length:13},(_,i)=>[(i-6)*.14,height((i-6)*.14),.061]);
  bar(back,crown,.055,iron,31);
  bar(back,crown.map(([x,y])=>[x,y+.022,.012]),.061,leaf,31);
  bar(back,crown.map(([x,y])=>[x,y-.01,.007]),.009,bronze,31,.026);
  box(back,0,.057,0,1.681,.059,.055,.009,iron);
  box(back,0,.076,0,1.662,.009,.06,.004,leaf);
  for(const hand of [-1,1]) {
    for(const x of [.173,.493,.815]) {
      bar(back,[[x*hand,.072,.049],[x*hand,.14,.022],[x*hand,height(x)-.084,.024],[x*hand,height(x)-.018,.045]],.04,iron,10);
      for(const y of [.109,height(x)-.056]) box(back,x*hand,y,0,.046,.013,.047,.004,bronze);
    }
    for(const x of [.333,.654]){
      const h=height(x)-.03;
      for(const d of [-1,1]){
        const pattern=[[0,.065,.029],[.048,.122,.022],[.115,.185,.023],[.124,h-.082,.025],
          [.08,h-.023,.028],[.027,h-.038,.023],[.025,h-.086,.023],[.06,h-.096,.03]];
        bar(back,pattern.map(([u,y,w])=>[hand*(x+d*u),y,w]),.028,iron,23);
        boss(back,hand*(x+d*.061),h-.096,0,.016,.016,.016,iron,8);
        bar(back,[[hand*x,.09,.027],[hand*(x+.048*d),.18,.023],[hand*(x+.031*d),.219,.005]],.028,leaf,9);
      }
      bar(back,[[hand*x,.078,.027],[hand*x,.23,.015],[hand*x,h-.022,.019],[hand*x,h+.009,.04]],.024,leaf,9);
      boss(back,hand*x,.231,0,.019,.048,.017,bronze);
    }
    bar(back,[[hand*.162,.08,.03],[hand*.094,.12,.025],[0,.112,.026],[0,.074,.036]],.038,iron,12);
    bar(back,[[hand*.162,.429,.037],[hand*.101,.388,.025],[0,.397,.03],[0,.45,.049]],.038,iron,12);
  }
  roundel(back,0,.254,0,.143,.017,iron);
  roundel(back,0,.254,0,.128,.006,bronze);
  for(let i=0;i<8;i++){
    const petal=group(back,0,.254,0);
    petal.rotation.z=pi*i/4;
    bar(petal,[[0,.02,.019],[-.009,.059,.027],[0,.087,.046],[0,.13,.014]],.029,leaf,9);
    bar(petal,[[0,.036,.009],[-.005,.067,.012],[0,.104,.003]],.01,rim,6,.013);
  }
  boss(back,0,.254,0,.054,.054,.029,bronze,16);
  roundel(back,0,.254,.019,.037,.007,gold);
  boss(back,0,.254,.024,.027,.027,.014,gold,16);
  // Centre the swept-back crest and projecting shoe tips about the placement pivot.
  for(const part of root.children)part.position.z-=.01925;
  return root;
}
