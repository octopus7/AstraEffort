import * as THREE from 'three';

// 신전 삼각 박공 • 4 m across the eaves, 0.80 m deep at the crown.
// Place the flat datum y=0 on top of the lintel. Both elevations are finished.
export const view = [0.38,0.24,1];

export function createProp(){
  const group = new THREE.Group();
  group.name='신전 삼각 박공';
  let seed=2192461;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const col=(c,n=1)=>new THREE.Color(c).multiplyScalar(n);
  const mul=(c,n)=>c.clone().multiplyScalar(n);
  const stone=col(0xd1c0a3), bright=col(0xe6d6b8), cool=col(0x978d77);
  const recess=col(0x3e6b6d), shadow=col(0x424d49), ochre=col(0xb87d3e);
  function travertine(){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=512;
    const g=sheet.getContext('2d');g.fillStyle='#faf8f3';g.fillRect(0,0,512,512);
    for(let k=0;k<370;k++){
      const x=rand()*512,y=rand()*512,w=4+rand()**2*91,h=w*(.1+rand()*.38);
      const color=k%4===0?'rgba(131,144,126,.076)':k%4===1?'rgba(255,254,249,.28)':'rgba(165,125,95,.06)';
      for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
        if(x+dx<-w||x+dx>512+w||y+dy<-h||y+dy>512+h)continue;
        g.beginPath();g.ellipse(x+dx,y+dy,w,h,-.1,0,2*Math.PI);g.fillStyle=color;g.fill();
      }
    }
    const t=new THREE.CanvasTexture(sheet);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.name='Honed travertine mineral inclusions';return t;
  }
  function batch(name,roughness,metalness=0,map=null){
    const p=[],c=[],uv=[];
    function tri(a,b,d,ca,cb=ca,cd=ca){
      const n=V().crossVectors(b.clone().sub(a),d.clone().sub(a));
      if(n.lengthSq()<1e-18)return;
      const h=Math.abs(n.x)>Math.abs(n.z),flat=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z));
      for(const [v,w] of [[a,ca],[b,cb],[d,cd]]){
        p.push(v.x,v.y,v.z); c.push(w.r,w.g,w.b);
        if(flat)uv.push(v.x,v.z);else uv.push(h?v.z:v.x,v.y);
      }
    }
    function quad(a,b,d,e,ca,cb=ca,cd=ca,ce=ca){
      tri(a,b,d,ca,cb,cd);tri(a,d,e,ca,cd,ce);
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [key,arr,size] of [['position',p,3],['color',c,3],['uv',uv,2]]){
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
      }
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map});
      mat.name=name;const mesh=new THREE.Mesh(g,mat);mesh.name=name;group.add(mesh);
    }
    return {tri,quad,finish};
  }
  const block=batch('Weathered travertine voussoirs',.92,0,travertine());
  const field=batch('Verdigris limewash and recessed mortar',.94);
  const relief=batch('Honed limestone botanical carving',.75);
  const trim=batch('Age-darkened bronze fillets',.58,.48);

  // Cut a bevel parallel to each edge, including the mitres at the ridge.
  function ashlar(batch,xy,z0,z1,bevel,tint){
    let points=xy.map(([x,y])=>V(x,y));
    const n=points.length, at=i=>points[(i+n)%n];
    if(points.reduce((s,p,i)=>s+p.x*at(i+1).y-p.y*at(i+1).x,0)<0) points.reverse();
    const edge=i=>at(i+1).clone().sub(at(i)).normalize();
    const normal=i=>{const d=edge(i);return V(-d.y,d.x);};
    const inner=points.map((p,i)=>{
      const a=normal(i-1),b=normal(i),amount=bevel*(.88+.22*rand());
      return p.clone().addScaledVector(a.add(b),amount/Math.max(.22,a.dot(b)));
    });
    const lo=Math.min(...points.map(v=>v.y)), hi=Math.max(...points.map(v=>v.y));
    const tone=(p,scale=1)=>mul(tint,(.86+.14*(p.y-lo)/(hi-lo))*scale);
    const innerFront=inner.map(p=>p.clone().setZ(z1)), innerBack=inner.map(p=>p.clone().setZ(z0));
    const fr=points.map(p=>p.clone().setZ(z1-bevel)), bk=points.map(p=>p.clone().setZ(z0+bevel));
    const center=inner.reduce((s,p)=>s.add(p),V()).divideScalar(n);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const a=tone(points[i]),b=tone(points[j]),facet=mul(tint,.91+rand()*.16);
      batch.tri(center.clone().setZ(z1),innerFront[i],innerFront[j],tint,a,b);
      batch.tri(center.clone().setZ(z0),innerBack[j],innerBack[i],tint,b,a);
      batch.quad(fr[i],fr[j],innerFront[j],innerFront[i],facet,mul(facet,1.04),b,a);
      batch.quad(innerBack[i],innerBack[j],bk[j],bk[i],a,b,facet,facet);
      batch.quad(bk[i],bk[j],fr[j],fr[i],a,b,b,a);
    }
  }
  const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  function band(height0,height1,z,x,bevel,tint,seams=[],batch=block){
    const div=[-x,...seams,x];
    for(let i=0;i<div.length-1;i++){
      const a=div[i]+(i?.002:0), b=div[i+1]-(i<div.length-2?.002:0);
      ashlar(batch,rect(a,b,height0,height1),-z,z,bevel,mul(tint,.93+.11*rand()));
    }
  }
  band(0,.087,.31,1.92,.015,stone,[-1.09,-.22,.77]);
  band(.082,.124,.33,1.937,.008,bright,[-.55,.62]);
  band(.116,.277,.254,1.89,.008,shadow,[],field);
  for(let i=0;i<=20;i++){
    const x=(i-10)*.183;
    ashlar(block,rect(x-.061,x+.061,.126,.269),-.342,.342,.009,mul(stone,.82+.18*rand()));
  }
  band(.26,.303,.361,1.957,.007,stone,[-.94,.14,1.11]);
  band(.297,.39,.391,2,.014,bright,[-1.21,-.29,.74,1.54]);
  band(.387,.422,.355,1.965,.007,cool,[-.79,.18,1.34]);
  band(.417,.455,.313,1.92,.007,stone,[-1.24,-.16,1.04]);
  band(.449,.474,.275,1.77,.004,ochre,[],trim);
  // The tympanum stones sit well behind the raking cornice.
  const roof=x=>1.43-.56*Math.abs(x);
  const joints=[-1.71,-1.18,-.46,0,.46,1.18,1.71];
  for(let i=0;i<joints.length-1;i++){
    const a=joints[i],b=joints[i+1];
    ashlar(field,[[a,.428],[b,.428],[b,roof(b)],[a,roof(a)]],
      -.227,.227,.004,mul(recess,.92+.08*rand()));
  }
  function rake(batch,lo,hi,z,bevel,tint,seams){
    const span=Math.min(2,(lo-.408)/.56);
    for(const side of [1,-1]){
      const div=[0,...seams,span];
      for(let i=0;i<div.length-1;i++){
        const a=div[i]+(i?.0018:0),b=div[i+1]-(i<div.length-2?.0018:0);
        const shape=[[side*a,lo-.56*a],[side*b,lo-.56*b],[side*b,hi-.56*b],[side*a,hi-.56*a]];
        ashlar(batch,shape,-z,z,bevel,mul(tint,.9+.13*rand()));
      }
    }
  }
  rake(field,1.366,1.434,.253,.006,shadow,[.53,1.1]);
  rake(trim,1.391,1.429,.277,.005,ochre,[.74,1.39]);
  rake(block,1.424,1.496,.304,.011,bright,[.57,1.18,1.61]);
  rake(block,1.486,1.548,.322,.008,cool,[.41,1.06,1.52]);
  rake(block,1.542,1.594,.359,.009,stone,[.58,1.17,1.67]);
  rake(block,1.582,1.711,.397,.016,bright,[.39,.96,1.52]);
  rake(block,1.704,1.749,.4,.008,stone,[.56,1.16,1.65]);
  // Projecting cap stones are bedded on the heels of the gable.
  for(const s of [-1,1]){
    ashlar(block,[[s*1.78,.412],[s*1.995,.412],[s*1.995,.48],[s*1.78,.607]],-.35,.35,.009,stone);
  }

  function decorate(side){
    const P=(x,y,z)=>V(side*x,y,side*z);
    const cy=.811;
    // Turned recess with stepped rims around an eight-leaf limestone rosette.
    function lathe(batch,profile,steps){
      for(let i=0;i<steps;i++){
        const a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;
        const vertex=([r,z],t)=>P(Math.cos(t)*r,cy+Math.sin(t)*r,z);
        for(let j=1;j<profile.length;j++){
          const u=profile[j-1],v=profile[j],c=u[2];
          batch.quad(vertex(u,a),vertex(v,a),vertex(v,b),vertex(u,b),c);
        }
      }
    }
    lathe(relief,[[0,.243,cool],[.237,.243,cool],[.247,.276,stone],
      [.261,.28,bright],[.28,.255,cool],[.291,.249,cool],[.3,.222]],48);
    lathe(trim,[[.218,.24,ochre],[.222,.266,ochre],[.235,.266,ochre],[.24,.241]],48);
    lathe(trim,[[0,.345,ochre],[.028,.34,ochre],[.047,.323,ochre],[.052,.298,ochre],[.06,.259]],24);
    function leaf(start,end,radius,bow,base,height,tint){
      const a=V(...start),b=V(...end),d=b.clone().sub(a).normalize();
      const n=V(-d.y,d.x);
      const ring=t=>{
        const w=Math.sin(t*Math.PI)**.79, o=a.clone().lerp(b,t).addScaledVector(n,bow*w);
        return [[-1,.08],[-.65,.54],[-.1,.92],[0,.69],[.1,.91],[.65,.53],[1,.08]].map(([k,h])=>{
          const p=o.clone().addScaledVector(n,radius*k*w);
          return P(p.x,p.y,base+height*(w*h+.07*t));
        });
      };
      let prev=ring(0);
      for(let k=1;k<=7;k++){
        const next=ring(k/7);
        for(let i=0;i<6;i++){
          const shade=[.69,.93,.64,.78,1,.74][i];
          const c=mul(tint,shade*(.79+.24*Math.sin(k*.31)));
          relief.quad(prev[i],next[i],next[i+1],prev[i+1],c);
        }
        for(const index of [0,6]){
          const l=prev[index].clone().setZ(side*(base-.009)),r=next[index].clone().setZ(side*(base-.009));
          if(index===0)relief.quad(l,r,next[index],prev[index],cool);
          else relief.quad(prev[index],next[index],r,l,cool);
        }
        prev=next;
      }
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      leaf([.031*Math.cos(a),cy+.031*Math.sin(a)],[.216*Math.cos(a),cy+.216*Math.sin(a)],
        .048,.006,.242,.077,bright);
    }
    for(const sign of [-1,1]){
      const branch=[[.236,.501],[.326,.555],[.42,.594],[.554,.618],[.68,.622],[.84,.607],[.98,.58],[1.136,.55],[1.369,.512]];
      const flip=([x,y])=>[sign*x,y];
      for(let i=1;i<branch.length;i++){
        const [x,y]=flip(branch[i-1]),[u,v]=flip(branch[i]);
        const w=.014-i*.00075;
        const profile=[[x-.003,y-w],[u+.003,v-w],[u+.003,v+w],[x-.003,y+w]];
        ashlar(relief,profile,side>0?.22:-.261,side>0?.261:-.22,.003,stone);
      }
      const leaves=[
        [[.322,.559],[.365,1.025],.061,-.054],
        [[.427,.593],[.666,.933],.069,-.015],
        [[.589,.613],[.91,.822],.061,.011],
        [[.768,.614],[1.143,.69],.046,.017],
        [[.983,.587],[1.355,.57],.032,.013],
        [[.354,.563],[.678,.502],.046,-.012],
        [[.601,.619],[.931,.493],.049,-.011],
        [[.81,.609],[1.164,.503],.032,-.018],
        [[1.122,.549],[1.504,.498],.023,.012],
      ];
      for(const [a,b,w,bow] of leaves)leaf(flip(a),flip(b),w,bow*sign,.226,.052,stone);
    }
    // Hairline spalls broaden into small chips at a few of the bed joints.
    function fissure(path,z,width,tint){
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i];
        const edge=V(y-v,u-x).normalize().multiplyScalar(width);
        const w0=(path.length-i)/path.length,w1=w0-1/path.length;
        const a=P(x-edge.x*w0,y-edge.y*w0,z),b=P(u-edge.x*w1,v-edge.y*w1,z);
        const c=P(u+edge.x*w1,v+edge.y*w1,z),d=P(x+edge.x*w0,y+edge.y*w0,z);
        field.quad(a,b,c,d,tint);
      }
    }
    fissure([[-1.418,.373],[-1.436,.354],[-1.429,.346],[-1.463,.318]],.392,.012,cool);
    fissure([[1.421,.377],[1.416,.368],[1.398,.364],[1.386,.341],[1.341,.318]],.392,.013,cool);
    fissure([[1.401,.364],[1.377,.367],[1.335,.35]],.392,.006,cool);
    fissure([[-1.57,.81],[-1.586,.786],[-1.609,.783],[-1.628,.748],[-1.674,.72]],.398,.015,cool);
    fissure([[-1.605,.782],[-1.586,.769],[-1.583,.753]],.398,.005,cool);
    fissure([[.61,1.344],[.61,1.313],[.601,1.301],[.617,1.267],[.61,1.26]],.398,.008,cool);
    fissure([[-.817,.904],[-.798,.831],[-.818,.797],[-.795,.758],[-.81,.717]],.228,.008,shadow);
    fissure([[1.12,.735],[1.098,.691],[1.121,.658],[1.051,.606]],.228,.007,shadow);
    fissure([[-.813,.799],[-.857,.789],[-.876,.797]],.228,.005,shadow);
  }
  decorate(1);decorate(-1);
  block.finish();field.finish();trim.finish();relief.finish();
  return group;
}
