import * as THREE from 'three';

// 바람에 누운 풀 · a tuft after a gust. Root patch is centred at (0,0,0).
// Plant with +X downwind. The swept tips overhang the planting area.
export const view = [0.43, 0.39, 1];
const V = THREE.Vector3, C = THREE.Color;
const up = new V(0,1,0);
const mix = (x,y,t) => x+(y-x)*t;

export function createProp() {
  const group = new THREE.Group();
  group.name = '바람에 누운 풀';
  let seed = 710037;
  const rnd = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const range = (a,b) => mix(a,b,rnd());
  const p=[],c=[],uv=[],f=[];
  function point(v, color, u,t) {
    p.push(...v.toArray()); c.push(...color.toArray()); uv.push(u,t);
    return p.length/3-1;
  }

  // The first half of each leaf is still well anchored. A second, softer
  // curve beyond the shoulder bends the tips over and pulls them together.
  function curve(root, reach, lift, drop, heading, kick, drift) {
    const h = new V(Math.cos(heading),0,Math.sin(heading));
    const b = new V(-h.z,0,h.x);
    const at = (x,y,z) => root.clone().addScaledVector(h,x)
      .addScaledVector(up,y).addScaledVector(b,z);
    const arc = new THREE.CubicBezierCurve3(
      root,at(kick,lift*.61,drift*.27),
      at(reach*.42,lift,drift),at(reach,lift-drop,drift*.55)
    );
    return (t,twist) => {
      const center = arc.getPoint(t), tangent=arc.getTangent(t);
      const width=b.clone().cross(tangent).negate().normalize()
        .applyAxisAngle(tangent,twist);
      const face = width.clone().cross(tangent).normalize();
      return {center,tangent,width,face};
    };
  }

  const palettes = [
    [0x0e4541,0x27836a,0x80c760],
    [0x164c43,0x4b9b52,0xbfdd61],
    [0x225339,0x83b438,0xe0dd62],
    [0x124339,0x31844b,0x91c63f],
    [0x245533,0x8cae38,0xe6cc59],
  ];
  function blade(path, w, roll, turn, pal) {
    const [base,mid,tip]=pal.map(k=>new C(k));
    const gain=range(.63,.89), lip=range(.13,.26);
    const profile=[.56,.85,.97,1,.95,.82,.65,.39];
    const ts=[0,.13,.26,.38,.50,.62,.74,.87];
    let i=p.length/3;
    for(let j=0;j<ts.length;j++) {
      const t=ts[j];
      const {center,width,face}=path(t,roll+turn*t*t);
      const color=t<.45?base.clone().lerp(mid,Math.pow(t/.45,1.26)):
        mid.clone().lerp(tip,(t-.45)/.55);
      const r=w*profile[j];
      for(let a=-1;a<=1;a++) {
        const v=center.clone().addScaledVector(width,r*a);
        if(!a) v.addScaledVector(face,-r*lip);
        // Trim the lower cut to the planting plane.
        v.y=j===0?0:Math.max(.001,v.y);
        point(v,color.clone().multiplyScalar(gain*[1.18,1.00,.82][a+1]),(a+1)*.5,t);
      }
      if(j) {
        const a=i+(j-1)*3;
        f.push(a,a+1,a+3, a+1,a+4,a+3,a+1,a+2,a+4, a+2,a+5,a+4);
      }
    }
    const k=point(path(1,0).center,tip.multiplyScalar(gain*1.1),.5,1);
    f.push(k-3,k-2,k, k-2,k-1,k);
  }

  // Individual fans, in a staggered crescent. A few of the short outer
  // leaves pull back against the gust at the base.
  const clumps=[
    [-.178,-.087,.332,.35,8,-.19], [.03,-.121,.39,.39,8,-.38],
    [.182,-.038,.29,.34,8,.1], [-.034,.018,.353,.373,9,.02],
    [-.179,.077,.263,.29,7,.18], [.089,.119,.237,.312,8,.46],
    [-.037,.161,.149,.215,5,.38]
  ];
  for(const [x,z,lift,reach,n,head] of clumps) {
    for(let j=0;j<n;j++){
      const angle=j*2.4+range(-.3,.3);
      const spread=(j+.35)/n, s=Math.cos(angle), b=Math.sin(angle);
      const root=new V(x+s*.05*spread,0,z+b*.051*spread);
      const h=Math.min(.392,lift*(1.14-.54*spread)*range(.86,1.13));
      const len=reach*range(.69,1.13)*(1+.27*s*spread);
      const heading=head*.78+range(-.21,.21)+b*.43*spread;
      const arc=curve(root,len,h,h*(range(.08,.36)+.37*spread),heading,
        spread*.167*s-.032,.153*b*spread);
      const style=spread>.77 && rnd()<.52?0:Math.floor(range(.3,4.32));
      blade(arc,range(.014,.026)*(.65+h),range(-1.05,.84),
        range(-1.04,.79),palettes[style]);
    }
  }
  // Fine stalks carry the lighter seed plumes, in alternating pairs.
  function plume(x,z,lift,reach,drop,heading,kick,size) {
    const path=curve(new V(x,0,z),reach,lift,drop,heading,kick,-.041);
    const green=new C(0x346233), gold=new C(0xe4c049);
    const stalk=p.length/3;
    for(let j=0;j<=15;j++){
      const t=j/15,{center,width,face}=path(t,.22);
      const r=(1-t*.74)*.0041;
      for(let a=0;a<4;a++) {
        const ph=a*Math.PI*.5;
        const v=center.clone().addScaledVector(width,Math.cos(ph)*r)
          .addScaledVector(face,Math.sin(ph)*r);
        if(!j) v.y=0;
        point(v,green.clone().lerp(gold,t*t),a/4,t);
        if(j){
          const i=stalk+4*(j-1)+a,k=i+(a===3?-3:1);
          f.push(i,i+4,k, k,i+4,k+4);
        }
      }
    }
    for(let j=0;j<13;j++){
      const t=.827+j*.013;
      const {center:o,width:w,face:n,tangent:d}=path(t,.14+j*2.84);
      const s=size*(.88+.18*Math.sin(j*.35)-Math.pow(j/15,4)*.50);
      const base=new C(0xb17d27).lerp(new C(0xe8b23d),j/13);
      const end=new C(0xffda64).lerp(new C(0xfff2ac),j/13);
      const h=o.clone().addScaledVector(d,s*.029).addScaledVector(w,s*.010);
      const a=point(o,base,.5,0);
      const r=.008*s;
      for(let k=0;k<4;k++) {
        const v=h.clone().addScaledVector(n,r*Math.sin(k*Math.PI*.5))
          .addScaledVector(w,r*Math.cos(k*Math.PI*.5));
        point(v,base.clone().lerp(end,.50+.12*k),k/4,.46);
      }
      const tip=o.clone().addScaledVector(d,s*.059).addScaledVector(w,s*.021);
      point(tip,end,.5,1);
      for(let k=0;k<4;k++) f.push(a,a+1+k,a+1+(k+1)%4, a+1+(k+1)%4,a+1+k,a+5);
    }
  }
  plume(-.163,-.075,.553,.393,.068,-.21,-.075,.87);
  plume(.018,-.084,.55,.502,.124,-.14,-.085,1);
  plume(.119,.027,.420,.503,.113,.22,.031,.82);
  const geo=new THREE.BufferGeometry();
  for(const [name,values,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
  geo.setIndex(f);
  geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({name:'Wind-bent meadow fescue and golden seed husks',
    vertexColors:true,side:THREE.DoubleSide,roughness:.78});
  const plant=new THREE.Mesh(geo,mat);
  plant.name='Wind-swept blades and seedheads';
  group.add(plant);
  return group;
}
