import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.33,.72,1];

// The round travels from mill to outfitter. Fold the two narrow sample leaves
// over the cloths, shut the lid and throw both hasps for the travelling state.
export function setState(root,active){
  const closed=!!active;
  const lid=root.getObjectByName('Hinged swatch display');
  lid.rotation.x=closed?Math.PI/2:-.237;
  for(const s of [-1,1]){
    lid.getObjectByName(s===1?'Braid leaf':'Button leaf').rotation.y=-s*(closed?Math.PI:.58);
    root.getObjectByName(s===1?'Right hasp':'Left hasp').rotation.x=closed?0:2.52;
  }
  root.updateMatrixWorld(true);
}

export function createProp(){
  const root=new THREE.Group(),V=THREE.Vector3,pi=Math.PI;
  root.name='Travelling draper sample case';
  const face=[pi/2,0,0],side=[0,0,pi/2];
  const materials=new Map();
  function group(name,parent,p){
    const g=new THREE.Group();g.name=name;g.position.set(...p.map(v=>v*.001));parent.add(g);return g;
  }
  const lid=group('Hinged swatch display',root,[0,81,-150]);
  const mat=(name,color,roughness=.52,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const green=mat('Petrol blue leather',0x214d51,.46);
  const trim=mat('Burnished leather welt',0x376a68,.46);
  const edge=mat('Bottle green skirting',0x15363e,.47);
  const lining=mat('Oat linen',0xd3b588,.8);
  const velvet=mat('Dark indigo velvet',0x26394b,.86);
  const calf=mat('Chestnut calfskin',0x8d3d27,.46);
  const oak=mat('Caramel oak',0xaf6436,.52);
  const maple=mat('Turned boxwood',0xe3b272,.46);
  const brass=mat('Gilt brass',0xe4a954,.31,.74);
  const antique=mat('Oxidised brass',0x986030,.42,.63);
  const steel=mat('Sharpened steel',0xaebfca,.29,.74);
  const iron=mat('Tempered blade back',0x687885,.34,.65);
  const dark=mat('Horn button',0x392828,.36);
  const pearl=mat('Mother of pearl',0xffecc4,.27,.1);
  const fabric=mat('Woven wool samples',0xffffff,.84);
  const silk=mat('Dyed silk thread',0xffffff,.53,.04);
  silk.vertexColors=fabric.vertexColors=true;
  const colours=[0x416681,0xac4233,0xd2a14d,0x366455,0x813547,
                 0x64847b,0xcc7148,0x40506d,0x993330,0xe6c588];
  // Six patterns share a cloth atlas. The colours are carried by the cloth meshes.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=768;c.height=512;
    const g=c.getContext('2d');
    for(let k=0;k<6;k++){
      g.save();g.translate((k%3)*256,Math.floor(k/3)*256);
      g.fillStyle='#ebdfd1';g.fillRect(0,0,256,256);
      for(let a=0;a<256;a+=3){
        g.fillStyle='rgba(85,47,20,.053)';g.fillRect(a,0,1,256);g.fillRect(0,a,256,1);
      }
      if(k===0||k===3||k===5){
        const d=k===5?48:70;
        for(let a=13;a<256;a+=d){
          g.fillStyle='rgba(29,30,40,.43)';
          g.fillRect(a,0,k===3?18:26,256);
          g.fillRect(0,a,256,k===3?18:26);
          g.fillStyle='rgba(255,255,255,.8)';
          g.fillRect(a+6,0,3,256);g.fillRect(0,a+6,256,3);
          g.fillStyle='rgba(42,26,27,.38)';g.fillRect(a+35,0,4,256);g.fillRect(0,a+35,256,4);
        }
      }else if(k===1||k===4){
        for(let a=9;a<256;a+=29){
          g.fillStyle=k===1?'rgba(59,41,30,.35)':'rgba(37,35,41,.56)';
          g.fillRect(a,0,k===1?4:8,256);g.fillRect(a+11,0,2,256);
        }
      }else{
        g.strokeStyle='rgba(51,31,21,.3)';g.lineWidth=5;
        for(let y=2;y<241;y+=16){
          g.beginPath();g.moveTo(0,y);
          for(let x=1;x<=16;x++)g.lineTo(x*16,y+(x%2)*13);
          g.stroke();
        }
      }
      g.restore();
    }
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;fabric.map=texture;
  }

  // Geometry is authored locally to each hinge axis in millimetres.
  let parent=root;
  function add(g,m,p=[0,0,0],rot=null,tint,swatch){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    const {position:a,normal:n,uv}=g.attributes;
    const colors=[],col=new THREE.Color(tint??0xffffff);
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      if(swatch!==undefined){
        const k=swatch%6;
        const u=Math.max(0,Math.min(1,.5+(x-p[0])/66)),v=Math.max(0,Math.min(1,.5+(y-p[1])/99));
        uv.setXY(i,((k%3)+(u*.95+.025))/3,1-(Math.floor(k/3)+(.975-v*.95))/2);
      }else if(n&&g.type!=='LatheGeometry'&&g.type!=='TorusGeometry'){
        const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
        uv.setXY(i,(ax>ay&&ax>az?z:x)/450+.5,(ay>ax&&ay>az?z:y)/450+.32);
      }
      if(tint!==undefined){
        const value=1+.07*Math.sin(x*.13+y*.006)+.04*Math.sin(z*.43+x*.18);
        colors.push(col.r*value,col.g*value,col.b*value);
      }
    }
    if(tint!==undefined)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!materials.has(parent))materials.set(parent,new Map());
    const list=materials.get(parent);
    if(!list.has(m))list.set(m,[]);
    list.get(m).push(g);
  }
  function slab(pts,d,r){
    const shape=new THREE.Shape(pts.map(pt=>new THREE.Vector2(...pt)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:r!==0,
      bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:5});
    return g.translate(0,0,r-d/2);
  }
  function box(w,h,d,r,p,m,rot,tint){
    const a=w/2-r,b=h/2-r;
    const geom=r===0?new THREE.BoxGeometry(w,h,d):
      r>3?new RoundedBoxGeometry(w,h,d,1,r):
      slab([[-a,-b],[a,-b],[a,b],[-a,b]],d,r);
    add(geom,m,p,rot,tint);
  }
  function disc(r,h,p,m,rot=face,n=12,tint){
    add(new THREE.CylinderGeometry(r,r,h,n),m,p,rot,tint);
  }
  function bead(r,w,p,m,rot=null,n=16){
    add(new THREE.TorusGeometry(r,w,5,n),m,p,rot);
  }
  function bend(pts,r,m,n=7){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    add(new THREE.TubeGeometry(path,Math.ceil(pts.length*2.4),r,n),m);
  }
  const pin=(x,y,z,r=2.6,m=brass)=>disc(r,2.8,[x,y,z],m,face,8);

  // The wrapped timber shell is built around a shallow baize-lined tray.
  box(452,15,300,5,[0,12.5,0],green);
  box(429,9,277,4,[0,23,0],oak);
  box(417,4,262,1.9,[0,28,0],velvet);
  for(const s of [-1,1]){
    box(450,68,13,4,[0,46,s*143.5],green);
    box(14,68,286,4,[s*219,46,0],green);
    box(450,7,14,2,[0,77,s*144],trim);
    box(15,7,284,2,[s*219,77,0],trim);
    box(422,51,7,2,[0,47,s*134],oak);
    box(8,51,262,2,[s*208,47,0],oak);
    box(421,4,7,1.5,[0,72,s*134],maple);
    box(8,4,262,1.5,[s*208,72,0],maple);
    box(425,6,5,1.8,[0,20,s*149],edge);
    box(419,3.5,3,1.2,[0,68,s*150],edge);
    box(5,6,278,1.8,[s*225,20,0],edge);
    // Riveted brass wear plates, folded around all four corners.
    for(const a of [-1,1]){
      disc(10,6,[s*198,3,a*126],antique,null);
      const guard=[[0,1],[46,1],[46,12],[26,12],[15,22],[15,37],[0,37]];
      add(slab(guard.map(([x,y])=>[s*(226-x),y+5]),5,1.3),brass,[0,0,a*150]);
      box(4,36,34,1.5,[s*226,26,a*134],antique);
      pin(s*217,33,a*153);pin(s*192,13,a*153);
      disc(3.5,4,[s*228,28,a*126],brass,side);
    }
    box(43,24,6,2,[s*155,52,151],antique);
    disc(4.5,47,[s*155,55,157],brass,side);
    for(const i of [-1,1])pin(s*155+i*16,46,155);
    box(37,30,8,3,[s*69,47,151],antique);
    for(const i of [-1,1])pin(s*69+i*12,54,156);
    disc(5,27,[s*69,43,160],brass,side);
    box(23,11,17,4,[s*69,43,167],calf);
    disc(5.5,49,[s*146,81,-150],antique,side);
    disc(6,23,[s*146,81,-150],brass,side);
    box(50,21,4,1.5,[s*146,68,-150],antique);
    for(const i of [-1,1])pin(s*146+i*18,65,-153);
  }
  bend([[-69,43,166],[-68,42,187],[-55,41,198],[0,41,201],[55,41,198],[68,42,187],[69,43,166]],8.5,calf,10);
  bend([[-62,47,194],[-46,48,199],[0,48,203],[46,48,199],[62,47,194]],1.5,oak,6);
  for(const s of [-1,1]){
    parent=group(s===1?'Right hasp':'Left hasp',root,[s*155,55,157]);
    box(25,29,5,2,[0,15,0],brass);
    for(const a of [-1,1])box(6,18,5,2,[a*9.5,36,0],brass);
    box(25,8,5,2,[0,47,0],brass);
    disc(4,7,[0,17,0],antique);
    parent=root;
  }
  // Silk skeins on turned wooden reels, each recessed in its own compartment.
  box(412,41,8,2,[0,49,-4],oak);
  box(412,4,9,1.5,[0,70,-4],maple);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*65.5,tint=[0xa63427,0x447d77,0xdb9235,0x3b536a,0xb34449,0xe5c084][i];
    if(i<5)box(4,36,122,1.2,[x+32.75,47,-68],oak);
    const winding=[[0,-45],[18,-45],[21,-43]];
    for(let k=0;k<11;k++){
      winding.push([21.7,-42+8*k],[21.7,-36+8*k],[20.5,-35+8*k]);
    }
    winding.push([21,45],[0,45]);
    add(new THREE.LatheGeometry(winding.map(q=>new THREE.Vector2(...q)),16),silk,[x,51,-69],face,tint);
    for(const k of [-1,1]){
      disc(23,8,[x,51,-69+k*48],maple,face,16);
      disc(12,3,[x,51,-69+k*52],oak);
      disc(5,3.8,[x,51,-69+k*53],dark);
    }
  }
  // Inset dressmaker's shears with a steel blade, gold bow and adjustable pin.
  box(7,41,133,2,[58,49,64],oak);
  box(8,5,133,1.5,[58,70,64],maple);
  box(246,22,120,5,[-73,39,64],velvet);
  for(const s of [-1,1]){
    const ring=new THREE.TorusGeometry(19,4.8,7,24);
    ring.scale(s<0?1.64:1.22,1,1);
    add(ring,brass,[s<0?-153:-145,55,66+s*24],face);
    bend([[-127,55,66+s*23],[-111,55,66+s*18],[-96,55,66+s*8],[-79,55,66]],5,brass);
    const blade=[[-19,5],[4,10],[109,6],[118,3],[107,0],[4,-2],[-15,-3]];
    add(slab(blade.map(([x,y])=>[x,s*y]),4,1.3),s>0?steel:iron,[-79,56+s*2.2,66],face);
  }
  disc(9,8,[-79,60,66],brass,null);
  box(12,1.2,2,0,[-79,64,66],dark,[0,.46,0]);
  // An indexed bundle of woven edging samples sits in the short compartment.
  for(let i=0;i<3;i++){
    const z=24+i*40;
    box(116,32,34,6,[132,47,z],silk,null,[0x99503b,0x5f8170,0xd29a61][i]);
    box(26,35,36,4,[132,47,z],lining);
    disc(6,2,[132,65,z],antique,null,10);
  }
  parent=lid;
  box(452,300,14,5,[0,150,-36],green);
  box(431,280,5,2,[0,150,-44],edge);
  box(417,265,4,1.6,[0,150,-46],green);
  box(414,266,5,2,[0,150,-27],oak);
  box(397,250,4,1.6,[0,150,-24],lining);
  for(const s of [-1,1]){
    box(17,299,38,4,[s*217,150,-20],green);
    box(423,15,38,4,[0,150+s*142,-20],green);
    box(8,269,9,2,[s*204,150,-24],maple);
    box(406,8,9,2,[0,150+s*129,-24],maple);
    box(14,298,6,2,[s*217,150,-3],trim);
    box(426,14,6,2,[0,150+s*142,-3],trim);
    box(389,4,4,1.6,[0,150+s*119,-48],trim);
    box(4,239,4,1.6,[s*194,150,-48],trim);
    box(16,230,6,2.5,[s*121,150,-49],edge);
    for(const y of [47,253])pin(s*121,y,-52);
    box(52,20,5,2,[s*146,14,-42],antique);
    box(40,6,23,2,[s*155,299,-18],antique);
    box(12,12,9,2,[s*155,304,-12],brass);
    for(const a of [-1,1]){
      box(5,34,42,2,[s*225,150+a*132,-21],antique);
      box(42,4,42,1.6,[s*205,150+a*149.2,-21],brass);
      box(37,33,9,2,[s*206,150+a*131,-46],antique);
      pin(s*193,150+a*124,-51);
    }
    // Pinked edges, overlapping woven cards and retaining rods.
    const y=s===1?208:94;
    for(let i=0;i<5;i++){
      const j=i+(s===1?0:5),x=(i-2)*73;
      const pink=[[-32,47],[-32,-45]];
      for(let k=0;k<8;k++)pink.push([-28+k*8,-49],[-24+k*8,-45]);
      pink.push([32,47]);
      add(slab(pink,3,0),fabric,[x,y,-17],null,colours[j],j);
      box(65,9,5,1,[x,y+42,-20.25],calf);
      pin(x,y+36,-14.9,3.7);
    }
    disc(3.4,373,[0,y+46,-16.2],brass,side);
    for(const a of [-1,1])box(9,16,13,2,[a*186,y+46,-17],antique);
  }
  for(const s of [-1,1]){
    parent=lid;
    for(const y of [50,249]){
      box(22,34,6,2,[s*211,y,-4],antique);
      disc(5,37,[s*203,y,0],brass,null);
      disc(5.5,14,[s*203,y,0],antique,null);
    }
    parent=group(s===1?'Braid leaf':'Button leaf',lid,[s*203,0,0]);
    box(113,247,8,3,[s*56.5,150,0],calf);
    box(103,234,4,1.6,[s*56,150,3],oak);
    box(92,222,3,1,[s*56,150,5],s===1?lining:velvet);
    box(96,225,2,.8,[s*56,150,-4],green);
    box(81,210,2,.8,[s*56,150,-5],trim);
    for(const y of [42,258])for(const x of [13,99])pin(s*x,y,6,2.5);
    if(s<0){
      for(let j=0;j<4;j++)for(let i=0;i<2;i++){
        const x=-37-i*38,y=225-j*50,r=j===1?16:14;
        const m=[brass,pearl,dark,antique][(j+i)%4];
        disc(r,4,[x,y,8],m,face,16);
        bead(r-2,1.55,[x,y,10],m);
        for(const a of [-1,1])disc(2.1,1.6,[x+a*3.5,y,10],m===dark?antique:dark,face,8);
      }
    }else{
      for(let j=0;j<6;j++){
        const y=63+j*34;
        box(88,26,4,1.3,[56,y,8],silk,[0,0,.072],colours[(j+3)%10]);
        for(const k of [-1,1])box(86,2.2,1,0,[56,y+k*7,10.3],j%2?maple:pearl,[0,0,.072]);
      }
    }
  }
  for(const [node,list] of materials){
    for(const [m,array] of list){
      const mesh=new THREE.Mesh(mergeGeometries(array).scale(.001,.001,.001),m);
      mesh.name=m.name;node.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
