import * as THREE from 'three';

// 원형 술집 탁자. 1.28 m diameter, 785 mm working height.
// Y = 0 at the four shoes. The longer pair of stretchers runs along Z.
export const view=[.515,.487,1];

const {PI,sin,cos,min,max,abs,sqrt}=Math, TAU=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const add=(a,b,f)=>a.clone().addScaledVector(b,f);
const clip=f=>min(1,max(0,f));
const cuts=[-.64,-.478,-.295,-.126,.069,.264,.467,.64];
const hues=[[144,78,38],[162,96,51],[151,85,39],[175,105,54],
  [145,78,39],[165,91,46],[144,81,42]];
const knots=[[-.142,.36,.041],[.218,.65,.046],[-.357,.42,.042],
  [.399,.55,.035],[-.092,.58,.048],[.292,.68,.037],[-.206,.59,.033]];

function makeTexture(bytes,w,h,name) {
  const t=new THREE.DataTexture(bytes,w,h);
  t.name=name;
  t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}

// Lengthwise brush marks bend around the eye of the knot. Each board has
// its own grain scale, sapwood tint and sweep of the growth rings.
function grain(x,v,k,width) {
  const [cx,cy,r]=knots[k];
  const a=x*3.8+k*2.02;
  let z=v+.083*sin(a+.92*sin(TAU*.83*v))+.047*cos(2.1*a+v*3)
    +.017*sin(x*22+v*7.1+k)+.071*cos(7.3*x-k*.71)*sin(v*3.3);
  const dx=(x-cx)*.68/r, dy=(z-cy)*width*1.33/r;
  const d=dx*dx+dy*dy;
  z+=.153*dy/(d+.16);
  const stage=z*(3.4+.292*k)+.122*sin(18*z+x*4.2);
  const band=sin(TAU*stage);
  const fine=sin(TAU*stage*2+.47*sin(x*12+z*36));
  const whisper=sin(z*142+x*4.2+sin(a+z*8));
  let f=.98+.048*band+.033*fine+.018*whisper
    +.061*sin(v*12+x*2+k)-.116*max(0,(-band-.67)/.33)**2;
  if(d<1.3) {
    const dist=sqrt(d);
    f+=.161*(1-d*.757)*cos(22*dist);
    f-=.605*clip(1-d*10)+.16*clip(1-d);
  }
  return max(.253,f);
}

function oak() {
  const w=512,h=128,buf=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const x=i/w,z=j/h;
    const f=min(1,grain((x-.5)*1.14,z,4,.25)*.899);
    const index=(j*w+i)*4;
    buf[index]=f*255;buf[index+1]=f*255;buf[index+2]=f*255;buf[index+3]=255;
  }
  return makeTexture(buf,w,h,'Long grain of the turned oak');
}

function plankFinish() {
  const n=768,b=new Uint8Array(n*n*4);
  const rings=[[.274,.237,.057],[-.267,-.195,.049],[-.237,-.204,.048],[.018,.397,.051]];
  for(let j=0;j<n;j++) {
    const z=1.28*((j+.5)/n-.5);
    let k=0;
    while(z>cuts[k+1]) k++;
    const width=cuts[k+1]-cuts[k],v=(z-cuts[k])/width;
    for(let i=0;i<n;i++) {
      const x=1.28*((i+.5)/n-.5);
      const rr=x*x+z*z;
      const h=hues[k];
      let lum=grain(x,v,k,width);
      lum+=.10*clip((rr-.327)/.067);
      lum-=.196*clip((abs(v-.5)-.378)*10);
      for(const [a,c,r] of rings) {
        if(abs(a-x)>.075||abs(c-z)>.075) continue;
        const px=a-x,pz=c-z, radius=sqrt(px*px+pz*pz);
        const fade=clip(.61+sin(79*px+43*pz)*.53+.18*sin(z*145));
        const dist=abs(radius-r-.0015*sin(px*74)-.0007*sin(329*pz));
        lum-=fade*.32*clip(1-dist/.0043);
        lum+=fade*.089*clip(1-abs(radius-r-.005)/.003);
      }
      const p=(n*j+i)*4;
      b[p]=min(255,h[0]*lum);
      b[p+1]=h[1]*lum;
      b[p+2]=h[2]*lum;
      b[p+3]=255;
    }
  }
  // Fine knife nicks and splits in a few of the exposed plank ends.
  function stroke(x,z,dx,dz,w,tone) {
    const l=Math.hypot(dx,dz);
    const count=Math.ceil(l*n);
    for(let k=0;k<count;k++) {
      const u=k/count,span=w*(1-u*.8), t=sin(PI*u);
      for(let i=-span;i<=span;i++) {
        const a=Math.floor((.5+(x+dx*u)/1.28)*n+i*dz/l);
        const c=Math.floor((.5+(z+dz*u)/1.28)*n-i*dx/l);
        if(a<0||a>=n||c<0||c>=n) continue;
        const p=(c*n+a)*4;
        for(let j=0;j<3;j++) {
          b[p+j]=min(255,b[p+j]*(1+(tone-1)*t));
        }
      }
    }
  }
  for(const [x,z,d] of [[-.526,.094,.081],[-.513,.111,.046],[.139,-.348,.063],
    [.12,-.325,.046],[-.126,.051,.115],[.139,.182,.052]]) {
    stroke(x,z,d,-.57*d,1.48,.68);
    stroke(x,z+.002,d,-.57*d,1.27,1.25);
  }
  for(const [x,z,l] of [[.63,.149,-.114],[-.541,-.342,.157],[-.636,-.038,.118],[.422,.477,-.126]]) {
    stroke(x,z,l,.011,2.31,.46);
    stroke(x+.46*l,z+.005,l*.29,-.014,1.15,.61);
  }
  return makeTexture(b,n,n,'Quarter-sawn oak, rubbed edges and tankard rings');
}

