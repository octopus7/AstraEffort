import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 납골 벽감. Dungeon bay, 4 m x 3 m x .50 m, centred on the wall axis.
// The vaults recede into the wall, so the projecting masonry stays inside .25.
export const view = [0.31,0.17,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='납골 벽감';
  const V=(...x)=>new THREE.Vector3(...x);
  const C=c=>new THREE.Color(c);
  let seed=730181;
  function f(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
  const choose=a=>a[Math.floor(f(0,a.length))];
  const pieces = new Map();
  const stone='Aged ashlar and cut limestone',clay='Juniper funerary glaze',metal='Burnished brass and verdigris',iron='Oxidised bronze plaque';
  function add(g, material, c, shade){
    if(g.index)g=g.toNonIndexed();
    const a=g.attributes.position,n=g.attributes.normal;
    const rgb=[];
    for(let i=0;i<a.count;i++){
      let value=shade?shade(a.getX(i),a.getY(i),a.getZ(i),n.getZ(i)):1;
      rgb.push(c.r*value,c.g*value,c.b*value);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    if(!pieces.has(material))pieces.set(material,[]);
    pieces.get(material).push(g);
  }
  const ashlar=['#696969','#746d66','#706e6b','#6c6c6b','#676865','#7a776f','#6c6860'];
  const dress=['#978b74','#a09583','#958b79','#8a8271','#978a76','#918878'];
  const stoneC=pal=>C(choose(pal)).multiplyScalar(f(.91,1.03));
  function relief(poly,z0,z1,c,b=.008,m=stone){
    const shape=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:z1-z0-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1}).translate(0,0,z0+b);
    add(g,m,c,(x,y,z,nz)=>{
      const grain=.941+.046*Math.sin(8*x+2.9*y)+.036*Math.sin(10*y-3.4*x);
      const crust=z>.115?1.035:z<-.2?.84:THREE.MathUtils.lerp(.43,1,(z+.2)/.315);
      const lip=nz>.12&&nz<.96?1.155:1;
      return grain*crust*lip;
    });
  }
  function cut(x,y,w,h,z0,z1,c,b=.009,m=stone,k=.012){
    const l=x-w/2+b,r=x+w/2-b,d=y-h/2+b,t=y+h/2-b;
    k=Math.min(k,(r-l)*.18,(t-d)*.18);
    relief([[l+k,d],[r-k,d],[r,d+k],[r,t-k],[r-k,t],[l+k,t],[l,t-k],[l,d+k]],z0,z1,c,b,m);
  }
  function slab(x,y,w,h,z0,z1,c){
    add(new THREE.BoxGeometry(w,h,z1-z0).translate(x,y,(z1+z0)/2),stone,C(c));
  }
  slab(0,1.5,4,3,-.214,-.192,'#3d3938');
  // Give the corridor-facing reverse a coursed finish as well.
  const initialSeed=seed;
  for(let j=0;j<8;j++){
    const joint=j%2===0?[-2,-1.02,.04,1.07,2]:[-2,-1.55,-.55,.5,1.52,2];
    for(let i=1;i<joint.length;i++) {
      const l=joint[i-1],r=joint[i];
      cut((l+r)/2,(j+.5)*.375,r-l-.004,.371,-.25,-.213,stoneC(ashlar),.01);
    }
  }
  seed=initialSeed;
  // Plinths, wall beds and coping courses. Darker stone extends into
  // each joint, leaving the face arrises free to catch the light.
  function course(low,high,divisions,z,colors,bevel){
    let l=-2;
    for(let j=1;j<=divisions;j++){
      const r=j===divisions?2:-2+4*j/divisions+f(-.084,.084);
      cut((l+r)/2,(low+high)/2,r-l-.004,high-low-.004,-.194,z,stoneC(colors),bevel);
      l=r;
    }
  }
  course(0,.19,5,.238,dress,.018);
  course(.19,.245,4,.212,dress,.008);
  course(.245,.61,6,.142,ashlar,.014);
  course(.61,.68,5,.175,ashlar,.008);
  course(2.69,2.79,5,.164,ashlar,.008);
  course(2.79,2.856,5,.202,dress,.008);
  course(2.856,3,4,.239,dress,.014);
  const niches=[
    {x:-1.35,r:.359,y:1.65,t:.183},
    {x:0,r:.526,y:1.931,t:.211},
    {x:1.35,r:.359,y:1.65,t:.183}
  ];
  // The stones follow the backs of the voussoirs. Their bed joints stay
  // level where the smaller niches merge into the larger centre bay.
  for(let row=0;row<6;row++){
    const y0=.68+row*.335+.011,y1=y0+.312;
    const openings=niches.filter(n=>n.y+n.r+.075>y0);
    function edge(n,sign) {
      if(!n)return [[-2*sign+.012*sign,y0],[-2*sign+.012*sign,y1]];
      const R=n.r+.075;
      const ys=[y0];
      for(let i=0;i<=7;i++){
        const h=n.y+R*Math.sin(i*Math.PI/14);
        if(h>y0+.014&&h<y1-.014)ys.push(h);
      }
      ys.push(y1);
      return ys.map(y=>[n.x+sign*(.012+Math.sqrt(Math.max(0,R*R-Math.pow(Math.max(0,y-n.y),2)))),y]);
    }
    for(let j=0;j<=openings.length;j++){
      const a=edge(openings[j-1],1),b=edge(openings[j],-1);
      const min=b[0][0]-a[0][0];
      const count=Math.ceil(min/.96);
      let left=a;
      for(let k=1;k<=count;k++){
        const x=THREE.MathUtils.lerp(a[0][0],b[0][0],k/count)+f(-.07,.07);
        const right=k===count?b:[[x-.012,y0],[x-.012,y1]];
        relief([...left,...right.slice().reverse()],-.193,f(.116,.13),stoneC(ashlar),.009);
        left=[[x+.012,y0],[x+.012,y1]];
      }
    }
  }
  function lidButton(x,y,z,rad,shade,m=metal){
    add(new THREE.SphereGeometry(1,10,6).scale(rad,rad,rad*.51).translate(x,y,z),m,C(shade));
  }
  function tube(points,r,c,m,steps=12) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),steps,r,7,false),m,C(c));
  }
  const brass='#c4944d', shadeBrass='#8e5d34';
  // A flattened, wheel-thrown burial urn; the smaller pair share the
  // profile but have individual patina and lid colours.
  function urn(x,base,s,bodyColor){
    const Z=.003,rz=.548;
    const loc=(u,v,w=0)=>V(x+u*s,base+v*s,Z+w*s);
    function wheel(points,c,m){
      const g=new THREE.LatheGeometry(points.map(([a,b])=>new THREE.Vector2(a,b)),24)
        .scale(s,s,s*rz).translate(x,base,Z);
      add(g,m,C(c),(u,v,w)=>{
        const t=(v-base)/s;
        return (.69+.30*Math.sin(2*t)+.058*Math.sin(t*28+(u-x)*3))*(.76+.23*Math.sin((u-x)*9+.9)+w*.7);
      });
    }
    wheel([[0,.005],[.182,.005],[.188,.055],[.157,.099],[.19,.152],[.252,.235],[.303,.371],[.318,.513],[.305,.622],[.276,.706],[.205,.786],[.193,.832],[.225,.867],[0,.873]],bodyColor,clay);
    wheel([[.181,.018],[.204,.026],[.205,.052],[.195,.07],[.165,.083]],shadeBrass,metal);
    wheel([[.192,.111],[.192,.13],[.214,.151],[.203,.16]],brass,metal);
    wheel([[.315,.535],[.322,.551],[.315,.577],[.307,.59]],brass,metal);
    wheel([[.303,.623],[.309,.65],[.299,.68],[.287,.696]],brass,metal);
    wheel([[.198,.792],[.219,.807],[.225,.84],[.235,.849],[.239,.872],[.226,.885]],shadeBrass,metal);
    wheel([[0,.868],[.254,.868],[.248,.913],[.219,.961],[.162,1.0],[.086,1.022],[0,1.025]],bodyColor,clay);
    wheel([[.225,.864],[.265,.877],[.263,.9],[.246,.911]],brass,metal);
    wheel([[.074,1.014],[.09,1.028],[.066,1.049],[.042,1.061],[.071,1.1],[.059,1.145],[0,1.177]],brass,metal);
    for(const side of [-1,1]){
      const p=[[.192,.81],[.32,.853],[.396,.809],[.411,.73],[.373,.635],[.295,.565]];
      tube(p.map(([a,b])=>loc(a*side,b)),.027*s,brass,metal);
      lidButton(...loc(.35*side,.827,.006).toArray(),.041*s,shadeBrass);
    }
    // A seal pinned to the shoulder and little incised flutes on the belly.
    lidButton(...loc(0,.616,.171).toArray(),.086*s,shadeBrass);
    lidButton(...loc(0,.616,.19).toArray(),.063*s,brass);
    lidButton(...loc(0,.616,.212).toArray(),.033*s,'#20575c',clay);
    for(let i=-3;i<=3;i++){
      const a=i*.37;
      const p=[[.224,.205],[.27,.278],[.304,.371],[.315,.48]];
      tube(p.map(([r,h])=>loc((r+.001)*Math.sin(a),h,(r+.001)*Math.cos(a)*rz)),s*.006,'#528780',clay,5);
    }
  }
  for(let idx=0;idx<niches.length;idx++) {
    const {x,y,r,t}=niches[idx];
    const big=idx===1, R=r+t, L=2*R+.075;
    const dark=C('#24252a');
    const outline=[[x-r-.103,.675],[x+r+.103,.675]];
    for(let i=0;i<=16;i++)outline.push([x+(r+.103)*Math.cos(i*Math.PI/16),y+(r+.103)*Math.sin(i*Math.PI/16)]);
    relief(outline,-.201,-.179,dark,0);
    // Subdued stones at the rear of the actual recess, between the jambs.
    for(let j=0;j<3;j++){
      const h=(y-.799)/3;
      cut(x,.799+(j+.5)*h,r*2+.006,h-.006,-.18,-.171,C('#414344'),.003);
    }
    cut(x,.696,L,.106,-.19,.238,stoneC(dress),.013);
    cut(x,.769,L+.048,.06,-.19,.25,C('#a1957c'),.008);
    for(const side of [-1,1]){
      const cx=x+(r+t*.49)*side;
      cut(cx,.848,t+.047,.1,-.19,.218,stoneC(dress),.011);
      cut(cx,.921,t+.016,.051,-.19,.199,stoneC(dress),.008);
      const h=(y-.116-.947)/3;
      for(let i=0;i<3;i++){
        cut(cx,.947+(i+.5)*h,t-.002,h-.006,-.19,.187,stoneC(dress),.011);
      }
      cut(cx,y-.096,t+.01,.051,-.19,.19,stoneC(dress),.008);
      cut(cx,y-.034,t+.059,.071,-.19,.221,stoneC(dress),.011);
    }
    const n=big?11:9;
    for(let j=0;j<n;j++){
      const key=j===Math.floor(n/2);
      const a=Math.PI*j/n+.013/r,b=Math.PI*(j+1)/n-.013/r;
      const around=(d,q)=>[x+d*Math.cos(q),y+d*Math.sin(q)];
      const inner=r+(key?-.036:.012),outer=R+(key?.039:-.012);
      const p=[around(inner,a),around(outer,a),around(outer,(a+b)*.5),around(outer,b),around(inner,b),around(inner,(a+b)*.5)];
      relief(p,-.19,key?.239:.196,stoneC(dress),.011);
      if(key) {
        const h=y+r+.49*t;
        const a=big?.052:.042;
        // Small pressed quatrefoil on the long central voussoir.
        for(let k=0;k<4;k++) {
          const u=Math.cos(k*Math.PI*.5),v=Math.sin(k*Math.PI*.5);
          relief([[.22,0],[.63,.28],[1.05,0],[.63,-.28]].map(([dx,dy])=>[x+a*(dx*u-dy*v),h+a*(dx*v+dy*u)]),.237,.243,C('#73634d'),.0016);
        }
        lidButton(x,h,.242,.014,shadeBrass);
      }
    }
    // Empty name tablets below the vaults are left blank for reuse.
    cut(x,.423,big?1.02:.844,.285,.13,.179,C('#877964'),.012,stone,.043);
    cut(x,.423,big?.859:.691,.208,.175,.189,C('#414245'),.005,iron,.036);
    for(const s of [-1,1])lidButton(x+s*(big?.369:.293),.423,.19,.019,brass);
    urn(x,.799,big?1.055:.724,['#3c7574','#2e7077','#526d62'][idx]);
  }

  for(const [name,parts] of pieces){
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,
      roughness:name===stone?.89:name===clay?.36:.47,metalness:name===metal?.61:name===iron?.52:0});
    const mesh=new THREE.Mesh(mergeGeometries(parts,false),material);
    mesh.name=name;group.add(mesh);
  }
  return group;
}
