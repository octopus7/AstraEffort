import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.40,.211,1];

// Eight contact cradles, oak shelves, switchboard and a removable row of battery lamps.
// Workshop dimensions in mm.
export function createProp(){
  const rack=new THREE.Group();
  rack.name='Mine lamp room charging stand';
  rack.scale.setScalar(.001);
  const V=THREE.Vector3,pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
  const bins=new Map();
  function place(m,g,x,y,z){
    g.translate(x,y,z);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  const finish=(name,color,metalness,roughness,more={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...more});
  const painted=finish('Deep Brunswick green enamel',0x205755,.43,.36);
  const trim=finish('Worn green casting edges',0x35726c,.43,.41);
  const iron=finish('Blackened steel',0x303b41,.58,.39);
  const brass=finish('Aged brass hardware',0xd39a52,.73,.32);
  const copper=finish('Copper contacts',0xbe6638,.71,.37);
  const cap=finish('Polished brass edges',0xedbf72,.69,.26);
  const china=finish('Glazed porcelain',0xf9e6c6,.09,.23);
  const ivory=finish('Cream vitreous enamel',0xe8d1a4,.23,.4);
  const rubber=finish('Black vulcanised rubber',0x262225,.05,.72);
  const scarlet=finish('Sealing wax red handles',0xb13921,.27,.28);
  const red=finish('Red oxide lamp bodies',0x973f2b,.44,.39);
  const aqua=finish('Blue green lamp bodies',0x306367,.42,.3);
  const frost=finish('Frosted lamp lenses',0xffe8bf,.13,.22,{emissive:0xffc479,emissiveIntensity:.14});
  const oakCanvas=document.createElement('canvas');oakCanvas.width=512;oakCanvas.height=128;
  const pen=oakCanvas.getContext('2d');
  let seed=8087;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  pen.fillStyle='#be7840';pen.fillRect(0,0,512,128);
  for(let i=0;i<570;i++){
    const y=rand()*134-3,x=rand()*720-230;
    const u=rand()*420;
    pen.beginPath();pen.moveTo(x,y);
    pen.bezierCurveTo(x+u*.3,y+3,x+u*.6,y-4,x+u,y+3*rand());
    pen.strokeStyle=i%3?'#572e181a':'#fff1bb32';pen.lineWidth=rand()**2*3+.32;pen.stroke();
  }
  const grain=new THREE.CanvasTexture(oakCanvas);grain.colorSpace=THREE.SRGBColorSpace;
  grain.anisotropy=4;
  const wood=finish('Golden quarter sawn oak',0xfff3de,.04,.57,{map:grain});
  const stain=finish('Darkened oak end grain',0xba917f,.05,.54,{map:grain});
  function block(m,x,y,z,w,h,d,r=0,angle=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(angle)g.rotateZ(angle);
    place(m,g,x,y,z);
  }
  function pin(m,x,y,z,r,h,axis='y',n=12){
    const g=new THREE.CylinderGeometry(r,r,h,n);
    if(axis==='z')g.rotateX(pi/2);
    if(axis==='x')g.rotateZ(-pi/2);
    place(m,g,x,y,z);
  }
  function spun(m,x,y,z,section,n=20,rotate=false){
    const g=new THREE.LatheGeometry(section.map(([r,h])=>new THREE.Vector2(r,h)),n);
    if(rotate)g.rotateX(pi/2);
    place(m,g,x,y,z);
  }
  function cable(m,points,r,s=14,n=6){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    place(m,new THREE.TubeGeometry(path,s,r,n),0,0,0);
  }
  function bolt(x,y,z,m=brass,r=9){
    pin(m,x,y,z,r,6,'z',6);
  }
  function gusset(x,y,z,s){
    const shape=new THREE.Shape();
    shape.moveTo(0,0);shape.lineTo(135*s,0);shape.lineTo(135*s,-12);
    shape.bezierCurveTo(65*s,-19,24*s,-64,16*s,-120);
    shape.lineTo(0,-120);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:18,bevelThickness:2,bevelSize:2,bevelSegments:1,curveSegments:7});
    place(painted,g,x,y,z);
  }
  // Cast stanchions, flaring sockets and bolted feet.
  for(const side of [-1,1]){
    const x=528*side;
    for(const z of [-172,172]){
      block(iron,x,9,z,98,18,103,5);
      block(trim,x,27,z,76,24,81,5);
      block(painted,x,52,z,62,40,66,5);
      block(painted,x,540,z,47,970,54,6);
      block(trim,x,550,z+25,19,965,7,3);
      for(const y of [144,574,998]){
        block(trim,x,y,z,66,65,74,5);
        block(painted,x,y,z,71,46,78,4);
        bolt(x,y,z+41,brass,11);
        pin(brass,x+36*side,y,z,11,7,'x',6);
      }
      for(const y of [553,975])gusset(x-side*24,y,z-10,-side);
    }
    block(painted,x,79,0,35,36,342,4);
    for(const y of [144,574,998])block(trim,x,y,0,44,48,344,4);
    // A narrow back riser protects the supply lead.
    block(iron,side*484,548,-197,38,960,41,6);
    pin(copper,side*449,576,-206,9,930);
    for(const y of [224,676,947])block(brass,side*461,y,-206,49,15,29,4);
  }
  for(const s of [-1,1]){
    block(trim,0,563,-221,1281,24,13,3,s*.674);
    bolt(473*s,944,-203);
  }
  pin(brass,0,563,-229,15,12,'z',8);

  // Glazed switchboard bolted to a varnished wood head.
  block(painted,0,991,0,1126,47,415,8);
  block(stain,0,1024,0,1142,32,428,5);
  block(wood,0,1168,-4,1075,262,297,10);
  block(painted,0,1167,147,1065,249,43,8);
  block(ivory,0,1168,171,1007,212,17,6);
  block(painted,0,1300,-3,1112,48,351,10);
  block(wood,0,1331,-3,1146,35,377,7);
  block(brass,0,1292,172,1093,7,8,3);
  for(const s of [-1,1]){
    block(trim,s*518,1166,-2,42,265,319,5);
    block(stain,s*537,1166,-2,11,207,254,3);
    for(const uy of [1084,1253])bolt(478*s,uy,182,brass,8);
    block(trim,206*s,1168,-154,29,248,14,4);
  }
  for(let j=0;j<4;j++)block(iron,0,1113+33*j,-155,286,13,11,4);
  // An enamelled scale with raised red limit and pivoted blued needle.
  function instrument(x,y){
    pin(iron,x,y,186,100,24,'z',40);
    spun(brass,x,y,197,[[99,0],[99,10],[95,16],[87,16],[84,13],[84,0]],48,true);
    pin(china,x,y,200,86,9,'z',40);
    for(let i=0;i<25;i++){
      const a=(i-12)*.096,r=i%3?81:78;
      block(i>19?scarlet:iron,x+r*sin(a),y-18+r*cos(a),206,i%3?2.7:4,i%3?8:15,3,0,-a);
    }
    const a=-.37;
    block(iron,x+35*sin(a),y-18+35*cos(a),209,4.5,87,3,1,-a);
    pin(iron,x,y-18,211,13,8,'z',16);
    bolt(x,y-18,216,cap,6);
    block(iron,x,y-55,208,53,11,4,2);
  }
  instrument(-274,1163);
  // Twin porcelain cut-outs, knife disconnect and volt selector.
  for(const x of [-48,29]){
    for(const y of [1106,1224]){
      pin(iron,x,y,185,25,14,'z');
      pin(china,x,y,202,21,25,'z');
      block(brass,x,y,218,30,24,16,3);
    }
    pin(china,x,1165,221,11,101);
    for(const y of [1119,1211])pin(copper,x,y,221,16,15);
  }
  block(iron,200,1166,185,172,178,17,8);
  for(const x of [157,243]){
    for(const y of [1114,1218]){
      block(china,x,y,204,48,48,28,6);
      block(copper,x,y,226,29,33,26,3);
      bolt(x,y,244,cap,8);
    }
    block(brass,x,1169,239,17,122,11,2);
  }
  pin(brass,200,1206,245,10,145,'x');
  pin(scarlet,200,1206,245,17,98,'x',18);
  for(const x of [146,254])pin(cap,x,1206,245,18,9,'x');
  for(const y of [1118,1210]){
    pin(brass,390,y,187,33,16,'z',20);
    pin(iron,390,y,200,27,19,'z',20);
    block(y===1118?rubber:scarlet,390,y,218,46,16,33,6,.12);
  }

  function fieldLamp(x,y,z,paint,lean){
    // Round sealed battery tank, insulated stud and caged milk-glass light.
    spun(iron,x,y,z,[[0,0],[64,0],[69,4],[69,17],[65,20],[0,20]]);
    spun(paint,x,y,z,[[63,16],[66,23],[66,103],[63,112],[53,123],[0,123]]);
    spun(brass,x,y,z,[[66,26],[67,29],[67,33],[65,35]],18);
    spun(brass,x,y,z,[[66,95],[68,97],[68,105],[64,108]],18);
    pin(iron,x,y+66,z+64,15,9,'z');
    bolt(x,y+66,z+71,cap,10);
    spun(brass,x,y,z,[[0,119],[58,119],[61,124],[61,135],[55,139],[0,139]]);
    spun(frost,x,y,z,[[42,135],[47,141],[50,158],[50,214],[45,231],[37,238],[0,238]]);
    for(let i=0;i<5;i++){
      const a=i*tau/5+.79;
      pin(iron,x+55*sin(a),y+185,z+55*cos(a),3.7,104,'y',6);
    }
    spun(paint,x,y,z,[[0,233],[58,233],[61,237],[61,244],[50,250],[27,257],[0,257]]);
    pin(brass,x,y+259,z,22,8);
    for(const s of [-1,1])pin(brass,x+s*61,y+241,z,9,13,'x',8);
    cable(iron,[[-65,241,0],[-64,265,lean*.42],[-44,289,lean],[-12,298,lean],
      [30,295,lean],[56,282,lean*.62],[65,262,lean*.3],[65,241,0]].map(([a,b,c])=>[x+a,y+b,z+c]),4.6,15);
    pin(rubber,x,y+297,z+lean,8,57,'x');
  }
  for(let row=0;row<2;row++){
    const y=186+430*row;
    for(const s of [-1,1]){
      block(painted,0,y-47,172*s,1041,38,46,4);
      block(wood,0,y-15,98*s,1010,31,194,4);
    }
    block(stain,0,y-14,197,1010,26,11,3);
    block(wood,0,y+140,-165,1024,131,26,5);
    block(painted,0,y+204,-165,1018,15,33,4);
    block(copper,0,y+144,-186,947,17,9,3);
    block(brass,0,y+86,-183,947,10,8,2);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*246, full=row===0?(i!==1&&i!==3):i!==2;
      block(iron,x,y+12,45,191,26,197,9);
      block(painted,x,y+24,45,175,14,182,5);
      spun(brass,x,y+30,45,[[80,0],[80,10],[78,13],[71,13],[70,11],[70,0]],24);
      for(const s of [-1,1]){
        if(!full){
          pin(iron,x+s*32,y+33,45,18,7);
          pin(copper,x+s*32,y+41,45,12,13);
        }
        pin(china,x+31*s,y+146,-139,21,32,'z',10);
        pin(s<0?rubber:scarlet,x+31*s,y+146,-119,15,15,'z',10);
        bolt(x+31*s,y+146,-109,brass,8);
        boltOnBack(x+s*31,y+144);
      }
      cable(rubber,[[x+31,y+146,-111],[x+58,y+130,-73],[x+72,y+72,-36],[x+66,y+24,-39]],5,9);
      cable(copper,[[x-31,y+146,-111],[x-56,y+117,-83],[x-54,y+65,-54],[x-53,y+25,-39]],4.7,9);
      if(full)fieldLamp(x,y+31,45,(i+row)%3===1?aqua:red,(i*5+24));
    }
  }
  function boltOnBack(x,y){
    pin(iron,x,y,-191,13,10,'z',8);
    pin(brass,x,y,-199,9,11,'z',6);
  }
  for(const [mat,items] of bins){
    const all=items.map(g=>g.index?g.toNonIndexed():g);
    rack.add(new THREE.Mesh(mergeGeometries(all),mat));
  }
  return rack;
}
