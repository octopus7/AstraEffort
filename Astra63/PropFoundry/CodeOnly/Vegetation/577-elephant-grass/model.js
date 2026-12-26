import * as THREE from 'three';

export const view = [0.32, 0.19, 1];

// 사바나 코끼리풀 | Cenchrus purpureus, a single mature stool, in metres.
// The ring of culm bases and young tillers sits in the XZ plane at y = 0.
export function createProp() {
  const root = new THREE.Group();
  root.name = '사바나 코끼리풀';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = hex => new THREE.Color(hex);
  const {PI, sin, cos, abs, pow, min, max} = Math;
  const TAU = 2 * PI, rad = PI/180;
  const up = V(0,1,0), front = V(0,0,1);
  const heading = a => V(sin(a),0,cos(a));
  const mix = (a,b,t) => a + (b-a)*t;
  let state = 577;
  const random = () => (state = Math.imul(1664525,state)+1013904223 >>> 0) / 4294967296;
  const r = (lo,hi) => mix(lo,hi,random());
  const pick = a => a[Math.floor(random()*a.length)];

  function surface(name, roughness, both, map=null) {
    const p=[], t=[], c=[], w=[], idx=[];
    return {
      put(P,tint,u,v,weight) {
        p.push(P.x,P.y,P.z);
        c.push(tint.r,tint.g,tint.b);
        t.push(u,v);
        w.push(min(1,max(0,weight)));
        return w.length-1;
      },
      face(...ids) {idx.push(...ids);},
      build() {
        const g = new THREE.BufferGeometry();
        for(const [key,data,k] of [['position',p,3],['color',c,3],['uv',t,2],['windWeight',w,1]]) {
          g.setAttribute(key,new THREE.Float32BufferAttribute(data,k));
        }
        g.setIndex(idx);
        g.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({
          name, vertexColors:true, roughness, map, side:both ? THREE.DoubleSide : THREE.FrontSide
        });
        root.add(new THREE.Mesh(g,material));
      }
    };
  }

  // A narrow, brushed stripe highlights the folded midrib and fibrous margins.
  function venation() {
    const canvas = document.createElement('canvas');
    canvas.width=128; canvas.height=256;
    const g=canvas.getContext('2d');
    const fill=g.createLinearGradient(0,0,128,0);
    for(const [t,col] of [[0,'#fff4ba'],[.024,'#f5ecce'],[.05,'#dedcc7'],[.451,'#e2e5d7'],
      [.468,'#bcc4ae'],[.487,'#fffdd1'],[.515,'#fffedb'],[.536,'#c4cdb8'],
      [.56,'#e1e4dc'],[.95,'#e5e6d9'],[.981,'#fff4cd'],[1,'#fff0bc']]) {
      fill.addColorStop(t,col);
    }
    g.fillStyle=fill;
    g.fillRect(0,0,128,256);
    for(let i=0;i<49;i++){
      const x=r(3,125), y=r(0,240);
      g.fillStyle=i%2?'#8c82501d':'#fffde04a';
      g.fillRect(x,y,r(.5,1.65),r(11,165));
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name='Napier leaf • fine parallel venation';
    return tex;
  }

  const blades=surface('Napier blades • pale fold and straw tips',.77,true,venation());
  const stalks=surface('Jointed cane • russet sheaths',.84,false);
  const seed=surface('Russet panicles • honey-coloured bristles',.85,true);

  // Curved ribbons grow from a collar, change their pitch under their own
  // weight and roll as the blade narrows. A few curled lower leaves are dry.
  const greens=[
    [0x275442,0x4e8942,0xacc546,0xe7cf5f],
    [0x275745,0x64993b,0xc0cb43,0xefce62],
    [0x31583c,0x729b36,0xbdc944,0xedd469],
    [0x32543b,0x477a41,0x87ac43,0xd9bd59],
    [0x4a6039,0x89a137,0xddba4f,0xe9b553],
    [0x674326,0xba833d,0xdaa74e,0xe8ca7a]
  ].map(p=>p.map(C));
  function leaf(base,bearing,len,width,start,finish,palette,anchor,dry=false,young=false) {
    const steps=young?8:11;
    const point=base.clone();
    const forward=heading(bearing);
    const across=heading(bearing+PI*.5);
    const twist=r(-.98,.99);
    const sway=r(-.28,.3);
    const roll=r(-.49,.47);
    const curl=r(.74,1.16);
    const fold=r(.135,.23);
    const value=r(.89,1.13);
    const sun=r(.48,.82);
    const split=r(.65,.88);
    const brightTip=r(.89,1);
    const tint=greens[palette];
    const pitch=t=>mix(start,finish,pow(t,curl))+.065*sin(2.3*PI*t);
    const leafDirection=t=>forward.clone().multiplyScalar(cos(pitch(t)))
      .addScaledVector(up,sin(pitch(t))).addScaledVector(across,sway*sin(PI*t*1.6)).normalize();
    let prev;
    for(let i=0;i<=steps;i++) {
      const t=i/steps;
      if(i) {
        point.addScaledVector(leafDirection((i-.5)/steps),len/steps);
        point.y=max(.014,point.y);
      }
      const tangent=leafDirection(t);
      const w=across.clone().addScaledVector(tangent,-tangent.dot(across)).normalize();
      w.applyAxisAngle(tangent,roll+twist*t+.09*sin(4*t*PI));
      const top=tangent.clone().cross(w).normalize();
      const profile=(.46+.65*min(1,t*5))*pow(1-t*t,1.02);
      const span=width*profile;
      const pigment=t<.29 ? tint[0].clone().lerp(tint[1],t/.29)
        : t<split ? tint[1].clone().lerp(tint[2],sun*(t-.29)/(split-.29))
        : tint[1].clone().lerp(tint[2],sun).lerp(tint[3],(t-split)/(1-split));
      const motion=mix(anchor,brightTip,pow(t,1.45));
      const row=[];
      for(const f of i===steps?[0]:[-1,0,1]) {
        const P=point.clone().addScaledVector(w,.5*span*f)
          .addScaledVector(top,span*(f===0 ? fold : .018*sin(13*t+f)));
        P.y=max(0,P.y);
        const lum=f===0?1.19:f===1?.81:1.01;
        const q=pigment.clone().multiplyScalar(lum*value);
        if(dry && f<0)q.multiplyScalar(.86);
        row.push(blades.put(P,q,.5+.5*f,t,motion));
      }
      if(prev)for(let j=0;j<2;j++) {
        if(i===steps)blades.face(prev[j],row[0],prev[j+1]);
        else blades.face(prev[j],row[j],prev[j+1],prev[j+1],row[j],row[j+1]);
      }
      prev=row;
    }
  }

  // Rings are also used for the narrow flowering spikes. Each collar has
  // a flared pale lip above a darker band of old leaf sheath.
  function tube(bag,rings,n,axis) {
    const side=axis.clone().cross(V(0,0,1)).normalize();
    const other=side.clone().cross(axis);
    let prev,first;
    for(let i=0;i<rings.length;i++) {
      const [p,radius,shade,wind]=rings[i], row=[];
      for(let j=0;j<n;j++) {
        const a=j/n*TAU;
        const P=p.clone().addScaledVector(side,sin(a)*radius).addScaledVector(other,cos(a)*radius);
        P.y=max(0,P.y);
        const col=shade.clone().multiplyScalar(.95+.145*cos(3*a+.4));
        row.push(bag.put(P,col,j/n,i/(rings.length-1),wind));
      }
      if(prev)for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        bag.face(prev[j],prev[k],row[j],row[j],prev[k],row[k]);
      }
      if(!i)first=row;
      prev=row;
    }
    for(let j=1;j<n-1;j++)bag.face(first[0],first[j+1],first[j],prev[0],prev[j],prev[j+1]);
  }

  // Compact, bristled cylinders of the species. Spiralling fascicles each
  // have a warm pointed glume and a longer straw-coloured awn.
  function plume(origin,axis,L,baseWind,tone) {
    const sweep=axis.clone().setY(0);
    const drift=sweep.length()>.01?sweep.normalize():heading(1.1);
    const right=axis.clone().cross(front).normalize();
    const depth=right.clone().cross(axis);
    const width=r(.024,.031), lean=r(.033,.075);
    const core=C(tone?0x762f31:0x97552e);
    const bud=C(tone?0xa45142:0xda9345);
    const gold=C(tone?0xe5945b:0xffda84);
    const silk=C(tone?0xffbc74:0xffedb4);
    const pos=t=>origin.clone().addScaledVector(axis,L*t).addScaledVector(drift,lean*t*t);
    const sway=t=>mix(baseWind,.99,t);
    const profile=t=>pow(max(0,sin(PI*t)),.38)*(.99-.19*t);
    const shell=[];
    for(let i=0;i<=10;i++){
      const t=i/10;
      shell.push([pos(t),width*(.07+profile(t)),core.clone().lerp(gold,t*.86),sway(t)]);
    }
    tube(seed,shell,6,axis);
    const spin=r(0,TAU);
    for(let i=0;i<69;i++) {
      const t=(i+.21)/73, a=i*2.39996+spin;
      const radial=right.clone().multiplyScalar(cos(a)).addScaledVector(depth,sin(a));
      const side=radial.clone().cross(axis).normalize();
      const stem=pos(t).addScaledVector(radial,width*.72*profile(t));
      const reach=r(.038,.066)*(.68+.4*profile(t));
      const expand=r(.014,.026)*(.36+.64*profile(t));
      const broad=r(.006,.014);
      const tint=bud.clone().lerp(gold,t*.77);
      const end=tint.clone().lerp(silk,r(.29,.84));
      const point=(height,distance,offset=0)=>stem.clone().addScaledVector(axis,height*reach)
        .addScaledVector(radial,distance*expand).addScaledVector(side,offset*broad);
      const w=sway(t), w1=sway(min(1,t+.065)), w2=min(1,w1+.075);
      const a0=seed.put(point(0,0),core,0,0,w);
      const a1=seed.put(point(.42,.56,-1),tint,.1,.4,w1);
      const a2=seed.put(point(.45,.85),gold,.5,.4,w1);
      const a3=seed.put(point(.39,.62,1),tint,1,.4,w1);
      const a4=seed.put(point(.92,1.06),end,.5,.92,w2);
      const awn=seed.put(point(r(1.2,1.89),r(1.39,2.03),.22),silk,.5,1,w2);
      seed.face(a0,a1,a2,a0,a2,a3,a1,a4,a2,a2,a4,a3,a2,awn,a4);
    }
  }

  // Root offsets, flowering height, outward lean, plane of the leaf fan,
  // length of the panicle (zero on juvenile culms) and seed colour.
  const canes=[
    [-.029,-.023,2.62,-.068,-.12, 72,.374,0],
    [-.117,-.052,2.25,-.404,-.05,101,.321,1],
    [ .057,-.077,2.39, .284,-.16, 45,.32,0],
    [ .136, .018,1.91, .435, .13, 78,.367,1],
    [-.145, .082,1.69,-.521, .20,139,.262,0],
    [ .009, .094,2.06, .185, .34,108,.298,0],
    [-.043, .14, 1.42,-.21,  .28, 19,0,0],
    [ .135,-.132,1.61, .27, -.31, 33,0,0],
    [-.053,-.154,1.82,-.361,-.38,149,.258,1],
    [ .17,  .102,1.24, .41,  .16, 47,0,0],
    [-.208, .015,1.18,-.30,-.044, 70,0,0]
  ];
  for(const [x,z,h,dx,dz,angle,flower,tone] of canes) {
    const bend=r(-.107,.099);
    const side=heading(angle*rad+PI/2);
    const at=t=>V(x+dx*(.65*t+.35*t*t),h*t,z+dz*t).addScaledVector(side,bend*sin(PI*t));
    const baseRadius=r(.017,.023);
    const size=t=>baseRadius*(1.07-.51*t-.34*pow(t,5));
    const wind=t=>.72*pow(h*t/2.65,1.42);
    const pigment=t=>C(0x643925).lerp(C(0x628933),min(1,2.8*t)).lerp(C(0xd3b45a),pow(t,2.3));
    const axis=at(1).sub(at(.94)).normalize();
    const steps=flower?8:6;
    const rings=[[at(0),size(0),C(0x593925),0]];
    for(let i=0;i<steps;i++) {
      const ratio=i/(steps-1);
      const t=.087+.765*ratio+r(-.019,.015);
      const root=at(t), weight=wind(t);
      for(const [offset,factor,col] of [
        [-.051,1.08,pigment(t).lerp(C(0x83422e),.38)],
        [-.016,1.29,pigment(t).lerp(C(0xf5cf76),.54)],
        [0,1.23,pigment(t).lerp(C(0xa6783b),.38)],
        [.009,.98,pigment(t)]
      ]) {
        const s=t+offset/h;
        rings.push([at(s),size(s)*factor,col,wind(s)]);
      }
      const a=angle*rad+(i%2)*PI+r(-.44,.44);
      const dry=i===0&&random()<.58;
      const length=(.685+.43*sin((ratio+.05)*PI))*(flower?1:.94)*r(.86,1.14);
      const width=r(.079,.108)*(ratio>.92?.77:1);
      const pitch=mix(.66,1.35,ratio)+r(-.12,.18);
      const finish=mix(-1.76,-.44,ratio)+r(-.35,.26);
      leaf(root,a,length,width,pitch,finish,dry?5:ratio>.68?pick([1,2,4]):pick([0,1,2,3]),weight,dry);
    }
    rings.push([at(1),size(1),C(flower?0xc89b48:0xb1c545),wind(1)]);
    tube(stalks,rings,6,up);
    if(flower)plume(at(1),axis,flower,wind(1),tone);
    else leaf(at(1),angle*rad,.57,.055,1.47,.48,2,wind(1));
  }

  // New tillers reach up through the curtain of spent foliage.
  for(let i=0;i<37;i++) {
    const direction=i*2.39996+.7;
    const base=heading(direction).multiplyScalar(r(.132,.246));
    const mature=i%3===0;
    leaf(base,direction+r(-.85,.85),r(.98,1.53),r(.051,.099),r(1.26,1.58),
       mature?r(-1.37,-.49):r(-.3,.81),pick([0,1,1,2,3]),0,false,true);
  }
  for(let i=0;i<33;i++) {
    const direction=i*2.39996;
    const base=heading(direction).multiplyScalar(r(.106,.207));
    const dry=i%4===0;
    leaf(base,direction+r(-.4,.4),r(.4,.86),r(.048,.081),r(1.05,1.54),
       dry?r(-1.6,-1.09):r(-1.19,.28),dry?5:pick([0,1,3,4]),0,dry,true);
  }
  blades.build();stalks.build();seed.build();
  return root;
}
