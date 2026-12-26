import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.53,.39,1];

export function createProp() {
  const prop = new THREE.Group();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  const mat = (name,color,roughness=.74,metalness=0) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const parts = new Map();
  function put(m,g,x=0,y=0,z=0,rot) {
    if(rot) {
      if(rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    const geom=g.index ? g.toNonIndexed() : g;
    parts.get(m).push(geom);
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function rod(m,a,b,r,n=12,rb=r) {
    const p=V(...a), q=V(...b), mid=p.clone().lerp(q,.5), delta=q.sub(p);
    put(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
  }
  function pipe(m,pts,r,n=10,sides=7) {
    const c=new THREE.CatmullRomCurve3(pts.map(v=>V(...v)));
    put(m,new THREE.TubeGeometry(c,n,r,sides,false));
  }
  function sheet(m,outline,d,bevel,x,y,z,rot) {
    const s=new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,
      bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
    put(m,g.translate(0,0,-d/2),x,y,z,rot);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(geos,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  prop.name='Old quay • village well';
  const stone=['#857d70','#99917f','#a69a82','#b39f86','#867f77','#a3937b',
               '#c9b490','#cebea0','#bfaa8a','#baab96'].map((c,i)=>{
    const m=mat('Weathered sandstone '+(i+1),c,.91);
    m.vertexColors=true;
    return m;
  });
  const mortar=mat('Lime grout in shadow','#57544d',.94);
  const wood=mat('Quarter-sawn oak','#a45d31'), light=mat('Cut oak heartwood','#c4874b'),
        dark=mat('Smoked oak endgrain','#693a25'), grain=mat('Sawn timber grain','#834622');
  const teal=mat('Bottle green boat paint','#235657',.56,.08),
        trim=mat('Sun-worn green paint','#397270',.58,.07),
        brass=mat('Aged gunmetal brass','#c8944c',.35,.62),
        iron=mat('Graphite iron','#394449',.44,.63),
        steel=mat('Satin steel','#727e7e',.4,.62);
  const rope=mat('Tarred manila rope','#c99959',.95),
        inner=mat('Water darkened oak','#543626'),
        water=mat('Well water','#1b5156',.21,.25),
        ripple=mat('Light on water','#548b84',.27,.18);
  const tiles=['#99432e','#b75938','#a44831','#a6462d','#b66240'].map((c,i)=>
      mat('Kiln fired clay '+(i+1),c,.82));
  const pick=(i,j)=>.5+.5*Math.sin(34.475*i+18.6*j+1.1);

  // Each course is closed even on the inside. The recessed core carries the mortar joints.
  function arcBlock(m,angle,arc,ri,ro,y,h,b,k) {
    const path=[];
    for(const index of [0,1]) {
      const radius=index?ri:ro;
      for(let j=0;j<=k;j++){
        const a=angle+arc*((index?k-j:j)/k-.5);
        path.push([radius*Math.sin(a),-radius*Math.cos(a)]);
      }
    }
    const s=new THREE.Shape(path.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:!!b,
      bevelSize:b,bevelThickness:b,bevelSegments:1});
    g.rotateX(-pi/2).translate(0,y+b,0);
    if(m.vertexColors) {
      const p=g.attributes.position, rgb=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);
        const t=(p.getY(i)-y)/h;
        const damp=(1-t)*Math.max(0,1-y)*(.23+.10*Math.cos(x*18-z*9));
        const v=.92+.08*t-damp-(Math.hypot(x,z)<.66?.27:0);
        rgb.push(v-damp*.28,v,v-.045*damp);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    }
    put(m,g);
  }
  for(let j=0;j<4;j++) arcBlock(mortar,pi*j/2,pi/2,.593,.87,.01,.77,0,13);
  [[.0,.128,.958,.55,14],[.129,.178,.896,.566,13],[.31,.18,.9,.566,14],
    [.492,.177,.9,.566,13],[.671,.151,1.012,.524,14]].forEach(([y,h,ro,ri,n],j)=>{
    for(let i=0;i<n;i++){
      const b=j===4?.018:.013;
      const angle=tau*(i+(j%2)*.46)/n;
      const m=stone[Math.floor(pick(i,j)* (j===4?3.99:5.99))+(j===4?6:0)];
      arcBlock(m,angle,tau/n-(2*b+.008)/.76,ri+b,ro-b-.009*pick(i+9,j),
               y,h-.005*pick(i,j+3),b,4);
    }
  });
  rod(water,[0,.248,0],[0,.268,0],.606,44);
  for(const r of [.14,.22,.36])
    put(ripple,new THREE.TorusGeometry(r,.004,5,36,pi*1.3),-.046,.27,.045,[-pi/2,0,r*9]);

  // Paired cheeks in iron shoes, through-bolted to the coping.
  for(const side of [-1,1]){
    const x=.771*side;
    box(wood,x,1.627,0,.169,1.63,.201,.014);
    for(const face of [-1,1]) {
      for(let j=0;j<3;j++){
        const v=.17+.21*j;
        sheet(grain,[[-.004,0],[.002,v*.59],[.006,v],[.006,v*.6]],.001,0,
          x+.039*(j-1),1.08+.085*Math.sin(j),face*.1006);
      }
      box(teal,x,.992,.109*face,.119,.305,.025,.01);
      for(const y of [.948,1.091,1.768,2.256])
        rod(brass,[x,y,.108*face],[x,y,.135*face],.022,6);
    }
    box(iron,x,.839,0,.251,.049,.306,.009);
    box(teal,x,.909,0,.197,.11,.231,.01);
    box(trim,x,.964,0,.206,.023,.241,.006);
    box(teal,x,1.763,0,.198,.245,.221,.015);
    for(const y of [1.651,1.873])
      box(trim,x,y,0,.207,.027,.23,.005);
    box(teal,x,2.259,0,.192,.128,.228,.01);
    box(trim,x,2.331,0,.221,.043,.268,.008);
    box(wood,x,2.41,0,.165,.127,1.586,.012);
    for(const face of [-1,1]){
      box(dark,x,2.407,face*.793,.139,.092,.012,.005);
      // Curved angle braces cut from thick painted timber
      sheet(teal,[[.065,0],[.139,.042],[.191,.149],[.297,.264],
        [.409,.327],[.52,.36],[.563,.413],[.065,.413]],.101,.008,
        x,1.946,0,[0,-face*pi/2,0]);
      rod(brass,[x+side*.043,2.294,face*.255],[x+side*.066,2.294,face*.255],.023,6);
    }
  }
  // Windlass and hand crank
  const axle=(m,x1,x2,r,n=20)=>rod(m,[x1,1.76,0],[x2,1.76,0],r,n);
  axle(iron,-.949,1.035,.055);
  axle(wood,-.65,.65,.107);
  for(let i=0;i<9;i++){
    const y=1.76+.106*Math.sin(tau*i/9),z=.106*Math.cos(tau*i/9);
    rod(i%3?grain:light,[-.586,y,z],[.586,y,z],.0037,5);
  }
  for(const s of [-1,1]){
    axle(iron,.553*s,.626*s,.116);
    axle(brass,.587*s,.604*s,.119);
    axle(teal,.847*s,.89*s,.102);
    axle(brass,.891*s,.913*s,.079);
    axle(steel,.916*s,.951*s,.059,8);
    axle(dark,s*.31-.013,s*.31+.013,.135);
  }
  const turns=[];
  for(let i=0;i<=19*14;i++){
    const a=tau*i/14;
    turns.push([.298-i*.031/14,1.76+.121*Math.sin(a),.121*Math.cos(a)]);
  }
  pipe(rope,turns,.016,19*14,6);
  pipe(rope,[[-.289,1.76,.121],[-.289,1.54,.12],[-.278,1.408,.121]],.014,10);
  for(let i=0;i<3;i++)
    rod(rope,[-.278,1.428+i*.013,.121],[-.278,1.441+i*.013,.121],.024,9);
  const arm=[[1.005,1.76,0],[1.005,1.49,.203]];
  rod(iron,...arm,.041,10,.03);
  rod(iron,[.959,1.486,.203],[1.313,1.486,.203],.035);
  rod(brass,[1.04,1.76,0],[1.068,1.76,0],.043,6);
  rod(light,[1.07,1.486,.203],[1.27,1.486,.203],.047,14,.055);
  rod(brass,[1.266,1.486,.203],[1.293,1.486,.203],.057);

  // Suspended coopered pail, empty down to its inset bottom
  const bx=-.278,bz=.121;
  function band(m,low,high,rs,re=rs) {
    const g=new THREE.LatheGeometry([[rs-.012,low],[rs,low],[re,high],[re-.012,high],
      [rs-.012,low]].map(([u,v])=>new THREE.Vector2(u,v)),24);
    put(m,g,bx,0,bz);
  }
  rod(inner,[bx,.897,bz],[bx,.918,bz],.143,24);
  for(let i=0;i<14;i++){
    const g=new THREE.LatheGeometry([[.137,.901],[.156,.901],[.19,1.219],[.169,1.219],
      [.137,.901]].map(p=>new THREE.Vector2(...p)),2,tau*i/14,tau/14-.012);
    put([wood,light,wood,grain][i%4],g,bx,0,bz);
  }
  band(iron,.913,.954,.162,.167);
  band(iron,1.116,1.153,.185,.189);
  band(steel,1.202,1.226,.196,.196);
  for(const s of [-1,1]){
    box(iron,bx+s*.189,1.178,bz,.022,.105,.054,.007);
    rod(brass,[bx+s*.198,1.181,bz],[bx+s*.217,1.181,bz],.021,8);
  }
  pipe(steel,Array.from({length:11},(_,i)=>[bx+.206*Math.cos(i*pi/10),
    1.181+.223*Math.sin(i*pi/10),bz]),.011,20);
  put(rope,new THREE.TorusGeometry(.03,.012,7,14),bx,1.428,bz,[0,pi/2,0]);

  // Shingled shelter. All ridges and scalloped tile courses overlap downhill.
  const pitch=.568, peak=2.953, span=1.192;
  box(dark,0,peak-.109,0,2.438,.147,.142,.008);
  for(const x of [-1.062,1.062]){
    box(teal,x,2.395,0,.113,.115,1.681,.008);
    sheet(wood,[[-.75,0],[0,.454],[.75,0],[.466,.004],[0,.305],[-.467,.004]],
      .102,.005,x,2.484,0,[0,pi/2,0]);
    box(teal,x,2.666,0,.109,.38,.109,.008);
    rod(brass,[x,2.605,0],[x+Math.sign(x)*.069,2.605,0],.033,6);
  }
  for(const s of [-1,1]){
    box(dark,0,peak-.58*Math.sin(pitch),s*.58*Math.cos(pitch),2.41,.066,1.164,.005,[pitch*s,0,0]);
    box(teal,0,2.285,s*.887,2.556,.147,.102,.01);
    box(trim,0,2.263,s*.944,2.556,.042,.022,.005);
    for(const x of [-1.213,1.213]){
      box(teal,x,peak-.577*Math.sin(pitch)-.061,s*.577*Math.cos(pitch),.108,.157,1.215,.009,[s*pitch,0,0]);
      box(trim,x+Math.sign(x)*.054,peak-.577*Math.sin(pitch)-.086,s*.577*Math.cos(pitch),.016,.04,1.22,.004,[s*pitch,0,0]);
    }
    for(let j=0;j<5;j++){
      const n=10+(j%2), width=2.58/10;
      for(let i=0;i<n;i++){
        const start=Math.max(-1.29,-1.29+width*(i-(j%2)*.5)),
          end=Math.min(1.29,-1.29+width*(i+1-(j%2)*.5));
        const u=(end-start)*.5-.008;
        const d=1.038-.231*j, lift=.043+j*.017+.004*pick(i,j);
        const y=peak-d*Math.sin(pitch)+lift*Math.cos(pitch);
        const z=s*(d*Math.cos(pitch)+lift*Math.sin(pitch));
        sheet(tiles[(i*3+j*2+Math.floor(pick(i+2,j)*4))%5],
          [[-u,.156],[-u,-.119],[-u*.78,-.15],[0,-.163],[u*.82,-.151],[u,-.129],[u,.156]],
          .026,.005,(start+end)/2,y,z,[pitch-pi/2,s===1?0:pi,0,'YXZ']);
      }
    }
  }
  for(let i=0;i<10;i++){
    const x=-1.302+.26*i;
    rod(tiles[i%2?1:2],[x,3.066,0],[x+.263,3.066,0],.103,14,.094);
  }
  for(const s of [-1,1]){
    rod(teal,[s*1.282,3.065,0],[s*1.322,3.065,0],.11,16,.1);
    rod(brass,[s*1.322,3.065,0],[s*1.343,3.065,0],.054,10,.042);
  }
  return finish();
}
