import * as THREE from 'three';

// The Saffron Heart • a carver's bowl of mountain violets
export const view = [Math.sin(.39), .476, Math.cos(.39)];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const {sin, cos, PI, abs, sqrt, max, min, pow} = Math;
const TAU = PI*2;
const up = V(0,1,0);
const color = hex => new THREE.Color(hex);
const mix = (a,b,t) => color(a).lerp(color(b),t);
const tint = (a,k) => color(a).multiplyScalar(k);
const clamp = x => max(0,min(1,x));
const polar = (a,r,h) => V(sin(a)*r,h,cos(a)*r);
const bez = (a,b,c,d) => t => {
  const s = 1-t;
  return a.clone().multiplyScalar(s*s*s).addScaledVector(b,3*s*s*t)
    .addScaledVector(c,3*s*t*t).addScaledVector(d,t*t*t);
};
const radial = (v,w,a) => v.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a));
const frame = axis => {
  const x = V(0,0,1).cross(axis);
  if (x.lengthSq()<.01) x.copy(up).cross(axis);
  x.normalize();
  return [x,axis.clone().cross(x).normalize()];
};

// Seamless mineral wash. The large-scale colour is painted into each mesh.
function mineralWash() {
  const W=512,H=256, pixels=new Uint8Array(W*H*4);
  let seed = 5419;
  function layer(n,m) {
    const table = Float32Array.from({length:n*m},() => {
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
      return seed / 4294967296 - .5;
    });
    const get=(x,y)=>table[((x+n)%n)+n*((y+m)%m)];
    return (x,y)=>{
      x*=n; y*=m;
      const k=Math.floor(x), l=Math.floor(y);
      x-=k; y-=l;
      x*=x*(3-2*x); y*=y*(3-2*y);
      return (1-y)*((1-x)*get(k,l)+x*get(k+1,l))+
        y*((1-x)*get(k,l+1)+x*get(k+1,l+1));
    };
  }
  const f=layer(9,6),g=layer(25,19),k=layer(67,43),j=layer(152,162);
  for (let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const u=x/W,v=y/H;
    const cloud=f(u,v), stroke=g(u+.08*cloud,v-.07*cloud);
    const grit=k(u,v),fibre=j(u,v);
    const vein=clamp(1-abs(.13+cloud+.32*stroke+.08*grit)*27);
    const q=222+48*cloud+33*stroke+21*grit+10*fibre+32*vein;
    const i=(x+y*W)*4;
    pixels[i]=min(255,q+9*cloud);
    pixels[i+1]=min(255,q);
    pixels[i+2]=min(255,q-10*stroke);
    pixels[i+3]=255;
  }
  const tex = new THREE.DataTexture(pixels,W,H);
  tex.name='Serpentine • cloudy mineral striations';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Saffron Heart • herbalist mortar and pestle';
  root.rotation.y=.39;
  root.scale.setScalar(.123);
  let seed = 8907342;
  function random() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const wash=mineralWash();
  const mat = (name,roughness,metalness=0,map=null) => new THREE.MeshStandardMaterial({
    name,roughness,metalness,side:THREE.DoubleSide,vertexColors:true,map
  });
  const stone=mat('Blue serpentine • hand-chiselled vessel',.68,.035,wash);
  const relief=mat('Serpentine • polished relief',.53,.045,wash);
  const brass=mat('Aged honey brass • chased borders and sprigs',.37,.59);
  const shadow=mat('Niello • dark chased recesses',.59,.25);
  const garnet=mat('Sunstone • faceted honey cabochons',.2,.18);
  garnet.emissive.setHex(0x671707).multiplyScalar(.23);
  const pestle=mat('Pestle • pale burnished stone',.56,.035,wash);
  const wrap=mat('Pestle • chestnut calfskin',.69,0,wash);
  const leafMat=mat('Meadow herbs • painted leaf blades',.63);
  const veins=mat('Meadow herbs • ribs and cut stems',.68);
  const petal=mat('Mountain violet • velvet petals',.57);
  const pollen=mat('Mountain violet • saffron pollen',.52);
  const fruit=mat('Rowan berries • translucent scarlet skin',.29,.035);
  const glints=mat('Rowan berries • wax bloom and calyx',.47);
  const duff=mat('Crushed herbs and loose petals',.84);

  // Each material uses a single indexed mesh. Parametric islands keep their
  // own UVs and sharp boundaries, with normals averaged along wrap seams.
  const sheets = new Map();
  const sheet = m => {
    if(!sheets.has(m)) sheets.set(m,{p:[],c:[],uv:[],i:[],seams:[]});
    return sheets.get(m);
  };
  function grid(m,cols,rows,fn,loop=false,invert=false) {
    const b=sheet(m);
    const stride=cols+1, first=b.p.length/3;
    for(let j=0;j<=rows;j++) {
      const start=first+j*stride;
      if(loop) b.seams.push([start,start+cols]);
      for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows;
        const [p,c,s=u,t=v]=fn(u,v,i,j);
        b.p.push(p.x,p.y,p.z); b.c.push(c.r,c.g,c.b); b.uv.push(s,t);
        if(i&&j) {
          const k=start+i;
          if(invert) b.i.push(k-stride-1,k-1,k-stride,k-stride,k-1,k);
          else b.i.push(k-stride-1,k-stride,k-1,k-stride,k,k-1);
        }
      }
    }
  }
  function finish() {
    for(const [m,b] of sheets) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      g.setIndex(b.i);
      g.computeVertexNormals();
      const n=g.getAttribute('normal');
      for(const [a,b] of sheet(m).seams) {
        const v=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();
        n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z);
      }
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }

  // Sweep a rounded section along a stem, bead or tracer.
  function tube(m,path,radius,base,n=9,sides=6) {
    let x,y,pt;
    grid(m,sides,n,(u,t,i)=>{
      if(i===0) {
        pt=path(t);
        const axis=path(min(1,t+.002)).sub(path(max(0,t-.002))).normalize();
        if(x) {
          x.addScaledVector(axis,-axis.dot(x)).normalize();
          y=axis.clone().cross(x).normalize();
        } else [x,y]=frame(axis);
      }
      const r=typeof radius==='function'?radius(t):radius;
      const c=typeof base==='function'?base(t,u):color(base);
      return [pt.clone().addScaledVector(radial(x,y,u*TAU),r),c];
    },true);
  }
  function oval(m,pt,axis,rx,ry,rz,shade,n=12,k=8) {
    const [a,b]=frame(axis);
    grid(m,n,k,(u,v)=>{
      const h=(v-.5)*(PI-.001);
      const x=rx*cos(h)*cos(u*TAU),z=rz*cos(h)*sin(u*TAU);
      const pos=pt.clone().addScaledVector(axis,ry*sin(h)).addScaledVector(a,x).addScaledVector(b,z);
      return [pos,typeof shade==='function'?shade(v,u,pos):color(shade)];
    },true);
  }

  // The lip is pulled out and cut down to make a real pouring channel.
  function spout(a) { return Math.exp(-2.05*pow((1-cos(a+1.235))/.019,1.38)); }
  function rough(a) {
    return .0053*sin(5*a+2)+.0038*cos(9*a-.15)+.0023*cos(17*a+.2);
  }
  function bodyR(a,h) {
    const flute=.5+.5*cos(16*a);
    return .957-.709*(h-.977)**2+rough(a)-.028*flute**4*sin(PI*clamp((h-.21)/.73));
  }
  function carving(a,h,raise=0) {
    const slope=1.418*(.977-h);
    const off=raise/sqrt(1+slope*slope);
    return polar(a,bodyR(a,h)+off,h-slope*off);
  }
  function rim(a,r,h,extension,dip) {
    const push=spout(a);
    const wear=.005*sin(a*4+.2)+.004*cos(a*9)+.003*sin(17*a+1.45);
    const nicks=.017*pow(max(0,cos(5*a-.6)),37)*pow(.5+.5*sin(13*a),2);
    return polar(a,r+rough(a)+push*extension,h+wear*clamp((h-.93)*3.7)-dip*(push*.083+nicks));
  }
  const bowlProfile=[
    [.001,.04,0x233847],[.466,.04,0x375267],[.505,.035,0x506978],
    [.528,.011,0x2c4553],[.55,.0,0x304652],[.648,.0,0x324857],
    [.682,.024,0x4c6471],[.695,.058,0x698691],[.694,.089,0x89a1a5],
    [.684,.102,0xa2b8af],[.651,.117,0x6d9193],[.625,.137,0x385764],
    [.598,.17,0x223a47],[.58,.208,0x243f50],
  ];
  for(let i=0;i<=17;i++) {
    const t=i/17;
    const c=t<.46?mix(0x244254,0x42717a,t/.46):mix(0x42717a,0x72999d,(t-.46)/.54);
    bowlProfile.push([null,.25+.685*t,tint(c,1-.43*clamp((t-.77)/.2))]);
  }
  bowlProfile.push(
    [.942,.958,0x243c4a],[.956,.991,0x324955,.012],
    [.974,1.016,0x4c6672,.029],[1.011,1.051,0x607d88,.069],
    [1.027,1.081,0x97acb2,.103,.08],[1.031,1.108,0x879da3,.127,.17],
    [1.029,1.182,0x7d969f,.168,.44],[1.023,1.211,0xa4b9bc,.176,.7],
    [1.005,1.235,0xbdcec8,.179,.99],[.978,1.248,0xcfd5c4,.187,1.05],
    [.946,1.253,0xb4c7c2,.2,1.08],[.881,1.25,0x91abae,.219,1.25],
    [.843,1.238,0x819b9e,.238,1.32],[.816,1.212,0x5d797e,.249,1.21],
    [.808,1.177,0x425f6a,.232,.91],[.796,1.13,0x3a525e,.187,.6],
    [.776,1.038,0x304955,.14,.39],[.755,.938,0x20303a,.06,.25],
    [.709,.802,0x182a33],[.641,.68,0x203340],[.545,.568,0x243942],
    [.425,.487,0x243942],[.259,.439,0x233947],[.001,.417,0x253a46]
  );
  grid(stone,128,bowlProfile.length-1,(u,v,i,j)=>{
    const [r,h,c,push=0,dip=0]=bowlProfile[j],a=TAU*u;
    const pt=r===null?carving(a,h):r<.01?polar(a,r,h):rim(a,r,h,push,dip);
    let val=1+.038*cos(21*a)+.045*sin(9*a+3*h)+.049*cos(a*5-h*4);
    if(r===null) val*=1-.24*(.5+.5*cos(16*a))**4;
    return [pt,tint(c,val),u*2,v];
  },true);

  function trim(profile) {
    grid(brass,112,profile.length-1,(u,v,i,j)=>{
      const [r,h,c,push=0]=profile[j];
      return [rim(u*TAU,r,h,push,0),tint(c,.96+.08*sin(53*u)+.042*cos(122*u))];
    },true);
  }
  trim([[.591,.131,0x4f2a22],[.628,.135,0x844025],[.644,.147,0xcf843a],
    [.642,.16,0xffd77e],[.615,.177,0xd48638],[.602,.208,0x91532d],
    [.614,.217,0xf1b553],[.614,.228,0xffde84],[.592,.238,0x824629],[.574,.238,0x52291e]]);
  trim([[.944,.926,0x3e2d28],[.955,.938,0x563627],[.966,.944,0xd68e40],
    [.969,.958,0xffdd82],[.962,.973,0x8a4e2a],[.958,.978,0x5e321d],
    [.978,.987,0xb67434,.012],[.981,1.004,0xf5bc61,.02],
    [.97,1.016,0xffd77f,.029],[.96,1.018,0x94512a,.029]]);

  // Broad greenstone flutes cut into the lower bowl, each with a high ridge.
  for(let l=0;l<16;l++) {
    const a=(l+.5)*TAU/16;
    grid(relief,10,13,(u,v)=>{
      const s=u*2-1;
      const span=pow(max(.0001,sin(PI*pow(v,.84))),.6);
      const h=.264+.559*v;
      const ridge=pow(1-abs(s),.7);
      const rise=(.004+.013*ridge+.01*sin(PI*u))*span-.005;
      const base=mix(0x335c6b,0x749e9e,v);
      return [carving(a+.16*s*span,h,rise),tint(base,1+.2*ridge-.23*pow(abs(s),6)),u*.23,.2+.6*v];
    });
  }

  function setting(a,h,sz) {
    function bezel(m,rows,n) {
      grid(m,n,rows.length-1,(u,t,i,j)=>{
        const [r,z,c]=rows[j];
        const angle=u*TAU;
        const k=1+.135*cos(4*angle);
        const ax=.188*sin(angle)*k*r;
        const ay=.24*cos(angle)*k*r;
        const glow=.92+.24*cos(angle+.65)+.09*sin(angle*5+.4);
        return [carving(a+ax*sz,h+ay*sz,z*sz+.022),tint(c,glow)];
      },true);
    }
    bezel(shadow,[[1.075,-.047,0x152933],[1.08,.007,0x1b282d],
      [1.013,.031,0x3c3830],[.12,.043,0x282320]],32);
    bezel(brass,[[1.01,.017,0x975328],[1.012,.045,0xcc8332],[.91,.068,0xffe89d],
      [.8,.061,0xe99032],[.725,.081,0xffdf83],[.675,.081,0xffd776],
      [.63,.052,0x703015],[.6,.031,0x421d13]],32);
    bezel(garnet,[[.652,.045,0x681b14],[.64,.082,0xdb4810]],12);
    // Unshared edges on the crown give the stones their triangular facets.
    const gem=sheet(garnet);
    function cut(i,r,z) {
      const q=TAU*i/12;
      const span=r*sz*(1+.135*cos(4*q));
      return carving(a+.188*span*sin(q),h+.24*span*cos(q),z*sz+.022);
    }
    function facet(p,q,r,c,d,e) {
      const j=gem.p.length/3;
      for(const pt of [p,q,r]) gem.p.push(pt.x,pt.y,pt.z);
      for(const col of [c,d,e]) gem.c.push(col.r,col.g,col.b);
      gem.uv.push(0,0,1,0,.5,1);
      gem.i.push(j,j+2,j+1);
    }
    for(let i=0;i<12;i++) {
      const outer=cut(i,.64,.082),next=cut(i+1,.64,.082);
      const crown=cut(i+.5,.365,.14),left=cut(i-.5,.365,.14);
      const top=cut(0,0,.151);
      const amber=mix(0xff7611,0xffcf31,.5-.5*cos(TAU*i/12));
      const fire=mix(0xc72b0b,0xff980d,.46+.43*cos(TAU*(i+2)/12));
      const light=i===10||i===7?color(0xffec98):tint(amber,1.13);
      facet(outer,next,crown,fire,tint(fire,.76),light);
      facet(left,outer,crown,light,tint(amber,1.15),amber);
      facet(left,crown,top,amber,amber,color(0xffb114));
    }
  }
  // The gilt sprigs follow the curvature of the stone. Dark side walls give
  // the relief a crisp undercut even at a grazing view.
  for(const centre of [0,PI]) {
    setting(centre,.653,.965);
    for(const sign of [-1,1]) {
      const deco=(x,h,z)=>carving(centre+sign*x,h,z);
      const arc=t=>.425+.286*t-.053*sin(t*TAU);
      const tendril=t=>deco(.079+1.086*t,arc(t),.024);
      tube(shadow,tendril,t=>.032-.021*t,0x35292a,22,7);
      tube(brass,t=>deco(.079+1.086*t,arc(t)+.01,.035),
        t=>.024-.016*t,t=>mix(0xc78842,0xffdd85,t),22,7);
      function giltLeaf(x0,x1,y1,bend,w) {
        const y0=arc((x0-.079)/1.086)+.014;
        const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
        grid(brass,8,13,(u,v)=>{
          const s=u*2-1;
          const span=pow(max(.0002,sin(v*PI)),.78);
          const side=s*w*span+bend*sin(v*PI);
          const k=1-abs(s);
          const a=x0+v*dx-dy/len*side, h=y0+v*dy+dx/len*side;
          let grade=mix(0xb2642b,0xf4bc59,v);
          grade=mix(grade,0xffed9a,(s>0?.18:.026)+.31*k);
          if(abs(s)>.9) grade=color(0x744222);
          const depth=.036-.024*v+(.012+.032*k)*span-(abs(s)>.9?.035*span:0);
          return [deco(a,h,depth),grade];
        },false,sign>0);
      }
      giltLeaf(.14,.361,.817,.022,.065);
      giltLeaf(.225,.676,.367,-.026,.046);
      giltLeaf(.411,.701,.833,.058,.063);
      giltLeaf(.542,1.017,.493,-.037,.055);
      giltLeaf(.758,1.219,.834,.041,.058);
      const dot=deco(.45,.818,.013);
      oval(brass,dot,polar(centre+sign*.45,1,0),.032,.031,.032,
        t=>mix(0x86451d,0xffdb80,t),8,5);
    }
  }
  for(const a of [-PI/2,PI/2]) setting(a,.6,.54);

  // The heel is seated low in the well, with the grip inclined away from
  // the flowers. Revolved pieces share one axis, including both end faces.
  const base=V(-.065,.446,-.196);
  const axis=V(.526,.844,-.142).normalize();
  const right=V(0,0,1).cross(axis).negate().normalize();
  const toward=right.clone().cross(axis).normalize();
  function tool(a,r,h) {
    return base.clone().addScaledVector(axis,h).addScaledVector(right,r*sin(a)).addScaledVector(toward,r*cos(a));
  }
  function turn(material,prof,n=44) {
    grid(material,n,prof.length-1,(u,v,i,j)=>{
      const [r,h,c]=prof[j];
      const a=TAU*u;
      return [tool(a,r,h),tint(c,1+.057*sin(4*a)+.034*cos(13*a+h)),.62*u,1.65*v];
    },true);
  }
  turn(pestle,[
    [.0001,.002,0x263d43],[.097,.011,0x385459],[.171,.05,0x476367],
    [.217,.114,0x456569],[.237,.192,0x486869],[.232,.265,0x4a6e71],
    [.216,.336,0x4f7375],[.187,.463,0x6c8d8d],[.158,.689,0x789697],
    [.136,.94,0x849e9f],[.13,1.18,0x89a5a8],[.133,1.341,0xb2bdb4],
    [.141,1.45,0x658894],[.14,1.513,0x405f6a],[.134,1.59,0x485e6e],
    [.14,2.061,0x4c616a],[.148,2.114,0x567475],[.15,2.125,0x5b7a7e],
    [.186,2.162,0x6d8a91],[.204,2.2,0x799399],[.208,2.25,0x91a8a6],
    [.201,2.292,0xa4b6b1],[.177,2.33,0xbdd1bd],[.13,2.363,0xb9c8b6],
    [.056,2.385,0x9baea7],[.0001,2.387,0x97b2b2]
  ]);
  for(const [h,r] of [[1.439,.139],[2.015,.147]]) {
    turn(brass,[[r-.01,h,0x533224],[r+.007,h,0xa96027],[r+.019,h+.013,0xffcb67],
      [r+.018,h+.036,0xf4a845],[r+.009,h+.04,0x8e4a23],
      [r+.009,h+.071,0xb36c2b],[r+.022,h+.083,0xffd57e],[r+.022,h+.104,0xffbf53],
      [r+.006,h+.115,0x84401b],[r-.012,h+.116,0x49251b]]);
  }
  turn(wrap,[[.136,1.529,0x47201d],[.152,1.545,0x652b21],[.153,2.034,0x492222],[.14,2.04,0x321e1d]]);
  const leath=[[.149,0,0x3e1c14],[.155,.055,0x7e3923],[.162,.151,0xc27339],
    [.163,.278,0xaa5329],[.16,.744,0x893719],[.158,.917,0xb75527],[.149,1,0x4d201b]];
  grid(wrap,204,leath.length-1,(u,v,i,j)=>{
    const [r,z,c]=leath[j];
    const a=TAU*(6*u+.15);
    const h=1.461+u*.564+.094*z;
    const fade=clamp(min((h-1.495)/.058,(2.093-h)/.055));
    return [tool(a,.133+fade*(r-.133),h),tint(c,1.05+.12*sin(a+.33)+.06*cos(2.2*a)),u*2,v*.36];
  });
  turn(brass,[[.202,2.225,0x784223],[.211,2.23,0xba762f],[.212,2.244,0xffda77],
    [.212,2.253,0xd18832],[.199,2.252,0x7c4723]]);
  turn(brass,[[.11,2.351,0x9a5725],[.108,2.378,0xffc958],[.085,2.401,0xffdf81],
    [.072,2.402,0x975622],[.062,2.395,0x492e20]]);
  turn(garnet,[[.069,2.388,0xa73713],[.067,2.407,0xff6f13],[.044,2.434,0xffb122],
    [.001,2.443,0xffde74]],12);

  // A shallow mound of leaves, already bruised by the pestle.
  oval(duff,V(0,1.026,0),up,.773,.116,.769,
    (v,u)=>mix(0x1c352a,0x4e6b31,v+.08*sin(7*u*TAU)),32,10);
  const crushed=[0x537b2e,0x345932,0x344725,0x719737,0x7c8841,0x336139,0x7b4076];
  for(let n=0;n<84;n++) {
    const a=random()*TAU,r=.73*sqrt(random());
    const p=polar(a,r,1.049+.125*sqrt(1-(r/.77)**2)+.012*random());
    const base=crushed[Math.floor(random()*crushed.length)];
    const θ=random()*TAU,d=polar(θ,.055+random()*.082,.03*random()),w=polar(θ+PI/2,.029+random()*.027,0);
    grid(duff,2,3,(u,t)=>{
      const span=.05+.95*sin(PI*t);
      const p0=p.clone().addScaledVector(d,t-.5).addScaledVector(w,(u*2-1)*span);
      p0.y+=.022*span-.01*sin(PI*u);
      return [p0,tint(base,.7+.44*t+.17*u)];
    });
  }

  const herbs=[
    [0x123e37,0x217447,0x82b039,0xc1d95b],
    [0x244319,0x688e24,0xb6c63d,0xcdcf63],
    [0x123d39,0x1e765e,0x67b47e,0xabce75],
    [0x233d24,0x52892a,0x92bc38,0xbccf56],
    [0x123b32,0x1f6641,0x479954,0xa2b54e]
  ];
  // Swept, twisted leaf blades. The veins use the very same curved surface
  // as the blade, including the corrugation either side of the midrib.
  function leaf(p,q,r,s,w,kind,normal=[0,.42,1],twist=.4,toothed=false,detail=true) {
    const path=bez(V(...p),V(...q),V(...r),V(...s));
    const [low,body,tip,lit]=herbs[kind];
    const dir=path(.71).sub(path(.28)).normalize();
    const side=dir.clone().cross(V(...normal)).normalize();
    const N=side.clone().cross(dir).normalize();
    const phase=random()*TAU;
    const rows=toothed?20:14;
    function surface(x,t,bias=0) {
      const mid=path(t);
      const tangent=path(min(1,t+.001)).sub(path(max(0,t-.001))).normalize();
      const a=twist*(t-.45)+.095*sin(t*TAU+phase);
      const across=radial(side,N,a);
      const n=across.clone().cross(tangent).normalize();
      across.copy(tangent).cross(n);
      const edge=abs(x);
      let span=pow(max(.0003,sin(PI*t)),kind===1?.9:.72)*(1.14-.38*t);
      if(toothed) span*=1+.085*cos(rows*PI*t)*edge*edge;
      const curl=.36*edge**1.3-.07*(edge>.01?1:0)+.083*x*sin(4*PI*t+phase);
      return mid.addScaledVector(across,x*w*span).addScaledVector(n,w*span*curl+bias);
    }
    const blade=[];
    grid(leafMat,8,rows,(u,t)=>{
      const x=u*2-1;
      const central=mix(low,body,clamp(t*2.25+.07));
      const c=mix(central,tip,clamp(t*t*.87+.21*abs(x)**4));
      const val=1+.11*x+.085*sin(16*t+phase+x*2)+.16*abs(x)**6;
      const pos=surface(x,t);
      blade.push(pos);
      return [pos,tint(c,val)];
    });
    if(!detail) return;
    tube(veins,t=>surface(0,t,.001),t=>w*(.053*(1-t)+.005),
      t=>mix(body,lit,sqrt(t)),rows,5);
    function onBlade(x,t) {
      let u=4*(x+1),v=t*rows;
      const i=Math.floor(u),j=Math.floor(v);
      u-=i; v-=j;
      let k=i+j*9,step=1;
      if(u+v>1) { k+=10;step=-1;u=1-u;v=1-v; }
      const a=blade[k], b=blade[k+step].clone().sub(a), c=blade[k+step*9].clone().sub(a);
      const p=a.clone().addScaledVector(b,u).addScaledVector(c,v);
      return p.addScaledVector(b.cross(c).normalize(),.0025);
    }
    if(w>.121) {
      for(const sign of [-1,1]) for(let i=0;i<4;i++) {
        const t=.132+.16*i+(sign>0?.041:0);
        grid(veins,1,8,(u,v)=>{
          const x=sign*(.022+.8*v);
          const h=t+.227*v-.038*sin(PI*v)+(u-.5)*(.023-.02*v);
          return [onBlade(x,h),mix(body,lit,.5-.4*v)];
        });
      }
    }
  }
  // Rear fan. Long sage, serrated mint and broad meadow sorrel.
  leaf([-.17,1.03,-.18],[-.41,1.53,-.32],[-.67,1.95,-.52],[-1.11,2.02,-.49],.176,2,[.08,.15,1],.95,true);
  leaf([-.19,1.12,-.32],[-.49,1.65,-.49],[-.36,2.13,-.46],[-.65,2.424,-.39],.139,0,[.12,.21,1],-1.1);
  leaf([-.11,1.05,-.34],[-.335,1.69,-.6],[.031,2.1,-.57],[-.024,2.29,-.438],.162,3,[.4,.28,1],.82,true);
  leaf([.006,1.07,-.28],[-.071,1.47,-.6],[.446,1.87,-.603],[.448,2.05,-.55],.136,4,[0,.3,1],-1.04);
  leaf([-.347,1.112,-.33],[-.597,1.36,-.812],[-.803,1.73,-.64],[-.939,1.806,-.762],.13,1,[0,1,-.56],.74);
  leaf([.028,1.1,-.23],[-.055,1.297,-.738],[-.235,1.36,-.983],[-.226,1.303,-1.022],.146,2,[0,.72,-1],-.9,true);
  leaf([.081,1.09,-.396],[.103,1.353,-.604],[.39,1.414,-.829],[.67,1.278,-.757],.152,3,[0,1,-.7],-.49);
  leaf([-.29,1.086,-.1],[-.55,1.355,-.18],[-1.077,1.86,-.26],[-1.3,1.717,-.128],.182,0,[0,.66,1],-.88,true);
  leaf([-.246,1.125,-.042],[-.72,1.353,.092],[-.929,1.657,-.06],[-1.351,1.485,.001],.131,1,[-.1,.78,.62],.64);
  leaf([-.34,1.048,.17],[-.57,1.335,.2],[-1.024,1.467,.29],[-1.071,1.242,.564],.16,4,[-.3,.97,.48],-1.22,true);
  // Foliage around the neck of the pestle
  leaf([.04,1.065,-.03],[.165,1.31,-.066],[.15,1.82,-.11],[.337,1.941,-.026],.101,1,[.1,.34,1],.58);
  leaf([.063,1.043,-.025],[.264,1.317,-.117],[.293,1.634,-.17],[.521,1.755,-.013],.111,2,[-.1,.4,1],-.7,true);
  leaf([.326,1.05,-.129],[.723,1.272,-.3],[.852,1.717,-.23],[1.084,1.669,-.086],.106,3,[0,.55,1],.9);
  leaf([.265,1.094,.094],[.582,1.472,.009],[1.132,1.652,.013],[1.28,1.483,.036],.174,4,[.07,.73,.86],-.99,true);
  leaf([.335,1.119,.162],[.59,1.41,.07],[1.07,1.484,.225],[1.21,1.255,.332],.127,1,[.53,.85,.55],-1.19);
  leaf([.321,1.093,.073],[.528,1.445,.15],[.902,1.407,.315],[1.021,1.095,.598],.148,0,[.53,.85,.55],-1.12);
  // A few leaves hooked over the front rim, leaving the beak uncovered
  leaf([-.05,1.11,.187],[-.262,1.45,.512],[-.79,1.541,.738],[-.839,.996,.918],.195,3,[-.6,.96,.34],-.28,true);
  leaf([-.12,1.05,.21],[-.204,1.391,.51],[-.46,1.497,.833],[-.527,1.114,1.052],.115,0,[-.6,.82,.68],-.93);
  leaf([-.14,1.145,.217],[-.135,1.468,.52],[-.448,1.414,.683],[-.295,1.254,.899],.144,1,[.06,.94,.61],.77);
  leaf([.11,1.123,.249],[-.006,1.372,.38],[.066,1.467,.833],[.284,1.302,.897],.125,2,[.02,.93,.73],.84,true);
  leaf([.298,1.026,.332],[.402,1.311,.72],[.575,1.458,1.054],[.72,1.038,1.082],.136,4,[.26,.79,.81],-.19,true);
  leaf([.001,1.116,.243],[-.224,1.31,.463],[.061,1.451,.884],[.131,1.238,.936],.121,3,[.05,.86,.87],-.66);

  const violet=[
    [0x2f0f70,0x6711b4,0xb453ea,0xe4a0ff],
    [0x351862,0x5126af,0x9258f3,0xddb3ff],
    [0x421265,0x8818b3,0xcd53d1,0xf5a4ef]
  ];
  function stalk(p,q,r,s,w) {
    tube(veins,bez(p,q,r,s),t=>w*(1-.43*t),t=>mix(0x235633,0x93b439,t),11,7);
  }
  function blossom(point,n,R,angle,kind,anchor) {
    const centre=V(...point),a=V(...n).normalize();
    const x=up.clone().cross(a).normalize(),y=a.clone().cross(x);
    const [deep,body,bright,edge]=violet[kind];
    const at=(d,l,z)=>centre.clone().addScaledVector(d,l*R).addScaledVector(a,z*R);
    const origin=V(...anchor);
    const pod=at(a,0,-.166);
    stalk(origin,origin.clone().add(V(.068,.41,-.06)),pod.clone().addScaledVector(a,-.3),pod,.026);
    oval(veins,pod,a,.225*R,.236*R,.225*R,
      t=>mix(0x194834,0xa6c954,t),10,7);
    for(let i=0;i<5;i++) {
      const th=angle+TAU*i/5;
      const dir=radial(y,x,th);
      grid(leafMat,4,5,(u,v)=>{
        const pt=at(dir,.084+.475*v,-.244+.23*v-.06*sin(v*PI));
        pt.addScaledVector(radial(x,y,-th),R*.126*pow(max(.001,sin(PI*v)),.75)*(2*u-1));
        return [pt,mix(0x19422e,0x72a73b,v)];
      });
      const d=radial(y,x,th+PI/5);
      const side=radial(x,y,-th-PI/5);
      const slope=random()*.16;
      const h=.94+random()*.143;
      function petalPoint(s,v,bias=0) {
        const width=.033+.473*pow(max(0,sin(PI*pow(.897*v,1.46))),.77);
        const notch=pow(v,5)*(.21*s*s+.087*Math.exp(-s*s*22));
        const dist=.038+h*v-.018*abs(s)-notch;
        const z=-.091+(.14+slope)*v+.149*sin(v*PI)+.108*s*s*v
          +.074*s*sqrt(v)+.03*cos(s*PI*2+.48)*v*v;
        return at(d,dist,z+bias).addScaledVector(side,s*width*R);
      }
      grid(petal,12,11,(u,v)=>{
        const s=2*u-1, ax=abs(s);
        const base=mix(deep,body,clamp((v-.08)*2.22));
        const mid=mix(base,bright,clamp(.16+v**2+.14*s));
        const tip=mix(mid,edge,.6*(v**11)+.135*ax**6);
        const throat=clamp(1-v*2.6-.37*ax);
        const c=mix(tip,0xffc8b5,throat);
        return [petalPoint(s,v),tint(c,.93+.075*cos(10*s)+.134*s+.07*sin(th*3))];
      });
      // Three tapered nectar guides on each petal.
      for(const stripe of [-1,0,1]) {
        grid(petal,2,6,(u,v)=>{
          const t=.146+v*(stripe===0?.425:.272);
          const s=stripe*(.282-.056*v)+(u*2-1)*(.096-.092*v);
          return [petalPoint(s,t,.011),mix(stripe===0?0xffdf81:0xffb5aa,0xd265e3,v)];
        });
      }
    }
    oval(pollen,at(a,0,.105),a,R*.205,R*.124,R*.205,
      t=>mix(0x9b390a,0xffc331,t),14,8);
    for(let i=0;i<8;i++) {
      const d=radial(y,x,i*TAU/8+angle);
      const from=at(d,.116,.153);
      const end=at(d,.184,.27+random()*.065);
      tube(pollen,t=>from.clone().lerp(end,t),.017*R,0xffb639,2,5);
      oval(pollen,end,a,.059*R,.078*R,.059*R,
        t=>mix(0xf87009,0xffed7e,sqrt(t)),8,5);
    }
    oval(pollen,at(a,0,.239),a,R*.109,R*.071,R*.109,
      t=>mix(0xe37306,0xffdc3f,t),10,6);
  }
  blossom([-.278,1.774,.311],[.15,.47,.93],.37,.02,0,[-.1,1.098,.12]);
  blossom([-.619,2.028,-.083],[-.335,.56,.93],.294,.43,1,[-.304,1.09,-.125]);
  blossom([-.823,1.649,.241],[-.663,.335,.855],.226,1,2,[-.418,1.104,.056]);
  blossom([.041,1.445,.72],[.113,.732,.75],.205,.23,1,[.081,1.108,.157]);
  blossom([-.308,1.592,-.737],[.103,.681,-.845],.238,.66,0,[-.18,1.072,-.247]);

  function bud(p,t,sz) {
    const tip=V(...p),a=V(...t).normalize();
    const [x,y]=frame(a);
    const pod=tip.clone().addScaledVector(a,-sz);
    const start=V(tip.x*.43,1.1,tip.z*.6);
    stalk(start,start.clone().add(V(-.015,.41,-.08)),pod.clone().addScaledVector(a,-.29),pod,.019);
    oval(veins,pod,a,sz*.53,sz*.83,sz*.54,t=>mix(0x37613c,0xa5bf3b,t),9,7);
    grid(petal,20,11,(u,v)=>{
      const th=u*TAU+v*.7;
      const r=sz*(.64+.059*cos(u*TAU*5))*pow(max(.0001,sin(PI*v)),.59);
      const h=sz*(2.12*v-1.04);
      const pos=tip.clone().addScaledVector(a,h).addScaledVector(radial(x,y,th),r);
      const c=mix(0x571994,0xe895ff,v);
      return [pos,tint(c,.97+.16*cos(5*TAU*u))];
    },true);
  }
  bud([-1.018,2.017,-.158],[-.6,.78,.01],.109);
  bud([.041,2.076,-.133],[.355,.816,.235],.135);
  bud([.213,1.996,-.15],[.494,.68,.20],.089);
  bud([-.632,1.606,-.684],[-.328,.73,-.42],.11);

  // Small clusters of ripe rowan, with the dried flower and a shallow
  // depression at the distal pole of each berry.
  function berry(pt,r,direction,anchor,shade) {
    const p=V(...pt),axis=V(...direction).normalize();
    const [x,y]=frame(axis);
    const base=V(...anchor);
    const contact=p.clone().addScaledVector(axis,-.84*r);
    stalk(base,base.clone().lerp(contact,.48).add(V(.01,.082,0)),
      contact.clone().addScaledVector(axis,-r),contact,.015);
    function surface(a,h,k=1) {
      const side=radial(x,y,a);
      const z=sin(h);
      const span=cos(h)*(1+.013*cos(5*a)*z*z);
      const dip=.162*max(0,z)**34;
      return p.clone().addScaledVector(axis,(1.016*z-dip)*r*k).addScaledVector(side,r*span*k);
    }
    grid(fruit,18,14,(u,t)=>{
      const h=(t-.5)*(PI-.001);
      const q=surface(TAU*u,h);
      const lit=clamp(.56+.68*(q.y-p.y)/r);
      const c=mix(0x9d0827,shade,lit);
      const warm=mix(c,0xff7334,.26*lit*lit+.115*cos(2*TAU*u));
      return [q,mix(warm,0x681320,clamp((t-.82)*5.65))];
    },true);
    const crown=surface(0,PI*.5,1.015);
    oval(glints,crown,axis,.108*r,.057*r,.108*r,0x521d20,8,4);
    for(let i=0;i<5;i++) {
      grid(glints,2,4,(u,t)=>{
        const q=surface(TAU*i/5+(.58-.543*t)*(u*2-1),PI*.5-.068-.237*t,1.026+.044*t);
        return [q,mix(0x3c2021,0x974325,t)];
      });
    }
    const shine=V(-.46,.72,.56).normalize();
    const dot=p.clone().addScaledVector(shine,.985*r);
    oval(glints,dot,shine,r*.076,r*.029,r*.146,0xffcf91,8,5);
  }
  const bunch=[.422,1.448,.215];
  berry([.429,1.698,.234],.121,[.05,.95,.265],bunch,0xff3424);
  berry([.646,1.62,.312],.135,[.52,.22,.76],bunch,0xed2622);
  berry([.264,1.581,.354],.124,[-.56,.656,.453],bunch,0xe62218);
  berry([.497,1.541,.517],.14,[.24,.564,.944],bunch,0xff3921);
  berry([.738,1.452,.546],.128,[.82,.34,.36],bunch,0xf52c21);
  berry([.334,1.426,.659],.107,[-.221,.36,.9],bunch,0xfa4123);
  berry([.562,1.395,.727],.123,[.196,-.14,1],bunch,0xdf1025);
  berry([-.666,1.536,.549],.114,[-.658,.676,.557],[-.428,1.314,.285],0xe9271d);
  berry([-.485,1.487,.683],.099,[.221,.44,1],[-.428,1.314,.285],0xff421e);
  berry([-.057,1.375,-.771],.11,[.061,.517,-.937],[.19,1.36,-.513],0xe52724);
  berry([.16,1.348,-.75],.102,[.339,.733,-.665],[.19,1.36,-.513],0xff3b29);
  return finish();
}
