import * as THREE from 'three';

// 4 x 4 m wagon road, X travel, 3 m dirt carriageway at y=0.
// X edges repeat, including the two wheel channels and the shape of the banks.
export const view=[.67,1.35,1];

export function createProp(){
  const road=new THREE.Group();
  road.name='Cart track in sun-baked clay';
  let seed=34642;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const tint=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const sat=t=>Math.min(1,Math.max(t,0));
  function ramp(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
  function noise(x,z,n){
    x=(x+2)*n*.25;z=z*n*.25+32.417;
    const i=Math.floor(x),j=Math.floor(z),u=ramp(0,1,x-i),v=ramp(0,1,z-j);
    const h=(a,b)=>{
      let l=Math.imul((a%n+n)%n,374761393)+Math.imul(b,668265263);
      l=Math.imul(l^(l>>>13),1274126177);
      return ((l^(l>>>16))>>>0)/2147483648-1;
    };
    return ((1-u)*h(i,j)+u*h(i+1,j))*(1-v)+((1-u)*h(i,j+1)+u*h(i+1,j+1))*v;
  }
  const steps=[
    [-1.83,.099,-.12],[-1.59,-.161,.12],[-1.02,.106,.19],[-.68,-.119,.01],
    [-.18,.144,.12],[.07,-.088,-.14],[.64,.189,-.05],[.93,-.094,.09],
    [1.47,.136,-.25],[1.76,-.153,.10]
  ];
  // The complete path of both rims meanders a little. A faint older rut
  // drifts further out and vanishes where the clay has dried out.
  function drift(x){
    const u=(x+2)*Math.PI*.5;
    return .068*Math.sin(u)+.024*Math.sin(2*u)+.019*noise(x,3,8);
  }
  function ground(x,z){
    const p=z-drift(x);
    const s=Math.sign(p),d=Math.abs(p);
    const a=noise(x,z,5),b=noise(x,z,11),f=noise(x,z,26),g=noise(x,z,58);
    const old=.5+.35*a+.15*b;
    const r=d-.72-.008*noise(x,s,12),u=Math.abs(r);
    const body=1-ramp(.06,.325+.077*b,u);
    const track=1-ramp(.03,.086+.012*noise(x,s,17),u);
    const lip=1-ramp(0,.075+.013*f,Math.abs(u-.115-.013*b));
    const second=(1-ramp(.018,.112,Math.abs(r-.322-.075*a)))*old;
    const walk=1-ramp(.12,.46+.054*a,d);
    const edge=Math.abs(z)+.112*a+.045*b+.045*f;
    const grass=ramp(1.395,1.70,edge);
    const bank=ramp(1.28,1.81,edge);
    const rough=.74+.9*bank+.65*lip-.39*walk-.33*body;
    let y=.013*a+(.009*b+.01*f+.005*g)*rough;
    y+=bank*(.049+.019*noise(x,z,6))-.012*walk-.021*body;
    y-=track*(.049+.012*a+.006*b);
    y+=lip*(.027+.014*b+.011*g)-second*.021;
    let mark=0;
    if(d<.45){
      for(const [hx,hz] of steps){
        const t=((x-hx)/.126)**2+((z-hz)/.103)**2;
        mark+=1-ramp(.12,1.25,t);
      }
      y-=.015*mark;
    }
    let c=tint(0xaf794e).lerp(tint(0xc89663),.65*walk+.38*body);
    c.lerp(tint(0x965b3c),second*.82);
    c.lerp(tint(0xd19963),lip*.78);
    c.lerp(tint(0x764229),.94*track);
    c.lerp(tint(0x746336),ramp(1.16,1.67,edge)*.82);
    c.lerp(tint(0x586e31).lerp(tint(0xa39a49),.41+.37*a+.12*g),grass);
    c.multiplyScalar(1+.145*a+.117*b+.078*f+.06*g-.15*mark-.12*lip*b);
    return {y,c};
  }
  // Build the worn surface as a continuous triangulated skin. Extra
  // contour rows follow each rut instead of stair-stepping over the ridges.
  const pos=[],rgb=[],uv=[],index=[];
  const half=[0,.048,.096,.144,.192,.24,.29,.34,.39,.44,.49,.53,.57,.602,.63,.65,.667,.685,
    .704,.72,.736,.755,.773,.79,.81,.838,.865,.898,.934,.97,1.009,1.05,1.095,1.14,1.19,
    1.24,1.29,1.34,1.39,1.44,1.49,1.54,1.59,1.64,1.69,1.74,1.79,1.84,1.89,1.945,2];
  const rows=half.slice(1).reverse().map(z=>-z).concat(half);
  const nx=72,nz=rows.length-1;
  const grid=[];
  for(let i=0;i<=nx;i++){
    const x=4*i/nx-2;
    const row=[];
    for(let j=0;j<=nz;j++){
      const v=rows[j],z=v+drift(x)*(1-ramp(1.17,1.84,Math.abs(v)));
      const {y,c}=ground(x,z);
      pos.push(x,y,z);row.push([x,y,z]);rgb.push(c.r,c.g,c.b);
      uv.push(.5+x/4,.5-z/4);
      if(i<nx&&j<nz){
        const a=i*(nz+1)+j,b=a+nz+1;
        if((i+j)%2)index.push(a,a+1,b+1,a,b+1,b);
        else index.push(a,a+1,b,a+1,b+1,b);
      }
    }
    grid.push(row);
  }
  const skin=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])skin.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  skin.setIndex(index);skin.computeVertexNormals();
  const normals=skin.getAttribute('normal');
  for(let j=0;j<=nz;j++){
    const k=j+nx*(nz+1);
    const a=new THREE.Vector3().fromBufferAttribute(normals,j).add(new THREE.Vector3().fromBufferAttribute(normals,k)).normalize();
    for(const l of [j,k])normals.setXYZ(l,a.x,a.y,a.z);
  }
  const batch=(name,roughness=.89,side=THREE.FrontSide)=>({
    mat:new THREE.MeshStandardMaterial({name,roughness,side,vertexColors:true}),p:[],c:[]
  });
  const section=batch('Layers of cut earth');
  const gravel=batch('Rough flint and clay clods');
  const green=batch('Bents and wild oat grass',.85,THREE.DoubleSide);
  const bloom=batch('White roadside clover',.7,THREE.DoubleSide);
  function tri(m,a,b,c,A,B=A,C=A){
    m.p.push(...a,...b,...c);
    for(const v of [A,B,C])m.c.push(v.r,v.g,v.b);
  }
  const rim=grid[0].slice(0,-1).concat(grid.slice(0,-1).map(row=>row[nz]),grid[nx].slice(1).reverse(),grid.slice(1).reverse().map(row=>row[0]));
  const layers=rim.map(([x,y,z])=>{
    const d=noise(x,z,6),f=noise(x,z,14);
    return [[x,-.23,z],[x,-.174+.011*d+.006*f,z],[x,-.151+.013*d+.009*f,z],[x,-.115+.007*f,z],[x,y,z]];
  });
  for(let i=0;i<rim.length;i++){
    const a=layers[i],b=layers[(i+1)%rim.length];
    const tone=[0x734d37,0xa16b43,0x916345,0x93613d];
    for(let k=0;k<4;k++){
      const c=tint(tone[k],.94+.12*rand()),d=tint(c,k===3?1.32:1.06);
      tri(section,a[k],b[k],b[k+1],c,c,d);
      tri(section,a[k],b[k+1],a[k+1],c,d,d);
    }
  }
  const bot=[[-2,-.23,-2],[2,-.23,-2],[2,-.23,2],[-2,-.23,2]];
  tri(section,bot[0],bot[1],bot[2],tint(0x684733));tri(section,bot[0],bot[2],bot[3],tint(0x684733));
  const shadows=[];
  function chip(x,z,size){
    if(Math.max(Math.abs(x),Math.abs(z))+1.2*size>1.996)return;
    const {y}=ground(x,z),w=size*(.5+.48*rand()),a=rand()*6.283;
    const c=tint(pick([0xc09b71,0x9e835f,0x777264,0xa78b6b,0xa36946,0x965738,0xcdac7b]),.81+rand()*.32);
    const count=size>.04?6:4;
    const sides=[];
    const peak=[x+.12*size,y+.63*size,z-.07*w];
    for(let i=0;i<count;i++){
      const t=6.283*i/count+.26*rand(),u=size*Math.sin(t)*(.79+.34*rand()),v=w*Math.cos(t);
      const dx=u*Math.cos(a)+v*Math.sin(a),dz=-u*Math.sin(a)+v*Math.cos(a);
      sides.push([[x+dx,y-size*.5-.006,z+dz],[x+dx*.85,y+(.14+.35*rand())*size,z+dz*.85]]);
    }
    for(let i=0;i<count;i++){
      const [a,b]=sides[i],[d,e]=sides[(i+1)%count],foot=tint(c,.35),top=tint(c,.92+.16*rand());
      tri(gravel,a,d,b,foot,foot,c);tri(gravel,b,d,e,c,foot,c);tri(gravel,b,e,peak,top,top,tint(c,1.16));
    }
    shadows.push([x,z,size*1.58]);
  }
  for(let i=0;i<55;i++){
    const x=rand()*3.86-1.93,s=i%2?-1:1;
    const z=s*(i<30?1.26+.57*rand():.34+.18*rand())+drift(x);
    const rad=i<30?.028+.059*rand():.017+.019*rand();
    chip(x,z,rad);
    for(let j=0;j<2;j++)chip(x+rand()*.22-.11,z+rand()*.18-.09,rad*(.25+.38*rand()));
  }
  for(let i=0;i<34;i++){
    const x=rand()*3.85-1.93;
    chip(x,drift(x)+(i%2?1:-1)*(.88+.32*rand()),rand()*.018+.014);
  }

  // Blade clusters and a handful of small pale clover flowers. Keep the
  // centre carriageway clear so the narrow iron-tyre impressions read.
  function tuft(x,z,s,flower){
    const y=ground(x,z).y-.012;
    const c=pick([0x889831,0xb4a841,0x788531,0x8a913c,0xa2a54e,0xb69738,0x687436]);
    const root=tint(0x524621),sun=tint(c,1.46),middle=tint(c,.92);
    shadows.push([x,z,s*.71]);
    for(let j=0;j<6;j++){
      const t=j+rand(),dx=Math.cos(t),dz=Math.sin(t);
      const h=s*(.62+.67*rand()),w=.072*s+.003,reach=s*(.28+.39*rand());
      const p=(len,off,rise)=>[x+len*dx+off*dz+.11*rise,y+rise,z+len*dz-off*dx];
      const a=p(.18*reach,-w,0),b=p(.18*reach,w,0),d=p(.49*reach,-w*.7,.61*h),e=p(.49*reach,w*.7,.61*h),tip=p(reach,0,h*.85);
      tri(green,a,b,d,root,root,middle);tri(green,d,b,e,middle,root,middle);tri(green,d,e,tip,middle,middle,sun);
    }
    if(!flower)return;
    const h=y+s*1.2;
    tri(green,[x-.006,y,z],[x+.007,y,z],[x+.013,h,z],root,middle,middle);
    const p=(t,r,dy)=>[x+.013+r*Math.sin(t),h+dy,z+r*Math.cos(t)];
    for(let j=0;j<5;j++){
      const t=j*Math.PI*.4;
      const left=p(t-.54,.017,.004),right=p(t+.54,.017,.004);
      tri(bloom,left,p(t,.029,.008),right,tint(0xfbecc5));
      tri(bloom,p(t,0,0),left,right,tint(0xe4a637),tint(0xffefcf),tint(0xffefcf));
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<17;i++){
      const x=3.58*rand()-1.79,z=s*(1.57+.23*rand());
      const scale=.068+rand()*.096;
      for(let k=0;k<5;k++){
        const a=rand()*.21-.105,b=rand()*.11-.055;
        tuft(x+a,z+b,scale*(.52+.63*rand()),i%5===2&&k<3);
      }
    }
    for(let i=0;i<16;i++)tuft(3.8*rand()-1.9,s*(1.26+.48*rand()),.036+.06*rand(),false);
  }

  function dust(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#faf7f2';ctx.fillRect(0,0,1024,1024);
    ctx.translate(512,512);ctx.scale(256,256);
    for(let i=0;i<32000;i++){
      const x=rand()*4-2,z=rand()*4-2;
      const k=i<3700?.085:i<8000?.021:.009;
      const w=(.24+rand())*k,h=w*(.16+.64*rand());
      ctx.fillStyle=rand()>.37?(k>.022?'rgba(107,79,54,.047)':'rgba(89,64,44,.16)'):'rgba(255,255,255,.58)';
      ctx.beginPath();ctx.moveTo(x-w,z);ctx.lineTo(x-.32*w,z-h);ctx.lineTo(x+w,z-.3*h);
      ctx.lineTo(x+.58*w,z+h*.52);ctx.lineTo(x-.48*w,z+h*.7);ctx.fill();
    }
    // Directional, broken scoring along the bottom of the ruts.
    ctx.lineWidth=.006;
    for(let i=0;i<330;i++){
      const x=rand()*4-2,z=(i%2?1:-1)*(.66+.13*rand());
      const len=.045+rand()*.31;
      ctx.strokeStyle=rand()<.4?'rgba(255,245,225,.48)':'rgba(74,49,33,.22)';
      ctx.beginPath();ctx.moveTo(x,drift(x)+z);
      for(let j=1;j<=6;j++){
        const u=x+j*len/6;ctx.lineTo(u,drift(u)+z+rand()*.004);
      }
      ctx.stroke();
    }
    for(const [x,z,s] of shadows){
      const grad=ctx.createRadialGradient(x,z,0,x,z,s);
      grad.addColorStop(0,'rgba(56,36,20,.57)');grad.addColorStop(1,'rgba(90,57,33,0)');
      ctx.fillStyle=grad;ctx.fillRect(x-s,z-s,s*2,s*2);
    }
    for(const [x,z,r] of steps){
      ctx.save();ctx.translate(x,z);ctx.rotate(r);
      ctx.globalAlpha=.38+.57*rand();
      const scale=.86+.23*rand();
      ctx.scale(scale,scale);
      ctx.lineCap='round';
      for(const [offset,width,c] of [[.01,.031,'#fff9e6'],[0,.024,'#a8836f'],[-.004,.013,'#715746']]){
        ctx.strokeStyle=c;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(-.072,-.056+offset);ctx.bezierCurveTo(.12,-.117+offset,.12,.117+offset,-.072,.056+offset);ctx.stroke();
      }
      for(const s of [-1,1])for(const k of [-.04,-.01,.02]){
        ctx.fillStyle='#503e2c';ctx.fillRect(k,s*.063-.005,.01,.01);
      }
      for(let j=0;j<72;j++){
        const u=.19*rand()-.095,v=.18*rand()-.09;
        ctx.fillStyle=rand()<.27?'#a9896d':'#f4ede6';
        ctx.fillRect(u,v,.004+.014*rand(),.004+.009*rand());
      }
      ctx.restore();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Packed dust, scoring and shod hoof marks';
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const soil=new THREE.MeshStandardMaterial({name:'Iron-rutted ochre road',vertexColors:true,roughness:.91,map:dust()});
  const bed=new THREE.Mesh(skin,soil);bed.name=soil.name;road.add(bed);
  for(const m of [section,gravel,green,bloom]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.mat);mesh.name=m.mat.name;road.add(mesh);
  }
  return road;
}
