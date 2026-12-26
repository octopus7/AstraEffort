import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.88,.51,1];

// Removable, bolt-through reel and branch-pipe cradle for a horse fire engine.
export function createProp() {
  const parts = new Map();
  const pi = Math.PI, tau = 2 * pi;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const paint = (name, color, roughness=.42, metalness=.08) =>
    new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
  function place(mat, geo, pos, rot) {
    if (rot) geo.applyQuaternion(rot);
    geo.translate(...pos);
    if (!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  const along = d => new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize());
  function box(m,p,w,h,d,r=0,a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (a) g.rotateZ(a);
    place(m,g,p);
  }
  function rod(m,a,b,r,t=r,n=10) {
    const dir = v(...b).sub(v(...a));
    place(m,new THREE.CylinderGeometry(t,r,dir.length(),n),
      a.map((x,i)=>(x+b[i])/2),along(dir));
  }
  function turn(m,p,profile,n=24,axis=[0,1,0]) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    place(m,g,p,along(v(...axis)));
  }
  function ring(m,p,r,t,n=24,axis=[0,0,1],k=6) {
    const g=new THREE.TorusGeometry(r,t,k,n).rotateX(-pi/2);
    place(m,g,p,along(v(...axis)));
  }
  function pipe(m,r,points,n=16,k=8) {
    const c = new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    place(m,new THREE.TubeGeometry(c,n,r,k,false),[0,0,0]);
  }
  function oval(m,p,w,h=w,d=w,n=12) {
    place(m,new THREE.SphereGeometry(1,n,8).scale(w,h,d),p);
  }

  const red=paint('Fire engine lacquer',0xc33722,.32,.18);
  const cherry=paint('Crimson iron shadows',0x842620,.41,.29);
  const scarlet=paint('Scarlet reel rims',0xdb492b,.33,.17);
  const black=paint('Blued steel fasteners',0x304048,.4,.57);
  const brass=paint('Spun brass couplings',0xe7ac4f,.25,.74);
  const glint=paint('Burnished brass lining',0xffd67b,.28,.58);
  const bronze=paint('Aged bronze journals',0x996038,.45,.63);
  const oak=paint('Oiled oak runners',0x91502c,.6);
  const grip=paint('Chestnut leather',0x75402a,.49);
  const walnut=paint('Polished crank handle',0x60321d,.4,.11);
  const canvas=paint('Inner hemp winding',0xb78b59,.74,.01);
  const linen=paint('Rolled flax hose edges',0xd9b582,.76,.01);
  const cloth=paint('Striped woven linen fire hose',0xffffff,.8,.01);
  cloth.vertexColors=true;
  const y=.749;
  // The hose is a continuous helical length of flattened canvas. A broad
  // lenticular cross-section opens into the round brass female coupling.
  function windHose(){
    const p=[], triangles=[], colors=[];
    const strips=[
      [-.054,.45,0x926848],[-.054,.487,0xb18558],[-.052,.501,0xe0bd86],
      [-.046,.508,0xe5c696],[-.038,.512,0xe0bd8a],[-.036,.513,0xaa4933],
      [-.023,.515,0xad4631],[-.021,.515,0xe9c58d],[.003,.516,0xeed2a0],
      [.02,.515,0xe8c794],[.023,.515,0x946645],[.027,.514,0xa1744b],
      [.029,.514,0xe5c08a],[.047,.508,0xe2bc87],[.053,.498,0xbc9365],[.054,.45,0xa07850]
    ];
    const k=strips.length, turns=9, count=turns*36;
    for(let i=-11;i<=count+4;i++){
      const u=Math.min(Math.max(0,i/count),1);
      const t=pi/2+tau*turns*Math.min(1,i/count);
      const tuck=Math.max(0,-i/11);
      const tail=Math.max(0,i-count)/4;
      const col=Math.min(1,tail*1.28);
      const zExtra=tail*.082;
      const dx=(u-.5)*.994;
      for(let j=0;j<k;j++){
        const [w,r,tint]=strips[j];
        const a=(j/ (k-1)-.5)*tau;
        const ww=w*(1-col)+.048*Math.sin(a)*col;
        const rr=r*(1-col)+(.489+.052*Math.cos(a))*col-.062*tuck*tuck;
        p.push(dx+ww,y+Math.cos(t)*rr-tail*.153,Math.sin(t)*rr+zExtra);
        const c=new THREE.Color(tint);
        c.multiplyScalar(.86+.056*Math.cos(t*.11)+.019*Math.cos(i*2.33));
        colors.push(c.r,c.g,c.b);
        const h=(i+11)*k+j;
        if(i<count+4 && j<k-1) triangles.push(h,h+k,h+1, h+1,h+k,h+k+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setIndex(triangles);
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    place(cloth,g,[0,0,0]);
  }
  windHose();
  const axle=(m,a,b,r,t=r,n=24)=>rod(m,[a,y,0],[b,y,0],r,t,n);
  axle(canvas,-.558,.558,.476,.476,36);
  // Open spoked flanges, with the exposed end turns visible in the gaps.
  for(const s of [-1,1]){
    const axis=[s,0,0], R=(w,h=y,z=0)=>[w*s,h,z];
    for(let j=0;j<5;j++){
      ring(j%2?canvas:linen,R(.551),.188+.065*j,.034,32,axis,6);
    }
    turn(scarlet,R(.584),[[.531,-.02],[.589,-.02],[.602,-.009],[.602,.021],[.59,.034],[.548,.034],[.534,.023],[.531,-.02]],40,axis);
    turn(glint,R(.619),[[.581,0],[.568,0]],40,axis);
    ring(cherry,R(.579),.534,.012,40,axis);
    for(let i=0;i<8;i++){
      const a=tau*i/8+.13;
      const pt=(r,l=.596)=>R(l,y+r*Math.sin(a),r*Math.cos(a));
      rod(red,pt(.09),pt(.554),.048,.025,8);
      rod(scarlet,pt(.475),pt(.549),.027,.041,8);
      rod(brass,pt(.553,.614),pt(.553,.629),.014,.012,8);
    }
    turn(red,R(.578),[[.061,-.079],[.137,-.059],[.148,.019],[.138,.052],[.097,.063],[.069,.081]],24,axis);
    axle(brass,s*.629,s*.657,.121,.106);
    axle(black,s*.646,s*.837,.067,.067);
    // Sand-cast A frames and reinforced bosses
    const post=(z1,h1,z2,h2,w,d,m)=>{
      const h=Math.hypot(z2-z1,h2-h1);
      const g=new RoundedBoxGeometry(w,h,d,1,.014);
      g.rotateX(Math.atan2(z2-z1,h2-h1));
      place(m,g,R(.718,(h1+h2)/2,(z1+z2)/2));
    };
    for(const j of [-1,1]){
      post(j*.418,.137,j*.044,.761,.084,.108,red);
      rod(cherry,R(.763,.178,j*.396),R(.763,.709,.069*j),.021,.018,8);
      rod(brass,R(.782,.189,j*.388),R(.782,.713,.067*j),.006,.006,6);
      box(red,R(.718,.151,j*.416),.155,.062,.218,.012);
      for(const t of [-1,1]) rod(black,R(.718,.176,j*.418+t*.077),R(.718,.199,j*.418+t*.077),.021,.021,6);
    }
    box(cherry,R(.715,.36),.07,.068,.594,.012);
    box(brass,R(.754,.354),.013,.009,.527);
    axle(cherry,s*.673,s*.773,.139,.139);
    axle(red,s*.761,s*.799,.121,.113);
    axle(brass,s*.789,s*.82,.097,.083);
    axle(black,s*.821,s*.84,.068,.068,12);
    // Two hardwood skids seat the unit on the fire wagon deck
    box(oak,R(.71,.059),.166,.105,1.253,.018);
    box(cherry,R(.71,.12),.173,.038,1.263,.012);
    for(const t of [-1,1]){
      box(black,R(.71,.016,t*.512),.201,.032,.299,.008);
      box(bronze,R(.71,.078,t*.583),.182,.145,.057,.009);
      rod(brass,R(.71,.145,t*.583),R(.71,.165,t*.583),.028,.028,6);
    }
  }
  for(const t of [-1,1]){
    box(cherry,[0,.102,.501*t],1.42,.118,.098,.018);
    box(red,[0,.129,.55*t],1.293,.082,.024,.01);
    box(glint,[0,.133,.565*t],1.206,.012,.008);
    for(const j of [-1,1]){
      rod(brass,[j*.598,.131,.561*t],[j*.598,.131,.578*t],.02,.02,8);
    }
  }
  // Right-hand crank and spinner; left-hand feed collar and locking pawl
  axle(brass,.84,.893,.07,.055,8);
  const crank=[.857,1.015,.197];
  rod(brass,[.857,y,0],crank,.042,.024);
  rod(bronze,[.828,1.015,.197],[.945,1.015,.197],.039);
  turn(walnut,[.899,1.015,.197],[[.026,0],[.044,.009],[.042,.037],[.039,.061],
    [.045,.123],[.049,.169],[.04,.205],[.023,.218]],16,[1,0,0]);
  rod(brass,[1.105,1.015,.197],[1.123,1.015,.197],.031,.021,8);
  axle(brass,-.838,-.918,.08,.08);
  axle(bronze,-.918,-.942,.087,.081,10);
  axle(black,-.942,-.951,.062);
  for(let j=0;j<4;j++){
    const a=tau*j/4;
    box(brass,[-.893,y+.083*Math.cos(a),.083*Math.sin(a)],.06,.032,.032,.006);
  }
  rod(black,[-.71,.757,-.104],[-.71,.984,-.301],.029,.017);
  oval(grip,[-.71,.987,-.301],.036,.047,.036);
  // Hanging hose coupler and its retaining clip
  const fitting=(m,h1,h2,r,t=r,n=18)=>rod(m,[.497,h1,.571],[.497,h2,.571],r,t,n);
  fitting(bronze,.611,.572,.059,.067);
  fitting(brass,.583,.462,.066,.081);
  fitting(black,.49,.474,.083);
  fitting(brass,.468,.419,.091,.091,12);
  fitting(black,.419,.415,.067);
  for(const s of [-1,1]){
    box(brass,[.497+.081*s,.527,.571],.042,.068,.029,.008);
  }
  rod(black,[.501,.137,.511],[.501,.469,.514],.022);
  // Tapered branch pipe held by two leather-lined metal saddles
  const z=.64, h=.296;
  const nozzle=(m,a,b,r,t=r,n=20)=>rod(m,[a,h,z],[b,h,z],r,t,n);
  nozzle(bronze,-.718,-.63,.08,.08,10);
  nozzle(brass,-.63,-.559,.087);
  nozzle(brass,-.56,-.164,.074,.065);
  nozzle(grip,-.514,-.214,.079,.07);
  for(let i=0;i<6;i++){
    const x=-.492+.051*i;
    nozzle(walnut,x,x+.008,.08-i*.0016);
  }
  nozzle(brass,-.211,-.143,.081,.083);
  nozzle(brass,-.142,.491,.077,.029);
  nozzle(bronze,.402,.423,.043);
  nozzle(glint,.476,.551,.036,.041);
  nozzle(black,.551,.553,.026);
  nozzle(black,-.725,-.718,.064);
  for(const [x,r] of [[-.547,.081],[.344,.045]]){
    rod(black,[x,.128,.525],[x,.288,z],.025);
    ring(bronze,[x,h,z],r,.015,20,[1,0,0]);
    box(brass,[x,h-r,.684],.051,.051,.042,.007);
  }
  const root = new THREE.Group();
  for (const [m, geos] of parts) {
    const geom = mergeGeometries(geos,false);
    geom.translate(-.086,0,0);
    const part = new THREE.Mesh(geom,m);
    part.name = m.name;
    root.add(part);
  }
  return root;
}
