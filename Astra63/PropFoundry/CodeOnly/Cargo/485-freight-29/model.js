import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.79,.62,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Cooperage yard timber pallet';
  let seed=140851;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pi=Math.PI,tau=pi*2;

  // Twelve boards from a single, individually drawn sheet of rough-sawn timber.
  // Last strip contains twelve end-grain samples from the same logs.
  function makeWood(){
    if(typeof document==='undefined')return null;
    const atlas=document.createElement('canvas'),W=1536,H=184;
    atlas.width=W;atlas.height=H*13;
    const c=atlas.getContext('2d');
    function drawLine(points,colour,width){
      c.beginPath();c.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
      c.strokeStyle=colour;c.lineWidth=width;c.stroke();
    }
    function paintBand(x,w){
      c.save();c.translate(x,0);
      for(let j=0;j<H;j+=2){
        c.fillStyle='rgba(25,91,89,'+(.75+rand()*.24)+')';
        c.fillRect(rand()*6,j,w-5+rand()*9,2.4);
      }
      for(let i=0;i<w*1.3;i++){
        const x=rand()*w,y=rand()*H;
        drawLine([[x,y],[x+rand()*21-10,y+rand()*2-1]],'rgba(241,187,121,'+rand()*.7+')',rand()*2.5);
      }
      c.restore();
    }
    for(let row=0;row<12;row++) {
      c.save();c.translate(0,row*H);c.beginPath();c.rect(0,0,W,H);c.clip();
      const knot=Array.from({length:2+Math.floor(rand()*3)},()=>[110+rand()*1320,18+rand()*149,rand()*.8+.43]);
      c.fillStyle=['#ddaa72','#ca935e','#d4a16d','#d8a063','#d1975c','#b98050','#e1ad73','#b77c4e','#c79262','#bc8353','#c9905d','#d09a68'][row];
      c.fillRect(0,0,W,H);
      const gradient=c.createLinearGradient(0,0,0,H);
      ['rgba(85,44,21,.52)','rgba(255,230,180,.1)','rgba(94,53,32,.08)','rgba(255,234,192,.14)','rgba(109,60,36,.52)'].forEach((v,i)=>gradient.addColorStop([0,.085,.39,.89,1][i],v));
      c.fillStyle=gradient;c.fillRect(0,0,W,H);
      for(let j=-8;j<116;j++) {
        let y=j*1.81+rand()*1.1;
        const path=[];
        for(let x=-4;x<=W+8;x+=6) {
          let d=3.1*Math.sin(x*.011+row+y*.061)+2.3*Math.sin(.016*x+row*10-y*.074)+2*Math.cos(x*.004+y*.076+row)+rand()*.7;
          for(const [u,v,s] of knot){
            const dy=(y-v)/s;
            d+=Math.sign(dy)*s*16*Math.exp(-Math.abs(dy)*.039-(((x-u)/(s*75))**2));
          }
          path.push([x,y+d]);
        }
        drawLine(path,rand()<.55?'rgba(88,38,12,'+(.055+rand()*.29)+')':'rgba(255,238,195,'+(.05+rand()*.37)+')',.5+rand()*2.55);
      }
      for(const [x,y,s] of knot) {
        c.save();c.translate(x,y);c.rotate(rand()*.4-.2);
        for(let i=6;i>0;i--){
          c.beginPath();c.ellipse(0,0,s*i*5,s*i*2.35,0,0,tau);
          c.fillStyle='rgba(90,44,20,.15)';c.fill();c.strokeStyle='rgba(95,42,21,.42)';c.lineWidth=.8+rand();c.stroke();
        }
        c.restore();
      }
      for(const x of [0,W]){
        const sign=x===0?1:-1;
        for(let i=0;i<7;i++) {
          const y=9+rand()*166,l=(22+rand()*rand()*221)*sign;
          const p=[[x,y],[x+.29*l,y+3],[x+.48*l,y+rand()*6-3],[x+.77*l,y+1],[x+l,y-1]];
          drawLine(p,'rgba(99,53,30,.64)',.9+rand()*1.9);
          drawLine(p.map(([x,y])=>[x,y+.95]),'rgba(255,219,155,.44)',.7);
        }
      }
      // Faded livery of the shipping company, dry-brushed over the saw marks.
      if(row<7){paintBand(283,75);paintBand(379,20)}
      for(let i=0;i<1400;i++) {
        const x=rand()*W,y=rand()*H;
        drawLine([[x,y],[x+rand()*46,y+rand()*3-1.5]],rand()<.53?'rgba(97,53,22,.17)':'rgba(254,237,202,.26)',.4+rand()*.95);
      }
      for(let i=0;i<63;i++) {
        const x=rand()*W,y=rand()*H;
        drawLine([[x,y],[x+rand()*6-3,y+rand()*23]],'rgba(95,58,32,.105)',rand()*2+.5);
      }
      c.restore();
    }
    for(let n=0;n<12;n++){
      c.save();c.translate(128*n,H*12);c.beginPath();c.rect(0,0,128,H);c.clip();
      c.fillStyle=['#bd8651','#b27a48','#ca935d'][n%3];c.fillRect(0,0,128,H);
      const x=rand()*172-22,y=15+rand()*148;
      for(let r=5;r<300;r+=2+rand()*4){
        c.beginPath();c.ellipse(x,y,r,r*.63,.23,0,tau);c.strokeStyle=rand()<.64?'rgba(99,52,24,.37)':'rgba(255,231,183,.45)';
        c.lineWidth=.7+rand()*1.8;c.stroke();
      }
      for(let i=0;i<7;i++){
        const x=rand()*128,y=i%2?0:H;
        drawLine([[x,y],[x+rand()*6-3,y*.8+19],[x+rand()*8-4,y*.63+31]],'rgba(95,52,32,.42)',rand()*2);
      }
      c.restore();
    }
    const map=new THREE.CanvasTexture(atlas);map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;return map;
  }
  const wood=new THREE.MeshStandardMaterial({name:'Weathered pine with shipping stripes',map:makeWood(),vertexColors:true,roughness:.81});
  // Keep the cuts and fastening pattern identical in tools without a canvas.
  seed=140851;
  function mat(name,color,metalness,roughness){return new THREE.MeshStandardMaterial({name,color,metalness,roughness})}
  const rust=mat('Oxide halo in timber',0x784529,.03,.88);
  const iron=mat('Hand driven black iron nails',0x42413c,.66,.54);
  const steel=mat('Bright hammered nail heads',0x757a76,.63,.46);
  const green=mat('Patinated painted corner straps',0x245554,.57,.49);
  const bronze=mat('Old bronze coach bolts',0xb1753b,.69,.46);
  function put(g,m,x,y,z,rx=0,ry=0,rz=0){
    const obj=new THREE.Mesh(g,m);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');root.add(obj);return obj;
  }
  // An irregular plan, then a small chamfer on each cut edge. Board length is local X.
  function plank(x,y,z,len,w,h,index,turn=false,tint=1) {
    const r=.002, a=len/2-r,b=w/2-r;
    const s=new THREE.Shape();
    const bevel=()=>.004+rand()*.009;
    const p=bevel(),q=bevel(),u=bevel(),v=bevel();
    s.moveTo(-a+p,-b);s.lineTo(-a,-b+p);
    s.lineTo(-a+.0015*rand(),b-q);s.lineTo(-a+q,b);
    for(const k of [-.62,.15,.61]){
      const dx=rand()*.028+.011,dy=rand()*.005+.001;
      if(len>.56&&rand()<.68){
        s.lineTo(a*k-dx,b);s.lineTo(a*k-dx*.6,b-dy);s.lineTo(a*k+dx*.54,b-dy*.71);s.lineTo(a*k+dx,b);
      }
    }
    s.lineTo(a-u,b);s.lineTo(a,b-u);
    s.lineTo(a,-b+v);s.lineTo(a-v,-b);
    if(len>.56){
      const t=(rand()-.5)*a;
      s.lineTo(t+.052,-b);s.lineTo(t+.02,-b+.005);s.lineTo(t-.022,-b+.008);s.lineTo(t-.035,-b);
    }
    s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:h-2*r,bevelSize:r,bevelThickness:r,bevelSegments:1});
    const pos=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,c=[];
    const src=index<7?index:7+(index-7)%5,cut=rand()*.74;
    for(let i=0;i<pos.count;i++){
      const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i)+r,nx=Math.abs(n.getX(i)),nz=Math.abs(n.getZ(i));
      const end=nx>.85,flat=nz>.76;
      if(end){
        const u=((index+3)%12+.5+Y/w*.94)/12;
        uv.setXY(i,u,1-(12.5+(Z/h-.5)*.93)/13);
      } else {
        const row=flat?src:7+index%5;
        const band=flat?Y/w*.94:(Z/h-.5)*.76;
        const lengthUV=len>.5?.998:.22;
        uv.setXY(i,(len>.5?.001:cut)+(X/len+.5)*lengthUV,1-(row+.5+band)/13);
      }
      const fade=flat||end||Math.abs(n.getY(i))>.95?1:1.17;
      const val=tint*fade*(flat?.76:.71);
      c.push(val,val,val);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    return put(g,wood,x,y+r,z,-pi/2,turn?pi/2:0);
  }
  const beams=[-.526,0,.526],runners=[-.378,0,.378];
  for(let i=0;i<3;i++){
    const z=runners[i];
    plank(0,0,z,1.2,.143,.026,7+i,false,.78);
    plank(beams[i],.12,0,.899,.142,.025,8+i,true,.91);
    for(let j=0;j<3;j++){
      plank(beams[j],.026,z,.138,.133,.094,7+j*3+i,!!(i%2),.72+rand()*.16);
      for(let a of [-1,1])put(new THREE.CylinderGeometry(.006,.0065,.002,8),iron,beams[j]+a*.035,.0011,z-a*.028);
    }
  }
  let z=-.45;
  const widths=[.137,.084,.097,.1,.097,.084,.137],gap=(.9-widths.reduce((x,y)=>x+y,0))/6;
  for(let j=0;j<widths.length;j++){
    const w=widths[j],x=rand()*.005-.0025,center=z+w/2,h=.031+rand()*.002;
    plank(x,.145,center,1.2-rand()*.006,w,h,j);
    const y=.145+h;
    for(let i=0;i<3;i++){
      for(const side of [-1,1]){
        const nx=beams[i]+side*(.011+rand()*.018),nz=center+side*w*(.202+rand()*.08);
        put(new THREE.CylinderGeometry(.009,.0105,.001,10),rust,nx,y+.0001,nz);
        put(new THREE.CylinderGeometry(.0058,.0077,.0023,8),rand()<.26?steel:iron,nx,y+.0011,nz,0,rand()*pi);
      }
    }
    z+=w+gap;
  }
  // Two field repairs: the iron is folded around diagonally opposing skid blocks.
  for(const sign of [-1,1]){
    const plate=(x,z,w,d)=>put(new RoundedBoxGeometry(w,.063,d,1,.0025),green,x*sign,.073,z*sign);
    plate(.54,.447,.123,.006);
    plate(.598,.398,.006,.103);
    for(const x of [.497,.576])put(new THREE.CylinderGeometry(.0075,.009,.006,7),bronze,x*sign,.072,.452*sign,sign*pi/2);
    for(const z of [.368,.426])put(new THREE.CylinderGeometry(.0075,.009,.006,7),bronze,.603*sign,.072,z*sign,0,0,-sign*pi/2);
  }
  return root;
}
