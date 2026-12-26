import * as THREE from 'three';

// 빨랫감 담긴 대야. Basin sits on y=0. Pattern pieces are measured in mm.
export const view = [.53,.63,1];
const {sin,cos,PI,abs,pow,min,max}=Math;
const tau=PI*2;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const X=V(1),Y=V(0,1),Z=V(0,0,1);
const C=h=>new THREE.Color(h);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const shade=(a,t)=>a.clone().multiplyScalar(t);
const clamp=n=>min(1,max(0,n));
const oval=(a,y,r)=>V(r*sin(a),y,.845*r*cos(a));
const line=pts=>new THREE.CatmullRomCurve3(pts.map(([x,y,z])=>V(x,y,z)));

export function createProp(){
  const group=new THREE.Group();
  group.name='빨랫감 담긴 대야';
  const bins=[];
  function finish(name,roughness,metalness=0) {
    const b={name,materials:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide}),
      xyz:[],rgb:[],uv:[],ix:[],seams:[]};
    bins.push(b);
    return b;
  }
  const enamel=finish('Spearmint porcelain enamel',.28,.16);
  const iron=finish('Rolled gunmetal rim and bail wire',.38,.68);
  const oak=finish('Turned beech grips',.58);
  const brass=finish('Aged brass washers',.44,.64);
  const cotton=finish('Herringbone linen • warm white and madder stripe',.94);
  const blue=finish('Indigo laundry • faded blue ticking',.91);
  const shirt=finish('Washed vermilion shirt',.93);
  const shell=finish('Mother of pearl buttons',.34,.13);
  const water=finish('Soapy water',.18,.24);
  const foam=finish('Porcelain-white suds',.32,.06);
  const petrol=C(0x14545c),turq=C(0x239e9d),jade=C(0x54cfbe),mint=C(0xabead4);
  const deep=C(0x222b40),navy=C(0x344862),steel=C(0x788b9a),nickel=C(0xbdc9ca);
  const nut=C(0x794020),wood=C(0xaf6930),honey=C(0xe0a454),gold=C(0xeeb963);
  const cocoa=C(0x664132),ivory=C(0xefdaba),flax=C(0xc7a078),sewn=C(0xfff2d7);
  const denim=C(0x3365a4),sky=C(0x78b7da),aqua=C(0xbfe2df),ink=C(0x1d335e);
  const wine=C(0x762128),rust=C(0xc23e2a),coral=C(0xe96840),brick=C(0xab3228);
  const ice=C(0xe1f7ee),pale=C(0x85c9c9);
  function patch(b,n,m,fn,wrap=false,flip=false) {
    const base=b.xyz.length/3;
    for(let j=0;j<=m;j++) {
      for(let i=0;i<=n;i++) {
        const [p,c]=fn(i/n,j/m,i,j);
        b.xyz.push(p.x*.001,p.y*.001,p.z*.001);
        b.rgb.push(c.r,c.g,c.b);
        b.uv.push(i/n,j/m);
        if(i<n && j<m) {
          const k=base+j*(n+1)+i,l=k+n+1;
          if(flip)b.ix.push(k,l,k+1,k+1,l,l+1);
          else b.ix.push(k,k+1,l,k+1,l+1,l);
        }
      }
      if(wrap)b.seams.push([base+j*(n+1),base+(j+1)*(n+1)-1]);
    }
  }
  function lathe(b,profile) {
    patch(b,64,profile.length-1,(u,t,i,j)=>{
      const [r,y,hue]=profile[j],a=u*tau;
      return [oval(a,y,r),shade(hue,.955+.043*cos(4*a+t*2))];
    },true);
  }
  function bead(b,p,r,c,n=10,m=6,frame=[X,Y,Z]) {
    patch(b,n,m,(u,t)=>{
      const a=tau*u,l=(t-.5)*3.141;
      const q=p.clone().addScaledVector(frame[0],sin(a)*r[0]*cos(l))
        .addScaledVector(frame[1],r[1]*sin(l)).addScaledVector(frame[2],cos(a)*r[2]*cos(l));
      return [q,typeof c==='function'?c(u,t):shade(c,.77+.29*t)];
    },true);
  }
  function tube(b,path,radius,color,steps,n=6) {
    const positions=Array.from({length:steps+1},(_,i)=>path(i/steps));
    const frames=[];
    let x;
    for(let i=0;i<=steps;i++) {
      const d=positions[min(steps,i+1)].clone().sub(positions[max(0,i-1)]).normalize();
      if(!x)x=d.clone().cross(abs(d.y)>.9?X:Y);
      x.addScaledVector(d,-d.dot(x)).normalize();
      frames.push([x.clone(),d.clone().cross(x)]);
    }
    patch(b,n,steps,(u,t,i,j)=>{
      const s=typeof radius==='function'?radius(t):radius;
      return [positions[j].clone().addScaledVector(frames[j][0],s*cos(tau*u))
        .addScaledVector(frames[j][1],s*sin(tau*u)),typeof color==='function'?color(u,t):color];
    },true);
  }

  lathe(enamel,[
    [.01,8,petrol],[178,8,petrol],[186,5,turq],[190,0,petrol],[202,0,petrol],
    [206,5,turq],[205,12,jade],[207,15,petrol],[218,16,petrol],[235,21,turq],
    [247,28,turq],[262,42,jade],[279,66,turq],[296,102,turq],
    [305,125,turq],[306,128,mint],[307,132,ivory],[308,135,turq],
    [310,141,turq],[312,145,ivory],[313,149,ivory],[315,153,mint],
    [318,168,turq],[323,190,jade],[325,199,petrol],[318,204,ivory],
    [312,199,ivory],[309,185,mint],[298,144,aqua],[282,104,pale],
    [254,58,pale],[219,31,turq],[.01,31,petrol]
  ]);
  lathe(iron,[
    [318,193,petrol],[327,192,deep],[332,194,navy],[335,199,steel],
    [334,204,navy],[331,208,steel],[325,210,navy],[316,209,deep],
    [311,206,navy],[310,200,deep],[314,197,steel]
  ]);
  // Chips interrupt the painted edge, exposing the dark iron undercoat.
  for(const [a,y,r,w,h] of [[.87,163,317,.035,4],[.91,156,316,.013,2],
    [-1.13,113,301,.027,3],[-.82,185,322,.024,2],[2.58,172,319,.039,4]]) {
    patch(iron,8,2,(u,t)=>{
      const d=h*(2*t-1)*(1+.23*sin(15*u))*sin(PI*u);
      return [oval(a+(2*u-1)*w,y+d,r+1.2+.33*d),t===0?steel:navy];
    });
  }
  for(const s of [-1,1]) {
    const wire=line([[292*s,166,-85],[329*s,177,-88],[372*s,198,-83],
      [384*s,205,-67],[384*s,205,0],[384*s,205,67],
      [372*s,198,83],[329*s,177,88],[292*s,166,85]]);
    tube(iron,t=>wire.getPoint(t),6.3,steel,26,8);
    for(const d of [-1,1]) {
      const p=V(300*s,165,d*85),n=V(s,0,d*.36).normalize(),x=Y.clone().cross(n);
      bead(iron,p,[24,21,6],navy,12,6,[x,Y,n]);
      bead(brass,p.clone().addScaledVector(n,4),[18,16,6],gold,12,6,[x,Y,n]);
      bead(iron,p.clone().addScaledVector(n,9),[11,10,4],steel,10,5,[x,Y,n]);
    }
    const spindle=t=>V(384*s,205,-64+128*t);
    tube(oak,spindle,t=>10+5*pow(sin(PI*t),.6),
      (u,t)=>mix(nut,honey,.34+.19*sin(6*tau*u+1.4*t)+.19*cos(4*tau*u-2*t)+.21*sin(PI*t)),14,14);
    for(const d of [0,1]) {
      tube(brass,t=>spindle(d===0?.093*t:1-.093*t),t=>9+5*pow(sin(PI*t),.33),
        (u,t)=>mix(cocoa,gold,sin(PI*t)),6,12);
    }
  }

  lathe(water,[[303,162,petrol],[295,161,pale],[272,160,turq],[237,162,pale],[.01,160,petrol]]);

  // Gathered fabric under the hanging linens. Three broad folds break up the silhouette.
  function bundle(b,p,r,phase,shadow,lit) {
    patch(b,32,14,(u,t)=>{
      const a=tau*u,l=(t-.5)*3.14;
      const a0=a+.4*l;
      const q=cos(l),buckle=.46*sin(4*a0+phase)+.32*cos(7*a-2*l)+.22*sin(9*a0-4*l);
      const f=(1+(b===shirt?.206:.13)*buckle)*q;
      const point=p.clone().add(V(r[0]*f*sin(a),r[1]*(sin(l)+.19*q*buckle),r[2]*f*cos(a)));
      return [point,mix(shadow,lit,clamp(.12+.72*t+.27*buckle))];
    },true);
  }
  bundle(blue,V(-47,177,-38),[196,71,149],.4,ink,denim);
  bundle(shirt,V(108,192,-46),[129,108,134],.67,wine,rust);
  bundle(cotton,V(-64,183,87),[118,47,88],4.2,flax,ivory);

  // Curved cross-sections keep the folds in the cloth as it rolls over the rim.
  function towel(b,a,controls,base,under,stripe,phase,fringe) {
    const path=line(controls);
    const radial=V(sin(a),0,cos(a)),across=V(cos(a),0,-sin(a));
    function fold(u,t) {
      const p=path.getPoint(t),d=path.getTangent(t);
      const f=u*2-1,q=tau*u;
      const ridges=.66*cos(q*3+.61*sin(6*t+phase))+.24*sin(q*5+3*t+phase)
        +.36*cos(q*2-.93*t-1.5)+.19*sin(6*q+1.2*t);
      const lift=(9+9*sin(PI*t)+4*pow(t,4))*(.58+ridges);
      const bend=Math.atan2(d.y,d.x);
      const w=p.z*(1+.04*sin(phase+4*t));
      const r=p.x*(1-.069*f*f)-lift*sin(bend);
      const y=p.y+lift*cos(bend)+8*sin(q+phase)+13*f*pow(t,4)+4*sin(q*3+phase)*pow(t,5);
      const point=radial.clone().multiplyScalar(r).addScaledVector(across,
        f*w+10*sin(4*t+phase)+5*pow(t,4)*cos(3*q+phase)).addScaledVector(Y,y);
      point.z*=.845;
      const light=.79+.173*ridges+.047*cos(2*q+.2);
      return [point,light];
    }
    const rows=[0,.058,.115,.165,.219,.277,.333,.386,.444,.499,.55,.602,.66,
      .699,.741,.77,.785,.787,.806,.809,.825,.828,.87,.873,.889,.892,.912,.915,.943,.977,1];
    patch(b,32,rows.length-1,(u,v,i,j)=>{
      const t=rows[j],[p,w]=fold(u,t);
      const dyed=(t>.785&&t<.809)||(t>.825&&t<.873)||(t>.889&&t<.915);
      const c=dyed?stripe:mix(under,base,.84+.14*cos(t*5.6));
      return [p,shade(c,w*(i===0||i===32?.72:1))];
    });
    for(const u of [0,1]) {
      // A return fold disappears into the pile on each side of the towel.
      patch(b,8,16,(s,v)=>{
        const t=.63*v;
        const [p,w]=fold(u,t);
        const factor=s*clamp((.63-t)*11);
        const r=sin(PI*factor);
        const q=p.clone().lerp(V(.68*p.x,167,.78*p.z),factor);
        const wrinkle=sin(5*PI*s+1.23*cos(v*9));
        q.addScaledVector(across,(u-.5)*r*(19+9*wrinkle+7*sin(v*tau*2.5)));
        return [q,shade(mix(base,under,.37+factor*.63),w*(.72+.21*wrinkle))];
      });
      tube(b,t=>fold(u,t)[0],3.4,under,30);
      if(!fringe) {
        tube(b,t=>fold(u===0?.09375:.90625,t)[0],1.43,sky,36,5);
      }
    }
    tube(b,u=>fold(u,1)[0],3.7,base,32);
    if(fringe) {
      for(let i=0;i<19;i++) {
        const u=(i+.5)/19,p=fold(u,1)[0];
        const end=p.clone().addScaledVector(Y,-9-4*cos(i*1.72)).addScaledVector(across,3*sin(i*4.3));
        tube(b,t=>p.clone().lerp(end,t),t=>1.9+.9*t,shade(base,.8+.1*sin(i*2.1)),2,5);
      }
    }
  }
  towel(blue,-2.16,[
    [-11,217,68],[41,305,92],[118,333,114],[201,276,125],[267,235,115],
    [322,232,107],[348,205,105],[350,176,98],[343,147,91]
  ],denim,ink,aqua,1.2,false);
  towel(cotton,-.12,[
    [-47,241,63],[22,288,92],[102,288,113],[180,257,124],[254,226,123],
    [312,232,125],[347,211,124],[351,172,124],[341,122,123],[328,62,122]
  ],ivory,flax,brick,.44,true);

  // The red sleeve sweeps down toward the water and ends in a turned button cuff.
  const sleeve=line([[81,216,-78],[95,275,-99],[127,314,-84],[141,317,-28],
    [150,283,29],[177,244,83],[192,215,123],[195,204,151]]);
  function sleevePoint(u,t,extra=0) {
    const a=tau*u,p=sleeve.getPoint(t),d=sleeve.getTangent(t);
    const x=X.clone().addScaledVector(d,-d.x).normalize(),y=d.clone().cross(x).normalize();
    const f=(1+.11*cos(5*a+t*5)+.086*sin(3*a+6*t))*(1-.19*t)*clamp(.09+4.7*t);
    const r=1+.125*sin(t*31+sin(a)*2.6)*sin(PI*t);
    return p.addScaledVector(x,(74*f*r+extra)*cos(a)).addScaledVector(y,(43*f*r+extra)*sin(a));
  }
  patch(shirt,24,22,(u,v)=>{
    const t=.807*v;
    const shade0=.42+.24*sin(tau*u)+.16*cos(5*tau*u+5*t)+.23*sin(t*31+sin(tau*u)*2.6);
    return [sleevePoint(u,t),mix(wine,coral,clamp(shade0))];
  },true);
  const cuff=[[.797,1,wine],[.805,6,coral],[.84,8,rust],[.94,8,brick],[.993,7,coral],[1,5,rust],[1,-4,wine]];
  patch(shirt,24,cuff.length-1,(u,v,i,j)=>{
    const [t,s,c]=cuff[j];
    return [sleevePoint(u,t,s),shade(c,.89+.15*sin(tau*u))];
  },true);
  patch(shirt,24,3,(u,t)=>[sleevePoint(u,1,-4).lerp(sleeve.getPoint(.886),t*.999),shade(wine,.59)],true);
  tube(shirt,t=>sleevePoint(.17,.805+.185*t,8.4),2.2,coral,7);
  tube(shirt,t=>sleevePoint(.36,t*.81,.8),1.75,coral,22);
  tube(shirt,t=>sleevePoint(t,.809,7.1),1.4,wine,24);
  for(let k=0;k<15;k++) {
    tube(shirt,t=>sleevePoint(.027+(k+t*.64)*.031,.963,8.5),.79,flax,2,4);
  }
  const stud=sleevePoint(.216,.911,8),n=stud.clone().sub(sleeve.getPoint(.911)).normalize();
  const side=V(1).cross(n).normalize(),up=n.clone().cross(side);
  bead(shell,stud,[9,9,3.4],sewn,12,6,[side,up,n]);
  for(const d of [-1,1])bead(shirt,stud.clone().addScaledVector(n,3.3).addScaledVector(side,d*2.9),
    [1.55,1.55,.75],wine,6,4,[side,up,n]);

  const clusters=[[.36,245,21],[.465,262,13],[.635,257,18],[.85,274,12],[1.25,234,13],[-.66,255,18],[-.98,261,11],
    [-1.38,264,12],[2.09,255,17],[2.47,265,18],[3.01,249,16]];
  let seed=419;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(const [a,r,s] of clusters){
    for(let i=0;i<6;i++) {
      const rad=i===0?s:s*(.26+.56*rnd());
      const angle=a+(i-2.5)*.057;
      const p=oval(angle,162+.41*rad,min(290-rad,r+43*(rnd()-.5)));
      bead(foam,p,[rad,rad*.84,rad],(u,t)=>mix(pale,ice,t),8,5);
      if(i<2)bead(foam,p.clone().add(V(-.35*rad,.58*rad,.55*rad)),
        [.19*rad,.19*rad,.19*rad],sewn,6,4);
    }
  }

  for(const b of bins) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.ix);
    g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(const [i,j] of b.seams) {
      const n=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
      normals.setXYZ(j,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(g,b.materials);
    mesh.name=b.name;
    group.add(mesh);
  }
  return group;
}
