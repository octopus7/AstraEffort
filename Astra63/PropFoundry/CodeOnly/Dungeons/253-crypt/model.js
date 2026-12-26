import * as THREE from 'three';

// 지하 철창벽. Fixed grille, not a door. Butt the dressed ends at ±2 m.
// 4 m x 3 m x .5 m, floor at y=0, continuous wall axis along X.
export const view=[.34,.19,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='지하 철창벽';
  let seed=883;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const rnd=(a,b)=>a+(b-a)*random();
  const choose=a=>a[Math.floor(random()*a.length)];
  const {PI,sin,cos,abs,hypot}=Math;
  const color=s=>new THREE.Color(s);
  const tint=(c,t)=>c.clone().multiplyScalar(t);
  const layer=(name,roughness,metalness)=>({name,roughness,metalness,p:[],c:[],uv:[]});
  const stone=layer('Damp cut stone, worn arrises',.88,0);
  const joints=layer('Recessed slate mortar',.97,0);
  const iron=layer('Hammered blue-black iron',.52,.63);
  const scale=layer('Umber scale on forged collars',.74,.3);
  const bolts=layer('Burnished bronze rivet heads',.43,.71);
  const pos=([x,y],z,c)=>[x,y,z,c];
  const mix=([x,y],[u,v],t)=>[x+t*(u-x),y+t*(v-y)];
  const dist=([x,y],[u,v])=>hypot(u-x,v-y);
  function face(b,...pts){
    for(const [x,y,z,c] of pts){
      b.p.push(x,y,z);b.c.push(c.r,c.g,c.b);b.uv.push(.5+x/4+z*.06,y/3+z*.09);
    }
  }
  function bridge(b,a,c){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face(b,a[i],a[j],c[j]);face(b,a[i],c[j],c[i]);
    }
  }
  function cap(b,ring,front){
    const pts=ring.map(([x,y])=>new THREE.Vector2(x,y));
    const indices=THREE.ShapeUtils.triangulateShape(pts,[]);
    for(const [a,c,d] of indices){
      if(front) face(b,ring[a],ring[c],ring[d]);
      else face(b,ring[d],ring[c],ring[a]);
    }
  }
  const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
  const mirror=(path,s)=>s>0?path:path.map(([x,y])=>[-x,y]).reverse();
  function shrink(poly,d) {
    const n=poly.length;
    const normals=poly.map((a,i)=>{
      const b=poly[(i+1)%n], L=dist(a,b);
      return [-(b[1]-a[1])/L,(b[0]-a[0])/L];
    });
    return poly.map(([x,y],i)=>{
      const [u,w]=normals[(i+n-1)%n], [r,t]=normals[i], k=d/(1+u*r+w*t);
      return [x+(u+r)*k,y+(w+t)*k];
    });
  }
  function prism(b,path,lo,hi,c,bevel=0){
    const inset=bevel?shrink(path,bevel):path;
    const a=inset.map(p=>pos(p,lo,c)),d=inset.map(p=>pos(p,hi,c));
    cap(b,a,false);cap(b,d,true);
    if(!bevel) bridge(b,a,d);
    else{
      const u=path.map(p=>pos(p,lo+bevel,tint(c,1.17)));
      const v=path.map(p=>pos(p,hi-bevel,tint(c,1.17)));
      bridge(b,a,u);bridge(b,u,v);bridge(b,v,d);
    }
  }
  const masonry=['#726d65','#756f68','#77766d','#6e6962','#6b6d6c'];
  const voussoirs=['#928875','#8e806f','#867f73','#8b8373','#998d79'];
  const mortar=color('#3d3c38');
  function ashlar(path,z,palette=masonry,bevel=.024) {
    // The inner course makes uninterrupted dark beds behind the chipped stone.
    prism(joints,path,-.164,.164,mortar);
    const cut=shrink(path,.006), outline=[];
    for(let i=0;i<cut.length;i++) {
      const p=cut[i],a=cut[(i+cut.length-1)%cut.length],b=cut[(i+1)%cut.length];
      const A=dist(p,a),B=dist(p,b);
      const cosa=((a[0]-p[0])*(b[0]-p[0])+(a[1]-p[1])*(b[1]-p[1]))/(A*B);
      if(cosa<-.89) outline.push(p);
      else{
        const drop=bevel*rnd(.75,1.9);
        outline.push(mix(p,a,Math.min(.235,drop/A)),mix(p,b,Math.min(.235,drop*rnd(.57,1.4)/B)));
      }
      if(B>.26){
        const m=rnd(.29,.69),w=rnd(.026,.069)/B;
        outline.push(mix(p,b,m-w),mix(p,b,m),mix(p,b,m+w));
      }
    }
    const mid=shrink(outline,bevel*.27), inner=shrink(outline,bevel);
    const base=color(choose(palette));
    const ring=(sgn,f)=>{
      const points=outline.map((p,i)=>{
        const [x,y]=p;
        const damp=Math.max(0,1-y/.78);
        const col=base.clone().lerp(color('#3c453d'),.76*damp);
        const factor=rnd(.853,1.082)*(1-.2*damp+.07*sin(x*13+y*9+sgn));
        const scale=f===2?rnd(.78,1.48):1;
        const xy=f===0?p:f===1?mid[i]:mix(p,inner[i],scale);
        const depth=f===0?z-bevel*rnd(1.03,1.71):f===1?z-bevel*rnd(.19,.49):z;
        return pos(xy,sgn*depth,tint(col,factor*[.71,1.06,1.012][f]));
      });
      return points;
    };
    const rings=[ring(-1,2),ring(-1,1),ring(-1,0),ring(1,0),ring(1,1),ring(1,2)];
    for(let i=1;i<rings.length;i++)bridge(stone,rings[i-1],rings[i]);
    cap(stone,rings[0],false);cap(stone,rings[5],true);
  }

  const spring=1.7, a=1.39, h=.814, A=1.826, H=1.255;
  const arc=(t,out=false)=>[(out?A:a)*cos(t),spring+(out?H:h)*sin(t)];
  const rise=x=>spring+h*Math.sqrt(Math.max(0,1-(x/a)**2));
  for(const s of [-1,1]){
    const course=(x,b,t,z,pal)=>ashlar(mirror(rect(x,b,2,t),s),z,pal);
    course(1.33,0,.305,.25,voussoirs);
    course(1.39,.305,.7,.224,masonry);
    course(1.39,.7,1.105,.218,masonry);
    course(1.39,1.105,1.51,.221,masonry);
    course(1.315,1.51,1.7,.249,voussoirs);
    // Spandrels are cut to the outside of the arch, split into bonded courses.
    const high=PI*6/13;
    const bounds=[0,Math.asin(.45/H),Math.asin(.881/H),high];
    for(let j=0;j<3;j++){
      const start=bounds[j],end=bounds[j+1];
      const b=arc(start,true)[1],t=j===2?3:arc(end,true)[1];
      const u=j===2?1.17:2;
      const p=[arc(start,true),[u,b],[u,t]];
      if(j===2)p.push([arc(end,true)[0],3]);
      for(let n=5;n>=1;n--) p.push(arc(start+(end-start)*n/5,true));
      ashlar(mirror(p,s),.209,masonry,.017);
      if(j===2) ashlar(mirror(rect(u,b,2,t),s),.214,masonry,.022);
    }
    for(let j=0;j<6;j++){
      const lo=PI*j/13,hi=PI*(j+1)/13;
      const wedge=[arc(lo),arc(lo,true),arc((lo+hi)/2,true),arc(hi,true),arc(hi),arc((lo+hi)/2)];
      ashlar(mirror(wedge,s),rnd(.226,.24),voussoirs,.019);
    }
  }
  const xk=arc(PI*6/13,true)[0], ik=arc(PI*6/13)[0];
  ashlar([[-ik+.015,2.396],[ik-.015,2.396],arc(PI*6/13),[xk,3],[-xk,3],arc(PI*7/13)],.25,['#ac9675'],.021);
  const sill=[-1.33,-.61,.03,.72,1.33];
  for(let i=1;i<sill.length;i++)ashlar(rect(sill[i-1],0,sill[i],.168),.218,masonry,.017);

  // Old settling cracks and their small, brighter broken lips are set into
  // the broad faces of a few jamb stones. No marks extend across a joint.
  function split(z,s,path,width) {
    const shade=color('#45423d'),rim=color('#988c78');
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],w0=width*(path.length-i)/path.length,w1=w0-width/path.length;
      const point=([x,y],w,c)=>[x+w,y,s*(z+.00055),c];
      for(const [m,n,c] of [[-1,0,shade],[0,.58,rim]]){
        const l=point(a,m*w0,c),r=point(a,n*w0,c),u=point(b,m*w1,c),v=point(b,n*w1,c);
        const turn=s*(b[1]-a[1])>0;
        if(turn)face(stone,l,r,u);else face(stone,l,u,r);
        if(i+1<path.length) {
          if(turn)face(stone,r,v,u);else face(stone,r,u,v);
        }
      }
    }
  }
  for(const s of [-1,1]){
    split(.218,s,[[-1.86,1.069],[-1.826,1.019],[-1.838,.991],[-1.777,.96],[-1.766,.902],[-1.701,.841]],.015);
    split(.218,s,[[-1.838,.991],[-1.869,.965],[-1.895,.96]],.009);
    split(.214,s,[[1.375,2.608],[1.419,2.696],[1.407,2.733],[1.468,2.776],[1.509,2.79]],.012);
    split(.224,s,[[1.792,.354],[1.803,.426],[1.834,.442],[1.821,.49],[1.846,.531]],.012);
  }

  // Shafts are forged octagons with square shoulders. Roll the colour around
  // each bar to suggest hammering and concentrate oxide inside the sockets.
  const gunmetal=color('#45505a'), dark=color('#283339'), rust=color('#8c5637');
  const copper=color('#c48d52'),brown=color('#664433'),edge=color('#657179');
  function bar(x,r,profile,b=iron){
    let last;
    for(const [y,k,c] of profile){
      const ring=Array.from({length:8},(_,i)=>{
        const t=-(i+.38+.08*sin(x*6+y*7))*PI/4;
        return [x+k*r*cos(t),y,k*r*sin(t),tint(c,rnd(.88,1.088))];
      });
      if(last)bridge(b,last,ring);
      last=ring;
    }
  }
  function stud(x,y,z,rad,sgn){
    const ring=(t,r,c)=>Array.from({length:8},(_,i)=>{
      const a=i*PI/4+.2;
      return [x+rad*r*cos(a),y+rad*r*sin(a),sgn*(z+t),c];
    });
    const collar=[ring(-.003,1.31,brown),ring(.007,1.26,rust),ring(.01,1,dark)];
    const head=[ring(.009,.92,copper),ring(.021,.78,tint(copper,1.08)),ring(.024,.53,copper)];
    for(const [batch,rings] of [[scale,collar],[bolts,head]]){
      for(let i=1;i<rings.length;i++){
        const pair=[rings[i-1],rings[i]];
        bridge(batch,...(sgn<0?pair.reverse():pair));
      }
      cap(batch,rings[2],sgn>0);
    }
  }
  const strapY=[.56,1.527];
  for(let i=-6;i<=6;i++){
    const x=i*.208,top=rise(x)+.09, r=abs(i)%3===0?.048:.038;
    bar(x,r,[[.128,1.04,rust],[.217,1.02,rust],[rnd(.285,.4),1,gunmetal],
      [.556,1.07,dark],[.632,1,brown],[.77,1,gunmetal],[1.17,rnd(.95,1.02),edge],[1.524,1.06,dark],
      [1.685,1,gunmetal],[top-.13,1,gunmetal],[top,1.08,rust]]);
    for(const y of [.198,...strapY,top-.134]){
      const w=y===.198?.045:.077;
      bar(x,r,[[y-w-.019,.97,dark],[y-w,1.38,rust],[y-w+.014,1.48,brown],[y+w-.013,1.48,brown],
        [y+w,1.38,rust],[y+w+.018,.97,dark]],scale);
    }
  }
  // A curved iron tie is let into the underside of the arch.
  for(let i=0;i<26;i++){
    function rail(j,dh){
      const t=j*PI/26;
      return [(a+.013+dh)*cos(t),spring+(h+.013+dh)*sin(t)];
    }
    prism(iron,[rail(i,-.084),rail(i,0),rail(i+1,0),rail(i+1,-.084)],-.052,.052,gunmetal,.004);
  }
  prism(iron,rect(-1.35,.146,1.35,.198),-.07,.07,dark,.007);
  for(const y of strapY){
    for(const s of [-1,1]){
      function plate(path,z,depth,c,b=.007){
        const h=[s*z,s*(z+depth)];
        prism(iron,path,Math.min(...h),Math.max(...h),c,b);
      }
      plate(rect(-1.49,y-.055,1.49,y+.055),.042,.036,gunmetal);
      for(let i=-6;i<=6;i++){
        const x=.208*i;
        if(i%3===0){
          const d=.082;
          plate([[-d,-.056],[-.036,-.091],[.036,-.091],[d,-.056],[d,.056],[.036,.091],
            [-.036,.091],[-d,.056]].map(([u,v])=>[x+u,y+v]),.066,.029,edge);
          stud(x,y,.095,.034,s);
        } else stud(x,y,.078,.023,s);
      }
    }
  }
  for(const b of [stone,joints,iron,scale,bolts]){
    const geo=new THREE.BufferGeometry();
    for(const [key,src,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]]){
      geo.setAttribute(key,new THREE.Float32BufferAttribute(src,size));
    }
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,vertexColors:true});
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;group.add(mesh);
  }
  return group;
}
