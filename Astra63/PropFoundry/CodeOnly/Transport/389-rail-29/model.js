import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.68,.33,1];

export function createProp() {
  const lamp=new THREE.Group();
  lamp.name='Four-aspect oil switch lantern';
  const PI=Math.PI,TAU=2*PI,V=(...a)=>new THREE.Vector3(...a);
  const finish=(name,color,metalness=.52,roughness=.39,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const green=finish('Deep petrol stove enamel',0x184446,.46,.34),
    jade=finish('Polished green enamel',0x296266,.48,.32),
    iron=finish('Blackened sheet iron',0x1e2c34,.64,.4),
    steel=finish('Burnished iron bails',0x667880,.79,.33),
    vent=finish('Soot inside air vents',0x11181e,.23,.69),
    brass=finish('Antique brass',0xab6d37,.76,.4),
    gold=finish('Buffed yellow brass',0xe3af59,.77,.28),
    copper=finish('Warm spun copper',0xbd6534,.75,.39),
    oak=finish('Shellacked cherry grip',0x883f22,.08,.37),
    carved=finish('Dark cherry end grain',0x4c291d,.09,.46),
    ruby=finish('Flashed ruby optical glass',0xffffff,.17,.14,{vertexColors:true,emissive:0x4e0401}),
    emerald=finish('Flashed emerald optical glass',0xffffff,.19,.14,{vertexColors:true,emissive:0x00331f});
  // Dimensions below are in millimetres, transformed to metres in each mesh.
  const u=.001;
  function add(g,m,x=0,y=0,z=0,ry=0,rx=0,rz=0) {
    const o=new THREE.Mesh(g,m);
    o.position.set(x*u,y*u,z*u);
    o.rotation.set(rx,ry,rz,'YXZ');
    lamp.add(o);return o;
  }
  function spin(m,profile,x=0,y=0,z=0,n=48,ry=0,rx=0,rz=0) {
    const points=profile.map(([r,h])=>new THREE.Vector2(r*u,h*u));
    return add(new THREE.LatheGeometry(points,n),m,x,y,z,ry,rx,rz);
  }
  function tube(m,points,r,n=16) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p).multiplyScalar(u)));
    return add(new THREE.TubeGeometry(curve,n,r*u,8,false),m);
  }
  function block(m,x,y,z,w,h,d,ry=0,b=0) {
    return add(b?new RoundedBoxGeometry(w*u,h*u,d*u,1,b*u):new THREE.BoxGeometry(w*u,h*u,d*u),m,x,y,z,ry);
  }
  function polar(a,x,y,z) {return [Math.sin(a)*z+Math.cos(a)*x,y,Math.cos(a)*z-Math.sin(a)*x];}
  const radial=(m,a,x,y,z,r,d,n=12)=>add(new THREE.CylinderGeometry(r*u,r*u,d*u,n),m,...polar(a,x,y,z),a,PI/2);
  const plate=(m,a,x,y,z,w,h,d,b=0)=>block(m,...polar(a,x,y,z),w,h,d,a,b);
  const bore=(m,a,profile,n=36)=>spin(m,profile,0,160,0,n,a,PI/2);
  const collar=(m,r,y,h,n=40)=>add(new THREE.CylinderGeometry(r*u,r*u,h*u,n),m,0,y,0);
  const ring=(m,r,h,t,n=36)=>add(new THREE.TorusGeometry(r*u,t*u,5,n),m,0,h,0,0,PI/2);

  // Rolled hollow foot, air inlet and removable oil font.
  spin(iron,[[.01,3],[102,3],[108,0],[125,0],[130,4],[130,10],[127,14],[119,18],[118,24]],0,0,0,48);
  spin(green,[[124,12],[121,18],[114,26],[113,58],[120,62],[120,68]],0,0,0,48);
  ring(steel,129.8,10,1.65,48);
  ring(brass,118,21,2.3);
  ring(jade,114,29,3.7);
  ring(jade,115,56,3.8);
  for(let i=0;i<32;i++) {
    const a=i*TAU/32;
    plate(vent,a,0,43,113.3,10,15,1.8);
    plate(steel,a,0,51,113.8,11,1.4,2);
  }
  collar(green,118,159,191);
  ring(iron,118,65,5);
  ring(copper,119,70,2);
  ring(brass,119,248,2.8);
  ring(iron,120,255,4.7);
  // Wick feed button and the release for the lamp font.
  const knob=PI/9;
  radial(brass,knob,0,43,119,11,16,16);
  radial(iron,knob,0,43,132,5,18);
  radial(gold,knob,0,43,143,13,9,20);
  radial(brass,knob,0,43,148,9,3,12);
  plate(iron,knob,0,43,150,10,2.4,2);

  function lens(a,isRed) {
    // Prismatic glass, with a moulded centre and progressively steeper rings.
    const profile=[
      [64,145,.21],[63,150,.43],[60,153,.91],[58,149,.3],
      [56,153,.42],[53,156,.86],[51,152,.32],
      [48,156,.48],[45,159,.94],[43,155,.36],
      [40,159,.56],[37,162,.93],[35,159,.44],
      [32,162,.6],[29,165,.97],[27,162,.53],
      [24,164,.64],[18,169,.95],[11,171,1],[.01,172,1]
    ];
    const ob=bore(isRed?ruby:emerald,a,profile,36);
    const dark=new THREE.Color(isRed?0x600309:0x004234);
    const light=new THREE.Color(isRed?0xff3d21:0x1ee9a1);
    const rgb=[];
    for(let i=0;i<ob.geometry.attributes.position.count;i++) {
      const amt=profile[i%profile.length][2];
      const c=dark.clone().lerp(light,amt*amt);
      rgb.push(c.r,c.g,c.b);
    }
    ob.geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  }

  function peak(a) {
    // Thin pressed rain hood curled over the long-range red faces.
    const verts=[],idx=[],rolled=[];
    for(let i=0;i<=24;i++) {
      const theta=(i/24-.5)*PI*.80;
      const h=146+43*(1-Math.pow(i/12-1,2));
      const s=Math.sin(theta),c=Math.cos(theta);
      for (const [r,z] of [[81,129],[85,h],[82,h],[78,129]]) {
        const x=s*r,y=160+c*r;
        verts.push(x*u,y*u,z*u);
      }
      rolled.push(polar(a,s*83.5,160+c*83.5,h));
      if(i===24)continue;
      for(let j=0;j<4;j++) {
        const k=i*4+j,l=i*4+(j+1)%4;
        idx.push(k,l,k+4,k+4,l,l+4);
      }
    }
    idx.push(0,1,2,0,2,3,96,98,97,96,99,98);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setIndex(idx);g.computeVertexNormals();
    add(g,iron,0,0,0,a);
    tube(steel,rolled,1.8,24);
  }

  // Alternating opposing aspects. All lenses seat in real annular bezels.
  for(let i=0;i<4;i++) {
    const a=i*PI/2, isRed=i%2===0;
    bore(green,a,[[75,82],[83,86],[84,95],[79,111],[78,120],[77,125],[69,128]],32);
    bore(jade,a,[[78,115],[81,117],[81,121],[78,124]],32);
    bore(iron,a,[[76,122],[79,126],[79,131],[74,137],[73,142],[68,145],[62,145]],32);
    bore(brass,a,[[74,136],[76,138],[76,143],[73,147],[64,147],[62,144],[62,138]],32);
    bore(gold,a,[[71,146],[70,148],[67,148],[65,146]],32);
    lens(a,isRed);
    if(isRed)peak(a);
    for(const t of [0,PI*.5,PI,PI*1.5]) {
      const dx=71*Math.sin(t),dy=160+71*Math.cos(t);
      radial(iron,a,dx,dy,147,3.6,4,8);
      plate(steel,a,dx,dy,149,4.5,1,1.4);
    }
    // Seamed corner battens and split hinge straps.
    const seam=a+PI/4;
    plate(jade,seam,0,160,118,14,166,6,1.6);
    for(const h of [83,235])radial(gold,seam,0,h,123,4.5,5,8);
    for (const y of [118,201]) {
      plate(brass,seam,0,y,122,19,15,5,2);
      add(new THREE.CylinderGeometry(.006,.006,.025,10),gold,...polar(seam,0,y,126));
    }
  }

  // Spun weather cap with crimped beads, screened chimney and mushroom cowl.
  spin(jade,[[112,255],[128,257],[132,261],[132,266],[126,271],[113,273],
    [102,279],[93,289],[83,297],[67,303],[54,303]],0,0,0,48);
  ring(brass,131,264,2.8);
  ring(green,104.7,279,2.2,48);
  ring(copper,75,301,3);
  collar(iron,65,306,10);
  collar(vent,49,322,34);
  for(let i=0;i<16;i++)plate(green,TAU*i/16,0,324,58,11,31,6);
  ring(gold,62,311,2);
  ring(iron,60,338,4);
  spin(copper,[[45,338],[69,339],[76,342],[76,347],[69,351],[62,355],[51,365],[32,370],[.01,371]],0,0,0,44);
  ring(brass,74,345,3.5);
  collar(iron,26,371,8,24);
  collar(gold,17,377,6,16);
  collar(brass,9,382,5,8);

  // Forged lifting bow with curled ends and a turned wooden sleeve.
  for(const s of [-1,1]) {
    const a=s*PI/2;
    radial(iron,a,0,261,137,16,27,20);
    radial(brass,a,0,261,153,13,18,20);
    radial(gold,a,0,261,171,10,12,6);
    add(new THREE.TorusGeometry(.014,.0055,7,20),steel,s*159,261,0,a);
    tube(steel,[[s*159,261,-14],[s*159,286,-13],[s*167,347,-6],
      [s*164,382,-2],[s*144,420,0],[s*94,472,0],[s*72,482,0],[s*49,482,0]],5.5,27);
  }
  function handle(m,p) {spin(m,p,0,482,0,16,0,0,-PI/2);}
  handle(oak,[[8,-66],[15,-61],[17,-56],[17,-49],[14,-43],[13,-36],[14,-27],
    [16,-13],[17,0],[16,13],[14,27],[13,36],[14,43],[17,49],[17,56],[15,61],[8,66]]);
  for(const s of [-1,1]) {
    const a=s===1?60:-68;
    handle(gold,[[5,a],[11,a],[12,a+2],[12,a+7],[6,a+8]]);
    for(const t of [45,54]) {
      const x=s*t,r=t===45?15.8:17.5;
      handle(carved,[[r-1,x-1.5],[r,x-1],[r,x+1],[r-1,x+1.5]]);
    }
  }
  return lamp;
}
