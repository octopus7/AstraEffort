import * as THREE from 'three';

export const view=[.28,.575,1];

const {sin,cos,PI}=Math;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=V(0,1,0), Z=V(0,0,1);
const C=hex=>new THREE.Color(hex);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const adjust=(a,t)=>a.clone().multiplyScalar(t);
const offset=(p,a,s,b,t,c,u)=>{
  const q=p.clone().addScaledVector(a,s);
  if(b)q.addScaledVector(b,t);
  if(c)q.addScaledVector(c,u);
  return q;
};
const vertex=(p,c,w,u=0,v=0)=>({p,c,w,u,v});

// Flat-cut mineral faces and folded living tissue share this small triangle batch.
// Wind is assigned along each blade and stem, including their attachment value.
class Batch {
  constructor(name,roughness,metalness=0,extra={}){
    this.mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...extra});
    this.p=[];this.c=[];this.w=[];this.uv=[];
  }
  tri(a,b,c,brightness=1){
    for(const q of [a,b,c]){
      this.p.push(q.p.x,q.p.y,q.p.z);
      this.c.push(q.c.r*brightness,q.c.g*brightness,q.c.b*brightness);
      this.w.push(q.w);
      this.uv.push(q.u,q.v);
    }
  }
  addTo(root){
    const g=new THREE.BufferGeometry();
    const attr=(key,a,n)=>g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    attr('position',this.p,3);
    attr('color',this.c,3);
    attr('uv',this.uv,2);
    attr('windWeight',this.w,1);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.mat);
    mesh.name=this.mat.name;
    root.add(mesh);
  }
}

// Flowers carry both their own body colour and a cooler refracted edge.
// Each row is throat, dominant band, spectral tip, reflected underside.
const spectrum=[
  [0xa51e5a,0xfb485c,0xffae58,0x702c8b],
  [0xcb3e26,0xff8c1c,0xffde65,0x9a2950],
  [0xc87a12,0xffcd26,0xf6ff94,0xe45f14],
  [0x087953,0x72d852,0xe7fc74,0x16837f],
  [0x075890,0x0ec8c9,0x8effdc,0x3f38b0],
  [0x4426ab,0x2477f0,0x56edff,0x3f2182],
  [0x5120aa,0x9751f2,0xf8a6ff,0x343995],
  [0xa22184,0xfb5aaa,0xffbbd9,0x602a9c]
].map(p=>p.map(C));

