import * as THREE from 'three';

// 성벽 화살구 • 4 × 4 × 1 m. Butt ends at x = ±2, top walk at y = 4.
// The cross loop faces +Z. Its cheeks open out into a firing recess at the back.
export const view = [.275,.207,1];

const rect = (l,b,r,t) => [[l,b],[r,b],[r,t],[l,t]];
const mix = (a,b,k) => a.map((x,i)=>x+(b[i]-x)*k);
function inset(poly,w) {
  return poly.map(([x,y],i)=>{
    const n = j => {
      const [a,b] = poly[(j+poly.length)%poly.length],
        [c,d] = poly[(j+1)%poly.length], s = Math.hypot(c-a,d-b);
      return [(b-d)/s,(c-a)/s];
    };
    const [u,v]=n(i-1),[p,q]=n(i), s=w/(1+u*p+v*q);
    return [x+(u+p)*s,y+(v+q)*s];
  });
}

function cutTape(noise) {
  const c=document.createElement('canvas'); c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#eeeae5';g.fillRect(0,0,512,512);
  // Thin beds of shell limestone with brushy tonal breaks and tiny inclusions.
  for(let i=0;i<930;i++){
    let x=noise()*512,y=noise()*512;
    const r=i<100? noise()*78+17 : i<280 ? noise()*17+3 : noise()*2.3+.4;
    g.fillStyle=i%4 ? 'rgba(126,119,103,'+(i<280?.035:.16)+')' : 'rgba(255,255,248,.42)';
    g.beginPath();
    for(let j=0;j<7;j++){
      const a=j*2*Math.PI/7, h=r*(.7+noise()*.36),dy=h*Math.sin(a);
      g.lineTo(x+Math.cos(a)*h*1.55+dy*.38,y+dy*(i<280?.45:.76)-Math.cos(a)*h*.13);
    }
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

export function createProp(){
  let state=6627;
  function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const root=new THREE.Group();
  const pos=[],colors=[],uv=[],idx=[];
  const pale=['#cdbfa2','#cabc9f','#baae98','#beb19a','#cbbc9d'];
  const lime=['#b0aa9b','#a19c8d','#b7b1a0','#ada995','#aca595','#bfb6a6','#aaa596','#b2ada3'];
  const base=['#868677','#989682','#9e9889','#a49b85','#989487'];
  function patch(vs,vals,c,off){
    const first=pos.length/3;
    const [a,b,d]=vs.map(x=>new THREE.Vector3(...x));
    const n=b.sub(a).cross(d.sub(a)),side=Math.abs(n.z)<Math.hypot(n.x,n.y);
    for (let i=0;i<vs.length;i++){
      const [x,y,z]=vs[i],v=vals[i];
      pos.push(x,y,z);
      const damp=Math.max(0,Math.min(1,(.71+.27*Math.sin(x*5.3)-y)*1.29));
      colors.push(v*c.r*(1-damp*.28),v*c.g*(1-damp*.145),v*c.b*(1-damp*.32));
      uv.push((side&&Math.abs(n.x)>Math.abs(n.y)?z:x)*.714+off,(side&&Math.abs(n.y)>Math.abs(n.x)?z:y)*.72+off);
    }
    if(vs.length===4)idx.push(first,first+1,first+2,first,first+2,first+3);
    else idx.push(first,first+1,first+2);
  }
  // Short fractures run inward from a broken edge. Catch the light on one lip.
  const fissure=(path,depth,ink)=>{
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1], [a,b]=path[i],w=.007*(1-i/path.length)+.0016;
      for(const k of [1,-1]){
        const side=k>0?1:0;
        patch([[x-w*side,y,depth],[x+w*(1-side),y,depth],
               [a+w*(1-side)*.74,b,depth],[a-w*side*.74,b,depth]],
          k>0?[.38,.34,.48,.45]:[1.32,1.32,1.18,1.18],ink,0);
      }
    }
  };
  let count=0;
  // Carve the arrises before triangulation, leaving occasional broad spalls.
  function block(poly, z0=-.459-rnd()*.030,z1=.444+rnd()*.037,palette=lime,width=.038,rear=poly,sharp=false){
    const tint=new THREE.Color(palette[Math.floor(rnd()*palette.length)]), offset=rnd()*17;
    const rules=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(l>.305&&!sharp){
        const t=.29+.38*rnd(), chip=rnd()<.36;
        if(chip)rules.push([i,t-.073,0]);
        rules.push([i,t,chip?.008+rnd()*.015:rnd()*.006]);
        if(chip)rules.push([i,t+.073,0]);
      }
      rules.push([i,1,rnd()*.0035]);
    }
    const loop=(shape,z,w,front)=>{
      const P=inset(shape,w);
      return rules.map(([i,t,k])=>{
        const a=P[i],b=P[(i+1)%P.length],p=mix(a,b,t);
        const l=Math.hypot(b[1]-a[1],b[0]-a[0]);
        const amount=k*(front?1:.32);
        const x=p[0]+(a[1]-b[1])*amount/l,y=p[1]+(b[0]-a[0])*amount/l;
        return [x,y,z];
      });
    };
    const gap=.0055, w=width*(.77+rnd()*.22);
    const rings=[loop(rear,z0,gap+w,true),loop(rear,z0+w*.92,gap,false),
      loop(poly,z1-w*.96,gap,false),loop(poly,z1,gap+w,true)];
    const values=rings.map((ring,h)=>ring.map(([x,y,z])=> (.86+Math.min(y,2.3)*.05+rnd()*.07)*(h===1||h===2?.84:1)));
    for(let h=0;h<3;h++){
      const R=rings[h],S=rings[h+1],A=values[h],B=values[h+1];
      R.forEach((p,i)=>{
        let j=(i+1)%R.length;
        const k=h===1?.93:1+.17*(p[0]-R[j][0])/Math.hypot(R[j][0]-p[0],R[j][1]-p[1]);
        patch([p,R[j],S[j],S[i]],[A[i]*k,A[j]*k,B[j]*k,B[i]*k],tint,offset);
      });
    }
    for(const h of [0,3]){
      const points=rings[h].map(([x,y])=>new THREE.Vector2(x,y));
      for(let f of THREE.ShapeUtils.triangulateShape(points,[])){
        if(h===0) f=f.reverse();
        patch(f.map(i=>rings[h][i]),f.map(i=>values[h][i]),tint,offset);
      }
    }
    if(poly.length===4 && palette===lime && poly[1][0]-poly[0][0]>.51 && count++%4===1){
      const x=poly[0][0]+(.3+.3*Math.sin(count)*.4)*(poly[1][0]-poly[0][0]),y=poly[0][1]+w+.008,z=z1+.00035;
      const t=.31+Math.sin(count)*.95,h=.69+Math.cos(count)*.32;
      fissure([[x,y],[x+.038*t,y+.055*h],[x+.021*t,y+.083*h],[x+.082*t,y+.134*h],[x+.105*t,y+.194*h]],z,tint);
      if(t>0)fissure([[x+.031*t,y+.066*h],[x+.093*t,y+.081*h],[x+.124*t,y+.108*h]],z,tint);
    }
  }
  const core=['#605e54','#656259'];
  const mortar=(l,b,r,t,z0,z1)=>block(rect(l,b,r,t),z0,z1,core,.012,undefined,true);
  mortar(-1.96,.024,1.96,1,-.414,.403);mortar(-1.96,3.04,1.96,3.973,-.414,.403);
  for(let s of [-1,1]){
    mortar(s<0?-1.96:.855,.99,s<0?-.855:1.96,3.07,-.414,.403);
    mortar(s<0?-1:.546,1,s<0?-.546:1,3.065,.16,.41);
    mortar(s<0?-.64:.271,2.531,s<0?-.271:.64,3.065,.17,.41);
  }
  // Through-bonded ashlar at the foot, sill course and crown.
  for(const [y,xs] of [[0,[-2,-.94,.08,1.01,2]],[.5,[-2,-1.45,-.746,.746,1.44,2]],[3.5,[-2,-1.17,-.32,.66,1.47,2]]]){
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i],sill=y===.5&&i===3;
      block(rect(a,y===0?-.0055:y,b,y===3.5?4.0055:y+.5),sill?-.5:undefined,sill?.5:undefined,sill?pale:y===0?base:lime,sill?.049:.037);
    }
  }
  const both=(poly,s)=>s===1?poly:poly.map(([x,y])=>[-x,y]).reverse();
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const y=1+i*.5, edge=[.583,.74,.74,.663,.663][i],rear=.806;
      const split=(i%2?1.47:1.24)+rnd()*.13;
      block(both(rect(split,y,2.0055,y+.5),s));
      block(both(rect(edge,y,split,y+.5),s),undefined,undefined,lime,.036,both(rect(rear,y,split,y+.5),s));
      if(i<4){
        // An angled inner reveal, wide enough for an archer's shoulders.
        const inCut=.49;
        block(both(rect(inCut,y,edge,y+.5),s),-.475,.091,lime,.024,both(rect(.695,y,rear,y+.5),s));
      }
    }
    const jamb=(poly,outer)=>block(both(poly,s),.091,.494-rnd()*.008,pale,.023,
      both(poly.map(([x,y])=>[x<outer-.01?x+(y>2.8?.044:.148):x,y>2.8&&x<.1?y+.086:y]),s),true);
    jamb(rect(.105,1,.583,1.5),.583);
    jamb([[.105,1.5],[.74,1.5],[.74,2],[.385,2],[.385,1.926],[.337,1.879],[.105,1.879]],.74);
    jamb([[.385,2],[.74,2],[.74,2.5],[.105,2.5],[.105,2.121],[.337,2.121],[.385,2.074]],.74);
    jamb([[.105,2.5],[.663,2.5],[.663,2.757],[.456,3.166],[.089,2.846],[.105,2.796]],.663);
    const wedge=[[.089,2.846],[.456,3.166],[.238,3.329],[.036,2.891]];
    block(both(wedge,s),.092,.488,pale,.017,both(wedge.map(([x,y],i)=>i===0||i===3?[x+.044,y+.086]:[x,y]),s),true);
    // The spandrel sits a little back from the dress stones.
    block(both([[.238,3.329],[.456,3.166],[.663,2.757],[.663,3.5],[.29,3.5]],s),.095,.454,lime,.023,undefined,true);
  }
  block([[-.036,2.891],[.036,2.891],[.238,3.329],[.29,3.5],[-.29,3.5],[-.238,3.329]],.092,.5,['#d1c2a2'],.02,
    [[-.08,2.977],[.08,2.977],[.238,3.329],[.29,3.5],[-.29,3.5],[-.238,3.329]],true);
  block(rect(-.806,3,.806,3.5),-.49,.085,lime);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,map:cutTape(rnd)});
  mat.name='Bedded limestone · dressed loop and recessed mortar';
  root.add(new THREE.Mesh(g,mat));
  return root;
}
