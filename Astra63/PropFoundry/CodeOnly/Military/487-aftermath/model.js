import * as THREE from 'three';

// 낡은 돌무덤. Head at -Z, feet at +Z. A loose fieldstone burial cairn,
// just over two metres long, with an incised and weathered stone marker.
export const view=[.65,.67,1];

const P=THREE.Vector2, V=THREE.Vector3, C=THREE.Color;
const tau=Math.PI*2, up=new V(0,1,0);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const vec=(a,b)=>b.clone().sub(a);
const toward=(a,b)=>vec(a,b).normalize();

// Low-contrast mineral wash. Raised pale flecks interrupt the broad bands
// of cooler, darker stone on the lower faces.
function stoneWash(random) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#eae8e6';ctx.fillRect(0,0,256,256);
  for(let l=0;l<4;l++) {
    const span=[6,15,46,129][l];
    const aux=document.createElement('canvas');aux.width=aux.height=span;
    const brush=aux.getContext('2d');
    for(let i=0;i<span*span;i++) {
      const value=random();
      brush.fillStyle=value<.26?'#ac9d8e':value<.47?'#dee7ee':'#fffefa';
      brush.fillRect(i%span,Math.floor(i/span),1,1);
    }
    ctx.globalAlpha=[.44,.26,.14,.095][l];
    ctx.drawImage(aux,0,0,256,256);
  }
  for(let i=0;i<220;i++) {
    const x=random()*256,y=random()*256,w=1+random()**2*7;
    ctx.fillStyle='#271812';ctx.globalAlpha=.31;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.45,y+1.6);
    ctx.lineTo(x+w,y-.5);ctx.fill();
    ctx.fillStyle='#fff';ctx.globalAlpha=.6;ctx.fillRect(x+w*.25,y+1.45,w*.42,.65);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Fine granite feldspar and mineral blooms';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  return texture;
}

