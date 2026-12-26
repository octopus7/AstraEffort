import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.215,1.42,1];

const railX=i=>(Math.floor(i/5)-2.5)*39.2+(i%5-2)*6.74;
const pins=[
  ['Vermilion rear counter',-1,13,18],
  ['Vermilion lead counter',-1,16,21],
  ['Jade rear counter',1,6,10],
  ['Jade lead counter',1,9,13]
];

// Move the two pairs of scoring pegs along the outgoing rows of the same board.
export function setState(root,active){
  for(const [name,,normal,advanced] of pins){
    const pin=root.getObjectByName(name);
    if(pin)pin.position.x=railX(active?advanced:normal)*.001;
  }
}

function inkwork(){
  if(typeof document==='undefined')return {};
  const make=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  };
  const texture=g=>{
    const t=new THREE.CanvasTexture(g.canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  };
  const w=480,h=680,g=make(w*5,h),pi=Math.PI;
  const navy='#172e37',red='#ae3028',gold='#c69343',paper='#fff2d0';
  let seed=9987;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function border(inset,radius,color,weight){
    g.strokeStyle=color;g.lineWidth=weight;
    g.beginPath();g.roundRect(inset,inset,w-2*inset,h-2*inset,radius);g.stroke();
  }
  function pip(x,y,size,suit,color,flip=false){
    g.save();g.translate(x,y);if(flip)g.rotate(pi);g.scale(size,size);
    g.fillStyle=color;g.beginPath();
    if(suit===0){
      g.moveTo(0,.47);g.bezierCurveTo(-.16,.29,-.52,.04,-.49,-.231);
      g.bezierCurveTo(-.459,-.511,-.14,-.54,0,-.276);
      g.bezierCurveTo(.14,-.54,.459,-.511,.49,-.231);g.bezierCurveTo(.52,.04,.16,.29,0,.47);
    }else if(suit===1){
      for(const [px,py] of [[0,-.245],[-.223,.067],[.223,.067]]){
        g.moveTo(px+.252,py);g.arc(px,py,.252,0,2*pi);
      }
      g.fill();g.beginPath();
      g.moveTo(0,-.176);g.quadraticCurveTo(-.019,.39,-.179,.479);
      g.lineTo(.179,.479);g.quadraticCurveTo(.019,.39,0,-.176);
    }else if(suit===2){
      g.moveTo(0,-.567);g.lineTo(.411,0);g.lineTo(0,.567);g.lineTo(-.411,0);
    }else{
      g.moveTo(0,-.54);g.bezierCurveTo(-.102,-.389,-.493,-.163,-.493,.079);
      g.bezierCurveTo(-.493,.372,-.19,.433,-.043,.218);
      g.quadraticCurveTo(-.069,.431,-.204,.502);g.lineTo(.204,.502);
      g.quadraticCurveTo(.069,.431,.043,.218);
      g.bezierCurveTo(.19,.433,.493,.372,.493,.079);
      g.bezierCurveTo(.493,-.163,.102,-.389,0,-.54);
    }
    g.closePath();g.fill();g.restore();
  }
  function anchor(x,y,size,color){
    g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';
    g.strokeStyle=color;g.lineWidth=6;g.beginPath();g.arc(0,-30,6,0,2*pi);
    g.moveTo(0,-24);g.lineTo(0,29);g.moveTo(-19,-13);g.lineTo(19,-13);
    g.moveTo(-32,4);g.quadraticCurveTo(-25,26,0,29);g.quadraticCurveTo(25,26,32,4);
    g.stroke();
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(35*s,-6);g.lineTo(18*s,7);g.lineTo(37*s,12);
      g.fillStyle=color;g.fill();
    }
    g.restore();
  }
  function gildedRing(cx,cy,r,n){
    g.save();g.translate(cx,cy);
    for(let j=0;j<n;j++){
      g.rotate(2*pi/n);g.fillStyle=gold;g.beginPath();
      g.ellipse(0,-r,2.8,6,.32,0,2*pi);g.fill();
    }
    g.restore();
  }
  // Hand-engraved nautical pack. Four conventional indexed faces and one back.
  for(let i=0;i<5;i++){
    g.save();g.translate(w*i,0);
    g.fillStyle=paper;g.fillRect(0,0,w,h);
    if(i<4){
      const color=i===0||i===2?red:navy;
      border(4,24,'#916948',7);
      border(17,22,'#b29159',2.5);
      for(const turn of [false,true]){
        g.save();
        if(turn){g.translate(w,h);g.rotate(pi)}
        g.font='bold 85px Georgia, serif';g.textAlign='center';g.fillStyle=color;
        g.fillText(['5','8','4','A'][i],55,94);
        pip(55,136,55,i,color);g.restore();
      }
      if(i!==3){
        for(const dx of [-1,1])for(const dy of (i===1?[-1,0,1]:[-1,1])){
          pip(240+dx*94,340+dy*185,102,i,color,dy>0);
        }
        if(i===0)pip(240,340,104,i,color);
        if(i===1)for(const dy of [-1,1])pip(240,340+dy*95,91,i,color,dy>0);
      }else{
        gildedRing(240,340,168,68);
        pip(240,339,291,3,gold);pip(240,339,271,3,navy);
        anchor(240,336,1.61,paper);
        for(const s of [-1,1]){
          g.strokeStyle=gold;g.lineWidth=3;g.beginPath();
          g.moveTo(129,340+s*185);g.quadraticCurveTo(240,340+s*222,351,340+s*185);g.stroke();
          for(const dx of [-1,0,1])pip(240+dx*31,340+s*231,dx?13:22,2,navy);
        }
      }
    }else{
      g.fillStyle='#9d342c';g.beginPath();g.roundRect(21,21,w-42,h-42,24);g.fill();
      g.save();g.clip();g.strokeStyle='#cb7151';g.lineWidth=2;
      for(let y=-25;y<h+50;y+=46){
        for(let x=0;x<w+40;x+=46){
          g.beginPath();g.moveTo(x,y-23);g.lineTo(x+23,y);g.lineTo(x,y+23);g.lineTo(x-23,y);g.closePath();g.stroke();
          g.fillStyle='#f0c682';g.beginPath();g.arc(x,y,3,0,pi*2);g.fill();
        }
      }
      g.restore();border(29,23,navy,8);border(38,19,paper,4);border(48,14,gold,3);
      for(const side of [-1,1]){
        for(const direction of [-1,1]){
          const x=240+side*148,y=340+direction*242;
          g.fillStyle=navy;g.strokeStyle=gold;g.lineWidth=4;g.beginPath();g.arc(x,y,32,0,pi*2);g.fill();g.stroke();
          pip(x,y,38,3,paper,direction===1);
        }
      }
      for(const turn of [0,pi]){
        g.save();g.translate(240,340);g.rotate(turn);
        for(const s of [-1,1]){
          g.strokeStyle=paper;g.lineWidth=3.8;g.beginPath();g.moveTo(0,-161);
          g.bezierCurveTo(20*s,-246,126*s,-233,121*s,-178);
          g.bezierCurveTo(118*s,-148,68*s,-154,85*s,-188);g.stroke();
          pip(38*s,-240,26,2,gold);
        }
        pip(0,-262,28,3,paper);g.restore();
      }
      g.fillStyle=navy;g.strokeStyle=gold;g.lineWidth=7;g.beginPath();g.arc(240,340,148,0,pi*2);
      g.fill();g.stroke();gildedRing(240,340,128,60);
      g.strokeStyle=paper;g.lineWidth=3;g.beginPath();g.arc(240,340,110,0,pi*2);g.stroke();
      anchor(240,340,2.02,gold);
    }
    for(let j=0;j<4600;j++){
      g.fillStyle=rnd()<.6?'rgba(43,24,5,.08)':'rgba(255,255,213,.2)';
      g.fillRect(rnd()*w,rnd()*h,1+rnd(),1);
    }
    g.restore();
  }
  const track=make(1920,96);
  track.fillStyle='#214b48';track.fillRect(0,0,1920,96);
  track.strokeStyle='#d09c51';track.lineWidth=4;
  track.strokeRect(3,3,1914,90);
  track.font='bold 71px Georgia, serif';track.textAlign='center';track.fillStyle='#ffe6a5';
  for(let j=0;j<6;j++){
    const x=160+j*320;
    track.fillText(String((j+1)*5),x,71);
    for(const s of [-1,1]){
      track.beginPath();track.moveTo(x+s*74,49);track.lineTo(x+s*131,49);track.stroke();
      track.beginPath();track.arc(x+s*139,49,5,0,pi*2);track.fill();
    }
  }
  const wood=make(1024,384);wood.fillStyle='#f6eadb';wood.fillRect(0,0,1024,384);
  for(let i=0;i<1130;i++){
    const x=rnd()*1400-375,y=rnd()*384,l=60+rnd()*437;
    wood.strokeStyle=rnd()<.53?'rgba(80,40,11,.16)':'rgba(255,213,142,.21)';
    wood.lineWidth=.5+rnd()**3*3.7;
    wood.beginPath();wood.moveTo(x,y);wood.bezierCurveTo(x+l*.34,y-8,x+l*.49,y+13,x+l,y+3);wood.stroke();
  }
  return {cards:texture(g),scale:texture(track),wood:texture(wood)};
}

