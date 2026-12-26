import * as THREE from 'three';

// 팜파스그라스 — Cortaderia selloana, one mature late-summer tussock.
// The basal crown sits at the origin. The ca. 2.8 m plumes are borne on separate culms.
export const view = [.43,.235,1];

const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=n=>new THREE.Color(n);
const up=vec(0,1,0);
const {sin,cos,PI,pow}=Math;
const tau=PI*2;
const clamp=t=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>clamp(t)**2*(3-2*clamp(t));

function surface(name,roughness,side=THREE.DoubleSide){
  const position=[],color=[],uv=[],wind=[],indices=[];
  return {
    vertex(q,c,w,u,v){
      position.push(q.x,Math.max(0,q.y),q.z);
      color.push(c.r,c.g,c.b);uv.push(u,v);wind.push(clamp(w));
      return wind.length-1;
    },
    face(i,j,k,l){
      indices.push(i,j,k);
      if(l!==undefined)indices.push(i,k,l);
    },
    finish(root){
      const geom=new THREE.BufferGeometry();
      for(const [id,array,n] of [['position',position,3],['color',color,3],['uv',uv,2],['windWeight',wind,1]])
        geom.setAttribute(id,new THREE.Float32BufferAttribute(array,n));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({roughness,vertexColors:true,side});
      material.name=name;
      const mesh=new THREE.Mesh(geom,material);
      mesh.name=name;root.add(mesh);
    }
  };
}

