import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.36,.33,1];

export function createProp() {
  const buoy = new THREE.Group();
  buoy.name = 'Gas lit channel mark';
  const tau = Math.PI * 2;
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const bins = new Map();
  const metal = (name,color,metalness=.33,roughness=.49,extras={}) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extras});
  const lower = metal('Coal tar waterline','#273f41',.26,.68);
  const iron = metal('Oiled steel','#344042',.68,.42);
  const copper = metal('Dark bronze fittings','#8c542d',.66,.38);
  const bronze = metal('Burnished bronze','#e2a04d',.73,.33);
  const brace = metal('Weathering galvanised steel','#6a8586',.59,.48);
  const red = metal('Vermilion enamel','#c43b26',.3,.41);
  const rust = metal('Red oxide primer','#812b20',.22,.66);
  const edge = metal('Worn rolled edges','#dd5933',.35,.43);
  const white = metal('Cream enamel','#f3e1b8',.22,.46);
  const lens = metal('Ruby dioptric glass','#fa481b',.14,.17,{emissive:0xd62f11,emissiveIntensity:.52});
  const flame = metal('Amber burner centre','#ffbe51',.17,.18,{emissive:0xff6d18,emissiveIntensity:.62});
  let s = 173;
  const rand = ()=> (s=Math.imul(s,16807)>>>0)/4294967296;

  // Map a painted belt with individually faded plates, rust blooms, scuffs
  // and rain staining down from the heads of the upper rivet course.
  function hullFinish(name, color, wearing) {
    const mat = metal(name,color,.23,.55);
    if(typeof document==='undefined')return mat;
    const canvas=document.createElement('canvas'), W=canvas.width=1536,H=canvas.height=192;
    const c=canvas.getContext('2d');
    c.fillStyle=color;
    c.fillRect(0,0,W,H);
    function run(x,y,w,h,alpha){
      const g=c.createLinearGradient(0,y,0,y+h);
      g.addColorStop(0,'rgba(94,37,18,'+alpha+')');
      g.addColorStop(1,'rgba(94,37,18,0)');
      c.fillStyle=g;
      c.fillRect(x-w/2,y,w,h);
    }
    for(let i=0;i<12;i++){
      c.fillStyle=rand()>.5?'rgba(255,220,161,.045)':'rgba(69,40,25,.06)';
      c.fillRect(i*W/12,0,W/12,H);
      c.fillStyle='rgba(77,32,19,.19)';
      c.fillRect(i*W/12,0,1.7,H);
    }
    for(let i=0;i<36;i++){
      const x=(i+.5)*W/36;
      run(x,21,10,45+rand()*94,.14);
      run(x-3+rand()*6,21,2+rand()*4,44+rand()*120,.3);
      run(x,H-21,9,32,.27);
    }
    for(let i=0;i<4500;i++){
      const x=rand()*W, y=rand()*H;
      c.fillStyle=rand()>.45?'rgba(78,39,18,.14)':'rgba(255,221,151,.2)';
      c.fillRect(x,y,rand()*3+.5,rand()*1.5+.6);
    }
    for(let i=0;i<310;i++){
      const x=rand()*W, y=rand()>.38?H-(rand()**3)*62:rand()**3*H;
      const radius=rand()**3*6;
      c.fillStyle=wearing?'rgba(67,32,14,.49)':'rgba(157,54,23,.39)';
      for(let j=0;j<10;j++) c.fillRect(x+rand()*radius*3,y+rand()*radius*.98,rand()*2.6,rand()*1.9);
    }
    const patina=c.createLinearGradient(0,0,0,H);
    patina.addColorStop(0,'rgba(77,29,12,.36)');
    patina.addColorStop(.17,'rgba(77,29,12,.01)');
    patina.addColorStop(.78,'rgba(77,29,12,0)');
    patina.addColorStop(1,'rgba(68,28,13,.33)');
    c.fillStyle=patina;
    c.fillRect(0,0,W,H);
    mat.color.set(0xffffff);
    mat.map=new THREE.CanvasTexture(canvas);
    mat.map.colorSpace=THREE.SRGBColorSpace;
    mat.map.wrapS=THREE.RepeatWrapping;
    return mat;
  }

  function add(g,m,position=V(0,0,0),q=null){
    if(q)g.applyQuaternion(q);
    g.translate(position.x,position.y,position.z);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  const polar=(a,r,y)=>V(Math.sin(a)*r,y,Math.cos(a)*r);
  const lathe=(m,p,n=48)=>add(new THREE.LatheGeometry(p.map(v=>new THREE.Vector2(...v)),n),m);
  const disc=(m,r,y,h,n=40,x=0,z=0)=>add(new THREE.CylinderGeometry(r,r,h,n),m,V(x,y,z));
  function hoop(m,r,t,y,n=48){
    add(new THREE.TorusGeometry(r,t,6,n).rotateX(Math.PI/2),m,V(0,y,0));
  }
  function joint(m,p,r,n=7){
    add(new THREE.SphereGeometry(r,n,4),m,p);
  }
  function beam(m,a,b,r,segments=8){
    const d=b.clone().sub(a);
    add(new THREE.CylinderGeometry(r,r,d.length(),segments),m,a.clone().lerp(b,.5),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function rail(m,pts,r,n=22) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,8,false),m);
  }
  function block(m,a,r,y,w,h,d){
    add(new THREE.BoxGeometry(w,h,d).rotateY(a),m,polar(a,r,y));
  }

  // Displacement hull and recessed cast keel. The seam at .46 m is the water line.
  lathe(lower,[[0,0],[.39,0],[.442,.021],[.482,.077],[.49,.143],[.766,.242],[.943,.376],[.983,.418],[.988,.492],[.95,.5],[0,.5]],64);
  hoop(iron,.491,.022,.132);
  hoop(iron,.975,.027,.438);
  const scarlet=hullFinish('Salt worn red lead plates','#bb3423',true);
  const ivory=hullFinish('Striped ivory plates','#f2e0b8',false);
  add(new THREE.CylinderGeometry(.998,.985,.258,72,1,true),scarlet,V(0,.596,0));
  add(new THREE.CylinderGeometry(.997,.998,.335,72,1,true),ivory,V(0,.89,0));
  lathe(red,[[.994,1.045],[1.004,1.07],[.996,1.108],[.952,1.15],[.726,1.27],[.652,1.288],[0,1.288]],72);
  hoop(rust,.994,.013,.727,64);
  hoop(edge,.99,.012,.49,64);
  hoop(rust,.987,.014,1.118,64);

  // Rolled rubbing strake and two rows of punched rivets.
  lathe(rust,[[.98,.656],[1.024,.659],[1.044,.688],[1.044,.748],[1.019,.77],[.985,.77]],64);
  lathe(red,[[.999,1.021],[1.028,1.024],[1.049,1.046],[1.049,1.088],[1.027,1.11],[.993,1.11]],64);
  hoop(edge,1.038,.016,1.089,64);
  hoop(lower,1.04,.028,.708,64);
  for(let i=0;i<36;i++){
    const a=tau*(i+.5)/36;
    for(const [y,m] of [[.797,white],[.99,white],[.52,i%7===0?rust:edge]]){
      const g=new THREE.SphereGeometry(.0195,6,3,0,tau,0,Math.PI/2);
      g.rotateX(Math.PI/2).rotateY(a);
      add(g,m,polar(a,y<.78?.987:.996,y));
    }
    joint(i%6?red:rust,polar(a,.834,1.211),.021,6);
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    beam(rust,polar(a,.95,1.15),polar(a,.725,1.27),.006,5);
  }

  // Paired lifting eyes on bolted pads. A worn anchor shackle hangs from one.
  for(const side of [-1,1]){
    const a=side*Math.PI/2;
    block(rust,a,.77,1.238,.284,.049,.214);
    block(red,a,.744,1.282,.236,.071,.17);
    add(new THREE.TorusGeometry(.129,.037,8,24).rotateY(.22*side),red,V(.78*side,1.4,0));
    for(const j of [-1,1]) beam(iron,V(.75*side,1.307,.072*j),V(.75*side,1.335,.072*j),.022,6);
  }
  const shackle=[V(.796,1.364,.155),V(.788,1.366,-.138),V(.915,1.353,-.18),V(1.055,1.25,-.135),V(1.099,1.219,0),V(1.058,1.25,.135),V(.923,1.356,.179),V(.796,1.364,.155)];
  rail(iron,shackle,.028,32);
  beam(bronze,V(.792,1.364,-.192),V(.792,1.364,.197),.032);
  beam(copper,V(.792,1.364,.171),V(.792,1.364,.217),.05,6);

  // Inspection scuttle, locking bar, threaded dog, and the gas lead.
  disc(rust,.372,1.304,.041);
  disc(iron,.342,1.334,.027);
  disc(red,.326,1.366,.052);
  hoop(edge,.316,.013,1.39,32);
  for (let i=0;i<10;i++) joint(iron,polar(i*tau/10,.268,1.389),.021,6);
  block(iron,.04,0,1.425,.08,.043,.609);
  disc(copper,.068,1.461,.043,8);
  disc(bronze,.031,1.487,.071,8);
  hoop(bronze,.113,.013,1.522,18);
  for(let j=0;j<3;j++) beam(bronze,V(0,1.52,0),polar(j*tau/3,.108,1.52),.009,6);
  rail(copper,[V(-.16,1.383,-.09),V(-.16,1.55,-.09),V(-.08,1.635,0),V(0,1.685,0),V(0,1.91,0),V(0,2.45,0)],.023,22);
  for(const y of [1.832,2.231])disc(bronze,.043,y,.071,6);

  // A four leg truss with foot sockets and bolted gussets, clear of the hatch.
  const offset=Math.PI/4;
  for(let i=0;i<4;i++){
    const a=i*tau/4+offset, b=a+tau/4;
    const p=polar(a,.58,1.307), q=polar(a,.267,2.485);
    block(rust,a,.583,1.309,.226,.053,.211);
    block(red,a,.583,1.349,.161,.039,.171);
    beam(rust,p,p.clone().lerp(q,.134),.079,10);
    beam(red,p,q,.051,10);
    beam(red,p.clone().lerp(q,.899),q,.068,10);
    beam(white,p.clone().lerp(q,.404),p.clone().lerp(q,.628),.053,10);
    for(const [ra,rb,y] of [[.546,.546,1.472],[.424,.424,1.927],[.292,.292,2.371]]) {
      beam(red,polar(a,ra,y),polar(b,rb,y),.027,8);
      joint(red,polar(a,ra,y),.065,8);
      const rc=ra+.04;
      beam(rust,polar(a,rc,y),polar(a,rc+.028,y),.04,6);
      beam(bronze,polar(a,rc+.02,y),polar(a,rc+.045,y),.023,6);
    }
    beam(brace,polar(a,.539,1.47),polar(b,.422,1.925),.018,6);
    beam(brace,polar(b,.422,1.925),polar(a,.292,2.377),.018,6);
    beam(red,polar(a,.302,2.421),polar(b,.302,2.421),.025,8);
  }

  // Acetylene lamp with broad storm hood and separate cone daymark.
  lathe(red,[[0,2.44],[.371,2.44],[.406,2.461],[.407,2.51],[.388,2.532],[0,2.532]],36);
  hoop(edge,.392,.013,2.518,36);
  disc(iron,.267,2.563,.071);
  disc(bronze,.239,2.615,.041);
  const rings=[[0,2.625],[.176,2.625]];
  for(let j=0;j<8;j++){
    const y=2.635+j*.0426;
    rings.push([.174,y],[.196,y+.016],[.196,y+.029]);
  }
  rings.push([.17,2.979],[0,2.979]);
  lathe(lens,rings,32);
  lathe(flame,[[.172,2.746],[.195,2.759],[.204,2.8],[.195,2.843],[.171,2.853]],32);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    beam(iron,polar(a,.223,2.62),polar(a,.223,3.008),.014,6);
  }
  disc(bronze,.246,2.994,.047);
  lathe(iron,[[0,3.007],[.283,3.007],[.29,3.029],[.28,3.063],[.165,3.144],[.075,3.155],[0,3.155]],36);
  hoop(bronze,.285,.011,3.035,36);
  disc(iron,.058,3.213,.187,16);
  disc(copper,.092,3.236,.063,12);
  lathe(red,[[0,3.272],[.345,3.272],[.353,3.29],[.347,3.32],[.043,3.855],[.019,3.874],[0,3.875]],40);
  hoop(edge,.35,.014,3.306,40);
  for(let i=0;i<4;i++) {
    const a=tau*i/4;
    beam(rust,polar(a,.347,3.317),polar(a,.042,3.85),.007,5);
  }
  for(const [mat,parts] of bins) {
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    buoy.add(mesh);
  }
  return buoy;
}
