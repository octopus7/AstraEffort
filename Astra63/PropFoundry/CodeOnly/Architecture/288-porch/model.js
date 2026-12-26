import * as THREE from 'three';

// 널판 바닥. 4 by 4 metre module. Top Y=0, underside Y=-.26.
// Tile at 4 m intervals along X and Z. The boards run along X.
export const view=[.46,.81,1];

const {PI,cos,sin,exp,abs}=Math;
const color=hex=>new THREE.Color(hex);

function noise(seed) {
  let n=seed;
  return ()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
}

// Sixteen different strips sawn from the log. Bend the long grain around
// the knots before adding short growth lines and highlights at the checks.
function timber() {
  if(typeof document==='undefined')return null;
  const rng=noise(633);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;
  const c=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height/16;
  c.fillStyle='#ffefdb';
  c.fillRect(0,0,w,canvas.height);
  for(let i=0;i<16;i++){
    c.save();
    c.translate(0,h*i);
    c.beginPath();c.rect(0,0,w,h);c.clip();
    c.lineCap='round';
    const slope=rng()*.028-.014;
    const phase=PI*2*rng(),period=88+67*rng();
    const knots=[];
    for(let j=0;j<3;j++) {
      const x=110+475*j+290*rng(),y=17+62*rng(),r=4+9*rng();
      if(rng()<.63) knots.push([x,y,r]);
    }
    const bend=(x,y)=>{
      let Y=y+3*sin(x/period+phase)+1.3*sin(.039*x+phase)+.53*sin(x*.077+.03*y)+slope*(x-w*.5);
      for(const [kx,ky,r] of knots) {
        let v=(y-ky)/r,u=(x-kx)/(4*r);
        Y+=(v>0?1:-1)*1.46*r*exp(-u*u*.55-Math.abs(v)*.6);
      }
      return Y;
    };
    for(let j=0;j<185;j++){
      const x0=rng()*w-70,y0=rng()*(h+36)-18;
      const wide=j<30,thin=j>120;
      const length=wide?w*(.39+rng()):thin?89+87*rng():190+435*rng();
      const x=wide?-50:x0;
      c.beginPath();
      const width=wide?7+rng()*12:thin?.6+rng()*1.33:1.3+2.75*rng();
      for(let k=0;k<=length;k+=9){
        c.lineTo(x+k,bend(x+k,y0)+.54*sin(k*.213+phase));
      }
      c.strokeStyle=rng()>.53?'rgba(255,255,237,.34)':wide?'rgba(114,58,38,.086)':'rgba(95,43,21,.17)';
      c.lineWidth=width;
      c.stroke();
    }
    for(const [x,y,r] of knots) {
      c.save();
      c.translate(x,bend(x,y)-1.46*r*(y>0?-1:1));
      c.rotate(slope+.038*sin(phase));
      c.scale(1+.23*sin(phase+x),.86+.19*cos(y));
      for(const [a,b,shade,weight] of [[3.6,1.42,'rgba(113,52,20,.47)',1.8],
        [2.9,1.14,'#fff6d1',1.9],[2.34,.95,'#a16a42',1.6],[1.79,.71,'#c78e5e',2.3]]){
        c.strokeStyle=shade;c.lineWidth=weight;
        c.beginPath();
        c.moveTo(-a*r,0);
        c.bezierCurveTo(-.48*a*r,-b*r*1.25,.24*a*r,-b*r*1.5,a*r,1);
        c.bezierCurveTo(.6*a*r,b*r*1.47,-.42*a*r,b*r*1.29,-a*r,0);
        c.stroke();
      }
      c.fillStyle='#9c623a';
      c.beginPath();c.ellipse(0,0,r*1.48,r*.61,0,0,PI*2);c.fill();
      c.fillStyle='#654132';
      c.beginPath();c.ellipse(-.23*r,-.044*r,r*.75,r*.27,.075,0,PI*2);c.fill();
      c.restore();
    }
    for(let k=0;k<18;k++) {
      const x=rng()*w,y=rng()*h,l=48+148*rng(),s=(rng()-.5)*9;
      const path=offset=>{
        c.beginPath();c.moveTo(x,y+offset);c.lineTo(x+l*.27,y+s*.56+offset);
        c.lineTo(x+l*.46,y+s*.5-1.21+offset);
        c.lineTo(x+l,y+s+offset);
      };
      path(1.38);c.strokeStyle='rgba(255,255,226,.67)';c.lineWidth=1.42;c.stroke();
      path(0);c.strokeStyle='rgba(77,42,28,.43)';c.lineWidth=1.59;c.stroke();
    }
    c.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Heartwood grain and knots';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

function buffer(root,name,roughness,metalness,map=null) {
  const xyz=[],uv=[],col=[],ix=[];
  return {
    v(p,tint,u,v){
      xyz.push(...p);
      col.push(tint.r,tint.g,tint.b);
      uv.push(u,v);
      return xyz.length/3-1;
    },
    q(a,b,c,d){ix.push(a,b,c,a,c,d);},
    t(a,b,c){ix.push(a,b,c);},
    build() {
      const geo=new THREE.BufferGeometry();
      geo.setIndex(ix);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=name;
      root.add(mesh);
    }
  };
}

export function createProp() {
  const root=new THREE.Group();
  root.name='널판 바닥';
  const random=noise(8624),variate=()=>random()*2-1;
  const wood=buffer(root,'Worn elm floorboards and darker joists',.76,0,timber());
  const iron=buffer(root,'Pitted black iron nails',.47,.46);
  const cuts=buffer(root,'Sunk nail holes and end splits',.9,0);

  function nail(x,z,r) {
    const a=random()*2*PI;
    const ring=(buf,radius,y,tint)=>{
      return Array.from({length:8},(_,j)=>{
        const u=sin(a+PI*j/4),v=cos(a+PI*j/4);
        return buf.v([x+radius*u,y,z+radius*v],color(tint),.5+.5*u,.5+.5*v);
      });
    };
    const link=(buf,outer,inner)=>{
      for(let i=0;i<8;i++)buf.q(outer[i],outer[(i+1)%8],inner[(i+1)%8],inner[i]);
    };
    const shade=ring(cuts,r*1.36,-.0011,0x915937);
    link(cuts,shade,ring(cuts,r*.82,-.00099,0x331c18));
    const skirt=ring(iron,r,-.001,0x493c35);
    const shoulder=ring(iron,r*.827,-.00049,0x786955);
    const face=ring(iron,r*.65,-.00019,0x4a4240);
    const middle=iron.v([x,0,z],color(0x736458),.5,.5);
    link(iron,skirt,shoulder);link(iron,shoulder,face);
    for(let i=0;i<8;i++) iron.t(face[i],face[(i+1)%8],middle);
  }

  function seam(x,z,dir,length) {
    let offset=0,prev;
    for(const a of [0,.12,.42,.49,.75,1]){
      const w=.006*(1-.98*a),X=x+dir*a*length;
      const row=[[-1,0x5d341f],[.25,0x784222],[1.14,0xe2a65a]].map(([d,tint],i)=>{
        return cuts.v([X,-.00048,z+dir*d*w+offset],color(tint),a,i/2);
      });
      if(prev)for(let i=0;i<2;i++)cuts.q(prev[i],prev[i+1],row[i+1],row[i]);
      prev=row;
      offset+=variate()*.006;
    }
  }

  let piece=0;
  function timberPiece(x,z,len,width,top,height,tint,alongZ=false,deck=false) {
    const id=piece++, b=deck?.012:.01, d=width*.5;
    const strip=(id*7)%16,stroke=.2+random()*.7;
    const tone=color(tint).multiplyScalar(deck?.9:1);
    const vertex=(u,y,v)=>alongZ?[x-v,top+y,z+u]:[x+u,top+y,z+v];
    const marks=[
      [-height+b,d,.65,.7],[-b,d,.72,.06],[-b*.25,d-.003,1.11,.05],
      [0,d-b,1.18,.06],[0,d-b*1.74,1.025,.085],[0,d*.39,1,.31],[0,-d*.21,1,.576],
      [0,-d+1.74*b,1,.91],[0,-d+b,1.14,.95],[-b*.22,-d+.003,1.02,.948],
      [-b,-d,.68,.93],[-height+b,-d,.61,.27],[-height,-d+b,.66,.08],[-height,d-b,.66,.96],
      [-height+b,d,.65,.7]
    ];
    const run=Math.ceil(len*2.7);
    const stations=[-len*.5,-len*.5+b*.22,-len*.5+b,-len*.5+b*2.55];
    for(let k=1;k<run;k++)stations.push(-len*.5+k*len/run);
    stations.push(len*.5-b*2.55,len*.5-b,len*.5-b*.22,len*.5);
    const pts=[];
    for(let j=0;j<stations.length;j++){
      const u=stations[j],step=Math.min(j,stations.length-1-j);
      const chamfer=step===0?b:step===1?.31*b:0;
      const decay=step===0?.71:step===1?.98:step===2?1.095:1;
      const crack=deck&&step>=2&&step<5?.004*random():0;
      const waviness=deck?.0011*sin(8.41*u+id):0;
      const row=[];
      for (let k=0;k<marks.length;k++){
        const [h,v,brightness,t]=marks[k];
        const Y=(h+height*.5)*(1-2*chamfer/height)-height*.5;
        const Z=v*(1-(chamfer+crack)/d)+waviness*(2*d<.28?.2:.72);
        const painted=brightness*decay*(1+.047*sin(4*u+stroke*9+t*3));
        const U=.012+((u/4+.5)+(len<3.5?.085*sin(id*4):0))*.976;
        const V=1-(strip+t)/16;
        row.push(wood.v(vertex(u,Y,Z),tone.clone().multiplyScalar(painted),U,V));
      }
      if(j)for(let k=0;k<row.length-1;k++)wood.q(pts[j-1][k],row[k],row[k+1],pts[j-1][k+1]);
      pts.push(row);
    }
    for(const side of [-1,1]){
      const u=side*len*.5;
      const cap=wood.v(vertex(u,-height*.5,0),tone.clone().multiplyScalar(.69),.5,1-(strip+.5)/16);
      const border=marks.map(([yy,v])=>{
        const y=(yy+height*.5)*(1-2*b/height)-height*.5;
        const zz=v*(1-b/d)+(deck?.0011*sin(8.41*u+id)*(2*d<.28?.2:.72):0);
        return wood.v(vertex(u,y,zz),tone.clone().multiplyScalar(.74),.5+zz*.62,1-(strip+.05-.86*yy/height)/16);
      });
      for(let k=0;k<marks.length-1;k++){
        if(side===1)wood.t(cap,border[k+1],border[k]);
        else wood.t(cap,border[k],border[k+1]);
      }
    }
  }

  // Boards butt together above a joist. The outer rim stays precisely four metres.
  for(const z of [-1.935,1.935])timberPiece(0,z,4,.13,-.082,.178,0x844524);
  for(let i=-2;i<=2;i++){
    const x=Math.sign(i)*Math.min(1.93,abs(i));
    timberPiece(x,0,3.74,.14,-.082,.178,i%2===0?0x864927:0x794024,true);
  }
  const shades=[0xb56a35,0xb9753d,0xc48247,0xb66a34,0xca864a,0xc68043,0xb57446,0xae6232,0xc07a40];
  const splits=[-1,1,0,null,-1,0,1,-1,null,1,0,-1,1];
  let edge=-2;
  for(let j=0;j<splits.length;j++) {
    const next=j===12?2:-2+(j+1)*4/13+variate()*.017;
    const width=next-edge-.008,z=(edge+next)*.5;
    const ends=splits[j]===null?[-2,2]:[-2,splits[j],2];
    for(let k=0;k<ends.length-1;k++){
      const a=ends[k]+(k>0?.004:0),b=ends[k+1]-(k===ends.length-2?0:.004);
      const shade=shades[(j*7+3*k)%shades.length];
      timberPiece((a+b)/2,z,b-a,width,-.002,.08,shade,false,true);
      for(const s of [-1,1]){
        const end=s<0?a:b, nailX=end-s*(abs(end)>1.9?.067:.042);
        for(const h of [-1,1]) nail(nailX+.004*variate(),z+h*width*.265+.005*variate(),.0185+variate()*.0014);
        if(random()<.43)seam(end-s*.018,z+width*.17*variate(),-s,.09+.31*random());
      }
    }
    edge=next;
  }
  for(const mesh of [wood,iron,cuts])mesh.build();
  return root;
}
