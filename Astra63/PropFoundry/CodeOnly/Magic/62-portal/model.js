import * as THREE from 'three';

// The Tidegate, a waystone planted by the navigators of the drowned forests.
export const view = [0.305, 0.254, 1];

const TAU = Math.PI * 2;
const {sin, cos, hypot, abs, min, max, floor, sqrt, pow, exp} = Math;
const C = 2.045;
const step = TAU / 16;
const saturate = v => max(0, min(1, v));
const lerp = (a,b,t) => a+(b-a)*t;
const tint = (color,t) => color.map(c => c*t);
const rgb = hex => new THREE.Color(hex).toArray();
const blend = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t));
const identity = (x,y,z) => [x,y,z];
const flat = (x,y,z) => [x,z,-y];
const polar = (a,r=1.91) => (x,y,z) => [sin(a+x/r)*(r+y), C+cos(a+x/r)*(r+y), z];
const offset = (cx,cy,angle=0) => (x,y,z) => [cx + x*cos(angle)-y*sin(angle), cy+x*sin(angle)+y*cos(angle), z];

function rng(seed) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// Periodic value noise. The same field supplies the mineral wash and the
// displacement in the spiral, at very different scales.
function field(seed){
  const random = rng(seed);
  const knots = Float32Array.from({length:65536},()=>random()-.5);
  return (x,y) => {
    const ix=floor(x), iy=floor(y);
    x-=ix; y-=iy;
    x*=x*(3-2*x); y*=y*(3-2*y);
    const i=ix&255, j=(ix+1)&255, u=(iy&255)<<8, v=((iy+1)&255)<<8;
    return lerp(lerp(knots[i|u],knots[j|u],x),lerp(knots[i|v],knots[j|v],x),y);
  };
}

function paintedTexture(size,paint){
  const sheet = document.createElement('canvas');
  sheet.width=sheet.height=size;
  const ctx = sheet.getContext('2d');
  paint(ctx,size);
  const texture=new THREE.CanvasTexture(sheet);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

function grit(){
  return paintedTexture(512,(ctx,n)=>{
    const noise=field(714);
    const img=ctx.createImageData(n,n), p=img.data;
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
      const xw=(x+y*.62), yw=y-x*.23;
      const a=noise(xw*.021,yw*.023), b=noise(xw*.05,yw*.092);
      const c=noise(xw*.18,yw*.26), d=noise(xw*.58,yw*.73);
      const value=228+33*a+21*b+11*c+8*d+(b+c>.45?7:0)-(b+c<-.48?9:0);
      p[k++]=value+10*b; p[k++]=value+2; p[k++]=value+4-9*a; p[k++]=255;
    }
    ctx.putImageData(img,0,0);
  });
}

