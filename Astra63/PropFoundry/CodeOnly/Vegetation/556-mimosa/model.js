import * as THREE from 'three';

// 노란 미모사나무 — Acacia dealbata, a young silver wattle at peak bloom.
// Metres. The root collar is the origin. All weights are propagated from
// the parent node, so branches and petioles move with their attachments.
export const view = [.421,.232,1];
const {cos,sin,PI,abs,min,max,sqrt}=Math;
const TAU=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
const Y=V(0,1,0);
const horiz=a=>V(cos(a),0,sin(a));
const node=(x,y,z,r,w)=>({p:V(x,y,z),r,w});

class Geometry {
  constructor(){
    this.p=[];this.c=[];this.uv=[];this.w=[];this.ix=[];this.norm=[];
  }
  point(p,c,w,u=0,v=0,n){
    this.p.push(p.x,p.y,p.z);
    this.c.push(c.r,c.g,c.b);
    this.uv.push(u,v);this.w.push(clamp(w));
    if(n)this.norm.push(n.x,n.y,n.z);
    return this.w.length-1;
  }
  square(a,b,c,d){this.ix.push(a,b,c,b,d,c);}
  finish(root,name,roughness,options={}){
    const g=new THREE.BufferGeometry();
    const attr=(name,data,n)=>g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    attr('position',this.p,3);attr('uv',this.uv,2);attr('color',this.c,3);
    attr('windWeight',this.w,1);
    g.setIndex(this.ix);
    if(this.norm.length===this.p.length)attr('normal',this.norm,3);
    else g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...options});
    const mesh=new THREE.Mesh(g,mat);mesh.name=name;
    root.add(mesh);
  }
}

