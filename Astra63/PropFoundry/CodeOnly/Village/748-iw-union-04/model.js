import * as THREE from 'three';

export const view=[-.16,.065,1];

// A two-colour police broadside, 318 x 471 mm before weathering.
// The engraved likeness and type are drawn into the print at creation time.
function press(){
  if(typeof document==='undefined')return [null,null];
  const W=1000,H=1480,canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
  const print=canvas(),back=canvas(),a=print.getContext('2d',{willReadFrequently:true});
  let seed=11917;
  const rand=()=>{seed=seed*48271%2147483647;return seed/2147483647;};
  const paper='#f3d99e',ink='#302422',red='#902e21',light='#e8ce94';
  function path(d,colour=ink,w=0){
    const p=new Path2D(d);
    if(w){a.lineWidth=w;a.strokeStyle=colour;a.stroke(p);}
    else{a.fillStyle=colour;a.fill(p);}
    return p;
  }
  function oval(x,y,rx,ry,colour=ink,w=0){
    let p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(w){a.strokeStyle=colour;a.lineWidth=w;a.stroke(p);}
    else{a.fillStyle=colour;a.fill(p);}
    return p;
  }
  function box(x,y,w,h,c=ink){
    a.fillStyle=c;a.fillRect(x,y,w,h);
  }
  function frame(x,y,w,h,c=ink,t=3){
    a.lineWidth=t;a.strokeStyle=c;a.strokeRect(x,y,w,h);
  }
  function word(text,x,y,w,h,colour=ink,font='bold 120px Georgia, "Times New Roman", serif'){
    a.save();a.font=font;
    const measure=a.measureText(text);
    a.translate(x,y);a.scale(w/measure.width,h/(measure.actualBoundingBoxAscent+measure.actualBoundingBoxDescent||88));
    a.textBaseline='alphabetic';a.textAlign='center';a.fillStyle=colour;a.fillText(text,0,measure.actualBoundingBoxAscent);
    a.restore();
  }
  function ruled(p,space,slope,width,col=ink){
    a.save();a.clip(p);a.strokeStyle=col;a.lineWidth=width;
    a.beginPath();
    for(let x=-660;x<=660;x+=space){
      a.moveTo(x-slope*320,-320);a.lineTo(x+slope*320,320);
    }
    a.stroke();a.restore();
  }
  function anchor(x,y,s){
    a.save();a.translate(x,y);a.scale(s,s);
    oval(0,-32,7,7,ink,4);
    path('M-3 -26L-3 19Q-17 15 -23 5L-17 3L-32 -7L-32 13L-27 9Q-20 26 0 32Q20 26 27 9L32 13L32 -7L17 3L23 5Q17 15 3 19L3 -26Z');
    box(-21,-19,42,5);
    a.restore();
  }
  a.lineCap='round';a.lineJoin='round';box(0,0,W,H,paper);
  frame(38,38,924,1404,ink,4);frame(47,47,906,1386,ink,1.8);
  for(const x of [67,933])for(const y of [67,1413]){
    oval(x,y,11,11,red,3);oval(x,y,5,5,red);
  }
  word('WESTPORT  HARBOUR  POLICE',500,73,654,37,ink);
  anchor(114,91,.76);anchor(886,91,.76);
  box(82,130,836,5);box(82,141,836,2);
  word('WANTED',504,163,870,151,'#8d643e');
  word('WANTED',500,158,870,151,red);
  box(82,327,836,3,ink);
  word('FOR  THEFT  OF  BONDED  CARGO',500,348,770,38,ink);
  // Engraver's acanthus ornaments and type rules either side of the portrait.
  for(const s of [-1,1]){
    a.save();a.translate(500,678);a.scale(s,1);
    const deco='M263 2C263 -153 325 -231 403 -208C434 -198 418 -166 396 -171C370 -179 395 -204 403 -188M261 24C275 161 330 210 389 210Q428 209 411 178C392 154 370 190 396 194';
    path(deco,ink,4);
    path('M300 -156C347 -233 380 -183 350 -164Q359 -188 339 -179C311 -162 320 -155 300 -156M283 100Q318 194 366 185Q366 158 341 158Q347 168 327 155Z',ink);
    path('M320 -109Q374 -110 393 -139M320 96Q377 102 394 133',red,3);
    path('M351 -66L374 -7L394 0L374 7L351 66L328 7L308 0L328 -7Z',red);
    oval(351,0,35,35,ink);oval(351,0,30,30,paper);
    anchor(351,2,.61);
    for(const d of [-1,1]){
      box(283,246*d,135,3);box(320,235*d,98,2);oval(351,81*d,4,4,red);
    }
    a.restore();
  }
  a.save();a.translate(500,678);
  oval(0,0,254,268,ink,3);
  oval(0,0,245,259,red,6);
  const vignette=oval(0,0,236,250,'#bb935e');
  a.clip(vignette);
  for(let i=0;i<104;i++){
    const y=-250+i*5;
    box(-260,y,520,2.3,ink);
  }
  // Three-quarter likeness, cut from alternating fields of ink and paper.
  path('M-247 227L-153 169L-107 142L-86 92L94 59L121 133L186 165L252 201L259 277L-252 277Z');
  path('M-86 102L-88 174L-39 233L72 154L88 72Z',paper);
  path('M-105 122L-137 166L-80 216L-56 173Z',light);
  path('M-103 124L-155 157L-127 177L-159 176L-79 257L-47 255L-92 169Z');
  path('M62 77L26 132L-22 158L-55 199L-36 230L21 175L62 159L94 106Z','#a78252');
  path('M-61 176L-27 175L-19 193L-39 214L-29 255L-73 255L-61 214L-80 193Z');
  path('M87 90L-20 189L-9 220L112 120Z',paper);
  path('M124 112L64 170L-3 258L41 264L142 192L126 168L162 158Z');
  path('M127 119L68 174L8 255M131 133L162 158L124 169L143 188L69 246M-107 132L-142 155L-123 172L-148 180L-82 248',light,3);
  for(let i=0;i<12;i++){
    path('M'+(116+i*6)+' '+(212-i*2)+'l49 24',light,1.4);
    path('M'+(-169-i*5)+' '+(181+i*4)+'l33 31','#a9804e',1.4);
  }
  path('M-119 -53Q-124 -146 -19 -166Q94 -178 131 -109Q154 -60 124 21L85 100L-88 68Z');
  const face=path('M-103 -93Q-123 -54 -112 -17L-125 9L-108 48L-109 94Q-102 122 -69 144L-26 149L36 120Q73 102 85 62Q124 61 134 13Q133 -22 108 -23L85 -5L75 -94L-18 -127Z',paper);
  path('M-105 -98Q-123 -54 -112 -17L-125 9L-108 48L-109 94Q-102 122 -69 144L-26 149L36 120Q73 102 85 62Q124 61 134 13Q133 -22 108 -23L85 -5L75 -94',ink,7);
  a.save();a.clip(face);
  const shade=path('M-117 -41L-98 -68L12 -71L51 -16L32 28L5 52L19 87L-23 128L-87 139L-26 163L56 124L89 45L107 -93L-96 -134Z','#ba935c');
  ruled(shade,6,.56,2.5);
  const cheek=path('M-122 -16L-97 26L-96 66L-79 83L-103 85L-117 55Z','#c39c68');
  ruled(cheek,5,-.37,2.5);
  a.restore();
  path('M40 -84L95 -89L111 -36L85 6L66 50L61 13L51 3L56 -26Z');
  path('M95 2Q118 -27 119 3Q123 24 96 40Q109 18 104 8Q93 20 90 6Z');
  path('M105 3Q112 -3 114 7',light,3);
  // Brows, eyes, nose and deep cheek folds.
  path('M-112 -27Q-94 -46 -61 -22L-62 -10L-92 -15L-111 -7Z');
  path('M-39 -22Q8 -53 42 -24L17 -26L31 -19L-8 -20L-32 -8Z');
  path('M-106 -5Q-91 -16 -66 -2Q-90 -7 -105 1ZM-31 -3Q-6 -17 24 -4Q-5 -9 -30 3Z');
  oval(-85,-3,8,7);oval(-10,-3,9,8);
  oval(-87,-5,2,2,paper);oval(-13,-6,2,2,paper);
  path('M-103 3L-86 9L-74 5M-24 8L-6 11L16 3M-30 -33L-11 -43L19 -42M-101 -36L-79 -36M36 4L16 12L3 22M-64 -49L-50 -32L-51 -16',ink,2.8);
  path('M-56 -11Q-57 10 -74 28Q-83 41 -66 44L-54 37L-43 45L-26 41L-23 32L-33 35L-44 36L-62 32Q-50 12 -56 -11');
  path('M-39 9L-26 25M-19 36Q0 44 12 63M-80 37L-96 60M28 18L9 39M36 21L15 45M40 25L20 48',ink,2.5);
  path('M-80 83Q-57 87 -25 82M-68 92Q-50 99 -37 94M-75 119L-59 126L-37 124',ink,4);
  // Swept moustache, with narrow uncut glints.
  path('M-51 52Q-69 33 -90 56Q-108 78 -128 55Q-119 85 -91 80L-100 86Q-66 83 -50 67Q-23 87 3 79L-10 75Q31 84 38 47Q22 66 5 57Q-25 37 -51 52Z');
  path('M-57 55Q-79 52 -90 66M-40 55Q-19 50 1 65M-32 62Q-14 66 3 72M-71 64L-91 73',light,2.2);
  for(let j=0;j<15;j++)path('M'+(-26+j*5)+' '+(126-j*2)+'l9 -16',ink,1.9);

  // Cloth cap: curved chevron hatch, leather visor, stitched band and button.
  const cap=path('M-155 -118Q-133 -183 -69 -193L-27 -207Q29 -224 102 -182Q151 -161 155 -100Q143 -71 93 -61L-49 -77L-145 -81Z');
  ruled(cap,7,-.67,2.1,'#a0764b');
  ruled(cap,11,.54,1.15,'#c6a265');
  path('M-149 -105Q-54 -149 112 -96L99 -68L-89 -77L-149 -87Z');
  path('M-146 -107Q-52 -142 120 -96M-47 -202Q-97 -168 -99 -121M-27 -205Q33 -178 53 -115M-22 -207Q122 -176 129 -102',light,3.4);
  path('M-112 -105Q-56 -125 62 -100L37 -70L-97 -48L-177 -56Q-197 -68 -112 -105Z');
  path('M-178 -63Q-122 -68 -85 -79Q-5 -87 61 -74M-87 -108Q-11 -113 72 -95',light,2.8);
  oval(93,-82,10,10,light);oval(94,-82,6,6,ink);
  oval(-38,-207,15,7);
  a.restore();
  word('SILAS  ROOKE',500,972,802,76,ink);
  box(89,1069,822,3);box(89,1077,822,1);
  word('AGE 36     •     5 FT. 10 IN.     •     GREY EYES',500,1096,768,32,ink);
  // A reversed second impression in red oxide.
  frame(81,1154,838,143,red,5);box(89,1162,822,127,red);
  word('£50  REWARD',500,1183,777,83,paper);
  word('Report to the nearest police station',500,1320,762,44,ink,'bold italic 110px Georgia, "Times New Roman", serif');
  word('WESTPORT     •     17 OCTOBER 1903',500,1386,516,23,ink);

  // Worn ink, tide marks, slightly uneven paper, and a subdued reverse impression.
  const b=back.getContext('2d',{willReadFrequently:true});b.fillStyle=paper;b.fillRect(0,0,W,H);
  b.globalAlpha=.086;b.drawImage(print,0,0);b.globalAlpha=1;
  for(const ctx of [a,b]){
    for(let i=0;i<55;i++){
      const x=rand()*W,y=rand()*H,r=8+rand()*82;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(110,59,23,.041)');g.addColorStop(.83,'rgba(126,63,29,.047)');g.addColorStop(1,'rgba(139,67,31,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<5700;i++){
      const x=rand()*W,y=rand()*H;
      ctx.fillStyle=rand()>.32?'rgba(93,49,30,.16)':'rgba(255,226,159,.27)';
      ctx.fillRect(x,y,.5+rand()*2,.5+rand()*3);
    }
    const im=ctx.getImageData(0,0,W,H),pixels=im.data;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const k=(y*W+x)*4,d=Math.min(x,W-1-x,y,H-1-y);
      const margin=Math.max(0,1-d/55),f=.5*Math.sin(y*.031+x*.028)+.25*Math.sin(.076*y-.11*x);
      const shadow=(1+.5*f)*margin*margin*52;
      const crack=Math.min(Math.abs(x-501-3*Math.sin(.02*y)),Math.abs(y-1069),Math.abs(y-410));
      const wear=(rand()-.5)*19-shadow+f*5+(crack<3?rand()*24:0);
      pixels[k]+=wear;pixels[k+1]+=wear*1.15;pixels[k+2]+=wear*.94;
    }
    ctx.putImageData(im,0,0);
  }
  return [print,back].map(c=>{
    const t=new THREE.CanvasTexture(c);t.name=c===print?'Police broadside letterpress':'Foxed paper reverse';
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  });
}

