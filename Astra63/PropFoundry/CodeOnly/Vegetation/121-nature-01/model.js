import * as THREE from 'three';

export const view = [.34, .22, 1];
const TAU = Math.PI * 2;
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const color = c => new THREE.Color(c);
const clamp = x => Math.max(0,Math.min(1,x));

// London plane bark exfoliates in thin, scalloped islands. A periodic field
// keeps the olive, old buff and newly exposed white layers joined at the seam.
function peelingBark() {
  if (typeof document === 'undefined') return null;
  let seed=15091902;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const canvas = document.createElement('canvas');
  const n = canvas.height = canvas.width = 512, ctx = canvas.getContext('2d');
  const d = ctx.createImageData(n,n);
  const layers = [4,9,18,37,81].map(f => {
    const a = Array.from({length:f*f},()=>random()-.5);
    const at = (i,j) => a[(i%f)+f*(j%f)];
    const sm = t => t*t*(3-2*t);
    return (x,y) => {
      const i = Math.floor(x*=f), j = Math.floor(y*=f);
      const u=sm(x-i), v=sm(y-j);
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
    };
  });
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const h = layers.reduce((v,f,i)=>v+f(x/n,y/n)*[.83,.51,.27,.16,.087][i],0);
    const ink = h < -.22 ? [119,100,77] : h < -.085 ? [153,142,103] :
      h < -.064 ? [137,119,86] : h < .095 ? [188,176,138] : h < .22 ? [211,194,154] : [236,218,180];
    const index = 4*(x+n*y);
    const fleck = (random()-.5)*10+6*Math.sin(53*h);
    for (let c=0;c<3;c++) d.data[index+c]=ink[c]+fleck;
    d.data[index+3]=255;
  }
  ctx.putImageData(d,0,0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Boulevard plane tree';
  let seed = 2894509243;
  const rnd = () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const mat = (name,extra={}) => new THREE.MeshStandardMaterial({name,vertexColors:true,
    roughness:.89,side:THREE.DoubleSide,...extra});
  const map=peelingBark();
  const bark = mat('Plane tree | flaking sheets of olive and cream bark',{map,color:map?0xffffff:0xc5b286});
  const wood = mat('Old pollard scars and russet fruit');
  const greens = mat('Plane foliage | shaded inner growth');
  const leaves = mat('Plane foliage | folded five-point leaves');
  const batch = m=>({m,p:[],n:[],c:[],uv:[],i:[]});
  const stems=batch(bark), knots=batch(wood), crown=batch(greens), lace=batch(leaves);
  function pt(buf,p,n,c,u=0,v=0) {
    buf.p.push(p.x,p.y,p.z);
    buf.n.push(n.x,n.y,n.z);
    buf.c.push(c.r,c.g,c.b);
    buf.uv.push(u,v);
    return buf.p.length/3-1;
  }
  function finish(b) {
    const g=new THREE.BufferGeometry();
    for(const [key,data,k] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,k));
    g.setIndex(b.i);
    const mesh=new THREE.Mesh(g,b.m);
    mesh.name=b.m.name;
    group.add(mesh);
  }

  // Parallel-transport each section so the bark follows the sweep of a fork.
  function limb(path,sides=10,buffer=stems,tint=null) {
    const pathPts=path.map(p=>V(...p));
    const colorBias = .77+.12*rnd();
    let tangent, cross, lastRing, arc=2*rnd();
    for(let i=0;i<path.length;i++) {
      const p=pathPts[i], r=path[i][3], prev=pathPts[i-1], next=pathPts[i+1];
      tangent=(next||p).clone().sub(prev||p).normalize();
      if(!i) cross=Math.abs(tangent.z)<.96?V(0,0,1):V(1,0,0);
      cross=cross.addScaledVector(tangent,-cross.dot(tangent)).normalize();
      const second=tangent.clone().cross(cross);
      if(i) arc+=p.distanceTo(prev)/1.62;
      const c=tint?color(tint):color(0xa98164).lerp(color(0xffffff),clamp(p.y*.6+.16)).multiplyScalar(colorBias*(1-.46*clamp(p.y-3.02)));
      const offset=buffer.p.length/3;
      for(let j=0;j<=sides;j++) {
        const a=TAU*j/sides,n=cross.clone().multiplyScalar(Math.cos(a)).addScaledVector(second,Math.sin(a));
        const d=r*(1+.061*Math.sin(3*a+arc)+.036*Math.cos(5*a+arc*2));
        const q=p.clone().addScaledVector(n,d); q.y=Math.max(0,q.y);
        const k=pt(buffer,q,n,c.clone().multiplyScalar(.93+.07*Math.sin(3*a+arc)),j/sides,arc);
        if(i&&j) {
          buffer.i.push(lastRing+j-1,lastRing+j,k,k,k-1,lastRing+j-1);
        }
      }
      if(i===path.length-1||!i) {
        const face=tangent.clone().multiplyScalar(i?1:-1);
        const mid=pt(buffer,p,face,c,.5,arc);
        for(let j=0;j<sides;j++) {
          if(i)buffer.i.push(mid,offset+j,offset+j+1);
          else buffer.i.push(mid,offset+j+1,offset+j);
        }
      }
      lastRing=offset;
    }
  }

  limb([[0,0,0,.49],[.01,.13,0,.46],[.025,.42,0,.34],[.03,.84,-.01,.303],
    [-.015,1.48,.018,.276],[.015,1.91,.03,.283],[.025,2.18,.03,.326],
    [.13,2.49,-.03,.258],[.08,2.94,-.12,.222],[-.07,3.32,-.1,.19],
    [-.18,3.57,-.05,.161],[-.09,4.23,-.09,.137],[.135,4.78,-.07,.121],
    [.105,5.46,-.13,.09],[-.27,6.55,-.18,.031]],18);
  for(let j=0;j<8;j++) {
    const a=j*TAU/8+rnd()*.39, r=.62+rnd()*.37, h=.13+rnd()*.065;
    const root=(w,y,d,b=0)=>[w*Math.sin(a+b),y,w*Math.cos(a+b),d];
    limb([root(.16,.59+rnd()*.28,h*.72),root(.26,.32,h),root(.41,.145,h*.91,.035),
      root(r*.81,.043,h*.5,-.05),root(r,.003,.012,-.23)],9);
  }

  // Twisting pollarded boughs. Each continues inside its own spray of leaves.
  [
    [[.015,2.07,.03,.243],[-.33,2.48,.12,.207],[-.54,2.91,.15,.167],[-.93,3.16,.18,.14],
     [-1.4,3.3,.16,.102],[-1.85,3.66,.04,.071],[-2.1,4.15,.04,.055],[-2.52,4.57,.15,.019]],
    [[-1.3,3.3,.16,.082],[-1.66,3.45,.49,.068],[-1.94,3.84,.89,.053],[-2.22,4.17,1.21,.024]],
    [[-1.86,3.66,.055,.048],[-2.32,3.78,-.16,.046],[-2.86,4.27,-.29,.018]],
    [[-.52,2.86,.16,.133],[-.73,3.46,-.09,.11],[-.72,3.8,-.26,.096],[-1.25,4.45,-.45,.08],
     [-1.43,4.95,-.39,.049],[-1.89,5.83,-.22,.023]],
    [[-.73,3.62,-.21,.081],[-1.22,3.81,-.66,.063],[-1.6,4.16,-1.15,.046],[-2.1,4.84,-1.53,.021]],
    [[.1,2.5,-.035,.198],[.55,2.91,-.02,.18],[.86,3.14,-.1,.153],[1.44,3.29,-.2,.131],
     [1.72,3.64,-.32,.098],[1.97,3.92,-.28,.087],[2.39,4.12,-.11,.059],[2.68,4.73,.11,.02]],
    [[1.38,3.28,-.21,.088],[1.94,3.37,-.6,.069],[2.26,3.73,-1.04,.05],[2.49,4.34,-1.2,.023]],
    [[.84,3.15,-.1,.122],[.97,3.64,.04,.096],[1.41,4.16,.11,.083],[1.58,4.94,.15,.048],[1.89,5.79,.25,.021]],
    [[1.74,3.67,-.3,.076],[2.02,3.78,.12,.065],[2.12,4.11,.62,.048],[2.41,4.48,1.13,.02]],
    [[-.065,3.34,-.09,.147],[-.02,3.65,.44,.119],[-.23,4.02,.86,.09],[-.36,4.14,1.33,.069],
     [-.34,4.56,1.87,.053],[-.65,4.81,2.31,.024]],
    [[-.22,3.99,.87,.078],[.27,4.2,1.27,.069],[.62,4.51,1.51,.05],[1.17,4.93,2,.021]],
    [[-.37,4.14,1.31,.058],[-1.05,4.25,1.51,.042],[-1.43,4.67,1.94,.021]],
    [[.09,2.88,-.11,.14],[.31,3.28,-.55,.13],[.24,3.49,-1,.111],[.47,3.99,-1.49,.092],
     [.83,4.44,-1.94,.05],[1.29,4.88,-2.18,.025]],
    [[.25,3.48,-.98,.089],[-.29,3.8,-1.29,.068],[-.87,4.06,-1.68,.052],[-1.17,4.68,-2.09,.016]],
    [[-.1,4.19,-.09,.107],[-.55,4.66,.4,.078],[-1.15,5.15,.89,.058],[-1.29,5.88,1.23,.024]],
    [[.14,4.82,-.07,.091],[.59,5.18,-.58,.069],[1.28,5.62,-.83,.052],[1.44,6.11,-1.07,.02]],
    [[-.18,3.53,-.05,.087],[-.44,4.1,-.62,.065],[-.36,4.67,-1.31,.051],[-.49,5.59,-1.89,.02]]
  ].forEach((line,i)=>limb(line,i%4===0?11:8));

  // Small circular pruning scars, proud healed lips and recessed heartwood.
  function scar(start,normal,r) {
    const v=V(...normal).normalize(),p=V(...start);
    const q=(d,k)=>[...p.clone().addScaledVector(v,r*d).toArray(),r*k];
    limb([q(0,1.25),q(.79,1.06),q(1,.94),q(1.07,.81)],12);
    limb([q(1.07,.8),q(1.11,.74)],12,knots,0x805031);
    limb([q(1.11,.56),q(1.12,.49)],12,knots,0xbc8550);
  }
  scar([.175,1.83,.151],[.7,.48,.77],.129);
  scar([-.97,3.17,.24],[-.33,.76,.83],.082);
  scar([-.11,1.23,-.2],[-.35,.53,-.62],.093);
  scar([1.41,3.29,-.12],[.33,.36,.64],.09);

  // A handful of leaf shapes is visible at the outer edge of each tuft.
  const lobes=[[0,-.38],[.32,-.46],[.25,-.19],[.57,.08],[.29,.13],[.35,.32],
    [.136,.26],[0,.69],[-.162,.28],[-.36,.33],[-.31,.135],[-.56,.09],[-.26,-.18],[-.36,-.43]];
  const secondary=[[0,-.45],[.45,-.35],[.32,-.14],[.51,.27],[.15,.21],[0,.69],[-.16,.25],[-.5,.28],[-.32,-.14],[-.42,-.34]];
  function planeLeaf(p,n,size,c,ang,shape=lobes) {
    let x = (Math.abs(n.y)<.97?V(0,1,0):V(1,0,0)).cross(n).normalize().applyAxisAngle(n,ang);
    let y = n.clone().cross(x);
    const centre=pt(lace,p.clone().addScaledVector(n,size*.126),n,c.clone().multiplyScalar(1.11));
    for(let j=0;j<shape.length;j++) {
      const [u,v]=shape[j];
      let pos=p.clone().addScaledVector(x,u*size).addScaledVector(y,v*size).addScaledVector(n,size*(.08-.27*Math.abs(u)-.15*v));
      const nn=n.clone().addScaledVector(x,.39*u).addScaledVector(y,.23*v).normalize();
      pt(lace,pos,nn,c.clone().multiplyScalar(.97+v*.26));
      lace.i.push(centre,centre+1+j,centre+1+(j+1)%shape.length);
    }
    if(shape===lobes && Math.sin(ang*4)>.1) {
      for(const side of [-1,1]) {
        const p2=p.clone().addScaledVector(x,.41*size*side).addScaledVector(y,-.26*size);
        const n2=n.clone().addScaledVector(x,.29*side).addScaledVector(y,-.16).normalize();
        planeLeaf(p2,n2,size*(.69+.075*side),c.clone().multiplyScalar(.88+.15*side),ang-side*1.12,secondary);
      }
    }
  }

  const geo=new THREE.IcosahedronGeometry(1,1);
  const unit = Array.from({length:geo.attributes.position.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(geo.attributes.position,i));
  const deep=color(0x1e513d),middle=color(0x487d38), high=color(0x89ac46);
  const tufts=[],sprays=[];
  function tuft(x,y,z,w,h,d,detail,shade) {
    const o=V(x,y,z),phase=rnd()*TAU, hue=.87+.25*rnd();
    tufts.push({o,w,h,d});
    function surface(n,offset=0) {
      const f=1+.078*Math.sin(5*n.x+phase)*Math.sin(n.z*4+n.y*4)+.058*Math.cos(6*n.z-3*n.y+phase);
      return o.clone().add(V(n.x*w,n.y*h,n.z*d).multiplyScalar(f+offset));
    }
    function tint(n) {
      const s=clamp((y-3.9)/4+.25*n.y+shade);
      return (s<.5?deep.clone().lerp(middle,s*2):middle.clone().lerp(high,(s-.5)*2)).multiplyScalar(hue);
    }
    for(let j=0;j<unit.length;j+=3) {
      const points=unit.slice(j,j+3).map(n=>surface(n));
      const face=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
      for(let k=0;k<3;k++) {
        const n=unit[j+k];
        const normal=n.clone().lerp(face,.26).add(V(0,.18,0)).normalize();
        crown.i.push(pt(crown,points[k],normal,tint(n)));
      }
    }
    for(let j=0;j<detail;j++) {
      const t=1-2*(j+.5)/detail, r=Math.sqrt(1-t*t), a=j*2.39996+phase;
      const n=V(r*Math.cos(a),t,r*Math.sin(a));
      const normal=n.clone().add(V(rnd()*.43-.215,.15+rnd()*.3,rnd()*.43-.215)).normalize();
      const col=tint(n).lerp(color(0xaac946),rnd()*.19).multiplyScalar(.91+.35*rnd());
      sprays.push([o,surface(n,.034),normal,(.25+.18*rnd())*Math.min(1,w*1.96),col,rnd()*TAU]);
    }
  }
  // Mounded crown, alternating open windows over the low branches.
  const heads = [
    [-2.45,4.26,.06,1.07,.77,.98],[-2,4.42,1.12,.86,.69,.86],[-1.89,4.81,-1.22,1.19,.94,1.17],
    [-1.65,5.53,-.12,1.28,1,1.04],[-1.32,5.4,1.3,1.13,.92,1.1],[-1.04,4.68,-2.04,.96,.85,.95],
    [-.46,5.58,-1.71,1.12,.92,1.09],[.88,4.78,-2,1.26,.95,1.18],[1.25,5.67,-.97,1.29,1.05,1.22],
    [2.1,4.53,-1.19,1.04,.82,1.06],[2.47,4.62,.12,1.1,.85,1.07],[1.91,4.78,1.29,.88,.71,.91],
    [1.66,5.5,.54,1.12,1.02,1.04],[.93,5.43,1.92,1.04,.84,.91],[-.5,5.05,2.05,.96,.772,.89],
    [.14,5.93,1.18,1.22,.98,1.08],[-.36,6.42,-.21,1.42,1.06,1.47]
  ];
  for(const [x,y,z,w,h,d] of heads) {
    tuft(x,y,z,w,h,d,30,-.035);
    const phase=rnd()*TAU;
    for(let j=0;j<5;j++) {
      const angle=phase+j*TAU/5,r=.42+rnd()*.25,dy=-.28+rnd()*.77;
      tuft(x+w*.755*Math.sin(angle),y+h*dy,z+d*.75*Math.cos(angle),w*r,h*r*1.1,d*r,14,.056);
    }
  }
  // Omit hidden leaf sprays buried inside neighbouring clumps.
  for(const [owner,p,n,L,c,angle] of sprays) {
    const buried=tufts.some(({o,w,h,d})=>o!==owner&&(
      ((p.x-o.x)/w)**2+((p.y-o.y)/h)**2+((p.z-o.z)/d)**2<.60));
    if(!buried)planeLeaf(p,n,L,c,angle);
  }
  geo.dispose();
  // Dangling pairs of globular seed heads tucked below the lowest branches.
  const fruit = new THREE.IcosahedronGeometry(1,0);
  for (const [x,y,z] of [[-2.37,3.98,1.57],[-2.19,3.95,1.49],[2.28,4.16,1.61],
    [-.26,4.35,2.43],[2.83,4.14,.51],[1.56,4.15,-2.28],[-2.56,4.13,-.2]]) {
    limb([[x,y+.18,z,.009],[x-.04,y-.2,z+.034,.007],[x-.035,y-.37,z+.068,.006]],5,knots,0x806331);
    for(let j=0;j<2;j++) {
      const o=V(x-.04,y-.19-j*.18,z+.034*(j+1));
      for(let k=0;k<fruit.attributes.position.count;k++) {
        const n=new THREE.Vector3().fromBufferAttribute(fruit.attributes.position,k);
        knots.i.push(pt(knots,o.clone().addScaledVector(n,.053),n,color(0xae702c).multiplyScalar(1+.39*n.y)));
      }
    }
  }
  fruit.dispose();
  [stems,knots,crown,lace].forEach(finish);
  return group;
}
