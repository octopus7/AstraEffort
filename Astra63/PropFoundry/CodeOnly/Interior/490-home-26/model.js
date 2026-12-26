import * as THREE from 'three';

export const view=[.63,.55,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Wedged elm saddle stool';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tau=2*Math.PI;
  let seed=490;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function plankTexture(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    const w=1024,h=768;
    c.width=w;c.height=h;
    const ctx=c.getContext('2d'),p=ctx.createImageData(w,h);
    // Swirling figure around two small knots and long exposed summerwood pores.
    for(let i=0;i<w;i++){
      const x=i/w;
      const sway=.018*Math.sin(x*8)+.007*Math.sin(x*23)-.008*Math.cos(x*13);
      const depth=.088+.053*Math.sin(x*6.1+.8)+.017*Math.cos(x*18);
      for(let j=0;j<h;j++){
        const y=j/h;
        const d1=((x-.22)*1.14)**2+((y-.41)*2.15)**2;
        const d2=((x-.63)*1.08)**2+((y-.71)*1.8)**2;
        const flow=y+sway+.009*Math.sin(x*16+y*8)+.003*Math.sin(x*62+y*13);
        const grain=flow+1.92*(y-.41)/(1+221*d1)+1.26*(y-.71)/(1+242*d2);
        const phase=35*Math.hypot(grain-.495,depth)+.34*Math.sin(60*grain+7*x)+.16*Math.sin(192*grain+4*x);
        let a=5*Math.sin(tau*phase)+7*Math.sin(phase*2.3)+4*Math.sin(flow*86);
        a-=24*Math.exp(-250*((phase%1)-.45)**2);
        a-=76*Math.exp(-2180*d1)+54*Math.exp(-3400*d2);
        a+=rand()*15-7;
        p.data.set([226+a,193+a*1.1,153+a*1.37,255],4*(j*w+i));
      }
    }
    ctx.putImageData(p,0,0);
    for(let i=0;i<4900;i++){
      const x=rand()*w,y=rand()*h;
      ctx.strokeStyle=rand()<.55?'rgba(77,34,9,.21)':'rgba(251,219,161,.47)';
      ctx.lineWidth=rand()+.56;
      ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x+rand()*13+2,y+.7*Math.sin(y*22)+rand()-.5);ctx.stroke();
    }
    for(let i=0;i<68;i++){
      const x=rand()*w,y=rand()*h;
      ctx.lineWidth=.5+rand()*.7;
      ctx.strokeStyle='rgba(250,222,174,.39)';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*56,y+rand()*42-21);ctx.stroke();
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    return t;
  }
  const map=plankTexture();
  const wood=(name,color,roughness)=>new THREE.MeshStandardMaterial({name,color,roughness,map,vertexColors:true});
  const slab=wood('Saddled honey elm, worn wax finish',0xdd914e,.425);
  const leg=wood('Chestnut stained ash legs',0xab6135,.47);
  const rail=wood('Dark oiled ash stretchers',0x9c542d,.485);
  const end=wood('Saw cut tenon ends',0xb06536,.52);
  const wedge=wood('Split maple wedges',0xffcd7d,.54);
  function surface(n,m,sample,material,reverse=false,wrapV=false){
    const p=[],color=[],uv=[],index=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [v,r,g,u,t]=sample(i,j);
      p.push(v.x,v.y,v.z);color.push(r,g,g*.97+.03*r);uv.push(u,t);
      const a=(n+1)*j+i;
      if(i&&j){
        const b=a-1,c=a-n-1,d=c-1;
        if(reverse)index.push(d,a,c,d,b,a);
        else index.push(d,c,a,d,a,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    g.setIndex(index);g.computeVertexNormals();
    const normal=g.attributes.normal;
    function smooth(a,b){
      const v=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
      normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
    }
    for(let j=0;j<=m;j++)smooth(j*(n+1),j*(n+1)+n);
    if(wrapV)for(let i=0;i<=n;i++)smooth(i,m*(n+1)+i);
    root.add(new THREE.Mesh(g,material));
  }
  // Each quarter follows the straight, eased corner and straight by arc length.
  function outline(t,w,d,r){
    const q=t*4%4,k=Math.floor(q);
    const h=d-r,l=w-r,arc=Math.PI*.5*r;
    const s=(k%2?1-q+k:q-k)*(h+l+arc);
    let x,z;
    if(s<h){x=w;z=s;}
    else if(s<h+arc){const a=(s-h)/r;x=l+r*Math.cos(a);z=h+r*Math.sin(a);}
    else {x=l-(s-h-arc);z=d;}
    return [x*(k===0||k===3?1:-1),z*(k<2?1:-1)];
  }
  const saddle=(x,z)=>.437+.032*(x/.217)**2+.006*(z/.146)**2;
  // The carry opening passes through the slab. One continuous profile rolls
  // over the lip, into the scribed bead and back underneath to the opening.
  const seat=[
    [0,0,-.037,.53],[0,0,-.009,.61],[0,.001,-.005,.78],[0,.003,-.002,1.03],
    [0,.006,-.00035,1.18],[0,.009,0,1.11]
  ];
  for(let i=1;i<12;i++)seat.push([i/12,.009,0,1+.05*Math.sin(i*.54)]);
  seat.push([1,.011,0,1.05],[1,.007,-.0005,1.14],[1,.003,-.0035,1.21],
    [1,.0006,-.007,1.12],[1,0,-.012,1],[1,0,-.025,.95],[1,.0007,-.026,.62],
    [1,.0012,-.027,.44],[1,.0006,-.0285,.72],[1,0,-.029,1.18],
    [1,0,-.035,1.06],[1,.001,-.04,.91],[1,.004,-.044,.82],[1,.009,-.046,.79]);
  for(let i=6;i>=1;i--)seat.push([i/7,.009,-.046,.74]);
  seat.push([0,.008,-.046,.72],[0,.004,-.045,.7],[0,.001,-.042,.65],[0,0,-.037,.53]);
  surface(96,seat.length-1,(i,j)=>{
    const [k,r,dy,gain]=seat[j];
    const a=outline(i/96,.065+r,.0195+r,.019+r);
    const b=outline(i/96,.217-r,.146-r,.05-r);
    const x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;
    const age=.98+.02*Math.sin(x*50+z*4)+.024*rand();
    const v=V(x,saddle(x,z)+dy,z);
    return [v,gain*age,gain*age,.5+x*1.92+dy*.65,.5+z*2.64+dy*1.75];
  },slab,false,true);
  const spreadX=y=>.209-y*.151,spreadZ=y=>.145-y*.141;
  // A scraped taper, burnished foot and twin dark incisions near the shoulder.
  const stations=[
    [0,0,.58],[0,.016,.6],[.002,.018,.72],[.006,.019,.86],
    [.016,.0192,1],[.018,.0187,.64],[.019,.0181,.37],[.020,.0187,.72],
    [.022,.0194,1.23],[.028,.0192,1.08],[.062,.0202,1],[.121,.0227,1],
    [.166,.024,1],[.207,.024,1.04],[.219,.0237,1],
    [.223,.0236,.46],[.225,.0231,.38],[.227,.0235,1.34],
    [.232,.0238,1.16],[.247,.0232,1.07],[.288,.021,1.1],[.317,.0206,1.07],
    [.343,.022,.99],[.351,.024,1.09],[.353,.0242,.78],
    [.354,.0233,.36],[.356,.0233,.42],[.357,.0245,1.15],
    [.361,.025,1.16],[.362,.024,.45],[.364,.024,.37],[.365,.025,.94],
    [.37,.0256,1.08],[.382,.026,.92],[.393,.026,.85],
    [.397,.0275,.77],[.4,.029,.78],[.403,.0285,.76],[.405,.023,.57],
    [.423,.021,.6],[.423,0,.62]
  ];
  function plug(x,z,sign){
    // The tenons project fractionally above the dished surface. The wedge
    // is skewed across the grain so the top will not split along the leg.
    const circles=[[.018,-.003,.33],[.018,.00015,.47],[.0174,.00075,.96],
      [.014,.00085,1.12],[.006,.00086,1.03],[0,.00086,.86]];
    surface(32,circles.length-1,(i,j)=>{
      const [r,h,light]=circles[j],a=i*tau/32;
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a);
      return [V(u,saddle(u,v)+h,v),light,light,.5+v*2.8,.5+u*2];
    },end,true);
    const axis=sign*1.12;
    const g=new THREE.BoxGeometry(.0338,.0009,.0031,6,1,1);
    g.rotateY(axis);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const u=x+p.getX(i),v=z+p.getZ(i);
      p.setXYZ(i,u,saddle(u,v)+p.getY(i)+.00069,v);
      colors.push(.98,.98,.98);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    root.add(new THREE.Mesh(g,wedge));
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const off=.21+.52*rand();
    surface(20,stations.length-1,(i,j)=>{
      const [y,r,val]=stations[j],a=i*tau/20;
      const x=spreadX(y)*sx+r*Math.cos(a),z=spreadZ(y)*sz+r*Math.sin(a);
      const k=val*(.97+.05*Math.sin(3*a+7*y));
      return [V(x,y,z),k,k,.08+y*2,off+.12*Math.cos(a)+.027*Math.sin(a)];
    },leg,true);
    plug(spreadX(.453)*sx,spreadZ(.453)*sz,sx*sz);
  }
  function stretcher(s,alongX){
    const y=alongX?.14:.185;
    const len=alongX?spreadX(y):spreadZ(y);
    const half=[[0,.014,1.12],[.29,.0138,1.06],[.57,.0127,1],[.641,.0125,.94],
      [.651,.012,.49],[.669,.0122,.43],[.679,.0129,1.23],[.727,.0142,1.11],
      [.74,.0145,.98],[.752,.014,.62],[.762,.0149,.91],[.82,.015,.86],[.994,.014,.67]];
    const profile=half.slice(1).reverse().map(([t,r,b])=>[-t,r,b]).concat(half);
    const y0=.17+.63*rand();
    surface(16,profile.length-1,(i,j)=>{
      const [t,r,k]=profile[j],a=tau*i/16;
      const v=alongX?V(t*len,y+r*Math.cos(a),s*spreadZ(y)+r*Math.sin(a)):
        V(s*spreadX(y)+r*Math.sin(a),y+r*Math.cos(a),t*len);
      return [v,k,k,.5+t*len*2,y0+.118*Math.sin(a)];
    },rail,!alongX);
  }
  for(const s of [-1,1]){stretcher(s,true);stretcher(s,false);}
  return root;
}
