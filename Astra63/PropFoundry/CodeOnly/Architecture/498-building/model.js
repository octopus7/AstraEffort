import * as THREE from 'three';

// 개방형 마을 정자. Twin openings face ±Z, four low rail panels stay open above.
// 4.64 m across deck corners. Floor y=.34 m. Eaves project .57 m past the deck.
export const view=[.314,.252,1];
const {sin,cos,PI}=Math, TAU=2*PI, side=TAU/6, half=side/2, flat=cos(half);
const V=(...v)=>new THREE.Vector3(...v);
const Y=V(0,1,0);
const color=c=>new THREE.Color(c);
const radial=(a,r=1,h=0)=>V(r*sin(a),h,r*cos(a));
const tangent=a=>V(cos(a),0,-sin(a));

// Eight strips of painted oak, continuous grain around small branch knots.
function oakMap(rand) {
  const paper=document.createElement('canvas');paper.width=768;paper.height=768;
  const g=paper.getContext('2d');
  g.fillStyle='#eee6dc';g.fillRect(0,0,768,768);
  for(let i=0;i<8;i++){
    g.save();g.translate(0,i*96);
    g.beginPath();g.rect(0,0,768,96);g.clip();
    const ex=156+rand()*446,ey=18+rand()*60;
    for(let k=0;k<84;k++){
      const x=rand()*1016-241,y=rand()*107-4,len=36+rand()*401,amp=k<18?5+rand()*12:1.2+rand()*1.7;
      const onCurve=j=>{
        const a=x+len*j/20,dy=y-ey;
        return [a,y+2.46*sin(.019*a+.073*y)+1.1*sin(.054*a+.14*y)+
          Math.sign(dy)*7*Math.exp(-Math.pow((a-ex)/71,2)-Math.abs(dy)*.101)];
      };
      g.beginPath();
      for(let j=0;j<=20;j++)g.lineTo(...onCurve(j));
      for(let j=20;j>=0;j--){const [a,b]=onCurve(j);g.lineTo(a,b+amp*sin(PI*j/20));}
      g.fillStyle=k<18?'#813e141c':k%3===1?'#fff3d2c4':'#6425004a';g.fill();
    }
    if(i%3!==1){
      for(let [r,c] of [[1,'#a36435'],[.86,'#f4d4af'],[.65,'#99552d'],[.36,'#6e3a1f']]){
        g.beginPath();g.ellipse(ex,ey,21*r,8*r,.06,0,TAU);g.fillStyle=c;g.fill();
      }
    }
    for(let x of [0,768]){
      const y=9+rand()*73,s=x?-1:1;
      g.beginPath();g.moveTo(x,y-3);g.lineTo(x+30*s,y-1);g.lineTo(x+35*s,y-4);
      g.lineTo(x+rand()*71*s+43*s,y-3);g.lineTo(x+39*s,y-2);g.lineTo(x+35*s,y+1);g.lineTo(x,y+4);
      g.fillStyle='#562a0fa0';g.fill();
    }
    g.restore();
  }
  const tex=new THREE.CanvasTexture(paper);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}