class Work {
  constructor(name,roughness,map=null,metalness=0) {
    this.mat=new THREE.MeshStandardMaterial({name,roughness,map,metalness,
      vertexColors:true,side:THREE.DoubleSide});
    this.positions=[];this.colors=[];this.uv=[];this.indices=[];
  }
  put([p,c,u,v]) {
    const i=this.positions.length/3;
    this.positions.push(p.x,p.y,p.z);
    this.colors.push(c.r,c.g,c.b);
    this.uv.push(u,v);
    return i;
  }
  strip(a,b,close=true) {
    for(let i=0;i<a.length-(close?0:1);i++) {
      const j=(i+1)%a.length;
      this.indices.push(a[i],a[j],b[i],b[i],a[j],b[j]);
    }
  }
  grid(n,m,fn,close=false) {
    let prev;
    for(let j=0;j<=m;j++) {
      const row=[];
      for(let i=0;i<n+(close?0:1);i++) {
        const [p,c,u=i/n,v=j/m]=fn(i/n,j/m,i,j);
        row.push(this.put([p,c,u,v]));
      }
      if(j) this.strip(prev,row,close);
      prev=row;
    }
  }
  disk(loop,c) {
    const n=loop.length, mid=V(0,0,0);
    loop.forEach(p=>mid.add(p));
    const o=this.put([mid.multiplyScalar(1/n),c,.5,.5]);
    for(let i=0;i<n;i++) {
      this.put([loop[i],c,.5+.5*cos(TAU*i/n),.5+.5*sin(TAU*i/n)]);
      this.indices.push(o,o+1+i,o+1+(i+1)%n);
    }
  }
  mesh() {
    const g=new THREE.BufferGeometry();
    for(const [k,d,s] of [['position',this.positions,3],['color',this.colors,3],['uv',this.uv,2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(d,s));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.mat);
    mesh.name=this.mat.name;
    return mesh;
  }
}

export function createProp() {
  const face=new Work('Planed and worn tabletop',.51,plankFinish());
  const timber=new Work('Honey oak turnery and rails',.59,oak());
  const strap=new Work('Blued iron hoop and shoes',.42,null,.56);
  const pins=new Work('Hammered rivets, warm edges',.36,null,.55);
  const group=new THREE.Group();
  group.name='원형 술집 탁자';
  const dark=0x372b27, black=0x303943, edge=0x59626a, brass=0xb17b49;

  function fastener(mat,o,d,r,h,c,n=10) {
    const a=d.clone().cross(abs(d.y)>.85?X:Y).normalize(), b=d.clone().cross(a);
    const ring=(u,j)=>{
      const w=r*[.96,1,.766,.37][j];
      return add(o,d,h*[-.1,.39,.87,1][j]).addScaledVector(a,w*cos(u*TAU)).addScaledVector(b,w*sin(u*TAU));
    };
    mat.grid(n,3,(u,v,i,j)=>[ring(u,j),C(c,[.4,.73,1.32,1][j])],true);
    mat.disk(Array.from({length:n},(_,i)=>ring(i/n,3)),C(c));
  }

  // Each board has its own clipped outline, small eased edges, and a
  // complete underside. The shallow gaps stop at the iron binding band.
  for(let plank=0;plank<7;plank++) {
    const lo=cuts[plank]+.0019,hi=cuts[plank+1]-.0019;
    const segments=plank===0||plank===6?15:8;
    const y=.785-[.002,0,.0016,0,.0007,.0021,.001][plank];
    function shape(inset,h) {
      const r=.635-inset;
      const a=Math.asin(plank===0?-1:(lo+inset)/r);
      const b=Math.asin(plank===6?1:(hi-inset)/r);
      const right=Array.from({length:segments+1},(_,i)=>{
        const t=a+(b-a)*i/segments;
        return V(r*cos(t),h,r*sin(t));
      });
      const left=right.slice(plank===0?1:0,plank===6?-1:undefined)
        .map(p=>V(-p.x,h,p.z)).reverse();
      return [...right,...left];
    }
    const sections=[shape(.011,.69),shape(.001,.7),shape(0,y-.013),shape(.002,y-.005),shape(.007,y)];
    const n=sections[0].length;
    const shade=[0x884b25,0x874823,0x915129,0x824222,0x8b4922,0x995227,0x955229][plank];
    for(let k=0;k<n;k++) {
      const seam=abs(sections[0][k].z-sections[0][(k+1)%n].z)<.0001;
      timber.grid(1,4,(u,v,i,j)=>{
        const p=sections[j][(k+i)%n];
        const levels=seam ? [.33,.37,.45,.58,1.63] : [.72,.87,1.03,1.74,1.87];
        return [p,C(shade,levels[j]),p.x*.85+.47,v*.54+.28];
      });
    }
    const rim=sections[4],middle=V(0,y,(lo+hi)*.5);
    const sample=p=>face.put([p,C(0xffffff),.5+p.x/1.28,.5+p.z/1.28]);
    const mid=sample(middle), loop=rim.map(sample);
    loop.forEach((p,i)=>face.indices.push(mid,loop[(i+1)%n],p));
    timber.disk(sections[0],C(shade,.86));
    if(plank===1||plank===2||plank===4||plank===5) {
      const z=(lo+hi)*.5;
      for(const s of [-1,1]) {
        const o=V(.268*s,y,z);
        fastener(timber,o,Y,.016,.0017,dark,10);
        fastener(timber,add(o,Y,.0013),Y,.011,.0015,0x9c6034,10);
      }
    }
  }

  function belt(rows,from=0,to=TAU,segments=92,closed=true) {
    strap.grid(segments,rows.length-1,(u,v,i,j)=>{
      const [h,r,c]=rows[j],t=from+(to-from)*u;
      const k=.935+.055*sin(11*t)+.063*cos(21*t+.427);
      return [V(r*cos(t),h,r*sin(t)),C(c,k)];
    },closed);
  }
  belt([[.704,.63,0x212633],[.704,.639,black],[.709,.642,edge],[.712,.642,black],
    [.747,.642,0x424955],[.752,.641,0x757579],[.755,.636,edge],[.755,.631,black]]);
  const join=.818;
  belt([[.701,.636,black],[.706,.648,edge],[.749,.648,0x4c5157],
    [.755,.638,edge]],join-.093,join+.093,5,false);
  for(let i=0;i<18;i++) {
    const t=join+i*TAU/18;
    const dir=V(cos(t),0,sin(t));
    for(const offset of i===0?[-.047,.047]:[0]) {
      const n=offset===0?dir:V(cos(t+offset),0,sin(t+offset));
      const o=add(V(0,.729,0),n,i===0?.648:.6417);
      fastener(pins,o,n,.014,.009,brass,9);
    }
  }

  // Sawn rails with a chamfer on all twelve edges. h follows the guide.
  function rail(p,q,h,w,c,guide=Y,b=.006,material=timber) {
    const len=q.distanceTo(p),d=q.clone().sub(p).normalize();
    const a=guide,basis=d.clone().cross(a).normalize();
    const H=h*.5,W=w*.5;
    function row(j,i) {
      const inset=j===0||j===3?b*.79:0;
      const z=H-inset,x=W-inset;
      const cut=b-inset*.59;
      const [s,t]=[[z,x-cut],[z,-x+cut],[z-cut,-x],[-z+cut,-x],
        [-z,-x+cut],[-z,x-cut],[-z+cut,x],[z-cut,x]][i];
      const l=[0,b,len-b,len][j];
      const pos=add(p,d,l).addScaledVector(a,s).addScaledVector(basis,t);
      return [pos,C(c,(.974+.198*s/H)*(j===1||j===2?1:.84)),l*.96+.02,s/H,t/W];
    }
    for(let k=0;k<8;k++) material.grid(1,3,(u,v,i,j)=>{
      const [pos,col,uv,hs,ws]=row(j,(k+i)%8);
      return [pos,col,uv,.5+.47*(k%4===0?ws:hs)];
    });
    for(const end of [0,3]) material.disk(Array.from({length:8},(_,i)=>row(end,i)[0]),C(c,.89));
  }

  // Two wide battens support the top. Housed aprons join the head blocks.
  for(const s of [-1,1]) {
    rail(V(.269*s,.669,-.479),V(.269*s,.669,.479),.055,.114,0x9d5328,Y,.011);
    rail(V(.272*s,.597,-.234),V(.272*s,.597,.234),.097,.054,0x8e4723);
    rail(V(-.226,.598,.277*s),V(.226,.598,.277*s),.094,.066,0xa86030);
    rail(V(-.242,.552,.277*s),V(.242,.552,.277*s),.021,.075,0xcc7b3d,Y,.004);
    rail(V(.332*s,.157,-.411),V(.332*s,.157,.411),.073,.068,0xa45c2c);
    fastener(timber,V(.332*s,.157,.41),Z,.02,.005,0x683a24);
    fastener(timber,V(.332*s,.157,-.41),V(0,0,-1),.02,.005,0x683a24);
  }
  rail(V(-.34,.157,0),V(.34,.157,0),.083,.079,0x945129);

  // Turning profile measured from the floor. Horizontal sections follow
  // a mildly splayed axis, so all four feet still sit completely flat.
  for(const sx of [-1,1]) for(const sz of [-1,1]) {
    const leg=h=>.354-.132*h;
    const centre=h=>V(sx*leg(h),h,sz*leg(h));
    function turned(material,rows,n=22) {
      function pos(t,j) {
        const [y,r]=rows[j];
        const p=centre(y);
        return p.add(V(r*cos(t),0,r*sin(t)));
      }
      material.grid(n,rows.length-1,(u,v,i,j)=>{
        const [y,r,c]=rows[j],t=TAU*u;
        const p=pos(t,j);
        const f=.86+.051*sin(3*t+sx)+.049*sin(t*7+sz);
        return [p,C(c,f),.03+1.42*y,u*1.17+.045*sin(y*12+sz)];
      },true);
      for(const j of [0,rows.length-1]) {
        material.disk(Array.from({length:n},(_,i)=>pos(TAU*i/n,j)),C(rows[j][2],.92));
      }
    }
    const head=centre(.601);
    rail(add(head,Y,-.064),add(head,Y,.064),.148,.148,0xad6130,X,.012);
    const base=centre(.151);
    rail(add(base,Y,-.061),add(base,Y,.061),.125,.125,0xa65b29,X,.009);
    for(const dir of [V(sx,0,0),V(0,0,sz)]) {
      const p=add(head,dir,.074);
      fastener(strap,p,dir,.022,.006,black,9);
      fastener(pins,add(p,dir,.004),dir,.014,.01,brass,8);
    }
    turned(timber,[
      [.195,.048,0x743f23],[.215,.069,0xb46832],[.226,.069,0xcf8444],
      [.234,.062,0x924624],[.237,.055,0x64331e],[.242,.058,0xa95929],
      [.25,.057,0xcd7838],[.257,.048,0x93431c],[.282,.042,0x8a421f],
      [.318,.044,0xb96733],[.364,.052,0xc8773a],[.394,.067,0xb86731],
      [.418,.079,0xc67437],[.442,.084,0xd48545],[.466,.079,0xb8652b],
      [.483,.068,0x984d24],[.493,.055,0x69331d],[.499,.057,0x9f5226],
      [.506,.07,0xc37231],[.515,.073,0xd48042],[.527,.069,0x984821],
      [.542,.057,0x874125]
    ],24);
    turned(timber,[[.003,.055,0x63321e],[.027,.063,0x894420],[.045,.073,0xb6682d],
      [.06,.074,0xc97936],[.077,.065,0x995122],[.086,.055,0x71351d],[.097,.056,0xb96428]]);
    turned(strap,[[0,.058,0x262634],[.004,.067,0x45505c],[.028,.068,0x42414a],
      [.035,.071,edge],[.038,.066,black]],20);
    const peg=add(base,X,sx*.0625);
    fastener(timber,peg,V(sx,0,0),.015,.004,0x5d3220,10);
  }
  for(const mat of [face,timber,strap,pins]) group.add(mat.mesh());
  return group;
}
