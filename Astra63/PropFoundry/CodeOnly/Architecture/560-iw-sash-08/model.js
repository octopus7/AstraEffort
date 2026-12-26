import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Fits a 1.60 x 1.60 m opening. Origin at sill centre, stiles on z=0, street at +Z.
// The 90 mm leaves sit clear of the reveal. Pintles fasten to the jambs beyond x=+/-0.8 m.
export const view=[.46,.295,1];
const pi=Math.PI;

function grain(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d');
  let seed=560;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#f4e7d4';ctx.fillRect(0,0,1024,256);
  for(let i=0;i<370;i++){
    const v=rng()*271-10,k=rng(),p=rng()*6;
    ctx.strokeStyle=i%3===0?'rgba(255,250,220,.6)':'rgba(93,62,41,.11)';
    ctx.lineWidth=i%23===0?7:1.8*k+.31;
    ctx.beginPath();
    for(let x=0;x<=1024;x+=8){
      const y=v+4*Math.sin(x*.011+v*.033)+1.8*Math.cos(x*.023+p)
        +Math.sin(x*.008+p)*k*4+1.2*Math.cos(x*.054+v*.11);
      ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  for(let i=0;i<160;i++){
    const x=rng()*1024,y=rng()*256;
    ctx.fillStyle=i%2?'rgba(73,44,25,.24)':'rgba(255,243,199,.8)';
    ctx.fillRect(x,y,2+rng()*34,.65+rng()*1.7);
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return t;
}

function batch(part) {
  const piles=new Map();
  for(const obj of [...part.children]){
    if(!obj.isMesh)continue;
    obj.updateMatrix();
    const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
    g.applyMatrix4(obj.matrix);g.clearGroups();
    if(!piles.has(obj.material))piles.set(obj.material,[]);
    piles.get(obj.material).push(g);
    part.remove(obj);
  }
  for(const [material,list] of piles){
    const mesh=new THREE.Mesh(mergeGeometries(list,false),material);
    mesh.name=material.name;
    part.add(mesh);
  }
}

export function setState(root,active) {
  root.getObjectByName('Left shutter').rotation.y=active?-2.49:0;
  root.getObjectByName('Right shutter').rotation.y=active?2.49:0;
  root.getObjectByName('Sliding bolt').position.x=active ? .116 : 0;
}

export function createProp(){
  const pair=new THREE.Group();pair.name='Paired timber louvre shutters';
  const map=grain();
  const finish=(name,color,metalness,roughness,wood=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:wood?map:null});
  const honey=finish('Sun cured oak stiles',0xc17a40,.025,.485,true);
  const oak=finish('Oiled oak cross rails',0xd18b4c,.02,.46,true);
  const wood=finish('Weathered oak in the rebates',0x78412a,.015,.53,true);
  const bead=finish('Rubbed moulding edges',0xe1a668,.012,.46,true);
  const teal=[0x367875,0x326d6a,0x407d77,0x36716f].map((v,i)=>
    finish('Brushed sea green louvre '+(i+1),v,.035,.51,true));
  const shade=finish('Recessed teal paint',0x254e4e,.05,.52,true);
  const iron=finish('Blue black forged straps',0x36444a,.52,.42);
  const black=finish('Blackened pin recesses',0x232c2e,.52,.55);
  const edge=finish('Worn iron knuckles',0x5d6b6a,.57,.33);
  const bronze=finish('Antiqued brass hardware',0xad713d,.65,.4);
  const brass=finish('Polished brass rivets',0xe2ae62,.71,.27);

  function add(part,g,m,x,y,z) {
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);part.add(a);return a;
  }
  function block(part,m,x,y,z,w,h,d,r=.005,offset=0){
    const vert=h>w;
    const g=new RoundedBoxGeometry(vert?h:w,vert?w:h,d,1,r);
    if(vert)g.rotateZ(pi/2);
    if(m.map){
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.8+offset,uv.getY(i)*.71+offset*.79);
    }
    return add(part,g,m,x,y,z);
  }
  function round(part,m,x,y,z,r,d,axis='z',sides=12){
    const g=new THREE.CylinderGeometry(r,r,d,sides);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(pi/2);
    return add(part,g,m,x,y,z);
  }
  function stud(part,x,y,z,si=1,r=.011){
    add(part,new THREE.CylinderGeometry(r*.73,r,.006,10).rotateX(si*pi/2),brass,x,y,z);
    add(part,new THREE.BoxGeometry(r*1.21,.002,.0008),black,x,y,z+si*.0032).rotation.z=x*17+y;
  }
  // The strap narrows into the traditional forged spear terminal.
  function strap(part,dir,y){
    const a=[[.001,.034],[.08,.034],[.112,.019],[.267,.013],[.286,.02],
      [.294,.029],[.313,.028],[.36,0],[.313,-.028],[.294,-.029],[.286,-.02],
      [.267,-.013],[.112,-.019],[.08,-.034],[.001,-.034]];
    const s=new THREE.Shape(a.map(([x,v])=>new THREE.Vector2(x*dir,v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:.009,bevelSize:.002,bevelThickness:.002,bevelSegments:1});
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*dir*2.5+.05,uv.getY(i)+.05);
    add(part,g,iron,0,y,-.008);
    for(const x of [.063,.165,.304]){
      stud(part,x*dir,y,.006);
      round(part,iron,x*dir,y,-.099,.012,.006,'z',6);
    }
  }

  const jambs=new THREE.Group();jambs.name='Pintles and jamb straps';pair.add(jambs);
  for(const side of [-1,1]){
    const part=new THREE.Group();
    part.name=side<0?'Left shutter':'Right shutter';
    pair.add(part);
    const px=side*.807;
    part.position.set(px,0,.053);
    const u=x=>side*(x-.807);
    // Two framed banks, each with nine overlapping blades set to shed the rain.
    for(const x of [.051,.749]) {
      block(part,honey,u(x),.8,-.053,.094,1.588,.09,.007,x);
      for(const face of [-1,1]){
        const z=-.053+face*.045;
        block(part,wood,u(x+(x<.4?.029:-.029)),.8,z,.004,1.566,.002,.0008);
        for(const y of [.044,.103,.762,.838,1.497,1.556]){
          round(part,wood,u(x),y,z,.0095,.002);
        }
      }
    }
    for(const y of [.07,.8,1.53]){
      block(part,oak,u(.4),y,-.053,.606,.128,.086,.004,y*.283);
      for(const f of [-1,1])for(const dy of [-.046,.046]){
        block(part,wood,u(.4),y+dy,-.053+f*.043,.593,.004,.002,.0008);
      }
    }
    for(const low of [.134,.864]){
      const center=low+.301;
      for(const x of [.102,.698]){
        block(part,shade,u(x),center,-.053,.018,.604,.074,.004);
        for(const f of [-1,1])block(part,bead,u(x),center,-.053+f*.037,.012,.602,.012,.003);
      }
      for(const y of [low+.004,low+.598]){
        for(const f of [-1,1])block(part,bead,u(.4),y,-.053+f*.037,.588,.012,.012,.003);
      }
      for(let i=0;i<9;i++){
        const y=low+(i+.5)*.602/9;
        const tone=(i*3+Math.floor(i*.6)+(side<0?1:0)+(low>.6?2:0))%4;
        const blade=block(part,teal[tone],u(.4),y,-.053,.596,.093,.022,.004,(i*31+low+side)%19/21);
        blade.rotation.x=-.843;
      }
    }
    // Fixed pintles and moving knuckles are separate about their shared vertical axis.
    for(const y of [.07,1.53]){
      strap(part,-side,y);
      block(jambs,iron,px+side*.036,y,-.035,.061,.119,.022,.006);
      for(const h of [-.032,.032]){
        stud(jambs,px+side*.046,y+h,-.021);
      }
      block(jambs,iron,px+side*.008,y-.047,.011,.04,.024,.089,.005);
      round(jambs,edge,px,y,.053,.011,.124,'y',16);
      round(jambs,iron,px,y-.045,.053,.023,.028,'y',16);
      round(jambs,bronze,px,y+.043,.053,.021,.012,'y',16);
      round(jambs,brass,px,y+.055,.053,.016,.013,'y',12);
      round(part,iron,0,y,0,.021,.066,'y',16);
      for(const oy of [-.03,.03])round(part,edge,0,y+oy,0,.022,.005,'y',16);
    }
    // Flush back plates catch the bolt when the leaves meet at the mullion.
    const plateWidth=side<0 ? .115 : .342;
    block(part,iron,u(.016+plateWidth*.5),.80,-.004,plateWidth,.082,.012,.006);
    for(const x of side<0?[.029,.116]:[.026,.342]){
      for(const y of [.779,.821])stud(part,u(x),y,.005,1,.007);
    }
    for(const x of side<0?[.073]:[.062,.296]){
      block(part,bronze,u(x),.80,.009,.037,.069,.021,.004);
      round(part,brass,u(x),.80,.022,.026,.04,'x',16);
      round(part,black,u(x),.80,.022,.018,.043,'x',16);
    }
    if(side>0){
      const bolt=new THREE.Group();bolt.name='Sliding bolt';part.add(bolt);
      round(bolt,edge,u(-.101),.80,.022,.014,.008,'x',12);
      round(bolt,edge,u(.116),.80,.022,.014,.432,'x',16);
      round(bolt,brass,u(.331),.8,.022,.017,.012,'x',12);
      round(bolt,bronze,u(.118),.8,.04,.013,.051);
      round(bolt,brass,u(.118),.8,.065,.02,.017);
      add(bolt,new THREE.TorusGeometry(.042,.007,7,24),brass,u(.118),.761,.067);
      batch(bolt);
    }
    batch(part);
  }
  batch(jambs);
  return pair;
}
