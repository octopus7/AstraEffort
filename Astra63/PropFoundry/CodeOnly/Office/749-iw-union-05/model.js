import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.56,.57,1];
const pi=Math.PI,tau=2*pi;

// Tin dues chest, laid out in mm. The cover rotates about the transverse
// pintle. Turning the ward retracts its latch before the cover can be raised.
export function setState(root,active){
  root.getObjectByName('Hinged collection lid').rotation.x=active?-1.73:0;
  root.getObjectByName('Lock cam').rotation.z=active?-pi/2:0;
}

function paint(w,h,draw){
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;map.wrapS=map.wrapT=THREE.RepeatWrapping;return map;
}
function grain(c,w,h) {
  const data=c.createImageData(w,h);
  for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x*tau/w,b=y*tau/h;
    const v=18*b+2*Math.cos(3*b+a)+.5*Math.sin(11*b-2*a);
    const k=219+14*Math.cos(v)+7*Math.sin(7*b+2*a)-25*(.5+.5*Math.cos(3*v+3*a))**8+4*Math.cos(x*69+y*13);
    data.data[j++]=k+13;data.data[j++]=k;data.data[j++]=k-6;data.data[j++]=255;
  }
  c.putImageData(data,0,0);
}
// Gilt lettering and a two-colour clasped-hands device, painted as an
// integral trade-union crest on the pressed front panel.
function crest(c,w,h){
  const cream='#f8dda0', gild='#ce9a4e', ink='#132f34', red='#a53c29';
  c.translate(w/2,h/2);
  const v=c.createLinearGradient(0,-h/2,0,h/2);
  v.addColorStop(0,'#245652');v.addColorStop(.56,'#194445');v.addColorStop(1,'#113237');
  c.fillStyle=v;c.fillRect(-w/2,-h/2,w,h);
  function ellipse(rx,ry,fill,line,width){
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  }
  function path(d,fill,line,width=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  }
  function typeArc(text,radius,step,y,size,reverse=false){
    c.fillStyle=cream;c.font='bold '+size+'px Georgia,"Times New Roman",serif';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<text.length;i++) {
      const theta=(i-(text.length-1)*.5)*step;
      c.save();c.translate(Math.sin(theta)*radius,y+(reverse?-1:1)*(1-Math.cos(theta))*radius);
      c.rotate(reverse?-theta:theta);c.fillText(text[i],0,0);c.restore();
    }
  }
  ellipse(496,356,null,gild,5);ellipse(478,334,ink,gild,8);
  ellipse(459,316,null,cream,2);
  ellipse(323,150,red,gild,8);
  ellipse(306,134,null,cream,2.7);
  typeArc('UNION DUES',637,.105,-231,87);
  typeArc('DOCK WORKERS',694,.083,227,57,true);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.translate(397,0);
    c.beginPath();
    for(let i=0;i<10;i++){
      const t=pi*i/5,r=i%2?18:41;c.lineTo(Math.sin(t)*r,-Math.cos(t)*r);
    }
    c.closePath();c.fillStyle=gild;c.fill();
    c.beginPath();c.arc(0,0,58,0,tau);c.lineWidth=3;c.strokeStyle=gild;c.stroke();
    c.restore();
  }
  // Sleeves, turned cuffs, overlapping fingers, thumbs and knuckles.
  path('M-277 -30 L-170 -88 L-120 28 L-212 82 Q-260 62 -277 -30Z',ink,cream,5);
  path('M277 -30 L170 -88 L120 28 L212 82 Q260 62 277 -30Z',ink,cream,5);
  path('M-162 -82 L-126 -94 L-79 24 L-116 41 Z M162 -82 L126 -94 L79 24 L116 41 Z',cream,ink,6);
  path('M-122 -75 L-49 -83 Q-26 -89 -8 -74 L101 5 Q119 22 95 34 L82 34 Q88 58 60 60 Q60 82 32 79 Q27 96 9 92 L-89 26 Z',cream,ink,7);
  path('M122 -74 L53 -92 Q26 -101 5 -84 L-42 -51 Q-56 -38 -42 -26 Q-24 -14 10 -41 L35 -38 L91 10Z','#edbd79',ink,7);
  path('M81 34 L43 6 M60 60 L21 28 M32 79 L3 54 M-83 -55 Q-65 -62 -50 -58',null,ink,5);
  for(let j=0;j<4;j++){
    c.save();c.translate(-90+j*23,11+j*14);c.rotate(.58);
    path('M-12 0 Q-12 -19 3 -16 Q13 -15 13 -2 L13 19 Q13 31 0 31 Q-12 30 -12 19Z','#efbe77',ink,5);
    c.restore();
  }
  for(const x of [-213,213]){c.beginPath();c.arc(x,9,9,0,tau);c.fillStyle=gild;c.fill()}
  // Scattered chips from repeated handling, in the base enamel colour.
  for(let i=0;i<1170;i++){
    c.fillStyle=i%3?'#14393970':'#ffdfa229';
    c.fillRect(491*Math.sin(i*12.519),354*Math.cos(i*55.713),1+(i%4),1+(i%3));
  }
}

