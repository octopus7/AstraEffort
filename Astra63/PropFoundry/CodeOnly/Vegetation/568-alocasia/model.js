import * as THREE from 'three';

const {sin, cos, PI, abs, pow} = Math;
const TAU = PI * 2;
const V = (x=0, y=0, z=0) => new THREE.Vector3(x, y, z);
const X = V(1), Y = V(0,1), Z = V(0,0,1);
const plus = (p,d,t=1) => p.clone().addScaledVector(d,t);
const clamp = t => Math.max(0, Math.min(1, t));
const lerp = (a,b,t) => a+(b-a)*t;
const dir = (a,b) => b.clone().sub(a).normalize();
const tan = (p,t) => dir(p(clamp(t-.001)), p(clamp(t+.001)));

export const view = [.31,.341,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '거대 알로카시아';
  let state = 568942;
  const rand = (a=0,b=1) => lerp(a,b,(state = Math.imul(1664525,state)+1013904223 >>> 0)/4294967296);
  const memo = new Map(), batches = [];
  function C(c) {
    if (typeof c !== 'number') return c;
    if (!memo.has(c)) memo.set(c, new THREE.Color(c));
    return memo.get(c);
  }
  const tint = (c,a) => C(c).clone().multiplyScalar(a);
  const blend = (a,b,t) => C(a).clone().lerp(C(b),clamp(t));
  function ramp(colors,t) {
    const u = clamp(t)*(colors.length-1), k = Math.min(Math.floor(u), colors.length-2);
    return blend(colors[k],colors[k+1],u-k);
  }
  function batch(name,roughness,metalness=0,twoSided=false) {
    const mat = new THREE.MeshStandardMaterial({
      roughness,metalness,vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide
    });
    mat.name=name;
    const b={mat,p:[],color:[],uv:[],wind:[],tri:[],seams:[]};
    batches.push(b);
    return b;
  }
  function vertex(b,p,c,u,v,w) {
    const col=C(c);
    b.p.push(p.x,p.y,p.z);
    b.color.push(col.r,col.g,col.b);
    b.uv.push(u,v);
    b.wind.push(clamp(w));
    return b.p.length/3-1;
  }
  function grid(b,n,m,fn,flip=false,seam=false) {
    const base=b.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const [point,color,weight]=fn(i/n,j/m,i,j);
      const k=vertex(b,point,color,i/n,j/m,weight);
      if(seam && i===n)b.seams.push([k-n,k]);
      if(!i||!j)continue;
      if(!flip)b.tri.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
      else b.tri.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1);
    }
    return base;
  }
  function sweep(b,path,radius,paint,wind,n,m,ref=X) {
    let p,A=ref.clone(),B;
    return grid(b,n,m,(u,t,i,j)=>{
      if(i===0) {
        const axis=tan(path,t);
        A.addScaledVector(axis,-A.dot(axis));
        if(A.lengthSq()<.000001) A.copy(Y).cross(axis);
        A.normalize();
        B=axis.clone().cross(A);
        p=path(t);
      }
      const a=TAU*u, r=radius(t,a,j);
      const q=plus(p,A,(r[0]??r)*cos(a)).addScaledVector(B,(r[1]??r)*sin(a));
      return [q,paint(t,a,j),wind(t)];
    },false,true);
  }

  // Alocasia macrorrhizos. Origin is the centre of the corm at ground level.
  const blade=batch('Giant taro | waxy shield blades',.49,0,true);
  const green=batch('Giant taro | petioles and ribs',.57,0,true);
  const wrap=batch('Giant taro | fibrous leaf scars',.78,0,true);
  const arum=batch('Giant taro | ivory spathes and spadix',.53,0,true);
  const curve=(a,b,c,d)=>{
    const p=new THREE.CubicBezierCurve3(a,b,c,d);
    return t=>p.getPoint(t);
  };
  const radial=a=>V(cos(a),0,sin(a));
  const petiolePaint=[0x553125,0x596225,0x758e2b,0x93ac38,0x9daf45,0x70912e,0x50813a];
  function petiole(hub,normal,size,flex) {
    const out=V(hub.x,0,hub.z).normalize();
    const right=out.clone().cross(Y);
    const start=plus(V(0,.063,0),out,.053);
    const path=curve(start,plus(start,out,.081).addScaledVector(Y,hub.y*.38),
      plus(hub,normal,-.125*size).addScaledVector(Y,-hub.y*.31),hub);
    const phase=rand(0,TAU);
    const warm=rand(.79,1.04);
    const pigment=(t,a)=>{
      const streak=.095*cos(a*7+phase+t*3)+.026*cos(14*a+phase-t*4);
      return tint(ramp(petiolePaint,t),warm*(.94+.18*cos(a)+streak));
    };
    const w=t=>flex*pow(t,1.45);
    sweep(green,path,(t,a)=>{
      const g=.051*(1-t)+.021*t+.025*pow(1-t,6)+.008*pow(t,8);
      return g*size*(1+.065*cos(3*a+.5*t));
    },pigment,w,9,11,out);
    // Overlapping wings of the flared lower sheath.
    grid(wrap,6,6,(u,t)=>{
      const a=(u-.5)*(3.77-3.64*pow(t,1.9));
      const v=t*.334,r=(.089-.041*t)*size;
      const p=path(v).addScaledVector(out,r*cos(a)).addScaledVector(right,r*sin(a));
      const sun=.83+.19*cos(21*u)+.13*t;
      const hue=blend(ramp([0x49291a,0x7f4020,0x924923,0x7e762c,0x688032],t),0xd4a357,pow(abs(2*u-1),6)*.58);
      return [p,tint(hue,sun),w(v)];
    });
  }
  // Each band follows one of the lateral veins. The first ribs sweep
  // backwards into the two rounded basal lobes of the sagittate blade.
  const boundary=[
    [.002,-.041],[.067,-.229],[.219,-.336],[.352,-.295],[.432,-.178],
    [.475,-.043],[.475,.093],[.465,.21],[.42,.324],[.385,.437],
    [.331,.544],[.287,.639],[.218,.735],[.169,.82],[.109,.896],[.064,.965],[.001,1.064]
  ].map(([x,y])=>V(x,y,0));
  const margin=new THREE.CatmullRomCurve3(boundary,false,'catmullrom',.50);
  const originY=[-.041,-.012,.003,.066,.206,.37,.541,.731,1.062];
  const colorways=[
    [0x0b3625,0x11552c,0x24792c,0x7ca532,0xc0d062],
    [0x082e26,0x0a4932,0x186e35,0x5c962e,0xa1b546],
    [0x0a2520,0x0b3e33,0x136049,0x407e30,0x7ea739],
    [0x07261d,0x0a452a,0x196132,0x55892a,0x96a33e]
  ];
  function shield(hub,direction,facing,length,width,bend,twist,kind,flex) {
    const D=direction.normalize();
    const A=D.clone().cross(facing).normalize();
    const N=A.clone().cross(D).normalize();
    petiole(hub,N,length,flex);
    const paint=colorways[kind], phase=rand(0,TAU);
    const tilt=rand(-.061,.061), cup=rand(.215,.33);
    const wind=(x,y)=>flex+(1-flex)*clamp(Math.hypot(.95*y,1.32*x));
    const spine=(x,y,d)=>{
      const a=bend*y, b=twist*y+.073*sin(5*y+phase);
      const axial=sin(a)/bend;
      const forward=(1-cos(a))/bend;
      const side=x*cos(b)-d*sin(b);
      const depth=x*sin(b)+d*cos(b);
      return plus(hub,D,length*(axial-depth*sin(a)))
        .addScaledVector(N,length*(forward+depth*cos(a)))
        .addScaledVector(A,length*(side+tilt*y*y));
    };
    for(const sign of [-1,1]) {
      const first=rand(.87,1.08);
      const proportions=rand(.964,1.047)*width;
      const border=rand(.89,1.05);
      const rows=[0];
      for(let i=0;i<8;i++)rows.push(i+.27,i+.53,i+.774,i+.94,i+1,i+1.06);
      rows.pop();
      const columns=[0,.032,.215,.435,.643,.821,.961,1];
      grid(blade,columns.length-1,rows.length-1,(u,v,i,j)=>{
        const s=columns[i],q=rows[j];
        const k=Math.min(7,Math.floor(q));
        const y0=lerp(originY[k],originY[k+1],q-k);
        const edge=margin.getPoint(q/8);
        const corr=sin(q*PI*2+phase+sign);
        const ripple=.024*sin(q*PI*1.79+phase)+.018*cos(q*PI*4.5+sign);
        const ex=edge.x*proportions*(1+ripple);
        const x=sign*s*ex;
        const y=lerp(y0,edge.y,s)-.084*s*(1-s)*sin(.44*q)+.015*corr*s*s*ex;
        const distance=Math.min(1,ex*6);
        const groove=pow(abs(cos(PI*q)),6);
        const lift=abs(x)*(cup-.19*abs(x));
        const pleat=distance*(.033+.015*cos(3.9*q+phase))*sin(s*PI*.96)*(1-groove);
        const frill=pow(s,3.4)*distance*(.031*corr+.029*sin(2.4*q+sign)+.019*cos(q*5.9));
        const ridge=i===0?.004*distance:0;
        const isRib=q===Math.floor(q)&&q>0&&q<8;
        const d=lift+pleat+frill+ridge+(isRib?.0036*sin(PI*s):0);
        const p=spine(x,y,d);
        const light=.84+.103*sin(q*5.6+s*2+phase)+.055*cos(8*s+sign*q);
        const raw=.26+.35*s+.16*y+.16*sin(PI*s)-.145*groove;
        let c=tint(ramp(paint,raw),first*light*(i===1?.79:1));
        const rim=ramp([paint[1],paint[3],paint[4]],.66+.18*cos(q*3+sign));
        if(isRib)c=blend(c,rim,.79*(1-s*s)*(.4+.60*clamp(s*10)));
        if(Math.abs(q%1-.53)<.002)c=blend(c,rim,.11*s*(1-s)*3);
        if(!i)c=tint(paint[4],.78+.23*y);
        if(i===columns.length-1)c=blend(c,tint(paint[4],border),.32+.13*cos(q*2.7));
        return [p,c,wind(x,y)];
      },sign<0);
    }
    // The midrib continues directly out of the petiole.
    const rib=t=>spine(0,1.062*t,.002);
    sweep(green,rib,t=>length*(.017*pow(1-t,1.3)+.00077),
      (t,a)=>tint(blend(paint[3],paint[4],t),.84+.17*sin(a)),t=>wind(0,1.062*t),6,14,A);
  }

  shield(V(-.26,1.43,-.245),V(-.194,.947,-.23),V(.17,.22,1),1.067,.978,.46,-.24,0,.49);
  shield(V(.31,1.29,-.10),V(.686,.685,-.165),V(.19,.29,1),1.02,.971,-.27,.34,1,.395);
  shield(V(-.614,1.136,.087),V(-.961,.291,.096),V(-.13,.58,.84),1.055,.95,-.625,.44,1,.373);
  shield(V(.62,1.048,-.352),V(.94,.177,-.263),V(.24,.834,.562),.956,1.04,-.793,-.47,2,.351);
  shield(V(-.061,1.138,-.582),V(-.09,.18,-1),V(-.1,.84,-.61),.951,.984,-.92,.37,2,.348);
  shield(V(-.493,.865,.426),V(-.664,-.341,.766),V(-.15,.829,.70),.718,1.02,-.832,-.383,2,.299);
  shield(V(.512,.943,.443),V(.656,-.177,.77),V(.19,.884,.631),.895,.97,-.68,.217,3,.314);

  // Old leaf sheaths around the short, ringed stem.
  const rings=[
    [0,.13,0x39281c],[.04,.152,0x50321e],[.053,.156,0xae7140],
    [.064,.144,0x56361e],[.093,.151,0x744222],[.108,.149,0xc08540],
    [.119,.138,0x56341e],[.164,.138,0x844923],[.221,.097,0x4a381b]
  ];
  grid(wrap,18,rings.length-1,(u,t,i,j)=>{
    const [h,r,c]=rings[j],a=TAU*u;
    const p=radial(a).multiplyScalar(r+.006*cos(a*7)+.003*sin(a*4+j));
    p.y=h+clamp(t*9)*(.009*sin(3*a)+.007*sin(5*a));
    return [p,tint(c,.92+.19*sin(7*a+j*.6)),.005*t];
  },true,true);
  for(let i=0;i<7;i++) {
    const a=i*TAU/7, length=rand(.18,.33);
    const lean=rand(-.43,.37);
    grid(wrap,6,4,(u,t)=>{
      const f=2*u-1;
      const d=radial(a+f*(.55-.47*t*t)+lean*t*t);
      const p=d.multiplyScalar(.149+.035*t+.041*t*t+.007*sin(8*f-2*t));
      p.y=.038+length*t*(1-.29*f*f)+.008*sin(10*f);
      const c=blend(ramp([0x40251c,0x74391e,0xa05425,0xc7883b],t),0xe3b368,.34*pow(abs(f),5));
      return [p,tint(c,.88+.21*sin(13*u+i)),.079*t*t];
    },true);
  }

  // A slim, two-chambered arum inflorescence. The lower spathe remains
  // wrapped around the ovary while the ivory upper blade opens out.
  const flowerBase=V(-.043,.75,.349);
  const forward=V(.19,0,.982).normalize(), side=Y.clone().cross(forward);
  const flowerStem=curve(V(.024,.103,.094),V(.044,.351,.153),
    V(-.049,.581,.287),flowerBase);
  sweep(green,flowerStem,t=>.029-.014*t,(t,a)=>tint(ramp(petiolePaint,t*.81),.97+.15*cos(3*a)),t=>.265*t*t,7,8);
  const throat=[
    [0,.015,0,0x436b20],[.037,.042,0,0x829a30],[.072,.041,0,0xa3b642],
    [.097,.028,0,0x94a525],[.117,.033,.09,0x98b629],[.147,.047,.63,0xd3d96c],
    [.192,.057,1.24,0xe6e191],[.235,.067,1.54,0xffedbb],
    [.277,.071,1.82,0xffffd6],[.311,.06,1.91,0xfaedb7],
    [.349,.031,2.14,0xead88b],[.38,.002,2.58,0xbacd50]
  ];
  const bloomCenter=h=>plus(flowerBase,Y,h).addScaledVector(forward,.123*h)
    .addScaledVector(side,-.013*sin(h*8.2)-.051*h);
  grid(arum,14,throat.length-1,(u,t,i,j)=>{
    const [h,r,gap,c]=throat[j];
    const a=gap+(TAU-2*gap)*u;
    const p=bloomCenter(h).addScaledVector(side,r*sin(a)).addScaledVector(forward,r*cos(a)-.087*pow(t,6));
    const light=.94+.10*cos(7*a)+.07*sin(4*a+j*.3);
    return [p,tint(c,light),lerp(.265,.575,t)];
  });
  sweep(arum,t=>bloomCenter(.114+.192*t).addScaledVector(forward,.031*t),
    t=>.019*(.87+.23*sin(PI*t)-.874*pow(t,10))+.00052,
    (t,a,j)=>tint(ramp([0x96751c,0xcc9123,0xf7cc4d,0xf4d36f,0xf9e89c],t),.94+.12*sin(4*a+2*j)),
    t=>lerp(.352,.484,t),9,14);

  // A new leaf is still furled around the petiole. Its margin spirals back
  // into the roll, leaving a narrow, pale seam along the outside.
  const furledBase=V(.127,1.113,-.298);
  const shoot=curve(V(.028,.08,-.046),V(.043,.32,-.10),
    V(.091,.76,-.24),furledBase);
  sweep(green,shoot,t=>.037-.011*t,(t,a)=>tint(ramp(petiolePaint,.84*t),.9+.09*sin(5*a)),t=>.30*t*t,7,9);
  const rolled=curve(furledBase,V(.211,1.523,-.34),V(.247,1.977,-.31),V(.399,2.294,-.24));
  const fresh=[0x126235,0x3b912b,0x75ab2d,0x9fbc31,0xd3d552];
  grid(blade,15,15,(u,v)=>{
    const t=clamp(v+.095*(u-.5)*sin(v*PI));
    const a=TAU*(1.21*u+.318*t+.282);
    const radius=(.037+.040*sin(PI*t))*(.19+.81*u)*(1-.989*pow(t,3.5));
    const n=tan(rolled,t).cross(Z).normalize(),b=tan(rolled,t).cross(n);
    const p=rolled(t).addScaledVector(n,radius*cos(a)).addScaledVector(b,radius*sin(a));
    const hue=blend(ramp(fresh,t),0xd9e368,u===1?.84:.10*pow(u,8));
    return [p,tint(hue,.65+.28*u+.12*cos(31*u-4*t)),.30+.70*pow(t,1.24)];
  });
  for(const b of batches) {
    if(!b.tri.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    g.setIndex(b.tri);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    const a=V(), c=V();
    for(const [i,j] of b.seams) {
      a.fromBufferAttribute(normals,i).add(c.fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);
      normals.setXYZ(j,a.x,a.y,a.z);
    }
    const obj=new THREE.Mesh(g,b.mat);
    obj.name=b.mat.name;
    root.add(obj);
  }
  return root;
}
