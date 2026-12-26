import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.38,.30,1];

// Varnished ash rescue staff. Rest the brass heel at y=0; crook opens
// toward the operator. The safety loop hinges independently on the heel eye.
export function createProp() {
  const root = new THREE.Group(), parts = new Map(), pi = Math.PI;
  const mat = (name,color,roughness=.55,metalness=.46,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const V=(...a)=>new THREE.Vector3(...a);
  function add(m,g,x=0,y=0,z=0,rotation) {
    if(rotation?.isQuaternion)g.applyQuaternion(rotation);
    else if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function flush(parent=root) {
    for(const [m,gs] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      parent.add(mesh);
    }
    parts.clear();
  }

  root.name='Quayside rescue hook pole';
  function finishMap(grain) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),w=c.width=192,h=c.height=1024;
    let seed=grain?951:414;
    const ctx=c.getContext('2d'),rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    ctx.fillStyle=grain?'#f6d8b0':'#f0eee7';
    ctx.fillRect(0,0,w,h);
    if(grain) {
      for(let i=0;i<180;i++) {
        const x=rng()*w,y=rng()*h-410,len=rng()*810;
        ctx.strokeStyle=i%3?'rgba(92,41,16,.18)':'rgba(255,249,232,.32)';
        ctx.lineWidth=.7+rng()*2;
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x-9,y+len*.21,x+10,y+.53*len,x+1,y+len);ctx.stroke();
      }
      for(let i=0;i<4;i++){
        const x=rng()*w,y=rng()*h;
        for(let j=1;j<4;j++){
          ctx.beginPath();ctx.ellipse(x,y,j*2.1,j*9,0,0,pi*2);
          ctx.strokeStyle='rgba(100,46,19,.23)';ctx.stroke();
        }
      }
    }
    for(let i=0;i<6700;i++){
      ctx.fillStyle=i%4?'rgba(91,63,31,.115)':'rgba(255,252,233,.28)';
      ctx.fillRect(rng()*w,rng()*h,1+rng()*1.8,.7+rng()*(grain?9:6));
    }
    if(!grain)for(let j=0;j<116;j++){
      const x=rng()*w,y=rng()*h;
      ctx.fillStyle='rgba(112,71,39,.22)';ctx.fillRect(x,y,1+rng()*4,1+rng()*12);
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }
  const paint=finishMap(false);
  const ash=mat('Oiled golden ash','#d49452',.59,.04,finishMap(true));
  const red=mat('Vermilion safety paint','#c33e24',.49,.09,paint);
  const white=mat('Sun faded ivory paint','#f8e3b6',.57,.05,paint);
  const wrap=mat('Tarred grip underlay', '#694630',.79,.01);
  const hemp=mat('Waxed hemp whipping','#c69960',.84,.02,paint);
  const line=mat('Flax wrist rope','#debe83',.79,.03,paint);
  const hide=mat('Russet leather padding','#9e4629',.66,.03,paint);
  const ferrule=mat('Blued steel socket','#334853',.43,.62,paint);
  const steel=mat('Galvanized forged crook','#93a7ae',.41,.68,paint);
  const gold=mat('Polished marine brass','#d49a49',.31,.64);
  const bronze=mat('Aged bronze','#a56a36',.46,.57,paint);
  const tar=mat('Dark green binding','#244e4b',.62,.16,paint);
  const X=[0,0,pi/2],Z=[pi/2,0,0];
  function round(m,y0,y1,r0,r1=r0,n=24) {
    add(m,new THREE.CylinderGeometry(r1,r0,y1-y0,n),0,(y0+y1)/2,0);
  }
  function turn(m,profile,n=24,x=0,y=0,z=0,q) {
    const g=new THREE.LatheGeometry(profile.map(([height,r])=>new THREE.Vector2(r,height)),n);
    add(m,g,x,y,z,q);
  }
  function collar(y,h,r,m=gold) {
    const a=y-h/2,b=y+h/2,t=Math.min(.0025,h*.25);
    turn(m,[[a,r-.005],[a,r-t],[a+t,r],[b-t,r],[b,r-t],[b,r-.005]]);
  }
  function pin(y,r) {
    for(const s of [-1,1]) {
      add(bronze,new THREE.CylinderGeometry(.011,.011,.005,12),0,y,s*r,Z);
      add(gold,new THREE.CylinderGeometry(.007,.007,.004,10),0,y,s*(r+.003),Z);
    }
  }
  // Tapered shaft, closed heel and a flush, metal-protected end grain.
  round(ash,.032,2.087,.0315,.027);
  round(ferrule,0,.022,.037,.039);
  turn(bronze,[[.003,.037],[.007,.041],[.027,.041],[.034,.038],[.061,.036],[.066,.031]]);
  collar(.026,.014,.043);
  collar(.061,.012,.039);
  pin(.045,.036);
  // Cord is laid in a continuous helix around a tar bed, rather than
  // floating rings. Each end disappears beneath a whipped leather keeper.
  class Spiral extends THREE.Curve {
    constructor(y,len,r,turns){super();Object.assign(this,{y,len,r,turns});}
    getPoint(t,p=V()) {
      const a=t*this.turns*pi*2;
      return p.set(this.r*Math.cos(a),this.y+this.len*t,this.r*Math.sin(a));
    }
  }
  function grip(y,turns,r) {
    const len=.011*turns;
    round(wrap,y-.01,y+len+.01,r);
    add(hemp,new THREE.TubeGeometry(new Spiral(y,len,r+.0005,turns),turns*17,.0057,6,false));
    for(const s of [-1,1]) {
      const center=(s<0?y:y+len)+s*.011;
      collar(center,.031,r+.0065,tar);
      collar(center+s*.01,.007,r+.0072,bronze);
      collar(center-s*.008,.005,r+.0072,gold);
    }
  }
  grip(.096,28,.033);
  grip(.902,19,.0315);
  // Broad lead-paint warning bands remain legible across the quay.
  for(const [a,b,r,arr] of [
      [.493,.774,.0312,[red,white,red]],
      [1.53,2.006,.0291,[red,white,red,white,red]]]) {
    const step=(b-a)/arr.length;
    arr.forEach((m,i)=>round(m,a+i*step,a+(i+1)*step,r-.00028*i,r-.00028*(i+1)));
    for(const h of [a,b]) collar(h,.009,r+.0015,tar);
  }
  // Long flared socket and through-riveted cheeks distribute the bending load.
  turn(ferrule,[[1.998,.027],[2.004,.033],[2.026,.034],[2.034,.032],
    [2.158,.032],[2.184,.037],[2.211,.037],[2.232,.027],[2.248,.022]]);
  for(const [y,h,r] of [[2.013,.014,.036],[2.185,.01,.039],[2.207,.012,.039]]) collar(y,h,r);
  for(const y of [2.061,2.132])pin(y,.032);
  for(const s of [-1,1]) {
    const tang=new THREE.Shape();
    tang.moveTo(-.013,2.153);tang.lineTo(-.013,1.971);
    tang.lineTo(0,1.942);tang.lineTo(.013,1.971);tang.lineTo(.013,2.153);tang.closePath();
    const g=new THREE.ExtrudeGeometry(tang,{depth:.005,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:1});
    add(ferrule,g,s*.027,0,0,[0,pi/2*s,0]);
    for(const y of [1.975,2.107]) add(gold,new THREE.CylinderGeometry(.006,.006,.006,8),s*.034,y,0,X);
  }
  // Swept section is broader near the socket and smoothly reduces toward
  // a rounded, snag-free tip. The inside of the hook is padded at the crown.
  const curve=new THREE.CatmullRomCurve3([
    [0,2.236],[-.003,2.30],[-.035,2.411],[-.031,2.498],[.014,2.589],
    [.107,2.66],[.231,2.682],[.348,2.65],[.431,2.574],[.469,2.474],
    [.466,2.393],[.425,2.289],[.357,2.211],[.354,2.175],[.38,2.151]
  ].map(([x,y])=>V(x,y,0)));
  function sweep(m,start,end,steps,extra=0,sides=16) {
    const P=[],N=[],UV=[],I=[];
    for(let i=0;i<=steps;i++) {
      const t=start+(end-start)*i/steps;
      const c=curve.getPointAt(t),tan=curve.getTangentAt(t);
      const radius=.0225-.0085*t+extra;
      for(let k=0;k<=sides;k++) {
        const a=k*pi*2/sides;
        const n=V(tan.y*Math.cos(a),-tan.x*Math.cos(a),Math.sin(a));
        P.push(c.x+n.x*radius,c.y+n.y*radius,c.z+n.z*radius*.94);
        N.push(...n.toArray());UV.push(k/sides,i/steps);
        if(k<sides&&i<steps) {
          const a=i*(sides+1)+k,b=a+sides+1;
          I.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
    g.setIndex(I);add(m,g);
  }
  sweep(steel,0,1,90);
  sweep(hide,.338,.628,35,.004);
  for(const t of [.34,.354,.604,.618]) sweep(bronze,t,t+.009,3,.0058);
  for(const t of [.364,.592]) sweep(hemp,t,t+.01,3,.0052);
  // Smooth projecting end, with a turned ball instead of a pointed barb.
  const p=curve.getPointAt(.996),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),curve.getTangentAt(.996));
  turn(bronze,[[-.024,.013],[-.021,.019],[-.007,.019],[.001,.017],[.009,.022]],18,p.x,p.y,0,q);
  const end=V(0,.021,0).applyQuaternion(q).add(p);
  add(gold,new THREE.SphereGeometry(.028,18,12),end.x,end.y,0);
  // Captive bronze eye and the safety lanyard, hung from a real pivot.
  round(ferrule,.427,.494,.036);
  collar(.435,.012,.038);collar(.485,.012,.038);pin(.46,.036);
  add(gold,new THREE.CylinderGeometry(.012,.012,.028,12),-.043,.46,0,X);
  add(bronze,new THREE.TorusGeometry(.024,.0065,8,18),-.073,.46,0);
  flush();
  const loop=new THREE.Group();
  loop.name='Hinged wrist lanyard';loop.position.set(-.073,.46,0);root.add(loop);
  const ropeCurve=new THREE.CatmullRomCurve3([
    [0,-.007,0],[0,-.021,.019],[-.011,-.057,.011],[-.019,-.095,.008],
    [-.012,-.156,.006],[.002,-.228,.004],[-.014,-.303,.002],[-.075,-.334,0],
    [-.144,-.303,-.004],[-.152,-.231,-.009],[-.11,-.157,-.012],
    [-.048,-.105,-.01],[-.027,-.088,-.008],[-.018,-.048,-.015],[0,-.024,-.021]
  ].map(p=>V(...p)),true);
  add(line,new THREE.TubeGeometry(ropeCurve,84,.009,8,true));
  const axis=V(.34,1,0).normalize();
  const bind=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis);
  for(let i=0;i<6;i++) {
    const pos=V(-.0188,-.073,0).addScaledVector(axis,.007*(i-2.5));
    add(i===0||i===5?bronze:tar,new THREE.CylinderGeometry(.021,.021,.007,12),pos.x,pos.y,pos.z,bind);
  }
  flush(loop);
  return root;
}
