import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.47, .32, 1];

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

  // A single swing jib, on the centre of its own foundation flange.
  // Place the flange axis 3.52 m from the railway centre line.
  const iron=metal('Graphite cast iron',0x303e47,.59,.51);
  const dark=metal('Oil blackened steel',0x1c282e,.4,.6);
  const edge=metal('Polished bearing faces',0x728589,.67,.32);
  const enamel=metal('Bottle green enamel',0x185959,.34,.4);
  const ridge=metal('Worn casting edges',0x397975,.45,.47);
  const ivory=metal('Railway ivory paint',0xe8d8b7,.21,.56);
  const red=metal('Vermilion control wheel',0xb93928,.36,.38);
  const copper=metal('Oxidized copper pilot pipe',0xa55b39,.69,.41);
  const brass=metal('Warm valve brass',0xd79d51,.73,.32);
  const bronze=metal('Dark bronze retaining nuts',0x99623c,.69,.38);
  const rubber=metal('Moulded rubber water bag',0x453935,.04,.74);
  const leather=metal('Weathered outer cuff',0x6b4935,.08,.79);
  const bore=metal('Dark inner wall',0x181f24,.05,.95);
  const yrod=(m,y1,y2,r,n=32,r2=r)=>rod(root,m,[0,y1,0],[0,y2,0],r,n,r2);
  const turning=(m,points,n=32)=>lathe(root,m,0,0,0,points,n);
  function anchors(y,count,outer,r,height) {
    for(let i=0;i<count;i++){
      const a=tau*(i+.5)/count,x=Math.sin(a)*outer,z=Math.cos(a)*outer;
      rod(root,dark,[x,y-.006,z],[x,y+.016,z],r*1.3,10);
      rod(root,brass,[x,y+.015,z],[x,y+height,z],r,6);
      rod(root,edge,[x,y+height,z],[x,y+height+.019,z],r*.56,8);
    }
  }

  // Flaring socket, anchor plate and strengthening ribs.
  yrod(dark,0,.043,.653);
  turning(iron,[[.653,.029],[.688,.048],[.688,.127],[.668,.153],[.47,.153],
    [.449,.167],[.434,.211],[.435,.236],[.423,.261],[.368,.265]]);
  yrod(dark,.245,.315,.445); anchors(.153,10,.558,.049,.076);
  turning(enamel,[[.429,.289],[.455,.31],[.455,.353],[.448,.368],[.421,.386],
    [.401,.432],[.386,.577],[.364,1.477],[.391,1.527],[.413,1.536],[.419,1.582],
    [.394,1.619],[.33,1.656],[.315,1.72]]);
  for(let i=0;i<10;i++){
    const a=group(root,0,0,0,tau*i/10);
    span(a,iron,[0,.189,.565],[0,.441,.389],.073,.107,.014);
    if(i===0||i===5) continue;
    span(a,ridge,[0,.453,.394],[0,1.505,.368],.066,.049,.022);
  }
  yrod(brass,.301,.329,.461);
  yrod(bronze,1.562,1.595,.422);
  yrod(iron,1.672,1.751,.384);
  yrod(dark,1.749,1.781,.37);
  yrod(iron,1.78,1.85,.384);
  anchors(1.85,8,.325,.031,.053);

  // Gland and valve spindle. The five curved spokes meet a turned grip.
  const control=group(root,0,1.023,0);
  rod(control,enamel,[0,0,.251],[0,0,.451],.302,24,.211);
  rod(control,iron,[0,0,.413],[0,0,.479],.239,24);
  rod(control,brass,[0,0,.471],[0,0,.545],.154,12);
  rod(control,bronze,[0,0,.537],[0,0,.599],.098,6);
  rod(control,edge,[0,0,.589],[0,0,.752],.052,12);
  for(let k=0;k<8;k++){
    const a=tau*(k+.5)/8,x=Math.sin(a)*.194,y=Math.cos(a)*.194;
    rod(control,brass,[x,y,.47],[x,y,.507],.023,6);
  }
  const hand=group(control,0,0,.752);
  ring(hand,red,0,0,0,.381,.043,32);
  for(let i=0;i<5;i++){
    const spoke=group(hand); spoke.rotation.z=i*tau/5;
    pipe(spoke,red,[[0,.063,-.005],[.012,.154,-.037],[.073,.264,-.025],[.123,.364,0]],.027,8,7);
  }
  rod(hand,red,[0,0,-.055],[0,0,.049],.106,16);
  rod(hand,brass,[0,0,.049],[0,0,.086],.078,6);
  rod(hand,edge,[0,0,.086],[0,0,.093],.038,10);
  rod(hand,brass,[-.269,-.269,-.045],[-.269,-.269,.059],.048,10);
  rod(hand,dark,[-.269,-.269,.04],[-.269,-.269,.17],.035,10,.045);
  rod(hand,brass,[-.269,-.269,.167],[-.269,-.269,.183],.046,10);

  // Tapered standpipe with an enamel identification band and copper drain.
  turning(enamel,[[.225,1.836],[.261,1.86],[.267,1.891],[.256,1.927],
    [.229,1.955],[.205,3.617],[.235,3.666],[.236,3.773]]);
  yrod(ivory,2.886,3.342,.222,32,.216);
  for(const y of [2.87,3.357]) yrod(brass,y-.017,y+.017,.23);
  yrod(ridge,2.808,2.846,.226);
  yrod(ridge,3.385,3.424,.222);
  const taps=group(root,0,0,0,-1.047);
  pipe(taps,copper,[[0,.73,.31],[0,.731,.495],[0,.78,.567],[0,.89,.576],[0,1.69,.576],
    [0,1.866,.534],[0,1.982,.392],[0,2.076,.377],[0,2.47,.377],[0,2.54,.362],[0,2.59,.211]],.036,10,28);
  for(const [y,z] of [[.973,.576],[1.44,.576],[2.282,.377]]) {
    rod(taps,bronze,[0,y-.052,z],[0,y+.052,z],.062,6);
    rod(taps,brass,[0,y-.022,z],[0,y+.022,z],.065,12);
    block(taps,iron,.057,.058,.18,0,y,z-.107);
  }
  rod(root,enamel,[0,1.023,-.328],[0,1.023,-.482],.233,24,.176);
  rod(root,iron,[0,1.023,-.462],[0,1.023,-.51],.211,24);
  rod(root,bronze,[0,1.023,-.51],[0,1.023,-.57],.11,8);

  // The rotating head and double thrust ring.
  turning(iron,[[.226,3.609],[.271,3.63],[.291,3.664],[.291,3.708],
    [.332,3.728],[.332,3.798],[.252,3.816],[.246,3.967],[.317,3.985],[.32,4.068],[.264,4.092],[.212,4.134]]);
  yrod(brass,3.81,3.853,.283);
  yrod(enamel,3.859,3.929,.266);
  yrod(brass,3.936,3.977,.283);
  anchors(4.068,8,.278,.022,.031);
  yrod(enamel,4.105,4.16,.218);
  function elbow(x,y,radius,bend,tube) {
    const p=[];
    for(let j=0;j<=12;j++) {
      const a=(bend+j/12)*tau/4;
      p.push([x-radius*Math.cos(a),y+radius*Math.sin(a),0]);
    }
    pipe(root,enamel,p,tube,20,15);
  }
  elbow(.46,4.158,.46,0,.218);
  const axis=4.618;
  const boom=(m,from,to,r,n=24,r2=r)=>rod(root,m,[from,axis,0],[to,axis,0],r,n,r2);
  boom(enamel,.451,.701,.218);
  boom(enamel,.693,3.186,.211,28,.157);
  // Cast union joints and the bolted spigot at the end of the jib.
  function coupling(x,r) {
    boom(iron,x-.093,x+.094,r+.036);
    boom(ridge,x-.073,x-.009,r+.083);
    boom(dark,x-.009,x+.009,r+.074);
    boom(ridge,x+.009,x+.073,r+.083);
    for(let i=0;i<8;i++){
      const a=i*tau/8,y=axis+Math.sin(a)*(r+.055),z=Math.cos(a)*(r+.055);
      rod(root,brass,[x-.099,y,z],[x+.1,y,z],.022,6);
    }
  }
  coupling(.665,.218); coupling(3.055,.159);
  boom(ivory,.89,1.139,.213,28,.207);
  boom(brass,.876,.899,.218); boom(brass,1.13,1.155,.214);
  elbow(3.18,4.278,.34,1,.158);
  const outlet=group(root,3.52,0,0);
  const cuff=(m,a,b,r)=>rod(outlet,m,[0,a,0],[0,b,0],r,24);
  cuff(enamel,4.152,4.29,.158); cuff(iron,4.077,4.195,.203); cuff(brass,4.131,4.176,.212);
  // Flexible canvas-reinforced sleeve with a hollow throat.
  const folds=[[.163,3.309],[.213,3.309],[.232,3.329],[.228,3.397],[.202,3.461]];
  for(let j=0;j<5;j++){
    const h=3.469+j*.11;
    folds.push([.193,h],[.201,h+.035],[.206,h+.055],[.201,h+.073],[.193,h+.097]);
  }
  folds.push([.193,4.095],[.158,4.103]);
  lathe(outlet,rubber,0,0,0,folds,22);
  lathe(outlet,bore,0,0,0,[[.153,4.103],[.164,3.309]],22);
  cuff(bore,4.06,4.092,.189);
  cuff(leather,4.012,4.083,.21);
  lathe(outlet,leather,0,0,0,[[.213,3.32],[.235,3.33],[.235,3.397],[.213,3.407]],24);
  for(const h of [3.348,3.389]) ring(outlet,bronze,0,h,0,.235,.006).rotation.x=Math.PI*.5;

  // Twin cast web brackets transfer the jib load to the upper bearing.
  block(root,iron,.192,.117,.35,.92,4.444,0,.022);
  for(const s of [-1,1]) {
    const z=s*.135;
    span(root,enamel,[.083,3.989,z],[.967,4.515,z],.113,.064);
    span(root,ridge,[.237,4.068,z],[.317,4.453,z],.061,.064);
    rod(root,brass,[.867,4.44,s*.156],[.867,4.44,s*.199],.039,6);
  }
  // Overhead tension stays, fork, and adjustable plate counterweight.
  boom(iron,2.489,2.655,.213);
  boom(brass,2.539,2.603,.222);
  block(root,iron,.135,.51,.21,2.57,4.648,0);
  block(root,enamel,.218,.47,.187,.01,4.962,0,.028);
  for(const s of [-1,1]){
    const z=s*.147;
    span(root,ridge,[-.031,4.442,z],[.014,5.266,z],.106,.059);
    span(root,enamel,[.494,4.666,z],[.014,5.221,z],.087,.073);
    rod(root,iron,[.017,5.233,z],[2.57,4.834,s*.084],.028,9);
    rod(root,bronze,[1.25,5.04,s*.116],[1.51,4.999,s*.11],.048,6);
    span(root,iron,[-1.034,4.542,z],[.049,5.231,z],.073,.057);
    span(root,enamel,[-1.129,4.528,z],[.155,4.528,z],.119,.078);
    rod(root,brass,[-.992,4.529,z],[ -.992,4.529,s*.249],.071,8);
  }
  for(const [x,y,z,r] of [[.011,5.222,.214,.101],[2.568,4.834,.15,.069],[.01,4.519,.251,.139]]) {
    rod(root,iron,[x,y,-z],[x,y,z],r,16);
    rod(root,brass,[x,y,-z-.024],[x,y,z+.024],r*.57,8);
  }
  block(root,iron,.18,.794,.228,-.992,4.199,0);
  for(let i=0;i<3;i++) block(root,i===1?iron:enamel,.529,.174,.494,-.992,3.915+i*.185,0,.043);
  block(root,brass,.175,.055,.182,-.992,3.805,0);
  // Alternating individual welded links end in a reachable pull ring.
  const chain=group(root,2.57,4.352,.094);
  rod(root,iron,[2.57,4.36,-.147],[2.57,4.36,.148],.051,12);
  for(let i=0;i<23;i++){
    const link=ring(chain,i===0||i===22?brass:iron,0,-i*.089-.059,0,.039,.01,10);
    link.scale.y=1.53; link.rotation.y=i%2?.31:1.88;
  }
  ring(chain,brass,0,-2.196,0,.129,.022,20).rotation.y=.21;
  return finish();
}

