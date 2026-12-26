import * as THREE from 'three';

// 펼친 가죽 침낭 — adult ground bed, unfolded along X. The fasteners face +Z.
export const view = [-.91,.87,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=n=>new THREE.Color(n);
const {PI,sin,cos,abs,sqrt,pow,exp}=Math, tau=2*PI;
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const sm=x=>clamp(x)*clamp(x)*(3-2*clamp(x));
const hill=(x,d)=>exp(-x*x/(d*d));

// A single small, tileable field for the subtle folds and pores in oiled leather.
function hideTexture(){
  const n=256, pixels=new Uint8Array(n*n*4);
  let seed=45388;
  function r(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function noise(count){
    const points=Array.from({length:count*count},r);
    return (u,v)=>{
      const a=u*count,b=v*count,x=Math.floor(a),y=Math.floor(b);
      const h=(i,j)=>points[((i+count)%count)+count*((j+count)%count)];
      return mix(mix(h(x,y),h(x+1,y),a-x),mix(h(x,y+1),h(x+1,y+1),a-x),b-y);
    };
  }
  const soft=noise(5),hide=noise(24),grain=noise(73);
  for(let i=0;i<n*n;i++) {
    const u=(i%n)/n, v=Math.floor(i/n)/n;
    const a=soft(u,v),b=hide(u,v+.065*a),d=grain(u+.021*b,v+.03*b);
    const k=Math.min(255,203+19*a+17*b+9*d+13*r()-(d<.17?7:0));
    pixels[4*i]=k; pixels[4*i+1]=k-2+2*a; pixels[4*i+2]=k-3+3*a; pixels[4*i+3]=255;
  }
  const map=new THREE.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.name='Tumbled grain on oiled oxhide';
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='펼친 가죽 침낭';
  const hide=hideTexture();
  function batch(name,roughness,metalness=0,map=null,side=THREE.FrontSide){
    const p=[],c=[],uv=[],f=[];
    return {
      v(q,col) {
        p.push(q.x,q.y,q.z);
        c.push(col.r,col.g,col.b);
        uv.push(q.x*1.33+q.y*.49,q.z*1.33+q.y*.83);
        return p.length/3-1;
      },
      face(a,b,d,e){
        f.push(a,b,d);if(e!==undefined)f.push(a,d,e);
      },
      add(){
        const g=new THREE.BufferGeometry();
        for(const [id,a,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
          g.setAttribute(id,new THREE.Float32BufferAttribute(a,size));
        g.setIndex(f); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map,side});
        m.name=name;
        const mesh=new THREE.Mesh(g,m);mesh.name=name;root.add(mesh);
      }
    };
  }
  const leather=batch('Padded russet oxhide',.6,0,hide);
  const trim=batch('Dark waxed saddle leather and welting',.51,0,hide,THREE.DoubleSide);
  const lining=batch('Quilted blue-green wool lining',.96,0,null,THREE.DoubleSide);
  const collar=batch('Undyed shearling collar',.975,0,null,THREE.DoubleSide);
  const stitch=batch('Waxed flax saddle stitch',.84,0,null,THREE.DoubleSide);
  const brass=batch('Worn honey brass buckles and rivets',.31,.7);

  // Parameter u follows the sleeping bag. v crosses from the far edge to the viewer.
  function sheet(mat,point,paint,n,m){
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=i/n,v=j*2/m-1;
      const id=mat.v(point(u,v),paint(u,v));
      if(i&&j)mat.face(id-m-2,id-m-1,id,id-1);
    }
  }
  function pipe(mat,point,radius,color,n,sides=5){
    let last,U;
    for(let i=0;i<=n;i++){
      const t=i/n,p=point(t),D=point(Math.min(1,t+.0006)).sub(point(Math.max(0,t-.0006))).normalize();
      U=U|| (abs(D.y)>.85?X:Y);
      U=U.clone().addScaledVector(D,-U.dot(D)).normalize();
      const W=D.clone().cross(U);
      let start;
      for(let j=0;j<sides;j++){
        const a=tau*j/sides, q=p.clone().addScaledVector(U,radius*cos(a)).addScaledVector(W,radius*sin(a));
        const id=mat.v(q,C(color).multiplyScalar(.9+.13*cos(a)));
        if(!j)start=id;
      }
      if(i)for(let j=0;j<sides;j++){
        const k=(j+1)%sides;mat.face(last+j,last+k,start+k,start+j);
      }
      last=start;
    }
  }
  function dashes(fn,n,width=.0015,color=0xe8b678){
    for(let i=0;i<n;i++){
      const p=fn((i+.13)/n), q=fn((i+.77)/n);
      const W=q.clone().sub(p).cross(Y).normalize();
      const tint=C(color).multiplyScalar(.88+.115*sin(i*11));
      const a=stitch.v(p.clone().addScaledVector(W,width),tint);
      stitch.v(p.clone().addScaledVector(W,-width),tint);
      stitch.v(q.clone().addScaledVector(W,-width),tint);
      stitch.v(q.clone().addScaledVector(W,width),tint);
      stitch.face(a,a+1,a+2,a+3);
    }
  }
  const round=v=>1-sqrt(Math.max(0,1-pow(v,4)));
  const width=x=>.445-.086*sm((x+.53)/1.62)+.014*hill(x+.4,.57)+.004*sin(15*x);
  const drift=x=>.009*sin(4*x)+.004*sin(11*x+.54);
  function mattress(u,v){
    const b=round(v),x=mix(-1.076+.195*b,1.076-.142*b,u);
    const head=1-sm((x+.67)/.35);
    const raised=.047*head*(.71*pow(v,4)+.92*hill(u,.117));
    const y=.085+.018*(1-v*v)+raised+.003*sin(39*x+2*v)*v*v;
    return V(x,y,drift(x)+v*width(x));
  }
  const pad=(u,v)=>C(0x8f4324).lerp(C(0xba6936),.58*abs(v)+.32*hill(u,.04));
  sheet(leather,mattress,pad,32,24);
  // The pad is a closed, rounded box. Its flat sole meets y=0.
  function boundary(surface,n,m){
    const rim=[];
    for(let i=0;i<n;i++)rim.push(surface(i/n,-1));
    for(let i=0;i<m;i++)rim.push(surface(1,i*2/m-1));
    for(let i=0;i<n;i++)rim.push(surface(1-i/n,1));
    for(let i=0;i<m;i++)rim.push(surface(0,1-i*2/m));
    return rim;
  }
  function perimeter(mat,rim,rows,shade,close){
    const count=rim.length;
    let last;
    for(const [k,offset] of rows) {
      let start;
      for(let i=0;i<count;i++) {
        const p=rim[i],D=rim[(i+1)%count].clone().sub(rim[(i-1+count)%count]);
        const W=Y.clone().cross(D).normalize();
        const q=p.clone().addScaledVector(W,offset);
        q.y=p.y*k;
        const id=mat.v(q,shade(k,i));
        if(!i)start=id;
      }
      if(last!==undefined)for(let i=0;i<count;i++){
        const j=(i+1)%count;
        mat.face(last+i,last+j,start+j,start+i);
      }
      last=start;
    }
    if(close){
      const a=mat.v(V(0,0,0),C(0x643523));
      for(let i=0;i<count;i++)mat.face(a,last+i,last+(i+1)%count);
    }
  }
  const edge=boundary(mattress,32,24);
  perimeter(leather,edge,[[1,0],[.9,.017],[.62,.024],[.36,.022],[.12,.013],[0,-.016]],
    (k,i)=>C(0x57291c).lerp(C(0xa1542a),k).multiplyScalar(.91+.08*sin(i*.77)),true);
  function follow(rim,fraction,out){
    return t=>{
      const len=rim.length,k=t*len,i=Math.floor(k)%len;
      const p=rim[i].clone().lerp(rim[(i+1)%len],k-Math.floor(k));
      p.y*=fraction;
      const dir=rim[(i+1)%len].clone().sub(rim[(i-1+len)%len]);
      return p.addScaledVector(Y.clone().cross(dir).normalize(),out);
    };
  }
  pipe(trim,follow(edge,.56,.024),.0075,0x59281b,edge.length);

  // Recessed wool liner and the integrated, stuffed head roll.
  function inside(u,v){
    const t=.019+.385*u;
    const p=mattress(t,.937*v);
    const pillow=.079*hill(u-.18,.141)+.023*hill(u-.032,.04);
    const pleat=.005*cos(20*v+2*u)*hill(u-.28,.29)+.004*sin(28*u+3*v);
    p.y+=.008+pow(clamp(1-v*v),.37)*(.013+pillow+pleat)+.017*pow(v,6);
    p.y-=.012*hill(u-.376,.034)*(1-v*v);
    for(const k of [-.5,0,.5]){
      const d=hill(v-k,.104)*hill(u-.162,.062);
      p.y-=d*(.021+.005*sin((v-k)*53+(u-.162)*45));
    }
    return p;
  }
  sheet(lining,inside,(u,v)=>{
    const shadow=sm((u-.45)/.29);
    const c=C(0x22565a).lerp(C(0x48847c),.57*hill(u-.19,.17)+.25*abs(v));
    const weave=.925+.034*sin(141*u+3*v)+.026*cos(109*v+9*u);
    let shade=(.93+.072*sin(22*v))*(1-.65*shadow)*(1-.33*hill(u-.376,.026));
    for(const k of [-.5,0,.5]) shade-=.46*hill(v-k,.101)*hill(u-.162,.052);
    return c.multiplyScalar(weave*shade);
  },42,36);
  for(const k of [-.5,0,.5]){
    for(const sign of [-1,1])pipe(stitch,t=>inside(.165+sign*(t-.5)*.021,k+.036*(t-.5)).addScaledVector(Y,.0042),.0023,0xbfc798,4,4);
  }
  const border=boundary(inside,42,36);
  perimeter(lining,border,[[1,0],[.86,.005],[.56,.008]],k=>C(0x305e5c).multiplyScalar(k),false);
  pipe(trim,follow(border,1,.001),.009,0xb86d37,border.length);
  for(const u of [.322,.368]){
    pipe(lining,t=>inside(u,1.91*t-.955).addScaledVector(Y,.001),u>.33?.004:.0024,0x85ad8b,30);
  }
  dashes(t=>inside(.354,1.86*t-.93).addScaledVector(Y,.0044),31,.0019,0xd9c68f);
  dashes(t=>inside(.028,1.926*t-.963).addScaledVector(Y,.0044),32,.0019,0xa3c4ae);
  for(const side of [-1,1]){
    dashes(t=>inside(.029+.535*t,side*.955).addScaledVector(Y,.0034),15,.0018,0x9fbfa9);
  }

  // A broad asymmetrical opening, four filled channels and a reinforced foot box.
  const seams=[.163,.353,.548,.745,.882];
  function cover(t,v) {
    const mouth=-.49-.115*v*v+.071*v+.018*sin(v*4);
    const x=mix(mouth,1.062-.139*round(v),t)+.013*sin(3*v+22*t)*sin(t*PI);
    const z=drift(x)+v*(width(x)-.003+.004*sin(t*34+v));
    const arch=pow(clamp(1-v*v),.54);
    const toe=1-sm((t-.903)/.104);
    const crown=arch*toe;
    let height=.124+.019*hill(t,.174)+.009*cos(v*7.3-2*t);
    for(const s of seams) height-=.019*hill(t-s,.026)+.009*hill(t-s,.0084);
    const crinkle=hill(abs(v)-.79,.18)*(.009*sin(71*t+8*v)+.006*sin(123*t-10*v));
    const crease=.009*hill(t-.441-.099*v,.019)*hill(v-.71,.29)
                +.012*hill(t-.67+.084*v,.021)*hill(v+.74,.34);
    const y=.105+.007*sin(t*31+v*3)+.009*hill(t,.076)+crinkle
      +crown*(height+.018*sin(t*PI)-crease+.005*sin(14*v+4*t));
    return V(x,y,z);
  }
  function tint(t,v){
    const paint=C(t>=.882?0x75321e:0xa44d24);
    paint.lerp(C(0xc77133),.19+.16*cos(v*4+7*t)+.07*sin(31*t+v*6));
    let light=1-.25*pow(abs(v),3)+.055*sin(14*v+4*t);
    for(const s of seams)light-=.26*hill(t-s,.015);
    return paint.multiplyScalar(light);
  }
  sheet(leather,cover,tint,88,28);
  // Finish the top shell on the two sides and toe. The mouth remains open.
  const shell=boundary(cover,88,28);
  const close=boundary((t,v)=>{
    const q=cover(t,v);
    q.y-=.024+.01*(1-v*v);
    return q;
  },88,28);
  for(let j=0;j<shell.length;j++){
    const a=shell[j],b=shell[(j+1)%shell.length],d=close[(j+1)%shell.length],e=close[j];
    const id=trim.v(a,C(0x8b4924));
    trim.v(b,C(0x8b4924));trim.v(d,C(0x472016));trim.v(e,C(0x472016));
    trim.face(id,id+1,id+2,id+3);
  }
  sheet(lining,(u,v)=>{
    const p=cover(.215*u,v);
    p.y=mix(p.y-.024-.010*(1-v*v),.094,sm(u));
    return p;
  },(u,v)=>C(0x122e2b).lerp(C(0x2a5d53),.8*pow(abs(v),4)+.15*u),10,28);
  pipe(trim,follow(shell,.984,.002),.0081,0x642b19,shell.length,5);
  for(const s of seams){
    pipe(trim,t=>cover(s,1.98*t-.99).addScaledVector(Y,.0005),s<.88?.0043:.0064,0x662b18,30);
    dashes(t=>cover(s+.01,1.87*t-.935).addScaledVector(Y,.0039),31,.0016,s>.86?0xe8bc78:0xda9651);
  }
  for(const side of [-1,1]){
    dashes(t=>cover(.14+t*.845,.946*side).addScaledVector(Y,.0038),51,.0021,0xdd9a59);
  }
  // Turned-back shearling. Its edge curls over the mouth into the dark lining.
  function fleece(u,v){
    const t=.143*u+.013*sin(v*4.7)*u;
    const q=cover(t,v);
    const arch=pow(clamp(1-v*v),.26);
    const r=pow(Math.max(0,sin(u*PI)),.63);
    q.x-=.019*hill(u-.08,.119)+.014*sin(u*PI);
    q.y+=.003+r*(.019+.033*arch)+.003*sin(47*v+u*8)*r+.0035*sin(21*v+3*u)*arch;
    q.y+=.0021*(sin(77*v+23*u)+cos(29*v-31*u))*r;
    q.z+=.006*v*r;
    return q;
  }
  sheet(collar,fleece,(u,v)=>{
    const c=C(0xd6ac80).lerp(C(0xf3dfb3),.33+.26*sin(32*v-5*u));
    return c.multiplyScalar((.72+.225*sin(PI*u))*(.93+.095*sin(65*v+3*u)));
  },16,46);
  pipe(trim,t=>fleece(1,2*t-1),.007,0x8c4926,40);
  pipe(collar,t=>fleece(0,2*t-1),.014,0xdfb77a,40,7);
  for(const sign of [-1,1]){
    pipe(collar,t=>fleece(t,sign),.011,0xe1b878,16);
  }

  // Rivet caps and rolled buckles on three saddle-leather closure tabs.
  function button(p,U,W,N,r){
    let last;
    for(const [s,h] of [[1,0],[.92,.43],[.69,.68],[.19,.91]]){
      let start;
      for(let j=0;j<9;j++){
        const a=tau*j/9;
        const id=brass.v(p.clone().addScaledVector(U,r*s*cos(a)).addScaledVector(W,r*s*sin(a)).addScaledVector(N,r*h),C(0xf3b54b));
        if(!j)start=id;
      }
      if(last!==undefined)for(let j=0;j<9;j++){
        const k=(j+1)%9;
        brass.face(last+j,last+k,start+k,start+j);
      }
      last=start;
    }
    for(let j=1;j<8;j++)brass.face(last,last+j,last+j+1);
  }
  for(const s of [.246,.462,.814]){
    function strap(u,v){
      const a=.582+.417*u+.047*v*v*hill(u,.14);
      const p=cover(s-v*.021,a);
      p.y+=.010+.009*u*u;
      p.z+=.019*pow(u,3);
      return p;
    }
    sheet(trim,strap,(u,v)=>C(0x64301e).lerp(C(0xb06a36),pow(abs(v),5)*.78),16,8);
    for(const side of [-1,1]){
      pipe(trim,t=>strap(t,side),.0039,0x803c20,14);
      dashes(t=>strap(.11+t*.821,.772*side).addScaledVector(Y,.0018),7,.0013,0xe0ad67);
    }
    const end=strap(1,0);
    sheet(trim,(u,v)=>{
      const p=strap(1,v);
      p.z+=.012*sin(u*PI)-.006*u;
      p.y=mix(p.y,.026+.013*v*v,u);
      return p;
    },(u,v)=>C(0x67351f).lerp(C(0x94522b),abs(v)),6,6);
    const anchor=strap(.525,0).addScaledVector(Y,.007);
    const W=strap(.59,0).sub(strap(.46,0)).normalize(),N=W.clone().cross(X).normalize();
    const U=W.clone().cross(N).normalize();
    const frame=(x,y,z)=>anchor.clone().addScaledVector(U,x).addScaledVector(W,y).addScaledVector(N,z);
    const corners=[];
    for(let i=0;i<4;i++){
      const a=(i+.5)*PI/2;
      for(let j=0;j<=3;j++){
        const b=i*PI/2+j*PI/6;
        corners.push(frame(Math.sign(cos(a))*.031+.009*cos(b),Math.sign(sin(a))*.021+.009*sin(b),.003));
      }
    }
    pipe(brass,t=>{
      const i=Math.floor(t*16);
      return corners[i%16].clone().lerp(corners[(i+1)%16],16*t-i);
    },.0057,0xe6a446,16,7);
    pipe(brass,t=>frame(.072*t-.036,-.004,.004),.0048,0xc68632,3,7);
    pipe(brass,t=>frame(0,-.006+.039*t,.011-.007*sin(PI*t)),.0037,0xe7ad54,4,6);
    button(strap(.16,0).addScaledVector(Y,.0015),U,W,N,.0115);
    button(end.clone().addScaledVector(Y,-.046).addScaledVector(Z,.011),X,Y,Z,.0096);
  }
  for(const batch of [leather,trim,lining,collar,stitch,brass])batch.add();
  return root;
}
