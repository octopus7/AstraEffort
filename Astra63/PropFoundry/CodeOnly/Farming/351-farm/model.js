import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new T.Vector3(x,y,z);
const Y = V(0,1,0), Z = V(0,0,1);
const tint = (c,l) => new T.Color(c).multiplyScalar(l);

export function createProp(){
  const root = new T.Group(), parts = new Map(), facets = new Map();
  let seed = 147;
  const rnd = () => (seed = seed*16807 % 2147483647)/2147483647;
  function material(name,roughness,metalness=0){
    const m = new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    parts.set(m,[]);
    return m;
  }
  function emit(m,c,g,pos,rot){
    if(g.index) g = g.toNonIndexed();
    if(rot) g.applyQuaternion(rot);
    if(pos) g.translate(...pos);
    const p = g.attributes.position;
    const cc = new T.Color(c), rgb = new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const l = .98 + .04*Math.sin(3*p.getY(i)+p.getX(i)*.8);
      rgb.set([cc.r*l,cc.g*l,cc.b*l],i*3);
    }
    g.setAttribute('color', new T.BufferAttribute(rgb,3));
    parts.get(m).push(g);
  }
  function face(m,c,...v){
    if(!facets.has(m)) facets.set(m, {p:[],rgb:[],uv:[]});
    const {p,rgb,uv} = facets.get(m);
    const a = new T.Color(c);
    for(let n=2;n<v.length;n++){
      for(const k of [0,n-1,n]){
        p.push(...v[k]); rgb.push(a.r,a.g,a.b);
        uv.push(k===1||k===2?1:0,k>1?1:0);
      }
    }
  }
  function finish(){
    for(const [m,d] of facets){
      const g = new T.BufferGeometry();
      for(const [k,data,s] of [['position',d.p,3],['color',d.rgb,3],['uv',d.uv,2]])
        g.setAttribute(k,new T.Float32BufferAttribute(data,s));
      g.computeVertexNormals(); parts.get(m).push(g);
    }
    for(const [m,gg] of parts){
      if(!gg.length) continue;
      const mesh = new T.Mesh(mergeGeometries(gg),m);
      mesh.name = m.name; root.add(mesh);
    }
    return root;
  }
  function rod(m,c,a,b,r,s=r,n=10){
    const d=V(...b).sub(V(...a)), len=d.length();
    emit(m,c,new T.CylinderGeometry(s,r,len,n,1,m===thread),V(...a).lerp(V(...b),.5),new T.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function line(m,c,points,r,segments=12,n=6,closed=false){
    const spine = new T.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    emit(m,c,new T.TubeGeometry(spine,segments,r,n,closed));
  }
  // Parametric pattern pieces. The (u,v) chart covers the complete skin;
  // the perimeter is closed with a separately shaded leather or cloth welt.
  function sheet(m,c,f,nu,nv,flip=false){
    const g=new T.BufferGeometry(), p=[],uv=[],ix=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv;
      p.push(...f(u,v)); uv.push(u,v);
      if(i*j===0)continue;
      const d=j*(nu+1)+i, a=d-nu-2, b=a+1, h=d-1;
      if(flip) ix.push(a,b,d,a,d,h);
      else ix.push(a,h,d,a,d,b);
    }
    g.setIndex(ix);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals(); emit(m,c,g);
  }
  function shell(m,c,f,nu,nv){
    sheet(m,c,(u,v)=>f(u*2-1,v*2-1,1),nu,nv);
    sheet(m,tint(c,.62),(u,v)=>f(u*2-1,v*2-1,0),nu,nv,true);
    for(const side of [-1,1]){
      sheet(m,tint(c,.82),(u,v)=>f(2*u-1,side,v),nu,1,side>0);
      sheet(m,tint(c,.86),(u,v)=>f(side,2*u-1,v),nv,1,side<0);
    }
  }
  function pipe(m,c,f,r,n,steps=n){
    const pts=Array.from({length:n+1},(_,i)=>f(i/n));
    line(m,c,pts,r,steps,6);
  }
  function stitches(f,count,c=0xe4bc7d,r=.00145){
    for(let i=0;i<count;i++) rod(thread,c,f((i+.09)/count),f((i+.64)/count),r,r,4);
  }
  root.name='당나귀 안장';
  const leather=material('Hand-oiled saddle hide',.55), hide=material('Oxblood leather and latigo',.64);
  const cloth=material('Turquoise wool saddle blanket',.95), thread=material('Flax stitching and woven border',.86);
  const brass=material('Old yellow brass',.35,.63), wood=material('Waxed elm',.58);
  const tan=0x934426, dark=0x542921, gold=0xe8ab50, ivory=0xf2dca8, red=0xa84226;
  const curve=t=>Math.sin(t*Math.PI*.5), bend=t=>Math.cos(t*Math.PI*.5);
  const saturate=x=>Math.max(0,Math.min(1,x));
  const corners=t=>saturate((Math.abs(t)-.86)/.14)**2;
  const band=(u,v,h)=>{
    const y=.527+.044*h, z=.235+.039*h;
    const wave=Math.sin(u*12+v*1.5)*.003;
    return [u*(.426-.033*corners(v)),y-(.359+.044*h)*(1-bend(v))+.014*corners(u)+wave,
      z*curve(v)+v*.012+.005*Math.sin(u*9)*v*v];
  };
  shell(cloth,0x146667,band,22,30);
  // Fleecy blanket lining, blanket binding and a woven border.
  const pad=(u,v,h)=>{
    const [x,y,z]=band(u*.995,v*.991,0);
    return [x,y-.022*(1-h)*bend(v),z-.022*(1-h)*curve(v)];
  };
  shell(thread,0xd7b883,pad,14,20);
  for(const s of [-1,1]){
    pipe(cloth,0xce692f,t=>band(2*t-1,s,1),.009,28);
    pipe(cloth,0xce692f,t=>band(s,2*t-1,1),.009,36);
    for(const [a,b,c] of [[.787,.808,0x77b5a4],[.822,.846,0xe6953f],[.864,.942,0x183f50],[.95,.971,0xe5b152]])
      sheet(cloth,c,(u,v)=>band(2*u-1,s*(a+(b-a)*v),1.067),24,2,s<0);
    for(const [a,b,c] of [[.885,.931,0x173e4b],[.94,.97,0xeab461]])
      sheet(cloth,c,(u,v)=>band(s*(a+(b-a)*u),1.56*v-.78,1.075),2,26,s<0);
    for(let j=-6;j<=6;j++){
      const u=j*.145;
      const at=(i,k)=>band(u+i,s*(.903+k),1.111);
      const diamond=[at(-.055,0),at(0,.031),at(.055,0),at(0,-.031)];
      face(thread,j%2?0xe7a441:ivory,...s>0?diamond:diamond.reverse());
    }
    stitches(t=>band(t*1.87-.935,.982*s,1.12),46,ivory,.0018);
  }

  // The tree skirt and a lower skirt protector are formed over the arch.
  const skirt=(u,v,h)=>{
    const a=v*(.705+.052*u*u), w=.375-.047*corners(v)-.01*v*v;
    return [w*u,.565+.038*h-(.329+.038*h)*(1-bend(a))+.009*u*u+.034*corners(u),
      (.266+.032*h)*curve(a)+.03*a];
  };
  shell(hide,0x804022,skirt,24,22);
  for(const s of [-1,1]){
    pipe(leather,0x4f251e,t=>skirt(2*t-1,s,1),.008,27);
    pipe(leather,0x683222,t=>skirt(s,2*t-1,1),.008,27);
    stitches(t=>skirt(t*1.91-.955,s*.961,1.058),31);
    stitches(t=>skirt(s*.96,2*t-1,1.06),34);
  }
  // Raised cantle, dished seat and narrow waist. The base follows the saddle tree.
  function seat(u,v,h){
    const width=.146-.037*u+.032*u*u-.022*Math.exp(-((u-.37)**2)/.12);
    const end=Math.pow(Math.abs(u),3.35), rise=end*(.114-.024*u);
    const z=width*v*(1-.09*corners(u));
    const base=.578-1.18*z*z+.012*u*u-.033*v*v;
    const top=.649+rise-(.052+.037*end)*v*v-.012*u;
    return [u*(.329-.067*v*v-.019*corners(v))+.017*v*v,base+(top-base)*h,z];
  }
  shell(leather,0x8d3822,seat,28,18);
  const seatTop=parts.get(leather)[0];
  const {color,uv}=seatTop.attributes;
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)*2-1,v=uv.getY(i)*2-1;
    const sheen=.8+.36*Math.exp(-2*u*u-3.4*v*v)+.18*Math.pow(Math.abs(u),8);
    color.setXYZ(i,color.getX(i)*sheen,color.getY(i)*sheen,color.getZ(i)*sheen);
  }
  for(const s of [-1,1]){
    pipe(hide,dark,t=>seat(t*2-1,s,.59),.009,27);
    pipe(leather,0x72341c,t=>seat(s,t*2-1,.45),.006,25);
    pipe(leather,0xb86738,t=>seat(t*2-1,s,.953),.013,27);
    pipe(leather,s<0?0xc0723b:0xbd6534,t=>seat(s,t*2-1,1),s<0?.021:.017,25);
    for(const side of [-1,1]){
      const at=seat(s,side,.984);
      emit(leather,0xb96735,new T.SphereGeometry(s<0?.021:.017,10,6),at);
    }
    stitches(t=>seat(s*.951,t*1.82-.91,1.033),21);
    stitches(t=>seat(t*1.86-.93,s*.892,1.037),37,0xe5b674);
  }
  line(wood,0x673420,[[.294,.666,-.096],[.342,.776,-.082],[.352,.795,0],[.342,.776,.082],[.294,.666,.096]],.024,24,10);
  rod(hide,0x874227,[.352,.794,-.059],[.352,.794,.059],.029,.029,12);
  for(const s of [-1,1])rod(brass,gold,[.352,.793,s*.049],[.352,.793,s*.065],.03,.03,12);

  const stud=(x,y,z,s,r=.011)=>rod(brass,gold,[x,y,z],[x,y,z+s*.007],r,r*.76,10);
  function buckle(x,y,z,s,w,h){
    const pts=[[-1,-.7],[-.82,-1],[.82,-1],[1,-.7],[1,.7],[.82,1],[-.82,1],[-1,.7]].map(([a,b])=>[x+a*w,y+b*h,z*s]);
    line(brass,gold,pts,.0055,20,7,true);
    rod(brass,gold,[x,y-h,s*z],[x,y+.009,s*(z+.007)],.004);
  }
  // Mirrored fenders, latigos, adjustable straps and cast stirrups.
  for(const s of [-1,1]){
    function fender(u,v,h){
      const t=.5+.5*v*s;
      const width=.11+.038*Math.sin(t*2.6)-.035*t-.018*corners(v);
      const x=.055+u*width-.053*t;
      const y=.532-.291*t+.032*corners(u)*t-.01*u;
      const z=.201+.119*(1-(1-t)**3)-.009*u*u+.02*h;
      return [x,y,s*z];
    }
    shell(leather,tan,fender,14,16);
    for(const f of [-1,1]){
      pipe(hide,0x70311e,t=>fender(f,2*t-1,1),.006,15);
      pipe(hide,0x70311e,t=>fender(2*t-1,f,1),.006,16);
      stitches(t=>fender(f*.89,t*1.85-.93,1.098),15);
      stitches(t=>fender(t*1.83-.915,f*.93,1.098),13);
    }
    const strap=(u,v,h)=>{
      const t=.5+.5*v*s;
      return [.052-t*.039+u*.033,.585-.418*t,s*(.18+.173*(1-(1-t)**3.9)+.013*h)];
    };
    shell(hide,dark,strap,3,22);
    for(const v of [-1,1])pipe(leather,0x8e4829,t=>strap(v,t*2-1,1),.0036,14);
    buckle(.024,.294,.371,s,.042,.031);
    for(let j=0;j<4;j++)rod(hide,0x301915,[.02,.262-j*.018,.366*s],[.02,.262-j*.018,.368*s],.004);
    const attachment=strap(0,-.42*s,1);
    stud(...attachment,s,.013);
    stud(...strap(0,-.86*s,1),s,.011);

    // Outer ring strap, pinned at the tree and looped through a cast D-ring.
    const billet=(u,v,h)=>{
      const t=.5+.5*s*v;
      return [-.213+.015*t+.032*u,.54-.199*t,s*(.204+.1*(1-(1-t)**2)+h*.015)];
    };
    shell(hide,0x653126,billet,3,14);
    for(const a of [-.72,.38])stud(...billet(0,a*s,1),s,.01);
    line(brass,gold,[[-.234,.354,.301*s],[-.161,.354,.301*s],[-.157,.318,.31*s],
      [-.195,.298,.313*s],[-.237,.318,.31*s]],.0075,22,7,true);

    // Bell stirrup with hardwood tread, leather insert and a burnished rim.
    const p=(x,y,z=.356)=>[.013+x,y,z*s];
    rod(brass,gold,p(-.049,.176),p(.049,.176),.013,.013);
    for(const f of [-1,1]){
      line(brass,gold,[p(.044*f,.176),p(.058*f,.138),p(.09*f,.072),p(.092*f,.026),p(.078*f,.016)],.0115,14,8);
      stud(.013+.087*f,.021,s*.398,s,.009);
    }
    const tread=(u,v,h)=>[.013+.099*u,.034*h,s*.356+v*.049];
    shell(wood,0x92502b,tread,2,2);
    shell(hide,dark,(u,v,h)=>[.013+.083*u,.034+.006*h,s*.356+v*.046],2,2);
    for(const f of [-1,1])rod(brass,gold,p(-.096,.016,.356+f*.049),p(.096,.016,.356+f*.049),.006,.006,8);
  }
  return finish();
}

export const view = [.69,.48,1];
