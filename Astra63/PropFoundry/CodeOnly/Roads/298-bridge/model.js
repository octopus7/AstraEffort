import * as THREE from 'three';

// 목교 밧줄 난간. A self-contained 2 m handrail bay. Place on the deck
// surface at Y=0, repeat at 2 m along X. Turn the lashings (+Z) inboard.
export const view=[.54,.35,1];
const {sin,cos,abs,exp,pow,sqrt,PI}=Math, tau=2*PI;
const V=(...v)=>new THREE.Vector3(...v), C=x=>new THREE.Color(x);
const lerp=(a,b,t)=>a+(b-a)*t;
const sat=x=>Math.max(0,Math.min(1,x));
const bell=x=>exp(-x*x);
const smooth=x=>sat(x)**2*(3-2*sat(x));

function oakSurface(){
  const w=256,h=512,b=new Uint8ClampedArray(w*h*4);
  const knots=[[.17,.62,.041,.046],[.47,.36,.044,.052],[.8,.73,.042,.058],[.94,.25,.039,.038]];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const x=i/w,y=j/h,phase=tau*x;
    let u=x+.009*sin(y*9+2*phase)+.0025*sin(21*y+7*phase)+.0016*cos(37*y+phase);
    let core=0;
    for(const [a,d,rx,ry] of knots) {
      const A=(x-a)/rx,B=(y-d)/ry,r=A*A+B*B;
      u+=A*exp(-r)*rx*1.73;
      core-=45*exp(-r*5)+26*bell((r-.44)*8)-12*bell((r-.57)*10);
    }
    const v=2*PI*u,ring=25*v+1.1*sin(9*v+y*3)+.6*cos(4*v-7*y);
    const pores=sin(v*73-.41*sin(y*19+11*v));
    const stroke=sin(v*12+2*sin(v*3-y*.93));
    const tone=10*stroke+8*sin(6*v-1.3*y)+7*cos(ring)-26*bell((1+cos(ring))*7)
      +16*bell((1+cos(ring+.67))*8)+4*pores-15*pow(sat(pores),16)*(.5+.5*cos(25*y+8*v))+core;
    b.set([177+tone,111+tone*.84,59+tone*.56,255],4*(j*w+i));
  }
  const m=new THREE.DataTexture(new Uint8Array(b.buffer),w,h);
  m.name='Heartwood • long grain and knot whorls';
  m.colorSpace=THREE.SRGBColorSpace;
  m.wrapS=THREE.RepeatWrapping;
  m.minFilter=THREE.LinearMipmapLinearFilter;m.magFilter=THREE.LinearFilter;
  m.generateMipmaps=true;m.needsUpdate=true;
  return m;
}