export function createProp(){
  // Millimetres during construction, converted to metres on each movable part.
  const root=new THREE.Group();root.name='Playing cards and cribbage scoring board';
  const ink=inkwork(),pi=Math.PI,V=(...p)=>new THREE.Vector3(...p);
  const finish=(name,color,roughness=.63,metalness=0,map=null)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const walnut=finish('French polished walnut',0x93512f,.4,.03,ink.wood);
  const dark=finish('Ebonised pearwood',0x482a21,.45,.03,ink.wood);
  const honey=finish('Honey satinwood veneer',0xbc7544,.52,.03,ink.wood);
  const brass=finish('Burnished brass',0xd9a24e,.32,.72);
  const patina=finish('Tarnished brass',0x93633a,.5,.55);
  const ivory=finish('Inlaid bone',0xf1d79d,.47);
  const maple=finish('Toasted boxwood',0xd9ae75,.57);
  const black=finish('Peg hole interior',0x271f1d,.86);
  const jade=finish('Bottle green lacquer',0x13615c,.34,.11);
  const red=finish('Vermilion lacquer',0xaf3325,.36,.07);
  const felt=finish('Olive felt pads',0x35514a,.93);
  const markings=finish('Gilt counter graduations',0xffffff,.66,.1,ink.scale);
  const print=finish('Letterpress playing card faces and backs',0xd5d2c8,.83,0,ink.cards);
  const paper=finish('Cream rag card edge',0xc2ab83,.81);
  const edge=finish('Worn pack edge',0x74593b,.82);
  const parts=new Map();
  function assembly(name,x=0,y=0,z=0,angle=0){
    const part=new THREE.Group();part.name=name;part.position.set(x*.001,y*.001,z*.001);
    part.rotation.y=angle;root.add(part);parts.set(part,new Map());return part;
  }
  const board=assembly('Walnut sixty-point double track',0,0,-56);
  let part=board;
  function put(g,m,x=0,y=0,z=0){
    g.translate(x,y,z);
    const b=parts.get(part);
    if(!b.has(m))b.set(m,[]);
    b.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(x,y,z,w,h,d,m,r=1){
    const geo=new RoundedBoxGeometry(w,h,d,1,r);
    if(m.map===ink.wood&&ink.wood){
      const p=geo.getAttribute('position'),uv=geo.getAttribute('uv');
      for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/300,.5+(p.getY(i)+p.getZ(i))/130);
    }
    put(geo,m,x,y,z);
  }
  function disc(x,y,z,r,h,m,n=12){
    put(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function ring(x,y,z,r,t,m){
    put(new THREE.TorusGeometry(r,t,5,18).rotateX(pi/2),m,x,y,z);
  }
  function meshData(p,uv,m){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();put(geo,m);
  }

  // Four low felt feet, moulded case, brass stringing and hand-inlaid top.
  for(const x of [-121,121])for(const z of [-31,31]){
    disc(x,1,z,8,2,felt,16);disc(x,2,z,8.6,1.3,dark,16);
  }
  block(0,4.9,0,286,5.8,96,dark,2.1);
  block(0,7.9,0,282,1.2,93,brass,.48);
  block(0,12.3,0,281,8,92,walnut,1.8);
  block(0,16.3,0,284,1.4,95,patina,.43);
  block(0,18.4,0,287,4,97,walnut,1.55);
  block(0,20.48,0,278,1,89,honey,.43);
  block(0,20.98,0,239,1,13.1,brass,.4);
  put(new THREE.PlaneGeometry(235.2,11.8).rotateX(-pi/2),markings,0,21.51,0);
  for(const s of [-1,1]){
    block(0,21.22,42.3*s,265,.59,1.06,brass,.23);
    block(0,21.13,22.9*s,237.5,1.05,28.3,s<0?red:jade,.38);
    block(0,21.655,22.9*s,234.5,.41,25.74,black,.17);
    for(const side of [-1,1]){
      const x=side*132,z=s*38.7;
      disc(x,21.32,z,3.55,.8,brass);disc(x,21.9,z,2.18,.48,patina);
      put(new THREE.BoxGeometry(3.6,.22,.47).rotateY(s*.57),dark,x,22.14,z);
      // Side straps and the recessed brass turn markers.
      block(136.5*side,12.3,46.15*s,4,9.45,1.2,brass,.46);
      const X=side*127.5,Z=s*22.9;
      disc(X,21.28,Z,7.23,.9,brass,20);disc(X,21.8,Z,6.2,.63,s<0?red:jade,20);
      ring(X,22.1,Z,4.32,.43,brass);
      disc(X,22.4,Z,1.87,.83,brass);
    }
  }
  // Genuine recessed bores. Each ring fans out to a rectangular cell, leaving
  // a contrasting hairline between groups of five. The bottoms are shaded.
  const boreBins=new Map();
  function field(m){
    if(!boreBins.has(m))boreBins.set(m,{p:[],uv:[]});
    return boreBins.get(m);
  }
  function quad(m,a,b,c,d){
    const f=field(m);
    for(const v of [a,b,c,a,c,d]){
      f.p.push(...v);f.uv.push((v[0]+145)/290,(v[2]+v[1]+48)/120);
    }
  }
  const boreN=12;
  for(const s of [-1,1])for(let i=0;i<30;i++)for(const sign of [-1,1]){
    const x=railX(i),z=22.9*s+sign*6.09;
    function section(j){
      const a=(j/boreN)*2*pi+pi/4,u=Math.cos(a),v=Math.sin(a),l=Math.max(Math.abs(u),Math.abs(v));
      return [[x+3.37*u/l,22.56,z+6.09*v/l],[x+2.32*u,22.56,z+2.32*v],
        [x+1.8*u,22.15,z+1.8*v],[x+1.73*u,21.72,z+1.73*v]];
    }
    for(let j=0;j<boreN;j++){
      const a=section(j),b=section(j+1);
      quad(Math.floor(i/5)%2?maple:ivory,a[0],a[1],b[1],b[0]);
      quad(patina,a[1],a[2],b[2],b[1]);
      quad(black,a[2],a[3],b[3],b[2]);
    }
  }
  for(const [m,f] of boreBins)meshData(f.p,f.uv,m);
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=(i-2.5)*39.2,z=22.9*s;
    const m=i%2?maple:ivory;
    for(const side of [-1,1]){
      put(new THREE.BoxGeometry(33.7,.785,.32),m,x,22.19,z+side*12.1);
      put(new THREE.BoxGeometry(.33,.785,24.36),m,x+side*16.73,22.19,z);
    }
  }
  // A sliding peg compartment with a flush pull on the front edge.
  block(0,12.05,46.05,66,7.5,1.44,dark,.55);
  block(0,12.05,47,62,6.7,1.25,honey,.41);
  block(0,12.05,47.91,16,5,.92,brass,.41);
  put(new THREE.TorusGeometry(3.25,.67,5,14).rotateX(.36),brass,0,10.1,49.31);

  for(const [name,side,i] of pins){
    part=assembly(name,railX(i),21.69,-56+side*28.99);
    const lacquer=side<0?red:jade;
    const profile=[[0,0],[1.39,0],[1.67,2.25],[2.55,2.62],[2.58,3.66],
      [1.73,4.2],[1.72,8],[2.5,9.8],[2.62,10.7],[0,10.7]];
    put(new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a,b)),12),brass);
    put(new THREE.SphereGeometry(3.35,12,8),lacquer,0,12.42,0);
    ring(0,12.5,0,3.28,.31,brass);
    disc(0,15.59,0,1.24,.61,ivory);
  }

  // Rounded card stock. Each printed face uses one rectangle of the same atlas.
  const W=63,H=89.25,R=3.4,outline=[];
  for(let side=0;side<4;side++){
    const x=[1,-1,-1,1][side]*(W/2-R),z=[1,1,-1,-1][side]*(H/2-R);
    for(let i=0;i<=4;i++){
      const a=(side+i/4)*pi/2;
      outline.push([x+R*Math.cos(a),z+R*Math.sin(a)]);
    }
  }
  function face(y,index,up){
    const p=[],uv=[];
    for(let j=0;j<outline.length;j++){
      const a=outline[j],b=outline[(j+1)%outline.length];
      for(const [x,z] of (up?[[0,0],b,a]:[[0,0],a,b])){
        p.push(x,y,z);uv.push((index+.5+x/W*.994)/5,.5-z/H*.994);
      }
    }
    meshData(p,uv,print);
  }
  function stock(y0,y1,m){
    const p=[],uv=[];
    for(let j=0;j<outline.length;j++){
      const [x,z]=outline[j],[X,Z]=outline[(j+1)%outline.length];
      p.push(x,y0,z,x,y1,z,X,y1,Z,x,y0,z,X,y1,Z,X,y0,Z);uv.push(0,0,0,1,1,1,0,0,1,1,1,0);
    }
    meshData(p,uv,m);
  }
  const spread=[
    ['Five of hearts',-111,46,.315],['Eight of clubs',-71,40,.122],
    ['Four of diamonds',-32,42,-.087],['Ace of spades',6,50,-.273]
  ];
  for(let j=0;j<spread.length;j++){
    const [name,x,z,angle]=spread[j];
    part=assembly(name,x,j*.436,z,angle);
    face(0,4,false);stock(0,.422,paper);face(.422,j,true);
  }
  part=assembly('Face down stock',99,0,49,-.133);
  face(0,4,false);
  for(let i=0;i<16;i++){
    const y=i*.974;
    stock(y,y+.855,paper);stock(y+.855,y+.974,edge);
  }
  face(15.584,4,true);
  for(const [group,bins] of parts){
    for(const [m,pieces] of bins){
      const geom=mergeGeometries(pieces,false).scale(.001,.001,.001);
      for(const attr of Object.values(geom.attributes)){
        if(!attr.array.every(Number.isFinite))throw new Error('Invalid game table geometry');
      }
      const mesh=new THREE.Mesh(geom,m);mesh.name=m.name;group.add(mesh);
    }
  }
  setState(root,false);return root;
}
