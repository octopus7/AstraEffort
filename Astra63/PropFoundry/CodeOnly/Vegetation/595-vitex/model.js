import * as THREE from 'three';

// 순비기나무 · Vitex rotundifolia. The old coastal runners lie on the sand.
// Control points are in cm. The emitted mesh is in metres, Y up, root at (0,0,0).
export const view = [.308,.84,1];

export function createProp() {
  const root = new THREE.Group();
  root.name='순비기나무';
  const {PI,sin,cos,sqrt,min,max}=Math, TAU=PI*2;
  const V=THREE.Vector3, C=THREE.Color, up=new V(0,1,0);
  const tint=(c,f=1)=>new C(c).multiplyScalar(f);
  let seed=595807;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mix=(a,b,t)=>a+(b-a)*t;
  const add=(p,u,x,w,y,q,z)=>{
    const r=p.clone().addScaledVector(u,x);
    if(w)r.addScaledVector(w,y);
    if(q)r.addScaledVector(q,z);
    return r;
  };
  const azimuth=a=>new V(sin(a),0,cos(a));
  const groups=[];
  function material(name,roughness,double=false){
    const b={p:[],c:[],uv:[],index:[],weight:[],m:new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide
    })};
    groups.push(b);return b;
  }
  const bark=material('Silvered beach vitex wood',.86);
  const sage=material('Velvety sea green foliage',.7);
  const bloom=material('Bilabiate blue violet corolla',.65,true);
  const calyx=material('Silky calyces and flower buds',.79);
  const detail=material('Cream midribs and saffron anthers',.81,true);
  sage.m.color.set(0xc0d3d1);
  bloom.m.color.set(0xb2acf3);
  detail.m.color.set(0xdbe3dc);
  function vert(b,p,c,w,u=0,v=0) {
    b.p.push(p.x*.01,p.y*.01,p.z*.01);b.uv.push(u,v);
    b.c.push(c.r,c.g,c.b);b.weight.push(min(1,max(0,w)));
    return b.weight.length-1;
  }
  function grid(b,n,m,fn,rev=false){
    const k=b.weight.length;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,[p,c,w]=fn(u,v,i,j);
      vert(b,p,c,w,u,v);
      if(i*j) {
        const d=k+j*(n+1)+i,a=d-n-2;
        if(rev)b.index.push(a,d,a+1,a,d-1,d);
        else b.index.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  // Transport the frame so that even the tight bends at rooted nodes have no twist.
  function sprig(pts,r0,r1,c0,c1,w0,w1,n,s=5,ground=false) {
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new V(...p)));
    const {normals,binormals}=curve.computeFrenetFrames(n,false),nodes=curve.getSpacedPoints(n);
    grid(bark,s,n,(u,v,i,j)=>{
      const r=mix(r0,r1,v)*(.997+.059*cos(v*TAU*3));
      const p=add(nodes[j],normals[j],r*cos(u*TAU),binormals[j],r*sin(u*TAU));
      if(ground)p.y=max(p.y,0);
      const shade=.893+.138*cos(TAU*u)+.07*sin(j*3.4);
      return [p,tint(c0).lerp(tint(c1),v).multiplyScalar(shade),mix(w0,w1,v)];
    });
    return t=>curve.getPointAt(t);
  }
  function twig(p,q,r,w0,w1) {
    const axis=q.clone().sub(p).normalize(),a=axis.clone().cross(up);
    if(a.lengthSq()<.0001)a.set(1,0,0);else a.normalize();
    const b=axis.clone().cross(a);
    grid(bark,4,1,(u,v)=>[add(v?q:p,a,r*cos(TAU*u),b,r*sin(TAU*u)),tint(v?0x90a969:0x758151),v?w1:w0]);
  }
  function stroke(p,q,side,wide,c0,c1,w0,w1) {
    const i=vert(detail,add(p,side,wide),tint(c0),w0,0,0);
    vert(detail,add(p,side,-wide),tint(c0),w0,1,0);
    vert(detail,q,tint(c1),w1,.5,1);
    detail.index.push(i,i+1,i+2);
  }
  // Rounded entire leaves, opposite pairs at right angles to their neighbours.
  // Blue-grey down on the reverse, a depressed central rib and a rolled edge.
  const greens=[0x477e60,0x447967,0x4b8367,0x517e5a,0x3b765e,0x648556,0x568866];
  function leaf(node,a,length,elevation,roll,age,w) {
    const d=azimuth(a).multiplyScalar(cos(elevation)).addScaledVector(up,sin(elevation));
    const x=azimuth(a+PI/2).applyAxisAngle(d,roll);
    const y=d.clone().cross(x).normalize();
    const p=add(node,d,.15*length,up,.12);
    const wBase=w+.034;
    twig(node,p,.078+.005*length,w,wBase);
    const width=(.362+.069*rnd())*length,cupping=.161+.145*rnd();
    const curl=(.13+.174*rnd())*length,sweep=(rnd()-.5)*length*.15;
    const twist=.18*(rnd()-.5);
    const tone=tint(greens[Math.floor(rnd()*greens.length)]).lerp(new C(0x95a950),age*.52);
    const baseLight=.68+.4*rnd()+.04*age;
    const veinColor=tint(0xbacd79,baseLight*.77),veinTip=tint(0xa6bf74,baseLight*.76);
    const weights=[],row=[];
    const levels=[0,.136,.34,.55,.782,.916,1],shape=[0,.522,.874,1,.906,.616,0];
    const face=[-.998,-.54,0,.54,.998];
    for(let j=0;j<levels.length;j++){
      const t=levels[j],radius=shape[j]*width,bulge=sin(PI*t);
      const mid=add(p,d,length*t,x,sweep*t*t,y,curl*(.48*bulge-.66*t*t));
      const ww=mix(wBase,.69+wBase*.29,t);
      const cells=[];
      for(const u of face){
        const rise=radius*(cupping*Math.abs(u)-.131*Math.pow(u,6)+twist*t*u+.066*u*sin(7*t+a));
        cells.push(add(mid,x,radius*u,y,rise,d,-.041*length*bulge*u*u));
      }
      weights.push(ww);row.push(cells);
    }
    for(const under of [false,true]){
      const cols=under?[0,2,4]:[0,1,2,3,4],n=cols.length;
      const first=vert(sage,row[0][2],tint(under?0x749888:0x3c6949),weights[0],.5,0);
      for(let j=1;j<levels.length-1;j++){
        const t=levels[j];
        for(const k of cols){
          const edge=k===0||k===4;
          const q=under&&k===2?add(row[j][k],y,-.075):row[j][k];
          const shade=baseLight*(.71+.39*t+.059*sin(j*2.1+a));
          const c=under?tint(0x94b4a1,shade*.97):tint(tone,shade*(k===2?.92:1.03)).lerp(
            new C(0x91aa65),edge?.086+.086*t:.065*t*t);
          vert(sage,q,c,weights[j],(face[k]+1)/2,t);
        }
      }
      const end=vert(sage,row[6][2],tint(under?0xafbfa4:0x94ad65,baseLight),weights[6],.5,1);
      const tri=(a,b,c)=>under?sage.index.push(a,b,c):sage.index.push(a,c,b);
      for(let i=0;i<n-1;i++){
        tri(first,first+2+i,first+1+i);
        for(let j=0;j<4;j++){
          const idx=first+1+n*j+i;
          tri(idx,idx+1,idx+n+1);tri(idx,idx+n+1,idx+n);
        }
        tri(end-n+i,end-n+i+1,end);
      }
    }
    const mid=j=>add(row[j][2],y,.018);
    grid(detail,1,5,(u,v,i,j)=>[add(mid(j),x,(u-.5)*(.149-.108*v)),tint(veinColor).lerp(veinTip,v),weights[j]],true);
    for(const j of [1,2,3])for(const sign of [-1,1]){
      const q=add(row[j+1][2+sign],y,.023);
      stroke(mid(j),q,d,.069,veinColor,tint(tone,1.15),weights[j],weights[j+1]);
    }
  }
  // Compact tubular buds: sage sepals below, a violet crest above the lip.
  function bud(p,axis,size,w,young) {
    const x=axis.clone().cross(up);
    if(x.lengthSq()<.001)x.set(1,0,0);else x.normalize();
    const y=axis.clone().cross(x);
    const radius=[.089,.274,.24,.118],depth=[0,.286,.566,.75];
    const tip=young?0x9b94cd:0xaa8ee5;
    grid(calyx,5,3,(u,v,i,j)=>{
      const r=size*radius[j],q=add(p,axis,size*depth[j],x,r*cos(TAU*u),y,r*sin(TAU*u));
      return [q,tint([0x55795d,0x85a478,young?0x838e91:0x7860ba,tip][j],.94+.085*cos(TAU*u)),w+.04*v];
    });
    const k=vert(calyx,add(p,axis,.808*size),tint(tip),w+.041,.5,1);
    for(let i=0;i<5;i++)calyx.index.push(k,k-6+i,k-5+i);
  }
  // Each open flower has a projecting, flared lower lip and four shorter lobes.
  function flower(p,a,tilt,size,w) {
    const z=azimuth(a).multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt));
    const x=azimuth(a+PI/2),y=z.clone().cross(x);
    const roll=.55*(rnd()-.5);x.applyAxisAngle(z,roll);y.applyAxisAngle(z,roll);
    const xyz=(u,v,t)=>add(p,x,u*size,y,v*size,z,t*size);
    const c=tint(rnd()>.35?0x734dc5:0x595ac0,.82+.14*rnd());
    const depths=[0,.43,.74,.989],radii=[.135,.238,.209,.397];
    grid(bloom,6,3,(u,v,i,j)=>{
      const r=radii[j];
      return [xyz(r*cos(TAU*u),r*sin(TAU*u),depths[j]),tint([0x5e7859,0x89a778,0x554297,0x9070de][j]),w+.057*v];
    });
    for(let k=0;k<5;k++) {
      const angle=[-.613,.613,-1.773,1.773,PI][k],major=k===4;
      const length=major?1.14:k<2?.742:.844;
      const wid=major?.755:k<2?.412:.455;
      const dusky=tint(c,.72);
      grid(bloom,major?4:3,3,(u,v,i,j)=>{
        const width=[.24,.78,1,.71][j]*wid;
        const s=u*2-1,lat=width*s;
        const r=mix(.04,length,[0,.35,.773,1][j])-.211*s*s*v;
        const qz=.852+v*(major?.693:.232)+.15*sin(PI*v)+s*s*v*.103;
        const q=xyz(sin(angle)*r+cos(angle)*lat,cos(angle)*r-sin(angle)*lat,qz);
        const color=major?([0x473282,0xe1cdec,0x8758d4,0x9770e0][j]):([dusky,c,0x8366d5,0xb39cec][j]);
        const shade=.88+.095*v+.073*cos(u*PI*2+a);
        return [q,tint(color,shade),w+.044+.05*v];
      });
    }
    // Exserted golden anthers on ivory filaments in the white throat.
    for(const s of [-1,1]){
      const pt=xyz(.14*s,.045,1.356);
      stroke(xyz(.059*s,-.053,.926),pt,x,.056*size,0xe6dbdc,0xfff0ac,w+.042,w+.089);
      const k=vert(detail,add(pt,x,-.077*size),tint(0xeaa035),w+.085,0,0);
      vert(detail,add(pt,x,.077*size),tint(0xffdf63),w+.085,1,0);
      vert(detail,add(pt,y,.128*size),tint(0xffdf53),w+.086,.5,1);
      detail.index.push(k,k+1,k+2);
    }
  }
  function spire(p,d,h,tiers,w,phase) {
    const path=sprig([p,add(p,up,h*.54,d,h*.139),add(p,up,h,d,h*.184)],.164,.066,0x698764,0x82a769,w,.896,6,5);
    for(let j=0;j<tiers;j++){
      const t=.106+j*(.565/tiers),arm=1.095-.53*t;
      const n=3;
      for(let k=0;k<n;k++){
        const a=phase+k*TAU/n+j*1.09+.21*rnd();
        const v=t+.057*k,origin=path(v),s=1.198+.253*rnd()-j*.08;
        const ww=mix(w,.896,v);
        const q=add(origin,azimuth(a),arm,up,.362+.28*rnd());
        twig(origin,q,.069,ww,ww+.033);
        flower(q,a,.178+.374*rnd(),s,ww+.034);
      }
    }
    for(let i=0;i<7;i++){
      const t=.602+i*.061,a=phase+i*2.4;
      const axis=azimuth(a).multiplyScalar(.93-i*.066).addScaledVector(up,.59+i*.074).normalize();
      const ww=mix(w,.896,t),size=1.331-.087*i;
      bud(path(t),axis,size,ww,i>4);
    }
    bud(path(1),up,.728,.945,true);
  }
  // Low grey-barked runners root at intervals, rising in uneven flowering shoots.
  const crown=sprig([[0,0,0],[.8,1.48,-.3],[.57,3.4,-1],[-.5,5.5,-2.1]],.865,.451,0x664836,0x95785c,0,.081,7,7,true);
  const west=sprig([crown(.22),[-4,2.1,.74],[-9,1.33,1.7],[-13,.36,2.04],[-17.7,1.54,3.67],[-21,2.95,6.32]],
    .572,.271,0x77543c,0x918d65,.009,.073,11,6,true);
  const east=sprig([crown(.31),[4.33,1.37,1.24],[9.24,.34,2.8],[13.23,1.43,2.88],[18.55,2.48,.69]],
    .543,.284,0x754932,0x8c8f67,.028,.085,10,6,true);
  const back=sprig([crown(.37),[2.61,2.84,-5.86],[6.22,1.36,-9.09],[8.87,2.12,-9.63],[10.19,4.08,-10.36]],
    .45,.292,0x76533d,0x8e8b68,.029,.071,7,5);
  function shoot(start,pts,phase,pairs,length,flowering=0,h=0,w=.065) {
    const stem=sprig([start,...pts],.295,.134,0x7e8054,0x8aa871,w,.52,8,5);
    const scale=length*1.13;
    for(let j=0;j<pairs;j++){
      const t=.132+.718*j/(pairs-1), a=phase+PI*.5*j+.17*rnd(),age=(j+1)/pairs;
      const angle=.184+.325*age+.142*rnd();
      for(const k of [0,1]){
        const l=scale*(.9+.18*rnd())*(1.07-.29*age*age);
        const delta=k?.014:0;
        leaf(stem(t+delta),a+k*PI+.092*rnd(),l,angle+.24*(rnd()-.5),
          (rnd()-.5)*1.16+.13*sin(j+phase),age,mix(w,.52,t+delta));
      }
    }
    if(flowering)spire(stem(1),azimuth(phase),h,flowering,.52,phase+.32);
    else for(const s of [0,PI])leaf(stem(.997),phase+pairs*PI/2+s,length*.476,1.056,.18*sin(phase+s),1,.52);
  }
  shoot(crown(1),[[-1.39,10.72,-3.2],[-1.88,17.73,-3.2],[-4.1,24.77,-3.03]],-.78,5,7.96,3,10.15,.081);
  shoot(back(1),[[10.84,6.61,-11.26],[11.38,12.57,-12.81],[8.49,20.24,-11.1]],1.09,4,7.39,3,8.4,.071);
  shoot(west(.716),[[-16.1,5.54,2.19],[-18.6,11.71,2.81],[-21.42,17.42,3.78]],-.99,4,7.32,3,8.51);
  shoot(east(1),[[20.38,6.29,2.1],[21.9,10.98,4.21],[22.24,15.89,5.93]],.693,4,7.03,2,7.2,.085);
  shoot(east(.414),[[7.16,4.64,6.48],[5.95,8.45,10.05],[5.33,12.51,11.84]],-.57,3,6.95,2,7.16,.03);
  shoot(west(.368),[[-6.81,4.35,5.37],[-9.15,8.7,9.78],[-9.17,11.16,10.03]],.78,3,6.63);
  shoot(west(1),[[-22.77,4.82,8.12],[-25.42,6.34,9.2]],-.497,2,5.42);
  shoot(back(.51),[[2.97,5.24,-9.33],[.06,9.26,-12.77],[-2.7,10.44,-14.72]],1.982,3,6.72);
  shoot(crown(.648),[[-4.55,5.65,-3.56],[-9.05,8.57,-5.56],[-13.86,9.22,-7.62]],-1.132,3,6.64);
  shoot(east(.658),[[12.36,4.14,6.32],[13.63,6.03,9.22]],.764,2,6.2);
  for(const b of groups) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.weight,1));
    g.setIndex(b.index);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.m);mesh.name=b.m.name;root.add(mesh);
  }
  return root;
}
