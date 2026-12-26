import * as THREE from 'three';

// 작은 레몬나무. Free-standing dwarf citrus. The exposed roots meet soil at y = 0.
export const view = [.26,.28,1];

export function createProp(){
  const root = new THREE.Group();
  root.name='작은 레몬나무';
  const {PI,sin,cos,pow}=Math, turn=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), Y=V(0,1,0);
  const vec=p=>p.isVector3?p:V(...p);
  const C=x=>new THREE.Color(x);
  const mix=(x,y,w)=>C(x).lerp(C(y),THREE.MathUtils.clamp(w,0,1));
  let seed=49581;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*random();

  const batches=[];
  function surface(name,roughness){
    const d={name,roughness,p:[],c:[],uv:[],idx:[]};
    batches.push(d); return d;
  }
  const bark=surface('Citrus • furrowed chestnut bark',.87);
  const leaves=surface('Citrus • two-tone evergreen leaves',.52);
  const lemon=surface('Citrus • ripe golden rind',.51);
  const bloom=surface('Citrus • wax blossom and pollen',.59);
  function grid(d,w,h,fn) {
    let prev;
    for(let j=0;j<=h;j++){
      const row=[];
      for(let i=0;i<=w;i++){
        const [p,c]=fn(i/w,j/h,i,j), k=row[i-1];
        if(i&&Math.abs(d.p[3*k]-p.x)+Math.abs(d.p[3*k+1]-p.y)+Math.abs(d.p[3*k+2]-p.z)<1e-10)row.push(k);
        else {
          row.push(d.p.length/3);
          d.p.push(p.x,p.y,p.z);d.c.push(c.r,c.g,c.b);d.uv.push(i/w,j/h);
        }
        if(i&&j){
          if(prev[i-1]!==prev[i])d.idx.push(prev[i-1],prev[i],row[i]);
          if(k!==row[i])d.idx.push(prev[i-1],row[i],k);
        }
      }
      prev=row;
    }
  }
  function frame(dir){
    const x=dir.clone().cross(Math.abs(dir.y)<.84?Y:V(0,0,1)).normalize();
    return [x,dir.clone().cross(x).normalize()];
  }
  function offset(o,x,y,u,v){
    return o.clone().addScaledVector(x,u).addScaledVector(y,v);
  }
  function twig(path,radii,sides=7,d=bark){
    let pts=path.map(vec);
    if(radii[0]>.027){
      const curve=new THREE.CatmullRomCurve3(pts);
      pts=curve.getPoints((path.length-1)*3);
      radii=pts.map((_,j)=>{
        const k=Math.floor(j/3);
        return THREE.MathUtils.lerp(radii[k],radii[k+1]??radii[k],j%3/3);
      });
    }
    const frames=[],n=pts.length-1,phase=range(0,turn);
    for(let i=0;i<=n;i++){
      const dir=pts[Math.min(i+1,n)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      if(i===0 && pts[0].y===0)dir.copy(Y);
      const x=i?frames[i-1][0].clone().projectOnPlane(dir).normalize():frame(dir)[0];
      frames.push([x,dir.clone().cross(x).normalize()]);
    }
    function point(a,j,f=1) {
      const [x,y]=frames[j],r=radii[j]*f*(1+.06*sin(5*a+phase)+.046*cos(3*a-1));
      return offset(pts[j],x,y,r*cos(a),r*sin(a));
    }
    grid(d,sides,n,(u,t,i,j)=>{
      const a=turn*u+.4*t;
      const k=.57+.21*cos(u*turn*4+phase)+.13*sin(3*turn*u)+.13*sin(a)+.1*t;
      let c=d===bark?mix(0x512b23,0xb6783e,k):mix(0x2f4c20,0x91aa38,k);
      c.multiplyScalar(.58+.42*Math.min(1,pts[j].y/.32));
      return [point(a,j),c];
    });
    if(radii[0]>.044){
      for(let s=0;s<sides;s+=2){
        const a=turn*(s+.31)/sides;
        const k=s%4===0?0x683724:0xb98142;
        grid(bark,1,n,(u,t,i,j)=>[
          point(a+t*.39+.06*sin(6*t+a)+.064*sin(t*PI)*(u*2-1),j,1.016),
          mix(0x513523,k,Math.min(1,pts[j].y*3))
        ]);
      }
    }
    if(pts[0].y===0){
      grid(bark,sides,1,(u,t)=>[point(turn*(1-u),0,1-t),C(0x543322)]);
    }
    return path.map(vec);
  }
  function stem(a,b,r=.006) {
    twig([a,b],[r,r*.68],5,leaves);
  }

  // Each lanceolate leaf curves around a raised midrib and ends in a small drip tip.
  function leaflet(base,along,len,light,angle) {
    const out=along.clone().normalize(), side=out.clone().cross(Y).normalize().applyAxisAngle(out,angle);
    const up=side.clone().cross(out);
    const w=len*range(.18,.255), droop=range(.14,.35);
    const tint=range(.65,1.03), warm=range(0,.35);
    const dark=mix(0x043931,0x14521f,light);
    const bright=mix(0x1b7244,0x6aae1e,light).lerp(C(0xbfd335),warm*light*.86);
    function centre(s){
      return base.clone().addScaledVector(out,len*s).addScaledVector(Y,len*(.069*sin(s*PI)-droop*s*s));
    }
    const curve=range(-.24,.24);
    grid(leaves,2,5,(u,t,i,j)=>{
      const x=u*2-1;
      const half=w*[.03,.76,.99,.84,.55,.009][j];
      let p=centre(t);
      p.addScaledVector(side,half*(x+curve*t)).addScaledVector(up,-half*(Math.abs(x)*.38-.06));
      const c=dark.clone().lerp(bright,(.15+.69*t+.14*sin(t*PI))*(x===-1?.71:1));
      return [p,c.multiplyScalar(tint)];
    });
    if(light>.48&&len>.165){
      grid(leaves,1,3,(u,t)=>{
        const s=t*.91;
        const p=centre(s).addScaledVector(up,.001+.059*w*sin(s*PI))
          .addScaledVector(side,w*(.032*(2*u-1)*(1-s)+curve*s*sin(s*PI)));
        return [p,bright.clone().lerp(C(0xcbd959),.24).multiplyScalar(.88)];
      });
    }
  }
  function tuft(o,scale=1,light=.6) {
    const a=range(0,turn);
    for(let i=0;i<12;i++){
      const b=a+i*2.4+range(-.13,.12), v=i<5?range(-.48,.07):i<9?range(.08,.63):range(.77,1.85);
      const size=range(.146,.238)*scale*(i>8?.85:1);
      const green=THREE.MathUtils.clamp(light+v*.25+range(-.25,.15),0,1);
      leaflet(o,V(cos(b),v,sin(b)),size,green,range(-.58,.58));
    }
  }

  function fruit(from,lean,size=1) {
    const dir=vec(lean).normalize(), stemEnd=from.clone().addScaledVector(dir,.051*size);
    stem(from,stemEnd);
    const [x,z]=frame(dir), len=.174*size,w=.063*size;
    const radius=[.024,.30,.51,.76,.96,1,.95,.79,.54,.29,.18,.12,.01];
    const length=[0,.025,.067,.156,.307,.472,.645,.773,.858,.907,.949,.987,1];
    const warm=range(0,.33);
    const shade=mix(0xf7a20b,0xe1850a,warm), sun=mix(0xffea22,0xffc30c,warm);
    grid(lemon,12,radius.length-1,(u,t,i,j)=>{
      const a=turn*u, f=length[j],r=radius[j]*w*(1+.024*cos(a*6+f)+.015*cos(a*5));
      const p=offset(stemEnd,x,z,r*cos(a)+.004*sin(f*PI),r*sin(a)).addScaledVector(dir,len*f);
      let c=shade.clone().lerp(sun,.55+.27*cos(a)+.16*sin(3.6*f));
      if(f<.22)c.lerp(C(0xa2b729),.76*(1-f/.22));
      if(f>.81)c.lerp(C(0xf2840b),.40*(f-.81)/.19);
      return [p,c];
    });
    grid(leaves,10,2,(u,v,i,j)=>{
      const r=[.003,.014,i%2?.026:.015][j]*size, a=u*turn;
      return [offset(stemEnd,x,z,r*cos(a),r*sin(a)).addScaledVector(dir,(v*.021-.008)*size),mix(0x436715,0x85a820,v)];
    });
  }
  function flower(from,where){
    const dir=vec(where).normalize(), o=from.clone().addScaledVector(dir,.082),[x,z]=frame(dir);
    stem(from,o,.004);
    for(let i=0;i<5;i++){
      const a=turn*i/5;
      grid(bloom,2,4,(u,v,k,j)=>{
        const r=v*.035,s=(2*u-1)*[.003,.008,.012,.012,.003][j];
        const p=offset(o,x,z,r*cos(a)-s*sin(a),r*sin(a)+s*cos(a)).addScaledVector(dir,.015*v*v+Math.abs(s)*.36);
        return [p,mix(0xffdf97,0xfff5e9,v*2.2)];
      });
    }
    grid(bloom,7,3,(u,v)=>{
      const r=.009*sin(v*PI);
      return [offset(o,x,z,r*cos(turn*u),r*sin(turn*u)).addScaledVector(dir,.018*v),mix(0xe48213,0xffca1f,v)];
    });
  }

  // The fluted trunk forks twice. Branches share attachment points with the scaffold.
  const trunk=twig([[0,0,0],[-.02,.079,.009],[-.022,.157,.022],[.023,.302,.018],[.036,.445,.008],
     [-.024,.614,.012],[-.014,.763,.009],[.034,.96,-.048],[.009,1.142,-.077],
     [-.102,1.335,-.071],[-.067,1.579,-.083],[-.121,1.751,-.067]],
     [.144,.121,.098,.086,.079,.074,.066,.051,.041,.032,.019,.005],12);
  // The root buttresses are sculpted as ridges, flattened to the soil line.
  for(let i=0;i<7;i++){
    const a=i*turn/7+.2, f=range(.195,.285), h=range(.116,.194);
    grid(bark,6,4,(u,t)=>{
      const w=(1-t)*.063+.005, s=PI*u, r=.061*(1-t)+t*f;
      return [V(cos(a)*r-sin(a)*w*cos(s)-.018*(1-t),sin(s)*h*(1-t)**2,sin(a)*r+cos(a)*w*cos(s)),mix(0x45271b,0x946038,(1-.56*t)*sin(s))];
    });
  }
  const left=twig([trunk[5],[-.175,.717,.054],[-.311,.813,.075],[-.447,.967,.081],
       [-.501,1.101,.101],[-.653,1.249,.136]],[.058,.05,.041,.032,.023,.005],9);
  const right=twig([trunk[6],[.148,.837,.061],[.279,.943,.067],[.418,1.054,.065],
       [.547,1.151,.111],[.636,1.232,.13]],[.056,.048,.042,.032,.021,.005],9);
  const rear=twig([trunk[7],[.13,1.036,-.23],[.265,1.146,-.36],[.32,1.334,-.466],[.34,1.497,-.436]],
    [.039,.033,.025,.016,.006],8);
  const upper=twig([trunk[8],[-.198,1.29,.063],[-.314,1.46,.085],[-.359,1.634,.055]],
    [.034,.028,.019,.006]);
  const far=twig([trunk[6],[-.129,.93,-.199],[-.294,1.062,-.332],[-.361,1.309,-.412]],
    [.039,.031,.02,.005]);
  for(const limb of [trunk,left,right,rear,upper,far])tuft(limb.at(-1),1.09,.86);

  // Shape an asymmetrical canopy with small windows between the fruiting boughs.
  function branch(anchor,tip,fruitDir=null,fSize=1,blossom=null){
    const t=vec(tip), mid=anchor.clone().lerp(t,.52).add(V(range(-.04,.04),-.036,range(-.05,.05)));
    const len=anchor.distanceTo(t);
    twig([anchor,mid,t],[len*.048,len*.029,.0035],6);
    const light=.32+THREE.MathUtils.clamp((t.y-1)/.83,0,.62);
    if(len>.36)tuft(mid,.83,light*.62);
    tuft(t,range(.94,1.16),light+.12);
    if(fruitDir)fruit(t,fruitDir,fSize);
    if(blossom)flower(t,blossom);
  }
  branch(left[2],[-.362,1.09,.338],[.28,-1,.5],.92);
  branch(left[3],[-.583,1.073,.281],[-.55,-1,.24],1.02);
  branch(left[4],[-.585,1.266,-.113],[.06,-1,-.28],.9);
  branch(left[3],[-.672,1.138,-.086]);
  branch(left[4],[-.507,1.414,.289],[-.33,-1,.86],.87,[.35,.24,1]);
  branch(left[3],[-.353,1.255,.276]);
  branch(right[2],[.376,1.02,.339],[.47,-1,.6],.95);
  branch(right[3],[.544,1.201,.368],[.36,-1,.71],1.05,[1,.49,.4]);
  branch(right[3],[.569,1.34,-.156],[-.18,-1,-.21],.98);
  branch(right[4],[.737,1.226,.026],[.4,-1,.19],.82);
  branch(right[2],[.412,1.123,-.186]);
  branch(right[3],[.41,1.336,.216]);
  branch(rear[2],[.327,1.132,-.564],[.31,-1,-.22],1.08);
  branch(rear[2],[.079,1.345,-.542],[.49,-1,-.68],.85);
  branch(rear[3],[.531,1.383,-.372],null,1,[.43,.3,-1]);
  branch(far[2],[-.48,1.139,-.348],[-.14,-1,-.32],1);
  branch(far[2],[-.172,1.161,-.561],null,1,[.21,-.19,-1]);
  branch(far[3],[-.318,1.49,-.343],[-.24,-1,-.84],.91);
  branch(trunk[7],[-.081,1.194,.371],[.16,-1,.46],1.06);
  branch(trunk[7],[.102,1.266,.31],null,1,[.45,.32,1]);
  branch(trunk[8],[.226,1.433,.335],[.32,-1,.99],1.1);
  branch(trunk[8],[.371,1.527,.101],null,1,[.33,.45,1]);
  branch(trunk[8],[.368,1.498,-.205]);
  branch(trunk[9],[.104,1.576,-.397],[.41,-1,-1],1.03);
  branch(trunk[10],[.153,1.712,.073],[.29,-1,.8],.84);
  branch(trunk[10],[-.109,1.736,.243],[-.32,-1,.86],.98,[-.69,.46,1]);
  branch(trunk[10],[.128,1.698,-.163]);
  branch(trunk[9],[-.212,1.576,-.265]);
  branch(upper[1],[-.258,1.355,.394],[-.04,-1,.67],.92);
  branch(upper[2],[-.447,1.568,-.051],[-.38,-1,-.3],.96);
  branch(upper[2],[-.279,1.553,.229],null,1,[.29,.37,1]);

  // A healed pruning stub. The lighter cambium surrounds two growth rings.
  const scar=V(-.062,.46,.127), dir=V(-.52,.49,.87).normalize();
  const [sx,sz]=frame(dir);
  twig([trunk[4],[-.033,.427,.081],scar],[.051,.041,.035],10);
  grid(bark,12,5,(u,v,i,j)=>{
    const a=turn*u, r=[.035,.029,.026,.018,.013,.0001][j]*(1+.034*cos(5*a));
    return [offset(scar,sx,sz,r*cos(a),r*sin(a)).addScaledVector(dir,[0,.003,.004,.004,.005,.005][j]),
      C([0x603720,0xa7612a,0xe4a563,0xc68745,0x96512d,0xb77537][j])];
  });
  // Small lateral sprays between older branches.
  branch(left[2],[-.258,.976,-.053]);
  branch(right[3],[.493,1.091,-.056]);
  branch(trunk[8],[.036,1.385,.157]);
  branch(trunk[9],[-.184,1.531,.055]);
  branch(upper[1],[-.304,1.274,-.119]);
  branch(left[3],[-.49,1.098,.117]);

  for(const d of batches){
    const g=new THREE.BufferGeometry();
    for(const [k,a,w] of [['position',d.p,3],['color',d.c,3],['uv',d.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,w));
    g.setIndex(d.idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:d.roughness}));
    m.name=m.material.name=d.name;root.add(m);
  }
  return root;
}
