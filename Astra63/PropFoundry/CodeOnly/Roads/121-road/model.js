import * as THREE from 'three';

// 돌길 직선 — 4 x 4 m. Road follows X, kerbs included in the 3 m carriageway.
// The crown reaches y=0. Set centres 4 m apart. Cut stones wrap across ±X.
export const view = [0.46, 1.18, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '돌길 직선';
  let seed = 73733;
  const rnd = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const between = (a,b) => a + rnd()*(b-a);
  const pick = a => a[Math.floor(rnd()*a.length)];
  const col = (s,f=1) => (s.isColor ? s.clone() : new THREE.Color(s)).multiplyScalar(f);
  const earth = [], sett = [], leaf = [], gravel = [];
  const pt = (x,y,z,c) => [x,y,z,c];
  function emit(bucket,a,b,c) { bucket.push(a,b,c); }
  function quad(bucket,a,b,c,d) { emit(bucket,a,b,c); emit(bucket,a,c,d); }

  // Split the actual facets, including colour interpolation, at the module cuts.
  function wrap(src,x,z){
    if (x>-.99 && x<1) {for (const v of src)sett.push(v); return;}
    const dir = x<0 ? -1 : 1;
    for(let i=0;i<src.length;i+=3){
      const tri=src.slice(i,i+3);
      const near=[], far=[], cut=[];
      for(let j=0;j<3;j++){
        const a=tri[j], b=tri[(j+1)%3], inA=a[0]*dir<2;
        (inA ? near : far).push(a);
        if(inA !== (b[0]*dir<2)){
          const t=(2*dir-a[0])/(b[0]-a[0]);
          const v=pt(dir*2,a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),col(a[3]).lerp(b[3],t));
          cut.push(v); near.push(v); far.push(v);
        }
      }
      for(let k=2;k<near.length;k++)emit(sett,near[0],near[k-1],near[k]);
      const shift=a=>pt(a[0]-dir*4,a[1],a[2],a[3]);
      for(let k=2;k<far.length;k++)emit(sett,shift(far[0]),shift(far[k-1]),shift(far[k]));
      if(cut.length===2 && i<src.shell){
        let [a,b]=cut;
        const m=pt(dir*2,-.046,z,col(a[3],.63));
        if(((a[1]-m[1])*(b[2]-z)-(b[1]-m[1])*(a[2]-z))*dir<0)[a,b]=[b,a];
        emit(sett,m,a,b); emit(sett,shift(m),shift(b),shift(a));
      }
    }
  }
  const bed = new THREE.Color('#655548');
  const baseY = -.078;
  const bottom = -.216;
  const dirt = [0x866444,0x947055,0xa28259,0xb19162,0x998362];
  const grass = [0x74913e,0x648037,0x6b8236,0x788c47];
  // Periodic verge profile, identical outer edges and end sections.
  function terrain(x,d){
    return -.078 + .021*Math.sin(Math.PI*d)*(.8+.28*Math.sin(Math.PI*x*1.5+3*d));
  }
  const grid = [];
  for(let s of [-1,1]){
    const rows=[];
    for(let i=0;i<=28;i++){
      const x=i/7-2, row=[];
      for(let j=0;j<=7;j++){
        const d=j/7;
        const moss = THREE.MathUtils.clamp(d*1.88-.18+.36*Math.sin(Math.PI*x*1.5+s+d*6)+.19*Math.cos(3.14*x*3),0,1);
        const c=j===7 ? col(0x838e4d) : col(pick(dirt)).lerp(col(pick(grass)),moss);
        row.push(pt(x,terrain(x,d),s*(1.45+d*.55),i===28 ? rows[0][j][3]: c));
      }
      rows.push(row);
    }
    for(let i=0;i<28;i++){
      for(let j=0;j<7;j++){
        let q=[rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]];
        if(s<0)q.reverse();
        quad(earth,...q);
      }
    }
    grid.push(rows);
  }
  const p=(x,z,y=baseY)=>pt(x,y,z,bed);
  quad(earth,p(-2,-1.45),p(-2,1.45),p(2,1.45),p(2,-1.45));
  const edge = [
    ...grid[0].map(r=>r[7]),
    ...grid[0][28].slice(0,7).reverse(),
    ...grid[1][28].slice(0,7),
    ...grid[1].map(r=>r[7]).reverse(),
    ...grid[1][0].slice(0,7).reverse(),
    ...grid[0][0].slice(0,7)
  ];
  for(let i=0;i<edge.length;i++){
    const a=edge[i], b=edge[(i+1)%edge.length];
    const under=v=>pt(v[0],bottom,v[2],col(0x5d453a));
    const cap=v=>pt(v[0],v[1]-.024,v[2],col(0x806647));
    quad(earth,a,b,cap(b),cap(a));
    quad(earth,cap(a),cap(b),under(b),under(a));
  }
  quad(earth,p(-2,-2,bottom),p(2,-2,bottom),p(2,2,bottom),p(-2,2,bottom));
  // Alternating broad and narrow paving courses, dressed on all four edges.
  const palette = [0x999d9c,0xa7a9a6,0x999b99,0x9d9c94,0xb4afa1,0x989e9e,0x8b969b,0xa9a298,0x9e9e93];
  const kerb = [0xc2ae8e,0xbfaf95,0xb3a48e,0xb5aa97,0xaea18c];
  function block(x,z,w,d,isEdge,highest){
    const src=[], ring=[];
    const c=col(pick(isEdge?kerb:palette),between(.72,.92));
    const y=highest ? 0 : isEdge?between(-.005,-.0008):between(-.014,-.003);
    const bevel=between(.015,.026);
    const guide=[[-1,-1],[-1,1],[1,1],[1,-1]];
    for(let i=0;i<4;i++){
      const [u,v]=guide[i], [pu,pv]=guide[(i+3)%4], [nu,nv]=guide[(i+1)%4];
      const a=between(.027,.072), b=between(.027,.068);
      const corner=(fx,fz,r=1)=>ring.push([u*w*.5+fx,v*d*.5+fz,r]);
      corner((pu-u)*a*.5,(pv-v)*a*.5);
      if(rnd()<.55)corner((pu-u)*a*.11+(nu-u)*b*.11,(pv-v)*a*.11+(nv-v)*b*.11);
      corner((nu-u)*b*.5,(nv-v)*b*.5);
      const k=between(.27,.7);
      const mx=(nu-u)*k*w*.5, mz=(nv-v)*k*d*.5;
      const jx=nu===u?-u*between(-.003,.008):0, jz=nv===v?-v*between(-.003,.008):0;
      if(rnd()<.22){
        corner(mx-(nu-u)*.014+jx,mz-(nv-v)*.014+jz);
        corner(mx+jx,mz+jz,between(1.42,2.22));
        corner(mx+(nu-u)*.012+jx,mz+(nv-v)*.012+jz);
      } else corner(mx+jx,mz+jz);
    }
    const bottomRing=[], hip=[], rim=[], crown=[];
    for(const [u,v,r] of ring){
      const dx = 2*u/w, dz=2*v/d;
      const b=bevel*r;
      const tint=between(.962,1.041)+dx*.025-dz*.035;
      const q=(inset,h,t)=>pt(x+u-inset*dx,h,z+v-inset*dz,col(c,t));
      bottomRing.push(q(.006,-.095,.32));
      hip.push(q(0,y-b*.99-between(.007,.015),.60*tint));
      rim.push(q(.006,y-b*.53,1.00*tint));
      crown.push(q(b,y,1.092*tint));
    }
    const center=pt(x+w*between(-.16,.16),y,z+d*between(-.14,.14),col(c,.91));
    for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      for(const [lo,hi] of [[bottomRing,hip],[hip,rim],[rim,crown]])quad(src,lo[j],lo[k],hi[k],hi[j]);
      emit(src,crown[j],crown[k],center);
      emit(src,bottomRing[k],bottomRing[j],pt(x,-.095,z,col(c,.35)));
    }
    src.shell=src.length;
    // Shallow mineral streaks and a few worn pits, kept below the crown datum.
    if(!highest){
      const mark=(u,v,rad,slope,lightness)=>{
        let prev, start;
        const f=between(.15,.48);
        for(let j=0;j<6;j++){
          const t=-Math.PI*j/3;
          const du=Math.cos(t)*rad*between(.75,1.17);
          const dv=Math.sin(t)*rad*f;
          const a=pt(x+u+du,y+.00048,z+v+dv+slope*du,col(c,lightness+(j%3)*.04));
          if(j===0)start=a;
          if(j>=2)emit(src,start,prev,a);
          prev=a;
        }
      };
      const v=between(-.17,.17)*d, u=between(-.18,.18)*w;
      if(rnd()<.68)mark(u,v,Math.min(w,d)*between(.10,.18),between(-.4,.4),between(.91,1));
      if(rnd()<.58)mark(-u,-v,.013+between(0,.014),-.32,.70);
      if(!isEdge && v>.036 && u<0) {
        const line=[[-.26,.37,.003],[-.125,.18,.007],[-.15,.131,.004],[.023,-.082,.0006]];
        const lip=col(c,.56);
        const scratch=([a,b,r],s)=>pt(x+w*a+s*r,y+.00068,z+b*d,lip);
        for(let k=0;k<3;k++){
          const a=line[k], b=line[k+1];
          quad(src,scratch(a,-1),scratch(a,1),scratch(b,1),scratch(b,-1));
        }
      }
    }
    wrap(src,x,z);
  }
  const zz=[-1.5,-1.235,-.84,-.455,-.045,.38,.82,1.235,1.5];
  const counts=[10,7,8,7,6,7,7,10];
  for(let i=0;i<counts.length;i++){
    const n=counts[i], isEdge=i===0||i===7;
    const offset=i%2===0 ? .131 : .414;
    let prev=-2-offset;
    for(let j=0;j<n;j++){
      const end = j===n-1 ? 2-offset : -2-offset+(j+1)*4/n+between(-.081,.081);
      let mid=(prev+end)*.5;
      if(mid< -2) mid+=4;
      block(mid,(zz[i]+zz[i+1])*.5,end-prev-.013,zz[i+1]-zz[i]-.013,isEdge,i===7&&j===4);
      prev=end;
    }
  }
  // Hand-sized loose chips half sunk into the verge.
  for(let s of [-1,1]){
    for(let i=0;i<53;i++){
      const x=between(-1.90,1.90), d=between(.13,.84), z=s*(1.45+d*.55);
      const cy=terrain(x,d)-.009, r=between(.014,.056);
      const c=col(pick([0x968264,0xc6ac84,0xa69c88,0xb4ada0,0x7d715d]));
      const base=[],top=[];
      for(let j=0;j<6;j++){
        const a=-Math.PI*j/3, dx=Math.cos(a)*r*between(.85,1.45),dz=Math.sin(a)*r*.74;
        base.push(pt(x+dx,cy,z+dz,col(c,.60)));
        top.push(pt(x+dx*.67,cy+.54*r,z+dz*.67,col(c,between(.94,1.09))));
      }
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        quad(gravel,base[j],base[k],top[k],top[j]);
        emit(gravel,top[j],top[k],pt(x,cy+.71*r,z,c));
      }
    }
    // Folded lance leaves clustered on the turf and into chinks along the kerb.
    for(let i=0;i<46;i++){
      const x=between(-1.86,1.86),d=between(.19,.77),z=s*(1.45+d*.55);
      const cy=terrain(x,d)-.004;
      const color=pick([0x879540,0x758331,0x93a54a,0x8a963f,0x88933d]);
      const count=3+Math.floor(rnd()*5);
      for(let j=0;j<count;j++){
        const a=(j+rnd())*6.28/count, dx=Math.cos(a), dz=Math.sin(a);
        const l=between(.043,.114), h=between(.022,.056), w=between(.009,.022);
        const c=col(color,between(.80,1.08));
        const v=(r,o,b,t)=>pt(x+dx*r*w-dz*o*w,cy+b*h,z+dz*r*w+dx*o*w,col(c,t));
        const foot=v(.1,0,0,.41), left=v(l*.48/w,-1,.65,.83), right=v(l*.48/w,1,.65,.95);
        const ridge=v(l*.46/w,0,.83,1.09), tip=v(l/w,0,1,1.46);
        emit(leaf,foot,left,ridge);emit(leaf,foot,ridge,right);
        emit(leaf,left,tip,ridge);emit(leaf,ridge,tip,right);
      }
    }
  }
  function finish(src,name,two=false) {
    const geo=new THREE.BufferGeometry(), positions=[], colors=[], uv=[];
    for(const [x,y,z,c] of src){positions.push(x,y,z);colors.push(c.r,c.g,c.b);uv.push((x+2+y*.23)/4,(2-z+y*.16)/4);}
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.90,side:two?THREE.DoubleSide:THREE.FrontSide});
    m.name=name;
    const mesh=new THREE.Mesh(geo,m);mesh.name=name;group.add(mesh);
  }
  finish(earth,'Ochre clay and mossy turf');
  finish(sett,'Hand dressed granite and sandstone kerbs');
  finish(gravel,'Loose stone chips');
  finish(leaf,'Meadow grass',true);
  return group;
}
