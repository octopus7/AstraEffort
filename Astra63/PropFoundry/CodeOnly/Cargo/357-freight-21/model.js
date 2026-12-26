import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.56,.48,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Six-pocket waybill sorter';
  const pi=Math.PI;
  let state=612013;
  function random(){return (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296}
  function texture(w,h,draw){
    if(typeof document==='undefined')return null;
    const el=document.createElement('canvas');el.width=w;el.height=h;
    draw(el.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(el);map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;return map;
  }
  const veneer=texture(768,256,(c,w,h)=>{
    c.fillStyle='#faeedc';c.fillRect(0,0,w,h);
    for(let i=0;i<620;i++){
      const y=h*random(),a=y*.056+.2*random();
      c.beginPath();c.moveTo(-1,y);
      c.bezierCurveTo(225,y+39*Math.sin(a),420,y-32*Math.sin(a*.8),w,y+11*Math.cos(a*.68));
      c.strokeStyle=random()<.35?'rgba(255,247,234,.28)':'rgba(96,51,24,'+(.025+.12*random())+')';
      c.lineWidth=.55+random()*1.7;c.stroke();
    }
  });
  function waybill(type) {
    return texture(740,492,(c,w,h)=>{
      c.fillStyle='#fff8e6';c.fillRect(0,0,w,h);
      const ink=type===1?'#416069':'#875943';
      c.strokeStyle=ink;c.lineWidth=2;
      c.strokeRect(20,16,w-40,h-32);c.strokeRect(24,20,w-48,h-40);
      c.fillStyle=ink;
      for(const y of [82,88,135,183,232,281,330,379,428])c.fillRect(22,y,w-44,2);
      for(const x of [129,459,571,646])c.fillRect(x,88,1.7,h-108);
      c.fillRect(217,37,295,8);c.fillRect(276,57,177,4);
      for(let j=0;j<7;j++)for(const x of [48,155,480,592]){
        if(random()<.25)continue;
        c.beginPath();c.strokeStyle='#574e48';c.lineWidth=2.1;c.moveTo(x,115+j*49);
        const n=x===155?42:10;
        for(let i=0;i<n;i++)c.lineTo(x+i*5.5,114+j*49+random()*13-8);
        c.stroke();
      }
      c.save();c.translate(type===2?103:633,81);c.rotate(-.26);
      c.strokeStyle=type===1?'#32628a':'#b54b38';c.lineWidth=5;
      for(const radius of [46,38]){c.beginPath();c.arc(0,0,radius,0,pi*2);c.stroke()}
      c.lineWidth=3;c.strokeRect(-55,-10,110,20);
      for(let j=-1;j<=1;j++)c.fillRect(j*21-7,-2,14,4);
      c.restore();
    });
  }
  function mat(name,color,metalness=.03,roughness=.54,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const walnut=mat('French polished American walnut',0x9c5332,.08,.38,veneer);
  const honey=mat('Caramel cherry veneer',0xcd8650,.07,.41,veneer);
  const dark=mat('Dark walnut moulding',0x5d3022,.04,.47,veneer);
  const green=mat('Peacock green book cloth',0x226261,.12,.51);
  const greenDeep=mat('Recessed green leather',0x163c3e,.07,.57);
  const brass=mat('Polished brass inlay',0xe0a651,.76,.29);
  const bronze=mat('Warm patinated brass',0x9f6532,.69,.41);
  const inside=mat('Drawer shadow',0x291d1c,0,.8);
  const leaf=[mat('Buff manila dividers',0xdfad68,0,.74),mat('Blue stock',0x83a8aa,0,.72),mat('Terra cotta folders',0xc76e4c,0,.72)];
  const paper=[mat('Biscuit laid paper',0xf4d9a6,0,.77),mat('Ivory paper edges',0xffefcb,0,.77)];
  const bills=[
    mat('Ruled dispatch note',0xffeed3,0,.74,waybill(0)),
    mat('Blue transfer waybill',0xc8dfd8,0,.77,waybill(1)),
    mat('Ruled shipping account',0xf5d4ac,0,.74,waybill(2))
  ];
  // Independent arrangement seed, also used when no canvas is present.
  state=612013;
  function add(p,g,m,x,y,z,rx=0,ry=0){
    const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);p.add(mesh);return mesh;
  }
  function box(p,m,x,y,z,w,h,d,r=0){
    return add(p,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function screw(p,m,x,y,z,r= .003,side=0){
    return add(p,new THREE.CylinderGeometry(r*.78,r,.0025,9),m,x,y,z,side?0:pi/2,0).rotateZ(-side*pi/2);
  }
  function path(p,m,coords,rad,steps=22){
    const curve=new THREE.CatmullRomCurve3(coords.map(v=>new THREE.Vector3(...v)));
    return add(p,new THREE.TubeGeometry(curve,steps,rad,6,false),m,0,0,0);
  }
  function carve(p,shape,m,x,y,z,depth,r=.0014,side=false){
    const g=new THREE.ExtrudeGeometry(shape,{depth,curveSegments:8,bevelThickness:r,bevelSize:r,bevelSegments:1});
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-min.x)/(max.x-min.x),(pos.getY(i)-min.y)/(max.y-min.y));
    return add(p,g,m,x,y,z,0,side?pi/2:0);
  }
  // Low plinth with bun feet and a stepped stringing line.
  for(const x of [-.211,.211])for(const z of [-.117,.117]){
    const profile=[[0,0],[.018,0],[.021,.003],[.018,.008],[.021,.012],[.019,.019],[0,.019]];
    const foot=new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),14);
    foot.normalizeNormals();
    add(root,foot,dark,x,0,z);
  }
  box(root,dark,0,.024,0,.527,.016,.344,.005);
  box(root,brass,0,.031,0,.516,.005,.333,.002);
  box(root,walnut,0,.036,0,.513,.009,.33,.003);
  box(root,inside,0,.072,-.013,.491,.067,.287,.002);
  box(root,walnut,0,.072,-.151,.502,.072,.017,.003);
  for(const x of [-.242,0,.242])box(root,walnut,x,.071,0,.02,.069,.313,.002);
  for(const side of [-1,1]){
    const x=side*.121,z=side<0?.224:.154;
    // Offset one drawer just enough to expose the flat files inside.
    box(root,honey,x,.048,z-.145,.215,.012,.282,.002);
    for(const a of [-1,1])box(root,walnut,x+a*.103,.069,z-.145,.01,.05,.281,.002);
    if(side<0){
      box(root,leaf[0],x,.062,z-.132,.183,.019,.228,.002);
      add(root,new THREE.PlaneGeometry(.169,.218),bills[1],x,.072,z-.132,-pi/2);
    }
    box(root,dark,x,.071,z,.218,.062,.017,.004);
    box(root,honey,x,.071,z+.009,.207,.052,.009,.0035);
    box(root,walnut,x,.071,z+.013,.186,.037,.007,.003);
    box(root,bronze,x,.071,z+.018,.095,.028,.006,.003);
    for(const a of [-1,1])screw(root,brass,x+a*.039,.071,z+.022);
    const handle=add(root,new THREE.SphereGeometry(1,20,7,0,pi,0,pi*.5),brass,x,.062,z+.02);
    handle.scale.set(.034,.019,.019);
    const lip=add(root,new THREE.TorusGeometry(1,.074,6,18,pi),bronze,x,.062,z+.02,pi/2);
    lip.scale.set(.034,.019,.018);
  }
  box(root,dark,0,.108,0,.511,.014,.327,.004);
  box(root,brass,0,.113,0,.516,.004,.329,.0015);
  box(root,walnut,0,.118,0,.52,.009,.331,.0035);
  // Sawn ogee end boards and the centre divider follow the three pocket heights.
  const profile=new THREE.Shape();profile.moveTo(-.15,.123);profile.lineTo(.15,.123);profile.lineTo(.15,.36);
  profile.lineTo(.129,.36);
  profile.bezierCurveTo(.073,.36,.086,.291,.038,.291);
  profile.bezierCurveTo(-.009,.291,-.004,.224,-.055,.224);
  profile.bezierCurveTo(-.1,.224,-.098,.172,-.15,.172);profile.closePath();
  const crest=profile.getPoints(10).slice(3,-1);
  for(const i of [-1,0,1]){
    const x=i*.242,t=i?.016:.01;
    carve(root,profile,walnut,x-t/2,0,0,t,.0017,true);
    if(i){
      path(root,brass,crest.map(v=>[x+i*(t/2+.0018),v.y-.008,-v.x]),.0015,40);
      for(const [y,z] of [[.142,.123],[.147,-.117],[.331,-.126]]){
        screw(root,bronze,x+i*(t/2+.002),y,z,.006,i);
        screw(root,brass,x+i*(t/2+.0035),y,z,.0038,i);
      }
    }
  }
  box(root,walnut,0,.241,-.143,.478,.237,.014,.003);
  box(root,honey,0,.355,-.143,.495,.014,.019,.004);
  box(root,dark,0,.238,-.151,.438,.188,.006,.003);
  box(root,walnut,0,.238,-.154,.427,.178,.006,.003);
  // Concave finger cutouts for the individual document slots.
  for(let k=0;k<3;k++){
    const z=.144-.094*k,top=.175+.064*k;
    const base=.122+.057*k;
    box(root,greenDeep,0,base,z-.048,.471,.008,.093,.001);
    for(const sign of [-1,1]){
      const x=sign*.12;
      const rail=new THREE.Shape();rail.moveTo(-.114,.123);rail.lineTo(.114,.123);rail.lineTo(.114,top);
      rail.lineTo(.047,top);rail.bezierCurveTo(.024,top,.03,top-.023,0,top-.023);
      rail.bezierCurveTo(-.03,top-.023,-.024,top,-.047,top);
      rail.lineTo(-.114,top);rail.closePath();
      carve(root,rail,k===1?walnut:green,x,0,z-.006,.011,.0015);
      const arc=rail.getPoints(10).slice(2,-1);
      path(root,brass,arc.map(v=>[x+v.x,v.y-.002,z+.006]),.00135,32);
      if(!k){
        box(root,bronze,x,.133,z+.006,.212,.003,.002);
        for(const a of [-1,1])screw(root,brass,x+a*.1,.16,z+.007,.0034);
      }
      const id=k*2+(sign>0?1:0);
      const heights=[.224,.205,.283,.299,.405,.381];
      const stack=new THREE.Group();
      stack.position.set(x+(random()-.5)*.012,base+.006,z-.028-random()*.012);
      stack.rotation.set(-.265+random()*.1,.045-random()*.09,(random()-.5)*.095);
      root.add(stack);
      const h=heights[id]-base,thick=id===1?.006:.017;
      box(stack,leaf[[1,2,0,1,2,0][id]],0,h*.5,-.004,.198,h,.004,.0015);
      for(let j=0;j<4;j++){
        const hh=h-.012-j*.003-random()*.006;
        const page=box(stack,paper[j%2],.004-random()*.008,hh/2,(j+.5)*thick/4,.178+random()*.009,hh,thick/4);
        page.rotation.z=(random()-.5)*.07;
      }
      const hh=h-.021;
      const bill=add(stack,new THREE.PlaneGeometry(.176,hh),bills[[0,1,2,0,1,2][id]],0,hh*.5,thick+.0005);
      bill.rotation.z=(random()-.5)*.045;
      if(id===0||id===3||id===4){
        const clip=sign*.065;
        path(stack,brass,[[clip,h-.025,-.007],[clip,h+.003,-.006],[clip,h+.004,thick+.002],[clip,h-.037,thick+.002],[clip+.009,h-.04,thick+.002],[clip+.012,h-.016,thick+.002]],.00155,22);
      }
    }
  }
  return root;
}
