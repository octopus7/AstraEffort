import * as THREE from 'three';

// One 4 m viaduct bay. Join at x = +/-2 m. Bearing surface y = 4.6 m,
// 3.44 m wide. The throughway has 2.67 m clear between brick piers.
export const view=[.39,.25,1];

export function createProp() {
  const model = new THREE.Group();
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 3491910;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Tileable mineral mottling, in stone space. Separate seed from the block layout.
  function mineral() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d'), im = ctx.createImageData(256,256);
    let n = 3491910;
    for (let y=0; y<256; ++y) for (let x=0; x<256; ++x) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const a=x*pi/128, b=y*pi/128, t=n/4294967296;
      const cloud = 4*sin(3*a+sin(6*b)+2*b) + 4*sin(8*b+3*cos(4*a))+3*cos(13*a+7*b+sin(9*b));
      const v = 235+cloud+22*(t-.5)-(t<.04?26:0), i=(y*256+x)*4;
      im.data[i]=v; im.data[i+1]=v; im.data[i+2]=v-.15*cloud; im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    const map = new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  const grain = mineral(), batches = [];
  function finish(name,roughness,metalness=0,map=grain) {
    const m = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map});
    const part = {m,p:[],uv:[],c:[]};
    batches.push(part);
    return part;
  }
  function tint(hex,lum=1) {
    return new THREE.Color(hex).multiplyScalar(lum);
  }
  const choose = (colors,variation=.12) => tint(colors[Math.floor(rand()*colors.length)],1+(rand()-.5)*variation);
  const front=(x,y,z)=>[x,y,z], up=(x,y,z)=>[x,z,-y];
  function face(m,c,p,scale=1) {
    const a=p[0], b=p[1], d=p[2];
    const i=b[0]-a[0], j=b[1]-a[1], k=b[2]-a[2], l=d[0]-a[0], n=d[1]-a[1], o=d[2]-a[2];
    const nx=Math.abs(j*o-k*n), ny=Math.abs(k*l-i*o), nz=Math.abs(i*n-j*l);
    const u=nx>ny && nx>nz?2:0, v=ny>=nx && ny>nz?2:1;
    function put(q) {
      m.p.push(...q);
      if(m.m.map===bond) m.uv.push(q[u]/2.08,(q[v]-.61)/1.56);
      else m.uv.push(q[u]*.81,q[v]*.81);
      m.c.push(c.r*scale,c.g*scale,c.b*scale);
    }
    for(let r=2;r<p.length;++r) {
      put(a); put(p[r-1]); put(p[r]);
    }
  }
  function join(m,c,a,b,lum=1) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(m,c,[a[i],a[j],b[j],b[i]],lum);
    }
  }
  // Offset the cap along the two meeting edge normals to preserve bevel width.
  function solid(m,c,points,z0,z1,bevel=0,frame=front) {
    const len=points.length;
    if (points.reduce((a,[x,y],i)=>a+x*points[(i+1)%len][1]-y*points[(i+1)%len][0],0)<0)
      points=points.slice().reverse();
    const ring = (z,inset)=>points.map(([x,y],i)=>{
      if(!inset) return frame(x,y,z);
      const [u,v]=points[(i+len-1)%len], [s,t]=points[(i+1)%len];
      const l=Math.hypot(x-u,y-v), r=Math.hypot(s-x,t-y);
      const a=(v-y)/l, b=(x-u)/l, d=(y-t)/r, e=(s-x)/r;
      const shift=inset/Math.max(.32,1+a*d+b*e);
      return frame(x+(a+d)*shift,y+(b+e)*shift,z);
    });
    const a=ring(z0,bevel), b=ring(z1,bevel);
    face(m,c,a.slice().reverse()); face(m,c,b);
    if(bevel>0) {
      const low=ring(z0+bevel,0), high=ring(z1-bevel,0);
      join(m,c,a,low,1.06); join(m,c,low,high); join(m,c,high,b,1.06);
    } else join(m,c,a,b);
  }
  function rect(x,y,w,h) {
    return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  }
  function block(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,y,w,h),z-d/2,z+d/2,b);
  }
  function tile(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,-z,w,d),y-h/2,y+h/2,b,up);
  }
  function round(m,c,x,y,r,lo,hi,sides=12,b=0,frame=front) {
    const pts=Array.from({length:sides},(_,i)=>{
      const a=2*pi*(i+.5)/sides;
      return [x+r*cos(a),y+r*sin(a)];
    });
    solid(m,c,pts,lo,hi,b,frame);
  }
  function assemble() {
    for(const {m,p,c,uv} of batches) if(p.length) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      model.add(mesh);
    }
    return model;
  }

  // English garden-wall bond. Headers tie each third course through the wall.
  function brickwork() {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=1024; c.height=768;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#937764'; ctx.fillRect(0,0,1024,768);
    const colors=['#b75d41','#bc6346','#b35943','#a64f39','#a65740','#b65a40','#b0604a','#b5583e','#984937'];
    const paint=(x,y,w,h,cut,c)=>{
      ctx.beginPath(); ctx.moveTo(x+cut,y);
      ctx.lineTo(x+w-cut,y); ctx.lineTo(x+w,y+cut);
      ctx.lineTo(x+w,y+h-cut); ctx.lineTo(x+w-cut,y+h);
      ctx.lineTo(x+cut,y+h); ctx.lineTo(x,y+h-cut); ctx.lineTo(x,y+cut);
      ctx.closePath(); ctx.fillStyle=c; ctx.fill();
    };
    for(let j=0;j<18;j++) {
      const y=j*c.height/18, step=j%3===2?64:128, shift=j%3===2?-32:(j%3)*-64;
      for(let i=0;i<c.width/step;i++) {
        const x=i*step+shift;
        const hue=colors[Math.floor(rand()*colors.length)], h=c.height/18-4, w=step-4;
        const cut=1.8+rand()*3.1;
        for(const a of x<0?[x,x+c.width]:[x]) {
          paint(a+2,y+.8,w,h+3,cut,'#784635');
          paint(a+1.5,y+2,w,h,cut,'#d48c66');
          paint(a+3.5,y+4,w-3,h-3,cut,hue);
        }
      }
    }
    const pixels=ctx.getImageData(0,0,1024,768);
    for(let k=0;k<pixels.data.length;k+=4) {
      const x=(k/4)%1024, y=Math.floor(k/4096);
      const tone=19*(rand()-.5)+4*cos(.031*x+.065*y)+3*sin(.06*x+1.5*sin(.1*y));
      for(let j=0;j<3;j++) pixels.data[k+j]+=tone;
    }
    ctx.putImageData(pixels,0,0);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }

  model.name='Bonded brick viaduct • single bay';
  const bond=brickwork();
  const brick=finish('Soot-stained stock brick in lime mortar',.94,0,bond);
  const arch=finish('Rubbed red brick voussoirs',.86);
  const darkStone=finish('Blue-black engineering block',.83);
  const coping=finish('Cut sandstone coping and imposts',.85);
  const iron=finish('Bottle green drain castings',.48,.45,null);
  const brass=finish('Rust-brown gunmetal bolts',.43,.61,null);
  const wall=tint(bond?'#ffffff':'#ad563b');
  const red=['#b85b3b','#c65c3b','#b65233','#b45134','#c56744','#b95739'];
  const oxblood=['#8d4032','#a74c35','#97432d','#a64832','#9c4933'];
  const blue=['#58636a','#656b6e','#5d666c','#5c686b'];
  const sand=['#d8bf91','#dbc196','#cab18a','#d4ba8b'];
  const pale=tint('#dec69c'), putty=tint('#b2956f');
  const paint=tint('#234c4a'), patina=tint('#36746c');
  const bolt=tint('#c18847'), drain=tint('#273735');
  const S=2.35, R=1.335, at=(r,a)=>[r*cos(a),S+r*sin(a)];
  const segment=(a,b,r,t)=>[at(r,a),at(t,a),at(t,b),at(r,b)];

  // The brick core extends behind the two archivolt rings. Its face and
  // the return walls share a continuous coursing grid at the spring line.
  for(let i=0;i<35;i++) {
    const a=pi*i/35, b=pi*(i+1)/35;
    const [x0,y0]=at(R+.022,a), [x1,y1]=at(R+.022,b);
    solid(brick,wall,[[x0,y0],[x1,y1],[x1,4.244],[x0,4.244]],-1.53,1.53);
    // Running bond under the vault, with a little soot in the centre.
    const n=7+i%2;
    for(let j=0;j<n;j++) {
      const z0=-1.323+j*2.646/n, z1=-1.323+(j+1)*2.646/n;
      solid(arch,choose(oxblood).multiplyScalar(.69+Math.abs(z1+z0)*.126),
            segment(a+.0007,b-.0007,R,R+.067),z0,z1,.005);
    }
  }
  for(const side of [-1,1]) {
    const edge=w=>side*(2-w/2);
    const w=2-R;
    block(brick,wall,edge(w),1.367,0,w,1.59,3.06);
    block(brick,wall,edge(w-.022),3.294,0,w-.022,1.888,3.06);
    // Granite foot course, chamfered plinth, and pale projecting spring band.
    for(const [y,h,d,width,n,swatch] of [
      [0,.184,3.386,.794,6,blue],[.184,.173,3.31,.747,7,blue],[.357,.141,3.255,.713,6,blue],
      [.498,.114,3.34,.783,7,sand],[2.115,.06,3.17,.72,6,oxblood],
      [2.175,.126,3.292,.781,7,sand],[2.301,.049,3.236,.747,6,sand]
    ]) {
      const m=swatch===blue?darkStone:swatch===sand?coping:arch;
      for(let j=0;j<n;j++) {
        tile(m,choose(swatch).multiplyScalar(y===0?.78:1),edge(width),y+h/2,
              -d/2+d*(j+.5)/n,width,h,d/n-.002,Math.min(.014,h*.17));
      }
    }
    for(const sign of [-1,1]) {
      const sigZ=(near,far)=>sign>0?[near,far]:[-far,-near];
      // Alternating bullnose quoins strike the edges of the piers.
      for(let j=0;j<17;j++) {
        const y=.61+(j+.5)*1.5/17, length=j%2?.103:.194;
        for(const x of [edge(length),side*(R+length/2)]) {
          block(arch,choose(j<3?oxblood:red),x,y,sign*1.539,length-.003,.084,.024,.006);
        }
      }
      // A round cast tie plate takes the cross-bolt at each haunch.
      const x=side*1.336, y=3.704;
      round(iron,paint,x,y,.185,...sigZ(1.522,1.563),16,.008);
      round(iron,patina,x,y,.154,...sigZ(1.549,1.577),16,.006);
      round(iron,paint,x,y,.122,...sigZ(1.574,1.584),16,.003);
      round(brass,bolt,x,y,.067,...sigZ(1.579,1.618),6,.005);
      round(iron,paint,x,y,.036,...sigZ(1.613,1.638),10,.004);
      for(let i=0;i<6;i++)
        round(brass,bolt,x+.138*cos(i*pi/3),y+.138*sin(i*pi/3),.012,...sigZ(1.566,1.589),6);
    }
  }

  for(const sign of [-1,1]) {
    const depth=(lo,hi)=>sign>0?[lo,hi]:[-hi,-lo];
    for(const [n,inside,outside,z,swatch] of [
        [35,R-.01,R+.198,1.637,red],
        [43,R+.20,R+.315,1.603,oxblood],
        [43,R+.319,R+.386,1.62,sand]
    ]) {
      for(let i=0;i<n;i++) {
        const a=i*pi/n, b=(i+1)*pi/n;
        const c=choose(swatch,.14);
        if(i===Math.floor(n/2)) continue;
        solid(swatch===sand?coping:arch,c,
          segment(a+.001,b-.001,inside,outside),...depth(n===35?1.314:1.503,z),.006);
      }
    }
    // A projecting wedge key with relieved central panel.
    const key=(half,r,t)=>segment(pi/2-half,pi/2+half,r,t);
    solid(coping,pale,key(.083,R-.056,R+.438),...depth(1.307,1.691),.016);
    solid(coping,putty,key(.061,R+.005,R+.356),...depth(1.685,1.705),.007);
    solid(coping,pale,key(.044,R+.045,R+.328),...depth(1.702,1.721),.006);
    for(let j=0;j<16;j++) {
      const x=-1.875+.25*j;
      block(arch,choose(oxblood),x,4.164,sign*1.572,.244,.085,.166,.007);
      block(arch,choose(red),x,4.255,sign*1.571,.157,.154,.225,.008);
    }
    for(let j=0;j<12;j++)
      block(arch,choose(red),-2+(j+.5)/3,4.355,sign*1.588,.329,.102,.218,.009);
  }
  block(brick,wall,0,4.313,0,4,.17,3.027);
  block(darkStone,tint('#586064'),0,4.412,0,4,.057,3.37,.007);
  // Continuous level deck at the interface with the upper track or roadway.
  for(let i=0;i<8;i++)
    tile(coping,choose(sand),-1.75+.5*i,4.517,0,.498,.166,3.44,.016);

  // Mirrored cast-iron rainwater leaders. The elbows clear the plinth,
  // and each stepped hopper meets the edge of the deck.
  for(const sign of [-1,1]) {
    const x=-sign*1.815, z=sign*1.775;
    const upright=(c,r,y0,y1)=>round(iron,c,x,-z,r,y0,y1,12,.005,up);
    upright(paint,.064,.528,3.899);
    for(const y of [.742,1.757,2.674,3.627]) {
      block(iron,paint,x,y,sign*1.55,.249,.102,.076,.008);
      block(iron,paint,x,y,sign*1.652,.077,.063,.249,.008);
      for(const s of [-1,1])
        round(brass,bolt,x+s*.091,y,.019,sign>0?1.568:-1.602,sign>0?1.602:-1.568,6);
      upright(patina,.083,y-.044,y+.044);
      upright(paint,.091,y+.029,y+.061);
    }
    // Cast swan-neck and dark outlet.
    let last;
    const elbow=(a,r,D)=>Array.from({length:12},(_,i)=>{
      const v=i*pi/6;
      return [x+r*cos(v),.535-(.134+r*sin(v))*sin(a),
              z+sign*(.134-(.134+r*sin(v))*cos(a)+D)];
    });
    for(let k=0;k<=6;k++) {
      const ring=elbow(k*pi/12,.064,0);
      if(last) join(iron,paint,...(sign>0?[ring,last]:[last,ring]));
      last=ring;
    }
    for(const [r,a,b,c] of [[.075,.126,.217,paint],[.084,.201,.233,patina],[.059,.229,.238,drain]]) {
      round(iron,c,x,.401,r,sign>0?z+a:z-b,sign>0?z+b:z-a,12,.003);
    }
    upright(patina,.086,3.838,3.938);
    const lower=rect(x,-z,.159,.16).map(([u,v])=>up(u,v,3.919));
    const upper=rect(x,-z,.298,.262).map(([u,v])=>up(u,v,4.1));
    join(iron,patina,lower,upper);
    face(iron,paint,lower.slice().reverse());
    tile(iron,paint,x,4.148,z,.292,.118,.259,.011);
    tile(iron,patina,x,4.218,z,.327,.051,.305,.009);
    tile(iron,drain,x,4.244,z,.268,.007,.244,.002);
  }
  return assemble();
}
