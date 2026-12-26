import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Single-deck pit cage. A tub enters from +Z on 600 mm gauge rails, crowns at 0.20 m.
export const view = [.74,.34,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  root.name='Tub and passenger shaft cage';
  const P=(...args)=>new THREE.Vector3(...args), both=[-1,1], pi=Math.PI;
  function finish(name,color,metalness=.5,roughness=.47) {
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    batches.set(m,[]);
    return m;
  }
  const body=finish('Bottle green angle iron',0x24595b);
  const trim=finish('Worn green edge paint',0x40817a,.34);
  const dark=finish('Coal black forged iron',0x2e3842,.61,.56);
  const plate=finish('Blued sheet steel',0x475a64,.62,.5);
  const steel=finish('Polished sliding surfaces',0x929c9b,.75,.32);
  const bronze=finish('Bronze pins and latches',0xd19a51,.65,.37);
  const cream=finish('Buff enamel',0xe1c596,.34);
  const red=finish('Signal red oxide enamel',0xb4462e,.4,.42);
  const oak=finish('Oiled oak boards',0xb17a49,.015,.78);
  const latewood=finish('Oak heartwood grain',0x805036,.05,.79);
  const scratches=finish('Exposed oak fibres',0xcf9963,.02,.77);

  // Keep the cage lightweight in the gallery by batching per finish.
  function add(g,m,p=[0,0,0],shade=1){
    if(g.index) g=g.toNonIndexed();
    g.translate(...p);
    const pos=g.getAttribute('position'), colors=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const t=shade*(.77+.23*Math.min(1,y/.4))*(1+.026*Math.cos(11*x-7*y+6*z));
      colors.set([t,t,t],i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,b=0,shade=1){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    add(g,m,[x,y,z],shade);
  }
  function rod(m,a,b,r,n=8) {
    const u=P(...b).sub(P(...a)),len=u.length();
    const q=new THREE.Quaternion().setFromUnitVectors(P(0,1,0),u.normalize());
    add(new THREE.CylinderGeometry(r,r,len,n).applyQuaternion(q),m,P(...a).lerp(P(...b),.5).toArray());
  }
  function beam(m,a,b,w,d,normal=[0,0,1]) {
    const u=P(...b).sub(P(...a)),len=u.length();
    const v=P(...normal).cross(u.normalize()).normalize();
    const k=P().crossVectors(u,v);
    add(new THREE.BoxGeometry(len,w,d).applyMatrix4(new THREE.Matrix4().makeBasis(u,v,k)),
        m,P(...a).lerp(P(...b),.5).toArray());
  }
  function path(m,points,r,n=24,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(v=>P(...v)),closed);
    add(new THREE.TubeGeometry(curve,n,r,8,closed),m);
  }
  function outline(m,pts,z,d,bevel){
    const shape=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    add(g,m,[0,0,z-d/2+bevel]);
  }
  function pin(x,y,z,s,r=.016,m=bronze) {
    rod(m,[x,y,z],[x,y,z+s*r*.65],r,8);
  }
  function sidePin(x,y,z,s,r=.017,m=bronze){
    rod(m,[x,y,z],[x+s*r*.75,y,z],r,8);
  }
  // Trussed steel floor with a shallow recess for the tub wheels.
  for(let k=0;k<5;k++) box(dark,0,.046,(k-2)*.448,1.278,.092,.113,.011);
  for(let k=0;k<14;k++) box(oak,0,.117,(k-6.5)*.139,1.25,.054,.136,.004,.72+.11*Math.sin(3.71*k));
  for(const s of both){
    box(body,s*.622,.074,0,.111,.148,2.005,.009);
    box(trim,s*.662,.135,0,.054,.035,1.995,.005);
    const x=s*.324;
    box(dark,x,.149,0,.089,.012,1.998);
    box(plate,x,.171,0,.026,.038,1.998);
    box(steel,x,.191,0,.048,.018,1.998,.003);
    for(const t of both){
      box(plate,s*.582,.161,t*.552,.046,.042,.576);
      for(const z of [.88,.445,0,-.445,-.88])
        rod(dark,[x+t*.033,.15,z],[x+t*.033,.164,z],.009,6);
    }
    box(plate,0,.073,.979*s,1.37,.123,.058,.009);
    for(const x of [-.607,-.425,-.21,0,.21,.425,.607])pin(x,.079,s*1.006,s,.017,steel);
    box(red,0,.119,1.011*s,1.216,.028,.017,.003);
  }

  // Clip a diamond pattern to the two upper wire screens.
  function screen(x){
    const L=.875,H=1.045,base=.979;
    for(const k of both)for(let n=-9;n<=9;n++){
      const c=H/2+n*.166, z1=Math.max(-L,-c), z2=Math.min(L,H-c);
      if(z2-z1<.028)continue;
      rod(plate,[x+.005*k,base+c+z1,k*z1],[x+.005*k,base+c+z2,k*z2],.0064,5);
    }
  }
  for(const s of both) {
    const x=.616*s;
    for(const t of both) {
      const z=.933*t;
      box(body,x,1.136,z,.113,2.049,.123,.01);
      box(trim,s*.678,1.153,z,.023,2.027,.121);
      box(trim,x,1.145,t*.997,.119,2.045,.02);
      for(const y of [.226,1.99]){
        box(plate,x,y,z,.148,.17,.159,.012);
        for(const j of both) {
          pin(x,y+j*.046,t*1.012,t,.015);
          sidePin(s*.69,y+j*.046,z,s,.015);
        }
      }
      // Inboard grab rails.
      path(bronze,[[s*.567,1.12,t*.756],[s*.512,1.16,t*.756],[s*.512,1.65,t*.756],[s*.567,1.69,t*.756]],.015,15);
    }
    // Replaceable kick boards. Fine split fibres are raised just off each plank.
    for(let j=0;j<5;j++){
      const y=.249+j*.153;
      box(oak,x,y,0,.052,.148,1.807,.005,.89+.139*Math.sin(8.42*j+s));
      for(let k=0;k<4;k++){
        const len=.15+.16*(1+Math.sin(j*13+k*17+s)), z=.516*Math.sin(j*7+k*22+s*11);
        const h=.003+.002*(k%2);
        beam(k===2?scratches:latewood,[.643*s,y-.045+k*.028,z-len/2],
          [.643*s,y-.046+k*.028+h,z+len/2],h,.0015,[1,0,0]);
      }
    }
    screen(s*.603);
    for(const y of [.198,.946,2.015]){
      box(body,s*.636,y,0,.065,.079,1.818,.006);
      box(trim,s*.668,y+.031,0,.015,.017,1.816);
      for(const z of [-.788,-.538,.538,.788])sidePin(s*.668,y,z,s,.013);
    }
    // Riveted flat wind braces and a T section carrying the guide shoes.
    for(const t of both){
      const xx=s*(.661+.012*t);
      beam(body,[xx,.223,.868*t],[xx,2.025,-.868*t],.085,.022,[1,0,0]);
      for(const y of [.287,.947,1.94]){
        const z=t*(.868-(y-.223)*1.736/1.802);
        sidePin(xx+.011*s,y,z,s,.014,steel);
      }
    }
    box(body,.691*s,1.121,0,.074,2.118,.154,.006);
    box(trim,.728*s,1.111,0,.022,1.798,.097);
    box(plate,.735*s,1.124,0,.037,.227,.22,.012);
    for(const i of both) for(const j of both) sidePin(.752*s,1.124+.069*i,.07*j,s);
    for(const y of [.234,1.986]){
      box(plate,.725*s,y,0,.119,.254,.292,.016);
      box(bronze,.783*s,y,0,.054,.208,.247,.009);
      for(const t of both) {
        box(dark,.818*s,y,.105*t,.12,.223,.055,.006);
        box(steel,.855*s,y,.072*t,.049,.208,.016);
        sidePin(.878*s,y,.11*t,s,.019,steel);
      }
    }
  }

  // Waist-high concertina gates at both landings. Double straps pivot on a regular grid.
  for(const s of both){
    const z=s*.946,bottom=.25, step=.222, pitch=.253;
    for(const t of both){
      box(plate,t*.557,.759,s*.981,.053,1.187,.07,.005);
      for(const y of [.30,1.185]){
        rod(bronze,[t*.56,y-.059,1.015*s],[t*.56,y+.059,1.015*s],.028,12);
        for(const i of both)rod(dark,[t*.56,y+i*.048-.01,1.015*s],[t*.56,y+i*.048+.01,1.015*s],.033,10);
      }
    }
    for(let r=0;r<4;r++)for(let j=0;j<5;j++) {
      const x=-.555+j*step, y=bottom+pitch*r;
      for(const t of both)beam(t===1?plate:steel,[x,y+(t===1?0:pitch),z+.012*t*s],
        [x+step,y+(t===1?pitch:0),z+.012*t*s],.032,.017);
      pin(x+step/2,y+pitch/2,z+.019*s,s,.015);
      if(r<3 && j<4)pin(x+step,y+pitch,z+.019*s,s,.019,steel);
    }
    box(body,0,bottom,z,1.12,.087,.063,.008);
    box(red,0,1.27,z,1.13,.104,.077,.009);
    box(cream,0,1.31,s*.985,1.057,.014,.008);
    for(const x of [-.464,-.275,.275,.464]){
      pin(x,bottom,s*.977,s);
      pin(x,1.264,s*.984,s,.014);
    }
    box(dark,.334,1.275,s*.997,.158,.144,.034,.012);
    box(bronze,.437,1.27,s*1.019,.298,.042,.026,.007);
    path(bronze,[[-.135,1.279,s*.977],[-.135,1.39,s*.988],[0,1.407,s*.988],[.135,1.39,s*.988],[.135,1.279,s*.977]],.018);
    for(const t of both)pin(.135*t,1.271,s*.978,s,.027,steel);
  }

  // Arched canopy and rolled drip edge, separate from the load-carrying bridle.
  const arc=[[-.697,2.113],[-.54,2.174],[-.273,2.218],[0,2.232],[.273,2.218],[.54,2.174],[.697,2.113]];
  outline(plate,[...arc,...arc.slice().reverse().map(([x,y])=>[x,y-.045])],0,2.07,.006);
  for(const z of [-.91,-.485,0,.485,.91]){
    for(let i=1;i<arc.length;i++)
      beam(dark,[...arc[i-1],z],[...arc[i],z],.044,.044);
  }
  for(const s of both) {
    box(body,.659*s,2.088,0,.123,.133,2.085,.009);
    box(cream,.722*s,2.117,0,.014,.027,2.086);
    outline(body,[[-.694,2.009],...arc,[.694,2.009]],s*1.01,.079,.008);
    box(cream,0,2.055,1.054*s,1.392,.033,.012);
    for(const x of [-.613,-.39,0,.39,.613])pin(x,2.117,s*1.049,s,.019);
    for(const t of both) {
      const a=[.608*t,2.154,.883*s], b=[.144*t,2.597,.071*s];
      beam(body,a,b,.1,.073,[0,1,0]);
      const offset=p=>[p[0],p[1]+.035,p[2]];
      beam(trim,offset(a),offset(b),.043,.018,[0,1,0]);
      box(dark,a[0],a[1],a[2],.148,.105,.172,.017);
      pin(a[0],2.165,1.004*s,s,.03);
    }
    // Spring-loaded safety catch levers.
    box(body,.65*s,2.204,0,.194,.286,.178,.022);
    rod(dark,[.145*s,2.359,0],[.751*s,2.359,0],.03,12);
    for(const x of [.295,.588])rod(bronze,[(x-.023)*s,2.359,0],[(x+.023)*s,2.359,0],.077,16);
    path(steel,Array.from({length:65},(_,j)=>[(.313+.259*j/64)*s,2.359+.058*Math.sin(j*pi/4),.058*Math.cos(j*pi/4)]),.013,80);
    rod(plate,[.662*s,2.242,-.127],[.662*s,2.242,.127],.072,16);
    for(const t of both)pin(.662*s,2.242,.127*t,t,.035);
  }
  box(body,0,2.274,0,1.336,.125,.205,.015);
  box(dark,0,2.537,0,.492,.118,.309,.024);
  box(red,0,2.505,0,.384,.149,.321,.019);
  rod(steel,[0,2.25,0],[0,2.703,0],.083,16);
  rod(bronze,[0,2.347,0],[0,2.436,0],.136,8);
  // Forged oval suspension bow and the two pin cheeks.
  for(const s of both){
    outline(plate,[[-.142,2.584],[-.096,2.771],[-.042,2.804],[.042,2.804],[.096,2.771],[.142,2.584]],.098*s,.07,.01);
    pin(0,2.71,s*.157,s,.06,bronze);
  }
  rod(steel,[0,2.71,-.163],[0,2.71,.163],.069,18);
  path(steel,[[0,2.644,0],[-.104,2.696,0],[-.143,2.87,0],[-.123,2.982,0],[0,3.059,0],
    [.123,2.982,0],[.143,2.87,0],[.104,2.696,0]],.044,48,true);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