export function createProp(){
  const root=new THREE.Group();root.scale.setScalar(.001);root.name='Dock workers union dues chest';
  const parts=new Map();
  function assembly(name,x,y,z,parent=root){
    const o=new THREE.Group();o.name=name;o.position.set(x,y,z);parent.add(o);parts.set(o,new Map());return o;
  }
  const body=assembly('Riveted collection chest',0,0,0);
  const lid=assembly('Hinged collection lid',0,222,-111);
  const lock=assembly('Lock cam',0,197,116);
  const money=assembly('Dues envelopes and coin stacks',0,0,0);
  function mat(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  }
  const woodMap=paint(512,256,grain);
  const oak=mat('Honey oak liner and rub rails','#b76b3d',.02,.41,woodMap);
  const walnut=mat('Fumed oak end grain','#794427',.02,.45,woodMap);
  const green=mat('Forest green stoved enamel','#184444',.22,.36);
  const light=mat('Rubbed green pressed bands','#306561',.3,.35);
  const black=mat('Blackened steel seam','#18292e',.36,.43);
  const leather=mat('Oxide red leather grips','#8f3624',.03,.48);
  const bronze=mat('Oxidised brass fittings','#95562b',.68,.41);
  const gold=mat('Buffed brass hardware','#da9f50',.74,.29);
  const gilt=mat('Bright polished brass edges','#f3c177',.76,.26);
  const metal=mat('Bright nickel fasteners','#adbcbb',.68,.3);
  const painted=mat('Signwritten dock workers badge','#ffffff',.11,.43,paint(1024,768,crest));
  const paper=mat('Linen pay envelopes','#ecce95',0,.68);
  const copper=mat('Copper dues pennies','#bb6435',.64,.36);
  function add(parent,g,m,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    const uv=g.attributes.uv,p=g.attributes.position;
    if(m===oak||m===walnut){
      for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getZ(i)+x)/192,(p.getY(i)*.9+p.getZ(i)*.3+y)/91);
    }
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));
    g.translate(x,y,z);
    const normal=g.attributes.normal,colors=[];
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),d=p.getZ(i);
      const worn=Math.sin(a*.176+b*.59+d*.12)*.022+Math.cos(b*.13+d*.273)*.019+normal.getY(i)*.043;
      colors.push(.985+worn,.98+worn,.975+worn);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const bin=parts.get(parent);if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g);
  }
  function box(part,x,y,z,w,h,d,r,m,ax=0,ay=0,az=0){
    add(part,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,ax,ay,az);
  }
  function disc(part,x,y,z,r,d,m,axis='z',segments=20){
    add(part,new THREE.CylinderGeometry(r,r,d,segments),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function rivet(part,x,y,z,axis='z',r=3.6,m=gilt){
    const g=new THREE.SphereGeometry(r,9,5);g.scale(1,1,.47);
    add(part,g,m,x,y,z,axis==='y'?pi/2:0,axis==='x'?pi/2:0);
  }
  function face(part,pts,x,y,z,d,b,m,ax=0,ay=0,az=0){
    const path=new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(u,v)));
    add(part,new THREE.ExtrudeGeometry(path,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,bevelEnabled:b>0}),m,x,y,z,ax,ay,az);
  }
  function trim(part,x,y,z,w,h,t,r,m){
    const path=new THREE.Shape(),a=w/2,b=h/2;
    path.moveTo(a-r,b);path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r);
    path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b);
    path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r);
    path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b);
    const inner=new THREE.Path(),v=a-t,u=b-t;
    inner.moveTo(v-r,u);inner.quadraticCurveTo(v,u,v,u-r);inner.lineTo(v,-u+r);
    inner.quadraticCurveTo(v,-u,v-r,-u);inner.lineTo(-v+r,-u);
    inner.quadraticCurveTo(-v,-u,-v,-u+r);inner.lineTo(-v,u-r);inner.quadraticCurveTo(-v,u,-v+r,u);inner.closePath();
    path.holes.push(inner);
    add(part,new THREE.ExtrudeGeometry(path,{depth:1.32,bevelSize:.36,bevelThickness:.36,bevelSegments:1,curveSegments:3}),m,x,y,z);
  }
  function aperture(outerW,outerD,openingW,openingD,height,x,y,z,m,b){
    const a=outerW/2, d=outerD/2;
    const shape=new THREE.Shape();
    const r=Math.min(7,d*.47);
    shape.moveTo(-a+r,-d);shape.lineTo(a-r,-d);shape.quadraticCurveTo(a,-d,a,-d+r);
    shape.lineTo(a,d-r);shape.quadraticCurveTo(a,d,a-r,d);
    shape.lineTo(-a+r,d);shape.quadraticCurveTo(-a,d,-a,d-r);
    shape.lineTo(-a,-d+r);shape.quadraticCurveTo(-a,-d,-a+r,-d);
    const slot=new THREE.Path(),sr=openingD/2,sw=openingW/2-sr;
    slot.moveTo(-sw,sr);slot.lineTo(sw,sr);slot.absarc(sw,0,sr,pi/2,-pi/2,true);
    slot.lineTo(-sw,-sr);slot.absarc(-sw,0,sr,-pi/2,-pi*1.5,true);
    shape.holes.push(slot);
    add(lid,new THREE.ExtrudeGeometry(shape,{depth:height,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:5}),m,x,y,z,-pi/2);
  }
  // Hollow riveted box, lined in wood. No dummy solid behind the deposit slot.
  box(body,0,15,0,348,18,214,5,black);
  box(body,0,24,0,356,14,220,4,oak);
  box(body,0,31,0,351,6,217,1.7,bronze);
  box(body,0,35,0,345,7,210,2,light);
  box(body,0,39,0,324,9,190,2,walnut);
  for(const s of [-1,1]){
    box(body,s*168,125,0,10,185,209,2.4,green);
    box(body,s*160.6,124,0,5,178,193,1.2,oak);
    box(body,0,125,s*100.5,333,185,10,2.1,green);
    box(body,0,123,s*93.1,317,175,5,1.3,oak);
    box(body,0,212,s*104,344,9,6,2,light);
    box(body,s*171.2,212,0,6,9,202,2,light);
    for(const v of [-1,1]){
      const x=s*155,z=v*94;
      disc(body,x,5,z,13,10,black,'y',16);
      disc(body,x,9,z,14,5,bronze,'y',16);
      // Folded brass corner guards and domed rivets continue around the sides.
      box(body,s*160,124,105.2*v,24,181,4,1.6,bronze);
      box(body,s*173,124,92.5*v,4,181,25,1.6,bronze);
      box(body,s*170.8,124,103.8*v,8,182,7,2.9,gold);
      for(const y of [47,124,201]){
        rivet(body,s*157,y,v*107.5,'z');
        rivet(body,s*175.2,y,v*88,'x');
      }
      box(body,s*159.6,32.3,v*106.91,34,16,5.4,1.5,gold);
      box(body,s*174.32,32.3,v*91,5.4,16,35,1.5,gold);
    }
  }
  // Pressed front with coloured union crest, rear with raised rolled beads.
  box(body,0,111,105.86,279,146,4,2,light);
  box(body,0,111,107.43,266,136,4,1.86,green);
  trim(body,0,111,109.15,257,129,2.15,12,gold);
  const badge=new THREE.CircleGeometry(1,72);badge.scale(83.9,62,1);
  add(body,badge,painted,0,110,109.8);
  for(const s of [-1,1]){
    box(body,100*s,110,109.91,24,2,1.5,.7,gold);
    box(body,100*s,110,110.22,8,8,2.34,.9,gilt,0,0,pi/4);
    for(const y of [59,163])rivet(body,112*s,y,109.9,'z',3.35,bronze);
    box(body,0,119+52*s,-105.75,255,8,5,2.46,light);
  }
  // Swinging carry bails. Each is built around its own pair of pivots.
  for(const s of [-1,1]){
    const handle=assembly(s>0?'Right ring handle':'Left ring handle',s*185,147,0);
    for(const v of [-1,1]){
      disc(body,s*174.1,147,v*47,15.2,5,bronze,'x',24);
      disc(body,s*177.6,147,v*47,12.2,5.3,gold,'x',24);
      box(body,s*183,147,v*47,11,16,14,4,bronze);
      disc(body,s*185,147,v*47,5,22,gilt,'z',14);
      rivet(body,s*190,147,v*47,'x',4,gold);
    }
    const points=[[0,0,-49],[s*3,-23,-49],[s*4,-43,-41],[s*5,-48,-29],[s*5,-48,29],[s*4,-43,41],[s*3,-23,49],[0,0,49]];
    add(handle,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),32,4.36,9),gold,0,0,0);
    disc(handle,5*s,-48,0,7.5,58,leather,'z',18);
    for(const v of [-1,1])disc(handle,5*s,-48,29*v,8,4,bronze,'z',18);
  }
  // Separate lid with a through slot. The guide tapers into a dark anti-fishing throat.
  aperture(348,214,154,33,6,0,-5,111,black,1.12);
  aperture(355,221,154,34,16,0,1,111,green,2.55);
  aperture(330,195,154,34,4,0,18.6,111,light,1.64);
  aperture(318,183,154,34,2,0,22.2,111,green,.85);
  aperture(201,55,144,25,3,0,24.7,111,bronze,1.23);
  aperture(193,47,141,23,3,0,28.3,111,gold,1.06);
  aperture(157,32,138,21,2,0,31.5,111,gilt,.72);
  aperture(145,27,131,17,49,0,-16,111,black,.58);
  aperture(166,45,134,20,11,0,-17,111,black,1.12);
  for(const s of [-1,1]){
    rivet(lid,s*86,32.16,111,'y',4,bronze);
    for(const v of [-1,1]){
      box(lid,s*154,11,111+v*111,44,17,4,1.6,bronze);
      box(lid,s*177.3,11,111+v*89.3,4,17,42,1.6,bronze);
      box(lid,s*157.9,20,111+v*100.7,39,3.6,20,1.7,gold);
      box(lid,s*166.68,20,111+v*86.6,21,3.6,47,1.7,gold);
      rivet(lid,s*167.1,22.44,111+v*99.3,'y');
      rivet(lid,s*142,10.9,111+v*113.21,'z');
      rivet(lid,s*179.6,10.9,111+v*76,'x');
    }
    box(lid,0,25.24,111+s*79,281,1.65,2,.74,gold);
    box(lid,s*141,25.24,111,2,1.65,158,.74,gold);
    // Alternating hinge knuckles on the fixed back and the lid.
    box(body,s*102,200,-107,50,39,4,1.8,bronze);
    box(lid,s*102,10,-1,50,16,4,1.45,gold);
    disc(body,s*102,222,-111,4.2,58,black,'x',14);
    for(let k=-2;k<=2;k++){
      if(k%2)disc(lid,s*102+k*10,0,0,6.25,9.7,gold,'x',16);
      else disc(body,s*102+k*10,222,-111,6.25,9.7,bronze,'x',16);
    }
    for(const j of [-1,1])rivet(body,s*102+j*15,191,-109.3,'z');
  }
  // Escutcheon, lock cylinder, keyway and latch tongue.
  face(body,[[-23,15],[-13,19],[13,19],[23,15],[23,-12],[13,-22],[-13,-22],[-23,-12]],0,196,107.88,6,1.26,bronze);
  disc(body,0,197,114,16.7,3.4,gold,'z',36);
  disc(body,0,197,115.8,11.8,2.8,black,'z',32);
  disc(body,0,197,117.2,10.62,1.6,gilt,'z',28);
  disc(lock,0,3,2.26,3.88,1.55,black,'z',18);
  face(lock,[[-1.33,2],[1.33,2],[3,-6.4],[-3,-6.4]],0,0,2.47,.46,.14,black);
  disc(lock,0,0,-21,5.4,22,bronze,'z',16);
  box(lock,0,9.6,-32,7,21,6,1.32,gold);
  box(lid,0,-9.8,191.1,19,9,3,1,bronze);
  for(const s of [-1,1])rivet(body,s*18.6,196,114.59,'z',2.54,gilt);
  box(lid,0,8,222.9,46,15.6,5,1.57,gold);
  for(const s of [-1,1])rivet(lid,s*16,8,225.6,'z',2.48,bronze);
  // Inside: a lift-out wooden tray holds a handful of neatly bundled receipts
  // and stacks of punched pennies beside the clear drop channel.
  box(money,0,87,-1,306,8,174,2,oak);
  box(money,5,113,0,5,46,174,1.5,walnut);
  for(const s of [-1,1]){
    box(body,s*150,76.5,0,19,14,155,1.9,oak);
    box(money,0,106,s*84,305,34,5,1.33,walnut);
    box(money,s*151,106,0,5,34,166,1.33,walnut);
  }
  for(let i=0;i<6;i++)box(money,-72+i%3,94+i*5.1,2-i%2*4,117,5,134,1.24,paper,0,.04*Math.sin(i));
  box(money,-70,122,0,19,1.1,134,.42,leather);
  for(let j=0;j<5;j++){
    const x=29+(j%3)*45,z=j<3?-41:33;
    for(let i=0;i<5+j;i++){
      disc(money,x,92.55+3.22*i,z,16.2,3.12,(j+i)%3?copper:metal,'y',20);
    }
    disc(money,x,91.5+(5+j)*3.22,z,13.1,.65,gold,'y',18);
  }
  for(const [parent,mats] of parts)for(const [m,geo] of mats){
    const mesh=new THREE.Mesh(mergeGeometries(geo),m);mesh.name=m.name;parent.add(mesh);
  }
  setState(root,false);
  return root;
}
