import * as THREE from 'three';

// The Windborne Post • silverwing riding boots. The last and patterns are in cm.
export const view = [0.55, 0.425, 1.0];

const pi = Math.PI, tau = 2 * pi;
const { sin, cos, abs, sqrt, pow, exp, max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = V(1), Y = V(0,1), Z = V(0,0,1);
const plus = (p, u, a = 1) => p.clone().addScaledVector(u, a);
const diff = (p, q) => p.clone().sub(q);
const cross = (p, q) => V().crossVectors(p, q).normalize();
const lerp = (a, b, t) => a + (b - a) * t;
const sat = x => min(1, max(0, x));
const smooth = x => (x=sat(x), x*x*(3-2*x));
const gauss = x => exp(-x*x);
const spow = (x, t) => Math.sign(x) * pow(abs(x), t);
const bez = (a, b, c, d, t) => (1-t)**3*a + 3*t*(1-t)**2*b + 3*t*t*(1-t)*c + t**3*d;
const point = (o, u, v, n, x, y, z) => plus(plus(plus(o,u,x),v,y),n,z);
const swatch = c => typeof c === 'number' ? new THREE.Color(c) : c;
const wash = (c, f) => swatch(c).clone().multiplyScalar(f);
const mix = (c, d, t) => swatch(c).clone().lerp(swatch(d), sat(t));
const brass = 0xe29538, glint = 0xffd675, pit = 0x793218, caramel = 0xcd6936;

// Each material receives one indexed mesh per boot. Profiles use shared vertices
// across their closing seam, with extra rows to hold the edges of the bevels.
function makeWorkshop() {
  const batches = [];
  const finish = (name, roughness, metalness, extra) => {
    const mat = new THREE.MeshStandardMaterial({
      name, roughness, metalness, vertexColors:true, side:THREE.DoubleSide, ...extra
    });
    const batch = {mat, p:[], c:[], uv:[], index:[]};
    batches.push(batch);
    return batch;
  };
  const hide = finish('Burnished chestnut calfskin', 0.54, 0.025);
  const sole = finish('Stacked saddle-leather soles', 0.73, 0.01);
  const teal = finish('Petrol blue folded morocco', 0.51, 0.055);
  const thread = finish('Honey waxed linen', 0.77, 0);
  const gold = finish('Raised and chased old gold', 0.335, 0.63);
  const silver = finish('Frost silver flight feathers', 0.36, 0.47);
  const enamel = finish('Midnight blue fired enamel', 0.28, 0.31);
  const jewel = finish('Faceted wind opals', 0.196, 0.245, {
    emissive:0x008b94, emissiveIntensity:0.35, flatShading:true
  });

  function grid(mat, n, m, sample, closed=false, flip=false) {
    const base = mat.p.length / 3, row = closed ? n : n+1;
    for (let j=0; j<=m; j++) for (let i=0; i<row; i++) {
      const [p,c] = sample(i/n, j/m, i, j);
      const s = swatch(c);
      mat.p.push(p.x,p.y,p.z); mat.c.push(s.r,s.g,s.b); mat.uv.push(i/n,j/m);
    }
    for (let j=0; j<m; j++) for (let i=0; i<n; i++) {
      const a = base+j*row+i, b = base+j*row+(i+1)%row;
      if (flip) mat.index.push(a,a+row,b, b,a+row,b+row);
      else mat.index.push(a,b,a+row, b,b+row,a+row);
    }
  }
  function spin(mat, o, a, b, shape, sides=24, phase=0) {
    const n = cross(a,b);
    grid(mat,sides,shape.length-1, (u,v,i,j) => {
      const [r,d,c] = shape[j], t = phase+u*tau;
      return [point(o,a,b,n,r*cos(t),r*sin(t),d),c];
    },true);
  }
  function cord(mat, path, count, radius, color, sides=7, hint=Y) {
    let r;
    const pathSample = [];
    for (let j=0; j<=count; j++) {
      const t=j/count, p=path(t), dir=diff(path(min(1,t+.0005)),path(max(0,t-.0005))).normalize();
      if (!r) r = abs(hint.dot(dir))>.99 ? (abs(Y.dot(dir))>.94?X:Y) : hint;
      const s=cross(dir,r);
      r = cross(s,dir);
      pathSample.push([p,r,s,typeof radius==='function' ? radius(t) : radius]);
    }
    grid(mat,sides,count,(u,t,i,j)=>{
      const [p,a,b,R]=pathSample[j];
      const k = typeof color === 'function' ? color(t,u) : color;
      return [plus(plus(p,a,R*cos(u*tau)),b,R*sin(u*tau)), wash(k,.89+.13*cos(u*tau))];
    },true);
  }
  function stitch(path, count, radius=.044, c=0xffc482) {
    for(let i=0;i<count;i++) {
      const a=path((i+.15)/count), b=path((i+.84)/count);
      cord(thread,t=>a.clone().lerp(b,t),1,radius,c,4);
    }
  }
  function assemble() {
    const boot = new THREE.Group();
    for (const b of batches) {
      if(!b.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      g.setIndex(b.index);
      g.computeVertexNormals();
      const item = new THREE.Mesh(g,b.mat);
      item.name = b.mat.name;
      boot.add(item);
    }
    return boot;
  }
  return {hide,sole,teal,thread,gold,silver,enamel,jewel,grid,spin,cord,stitch,assemble};
}

// The last rolls up at the toes, has a sprung arch, and sits flat on a short heel.
function tread(z) {
  return .22+1.64*(1-smooth((z-1)/8.4))+.43*gauss((z-3.2)/2.15)+1.09*max(0,(z-15.3)/8)**2;
}
const taper = (z,c) => 1+.132*c-.125*gauss((z-4)/3.5)-.049*max(0,-c)-.142*max(0,c)**3;
function soleEdge(t, expansion, h) {
  const c=cos(t), z=8.13+(14.67+expansion)*c;
  const x=(5.76+expansion)*spow(sin(t),.646)*taper(z,c);
  return V(x,h+tread(z),z);
}
function makeSoles(w) {
  const {sole,gold,grid,cord,stitch}=w;
  const layers = [
    [-.45,.02,0x311923],[-.03,0,0x24141e],[.21,.11,0x422433],[.34,.35,0x341a23],
    [.34,.79,0x48252a],[.24,.89,0x1d1320],[.23,.98,0x753625],[.31,1.08,0xa04f2e],
    [.32,1.31,0xb55d30],[.27,1.42,0x743322],[.27,1.5,0x351824],[.44,1.63,0x78341b],
    [.45,1.99,0xb46336],[.32,2.14,0xe69854],[-.04,2.21,0x8d431d],[-.35,2.08,0x381c22]
  ];
  grid(sole,52,layers.length-1,(u,v,i,j)=>{
    const [r,h,c]=layers[j];
    return [soleEdge(u*tau,r,h), wash(c,.91+.11*sin(14*u+.9))];
  },true);
  // Underside of the welt, including the instep and separated rubber tread bars.
  grid(sole,14,36,(u,v)=>{
    const p=soleEdge(pi*(.99999-.99998*v),-.432,.022);
    p.x*=1.999*u-.9995;
    return [p,mix(0x6e392b,0x301c25,abs(2*u-1))];
  });
  for (let k=0;k<8;k++) {
    const z=8.43+1.7*k;
    grid(sole,10,5,(u,v,i,j)=>{
      const zz=z+[-.53,-.44,-.29,.29,.44,.53][j]-.4*abs(2*u-1);
      const x=soleEdge(Math.acos((zz-8.13)/14.67),-1.07,0).x*(2*u-1);
      return [V(x,tread(zz)+.065-.266*sin(pi*v)**.6*(i===0||i===10?-.2:1),zz), j===1?0x643933:0x281b24];
    });
  }
  const heel=[
    [.03,.013,0x231421],[.12,.09,0x422935],[.21,.37,0x3b212a],[.12,.51,0x251423],
    [.12,.61,0x7f3926],[.2,.71,0xb36337],[.25,1.45,0x8f432d],[.24,1.59,0x51201b],
    [.34,1.72,0xcf773d],[.38,2.55,0x351926]
  ];
  grid(sole,32,heel.length-1,(u,v,i,j)=>{
    const [r,h,c]=heel[j], a=u*tau, zz=spow(cos(a),.59);
    return [V((4.06+r)*spow(sin(a),.67)*(.89+.108*zz),h,-1.82+(4.51+r)*zz),c];
  },true);
  grid(sole,10,14,(u,v)=>[V(4.09*(2*u-1)*spow(sin(pi*(.00001+.99998*v)),.67)*(.89+.108*spow(-cos(pi*v),.59)),
    .012,-1.82+4.54*spow(-cos(pi*v),.59)),0x331c24]);
  cord(gold,t=>soleEdge(tau*t,.348,1.27),64,.049,0xedac56,5);
  stitch(t=>soleEdge(tau*t,.187,2.182),84,.046,0xf3c283);
}

// Rings from the insole through the vamp, ankle folds, and calf.
// height, back, toe, half width, superellipse exponent, sole influence, shade
const last = [
  [1.97,-6.54,22.71,5.64,.65,1,0x48202a],
  [2.76,-6.55,22.74,5.69,.655,.994,0x793323],
  [4.17,-6.53,22.58,5.76,.678,.93,0x9b482b],
  [5.28,-6.37,22.05,5.73,.72,.78,0xb1552c],
  [6.28,-6.31,20.78,5.61,.766,.63,0xbc6136],
  [6.97,-6.27,18.44,5.46,.79,.5,0xb95930],
  [7.52,-6.18,15.11,5.28,.814,.4,0xa34728],
  [8.41,-6.09,12.49,5.09,.86,.31,0x843023],
  [9.89,-5.92,10.5,4.95,.88,.17,0x974229],
  [11.8,-5.85,8.95,4.83,.89,.07,0x803221],
  [13.59,-5.89,7.71,4.65,.91,0,0x682427],
  [14.95,-5.91,6.96,4.58,.92,0,0x843122],
  [15.87,-6.32,6.85,4.94,.94,0,0xab5431],
  [16.43,-6.35,6.8,4.85,.94,0,0x953b26],
  [16.78,-5.92,6.54,4.46,.94,0,0x522027],
  [17.24,-6.12,6.57,4.72,.94,0,0x8f3823],
  [17.88,-6.4,6.64,4.9,.94,0,0xba5734],
  [18.43,-6.34,6.64,4.77,.94,0,0x8f3824],
  [18.93,-6.15,6.57,4.63,.94,0,0x692726],
  [20.18,-6.43,6.7,4.78,.94,0,0xa34a2a],
  [21.88,-6.94,6.8,5.13,.95,0,0xbe6036],
  [23.76,-7.57,6.99,5.54,.95,0,0xad4c2b],
  [25.64,-8.04,7.12,5.85,.96,0,0x732523],
  [28.57,-8.36,7.22,6.15,.96,0,0x431827],
  [32.85,-8.43,7.26,6.17,.96,0,0x401b23]
];
function upper(a,k) {
  const idx=min(last.length-2,max(0,Math.floor(k))), t=k-idx;
  const read=d=>lerp(last[idx][d],last[idx+1][d],t);
  const c=cos(a), z=lerp(read(1),read(2),.5+.5*c), foot=1-smooth((k-3)/8);
  const x=read(3)*spow(sin(a),read(4))*lerp(1,taper(z,c),foot);
  const folds=smooth((k-9)/3)*(1-smooth((k-16)/4));
  const y=read(0)+tread(z)*read(5)+folds*(.51*sin(2*a+.33*k)+.28*sin(3*a-.24*k));
  return V(x,y,z);
}
function outside(a,k,d) {
  const p=upper(a,k);
  if(!d) return p;
  const u=diff(upper(a+.005,k),upper(a-.005,k));
  const v=diff(upper(a,k+.037),upper(a,k-.037));
  return plus(p,cross(u,v),d);
}
function makeUpper(w) {
  const {grid,hide,cord,gold,stitch,spin}=w;
  grid(hide,52,last.length-1,(u,v,i,j)=>{
    const a=u*tau;
    return [upper(a,j),wash(last[j][6],.935+.1*sin(a*4+v*4)+.066*cos(a*7-v*11)+.042*sin(a*15+v*14))];
  },true);
  // Separate toe and heel counters. The toe reaches a point towards the instep.
  for(const front of [true,false]) {
    const shape = (s,v,lift) => {
      const a = (front?0:pi) + s*(front?1.146:1.12);
      const end = front ? 6.32-6.153*pow(abs(s),2.25)-.64*gauss(s*4.2) :
                         8.95-9.11*pow(abs(s),2.36)+.33*cos(s*2*pi);
      return outside(a,lerp(.14,end,v),lift);
    };
    grid(hide,36,15,(u,v,i,j)=>{
      const s=2*u-1, rim=min(1-v,1-abs(s));
      const c=front ? mix(0x863522,0xe9833d,.13+.77*v-.39*s*s) :
                      mix(0x58202a,0xad4925,v);
      return [shape(s,v,rim<=0?.04:.151),wash(c,(rim===0?.58:1)*(.93+.06*sin(13*u)+.038*cos(14*v+32*u)))];
    });
    const arc=(t,h=.17)=>shape(2*t-1,1,h);
    cord(hide,t=>arc(t,.12),50,.191,front?0x6f2821:0x592025);
    cord(hide,t=>arc(t,.26),50,.076,front?0xf89a52:caramel,6);
    stitch(t=>shape((2*t-1)*.943,.921,.199),32,.059,front?0xffd199:0xffbe76);
    if(!front) for(const side of [-1,1]) {
      for(const k of [1.9,3.6]) {
        const a=pi+.64*side, p=outside(a,k,.2);
        const n=diff(outside(a,k,1),upper(a,k)).normalize();
        spin(gold,p,cross(Y,n),cross(n,cross(Y,n)),[[.29,-.05,pit],[.29,.045,brass],[.21,.13,glint],[.008,.153,brass]],10);
      }
    }
  }
  // The small stamped chevron picks up the shape of the flying seal.
  for(const side of [-1,1]) {
    applique(w,(t,s,d)=>{
      const a=(.018+t*.545)*side;
      const k=3.4+1.39*t-.398*t*t+.323*s*pow(1.025-t,.739);
      return outside(a,k,.189+d);
    },17,0xb65525,0xfbb456);
  }
  const toeFace=diff(upper(0,3.7),upper(0,3.17)).normalize();
  spin(gold,outside(0,3.49,.228),X,plus(V(),toeFace,1.26),
    [[.726,-.116,pit],[.692,.12,brass],[.551,.17,glint],[.429,.121,0x8c3b17],[.012,.268,0xe59238]],4);
  // Raised back stay with turned-under edges.
  const stay=(s,v,d)=>outside(pi+.26*s,lerp(.25,22.88,v),d);
  grid(hide,8,38,(u,v,i)=>{
    const edge=min(i,8-i);
    return [stay(2*u-1,v,[.177,.32,.345,.35,.362][edge]),[0x481826,0x84311e,0xb1542c,0xa04628,0x783327][edge]];
  });
  for(const side of [-1,1]) stitch(t=>stay(side*.61,t,.365),26,.048,0xf4a657);
}

function laceUp(w) {
  const {hide,teal,thread,gold,grid,spin,cord,stitch}=w;
  const tongue=(a,k,d)=>plus(upper(a,k),V(sin(a)*1.22,0,cos(a)),d);
  const beltCentre=a=>10.39-2.86*pow(max(cos(a),0),1.74);
  grid(teal,14,33,(u,v)=>{
    const a=(2*u-1)*.57;
    return [tongue(a,lerp(beltCentre(a),22.89,v),.25),wash(mix(0x22556a,0x131a2c,abs(2*u-1)),.84+.12*cos(v*32))];
  });
  const eyeK=[9.28,10.95,15.11,18.86,20.36,21.83];
  for(const sign of [-1,1]) {
    grid(hide,8,35,(u,v,i)=>{
      const a=sign*(.323+.385*u), k=lerp(beltCentre(a),22.78,v);
    const d=[.241,.37,.417,.443,.44,.437,.435,.392,.009][i]*smooth(v*23.8);
      const c=[0x612326,0xb15a30,0xd47438,0xb95929,0x954320,0xac4e21,0xc56030,0x944422,0x45141c][i];
      return [tongue(a,k,d),wash(c,.91+.13*cos(v*14))];
    },false,sign<0);
    stitch(t=>tongue(sign*.653,lerp(beltCentre(.653)+.6,22.81,t),.405),18,.036,0xffb663);
    for(const k of eyeK) {
      const o=tongue(sign*.477,k,.435);
      const a=diff(tongue(sign*.477+.02,k,.43),tongue(sign*.477-.02,k,.43)).normalize();
      const b=diff(tongue(sign*.477,k+.17,.43),tongue(sign*.477,k-.17,.43));
      const n=cross(a,b);
      spin(gold,o,a,cross(n,a),[
        [.57,-.115,0x4f2022],[.555,.078,brass],[.451,.177,glint],[.322,.14,brass],
        [.285,.103,0x652c23],[.024,.123,0x2b181f]
      ],12);
    }
  }
  for(let j=1;j<eyeK.length;j++) for(const sign of [-1,1]) {
    const a=eyeK[j-1], b=eyeK[j];
    cord(thread,t=>{
      const zLift=.526+.34*pow(sin(pi*t),.41)+(sign>0?.40:0)*sin(pi*t);
      return tongue(sign*lerp(-.477,.477,t),lerp(a,b,t),zLift);
    },16,t=>.164+.031*sin(t*pi),(t,u)=>mix(0xcd7726,0xffcf78,.19+.78*sin(t*pi)),8,Z);
  }
  cord(thread,t=>tongue(lerp(-.477,.477,t),eyeK[0],.55+.24*sin(t*pi)),16,.172,0xe9a446,8,Z);

  // A sloping instep belt follows the shape of the last around to the heel.
  function belt(a,s,d=0) {
    const f=pow(max(cos(a),0),1.74);
    const k=beltCentre(a) + s*(.797-.227*f);
    return outside(a,k,.28+.32*smooth((f-.47)*2.4)+d);
  }
  grid(hide,64,8,(u,v,i,j)=>{
    const row=min(j,8-j);
    return [belt(u*tau,2*v-1,[.01,.164,.195,.187,.18][row]),
      [0x381620,0xd37332,0x89321f,0x5e2120,0x672321][row]];
  },true);
  for(const edge of [-1,1]) {
    cord(hide,t=>belt(t*tau,edge*.945,.066),64,.102,0x662320,6);
    stitch(t=>belt(t*tau,edge*.69,.193),47,.038,0xf7b065);
  }
  const buckle=(u,v,d=.47)=>belt(.194+.319*u,1.183*v,d);
  cord(gold,t=>buckle(spow(cos(t*tau),.44),spow(sin(t*tau),.44)),36,.239,
    (t,u)=>mix(brass,glint,.53+.39*cos(t*tau)),8);
  cord(gold,t=>buckle(-.012,2*t-1,.443),9,.134,0xd38733,7);
  cord(gold,t=>buckle(1.074*t,.05,.5+.223*t),9,t=>.14-.05*t,glint,8);
  for (const a of [-.701,-.49,-.275]) {
    const n = diff(belt(a,0,1),belt(a,0,0)).normalize();
    const e = cross(Y,n);
    spin(gold,belt(a,0,.218),e,cross(n,e),[[.16,0,brass],[.13,.071,glint],[.025,.048,0x2c1318]],9);
  }
}

function cuff(a,v,r=0) {
  const c=cos(a), s=sin(a);
  const low=26.81-2.65*pow(max(0,c),15)-1.48*pow(max(0,-c),8)-.62*cos(3*a+.53);
  const high=34.23-.67*cos(2*a+.65)-.47*c+.41*sin(a);
  const flare=(1-v)**2+.088*cos(4*a+.3);
  return V((6.816+.92*flare+r)*s,lerp(low,high,v),-.65+(8.21+.942*flare+r)*c);
}

function opal(w,o,a,b,r,sides=8,phase=0) {
  const {gold,jewel,spin,grid}=w, n=cross(a,b);
  spin(gold,o,a,b,[
    [1.227*r,-.21*r,0x752e1d],[1.232*r,.028*r,brass],[1.113*r,.171*r,glint],
    [.974*r,.171*r,0xffdf80],[.94*r,.106*r,pit]
  ],sides,phase);
  const rings = [[.965,.117,0x008086],[.844,.32,0x06e9ec],[.456,.55,0x5bfff3],[.001,.555,0xaffff5]];
  grid(jewel,sides,3,(u,v,i,j)=>{
    const [rr,h,c]=rings[j], t=tau*u+phase;
    return [point(o,a,b,n,r*rr*cos(t),r*rr*sin(t),r*h),wash(c,.722+.26*sin(t)+.219*cos(3*t))];
  },true);
}

// Narrow stamped motifs, modelled in relief so they catch the light on turns.
function applique(w,at,n=18,base=brass,edge=glint) {
  w.grid(w.gold,4,n,(u,t,i)=>{
    const p=at(t,2*u-1,[0,.035,.072,.035,0][i]);
    return [p,[pit,base,edge,base,pit][i]];
  });
}
function makeCuff(w) {
  const {grid,teal,gold,hide,cord,stitch,spin} = w;
  const folds=[
    [.061,-1.44,0x1b1930],[.019,-.583,0x062f39],[.002,-.13,0x103442],
    [.012,.048,0x1a6569],[.049,.089,0x1c8681],[.068,.099,0x0a3b4b],
    [.141,.067,0x122e46],[.172,.064,0x1a7881],[.211,.024,0x2b948b],
    [.414,-.008,0x167281],[.732,.03,0x16607a],[.9,.097,0x1c858b],
    [.981,.089,0x35a59d],[1.022,.039,0x58c0af],[1.058,-.195,0x3fa49f],[1.056,-.65,0x1b6770]
  ];
  grid(teal,64,folds.length-1,(u,v,i,j)=>{
    const [p,r,col]=folds[j],a=tau*u;
    return [cuff(a,p,r),wash(col,.932+.128*cos(5*a+v*1.9)+.059*cos(11*a-4*v))];
  },true);
  const lining = [
    [1.056,-.65,0xe4a35e],[1.047,-.891,0xc66c34],[1.011,-1.16,0x8d4325],
    [.974,-1.25,0x622326],[.944,-1.256,0xa05932],[.903,-1.26,0x613027],
    [.53,-1.48,0x2d1826],[.21,-1.749,0x181220],[-.11,-1.907,0x130f1a]
  ];
  grid(hide,48,lining.length-1,(u,v,i,j)=>{
    const [p,r,col]=lining[j];
    return [cuff(u*tau,p,r),wash(col,.91+.093*cos(5*tau*u))];
  },true);
  grid(hide,44,1,(u,v)=>[cuff(tau*u,-.065,-1.75).lerp(V(0,22,0),v*.995),0x170d1a],true);
  cord(gold,t=>cuff(t*tau,.034,.072),76,.182,(t,u)=>mix(brass,glint,.49+.34*sin(t*17)),8);
  cord(gold,t=>cuff(t*tau,.158,.092),76,.082,0xffc967,6);
  cord(hide,t=>cuff(t*tau,.949,.139),70,.143,0x113d4a,6);
  cord(gold,t=>cuff(t*tau,.953,.242),70,.074,0xe8a347,6);
  stitch(t=>cuff(t*tau,.233,.049),57,.041,0x9dd597);
  // The post's winged seal spans the low point on the front of the fold.
  for(const sign of [-1,1]) {
    for(let j=0;j<3;j++) {
      applique(w,(t,s,d)=>{
        const half=(.07-.007*j)*pow(.012+sin(t*pi),.6);
        const a=sign*(.074+t*(1.047-.216*j));
        const v=.532-.063*j+.283*t-.114*j*sqrt(t)+s*half;
        return cuff(a,v,.122+d);
      });
    }
  }
  const o=cuff(0,.53,.272), a=V(1,0,0),b=V(0,1,-.116).normalize();
  spin(gold,o,a,plus(V(),b,1.47),[[1.965,-.313,0x742719],[1.92,.006,brass],
    [1.685,.167,glint],[1.632,.158,brass],[1.44,.068,0x1e2731],[.095,.058,0x1e282f]],4);
  opal(w,plus(o,cross(a,b),.175),a,plus(V(),b,1.48),1.044,4);
  const rear=cuff(pi,.559,.217);
  spin(gold,rear,V(-1,0,0),Y,[[1.348,-.26,pit],[1.18,.078,glint],[.81,.151,brass],[.06,.225,glint]],4);
}

function makeWings(w) {
  const {silver,grid,spin,gold,enamel,cord}=w;
  // A tilted fan. Positive u runs out past the heel, positive n towards the viewer.
  const O=V(6.45,13.69,.46), U=V(.555,0,-.832).normalize(), N=cross(U,Y);
  const wing=(u,y,d)=>point(O,U,Y,N,u,y,d);
  const primaries = [
    [1.19,2.68, 5.23,14.46,13.53,15.17,18.28,25.6,2.74],
    [1.56,2.36, 5.68,13.13,16.79,12.72,22.33,21.25,2.72],
    [1.82,2.05, 6.92,11.02,18.17,9.71,24.21,15.89,2.61],
    [1.98,1.76, 8.23,8.43, 18.41,6.33, 23.89,10.28,2.51],
    [2.03,1.47, 8.62,5.39, 16.65,3.16, 21.98,5.12,2.42],
    [1.82,1.28, 7.61,3.41, 13.84,.09, 17.92,.56,2.16],
    [1.6,.19,   6.21,1.01, 8.68,-1.94, 13.22,-2.75,1.91]
  ];
  const coverts = [
    [.37,1.73, .56,8.55,7.36,11.14,8.17,15.63,2.08],
    [.7,1.37, 2.46,7.94,8.35,8.72,11.72,12.77,1.97],
    [.95,1.15, 3.54,6.74,10.88,6.94,13.26,9.16,1.93],
    [1.35,.77, 5.02,4.24,10.47,4.41,13.27,5.59,1.84],
    [1.3,.26, 4.93,2.17,9.14,1.95,11.89,2.18,1.76],
    [1.22,-.53, 4.71,1.14,7.41,-.82,9.72,-.96,1.58]
  ];
  // Transverse section, through the turned edge over the quill and back along
  // the underside. The two sides carry separately graduated oxidised silver.
  const vane=[
    [-1,0,0x3c6483],[-.956,.065,0x97c0d6],[-.79,.106,0xabcde0],
    [-.34,.142,0x7aabc9],[-.09,.158,0x51809e],[-.034,.225,0xc0e6ed],
    [.004,.327,0xfefceb],[.047,.224,0xdbeef8],[.12,.169,0xe0f5ff],
    [.63,.137,0xcce7f1],[.934,.093,0xe5fbfa],[1,.012,0xeffffd],
    [.97,-.064,0x497495],[.58,-.12,0xa9cedd],[.07,-.147,0xc9e9f7],
    [.004,-.221,0xfefef5],[-.122,-.134,0x5b89a7],[-.81,-.102,0xb5dbe6],[-.96,-.066,0x769fb5]
  ];
  function feather(f,i,short,reverse=false) {
    const m=reverse?12:short?16:23, depth=reverse?(-1.49-.231*i):(short?2.065:.0)-i*(short?.308:.353);
    const curve=(k,t)=>bez(f[k],f[k+2],f[k+4],f[k+6],t);
    const slit=m-6+(i%3);
    const section=reverse?[0,2,4,6,8,10,11,13,16,18].map(j=>vane[j]):vane;
    grid(silver,section.length,m,(u,t,j,k)=>{
      const [b,h,tint]=section[j];
      const x=curve(0,t),y=curve(1,t);
      const dx=curve(0,t+.001)-curve(0,t-.001),dy=curve(1,t+.001)-curve(1,t-.001);
      const len=sqrt(dx*dx+dy*dy);
      const width=f[8]*pow(.002+sin(pi*t),.594)*(1.084-.319*t);
      const nick=!short&&k===slit?pow(max(0,-b),4):0;
      const wide=width*(b+.359*nick)*(b>0?1:.83);
      const drift=nick*.57;
      const q = x + (-dy*wide+dx*drift)/len;
      const v = y + (dx*wide+dy*drift)/len;
      const d = depth+.037*x + (reverse?-1:1)*((short?.81:1)*h+.075*(1-b*b))*(.037+.96*pow(sin(t*pi),.434));
      const base = short?0x155674:0x204569;
      const highlight = short?mix(tint,0x5dc8d6,.216*(1-t)):tint;
      const paint=mix(base,highlight,smooth((t-(short?.05:.176))/(short?.64:.59)));
      return [wing(q,v,d),wash(paint,(.96+.116*gauss((t-.73)*9)+.055*cos(13*t+i))*(1-.21*nick))];
    },true,!reverse);
  }
  primaries.forEach((f,i)=>feather(f,i,false));
  coverts.forEach((f,i)=>feather(f,i,true));
  coverts.forEach((f,i)=>feather(f,i,true,true));

  // Golden leading edge and the three swept rails that protect the quill roots.
  const rails=[
    [-.48,2.45,-.45,6.62,4.27,10.2,5.84,12.96,.735],
    [.31,2.41,1.81,6.72,4.51,6.76,7.48,9.26,.622],
    [1.71,1.21,4.39,4.25,6.15,3.95,8.94,5.47,.55],
    [1.87,.35,4.72,2.09,6.09,1.23,8.83,1.96,.469]
  ];
  for(let i=0;i<rails.length;i++) {
    const f=rails[i];
    const r=(k,t)=>bez(f[k],f[k+2],f[k+4],f[k+6],t);
    const rail=(t,s,h)=>{
      const dx=r(0,t+.001)-r(0,t-.001),dy=r(1,t+.001)-r(1,t-.001);
      const wide=f[8]*s*pow(1.01-t,.627)/sqrt(dx*dx+dy*dy);
      return wing(r(0,t)-dy*wide,r(1,t)+dx*wide,2.61-.089*i-(.046+.123*i)*t+h);
    };
    grid(gold,8,14,(u,t,j)=>{
      const b=tau*u;
      return [rail(t,cos(b),.251*sin(b)*pow(1.01-t,.529)),
        [0xc3762c,brass,glint,0xffe6a2,0xe6a245,0xb56924,pit,0x964020][j]];
    },true);
  }
  // The mounting boss extends through the feather roots into the broad belt.
  spin(gold,O,U,Y,[
    [1.56,-3.114,pit],[2.98,-1.246,0x91421f],[3.14,-1.109,glint],
    [3.41,-.85,brass],[3.45,-.64,pit],[3.48,-.41,0x143956],[3.39,.928,0x16465f],
    [3.45,1.18,0x0c3547],[3.52,1.24,brass],[3.58,1.37,glint],[3.59,1.51,brass],[3.85,2.263,0xa05122],
    [4.03,2.42,brass],[4.092,2.664,glint],[4.02,2.82,0xf8c965],[3.744,2.971,brass],
    [3.602,2.9,0x6f2c18],[3.518,2.822,0x7e3820]
  ],40);
  spin(enamel,O,U,Y,[
    [3.553,2.753,0x112036],[3.466,2.913,0x17556b],[3.09,3.009,0x0e374a],
    [2.57,3.017,0x117b88],[1.633,3.097,0x0e242f],[.043,3.11,0x102233]
  ],36);
  for (let k=0;k<8;k++){
    const t=k*pi/4, l=k%2?2.916:3.742;
    grid(gold,4,4,(u,v,i,j)=>{
      const q=lerp(1.31,l,v), width=(.041+1-v)*(.978-.27*(k%2));
      const y=width*(2*u-1);
      return [wing(q*cos(t)-y*sin(t),q*sin(t)+y*cos(t),3.039+(.098+.536*(1-v))*(1-abs(2*u-1))),
        [0x87381a,brass,glint,0xffe591,0x98401c][i]];
    });
  }
  opal(w,wing(0,0,3.525),U,Y,1.64,10,pi*.1);
  // Small gold rosette on the inside of the ankle terminates the belt.
  const p=outside(1.5*pi,10.38,.487);
  spin(gold,p,Z,Y,[[1.36,-.17,pit],[1.353,.047,brass],[1.175,.164,glint],[1.005,.131,pit],[.072,.114,0x813320]],20);
  opal(w,plus(p,X,-.197),Z,Y,.669,4);
}

export function createProp() {
  const w=makeWorkshop();
  makeSoles(w);
  makeUpper(w);
  laceUp(w);
  makeCuff(w);
  makeWings(w);
  const pair=new THREE.Group();
  pair.name='Windborne Post';
  pair.scale.setScalar(.01);
  pair.rotation.y=Math.atan2(view[0],view[2]);
  const right=w.assemble(),left=right.clone();
  right.name='Right silverwing boot';
  right.rotation.y=-.791;
  right.position.set(14.1,0,9.48);
  left.name='Left silverwing boot';
  left.scale.x=-1;
  left.rotation.y=.308;
  left.position.set(-16.37,0,-11.81);
  pair.add(left,right);
  return pair;
}
