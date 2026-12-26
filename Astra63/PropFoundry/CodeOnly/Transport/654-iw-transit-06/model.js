import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.098,1,.468];

const W=170,H=92, seam=119, pi=Math.PI;
const holder='Detachable luggage counterfoil and cord';

// Plate coordinates in millimetres. Each side of the railway card has its own forme.
function impression(reverse){
  const canvas=document.createElement('canvas'), density=10;
  canvas.width=W*density;canvas.height=H*density;
  const c=canvas.getContext('2d');
  c.scale(density,density);
  let seed=reverse?77171:65421;
  function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  const ink='#143f3b', red='#a32d1f', fade='#a77a43', cream='#f1d899', gold='#b88d49';
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function oval(x,y,rx,ry,fill,stroke=null,width=.3){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function poly(p,color,width=0){
    c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
    else{c.closePath();c.fillStyle=color;c.fill();}
  }
  function line(x,y,a,b,color,width=.3){poly([[x,y],[a,b]],color,width);}
  function type(t,x,y,size,color,maxWidth=108,font='bold'){
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=font+' '+size+'px Georgia, "Times New Roman", serif';
    c.fillText(t,x,y,maxWidth);
  }
  function frame(x,y,w,h,col,t=.55){
    c.lineWidth=t;c.strokeStyle=col;c.strokeRect(x,y,w,h);
  }
  function star(x,y,r,col){
    const pts=[];
    for(let i=0;i<16;i++){
      const a=pi*i/8,d=i%2?r*.38:r;
      pts.push([x+d*Math.cos(a),y+d*Math.sin(a)]);
    }
    poly(pts,col);
  }
  // Engraved leather travelling trunk, including handles, metal corners and ribbing.
  function trunk(x,y,f){
    c.save();c.translate(x,y);c.scale(f,f);
    oval(0,10.8,15,1.2,ink);
    for(let n=0;n<12;n++)line(-17+n*2.45,12.3,-14+n*2.45,12.3,ink,.22);
    poly([[-14,-6],[-9,-10],[13,-10],[16,-7],[16,7],[11,10],[-13,10],[-14,9]],ink);
    rect(-12.9,-6.2,23.5,15.2,cream);
    poly([[-12.5,-6.9],[-9,-9],[13,-9],[10,-6.9]],cream);
    for(let i=0;i<6;i++)line(-12.6,2.2+i*1.05,10,2.2+i*1.05,fade,.24);
    for(let i=0;i<8;i++)line(11.5,-4.4+i*1.85,15,-6.7+i*1.85,cream,.27);
    rect(-13,-1.2,24,1.2,ink);
    for(const a of [-9,5]){
      rect(a,-6.8,2.8,16.2,ink);rect(a+.59,-6.3,.42,15,cream);
      rect(a-.3,-1.7,3.3,2.1,ink);rect(a+.4,-1.3,2,1.25,cream);
      poly([[a,-6.3],[a+3,-9.5],[a+5.8,-9.5],[a+2.8,-6.3]],ink);
    }
    rect(-3.6,-2.2,4.3,4.3,ink);oval(-1.5,.1,.63,.73,cream);
    poly([[-5,-9.2],[-4,-12.2],[2.8,-12.2],[3.5,-9.3]],ink,1.2);
    for(const a of [-12,9])for(const b of [-5,8])oval(a,b,1.2,1.2,ink);
    c.restore();
  }
  // Fibre stock, oxidised perimeter and a lightly mottled background security tint.
  const tint=c.createLinearGradient(0,0,0,H);
  tint.addColorStop(0,'#c1985b');tint.addColorStop(.055,'#e0be80');tint.addColorStop(.64,'#efd49b');
  tint.addColorStop(.92,'#dfb97b');tint.addColorStop(1,'#c18e54');
  rect(0,0,W,H,tint);
  for(let i=0;i<460;i++){
    c.globalAlpha=.014+random()*.039;
    oval(W*random(),H*random(),random()*6,random()*3,i%2?'#795021':'#fff0c8');
  }
  c.globalAlpha=1;
  for(let n=0;n<2;n++){
    frame(3.1+n*1.45,3.1+n*1.45,112.8-n*2.9,85.8-n*2.9,ink,n?.32:1.05);
  }
  if(!reverse){
    c.save();c.globalAlpha=.16;
    for(let row=0;row<29;row++){
      const p=[];
      for(let i=0;i<=217;i++)p.push([5+i*.5,41+row*1.25+Math.cos(i*.29+row*.45)*1.8]);
      poly(p,fade,.18);
    }
    c.restore();
    rect(5.7,5.6,107.6,14.5,ink);
    type('PORT UNION RAILWAY',59.5,13.4,8.1,cream,87);
    for(const x of [11.6,107.4])star(x,12.8,3.35,cream);
    line(6,21.3,113,21.3,ink,.48);
    type('LEFT LUGGAGE',59.5,30.4,13.75,ink,104);
    type('C L A I M   C H E C K',59.5,40.2,4.23,ink,49);
    for(const x of [6,86]){
      line(x,39.7,x+27,39.7,ink,.48);
      line(x,40.6,x+27,40.6,ink,.19);
    }
    oval(27,59.5,18.8,15.9,null,ink,.61);oval(27,59.5,19.9,17,null,ink,.3);
    trunk(27,59.3,.88);
    type('Nº',52.7,52.8,6.8,red,10,'italic bold');
    type('2847',84,54.3,20.5,red,52);
    line(49,64.4,111,64.4,red,.49);
    c.save();c.translate(77.1,70.8);c.rotate(-.074);
    c.globalAlpha=.81;
    frame(-23,-4.35,46,8.7,red,.47);
    type('18  MAY  1907',0,.55,5.74,red,41);
    c.restore();
    rect(5.75,78,107.5,8.4,ink);
    type('E A S T   Q U A Y    •    S T A T I O N',59.5,82.7,4.35,cream,99);
  }else{
    type('PORT UNION RAILWAY',59.5,14,7.5,ink,96);
    line(8,20,111,20,ink,.82);line(8,21.2,111,21.2,ink,.27);
    type('Left Luggage Office',59.5,30,9.1,red,90,'italic bold');
    type('EAST QUAY STATION',59.5,39,5.45,ink);
    type('Present this check to the attendant',59.5,50.5,5.7,ink,92,'normal');
    type('when collecting the article deposited.',59.5,58.2,5.7,ink,98,'normal');
    line(20,65,99,65,ink,.36);
    type('No. 2847',59.5,76.5,10.3,red);
    for(const x of [24,95])star(x,75,3,ink);
  }
  // Matching stock number on the string-fastened baggage half.
  poly([[121,2.6],[152.5,2.6],[167.4,17.5],[167.4,74.5],[152.5,89.4],[121,89.4]],ink);
  poly([[122.5,4.1],[152,4.1],[165.9,18],[165.9,74],[152,87.9],[122.5,87.9],[122.5,4.1]],cream,.34);
  for(let j=0;j<3;j++)oval(157,46,7.6+j*1.94,7.6+j*1.94,null,cream,j===0?.64:.27);
  for(const y of [23,69])star(156,y,2.91,cream);
  c.save();c.translate(135,46);c.rotate(-pi/2);
  type(reverse?'EAST QUAY':'BAGGAGE',0,-7.2,5.5,cream,58);
  rect(-36,-3.8,72,16.1,cream);
  type('Nº  2847',0,5.35,13.4,red,60);
  for(const x of [-32,32])star(x,-7.85,1.98,cream);
  c.restore();
  // Small broken fibres on the stock obscure the ink in places.
  for(let i=0;i<10300;i++){
    const x=random()*W,y=random()*H;
    c.globalAlpha=random()*.23;
    line(x,y,x+random()*.77,y+(random()-.5)*.38,i%3?'#f6e1b2':'#563419',.035+random()*.12);
  }
  for(let n=0;n<420;n++){
    const x=random()*W,y=random()**2*H;
    c.globalAlpha=random()*.29;
    oval(x,y,random()*.31,random()*.19,'#79502a');
  }
  c.globalAlpha=1;
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}

// The station clerk retains the perforated half attached to the trunk.
export function setState(root,active){
  const g=root.getObjectByName(holder);
  g.position.x=active?14:0;g.position.z=active?6:0;
  g.rotation.y=active?-.185:0;
}

export function createProp(){
  const out=new THREE.Group(), ticket=new THREE.Group(),tag=new THREE.Group();
  out.name='Port Union railway left luggage claim check';
  ticket.name='Passenger receipt';tag.name=holder;
  const material=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const top=material('Two colour letterpress on manila stock',0xc5c4ba,.83,0,impression(false));
  const back=material('Collection terms on reverse',0xe7dbbf,.84,0,impression(true));
  const pulp=material('Exposed kraft fibres',0x996339,.91);
  const yellow=material('Rolled brass eyelet',0xcc974b,.285,.74);
  const brown=material('Oxidized brass bore',0x674127,.44,.7);
  const string=material('Madder red cotton tie',0x9c3827,.76);
  const cord=material('Faded carmine twist',0xc4613b,.68);
  const binding=material('Waxed flax whipping',0xb79051,.73);
  const V=THREE.Vector3;
  function attach(obj,m,g){
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;obj.add(mesh);
  }
  const thick=1.05;
  function height(x,z){
    const s=Math.min(1,Math.max(0,(x-120)/29));
    return 2.24*s*s*(3-2*s)+3.85*Math.max(0,1-x/26)**2+
      .76*((z-46)/46)**2+1.2*Math.max(0,(z-77)/15)**2*Math.max(0,(x-115)/55);
  }
  // Grid rows meet at the punched holes. This keeps the printed faces continuous
  // across the curl, with real cut edges instead of an alpha mask.
  const rows=new Set([0,1,2,3,4,6,8,12,16,76,80,84,86,88,89,90,91,92]);
  for(let n=0;n<17;n++){
    const y=6+n*5;
    for(const v of [-1.46,-1.1,1.1,1.46])rows.add(y+v);
  }
  for(let n=0;n<=16;n++)rows.add(46-3.9*Math.cos(n*pi/16));
  const zs=Array.from(rows).sort((a,b)=>a-b);
  function geometry(vertices,uvs,ids){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    g.setIndex(ids);g.computeVertexNormals();
    return g;
  }
  function stationCard(obj,stub){
    const base=[],face=[],frontUV=[],backUV=[],ids=[],wall=[],wallUV=[],sides=[];
    const origin=stub?seam:0;
    function vertex(x,y,z){return [x-origin,y,z-46];}
    function edge(a,b){
      if(a===b)return;
      const i=wall.length/3;
      for(const k of [a,b])wall.push(...base.slice(k*3,k*3+3),...face.slice(k*3,k*3+3));
      wallUV.push(0,0,0,1,1,0,1,1);
      sides.push(i,i+2,i+1,i+2,i+3,i+1);
    }
    // Emit each band as a strip, split at the circular punch where the tie passes.
    const spans=stub?[10,3]:[17];
    for(let part=0;part<spans.length;part++){
      const count=spans[part];
      const stride=count+1;
      for(let r=0;r<zs.length;r++){
        const z=zs[r],end=Math.min(z,H-z),notch=Math.max(0,3.1-end);
        const slit=Math.abs(z-6-5*Math.round((z-6)/5));
        const d=Math.max(notch,Math.min(.62,Math.max(0,1.45-slit)*1.8))+.047;
        const right=W-Math.max(0,16-end);
        const radius=Math.sqrt(Math.max(0,3.9**2-(z-46)**2));
        const side=Math.min(right-2,157);
        let x1=Math.max(0,2-end),x2=seam-d;
        if(stub){x1=part===0?seam+d:side+radius;x2=part===0?side-radius:right;}
        const first=base.length/3;
        for(let j=0;j<=count;j++){
          const x=THREE.MathUtils.lerp(x1,x2,j/count),y=height(x,z);
          const i=base.length/3;
          base.push(...vertex(x,y,z));face.push(...vertex(x,y+thick,z));
          frontUV.push(x/W,1-z/H);backUV.push(x/W,z/H);
          if(r&&j)ids.push(i-stride-1,i-1,i,i-stride-1,i,i-stride);
          if(!r&&j)edge(i,i-1);
          if(r===zs.length-1&&j)edge(i-1,i);
        }
        if(!r)continue;
        const punch=Math.abs((z+zs[r-1])/2-46)<3.89999;
        if(!stub||part===0||punch)edge(first-stride,first);
        if(!stub||part===1||punch)edge(first+count,first+count-stride);
      }
    }
    attach(obj,top,geometry(face,frontUV,ids));
    attach(obj,back,geometry(base,backUV,ids.slice().reverse()));
    attach(obj,pulp,geometry(wall,wallUV,sides));
  }
  stationCard(ticket,false);stationCard(tag,true);
  function ferrule(m,profile){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),40);
    g.translate(157-seam,0,0);attach(tag,m,g);
  }
  ferrule(brown,[[3.23,3.8],[3.23,1.55],[4.2,1.55],[4.2,3.8]]);
  ferrule(yellow,[[3.23,1.66],[3.65,1.4],[5.96,1.43],[6.32,1.79],[6.32,2.08],[5.78,2.4],
    [3.91,2.4],[3.91,3.19],[6,3.19],[6.55,3.58],[6.27,4.1],[5.69,4.28],[4.08,4.28],[3.23,3.82]]);
  // Closed double-ply loop: return strand runs beneath the raised corner and up the bore.
  const pts=[[157,2.8,46],[157.3,5.8,46],[161,6.4,46],[169,6,46],[176,4.3,46],
    [183,3.1,42],[190,1.35,35],[201,1.25,32],[209,1.22,38],[209,1.22,51],
    [203,1.22,61],[193,1.22,62],[183,1.24,56],[177,1.68,48],[172,1.25,46],
    [162,1.13,46],[158,1.14,46]];
  const loop=new THREE.CatmullRomCurve3(pts.map(([x,y,z])=>new V(x-seam,y,z-46)),true);
  const count=376,frames=loop.computeFrenetFrames(count,true);
  for(let k=0;k<2;k++){
    const strand=[];
    for(let i=0;i<count;i++){
      const t=i/count,theta=t*2*pi*43+pi*k;
      strand.push(loop.getPointAt(t).addScaledVector(frames.normals[i],.366*Math.cos(theta))
        .addScaledVector(frames.binormals[i],.366*Math.sin(theta)));
    }
    const twist=new THREE.CatmullRomCurve3(strand,true);
    attach(tag,k?string:cord,new THREE.TubeGeometry(twist,count,.568,7,true));
  }
  const turns=[];
  for(let i=0;i<7;i++){
    const g=new THREE.TorusGeometry(1.91,.48,7,18).rotateY(pi/2);
    turns.push(g.translate(52.6+i*.86,3.19-.044*i,.09));
  }
  attach(tag,binding,mergeGeometries(turns));
  // Keep the counterfoil's local pivot on the tear line for interaction.
  const cards=new THREE.Group();cards.name='Printed card and cord in millimetres';
  cards.add(ticket,tag);ticket.position.x=-seam;
  cards.position.x=(seam-105.5)*.001;cards.scale.setScalar(.001);
  out.add(cards);
  setState(out,false);
  return out;
}
