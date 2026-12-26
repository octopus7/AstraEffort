import * as THREE from 'three';

// 무너진 돌담 • garden dry-stone wall. The module runs along X, from -1 to +1 m.
// The wall itself is 0.50 m deep, with the intact 1 m high end on the left.
// The rubble sits in the breach to keep the full 2 x 0.5 m footprint usable.
export const view = [.43, .39, 1];
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const {abs,sin,cos,PI} = Math;

// Washed, stratified mineral grain, including tiny flakes of pale lichen.
function mineral(rand) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const p = canvas.getContext('2d');
  p.fillStyle='#dedbd6';
  p.fillRect(0,0,512,512);
  for (const [scale,alpha] of [[32,.13],[12,.10],[5,.08],[1,.072]]) {
    const c=document.createElement('canvas');
    c.width=512/scale;
    c.height=512/scale;
    const a=c.getContext('2d');
    const image=a.createImageData(c.width,c.height);
    for(let i=0;i<image.data.length;i+=4) {
      image.data[i]=image.data[i+1]=image.data[i+2]=Math.floor(rand()*255);
      image.data[i+3]=255;
    }
    a.putImageData(image,0,0);
    p.globalAlpha=alpha;
    p.drawImage(c,0,0,512,512);
  }
  p.globalAlpha=1;
  for(let i=0;i<500;i++) {
    const x=512*rand(), y=512*rand(), w=3+55*rand()**3;
    p.fillStyle=i%2?'#fffae629':'#574f461e';
    p.beginPath();
    p.moveTo(x,y);
    p.lineTo(x+.34*w,y-1-4*rand());
    p.lineTo(x+w,y-4);
    p.lineTo(x+.28*w,y+3*rand());
    p.fill();
  }
  for(let i=0;i<62;i++) {
    let x=rand()*512,y=rand()*512;
    const pale=i%3!==0;
    for(let j=0;j<24;j++) {
      x+=rand()*9-4.5; y+=rand()*8-4;
      p.fillStyle=pale?'#fff9cb48':'#777f4e4e';
      p.beginPath();
      p.arc(x,y,.65+rand()*3,0,PI*2);
      p.fill();
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='무너진 돌담';
  let seed=89197;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*random();
  const pick=list=>list[Math.floor(random()*list.length)];
  const col=x=>new THREE.Color(x);
  const palette=['#afa891','#abb0aa','#a69f92','#bfb9a9','#929998','#aba594','#a09581','#bfb3a1'];
  function batch(name,map=null) {
    const pos=[], rgb=[],uv=[],norm=[];
    function point(p,c,u,v,n) {
      pos.push(p.x,p.y,p.z); rgb.push(c.r,c.g,c.b); uv.push(u,v);
      norm.push(n.x,n.y,n.z);
    }
    function face(A,B,C,smooth) {
      const flat=B.p.clone().sub(A.p).cross(C.p.clone().sub(A.p)).normalize();
      for (const a of [A,B,C]) point(a.p,a.c,a.u,a.v,flat.clone().lerp(a.n,smooth).normalize());
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,vs,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['normal',norm,3]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(vs,n));
      const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness:.91}));
      m.name=name;
      root.add(m);
    }
    return {point,face,finish};
  }
  const stones=batch('Weathered fieldstone • mineral washes and lichen',mineral(random));
  const mats=batch('Cushion moss • soft chartreuse tips');
  const cracks=batch('Fissures • dark damp stone interiors');
  // Each stone has its own set of unequal bevels. Sampling a perturbed round box
  // from all six sides lets adjacent patches follow the same battered edges.
  function rock(x,y,z,w,h,d,rx,ry,rz,opts={}) {
    const {loose=false,small=false,split=0,base=false,shade=pick(palette),top=false}=opts;
    const center=V(x,y,z);
    const half=V(w/2,h/2,d/2);
    const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));
    const fleck=rand(1,500), phase=rand(0,PI*2);
    const curvature=Math.min(w,h,d)*rand(.189,.294);
    const size=small ? [-1,-.58,.58,1] : [-1,-.84,-.56,0,.56,.84,1];
    const tint=col(shade);
    const warm=col('#e0c598');
    const earth=col('#574631');
    const samples=new Map();
    let min=Infinity, max=-Infinity;
    function sample(v) {
      const tag=v.join(',');
      if(samples.has(tag))return samples.get(tag);
      const [a,b,c]=v;
      const r=curvature*(1+.28*sin(phase+a*1.1-b*.87+c)+.15*cos(phase+2*b-3*c));
      const raw=V(a*half.x,b*half.y,c*half.z);
      const inside=raw.clone().clamp(half.clone().multiplyScalar(-1).addScalar(r),half.clone().addScalar(-r));
      const n=raw.clone().sub(inside).normalize();
      const wear=(.14*sin(5*a+4*b+2*c+phase)+.085*cos(4*c-2*a+phase)+.14*sin(2*a-b+3*c+phase));
      const p=inside.addScaledVector(n,r*(1+wear));
      p.x+=r*(.24*b*sin(phase)+.22*c*cos(phase)) + split*b*(1+a)*.5;
      p.y+=r*(.09*a*cos(phase)+.13*c*sin(phase)+.08*sin(a*6+c*3));
      p.z+=r*(.25*a*sin(phase)+.16*b*cos(phase));
      if(loose) {
        p.x+=.052*w*c*b+.027*w*c;
        p.z+=.043*d*a*b;
        p.y+=.048*h*a*c;
      }
      p.applyQuaternion(rot).add(center);
      n.applyQuaternion(rot);
      min=Math.min(min,p.y); max=Math.max(max,p.y);
      const light=(.89+.145*b+.067*wear+.058*sin(phase+c*3.5+b*.9+a*3))
        *(1-.19*(1-abs(c))*(1-b)*.5)
        *(1-(loose ? .067 : .17)*a**6-(top && b>0 ? .045 : .21)*b**6);
      const paint=tint.clone().lerp(warm,.06*(1+b)).multiplyScalar(light);
      if (p.y<.12)paint.lerp(earth,.46*Math.max(0,1-p.y/.12));
      if (top && b>.3) paint.lerp(col('#68734b'),.17*(b-.3));
      const data={p,c:paint,n};
      samples.set(tag,data);
      return data;
    }
    const patches=[];
    for(let axis=0;axis<3;axis++)for(const dir of [-1,1]) {
      const u=(axis+1)%3, v=(axis+2)%3;
      const grid=[];
      for(let i=0;i<size.length;i++) {
        grid[i]=[];
        for(let j=0;j<size.length;j++) {
          const a=[];
          a[axis]=dir; a[u]=size[i]; a[v]=dir*size[j];
          const attr=sample(a);
          const p=attr.p;
          grid[i][j]={...attr,u:fleck+(axis===0?p.z:p.x)*1.3,v:fleck*.78+(axis===1?p.z:p.y)*1.42};
          if(i&&j) {
            const A=grid[i-1][j-1],B=grid[i][j-1],C=grid[i][j],D=grid[i-1][j];
            if((j+i)%2)patches.push([A,B,C],[A,C,D]);
            else patches.push([A,B,D],[B,C,D]);
          }
        }
      }
    }
    const low=base?-min-.009:0;
    const high=opts.fitHeight ? opts.fitHeight-max-low : 0;
    for(const {p} of samples.values()) {
      p.x=THREE.MathUtils.clamp(p.x,-1,1);
      p.z=THREE.MathUtils.clamp(p.z,-.25,.25);
      p.y+=low+high;
      p.y=Math.max(0,p.y);
      if (!loose && !top && y<.15) p.y=Math.max(0,p.y-.004);
    }
    for(const t of patches) stones.face(...t,.54);
    if(opts.cracked) {
      // The split follows the two actual triangles of each front surface cell.
      function front(u,v,bias) {
        const i=size.findIndex(a=>a>=u), j=size.findIndex(a=>a>=v);
        const s=(u-size[i-1])/(size[i]-size[i-1]), t=(v-size[j-1])/(size[j]-size[j-1]);
        const at=(i,j)=>samples.get([size[i],size[j],1].join(',')).p;
        const A=at(i-1,j-1),B=at(i,j-1),C=at(i,j),D=at(i-1,j);
        const k=(i+j)%2?Math.min(s,t):Math.max(0,s+t-1);
        const p=V(0,0,bias);
        p.addScaledVector(A,1-s-t+k).addScaledVector(B,s-k).addScaledVector(C,k).addScaledVector(D,t-k);
        return p;
      }
      function fissure(path,wid,c,bias,offset) {
        const pts=[];
        for(let j=1;j<path.length;j++)for(let k=0;k<6;k++) {
          const t=k/6;
          const x=THREE.MathUtils.lerp(path[j-1][0],path[j][0],t);
          const y=THREE.MathUtils.lerp(path[j-1][1],path[j][1],t);
          const f=(1-(j-1+t)/(path.length-1));
          const left=front(x+offset*f,y,bias), right=front(x+(offset+wid)*f,y,bias);
          if(pts.length) {
            const [a,b]=pts[pts.length-1];
            for(const p of [a,left,right,a,right,b]) cracks.point(p,c,p.x,p.y,V(0,0,1));
          }
          pts.push([left,right]);
        }
      }
      const mirror=opts.cracked;
      const line=[[.42+.2*sin(phase),.975],[.39,.73],[.24,.52],[.26,.18],
        [.107+.11*cos(phase),-.063],[-.046,-.39+.31*sin(phase)]].map(([x,y])=>[x*mirror,y]);
      fissure(line,.038,col('#b6ac99'),.0011,.013);
      fissure(line,.051,col('#453e33'),.0017,-.026);
      fissure([[.26*mirror,.18],[.43*mirror,.12],[.53*mirror,-.139]],.03,col('#615846'),.0013,-.012);
    }
    return {center,rot,w,h,d,low,high};
  }
  function block(x0,x1,y0,y1,split=0,slope=0,opts={}) {
    return rock((x0+x1)/2,(y0+y1)/2,rand(-.006,.006),x1-x0+.003,y1-y0-.005,rand(.443,.47),
      rand(-.024,.024),rand(-.026,.026),slope+rand(-.021,.021),{base:y0===0,split,...opts});
  }
  // Interlocking courses run into two different fracture lines at the breach.
  block(-1,-.62,0,.204);
  block(-.62,-.244,0,.207);
  block(-.244,.074,0,.171,-.024,-.048);
  block(.545,1,0,.194);
  block(-1,-.755,.185,.413);
  block(-.755,-.344,.194,.407,.014,-.014);
  block(-.344,-.064,.178,.353,-.049,-.086);
  block(.595,1,.184,.39,.012,.014);
  block(-1,-.53,.394,.586);
  block(-.53,-.152,.385,.564,-.049,-.062,{cracked:1});
  block(.713,1,.372,.602,0,.038);
  block(-1,-.73,.577,.798);
  block(-.73,-.384,.56,.786,-.045,-.024);
  block(.656,1,.583,.78,0,.032,{top:true,cracked:-1});
  block(-1,-.477,.768,.984,-.035,-.015,{top:true,fitHeight:.979,cracked:1});

  // Large fallen coping, its broken counterpart, and loose rubble in the gap.
  rock(.359,.1,-.091,.365,.172,.238,-.08,-.21,.021,{loose:true,base:true});
  rock(.08,.254,-.017,.398,.156,.313,.09,.061,-.604,{loose:true,shade:'#c3baa6',cracked:-1});
  rock(.503,.264,.029,.211,.183,.26,-.18,.27,.49,{loose:true,shade:'#a79a80'});
  rock(.342,.048,.112,.19,.12,.126,.23,.17,-.06,{loose:true,base:true});
  rock(.491,.083,.13,.133,.193,.157,-.1,-.33,-.24,{loose:true,base:true});
  rock(.156,.075,.128,.177,.131,.175,.12,-.34,.3,{loose:true,base:true});
  rock(.127,.084,-.138,.148,.133,.152,.01,.46,-.02,{loose:true,base:true});
  for (const [x,z,s] of [
    [.076,.188,.043],[.12,.19,.045],[.258,.208,.068],[.343,.198,.052],[.415,.2,.058],
    [.269,-.206,.052],[.079,-.202,.056],[.529,-.162,.057]
  ]) rock(x,.04,z,s*1.24,s*rand(.39,.86),s*rand(.73,1.07),rand(-.35,.35),rand(0,3),rand(-.5,.5),
    {base:true,small:true,loose:true});

  // Moss grows in scalloped pillows. Dark roots curl over each exposed lip.
  function cushion(x,y,z,rx,ry,rz,ratio) {
    const c=col('#48592f').lerp(col('#8b9d47'),ratio);
    const around=9;
    const rows=[];
    const phase=rand(0,PI*2);
    const bands=[[.77,-.86,.39],[1,-.08,.8],[.84,.54,1],[.51,.86,1.12]];
    for(const [r,h,v] of bands) {
      const row=[];
      for(let j=0;j<around;j++) {
        const a=j/around*PI*2;
        const k=r*(1+.198*sin(3*a+phase)+.142*sin(5*a-phase));
        const p=V(x+rx*k*cos(a),y+ry*(h+.217*sin(a*4+phase)),z+rz*k*sin(a));
        const n=V(k*cos(a),h,k*sin(a)).normalize();
        row.push({p,n,c:c.clone().multiplyScalar(v*rand(.72,1.16)),u:j/around,v:h/2+.5});
      }
      if(rows.length) {
        const before=rows[rows.length-1];
        for(let j=0;j<around;j++) {
          const k=(j+1)%around;
          mats.face(before[j],row[j],row[k],.75);
          mats.face(before[j],row[k],before[k],.75);
        }
      }
      rows.push(row);
    }
    const last=rows[rows.length-1];
    const cap={p:V(x,y+ry,z),c:c.clone().multiplyScalar(1.15),n:V(0,1,0),u:0,v:1};
    for(let j=0;j<around;j++)mats.face(last[j],cap,last[(j+1)%around],.8);
  }
  function moss(x,y,z,w,d,h,count) {
    cushion(x,y,z,w,h,d,.29);
    for(let j=0;j<count;j++) {
      const a=2*PI*j/count;
      const f=rand(.19,.48);
      cushion(x+cos(a)*w*.81,y+rand(-.018,.005),z+sin(a)*d*.78,
        f*w,rand(.38,.9)*h,d*rand(.37,.79),rand(.09,.82));
    }
  }
  moss(-.822,.956,.142,.135,.072,.034,8);
  moss(-.626,.951,.084,.058,.059,.02,3);
  moss(-.761,.955,-.155,.128,.063,.023,5);
  moss(-.503,.769,.155,.088,.071,.033,6);
  moss(-.275,.555,-.06,.093,.109,.03,5);
  moss(.829,.768,-.121,.132,.097,.044,7);
  moss(.738,.765,.116,.06,.073,.028,5);
  moss(-.737,.39,.218,.098,.026,.024,4);
  moss(.815,.19,.214,.13,.032,.025,5);
  moss(-.568,.182,-.217,.11,.028,.021,4);
  moss(-.611,.19,.215,.07,.028,.018,4);
  moss(-.431,.027,.217,.066,.027,.028,3);
  moss(.068,.033,-.201,.083,.037,.025,5);
  // Small self-seeded tufts occupy the exposed pockets in the masonry.
  function tuft(x,y,z,h,n) {
    for(let j=0;j<n;j++) {
      const a=2*PI*j/n, k=rand(.48,1);
      const blade=V(cos(a),0,sin(a)), side=V(-sin(a),0,cos(a));
      const base=V(x,y-.016,z).addScaledVector(blade,.013);
      const mid=base.clone().add(V(0,h*.62*k,0)).addScaledVector(blade,h*.21);
      const tip=base.clone().add(V(0,h*k,0)).addScaledVector(blade,h*rand(.4,.92));
      const b=base.clone().addScaledVector(side,.008);
      const c=mid.clone().addScaledVector(side,.012);
      const d=mid.clone().addScaledVector(side,-.006);
      const e=base.clone().addScaledVector(side,-.004);
      const rootColor=col('#3c5028'), midColor=col('#6a842b'), leafColor=col('#b2bb4d');
      function leaf(p,q,r) {
        const normal=q.clone().sub(p).cross(r.clone().sub(p)).normalize();
        for(const sign of [1,-1]) for(const v of sign===1?[p,q,r]:[r,q,p])
          mats.point(v,v===tip?leafColor:v===b||v===e?rootColor:midColor,
            v===c||v===b?0:1,v===tip?1:v===b||v===e?0:.6,normal.clone().multiplyScalar(sign));
      }
      leaf(e,b,c); leaf(e,c,d); leaf(d,c,tip);
    }
  }
  tuft(-.629,.955,.085,.067,9);
  tuft(-.285,.561,-.072,.135,14);
  tuft(-.428,.77,.15,.069,8);
  tuft(.802,.788,-.097,.113,14);
  tuft(.708,.768,.111,.078,9);
  tuft(.498,.35,-.027,.126,8);
  tuft(-.463,.031,.223,.096,8);
  tuft(.297,.123,.134,.084,7);
  stones.finish();
  mats.finish();
  cracks.finish();
  const mossPos=root.children[1].geometry.getAttribute('position');
  for(let i=0;i<mossPos.count;i++) {
    mossPos.setXYZ(i,THREE.MathUtils.clamp(mossPos.getX(i),-1,1),
      THREE.MathUtils.clamp(mossPos.getY(i),0,1),THREE.MathUtils.clamp(mossPos.getZ(i),-.25,.25));
  }
  const high=new THREE.Box3().setFromObject(root).max.y;
  for(const part of root.children)part.geometry.scale(1,1/high,1);
  return root;
}