export function createProp(){
  const prop=new THREE.Group(),bill=new THREE.Group();
  prop.name='Westport harbour police wanted handbill';
  bill.name='Folded handbill at upper tack line';prop.add(bill);
  const [face,reverse]=press();
  const surface=(name,map)=>new THREE.MeshStandardMaterial({name,map,color:map?0xf7eee0:0xe5c07f,roughness:.91});
  const news=surface('Two colour letterpress on rag paper',face);
  const reverseMat=surface('Faint ink show through on laid paper',reverse);
  const cut=new THREE.MeshStandardMaterial({name:'Frayed ochre paper edges',color:0xbc8655,roughness:.98});
  const metal=new THREE.MeshStandardMaterial({name:'Hammered blued iron tack heads',color:0x483734,metalness:.63,roughness:.52});
  const rust=new THREE.MeshStandardMaterial({name:'Oxidised nail shoulders',color:0x924521,metalness:.32,roughness:.74});
  const W=.318,H=.47064,N=60,M=88;
  const lift=(x,s)=>Math.exp(-x*x/(s*s));
  const points=[],uv=[],triangles=[];
  let low=1;
  for(let j=0;j<=M;j++){
    const v=j/M;
    for(let i=0;i<=N;i++){
      const u=i/N;
      const L=(1-u)**22,R=u**22,T=(1-v)**22,B=v**29;
      let x=(u-.5)*W,y=(1-v)*H;
      // Torn bites, fold memory and small waves move both faces together.
      x+=L*(.00076*Math.sin(j*2.41)*Math.sin(j*.17)+.007*lift(v-.71,.011)+.012*lift(v-.98,.021));
      x-=R*(.00068*Math.sin(j*1.48)*Math.cos(j*.29)+.009*lift(v-.44,.012)+.005*lift(v-.87,.012));
      y+=B*(.00185*Math.cos(i*1.93)*Math.cos(i*.18)+.0013*Math.sin(i*.42)+.011*lift(u-.24,.017)+.006*lift(u-.68,.021));
      y-=T*(.00076*Math.sin(i*1.53)*Math.sin(i*.22)+.004*lift(u-.66,.016));
      const f=.5+.005*Math.sin(v*13);
      const wr=.003*lift(u-f,.025)-.0007*lift(u-f+.03,.022)+.0016*lift(v-.723,.015)+.0018*lift(v-.277,.017);
      let z=.0035+wr+.001*Math.sin(15*u+9*v)+.0011*Math.cos(v*19-u*6)+.0007*Math.sin(u*26-v*13);
      z+=v**13*(.006+.006*Math.cos(13*u))+R*.0025+L*.0026+T*.002;
      const pin=lift(v-4/M,.061)*(lift(u-4/N,.09)+lift(u-1+4/N,.09));
      z=(1-pin)*z+pin*.00094;
      // The right foot curls over a diagonal axis. The smaller upper-left curl
      // exposes just a narrow sliver of the reverse below the paper fibres.
      for(const [sx,sy,span,radius] of [[1,-1,.066,.0118],[-1,1,.031,.0095]]){
        const d=(x*sx-W/2+(sy<0?-y:y-H)+span)/Math.SQRT2;
        if(d<=0)continue;
        const turn=Math.min(2.56,d/radius),run=Math.max(0,d-radius*turn);
        const corr=(radius*Math.sin(turn)+run*Math.cos(turn)-d)/Math.SQRT2;
        x+=sx*corr;y+=sy*corr;
        z+=radius*(1-Math.cos(turn))+run*Math.sin(turn);
      }
      z=Math.max(z,.00075);
      points.push([x,y,z]);uv.push(u,1-v);low=Math.min(low,y);
      if(i&&j){
        const k=j*(N+1)+i;
        triangles.push(k-N-2,k-1,k-N-1,k-N-1,k-1,k);
      }
    }
  }
  const pivot=points[4*(N+1)+4][1];
  bill.position.y=pivot-low;
  for(const p of points)p[1]-=pivot;
  function addSurface(name,positions,texcoords,idx,m){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(texcoords,2));
    g.setIndex(idx);g.computeVertexNormals();
    const obj=new THREE.Mesh(g,m);obj.name=name;bill.add(obj);return g;
  }
  const front=addSurface('Printed face',points.flat(),uv,triangles,news);
  const normals=front.getAttribute('normal'),under=points.map(([x,y,z],i)=>[x-normals.getX(i)*.00034,y-normals.getY(i)*.00034,z-normals.getZ(i)*.00034]);
  addSurface('Unprinted reverse',under.flat(),uv,triangles.slice().reverse(),reverseMat);
  const border=[];
  for(let i=0;i<N;i++)border.push(i);
  for(let j=0;j<M;j++)border.push(j*(N+1)+N);
  for(let i=N;i>0;i--)border.push(M*(N+1)+i);
  for(let j=M;j>0;j--)border.push(j*(N+1));
  const edges=[],edgeUV=[],edgeTri=[];
  border.push(0);
  border.forEach((id,i)=>{
    edges.push(...under[id],...points[id]);
    edgeUV.push(i/(border.length-1),0,i/(border.length-1),1);
    if(i){
      const k=i*2;edgeTri.push(k-2,k-1,k,k-1,k+1,k);
    }
  });
  addSurface('Deckled cut edge',edges,edgeUV,edgeTri,cut);
  // Two separate tacks retain the top. The paper can lift about the pin line.
  for(const column of [4,N-4]){
    const [x,y,z]=points[4*(N+1)+column];
    const pin=new THREE.Group();pin.name=column===4?'Left tack':'Right tack';
    pin.position.set(x,y+bill.position.y,0);prop.add(pin);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.0049,.0045,.0011,10),rust);
    base.name='Tack shoulder';base.rotation.x=Math.PI/2;base.position.z=z+.00022;pin.add(base);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(1,12,6),metal);
    cap.name='Forged head';cap.scale.set(.004,.0038,.0014);cap.position.z=z+.001;pin.add(cap);
    const nail=new THREE.Mesh(new THREE.CylinderGeometry(.0012,.0012,z+.0007,8),metal);
    nail.name='Tack shank';nail.rotation.x=Math.PI/2;nail.position.z=(z+.0007)*.5;pin.add(nail);
  }
  const ground=new THREE.Box3().setFromObject(prop,true).min.y;
  for(const part of prop.children)part.position.y-=ground;
  return prop;
}
