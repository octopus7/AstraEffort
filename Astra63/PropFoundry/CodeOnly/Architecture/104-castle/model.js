import * as THREE from 'three';

// 성벽 부서진 틈 | 4 × 4 × 1 m. Run along X, join at ±2, floor Y=0.
// Broken wall section with chipped headers, two staggered wythes and a low sill.
export const view = [0.39, 0.32, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '성벽 부서진 틈';
  let seed = 40681;
  const r = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const range = (a,b) => a + (b-a)*r();
  const pick = a => a[Math.floor(r()*a.length)];
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const col = c => new THREE.Color(c);
  const tint = (c,k) => c.clone().multiplyScalar(k);
  const mix = (a,b,k) => a.clone().lerp(b,k);
  const stone = [], core = [], seams = [];
  function tri(dest,a,b,c,ca,cb=ca,cc=ca,reverse=false) {
    dest.push(a,ca);
    if(reverse) dest.push(c,cc,b,cb);
    else dest.push(b,cb,c,cc);
  }
  function quad(buf,a,b,c,d,k,j=k,l=k,m=k,rev=false){
    tri(buf,a,b,c,k,j,l,rev);
    tri(buf,c,d,a,l,m,k,rev);
  }
  const palette = [0x928e82,0xaaa594,0x9c998b,0x969184,0xa29c8b,0xb0a894,0xa6a598,0x969387,0xa19884];
  // Inset, warm exposed chips and flint-dark contact shadows are painted per vertex.
  function block(x0,x1,x2,y0,y1,z0,z1,broken=false,side=1,debris=false) {
    const h=y1-y0, w=Math.min(x1,x2)-x0, d=z1-z0;
    const s = Math.min(h,w,d);
    const bevel = s * range(.067,.115);
    const c = col(pick(palette)).multiplyScalar(range(.81,1.05)*(debris?.99:.71+.067*y1));
    const base = col(0x736e5b);
    const stain = col(0x717040);
    const fresh = col(0xcab492);
    const corner=[v(x0,y0),v(x1,y0),v(x2,y1),v(x0,y1)];
    // Cut each corner independently and spall an occasional edge between them.
    const corners=corner.map((p,i)=>{
      const n = broken && (i===1||i===2);
      let a = range(.042,n?.36:.18)*s;
      let b = range(.043,n?.35:.16)*s;
      if(r()<.14) a*=.42;
      return [
        p.clone().addScaledVector(corner[(i+3)%4].clone().sub(p).normalize(),a),
        p.clone().addScaledVector(corner[(i+1)%4].clone().sub(p).normalize(),b)
      ];
    });
    const outline = [];
    for (let i=0;i<4;i++) {
      let [a,b] = corners[i], p = corners[(i+1)%4][0];
      outline.push(a,b);
      if((i===1 && broken) || (r()<.47 && i!==3 && b.distanceTo(p)>.3)){
        const edge=p.clone().sub(b);
        const normal=v(-edge.y,edge.x).normalize();
        const mid=range(.29,.75);
        const kick=s*range(.043,i===1?.18:.081);
        const span=range(.07,.18);
        outline.push(mix(b,p,mid-span),mix(b,p,mid).addScaledVector(normal,kick),
                     mix(b,p,mid+span));
      }
    }
    const n=outline.length, cx=(x0+(x1+x2)*.5)*.5, cy=(y0+y1)*.5;
    function ring(z,face,back) {
      return outline.map((p,i)=>{
        const k = face?range(.65,1.28):0;
        const y = p.y+(cy-p.y)*bevel*2*k/h;
        const x = p.x+(cx-p.x)*bevel*2*k/(.5*(x1+x2)-x0);
        const P = v(side*x, y,z+(face?0:(back?1:-1)*bevel*range(.73,1.29)));
        let C = c.clone().lerp(base,.17*(y1-y)/h);
        if(!debris && y<.6) C.lerp(stain,.2*r());
        C.multiplyScalar((.82+.22*(y-y0)/h)*range(.95,1.06));
        if(broken && (p.x-cx)>.25*w) C.lerp(fresh,range(.13,.31));
        return [P,C];
      });
    }
    const rings = [ring(z0,true,true),ring(z0,false,true),ring(z1,false,false),ring(z1,true,false)];
    for(let j=0;j<3;j++) for(let i=0;i<n;i++){
      const last=(i+1)%n;
      const [a,ca]=rings[j][i],[b,cb]=rings[j][last],
            [e,ce]=rings[j+1][last],[f,cf]=rings[j+1][i];
      const lit = j===1 ? range(.83,.98) : range(1.03,1.19);
      quad(stone,a,b,e,f,tint(ca,lit),tint(cb,lit),tint(ce,lit),tint(cf,lit),side<0);
    }
    for(const back of [true,false]){
      const z=back?z0:z1;
      const points = rings[back?0:3];
      const center=v(side*(cx+range(-.08,.08)*w),cy+range(-.1,.08)*h,z);
      const hue=tint(c,range(1,1.08));
      for(let i=0;i<n;i++){
        const [a,ca]=points[i],[b,cb]=points[(i+1)%n];
        tri(stone,a,b,center,ca,cb,hue,back===(side===1));
      }
      if(debris || z0>-.2 && back || z1<.2&&!back || w<.28) continue;
      // Thin branching impact fissures taper away from the point of failure.
      if((broken && r()<.48) || (!broken && r()<.12)){
        const t = range(.18,.69);
        const pos = (u,k)=>v((x0+(x1+(x2-x1)*k-x0)*u)*side,y0+k*h,z+(back?-.0007:.0007));
        const dir=t>.56?-1:1;
        const a = pos(.94,t);
        const b = pos(range(.61,.81),t+dir*range(.045,.27));
        const f = pos(range(.38,.59),t+dir*range(-.08,.11));
        const e = pos(range(.19,.38),t+dir*range(-.115,.30));
        const g = pos(range(.32,.77),t+dir*range(.28,.39));
        const dark=tint(c,.33), light=tint(c,1.36);
        function cut(A,B,W,Q){
          const dir=v(A.y-B.y,B.x-A.x,0).normalize();
          const u=A.clone().addScaledVector(dir,W),l=B.clone().addScaledVector(dir,Q);
          const t=A.clone().addScaledVector(dir,-.44*W),e=B.clone().addScaledVector(dir,-.44*Q);
          quad(seams,A,B,l,u,dark,dark,dark,dark,back);
          quad(seams,t,e,B,A,light,light,light,light,back);
        }
        cut(a,b,.019,.012);cut(b,f,.012,.009);cut(f,e,.009,.0006);if(r()<.59)cut(b,g,.009,.0005);
      }
    }
  }
  // Ends keep the standard joints and full height. Offset the rear break by up to
  // half a stone, so that light can penetrate deeply into the battered reveals.
  const bank=[
    [[-.14,-.26],[-.22,-.74],[-.64,-.53],[-.57,-.94],[-1.02,-.91],[-1.13,-1.40],[-1.48,-1.36],[-1.56,-1.74]],
    [[-.25,-.39],[-.44,-.54],[-.52,-.76],[-.91,-.72],[-.86,-.96],[-.97,-.74],[-.71,-.88],[-1.02,-1.28]]
  ];
  function bed(s,x0,x1,x2,y0,y1,z0,z1){
    const bottom=[v(s*x0,y0,z0),v(s*x1,y0,z0),v(s*x1,y0,z1),v(s*x0,y0,z1)];
    const top=[v(s*x0,y1,z0),v(s*x2,y1,z0),v(s*x2,y1,z1),v(s*x0,y1,z1)];
    const c=col(0x615a4e), l=col(0x766e60);
    for(let i=0;i<4;i++){
      let j=(i+1)%4;
      quad(core,bottom[i],top[i],top[j],bottom[j],c,l,l,c,s<0);
    }
    quad(core,...bottom,c,c,c,c,s<0);
    quad(core,...top,l,l,l,l,s>0);
  }
  for(const side of [1,-1]){
    const edges=bank[side===1?0:1];
    for (let row=0;row<8;row++){
      const [bottom,top]=edges[row];
      const y=row*.5, y0=y+(row?.009:0),y1=y+(row===7?.50:.491);
      const offset=(row+(side===1?0:1))%2;
      const joint=offset?-.99:-1.47;
      const through=Math.min(bottom,top)-joint>.27;
      if(through) {
        block(-2,joint-.012,joint-.012,y0,y1,-range(.463,.50),range(.463,.50),false,side);
        bed(side,-1.97,joint+.032,joint+.032,y0-.01*(row>0),y1+.009*(row<7),-.403,.403);
      }
      for(const back of [false,true]){
        let x=through?joint+.009:-2;
        const shift=back?range(-.11,.21):0;
        const b=Math.max(bottom+shift,x+.25),t=Math.max(top+(back?range(-.1,.21):0),x+.24);
        const z0=back?-range(.46,.50):.005,z1=back?-.005:range(.47,.5);
        if(Math.min(b,t)-x>1.03){
          const join=x+range(.65,.76);
          block(x,join-.012,join-.012,y0,y1,z0,z1,false,side);
          x=join+.009;
        }
        block(x,b,t,y0,y1,z0,z1,true,side);
        const first=through?joint:-1.97;
        bed(side,first,b-.114,t-.114,y0-(row?.01:0),y1+(row<7?.009:0),z0+.068,z1-.071);
      }
    }
  }
  // Angular fragments on the sill and dislodged chips close to the floor.
  function shard(x,y,z,s,a) {
    const start = stone.length;
    block(-s*.47,s*.52,s*range(.075,.42),0,s*range(.38,.72),-s*.31,s*.31,true,1,true);
    const moved=new Set();
    for(let j=start;j<stone.length;j+=2){
      let p=stone[j];
      if(!moved.has(p)){p.applyAxisAngle(v(0,1,0),a).add(v(x,y,z));moved.add(p)}
    }
  }
  block(-.165,.238,.28,0,.363,.006,.426,true,1,true);
  block(-.185,.22,.31,0,.267,-.405,-.011,true,1,true);
  shard(.053,.354,.128,.299,-.51);
  shard(-.378,.482,.212,.25,.46);
  shard(-.535,.481,.39,.112,.31);
  shard(-.461,.481,.352,.061,1.23);
  shard(.439,.486,.24,.105,.7);
  shard(.573,.486,.31,.065,.3);
  shard(-1.25,2.486,.24,.248,.55);
  shard(-1.094,2.486,.29,.085,.92);
  for (const [buf,name] of [[stone,'Chipped ashlar • warm grey limestone'],[core,'Recessed lime mortar'],[seams,'Flint fissures and bright cut edges']]){
    const pos=[],color=[],uv=[];
    for(let i=0;i<buf.length;i+=2){
      let {x,y,z}=buf[i], {r,g,b}=buf[i+1];
      pos.push(x,y,z);color.push(r,g,b);uv.push(x+z*.59,y+z*.51);
    }
    const g=new THREE.BufferGeometry();
    for (const [key,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92});
    m.name=name;
    const mesh=new THREE.Mesh(g,m);mesh.name=name;root.add(mesh);
  }
  return root;
}
