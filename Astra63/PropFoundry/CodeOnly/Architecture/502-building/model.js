import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 길가 경비소 — one-man sentry shelter. Align the open bay with the road (+Z).
// The stone sill is 2.04 x 1.74 m. Floor +.17, clear lintel +2.34.
// Keep 1.35 m either side of the origin clear for the overhanging slates.
export const view=[.72,.39,1];
const V=(...p)=>new THREE.Vector3(...p);
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const mix=(a,b,t)=>a+(b-a)*t;
export function createProp(){
  const root=new THREE.Group();root.name='길가 경비소';
  let seed=52721;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>mix(a,b,random());
  const bins=new Map();
  function material(name,color,roughness=.73,metalness=0,emissive=0){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,emissive,vertexColors:true});
    bins.set(m,[]);return m;
  }
  const oak=material('Honey oak joinery',0x99552e);
  const dark=material('Tarred oak framing',0x673923,.69);
  const amber=material('Freshly adzed edges',0xc78446,.61);
  const grain=material('Oak grain and pegs',0x65351d);
  const plaster=material('Warm lime daub',0xe4c896,.91);
  const red=material('Vermilion guard paint',0xb33529,.57);
  const ivory=material('Warm white marking paint',0xffdfa0,.58);
  const slate=material('Slate blue glazed shingles',0x32657d,.57,.09);
  const ridge=material('Deep blue ridge tiles',0x244559,.54,.14);
  const iron=material('Forged iron straps',0x3b4145,.53,.54);
  const brass=material('Hammered bronze',0xd89846,.43,.63);
  const stone=material('Worn foundation stones',0x82786b,.93);
  const lantern=material('Oiled parchment light',0xffc057,.48,0,0xf8750c);
  let frame=new THREE.Matrix4();
  const reset=(x=0,z=0,yaw=0)=>{frame=new THREE.Matrix4().makeRotationY(yaw).setPosition(x,0,z)};
  function place(m,g,k=1){
    const p=g.attributes.position,n=g.attributes.normal;
    const colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const v=k*(.961+.067*n.getY(i)+.039*cos(x*5.65+y*3.76-z*2.38)+.028*sin(y*6+x*7));
      colors.push(v,v,v);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.applyMatrix4(frame);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.013,rz=0,k=1){
    const g=b?new RoundedBoxGeometry(w,h,d,1,Math.min(b,w*.37,h*.37,d*.37)):new THREE.BoxGeometry(w,h,d);
    place(m,g.rotateZ(rz).translate(x,y,z),k);
  }
  function beam(m,a,b,z,w,d,k=1,bevel=.014){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    box(m,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy),w,d,bevel,Math.atan2(dy,dx),k);
  }
  function poly(m,vertices,z,depth,bev=.005,k=1){
    const shape=new THREE.Shape(vertices.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bev,bevelSize:bev,bevelThickness:bev,bevelSegments:1});
    place(m,g.translate(0,0,z),k);
  }
  function peg(x,y,z,r=.023,m=iron,k=1){
    place(m,new THREE.CylinderGeometry(.77*r,r,r*.53,7).rotateX(pi/2).translate(x,y,z+r*.15),k);
  }
  function wire(m,ps,r,steps=10){
    place(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(p=>V(...p))),steps,r,6));
  }
  // Sparse hand-cut tracery on exposed timber faces. Tapered ends let
  // the grain break before the eased corners of the boards.
  function streak(x,y,z,dx,dy,length,tint=1){
    const ux=dx*length,uy=dy*length,w=rand(.002,.0055);
    const p=(s,t)=>[x+ux*s-w*dy*t,y+uy*s+w*dx*t,z];
    const a=p(-.5,0),b=p(-.18,-.8),c=p(.5,.17),d=p(.07,.97);
    const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...d,...b,...c,...d],3));
    g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,.5,1,0,1,1,1,.5,1],2));
    place(random()<.65?grain:amber,g,tint);
  }
  function wood(m,x,y,z,w,h,d,tint=1,vertical=false,b=.012){
    box(m,x,y,z,w,h,d,b,0,tint);
    const A=vertical?h:w,B=vertical?w:h;
    for(let i=0;i<Math.ceil(A*3);i++){
      const len=rand(.09,.39)*A,u=rand(-.27,.27)*A,v=rand(-.26,.26)*B;
      streak(x+(vertical?v:u),y+(vertical?u:v),z+d/2+.001,vertical?0:1,vertical?1:0,len,tint*.84);
    }
  }
  // A low, load-bearing stone course with a continuous boarded floor.
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      box(stone,(j-1.5)*.511,.064,s*.726,.505,.128,.286,.022,0,rand(.81,1.18));
    }
    for(let j=0;j<3;j++)
      box(stone,s*.865,.062,(j-1)*.39,.31,.124,.382,.022,0,rand(.79,1.09));
  }
  box(dark,0,.095,0,1.75,.081,1.41,.01);
  for(let i=0;i<9;i++)box(oak,(i-4)*.193,.145,0,.19,.054,1.63,.005,0,rand(.78,1.07));
  box(dark,0,.154,.815,1.65,.064,.114,.009);
  box(iron,0,.179,.842,1.53,.018,.057,.004);
  // Mortised corner posts, socket shoes and rust-resistant ferrules.
  for(const x of [-.899,.899])for(const z of [-.751,.751]){
    box(dark,x,1.306,z,.191,2.373,.198,.016,0,rand(.93,1.09));
    box(iron,x,.269,z,.224,.236,.231,.018);
    box(brass,x,.381,z,.23,.025,.235,.004,0,.87);
    box(oak,x,2.278,z,.22,.128,.228,.011);
    box(iron,x,2.334,z,.231,.053,.241,.01);
  }
  // Paired red and ivory warning stripes are flush paint in framed recesses.
  for(const s of [-1,1]){
    const cx=.899*s;
    wood(oak,cx,1.307,.849,.166,1.842,.024,.85,true,.006);
    const strip=(x,i)=>.39+.209*i-s*(x-cx)*.91;
    for(let i=-1;i<=9;i++){
      const x1=cx-.066,x2=cx+.066;
      const clip=[];
      const source=[[x1,strip(x1,i)],[x2,strip(x2,i)],[x2,strip(x2,i+1)],[x1,strip(x1,i+1)]];
      for(let j=0;j<4;j++){
        const [x,y]=source[j],[u,v]=source[(j+1)%4];
        if(y>=.43&&y<=2.17)clip.push([x,y]);
        for(const h of (v>y?[.43,2.17]:[2.17,.43]))
          if((h-y)*(h-v)<0)clip.push([mix(x,u,(h-y)/(v-y)),h]);
      }
      if(clip.length>2)poly(i%2?ivory:red,clip,.861,.004,0,rand(.9,1.04));
    }
    for(const h of [.412,2.188]){
      box(iron,cx,h,.86,.166,.043,.025,.005);
      peg(cx,h,.876,.018,brass);
    }
    peg(cx,.259,.867,.032,brass);
    peg(cx,2.275,.867,.022);
  }
  function windowWall(half,back){
    const full=half*2,slit=back?.257:.306;
    wood(dark,0,.262,0,full,.17,.151,.9);
    wood(oak,0,1.152,0,full,.137,.147,.94);
    const count=back?8:6;
    for(let i=0;i<count;i++){
      const width=full/count;
      wood(oak,-half+(i+.5)*width,.713,0,width-.005,.834,.081,rand(.83,1.04),true,.009);
    }
    // The daub is cut around real openings with frames on both sides.
    const a=1.42,b=1.98;
    for(const side of [-1,1]){
      const w=half-slit;
      box(plaster,side*(slit+w/2),1.758,0,w,1.19,.084,.006,0,rand(.85,1));
      wood(dark,side*(slit+.036),1.758,0,.088,1.136,.134,1,true);
    }
    box(plaster,0,(1.18+a)/2,0,slit*2,a-1.18,.084,.004);
    box(plaster,0,(b+2.35)/2,0,slit*2,2.35-b,.084,.004);
    wood(oak,0,a-.038,.01,slit*2+.243,.1,.218,1.02);
    wood(dark,0,b+.034,.005,slit*2+.219,.105,.167);
    for(let i=-1;i<=1;i++){
      const x=i*slit*.55;
      place(iron,new THREE.CylinderGeometry(.014,.015,.591,8).translate(x,1.69,.002));
      for(const y of [a+.024,b-.022])place(brass,new THREE.CylinderGeometry(.022,.022,.051,8).translate(x,y,.002),.82);
    }
    for(let s of [-1,1]){
      for(const y of [a-.035,b+.042])peg(s*(slit+.03),y,y<a?.119:.089,.017);
      beam(oak,[s*(half-.012),1.91],[s*(slit+.084),2.3],.004,.098,.126,.91);
      beam(dark,[s*(half-.004),1.09],[s*.018,.346],.069,.104,.076,1.13,.01);
      peg(s*(half-.123),.996,.108,.021,brass,.7);
      peg(s*.123,.43,.108,.02,brass,.7);
      peg(s*(half-.115),1.153,.075);
      peg(s*(half-.107),.26,.076);
    }
    wood(dark,0,2.392,0,full+.29,.174,.217);
  }
  reset(0,-.754,pi);windowWall(.811,true);
  for(const s of [-1,1]){
    reset(s*.898,0,s*pi/2);windowWall(.669,false);
    for(const t of [-1,1]){
      peg(t*.751,.276,.111,.032,brass);
      for(let j=0;j<5;j++)streak(t*.751+rand(-.051,.051),rand(.65,1.96),.096,0,1,rand(.12,.4),.6);
      beam(oak,[t*.821,2.037],[t*1.038,2.384],0,.101,.134,.86);
      box(dark,t*.956,2.365,0,.341,.098,.16,.011);
      peg(t*.884,2.15,.07,.019);
    }
    // Short exposed rafter tails under the eaves.
    for(let i=0;i<5;i++)box(dark,(i-2)*.451,2.392,.142,.109,.137,.422,.012);
  }
  reset();
  // Built-in oak seat with visible support cleats inside the booth.
  for(const s of [-1,1]){
    box(dark,s*.617,.373,-.461,.114,.43,.115,.011);
    box(oak,s*.617,.547,-.506,.132,.099,.394,.008);
  }
  for(let i=0;i<2;i++)wood(oak,0,.624,-.618+i*.185,1.54,.065,.179,1.16);
  wood(oak,0,.844,-.662,1.59,.182,.048,.89);
  for(let s of [-1,1])peg(s*.65,.85,-.635,.022);
  // Front and rear gables are timber framed. The road side has curved
  // knee braces, leaving the entire threshold open for a standing guard.
  for(const s of [-1,1]){
    reset(0,.75*s,s>0?0:pi);
    if(s>0){
      wood(dark,0,2.416,0,2.173,.18,.214);
      for(const t of [-1,1]){
        const shape=[[.802,1.881],[.801,2.315],[.373,2.315],[.51,2.26],[.625,2.173],[.729,2.03]];
        poly(oak,shape.map(([x,y])=>[x*t,y]),-.076,.15,.013);
        peg(t*.768,2.241,.09,.028,brass);
        peg(t*.897,2.408,.107,.032,brass);
        peg(t*.651,2.407,.107,.024);
      }
    }
    poly(plaster,[[-1.053,2.483],[0,3.224],[1.053,2.483]],-.06,.125,.007);
    wood(oak,0,2.513,.081,2.25,.069,.089,1.08);
    box(dark,0,2.846,.082,.137,.685,.121,.009);
    for(const t of [-1,1]){
      beam(oak,[0,3.157],[t*.991,2.503],.071,.107,.118,.98);
      beam(dark,[t*.478,2.532],[t*.054,3.031],.071,.082,.081,1.1,.008);
    }
  }
  // Saw-cut roof substrate and alternating courses of individually clipped
  // slates. A small pitch and value offset breaks the reflecting planes.
  const angle=.606;
  for(const s of [-1,1]){
    reset();
    const k=cos(angle),h=sin(angle),zr=-angle*s;
    box(dark,s*.63,2.879,0,1.578,.113,2.123,.016,zr);
    for(let j=0;j<5;j++){
      const f=(j+.5)/5;
      box(oak,s*1.25*f,3.236-.867*f,0,.297,.052,2.074,.008,zr,rand(.75,1.04));
    }
    const normal=V(h*s,k,0),rise=V(-k*s,h,0),across=V(0,0,-s);
    for(let row=0;row<6;row++){
      const pitch=.249,off=row*pitch;
      const cuts=[-1.135];
      for(let j=1;j<=7;j++){
        const z=-1.135+(j-((row+1)%2)*.5)*2.27/7;
        if(z<1.12)cuts.push(z);
      }
      cuts.push(1.135);
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],b=cuts[j],w=(b-a)/2-.007;
        const y0=row===0?rand(-.037,.007):rand(-.014,.012);
        const lip=rand(.022,.05),q=rand(.001,.018);
        const path=[[-w,.338],[-w,y0+lip],[-w+lip,y0],[w*.25,y0-q],[w-lip,y0+.009],[w,y0+lip],[w,.338]];
        const base=V(1.294*s,2.428,0).addScaledVector(rise,off).addScaledVector(normal,.079+row*.004)
          .addScaledVector(across,(a+b)*.5);
        const rot=rand(.114,.144);
        const up=rise.clone().multiplyScalar(cos(rot)).addScaledVector(normal,-sin(rot));
        const out=across.clone().cross(up);
        frame=new THREE.Matrix4().makeBasis(across,up,out).setPosition(base);
        poly(slate,path,0,.043,.006,rand(.73,1.22));
      }
    }
  }
  // Bargeboards, the crown of the roof, and hooked ridge end caps.
  for(let j=0;j<7;j++){
    reset(0,-1.171+j*.333);
    poly(ridge,[[-.16,3.448],[-.107,3.535],[-.047,3.57],[.047,3.57],[.107,3.535],
      [.16,3.448],[.135,3.418],[.041,3.481],[-.041,3.481],[-.135,3.418]],0,.328,.008,rand(.91,1.15));
  }
  for(let s of [-1,1]){
    reset(0,s*1.114,s>0?0:pi);
    for(let t of [-1,1]){
      beam(oak,[0,3.412],[t*1.348,2.479],.027,.164,.134,1.04,.017);
      beam(amber,[0,3.464],[t*1.356,2.526],.088,.033,.04,1,.006);
      for(let i=0;i<6;i++){
        const u=rand(.14,.89),a=rand(-.039,.023);
        streak(t*1.348*u,3.412-.933*u+a,.095,t*cos(angle),-sin(angle),rand(.097,.297),.86);
      }
      for(const u of [.12,.78,.944])peg(1.348*t*u,3.412-.933*u,.096,.026,iron);
    }
    poly(iron,[[-.113,3.38],[0,3.518],[.113,3.38],[0,3.275]],.087,.036,.005);
    peg(0,3.383,.128,.037,brass);
  }

  // The badge is intentionally simple: ivory guard chevron in a forged rim.
  reset(0,1.038);
  const shield=[[-.316,.181],[-.303,-.024],[-.246,-.184],[-.128,-.306],[0,-.384],
    [.128,-.306],[.246,-.184],[.303,-.024],[.316,.181],[.151,.21],[0,.267],[-.151,.21]];
  const badge=(m,f,z,d,b)=>poly(m,shield.map(([x,y])=>[x*f,2.852+y*f]),z,d,b);
  box(dark,0,2.845,-.116,.138,.382,.354,.01);
  badge(iron,1.08,.022,.069,.017);
  badge(brass,1,.095,.03,.012);
  badge(red,.9,.133,.016,.006);
  poly(ivory,[[-.262,2.791],[0,2.965],[.262,2.791],[.23,2.687],[0,2.841],[-.23,2.687]],.151,.008,.002);
  for(const [x,y] of [[0,2.539],[.261,2.994],[-.261,2.994]])peg(x,y,.153,.023,brass);
  // A compact hinged lantern hangs clear of the left post and outer roof.
  reset(-.903,1.125);
  wire(iron,[[0,2.108,-.263],[0,2.206,-.167],[0,2.236,-.043],[0,2.219,.043],[0,2.152,.054],[0,2.127,0],[0,2.157,-.026]],.017,16);
  place(brass,new THREE.TorusGeometry(.066,.011,6,16).translate(0,2.091,0));
  function turning(m,y0,y1,r0,r1,count=4){
    place(m,new THREE.CylinderGeometry(r1,r0,y1-y0,count).rotateY(pi/4).translate(0,(y0+y1)/2,0));
  }
  turning(brass,2.002,2.056,.062,.032,8);
  turning(iron,1.913,2.013,.217,.057);
  turning(brass,1.897,1.925,.21,.213);
  turning(lantern,1.55,1.907,.129,.174);
  for(let x of [-1,1])for(let z of [-1,1])
    wire(iron,[[x*.094,1.53,z*.094],[x*.128,1.91,z*.128]],.014,2);
  turning(brass,1.532,1.566,.158,.154);
  turning(iron,1.468,1.537,.055,.159);
  turning(brass,1.432,1.482,.027,.047,8);
  for(const [m,list] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(list),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}

