import * as THREE from 'three';

// 갈라진 옹기. A wheel-thrown, open fermentation jar. The split actually
// cuts the body and the lip, exposing two walls of unglazed stoneware.
export const view=[.405,.355,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='갈라진 옹기';
  const {PI,cos,sin,max,min,abs,hypot}=Math, tau=PI*2;
  const V=(...p)=>new THREE.Vector3(...p);
  const C=c=>new THREE.Color(c);
  const tint=(c,k)=>c.clone().multiplyScalar(k);
  const sat=t=>max(0,min(1,t));
  const material=(name,roughness)=>({name,roughness,xyz:[],normal:[],uv:[],rgb:[],indices:[]});
  const glaze=material('Brown iron ash glaze',.305);
  const lining=material('Pooled dark glaze inside the onggi',.444);
  const clay=material('Warm broken stoneware and unglazed foot',.899);
  const ears=material('Dipped and pulled clay handles',.335);
  const fractures=material('Fine fracture and worn glaze',.827);
  function vertex(b,p,n,c,u,v){
    b.xyz.push(...p.toArray());b.normal.push(...n.toArray());
    b.rgb.push(c.r,c.g,c.b);b.uv.push(u,v);
    return b.xyz.length/3-1;
  }
  function quad(b,a,d,c,f,rev=false){
    if(rev)b.indices.push(a,c,d,a,f,c);
    else b.indices.push(a,d,c,a,c,f);
  }
  function finish(b){
    const g=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',b.xyz,3],['normal',b.normal,3],['color',b.rgb,3],['uv',b.uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    }
    g.setIndex(b.indices);
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true});
    const mesh=new THREE.Mesh(g,m);mesh.name=b.name;root.add(mesh);return mesh;
  }
  // The wheel profile gives the measured courses, the two glaze-pooling
  // grooves, the rolled rim, and a shallow lip bevel on the inside.
  // [height, outside radius, inside radius, iron wash]
  const profile=[
    [.000,.141,.113,'#8b5539'],[.003,.147,.118,'#9d6442'],
    [.009,.151,.123,'#af704b'],[.019,.151,.128,'#895334'],
    [.026,.154,.131,'#75422a'],[.033,.158,.135,'#603120'],
    [.042,.162,.14,'#42231b'],[.061,.171,.151,'#51291c'],
    [.083,.182,.163,'#5b2e1f'],[.107,.195,.177,'#613421'],
    [.139,.214,.197,'#70402a'],[.158,.225,.209,'#643720'],
    [.182,.238,.222,'#6b3922'],[.196,.245,.23,'#693620'],
    [.208,.25,.235,'#62321e'],[.227,.257,.242,'#6c3821'],
    [.249,.263,.248,'#754329'],[.269,.267,.252,'#7d482a'],
    [.289,.27,.255,'#734026'],[.302,.271,.256,'#6c361e'],
    [.313,.271,.256,'#6a371f'],[.325,.270,.255,'#703a20'],
    [.341,.268,.253,'#784327'],[.359,.265,.25,'#6e3c24'],
    [.378,.261,.246,'#643521'],[.392,.257,.241,'#61311d'],
    [.396,.256,.24,'#462418'],[.398,.254,.239,'#462013'],
    [.401,.255,.238,'#a26e44'],[.404,.254,.237,'#67351f'],
    [.412,.25,.234,'#552c1c'],[.422,.245,.229,'#69371d'],
    [.435,.238,.222,'#6c3820'],[.444,.233,.217,'#4c2618'],
    [.447,.232,.215,'#a36a3e'],[.45,.229,.213,'#64311b'],
    [.454,.226,.21,'#51221a'],[.462,.22,.204,'#713921'],
    [.472,.211,.195,'#7c4425'],[.484,.199,.183,'#693620'],
    [.496,.186,.17,'#60301b'],[.505,.177,.161,'#542b19'],
    [.515,.171,.155,'#442317'],[.525,.17,.154,'#391c12'],
    [.532,.172,.154,'#542617'],[.536,.18,.155,'#482316'],
    [.539,.191,.156,'#351b12'],[.544,.197,.157,'#5a2c19'],
    [.553,.2,.158,'#743d22'],[.562,.199,.159,'#69311e'],
    [.568,.195,.161,'#482419'],[.572,.188,.165,'#6d3e24'],
    [.574,.18,.171,'#8c5330']
  ];
  // [y, azimuth, distance from the split to the unbroken edge].
  // One large triangular flake is missing from the collar.
  const fault=[
    [.000,.332,0],[.107,.332,0],[.139,.277,.0005],[.158,.311,.0008],
    [.182,.255,.0011],[.196,.284,.0012],[.208,.250,.0016],[.227,.263,.0016],
    [.249,.184,.0019],[.269,.210,.0017],[.289,.277,.0021],[.302,.252,.0024],
    [.313,.252,.0025],[.325,.215,.0026],[.341,.195,.0028],[.359,.158,.0026],
    [.378,.249,.0034],[.392,.234,.0034],[.404,.265,.0032],[.422,.239,.0036],
    [.435,.175,.0037],[.447,.202,.0039],[.462,.195,.0037],[.472,.266,.0041],
    [.484,.255,.0045],[.496,.333,.0041],[.505,.298,.0046],[.515,.351,.0045],
    [.525,.331,.0051],[.532,.288,.0054],[.536,.306,.006],[.539,.291,.008],
    [.544,.278,.012],[.553,.296,.02],[.562,.316,.026],[.568,.315,.033],
    [.572,.317,.036],[.574,.316,.038]
  ];
  function section(y){
    const i=fault.findIndex(k=>k[0]>=y);
    if(i<=0)return fault[0].slice(1);
    const a=fault[i-1],b=fault[i],t=(y-a[0])/(b[0]-a[0]);
    return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  }
  function point(angle,y,r) {
    const swell=sat(y/.08);
    const u=angle;
    const R=r*(1+swell*(.005*sin(3*u+8*y)+.006*cos(2*u-4*y)+.002*cos(5*u+y)));
    const h=y+swell*(.0012*sin(3*u+y*9)+.001*cos(2*u-y*6));
    return V(R*sin(u),h,R*cos(u));
  }
  const N=82;
  const shell=[[],[]];
  function makeShell(inner) {
    const b=inner?lining:glaze, all=shell[inner];
    const ri=inner?2:1,start=inner?4:0;
    for(let i=start;i<profile.length;i++){
      const row=profile[i],y=row[0],r=row[ri],base=C(row[3]);
      const before=profile[max(start,i-1)],after=profile[min(i+1,profile.length-1)];
      const [bearing,w]=section(y);
      const gap=w*(inner?.78:1)/r;
      const wear=min(.004,w*.69+.00015)/r;
      const ring=[];
      for(let j=0;j<=N;j++){
        const near=j<=N/2,dist=min(j,N-j);
        const left=bearing+gap,right=bearing+tau-gap;
        // Compress the tessellation on either side of the break. Keeping the
        // remaining angular samples fixed preserves the thrown silhouette.
        let t;
        if(j<=1) t=left+j*wear;
        else if(j>=N-1)t=right-(N-j)*wear;
        else if(j<14)t=left+wear+(1.18-left-wear)*(j-1)/13;
        else if(j>N-14)t=right-wear-(right-wear-(tau-.58))*(N-j-1)/13;
        else t=1.18+(tau-.58-1.18)*(j-14)/(N-28);
        const chip=w>0&&dist===0?min(w*.53,.0023)*(.73+.29*sin(y*314+(near?0:2))):0;
        const p=point(t,y,r+chip*(inner?1:-1));
        const tangent=point(t+.0001,y,r).sub(point(t-.0001,y,r));
        const rise=point(t,after[0],after[ri]).sub(point(t,before[0],before[ri]));
        const normal=tangent.cross(rise).normalize().multiplyScalar(inner?-1:1);
        const pool=.12*cos(t*5+3*y)+.05*sin(13*t+14*y)+.07*sin(28*t+2*cos(y*16))+.035*cos(61*t+y*10);
        let c=inner?C('#452019').lerp(C('#6a3822'),sat((y-.52)*18)):base.clone();
        const dip=.874-.245*Math.exp(-(((y-.092)*16)**2))-.09*cos(t*4+y*7);
        c.multiplyScalar((inner?.21+.71*(y/.574)**2:dip)*(1+pool));
        if(dist===0&&w>0)c.lerp(inner?C('#aa6339'):C('#ce8955'),sat(w*630)*(.66+.2*sin(y*441)));
        if(dist===1&&w>0)c.multiplyScalar(.8+.14*cos(y*261));
        const id=vertex(b,p,normal,c,j/N,y/.574);
        ring.push({p,id});
        if(j&&i>start){
          const prev=all[i-1];
          quad(b,prev[j-1].id,prev[j].id,id,ring[j-1].id,!!inner);
        }
      }
      all[i]=ring;
    }
  }
  makeShell(0);
  makeShell(1);

  // Roll the mouth over onto the inner surface. Build actual cross-sections
  // along the break, using dry terracotta at the edges and a dark core.
  const outer=shell[0],inside=shell[1],top=profile.length-1;
  function flat(b,a,d,c,f,ca,cd=ca,cc=ca,cf=ca){
    const n=d.clone().sub(a).cross(f.clone().sub(a)).normalize();
    const start=vertex(b,a,n,ca,0,0);
    vertex(b,d,n,cd,1,0);vertex(b,c,n,cc,1,1);vertex(b,f,n,cf,0,1);
    quad(b,start,start+1,start+2,start+3);
  }
  for(let j=0;j<N;j++){
    const tint=C('#815033').multiplyScalar(.95+.08*sin(j*.94));
    flat(glaze,outer[top][j].p,outer[top][j+1].p,inside[top][j+1].p,inside[top][j].p,tint);
  }
  for(const j of [0,N]){
    for(let i=10;i<=top;i++){
      const a=outer[i-1][j].p,b=outer[i][j].p,c=inside[i][j].p,d=inside[i-1][j].p;
      const k=profile[i][0]>.541?1:.44;
      const x=C('#c6814e').multiplyScalar(k),z=C('#713d27').multiplyScalar(k);
      if(j===0)flat(clay,a,b,c,d,x,x,z,z);else flat(clay,d,c,b,a,z,z,x,x);
    }
  }
  // The foot is recessed, and the floor of the vessel closes independently.
  for(const [ring,y,b,c,sign] of [[outer[0],.005,clay,'#985d39',-1],[inside[4],.022,lining,'#27130f',1]]){
    const o=vertex(b,V(0,y,0),V(0,sign,0),C(c),.5,.5);
    let last;
    for(let j=0;j<=N;j++){
      const p=ring[j].p;
      const k=vertex(b,p,V(0,sign,0),C(c),.5+p.x*2,.5+p.z*2);
      if(j) b.indices.push(o,sign===1?last:k,sign===1?k:last);
      last=k;
    }
  }
  const body=finish(glaze);
  finish(lining);
  finish(clay);

  // Thumb-flattened, crescent-shaped lugs. The clay spreads out at both
  // roots and the high edge carries a lighter wash of glaze.
  for(const side of [-1,1]){
    const P=27,M=12;
    function lug(u,t){
      const a=side*PI/2+u*.312,k=1-u*u;
      const y=.466+.019*k+sin(t)*(.0135+.009*u*u)+.002*sin(u*4);
      const r=.208-.94*(y-.466)*u*u+k*.076+cos(t)*(.003+.013*k);
      return point(a,y,r);
    }
    for(let i=0;i<=P;i++){
      const u=i/P*2-1;
      for(let j=0;j<=M;j++){
        const a=tau*j/M,p=lug(u,a);
        const du=lug(u+.0001,a).sub(lug(u-.0001,a)),dt=lug(u,a+.0001).sub(lug(u,a-.0001));
        const n=du.cross(dt).normalize();
        const c=C('#492015').lerp(C('#814426'),sat(.5+.48*sin(a)+.12*cos(a*3+u*8)));
        const k=vertex(ears,p,n,c,i/P,j/M);
        if(j&&i)quad(ears,k-M-2,k-1,k,k-M-1);
      }
    }
    // Tell-tale thumbprints where the pulled ears were pressed onto the jar.
    for(const end of [-1,1]){
      function pad(u,v){
        const y=.467+.0235*v+.0018*end;
        const t=side*PI/2+end*.291+.105*u;
        const r=.211-.914*(y-.472)+.010*(1-u*u-v*v)-.0028;
        return point(t,y,r);
      }
      const idx=(u,v)=>{
        const du=pad(u+.001,v).sub(pad(u-.001,v)),dv=pad(u,v+.001).sub(pad(u,v-.001));
        const c=C('#743e25').multiplyScalar(.916+.13*v-.21*(u*u+v*v));
        return vertex(ears,pad(u,v),du.cross(dv).normalize(),c,u*.5+.5,v*.5+.5);
      };
      const o=idx(0,0);
      let previous;
      for(const k of [.34,.7,1]){
        const row=Array.from({length:16},(_,i)=>idx(k*cos(i*PI/8),k*sin(i*PI/8)));
        for(let i=0;i<16;i++){
          const j=(i+1)%16;
          if(previous)quad(ears,previous[i],row[i],row[j],previous[j]);
          else ears.indices.push(o,row[i],row[j]);
        }
        previous=row;
      }
    }
  }
  finish(ears);
  // Project the branching hairlines and the single combed slip trail directly
  // onto the thrown facets, so that they follow the slight wheel wobble.
  const ray=new THREE.Raycaster();
  function onSkin(t,y,raise){
    const r=V(sin(t),0,cos(t));
    ray.set(V(.42*r.x,y,.42*r.z),r.clone().negate());
    const hit=ray.intersectObject(body,false)[0];
    if(!hit||hit.distance>.35)return null;
    return hit.point.addScaledVector(hit.normal,raise);
  }
  function trace(path,width,c,lip,startEdge){
    const samples=[];
    for(let i=1;i<path.length;i++){
      const [t,y]=path[i-1],dt=path[i][0]-t,dy=path[i][1]-y;
      const n=Math.ceil(hypot(dt*.254,dy)/.0027);
      for(let j=0;j<n;j++)samples.push([t+dt*j/n,y+dy*j/n]);
    }
    samples.push(path[path.length-1]);
    let last=null;
    if(startEdge!==undefined){
      const i=profile.findIndex(p=>p[0]===startEdge);
      const right=path[1][0]>path[0][0],j=right?0:N;
      const center=outer[i][j].p;
      const meet=f=>{
        const v=outer[i+(right?-1:1)*Math.sign(f)][j].p;
        const p=center.clone().lerp(v,abs(f)*width*.5/v.distanceTo(center));
        return p.addScaledVector(V(p.x,0,p.z).normalize(),.00051);
      };
      last=[meet(-1),meet(1),meet(1.61)];
    }
    for(let i=0;i<samples.length;i++){
      const [t,y]=samples[i],w=.57*width*(1-i/samples.length);
      const a=samples[max(i-1,0)],d=samples[min(i+1,samples.length-1)];
      const dx=(d[0]-a[0])*.251,dy=d[1]-a[1],L=hypot(dx,dy);
      const dot=f=>onSkin(t+dy*w*f/(L*.251),y-dx*w*f/L,.00042);
      const p=dot(-1),q=dot(1),r=dot(1.61);
      if(!p||!q||!r)continue;
      if(last){
        flat(fractures,last[0],last[1],q,p,c);
        flat(fractures,last[1],last[2],r,q,lip);
      }
      last=[p,q,r];
    }
  }
  const soot=C('#200f0a'),bare=C('#af6b3e');
  trace([[.22,.326],[.319,.319],[.36,.327],[.435,.306],[.476,.301],
    [.503,.276],[.56,.268],[.577,.248],[.65,.236],[.665,.219]],.0048,soot,bare,.325);
  trace([[.438,.305],[.465,.32],[.535,.326],[.558,.34],[.587,.342]],.0024,soot,bare);
  trace([[.244,.378], [.16,.367],[.082,.372],[.048,.357],[-.035,.351],
    [-.093,.329],[-.164,.322],[-.19,.304],[-.28,.287]],.0041,soot,bare,.378);
  trace([[-.09,.33],[-.168,.34],[-.256,.338],[-.288,.348]],.0023,soot,bare);
  trace([[.317,.496],[.227,.507],[.116,.504],[.074,.517],[.004,.519],[-.04,.528]],.0034,soot,bare,.496);
  let prev;
  for(let i=0;i<=208;i++){
    const t=.265+(tau-.12)*i/208;
    const y=.423+.0102*sin(t*12+.21)+.00067*cos(t*6);
    const w=.00205+.00069*cos(12*t);
    const a=onSkin(t,y-w,.00052),b=onSkin(t,y+w,.00052);
    const c=tint(C('#b37946'),.875+.098*cos(12*t-.5)+.13*sin(t*7));
    if(a&&b&&prev){
      flat(fractures,prev[0],a,b,prev[1],prev[2],c,c,prev[2]);
    }
    prev=a&&b?[a,b,c]:null;
  }
  finish(fractures);
  return root;
}