export function createProp(){
  let seed=613;
  function random(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*(seed/4294967296);
  }
  const root=new THREE.Group();
  root.name='무지개 수정 꽃밭';
  const glass=new Batch('Iridescent quartz • cut petals',.26,.18);
  const gold=new Batch('Honey topaz • pollen',.32,.28,{emissive:0x6e3504,emissiveIntensity:.13});
  const sparkle=new Batch('Opaline facet glints',.22,.10,{emissive:0xb3eeff,emissiveIntensity:.19});
  const stalk=new Batch('Twilight jade • stems',.7);
  const foliage=new Batch('Viridian rosettes • folded leaves',.61,.04,{side:THREE.DoubleSide});
  const vein=new Batch('Luminous midribs',.49,.08,{side:THREE.DoubleSide});
  const rim=C(0xf9ffed), honey=C(0xffc339), saffron=C(0xe47819);

  // Two axes in the plane normal to n.
  function frame(n){
    const u=V().crossVectors(n,Math.abs(n.z)>.94?Y:Z).normalize();
    return [u,V().crossVectors(n,u).normalize()];
  }
  function radial(axes,a){
    return axes[0].clone().multiplyScalar(cos(a)).addScaledVector(axes[1],sin(a));
  }
  function tube(pts,widths,colors,weights,sides=6){
    let prev;
    for(let j=0;j<pts.length;j++){
      const d=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
      const axes=frame(d),row=[];
      for(let k=0;k<sides;k++){
        const a=PI*2*k/sides;
        row.push(vertex(offset(pts[j],radial(axes,a),widths[j]),adjust(colors[j],1+.17*cos(a-.3)),
          weights[j],k/sides,j/(pts.length-1)));
      }
      if(prev)for(let k=0;k<sides;k++){
        const m=(k+1)%sides;
        stalk.tri(prev[k],prev[m],row[m]);
        stalk.tri(prev[k],row[m],row[k]);
      }
      if(j===0)for(let k=1;k<sides-1;k++)stalk.tri(row[0],row[k+1],row[k]);
      prev=row;
    }
  }

  // A ridged, twisting blade. The outer edge turns back as it unfurls.
  function blade(start,a,span,rise,width,bend,theme,wind,kind='leaf'){
    const broad=kind==='leaf', steps=broad?6:4;
    const out=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a));
    const arch=random(.18,.43)*rise,twist=random(-.97,.97);
    const skew=random(-.45,.45)*span;
    const sea=theme>2&&theme<8;
    const base=C(sea?0x103a4b:0x163d42);
    const middle=mix(C(sea?0x127659:0x297349),C(0x347a9a),random(0,.32));
    const tip=mix(C(sea?0x6ad998:0xb9df51),spectrum[theme][2],random(.12,.36));
    const tint=random(.79,1.17);
    let prev;
    for(let j=0;j<=steps;j++){
      const u=j/steps,s=u*u;
      const forward=span*(u*.39+s*.61);
      const up=rise*(1-(1-u)**1.77)-bend*u**4+arch*sin(PI*u)*.31;
      const center=offset(start,out,forward,Y,up,side,skew*sin(PI*u)*u);
      const dx=span*(.39+1.22*u),dy=1.77*rise*(1-u)**.77-4*bend*u**3+arch*.31*PI*cos(PI*u);
      const normal=out.clone().multiplyScalar(-dy).addScaledVector(Y,dx).normalize();
      const lateral=side.clone().multiplyScalar(cos(twist*u)).addScaledVector(normal,sin(twist*u));
      const w=width*(.17*(1-u)+sin(PI*u**.92)**.8)*.5;
      const fold=w*(.23+.34*(1-u));
      const color=adjust(u<.55?mix(base,middle,u/.55):mix(middle,tip,((u-.55)/.45)**1.9),tint);
      const weight=wind+(1-wind)*u**1.45;
      const ridge=vertex(offset(center,normal,fold),adjust(color,1.16),weight,.5,u);
      const row=[vertex(offset(center,lateral,-w),adjust(color,.76),weight,0,u),ridge,
        vertex(offset(center,lateral,w),adjust(color,.99),weight,1,u)];
      if(prev){
        for(let k=0;k<2;k++){
          foliage.tri(prev[k],prev[k+1],row[k],k===0?.87:1);
          if(j<steps)foliage.tri(prev[k+1],row[k+1],row[k],k===0?.87:1);
        }
      }
      if(broad&&j<steps){
        const narrow=w*.052;
        const stripe=adjust(mix(color,tip,.34),.94);
        row.push(vertex(offset(ridge.p,lateral,-narrow,normal,.00028),stripe,weight,.47,u));
        row.push(vertex(offset(ridge.p,lateral,narrow,normal,.00028),stripe,weight,.53,u));
        if(prev){
          vein.tri(prev[3],prev[4],row[4]);
          vein.tri(prev[3],row[4],row[3]);
        }
      }
      prev=row;
    }
  }

  // Each bloom is built from two alternating whorls. Each petal is a sealed,
  // asymmetrical baguette with a peaked crown and cooler pavilion underneath.
  function petal(center,n,radius,dir,palette,inner,weight){
    const [throat,body,tip,shadow]=palette;
    const T=V().crossVectors(n,dir).normalize();
    const D=radius*random(.93,1.05)*(inner?.733:1);
    const apex=random(.23,.39)+(inner?.31:0);
    const turn=random(-.119,.119);
    const bank=random(-.21,.21);
    const local=(x,y,z)=>offset(center,dir,x*D,T,(y+turn*x*x)*D,n,(z+bank*y)*D);
    const col=(c,v,w=1)=>adjust(mix(c,rim,v),w);
    const base=vertex(local(.027,0,-.021),throat,weight,.5,0);
    const point=vertex(local(1,0,apex),col(tip,.17),weight+.16,.5,1);
    const cut=(x,z,w,h,colors)=>{
      const p=[[-1,0],[-.63,.64],[.073,1],[.78,.56],[1,0],[.19,-.84]];
      return p.map(([y,v],i)=>vertex(local(x+(i===2?.036:0),y*w,z+v*h),colors[i],
        weight+.16*x,(y+1)*.5,x));
    };
    const L=cut(.404,inner?.221:.067,inner?.224:.206,.095,
      [shadow,mix(body,shadow,.72),mix(body,throat,.5),mix(body,shadow,.44),mix(throat,body,.61),throat]);
    const H=cut(.708,apex*.69,inner?.281:.262,.143,
      [mix(shadow,body,.49),mix(body,shadow,.21),col(tip,.135),mix(body,tip,.076),body,shadow]);
    const key=[.66,.94,.76,.96,.77,.69];
    for(let k=0;k<6;k++){
      const j=(k+1)%6;
      glass.tri(base,L[k],L[j],key[k]*.94);
      glass.tri(L[k],H[k],L[j],key[k]);
      glass.tri(H[k],H[j],L[j],key[k]*(k%2?.88:1.12));
      glass.tri(H[k],point,H[j],key[k]);
    }
    // Narrow reflected flashes on the cut rim, painted as a wedge on the facet.
    const cutFace=(a,b,c)=>{
      const v=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize().negate();
      const corner=(s,t,clr)=>{
        const pos=a.p.clone().multiplyScalar(1-s-t).addScaledVector(b.p,s).addScaledVector(c.p,t);
        return vertex(offset(pos,v,.00023),clr,a.w*(1-s-t)+b.w*s+c.w*t,s,t);
      };
      sparkle.tri(corner(.037,.052,col(tip,.54)),corner(.047,.83,col(tip,.44)),corner(.128,.051,rim));
    };
    if(random()<.84)cutFace(H[1],H[2],point);
    if(!inner&&random()<.6)cutFace(L[2],L[3],H[2]);
  }

  function gem(center,n,rad,h,batch,colors,weight,sides=6){
    const f=frame(n),a=random(0,PI/3);
    const band=(u,w,color)=>Array.from({length:sides},(_,i)=>{
      const p=offset(center,radial(f,a+2*PI*i/sides),rad*w,n,u*h);
      return vertex(p,color,weight+u*.08,i/sides,u);
    });
    const l=band(.12,.69,colors[0]),q=band(.57,1,colors[1]);
    const b=vertex(center,colors[0],weight,.5,0);
    const t=vertex(offset(center,n,h),colors[2],weight+.08,.5,1);
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      batch.tri(b,l[j],l[i]);
      batch.tri(l[i],l[j],q[j],i%2?.79:1.04);
      batch.tri(l[i],q[j],q[i],i%2?.91:1.1);
      batch.tri(q[i],q[j],t,i%2?1.09:.94);
    }
  }

  const stems=[];
  function plant(index,x,z,X,y,Zp,size,lean,pitch,bud=false){
    const origin=V(x,0,z),flower=V(X,y,Zp),n=V(lean,1,pitch).normalize();
    const drift=V(random(-.08,.08),0,random(-.058,.058));
    const line=new THREE.CubicBezierCurve3(origin,offset(origin,Y,y*.45,drift,1),offset(flower,n,-y*.31),flower);
    const pts=line.getPoints(6),scale=bud?.77:1;
    stems.push(pts);
    const row=pts.map((q,i)=>i/6);
    tube(pts,row.map(t=>scale*(.015-.008*t+.007*t**10)),row.map(t=>
      t<.75?mix(C(0x123942),C(0x39986e),t/.75):mix(C(0x39986e),C(0x86b257),(t-.75)*4)),
      row.map(t=>.81*t**1.47));
    const angle=random(0,2*PI);
    const f=frame(n);
    const palette=spectrum[index];
    for(let i=0;i<(bud?3:6);i++){
      const len=random(.17,.318)*scale;
      const reach=random(.124,.284)*scale;
      blade(origin,angle+i*2.4,reach,len,random(.048,.101)*scale,
        random(.12,.48)*len,index,0,i%3===0?'small':'leaf');
    }
    for(let j=0;j<(bud?1:2);j++){
      const k=j+2;
      blade(pts[k],angle+j*PI,.134*scale,.176*scale,.058*scale,.038,index,.81*(k/6)**1.47);
    }
    // Five reflexed sepals join the green stalk to the gem corolla.
    for(let i=0;i<5;i++){
      const d=radial(f,angle+i*PI*.4),t=V().crossVectors(n,d);
      const base=vertex(offset(flower,n,-.036),C(0x236f5d),.78,.5,0);
      const a=vertex(offset(flower,d,size*.31,t,-.018,n,-.014),C(0x16967d),.82,0,.44);
      const b=vertex(offset(flower,d,size*.28,t,.017,n,-.018),C(0x45986e),.82,1,.44);
      const mid=vertex(offset(flower,d,size*.32,n,-.023),C(0x67b66c),.84,.5,.46);
      const p=vertex(offset(flower,d,size*(bud?.52:.585),n,size*(bud?.59:-.108)),C(0xb3d75c),.91,.5,1);
      foliage.tri(base,a,mid);foliage.tri(base,mid,b);
      foliage.tri(a,p,mid);foliage.tri(mid,p,b);
    }
    if(bud){
      gem(offset(flower,n,-.012),n,size*.46,size*1.23,glass,[palette[0],palette[1],palette[2]],.81);
      return;
    }
    for(let i=0;i<10;i++){
      const inner=i%2===1;
      const r=radial(f,angle+i*PI*.2+random(-.064,.064));
      petal(flower,n,size,r,palette,inner,.81);
    }
    // A crown of smaller honey crystals catches the warm centre light.
    const heart=offset(flower,n,size*.082);
    gem(offset(heart,n,-size*.076),n,size*.199,size*.404,gold,[saffron,honey,rim],.817,7);
    for(let i=0;i<7;i++){
      const r=radial(f,angle+i*2*PI/7);
      const tilt=n.clone().addScaledVector(r,.53).normalize();
      const p=offset(heart,r,size*.136,n,-size*.035);
      gem(p,tilt,size*.052,size*random(.188,.255),gold,[saffron,honey,C(0xfff0a6)],.825,5);
    }
  }

  // Offset roots and staggered heights keep an open centre and an irregular edge.
  // Each jewel, including the smaller buds, grows from its own anchored shoot.
  plant(0,-.524,.025,-.689,.469,.094,.203,-.33,.7);
  plant(1,-.391,-.178,-.37,.733,-.217,.213,.058,.56);
  plant(2,-.183,.257,-.247,.347,.389,.161,.052,.853);
  plant(3,-.033,-.048,.007,.485,.026,.172,-.066,.454);
  plant(4,.157,-.272,.147,.846,-.321,.237,.273,.563);
  plant(5,.307,.228,.422,.438,.348,.195,.28,.93);
  plant(6,.521,-.149,.615,.649,-.149,.209,.636,.31);
  plant(7,.64,.127,.773,.312,.202,.145,.583,.821);
  plant(7,-.658,-.176,-.792,.536,-.185,.073,-.62,.257,true);
  plant(2,-.033,-.253,-.112,.578,-.291,.061,-.174,.153,true);
  plant(4,.421,-.212,.413,.558,-.233,.069,.014,-.3,true);
  plant(5,.721,-.077,.846,.417,-.035,.081,.711,.391,true);
  for(const [x,z,k] of [[-.693,.15,0],[-.52,.267,1],[-.075,.16,3],[.114,.292,4],[.55,.304,5],
    [-.531,-.323,1],[-.203,-.332,2],[.33,-.32,6],[.617,-.254,6]]){
    const a=random(0,2*PI);
    for(let j=0;j<6;j++){
      const h=random(.091,.239);
      blade(V(x,0,z),a+2.395*j,random(.078,.2),h,random(.014,.033),h*random(.12,.54),k,0,'grass');
    }
  }
  function spray(parent,idx,to,n,size,whorl) {
    const start=stems[parent][3],end=V(...to),normal=V(...n).normalize();
    const axis=frame(normal),palette=spectrum[idx];
    const d=offset(start,V(0,1,0),.085);
    d.x+=(end.x-start.x)*.61;
    const curve=new THREE.CubicBezierCurve3(start,d,offset(end,normal,-.083),end);
    const p=curve.getPoints(4);
    tube(p,[.008,.007,.006,.006,.007],
      [0x287951,0x3e9767,0x559962,0x6cad5e,0x88b646].map(C),[.293,.417,.536,.682,.81],5);
    blade(p[1],random(0,2*PI),.096,.13,.043,.044,idx,.417);
    gem(offset(end,normal,-.03),normal,size*.19,.042,stalk,[C(0x258167),C(0x4bb572),C(0x91c84f)],.76,5);
    for(let k=0;k<whorl;k++){
      const dir=radial(axis,.29+2*PI*k/whorl);
      petal(end,normal,size,dir,palette,k%2===1,.81);
    }
    gem(end,normal,size*.235,size*.463,gold,[saffron,honey,rim],.812);
  }
  spray(1,0,[-.53,.545,-.065],[-.54,1,.655],.113,8);
  spray(4,5,[.334,.641,-.033],[.61,1,.78],.113,8);
  spray(5,6,[.638,.267,.339],[.02,1,.66],.101,8);
  // Short, still-folded shoots fill out the meadow below the open flowers.
  for(const [x,z,idx] of [[-.533,.212,1],[-.185,.036,2],[.082,.296,3],
    [.52,.073,4],[.483,-.171,6],[-.467,-.287,0]]){
    const pos=V(x,0,z),pal=spectrum[idx],angle=random(-PI,PI);
    for(let i=0;i<3;i++){
      const r=V(cos(angle+i*2.39),0,sin(angle+i*2.39));
      const tip=offset(pos,r,.067+i*.013,Y,.229-i*.046);
      const dir=Y.clone().addScaledVector(r,.32+i*.12).normalize();
      const mid=offset(pos,r,.033,Y,.134-i*.024);
      tube([pos,mid,tip],[.008,.006,.005],[0x175546,0x358557,0x76b253].map(C),[0,.39,.836],5);
      gem(offset(tip,dir,-.009),dir,.025-i*.003,.065-i*.01,glass,
        [pal[0],pal[1],mix(pal[2],rim,.35)],.836,5);
      blade(pos,angle+i*2.39+.39,.141,.133,.043,.031,idx,0,'small');
      blade(pos,angle+i*2.39-.4,.087,.154,.037,.024,idx,0,'small');
    }
  }
  for(const batch of [foliage,vein,stalk,glass,gold,sparkle])batch.addTo(root);
  return root;
}
