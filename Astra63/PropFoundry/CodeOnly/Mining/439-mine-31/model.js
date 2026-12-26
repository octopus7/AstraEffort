import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.52,.42,1];

function flax(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const w=1536,h=768;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  const image=ctx.createImageData(w,h),data=image.data;
  let seed=0x2f112a;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const warp=Array.from({length:w/4},()=>random()-.5);
  const weft=Array.from({length:h/4},()=>random()-.5);
  const jute=[211,163,102],green=[43,84,82],chalk=[235,203,142],red=[160,72,38];
  // The coloured stripes are woven into the burlap. Irregular warp and
  // weft widths keep the pinstripe edges broken at short range.
  for(let y=0;y<h;y++) {
    const drift=1.37*Math.sin(y*.059)+.739*Math.sin(y*.218)+1.36*weft[y>>2];
    for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      const d=Math.abs((x+drift+768)%768-402);
      const tone=d<25?green:d<32?chalk:d<37?green:d<46?jute:d<53?red:jute;
      const axis=(x>>2)+(y>>2);
      const f=axis%2===1?x%4:y%4;
      const fiber=((f===0)?-.12:(f===2?.062:.004));
      const light=1+fiber+.099*warp[x>>2]+.083*weft[y>>2]+.109*(random()-.5);
      for(let j=0;j<3;j++)data[i+j]=tone[j]*light;
      data[i+3]=255;
      data[i+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
  // Soft streaks of coal dust ground into the cloth by handling.
  for(let i=0;i<123;i++){
    const x=random()*w,y=i<41?random()*.224*h:i<73?h*(.842+.158*random()):random()*h;
    const size=7+random()*58;
    const g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,'rgba(34,31,32,'+(.119+random()*.34)+')');
    g.addColorStop(1,'rgba(34,31,32,0)');
    ctx.fillStyle=g;
    ctx.fillRect(x-size,y-size,2*size,2*size);
  }
  for(let j=0;j<3900;j++){
    const u=random()*w,v=random()**2;
    const y=(random()<.57?v:1-v)*h;
    ctx.fillStyle='rgba(33,27,26,'+(.085+random()*.34)+')';
    ctx.fillRect(u,y,random()*2.04+.67,random()*2.45+.74);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const group=new THREE.Group(),map=flax();
  const fabric=new THREE.MeshStandardMaterial({
    name:'Soot-stained striped jute',color:map?0xffffff:0xc29762,map,vertexColors:true,roughness:.92
  });
  const batches=new Map();
  function yarn(name,color){
    const m=new THREE.MeshStandardMaterial({name,color,roughness:.884});
    batches.set(m,[]);return m;
  }
  const hem=yarn('Corded selvage',0xa46e40),
    thread=yarn('Flax stitches',0xf1ce91),
    hemp=yarn('Hemp lashing',0x986133),
    twine=yarn('Twisted Manila rope',0xe2ad68),
    shadow=yarn('Dark frayed ends',0x684329);
  const {PI,sin,cos,exp,abs}=Math, turn=2*PI;
  const V=(...v)=>new THREE.Vector3(...v);
  let seed=17737;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bell=t=>exp(-t*t);
  const interval=x=>Math.max(0,Math.min(1,x));
  function curve(m,points,radius,samples=points.length,closed=false,n=6){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    const geo=new THREE.TubeGeometry(path,samples,radius,n,closed);
    batches.get(m).push(geo.toNonIndexed());
  }
  function link(m,a,b,r,s=5,top=r){
    const A=V(...a),B=V(...b),dir=B.clone().sub(A),c=A.lerp(B,.5);
    const geo=new THREE.CylinderGeometry(top,r,dir.length(),s);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    batches.get(m).push(geo.translate(c.x,c.y,c.z).toNonIndexed());
  }
  // A full sack rests on a flattened base. Arched wrinkles break into
  // smaller draw folds at the neck and broaden again at the turned cuff.
  const profile=[
    [.00,.13],[.018,.203],[.051,.246],[.103,.267],[.195,.283],[.30,.293],
    [.461,.289],[.623,.269],[.704,.252],[.757,.226],[.8,.213],
    [.837,.221],[.893,.227],[.96,.215],[1,.209]
  ];
  function radius(t){
    const i=profile.findIndex(k=>k[0]>=t);
    if(i<=0)return profile[i===0?0:profile.length-1][1];
    const [u,a]=profile[i-1],[v,b]=profile[i],f=(t-u)/(v-u);
    const m=profile[Math.max(0,i-2)],n=profile[Math.min(profile.length-1,i+1)];
    const left=(b-m[1])*(v-u)/(v-m[0]),right=(n[1]-a)*(v-u)/(n[0]-u);
    return a+(b-a)*f*f*(3-2*f)+f*(1-f)*((1-f)*left-f*right);
  }
  function shape(a,t,r=radius(t),extra=0){
    const s=sin(a),c=cos(a);
    const lip=interval((t-.742)/.25);
    const base=interval(t*15),body=sin(t*PI);
    const corner=.017*cos(4*a+.35)*bell((t-.102)/.135);
    const plump=.009*sin(3*a+t*3.77)+.005*cos(5*a-4.88*t)+.006*sin(a+1.8*t);
    const pinch=(.012*cos(10*a+.91*sin(t*8))+.007*sin(7*a-4*t)+.004*sin(14*a+1))*interval((t-.54)*4);
    const folds=[
      [(t-.166-.072*sin(2*a-1.1))/.029,.018,.86+.14*sin(5*a)],
      [(t-.294-.094*cos(2*a+.449))/.034,.019,.57+.43*sin(3*a-1.47)],
      [(t-.528-.159*sin(a-.677))/.028,.018,.5+.5*cos(3*a+1.55)],
      [(t-.674-.061*sin(2*a-1.39))/.026,.011,.56+.44*sin(5*a)],
      [cos(a+.55-.83*t)*9,.016,body],
      [sin(2*a-.496+.58*t)*6,.012,bell((t-.717)/.17)]
    ];
    let offset=0,crease=0;
    for(const [q,w,h] of folds){
      offset+=w*h*(.51*bell(q-1.53)-bell(q));
      crease+=w*h*bell(q);
    }
    const radial=r+base*(corner+plump+pinch+offset)+extra;
    const x=-.031*t+.009*sin(5*t)+radial*1.045*s;
    const y=.619*t+base*(lip*(.018*sin(3*a-.795)-.023*c+.009*sin(6*a))+.014*sin(2*a+.4)*body+.008*cos(a-.4)*t);
    const z=-.022*t+.008*sin(t*6.2)+.944*radial*c;
    const dirty=.51+.49*interval((t+.06)*6);
    const stain=1-(.192+.17*cos(a*5+.4))*interval((t-.719)*4);
    const tone=(1-Math.min(.39,crease*12))*(.983+.035*sin(7*a+8*t))*dirty*stain;
    return {p:[x,y,z],tone};
  }
  // Profile strips have a duplicated rear seam for continuous woven UVs.
  const N=96;
  function strip(rows,fn,name){
    const p=[],co=[],uv=[],index=[];
    for(let j=0;j<=rows;j++){
      for(let i=0;i<=N;i++){
        const u=i/N,a=turn*u-PI/2;
        const {p:v,tone,v:tex}=fn(a,j);
        p.push(...v);co.push(tone,tone,tone);uv.push(u,tex);
        if(i===N||j===rows)continue;
        const k=j*(N+1)+i;
        if(rows===52)index.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);
        else index.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(co,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(index);geo.computeVertexNormals();
    const norm=geo.getAttribute('normal');
    for(let j=0;j<=rows;j++){
      const k=j*(N+1);
      const n=new THREE.Vector3().fromBufferAttribute(norm,k).add(new THREE.Vector3().fromBufferAttribute(norm,k+N)).normalize();
      norm.setXYZ(k,n.x,n.y,n.z);norm.setXYZ(k+N,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geo,fabric);mesh.name=name;group.add(mesh);
  }
  strip(52,(a,j)=>({...shape(a,j/52),v:j/52}),'Creased burlap body');
  const baseGeo=new THREE.CircleGeometry(.13,N).rotateX(PI/2).scale(1.045,1,.944);
  baseGeo.setAttribute('color',new THREE.Float32BufferAttribute(Array(baseGeo.attributes.position.count*3).fill(.39),3));
  group.add(new THREE.Mesh(baseGeo,fabric));
  const cuff=[
    [.853,.192],[.943,.197],[.986,.201],[1.016,.211],[1.025,.225],
    [1.022,.239],[1.009,.249],[.981,.254],[.951,.252],[.907,.258],
    [.886,.254],[.883,.242],[.894,.231]
  ];
  function turnback(a,j,extra=0){
    const [t,r]=cuff[j],k=interval((j-5)/5);
    const point=shape(a,t,r,extra);
    point.p[1]+=k*(.008*sin(a*5-.46)+.009*cos(a*2+1.329));
    point.tone*=(j<3?.58:j>=11?.71:j<7?.902:1.116);
    return {...point,v:.979-j*.022};
  }
  strip(cuff.length-1,(a,j)=>turnback(a,j),'Turned mouth');
  const ring=(n,func)=>Array.from({length:n},(_,i)=>func(i*turn/n));
  curve(hem,ring(N,a=>turnback(a,10,.002).p),.0038,96,true);
  for(let i=0;i<72;i++){
    const a=i*turn/72;
    link(thread,turnback(a,9,.0017).p,turnback(a+.042,9,.0017).p,.00185,4);
  }
  for(const side of [-PI/2,PI/2]){
    const seam=(a,t)=>shape(a,t,radius(t),.0026).p;
    curve(hem,Array.from({length:43},(_,i)=>seam(side,.052+.826*i/42)),.0066,60);
    for(let j=0;j<25;j++){
      const h=.083+j*.028;
      curve(thread,[seam(side-.041,h),shape(side,h+.006,radius(h+.006),.011).p,seam(side+.041,h+.012)],.00216,4,false,4);
    }
  }
  // Two passes of rope. A fine spiral picks out the lay of the fibres.
  const lash=(a,t,e=.008)=>shape(a,t,radius(t),e).p;
  for(const h of [.788,.812]){
    curve(hemp,ring(96,a=>lash(a,h)),.0084,96,true,7);
    curve(twine,ring(294,a=>{
      const k=a*42;
      const p=lash(a,h,.008+.0079*cos(k));
      p[1]+=.0079*sin(k);return p;
    }),.00291,294,true,4);
  }
  // Slip knot at the near shoulder and two cut hemp ends.
  const knot=(x,y,z)=>lash(.956+x/.258,.8+y/.619,.012+z);
  function lace(m,points,r,steps=20){
    curve(m,points.map(p=>knot(...p)),r,steps);
  }
  lace(twine,[[-.056,0,0],[-.02,.011,.016],[.013,.025,.015],[.028,.005,.02],[0,-.009,.039],[-.024,-.023,.021],[-.032,-.012,.011],[-.019,.012,.012],[.022,.004,.009],[.061,0,0]],.0081,33);
  lace(hemp,[[.004,-.003,.016],[.037,-.02,.021],[.062,-.077,.015],[.059,-.113,.008],[.028,-.111,.005],[.009,-.072,.007],[.013,-.012,.024]],.0071,30);
  lace(twine,[[.002,-.019,.014],[-.018,-.047,.021],[-.026,-.114,.011],[-.017,-.157,.01]],.0077);
  lace(twine,[[-.024,.002,.016],[-.052,-.037,.021],[-.084,-.074,.004],[-.075,-.109,.007]],.0068);
  for(const [x,y,z] of [[-.017,-.157,.01],[-.075,-.109,.007]]){
    link(shadow,knot(x,y+.008,z),knot(x,y,z),.0088,8);
    for(let i=0;i<6;i++)link(i%2?thread:twine,knot(x,y+.001,z),knot(x+.019*(random()-.5),y-.012-.011*random(),z+.01*(random()-.5)),.0025,4,.001);
  }
  for(const [m,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);
    mesh.name=m.name;group.add(mesh);
  }

  // Raw lumps of anthracite. The surface follows the rolled lip so the
  // heap stays seated even around the low, slouched front of the sack.
  const coal=new THREE.MeshStandardMaterial({name:'Freshly split coal',vertexColors:true,metalness:.32,roughness:.363});
  const p=[],co=[];
  function face(a,b,c,tone){
    p.push(...a,...b,...c);
    for(let i=0;i<3;i++)co.push(tone.r,tone.g,tone.b);
  }
  function cap(a,k){
    const edge=shape(a,.987,.21).p;
    return [-.039*(1-k)+k*edge[0],.717*(1-k)+k*edge[1],-.022*(1-k)+k*edge[2]];
  }
  const dark=new THREE.Color(0x151820);
  for(let i=0;i<N;i++)face(cap(0,0),cap(i*turn/N,1.043),cap((i+1)*turn/N,1.043),dark);
  function chunk(x,y,z,r){
    const n=4+Math.floor(random()*3);
    const rot=random()*turn,c=cos(rot),s=sin(rot);
    const w=r*(.74+random()*.56),l=r*(.53+random()*.52),h=r*(.46+random()*.75);
    const dx=random()*.6-.3,dz=random()*.61-.3;
    const point=(a,b,q)=>[x+w*c*a-l*s*b,y+h*(q+dx*a+dz*b),z+w*s*a+l*c*b];
    const lo=[],mid=[],top=[];
    const tone=new THREE.Color([0x151c26,0x282934,0x333540,0x1e252d,0x252d3b][Math.floor(random()*5)]);
    const v=(s=1)=>tone.clone().multiplyScalar(s*(.736+random()*.596));
    for(let i=0;i<n;i++){
      const a=(i+random()*.39)*turn/n,u=cos(a),b=sin(a);
      const k=.432+random()*.488;
      lo.push(point(.79*u,.84*b,-.869));
      mid.push(point(u,b,.056+random()*.451));
      top.push(point(u*k-.097,b*k,.957));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(lo[i],mid[i],mid[j],v(.8));
      face(lo[i],mid[j],lo[j],v(.8));
      face(mid[i],top[i],top[j],v(1.18));
      face(mid[i],top[j],mid[j],v(1.03));
    }
    const tint=v(1.263);
    for(let i=1;i<n-1;i++){
      face(top[0],top[i+1],top[i],tint);
      face(lo[0],lo[i],lo[i+1],dark);
    }
  }
  const sites=[];
  for(let i=0;i<639;i++){
    const a=random()*turn,k=Math.sqrt(random())*.958;
    const r=Math.min(.012+random()*.043,.215*(1-k)*.933);
    const q=cap(a,k);
    if(sites.some(([x,z,size])=>(q[0]-x)**2+(q[2]-z)**2<(.67*(r+size))**2))continue;
    chunk(...q,r);sites.push([q[0],q[2],r]);
  }
  chunk(...cap(1.01,.087),.057);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(co,3));
  geo.computeVertexNormals();
  const packed=new THREE.Mesh(geo,coal);packed.name='Coals';group.add(packed);
  return group;
}
