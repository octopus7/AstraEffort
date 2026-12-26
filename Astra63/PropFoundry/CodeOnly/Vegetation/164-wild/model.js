import * as THREE from 'three';

// 쓰러진 침엽수 — six metre stormfall. X runs from the broken butt to the leader.
export const view = [-1.11,.92,1];
const {sin,cos,PI,pow,exp}=Math, tau=2*PI;
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
const color=(hex,f=1)=>new THREE.Color(hex).multiplyScalar(f);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const axis=v(1,0,0);

export function createProp() {
  const tree=new THREE.Group();
  tree.name='쓰러진 침엽수';
  let state=71319;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+rand()*(b-a);
  function batch(name,roughness) {
    const positions=[],colors=[],uv=[],index=[];
    const vertex=(p,c,u=0,t=0)=>{
      positions.push(p.x,Math.max(0,p.y),p.z);
      colors.push(c.r,c.g,c.b); uv.push(u,t);
      return positions.length/3-1;
    };
    function tri(a,b,c) { index.push(a,b,c); }
    function quad(a,b,c,d) { index.push(a,b,c,a,c,d); }
    function finish() {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(index);
      geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side:THREE.DoubleSide});
      mat.name=name;
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=name;
      tree.add(mesh);
    }
    return {vertex,tri,quad,finish};
  }
  const bark=batch('Furrowed spruce bark',.89);
  const pale=batch('Exposed resinous sapwood',.76);
  const foliage=batch('Needle sprays • fir green to spring tips',.85);
  const moss=batch('Velvet cushion moss',.97);

  const spine=t=>v(-2.68+5.54*t,.254+.275*sin(t*2.12)+.053*t+.032*sin(8*t),-.113+.092*sin(7*t)-.047*cos(12*t));
  const radius=t=>.013+.219*pow(1-t,.86)+.025*exp(-17*t);
  function stem(t,a,extra=0) {
    const r=radius(t)*(1+.061*sin(6*a+5*t)+.025*cos(3*a+7*t)+.022*sin(11*a-4*t))+extra;
    const p=spine(t);
    p.y+=r*cos(a); p.z+=r*sin(a);
    return p;
  }
  // Staggered, ragged tear on the underside of a broken trunk.
  const count=32;
  const lip=Array.from({length:count},(_,i)=>between(-.036,.026)-.036*cos(i*.81)
    -([1,6,11,17,23,28].includes(i)?between(.08,.18):0));
  const barkHue=Array.from({length:count},(_,i)=>between(.76,1.13)*(i%4===2?.62:1));
  const trunkRows=[0,.017,.032,.056,.092,.15,.209,.25,.33,.391,.45,.5,.56,.64,.73,.82,.94,1];
  const rings=[];
  for(let j=0;j<trunkRows.length;j++) {
    const t=trunkRows[j];
    const row=[];
    for(let i=0;i<count;i++) {
      const a=tau*i/count;
      const p=stem(t,a,(i%4===2?-.009:.002)*(1-t));
      p.x+=lip[i]*(j===0?1:j===1?.48:j===2?.2:0);
      const light=.66+.33*cos(a)+.07*sin(33*t+3*a)+.15;
      row.push(bark.vertex(p,color(i%6===3?0x80452a:0x9a5834,light*barkHue[i]*between(.94,1.05)),i/count,t));
    }
    if(j) for(let i=0;i<count;i++) {
      const k=(i+1)%count;
      bark.quad(rings[j-1][i],rings[j-1][k],row[k],row[i]);
    }
    rings.push(row);
  }
  // Worn-away outer scales: the split between each pair of ridges catches shade.
  for(let j=0;j<83;j++) {
    const t=between(.028,.77), d=between(.016,.12);
    const a=between(-1.3,2.6), w=between(.036,.139);
    const tone=rand()<.39?0x69381f:rand()<.72?0xaf6033:0xc07b45;
    let old=[];
    for(let i=0;i<5;i++) {
      const x=i/4, u=t+x*d;
      const ba=a+.035*sin(5*x+j)+.06*x, bw=w*(.02+sin(x*PI));
      const row=[-1,0,1].map((s,k)=>bark.vertex(stem(u,ba+bw*s,k===1?.0115:.004),
        color(tone,(k===2?.62:.94)*(.76+.25*cos(a))),k*.5,x));
      if(i) for(let k=0;k<2;k++) bark.quad(old[k],old[k+1],row[k+1],row[k]);
      old=row;
    }
  }
  const heart=spine(0).add(v(.014,.014,.012));
  let last=[];
  for(const [r,col] of [[1,0x69361e],[.95,0xd39243],[.9,0xf6c475],[.78,0xe8ae5f],[.754,0xaf632d],[.716,0xe6a453],
    [.56,0xe9a953],[.53,0xbb6b31],[.49,0xe6a954],[.32,0xd8873c],[.286,0xa85225],[.246,0xe69c44],[.09,0xcb7537]]) {
    const row=[];
    for(let i=0;i<count;i++) {
      const a=tau*i/count;
      const p=mix(heart,stem(0,a,i%4===2?-.009:.002),r);
      p.x+=lip[i]*r*r-(1-r)*.031;
      row.push(pale.vertex(p,color(col,1+.05*sin(a*11)),.5+.5*cos(a)*r,.5+.5*sin(a)*r));
    }
    if(last.length) for(let i=0;i<count;i++) {
      const k=(i+1)%count;
      pale.quad(last[i],row[i],row[k],last[k]);
    }
    last=row;
  }
  const core=pale.vertex(heart.clone().add(v(-.035,0,0)),color(0x7b4124),.5,.5);
  for(let i=0;i<count;i++) pale.tri(last[i],core,last[(i+1)%count]);

  // Tubular stems with slightly eccentric, angular break faces.
  function twig(path,size,broken=false,n=7) {
    const radial=axis.clone();
    const seed=rand()*20;
    const tangent=path.at(-1).clone().sub(path[0]).normalize();
    if(Math.abs(tangent.x)>.9) radial.set(0,0,1);
    const t1=tangent.clone().cross(radial).normalize(),t2=tangent.clone().cross(t1);
    let prev,cap=[];
    for(let j=0;j<path.length;j++) {
      const row=[], t=j/(path.length-1);
      for(let i=0;i<n;i++) {
        const a=tau*i/n;
        const r=size[j]*(1+.09*cos(a*3+seed));
        const p=path[j].clone().addScaledVector(t1,cos(a)*r).addScaledVector(t2,sin(a)*r);
        if(j===path.length-1&&broken) {
          p.addScaledVector(tangent,r*between(-.4,.54));
          cap.push(pale.vertex(p,color(0xf6bd6a),cos(a)*.5+.5,sin(a)*.5+.5));
        }
        const shade=(.83+.25*sin(3*a+.55*t+seed))*(.95+.22*cos(a+seed));
        row.push(bark.vertex(p,color(0x8f4e2b,shade),i/n,t));
      }
      if(prev) for(let i=0;i<n;i++) {
        const k=(i+1)%n;
        bark.quad(prev[i],prev[k],row[k],row[i]);
      }
      prev=row;
    }
    if(broken) {
      const center=pale.vertex(path.at(-1),color(0xb36831),.5,.5);
      for(let i=0;i<n;i++) pale.tri(cap[i],cap[(i+1)%n],center);
    }
  }
  for(const [t,a,len,r,fork] of [
    [.094,.78,.34,.068,0],[.147,2,.65,.075,1],[.172,-.55,.29,.057,0],
    [.213,-1.78,.87,.081,1],[.29,1.47,.78,.06,1],[.315,.24,.51,.068,1],
    [.361,2.57,.48,.065,0],[.387,-.86,.62,.052,0],[.461,1.2,.88,.057,1]
  ]) {
    const vec=v(-.24,cos(a),sin(a)).normalize();
    const mid=stem(t,a,-.026), end=mid.clone().addScaledVector(vec,len).add(v(.13*len,.035,0));
    end.y=Math.max(.041,end.y);
    const p=mix(mid,end,.53).add(v(-.055,.019,.002));
    twig([spine(t),stem(t,a,.006),stem(t,a,.066),p,end],[r*1.86,r*1.52,r*.93,r*.75,r*.44],true,9);
    if(fork) {
      const forkEnd=p.clone().add(v(.12*len+.055,.14*sin(a)+.1,.27*sin(a)));
      forkEnd.y=Math.max(.056,forkEnd.y);
      twig([p,mix(p,forkEnd,.53).add(v(.032,.014,.005)),forkEnd],[r*.69,r*.49,r*.24],true,7);
    }
  }
  // Raised patches grow around the upper ridges, following the bark surface.
  for(const [t0,a0,len,w] of [[.063,.39,.063,.49],[.18,.91,.039,.32],[.266,-.22,.075,.47],[.41,.73,.056,.31]]) {
    for(let j=0;j<13;j++) {
      const t=t0+between(-1,1)*len*.68, a=a0+between(-1,1)*w;
      const s=between(.36,1),depth=s*.034;
      const top=moss.vertex(stem(t,a,depth),color(0x83913a,s*.6+.4),.5,.5);
      let old=[];
      for(const [radius,d] of [[.69,.69],[1,-.25]]) {
        const row=[];
        for(let i=0;i<7;i++) {
          const b=tau*i/7;
          row.push(moss.vertex(stem(t+.021*s*radius*cos(b),a+.32*s*radius*sin(b),depth*d),
            color(d>.1?0x617936:0x364923,.72+.25*s),.5+.5*radius*cos(b),.5+.5*radius*sin(b)));
        }
        for(let i=0;i<7;i++) {
          const k=(i+1)%7;
          if(!old.length) moss.tri(top,row[k],row[i]);
          else moss.quad(old[i],old[k],row[k],row[i]);
        }
        old=row;
      }
    }
  }
  // Each spray has a keeled cross section, asymmetric notched shoulders,
  // a darker underside and new growth at the swept tip.
  function spray(base,dir,side,w,h,hue,level,small) {
    const normal=dir.clone().cross(side).normalize();
    if(normal.x<0) normal.negate();
    const ribs=small?[[0,.17],[.29,.84],[.62,1],[.71,.51],[.85,.48],[1,.006]]:
      [[0,.28],[.29,.83],[.54,1],[.47,.59],[.76,.8],[.69,.36],[.9,.45],[.89,.16],[1,.012]];
    const bottom=color(0x123d32,level), mid=new THREE.Color(hue).multiplyScalar(level);
    const tip=color(0x92b852,level*.9);
    let old=[];
    ribs.forEach(([f,q],i)=>{
      const section=base.clone().addScaledVector(dir,f);
      section.x+=h*(.7*sin(f*PI)-.97*f*f);
      const row=[];
      for(let k=0;k<4;k++) {
        const edge=k===1||k===3, s=k===1?1:-1;
        const p=section.clone();
        if(edge) {
          p.addScaledVector(side,w*q*s*between(.9,1.09));
          p.addScaledVector(dir,.08*q);
          p.x-=h*q*.62;
        } else p.addScaledVector(normal,h*q*(k===0?.74:-.56));
        // Needles lying against the ground bend sideways.
        if(p.y<.05) {
          p.x-=.34*(.05-p.y); p.z+=Math.sign(p.z||1)*(.05-p.y)*.38;
          p.y=.05*exp((p.y-.05)*10);
        }
        const c=mix(bottom,mid,Math.min(1,.34+1.35*f));
        c.lerp(tip,Math.max(0,f-.56)*1.64);
        c.multiplyScalar((k===0?1.1:k===2?.6:.88)*(.8+.25*Math.min(1,p.y)));
        row.push(foliage.vertex(p,c,k/4,f));
      }
      if(i) for(let k=0;k<4;k++) {
        const next=(k+1)%4;
        foliage.quad(old[k],row[k],row[next],old[next]);
      }
      old=row;
    });
  }
  const greens=[0x327b4d,0x356b41,0x46733a,0x448857,0x508049];
  for(let level=0;level<7;level++) {
    const progress=level/6, t=.455+progress*.483;
    const n=level<4?8:7;
    for(let i=0;i<n;i++) {
      const a=tau*(i+.39*level)/n+between(-.12,.12);
      const len=(1.075-.72*progress)*between(.86,1.12);
      const out=v(0,cos(a),sin(a)),side=v(0,-sin(a),cos(a));
      const from=spine(t+between(-.018,.018));
      const elbow=from.clone().addScaledVector(out,len*.52).add(v(-len*.08,0,0));
      const end=from.clone().addScaledVector(out,len).add(v(-len*between(.59,.8),0,0));
      if(end.y<.12) { end.z+=Math.sign(out.z)*(.12-end.y)*.58; end.y=.12; }
      elbow.y=Math.max(.15,elbow.y);
      twig([from,elbow,mix(elbow,end,.42)],[.039*len,.023*len,.005*len],false,6);
      const hue=greens[Math.floor(rand()*greens.length)], value=between(.88,1.19)*(.85+.25*progress);
      const base=mix(from,elbow,.07).addScaledVector(axis,.165);
      const dir=end.clone().sub(base);
      spray(base,dir,side,len*.27,len*.174,hue,value,false);
      spray(from.clone().addScaledVector(axis,.27),dir.clone().multiplyScalar(.63),side,len*.227,len*.15,hue,value*1.08,true);
      for(const sign of [-1,1]) {
        for(const j of [0,1]) {
          const root=mix(base,elbow,.23+.68*j).addScaledVector(axis,-.065);
          const branch=dir.clone().multiplyScalar(.54-.057*j)
            .addScaledVector(side,sign*len*(.36-.117*j)).addScaledVector(axis,-len*.22);
          spray(root,branch,side,len*(.18-.043*j),len*.1,hue,value*between(.92,1.15),true);
        }
      }
    }
  }
  // Closely packed shoots around the sunlit leader mask the bare whorls.
  for(let j=0;j<18;j++) {
    const t=.53+j*.025;
    const a=between(-.05,1.55), width=.13+.19*(1-t);
    spray(spine(t).add(v(.072,.024,.016)),v(-.35,width*cos(a),width*sin(a)),
      v(0,-sin(a),cos(a)),width*.91,.086,greens[j%greens.length],1.17,true);
  }
  for(let j=0;j<8;j++) {
    const a=tau*j/8;
    spray(spine(1).add(v(.066,0,0)),v(-.22,.228*cos(a),.228*sin(a)),v(0,-sin(a),cos(a)),.124,.081,0x578b43,1.16,true);
    spray(spine(1).add(v(.169,0,0)),v(-.15,.12*cos(a),.12*sin(a)),v(0,-sin(a),cos(a)),.078,.046,0x6b9c51,1.21,true);
  }
  bark.finish(); pale.finish(); foliage.finish(); moss.finish();
  const bounds=new THREE.Box3().setFromObject(tree);
  const center=bounds.getCenter(new THREE.Vector3());
  for(const mesh of tree.children) mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return tree;
}
