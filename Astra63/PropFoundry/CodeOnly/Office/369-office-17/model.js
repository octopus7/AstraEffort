import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.40,.405,1];

// A single-operator magneto exchange. Dimensions in millimetres.
export function createProp(){
  const body=new THREE.Group(), PI=Math.PI, V=THREE.Vector3;
  const mat=(name,color,metalness=.02,roughness=.44)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const casework=mat('Oiled American walnut',0x914928);
  const face=mat('Quarter cut walnut panels',0xa45831);
  const edge=mat('Worn maple moulding',0xc17742);
  const shade=mat('Dark walnut end grain',0x542b20);
  const brass=mat('Burnished brass',0xe4b55e,.75,.27);
  const old=mat('Patinated brass escutcheons',0xa16e33,.64,.38);
  const steel=mat('Worn nickel silver',0xc3cece,.79,.28);
  const green=mat('Bottle green iron',0x1e4442,.39,.36);
  const slate=mat('Charcoal slate jack strips',0x252f36,.18,.45);
  const baize=mat('Green writing leather',0x346659,0,.64);
  const ebony=mat('Black ebonite sleeves',0x1b1e23,.04,.23);
  const hole=mat('Unlit jack throats',0x0d1014,.14,.72);
  const ivory=mat('Cream enamel drops',0xf9dfab,.09,.35);
  const flag=mat('Signal vermilion',0xc94024,.05,.31);
  const red=mat('Madder braided cotton',0xc3422a,.04,.76);
  const ochre=mat('Ochre braided cotton',0xe9a747,.04,.77);
  const blue=mat('Petrol braided cotton',0x399593,.04,.78);
  const silk=mat('Black silk cable',0x30272a,0,.84);
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    c.width=256; c.height=512;
    const data=ctx.createImageData(256,512);
    let seed=104;
    for(let x=0;x<256;x++)for(let y=0;y<512;y++){
      const f=PI*y/256;
      const u=x+6*Math.sin(.055*x+f)+3*Math.sin(.19*x+Math.cos(2*f))+1.5*Math.cos(f*3+.037*x);
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const t=221+9*Math.cos(.15*u)+7*Math.cos(.43*u)+9*Math.sin(1.64*u)
        -18*Math.pow(Math.sin(.93*u),10)+seed/2**28;
      data.data.set([t,t-3,t-4,255],(y*256+x)*4);
    }
    ctx.putImageData(data,0,0);
    const grain=new THREE.CanvasTexture(c);
    grain.name='Satin walnut figure';
    grain.colorSpace=THREE.SRGBColorSpace;
    grain.wrapT=grain.wrapS=THREE.RepeatWrapping;
    for(const m of [casework,face,edge,shade])m.map=grain;
  }
  function place(parent,obj,x=0,y=0,z=0){
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function piece(parent,m,g,x,y,z,run='y'){
    if(m.map){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const u=run==='x'?(Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i)):
          run==='z'?(Math.abs(n.getY(i))>.5?p.getX(i):p.getY(i)):
          Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i);
        const v=run==='x'?p.getX(i):run==='z'?p.getZ(i):p.getY(i);
        uv.setXY(i,(u+x*.17+y*.35)/335,(v+z*.37)/910);
      }
    }
    return place(parent,new THREE.Mesh(g,m),x,y,z);
  }
  function box(m,x,y,z,w,h,d,r=0,p=body){
    return piece(p,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),
        x,y,z,w>h&&w>d?'x':d>h?'z':'y');
  }
  function spin(m,x,y,z,profile,n=18,axis='z',parent=body){
    const m1=piece(parent,m,new THREE.LatheGeometry(profile.map(([l,r])=>new THREE.Vector2(r,l)),n),x,y,z);
    if(axis==='z')m1.rotation.x=PI/2;
    else if(axis==='x')m1.rotation.z=-PI/2;
    return m1;
  }
  function pipe(m,pts,r,count=18,s=8,parent=body){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    return piece(parent,m,new THREE.TubeGeometry(curve,count,r,s),0,0,0);
  }
  function stud(x,y,z,r=5,axis='z',parent=body){
    const rivet=spin(brass,x,y,z,[[-1,r],[1.4,r],[3,r*.67],[3,0]],9,axis,parent);
    box(shade,0,3.1,0,r*1.35,.4,1.2,0,rivet).rotation.y=.117*(x+y+z);
  }

  // Two deep trestles and the recessed lower maintenance door.
  for(const k of [-1,1]){
    const x=k*459;
    box(shade,x,17,-25,127,34,661,8);
    box(casework,x,48,-25,120,34,652,6);
    box(edge,x,72,-25,108,18,629,5);
    box(casework,x,376,-38,78,600,555,5);
    box(face,x+k*40,369,-44,10,461,401,4);
    for(const z of [-282,199]){
      box(casework,x,374,z,92,592,78,5);
      box(edge,x+k*47,374,z,6,493,11,2);
    }
    for(const y of [114,622])box(casework,x+k*42,y,-43,14,42,410,4);
    const corbel=new THREE.Shape();
    corbel.moveTo(0,0); corbel.lineTo(31,0);
    corbel.bezierCurveTo(48,5,45,77,73,106);
    corbel.bezierCurveTo(93,120,133,112,133,137);
    corbel.lineTo(133,164);corbel.lineTo(0,164);corbel.lineTo(0,0);
    const g=new THREE.ExtrudeGeometry(corbel,{depth:79,bevelSize:5,bevelThickness:5,bevelSegments:2,curveSegments:6});
    piece(body,face,g,x+39.5,545,213).rotation.y=-PI/2;
    box(casework,x,709,-1,103,57,691,9);
    box(edge,x,738,-1,112,13,702,3);
  }
  box(shade,0,423,-257,868,629,171,5);
  box(casework,0,427,-172,820,571,29,6);
  box(face,0,421,-156,729,441,17,7);
  box(casework,0,140,-144,862,84,91,9);
  box(old,0,154,-97,766,34,6,3);
  for(const k of [-1,1]){
    box(edge,k*368,421,-146,11,459,11,3);
    box(edge,0,421+k*227,-146,740,11,11,3);
    stud(k*362,154,-94,5);
  }
  // Crown, front stiles, inset sides and two service panels on the reverse.
  box(shade,0,1134,-208,940,773,271,5);
  for(const k of [-1,1]){
    box(casework,k*460,1144,-197,69,753,306,6);
    box(face,k*494,1140,-199,9,624,183,3);
    for(const z of [-319,-80])box(face,k*484,1144,z,38,746,45,5);
    box(face,k*462,1142,-54,72,761,42,6);
    box(edge,k*460,1144,-32,13,658,11,4);
    box(shade,k*462,815,-48,80,60,59,4);
    box(shade,k*462,1473,-48,80,60,59,4);
    for(const y of [846,1442])box(edge,k*462,y,-46,79,15,59,3);
  }
  for(const [m,w,h,y,d] of [[shade,1021,22,1510,345],[edge,1032,13,1526,358],
    [casework,1057,45,1553,374],[face,1066,15,1581,380]])box(m,0,y,-184,w,h,d,6);
  for(const [y,h,w] of [[421,580,821],[1131,681,868]]){
    box(casework,0,y,-343,w,h,22,5);
    box(face,0,y,-354,w-98,h-103,15,5);
    for(const k of [-1,1]){
      box(old,k*(w/2-50),y-169,-360,111,26,9,4);
      box(old,k*(w/2-50),y+169,-360,111,26,9,4);
    }
    for(let i=0;i<6;i++){
      box(hole,0,y+h/2-84-27*i,-361,422,14,5,2);
      box(casework,0,y+h/2-76-27*i,-369,436,9,20,3).rotation.x=-.22;
    }
    const latch=place(body,new THREE.Group(),0,y-88,-361);
    latch.rotation.y=PI;
    spin(old,0,0,0,[[0,0],[0,22],[4,22],[6,17],[6,0]],14,'z',latch);
    stud(0,0,6,10,'z',latch);
  }

  // Bank of hinged annunciator shutters. Raised and released drops show different colours.
  box(green,0,1350,-61,861,294,28,8);
  for(const y of [1214,1350,1487])box(old,0,y,-46,852,9,7,2);
  for(let c=0;c<8;c++)for(let r=0;r<2;r++){
    const x=(c-3.5)*103,y=1283+r*133;
    const dropped=[2,7,9,13].includes(c+r*8);
    box(old,x,y,-42,89,98,14,4);
    box(slate,x,y,-33,75,83,8);
    box(dropped?flag:ivory,x,y+6,-27,55,52,7,3);
    if(dropped){
      box(brass,x,y-23,-9,63,5,39).rotation.x=.2;
      box(ivory,x,y-19,-9,54,5,32).rotation.x=.2;
    }
    spin(brass,x-34,y-26,-20,[[0,0],[0,5.3],[68,5.3],[68,0]],8,'x');
    spin(old,x,y+30,-22,[[0,7],[3,7],[4.5,5],[4.5,0]],9);
  }

  // Socket banks. Tubular brass ferrules have open bores and recessed dark contacts.
  for(const [r,y] of [905,989,1073,1157].entries()){
    box(r%2?slate:green,0,y,-59,862,81,30,4);
    for(let c=0;c<12;c++){
      const x=66*(c-5.5);
      spin(r===0?steel:brass,x,y,-44,[[-1,20],[2,20],[5,18],[5,12],[3,10],[-1,10]],12);
      spin(hole,x,y,-44,[[0,11],[1,11],[1,0]],12);
    }
    for(const k of [-1,1])stud(k*411,y,-44,6);
  }
  box(shade,0,822,-54,863,85,43,4);
  box(face,0,821,-35,842,56,20,5);
  for(const y of [866,1199])box(brass,0,y,-40,860,7,8,2);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*98;
    spin(old,x,824,-26,[[0,15],[5,15],[7,12],[7,0]],12);
    spin([0,3,7].includes(i)?flag:ivory,x,824,-21,[[0,10],[7,10],[10,7],[11,0]],12);
  }

  // Writing ledge, leather inset and the brass bound key bed.
  box(shade,0,727,174,949,65,309,7);
  box(casework,0,754,1,1059,45,714,8);
  box(edge,0,776,12,1069,15,700,5);
  box(face,0,786,156,1048,17,404,6);
  box(old,0,795,276,899,5,131,2);
  box(baize,0,797,276,891,6,124,2);
  box(old,0,797,72,877,12,252,5);
  box(green,0,802,72,867,12,241,4);
  for(const k of [-1,1]){
    for(const z of [-30,174])stud(k*418,808,z,6,'y');
    const cheek=new THREE.Shape();
    cheek.moveTo(0,0);cheek.lineTo(0,168);cheek.lineTo(33,168);
    cheek.bezierCurveTo(44,100,55,59,162,41);cheek.lineTo(316,25);
    cheek.bezierCurveTo(326,22,329,13,329,0);cheek.closePath();
    const geo=new THREE.ExtrudeGeometry(cheek,{depth:40,bevelSegments:2,bevelThickness:5,bevelSize:5,curveSegments:8});
    piece(body,casework,geo,k*469+20,792,-54).rotation.y=-PI/2;
  }
  const routes=new Map([
    [0,[1,3,red]],[1,[3,1,ochre]],[4,[5,3,ochre]],
    [5,[2,2,blue]],[10,[8,2,red]],[11,[6,1,blue]],
    [14,[11,3,blue]],[15,[10,1,red]]
  ]);
  function plug(x,y,z,m,axis){
    const p=place(body,new THREE.Group(),x,y,z);
    if(axis==='z')p.rotation.x=PI/2;
    spin(old,0,0,0,[[0,10],[8,11],[12,9],[12,0]],10,'y',p);
    spin(ebony,0,0,0,[[9,0],[9,12],[12,14],[19,14],[22,12],[45,11],[53,8],[53,0]],12,'y',p);
    spin(m,0,0,0,[[25,11],[25,12.8],[40,12.2],[40,10]],12,'y',p);
    spin(brass,0,0,0,[[49,9],[51,10],[56,9],[57,0]],10,'y',p);
  }
  for(let c=0;c<8;c++){
    const x=(c-3.5)*98;
    for(let r=0;r<2;r++){
      const z=r?83:5;
      spin(brass,x,808,z,[[0,19],[4,20],[6,17],[6,10],[1,10]],12,'y');
      spin(hole,x,809,z,[[0,11],[2,11],[2,0]],10,'y');
      const route=routes.get(c*2+r);
      if(!route){plug(x,812,z,r?red:ochre,'y'); continue;}
      const [col,row,m]=route, endX=66*(col-5.5), endY=905+84*row;
      plug(endX,endY,-40,m,'z');
      const reach=(r?168:93)+row*5+(r && c===0?36:0);
      pipe(m,[[x,811,z],[x,854,z],[x+.28*(endX-x),889,z+28],
        [endX*.74+x*.26,877+(endY-877)*.36,reach],
        [endX,endY-47,reach*.87],[endX,endY-10,66],[endX,endY,42],[endX,endY,14]],7.25,29,8);
    }
    box(old,x,810,156,56,45*.3,59,3);
    box(hole,x,817,156,20,4,43,2);
    const key=place(body,new THREE.Group(),x,817,156);
    key.rotation.x=[0,2,5,7].includes(c)?-.38:.34;
    spin(steel,0,0,0,[[0,6],[31,5],[31,0]],10,'y',key);
    spin(c%2?ivory:ebony,0,24,0,[[0,0],[0,10],[2,12],[18,12],[21,10],[22,0]],12,'y',key);
  }

  // Post-mounted operator's speaking tube, on a swinging brass arm.
  box(old,-468,1028,-24,61,82,18,5);
  for(const y of [1004,1052])stud(-468,y,-15,5);
  pipe(brass,[[-468,1028,-22],[-468,1028,49],[-468,1037,88],[-470,1063,150],
    [-466,1090,203],[-451,1094,220]],11,15,10);
  spin(old,-468,1004,54,[[0,0],[0,18],[6,20],[10,16],[36,16],[42,20],[48,18],[48,0]],16,'y');
  pipe(silk,[[-478,1028,-23],[-488,990,18],[-483,935,97],[-463,978,184],[-448,1084,218]],4,18);
  const speaker=place(body,new THREE.Group(),-440,1106,222);
  speaker.rotation.set(-.09,.99,0);
  spin(brass,0,0,0,[[-26,0],[-26,23],[-20,33],[-13,42],[-6,47],[7,48],[11,46],[12,0]],26,'z',speaker);
  spin(green,0,0,0,[[11,0],[11,43],[14,43],[18,37],[18,0]],24,'z',speaker);
  spin(ebony,0,0,0,[[16,0],[16,23],[22,23],[31,19],[41,21],[52,29],[64,42],[70,45],[74,44],
    [76,40],[74,37],[61,26],[53,21],[42,15],[39,0]],26,'z',speaker);
  for(let i=0;i<4;i++)stud(32*Math.sin(i*PI/2),32*Math.cos(i*PI/2),18,3.5,'z',speaker);

  // A single-ear operator's headband parked on the side hook.
  spin(old,495,1370,-124,[[0,0],[0,35],[9,34],[17,24],[18,0]],18,'x');
  pipe(brass,[[505,1370,-124],[556,1370,-124],[599,1370,-124],[620,1370,-124],
    [620,1370,-79],[620,1371,-37],[620,1390,-29]],8,17);
  const band=place(body,new THREE.Group(),620,1383,-77);
  band.rotation.y=-.14;
  for(const z of [-9,9])pipe(steel,[[-92,-170,z],[-93,-92,z],[-75,-32,z],
    [-44,-7,z],[0,0,z],[44,-7,z],[75,-32,z],[93,-92,z],[92,-170,z]],3.5,32,7,band);
  for(const z of [-8,0,8]){
    pipe(shade,[[-70,-29,z],[-44,-7,z],[0,0,z],[44,-7,z],[70,-29,z]],6.8,14,7,band);
  }
  for(const k of [-1,1]){
    box(old,k*92,-113,0,14,26,29,4,band);
    box(brass,k*92,-163,0,13,14,27,3,band);
  }
  spin(shade,-97,-164,0,[[0,0],[0,23],[8,28],[16,27],[23,21],[24,0]],16,'x',band);
  spin(ebony,59,-168,0,[[0,0],[0,17],[3,31],[7,37],[14,39],[25,38],[27,35],
    [48,35],[54,30],[56,24],[57,0]],22,'x',band);
  spin(brass,59,-168,0,[[24,35],[26,38],[33,38],[35,34]],22,'x',band);
  spin(old,59,-168,0,[[56,0],[56,19],[60,18],[63,14],[64,0]],18,'x',band);
  stud(123,-168,0,8,'x',band);
  spin(old,495,934,-101,[[0,0],[0,18],[10,17],[17,10],[31,9],[32,0]],14,'x');
  pipe(silk,[[717,1185,-63],[726,1144,-63],[728,1018,-69],[710,885,-80],[666,827,-89],
    [605,825,-90],[558,866,-100],[541,923,-101],[525,934,-101]],6.25,42,8);

  // Join repeated contacts by finish, retaining independent UVs on each island.
  body.updateMatrixWorld(true);
  const bins=new Map();
  body.traverse(node=>{
    if(!node.isMesh)return;
    const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry;
    g.applyMatrix4(node.matrixWorld);
    if(!bins.has(node.material))bins.set(node.material,[]);
    bins.get(node.material).push(g);
  });
  const root=new THREE.Group();
  root.name='Manual telephone exchange';
  root.scale.setScalar(.001);
  for(const [m,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
