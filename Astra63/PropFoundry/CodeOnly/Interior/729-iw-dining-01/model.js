import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.53,.46,1];
const hingeName='Soup cover | rear hinge';

export function setState(root, active) {
  const hinge=root.getObjectByName(hingeName);
  if (hinge) hinge.rotation.x=active ? -1.78 : 0;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Enamelled cast-iron soup warmer';
  const {PI,cos,sin}=Math;
  const tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const radial=(r,y,a)=>V(r*sin(a),y,r*cos(a));
  function paint(name,color,roughness,metalness) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const green=paint('Bottle green vitreous enamel',0x205959,.285,.39);
  const black=paint('Blue-black foundry iron',0x313e43,.48,.54);
  const edge=paint('Seasoned iron with rubbed edges',0x576467,.4,.58);
  const nickel=paint('Spun nickel silver',0xc3c4b5,.305,.81);
  const brass=paint('Polished honey brass',0xd3a157,.295,.73);
  const aged=paint('Darkened bronze sockets',0x8a5d34,.45,.66);
  const china=paint('Ivory enamel liner',0xe9d4aa,.31,.12);
  const oak=paint('Oiled beech handles',0x9d5225,.44,.08);
  const dark=paint('Dark turned beech',0x643319,.42,.06);
  const recess=paint('Soot inside stove',0x202426,.89,.1);
  const copper=paint('Heat-stained copper',0x9a4e2c,.34,.65);
  const amber=paint('Glowing burner mantle',0xdf7332,.5,.18);
  amber.emissive.setHex(0x873317);
  const broth=paint('Tomato and lentil soup',0xb4461d,.32,.02);
  const cream=paint('Diced root vegetables',0xeab85f,.53,0);
  const carrot=paint('Diced carrots',0xdf7526,.43,0);
  const herbs=paint('Chopped garden parsley',0x63813a,.56,0);
  const Y=V(0,1,0),Z=V(0,0,1),origin=V(0,0,0);
  function assembly(name,pivot) {
    const group=new THREE.Group();
    group.name=name;
    group.position.copy(pivot);
    root.add(group);
    return group;
  }
  const body=assembly('Jacket, stove and lifting handles',origin);
  const damper=assembly('Burner air slide | draws towards +Z',V(0,.069,.128));
  const lid=assembly(hingeName,V(0,.453,-.218));
  const ladle=assembly('Serving ladle | rests in the notch',radial(.177,.451,-.64));
  const batches=new Map();
  let part=body;
  // Collect by physical assembly and material. Positions are measured in the
  // closed pose and stored relative to the appropriate mechanical pivot.
  function put(material,g,centre=origin,axis=Y) {
    if(axis!==Y) g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,axis.clone().normalize()));
    const delta=centre.clone().sub(part.position);
    g.translate(delta.x,delta.y,delta.z);
    if(!batches.has(part)) batches.set(part,new Map());
    const materials=batches.get(part);
    if(!materials.has(material)) materials.set(material,{pos:[],norm:[],uv:[]});
    const {pos,norm,uv}=materials.get(material);
    const {position:p,normal:n,uv:t}=g.attributes;
    const a=V(0,0,0),b=a.clone(),c=a.clone(),normal=a.clone(),s=a.clone();
    const index=k=>g.index?g.index.getX(k):k;
    for(let i=0;i<(g.index?.count||p.count);i+=3){
      a.fromBufferAttribute(p,index(i));
      b.fromBufferAttribute(p,index(i+1));
      c.fromBufferAttribute(p,index(i+2));
      normal.crossVectors(b.sub(a),c.sub(a));
      if(normal.lengthSq()<1e-23) continue;
      normal.normalize();
      for(let j=i;j<i+3;j++) {
        const k=index(j);
        pos.push(p.getX(k),p.getY(k),p.getZ(k));
        s.fromBufferAttribute(n,k);
        if(s.lengthSq()<.05) s.copy(normal);else s.normalize();
        norm.push(s.x,s.y,s.z);uv.push(t.getX(k),t.getY(k));
      }
    }
    g.dispose();
  }
  function lathe(mat,path,n=48,centre=origin,axis=Y,from=0,arc=tau) {
    put(mat,new THREE.LatheGeometry(path.map(p=>new THREE.Vector2(...p)),n,from,arc),centre,axis);
  }
  function band(mat,r,y,h,b=.002,n=48) {
    lathe(mat,[[r-b,y-h*.5],[r,y-h*.5+b],[r,y+h*.5-b],[r-b,y+h*.5]],n);
  }
  function rod(mat,a,b,r,n=12,r2=r) {
    const direction=b.clone().sub(a);
    put(mat,new THREE.CylinderGeometry(r2,r,direction.length(),n),a.clone().lerp(b,.5),direction);
  }
  function cube(mat,p,w,h,d,r=.002,angle=0) {
    let geo=new RoundedBoxGeometry(w,h,d,1,r);
    geo.rotateY(angle);
    put(mat,geo,p);
  }
  function pipe(mat,path,r,steps=16,sides=8) {
    put(mat,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),steps,r,sides,false));
  }
  function rivet(mat,p,axis,r) {
    const q=p.clone().addScaledVector(axis,r*.59);
    rod(mat,p,q,r,10,r*.84);
  }

  // Four cast pads and an open skirt around a shallow spirit burner.
  for(let i=0;i<4;i++) {
    const theta=PI/4+i*PI/2;
    lathe(black,[[0,0],[.022,0],[.024,.003],[.024,.008],[.021,.011],
      [.017,.017],[.017,.022],[.022,.031],[.022,.037],[0,.037]],14,radial(.137,0,theta));
  }
  lathe(black,[[0,.03],[.135,.03],[.16,.032],[.169,.036],[.171,.04],[.171,.046],
    [.166,.05],[.153,.054],[.147,.063],[.143,.07],[.128,.071],[.126,.058],[0,.058]]);
  band(edge,.172,.042,.007,.0017);
  band(brass,.156,.055,.005,.0016);
  const angle=.51;
  const gap=tau-2*angle;
  lathe(black,[[.126,.058],[.143,.06],[.145,.072],[.143,.083],[.133,.086],[.126,.084],[.126,.058]],
    44,origin,Y,angle,gap);
  lathe(black,[[.126,.137],[.138,.137],[.146,.144],[.15,.158],[.156,.164],[.153,.172],
    [.129,.176],[.126,.137]],44,origin,Y,angle,gap);
  const vents=17, step=gap/vents;
  for(let i=0;i<vents;i++) {
    const t=angle+i*step;
    lathe(black,[[.132,.08],[.144,.08],[.143,.085],[.141,.092],[.141,.129],
      [.144,.138],[.144,.144],[.13,.144],[.13,.08]],3,origin,Y,t,step*.708);
    for(const a of [t,t+step*.708]) {
      const geo=new THREE.PlaneGeometry(.012,.057);
      geo.rotateY(a+(a===t?-PI/2:PI/2));
      put(black,geo,radial(.136,.111,a));
    }
    if(i%2===0) rivet(edge,radial(.141,.112,t+step*.354),radial(1,0,t+step*.354),.004);
  }
  lathe(recess,[[0,.06],[.124,.06],[.124,.168],[0,.168]],36,origin,Y,.56,tau-1.12);
  // Copper reservoir, wick holder, warming aperture and brass thumb slide.
  lathe(copper,[[0,.058],[.092,.058],[.102,.061],[.106,.068],[.106,.086],
    [.103,.09],[.094,.096],[.06,.099],[.057,.11],[0,.11]],32);
  band(brass,.107,.082,.009,.002,32);
  band(aged,.062,.108,.009,.002,32);
  lathe(amber,[[.053,.111],[.053,.117],[.043,.126],[.036,.142],[0,.146]],24);
  for(let i=-3;i<=3;i++) {
    const a=i*.205;
    rod(aged,radial(.06,.107,a),radial(.06,.142,a),.003,8);
  }
  for(let s of [-1,1]) {
    cube(edge,radial(.139,.112,s*.512),.017,.109,.019,.004,s*.512);
    rivet(brass,radial(.147,.144,s*.512),radial(1,0,s*.512),.005);
  }
  cube(aged,V(0,.069,.128),.127,.015,.036,.003);
  part=damper;
  cube(brass,V(0,.076,.133),.112,.012,.038,.003);
  rod(aged,V(0,.072,.149),V(0,.072,.177),.006,10);
  lathe(dark,[[0,0],[.008,0],[.012,.003],[.012,.018],[.009,.022],[0,.022]],16,V(0,.072,.169),Z);
  rivet(brass,V(0,.072,.191),Z,.004);
  part=body;
  // Rolled support and the underside of the water jacket.
  lathe(black,[[0,.159],[.137,.159],[.153,.161],[.158,.165],[.16,.175],
    [.157,.181],[.145,.184],[.14,.191],[.121,.191],[0,.191]]);
  band(aged,.161,.172,.011,.003);
  band(brass,.162,.176,.004,.0014);
  band(edge,.153,.181,.005,.001);

  // Cast a shallow melon rib into the belly. The profile runs up into an
  // ungrooved collar for the two handle trunnions and the lift-out liner.
  const section=[[0,.183,0],[.119,.183,0],[.137,.186,0],[.152,.195,.001],
    [.171,.208,.0026],[.192,.23,.0042],[.207,.261,.0047],[.215,.3,.0047],
    [.217,.336,.004],[.216,.359,.0022],[.214,.369,0],[.211,.382,0],
    [.202,.412,0],[.201,.42,0],[.202,.429,0],[.196,.438,0],[.18,.438,0],[.18,.21,0],[0,.21,0]];
  const shell=new THREE.LatheGeometry(section.map(([r,y])=>new THREE.Vector2(r,y)),96);
  const pos=shell.getAttribute('position');
  for(let i=0;i<pos.count;i++) {
    const t=tau*Math.floor(i/section.length)/96;
    const [r,y,f]=section[i%section.length];
    const size=r+f*cos(16*t);
    pos.setXYZ(i,sin(t)*size,y,cos(t)*size);
  }
  shell.computeVertexNormals();
  const norm=shell.getAttribute('normal');
  for(let j=0;j<section.length;j++) {
    const back=96*section.length+j;
    const n=V(0,norm.getY(j)+norm.getY(back),norm.getZ(j)+norm.getZ(back)).normalize();
    for(const k of [j,back]) norm.setXYZ(k,n.x,n.y,n.z);
  }
  put(green,shell);
  band(black,.2175,.372,.012,.003);
  band(brass,.218,.372,.004,.0013);
  lathe(china,[[.2117,.381],[.212,.383],[.2102,.39],[.209,.391]]);
  band(brass,.204,.415,.005,.0015);
  lathe(black,[[.199,.422],[.205,.425],[.211,.427],[.215,.431],
    [.215,.438],[.211,.443],[.19,.445],[.183,.434]]);
  band(edge,.2155,.435,.006,.0014);
  // Lift-out enamel insert and rolled lip.
  lathe(china,[[.183,.397],[.198,.432],[.211,.439],[.213,.443],[.211,.447],[.207,.449],
    [.195,.449],[.189,.447],[.185,.442],[.183,.428],[.183,.25],[.158,.217],[0,.217]]);
  // Bails lie across the depth of the vessel, leaving room for both hands.
  for(const s of [-1,1]) {
    for(const t of [-1,1]) {
      const a=s*PI/2-t*s*.352;
      const socket=radial(.201,.382,a);
      cube(black,socket,.042,.056,.027,.007,a);
      cube(aged,radial(.215,.382,a),.032,.045,.007,.003,a);
      for(let dy of [-.014,.014]) rivet(brass,radial(.218,.382+dy,a),radial(1,0,a),.0043);
    }
    const handle=[V(.198,.382,-.072),V(.229,.389,-.077),V(.272,.42,-.077),
      V(.289,.424,-.069),V(.291,.424,-.048),V(.291,.424,.048),
      V(.289,.424,.069),V(.272,.42,.077),V(.229,.389,.077),V(.198,.382,.072)];
    for(const p of handle) p.x*=s;
    pipe(black,handle,.011,32,10);
    const centre=V(.291*s,.424,0);
    lathe(oak,[[.01,-.056],[.015,-.056],[.018,-.049],[.016,-.041],[.016,-.026],
      [.017,0],[.016,.026],[.016,.041],[.018,.049],[.015,.056],[.01,.056]],16,centre,Z);
    for(const u of [-1,1]) {
      rod(brass,V(.291*s,.424,u*.054),V(.291*s,.424,u*.061),.015,16);
      rod(dark,V(.291*s,.424,u*.039),V(.291*s,.424,u*.041),.0166,16);
    }
  }

  // A small fired-on wheat sprig follows the ribbing of the casting.
  // u measures arc length around the jacket, y is the height above the table.
  function onBelly(u,y) {
    let j=1;
    while(j<section.length-1 && section[j][1]<y) j++;
    const [r0,y0,f0]=section[j-1], [r1,y1,f1]=section[j], v=(y-y0)/(y1-y0);
    const angle=u/.215;
    const w=angle*96/tau, i=Math.floor(w), s=w-i;
    const radius=k=>r0+v*(r1-r0)+(f0+v*(f1-f0))*cos(k*tau/6);
    return radial(radius(i)+.0015,y,i*tau/96).lerp(radial(radius(i+1)+.0015,y,(i+1)*tau/96),s);
  }
  function linework(mat,rows) {
    const g=new THREE.BufferGeometry(), xyz=[],uv=[],ix=[];
    for(const row of rows) {
      const [u, y, du, dy]=row;
      for(const sign of [-1,1]) {
        const a=u+du*sign,b=y+dy*sign;
        const p=onBelly(a,b);
        xyz.push(p.x,p.y,p.z);
        uv.push(.5+a*5,(b-.218)*7);
      }
      const k=xyz.length/3-4;
      if(k>=0) ix.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    put(mat,g);
  }
  function grain(mat,x,y,a,length,width) {
    const rows=[];
    for(let i=0;i<=6;i++) {
      const t=i/6,w=(.015+sin(PI*t)**.75)*width;
      rows.push([x+t*length*sin(a),y+t*length*cos(a),w*cos(a),-w*sin(a)]);
    }
    linework(mat,rows);
  }
  for(const sign of [-1,1,0]) {
    const stem=Array.from({length:24},(_,i)=>{
      const t=i/23;
      return [sign*(-.012+.075*t-.02*t*t),.232+.096*t,.0012,0];
    });
    linework(brass,stem);
    for(let i=0;i<4;i++) {
      const [u,y]=stem[12+i*3];
      const angle=sign*(.50-.04*i);
      for(let side of [-1,1]) grain(i===3?brass:china,u,y,angle+.65*side,.017,.0038);
    }
    grain(brass,stem[23][0],stem[23][1],.31*sign,.021,.0042);
    if(sign!==0) {
      grain(brass,.005*sign,.254,1.09*sign,.046,.0045);
      grain(china,.014*sign,.265,1.06*sign,.046,.004);
    }
  }
  // Filling stays in the bowl when the hinged lid opens.
  lathe(broth,[[.184,.405],[.184,.411],[.181,.413],[.176,.411],[0,.411]],48);
  let seed=3104;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let i=0;i<11;i++) {
    const r=.153*Math.sqrt((i+.55)/11),a=i*2.399;
    cube(i%2===0?cream:carrot,radial(r,.408+random()*.003,a),.017,.013,.021,.003,a);
  }
  for(let i=0;i<17;i++) {
    const g=new THREE.SphereGeometry(1,7,4);
    g.scale(.0055,.002,.012);
    g.rotateY(i*2.8);
    put(herbs,g,radial(.158*Math.sqrt(random()),.411,random()*tau));
  }

  // The rear pin is fixed to two cast lugs on the jacket. Its central knuckle
  // and the whole domed cover swing about the pin's X axis.
  for(const s of [-1,1]) {
    cube(aged,V(.044*s,.435,-.212),.021,.048,.029,.004);
    rod(black,V(.032*s,.453,-.218),V(.058*s,.453,-.218),.014,16);
    rivet(brass,V(.058*s,.453,-.218),V(s,0,0),.009);
    rivet(brass,V(.044*s,.431,-.226),V(0,0,-1),.005);
  }
  part=lid;
  rod(brass,V(-.033,.453,-.218),V(.033,.453,-.218),.013,20);
  cube(aged,V(0,.461,-.199),.057,.012,.042,.004);
  const slot=-.64, width=.063, start=slot+width, arc=tau-2*width;
  const outer=[[.149,.47],[.169,.457],[.19,.447],[.205,.448],[.208,.453],
    [.208,.459],[.204,.463],[.192,.463],[.184,.47],[.177,.471],[.165,.478],[.149,.485]];
  lathe(green,outer,60,origin,Y,start,arc);
  for(const side of [-1,1]) {
    const a=slot+width*side;
    const shape=new THREE.Shape(outer.map(([r,h])=>new THREE.Vector2(r*side,h)));
    const geo=new THREE.ShapeGeometry(shape);
    geo.rotateY(a-PI*.5*side);
    put(black,geo);
  }
  lathe(brass,[[.205,.448],[.209,.45],[.21,.453],[.209,.457],[.208,.457]],60,origin,Y,start,arc);
  lathe(china,[[.191,.463],[.185,.469],[.182,.47]],60,origin,Y,start,arc);
  lathe(green,[[0,.51],[.069,.505],[.103,.494],[.149,.47],[.149,.485],
    [.125,.499],[.103,.509],[.078,.517],[.053,.521],[.04,.523],[.038,.527],[0,.527]],60);
  lathe(china,[[0,.509],[.069,.503],[.103,.492],[.147,.468],[.149,.47]],48);
  lathe(brass,[[.113,.505],[.111,.507],[.107,.508],[.106,.5075]],48);
  lathe(black,[[.056,.518],[.051,.524],[.049,.528],[.044,.531],[.029,.533],[0,.533]],36);
  band(brass,.042,.532,.005,.0015,32);
  lathe(aged,[[0,.533],[.031,.533],[.031,.536],[.023,.541],[.02,.55],[0,.55]],24);
  lathe(oak,[[0,.544],[.021,.544],[.027,.549],[.031,.557],[.036,.563],
    [.037,.571],[.035,.578],[.03,.582],[.022,.584],[0,.585]],32);
  band(dark,.0375,.57,.004,.001,32);
  rod(brass,V(0,.583,0),V(0,.587,0),.012,20,.009);
  cube(aged,V(0,.5874,0),.012,.001,.002,.00035);

  // The bowl and stem form one loose tool. The notch allows the cover to
  // open without moving it, even while the ladle rests against the liner.
  part=ladle;
  const axis=radial(.49,1,slot).normalize();
  const at=t=>ladle.position.clone().addScaledVector(axis,t);
  lathe(nickel,[[0,-.038],[.019,-.036],[.034,-.028],[.043,-.016],[.046,-.004],
    [.045,.002],[.043,.003],[.041,-.01],[.035,-.022],[.018,-.032],[0,-.034]],
    24,radial(.106,.403,slot));
  rod(nickel,at(-.065),at(.097),.0068,14,.0062);
  lathe(brass,[[.005,.07],[.009,.07],[.012,.074],[.012,.084],[.011,.085]],16,ladle.position,axis);
  lathe(oak,[[0,.081],[.011,.081],[.012,.089],[.01,.104],[.011,.14],[.013,.164],
    [.013,.171],[.011,.179],[.009,.183],[0,.184]],16,ladle.position,axis);
  for(const t of [.092,.158,.163]) rod(dark,at(t),at(t+.0025),t<.1 ? .0121 : .0133,16);
  rod(brass,at(.179),at(.187),.009,16,.007);
  const eye=new THREE.TorusGeometry(.012,.0028,8,24);
  const normal=radial(1,-.49,slot).normalize();
  eye.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,normal));
  put(nickel,eye,at(.197));

  for(const [group,materials] of batches) {
    for(const [material,buffers] of materials) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(buffers.pos,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(buffers.norm,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(buffers.uv,2));
      const mesh=new THREE.Mesh(g,material);
      mesh.name=material.name;
      group.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
