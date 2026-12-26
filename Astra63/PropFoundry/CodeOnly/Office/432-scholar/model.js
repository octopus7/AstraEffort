import * as THREE from 'three';

export const view=[.226,.203,1];

// A small painted school atlas. The linework is drafted in longitude /
// latitude, then printed into a single equirectangular colour texture.
function paintAtlas(){
  const w=1440,h=w/2,n=w*h;
  const land=new Uint8Array(n),edge=new Uint8Array(n);
  let state=432076;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const {min,max,floor,ceil,abs,sin,cos,sqrt}=Math;
  function coast(coords,fill=1){
    const pairs=[];
    function stroke(x,y,a,b){
      const dx=a-x,dy=b-y,d=sqrt(dx*dx+dy*dy);
      if(d<1.08){pairs.push([4*(x+180),4*(y+90)]);return;}
      const r=(random()-.5)*min(.42,2.5/d);
      const u=(x+a)*.5+dy*r,v=(y+b)*.5-dx*r;
      stroke(x,y,u,v);stroke(u,v,a,b);
    }
    for(let k=0;k<coords.length;k+=2){
      const j=(k+2)%coords.length;
      stroke(coords[k],coords[k+1],coords[j],coords[j+1]);
    }
    const ys=pairs.map(p=>p[1]);
    for(let j=max(0,floor(min(...ys)));j<min(h,ceil(max(...ys)));j++){
      const y=j+.5,hits=[];
      for(let k=0;k<pairs.length;k++){
        const [x1,y1]=pairs[k],[x2,y2]=pairs[(k+1)%pairs.length];
        if((y1>y)===(y2>y))continue;
        hits.push(x1+(y-y1)*(x2-x1)/(y2-y1));
      }
      hits.sort((a,b)=>a-b);
      for(let k=0;k+1<hits.length;k+=2){
        const x=max(0,Math.round(hits[k])),end=min(w,Math.round(hits[k+1]));
        if(end>x)land.fill(fill,j*w+x,j*w+end);
      }
    }
  }
  // The Mediterranean and the Arabian peninsula frame the front of the globe.
  coast([-17,15,-16,23,-10,29,-5,36,2,37,10,37,11,34,20,31,23,33,31,31,
    33,29,36,24,39,17,43,12,51,12,49,6,42,0,39,-5,40,-11,39,-16,34,-20,
    35,-25,31,-30,25,-34,18,-34,14,-27,12,-18,13,-12,8,-4,9,3,6,5,0,6,-6,5,-12,8]);
  coast([-9,37,-9,43,-2,44,-1,47,-5,48,2,51,8,54,9,58,11,57,12,54,20,55,24,59,30,60,
    21,61,25,66,21,66,18,63,16,58,13,56,11,59,7,58,5,62,13,67,21,70,29,71,41,68,
    38,66,45,66,53,69,61,68,68,72,69,67,77,72,84,74,103,77,113,74,121,73,129,71,
    139,72,148,71,158,69,170,69,180,67,180,65,170,63,163,60,161,53,156,51,158,59,
    150,60,141,57,138,53,141,49,134,44,129,42,129,36,126,34,124,39,120,40,122,36,
    120,32,122,29,119,24,113,22,109,20,106,19,108,15,109,11,105,9,103,12,100,13,
    101,7,104,2,101,3,98,8,98,15,95,16,91,22,87,21,81,16,79,9,77,8,73,14,72,20,
    68,23,62,25,56,26,51,28,48,30,51,25,56,26,59,22,55,17,48,14,43,13,40,20,
    35,28,34,31,36,35,33,36,29,36,26,38,28,41,34,42,41,41,41,44,36,45,32,46,28,44,
    27,41,24,40,24,37,22,36,20,40,16,43,13,45,16,42,18,40,16,38,13,41,10,44,8,44,
    5,43,3,42,0,39,-2,37,-6,36]);
  coast([49,47,46,43,48,38,51,37,54,41,52,46],0);
  coast([28,41,32,42,36,44,41,42,40,45,32,46,29,45],0);
  coast([-5,50,2,51,0,54,-2,55,-3,58,-6,59,-5,56,-3,54,-5,52]);
  coast([-10,51,-6,52,-6,55,-9,55]);
  coast([-24,64,-19,67,-13,66,-15,63]);
  coast([43,-22,45,-16,49,-12,50,-16,47,-24,44,-26]);
  coast([130,31,132,34,137,36,140,41,142,40,140,36,135,34,133,32]);
  coast([140,42,142,46,146,44,144,42]);
  coast([95,6,100,3,106,-5,103,-5,98,0]);
  coast([106,-6,115,-8,113,-9,106,-8]);
  coast([109,3,114,4,117,7,119,1,116,-4,110,-3]);
  coast([131,-1,137,-2,144,-5,150,-6,149,-10,139,-8,133,-4]);
  coast([113,-22,120,-19,124,-15,131,-12,137,-13,139,-17,142,-11,146,-17,151,-23,
    154,-27,151,-34,146,-39,141,-38,136,-34,131,-32,125,-33,119,-35,115,-35]);
  coast([166,-46,169,-43,172,-40,174,-41,170,-45]);
  coast([174,-40,175,-36,178,-38,176,-40]);
  coast([-169,66,-163,70,-153,71,-141,69,-132,70,-124,69,-116,68,-109,67,-104,70,-95,69,
    -89,66,-96,61,-94,57,-88,54,-82,55,-80,60,-77,63,-71,59,-66,59,-61,54,-56,52,-64,48,
    -65,45,-71,43,-75,39,-80,34,-81,29,-82,25,-85,30,-90,29,-96,28,-97,23,-94,19,-89,21,
    -87,20,-88,16,-84,15,-82,10,-78,9,-77,7,-81,8,-85,11,-92,15,-99,17,-105,21,-110,27,
    -114,31,-111,24,-116,28,-119,34,-123,38,-124,45,-123,49,-129,53,-133,56,-139,60,
    -148,60,-155,58,-164,55,-158,59,-166,62,-161,65]);
  coast([-54,60,-59,67,-54,71,-63,77,-72,78,-59,82,-33,84,-18,81,-17,75,-22,71,-31,68,-44,60]);
  coast([-81,65,-86,71,-79,74,-68,72,-62,66,-67,63,-72,68,-76,64]);
  coast([-86,76,-81,81,-70,82,-66,77,-78,75]);
  coast([-79,8,-75,11,-68,12,-62,10,-56,6,-51,4,-49,0,-43,-2,-35,-6,-36,-12,-40,-17,
    -41,-22,-47,-25,-51,-30,-58,-35,-62,-40,-65,-46,-68,-51,-66,-55,-74,-54,-76,-46,
    -73,-37,-71,-30,-70,-20,-74,-15,-81,-6,-80,0,-77,4]);
  coast([-92,47,-88,49,-85,48,-83,46,-88,47],0);
  coast([-88,46,-86,45,-86,42,-87,42],0);
  coast([-84,46,-81,45,-82,43,-84,44],0);
  coast([-83,42,-79,43,-80,42,-82,41],0);
  coast([31.6,0,33.6,.1,34.4,-1.4,32.8,-2.8,31.5,-2],0);
  coast([29.3,-3.2,30.3,-5.2,31.1,-8.7,29.7,-7.1],0);
  coast([33.8,-9.9,34.7,-11.5,35.2,-14.3,34.3,-14],0);
  coast([103.5,51.4,106,52,109.1,54.5,109.7,55.4,108.3,55,105,51.3],0);
  coast([-180,-91,-180,-77,-161,-78,-135,-73,-111,-74,-87,-72,-65,-64,-64,-73,-44,-77,
    -21,-72,4,-70,31,-68,60,-69,78,-67,92,-66,116,-65,135,-67,153,-70,167,-74,180,-76,180,-91]);
  for(const [x,y,r,s] of [[15,37,1.9,.9],[9,40,1,1.3],[9,42,1,.7],[24,35,1.4,.55],
    [80,7,1.1,1.9],[121,24,1,1.7],[122,16,1.4,2.7],[124,11,1.6,1.5],[125,7,1.6,1.4],
    [121,-3,1.5,2.4],[146,-42,2.2,1.8],[-78,21,5,1.05],[-71,19,2.9,1.1],[-155,20,1,1],
    [-115,73,5,1.8],[-102,72,4,1.5],[11,78,5,2],[57,74,2,2.5]]){
    const loop=[];
    for(let k=0;k<12;k++)loop.push(x+cos(k*Math.PI/6)*r,y+sin(k*Math.PI/6)*s);
    coast(loop);
  }

  // Distance to land or water controls the two hand-inked coast lines.
  edge.fill(72);
  for(let i=w+1;i<n;i++){
    edge[i]=land[i]!==land[i-w]||land[i]!==land[i-1]?0:min(edge[i-1]+1,edge[i-w]+1,edge[i-w-1]+1.4,72);
  }
  for(let i=n-w-2;i>=0;i--){
    edge[i]=land[i]!==land[i+w]||land[i]!==land[i+1]?0:min(edge[i],edge[i+1]+1,edge[i+w]+1,edge[i+w+1]+1.4);
  }
  const pixels=new Uint8Array(n*4);
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=t=>max(0,min(1,t));
  const distance=(x,d)=>abs(x-d*Math.round(x/d));
  const lonWave=Array.from({length:w},(_,x)=>[
    sin(x*.018),cos(x*.042),sin(x*.15),cos(x*.231),sin(x*.062),distance(x,60)]);
  for(let y=0;y<h;y++){
    const lat=y/4-90;
    const a=sin(y*.091),b=cos(y*.025),c=sin(y*.049),d=cos(y*.192);
    const grid=distance(y,60),pole=abs(lat);
    for(let x=0;x<w;x++){
      const [p,q,r,s,t,m]=lonWave[x];
      const i=x+y*w, lon=x/4-180, e=edge[i];
      const cloud=.42*p*a+.39*q*b+.23*t*c+.18*r*d+.12*s*a;
      let red,green,blue;
      if(land[i]){
        const dry=clamp(1-abs(pole-24-4*p-3*s*a)*.061+cloud*.51);
        const chill=clamp((pole-61)/16+cloud*.36);
        const forest=clamp(1-abs(lat+2)*.058+cloud*.4);
        const montane=clamp(1-abs(lon+72+sin(.11*lat)*4)*.14)*clamp((12-lat)*.19)
          +clamp(1-abs(lat-32+sin(lon*.12)*3)*.12)*clamp(1-abs(lon-85)*.032);
        red=146+dry*46+cloud*29-forest*42+15*montane;
        green=141+dry*5+cloud*17-forest*10-19*montane;
        blue=69+dry*4+cloud*18-forest*5-14*montane;
        const frost=max(chill,clamp((-lat-60)*.125));
        red=mix(red,216,frost);green=mix(green,214,frost);blue=mix(blue,183,frost);
        const shore=clamp(1-e/6);
        red=mix(red,232,shore);green=mix(green,194,shore);blue=mix(blue,120,shore);
      }else{
        const shoal=1/(1+e*.069);
        red=21+50*shoal+cloud*12;
        green=83+61*shoal+cloud*16+6*b;
        blue=117+31*shoal+cloud*19;
        if(e===0){red=76;green=76;blue=50;}
        if(e===2){red+=16;green+=25;blue+=18;}
        if(e===7){red+=9;green+=15;blue+=10;}
      }
      const line=land[i]?[96,67,40]:[179,202,178];
      const opacity=(grid<1||m<1)?.39:(grid===1||m===1)?.084:0;
      const belt=abs(lat)<.39?.82:abs(pole-23.5)<.25&&x%13<8?.59:0;
      const paper=(random()-.5)*8;
      pixels[i*4]=min(255,mix(mix(red,line[0],opacity),232,belt)+paper);
      pixels[i*4+1]=min(255,mix(mix(green,line[1],opacity),189,belt)+paper);
      pixels[i*4+2]=min(255,mix(mix(blue,line[2],opacity),108,belt)+paper);
      pixels[i*4+3]=255;
    }
  }
  const tex=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='탁상용 지구본';
  const V=(...p)=>new THREE.Vector3(...p), C=v=>new THREE.Color(v);
  const {PI,sin,cos}=Math,tau=2*PI,deg=PI/180;
  const material=(name,color,roughness,metalness)=>{
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,vertexColors:true});
    m.name=name; return m;
  };
  const timber=material('French polished walnut • pedestal',0x73351c,.36,.06);
  const dark=material('Black walnut • turned coves',0x45221a,.46,.04);
  const bronze=material('Aged brass • satin patina',0xb17033,.38,.71);
  const brass=material('Golden brass • hand polished edges',0xf4bf63,.276,.75);
  const ticks=material('Etched meridian • dark enamel',0x51331e,.55,.25);
  const felt=material('Dark green felt • desk pad',0x25403a,.99,0);
  const batches=new Map();
  function bucket(m){
    if(!batches.has(m))batches.set(m,{p:[],c:[],uv:[],f:[]});
    return batches.get(m);
  }
  function surface(m,n,h,closed,fn){
    const {p,c,uv,f}=bucket(m);
    const start=p.length/3;
    for(let j=0;j<=h;j++){
      const count=closed?n:n+1;
      for(let i=0;i<count;i++){
        const [position,tone]=fn(i,j,i/n,j/h);
        p.push(...position);
        uv.push(i/n,j/h);
        if(typeof tone==='number')c.push(tone,tone,tone);
        else c.push(...tone);
        if(i===n||j===h)continue;
        const a=start+j*count+i,b=start+j*count+(i+1)%count;
        f.push(a,b,a+count,b,b+count,a+count);
      }
    }
  }
  // Dimensions in millimetres. The long curved profiles are turned as one
  // piece with gently varying growth rings and a fluted waist.
  function turned(m,profile,n=56,axis=null){
    surface(m,n,profile.length-1,true,(i,j,t)=>{
      const [y,r,value=1,fluting=0]=profile[j],a=t*tau;
      const rad=(r||.015)+fluting*(cos(a*12)-1);
      const p=V(sin(a)*rad,y,cos(a)*rad);
      if(axis)axis(p);
      let shade=value*(.979+.022*sin(7*a+1));
      if(m===timber||m===dark){
        const f=sin(3*a+y*.14)*.4+cos(8*a+sin(4*a)*1.3+r*.16)*.38+sin(16*a+.24*r)*.16;
        shade*=1+.24*f+.045*sin(18*a+1.6*r+1.8*sin(7*a));
        return [p,C(0xffffff).lerp(C(0xf08c61),.079*(f+1)).multiplyScalar(shade)];
      }
      return [p,shade];
    });
  }
  turned(felt,[[0,0],[0,88],[1,91],[3.2,91],[3.2,0]]);
  turned(dark,[[2,0],[2,92],[3,98],[5,101],[10,101],[12,99],[12,0]]);
  turned(bronze,[[6,100],[7,102],[10,102],[11,99]]);
  turned(brass,[[8.8,101.6],[9.4,102.5],[10.6,102.4],[11.6,100]]);
  turned(timber,[[10,95,.62],[11,99,.72],[13,102,.93],[16,103,1.22],[19,102.6,1.31],
    [22,100,1.18],[24,96,1.07],[25,90,.99],[26,87,.64],[28,87,.56],[29,89,.79],
    [31.8,89,1.1],[33,86,.99],[34.8,80,1.02],[36,71,.99],[39,62,.96],[43,52,.91],
    [47,45,.86],[49,41,.56],[49,0,.42]],72);
  turned(brass,[[25.7,86],[26,88],[27.2,88.2],[28.1,87]]);
  turned(bronze,[[32.3,87],[33.4,88],[35.2,85],[35.4,78]]);
  turned(brass,[[33.7,86],[34,87.5],[35,85.5],[35.4,81]]);
  turned(dark,[[44,43],[45,49,.71],[47,51],[50,50.9,1.24],[52,47,1.22],[54,39,.81],[54,0]]);
  turned(bronze,[[51.7,43],[53,46],[56,42],[57,31],[57,0]],48);
  turned(brass,[[55,42],[56,43],[58,39],[58,29]],48);
  turned(timber,[[56,34,.74],[58,35,.95,.15],[60,32,1.16,.72],[64,27,1.12,1.1],[69,23,1,1.4],
    [76,21,.96,1.3],[81,21.5,.9,1.1],[86,24,.85,.5],[88,27,.67,.15],[89,27,.46]],72);
  turned(bronze,[[86,21],[86,26],[88,29],[91,28],[93,23],[96,21],[100,22],[102,24],[104,21],[104,0]],48);
  turned(brass,[[87,26],[89,30],[91,29],[92,26]],48);
  turned(brass,[[96.4,20],[97,22],[98.6,23],[99.5,21]],48);
  const H=282,tilt=23.5*deg;
  const arcPoint=(a,r,z)=>V(-r*sin(a),H+r*cos(a),z);
  // A semicircular, bevelled bearing track continued down to the pedestal.
  const start=-tilt-.037, end=PI+.054;
  function arc(m,profile){
    surface(m,profile.length-1,78,false,(i,j,s,t)=>{
      const [r,z,v=1]=profile[i],a=start+(end-start)*t;
      return [arcPoint(a,r,z),v*(.96+.04*sin(13*a)+.012*cos(26*a))];
    });
  }
  arc(bronze,[[166,-6],[166,6,.8],[168,9],[179,9],[181,6,1.08],[181,-6],[179,-9],[168,-9],[166,-6]]);
  arc(brass,[[166,5],[166.1,7],[168,9.5],[169,9.55],[169.7,8.9]]);
  arc(brass,[[177,8.9],[177.5,9.55],[179.2,9.55],[181.3,7.4],[181.3,4.8]]);
  arc(brass,[[181,-5],[181,-7.2],[179,-9.5],[168,-9.5],[166,-7.4],[166,-5.1]]);
  for(const side of [1,-1]){
    for(let k=0;k<=100;k++){
      const a=-tilt+2*k*deg;
      const length=k%5===0?7:k%2===0?4.7:3.1;
      const w=k%5===0?.0054:.0029;
      surface(ticks,1,1,false,(i,j)=>[
        arcPoint(a+w*(j*2-1)*side,169.7+i*length,side===1?9.12:-9.62),1]);
    }
  }
  for(const a of [start,end]){
    const b=bucket(bronze),first=b.p.length/3;
    for(const [r,z] of [[166,-6],[166,6],[168,9],[179,9],[181,6],[181,-6],[179,-9],[168,-9]]){
      b.p.push(...arcPoint(a,r,z));b.c.push(.78,.78,.78);b.uv.push((r-166)/15,(z+9)/18);
    }
    for(let i=2;i<8;i++)b.f.push(...(a===end?[first,first+i-1,first+i]:[first,first+i,first+i-1]));
  }
  for(const sign of [-1,1]){
    const pole=p=>{
      const x=p.x,y=p.y*sign;
      p.set(x*cos(tilt)+y*sin(tilt),H-x*sin(tilt)+y*cos(tilt),sign*p.z);
    };
    turned(bronze,[[147,0],[148.2,16],[149,17],[151,16],[153,11],[155,9],[155,0]],36,pole);
    turned(brass,[[150,16],[151,16.6],[152,15],[152.2,12]],36,pole);
    turned(bronze,[[153,6],[154,7],[164,7],[166,9],[168,10],[178,10],[182,9],[183,0]],32,pole);
    turned(brass,[[154,8],[155,9],[157,9],[159,7],[159,6]],32,pole);
    turned(brass,[[177,8],[178,12],[181.5,12.4],[183,10],[183,0]],32,pole);
    if(sign===1){
      turned(bronze,[[181,8],[185,9],[187,6],[190,6],[191,7],[191,0]],28,pole);
      turned(brass,[[190,4],[191,7],[194,8],[197,7.3],[200,4],[201,0]],28,pole);
    }else{
      turned(brass,[[182,6],[184,7],[186,6],[187.5,4],[187.5,0]],28,pole);
    }
  }
  // The short saddle captures the low point of the meridian ring.
  for(const side of [-1,1]){
    const trans=p=>p.set(p.x,H-177-side*p.z,side*p.y);
    turned(bronze,[[5,11],[8,13],[11,12.5],[13,9],[13,0]],24,trans);
    turned(brass,[[12,7],[13.5,8],[16,6],[16.5,0]],24,trans);
  }
  for(const [m,b] of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.f);
    g.computeVertexNormals();
    g.scale(.001,.001,.001);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;
    root.add(mesh);
  }
  const paper=new THREE.MeshStandardMaterial({map:paintAtlas(),roughness:.53,metalness:.014});
  paper.name='Tinted paper atlas • indigo oceans and ochre coastlines';
  const sphere=new THREE.SphereGeometry(.15,80,48);
  sphere.rotateY(-PI/2-.296);
  sphere.rotateZ(-tilt);
  sphere.translate(0,.001*H,0);
  const map=new THREE.Mesh(sphere,paper);
  map.name=paper.name;
  root.add(map);
  return root;
}
