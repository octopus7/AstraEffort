import * as THREE from 'three';

// 목재 계단 직선. 16 rises of 187.5 mm, 250 mm going.
// Bottom edge at z = 2. Walk towards -Z to meet the 3 m floor at z = -2.
// Two metres wide including the newel caps. Set the origin at floor level.
export const view = [1.14,0.53,1];

export function createProp() {
  const root = new THREE.Group();
  root.name='목재 계단 직선';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const {sin,cos,PI,min,max}=Math;
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  let seed=135533;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+rand()*(b-a);

  // Two hand-painted oak swatches. Each face cuts a different area from
  // the long-grain sheet. The exposed tips use their own growth rings.
  function texture(endGrain) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const n=endGrain?256:1024;
    canvas.width=n;canvas.height=n;
    const g=canvas.getContext('2d');
    g.fillStyle=endGrain?'#dfd3c6':'#e2dbd0';g.fillRect(0,0,n,n);
    g.lineCap='round';
    function stroke(x,y,rx,ry,color,width,angle=0) {
      g.beginPath();
      g.ellipse(x,y,rx,ry,angle,0,2*PI);
      g.strokeStyle=color;g.lineWidth=width;g.stroke();
    }
    if(endGrain) {
      for(let i=1;i<38;i++) {
        const r=6*i+2.1*sin(i);
        stroke(85+0.082*r,145-0.094*r,r*1.19,r*0.856,'rgba(86,49,32,.26)',between(1.1,3.7),0.29);
        stroke(85+0.082*r,142-0.094*r,r*1.19,r*0.856,'rgba(254,238,177,.32)',2,0.29);
      }
      for(let i=0;i<7;i++) {
        const a=between(0,PI*2);
        g.beginPath();g.moveTo(86+cos(a)*65,142+sin(a)*65);
        g.lineTo(89+cos(a)*117,138+sin(a)*117);
        g.lineTo(88+cos(a)*190,144+sin(a)*190);
        g.strokeStyle='rgba(76,46,31,.37)';g.lineWidth=between(1.3,2.6);g.stroke();
      }
    } else {
      const knots=[];
      for(let j=0;j<13;j++)knots.push([between(92,929),42+78*j+between(-14,14),between(8,19)]);
      function grain(x,y) {
        let dy=6*sin(x*0.011+y*0.019)+3*cos(y*0.041-x*0.017)+2*sin(x*0.007+y*0.077);
        for(const [hx,hy,r] of knots) {
          if(Math.abs(y-hy)>6*r||Math.abs(x-hx)>12*r)continue;
          const u=(x-hx)/(3.2*r),w=(y-hy)/(1.6*r);
          dy+=1.84*r*Math.tanh(2*w)*Math.exp(-u*u-w*w);
        }
        return y+dy;
      }
      function streak(x,y,w,h,color) {
        g.beginPath();
        for(let j=0;j<=31;j++) {
          const q=j/31,u=x+w*q;
          g.lineTo(u,grain(u,y)+h*sin(PI*q));
        }
        for(let j=31;j>=0;j--) {
          const q=j/31,u=x+w*q;
          g.lineTo(u,grain(u,y)-0.39*h*sin(PI*q));
        }
        g.closePath(); g.fillStyle=color; g.fill();
      }
      for(let i=0;i<85;i++)streak(-150,rand()*n,1300,between(4,18),
        i%3?'rgba(117,77,48,.099)':'rgba(255,246,224,.32)');
      for(let i=0;i<312;i++) {
        const y=rand()*n,x=between(-195,1020),w=between(39,520);
        streak(x,y,w,between(1.1,3.8),i%4?'rgba(96,56,39,.26)':'rgba(65,32,22,.42)');
        if(i%2)streak(x+6,y+3.8,w*.92,2,'rgba(255,247,200,.52)');
      }
      for(const [x,y,r] of knots) {
        const a=sin(x)*0.072;
        stroke(x,y,2.22*r,r,'rgba(115,66,32,.47)',3.1,a);
        stroke(x-5,y,1.66*r,0.63*r,'rgba(122,60,29,.41)',2.9,a);
        stroke(x-r*0.26,y,1.09*r,0.38*r,'rgba(87,55,39,.59)',r*0.77,a);
        stroke(x,y+1,2.58*r,1.31*r,'rgba(255,229,176,.47)',2,a);
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name=endGrain?'Oak growth rings':'Riven oak long grain';
    tex.anisotropy=4;
    return tex;
  }
  function batch(name,roughness,metalness,map=null) {
    const pos=[],colors=[],normals=[],uv=[];
    function tri(a,b,c) {
      const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
      if(n.lengthSq()<1e-14)return;
      n.normalize();
      for(const f of [a,b,c]) {
        const N=f.n?n.clone().lerp(f.n,0.37).normalize():n;
        pos.push(f.p.x,f.p.y,f.p.z);
        colors.push(f.c.r,f.c.g,f.c.b);
        normals.push(N.x,N.y,N.z);
        uv.push(f.u,f.v);
      }
    }
    function quad(a,b,c,d) {tri(a,b,c);tri(a,c,d);}
    function finish() {
      const geo=new THREE.BufferGeometry();
      for(const [k,data,s] of [['position',pos,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
        geo.setAttribute(k,new THREE.Float32BufferAttribute(data,s));
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map});
      mat.name=name;
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=name;
      root.add(mesh);
    }
    return {tri,quad,finish};
  }
  const oak=batch('Hand planed chestnut oak',0.72,0,texture(false));
  const end=batch('Worn end grain',0.82,0,texture(true));
  const iron=batch('Blue black forged iron',0.43,0.69);
  const vertex=(p,c,u=0,v=0,n=null)=>({p,c,u,v,n});
  // A is the grain direction. B and D give the cross section. Skewed axes
  // cut the inclined pieces plumb at their joints and level at the ground.
  function beam(center,A,B,D,hex,bv=0.012,metal=false,atGround=false) {
    const out=metal?iron:oak, tips=metal?iron:end;
    const L=A.length(),w=B.length()/2,h=D.length()/2;
    const e=min(bv,w*0.39,h*0.39,L*0.21);
    const b=B.clone().normalize(),d=D.clone().normalize();
    const tone=C(hex,between(0.916,1.07));
    const len=min(0.96,0.24+L*0.36);
    const u0=rand()*(1-len);
    const flip=rand()<0.5, rings=[];
    for(let j=0;j<4;j++) {
      const s=[0,e/L,1-e/L,1][j],inset=(j===0||j===3)?e*0.79:0;
      const l=w-inset,q=h-inset,z=e-inset*0.80;
      const poly=[[-l+z,-q],[l-z,-q],[l,-q+z],[l,q-z],[l-z,q],[-l+z,q],[-l,q-z],[-l,-q+z]];
      const section=[];
      for(const [x,y] of poly) {
        const pos=center.clone().addScaledVector(b,x).addScaledVector(d,y);
        const low=atGround?max(-0.5,-pos.y/A.y):-0.5;
        pos.addScaledVector(A,low+(0.5-low)*s);
        if(atGround)pos.y=max(0,pos.y);
        const n=b.clone().multiplyScalar(x/w).addScaledVector(d,y/h).normalize();
        section.push({p:pos,x,y,n,s});
      }
      rings.push(section);
    }
    for(let i=0;i<8;i++) {
      const vSpan=0.027+min(0.33,1.35*(i%4===0?w:i%4===2?h:e));
      const v0=rand()*(1-vSpan);
      const value=between(0.93,1.04)*(i%2?1.18:1);
      const left=(i+1)%8;
      for(let j=0;j<3;j++) {
        function point(k,r) {
          const val=value*(j!==1?1.22:1)*(k===0||k===3?0.9:1);
          const f=rings[k][r],u=u0+len*(flip?1-f.s:f.s);
          const v=v0+(r===left?vSpan:0);
          return vertex(f.p,C(tone,val),u,v,f.n);
        }
        out.quad(point(j,i),point(j,left),point(j+1,left),point(j+1,i));
      }
    }
    for(const j of [0,3]) {
      const ring=rings[j], radius=between(0.31,0.47);
      const pivot=ring.reduce((sum,t)=>sum.add(t.p),V(0,0,0)).multiplyScalar(1/8);
      const off=between(-0.028,0.028);
      const pt=i=>vertex(ring[i].p,C(tone,0.94),0.5+off+radius*ring[i].x/w,0.5+radius*ring[i].y/h);
      for(let i=0;i<8;i++)tips.tri(vertex(pivot,C(tone,0.88),0.5+off,0.5),
        pt(j?i:(i+1)%8),pt(j?(i+1)%8:i));
    }
  }
  const alongX=(x,y,z,L,h,d,c,b,metal=false)=>
    beam(V(x,y,z),V(L,0,0),V(0,h,0),V(0,0,d),c,b,metal);
  const post=(x,z,lo,hi,w,d,c,b,metal=false)=>
    beam(V(x,(lo+hi)*0.5,z),V(0,hi-lo,0),V(0,0,d),V(w,0,0),c,b,metal);
  const rake=z=>0.75*(2-z);
  function rail(x,z0,z1,offset,height,thickness,tone,bevel,ground=false) {
    beam(V(x,rake((z0+z1)/2)+offset,(z0+z1)/2),V(0,(z0-z1)*0.75,z1-z0),
      V(0,height,0),V(thickness,0,0),tone,bevel,false,ground);
  }
  function pin(center,N,r,bolt=false) {
    const right=N.clone().cross(Math.abs(N.y)>0.65?Z:Y).normalize();
    const up=N.clone().cross(right);
    const phase=rand();
    const n=bolt?6:7;
    let prev;
    for(const [scale,lift,tint] of [[1.04,-0.084,0x362d2c],[0.99,0.22,0x474440],
      [0.78,0.50,0x81776a]]) {
      const loop=[];
      for(let k=0;k<n;k++) {
        const a=k*2*PI/n+phase;
        loop.push(vertex(center.clone().addScaledVector(N,r*lift).addScaledVector(right,scale*r*cos(a))
          .addScaledVector(up,scale*r*sin(a)),C(tint),0.5+cos(a)*0.48,0.5+sin(a)*0.48));
      }
      if(prev) for(let i=0;i<n;i++)iron.quad(prev[i],prev[(i+1)%n],loop[(i+1)%n],loop[i]);
      prev=loop;
    }
    for(let i=1;i<n-1;i++)iron.tri(prev[0],prev[i],prev[i+1]);
  }
  const charcoal=0x48413b;
  const handwood=0xb57942;
  const structural=0x75432e;
  const treadcolors=[0xd39855,0xbd8042,0xd39b5c,0xc2824d,0xc49158,0xc4854d,0xb67846];
  for(let j=0;j<16;j++) {
    const front=2-j*0.25, y=(j+1)*0.1875;
    const depth=j===15?0.25:0.326;
    alongX(0,y-0.036,front-depth*0.5,1.676,0.072,depth,treadcolors[(j*3)%7],0.012);
    alongX(0,y-0.127,front-0.067,1.64,0.121,0.039,0x885339,0.0045);
    for(const sign of [-1,1]) {
      for(const t of [0.068,0.195])pin(V(sign*0.721,y,front-t),Y,0.0136);
      pin(V(sign*0.637,y-0.135,front-0.0475),Z,0.0116);
    }
  }
  // Stringers, balustrades, iron shoes and a lower rail over the open stairs.
  for(const side of [-1,1]) {
    const x=side*0.889, axis=V(side,0,0);
    rail(side*0.746,2,-2,-0.222,0.32,0.164,structural,0.014,true);
    rail(x,2,-2,0.022,0.299,0.126,0x85502d,0.0115,true);
    rail(x,1.904,-1.904,0.279,0.107,0.109,0xb07044,0.009);
    rail(x,1.904,-1.904,0.965,0.144,0.104,0x875134,0.012);
    rail(x,1.904,-1.904,1.062,0.073,0.151,0xd69857,0.015);
    for(let i=0;i<2;i++)for(let j=1;j<4;j++) {
      const z=1.88-i*1.88-1.88*j/4,y=rake(z);
      post(x,z,y+0.26,y+0.957,0.068,0.08,0xad7246,0.008);
    }
    for(const [index,z] of [1.88,0,-1.88].entries()) {
      const y=rake(z), base=index===1?y-0.178:0;
      post(x,z,base,y+1.174,0.181,0.181,0xa5693f,0.0142);
      post(x,z,y+1.125,y+1.168,0.195,0.195,charcoal,0.0057,true);
      post(x,z,y+1.169,y+1.241,0.222,0.222,handwood,0.0148);
      post(x,z,y+1.24,y+1.265,0.169,0.169,0xd79c5f,0.008);
      const knee=base+0.02;
      post(x,z,knee,knee+0.111,0.193,0.193,charcoal,0.006,true);
      pin(V(x+side*0.096,knee+0.057,z),axis,0.026,true);
      pin(V(x,knee+0.057,z+0.096),Z,0.023,true);
      if(index===2) {
        post(x,z,y-0.083,y+0.05,0.194,0.194,charcoal,0.005,true);
        pin(V(x+side*0.097,y-0.014,z),axis,0.026,true);
      }
      const face=x+side*0.093;
      post(face,z,y+0.88,y+1.054,0.014,0.093,0x4b4541,0.004,true);
      pin(V(x+side*0.1,y+0.974,z),axis,0.019,true);
      pin(V(x+side*0.09,y+0.28,z),axis,0.019,true);
    }
    for(let j=1;j<8;j++) {
      const z=2-j*0.5;
      if(z===0)continue;
      pin(V(x+side*0.063,rake(z)-0.008,z),axis,0.023,true);
    }
    // A knee brace from each rear leg to the underside of its stringer.
    const a=V(0,0.983,1.202);
    beam(V(x,1.345,-1.229),a,V(0,-0.111,0.091),V(0.128,0,0),structural,0.011);
  }
  // Tie beams and two plumb-cut cross braces keep the frame from racking.
  for(const y of [0.338,2.632]) {
    alongX(0,y,-1.88,1.775,0.174,0.157,structural,0.012);
    for(const side of [-1,1])pin(V(side*0.892,y,-1.971),V(0,0,-1),0.028,true);
  }
  for(const side of [-1,1]) {
    beam(V(0,1.48,-1.88+side*0.046),V(1.7,side*2.18,0),
      V(-side*0.09,0.071,0),V(0,0,0.087),0xa36741,0.009);
  }
  pin(V(0,1.48,-1.97),V(0,0,-1),0.028,true);
  oak.finish(); end.finish(); iron.finish();
  return root;
}