export function createProp() {
  let seed=8498;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const group=new THREE.Group();group.name='개방형 마을 정자';
  const parts=[];
  function material(name,roughness,metalness=0,map=null) {
    const bin={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map}),p:[],c:[],uv:[]};
    parts.push(bin);return bin;
  }
  const oak=material('Weathered chestnut frame and deck',.78,0,oakMap(rand));
  const end=material('End grain | carved oak joints',.74);
  const stone=material('Warm split limestone',.92);
  const slate=material('Hand-split blue pine roof slate',.68,.04);
  const copper=material('Copper flashing and brass joint pins',.43,.62);
  const green=material('Verdigris ridge capping',.57,.44);
  function face(bin,a,b,c,d) {
    for(let [p,t,u,v] of d?[a,b,c,a,c,d]:[a,b,c]){
      bin.p.push(p.x,p.y,p.z);bin.c.push(t.r,t.g,t.b);bin.uv.push(u,v);
    }
  }
  const oakDark=0x80432b,oakLight=0xc38245,oakMedium=0xa45e34;
  function beam(A,B,H,D,c,up=Y,bevel=.016) {
    // Right handed timber frame; cross sections run from the bottom to the show face.
    const X=B.clone().sub(A).normalize(),Z=V().crossVectors(X,up).normalize(),U=V().crossVectors(Z,X);
    const h=H/2,w=D/2,b=Math.min(bevel,h*.45,w*.45),tone=color(c),slot=Math.floor(rand()*8);
    const p=[[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]];
    const nodes=[A,B].map(P=>p.map(([z,y])=>P.clone().addScaledVector(U,y).addScaledVector(Z,z)));
    const edges=[.7,.95,1,1.32,1.08,1.19,.91,.82];
    for(let j=0;j<8;j++){
      const k=(j+1)%8,band=(slot+(j>>1))%8;
      const vert=(l,index,v)=>[nodes[l][index],tone.clone().multiplyScalar(edges[j]*(l?.96:1)),l,(band+.03+.94*v)/8];
      face(oak,vert(0,j,0),vert(1,j,0),vert(1,k,1),vert(0,k,1));
    }
    for(let l of [0,1]){
      const vert=j=>[nodes[l][j],tone.clone().multiplyScalar(.82),p[j][0]/D+.5,p[j][1]/H+.5];
      for(let j=1;j<7;j++)face(end,vert(0),vert(l?j+1:j),vert(l?j:j+1));
    }
  }
  // Bevelled polygonal floorboards, foundation stones and steps. Clockwise when seen from above.
  function slab(bin,xz,y0,y1,b,tint,wood=false) {
    const center=xz.reduce((s,[x,z])=>s.add(V(x,0,z)),V()).divideScalar(xz.length);
    const N=xz.length,p=[],tone=color(tint),slot=Math.floor(rand()*8);
    const full=Math.max(...xz.map(v=>Math.abs(v[0]-center.x)));
    const wide=Math.max(...xz.map(v=>Math.abs(v[1]-center.z)));
    for(let j=0;j<N;j++){
      const prev=xz[(j+N-1)%N],cur=xz[j],next=xz[(j+1)%N];
      for(let toward of [prev,next]){
        const c=V(cur[0],0,cur[1]);
        c.addScaledVector(V(toward[0],0,toward[1]).sub(c).normalize(),b*1.33);
        p.push(c);
      }
    }
    const rings=[[y0,b],[y0+b,0],[y1-b,0],[y1,b]].map(([h,inset])=>p.map(pt=>{
      const x=pt.x+(center.x-pt.x)*inset/full,z=pt.z+(center.z-pt.z)*inset/wide;return V(x,h,z);
    }));
    const attr=(q,v)=>[q,tone.clone().multiplyScalar(v),.5+.49*(q.x-center.x)/full,wood?(slot+.5+.46*(q.z-center.z)/wide)/8:.5+.5*(q.z-center.z)/wide];
    for(let j=0;j<p.length;j++){
      const k=(j+1)%p.length;
      for(let r=1;r<4;r++){
        const c=[0,.63,.87,1.19][r];
        face(bin,attr(rings[r-1][j],c),attr(rings[r][j],c),attr(rings[r][k],c),attr(rings[r-1][k],c));
      }
    }
    for(let j=1;j<p.length-1;j++){
      face(bin,attr(rings[0][0],.55),attr(rings[0][j],.55),attr(rings[0][j+1],.55));
      face(bin,attr(rings[3][0],1),attr(rings[3][j+1],1),attr(rings[3][j],1));
    }
  }
  function turn(bin,origin,axis,profile,N=8,offset=PI/8) {
    const X=V().crossVectors(axis,Math.abs(axis.y)>.94?V(0,0,1):Y).normalize(),Z=V().crossVectors(X,axis);
    const vectors=Array.from({length:N},(_,j)=>X.clone().multiplyScalar(sin(offset+TAU*j/N)).addScaledVector(Z,cos(offset+TAU*j/N)));
    for(let k=1;k<profile.length;k++)for(let j=0;j<N;j++){
      function pt(l,i){
        const [r,h,c]=profile[l],col=color(c).multiplyScalar(1+.03*cos(i*TAU/N));
        return [origin.clone().addScaledVector(axis,h).addScaledVector(vectors[i%N],r),col,i/N,l/(profile.length-1)];
      }
      const a=pt(k-1,j),b=pt(k-1,j+1),c=pt(k,j+1),d=pt(k,j);
      if(!profile[k-1][0])face(bin,a,c,d);else if(!profile[k][0])face(bin,a,b,d);else face(bin,a,b,c,d);
    }
  }
  function pin(o,axis,r) {
    turn(copper,o,axis,[[r,-.006,0x5a321c],[r,.005,0xa26431],[r*.72,.013,0xffc773],[0,.016,0xcc903d]],8);
  }
  // Six-sided pier with through entrances on opposite sides.
  const deck=2.32,depth=flat*deck;
  const stoneColors=[0xa6977f,0xc0b297,0xb5a690,0xbdac92,0xac9c87];
  for(let i=0;i<6;i++){
    const a=i*side,normal=radial(a),X=tangent(a);
    const p=(r,t)=>{const v=normal.clone().multiplyScalar(flat*r).addScaledVector(X,r*t*.5);return [v.x,v.z];};
    for(let k=0;k<4;k++){
      const u=k*.5-.997,v=(k+1)*.5-1.003;
      slab(stone,[p(deck-.37,u),p(deck-.37,v),p(deck,v),p(deck,u)],0,.266,.024,stoneColors[(i*4+k)%5]);
    }
    if(i%3===0) {
      for(let x of [-.49,.49]){
        const step=(u,v)=>{const q=normal.clone().multiplyScalar(depth+v).addScaledVector(X,x+u);return [q.x,q.z];};
        slab(stone,[step(-.488,-.021),step(.488,-.021),step(.488,.38),step(-.488,.38)],0,.167,.025,0xb7a58a);
      }
    }
  }
  const boards=[0xc7894f,0xb67542,0xc18144,0xcd8e4f,0xb7753c];
  for(let i=0;i<20;i++){
    const a=depth*(.1*i-1)+.003,b=a+depth*.1-.006;
    const u=deck-Math.abs(a)*Math.tan(half),v=deck-Math.abs(b)*Math.tan(half);
    slab(oak,[[-u,a],[u,a],[v,b],[-v,b]],.259,.34,.008,boards[(i+Math.floor(i/4))%5],true);
  }
  const R=2.05;
  // Curved knees cut from thick stock. The grain follows the long horizontal edge.
  function knee(a,sign){
    const X=tangent(a),Z=radial(a),at=radial(a,R*flat,2.839).addScaledVector(X,-sign*R*.5);
    const p=[[.05,-.682],[.18,-.635],[.202,-.543],[.234,-.441],[.287,-.362],[.364,-.293],[.453,-.24],[.557,-.201],[.682,-.18],[.724,-.05],[.066,-.053]];
    const n=p.length,tint=color(0xb66e3a);
    const tris=THREE.ShapeUtils.triangulateShape(p.map(([x,y])=>new THREE.Vector2(x,y)),[]);
    function vert(j,d,r){
      const [x,y]=p[j];
      return [at.clone().addScaledVector(X,x*sign).addScaledVector(Y,y).addScaledVector(Z,d*sign*.065),tint.clone().multiplyScalar(r),x*1.29,(2.1+1.26*(y+.69))/8];
    }
    for(let [i,j,k] of tris){
      face(oak,vert(i,1,1),vert(j,1,1),vert(k,1,1));
      face(oak,vert(i,-1,.92),vert(k,-1,.92),vert(j,-1,.92));
    }
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      face(oak,vert(j,1,.77),vert(j,-1,.65),vert(k,-1,.65),vert(k,1,.77));
    }
    pin(at.clone().addScaledVector(X,.245*sign).addScaledVector(Y,-.212).addScaledVector(Z,.066),Z,.028);
  }
  for(let i=0;i<6;i++){
    const a=i*side,X=tangent(a),Z=radial(a),p=radial(a+half,R);
    const at=(u,y,d=0)=>radial(a,R*flat+d,y).addScaledVector(X,u);
    turn(stone,p,Y,[[.22,.321,0x928369],[.222,.392,0xb5a787],[.199,.417,0xd0c0a5],[.187,.527,0xb8a48a],[.172,.545,0xdacaab],[0,.545,0xcabd9e]],8,a+PI/8);
    beam(p.clone().setY(.54),p.clone().setY(2.93),.247,.247,i%2?oakMedium:0x98502c,tangent(a+half),.033);
    turn(end,p,Y,[[.173,.542,oakDark],[.19,.568,oakLight],[.19,.608,oakDark],[.159,.632,0xcd8f49],[.155,.707,oakMedium],[.142,.728,oakDark]],8,a+PI/8);
    turn(copper,p,Y,[[.16,.652,0x724325],[.162,.661,0xe5ab5d],[.162,.703,0x89552c],[.154,.712,0xe5a45d]],8,a+PI/8);
    turn(end,p,Y,[[.146,2.557,oakDark],[.168,2.604,oakLight],[.175,2.708,oakMedium],[.224,2.762,0xd9954b],[.226,2.823,oakDark],[0,2.823,oakDark]],8,a+PI/8);
    beam(at(-1.111,2.919),at(1.111,2.919),.244,.238,oakDark);
    beam(at(-1.129,2.818),at(1.129,2.818),.063,.26,oakLight);
    for(let s of [-1,1])knee(a,s);
    if(i%3!==0){
      beam(at(-.98,.5),at(.98,.5),.103,.117,oakDark);
      beam(at(-.98,1.085),at(.98,1.085),.11,.162,oakMedium);
      beam(at(-.98,1.151),at(.98,1.151),.049,.177,oakLight);
      for(let sign of [-1,1]){
        beam(at(-.922,.792+.273*sign,sign*.032),at(.922,.792-.273*sign,sign*.032),.087,.063,0xad6233,Y,.009);
      }
      for(let s of [-1,1])pin(at(0,.79,s*.061),Z.clone().multiplyScalar(s),.042);
    }
  }

  const eave=2.89;
  function height(t){const q=1-t;return 2.912+1.04*q+.47*q*q;}
  function pane(a,t,f,h=0){
    return radial(a,eave*flat*t,height(t)+h).addScaledVector(tangent(a),.5*eave*f*t);
  }
  const mix=[0x347477,0x378783,0x387779,0x427e81,0x478e88,0x2d7073,0x397c80,0x4d8b81];
  function shingle(a,t,u,v,row) {
    const front=t+.008+(rand()-.5)*.013,back=t-.127;
    const base=color(mix[Math.floor(rand()*mix.length)]).multiplyScalar(.89+row*.026);
    const bevel=.015,chip=.009*rand(),width=v-u;
    const lip=.162+rand()*.012;
    const outline=[
      [u+.094*width,front],[v-.102*width,front-chip],[v,front-.013],
      [v,back],[u,back],[u,front-.016]
    ];
    function vertex(k,layer){
      const [f,r]=outline[k];
      const roll=k<3||k===5;
      const F=f+Math.sign((u+v)*.5-f)*(layer===2?.023*width:0);
      const T=r-(layer===2&&roll?.006:0);
      const H=(roll?lip:.079)+(layer===0?-.064:layer===1?-bevel:0);
      const g=(layer===0?.45:layer===1?.78:roll?1.09:.75);
      return [pane(a,T,F,H),base.clone().multiplyScalar(g),(F-u)/width,(T-back)/.15];
    }
    for(let k=0;k<6;k++){
      const m=(k+1)%6;
      for(let layer=0;layer<2;layer++)face(slate,vertex(k,layer),vertex(m,layer),vertex(m,layer+1),vertex(k,layer+1));
    }
    for(let k=1;k<=4;k++)face(slate,vertex(0,2),vertex(k,2),vertex(k+1,2));
    if(!row)for(let k=1;k<=4;k++)face(slate,vertex(0,0),vertex(k+1,0),vertex(k,0));
  }
  for(let i=0;i<6;i++){
    const a=side*i,X=tangent(a);
    for(let j=1;j<=9;j++){
      let t=j/9,b=(j-1)/9;
      const shell=(d,f,h,col)=>[pane(a,d,f,h),color(col),.5+.5*f,d];
      if(j>1){
        face(end,shell(t,-1,0,0x7e432b),shell(b,-1,0,0x87472a),shell(b,1,0,0x87472a),shell(t,1,0,0x7e432b));
        face(slate,shell(t,-1,.094,0x203f42),shell(t,1,.094,0x203f42),shell(b,1,.094,0x203f42),shell(b,-1,.094,0x203f42));
      }else{
        face(end,shell(t,-1,0,0x7e432b),shell(0,0,0,0x87472a),shell(t,1,0,0x7e432b));
        face(slate,shell(t,-1,.094,0x203f42),shell(t,1,.094,0x203f42),shell(0,0,.094,0x203f42));
      }
    }
    beam(pane(a,1,-1.02,.01),pane(a,1,1.02,.01),.18,.135,0x88472d);
    beam(pane(a,1.018,-1.019,.054),pane(a,1.018,1.019,.054),.073,.084,0xce8240);
    for(let offset of [-1,-.495,0,.495]){
      // The rafter tails meet the wall plate and taper up toward the king post.
      const direction=radial(a,flat).addScaledVector(X,.5*offset).normalize();
      const rafterUp=Y.clone().addScaledVector(direction,.49).normalize();
      beam(pane(a,1.022,offset,-.086),pane(a,.65,offset,-.097),.174,.128,oakMedium,rafterUp);
      beam(pane(a,.662,offset,-.092),pane(a,.31,offset,-.081),.153,.122,oakDark,rafterUp);
      beam(pane(a,.325,offset,-.08),pane(a,.04,offset,-.075),.145,.12,oakDark,rafterUp);
    }
    for(let row=0;row<9;row++){
      const t=1-row*.105,n=10-row;
      for(let j=0;j<n;j++){
        shingle(a,t,-1+(2*j+.008)/n,-1+(2*j+1.992)/n,row);
      }
    }
    // Interlocking rolled hip covers with small copper weather lips.
    const dir=radial(a+half),across=tangent(a+half);
    for(let j=0;j<9;j++){
      const t=1.041-j*.109,back=t-.119;
      const at=(r,off,h)=>dir.clone().multiplyScalar(eave*r).addScaledVector(across,off).addScaledVector(Y,height(r)+h);
      const profile=[[-.122,.045],[-.103,.175],[-.064,.206],[0,.228],[.064,.206],[.103,.175],[.122,.045]];
      const shade=[0x23545c,0x377175,0x539690,0x69a698,0x4b9084,0x327679,0x255859];
      const vert=(k,r,s)=>[at(r,profile[k][0],profile[k][1]+s),color(shade[k]),k/6,(t-r)/.119];
      for(let k=0;k<6;k++){
        face(green,vert(k,t,.015),vert(k+1,t,.015),vert(k+1,back,0),vert(k,back,0));
        face(green,vert(k,t,-.014),vert(k+1,t,-.014),vert(k+1,t,.015),vert(k,t,.015));
      }
      if(j===0){
        for(let k=1;k<6;k++)face(green,vert(0,t,-.014),vert(k+1,t,-.014),vert(k,t,-.014));
        beam(at(t,-.118,.097),at(t,.118,.097),.074,.067,oakLight);
        pin(at(t+.012,0,.145),dir,.033);
      }
    }
  }
  turn(end,V(),Y,[[0,3.96,oakDark],[.135,4.018,oakMedium],[.173,4.098,oakLight],[.14,4.241,oakDark],[.154,4.574,oakDark]],12);
  turn(green,V(),Y,[[0,4.222,0x28575c],[.37,4.222,0x304c53],[.384,4.392,0x38666a],[.415,4.448,0x397470],[.365,4.48,0x629b85],[.22,4.571,0x448c84],[.144,4.698,0x406e6a],[0,4.714,0x486762]],12);
  turn(copper,V(),Y,[[.156,4.644,0x74431e],[.164,4.69,0xe9a451],[.128,4.72,0xad612a],[.084,4.74,0x8b4a2c],[.112,4.82,0xc67b39],[.086,4.873,0xffbf5a],[0,4.918,0xcf8841]],12);
  for(let {mat,p,c,uv} of parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const obj=new THREE.Mesh(g,mat);obj.name=mat.name;group.add(obj);
  }
  return group;
}
