import * as THREE from 'three';

// 빙하 수정 덤불 — the woody crown sits at y = 0. Ice forms at the shoot tips.
export const view = [.23,.32,1];

export function createProp() {
  const bush=new THREE.Group();
  bush.name='빙하 수정 덤불';
  const {sin,cos,PI,pow,max,min}=Math,TAU=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const Y=V(0,1,0);
  const radial=a=>V(cos(a),0,sin(a));
  const mix=(a,b,t)=>THREE.MathUtils.lerp(a,b,t);
  let seed=362107;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const rnd=(a,b)=>mix(a,b,rand());
  const pick=a=>a[Math.floor(rand()*a.length)];
  const tint=(c,f)=>c.clone().multiplyScalar(f);
  function surface(name,roughness,metalness=0,emissive=0) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,emissive,side:THREE.DoubleSide,vertexColors:true});
    const pos=[],rgb=[],uv=[],wind=[],idx=[];
    function point(p,c,u,v,w) {
      pos.push(...p.toArray());rgb.push(...c.toArray());uv.push(u,v);wind.push(w);
      return wind.length-1;
    }
    function tri(a,b,c){idx.push(a,b,c)}
    function panel(a,b,c,d){tri(a,b,c);tri(a,c,d)}
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,arr,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
      g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.Mesh(g,material);m.name=name;bush.add(m);
    }
    return {point,tri,panel,finish};
  }
  const wood=surface('Blue alder • ridged winter bark',.85);
  const leaves=surface('Wintergreen • folded glaucous blades',.6);
  const rime=surface('Rime • silver veins and frozen edges',.42,.08,0x08141a);
  const ice=surface('Glacial quartz • blue prism faces',.285,.13,0x001224);
  const glint=surface('Glacial quartz • bright growth planes',.28,.04,0x163143);
  function frame(axis) {
    const x=axis.clone().cross(Math.abs(axis.z)<.9?V(0,0,1):V(1,0,0)).normalize();
    return [x,x.clone().cross(axis).normalize()];
  }
  // Branches share their displacement values with all their attached organs.
  function branch(points,r0,r1,w0,w1,n=8,sides=7,foot=false) {
    const path=new THREE.CatmullRomCurve3(points);
    const weight=t=>mix(w0,w1,pow(t,1.52));
    const phase=rnd(0,TAU);
    const streak=Array.from({length:sides},()=>rnd(.4,1.17));
    const rings=[];
    let across;
    for(let j=0;j<=n;j++) {
      const t=j/n,p=path.getPoint(t);
      const axis=foot&&j===0?Y:path.getTangent(t);
      if(!across)across=frame(axis)[0];
      else across.addScaledVector(axis,-axis.dot(across)).normalize();
      const other=across.clone().cross(axis).normalize();
      const ring=[];
      for(let i=0;i<=sides;i++) {
        const a=TAU*i/sides+phase+.32*t;
        const dir=across.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a));
        const radius=mix(r0,r1,Math.sqrt(t))*(1+.091*sin(3*a+1.7*t))*(foot&&j===0?1+.24*sin(5*a+.7):1);
        const col=C(0x2c243d).lerp(C(0x785567),t).lerp(C(0x74919d),.31*max(0,dir.y));
        ring.push(wood.point(p.clone().addScaledVector(dir,radius),tint(col,streak[i%sides]),i/sides,t,weight(t)));
        if(i&&j)wood.panel(rings[j-1][i-1],ring[i-1],ring[i],rings[j-1][i]);
      }
      rings.push(ring);
    }
    for(const j of [0,n]){
      const cap=wood.point(path.getPoint(j/n),C(j?0x994c38:0x493340),.5,.5,weight(j/n));
      for(let i=0;i<sides;i++){
        if(j)wood.tri(cap,rings[j][i+1],rings[j][i]);
        else wood.tri(cap,rings[j][i],rings[j][i+1]);
      }
    }
    return {path,weight};
  }
  // Blades arch outwards then twist along their keel. Pale margins widen
  // towards the tip where the first frost has settled on the cuticle.
  function leaf(start,a,L,W,rise,bend,w0,young=false) {
    W*=young?1.19:1.26;
    L*=young?1.07:1.12;
    const f=radial(a),side=Y.clone().cross(f);
    const curve=rnd(-.21,.21),roll=rnd(-.54,.54),phase=rnd(-.6,.6);
    const apex=min(1,w0+rnd(.42,.68));
    const leafTone=young?pick([0x2e9baf,0x3d9fb4,0x348f9b,0x48a5ac]):
      pick([0x197c83,0x22717c,0x287f84,0x2f8891,0x377b81,0x237b89]);
    const root=C(young?0x133653:0x10203d),mid=tint(C(leafTone),young?.84:.68);
    const tip=C(young?0xc1f8f7:pick([0x72cacd,0x88d2ce,0x78bac9,0x90d2d8]));
    const tone=rnd(.68,1.03);
    const rows=[],rib=[],veined=young||rand()<.47;
    let prev=null;
    for(const [j,t] of [0,.23,.51,.77,1].entries()){
      const swell=sin(PI*t),width=W*(.025+.975*pow(max(0,swell),.81)*(1.18-.51*t));
      const p=start.clone().addScaledVector(f,L*(t+.058*swell)).addScaledVector(side,L*curve*t*t);
      p.y+=L*(rise*t+bend*swell);
      p.y=max(p.y,.013);
      const angle=roll*t+.15*sin(4*t+phase);
      const lat=side.clone().multiplyScalar(cos(angle)).addScaledVector(Y,sin(angle));
      const normal=Y.clone().multiplyScalar(cos(angle)).addScaledVector(side,-sin(angle));
      const w=mix(w0,apex,pow(t,1.17));
      const color=t<.51?root.clone().lerp(mid,t/.51):mid.clone().lerp(tip,pow((t-.51)/.49,1.45));
      const row=[];
      for(const [i,x] of [-1,-.86,0,.86,1].entries()) {
        const edge=i===0||i===4;
        const pos=p.clone().addScaledVector(lat,x*width).addScaledVector(normal,width*(x===0?.26:-.12));
        pos.y=max(.002,pos.y);
        const shade=tint(color,tone*(x<0?1.06:x>0?.81:1.24));
        if(edge)shade.lerp(C(0xb5f3f2),(.05+.53*t*t)*(young?1:.73));
        row.push(leaves.point(pos,shade,(x+1)/2,t,w));
        if(i&&j)leaves.panel(rows[j-1][i-1],row[i-1],row[i],rows[j-1][i]);
      }
      rows.push(row);
      if(veined){
        const center=p.clone().addScaledVector(normal,width*.266+.00025);
        const col=C(0x58929f).lerp(C(0xd0ffff),t);
        const v=rime.point(center.clone().addScaledVector(lat,-width*.047),col,0,t,w);
        const u=rime.point(center.clone().addScaledVector(lat,width*.047),col,1,t,w);
        if(j)rime.panel(rib[j-1][0],v,u,rib[j-1][1]);
        rib.push([v,u]);
        if(j===2||j===3) {
          for(const s of [-1,1]){
            const end=p.clone().addScaledVector(lat,width*.72*s).addScaledVector(normal,-.035*width+.0005);
            const c0=prev.p.clone().lerp(center,.28).addScaledVector(normal,.001);
            const c1=prev.p.clone().lerp(center,.42).addScaledVector(normal,.001);
            const w1=mix(prev.w,w,.35);
            const shade=tint(col,.68);
            rime.tri(rime.point(c0,shade,0,.28,w1),rime.point(c1,shade,0,.42,w1),rime.point(end,shade,1,1,w));
          }
        }
        prev={p:center,w};
      }
    }
  }
  // Quartz flowers. Each crystal is a six-sided growth with an oblique
  // termination, a darker core and irregular mirror planes along its sides.
  function prism(p,dir,len,R,w,hero) {
    const [x,z]=frame(dir),phase=rnd(0,TAU);
    const tintSet=pick([
      [0x192677,0x1753b8,0x1cbce9,0xc9faff],
      [0x1b286c,0x1178bc,0x28d1eb,0xcbf4ff],
      [0x3c237f,0x2c53af,0x66b3f8,0xd9ebff]
    ]).map(C);
    const axis=dir.clone().multiplyScalar(len);
    const tip=p.clone().add(axis).addScaledVector(x,R*rnd(-.36,.36)).addScaledVector(z,R*rnd(-.2,.2));
    const sides=[];
    for(let i=0;i<6;i++) {
      const a=i*TAU/6+phase;
      const d=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a)).multiplyScalar(R*rnd(.89,1.065));
      const point=(t,f)=>p.clone().addScaledVector(axis,t).addScaledVector(d,f);
      const h=.724+.044*sin(2*a+phase)+rnd(-.043,.043);
      sides.push([point(0,.38),point(.225+.063*cos(a),.90),point(.49+.086*sin(a*2),1),point(h,.91)]);
    }
    const ww=t=>mix(w,min(1,w+.121),t);
    for(let i=0;i<6;i++){
      const a=sides[i],b=sides[(i+1)%6];
      const light=[.53,.95,.69,1.07,.48,.99][i];
      const strong=i%3===0;
      const color=(h,f)=>{
        const c=tint(tintSet[h],light*f);
        if(h===1&&strong)c.lerp(C(0x4143ac),.48);
        if(h===3)c.lerp(C(0x13a2ea),light<.8?.81:.36);
        return c;
      };
      for(let j=0;j<3;j++) {
        const y0=j*.244,y1=(j+1)*.244;
        const u=ice.point(a[j],color(j,.82),0,y0,ww(y0));
        const v=ice.point(a[j+1],color(j+1,1.09),0,y1,ww(y1));
        const k=ice.point(b[j+1],color(j+1,.81),1,y1,ww(y1));
        const l=ice.point(b[j],color(j,1.06),1,y0,ww(y0));
        ice.tri(u,v,k);
        if(j===1) {
          const m=ice.point(a[j],color(j,1.18),0,y0,ww(y0));
          const n=ice.point(b[j+1],color(j+1,1.19),1,y1,ww(y1));
          ice.tri(m,n,l);
        }else ice.tri(u,k,l);
      }
      ice.tri(ice.point(a[3],color(2,1.11),0,.73,ww(.73)),
        ice.point(tip,tint(tintSet[3],1.08),.5,1,ww(1)),
        ice.point(b[3],color(3,.91),1,.73,ww(.73)));
      ice.tri(ice.point(p,tintSet[0],.5,0,w),ice.point(a[0],tintSet[0],0,0,w),ice.point(b[0],tintSet[0],1,0,w));
      if(hero || i%2===0) {
        // A slim flash of rime follows alternating arrises rather than a uniform outline.
        const facet=a[3].clone().sub(a[2]).cross(b[3].clone().sub(a[2])).normalize();
        const low=a[2].clone().addScaledVector(facet,.00045);
        const edge=a[3].clone().addScaledVector(facet,.00045);
        const inset=edge.clone().lerp(b[3],rnd(.046,.105));
        glint.tri(glint.point(low,C(0x58b6ed),0,.49,ww(.49)),
          glint.point(edge,C(0xf3ffff),0,.73,ww(.73)),
          glint.point(inset,C(0xb0f6ff),1,.73,ww(.73)));
        if(hero&&i%2===0) {
          const cut=a[2].clone().lerp(b[3],.24).addScaledVector(facet,.0007);
          const end=a[2].clone().lerp(b[3],.8).addScaledVector(facet,.0007);
          const x0=low.clone().lerp(edge,.55);
          glint.tri(glint.point(cut,C(0x2e9ada),0,.58,ww(.58)),glint.point(x0,C(0x97edff),0,.62,ww(.62)),
            glint.point(end,C(0xd5faff),1,.66,ww(.66)));
        }
      }
    }
  }
  function bloom(p,axis,L,w,count) {
    const R=L*rnd(.227,.268);
    const [x,z]=frame(axis),phase=rnd(0,TAU);
    prism(p,axis,L,R,w,L>.14);
    // Pointed bracts grow around the foot of the crystal and clasp its sides.
    const sepals=count>2?7:5;
    for(let i=0;i<sepals;i++){
      const a=phase+(i+.43)*TAU/sepals;
      const forward=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
      const side=axis.clone().cross(forward);
      const base=p.clone().addScaledVector(axis,-L*.045);
      const shoulder=p.clone().addScaledVector(forward,R*.82).addScaledVector(axis,L*.09);
      const point=p.clone().addScaledVector(forward,R*(1.52+.34*sin(a*3))).addScaledVector(axis,L*(.28+.07*sin(4*a)));
      const edge=(s)=>shoulder.clone().addScaledVector(side,s*R*.46);
      const ridge=shoulder.clone().addScaledVector(forward,R*.31);
      const a0=leaves.point(base,C(0x164062),.5,0,w);
      const a1=leaves.point(edge(-1),C(0x2874a1),0,.4,w+.018);
      const a2=leaves.point(edge(1),C(0x246580),1,.4,w+.018);
      const mid=leaves.point(ridge,C(0x41b2bb),.5,.4,w+.018);
      const end=leaves.point(point,C(0xb0f8ff),.5,1,w+.085);
      leaves.tri(a0,a1,mid);leaves.tri(a0,mid,a2);
      leaves.tri(mid,a1,end);leaves.tri(mid,end,a2);
    }
    for(let i=1;i<count;i++){
      const a=phase+(i-1)*TAU/(count-1)+rnd(-.19,.19);
      const radial=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
      const dir=axis.clone().addScaledVector(radial,rnd(.59,.99)).normalize();
      const origin=p.clone().addScaledVector(radial,R*.12).addScaledVector(axis,L*rnd(.01,.08));
      const scale=(i===1?.72:.54)*rnd(.81,1.07);
      prism(origin,dir,L*scale,R*scale,w,false);
    }
  }
  branch([V(),V(.004,.042,-.009),V(-.012,.096,-.015),V(-.018,.148,-.01)],.083,.035,0,.036,5,10,true);
  // Terminal rosettes arranged as three distinct, interlocking sprays.
  const shoots=[
    [-.145,.695,-.058,.257,5],
    [-.395,.467,.017,.206,4],
    [.334,.528,-.022,.221,4],
    [.079,.505,-.338,.173,3],
    [-.268,.337,-.298,.136,3],
    [.367,.275,-.282,.152,3],
    [.042,.395,.244,.178,4],
    [-.271,.241,.331,.125,3],
    [.363,.238,.277,.149,3],
    [-.486,.229,-.137,.117,2],
    [.499,.298,.042,.12,2]
  ];
  for(const [idx,[x,y,z,L,count]] of shoots.entries()) {
    const end=V(x,y,z),angle=Math.atan2(z,x);
    const side=radial(angle+PI/2);
    const start=V(-.004,rnd(.033,.095),-.009);
    const middle=start.clone().lerp(end,.42).addScaledVector(side,rnd(-.085,.09));
    middle.y-=y*.127;
    const knuckle=start.clone().lerp(end,.747).addScaledVector(side,rnd(-.057,.067));
    knuckle.y-=y*.074;
    const w=rnd(.49,.68)+y*.18;
    const stem=branch([start,middle,knuckle,end],idx<3?.029:.022,.007,.013,w,8,7);
    let phase=angle+rnd(-.45,.45);
    for(let j=0;j<5;j++){
      const t=.305+j*.151,p=stem.path.getPoint(t);
      const length=(.151+.37*L)*rnd(.88,1.07)*(1-.052*j);
      for(const s of [-1,1]){
        const a=phase+(s>0?0:PI)+rnd(-.15,.15);
        const l=length*rnd(.79,1.09);
        leaf(p,a,l,l*rnd(.158,.24),rnd(-.35,.25)+.057*j,rnd(.104,.285),stem.weight(t));
      }
      phase+=1.52;
    }
    for(let k=0;k<5;k++) {
      const a=phase+TAU*k/5+rnd(-.125,.125);
      const t=rnd(.91,.988),l=L*rnd(.51,.84);
      leaf(stem.path.getPoint(t),a,l,l*rnd(.177,.253),rnd(.14,.65),rnd(.08,.205),stem.weight(t),true);
    }
    const axis=V(x*rnd(.72,1.22),.82,z*.95).normalize();
    bloom(end,axis,L,w,count);
    if(idx<8) {
      const sign=idx%2===0?1:-1;
      const a=angle+sign*rnd(.77,1.46);
      const t=rnd(.49,.64),fork=stem.path.getPoint(t),wt=stem.weight(t);
      const tip=fork.clone().addScaledVector(radial(a),rnd(.14,.231));
      tip.y+=rnd(.113,.205);
      const elbow=fork.clone().lerp(tip,.65);elbow.y-=.052;
      const twig=branch([fork,elbow,tip],.012,.005,wt,.57,5,5);
      for(let k=0;k<6;k++) {
        const u=.35+.119*k,sz=rnd(.086,.141);
        leaf(twig.path.getPoint(u),a+k*2.39,sz,sz*rnd(.16,.22),rnd(-.14,.42),rnd(.1,.21),twig.weight(u),k>3);
      }
      bloom(tip,radial(a).multiplyScalar(.54).add(Y).normalize(),rnd(.066,.114),.57,2);
    }
  }
  for(const layer of [wood,leaves,rime,ice,glint])layer.finish();
  return bush;
}
