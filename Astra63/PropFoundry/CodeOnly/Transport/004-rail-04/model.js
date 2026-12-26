import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.32, .27, 1];

export function createProp() {
  const root = new THREE.Group();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const up = V(0, 1, 0), tau = Math.PI * 2;
  const metal = (name, color, metalness = .56, roughness = .45) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  function group(parent, x=0, y=0, z=0, angle=0) {
    const g = new THREE.Group();
    g.position.set(x,y,z); g.rotation.y = angle; parent.add(g); return g;
  }
  function mesh(parent, geo, mat, x=0, y=0, z=0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x,y,z); parent.add(m); return m;
  }
  // Each face keeps its own normal. The 12 bevel strips blend between faces.
  function block(g, mat, w,h,d, x,y,z, radius=.012) {
    const r = Math.min(w*.48,h*.48,d*.48,radius);
    if (!r) return mesh(g, new THREE.BoxGeometry(w,h,d), mat, x,y,z);
    const verts=[], normals=[], idx=[], half=[w*.5,h*.5,d*.5];
    for (let corner=0;corner<8;corner++) for(let axis=0;axis<3;axis++)
      for(let k=0;k<3;k++) {
        const s = corner & (1<<k) ? 1 : -1;
        verts.push(s*(half[k]-(k===axis?0:r))); normals.push(k===axis?s:0);
      }
    const pos=i=>V().fromArray(verts,i*3);
    function face(a,b,c,d) {
      const p=pos(a), flip=pos(b).sub(p).cross(pos(c).sub(p)).dot(p)<0;
      if(flip) idx.push(c,b,a); else idx.push(a,b,c);
      if(d!==undefined) { if(flip) idx.push(d,c,a); else idx.push(a,c,d); }
    }
    for(let i=0;i<8;i++) {
      const n=i*3; face(n,n+1,n+2);
      for(let a=0;a<3;a++){
        const b=(a+1)%3,c=(a+2)%3;
        if(!(i&(1<<a))) {
          const t=3*(i|(1<<a)); face(n+b,n+c,t+c,t+b);
        }
        if(!(i&(1<<b)) && !(i&(1<<c)))
          face(n+a,n+a+3*(1<<b),n+a+3*((1<<b)|(1<<c)),n+a+3*(1<<c));
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3)); geo.setIndex(idx);
    return mesh(g,geo,mat,x,y,z);
  }
  function span(g,m,a,b,w,d,r=.012) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=block(g,m,w,u.distanceTo(v),d,...c.toArray(),r);
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function rod(g,m,a,b,r,n=12,end=r) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=mesh(g,new THREE.CylinderGeometry(end,r,u.distanceTo(v),n),m,...c.toArray());
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function lathe(g,m,x,y,z,points,n=24) {
    const geo=new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n);
    return mesh(g,geo,m,x,y,z);
  }
  function pipe(g,m,points,r,n=10,steps=16) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return mesh(g,new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  function ring(g,m,x,y,z,r,t,n=24) {
    return mesh(g,new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  function finish() {
    // Batch fixed hardware by finish to keep draw calls independent of bolt count.
    const bins=new Map(), out=new THREE.Group(); root.updateMatrixWorld(true);
    root.traverse(obj=>{
      if(!obj.isMesh) return;
      const geo=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
      geo.deleteAttribute('uv'); geo.applyMatrix4(obj.matrixWorld);
      if(!bins.has(obj.material)) bins.set(obj.material,[]);
      bins.get(obj.material).push(geo);
    });
    for(const [mat,geos] of bins) {
      const m=mesh(out,mergeGeometries(geos),mat); m.name=mat.name;
    }
    return out;
  }

  // Elevated railroad tank. All elevations are metres above the sleeper bed.
  const iron=metal('Gunmetal binding straps',0x344951);
  const edge=metal('Blue steel edges',0x57717a);
  const brass=metal('Tarnished gunmetal bronze',0xd29951,.66,.34);
  const gasket=metal('Oiled iron rebates',0x212d30,.4,.58);
  const cream=metal('Ivory enamel',0xece0b9,.23,.56);
  const red=metal('Red lead valve paint',0xb2412d,.36,.5);
  const timber=metal('Creosoted oak',0x6f4631,.04,.8);
  const brace=metal('Weathered trestle timbers',0x93603d,.02,.83);
  const stone=metal('Cut granite pier stones',0x938c80,0,.88);
  const deck=metal('Seasoned walkway boards',0xb18157,.01,.76);
  const slats=[0x97502a,0xb76936,0xae5e32,0xa65a2e,0xbb713d,0xb06331,0x9d542e].map(
    (c,i)=>metal('Cedar tank stave '+(i+1),c,.015,.74));
  const patina=[0x27716a,0x307873,0x32716d,0x336863].map(
    (c,i)=>metal('Verdigris roofing copper '+(i+1),c,.4,.52));
  const seam=metal('Raised folded copper',0x57978a,.48,.43);
  const cast=metal('Deep teal cast water pipe',0x215458,.45,.46);
  const hose=metal('Worn rubber delivery sleeve',0x513c35,.07,.79);

  // Each bent bears on a separate cut stone pier with cast shoe and anchor nuts.
  for(const i of [-1,1]) for(const j of [-1,1]) {
    const x=i*1.535,z=j*1.535;
    block(root,stone,.82,.21,.82,x,.105,z,.035);
    block(root,stone,.69,.265,.69,x,.327,z,.026);
    block(root,iron,.59,.09,.59,x,.48,z);
    block(root,edge,.435,.35,.435,x,.662,z);
    block(root,iron,.46,.067,.46,x,.847,z);
    span(root,timber,[x,.51,z],[1.28*i,4.05,1.28*j],.364,.364,.025);
    for(const k of [-1,1]) for(const l of [-1,1]) {
      const p=x+k*.236,q=z+l*.236;
      rod(root,brass,[p,.52,q],[p,.58,q],.039,6);
    }
  }
  for(let i=0;i<4;i++) {
    const bent=group(root,0,0,0,i*tau/4);
    block(bent,timber,3.35,.215,.24,0,1.035,1.50,.025);
    block(bent,brace,3.64,.335,.335,0,3.94,1.299,.023);
    for (const s of [-1,1]) {
      // Crossed braces stand off on two faces of the splayed posts.
      const off=s*.238;
      span(bent,s>0?brace:timber,[s*1.59,.925,1.51+off],[-s*1.38,3.81,1.29+off],.215,.122);
      span(bent,brace,[s*1.41,2.81,1.38],[s*2.07,4.16,1.31],.185,.185);
      for(const [y,z,x] of [[1.04,1.51,1.49],[3.71,1.29,-1.293]]) {
        const px=x*s;
        rod(bent,gasket,[px,y,z+.16],[px,y,z+.316],.085,10);
        rod(bent,brass,[px,y,z+.31],[px,y,z+.357],.055,6);
      }
    }
    rod(bent,gasket,[0,2.47,1.14],[0,2.47,1.718],.071,10);
    rod(bent,brass,[0,2.47,1.71],[0,2.47,1.78],.049,6);
    for(const s of [-1,1]) block(bent,iron,.29,.352,.052,s*1.29,3.94,1.472);
  }
  for(const z of [-1.56,-.78,0,.78,1.56]) {
    const half=Math.sqrt(2.47**2-z*z);
    block(root,timber,half*2,.245,.188,0,4.198,z,.02);
  }

  // Freeze-proof riser, sluice spindle and maintenance handwheel.
  rod(root,cast,[0,0,0],[0,4.42,0],.232,20);
  for(const h of [.115,1.09,1.96,3.37,4.27]){
    rod(root,edge,[0,h-.084,0],[0,h+.084,0],.337,20);
    rod(root,iron,[0,h-.012,0],[0,h+.012,0],.34,20);
  }
  rod(root,cast,[0,1.19,0],[0,1.865,0],.299,16);
  rod(root,cast,[0,1.51,0],[0,1.51,.40],.24,16,.13);
  rod(root,brass,[0,1.51,.40],[0,1.51,.61],.068,12);
  ring(root,red,0,1.51,.60,.34,.043,20);
  for(let k=0;k<5;k++){
    const a=k*tau/5;
    rod(root,red,[0,1.51,.60],[Math.sin(a)*.34,1.51+Math.cos(a)*.34,.60],.026,7);
  }
  rod(root,brass,[0,1.51,.55],[0,1.51,.68],.088,6);

  // Twelve segmented fascia boards and rolled metal cap.
  const sides=12, platformR=2.67;
  function disk(m,rad,y,h) {
    rod(root,m,[0,y,0],[0,y+h,0],rad,sides).rotation.y=Math.PI/sides;
  }
  disk(timber,platformR,4.28,.23); disk(deck,2.69,4.51,.085);
  disk(iron,2.71,4.294,.083);
  for(let i=0;i<sides;i++){
    const f=group(root,0,0,0,tau*i/sides);
    block(f,cast,1.38,.165,.063,0,4.434,2.58);
    for(const x of [-.54,.54]) rod(f,brass,[x,4.44,2.60],[x,4.44,2.635],.036,6);
    if(i>3 && i<10) {
      const x=.6915;
      rod(f,iron,[-x,4.54,2.55],[-x,5.412,2.55],.033,9);
      for(const h of [4.93,5.39]) rod(f,edge,[-x,h,2.55],[x,h,2.55],.027,8);
      if(i===9) rod(f,iron,[x,4.54,2.55],[x,5.412,2.55],.033,9);
    }
  }

  // Individual chamfered staves cast fine vertical shadows in the rebates.
  function streak(g,mat,x,y,z,h,w,bow) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([
      x,y,z, x+bow+w,y+h*.47,z, x+bow-w,y+h*.47,z,
      x+bow-w,y+h*.47,z, x+bow+w,y+h*.47,z, x+bow*.45,y+h,z
    ],3));
    geo.computeVertexNormals(); mesh(g,geo,mat);
  }
  const splits=slats.map((m,i)=>{
    const c=m.color.clone().multiplyScalar(.72);
    return metal('Cedar weather checks '+(i+1),c,.015,.79);
  });
  rod(root,timber,[0,4.58,0],[0,7.844,0],2.135,48);
  for(let i=0;i<48;i++) {
    const a=group(root,0,0,0,tau*i/48);
    const m=slats[(i*13+Math.floor(i/4)*3)%slats.length];
    block(a,m,.2849,3.258,.117,0,6.217,2.12,.009);
    const stain=splits[slats.indexOf(m)];
    for(let j=0;j<6;j++) {
      const f=(i*3.76+j*1.71),x=.098*Math.sin(f),h=.18+.44*Math.sin(f*1.65)**2;
      const y=j===0?4.593:4.621+(3.14-h)*Math.cos(f*2.61)**2;
      streak(a,stain,x,y,2.1795,h,.004+.01*Math.sin(f*2.08)**2,.011*Math.cos(f));
    }
  }
  for(const [k,h] of [4.745,5.105,5.771,6.505,7.197,7.637].entries()){
    const thick=k===0||k===5?.142:.098;
    rod(root,iron,[0,h-thick*.5,0],[0,h+thick*.5,0],2.213,48);
    rod(root,edge,[0,h+thick*.5-.019,0],[0,h+thick*.5+.004,0],2.219,48);
    for(let i=0;i<3;i++){
      const g=group(root,0,0,0,i*tau/3-.42+(k%2)*.22);
      for (const s of [-1,1]) block(g,edge,.045,.143,.112,s*.102,h,2.24,.007);
      rod(g,brass,[-.182,h,2.274],[.182,h,2.274],.028,8);
    }
  }
  // Float indicator with unnumbered enamel graduations.
  const dial=group(root,0,0,0,.31);
  block(dial,cast,.405,2.79,.11,0,6.213,2.25,.035);
  block(dial,cream,.294,2.647,.036,0,6.213,2.322);
  for(let i=0;i<25;i++) {
    const len=i%4===0?.17:.081;
    block(dial,gasket,len,.029,.015,len*.5-.143,4.99+i*.102,2.344,0);
  }
  for(const s of [-1,1]) block(dial,brass,.355,.068,.061,0,6.213+s*1.323,2.33);
  rod(dial,brass,[.106,4.91,2.359],[.106,7.51,2.359],.012,6);
  block(dial,red,.297,.112,.067,.018,6.66,2.36);
  block(dial,red,.137,.296,.069,.096,6.62,2.361);

  // Riveted trunnion, tapering swinging arm and belled drop sleeve.
  const arm=group(root,0,0,0,1.27);
  rod(arm,cast,[0,5.21,2.05],[0,5.21,2.715],.265,20);
  rod(arm,edge,[0,5.21,2.17],[0,5.21,2.32],.405,24);
  for(let i=0;i<10;i++){
    const a=i*tau/10,x=Math.sin(a)*.337,y=5.21+Math.cos(a)*.337;
    rod(arm,brass,[x,y,2.31],[x,y,2.365],.039,6);
  }
  rod(arm,cast,[-.336,5.21,2.686],[.336,5.21,2.686],.317,20);
  for(const s of [-1,1]){
    rod(arm,edge,[s*.326,5.21,2.686],[s*.386,5.21,2.686],.22,16);
    rod(arm,brass,[s*.38,5.21,2.686],[s*.424,5.21,2.686],.128,8);
  }
  rod(arm,edge,[0,5.21,2.69],[0,4.902,4.921],.235,24,.183);
  for(const z of [2.988,3.095,4.317,4.76]){
    const y=5.21-(z-2.69)*.138;
    rod(arm,z===3.095?brass:iron,[0,y+.006,z-.045],[0,y-.006,z+.045],.261-(z-2.69)*.021,20);
  }
  pipe(arm,edge,[[0,4.907,4.88],[0,4.87,5.034],[0,4.787,5.141],[0,4.67,5.186],[0,4.5,5.19]],.183,18,9);
  lathe(arm,hose,0,4.00,5.19,[[.161,.56],[.161,0],[.216,0],[.225,.053],[.201,.23],[.202,.56]],20);
  for(const h of [4.432,4.55]) rod(arm,h===4.55?brass:iron,[0,h-.028,5.19],[0,h+.027,5.19],.227,20);
  block(arm,iron,.234,.532,.132,0,7.515,2.214);
  span(arm,cast,[0,7.302,2.21],[0,7.721,2.858],.155,.145);
  block(arm,cast,.175,.139,.745,0,7.719,2.531);
  rod(arm,brass,[-.105,7.694,2.876],[.105,7.694,2.876],.133,14);
  for(const s of [-1,1]){
    rod(arm,iron,[s*.11,7.75,2.872],[s*.203,4.985,4.32],.028,7);
    rod(arm,brass,[s*.181,5.60,4.002],[s*.192,5.28,4.172],.043,8);
  }
  rod(arm,iron,[0,7.805,2.85],[0,7.776,2.51],.021,7);
  rod(arm,iron,[0,7.776,2.51],[0,6.49,2.51],.021,7);
  rod(arm,cast,[0,6.11,2.51],[0,6.53,2.51],.125,12);
  rod(arm,brass,[0,6.43,2.51],[0,6.489,2.51],.134,12);

  // Fixed access ladder. Curved handholds hook over the eaves.
  const ladder=group(root,0,0,0,-1.24);
  for(const s of [-1,1]) {
    block(ladder,iron,.065,7.77,.091,s*.277,4.09,2.819);
    block(ladder,stone,.234,.207,.329,s*.277,.104,2.819,.015);
    pipe(ladder,edge,[[s*.277,7.841,2.819],[s*.277,8.292,2.81],[s*.277,8.423,2.645],[s*.277,8.389,2.452],[s*.277,8.07,2.289]],.039,8,11);
    for(const h of [4.42,5.766,7.64]) block(ladder,edge,.082,.078,.651,s*.277,h,2.514);
  }
  for(let i=0;i<26;i++){
    const h=.393+i*.292;
    rod(ladder,i%5===0?brass:edge,[-.309,h,2.83],[.309,h,2.83],.029,8);
  }

  // Standing-seam hipped roof and a louvred vent lantern.
  rod(root,cast,[0,7.708,0],[0,7.877,0],2.394,48,2.594);
  rod(root,brass,[0,7.842,0],[0,7.902,0],2.586,48);
  rod(root,patina[0],[0,7.895,0],[0,7.976,0],2.632,48);
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    mesh(root,new THREE.CylinderGeometry(.436,2.631,.925,2,1,true,a,tau/24),patina[(i*7+Math.floor(i/6))%4],0,8.438,0);
    rod(root,seam,[Math.sin(a)*2.625,7.977,Math.cos(a)*2.625],[Math.sin(a)*.439,8.908,Math.cos(a)*.439],.022,7);
  }
  rod(root,cast,[0,8.86,0],[0,9.368,0],.455,12);
  for(let i=0;i<4;i++) rod(root,i===0?brass:patina[1],[0,8.872+i*.113,0],[0,8.936+i*.113,0],.522,12,.446);
  for(let i=0;i<8;i++) block(group(root,0,0,0,i*tau/8),cream,.058,.438,.065,0,9.143,.482);
  rod(root,cast,[0,9.339,0],[0,9.396,0],.632,16);
  rod(root,patina[1],[0,9.395,0],[0,9.721,0],.651,16,.049);
  rod(root,brass,[0,9.66,0],[0,9.88,0],.104,12,.036);
  mesh(root,new THREE.SphereGeometry(.085,12,8),brass,0,9.887,0);
  return finish();
}