export function createProp(){
  const root=new THREE.Group();
  root.name='팜파스그라스';
  const ribbons=surface('Pampas blades | silvery blue-green folds and straw tips',.73);
  const culms=surface('Reed culms and ochre sheaths',.78,THREE.FrontSide);
  const silk=surface('Pampas panicles | champagne, apricot and ivory silk',.95);
  let seed=581083;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const range=(a,b)=>mix(a,b,rnd());
  const radial=a=>vec(cos(a),0,sin(a));
  const right=vec(1,0,-.43).normalize(),near=vec(.43,0,1).normalize();
  const point=(x,y,z)=>right.clone().multiplyScalar(x).addScaledVector(up,y).addScaledVector(near,z);
  const tangent=(path,t)=>path(Math.min(1,t+.0005)).sub(path(Math.max(0,t-.0005))).normalize();

  // Individual keeled blades leave the tight crown nearly upright. The older
  // outside leaves arch right over and expose their glaucous undersides.
  const palette=[
    [0x253c28,0x337652,0x92b560,0xd7bd6a],
    [0x37391f,0x5f893d,0xb1c258,0xe6bc66],
    [0x1a3a30,0x2d725f,0x70a96d,0xb7b864],
    [0x2a3c21,0x457641,0x91aa46,0xd4af53],
    [0x283e2c,0x477d4c,0x92b862,0xc8be67],
    [0x573b1e,0x916133,0xc19044,0xe5c06b]
  ];
  function blade(phi,foot,length,height,angle,width,kind,n,rootPoint=null,baseWind=0){
    const D=radial(phi),S=up.clone().cross(D);
    const origin=rootPoint||D.clone().multiplyScalar(foot);
    const curl=range(-.16,.16), wobble=range(-.049,.049), phase=rnd()*tau;
    const roll=range(-1.37,1.37),init=range(-.45,.45);
    const shade=range(.76,1.06), twist=range(.48,1);
    const [base,mid,high,tip]=palette[kind].map(col);
    const path=t=>{
      const reach=length*(.5-.5*cos(t*PI*.95)+.32*t*(1-t));
      const sway=curl*t*t+wobble*t*sin(t*6.1+phase);
      const lift=height*sin(t*angle)+.02*t*t*sin(phase+9*t);
      return origin.clone().addScaledVector(D,reach).addScaledVector(S,sway).addScaledVector(up,lift)
        .addScaledVector(right,.066*t*t*height);
    };
    const terminal=range(.66,.94);
    const gleam=range(.92,1.15);
    for(let i=0;i<=n;i++){
      const t=i/n+.042*sin(tau*i/n),q=path(t),A=tangent(path,t);
      const W=S.clone().addScaledVector(A,-A.dot(S)).normalize()
        .applyAxisAngle(A,init+roll*t+twist*.54*sin(phase+4.3*t));
      const N=A.clone().cross(W);
      const r=width*.5*(.81+.29*sin(t*PI))*(1-.49*t-.49*pow(t,4));
      const paint=base.clone().lerp(mid,smooth(t*2.65));
      paint.lerp(high,.83*smooth((t-.23)/.62)).lerp(tip,.93*smooth((t-terminal)/(1-terminal)));
      paint.multiplyScalar(shade*(.9+.1*cos(phase+6*t)));
      const wind=mix(baseWind,1,pow(t,1.36));
      const a=ribbons.vertex(q.clone().addScaledVector(W,-r),paint.clone().multiplyScalar(.87),wind,0,t);
      ribbons.vertex(q.clone().addScaledVector(N,-r*(.34-.13*t)),paint.clone().lerp(high,.14).multiplyScalar(gleam),wind,.5,t);
      ribbons.vertex(q.clone().addScaledVector(W,r),paint.clone().multiplyScalar(1.09),wind,1,t);
      if(i){
        ribbons.face(a-3,a,a+1,a-2);
        ribbons.face(a-2,a+1,a+2,a-1);
      }
    }
  }
  // Count, starting radius, reach, apex, bend angle, base width and samples.
  const layers=[
    [28,.206,.282,.39,.70,.30,.51,2.34,3.07,.027,.046,8],
    [34,.151,.229,.65,.975,.54,.875,2.52,3.105,.035,.060,10],
    [31,.093,.178,.51,.84,.72,1.045,2.00,2.83,.034,.056,10],
    [27,.047,.129,.25,.64,.90,1.22,1.55,2.34,.030,.051,9],
    [18,.016,.073,.13,.43,1.07,1.405,1.14,1.71,.027,.045,8]
  ];
  layers.forEach(([count,f0,f1,l0,l1,h0,h1,a0,a1,w0,w1,n],j)=>{
    const rotation=tau*rnd();
    for(let i=0;i<count;i++){
      const a=tau*(i+range(-.34,.34))/count+rotation;
      const kind=(j<2&&rnd()<(j?.115:.49))?5:Math.floor(5*rnd());
      blade(a,range(f0,f1),range(l0,l1),range(h0,h1),range(a0,a1),range(w0,w1),kind,n);
    }
  });

  function join(mat,from,to,n){
    for(let j=0;j<n;j++){
      const next=(j+1)%n;
      mat.face(from+j,from+next,to+next,to+j);
    }
  }

  // Each inflorescence is swept around its own gently curved axis. A soft,
  // shaded centre supports spiralling panicle branches with split silk tips.
  const tones=[
    [0x9b603c,0xd79d60,0xf8d69b,0xffefcc],
    [0x895138,0xca915d,0xebca9f,0xfff1da],
    [0xa15e45,0xd5987a,0xf2c8ae,0xffe7cd],
    [0x9f7047,0xe2b076,0xf7dcb2,0xfff6d9]
  ];
  function panicle(start,tip,radius,tone,phase) {
    const stemBase=vec(start.x*.17,0,start.z*.17);
    const elbow=stemBase.clone().lerp(start,.45).addScaledVector(up,.073);
    elbow.x*=.69;elbow.z*=.69;
    const initial=tip.clone().sub(start).normalize();
    const curve=new THREE.CubicBezierCurve3(stemBase,elbow,start.clone().addScaledVector(initial,-.41),start);
    const stem=t=>curve.getPoint(t);
    const stemWind=t=>.47*pow(t,1.38);
    let last;
    for(let i=0;i<=9;i++){
      const t=i/9,c=stem(t),D=tangent(stem,t);
      const U=D.clone().cross(near).normalize(),W=D.clone().cross(U);
      const r=(.0157-.0076*t)*(1+.10*sin(i*7));
      const base=col(0x4c5227).lerp(col(0x9ca447),smooth(t*1.48)).lerp(col(0xd19b53),t*t*.93);
      let first;
      for(let j=0;j<5;j++){
        const a=tau*j/5+phase;
        const q=c.clone().addScaledVector(U,r*cos(a)).addScaledVector(W,r*sin(a));
        if(i===0)q.y=0;
        const id=culms.vertex(q,base.clone().multiplyScalar(.84+.21*sin(a)),stemWind(t),j/5,t);
        if(!j)first=id;
      }
      if(i)join(culms,last,first,5);
      last=first;
    }
    const flag=range(.42,.61);
    blade(phase,0,range(.21,.37),range(.32,.51),range(1.1,2.37),.033,phase>2?1:3,7,stem(flag),stemWind(flag));

    const [throat,bronze,cream,pearl]=tones[tone].map(col);
    const bend=range(-.028,.037);
    const axis=t=>start.clone().lerp(tip,t)
      .addScaledVector(right,-.038*sin(PI*t))
      .addScaledVector(near,bend*sin(PI*t))
      .addScaledVector(up,.014*sin(PI*t));
    const span=t=>radius*pow(clamp(1-t),.66)*(.87+.38*sin(PI*t));
    const weight=t=>.47+.53*t;
    last=undefined;
    for(let i=0;i<=8;i++){
      const t=i*.118,D=tangent(axis,t),c=axis(t);
      const U=D.clone().cross(near).normalize(),W=D.clone().cross(U);
      let first;
      for(let j=0;j<7;j++){
        const a=tau*j/7+phase;
        const r=span(t)*(.135+.397*smooth(t*6.4))*range(.88,1.13);
        const q=c.clone().addScaledVector(U,r*cos(a)).addScaledVector(W,r*sin(a));
        const tint=throat.clone().lerp(bronze,smooth(t*3.5)).lerp(cream,t*.78).multiplyScalar(range(.73,.96));
        const id=silk.vertex(q,tint,weight(t),j/7,t);
        if(!j)first=id;
      }
      if(i)join(silk,last,first,7);
      last=first;
    }

    const count=67;
    for(let j=0;j<count;j++){
      const startT=.008+.917*(j+range(.03,.93))/count;
      const endT=Math.min(1,startT+range(.17,.339)*pow(1-startT,.571));
      const a=phase+2.399963*j+range(-.24,.24);
      const D=tangent(axis,startT),U=D.clone().cross(near).normalize();
      const R=U.applyAxisAngle(D,a),W=R.clone().cross(D);
      const extent=span(startT)*range(.82,1.24);
      const width=span(startT)*range(.181,.312);
      const swing=range(-.24,.28);
      const lum=range(.81,1.02);
      function hair(s,w,k=0,extra=0){
        const t=mix(startT,endT,s);
        const r=extent*(.054+1.78*s-.88*s*s+k);
        const q=axis(t).addScaledVector(R,r).addScaledVector(W,width*w+extent*swing*s*s);
        const c=throat.clone().lerp(bronze,smooth(.09+s*1.79+startT*.52))
          .lerp(cream,smooth(.08+s*.95+startT*.23)).lerp(pearl,.76*smooth((s-.56)/.48));
        c.multiplyScalar(lum*(.87+.14*s+extra));
        return silk.vertex(q,c,weight(t)+.041*s,w*.42+.5,s);
      }
      const base=hair(0,0);
      const lo=hair(.36,-.73),hi=hair(.36,.73);
      const left=hair(.619,-1),h1=hair(.666,-.28,.04),h2=hair(.668,.32,.02),right=hair(.616,1);
      silk.face(base,lo,hi);
      silk.face(lo,left,h1);silk.face(lo,h1,h2);silk.face(lo,h2,hi);silk.face(hi,h2,right);
      silk.face(left,hair(range(.79,1.02),-1.08,.035),h1);
      silk.face(h1,hair(range(.94,1.126),-.035,.083,.025),h2);
      silk.face(h2,hair(range(.808,1.047),1.116,-.055),right);
      // Slim edge-on hairs lend a feathery silhouette between the fuller fans.
      const outer=hair(.46,.029,.138),inner=hair(.53,.055,-.119);
      silk.face(base,inner,outer);
      silk.face(outer,inner,hair(range(.936,1.16),.081,.14));
      silk.face(h1,hair(range(1.03,1.22),-.44,.009),inner);
      silk.face(lo,hair(.893,-1.31,.11),left);
    }

    // Small, open basal branches break up the rim of a fully ripened plume.
    // Farther up the axis, scattered guard hairs catch the warm edge light.
    for(let j=0;j<23;j++){
      const t=j<11?rnd()*.062:(j-11)/14+.045;
      const beta=phase+j*2.39996;
      const D=tangent(axis,t),U=D.clone().cross(near).normalize();
      const R=U.applyAxisAngle(D,beta),W=R.clone().cross(D);
      const extent=span(t)*range(1.08,1.36),h=(j<11?range(.094,.228):range(.177,.313))*(1-t*.61);
      const twist=range(-.36,.36);
      function wisp(s,w){
        const q=axis(t+s*h).addScaledVector(R,extent*(1.78*s-.79*s*s))
          .addScaledVector(W,extent*(w+s*s*twist));
        const tint=bronze.clone().lerp(cream,smooth(s+.14)).lerp(pearl,s*s*.58);
        return silk.vertex(q,tint,weight(t+s*h)+.044*s,w+.5,s);
      }
      const o=wisp(0,0),a=wisp(.44,-.067),b=wisp(.49,.079);
      const c=wisp(.78,-.061),d=wisp(.734,.056);
      silk.face(o,a,b);silk.face(a,c,d,b);
      silk.face(c,wisp(1.068,-.119),d);
      silk.face(d,wisp(.99,.122),b);
    }
  }
  // Arranged at different depths, with the smaller, rosy heads on younger stems.
  [
    [-.665,1.345,.158,-1.026,1.952,.203,.108,0],
    [-.592,1.782,-.191,-.753,2.496,-.334,.136,3],
    [-.406,1.542,.401,-.351,2.171,.548,.123,2],
    [-.185,1.923,-.328,-.096,2.771,-.441,.145,3],
    [.043,1.649,.102,.199,2.398,.262,.134,1],
    [.288,1.862,-.263,.522,2.643,-.412,.124,0],
    [.428,1.445,.274,.706,2.113,.383,.139,3],
    [.751,1.591,-.088,1.092,2.283,-.274,.116,2]
  ].forEach(([x,y,z,tx,ty,tz,r,tone])=>panicle(point(x,y,z),point(tx,ty,tz),r,tone,tau*rnd()));
  // A skirt of younger basal shoots and overwintered bent leaves.
  for(let i=0;i<24;i++){
    const a=tau*i/24+range(-.073,.073);
    blade(a,range(.183,.283),range(.198,.413),range(.175,.365),range(1.56,3.079),
      range(.024,.041),i%3===0?5:i%5,6);
  }
  ribbons.finish(root);culms.finish(root);silk.finish(root);
  return root;
}
