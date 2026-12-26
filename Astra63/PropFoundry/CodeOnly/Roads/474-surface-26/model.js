import * as THREE from 'three';

// 4 m x 4 m. A 3 m muddy road on X with matching transverse cut ends,
// nominal running level y=0. The rainwater sits 27 mm below road level.
export const view=[.59,1.37,1];

export function createProp(){
  const road=new THREE.Group();
  road.name='Rain-soaked road and puddles';
  let seed=47443;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const tint=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  function ramp(a,b,x){
    const t=Math.max(0,Math.min((x-a)/(b-a),1));return t*t*(3-2*t);
  }
  // The lane continues across the X seams. Its shallow, compressed
  // margins show through the puddles where the rain has softened the silt.
  function noise(x,z,n,aspect=1){
    x=(x+2)*n/4;z=(z+2)*n*aspect/4+.718;
    const i=Math.floor(x),j=Math.floor(z),u=ramp(0,1,x-i),v=ramp(0,1,z-j);
    const hash=(a,b)=>{
      let p=Math.imul((a%n+n)%n,277803737)+Math.imul(b,668265263);
      p=Math.imul(p^(p>>>13),1274126177);
      return ((p^(p>>>16))>>>0)/2147483648-1;
    };
    return ((1-u)*hash(i,j)+u*hash(i+1,j))*(1-v)+((1-u)*hash(i,j+1)+u*hash(i+1,j+1))*v;
  }
  const level=-.027;
  // Overlapping hollows form broad asymmetric pools connected by narrow
  // channels. Smaller depressions collect rain at their edges.
  const hollows=[
    [-.39,.35,.91,.46,-.13],[-1.03,.55,.44,.415,.24],[-.11,.062,.51,.34,-.15],
    [-.31,.773,.38,.245,.18],[-1.49,.65,.238,.147,-.23],
    [.75,-.774,.882,.36,.17],[.291,-.84,.53,.22,-.23],[1.226,-.62,.394,.28,-.14],
    [1.14,.647,.476,.324,-.24],[1.49,.52,.255,.183,.36],[.858,.84,.19,.14,-.17],
    [-1.18,-.78,.455,.265,-.36],[-1.42,-.88,.269,.165,.21],
    [-.66,-.603,.169,.115,-.3],[.56,1.086,.131,.093,.43],[1.55,-.073,.129,.084,-.12]
  ].map(([x,z,rx,rz,t])=>({x,z,rx,rz,c:Math.cos(t),s:Math.sin(t)}));
  function ground(x,z){
    const a=noise(x,z,6),b=noise(x,z,13),c=noise(x,z,27),f=noise(x,z,49);
    const d=noise(x,z,9,3.45);
    let r=4;
    for(const h of hollows){
      const u=x-h.x+.057*b+.031*c,v=z-h.z+.062*a+.024*c;
      const q=((u*h.c+v*h.s)/h.rx)**2+((v*h.c-u*h.s)/h.rz)**2;
      r=Math.min(r,q);
    }
    r=Math.sqrt(r)+.184*b+.093*c+.056*f;
    r+=ramp(1.76,1.93,Math.abs(x));
    const margin=Math.abs(z)+.13*a+.05*b+.048*f;
    const bank=ramp(1.24,1.94,margin),sod=ramp(1.391,1.74,margin);
    const wear=(1-ramp(.09,.36,Math.abs(Math.abs(z+.083*a)-.708)));
    const mud=.011*a+.014*b+.009*c+.008*f+.012*d;
    const rim=1-ramp(.022,.26,Math.abs(r-1.294));
    const plain=Math.max(-.021,.008+mud-.018*wear+.05*bank+.012*rim);
    const bowl=level+Math.max(-.064,(r-1)*.144);
    const y=plain+(Math.min(plain,bowl)-plain)*(1-ramp(1.34,1.76,r));
    const wet=1-ramp(.98,1.44,r);
    const col=tint(0x975f3e).lerp(tint(0x764731),wear*.68);
    col.lerp(tint(0xa5774f),rim*.64);
    col.lerp(tint(0x573928),.83*wet);
    col.lerp(tint(0x766133),bank*.72);
    col.lerp(tint(0x4d622e).lerp(tint(0x879046),.43+.36*b+.2*f),sod);
    col.multiplyScalar(.99+.157*a+.145*b+.094*c+.116*f+.095*d);
    return {p:[x,y,z],col,wet};
  }

  const batch=(name,roughness,metalness=0,side=THREE.FrontSide)=>({
    mat:new THREE.MeshStandardMaterial({name,roughness,metalness,side,vertexColors:true}),p:[],rgb:[]
  });
  const stratum=batch('Cut loam and iron-rich subsoil',.93);
  const pool=batch('Rainwater over soft silt',.235,.18);
  const ripple=batch('Silver rain rings',.19,.27);
  const rocks=batch('Wet clay clods and flints',.48,.03);
  const reeds=batch('Rushes, sedge and meadow grass',.81,0,THREE.DoubleSide);
  const leaves=batch('Copper autumn leaves',.58,0,THREE.DoubleSide);
  const twig=batch('Wet willow twigs',.61,0,THREE.DoubleSide);
  function tri(m,a,b,c,A,B=A,C=A){
    m.p.push(...a,...b,...c);
    for(const t of [A,B,C])m.rgb.push(t.r,t.g,t.b);
  }
  function quad(m,a,b,c,d,A,B=A,C=A,D=A){
    tri(m,a,b,c,A,B,C);tri(m,a,c,d,A,C,D);
  }
  // Clip every submerged triangle at the actual water line. This leaves
  // a level, continuous surface with a shallow ochre edge and deeper blue
  // centre, even around little islands of displaced mud.
  function glass([x,y,z]){
    const deep=ramp(0,.054,level-y),cloud=noise(x,z,4,1.4)+noise(x,z,8,2)*.20;
    const sky=tint(0x405958).lerp(tint(0x81999a),ramp(-.5,.75,cloud));
    const c=tint(0x65492b).lerp(sky,deep);
    c.multiplyScalar(.67+.27*deep+.12*z+.14*noise(x,z,7,4));
    return {p:[x,level,z],c};
  }
  function fillPool(vertices){
    if(vertices.every(p=>p[1]>=level))return;
    const out=[];
    for(let j=0;j<3;j++){
      const a=vertices[j],b=vertices[(j+1)%3];
      if(a[1]<level)out.push(glass(a));
      if((a[1]<level)!==(b[1]<level)){
        const t=(level-a[1])/(b[1]-a[1]);
        out.push(glass([a[0]+t*(b[0]-a[0]),level,a[2]+t*(b[2]-a[2])]));
      }
    }
    for(let i=1;i<out.length-1;i++){
      const a=out[0],b=out[i],c=out[i+1];
      tri(pool,a.p,b.p,c.p,a.c,b.c,c.c);
    }
  }
  const res=80,n=res+1,pos=[],rgb=[],uv=[],indices=[],grid=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=i*4/res-2,z=j*4/res-2;
    const jitter=i*j*(res-i)*(res-j)!==0 ? .013 : 0;
    const g=ground(x+(random()-.5)*jitter,z+(random()-.5)*jitter);
    grid.push(g.p);pos.push(...g.p);rgb.push(g.col.r,g.col.g,g.col.b);uv.push(.5+.25*g.p[0],.5-.25*g.p[2]);
  }
  function cell(a,b,c){
    indices.push(a,b,c);fillPool([grid[a],grid[b],grid[c]]);
  }
  for(let i=0;i<res;i++)for(let j=0;j<res;j++){
    const a=i*n+j,b=a+n;
    if((i+j)%2){cell(a,a+1,b+1);cell(a,b+1,b)}
    else {cell(a,a+1,b);cell(b,a+1,b+1)}
  }
  const skin=new THREE.BufferGeometry();
  for(const [name,attr,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])skin.setAttribute(name,new THREE.Float32BufferAttribute(attr,size));
  skin.setIndex(indices);skin.computeVertexNormals();
  const normal=skin.getAttribute('normal');
  for(let j=0;j<n;j++){
    const k=j+res*n;
    const p=new THREE.Vector3().fromBufferAttribute(normal,j).add(new THREE.Vector3().fromBufferAttribute(normal,k)).normalize();
    for(const l of [j,k])normal.setXYZ(l,p.x,p.y,p.z);
  }
  const ring=[];
  for(let i=0;i<res;i++)ring.push(grid[i]);
  for(let i=0;i<res;i++)ring.push(grid[i*n+res]);
  for(let i=res;i>0;i--)ring.push(grid[res*n+i]);
  for(let i=res;i>0;i--)ring.push(grid[i*n]);
  const walls=ring.map(([x,y,z])=>{
    const f=noise(x,z,7),d=noise(x,z,16);
    return [[x,-.23,z],[x,-.161+.015*f+.006*d,z],[x,-.134+.016*f+.01*d,z],
      [x,-.064+.019*f+.015*d,z],[x,y,z]];
  });
  for(let i=0;i<walls.length;i++){
    const a=walls[i],b=walls[(i+1)%walls.length];
    for(let j=0;j<4;j++){
      const c=tint([0x624131,0x885634,0x79513a,0x72442e][j],.95+.1*random()),d=tint(c,1.16);
      quad(stratum,a[j],b[j],b[j+1],a[j+1],c,c,d,d);
    }
  }
  quad(stratum,[-2,-.23,-2],[2,-.23,-2],[2,-.23,2],[-2,-.23,2],tint(0x55392b));
  // Broken crescents catch the light on a few overlapping rain rings.
  function rain(x,z,radii){
    for(const r of radii){
      const count=Math.floor(14+70*r),w=.006+.019*r;
      for(const [angle,sweep,c] of [[.17,2.25,0xcee0da],[3.16,2.09,0xb0ccce],[5.43,.41,0xbed4ce]]){
        const p=(i,d)=>[x+Math.sin(angle+sweep*i/count)*(r+d),level+.0013,z+Math.cos(angle+sweep*i/count)*(r+d)];
        for(let i=0;i<count;i++){
          const f=Math.sin(Math.PI*(i+.5)/count);
          const h=w*(.16+.9*f);
          const a=p(i,0),b=p(i+1,0);
          quad(ripple,p(i,-h),a,b,p(i+1,-h),tint(0x394f50));
          quad(ripple,a,p(i,h),p(i+1,h),b,tint(c,.72+f*.46));
        }
      }
    }
  }
  rain(-.785,.46,[.06,.122,.21]);
  rain(.813,-.738,[.047,.137]);
  rain(.036,.186,[.042,.095]);
  rain(1.319,.626,[.069,.123]);
  rain(-1.227,-.786,[.083]);
  const stains=[];
  // Small clusters of stones worn smooth by water, with angular lighter
  // tops and dark half-buried lower edges.
  function stone(x,z,r){
    if(Math.max(Math.abs(x),Math.abs(z))+1.3*r>1.99)return;
    const y=ground(x,z).p[1],c=tint(pick([0x684a37,0x785239,0xa67a50,0x685c4b,0x695a4f,0x7d8074,0x946648]));
    const count=r>.048?6:4,a=random()*Math.PI,t=.59+.33*random();
    const peak=[x+.06*r,y+.68*r,z-.12*r],sides=[];
    for(let i=0;i<count;i++){
      const u=i*2*Math.PI/count+.26*random(),l=r*(.82+.29*random());
      const dx=l*(Math.sin(u)*Math.cos(a)-t*Math.cos(u)*Math.sin(a)),dz=l*(Math.sin(u)*Math.sin(a)+t*Math.cos(u)*Math.cos(a));
      sides.push([[x+dx,y-r*.41-.007,z+dz],[x+dx*.79,y+r*(.24+.25*random()),z+dz*.79]]);
    }
    for(let i=0;i<count;i++){
      const [a,b]=sides[i],[d,e]=sides[(i+1)%count];
      const low=tint(c,.36),top=tint(c,1.21);
      quad(rocks,a,d,e,b,low,low,c,c);
      tri(rocks,b,e,peak,c,c,top);
    }
    stains.push([x,z,1.6*r]);
  }
  for(let i=0;i<46;i++){
    const x=random()*3.79-1.895,z=(i%2?1:-1)*(i<23?1.125+.627*random():.087+1.035*random());
    const r=i<23?.024+.067*random():.017+.033*random();
    stone(x,z,r);
    for(let k=0;k<2;k++)stone(x+.2*random()-.1,z+.16*random()-.08,r*(.29+.36*random()));
  }
  for(const [x,z,r] of [[-.267,.79,.088],[-.31,.747,.048],[.106,-.74,.071],[1.36,.46,.068],[-1.19,.38,.085]])stone(x,z,r);
  function sedge(x,z,s){
    const y=ground(x,z).p[1]-.014;
    const c=pick([0x586e32,0x6c7c38,0x8d8938,0x939a45,0x739039,0x57783b]);
    const base=tint(0x433c20),mid=tint(c,.94),tip=tint(c,1.61);
    for(let j=0;j<7;j++){
      const a=j*.897+random()*.5,dx=Math.sin(a),dz=Math.cos(a);
      const h=s*(.56+.67*random()),w=.01+.052*s,len=s*(.21+.58*random());
      const pt=(l,v,k)=>[x+l*dx+v*dz+.09*k,y+k,z+l*dz-v*dx];
      const a1=pt(len*.23,-w*.62,0),a2=pt(len*.23,w*.62,0);
      const b1=pt(len*.52,-w,.61*h),b2=pt(len*.52,w,.61*h),p=pt(len,0,h*.84);
      quad(reeds,a1,a2,b2,b1,base,base,mid,mid);
      tri(reeds,b1,b2,p,mid,mid,tip);
    }
    stains.push([x,z,s*.78]);
  }
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const x=-1.66+i*.30+.09*random(),z=s*(1.49+.21*random());
      for(let j=0;j<5;j++)sedge(x+random()*.24-.12,z+random()*.18-.09,.057+.113*random());
    }
    for(let j=0;j<11;j++)sedge(random()*3.7-1.85,s*(1.24+random()*.63),.046+random()*.07);
  }
  function branch(x,z,u,v,r){
    const p=(t,k)=>{
      const a=x+t*(u-x)+k*r*(v-z)/Math.hypot(u-x,v-z),b=z+t*(v-z)-k*r*(u-x)/Math.hypot(u-x,v-z);
      return [a,Math.max(ground(a,b).p[1],level)+r*(.51+.85*(1-Math.abs(k))),b];
    };
    for(let j=0;j<7;j++)for(const k of [-1,0]){
      const a=j/7,b=(j+1)/7;
      quad(twig,p(a,k),p(a,k+1),p(b,k+1),p(b,k),tint(k===0?0x6d4529:0x996643));
    }
  }
  branch(-1.62,1.38,-1.06,1.05,.014);
  branch(-1.37,1.23,-1.268,1.006,.009);
  branch(.67,-1.33,1.068,-1.46,.011);
  function leaf(x,z,r){
    const t=6.28*random(),u=Math.sin(t),v=Math.cos(t),c=pick([0xbc6226,0xcf832c,0xce943f,0x9b5525,0xdea746]);
    const pt=(a,b,h)=>{
      const s=x+r*(a*u+b*v),w=z+r*(a*v-b*u);
      return [s,Math.max(level,ground(s,w).p[1])+.004+h,w];
    };
    const path=[[-.78,0],[-.5,.39],[.2,.46],[.61,.22],[1,0],[.47,-.29],[.06,-.43],[-.58,-.32]];
    for(let j=0;j<8;j++){
      const a=pt(...path[j],0),b=pt(...path[(j+1)%8],0);
      tri(leaves,a,b,pt(.02,0,.014),tint(c,j<4?1.12:.74),tint(c),tint(c,1.27));
    }
    tri(leaves,pt(-1.25,0,0),pt(-.44,-.063,.008),pt(-.44,.063,.008),tint(0x75451e));
  }
  for(const [x,z,r] of [[-.354,.303,.089],[-.474,.242,.061],[1.17,-.616,.076],[-1.198,-.671,.046],[.906,.731,.066],
    [-1.12,1.19,.078],[-1.02,1.245,.054],[-.91,1.21,.064],[-1.67,1.01,.054],[.48,-1.53,.09],
    [.721,-1.452,.058],[1.54,1.146,.057],[-.632,-1.317,.078],[-.425,-1.248,.066]])leaf(x,z,r);
  for(let i=0;i<78;i++){
    const x=3.86*random()-1.93,z=2.68*random()-1.34;
    if(ground(x,z).p[1]>level-.01)stone(x,z,.014+.024*random());
  }
  // Fine broken streaks left by runoff and dark contact patches around
  // stones. The same wash crosses the cut ends without a colour border.
  function wash(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f9f8f4';ctx.fillRect(0,0,1024,1024);
    ctx.translate(512,512);ctx.scale(256,256);
    for(let i=0;i<24000;i++){
      const x=4*random()-2,z=4*random()-2,d=i<2700?.135:.018;
      const w=d*(.19+random()),h=w*(.11+random()*.43);
      ctx.fillStyle=random()<.4?'rgba(255,255,255,.48)':i<2700?'rgba(73,55,34,.055)':'rgba(88,69,52,.16)';
      ctx.beginPath();ctx.moveTo(x-w,z);ctx.lineTo(x-w*.35,z-h*.66);
      ctx.lineTo(x+w,z+.35*h);ctx.lineTo(x+.16*w,z+h);ctx.fill();
    }
    for(const [x,z,r] of stains){
      const grad=ctx.createRadialGradient(x,z,0,x,z,r);
      grad.addColorStop(0,'rgba(40,27,14,.7)');grad.addColorStop(1,'rgba(60,38,23,0)');
      ctx.fillStyle=grad;ctx.fillRect(x-r,z-r,r*2,r*2);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Rain-streaked clay';map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const earth=new THREE.MeshStandardMaterial({name:'Soft rain-darkened clay',vertexColors:true,roughness:.59,map:wash()});
  const bed=new THREE.Mesh(skin,earth);bed.name=earth.name;road.add(bed);
  for(const m of [stratum,pool,ripple,rocks,reeds,leaves,twig]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.rgb,3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.mat);mesh.name=m.mat.name;road.add(mesh);
  }
  return road;
}
