import * as THREE from 'three';

// 부유 종자 — a wind-borne, winged achene. The seed coat is the rigid centre.
// The origin is in the air directly beneath it, at the end of the radicle.
export const view=[.968,.36,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='부유 종자';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), Y=V(0,1,0);
  const {sin,cos,PI,pow,max,min,abs}=Math,tau=PI*2;
  const polar=(a,r,y=0)=>V(sin(a)*r,y,cos(a)*r);
  const add=(p,v,s=1)=>p.clone().addScaledVector(v,s);
  const sub=(a,b)=>a.clone().sub(b);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const tone=(c,s=1)=>new THREE.Color(c).multiplyScalar(s);
  const blend=(a,b,t)=>tone(a).lerp(tone(b),t);
  const clamp=t=>min(1,max(0,t));
  const ramp=(palette,t)=>{
    const x=clamp(t)*(palette.length-1),i=min(palette.length-2,Math.floor(x));
    return blend(palette[i],palette[i+1],x-i);
  };
  const bezier=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
  const samples=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));
  const mats=[];
  function part(name,roughness,metalness,emissive=0,power=0){
    const m={p:[],n:[],uv:[],c:[],w:[],material:new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness,metalness,emissive,emissiveIntensity:power})};
    mats.push(m);return m;
  }
  const kernel=part('Lacquered amber seed coat',.36,.13,0xe24907,.16);
  const calyx=part('Peacock blue spiral husk and pedicel',.47,.08);
  const sail=part('Silken pappus • turquoise to sea glass',.46,.06,0x187d8b,.08);
  const gold=part('Living flax and honey-gold veins',.38,.16,0xf4a320,.17);
  const frost=part('Luminous pearl filaments and dew',.29,.07,0x54eedb,.55);
  const vert=(p,c,w,n,uv)=>({p,c:tone(c),w:clamp(w),n,uv});
  function tri(m,a,b,c,d,s=.88){
    const n=sub(b.p,a.p).cross(sub(c.p,a.p));
    if(n.lengthSq()<1e-22)return;
    if(n.dot(d)<0){n.negate();[b,c]=[c,b];}
    n.normalize();
    for(const k of [a,b,c]){
      const q=k.n?mix(n,k.n,s).normalize():n;
      m.p.push(k.p.x,k.p.y,k.p.z);
      m.c.push(k.c.r,k.c.g,k.c.b);
      m.n.push(q.x,q.y,q.z);
      m.w.push(k.w);
      if(k.uv)m.uv.push(k.uv[0],k.uv[1]);
      else m.uv.push(k.p.x+.51*k.p.z,k.p.y+.37*k.p.z);
    }
  }
  const quad=(m,a,b,c,d,out,s)=>{tri(m,a,b,c,out,s);tri(m,a,c,d,out,s);};
  function bands(m,rings,s){
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=0;j<a.length;j++){
        const l=(j+1)%a.length;
        quad(m,a[j],a[l],b[l],b[j],add(a[j].n,b[l].n),s);
      }
    }
  }
  function cap(m,ring,p,n){
    const mid=vert(p,ring[0].c,ring[0].w,n);
    for(let i=0;i<ring.length;i++)tri(m,mid,ring[i],ring[(i+1)%ring.length],n,.15);
  }
  function tube(m,pts,rad,color,weight,n=6,smooth=.67,capped=true){
    const rings=[];let u,last;
    pts.forEach((p,i)=>{
      const t=i/(pts.length-1);
      const tangent=sub(pts[min(pts.length-1,i+1)],pts[max(0,i-1)]).normalize();
      if(!u)u=abs(tangent.x)>.86?V(0,0,1):V(1,0,0);
      u=add(u,tangent,-u.dot(tangent)).normalize();
      const v=tangent.clone().cross(u);
      const r=rad(t);
      const ring=Array.from({length:n},(_,j)=>{
        const a=j*tau/n,dir=add(u.clone().multiplyScalar(cos(a)),v,sin(a));
        return vert(add(p,dir,r),color(t),weight(t),dir,[j/n,t]);
      });
      if(!i&&capped)cap(m,ring,p,tangent.clone().negate());
      last=tangent;
      rings.push(ring);
    });
    bands(m,rings,smooth);
    if(capped)cap(m,rings.at(-1),pts.at(-1),last);
  }
  function droplet(m,p,dir,r,len,colors,w){
    const u=dir.clone().normalize();
    tube(m,samples(4,t=>add(p,u,(t-.28)*len)),t=>r*(.026+pow(sin(PI*t),.82)*(1.36-.82*t)),t=>ramp(colors,t),()=>w,6,.48);
  }
  // Two sides share an outline. Interior folds, ridges and reflected light
  // are calculated along and across each individual lamina.
  function sheet(m,grid,ref,back=.53,soft=.85){
    const nr=grid.length,nc=grid[0].length;
    const below=[];
    for(let i=0;i<nr;i++){
      below[i]=[];
      for(let j=0;j<nc;j++){
        const k=grid[i][j];
        const n=sub(grid[min(i+1,nr-1)][j].p,grid[max(i-1,0)][j].p)
          .cross(sub(grid[i][min(j+1,nc-1)].p,grid[i][max(j-1,0)].p)).normalize();
        if(n.dot(ref(i/(nr-1)))<0)n.negate();
        k.n=n;
        k.uv=[j/(nc-1),i/(nr-1)];
        below[i].push(vert(k.p,blend(tone(k.c,back),0x255292,.106),k.w,n.clone().negate(),k.uv));
      }
    }
    for(let i=1;i<nr;i++)for(let j=1;j<nc;j++){
      for(const a of [grid,below]){
        quad(m,a[i-1][j-1],a[i][j-1],a[i][j],a[i-1][j],add(a[i][j].n,a[i-1][j-1].n),soft);
      }
    }
  }

  // Fluted seed, tapering toward its radicle. The ribs twist gently around
  // the long axis, with light from the endosperm showing in their fissures.
  const axis=t=>V(.008*sin(PI*t)-.003*t,.061+.147*t,-.004*sin(t*PI));
  const radius=t=>.002+.061*pow(max(0,sin(PI*pow(t,1.33))),.625);
  const curl=t=>.04+.92*t-.18*sin(t*PI);
  function skin(t,a,h=0){
    const rad=radius(t)*(.96+.04*cos(a*8)+.015*sin(3*a+t))+h;
    return add(axis(t),polar(a+curl(t),rad));
  }
  const shell=samples(16,t=>Array.from({length:48},(_,i)=>{
    const a=i*tau/48,ridge=.5+.5*cos(8*a);
    const c=ramp([0x8f3517,0xe37215,0xffba34,0xf49819,0x8a3821],t);
    const p=skin(t,a);
    const u=sub(skin(t,a+.012),skin(t,a-.012));
    const v=sub(skin(min(1,t+.008),a),skin(max(0,t-.008),a));
    return vert(p,tone(c,.6+.436*ridge),0,u.cross(v).normalize(),[i/48,t]);
  }));
  bands(kernel,shell,.78);
  cap(kernel,shell[0],axis(0),V(0,-1,0));
  cap(kernel,shell.at(-1),axis(1),Y);
  for(let j=0;j<8;j++) {
    const a=(j+.5)*tau/8;
    const t0=.07+.038*cos(j*4),t1=.81+.09*sin(j*5);
    tube(gold,samples(13,t=>skin(t0+(t1-t0)*t,a,.00024)),
      t=>.00018+.0013*sin(t*PI),t=>ramp([0xe98121,0xffdf63,0xfff5a3,0xdb7022],t),()=>0,4);
  }

  // Tapered root hairs unfurl from a single point. The longest one reaches 0.
  const tails=[
    [V(.008,.033,-.008),V(-.035,.027,-.004),V(-.036,.00018,.006)],
    [V(.008,.049,.002),V(.041,.048,.018),V(.031,.019,.01)],
    [V(-.026,.043,.016),V(-.027,.049,.037),V(-.045,.025,.031)]
  ];
  tails.forEach(([b,c,d],j)=>{
    const p=samples(12,t=>bezier(axis(.04),b,c,d,t));
    tube(j===1?gold:calyx,p,t=>.00014+(.0035-j*.00082)*(1-t)**1.4,
      t=>ramp([0x462353,0x326079,0x36baab,0xceffbf],t),t=>t*.9,6);
    if(j)droplet(frost,d,sub(d,c),.0029,.008,[0x489190,0x7affee,0xffffdd],.9);
  });
  // Five blue bracts clasp the top of the amber shell. Their hooked tips
  // lift away from the coat as the seed ripens.
  const sepals=[.89,2.04,3.31,4.68,5.96];
  sepals.forEach((base,k)=>{
    const length=[.61,.51,.54,.65,.42][k];
    const phi=t=>base+.66*(1-t)+.16*sin(PI*t);
    const height=t=>1.016-t*length;
    const path=t=>{
      const p=height(t),r=radius(min(.998,p));
      return add(axis(p),polar(phi(t),.006+r*(1.008-.04*t)+.029*pow(t,5),.021*pow(t,6)));
    };
    const weight=t=>.33*t**4;
    const grid=samples(14,t=>samples(6,u=>{
      const q=u*2-1;
      const w=.00027+.029*pow(max(0,sin(PI*pow(t,.74))),.85);
      const p=add(path(t),polar(phi(t)+PI/2,w*q));
      const ridge=1-abs(q);
      const color=ramp([0x228c85,0x156378,0x154772,0x463b83,0x309caa,0xa2f2c4],t);
      return vert(add(p,polar(phi(t),w*(.154*ridge-.244*q*q))),tone(color,.78+.16*ridge+.41*q*q*q*q),weight(t));
    }));
    sheet(calyx,grid,t=>polar(phi(t),1),.69,.64);
    tube(calyx,grid.map(row=>row[3].p),t=>.0002+.00172*sin(PI*pow(t,.74)),
      t=>ramp([0x46b696,0x3aa99e,0x208287,0x70e7c8],t),weight,5);
    const p=grid[6][3].p;
    droplet(gold,add(p,polar(phi(6/14),.0018)),sub(grid[7][3].p,p),.0024,.008,[0xffaa21,0xffde64,0xffdb92],.035);
  });

  const crown=V(-.021,.277,.003);
  const neck=t=>bezier(axis(.962),V(-.007,.231,.012),V(-.035,.243,-.004),crown,t);
  const neckWeight=t=>.235*t*t;
  tube(calyx,samples(15,neck),t=>.0064+.009*(1-t)**4+.011*t**6,
    t=>ramp([0x166f78,0x209785,0x2a9379,0x1a746d,0x16506b],t),neckWeight,10);
  for(let i=0;i<3;i++) {
    tube(gold,samples(15,t=>{
      const axis=sub(neck(t+.001),neck(t-.001)).normalize();
      const raw=polar(i*tau/3+t*3.3,1);
      const side=add(raw,axis,-raw.dot(axis)).normalize();
      return add(neck(t),side,.0065+.009*(1-t)**4+.011*t**6);
    }),
      t=>.00033+.00074*sin(PI*t),t=>ramp([0xf6b438,0xffdf85,0xc6f8bc],t),neckWeight,5);
  }
  // Silk sails grow from a common crown. The asymmetrical leading vane is
  // narrow, and the broad trailing vane splits into curling feathery lobes.
  const fan=[
    [-1.11,.262,.152,.033,.054,-.49],
    [-2.26,.212,.17,.105,.048,.36],
    [2.59,.223,.142,.083,.041,.26],
    [1.31,.245,.158,.062,.058,.46],
    [.093,.192,.134,.032,.052,-.33]
  ];
  function blade(k,data){
    const [a,len,rise,end,width,twist]=data;
    const f=polar(a,1),side=polar(a+PI/2,1);
    const first=add(crown,f,.006);
    const peak=add(add(add(crown,Y,rise*1.36),f,len*.18),side,-len*.132);
    const bend=add(add(add(crown,Y,rise*.71),f,len*.65),side,.008);
    const tip=add(add(add(crown,Y,end),f,len),side,len*.332);
    const center=t=>bezier(first,peak,bend,tip,t);
    const frame=t=>{
      const tangent=sub(center(t+.001),center(t-.001)).normalize();
      const along=add(side,tangent,-side.dot(tangent)).normalize();
      const normal=tangent.clone().cross(along);
      if(normal.y<0)normal.negate();
      const turn=twist+.36*sin(t*5+k*.83)-.44*t;
      const cross=add(along.clone().multiplyScalar(cos(turn)),normal,sin(turn));
      const up=add(normal.clone().multiplyScalar(cos(turn)),along,-sin(turn));
      return {cross,up,tangent};
    };
    const weight=t=>.235+.765*pow(t,1.42);
    const colors=[0x234988,0x176792,0x148ca3,0x34ada6,0x82d4ac,0xf9e8a7];
    const knots=[0,.045,.10,.154,.218,.292,.351,.411,.47,.51,.544,.611,.655,.679,.735,.773,.794,.844,.89,.942,.976,1];
    const cols=[-1,-.79,-.42,0,.43,.8,1];
    const draw=(t,q,j)=>{
      const {cross,up,tangent}=frame(t);
      const spread=.00026+width*pow(max(0,sin(PI*pow(t,1.16))),.82);
      const notch=[9,12,15].includes(j)&&q<0?pow(-q,4)*.235:0;
      const drift=q*spread*(q<0?1.16:.71)*(1-notch);
      const p=add(center(t),cross,drift);
      p.addScaledVector(tangent,spread*((q<0?.852:.36)*q*q-1.44*notch));
      p.addScaledVector(up,spread*(.19*(1-abs(q))-.087*q*q+.059*sin(t*12+k)*q));
      const edge=pow(abs(q),4);
      const grad=ramp(colors,t+.018*q+.028*cos(7*t+k));
      const c=blend(tone(grad,.673+.149*(1-abs(q))+.079*sin(13*t+k)),0x9fd6b7,edge*(q<0?.28:.17));
      return vert(p,c,weight(t));
    };
    const grid=knots.map((t,j)=>cols.map(q=>draw(t,q,j)));
    sheet(sail,grid,t=>frame(t).up,.67,.85);
    const spine=grid.map(r=>r[3].p);
    tube(sail,spine,t=>.00034+.00335*(1-t)**1.25,
      t=>ramp([0x437f82,0x83dcc1,0xacffcd,0xffe8ae],t),t=>weight(knots[Math.round(t*(knots.length-1))]),6);
    // Branching veins climb the actual folded membrane of each wing.
    for(const sign of [-1,1])for(const j of [3,5,7,10,13,16]){
      const strand=[];
      function pushVein(a,b,c) {
        const offset=(p,v)=>vert(add(p,v.n,.00018),c,v.w,v.n);
        strand.push([offset(a.p,a),offset(b.p,b)]);
      }
      const shades=[0xa0e0b9,0x77ccbb,0x80d7c0,0xd9f9bd];
      for(let i=0;i<4;i++){
        const row=j+i,col=3+sign*i;
        const p=grid[row][col];
        if(sign<0&&i>0) {
          // The diagonal splits the folded membrane. Interpolate the vein
          // at that crossing too, so even the finest line hugs the surface.
          const l=grid[row-1][col],r=grid[row][col+1];
          const f=.054-i*.009;
          const middle=t=>vert(mix(l.p,r.p,t),0xffffff,(l.w+r.w)*.5,add(l.n,r.n).normalize());
          pushVein(middle(.5-f),middle(.5+f),blend(shades[i-1],shades[i],.5));
        }
        const q=.079-i*.023;
        const offset=d=>vert(mix(p.p,grid[row+d][col].p,q),0xffffff,p.w,p.n);
        pushVein(offset(-1),offset(1),shades[i]);
      }
      for(let i=1;i<strand.length;i++){
        const [a,b]=strand[i-1],[c,d]=strand[i];
        quad(sail,a,b,d,c,add(a.n,d.n),1);
      }
    }
    // Fine marginal awns are still attached to the load-bearing midrib.
    for(const j of [9,12,15]){
      const row=grid[j-1];
      const p=row[1].p,q=row[0].p;
      const {cross,up,tangent}=frame(knots[j]);
      const b=add(add(q,cross,-.013),tangent,.021);
      const d=add(add(add(q,cross,-.002),up,.007),tangent,.042);
      tube(sail,samples(6,t=>bezier(p,q,b,d,t)),t=>.00014+.00153*(1-t),
        t=>blend(0x64c2b1,0xd8fac1,t),t=>weight(knots[j-1])+.14*t,5,.67,false);
    }
  }
  fan.forEach((s,j)=>blade(j,s));
  // Finer sterile bristles radiate between the main wings. Every drop and
  // luminous point grows on a filament, with no free-floating particles.
  for(let i=0;i<9;i++){
    const a=i*tau/9+.36,r=.124+.050*sin(2.9*i+.6);
    const h=.125+.046*cos(1.86*i);
    const u=polar(a,1),v=polar(a+PI/2,1);
    const p=add(add(add(crown,Y,h*.85),u,.029),v,-.009);
    const q=add(add(add(crown,Y,h*1.01),u,r*.56),v,.021);
    const end=add(add(add(crown,Y,h*(.55+.3*sin(3.41*i))),u,r),v,.037);
    const line=samples(13,t=>bezier(crown,p,q,end,t));
    tube(i%2?frost:sail,line,t=>.00037+.00164*(1-t),t=>ramp([0x429793,0x76d8bc,0xd3f8cf],t),t=>.235+.75*t*t,5);
    droplet(i%3?frost:gold,end,sub(end,q),.0037+i%3*.00048,.012,
      i%3?[0x3aa5a9,0x96f8e7,0xfffed8]:[0xda751e,0xffde66,0xfffaaf],.985);
  }
  // A cupped involucre smooths the transition between pedicel and wings.
  droplet(gold,add(crown,Y,.008),Y,.016,.044,[0xb35919,0xffc335,0xffef91],.271);
  for(let i=0;i<6;i++){
    const a=tau*i/6+.24;
    const curve=t=>a+.54*t;
    const grid=samples(6,t=>samples(4,u=>{
      const q=2*u-1,phi=curve(t);
      const rad=.010+.010*sin(PI*t*.81)+.013*t**4;
      const width=.00015+.0105*pow(max(0,sin(t*PI)),.74);
      const p=add(crown,polar(phi,rad-.0028*q*q,-.012+.036*t));
      const offset=add(p,polar(phi+PI/2,q*width));
      return vert(offset,tone(ramp([0x115d79,0x228684,0x63ddac],t),.94+.13*abs(q)),.163+.128*t);
    }));
    sheet(calyx,grid,t=>polar(curve(t),1),.66,.69);
  }
  for(const m of mats){
    const g=new THREE.BufferGeometry();
    for(const [name,arr,n] of [['position',m.p,3],['color',m.c,3],['normal',m.n,3],['uv',m.uv,2],['windWeight',m.w,1]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
    }
    const mesh=new THREE.Mesh(g,m.material);
    mesh.name=m.material.name;
    root.add(mesh);
  }
  return root;
}
