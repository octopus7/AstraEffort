import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[-.51,1.43,.81];

// The loose part of the receipt bends along the fold beside the binding strip.
export function setState(root,active){
  root.getObjectByName('Fold of the latest receipt').rotation.y=active?-2.46:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Dock warehouse file of signed goods receipts';
  // Stationery dimensions are in millimetres, XY on the paper, +Z towards the reader.
  root.scale.setScalar(.001);root.rotation.x=-Math.PI/2;
  const pi=Math.PI;
  const finish=(name,color,metalness=.02,roughness=.55)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const board=finish('Dark green buckram boards',0x194f4c,.06,.58);
  const band=finish('Oxblood leather binding',0x853522,.05,.45);
  const burgundy=finish('Dark leather piping',0x4f241a,.04,.42);
  const teal=finish('Teal cloth edges',0x387169,.08,.52);
  const brown=finish('Millboard edges',0x643827,.04,.68);
  const gold=finish('Rolled brass protectors',0xd39b4c,.71,.3);
  const bright=finish('Polished post heads',0xf0bf6a,.69,.27);
  const brass=finish('Tarnished brass',0x935826,.61,.4);
  const steel=finish('Blued steel binding screws',0x304049,.59,.32);
  const thread=finish('Ochre saddle stitching',0xc89555,.04,.64);
  const sheetColors=[0xc39862,0xe3c28e,0xc9ad80,0xb59160,0xedcf9e].map((c,i)=>
    finish(['Foxed edges','Manila paper','Old laid stock','Tea brown paper','Cream voucher paper'][i],c,0,.87));
  const partitions=[finish('Marine blue index board',0x2c5961),finish('Ochre index board',0xc38338),finish('Vermilion index board',0xa53c29)];
  let seed=671;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function texture(name,w,h,draw,tint=0xffffff){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const m=finish(name,tint,0,.8);
    m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace;
    m.map.anisotropy=8;return m;
  }
  // Two independently filled copies of the same printed receiving form.
  function receipt(older){
    return texture(older?'Previous warehouse receipt':'Countersigned goods receipt',1960,1660,(c,w,h)=>{
      c.fillStyle=older?'#efd8a6':'#f3e2bb';c.fillRect(0,0,w,h);
      for(let i=0;i<61000;i++){
        c.fillStyle=i%2?'rgba(129,74,28,.09)':'rgba(255,254,212,.18)';
        c.fillRect(rand()*w,rand()*h,rand()*6+1,rand()*3+.5);
      }
      const edge=c.createLinearGradient(0,0,w,0);
      edge.addColorStop(0,'rgba(136,74,31,.34)');edge.addColorStop(.095,'rgba(120,60,17,0)');
      edge.addColorStop(.92,'rgba(96,43,21,0)');edge.addColorStop(1,'rgba(147,88,34,.19)');
      c.fillStyle=edge;c.fillRect(0,0,w,h);
      const blue='#233e4d',red='#9c3827',quill='#363342',faint='#696350';
      const text=(s,x,y,size,color=blue,align='left',style='bold')=>{
        c.font=style+' '+size+'px Georgia, serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
      };
      const rect=(x,y,a,b,line=4,color=blue)=>{
        c.strokeStyle=color;c.lineWidth=line;c.strokeRect(x,y,a,b);
      };
      const line=(x,y,a,b,d=4,color=blue)=>{
        c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
      };
      const circle=(x,y,r,d=5,color=blue)=>{
        c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.arc(x,y,r,0,2*pi);c.stroke();
      };
      rect(47,54,1850,1553,6);rect(61,68,1822,1525,2.8);
      // Small engraved anchor and rope in a circular printer's device.
      circle(216,229,105,7);circle(216,229,91,3);
      circle(216,165,14,9);line(216,180,216,297,13);line(170,198,262,198,11);
      c.beginPath();c.moveTo(151,242);c.bezierCurveTo(175,305,257,305,281,242);
      c.lineWidth=12;c.stroke();
      for(const s of [-1,1]){
        line(216+s*67,240,216+s*42,251,9);
        line(216+s*67,240,216+s*68,266,9);
        line(360+(s+1)*564,142,616+(s+1)*564,142,4);
      }
      text('H A R B O U R   S T O R E S',972,160,46,blue,'center');
      text('GOODS RECEIPT',921,285,115,blue,'center');
      text('No.',1510,184,51,blue);
      text(older?'14327':'14328',1610,188,70,red);
      text(older?'16 OCT 1902':'17 OCT 1902',1510,273,46,quill);
      line(94,362,1850,362,7);line(94,373,1850,373,3);
      text('Received of',124,460,52,blue,'left','italic');
      text(older?'Rowan & Sons':'Mercer & Vale',445,460,78,quill,'left','italic');
      text('Berth',1295,460,50,blue,'left','italic');text(older?'IX':'IV',1510,460,74,quill,'left','italic');
      line(396,474,1218,474,3,faint);line(1452,474,1820,474,3,faint);
      rect(102,538,1737,672,6);
      c.fillStyle='rgba(79,112,108,.18)';c.fillRect(105,541,1731,99);
      for(const x of [431,1266,1470])line(x,538,x,1210,4);
      line(102,641,1839,641,6);line(102,650,1839,650,2);
      for(let i=1;i<=4;i++)line(102,650+i*112,1839,650+i*112,2.6,faint);
      for(const [word,x] of [['MARK',262],['DESCRIPTION',847],['QTY',1367],['WEIGHT',1655]])
        text(word,x,609,51,blue,'center');
      const rows=older?
        [['R & S','Hemp cordage','22','8 cwt'],['B 52','Bales of sailcloth','16','6 cwt'],['A 11','Oilskin','08','2 cwt']]:
        [['M / V','Iron castings','12','26 cwt'],['C 29','Cases of tools','08','11 cwt'],['C 30','Brass fittings','14','4 cwt']];
      for(const [i,row] of rows.entries())for(const [j,val] of row.entries()){
        const x=[170,505,1322,1540][j],y=731+i*112+rand()*5;
        c.save();c.translate(x,y);c.rotate(-.016+rand()*.023);
        text(val,0,0,67,quill,'left','italic');c.restore();
      }
      line(148,1170,1188,1011,5,quill);
      text('Checked by',807,1378,45,blue,'left','italic');line(1046,1386,1796,1386,2.6,faint);
      text('Storekeeper',1356,1527,45,blue,'center');
      c.save();c.translate(1367,1335);c.rotate(older?-.04:-.105);
      text(older?'E. Tanner':'A. W. Marsh',0,0,92,quill,'center','italic');
      c.strokeStyle=quill;c.lineWidth=6;c.beginPath();c.moveTo(-295,-8);
      c.bezierCurveTo(-200,-179,-392,137,-133,53);
      c.bezierCurveTo(8,4,232,44,337,16);c.stroke();c.restore();
      // Oval receiving stamp with a broken ink edge.
      c.save();c.translate(445,1339);c.rotate(older?.14:-.19);
      c.strokeStyle=red;
      for(const r of [0,23]){
        c.beginPath();c.ellipse(0,0,296-r,185-r,0,0,2*pi);c.lineWidth=r?6:13;c.stroke();
      }
      text('DOCK',0,-78,60,red,'center');
      text('RECEIVED',0,28,85,red,'center');
      line(-233,-56,233,-56,5,red);line(-233,51,233,51,5,red);
      text(older?'16  OCT':'17  OCT',0,118,53,red,'center');
      for(let i=0;i<800;i++){
        c.fillStyle='rgba(249,228,196,.44)';c.fillRect(rand()*620-310,rand()*390-195,rand()*8,rand()*5);
      }
      c.restore();
    },0xcac4ba);
  }
  const latest=receipt(false),previous=receipt(true);
  const verso=texture('Ink showing through the back of the leaf',980,830,(c,w,h)=>{
    c.fillStyle='#eed8ad';c.fillRect(0,0,w,h);
    c.globalAlpha=.115;c.drawImage(latest.map.image,0,0,w,h);
  },0xd8ccb3);
  const batches=new Map();
  function part(g,m,x,y,z,a=0){
    g.rotateZ(a);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function add(g,m,p=root){
    const o=new THREE.Mesh(g,m);o.name=m.name;p.add(o);return o;
  }
  const box=(m,x,y,z,w,h,d,r=.6,a=0)=>part(r?new RoundedBoxGeometry(w,h,d,1,r):
    new THREE.BoxGeometry(w,h,d),m,x,y,z,a);
  const pin=(m,x,y,z,r,d,n=20)=>part(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),m,x,y,z);
  const ring=(m,x,y,z,r,t)=>part(new THREE.TorusGeometry(r,t,6,28),m,x,y,z);
  function shape(m,points,z,d,r=.4){
    const edge=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    part(new THREE.ExtrudeGeometry(edge,{depth:d-r*2,bevelSize:r,bevelThickness:r,bevelSegments:2}),m,0,0,z+r);
  }
  // Cloth covered board, calfskin spine and folded metal corner guards.
  box(brown,0,0,3.65,244,190,5.9,2.3);
  box(board,0,0,1.43,244,190,1.66,.72);
  box(board,0,0,6.14,244,190,1.64,.72);
  box(teal,0,0,4.1,244.4,190.4,1.26,.55);
  for(const s of [-1,1]){
    box(gold,1,s*91.6,6.99,228,.65,.28,0);
    box(gold,1,s*91.6,.52,228,.65,.28,0);
    box(gold,s*118,0,.52,.65,181,.28,0);
    box(gold,s*118,0,6.99,.65,181,.28,0);
    for(const end of [-1,1]){
      const corners=[[end*122,s*95],[end*90,s*95],[end*90,s*91],[end*117,s*65],[end*122,s*65]];
      shape(gold,corners,0,1.6,.45);shape(gold,corners,6.87,1.5,.38);
      box(brass,end*122,s*80,4.15,1.55,30,7.9,.66);
      box(brass,end*106,s*95,4.15,32,1.55,7.9,.66);
      pin(bright,end*114,s*87,8.4,2.12,.81,12);
    }
  }
  box(band,-108,0,18.5,30,182,35,4.4);
  box(burgundy,-93,0,19,5.4,182,33,2.1);
  box(band,-105,0,34.4,31,180,4,1.9);
  for(const y of [-83,-41,41,83]){
    box(burgundy,-121.6,y,18.8,5.6,7.8,32.7,2.4);
    box(burgundy,-107,y,35,30,7.8,4,1.9);
  }
  for(const x of [-116,-94]){
    for(let j=0;j<35;j++)box(thread,x,j*4.7-80,36.47,.77,2.9,.38,0);
  }
  // Distinct cut edges on the docket packets and staggered card partitions.
  for(let i=0;i<24;i++){
    const z=7.75+i*.93;
    const isDivider=i%8===0;
    const mat=isDivider?partitions[i/8]:sheetColors[(i*3)%5];
    box(mat,9+(rand()-.5)*1.5,(rand()-.5)*2.5,z,209+rand()*2,
      isDivider?173:166+rand()*3,.935,.315,(rand()-.5)*.023);
    if(isDivider){
      const y=57-i/8*55;
      shape(mat,[[108,y+21],[123,y+21],[129,y+15],[129,y-15],[123,y-21],[108,y-21]],z-.48,1.05,.32);
      box(gold,122.5,y,z+.11,12,30,1.42,.62);
      box(sheetColors[4],122.5,y,z+.88,9.5,26,.36,.16);
      for(let j=0;j<i/8+1;j++)box(steel,122.5,y+3.1*(j-i/16),z+1.12,6,1.1,.22,0);
    }
  }
  box(sheetColors[4],9.5,0,30.18,210,166,.95,.34);
  part(new THREE.PlaneGeometry(196,166),previous,16.5,0,30.72);
  // Brass compression bar with two slotted binding posts.
  box(burgundy,-89,0,31.6,15.2,167,2.56,1.2);
  box(brass,-103,0,36.55,15.25,159,2.67,.89);
  box(gold,-103,0,38.05,12.6,155,1.48,.68);
  box(brass,-103,0,38.78,6.5,95,.66,.32);
  for(const y of [-60,60]){
    pin(brass,-103,y,37,11.8,2.96,24);
    pin(gold,-103,y,39,10.25,2.59,24);
    ring(bright,-103,y,40.5,8.71,1);
    pin(steel,-103,y,40.7,6.9,2.2,20);
    pin(bright,-103,y,42,5.4,1.38,24);
    box(burgundy,-103,y,42.73,8.93,1.26,.38,.19,y*.01);
    pin(brass,-103,y,.47,8.1,.89,20);
    ring(gold,-103,y,.47,6,.45);
    for(const k of [-1,1]){
      box(gold,-91,y+k*2,33.66,20,2.65,2,.8);
      box(brass,-99,y+k*2,35.59,4,2.72,5.2,.55);
    }
  }
  for(const [m,pieces] of batches)add(mergeGeometries(pieces),m);

  const fold=new THREE.Group();
  fold.name='Fold of the latest receipt';fold.position.set(-81.5,0,31.84);root.add(fold);
  // Slight camber where the paper leaves the clamp, and a thumb-curled corner.
  const nx=30,ny=24;
  function leaf(d,back){
    const points=[],uv=[],indices=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny;
      const curl=Math.pow(Math.max(0,1-4*(1-u)-3.8*v),2);
      const rise=3.28*Math.sin(u*pi)*Math.exp(-2.1*u)+.35*u*Math.sin(v*pi*3)+9.3*curl;
      points.push(196*u-2.1*curl,166*v-83+u*.76+1.6*curl,rise+d);
      uv.push(u,v);
      if(i<nx&&j<ny){
        const a=i+j*(nx+1),b=a+nx+1;
        if(back)indices.push(a,b,a+1,b,b+1,a+1);
        else indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  add(leaf(.1,false),latest,fold);add(leaf(-.1,true),verso,fold);
  setState(root,false);
  return root;
}