export function createProp(){
  const root=new THREE.Group();root.name='목교 밧줄 난간';
  const batches=[];
  function surface(name,roughness,metalness=0,map=null){
    const batch={name,roughness,metalness,map,pos:[],uv:[],col:[],idx:[]};
    batches.push(batch);
    return batch;
  }
  const planks=surface('Bridge posts • oiled chestnut',.65,0,oakSurface());
  const cuts=surface('Checks and exposed end grain',.74);
  const iron=surface('Wrought foot straps and peened bolts',.46,.52);
  const line=surface('Three-strand laid hemp',.79);
  const cord=surface('Waxed linen lashing',.66);
  function add(b,p,c,u,v){
    b.pos.push(p.x,p.y,p.z);b.col.push(c.r,c.g,c.b);b.uv.push(u,v);
    return b.pos.length/3-1;
  }
  function sheet(b,n,m,sample,invert=false) {
    const first=b.pos.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++) {
      const [p,c,u=i/n,v=j/m]=sample(i/n,j/m,i,j);
      add(b,p,c,u,v);
      if(j<m&&i<n){
        const a=first+j*(n+1)+i,d=a+n+1;
        if(invert)b.idx.push(a,a+1,d,a+1,d+1,d);
        else b.idx.push(a,d,a+1,a+1,d,d+1);
      }
    }
  }
  // A transported trefoil rather than a smooth tube. Concave grooves between
  // the three strands carry a slightly darker shade of flax.
  function rope(b,points,r,n,m,color,lay=0,fuzz=.0,limit=false) {
    const path=new THREE.CatmullRomCurve3(points);
    const frames=path.computeFrenetFrames(m,false);
    const centers=path.getSpacedPoints(m), d=path.getLength();
    const tint=C(color);
    sheet(b,n,m,(u,t,i,j)=>{
      const a=u*tau+lay*t, lobe=cos(3*tau*u);
      let rr=r*(1+fuzz*lobe);
      if(limit) rr*=1-.27*smooth((t-.92)*13);
      const p=centers[j].clone().addScaledVector(frames.normals[j],cos(a)*rr)
        .addScaledVector(frames.binormals[j],sin(a)*rr);
      const tone=(1+fuzz*2.56*lobe)*(.91+.12*cos(7*t+11*u)+.044*sin(13*t));
      return [p,tint.clone().multiplyScalar(tone),u,t*d];
    },true);
    if(limit){
      const first=b.pos.length/3-(n+1);
      const k=add(b,centers[m],tint,.5,.5);
      for(let i=0;i<n;i++)b.idx.push(k,first+i,first+i+1);
    }
  }
  const xPost=.848, top=1.035, low=.543;
  const rad=.088;
  for(const s of [-1,1]) {
    const axis=V(s*xPost,0,0);
    const height=s>0?1.193:1.178;
    const angle=.17+.018*s, sides=10;
    const drift=t=>.005*sin(t*5.1+s*2);
    function shape(u,t,r,y=height*t,shift=0) {
      const a=angle+tau*u;
      const weather=1+.028*sin(3*a+s)+.012*cos(2*a+1.7);
      return V(axis.x+rad*r*weather*cos(a)+drift(t),y+shift,rad*r*weather*sin(a));
    }
    const profile=[[0,1.01,.48],[.025,1.064,.55],[.110,1.02,.57],[.156,1.026,.60],[.192,1.015,.88],
      [.343,.978,.94],[.371,.965,.77],[.456,.97,.75],[.504,.974,1.03],[.61,.967,1.07],
      [.719,.976,1.03],[.75,.98,.77],[.875,.969,.73],[.918,.975,1.02],[.973,.955,1.08],[1,.799,1.31]];
    for(let i=0;i<sides;i++) {
      sheet(planks,1,profile.length-1,(v,t,k,j)=>{
        const [y,r,f]=profile[j], u=(i+v)/sides,a=u*tau;
        const c=C(s>0?0xfff6dd:0xf2e3d0).multiplyScalar(f*(1+.071*cos(2.3*i)));
        const slope=pow(y,17)*(.007*sin(2*a+s*.65)+.004*cos(a+s));
        const p=shape(u,y,r,y*height,slope);
        return [p,c,u+(s>0?.074:.365),y];
      });
    }
    // Endgrain follows the asymmetry of the cut face.
    const rings=[[1,0xe8af69],[.91,0xe4ae73],[.83,0xce8b47],[.775,0xe6aa66],[.6,0xd69855],
      [.559,0xb87940],[.51,0xd99753],[.326,0xd29152],[.294,0xb06e35],[.247,0xcc8748],[.035,0xbe783d]];
    sheet(cuts,sides,rings.length-1,(u,t,k,j)=>{
      const [r,hue]=rings[j];
      const a=u*tau,y=(.007*sin(2*a+s*.65)+.004*cos(a+s))*r;
      const p=shape(u,1,r*.799,height,y);
      p.z+=(1-r)*.012*s;
      return [p,C(hue),.5+.5*r*cos(a),.5+.5*r*sin(a)];
    });
    const center=add(cuts,V(axis.x+drift(1),height,.012*s),C(0xaf6b3a),.5,.5);
    for(let i=0;i<sides;i++) {
      const p=center-sides-1+i;
      cuts.idx.push(center,p+1,p);
    }
    const base=add(cuts,V(axis.x+drift(0),0,0),C(0x714321),.5,.5);
    for(let i=0;i<=sides;i++) {
      const a=i*tau/sides;
      const k=add(cuts,shape(i/sides,0,1.01),C(0x79512e),.5+.5*cos(a),.5+.5*sin(a));
      if(i>0)cuts.idx.push(base,k-1,k);
    }
    // Thin drying splits, anchored to the faces of the hewn posts.
    for(const i of [0,2,3,5,7,9]){
      for(const [A,B] of [[.971,.824-.018*cos(i)],[.694-.03*sin(i),.56+.037*sin(i)],[.347,.224+.04*cos(4*i)]]) {
        const hue=C(0x693b26),a=(i+.5)/sides;
        sheet(cuts,1,4,(u,t)=>{
          const y=lerp(A,B,t),k=.44+.06*cos(i*3+s)+.07*sin(t*5+i)+u*.087*(1-t);
          const p=shape(i/sides,y,.991).lerp(shape((i+1)/sides,y,.991),k);
          return [p,hue];
        });
      }
    }
    // Forged socket. A short lower band protects the end of each timber.
    for(const [y,h,swell] of [[.041,.071,1.109],[.155,.097,1.083]]){
      const band=[[-.50,.931,0x24323a],[-.5,.983,0x53616e],[-.426,1,0x62727a],
        [.354,1,0x3b4951],[.46,.986,0x808f96],[.5,.964,0x727979],[.5,.919,0x37434b]];
      for(let i=0;i<sides;i++) sheet(iron,1,band.length-1,(u,t,k,j)=>{
        const [off,r,hue]=band[j],v=y+h*off;
        const p=shape((i+u)/sides,v/height,r*swell,v);
        return [p,C(hue)];
      });
    }
    for(const i of [0,2,5,7]){
      const a=angle+tau*i/sides+PI/sides;
      const dir=V(cos(a),0,sin(a)), side=V(-sin(a),0,cos(a));
      const c=axis.clone().addScaledVector(dir,.089); c.x+=drift(.13);c.y=.157;
      const profile=[[0,.032,0x192730],[.007,.032,0x354454],[.010,.027,0x8c7352],
        [.011,.019,0x936339],[.019,.018,0xd8a35d],[.022,.014,0xe2ba80],[.022,.0003,0xbe8e54]];
      sheet(iron,8,profile.length-1,(u,t,k,j)=>{
        const [z,r,hue]=profile[j], w=tau*u+.356;
        const p=c.clone().addScaledVector(dir,z).addScaledVector(side,r*cos(w)); p.y+=r*sin(w);
        return [p,C(hue)];
      });
    }
    for(const high of [true,false]){
      const y=high?top:low,r=high?.030:.022,d=high?.112:.102;
      const coils=[],turns=high?2.31:2.40;
      for(let j=0;j<=36;j++){
        const t=j/36,a=PI/2-s*tau*turns*t;
        const p=V(axis.x+d*cos(a),y-t*turns*r*1.86,d*sin(a));
        coils.push(p);
      }
      const base=coils[36];
      coils.push(base.clone().add(V(.012*s,-.026,-.042)),
        base.clone().add(V(.003*s,-.108,-.057)),base.clone().add(V(-.023*s,-.163,high?-.036:-.056)));
      rope(line,coils,r,12,75,high?0xba8951:0xb48753,6.3*tau,.108,true);
      // Waxed stop knot on each free end.
      const knot=[];
      for(let j=0;j<=22;j++){
        const t=j/22,a=3*t*tau;
        knot.push(V(base.x+s*(.002-.014*t)+r*.91*cos(a),base.y-.10-.038*t,
          base.z-.056+(high?.008:0)*t+r*.91*sin(a)));
      }
      rope(cord,knot,.008,6,24,0x914428,0,0,true);
    }
  }
  function rail(x,high){
    const t=x/xPost, sag=1-t*t;
    return V(x,(high?top:low)-(high?.154:.110)*sag,(high?.112:.102)-.029*sag);
  }
  for(const high of [true,false]){
    const points=Array.from({length:13},(_,i)=>rail(xPost*(i/6-1),high));
    rope(line,points,high?.031:.022,15,high?90:108,high?0xcc9a5b:0xc6985d,high?5.25*tau:7.2*tau,.154);
    // Stop the laid strands unravelling at the bollards.
    for(const s of [-1,1]){
      const lashing=[];
      for(let i=0;i<=42;i++){
        const t=i/42,a=tau*t*5;
        const p=rail((.715-t*.073)*s,high);
        const r=high?.033:.024;
        p.y+=r*cos(a);p.z+=r*sin(a);
        lashing.push(p);
      }
      rope(cord,lashing,.009,6,48,high?0xab472a:0x93502d,0,0,true);
    }
  }
  // The knotted droppers are actually looped around the two rails.
  for(const i of [-1,0,1]) {
    const x=.435*i;
    const upper=rail(x,true),lower=rail(x,false);
    const pts=[];
    for(let j=0;j<=20;j++){
      const t=j/20,a=tau*1.73*t+PI*.04;
      pts.push(upper.clone().add(V((t-1)*.043,.041*cos(a),.041*sin(a))));
    }
    pts.push(upper.clone().add(V(-.002,-.078,-.009)),
      upper.clone().lerp(lower,.49).add(V(.017*i,0,-.017)),lower.clone().add(V(.007,.071,.014)));
    for(let j=0;j<=20;j++){
      const t=j/20,a=tau*1.66*t+.35;
      pts.push(lower.clone().add(V(t*.046,.031*cos(a),.031*sin(a))));
    }
    pts.push(lower.clone().add(V(.057,-.064,-.011)),lower.clone().add(V(.046+i*.016,-.117+i*.014,.012)));
    rope(line,pts,.0138,9,109,0xb27a46,4.5*tau,.091,true);
    const whipping=[],tail=new THREE.CatmullRomCurve3(pts);
    for(let k=0;k<=16;k++){
      const t=k/16,a=t*tau*2.1;
      const p=tail.getPoint((pts.length-1.55+.31*t)/(pts.length-1));
      whipping.push(p.add(V(.012*cos(a),0,.012*sin(a))));
    }
    rope(cord,whipping,.0048,6,18,0x773c28,0,0,true);
    for(const end of [1,-1]){
      const turn=[],center=end===1?upper:lower;
      for(let j=0;j<=21;j++){
        const t=j/21,a=tau*t*2.6;
        turn.push(center.clone().add(V(.016*cos(a),-end*(.061+.028*t),.016*sin(a)+(end===1?-.009:.012))));
      }
      rope(cord,turn,.0064,6,23,0x955128,0,0,true);
    }
  }
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',b.pos,3],['uv',b.uv,2],['color',b.col,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(b.idx); g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,
      vertexColors:true,map:b.map,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;root.add(mesh);
  }
  return root;
}