// Each arched leaf carries ten paired pinnae. The final order of tiny
// pinnules is cut into the surface instead of using hundreds of little cards.
function fernMap(){
  const W=256,H=512,pixels=new Uint8Array(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const u=2*(i+.5)/W-1,t=(j+.5)/H,x=abs(u);
    let alpha=0,c=1;
    const rib=.022+.011*(1-t);
    if(x<rib && t<.972){alpha=1;c=1.115;}
    for(let k=0;k<10;k++){
      const q=k/9;
      const y=.081+q*.769+(u>0 ? .008:0);
      const extent=.683+.317*sin(PI*(.08+.98*q))-.08*q*q;
      const f=x/extent;
      if(f>1 || t<y-.053 || t>y+.185)continue;
      const center=y+(.103+.016*cos(5*q))*f+.016*sin(PI*f);
      const gap=t-center;
      const width=.043*(.61+.42*sin(f*PI)) * sqrt(clamp((1-f)*6));
      const v=abs(gap)/max(.00001,width);
      const phase=f*11.8-gap*2.4-.36*v;
      const riblets=.5+.5*cos(phase*TAU);
      const outer=.43+.59*sqrt(riblets);
      if(v<outer && (v<.21 || riblets>.009)){
        alpha=1;
        c=.885+.084*f+.046*riblets+.037*sin(5*k+3*f)+(gap>0?.052:0);
        if(v<.09)c=1.086;
      }
    }
    if(t>.824 && x<.143*sin(PI*(t-.824)/.176)){alpha=1;c=1.016;}
    const n=(j*W+i)*4;
    pixels[n]=min(255,229*c);pixels[n+1]=min(255,237*c);pixels[n+2]=min(255,232*c);
    pixels[n+3]=255*alpha;
  }
  const tex=new THREE.DataTexture(pixels,W,H,THREE.RGBAFormat);
  tex.name='Silver wattle | feathered pinnules';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

function barkMap(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const W=canvas.width=256,H=canvas.height=640;
  const ctx=canvas.getContext('2d');
  let seed=46513;
  const rnd=()=>((seed=(Math.imul(seed,22695477)+1)>>>0)/4294967296);
  ctx.fillStyle='#f0ede7';ctx.fillRect(0,0,W,H);
  // Smooth grey bark with tapering streaks and pairs of pale lenticels.
  for(let i=0;i<100;i++){
    const x=W*rnd(),y=H*rnd()-54,h=23+104*rnd(),r=2+9*rnd();
    ctx.fillStyle=i%3?'rgba(85,68,52,.22)':'rgba(255,255,208,.46)';
    ctx.beginPath();
    for(let j=0;j<=24;j++){
      const t=j/24;
      ctx.lineTo(x+4*sin(t*6+x)+.82*cos(t*26),y+t*h);
    }
    for(let j=24;j>=0;j--){
      const t=j/24;
      ctx.lineTo(x+4*sin(t*6+x)+r*sin(t*PI)*(1+.25*cos(18*t)),y+t*h);
    }
    ctx.fill();
  }
  for(let i=0;i<58;i++){
    const x=W*rnd(),y=H*rnd(),w=3+rnd()*7;
    ctx.fillStyle='rgba(84,57,40,.51)';
    ctx.fillRect(x,y,w,1.8);
    ctx.fillStyle='rgba(255,240,187,.73)';
    ctx.fillRect(x+1,y+2,.72*w,1.4);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Wattle | fine streaks and pale lenticels';tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}

// Minute stamens break up the edges of the solid flower heads.
function filamentMap(){
  const N=96,data=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=2*(i+.5)/N-1,y=2*(j+.5)/N-1,a=Math.atan2(y,x);
    const f=sin(28*a+.5*sin(11*a))*.11+.063*sin(17*a)+.032*cos(43*a);
    const r=Math.hypot(x,y),n=4*(j*N+i);
    const opacity=clamp(20*(.805+f-r));
    data[n]=255;data[n+1]=216+35*r;data[n+2]=112+131*r;data[n+3]=255*opacity;
  }
  const tex=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);
  tex.name='Stamens | irregular golden fringe';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='노란 미모사나무';
  let state=780651;
  function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
  const choose=values=>values[Math.floor(rand()*values.length)];
  const bark=new Geometry(),leaves=new Geometry(),blooms=new Geometry(),sprigs=new Geometry(),fringe=new Geometry();
  // Smooth fluted bark at the foot changes into blue-green new growth.
  function stem(nodes,n,steps,shoot=false){
    const path=new THREE.CatmullRomCurve3(nodes.map(x=>x.p));
    const length=nodes.length-1,total=length*steps,start=bark.w.length;
    const seed=rand()*TAU;
    let B;
    const young=nodes[0].r<.02;
    for(let j=0;j<=total;j++){
      const t=j/total,k=min(length-1,Math.floor(j/steps)),s=j/steps-k;
      const a=nodes[k],b=nodes[k+1],p=path.getPoint(t);
      const r=mix(a.r,b.r,s),w=mix(a.w,b.w,s);
      const T=path.getTangent(t);
      if(!B)B=Math.abs(T.y)>.9?V(1,0,0):Y.clone();
      const A=B.clone().cross(T).normalize();
      B=T.clone().cross(A).normalize();
      for(let i=0;i<=n;i++){
        const q=TAU*i/n+.08*sin(t*3.7);
        const norm=A.clone().multiplyScalar(cos(q)).addScaledVector(B,sin(q));
        const grooves=.13*cos(3*q+seed+.9*t)+.067*sin(7*q-1.1*t);
        const v=p.clone().addScaledVector(norm,r*(1+grooves));
        if(!j&&a.p.y===0)v.y=0;
        const col=shoot?C(0x677039).lerp(C(0xa6ab56),t):young?
          C(0x625238).lerp(C(0x758249),t):C(0x544237).lerp(C(0x99826a),clamp(p.y*1.24));
        if(!young)col.lerp(C(0x767460),clamp((p.y-.97)*.84));
        const lichen=clamp(.62*cos(8*q+seed)+.47*sin(12*p.y+q)-.58);
        col.lerp(C(0x929b62),lichen*.63);
        col.multiplyScalar((.95+grooves*1.66+.062*sin(q*4+5*t))*(.74+.26*clamp(t*4)));
        bark.point(v,col,w,i/n,t,norm);
        if(j&&i<n){
          const left=start+(j-1)*(n+1)+i,right=left+1;
          bark.square(left,right,left+n+1,right+n+1);
        }
      }
    }
    for(const q of nodes[0].p.y===0 ? [0,total] : shoot ? [] : [total]){
      const f=q?nodes[length]:nodes[0];
      const ct=bark.point(f.p,C(q?0xb69761:0x50382b),f.w,.5,.5,path.getTangent(q/total).multiplyScalar(q?1:-1));
      for(let i=0;i<n;i++){
        const x=start+q*(n+1)+i,z=x+1;
        if(q)bark.ix.push(ct,x,z);
        else bark.ix.push(ct,z,x);
      }
    }
    return nodes[nodes.length-1];
  }
  function rod(a,b,w,color){
    const side=b.p.clone().sub(a.p).cross(Y).normalize().multiplyScalar(w);
    const c=C(color);
    const start=sprigs.point(a.p.clone().sub(side),c,a.w,0,0);
    sprigs.point(a.p.clone().add(side),c,a.w,1,0);
    sprigs.point(b.p.clone().addScaledVector(side,-.45),c,b.w,0,1);
    sprigs.point(b.p.clone().addScaledVector(side,.45),c,b.w,1,1);
    sprigs.square(start,start+1,start+2,start+3);
  }
  function frond(base,az,L,up,twist){
    const D=horiz(az),S=horiz(az+PI/2);
    const turn=(rand()-.5)*.41,arch=.125+.16*rand();
    const width=L*(.25+.07*rand());
    const baseColor=C(choose([0x357062,0x427f75,0x516e60,0x468271,0x4c8a74,0x386f69]));
    const light=C(choose([0x92b767,0x9ebc8a,0x81ae88,0x79ab96,0xa5bd76]));
    for(let j=0;j<=5;j++){
      const t=j/5;
      const p=base.p.clone().addScaledVector(D,L*t).addScaledVector(S,L*turn*t*t);
      p.y+=L*(t*up+sin(PI*t)*arch-.105*t*t);
      const w=mix(base.w,.873+.127*clamp(L/.39),t**1.21);
      for(let i=0;i<3;i++){
        const f=i-1;
        const bend=twist+.27*sin(t*4+az);
        const r=f*width*(.89+.12*sin(PI*t));
        const v=p.clone().addScaledVector(S,r*cos(bend)).addScaledVector(D,-f*t*.037*L);
        v.y+=r*sin(bend)+abs(r)*(.34-.19*t);
        const col=baseColor.clone().lerp(light,.08+.65*t*t);
        col.multiplyScalar((.66+.34*clamp(t*4))*(i===1 ? 1.02 : i===2 ? .93:.846));
        const vi=leaves.point(v,col,w,i/2,t);
        if(i&&j)leaves.square(vi-4,vi-3,vi-1,vi);
      }
    }
  }
  // A globose head represents a whole cluster of flowers. Several offset
  // rings of golden stamens give the outline a soft, slightly tousled edge.
  function head(base,r,hue){
    const spin=rand()*TAU;
    const start=blooms.w.length;
    const tint=C(choose([0xffbd1c,0xf7ac12,0xffc621,0xf5aa11,0xffb915]));
    const shade=C(0xcc6c11),sun=C(0xffe969);
    function pt(x,y,z,s,t){
      const norm=V(x,y,z).normalize();
      const p=base.p.clone().addScaledVector(norm,r*(.96+.136*rand()));
      const c=y>0?tint.clone().lerp(sun,y*.84):tint.clone().lerp(shade,-y*.77);
      c.multiplyScalar(hue*(.91+.165*rand()));
      blooms.point(p,c,base.w,s,t,norm);
    }
    pt(0,-1,0,.5,0);
    for(const k of [0,1])for(let i=0;i<5;i++){
      const a=spin+TAU*(i+k/2)/5;
      pt(.897*cos(a),k ? .443:-.443,.897*sin(a),i/5,k ? .7:.3);
    }
    pt(0,1,0,.5,1);
    for(let i=0;i<5;i++){
      const a=start+1+i,b=start+1+(i+1)%5;
      blooms.ix.push(start,a,b,a,a+5,b,b,a+5,b+5,start+11,b+5,a+5);
    }
    for(let q=0;q<2;q++){
      const az=spin+q*PI/2,right=horiz(az),up=horiz(az+PI/2).multiplyScalar(.55*cos(2*spin+q)).add(Y).normalize();
      const v=fringe.w.length;
      for(const y of [-1,1])for(const x of [-1,1]){
        const d=right.clone().multiplyScalar(x).addScaledVector(up,y);
        const p=base.p.clone().addScaledVector(d,1.247*r);
        const c=C(y>0?0xffcf2a:0xf99d15).multiplyScalar(hue);
        fringe.point(p,c,base.w,.5+.5*x,.5+.5*y);
      }
      fringe.square(v,v+1,v+2,v+3);
    }
  }
  function spray(base,az,up,L,size){
    const D=horiz(az),S=horiz(az+PI/2),twist=rand()-.5;
    const tail=.15+.3*rand();
    const points=[];
    for(let i=0;i<=5;i++){
      const t=i/5;
      const p=base.p.clone().addScaledVector(D,t*L).addScaledVector(S,L*twist*t*t*.62);
      p.y+=L*(up*t+.128*sin(t*PI)-tail*t*t*.55);
      points.push({p,r:.0083*(1-.82*t),w:mix(base.w,.82,t**1.28)});
    }
    stem(points,4,1,true);
    const side=rand()>.5?1:-1;
    for(let i=0;i<4;i++){
      const dir=az+side*(i%2===0?1:-1)*(.64+.94*rand());
      frond(points[i],dir,(.286+.122*rand())*size,
        -.46+rand()*.62+.09*i,(rand()-.5)*1.58);
    }
    const hue=.83+.17*rand();
    for(let i=0;i<8;i++){
      const t=(i+.36*rand())/7.65;
      const h=2.5+2.5*t;
      const k=min(4,Math.floor(h)),f=h-k;
      const origin={p:points[k].p.clone().lerp(points[k+1].p,f),w:mix(points[k].w,points[k+1].w,f)};
      const a=az+i*2.399+.27*rand();
      const d=.044*size*(1.13-.48*t);
      const p=origin.p.clone().addScaledVector(horiz(a),d);
      p.y+=d*(rand()-.26)+.017*t;
      const b={p,w:origin.w+.067};
      rod(origin,b,.0027,0x968738);
      head(b,(.037+.014*rand())*size*(1-.25*t),hue);
    }
    const tip={p:points[5].p.clone().addScaledVector(D,.029).add(V(0,.022,0)),w:.89};
    rod(points[5],tip,.0029,0x968738);
    head(tip,.029*size,hue);
  }

  // A short, gently fluted bole with a spreading root flare.
  const trunk=[node(0,0,0,.134,0),node(-.034,.144,.013,.096,.001),
    node(-.081,.387,.022,.076,.013),node(-.069,.656,-.01,.066,.037),
    node(.037,.93,-.046,.058,.071),node(.03,1.163,.026,.052,.119),
    node(-.099,1.47,.031,.042,.169),node(-.123,1.728,-.01,.031,.222),
    node(-.017,2.004,-.055,.023,.287),node(.016,2.275,-.069,.014,.374)];
  stem(trunk,12,3);
  for(let i=0;i<6;i++){
    const dir=horiz(i*TAU/6+.28*rand());
    const p=dir.clone().multiplyScalar(.186+.103*rand());
    const a={p:dir.clone().multiplyScalar(.046).add(V(-.034,.132,.012)),r:.058,w:0};
    const b={p:dir.clone().multiplyScalar(.112).add(V(-.014,.051,.007)),r:.053,w:0};
    stem([a,b,{p:p.add(V(0,.002,0)),r:.008,w:0}],7,2);
  }

  // The larger limbs carry fans at different ages, heights and inclinations.
  const tips=[];
  function arm(parent,coords,az,up=1,size=1){
    const nodes=[{...parent,r:parent.r*.69}];
    for(const [i,p] of coords.entries()){
      const t=(i+1)/coords.length;
      nodes.push(node(...p,mix(parent.r*.69,.011,t),mix(parent.w,.395,t)));
    }
    stem(nodes,7,2);
    tips.push([nodes[nodes.length-1],az,up,size]);
    return nodes;
  }
  const left=arm(trunk[3],[[-.286,.934,.081],[-.573,1.173,.147],[-.832,1.347,.114],[-1.057,1.372,.063]],2.99,.67,1);
  arm(left[2],[[-.683,1.446,.121],[-.78,1.715,.206]],2.64,1.04,1.03);
  arm(left[2],[[-.658,1.357,.401],[-.707,1.472,.594]],1.91,.78,.94);
  const far=arm(trunk[4],[[-.247,1.145,-.333],[-.501,1.357,-.518],[-.694,1.628,-.714]],3.78,.94,1);
  arm(far[2],[[-.459,1.694,-.59],[-.354,1.937,-.566]],4.88,1.16,.95);
  const right=arm(trunk[4],[[.307,1.173,-.083],[.568,1.318,.027],[.858,1.346,.1],[1.109,1.487,.156]],.147,.77,1.04);
  arm(right[2],[[.733,1.612,.052],[.822,1.787,.018]],-.13,1.12,1.02);
  arm(right[2],[[.675,1.387,.268],[.708,1.394,.538]],.94,.52,.92);
  const rear=arm(right[1],[[.464,1.419,-.347],[.521,1.684,-.616],[.657,1.864,-.765]],5.82,.74,.96);
  arm(rear[1],[[.723,1.438,-.463],[.915,1.478,-.532]],5.79,.58,.92);
  const near=arm(trunk[5],[[.042,1.454,.273],[.144,1.641,.499],[.098,1.737,.71]],1.45,.84,1.03);
  arm(near[1],[[-.144,1.532,.487],[-.245,1.546,.687]],2.4,.63,.92);
  const high=arm(trunk[6],[[-.334,1.748,.113],[-.509,1.966,.079],[-.604,2.173,.012]],3.19,.93,.95);
  arm(high[1],[[-.411,1.856,.34],[-.504,1.99,.467]],2.34,1.11,.97);
  arm(trunk[7],[[.147,1.856,-.123],[.401,1.981,-.192],[.526,2.178,-.243]],5.92,1.07,1);
  arm(trunk[8],[[.113,2.123,.16],[.249,2.263,.272]],.83,1.03,.93);
  arm(trunk[8],[[-.184,2.221,-.176],[-.215,2.379,-.194]],3.88,1.13,.96);
  tips.push([trunk[9],.26,1.29,.92]);
  for(const [tip,az,up,size] of tips){
    for(const k of [-1,0,1]){
      const angle=az+k*(1.08+.245*rand())+(rand()-.5)*.22;
      const rise=up*(k?(.59+.3*rand()):1.18);
      spray(tip,angle,rise,(.244+.116*rand())*size,size);
    }
  }
  // Smaller leaves around the branch forks fill the cool interior.
  for(const nodes of [left,right,near,high,rear,far]){
    for(const v of nodes.slice(1,-1)){
      const a=rand()*TAU;
      for(let i=0;i<3;i++){
        frond(v,a+i*2.09,.24+rand()*.11,-.33+.52*rand(),.85*rand()-.38);
      }
    }
  }
  const mid=arm(trunk[6],[[.118,1.634,.163],[.351,1.781,.225],[.512,1.921,.239]],.41,.93,1);
  const low=arm(left[1],[[-.358,1.123,.348],[-.376,1.184,.529]],1.36,.72,.88);
  for(const [nodes,az,size] of [[mid,.41,1.08],[low,1.36,.91]]){
    const tip=nodes[nodes.length-1];
    for(const k of [-1,0,1]){
      spray(tip,az+k*1.23,k ? .54:.93,(.24+.083*rand())*size,size);
    }
  }
  bark.finish(root,'Silver wattle | fluted silver bark and olive twigs',.86,{map:barkMap()});
  leaves.finish(root,'Glaucous compound leaves | silver undersheen',.74,
    {map:fernMap(),side:THREE.DoubleSide,alphaTest:.34});
  blooms.finish(root,'Golden mimosa | spherical flower heads',.9);
  fringe.finish(root,'Mimosa | filament tips',.91,{map:filamentMap(),alphaTest:.35,side:THREE.DoubleSide,
    emissive:0x793302,emissiveIntensity:.64});
  sprigs.finish(root,'Mimosa | delicate pedicels',.8,{side:THREE.DoubleSide});
  return root;
}
