import * as THREE from 'three';

// 바닥 가시 함정. A 2 m square four-way floor mechanism, four units to a 4 × 4 m bay.
// y=0 at the underside, with a shallow raised tread and the teeth fully deployed.
export const view=[.62,.84,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='바닥 가시 함정';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(base,m=1)=>new THREE.Color(base).multiplyScalar(m);
  let seed=1157;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const TAU=Math.PI*2;
  const forge=()=>({p:[],n:[],c:[],uv:[]});
  const cast=forge(), bronze=forge(), cut=forge(), enamel=forge();
  function tri(B,p,q,r,a,b=a,c=a) {
    const n=q.clone().sub(p).cross(r.clone().sub(p)).normalize();
    for(const [P,D] of [[p,a],[q,b],[r,c]]) {
      B.p.push(...P.toArray()); B.n.push(...n.toArray()); B.c.push(...D.toArray());
      B.uv.push((Math.abs(n.x)>.77?P.z:P.x)*1.35,(Math.abs(n.y)>.64?P.z:P.y)*1.35);
    }
  }
  function part(B,name,metalness,roughness,map=null) {
    const geom=new THREE.BufferGeometry();
    for(const [prop,data] of [['position',B.p],['normal',B.n],['color',B.c],['uv',B.uv]]) {
      geom.setAttribute(prop,new THREE.Float32BufferAttribute(data,prop==='uv'?2:3));
    }
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,metalness,roughness,map});
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=name;
    group.add(mesh);
  }

  // Fine scuffs in the cast surfaces, concentrated in a few groups.
  const g=document.createElement('canvas');
  g.width=g.height=512;
  const ctx=g.getContext('2d');
  ctx.fillStyle='#f3f2f0';ctx.fillRect(0,0,512,512);
  for(let j=0;j<1150;j++){
    const x=rand()*512, y=rand()*512, a=rand()*TAU;
    const l=j<75?rand()*48:j<200?6+rand()*22:1+rand()*3;
    const w=j<75?l*.45:rand()*1.8+.45;
    ctx.fillStyle=rand()<.4?'#5d4034':'#2c2e34';
    ctx.globalAlpha=j<75?.046:.06+rand()*.22;
    ctx.save();
    ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-l,0);ctx.lineTo(-.3*l,-w);ctx.lineTo(.14*l,-.33*w);ctx.lineTo(l,-.2*w);
    ctx.lineTo(.3*l,.67*w);ctx.lineTo(-.67*l,.72*w);ctx.fill();ctx.restore();
  }
  const patina=new THREE.CanvasTexture(g);
  patina.colorSpace=THREE.SRGBColorSpace;
  patina.wrapS=patina.wrapT=THREE.RepeatWrapping;
  patina.anisotropy=4;

  // Profiles are wound towards +Y. A profile can turn back inside to form a socket.
  function ring(x,z,r,n=12,phi=0) {
    return Array.from({length:n},(_,i)=>{
      const a=phi+i*TAU/n;
      return [x+r*Math.sin(a),z+r*Math.cos(a)];
    });
  }
  function rect(w,d,b) {
    return [[b-w,d],[w-b,d],[w,d-b],[w,b-d],[w-b,-d],[b-w,-d],[-w,b-d],[-w,d-b]];
  }
  function turned(list,x,z,rot) {
    const co=Math.cos(rot),si=Math.sin(rot);
    return list.map(([u,v])=>[x+u*co+v*si,z-u*si+v*co]);
  }
  function loft(bin,rows,cap=true) {
    let last;
    for(let row=0;row<rows.length;row++) {
      const [y,shape,colour,variation=0]=rows[row];
      const pts=shape.map(([x,z],j)=>{
        const col=Array.isArray(colour)?colour[j]:colour;
        const k=1+variation*(rand()-.5);
        return [V(x,y,z),C(col,k)];
      });
      const n=pts.length;
      if(last)for(let i=0;i<n;i++){
        const j=(i+1)%n,[a,f]=last[i],[b,g]=last[j],[c,h]=pts[j],[d,k]=pts[i];
        tri(bin,a,b,c,f,g,h);
        tri(bin,a,c,d,f,h,k);
      }
      if(cap&&(row===0||row===rows.length-1)){
        const mid=pts.reduce((a,[p])=>a.add(p),V(0,0,0)).multiplyScalar(1/n);
        for(let k=0;k<n;k++){
          const i=row===0?(k+1)%n:k, j=row===0?k:(k+1)%n;
          tri(bin,mid,pts[i][0],pts[j][0],pts[0][1],pts[i][1],pts[j][1]);
        }
      }
      last=pts;
    }
  }
  function cylinder(b,x,z,n,rows,phi=0,cap=true) {
    loft(b,rows.map(([y,r,c,k])=>[y,ring(x,z,r,n,phi),c,k]),cap);
  }
  function slab(b,x,z,rot,w,d,ch,rows) {
    loft(b,rows.map(([y,inset,c,k])=>[y,turned(rect(w-inset,d-inset,ch-inset*.35),x,z,rot),c,k]));
  }
  function bolt(x,z,y,r) {
    const a=rand()*.7;
    cylinder(cast,x,z,10,[[y-.005,r*1.35,'#242329'],[y+.005,r*1.25,'#37343a']]);
    cylinder(bronze,x,z,6,[[y+.004,r,'#73402b'],[y+r*.45,r,'#b87741'],[y+r*.65,r*.83,'#eab669',.3]],a);
  }

  slab(cast,0,0,0,1,1,.092,[
    [0,.014,'#282632'],[.016,0,'#5c4b43'],[.047,0,'#634938'],[.059,.012,'#9a7455'],
    [.069,.014,'#34353a'],[.084,.028,'#222733']
  ]);
  // Perimeter ramps, inlaid with a faded ochre bar pointing towards the teeth.
  for(let s=0;s<4;s++) {
    const a=s*TAU/4;
    const T=(x,z)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)];
    const at=T;
    slab(cast,...at(0,.877),a,.752,.115,.035,[
      [.055,0,'#392f31'],[.095,0,'#534847'],[.127,.012,'#877963'],[.132,.024,'#625b54',.17]
    ]);
    slab(bronze,...at(0,.965),a,.686,.009,.006,[
      [.116,0,'#7a4229'],[.131,0,'#bb804a'],[.136,.002,'#e1ae70']
    ]);
    slab(cast,...at(0,.867),a,.535,.069,.033,[
      [.129,0,'#302b33'],[.139,.004,'#322b2d']
    ]);
    slab(enamel,...at(0,.867),a,.509,.057,.029,[
      [.135,0,'#632824'],[.142,.005,'#9a3422'],[.145,.009,'#c9532b']
    ]);
    for(const sign of [-1,1]){
      // Three small brass wedges let into each end of the painted stripe.
      for(let j=0;j<3;j++) {
        const u=sign*(.199+j*.095);
        const P=(x,z,y)=>{const [X,Z]=at(u+x,.868+z);return V(X,y,Z)};
        const A=P(-.025-.023*sign,-.044,.146),B=P(.017-.023*sign,-.044,.146);
        const D=P(-.025+.023*sign,.044,.146),E=P(.017+.023*sign,.044,.146);
        const ink=C('#573831');
        tri(enamel,D,E,B,ink);tri(enamel,D,B,A,ink);
      }
      bolt(...at(sign*.627,.868),.132,.028);
    }
    // Punch-mark on the centre of each rail.
    const badge=[[0,-.049],[-.079,.038],[0,.009],[.079,.038]];
    const vv=badge.map(([x,z])=>{const [X,Z]=T(x,.868+z);return V(X,.147,Z)});
    tri(bronze,vv[0],vv[1],vv[2],C('#ffd689'),C('#d79649'),C('#d79649'));
    tri(bronze,vv[0],vv[2],vv[3],C('#ffdb8f'),C('#ffe1a1'),C('#de9245'));
    const corner=at(.869,.869);
    slab(bronze,...corner,a,.128,.128,.054,[
      [.052,.006,'#513529'],[.065,0,'#7d4b33'],[.128,0,'#a26b43'],
      [.146,.013,'#e5aa63'],[.148,.02,'#a57249',.14]
    ]);
    cylinder(cast,...corner,8,[[.146,.087,'#473b34'],[.157,.083,'#65544b'],[.162,.076,'#35343a']],Math.PI/8);
    bolt(...corner,.162,.043);
  }

  // A ridge, two bevels and a dark fuller on each of four sides of a point.
  function spike(x,z,height,phase) {
    const y0=.214;
    const rows=[];
    const key=[
      [0,.091,'#51403a','#5d524a','#877459'],
      [.116,.098,'#4a312a','#644f42','#bd935e'],
      [.173,.153,'#343844','#586874','#dce3df'],
      [.25,.147,'#374457','#80929e','#e0e3df'],
      [.64,.067,'#243545','#94aebb','#f8ffff'],
      [.88,.021,'#8197a5','#c1d2dc','#fffffc'],
      [1,.001,'#e5e9e6','#f0eee3','#fcf5da']
    ];
    for(const [t,r,dark,face,edge] of key) {
      const outline=[],colors=[];
      for(let side=0;side<4;side++) {
        const pts=[[0,1],[.095,.82],[.334,.608],[.5,t<.8?.392:.46],[.608,.334],[.82,.095]];
        outline.push(...turned(pts.map(([a,b])=>[a*r,b*r]),x,z,phase+side*TAU/4));
        colors.push(edge,face,face,dark,face,face);
      }
      rows.push([y0+t*height,outline,colors,.06]);
    }
    loft(cut,rows);
    // Hammered, heat-darkened ferrule above the guide.
    cylinder(bronze,x,z,12,[
      [.198,.107,'#633927'],[.239,.107,'#864b2b'],[.251,.115,'#c28249'],
      [.272,.115,'#aa6f39'],[.281,.105,'#e6b769']
    ],phase);
  }
  const heights=[[.61,.793,.625],[.79,.974,.74],[.56,.745,.68]];
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
    const x=i*.5,z=j*.5;
    const grey=['#3e5053','#475759','#415458','#4c595b'][Math.floor(rand()*4)];
    const tile=(w,ch)=>turned(rect(w,w,ch),x,z,0);
    const socket=r=>ring(x,z,r,8,-Math.PI/8);
    loft(cast,[
      [.079,tile(.246,.031),'#343339'],
      [.121,tile(.246,.031),'#4e5352'],
      [.136,tile(.235,.029),'#83908a',.16],
      [.136,tile(.225,.028),grey,.16],
      [.136,socket(.198),grey,.13],
      [.129,socket(.191),'#242b32'],
      [.086,socket(.191),'#221f25']
    ],false);
    cylinder(bronze,x,z,12,[
      [.089,.186,'#47322a'],[.143,.186,'#7f4d31'],[.157,.174,'#d89852'],
      [.157,.148,'#a06c3d',.17],[.148,.137,'#774a32'],[.092,.137,'#382626']
    ],Math.PI/12,false);
    cylinder(cast,x,z,12,[
      [.09,.131,'#151e28'],[.179,.131,'#474849'],[.195,.12,'#7e8077'],
      [.2,.112,'#44494c'],[.206,.111,'#33343b']
    ]);
    spike(x,z,heights[j+1][i+1],(rand()-.5)*.2-.11);
  }
  for(const i of [-.25,.25]) for(const j of [-.25,.25]) {
    slab(cast,i,j,Math.PI/4,.059,.059,.014,[[.084,0,'#473a36'],[.143,.003,'#566162'],[.149,.009,'#726b61']]);
    bolt(i,j,.149,.024);
  }
  part(cast,'Pitted blued iron',.52,.57,patina);
  part(bronze,'Burnished bronze fasteners and guides',.65,.4,patina);
  part(cut,'Bright tempered steel with fullered facets',.68,.274);
  part(enamel,'Weathered vermilion enamel',.24,.59,patina);
  return group;
}