function vortex(){
  return paintedTexture(1024,(ctx,n)=>{
    const noise=field(746);
    const random=rng(1115);
    const pix=ctx.createImageData(n,n), p=pix.data;
    const colors=[[6,5,30],[18,15,66],[44,26,125],[38,61,188],[11,123,220],[11,189,233],[44,239,246],[149,255,250],[238,255,247]];
    const m=n/2;
    for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i-m)/m, y=(j-m)/m;
      const r=sqrt(x*x+y*y);
      if(r>1.015){k+=4;continue;}
      const t=Math.atan2(y,x), w=Math.log(.21+r);
      const a=cos(t+3.6*w), b=sin(t+3.6*w);
      const h=noise(a*3+w,b*3-w);
      const f=noise(x*4,y*4);
      const eddy=noise(x*11+.7*h,y*11+.7*f);
      const swirl=t+4.36*w+.23*sin(t*3-4*r)+.33*h+.17*f+.07*eddy;
      const feather=noise(cos(swirl)*21+w*2,sin(swirl)*21-w*2);
      const vein=noise(cos(swirl)*63+w*3,sin(swirl)*63-w*3);
      const wave=cos(3*swirl+.24*feather);
      const lobe=cos(2*swirl+2.83*r+1.3);
      const glimmer=.9+.33*sin(3*t-2*r)+.29*cos(t+1);
      const strand=pow(max(0,wave),6)*glimmer;
      const halo=pow(max(0,lobe),13);
      let value=(.273+.212*r+.12*wave+.235*strand+.151*halo+.075*lobe
        +.135*feather+.065*vein+.17*f+.105*eddy+.11*h)*saturate((r-.066)*5.1);
      const fire=r+.033*f+.025*eddy+.008*vein;
      value+=.18*exp(-pow((fire-.167)/.036,2));
      value+=.32*pow(r,12)+.25*exp(-pow((fire-.953)/.015,2));
      value=saturate(value)*7.999;
      const I=floor(value), carbon=colors[I], aqua=colors[I+1];
      const violet=saturate(.5-.55*value/4 + .35*cos(1.2+t*2+6*r)+.21*f);
      p[k++]=lerp(carbon[0],aqua[0],value-I)+violet*74*saturate((r-.09)*8);
      p[k++]=lerp(carbon[1],aqua[1],value-I);
      p[k++]=lerp(carbon[2],aqua[2],value-I)+violet*56*saturate((r-.09)*8);
      p[k++]=255;
    }
    ctx.putImageData(pix,0,0);
    ctx.translate(m,m);
    ctx.globalCompositeOperation='lighter';
    for(let l=0;l<160;l++){
      const big=l<22;
      const R=.14+.88*random(), arc=.13+random()*(big?1.25:.72);
      const start=random()*TAU, width=(big?2:0)+random()*(big?5:2.2);
      ctx.beginPath();
      for(let i=0;i<=48;i++){
        const u=i>24?(48-i)/24:i/24;
        const t=start+u*arc;
        const r=m*((.21+R)*exp(-u*arc/4.36)-.21)
          +sin(Math.PI*u)*width*(i>24?-1:1)+sin(t*9+R*7)*1.6;
        ctx.lineTo(cos(t)*r,sin(t)*r);
      }
      ctx.fillStyle=l%4?'rgba(90,230,245,'+(.08+random()*.52)+')':'rgba(200,105,240,.4)';
      ctx.fill();
    }
    for(let i=0;i<222;i++){
      const r=(.15+.825*sqrt(random()))*m, a=random()*TAU;
      const x=r*cos(a), y=r*sin(a);
      const s=i<13?6+random()*9:random()*2.4+.6;
      if(i<13){
        const glow=ctx.createRadialGradient(x,y,1,x,y,s*2.4);
        glow.addColorStop(0,'rgba(92,234,255,.85)');
        glow.addColorStop(1,'rgba(28,140,255,0)');
        ctx.fillStyle=glow;
        ctx.fillRect(x-3*s,y-3*s,6*s,6*s);
      }
      ctx.beginPath();
      for(let h=0;h<8;h++){
        const d=h%2?s*.20:s;
        ctx.lineTo(x+d*.75*cos(h*TAU/8),y+d*1.32*sin(h*TAU/8));
      }
      ctx.fillStyle=i<13?'#fffcd6':'rgba(200,245,255,.7)';
      ctx.fill();
    }
  });
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Tidegate';
  const random=rng(4917);
  const range=(a,b)=>lerp(a,b,random());
  const pick=items=>items[floor(random()*items.length)];
  const batches=[];
  function surface(name,roughness,metalness,options={}){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    const batch={mat,p:[],c:[],n:[],uv:[]};
    batches.push(batch);
    return batch;
  }
  const wash=grit();
  wash.wrapS=wash.wrapT=THREE.RepeatWrapping;
  const rock=surface('Rain-polished basalt • split blue limestone',.81,.025,{map:wash});
  const patina=surface('Patinated bell bronze',.48,.52,{map:wash});
  const gild=surface('Burnished amber gold',.31,.49);
  const shadow=surface('Chiseled recesses • blue black basalt',.92,.015);
  const bark=surface('Heartwood • ironwood roots',.83,.015,{map:wash});
  const moss=surface('Moss • fern tips',.83,0);
  const sigil=surface('Phosphorescent tide runes',.32,.09,{emissive:0x35eeff,emissiveIntensity:1.7});
  const heart=surface('Chrysocolla • cut waystones',.23,.32,{emissive:0x01618c,emissiveIntensity:.52});
  const portalMap=vortex();
  const gate=surface('Spiral of the infinite sea',.92,0,{map:portalMap,emissiveMap:portalMap,emissive:0xffffff,emissiveIntensity:1.18});
  const dark=rgb(0x122434), gold=rgb(0xffc852), copper=rgb(0xc17b3a), bronze=rgb(0x71412d);
  const slate=rgb(0x48576b), teal=rgb(0x28516a), cyan=rgb(0x68fffc);
  const stones=[0x98a5aa,0x8b9da4,0xacb5af,0x8796a3,0xa7aea6,0x8795a0].map(rgb);
  function gapSquared(a,b){
    const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2];
    return x*x+y*y+z*z;
  }
  function tri(mesh,a,b,c,col,uv,norm){
    if(mesh===rock){
      const d0=gapSquared(a,b),d1=gapSquared(b,c),d2=gapSquared(c,a);
      const d=max(d0,d1,d2);
      if(d>.10){
        const i=d===d0?0:d===d1?1:2, j=(i+1)%3, k=(i+2)%3;
        const vs=[a,b,c],mid=blend(vs[i],vs[j],.5);
        const cs=typeof col[0]==='number'?[col,col,col]:col;
        const v=blend(cs[i],cs[j],.5);
        tri(mesh,vs[i],mid,vs[k],[cs[i],v,cs[k]]);
        tri(mesh,mid,vs[j],vs[k],[v,cs[j],cs[k]]);
        return;
      }
    }
    const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
    const vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
    const l=hypot(nx,ny,nz);
    if(l<1e-10)return;
    nx/=l; ny/=l; nz/=l;
    const colorArray=typeof col[0]!=='number';
    const idx=(abs(nx)>abs(nz)&&abs(nx)>abs(ny))?2:0, idy=abs(ny)>abs(nz)&&abs(ny)>abs(nx)?2:1;
    const v=[a,b,c];
    for(let i=0;i<3;i++){
      mesh.p.push(...v[i]);
      mesh.c.push(...(colorArray?col[i]:col));
      if(uv)mesh.uv.push(...uv[i]);
      else mesh.uv.push(v[i][idx]*.76+.247,v[i][idy]*.76+.364);
      if(norm)mesh.n.push(...norm[i]);
      else mesh.n.push(nx,ny,nz);
    }
  }
  function quad(m,a,b,c,d,color){
    if(typeof color[0]==='number'){
      tri(m,a,b,c,color);tri(m,a,c,d,color);
    }else{
      tri(m,a,b,c,color.slice(0,3));tri(m,a,c,d,[color[0],color[2],color[3]]);
    }
  }

  // An edge-aware stone cutter. Bevels are made before bending a voussoir
  // around the circle, so both the joints and their wear follow the curve.
  const signed=P=>P.reduce((s,[x,y],i)=>s+x*P[(i+1)%P.length][1]-y*P[(i+1)%P.length][0],0);
  function shrink(P,d){
    const N=P.length;
    return P.map(([x,y],i)=>{
      const A=P[(i+N-1)%N], B=P[(i+1)%N];
      const u0=x-A[0], v0=y-A[1], u1=B[0]-x,v1=B[1]-y;
      const s=hypot(u0,v0), t=hypot(u1,v1);
      const w=d/max(.62,1+(u0*u1+v0*v1)/(s*t));
      return [x-(v0/s+v1/t)*w, y+(u0/s+u1/t)*w];
    });
  }
  function slab(P,z0,z1,d,mat,col,warp=identity){
    if(signed(P)<0)P=P.slice().reverse();
    const Q=shrink(P,d);
    const N=P.length;
    const stone=mat===rock;
    const pts = (p,z)=>p.map(([x,y])=>warp(x,y,z));
    const layers=[pts(Q,z0),pts(P,z0+d),pts(P,z1-d),pts(Q,z1)];
    const t=stone?range(0,12):0;
    const paint=(pos,f)=>{
      const [x,y,z]=pos;
      const variation=stone?1+.08*sin(3.21*x+6.1*y+z+t)+.055*sin(x*7.4-y*9+t):1;
      const ambient=stone?1-.14*saturate((.78-y)*2):1;
      return tint(col,f*ambient*variation);
    };
    for(let k=0;k<3;k++)for(let i=0;i<N;i++){
      const j=(i+1)%N;
      const vs=[layers[k][i],layers[k][j],layers[k+1][j],layers[k+1][i]];
      const tone=k===1?(stone?.79:.93):(stone?range(1.03,1.23):1.12);
      quad(mat,...vs,vs.map(p=>paint(p,tone)));
    }
    const faces=THREE.ShapeUtils.triangulateShape(Q.map(([x,y])=>new THREE.Vector2(x,y)),[]);
    for(const [i,j,k] of faces)for(const h of [0,3]){
      const v=layers[h], vs=h?[v[i],v[j],v[k]]:[v[i],v[k],v[j]];
      tri(mat,...vs,vs.map(p=>paint(p,1)));
    }
  }
  const both=(P,z0,z1,d,m,c,warp=identity)=>{
    slab(P,z0,z1,d,m,c,warp);
    slab(P,-z1,-z0,d,m,c,warp);
  };
  const box=(x,y,w,h,d=.03)=>[
    [x-w/2+d,y-h/2],[x+w/2-d,y-h/2],[x+w/2,y-h/2+d],[x+w/2,y+h/2-d],
    [x+w/2-d,y+h/2],[x-w/2+d,y+h/2],[x-w/2,y+h/2-d],[x-w/2,y-h/2+d]];
  const gemShape=(x,y,a,b)=>[[x-a,y],[x,y+b],[x+a,y],[x,y-b]];
  const scaleXY=(P,s,t)=>P.map(([u,v])=>[s*u,t*v]);

  // A pair of shallow concave water surfaces, set well inside the jamb.
  const mouth=1.502;
  for(const face of [1,-1]){
    function membrane(t,a){
      const x=t*sin(a), y=t*cos(a);
      const z=.027+.167*pow(t,4)+.007*t*t*sin(a*3+t*10);
      return {p:[x*mouth,C+y*mouth,z*face],uv:[.5+.5*x*face,.5+.5*y]};
    }
    const blue=rgb(0x354450);
    const patch=(a,b,c)=>tri(gate,a.p,b.p,c.p,blue,[a.uv,b.uv,c.uv]);
    for(let j=0;j<14;j++)for(let i=0;i<112;i++){
      const x=TAU*i*face/112, y=TAU*(i+1)*face/112;
      const a=membrane(j/14,x), b=membrane(j/14,y), c=membrane((j+1)/14,y),d=membrane((j+1)/14,x);
      patch(a,b,c);patch(a,c,d);
    }
  }

  // Turn a section of metal on a circular sweep.
  function turn(profile,mat,col,n=112){
    if(signed(profile)<0)profile=profile.slice().reverse();
    const section=a=>profile.map(([r,z])=>[sin(a)*r,C+cos(a)*r,z]);
    let before=section(0);
    for(let i=1;i<=n;i++){
      const after=section(i/n*TAU);
      for(let j=0;j<profile.length;j++){
        const k=(j+1)%profile.length;
        quad(mat,before[j],before[k],after[k],after[j],col);
      }
      before=after;
    }
  }
  turn(box(1.71,0,.423,.471,.034),rock,slate);
  turn(box(1.565,0,.145,.634,.029),patina,bronze);
  turn(box(1.493,0,.047,.474,.012),heart,teal);
  for(const f of [-1,1]){
    turn(box(1.486,.235*f,.024,.03,.006),sigil,cyan);
    turn(box(1.526,.308*f,.089,.069,.014),patina,copper);
    turn(box(1.506,.345*f,.042,.046,.009),gild,gold);
    turn(box(1.575,.314*f,.042,.028,.006),shadow,dark);
    turn(box(1.57,.33*f,.014,.014,.003),sigil,cyan);
  }

  function ribbon(path,width,outer=width){
    const unit=([x,y],[u,v])=>{const m=hypot(u-x,v-y);return [(y-v)/m,(u-x)/m];};
    const sides=[[],[]];
    for(let i=0;i<path.length;i++){
      const p=path[i], a=unit(path[max(0,i-1)],path[max(i,1)]), b=unit(path[min(i,path.length-2)],path[min(i+1,path.length-1)]);
      const w=lerp(width,outer,i/(path.length-1))*.5/max(.58,1+a[0]*b[0]+a[1]*b[1]);
      for(const s of [1,-1])sides[s===1?0:1].push([p[0]+s*w*(a[0]+b[0]),p[1]+s*w*(a[1]+b[1])]);
    }
    return sides[0].concat(sides[1].reverse());
  }
  const signs=[
    [[[-.95,.45],[0,1],[.94,.45],[0,-.26],[-.95,.45]],[[0,-.26],[0,-1]]],
    [[[-.86,.57],[0,1],[0,-1]],[[0,.06],[.88,.66]],[[0,-.59],[.77,-.13]]],
    [[[-.83,.77],[.02,-.03],[.88,.78]],[[.02,-.03],[.02,-1]],[[-.78,-.65],[.02,-.17],[.77,-.65]]],
    [[[-.93,-.66],[-.93,.43],[0,1],[.93,.43],[.93,-.66]],[[0,.4],[0,-1]]],
    [[[0,.99],[-.9,.03],[0,-.99],[.9,.03],[0,.99]],[[-.97,.02],[.97,.02]]],
    [[[-.81,.66],[0,.2],[.86,.66]],[[0,1],[0,-1]],[[.01,-.52],[-.83,-.03]]],
    [[[-.89,-.6],[0,-1],[0,1],[.86,.48]],[[.86,-.36],[0,.15],[-.86,.6]]],
    [[[-.93,.35],[0,.96],[.93,.35]],[[0,.96],[0,-.98]],[[-.72,-.18],[0,-.64],[.72,-.18]]],
    [[[-.84,.72],[.81,-.64]],[[.84,.72],[-.81,-.64]],[[0,.97],[0,.36]],[[0,-.34],[0,-1]]]
  ];
  function carve(index,warp,z){
    const lines=signs[(index+16)%signs.length];
    let l=0;
    for(const path of lines){
      const p=scaleXY(path,.112,.145);
      const h=z+.006+l*.0006;
      both(ribbon(p,.057),z-.017,h,.004,shadow,dark,warp);
      both(ribbon(p,.024),h-.002,h+.008,.003,sigil,cyan,warp);
      l++;
    }
  }

  // Dressed stones are individually keyed. In the damaged quadrant, the
  // outer course has spalled away from the still intact bronze mechanism.
  const cutBand=(r,h,a,b,dx=.023)=>{
    const e=min(h*.24,dx);
    const x0=r*a, x1=r*b;
    const p=[[x0,-h/2+e],[x0+e,-h/2]];
    for(let i=1;i<5;i++)p.push([lerp(x0,x1,i/5),-h/2]);
    p.push([x1-e,-h/2],[x1,-h/2+e],[x1,h/2-e],[x1-e,h/2]);
    for(let i=4;i>0;i--)p.push([lerp(x0,x1,i/5),h/2]);
    p.push([x0+e,h/2],[x0,h/2-e]);
    return p;
  };
  for(let i=-7;i<=8;i++){
    const a=i*step, warp=polar(a), crack=i===2;
    const R=1.91, r=1.609, low=r-R;
    const high=(i===3||i===-3)?.205:range(.253,.333);
    const full=step/2-.0045;
    const w=R*full;
    const z=range(.308,.353);
    let contour=[[-w+.036,low],[-.12,low],[.14,low],[w-.039,low],[w,low+.04]];
    if(crack){
      contour.push([w,.11],[.205,.042],[.076,.074],[-.021,-.018],[-.188,.008],[-w,.157]);
    }else{
      contour.push([w,high-range(.043,.113)],[w-range(.045,.088),high]);
      if([1,3,-3,-1,6,-5].includes(i)){
        const x=range(-.08,.095), h=range(.053,.153);
        contour.push([x+.113,high],[x+.044,high-.031],[x,high-h],[x-.066,high-.057],[x-.088,high-.04],[x-.146,high]);
      }else{
        contour.push([.114,high+range(-.016,.015)],[-.138,high+range(-.006,.01)]);
      }
      contour.push([-w+range(.046,.133),high],[-w,high-range(.062,.13)]);
    }
    contour.push([-w,low+.054]);
    const stone=pick(stones);
    slab(contour,-z,z,.034,rock,stone,warp);

    // Circular rebates and outer stepped mouldings.
    const band=(R,H,z0,z1,d,mat,col,edge=full-.014)=>{
      both(cutBand(R,H,-edge,edge),z0,z1,d,mat,col,polar(a,R));
    };
    band(1.645,.104,z-.074,z+.047,.018,rock,slate,full-.0005);
    band(1.637,.033,z+.038,z+.06,.006,gild,copper,full-.006);
    if(!crack){
      if(![3,-3,1,6].includes(i))band(2.13,.083,z-.076,z+.034,.015,rock,tint(stone,.85));
      if(![3,-3].includes(i))band(2.086,.021,z-.013,z+.009,.004,patina,copper,full-.025);
    }
    if(crack){
      const fissure=[[.042,.049],[-.022,-.027],[-.117,-.016],[-.077,-.109],[-.202,-.188]];
      both(ribbon(fissure,.042,.011),z-.02,z+.005,.002,shadow,teal,warp);
      both(ribbon(fissure,.023,.004),z+.002,z+.013,.001,sigil,cyan,warp);
    }
    if(![-5,5,0,2,8].includes(i)){
      carve(i,warp,z);
      for(const sign of [1,-1]){
        const x=sign*.259;
        both(gemShape(x,-.017,.032,.055),z-.012,z+.017,.006,patina,copper,warp);
      }
    }
    if([3,1,-3,6,-1,-6].includes(i)){
      const sx=(i===-1||i===-6||i===3)?1:-1;
      const line=[[sx*.34,.162],[sx*.261,.092],[sx*.268,.041],[sx*.20,-.024],[sx*.244,-.118]];
      both(ribbon(line,.023,.003),z-.012,z+.004,.001,shadow,tint(slate,.68),warp);
    }
    if(!crack){
      // Dark transverse staple band seen from the outside of the arch.
      const y=R+high;
      slab(cutBand(y,.051,-full+.031,-full+.083),-.207,.207,.009,patina,bronze,polar(a,y-.012));
    }
  }
  const fallen=offset(1.694,C+1.713,-.592);
  const splinter=[[-.299,-.086],[-.162,-.052],[-.026,-.16],[.086,-.064],[.204,-.117],[.266,-.071],[.244,.114],[.136,.172],[-.159,.138],[-.304,.091]];
  slab(splinter,-.286,.286,.039,rock,stones[2],fallen);
  both(ribbon([[-.21,.055],[-.008,.074],[.186,.105]],.034),.266,.304,.006,patina,copper,fallen);
  both(ribbon([[-.08,-.062],[-.008,.008],[.067,-.057]],.024),.216,.294,.003,sigil,cyan,fallen);
  function flake(x,y,z,r,a,col){
    const transform=offset(x,y,a);
    const pts=[[.83,-.28],[.18,-.77],[-.98,-.23],[-.73,.49],[.27,1.04]];
    slab(scaleXY(pts,r,r*.88),z-r*.69,z+r*.73,r*.17,rock,col,transform);
  }
  for(const [x,y,z,r,a] of [[1.36,4.091,-.09,.09,1.2],[2.065,3.507,.10,.097,-.61],[2.021,3.889,.06,.051,1.95],[1.58,3.44,.36,.058,-.48],[1.47,3.46,-.29,.081,.72],[1.343,3.783,.267,.046,.51],[1.73,3.519,.011,.067,.32]]){
    flake(x,y,z,r,a,pick(stones));
  }
  // Crown and the two springers.

  function jewel(warp,size,depth){
    const poly=[[-1,0],[-.56,-.53],[0,-1.28],[.56,-.53],[1,0],[.47,.68],[0,1.36],[-.47,.68]];
    const points=(s,b=1)=>scaleXY(poly,s*size,s*size*b);
    both(points(1.41,1.11),depth-.038,depth+.036,size*.088,patina,bronze,warp);
    both(points(1.31,1.09),depth+.014,depth+.069,size*.082,gild,gold,warp);
    both(points(1.083),depth+.042,depth+.071,size*.036,shadow,dark,warp);
    for(const f of [1,-1]){
      const cut=(s,h,oy)=>points(s).map(([x,y])=>warp(x,y+oy*size,f*(depth+.07+h*size)));
      const girdle=cut(1,-.032,0), table=cut(.49,.472,.13);
      const apex=warp(-.14*size,.09*size,f*(depth+.07+.58*size));
      const gemcols=[0x0967ae,0x1ae4e0,0x07a5b7,0x125789,0x009acc,0x8affef,0x4ff8ec,0x087791].map(rgb);
      for(let i=0;i<8;i++){
        const j=(i+8+f)%8;
        const t=(a,b,c,color)=>tri(heart,a,b,c,rgb(color));
        tri(heart,girdle[i],girdle[j],table[j],gemcols[i]);
        tri(heart,girdle[i],table[j],table[i],tint(gemcols[(i+1)%8],.77));
        t(table[i],table[j],apex,[0x05bcd4,0x3cf8e0,0x15c4ec,0x09a4cd,0x17dceb,0x9bfff0,0x69ffef,0x1fd6e4][i]);
      }
    }
  }
  const crest=offset(0,C+1.957);
  const key=[[-.10,-.38],[-.295,-.235],[-.347,.064],[-.405,.255],[-.234,.285],[-.16,.43],[0,.577],[.16,.43],[.234,.285],[.405,.255],[.347,.064],[.295,-.235],[.1,-.38],[0,-.529]];
  slab(key,-.414,.414,.048,rock,slate,crest);
  slab(scaleXY(key,1.056,1.048),-.157,.157,.019,patina,bronze,crest);
  both(scaleXY(key,1.07,1.061),.085,.131,.008,gild,gold,crest);
  both(scaleXY(key,.895,.903),.38,.46,.022,patina,copper,crest);
  both(scaleXY(key,.813,.847),.427,.482,.018,rock,teal,crest);
  for(const s of [1,-1]){
    const wing=[[.218,.029],[.412,.12],[.641,.167],[.879,.31],[.762,.067],[.57,-.011],[.314,-.055]];
    const feather=[[.255,-.12],[.505,-.068],[.697,-.029],[.589,-.151],[.326,-.21]];
    both(scaleXY(wing,s,1),.275,.435,.021,patina,bronze,crest);
    both(scaleXY([[.291,.027],[.645,.128],[.812,.246],[.728,.102],[.599,.037],[.35,-.014]],s,1),.42,.466,.012,gild,gold,crest);
    both(scaleXY(feather,s,1),.316,.422,.016,patina,copper,crest);
    both(scaleXY([[.289,-.142],[.59,-.084],[.532,-.125],[.284,-.192]],s,1),.402,.449,.008,gild,gold,crest);
  }
  jewel(crest,.19,.49);
  for(const i of [-6.5,-4.5,-2.5,-.5,.5,2.5,4.5,6.5]){
    const socket=offset(1.552*sin(step*i),C+1.552*cos(step*i),-step*i);
    both(gemShape(0,0,.064,.122),.31,.389,.009,patina,bronze,socket);
    both(gemShape(0,0,.048,.096),.384,.41,.006,gild,gold,socket);
    both(gemShape(0,.008,.021,.045),.401,.423,.003,heart,cyan,socket);
  }
  for(const s of [-1,1]){
    const ref=offset(1.892*sin(s*step*5),C+1.892*cos(s*step*5),-s*step*5);
    const haft=[[-.236,-.265],[0,-.423],[.236,-.265],[.334,.235],[.242,.382],[-.242,.382],[-.334,.235]];
    slab(haft,-.422,.422,.036,rock,slate,ref);
    both(scaleXY(haft,.895,.91),.374,.454,.018,patina,copper,ref);
    both(scaleXY(haft,.787,.835),.426,.474,.017,rock,teal,ref);
    jewel(ref,.119,.472);
    for(const dir of [-1,1]){
      both(gemShape(.203*dir,.14,.022,.057),.453,.495,.005,gild,gold,ref);
    }
  }

  // Steps, split along the joints, are the sill of the gate itself.
  const courses=[
    [0,.176,1.467,1.17,.476],
    [.169,.36,1.308,.924,.606],
    [.352,.562,1.155,.689,.521]
  ];
  for(const [b,t,w,d,gap] of courses){
    const pts=[[-gap+.019,-d],[gap-.017,-d],[gap+.055,-d+.134],[gap+.019,-.25],[gap+.029,d-.09],[gap-.026,d],[-gap+.022,d],[-gap-.041,d-.112],[-gap+.039,-d+.287]];
    slab(pts,b,t,.032,rock,pick(stones),flat);
    for(const s of [-1,1]){
      const angle=s===1?.019:.034;
      const side=[[gap+.021,-d+angle],[w-.148,-d+angle],[w,-d+.185],[w-.03,d-.179],[w-.215,d-.012],[gap+.018,d-.006],[gap+.049,d-.111],[gap+.076,-d+.144]];
      slab(scaleXY(side,s,1),b+.001,t-.004,.034,rock,pick(stones),flat);
    }
  }
  for(const f of [-1,1]){
    // An inlaid path glints on the front and rear step.
    const edge=flat;
    const k=.57*f;
    slab(gemShape(0,k,.36,.088),.545,.57,.005,patina,bronze,edge);
    slab(gemShape(0,k,.209,.047),.566,.58,.004,gild,gold,edge);
    for(const s of [-1,1]){
      slab(box(.59*s,k,.552,.037,.009),.535,.564,.004,patina,copper,edge);
      slab(box(.62*s,1.082*f,.787,.03,.006),.147,.178,.004,patina,copper,edge);
    }
    slab(gemShape(0,1.082*f,.174,.051),.165,.185,.004,gild,copper,edge);
  }
  both(box(0,.265,.976,.112,.054),.885,.936,.011,shadow,dark);
  both(gemShape(0,.265,.167,.073),.926,.951,.006,gild,gold);
  both(gemShape(0,.265,.094,.04),.94,.963,.004,heart,teal);
  both(gemShape(0,.265,.062,.022),.956,.966,.003,sigil,cyan);
  for(const sign of [-1,1]){
    both(scaleXY([[.145,.288],[.428,.286],[.374,.26],[.177,.244]],sign,1),.92,.951,.004,patina,copper);
    const side=(P,a,b,d,c)=>slab(scaleXY(P,sign,1),a,b,d,rock,c);
    const arm=[[1.10,.076],[2.251,.076],[2.171,.417],[1.941,1.038],[1.697,1.29],[1.49,.98],[1.24,.76]];
    side(arm,-.38,.381,.061,slate);
    const b1=sign===1?2.39:2.31;
    side([[1.19,.01],[b1,.01],[b1+.022,.187],[b1-.094,.313],[1.242,.319]],-.77,.791,.056,pick(stones));
    side([[1.384,.316],[b1-.14,.329],[2.193,.622],[2.07,.81],[2.021,.941],[1.675,1.065],[1.455,.834]],-.584,.576,.061,pick(stones));
    side([[1.33,.289],[2.256,.304],[2.283,.379],[2.227,.431],[1.389,.418]],-.654,.65,.028,slate);
    const broken=sign===1?[[1.897,.566],[2.204,.415],[2.37,.623],[2.35,.908],[2.226,1.205],[2.142,1.156],[2.09,1.276],[1.952,1.176]]:[[1.89,.54],[2.304,.535],[2.286,.913],[2.207,1.071],[1.978,1.141]];
    side(broken,-.37,.357,.032,stones[3]);
    side([[1.826,.038],[2.488,.017],[2.496,.221],[2.344,.356],[2.217,.344]],-.408,.453,.041,slate);
    side([[.909,.391],[1.527,.311],[1.574,.65],[1.285,.933],[1.011,.704]],-.536,.541,.038,slate);
    for(const [i,ornament] of [
      [[1.096,.605],[1.263,.799],[1.423,.634],[1.423,.452]],
      [[1.179,.553],[1.26,.651],[1.335,.573],[1.335,.469]]
    ].entries()){
      const groove=scaleXY(ornament,sign,1);
      both(ribbon(groove,.053),.512,.55,.004,shadow,dark);
      both(ribbon(groove,.023),.544,.566,.003,i?gild:patina,i?gold:copper);
    }
    both(scaleXY([[1.49,.414],[1.55,.41],[1.625,.595],[1.631,.784],[1.6,.80],[1.592,.604]],sign,1),.593,.645,.008,gild,copper);
    both(gemShape(sign*1.612,.735,.025,.042),.639,.656,.003,gild,gold);
    for(const f of [-1,1]){
      const p=[[1.406,.368],[1.529,.378],[1.65,.584],[1.657,.824],[1.577,.86],[1.532,.623]];
      const z=f===1?.53:-.631;
      slab(scaleXY(p,sign,1),z,z+.102,.022,patina,bronze);
    }
  }
  // The roots. A transported section keeps the bark ridges running all
  // the way from the buttress into the twig, even over the arch's shoulder.

  const barkDarks=[0x452324,0x622921,0x5b2d23].map(rgb);
  const barkLights=[0xbe7133,0xb15c2d,0xb07c45].map(rgb);
  function rootlet(keys){
    const r0=max(...keys.map(key=>key[3]));
    const N=r0>=.15?14:r0>=.075?11:8;
    const seg=(keys.length-1)*(r0>=.075?4:3);
    const points=keys.map(([x,y,z])=>new THREE.Vector3(x,y,z));
    const curve=new THREE.CatmullRomCurve3(points,false,'catmullrom',.43);
    const frame=curve.computeFrenetFrames(seg,false);
    const strides=[0];
    for(let i=1;i<points.length;i++)strides.push(strides[i-1]+points[i].distanceTo(points[i-1]));
    const ridge=range(0,TAU);
    const twist=range(-4.5,4.5);
    const colA=pick(barkDarks), colB=pick(barkLights);
    const ridges=Array.from({length:N},(_,i)=>range(.86,1.15)*(i%2?.97:1.02));
    let old, previous;
    for(let j=0;j<=seg;j++){
      const u=j/seg, d=u*strides[strides.length-1];
      let i=1;
      while(i<strides.length-1&&strides[i]<d)i++;
      const r=lerp(keys[i-1][3],keys[i][3],(d-strides[i-1])/(strides[i]-strides[i-1]));
      const center=curve.getPointAt(u);
      const verts=[],cs=[];
      for(let k=0;k<N;k++){
        const angle=TAU*k/N+ridge+twist*u;
        const radius=r*ridges[k]*(1+.068*sin(k*3.8+u*12));
        const point=center.clone().addScaledVector(frame.normals[j],radius*cos(angle)).addScaledVector(frame.binormals[j],radius*sin(angle));
        verts.push(point.toArray());
        const raised=.48+.33*(ridges[k]-1)*5+.19*sin(k*5+ridge+3*u);
        const bright=1+.19*sin(u*5+ridge)+.16*u;
        cs.push(tint(blend(colA,colB,saturate(raised)),bright));
      }
      if(j>0){
        for(let k=0;k<N;k++){
          const h=(k+1)%N;
          const s=k%3===0?.52:k%3===1?.98:1.25;
          quad(bark,old[k],old[h],verts[h],verts[k],[previous[k],previous[h],cs[h],cs[k]].map(c=>tint(c,s)));
          if(r0>.102&&k%3===1&&r>.038){
            const a=old[k],b=old[h],c=verts[h],d=verts[k];
            const l=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a));
            const m=new THREE.Vector3().subVectors(new THREE.Vector3(...d),new THREE.Vector3(...a));
            const q=l.cross(m).normalize().multiplyScalar(.0018).toArray();
            const raised=(x,y,w)=>blend(x,y,w).map((v,j)=>v+q[j]);
            const f=u=>.39+.18*sin(u*11+k);
            const last=f(u-1/seg),here=f(u);
            quad(bark,raised(a,b,last),raised(a,b,last+.16),raised(d,c,here+.16),raised(d,c,here),tint(colA,.68));
          }
        }
      }
      if(j===0||j===seg){
        const f=j===0?-1:1;
        for(let k=0;k<N;k++)tri(bark,center.toArray(),verts[k],verts[(k+f+N)%N],colA);
      }
      previous=cs;old=verts;
    }
  }
  // Left tree: fan-shaped foot, two braids, one limb rolling over the top.
  rootlet([[-2.58,.047,.65,.04],[-2.29,.269,.59,.146],[-2.17,.674,.471,.21],[-1.97,1.02,.452,.202],[-2.046,1.38,.455,.166],[-2.221,1.74,.207,.147],[-2.19,2.12,.01,.132],[-2.138,2.45,.259,.116],[-1.915,2.778,.391,.099],[-1.797,3.09,.346,.09],[-1.49,3.459,.391,.077],[-1.262,3.795,.258,.061],[-.914,4.047,.139,.041],[-.604,4.13,.013,.006]]);
  rootlet([[-1.27,.16,1.057,.017],[-1.513,.224,.929,.06],[-1.755,.392,.783,.11],[-1.867,.669,.59,.162],[-2.092,.958,.515,.14],[-2.159,1.269,.346,.127],[-2.105,1.516,.383,.108],[-1.931,1.746,.391,.086],[-1.777,2.043,.392,.073],[-1.793,2.392,.35,.046],[-1.669,2.679,.351,.008]]);
  rootlet([[-2.077,.72,.538,.113],[-1.926,.479,.738,.087],[-2.024,.276,.837,.073],[-2.191,.128,.846,.035],[-2.347,.035,.951,.013]]);
  rootlet([[-2.128,.81,.522,.098],[-2.342,.645,.527,.081],[-2.423,.404,.512,.065],[-2.406,.274,.674,.035],[-2.454,.124,.812,.011]]);
  rootlet([[-1.899,.684,.608,.087],[-1.687,.589,.675,.068],[-1.506,.466,.761,.041],[-1.3,.406,.788,.023],[-1.053,.36,.876,.006]]);
  rootlet([[-2.206,1.815,.134,.111],[-2.288,2.197,.06,.093],[-2.15,2.645,-.21,.092],[-1.938,2.835,-.361,.065],[-1.745,2.948,-.39,.058],[-1.55,3.239,-.406,.036],[-1.423,3.354,-.33,.008]]);
  rootlet([[-2.152,2.403,.261,.089],[-2.059,2.688,.408,.075],[-1.811,2.839,.445,.049],[-1.566,2.92,.365,.035],[-1.42,3.166,.34,.016],[-1.246,3.251,.34,.005]]);
  rootlet([[-1.839,3.031,.357,.073],[-1.693,3.41,.106,.059],[-1.332,3.67,-.262,.049],[-1.064,3.768,-.342,.029],[-.857,3.906,-.343,.005]]);
  rootlet([[-1.385,3.632,.344,.043],[-1.175,3.66,.387,.043],[-.969,3.883,.364,.032],[-.735,4.001,.292,.009]]);
  rootlet([[-2.369,.02,-.925,.015],[-2.244,.15,-.822,.078],[-2.06,.449,-.689,.16],[-2.123,.833,-.496,.186],[-2.056,1.267,-.436,.134],[-2.187,1.67,-.176,.11],[-2.214,2.003,.053,.061]]);
  rootlet([[-2.141,.885,-.468,.113],[-1.795,.701,-.62,.108],[-1.695,.47,-.692,.086],[-1.475,.318,-.865,.07],[-1.288,.214,-1.079,.027],[-1.108,.168,-1.14,.012]]);
  rootlet([[-2.026,1.357,-.366,.111],[-1.77,1.726,-.428,.082],[-1.802,1.956,-.415,.076],[-1.668,2.288,-.389,.068],[-1.695,2.527,-.32,.033],[-1.557,2.674,-.346,.006]]);
  // The shorter tree grows along the right jamb and the fractured lug.
  rootlet([[2.505,.061,-.43,.038],[2.328,.316,-.304,.126],[2.282,.735,-.272,.155],[2.094,1.118,-.389,.134],[2.042,1.481,-.38,.102],[2.222,1.874,-.188,.078],[2.18,2.084,.234,.077],[2.082,2.402,.369,.06],[1.817,2.627,.345,.033],[1.805,2.898,.323,.008]]);
  rootlet([[1.486,.119,.844,.026],[1.695,.355,.78,.115],[1.961,.546,.641,.133],[2.163,.715,.51,.151],[2.177,1.001,.414,.137],[2.072,1.32,.367,.105],[1.933,1.501,.415,.099],[1.993,1.775,.414,.086],[2.206,2.089,.23,.072],[2.172,2.53,.04,.069],[2.005,2.797,-.224,.055],[1.776,3.064,-.37,.019],[1.603,3.113,-.372,.006]]);
  rootlet([[2.185,.856,.463,.11],[2.34,.577,.402,.104],[2.466,.401,.337,.087],[2.525,.216,.482,.063],[2.506,.029,.637,.018]]);
  rootlet([[2.065,.595,.586,.109],[2.096,.461,.714,.096],[2.242,.308,.819,.066],[2.239,.116,.888,.045],[2.383,.019,.982,.022]]);
  rootlet([[1.833,.449,.717,.077],[1.662,.474,.684,.046],[1.449,.41,.713,.03],[1.268,.331,.881,.022],[1.188,.175,1.031,.006]]);
  rootlet([[1.96,1.56,.38,.073],[1.743,1.69,.383,.048],[1.669,1.891,.39,.039],[1.47,2.012,.255,.01]]);
  rootlet([[1.243,.186,-.943,.021],[1.504,.312,-.895,.063],[1.77,.485,-.753,.108],[1.996,.649,-.619,.135],[2.207,.995,-.326,.09],[2.24,1.171,-.237,.035]]);
  rootlet([[2.025,1.497,-.374,.075],[1.824,1.704,-.375,.058],[1.882,2.032,-.392,.055],[1.739,2.24,-.352,.032],[1.639,2.469,-.36,.006]]);
  // Cushion moss and small sprays of folded, pointed fern leaves.

  function cushion(x,y,z,s,h,d,slope=0){
    const light=pick([0x86a539,0x739939,0xa2ad4d,0x659d40].map(rgb));
    const mid=pick([0x2c603a,0x386838,0x306f43].map(rgb));
    const low=rgb(0x234536);
    const sections=[[-.52,.61,low],[-.11,1,mid],[.46,.89,blend(mid,light,.48)],[.83,.541,light]];
    const N=9;
    let prev,old;
    for(const [b,r,color] of sections){
      const V=[],T=[];
      for(let j=0;j<N;j++){
        const phi=j*TAU/N+b*.21;
        const u=s*r*cos(phi)*range(.86,1.11);
        V.push([x+u,y+h*(b+range(-.116,.12))+slope*u,z+d*r*sin(phi)*range(.93,1.1)]);
        T.push(tint(color,range(.83,1.07)));
      }
      for(let j=0;j<N;j++){
        const k=(j+1)%N;
        if(prev)quad(moss,prev[k],prev[j],V[j],V[k],[old[k],old[j],T[j],T[k]]);
        if(b<-.4)tri(moss,V[j],V[k],[x,y-h*.61,z],low);
        if(b>.8)tri(moss,V[k],V[j],[x,y+h,z],[T[k],T[j],light]);
      }
      prev=V;old=T;
    }
  }
  moss.mat.side=THREE.DoubleSide;
  function leaves(x,y,z,size,N=7){
    const palettes=[
      [0x123e3b,0x268255,0x95cf53],[0x11463a,0x5ba639,0xd3df58],
      [0x1e5145,0x6eaa43,0xdcd448],[0x153f46,0x258862,0x9bbf3b]
    ];
    for(let i=0;i<N;i++){
      const theta=i*2.39+range(-.37,.37);
      const [base,middle,tip]=pick(palettes).map(rgb);
      const r=size*range(.95,1.42), v=range(.44,1.15), h=range(.5,.95);
      const bend=range(-.12,.14);
      const at=(a,b,c)=>[x+r*(a*cos(theta)-b*sin(theta)),y+r*c,z+r*(a*sin(theta)+b*cos(theta))];
      const A=at(0,0,-.071), B=at(.33*v,bend,.52*h), T=at(v,0,h-.42*v*v);
      const L=at(.41*v,bend-.162,.39*h), R=at(.41*v,bend+.162,.43*h);
      tri(moss,A,L,B,[base,middle,middle]);
      tri(moss,B,L,T,[middle,middle,tip]);
      tri(moss,A,B,R,[base,tint(middle,.73),tint(middle,.66)]);
      tri(moss,R,B,T,[tint(middle,.66),tint(middle,.73),tint(tip,.74)]);
    }
  }
  const cushions=[
    [-1.402,3.746,.02,.33,.133,.361,.69],[-1.636,3.49,.169,.184,.096,.284,.94],
    [-1.102,3.947,.028,.245,.113,.316,.43],[-1.328,3.785,.319,.15,.072,.138,.73],
    [-1.576,3.572,-.29,.137,.073,.16,.94],[-.573,4.15,-.19,.195,.062,.167,.36],
    [-2.051,2.696,.191,.146,.089,.217,1.14],[-2.098,2.536,-.139,.139,.104,.257,.98],
    [2.076,2.641,.159,.105,.081,.225,-1.37],[2.196,1.167,.065,.184,.113,.367,-.67],
    [2.214,.83,.38,.158,.094,.107,-.65],[-2.208,1.015,-.152,.141,.099,.223,.48]
  ];
  for(const args of cushions)cushion(...args);
  for(const s of [1,-1])for(const f of [1,-1]){
    cushion(s*1.595,.423,f*.651,.22,.079,.137,s*.39);
    cushion(s*1.371,.336,f*.743,.167,.071,.132,-.03);
    cushion(s*2.089,.353,f*.73,.206,.085,.119,.03);
    cushion(s*2.315,.318,f*.571,.154,.074,.161,-s*.33);
    cushion(s*2.364,.258,f*.309,.177,.072,.153,-s*.35);
    leaves(1.57*s,.449,.699*f,.248);
    leaves(2.207*s,.398,.71*f,.205);
    leaves(2.354*s,.327,.288*f,.248);
    leaves(1.219*s,.169,.951*f,.15,5);
  }
  for(const spray of [
    [-1.348,3.837,.144,.323,10],[-1.071,4.016,-.197,.217],
    [-1.581,3.595,.287,.231],[-1.598,3.53,-.286,.226],
    [-2.088,2.744,.301,.244],[-2.147,2.563,-.178,.256],
    [2.069,2.684,.284,.211],[2.218,1.281,.176,.284],
    [2.295,.849,.418,.214],[-2.214,1.061,-.142,.215],
    [-1.958,1.42,.502,.14],[2.054,1.795,-.398,.148]
  ])leaves(...spray);

  // Bake soft contact into the paint. A temporary voxel field is used only
  // at build time. No dependence on scene lights or renderer shadow maps.
  const stride=192, plane=stride*stride, freq=27;
  const solid=new Uint8Array(plane*104);
  const voxel=(x,y,z)=>(x+96|0)+(y+24|0)*stride+(z+52|0)*plane;
  for(const {p} of [rock,bark,patina,moss,gild]){
    for(let i=0;i<p.length;i+=9){
      const x=p[i]*freq,y=p[i+1]*freq,z=p[i+2]*freq;
      const u=p[i+3]*freq-x,v=p[i+4]*freq-y,w=p[i+5]*freq-z;
      const s=p[i+6]*freq-x,t=p[i+7]*freq-y,r=p[i+8]*freq-z;
      const div=max(1,Math.ceil(1.24*sqrt(max(u*u+v*v+w*w,s*s+t*t+r*r))));
      for(let a=0;a<=div;a++)for(let b=0;b<=div-a;b++){
        solid[voxel(x+(a*u+b*s)/div,y+(a*v+b*t)/div,z+(a*w+b*r)/div)]=1;
      }
    }
  }
  const direction=[];
  for(let k=0;k<21;k++){
    const y=(k+.5)/10.5-1, w=sqrt(1-y*y);
    direction.push(w*sin(k*2.399963),y,w*cos(k*2.399963));
  }
  function contact(x,y,z,nx,ny,nz){
    x=x*freq+.47*nx; y=y*freq+.47*ny; z=z*freq+.47*nz;
    let covered=0,total=.0001;
    for(let i=0;i<direction.length;i+=3){
      const a=direction[i], b=direction[i+1], c=direction[i+2];
      const wt=nx*a+ny*b+nz*c;
      if(wt<.19)continue;
      total+=wt;
      if(solid[voxel(x+1.42*a,y+1.42*b,z+1.42*c)])covered+=wt;
      else if(solid[voxel(x+2.48*a,y+2.48*b,z+2.48*c)])covered+=wt*.85;
      else if(solid[voxel(x+3.58*a,y+3.58*b,z+3.58*c)])covered+=wt*.67;
      else if(solid[voxel(x+5.45*a,y+5.45*b,z+5.45*c)])covered+=wt*.54;
      else if(solid[voxel(x+8.26*a,y+8.26*b,z+8.26*c)])covered+=wt*.27;
    }
    return 1-.84*covered/total;
  }
  for(const batch of [rock,bark,patina,gild,moss,heart]){
    const {p,c,n}=batch;
    for(let i=0;i<p.length;i+=3){
      const x=p[i], y=p[i+1], z=p[i+2], nx=n[i],ny=n[i+1],nz=n[i+2];
      const dist=hypot(x,y-C), fall=saturate(1-(dist-1.48)*2.4)*saturate(1-(abs(z)-.24)*1.75);
      const light=fall*fall*(.46+.72*saturate(-(x*nx+(y-C)*ny)/dist));
      const occlusion=contact(x,y,z,nx,ny,nz);
      const ground=1-.49*exp(-y*4);
      const gain=(batch===rock?.89:1.04)*ground*occlusion;
      c[i]*=gain*(1-.22*light);
      c[i+1]=gain*(c[i+1]+light*.46);
      c[i+2]=gain*(c[i+2]+light*.79);
    }
  }
  for(const {mat,p,c,n,uv} of batches){
    if(!p.length)continue;
    const g=new THREE.BufferGeometry();
    for(const [key,v,stride] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(v,stride));
    }
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