export function createProp() {
  const model=new THREE.Group();model.name='낡은 돌무덤';
  let seed=24478;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const choose=arr=>arr[Math.floor(rand()*arr.length)];
  const granite={p:[],n:[],c:[],uv:[]},herbs={p:[],n:[],c:[],uv:[]};
  const vertex=(p,c,n=null)=>({p,c,n});
  function triangle(a,b,c,target=granite,smooth=.65) {
    const face=vec(a.p,b.p).cross(vec(a.p,c.p)).normalize();
    if(face.lengthSq()<.9) return;
    const ax=Math.abs(face.x),ay=Math.abs(face.y),az=Math.abs(face.z);
    for (const o of [a,b,c]) {
      const n=o.n?mix(face,o.n,smooth).normalize():face;
      const p=o.p;
      target.p.push(p.x,p.y,p.z);target.n.push(n.x,n.y,n.z);target.c.push(o.c.r,o.c.g,o.c.b);
      target.uv.push((ax>ay&&ax>az?p.z:p.x)*1.27+.5,(ay>ax&&ay>az?p.z:p.y)*1.27+.13);
    }
  }
  const flat=(a,b,c,color,target)=>triangle(vertex(a,color),vertex(b,color),vertex(c,color),target);
  function link(a,b,target=granite,smooth=.65) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      triangle(a[i],b[i],a[j],target,smooth);triangle(a[j],b[i],b[j],target,smooth);
    }
  }

  const stonePalette=[0x8c8877,0x848075,0x827765,0x7d8079,0x727572,0x686965,0x948b75,
    0x726b61,0x72736f,0x93948a,0xa4967c];
  const damp=new C(0x3f4130),moss=new C(0x65702c);
  // Rock silhouettes are softened polygons with independent shoulder, lip,
  // crown and fracture heights. Ground contact stones have a flat underside.
  function fieldstone(x,y,z,rx,h,rz,turn,type='rock',tint) {
    const isRock=type==='rock',green=type==='green',earth=type==='earth';
    const col=new C(tint??choose(stonePalette));
    const count=earth?19:green?7:Math.floor(range(7,11));
    const phi=rand()*.26,cos=Math.cos(turn),sin=Math.sin(turn);
    const tiltX=range(-.16,.16)*h,tiltZ=range(-.13,.13)*h;
    const driftX=range(-.15,.15),driftZ=range(-.16,.16);
    const m=isRock?Math.max(0,range(-.18,1.04)):0;
    const ring=Array.from({length:count},(_,i)=>{
      const a=tau*(i+range(-.18,.18))/count+phi;
      const r=range(.89,1.09);
      const bend=t=>Math.sign(t)*Math.abs(t)**.79;
      return {x:bend(Math.cos(a))*r,z:bend(Math.sin(a))*r,f:range(-.12,.12),v:range(.86,1.08)};
    });
    const shapes = earth?[[0,.97,.57],[.35,1,.66],[.75,.77,.63],[1,.48,.54]]:
      green?[[0,.81,.64],[.42,1,.86],[.77,.79,1.05],[.99,.48,1.14]]:
      [[0,.70,.43],[.21,.96,.60],[.53,1,.82],[.82,.86,1.01],[.958,.62,1.075]];
    const world=(u,v,t)=>new V(x+u*rx*cos-v*rz*sin, y+t, z+u*rx*sin+v*rz*cos);
    const bands=shapes.map(([height,r,value],j)=>ring.map(q=>{
      const u=q.x*r*range(.95,1.05)+height*driftX,v=q.z*r*range(.95,1.05)+height*driftZ;
      const dh=j===0?0:q.f*h*(j===shapes.length-1?.28:1)+(u*tiltX+v*tiltZ)*height;
      const p=world(u,v,Math.max(0,h*height+dh));
      const n=new V((u*cos-v*sin)/Math.sqrt(rx),(height-.47)*3.5/Math.sqrt(h),(u*sin+v*cos)/Math.sqrt(rz)).normalize();
      const pigment=col.clone().lerp(damp,(1-height)*.32);
      if(isRock) {
        const growth=Math.max(0,.5*Math.sin(11*p.x+5*p.z)+.24*Math.sin(21*p.z)-.2);
        pigment.lerp(moss,Math.min(.75,m*growth*(.4+height)));
      }
      return vertex(p,pigment.multiplyScalar(value*(j===4?1:q.v)),n);
    }));
    const target=green?herbs:granite;
    for(let j=1;j<bands.length;j++) link(bands[j-1],bands[j],target,green?.86:.58);
    const skirt=bands[0],crown=bands[bands.length-1];
    const top=vertex(world(driftX,driftZ,h),col.clone().multiplyScalar(1.13),up);
    for(let i=0;i<count;i++) {
      const j=(i+1)%count;
      triangle(crown[i],top,crown[j],target,.75);
      flat(new V(x,y,z),skirt[i].p,skirt[j].p,col.clone().multiplyScalar(.51),target);
    }
  }

  // The buried fill is enclosed by the stones, leaving soil visible only in
  // the deeper interstices of the cairn.
  fieldstone(0,0,.04,.477,.35,.872,0,'earth',0x493824);
  function course(count,rx,rz,midZ,base,radius,depth,height,phase) {
    const angles=Array.from({length:count+1},(_,i)=>tau*(i+phase+(i>0&&i<count?range(-.16,.16):0))/count);
    for(let i=0;i<count;i++) {
      const a=angles[i],b=angles[i+1], t=(a+b)*.5;
      const x=rx*Math.cos(t),z=rz*Math.sin(t)+midZ;
      const dx=rx*(Math.cos(b)-Math.cos(a)), dz=rz*(Math.sin(b)-Math.sin(a));
      const halfSpan=Math.hypot(dx,dz)*.5;
      fieldstone(x+range(-.019,.019),base?base+range(-.025,.025):0,z+range(-.017,.017),
        halfSpan*radius,height*range(.79,1.14),depth*range(.89,1.14),Math.atan2(dz,dx)+range(-.13,.13));
    }
  }
  course(17,.528,.921,0,0,1.12,.189,.237,.16);
  course(13,.395,.707,.075,.163,1.095,.188,.207,.6);
  course(9,.271,.474,.06,.313,1.064,.154,.165,.18);
  fieldstone(-.002,.365,.212,.181,.169,.227,.48);
  fieldstone(.016,.374,-.093,.169,.136,.185,-.12);
  fieldstone(-.124,.401,-.286,.154,.083,.104,.43);
  fieldstone(.062,.46,.019,.125,.081,.107,.32);
  // Fallen packing stones near the old outer course.
  for(const [x,z,w,h,d,a] of [[.61,.53,.123,.127,.14,.14],[-.53,.691,.129,.112,.111,-.5],
    [.25,1.018,.123,.113,.1,1.4],[-.656,-.342,.087,.097,.153,-.32],[.636,-.414,.104,.153,.12,.41]]) {
    fieldstone(x,0,z,w,h,d,a);
  }

  // The marker is an extruded irregular arch with a carved, bevelled
  // recess. Its slight list is built into the stone's settled shape.
  const contour=[[-.288,0],[.266,0],[.281,.43],[.278,.56],[.304,.634],[.298,.902],
    [.272,1.018],[.223,1.102],[.136,1.165],[.063,1.19],[-.018,1.198],[-.112,1.181],
    [-.175,1.142],[-.204,1.069],[-.259,1.044],[-.293,.955],[-.306,.722],
    [-.28,.643],[-.293,.588]].map(([x,y])=>new P(x,y));
  const cross=[[-.049,.588],[.044,.588],[.036,.807],[.159,.801],[.159,.891],[.036,.884],
    [.044,1.047],[-.049,1.047],[-.041,.884],[-.171,.891],[-.171,.801],[-.041,.807]].map(([x,y])=>new P(x,y));
  function inset(ring,d) {
    return ring.map((p,i)=>{
      const a=toward(ring[(i+ring.length-1)%ring.length],p),b=toward(p,ring[(i+1)%ring.length]);
      return p.clone().addScaledVector(new P(-a.y-b.y,a.x+b.x),d/(1+a.dot(b)));
    });
  }
  const marker=(p,z)=>new V(p.x-.004-.069*p.y,p.y,-.788+z-.044*p.y);
  const front=inset(contour,.026), inner=inset(cross,.0085);
  const limestone=new C(0x9f9c86);
  const tone=(p,f)=>limestone.clone().lerp(new C(0x585c3a),Math.min(1,Math.max(0,.89-p.y*.94+.13*Math.cos(p.x*15))))
    .multiplyScalar(f*(.83+.19*p.y));
  const faceRing=(path,z,f)=>path.map(p=>vertex(marker(p,z),tone(p,f)));
  function join(a,b) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      triangle(a[i],a[j],b[i]);triangle(a[j],b[j],b[i]);
    }
  }
  const backRing=faceRing(front,-.117,.9);
  const rear=faceRing(contour,-.087,.81);
  const obverse=faceRing(contour,.086,.91),lip=faceRing(front,.116,1.13);
  join(backRing,rear);join(rear,obverse);join(obverse,lip);
  const inside=faceRing(inner,.085,.32);
  join(faceRing(cross,.116,1.02),faceRing(inner,.105,.7));
  join(faceRing(inner,.105,.53),inside);
  function fill(outer,holes,ring,back=false) {
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(outer,holes)) {
      if(back) triangle(ring[a],ring[c],ring[b]);
      else triangle(ring[a],ring[b],ring[c]);
    }
  }
  fill(front,[],backRing,true);
  fill(front,[cross],faceRing(front,.116,1.005).concat(faceRing(cross,.116,.94)));
  fill(inner,[],inside);
  // Hand-cut fracture lines on each face: a narrow bright lip and dark core.
  function crack(pts,side) {
    const split=pts.map(([x,y,w])=>[-1,.45,1.5].map(u=>marker(new P(x+u*w,y),side*.11648)));
    for(let i=1;i<split.length;i++) for(let j=0;j<2;j++) {
      const a=split[i-1],b=split[i], color=limestone.clone().multiplyScalar(j===0?.26:1.35);
      const chip=(p,q,r)=>side>0?flat(p,q,r,color):flat(p,r,q,color);
      chip(a[j],b[j],a[j+1]);chip(a[j+1],b[j],b[j+1]);
    }
  }
  crack([[-.166,1.092,.006],[-.158,1.054,.004],[-.121,1.011,.005],[-.128,.984,.0028],[-.089,.933,.0001]],1);
  crack([[-.123,1.012,.003],[-.094,1.003,.002],[-.08,.99,.0001]],1);
  crack([[.275,.741,.005],[.223,.716,.004],[.205,.653,.005],[.159,.626,.003],[.133,.574,.001]],1);
  crack([[.07,1.155,.006],[.052,1.094,.004],[.088,1.013,.004],[.056,.98,.002],[.045,.88,.0001]],-1);

  // Soft moss grows in pockets over the joints and along the north edge.
  const greens=[0x677335,0x697437,0x5b622d,0x7e803d,0x56652c];
  function cushion(x,y,z,size) {
    for(let i=0;i<7;i++) {
      const a=tau*i/7,w=size*range(.32,.75);
      fieldstone(x+size*.55*Math.cos(a),Math.max(0,y+range(-.01,.004)),z+size*.48*Math.sin(a),
        w,w*.64,w*.79,a,'green',choose(greens));
    }
  }
  for(const patch of [[.327,.277,-.55,.109],[-.305,.191,-.676,.119],
    [.447,.178,.592,.109],[-.332,.29,.35,.107],[.054,.367,.58,.087],
    [-.641,0,-.23,.114],[.581,0,-.395,.127],[-.342,0,.865,.09],
    [.37,0,.902,.122],[.003,0,1.035,.094],[-.161,.332,-.485,.08],
    [.535,.046,.498,.09]]) cushion(...patch);
  function grass(x,y,z,h,n) {
    for(let i=0;i<n;i++) {
      const a=rand()*tau,f=new V(Math.cos(a),0,Math.sin(a)),l=new V(-f.z,0,f.x);
      const foot=new V(x+range(-.05,.05),y,z+range(-.044,.044));
      const w=range(.006,.014), length=h*range(.58,1.18),lean=range(.21,.85);
      const mid=foot.clone().addScaledVector(up,length*.6).addScaledVector(f,length*lean*.22);
      const tip=foot.clone().addScaledVector(up,length).addScaledVector(f,length*lean);
      const roots=new C(0x414328),blade=new C(choose([0x7d802e,0x677b31,0x71833f,0xa68d46]));
      const point=vertex(tip,blade.clone().lerp(new C(0xd5ac4d),.53));
      const a0=vertex(foot.clone().addScaledVector(l,-w),roots),b0=vertex(foot.clone().addScaledVector(l,w),roots);
      const a1=vertex(mid.clone().addScaledVector(l,-w*.8),blade),b1=vertex(mid.clone().addScaledVector(l,w*.8),blade);
      const ridge=vertex(mid.clone().addScaledVector(f,-w*.45),blade.clone().multiplyScalar(1.15));
      for(const [p,q,r] of [[a0,b0,ridge],[a0,ridge,a1],[b0,b1,ridge],[a1,ridge,point],[ridge,b1,point]]) {
        triangle(p,q,r,herbs);triangle(q,p,r,herbs);
      }
    }
  }
  for (const tuft of [[.556,.021,-.58,.276,16],[-.56,.016,-.538,.22,13],
    [.588,.009,.438,.172,13],[-.433,.012,.779,.218,13],[.254,.008,.964,.16,9],
    [-.308,.256,-.55,.184,10],[.216,.275,-.531,.248,15],[-.13,.279,.594,.141,9],
    [.33,.209,.48,.14,7]]) grass(...tuft);
  fieldstone(.151,.271,-.439,.166,.143,.174,.35);
  fieldstone(-.305,.178,-.517,.109,.122,.159,.26);
  fieldstone(.386,.103,-.608,.142,.137,.126,-.15);
  fieldstone(.205,.159,-.565,.145,.107,.124,.32);
  fieldstone(-.199,.227,-.59,.137,.129,.147,-.14);
  cushion(.291,.268,-.469,.091);
  cushion(-.157,.302,-.587,.102);
  cushion(-.046,.328,-.49,.069);
  grass(.229,.25,-.512,.181,10);
  // A trailing ivy shoot has rooted under the shoulder crack. The leaf
  // blades fold along a light midrib and lift clear of the carved face.
  function vine(points) {
    let previous;
    points.forEach(([x,y,z],i)=>{
      const p=marker(new P(x,y),z);
      const radius=.0037*(1-.49*i/points.length);
      const ring=Array.from({length:6},(_,j)=>{
        const a=j*tau/6;
        const n=new V(Math.cos(a),0,Math.sin(a));
        return vertex(p.clone().addScaledVector(n,radius),new C(0x64712f),n);
      });
      if(previous)link(previous,ring,herbs);
      previous=ring;
    });
  }
  function leaf(x,y,s,size,angle,z=.131) {
    const base=new P(x,y);
    const along=new P(s*Math.sin(angle),-Math.cos(angle));
    const side=new P(Math.cos(angle),s*Math.sin(angle));
    const pigment=new C(choose([0x536736,0x667c37,0x79913a,0x687a33,0x647630]));
    function point(w,h,f,a) {
      const p=base.clone().addScaledVector(side,size*w).addScaledVector(along,size*h);
      return vertex(marker(p,z+f*size),pigment.clone().multiplyScalar(a));
    }
    const stem=point(0,0,-.04,.53),ridge=point(0,.41,.21,1.23),tip=point(0,1,.33,1.45);
    for(const t of [-1,1]) {
      const rim=[stem,point(.22*t,-.043,.025,.71),point(.51*t,.147,.063,.93),
        point(.34*t,.26,.065,.95),point(.48*t,.59,.147,1.1),point(.205*t,.511,.19,1.15),tip];
      for(let i=0;i<rim.length-1;i++) {
        if(t>0)triangle(rim[i],ridge,rim[i+1],herbs);
        else triangle(rim[i],rim[i+1],ridge,herbs);
      }
      const stripe=point(.024*t,.41,.208,1.52);
      if(t>0) triangle(stem,ridge,stripe,herbs);
      else triangle(stem,stripe,ridge,herbs);
    }
  }
  vine([[.231,.203,.124],[.219,.363,.134],[.243,.434,.136],[.212,.515,.13],
    [.208,.575,.133],[.223,.625,.131],[.196,.676,.129],[.21,.725,.126],[.189,.771,.127]]);
  vine([[.212,.508,.13],[.162,.49,.131],[.12,.529,.134],[.073,.533,.13],[.037,.573,.128]]);
  for(const spec of [[.22,.37,-1,.105,.9,.137],[.243,.432,1,.106,.54,.138],
    [.232,.46,-1,.092,.62],[.212,.513,1,.076,.58],[.208,.569,-1,.088,.78],
    [.221,.609,1,.073,.93],[.199,.659,-1,.071,.61],[.206,.709,1,.065,1.02],
    [.205,.735,-1,.052,.94],[.189,.77,1,.04,2.12],[.189,.77,-1,.038,1.58],
    [.163,.49,-1,.098,.37],[.119,.527,-1,.08,1.25],[.077,.535,-1,.077,.53],
    [.037,.572,-1,.052,1.38]]) leaf(...spec);
  function build(data,name,grain) {
    const g=new THREE.BufferGeometry();
    for(const [attribute,values,d] of [['position',data.p,3],['normal',data.n,3],
      ['color',data.c,3],['uv',data.uv,2]]) {
      g.setAttribute(attribute,new THREE.Float32BufferAttribute(values,d));
    }
    const m=new THREE.MeshStandardMaterial({name,roughness:.91,vertexColors:true});
    if(grain&&typeof document!=='undefined') m.map=stoneWash(rand);
    const mesh=new THREE.Mesh(g,m);mesh.name=name;model.add(mesh);
  }
  build(granite,'Weathered fieldstone, chipped grave marker and soil',true);
  build(herbs,'Cushion moss, creeping ivy and dry meadow grass',false);
  return model;
}
