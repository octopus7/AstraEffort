import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.65,.45,1];

export function createProp(){
  const root=new THREE.Group(),parts=new Map();
  root.name='Four drawer vertical correspondence file';
  const mat=(name,color,roughness=.47,metalness=.03)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const green=mat('Laurel green stove enamel',0x40665a,.4,.23),
    panel=mat('Faded green enamel',0x547666,.42,.16),border=mat('Bottle green folded edges',0x2d4a42,.41,.27),
    light=mat('Worn rolled lips',0x779079,.39,.28),shadow=mat('Recessed slide channel',0x243633,.56,.18),
    rail=mat('Nickel drawer slide',0x9caba0,.36,.63),bronze=mat('Dark brass plate',0x9c612b,.37,.65),
    brass=mat('Satin brass',0xd49a45,.31,.71),gold=mat('Polished pull rim',0xefbd66,.27,.75),
    card=mat('Cream stock',0xe7d8b4,.83,0),paper=mat('Letter paper',0xf4e7be,.83,0),
    folder=[0xb6783b,0xd6a862,0x8b462f,0xb99858,0x847f54].map((c,i)=>mat('Pressboard '+(i+1),c,.8,0)),
    rust=mat('Bare metal oxidization',0x835a37,.78,.31);
  function part(m,g,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();g.deleteAttribute('uv');g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=.003,rx=0,ry=0,rz=0){
    part(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  function disc(m,x,y,z,r,depth,rt=r,k=12){
    part(m,new THREE.CylinderGeometry(rt,r,depth,k),x,y,z,Math.PI/2);
  }
  function screw(x,y,z,size=.005,angle=.42){
    disc(gold,x,y,z,size,.003,size*.8,10);
    box(bronze,x,y,z+.0016,size*1.3,size*.22,.0005,0,0,0,angle);
  }
  // Progressive die stamping on a folded rectangular face. Profiles run from
  // outer edge inwards and may remain open to form a ring around a blank card.
  function stamp(m,x,y,z,w,h,r,profile,rotation=0,seal=true){
    const g=new THREE.BufferGeometry(),a=[],idx=[],k=16;
    for(let j=0;j<profile.length;j++){
      const [inset,height]=profile[j],radius=Math.max(.001,r-inset*.5);
      for(let i=0;i<k;i++){
        const q=Math.floor(i/4),t=(q+i%4/3)*Math.PI/2;
        const dx=q===0||q===3?1:-1,dy=q<2?1:-1;
        a.push(dx*(w/2-radius-inset)+radius*Math.cos(t),dy*(h/2-radius-inset)+radius*Math.sin(t),height);
        if(j){
          const p=(j-1)*k+i,b=(j-1)*k+(i+1)%k;
          idx.push(p,b,p+k,p+k,b,b+k);
        }
      }
    }
    const n=(profile.length-1)*k;
    if(seal)for(let i=1;i<k-1;i++)idx.push(n,n+i,n+i+1);
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setIndex(idx);
    part(m,flat(g),x,y,z,0,rotation);
  }
  function flat(g){const f=g.toNonIndexed();f.computeVertexNormals();return f}
  // Plinth with squat cast shoes, a toe recess and a rolled upper edge.
  for(const s of [-1,1])for(const t of [-1,1]){
    box(shadow,s*.204,.018,t*.273,.086,.036,.093,.007);
    box(border,s*.204,.04,t*.273,.095,.041,.102,.006);
  }
  box(border,0,.067,0,.505,.063,.657,.012);
  box(green,0,.088,0,.53,.049,.686,.009);
  box(light,0,.108,0,.525,.007,.682,.002);
  box(shadow,0,.745,-.028,.482,1.272,.589,.008);
  // Sheet metal shell, exposed seams and pressed reinforcing margins on all sides.
  for(const s of [-1,1]){
    const x=.239*s;
    box(green,x,.749,-.006,.034,1.286,.637,.006);
    box(border,x,.751,.315,.04,1.294,.036,.006);
    box(green,x,.751,.329,.034,1.292,.017,.005);
    box(light,x-s*.012,.751,.337,.0035,1.272,.003,.001);
    box(border,x,.747,-.312,.04,1.281,.039,.006);
    stamp(border,s*.255,.746,-.003,.552,1.194,.033,[[0,-.001],[.004,.003],[.011,.003]],s*Math.PI/2);
    stamp(panel,s*.256,.746,-.003,.536,1.178,.028,[[0,.001],[.005,.006],[.014,.009],[.023,.009],[.029,.004]],s*Math.PI/2);
    stamp(green,s*.266,.746,-.003,.497,1.137,.014,[[0,-.002],[.006,-.005],[.012,-.005]],s*Math.PI/2);
    for(let i=0;i<5;i++){
      const y=.125+i*.306;
      part(rail,new THREE.SphereGeometry(1,8,4).scale(.0028,.005,.005),s*.256,y,-.298);
    }
  }
  box(green,0,.746,-.314,.475,1.289,.036,.005);
  stamp(border,0,.742,-.331,.419,1.205,.02,[[0,0],[.005,.004],[.01,.004]],Math.PI);
  stamp(green,0,.742,-.335,.4,1.186,.013,[[0,-.001],[.005,.004]],Math.PI);
  for(let i=0;i<5;i++){
    box(border,0,.124+.307*i,.305,.458,.018,.061,.004);
    box(green,0,.124+.307*i,.334,.453,.012,.007,.002);
  }
  box(border,0,1.372,-.003,.52,.043,.671,.006);
  box(light,0,1.394,0,.528,.008,.679);
  box(green,0,1.412,0,.54,.037,.695,.011);
  box(panel,0,1.427,-.002,.506,.011,.661,.005);
  // The lock is set into the fixed head rail.
  disc(bronze,.193,1.372,.339,.017,.013,.015,20);
  disc(gold,.193,1.372,.348,.012,.006,.01,16);
  box(shadow,.193,1.372,.351,.003,.014,.001,0,0,0,.28);
  function cardFrame(y,z){
    stamp(bronze,0,y,z,.185,.073,.009,[[0,0],[.005,.004],[.009,.004]]);
    box(card,0,y,z+.005,.143,.057,.003,0);
    stamp(brass,0,y,z,.161,.071,.008,[[0,.003],[.002,.008],[.005,.01],[.009,.01],[.011,.006]],0,false);
    for(const s of [-1,1])screw(s*.085,y,z+.005,.0042,s*1.1);
  }
  function pull(y,z){
    stamp(bronze,0,y,z,.211,.071,.028,[[0,0],[.004,.005],[.007,.005]]);
    // Hollow shell with a return at the lower lip, open underneath for the fingers.
    const a=[],idx=[],N=20;
    for(let j=0;j<=7;j++){
      const t=Math.PI*j/14;
      for(let i=0;i<=N;i++){
        const u=(i/N-.5)*Math.PI,co=Math.max(.03,Math.cos(u));
        a.push(.082*Math.sin(u),.057*Math.cos(t)*co,.004+.049*Math.sin(t)*co);
        if(i&&j){
          const v=j*(N+1)+i;
          idx.push(v-N-2,v-1,v,v-N-2,v,v-N-1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();
    part(brass,g,0,y-.025,z);
    const path=Array.from({length:15},(_,i)=>{
      const u=(i/14-.5)*Math.PI;
      return new THREE.Vector3(.082*Math.sin(u),-.024,.005+.049*Math.cos(u));
    });
    part(gold,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),20,.004,7),0,y,z);
    for(const s of [-1,1])screw(s*.092,y,z+.006,.006,s*.7);
  }
  for(let i=0;i<4;i++){
    const y=.2775+i*.307,z=i===3?.56:.34;
    // Drawn steel drawer front, a slight return and contrasting flat field.
    box(border,0,y,z-.021,.428,.288,.053,.008);
    stamp(green,0,y,z,.428,.287,.014,[[0,0],[.003,.009],[.013,.012],[.023,.012],[.028,.008]]);
    stamp(panel,0,y,z+.008,.371,.23,.012,[[0,0],[.005,.003],[.012,.003]]);
    cardFrame(y+.054,z+.011);
    pull(y-.042,z+.012);
    disc(bronze,0,y-.099,z+.016,.012,.009,.01);
    disc(brass,0,y-.099,z+.027,.006,.018,.009);
    disc(gold,0,y-.099,z+.037,.009,.006,.008);
    // Small rubbed paint chips at high contact edges.
    for(let j=0;j<6;j++){
      const t=(j*137+i*149)%317/1000;
      box(j%3===2?rust:light,t-.16,y+.137,z+.010,.002+(j%3)*.003,.0018,.001,0,0,0,.05*Math.cos(j));
    }
  }
  // Exposed runner and progressive tabs inside the pulled-out top drawer.
  box(shadow,0,1.079,.282,.402,.022,.487,.004);
  for(const s of [-1,1]){
    box(green,s*.195,1.148,.285,.017,.158,.474,.003);
    box(light,s*.195,1.227,.281,.019,.009,.48);
    box(border,s*.206,1.13,.281,.008,.039,.481,.003);
    box(rail,s*.211,1.131,.281,.006,.019,.477,.002);
    for(const z of [.366,.45,.489])part(bronze,new THREE.CylinderGeometry(.005,.005,.004,8),s*.215,1.131,z,0,0,Math.PI*.5);
  }
  for(let i=0;i<11;i++){
    const z=.496-.021*i,y=1.288+.009*Math.sin(i*2.7),m=folder[(i*3+1)%5],angle=i%4*.036-.08;
    box(m,0,y-.071,z,.365,.142,.005,.001,angle);
    box(i%3?paper:card,0,y-.082,z-.009,.352,.151,.012,.001,angle);
    box(m,-.124+((i*2)%5)*.062,y+.007,z+.072*angle,.069,.024,.004,.0016,angle);
    for(let k=0;k<2;k++)box(k?card:paper,0,y-.006-k*.002,z-.008-k*.002,.348,.009,.002,0,angle);
  }
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
