import * as THREE from 'three';

// 벌어진 이빨꽃 · The fleshy perianth grows around a recessed, ribbed
// nectary. Each hook curves over the rim and turns back towards the lure.
export const view = [.49,.41,1];

const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=v(0,1),Z=v(0,0,1);
const TAU=Math.PI*2;
const {sin,cos,pow,abs}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
const tone=(c,l=1)=>new THREE.Color(c).multiplyScalar(l);
function ramp(palette,t){
  const pos=clamp(t)*(palette.length-1),i=Math.floor(pos);
  return tone(palette[i]).lerp(tone(palette[Math.min(i+1,palette.length-1)]),pos-i);
}
function arc(a,b,c,d){
  return new THREE.CubicBezierCurve3(a,b,c,d);
}

export function createProp(){
  const root=new THREE.Group();
  root.name='벌어진 이빨꽃';
  const layers=[];
  function layer(name,roughness,double=false){
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const b={m,p:[],c:[],uv:[],wind:[],idx:[]};
    layers.push(b);
    return b;
  }
  const leaves=layer('Waxed jade · ribbed leaves and sepals',.62,true);
  const petals=layer('Vermilion petals and wine-dark nectary',.51,true);
  const ivory=layer('Hooked seed teeth · amber and ivory',.35);
  const pollen=layer('Honey-gold nectar guides and pollen',.48,true);
  function put(g,p,color,u,t,weight){
    g.p.push(...p);
    g.c.push(color.r,color.g,color.b);
    g.uv.push(u,t);
    g.wind.push(clamp(weight));
    return g.p.length/3-1;
  }
  function strip(g,a,b,n,loop=true){
    for(let j=0;j<(loop?n:n-1);j++){
      const k=(j+1)%n;
      g.idx.push(a+j,b+j,a+k,a+k,b+j,b+k);
    }
  }
  function cap(g,s,n,end){
    for(let j=1;j<n-1;j++){
      if(end)g.idx.push(s,s+j+1,s+j);
      else g.idx.push(s,s+j,s+j+1);
    }
  }
  // Profiles are swept with a transported cross section, including the
  // tightly hooked points where a fixed up vector would turn inside out.
  function sweep(g,curve,rows,n,profile,start,end,side=Z,flatFoot=false){
    let prior,axis=side.clone();
    for(let i=0;i<=rows;i++){
      const t=i/rows,pos=curve.getPoint(t),dir=curve.getTangent(t);
      if(abs(dir.dot(axis))>.998)axis=abs(dir.y)>.98?v(1):Y.clone();
      axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const across=axis.clone().cross(dir);
      const s=g.p.length/3;
      for(let j=0;j<n;j++){
        const angle=TAU*j/n;
        const [a,b,color]=profile(t,angle);
        const pt=pos.clone().addScaledVector(axis,a*cos(angle)).addScaledVector(across,b*sin(angle));
        if(flatFoot&&i===0)pt.y=0;
        put(g,pt,color,j/n,t,start+(end-start)*t);
      }
      if(i)strip(g,prior,s,n);else cap(g,s,n,false);
      if(i===rows)cap(g,s,n,true);
      prior=s;
    }
  }

  const origin=v(.082,.831,.121);
  const forward=v(.21,.372,1).normalize(),right=Y.clone().cross(forward).normalize(),up=forward.clone().cross(right);
  const local=(x,y,z)=>origin.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(forward,z);
  const polar=(theta,r,z,shift=0)=>local(cos(theta)*r-sin(theta)*shift,sin(theta)*r+cos(theta)*shift,z);
  const stem=arc(v(),v(.132,.263,-.094),local(0,0,-.427),local(0,0,-.269));
  const greens=[0x193b31,0x2f6950,0x247466,0x669553,0xaead50];
  const headWind=.583;
  sweep(leaves,stem,17,14,(t,a)=>{
    const r=(.035+.033*pow(1-t,4)+.052*pow(t,6))*(1+.054*cos(7*a+t*6));
    return [r,r,ramp(greens,t*.74+.05*cos(4*a+t*3)).multiplyScalar(.83+.25*cos(7*a+t*6))];
  },0,headWind,Z,true);

  // The central rib and two curled margins of each blade are modeled
  // directly. Rows turn towards the tip to sweep the veins forward.
  function blade(curve,lateral,width,twist,phase,baseWind,endWind,style=0){
    const qs=[-1,-.928,-.48,-.083,0,.083,.48,.928,1],rows=13;
    const shades=style===1?[0x164846,0x1a695a,0x489d60,0x9bba50]:
      style===2?[0x103032,0x1c5751,0x277862,0x659d55]:
      [0x113635,0x155c54,0x218368,0x55a362,0x9bbb51];
    let last;
    for(let i=0;i<=rows;i++){
      const t=i/rows,center=curve.getPoint(t),direction=curve.getTangent(t);
      const span=lateral.clone().addScaledVector(direction,-lateral.dot(direction)).normalize().applyAxisAngle(direction,twist*(t-.22));
      const normal=direction.clone().cross(span);
      const s=leaves.p.length/3;
      const w=width*pow(sin(Math.PI*(.052+t*.945)),.79)*(1.13-t*.44);
      for(const q of qs){
        const u=abs(q),tip=u===1,rim=u>.91;
        const tooth=tip&&i%2===0&&i>1&&i<12;
        const offset=w*q*(1+.035*sin(phase+t*8+q*3)+(tooth?.097:0));
        const lift=w*(.235*u*u+.153*Math.exp(-u*u*108)-.105*u+.078*q*sin(t*7+phase));
        const pt=center.clone().addScaledVector(span,offset).addScaledVector(normal,lift)
          .addScaledVector(direction,w*(u*.29+(tooth?.13:0)));
        const color=ramp(shades,.066+t*.84+.08*sin(phase)+.042*cos(i*2.5));
        color.multiplyScalar(.91+.10*q+.07*cos(phase+q*4)+.076*cos(i*3));
        if(q===0)color.lerp(tone(0xd2dd6c),.53-.2*t);
        else if(q===.083||q===-.083)color.multiplyScalar(.72);
        if(rim)color.lerp(tone(style===2?0x8abe60:0xc1d651),tip?.43:.115);
        if(tooth)color.lerp(tone(0xf2c449),.43);
        put(leaves,pt,color,(q+1)*.5,t,baseWind+(endWind-baseWind)*t);
      }
      // The largest blades have raised secondary veins sweeping out of
      // the midrib. Narrow interpolated rows keep the flexible surface
      // continuous along the full vein, including its wind weights.
      if(width>.113&&[3,6,9].includes(i)){
        const from=last;
        for(const f of [.727,.88]){
          const start=leaves.p.length/3;
          for(let j=0;j<qs.length;j++){
            const q=abs(qs[j]);
            const prev=v().fromArray(leaves.p,(from+j)*3);
            const next=v().fromArray(leaves.p,(s+j)*3);
            const p=prev.lerp(next,f);
            const c=new THREE.Color().fromArray(leaves.c,(from+j)*3)
              .lerp(new THREE.Color().fromArray(leaves.c,(s+j)*3),f);
            const amount=(q>.04&&q<.92)?1-q*.65:0;
            if(f>.8){
              c.lerp(tone(0xaacf72),amount*.37);
              p.addScaledVector(normal,amount*w*.015);
            } else c.multiplyScalar(1-amount*.13);
            const t0=(i-1+f)/rows;
            put(leaves,p,c,(qs[j]+1)*.5,t0,baseWind+(endWind-baseWind)*t0);
          }
          strip(leaves,last,start,qs.length,false);
          last=start;
        }
      }
      if(i)strip(leaves,last,s,qs.length,false);
      last=s;
    }
  }
  function rosette(a,h,reach,lift,drop,w,twist,phase,style){
    const begin=stem.getPoint(h),radial=v(cos(a),0,sin(a)),lateral=v(sin(a),0,-cos(a));
    const p=(x,y,z)=>begin.clone().addScaledVector(radial,reach*x).addScaledVector(Y,y).addScaledVector(lateral,z);
    blade(arc(begin,p(.25,lift*.8,0),p(.69,lift,.11*reach),p(1,drop,.095*sin(a*4))),
      lateral,w,twist,phase,h*headWind,.91+.09*cos(phase),style);
  }
  for(let j=0;j<8;j++){
    const a=.018+TAU*j/8+.079*sin(4*j);
    const h=.044+.022*sin(j*4.06),reach=.487+.071*cos(j*5.43);
    rosette(a,h,reach,.243+.056*sin(j*2.8),.024+.043*(1+cos(j*4)),.122+.021*cos(3.5*j),.61*cos(j*6.84),j,2);
  }
  for(let j=0;j<6;j++){
    const a=.389+TAU*j/6+.12*sin(j*2.16);
    rosette(a,.142+.047*sin(j*3.82),.399+.057*sin(j*2.04),.396+.037*sin(j*4.9),
      .192+.139*cos(j*4.26),.101+.014*cos(j*13.4),-.78*sin(5*j+.6),2.3*j,0);
  }
  rosette(5.79,.397,.454,.338,.262,.101,.72,1.8,1);
  rosette(3.86,.338,.353,.324,.184,.103,-.48,.7,1);
  for(let j=0;j<6;j++){
    const a=j*2.4+.35,t=.24+j*.074;
    const p=stem.getPoint(t),n=v(cos(a),0,sin(a));
    const point=(r,y)=>p.clone().addScaledVector(n,r).addScaledVector(Y,y);
    sweep(leaves,arc(point(.03,0),point(.049,.01),point(.062,-.011),point(.072,-.042)),4,6,(f)=>{
      const r=.016*(1-f)+.00075;
      return [r,r,ramp([0x3d7143,0xabc449,0xe7a836],f)];
    },t*headWind,t*headWind+.03);
  }

  // Recurved green calyx, visible both between the petals and from behind.
  for(let j=0;j<7;j++){
    const a=j*TAU/7+.079*sin(j)+.013;
    const tip=.391+.045*sin(a*4.4);
    blade(arc(polar(a,.015,-.275),polar(a,.16,-.324),polar(a,.322,-.098),polar(a+.178,tip,-.26+.085*sin(j*9))),
      right.clone().multiplyScalar(-sin(a)).addScaledVector(up,cos(a)),.107,.45*sin(j),2.2*j,headWind-.016,.887,1);
  }
  const lobeProfiles=[
    // angle, length, half-width, lateral sweep, tip depth, arch, tint
    [94,.312,.194,-.048,.016,.037,0], [32,.331,.159,.051,-.163,.011,1],
    [-23,.264,.183,-.069,-.115,.018,2], [-87,.253,.156,-.024,.094,.083,1],
    [-149,.293,.185,.027,-.106,.049,0], [151,.306,.153,-.082,-.186,.018,2]
  ];
  for(const [deg,L,W,sweepSide,tipZ,arch,kind] of lobeProfiles){
    const a=deg*Math.PI/180;
    const qvals=[-1,-.925,-.68,-.34,-.094,0,.094,.34,.68,.925,1];
    const gradient=[
      [0x58132d,0x9c1736,0xd5293a,0xf05035,0xf48037,0xffad56],
      [0x641434,0x9c1e40,0xeb3d37,0xfd702d,0xff963b,0xffc260],
      [0x501230,0xa51a3c,0xc82240,0xf64139,0xf78549,0xffb348]
    ][kind];
    function petalPoint(q,t){
      const w=W*pow(sin(Math.PI*(.176+.822*t)),.71)*(1.12-.415*t);
      const fold=w*(.27*q*q-.115*Math.exp(-q*q*19)+.16*q*sin(4.71*t+deg));
      const r=.178+L*(1.19*t-.19*t*t) + w*(.083*q*q+.039*sin(t*12+q*5+deg));
      const z=-.114+.081*sin(Math.PI*t*.89)+arch*sin(t*Math.PI)+tipZ*t*t*t+fold;
      const shift=q*w*(1+.044*sin(13*t+deg+q))+sweepSide*t*t;
      return polar(a,r,z,shift);
    }
    const rows=13;
    const patchStart=petals.p.length/3;
    let prior;
    for(let i=0;i<=rows;i++){
      const t=i/rows,s=petals.p.length/3;
      for(const q of qvals){
        const u=abs(q);
        const color=ramp(gradient,t+.072*sin(q*6+deg)+.067*q*q+.038*sin(12*t+q));
        color.multiplyScalar(.98+.109*cos(15*q+4*t)+.032*sin(t*28+q));
        if(u===1)color.lerp(tone(0xffc050),.68);
        if(u===.925)color.multiplyScalar(.86);
        if(q===0)color.lerp(tone(0xffba3e),.25+.43*sin(t*Math.PI));
        if(u===.34)color.multiplyScalar(.75+.18*t);
        put(petals,petalPoint(q,t),color,(q+1)*.5,t,headWind+(1-headWind)*t);
      }
      if(i)strip(petals,prior,s,qvals.length,false);
      prior=s;
    }
    // Paired nectar marks conform to the crease of each petal.
    function pointOnPetal(q,t){
      const row=Math.floor(t*rows),col=qvals.findIndex(x=>x>q)-1;
      const f=t*rows-row,w=(q-qvals[col])/(qvals[col+1]-qvals[col]);
      const at=(j,k)=>v().fromArray(petals.p,3*(patchStart+(row+j)*qvals.length+col+k));
      const pt=f+w<1 ? at(0,0).multiplyScalar(1-f-w).addScaledVector(at(1,0),f).addScaledVector(at(0,1),w) :
        at(1,1).multiplyScalar(f+w-1).addScaledVector(at(0,1),1-f).addScaledVector(at(1,0),1-w);
      return pt.addScaledVector(forward,.0014);
    }
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      const t=.306+.102*j+.018*cos(j+deg),q=sign*(.42+.091*j),l=.064-j*.009,w=.035+j*.009;
      const center=pointOnPetal(q,t);
      const first=put(pollen,center,tone(0xffba38),.5,.5,headWind+(1-headWind)*t);
      for(let k=0;k<8;k++){
        const theta=k*TAU/8,t1=t+cos(theta)*l,q1=q+w*sin(theta)*(1+.38*cos(theta));
        const pt=pointOnPetal(q1,t1);
        put(pollen,pt,ramp([0xec5520,0xffc853],.5+.5*cos(theta)),.5+.5*sin(theta),.5+.5*cos(theta),headWind+(1-headWind)*t1);
        pollen.idx.push(first,first+1+k,first+1+(k+1)%8);
      }
    }
  }

  // A folded and slightly scalloped trumpet returns down the reverse
  // side of the flower to the thick attachment on the main stem.
  function mouth(a,r,z){
    const ripple=.034*cos(5*a+.9)+.029*sin(3*a-.3);
    const depth=.019*cos(2*a-.57)+.013*sin(4*a+.83);
    return local(.246*r*cos(a)*(1+ripple),.21*r*sin(a)*(1+ripple),z+depth*r);
  }
  const sections=[
    [.01,-.255,0x1d101f],[.31,-.227,0x291026],[.52,-.164,0x3c1026],[.68,-.104,0x5e112e],
    [.806,-.06,0x9a163b],[.909,-.017,0xc52338],[.968,.008,0xf75c36],
    [1.01,.015,0xffac45],[1.045,.004,0xf87636],[1.076,-.014,0xd13230],
    [1.084,-.043,0x9e1439],[1.031,-.082,0x891139],[.864,-.154,0x6b2437],
    [.666,-.219,0x476137],[.428,-.258,0x417252],[.125,-.269,0x225944],[.01,-.273,0x193c33]
  ];
  const ribs=60;
  let last;
  for(const [r,z,c] of sections){
    const s=petals.p.length/3;
    for(let j=0;j<ribs;j++){
      const a=TAU*j/ribs,pleat=.057*cos(15*a+r*3);
      const pt=mouth(a,r*(1+pleat*.18),z+pleat*.133*r);
      const color=tone(c,.93+.125*sin(a*7+z*5)+pleat*2.8);
      put(petals,pt,color,j/ribs,r*.91,headWind+.028*r);
    }
    if(last!==undefined)strip(petals,last,s,ribs);
    else cap(petals,s,ribs,false);
    last=s;
  }
  cap(petals,last,ribs,true);
  // The jaw has long opposing sickles, shorter side teeth and an
  // occasional double tooth. The crown's inner face is pale ivory.
  const toothCount=18;
  for(let j=0;j<toothCount;j++){
    const a=TAU*(j+.31)/toothCount+.019*sin(j*4);
    const size=.61+.32*abs(sin(a))+.12*cos(j*2.68);
    const reach=.395*size+.121*pow(abs(sin(a)),3)+.042*sin(j*4);
    const width=.022*size+.006;
    const rake=.035*sin(j*12.1)+.024;
    const tooth=arc(mouth(a,.945,-.028),mouth(a,1.003,.031),
      mouth(a+rake,.87,.113*size),mouth(a+rake+.039,1-reach,.056*size));
    const side=right.clone().multiplyScalar(-sin(a)).addScaledVector(up,cos(a));
    sweep(ivory,tooth,6,8,(t,b)=>{
      const radius=width*(.009+pow(1-t,.78)*(1+.72*sin(t*Math.PI)));
      const c=ramp([0x8d3621,0xd77936,0xf3bd6b,0xf6dcae,0xfff2ce],Math.sqrt(t));
      c.multiplyScalar(.94+.116*cos(3*b+.36)+.068*cos(b));
      return [radius,radius*.678,c];
    },headWind+.025,headWind+.082,side);
  }
  // A curled golden lure reaches out of the plum-coloured shadow.
  const lure=arc(local(.008,-.081,-.219),local(.089,.012,-.064),local(-.025,-.011,-.022),local(-.021,.032,.002));
  sweep(pollen,lure,10,8,(t,a)=>{
    const r=.0123*(1-.52*t);
    return [r,r,ramp([0x75102d,0xf57924,0xffda5f],t)];
  },headWind,headWind+.127);
  const anther=lure.getPoint(1);
  sweep(pollen,arc(anther.clone().addScaledVector(up,-.011),anther,anther.clone().addScaledVector(up,.021),
    anther.clone().addScaledVector(up,.031).addScaledVector(right,.008)),7,9,(t,a)=>{
      const r=.018*pow(sin(.033+t*3.08),.56);
      return [r,r,ramp([0xed720f,0xffbe25,0xfff69b],t)];
    },headWind+.126,headWind+.14);

  // A juvenile bud on a shorter, outward-curving stem.
  const base=stem.getPoint(.235);
  const bud=v(-.468,.401,.137),budUp=v(-.46,.882,.145).normalize();
  const budRight=Y.clone().cross(budUp).normalize(),budSide=budRight.clone().cross(budUp);
  const runner=arc(base,v(-.112,.201,.069),v(-.382,.232,.061),bud);
  sweep(leaves,runner,12,10,(t,a)=>{
    const r=.024-.01*t+.021*pow(t,5);
    return [r,r,ramp(greens,.095+.65*t+.074*cos(a*4+t))];
  },.235*headWind,.486);
  blade(arc(runner.getPoint(.615),v(-.454,.199,.156),v(-.536,.32,.13),v(-.649,.217,.131)),
    v(-.12,-.85,.39),.057,.52,4.9,.35,.824,0);
  blade(arc(runner.getPoint(.781),v(-.283,.339,.066),v(-.318,.419,.081),v(-.349,.493,.11)),
    v(-.93,.24,.29),.047,-.29,1.8,.413,.769,1);
  const place=(h,r,a)=>bud.clone().addScaledVector(budUp,h)
    .addScaledVector(budRight,r*cos(a)).addScaledVector(budSide,r*sin(a)).addScaledVector(right,-.45*h*h);
  sweep(petals,arc(place(0,0,0),place(.072,0,0),place(.146,0,0),place(.216,0,0)),12,20,(t,a)=>{
    const rib=.92+.08*cos(5*a-2*t),r=(.001+.083*pow(sin(.08+t*3.053),.86)*(1.13-.47*t))*rib;
    const c=ramp([0x4f3231,0x952746,0xe43c37,0xff8038,0xffc647],t);
    if(rib>.965)c.lerp(tone(0xffb83e),.55);
    return [r,r,c.multiplyScalar(rib)];
  },.485,.735,budRight);
  for(let k=0;k<5;k++){
    const a=TAU*k/5-.4;
    const lateral=budRight.clone().multiplyScalar(-sin(a)).addScaledVector(budSide,cos(a));
    blade(arc(place(-.027,.01,a),place(.044,.103,a),place(.095,.07,a+.2),place(.156,.089,a+.39)),
      lateral,.034,.41,k,.46,.687,1);
  }
  for(const g of layers){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',g.p,3],['color',g.c,3],['uv',g.uv,2],['windWeight',g.wind,1]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    geo.setIndex(g.idx);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,g.m);
    mesh.name=g.m.name;
    root.add(mesh);
  }
  return root;
}
