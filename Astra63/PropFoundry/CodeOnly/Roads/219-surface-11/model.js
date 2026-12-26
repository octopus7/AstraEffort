import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1, .307, .49];

// 4 m repeating barrel vault along X, cut planes at +/- 2.00 m. Bore 2 m,
// spring line y = 1.25 m. Water level .147 m, raised towpaths .295 m.
export function createProp() {
  const root = new THREE.Group();
  root.name='Brick interceptor sewer';
  const batches = new Map(), pi=Math.PI, cy=1.25;
  const V=(...p)=>new THREE.Vector3(...p);
  let seed = 2781;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  function finish(name,palette,roughness=.84,metalness=0) {
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    batches.set(m,{colors:palette.split(' '),parts:[]});
    return m;
  }
  const clay=finish('Coal-fired red brick','a45137 aa5b3f 9d4832 92402c a95438 b46549');
  const damp=finish('Damp clinker brick','704a37 7c4936 7f4232 8c523b 834f40');
  const lime=finish('Hydraulic mortar','766b5e');
  const header=finish('Red sandstone impost','985339 98513a 8d4734');
  const stone=finish('Coursed sandstone ribs','bfab8c c2af8f b8a487 c0a282 cbb290');
  const blue=finish('Whinstone footings','616965 737368 6f726f 697574 73746c');
  const tread=finish('Worn flagstones','878479 78786c 888879 929285 98958a');
  const iron=finish('Tarred iron fittings','334d4d 3b5654 294346',.45,.51);
  const bore=finish('Dark service pipe interior','182626',.89);
  const copper=finish('Aged copper service pipe','a8643c b16c43 a96949',.42,.55);
  const patina=finish('Verdigris on pipe joints','48796c 537f6f 41706a',.52,.35);
  const brass=finish('Exposed bronze fasteners','c38a46 d4a45c',.41,.67);
  const water=finish('Slow water in the invert','336460',.24,.26);
  const froth=finish('Surface glints','78a399 669488 80ab9c',.29,.14);
  const scum=finish('Moss at high tide','61713c 5a6539 77773c 4e6040');

  // Build a cross section in XY and run it down local Z. At packing time
  // map local +Z to world -X and local +X to world +Z.
  function add(g,m,x=0,y=0,z=0,q=null,k=1) {
    if(g.index) g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);g.deleteAttribute('uv');
    const b=batches.get(m),c=new THREE.Color('#'+b.colors[Math.floor(rand()*b.colors.length)]).multiplyScalar(k);
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let j=0;j<colors.length;j+=3)c.toArray(colors,j);
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    b.parts.push(g);
  }
  function rod(a,b,r,m,n=10,r2=r) {
    const dir=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(dir,.5);
    const geo=new THREE.CylinderGeometry(r2,r,dir.length(),n);
    add(geo,m,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  // Single-segment bevels on both bed and head joints of a tapered brick.
  function ashlar(p,d,z,m,b=.008,k=1) {
    const e=[],v=[],arr=[];
    const tri=(a,b,c)=>arr.push(...a,...b,...c);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    for(let i=0;i<4;i++){
      const [x,y]=p[i],[X,Y]=p[(i+1)%4],len=Math.hypot(Y-y,X-x);
      e.push([(y-Y)/len,(X-x)/len]);
    }
    for(let i=0;i<4;i++){
      const [a,l]=e[(i+3)%4],[c,h]=e[i],f=b/(1+a*c+l*h);
      const x=p[i][0]+(a+c)*f, y=p[i][1]+(l+h)*f;
      v.push([[x,y,-d/2],[x-a*b,y-l*b,-d/2+b],[x-c*b,y-h*b,-d/2+b],
              [x,y,d/2],[x-a*b,y-l*b,d/2-b],[x-c*b,y-h*b,d/2-b]]);
    }
    for(let i=0;i<4;i++){
      const [a,b,c,d,e,f]=v[i],[A,B,C,D,E,F]=v[(i+1)%4];
      tri(a,c,b);tri(d,e,f);
      quad(b,c,f,e);quad(c,B,E,f);quad(a,A,B,c);quad(f,E,D,d);
    }
    quad(v[3][0],v[2][0],v[1][0],v[0][0]);quad(v[0][3],v[1][3],v[2][3],v[3][3]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals();
    add(g,m,0,0,z,null,k);
  }
  function block(x,y,z,w,h,d,m,r=.008,k=1) {
    const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2;
    ashlar([[a,c],[b,c],[b,e],[a,e]],d,z,m,r,k);
  }
  function arc(inner,outer,a,b,z,d,m,bevel,k=1){
    const p=(r,t)=>[r*Math.cos(t),cy+r*Math.sin(t)];
    ashlar([p(inner,a),p(outer,a),p(outer,b),p(inner,b)],d,z,m,bevel,k);
  }
  // Mortar beds are recessed on both faces. Individual bricks extend from
  // the inner soffit to the outer roof and alternate half bonds.
  const shell=new THREE.Shape();
  shell.moveTo(1.02,cy);shell.lineTo(1.24,cy);
  shell.absarc(0,cy,1.24,0,pi,false);shell.lineTo(-1.02,cy);shell.absarc(0,cy,1.02,pi,0,true);shell.closePath();
  add(new THREE.ExtrudeGeometry(shell,{depth:3.55,bevelEnabled:false,curveSegments:32}),lime,0,0,-1.775);
  for(const s of [-1,1]) add(new THREE.BoxGeometry(.22,1,3.55),lime,s*1.13,.76,0);
  function bond(row,build) {
    const span=1.68,course=span/4;
    for (const side of [-1,1]) {
      for(let pos=0;pos<span-.01;){
        const len=Math.min(span-pos,(!pos && row%2)?.5*course:course);
        build(side*(.1+pos+len/2),len-.009);
        pos+=len;
      }
    }
  }
  for (let i=0;i<23;i++) bond(i,(z,d)=>{
    arc(1,1.26+.004*rand(),i*pi/23+.003,(i+1)*pi/23-.003,z,d,clay,.006);
  });
  for(const s of [-1,1]) {
    for(let i=0;i<6;i++) bond(i,(z,d)=>{
      block(s*1.13,.37+.16*i,z,.26,.152,d,i<2?damp:clay,.007);
    });
    for (const dir of [-1,1]) {
      block(s*1.13,cy,dir*.941,.356,.104,1.682,header,.01);
      block(s*1.13,cy-.069,dir*.941,.317,.041,1.692,stone,.006);
    }
  }
  // Three structural arches. End voussoirs finish exactly at the cut.
  for (const j of [-1,0,1]) {
    const z=1.89*j,depth=j?.22:.2;
    for(let i=0;i<17;i++){
      const key=i===8;
      arc(key?.928:.965,key?1.398:1.34,i*pi/17+.002,(i+1)*pi/17-.002,z,depth,stone,.009);
    }
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const height=.928/4;
        block(s*1.1525,.285+height*(i+.5),z,.375,height-.004,depth,i?stone:blue,.009,i===1?.85:1);
      }
      block(s*1.154,1.231,z,.431,.094,depth,stone,.009);
      block(s*1.154,1.167,z,.396,.039,depth,header,.006);
    }
  }
  // Granite benches protect both sides of the channel.
  block(0,.057,0,2.651,.114,4,blue);
  for(const s of [-1,1]){
    for(let j=0;j<8;j++) {
      const z=(j-3.5)/2;
      block(s*1.168,.172,z,.397,.235,.5,blue,.012);
      block(s*.762,.169,z,.482,.154,.5,blue,.009,.77);
      block(s*.762,.254,z,.485,.082,.5,tread,.008);
      block(s*.523,.275,z,.094,.088,.497,stone,.008,.85);
      if(j%2===0)block(s*.507,.194,z,.053,.073,.478,scum,.006,.72);
    }
  }
  add(new THREE.BoxGeometry(1.056,.036,4),water,0,.129,0);
  for(let i=0;i<39;i++){
    const x=rand()*.864-.432, z=rand()*3.72-1.86, len=.036+rand()*.093;
    rod([x,.147,z-len],[x+.013,.147,z+len],.004+i%3*.001,froth,5,.002);
  }
  // Paired conduits suspended above the benches, with separate bolted
  // flanges, periodic straps and wall dogs.
  for(const s of [-1,1]){
    const x=s*.818, y=s===1?.787:1.052, r=s===1?.087:.056;
    rod([x,y,-1.993],[x,y,1.993],r,s===1?copper:iron,16);
    for(const dir of [-1,1]){
      const collar=(z,len,R,m)=>rod([x,y,z-len/2],[x,y,z+len/2],R,m,16);
      const z=dir*1.931;
      collar(z,.086,r+.019,patina);
      collar(dir*1.96,.046,r+.053,iron);
      collar(dir*1.985,.026,r+.004,patina);
      collar(dir*1.995,.01,r-.012,bore);
      for(let i=0;i<8;i++){
        const a=i*pi/4,X=x+(r+.032)*Math.cos(a),Y=y+(r+.032)*Math.sin(a);
        rod([X,Y,dir*1.921],[X,Y,dir*1.999],.013,brass,6);
      }
      const t=dir*.913;
      block(s*.975,y,t,.066,.32,.133,iron,.008);
      block(s*.893,y-.039,t,.187,.116,.072,iron,.006);
      for(const h of [-.125,.125])rod([s*.959,y+h,t],[s*.922,y+h,t],.018,brass,6);
      collar(t,.078,r+.018,iron);collar(t,.036,r+.023,patina);
      collar(dir*.069,.084,r+.008,patina);
    }
    rod([x,y,-.053],[x,y,.053],r+.018,iron,16);
    rod([x,y,-.014],[x,y,.014],r+.022,brass,16);
    // Through-bolt anchor plates at the spring of the arch.
    for(const j of [-1,0,1]){
      const z=j*1.886;
      block(s*1.372,1.224,z,.04,.332,.168,iron,.009);
      for(const y of [1.107,1.341])rod([s*1.386,y,z],[s*1.404,y,z],.022,brass,6);
      rod([s*1.391,1.224,z],[s*1.409,1.224,z],.063,patina,12);
      rod([s*1.407,1.224,z],[s*1.444,1.224,z],.039,iron,6);
    }
  }
  for(const [m,b] of batches) {
    const g=mergeGeometries(b.parts);
    g.rotateY(-pi/2);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
