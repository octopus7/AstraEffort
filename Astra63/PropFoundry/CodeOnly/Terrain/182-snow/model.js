import * as THREE from 'three';

// 설산 바위턱. Set the foot on the terrain. +Z is the overhanging face.
// Approximately 5 m across, with the snowy walking surface at 2.4 m.
export const view = [.56,.42,1];

const {sin, cos, PI, min, max, abs} = Math;
const p=(x,y,z)=>new THREE.Vector3(x,y,z);
const color=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
const clamp=x=>max(0,min(1,x));
const mix=(a,b,f)=>a+(b-a)*f;
const tau=2*PI;
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

export function createProp(){
  const rockFace = new THREE.Group();
  rockFace.name='High pass • snowy rock ledge';
  const rand=random(18213);
  const batches=[];
  function batch(name,roughness){
    const b={name,pos:[],colors:[],uv:[],index:[],roughness};
    batches.push(b);
    return b;
  }
  const basalt=batch('Striated blue-grey mountain slate',.88);
  const snow=batch('Wind-packed snow • blue cut edge',.79);
  const ice=batch('Glacier ice • frozen runoff',.21);
  function vert(b,v,c,u,t){
    b.pos.push(v.x,v.y,v.z); b.colors.push(c.r,c.g,c.b); b.uv.push(u,t);
    return b.pos.length/3-1;
  }
  function quad(b,pts,colors){
    const k=b.pos.length/3;
    for(let i=0;i<pts.length;i++)vert(b,pts[i],colors[i],i===0||i===3?0:1,i>1?1:0);
    b.index.push(k,k+1,k+2);
    if(pts.length===4)b.index.push(k,k+2,k+3);
  }
  function fan(b,ring,c,reverse=false){
    const mid=ring.reduce((a,b)=>a.add(b),p(0,0,0)).divideScalar(ring.length);
    for(let i=0;i<ring.length;i++){
      const a=ring[i], d=ring[(i+1)%ring.length];
      quad(b,reverse?[d,a,mid]:[a,d,mid],[c,c,c]);
    }
  }
  const bed=[[-.96,-.36],[-.65,-.91],[.13,-.94],[.72,-.79],[.99,-.29],[.94,.43],[.64,.78],[.27,.91],[-.12,.97],[-.66,.86],[-.93,.48]];
  const shelf=[[-1,-.38],[-.71,-.82],[-.2,-.98],[.35,-.957],[.79,-.76],[.93,-.46],[.99,.09],[.90,.57],[.675,.88],[.295,.91],[.19,.845],[-.17,.984],[-.59,.91],[-.91,.65],[-.975,.19]];
  const shard=[[-.99,-.33],[-.33,-.93],[.58,-.82],[.93,-.21],[.77,.63],[.16,.99],[-.75,.79]];
  const rim=[[-.93,-.44],[-.49,-.95],[.29,-.86],[.95,-.35],[.89,.50],[.49,.92],[-.55,.88],[-.98,.5]];
  // Chamfer a polygon in plan. The flat faces are deliberately kept wide.
  function chip(points,size) {
    const result=[];
    for(let i=0;i<points.length;i++){
      const c=points[i], d=points[(i+1)%points.length], a=points[(i+points.length-1)%points.length];
      for(const j of [a,d]){
        const t=min(.24,size/Math.hypot(c[0]-j[0],c[1]-j[1]));
        result.push([mix(c[0],j[0],t),mix(c[1],j[1],t)]);
      }
    }
    return result;
  }
  // Strata change direction at a cleft. Fine mineral bands follow the bedding.
  function block(x,z,rx,rz,bottom,top,outline,hex,skewX=0,skewZ=0,tilt=.06,split=.04) {
    const phase=rand()*tau;
    const h=top-bottom, line=.32+rand()*.32, tall=h>.54;
    const footprint=chip(outline,min(.098,.047/rz));
    const cs=footprint.map((q,i)=>.78+.31*rand()+(i%2===0?.097:0));
    const seams=footprint.map(([a,b])=>.034*sin(a*4+phase)+.043*cos(3*b+phase)+.018*sin(a*11-b*7+phase));
    const layers=[[0,.846,.43],[.095,.974,.66],[line-.053,1,.89],[line-.024,1.003,1.13],[line,1.003,.72],[.79,.99,.93],[.916,.986,.85],[1,.899,1.23]];
    if(!tall)layers.splice(2,3,[.45,1,1]);
    let last,lights;
    for(const [v,s,light] of layers){
      const ps=[], lum=[];
      for(let k=0;k<footprint.length;k++) {
        const [a,b]=footprint[k], e=seams[k], erosion=1+.034*cos(5*v+phase+2*a-b)+e*.38;
        const uplift=(tilt*a+.052*b+split*sin(a*5+b*4+phase))*(bottom===0?v:1);
        const y=bottom+h*v+uplift+h*e*sin(PI*v);
        ps.push(p(x+a*rx*s*erosion+v*skewX,y,z+b*rz*s*erosion+v*skewZ));
        lum.push(light*(.91+.1*sin(a*3+b*4+v*.8+phase))*(bottom===0?.75+.25*v:1));
      }
      if(last) {
        for(let k=0;k<ps.length;k++){
          const n=(k+1)%ps.length, tint=cs[k];
          const ca=color(hex,tint*lights[k]),cb=color(hex,tint*lum[k]);
          const cc=color(hex,tint*lum[n]),cd=color(hex,tint*lights[n]);
          const pts=[last[k],ps[k],ps[n],last[n]];
          if(v>.18 && v<.86 && k%4===3){
            quad(basalt,[pts[0],pts[1],pts[2]],[ca,cb,cc]);
            quad(basalt,[pts[0],pts[2],pts[3]],[ca.clone().multiplyScalar(.94),cc.clone().multiplyScalar(.92),cd]);
          }else quad(basalt,pts,[ca,cb,cc,cd]);
        }
      } else fan(basalt,ps,color(hex,.62));
      last=ps; lights=lum;
    }
    fan(basalt,last,color(hex,1.1),true);
  }

  // Broad convex snow patches with a soft, wind-carved lower lip. Use a
  // continuous perimeter so a wide drape and a small dusting share the same edge.
  function drift(x,z,rx,rz,y,depth,outline,slope=0,detail=1) {
    const phase=rand()*tau;
    const curve=new THREE.CatmullRomCurve3(chip(outline,.15).map(([a,b])=>p(a,0,b)),true,'catmullrom',.40);
    const count=detail===2?106:detail===1?42:26;
    const path=curve.getSpacedPoints(count);
    const layers=[[.765,-.38],[.906,-.54],[.965,-.488],[.996,-.307],[1.006,-.115],[.988,.112],[.942,.285],[.851,.412],[.68,.49],[.455,.534],[.196,.548]];
    const tone=['#5a80ac','#638abb','#74a6d8','#87b8e1','#96c3e7','#a4cbeb','#b2cfed','#b7d5ed','#b2cdea','#afcce7','#b4d1e9'];
    const base=snow.pos.length/3;
    for(let j=0;j<layers.length;j++){
      const [f,d]=layers[j];
      for(let k=0;k<count;k++){
        const a=k*tau/count, {x:s,z:t}=path[k];
        const fold=.025*sin(phase+3*a)+.019*sin(8*a+phase)+.008*cos(17*a);
        const lip=max(0,.6*cos(5*a+phase)+.39*sin(13*a)+.11*cos(22*a))**2;
        const low=clamp((.30-d)*1.30);
        const height=d+f*(.045*sin(a*4+phase)+.054*cos(2*a+phase)-low*.49*lip-.025*low*cos(a*18));
        const xx=s*f*(1+fold),zz=t*f*(1+fold);
        const vertex=p(x+rx*xx,y+depth*height+slope*xx,z+rz*zz);
        const col=color(tone[j],(.846+.084*sin(a*3+phase)*f)*(1-.09*lip*low));
        const i=vert(snow,vertex,col,.5+.46*xx,.5-.46*zz);
        if(j>0){
          const n=k===count-1?i+1-count:i+1;
          snow.index.push(i-count,i,n,n,n-count,i-count);
        }
      }
    }
    const mid=vert(snow,p(x,y+depth*.55,z),color('#b3cfe9',.851),.5,.5);
    const under=vert(snow,p(x,y-depth*.38,z),color('#6294b8'),.5,.5);
    for(let j=0;j<count;j++) {
      const k=(j+1)%count;
      snow.index.push(mid,mid-count+k,mid-count+j,under,base+j,base+k);
    }
  }

  // Buttress rock, recessed bedding plane and split outer columns.
  block(-.06,-.33,1.98,1.10,0,1.64,bed,'#586476',.07,.045,.14);
  block(-1.56,-.164,.725,.94,0,1.43,shard,'#63728a',.04,-.08,-.11);
  block(-1.13,.282,.655,.642,0,1.234,rim,'#788496',.209,-.03,.09,.087);
  block(-.456,.312,.505,.603,0,1.636,shard,'#677287',.049,-.092,.145,.074);
  block(.254,.262,.68,.563,0,1.365,shard,'#545d72',.195,-.06,.07,.09);
  block(.985,.226,.57,.659,0,1.576,shard,'#6e7a8c',.093,-.025,.11,.055);
  block(1.585,-.263,.60,.973,0,1.736,rim,'#596579',-.18,.078,-.08,.044);
  block(1.786,-.805,.64,.612,0,1.075,shard,'#6e8095',.12,.01,.04);
  block(-.051,-.111,2.196,1.16,1.152,1.73,bed,'#485771',.01,.12,.076,.05);

  // Lower shelves and fractured pieces.
  block(-1.768,.55,.564,.596,0,.568,shard,'#758296',-.046,.028,-.065,.031);
  drift(-1.824,.565,.57,.591,.598,.192,shard,-.061);
  block(-1.211,.707,.57,.447,.751,1.051,rim,'#7e8a9e',.016,.096,.059,.04);
  drift(-1.19,.82,.596,.473,1.084,.169,rim,.047);
  block(.934,.537,.555,.477,0,.664,shard,'#778497',-.104,.069,-.033);
  drift(.86,.63,.559,.49,.694,.176,shard,-.026);
  block(1.652,.195,.685,.695,0,.527,rim,'#677688',.084,-.009,.124);
  drift(1.74,.227,.694,.69,.566,.181,rim,.107);
  block(1.764,.009,.502,.56,.695,1.241,rim,'#81899a',.126,.095,.077);
  drift(1.899,.099,.533,.601,1.272,.19,rim,.07);
  drift(1.903,-.791,.629,.621,1.103,.201,shard,.036);
  block(.262,-1.02,1.27,.47,.438,.883,bed,'#738095',-.073,-.069,.106);
  drift(.194,-1.069,1.219,.457,.888,.14,bed,.096);
  // Capstone projects towards the valley, leaving a dark undercut.
  block(-.026,.026,2.351,1.475,1.501,2.162,shelf,'#808a9e',-.03,.088,.093,.045);
  block(-1.097,.923,.882,.583,1.367,1.975,rim,'#738097',-.031,.042,.091,.033);
  block(.07,1.011,.481,.453,1.543,2.138,shard,'#778598',-.036,.117,.061,.036);
  block(1.178,.841,.868,.571,1.557,2.224,shard,'#717e94',-.076,.125,.078,.038);
  drift(-.025,.084,2.467,1.638,2.225,.452,shelf,.084,2);
  drift(-1.117,.961,.921,.627,2.063,.229,rim,.089);

  // A few exposed flakes interrupt the blanket at the high, uphill edge.
  block(1.251,-.68,.533,.422,2.174,2.638,shard,'#768497',-.036,.004,-.05,.028);
  drift(1.229,-.668,.531,.419,2.649,.14,shard,-.051,0);
  block(.623,-.854,.333,.277,2.24,2.545,shard,'#818ba0',.015,.023,-.035,.028);
  drift(.627,-.839,.32,.285,2.563,.094,shard,-.031,0);
  drift(-1.117,-.381,.952,.52,2.41,.183,bed,.013);
  drift(-1.532,-.161,.477,.311,2.413,.16,bed,-.006,0);

  function icicle(x,z,y,len,r) {
    let last,lum;
    const offset=(rand()-.5)*.1,twist=rand()*tau;
    const layers=[[1,.034,'#ddffff'],[.87,.158,'#80c2e7'],[.63,.49,'#6db4df'],[.24,.881,'#8ee1fb'],[.07,1,'#defaff']];
    for(const [scale,dist,hex] of layers) {
      const now=[];
      for(let j=0;j<7;j++) {
        const a=j*tau/7+twist;
        now.push(p(x+cos(a)*scale*r+offset*len*dist,y-dist*len,z+sin(a)*scale*r*.831+dist*.01));
      }
      const c=color(hex);
      if(last)for(let j=0;j<7;j++){
        const next=(j+1)%7, l=.79+.23*cos(2.45*j);
        const a=lum.clone().multiplyScalar(l),b=c.clone().multiplyScalar(l);
        quad(ice,[last[j],last[next],now[next],now[j]],[a,a,b,b]);
      }
      if(!last)fan(ice,now,c,true);
      last=now; lum=c;
    }
    fan(ice,last,lum);
  }
  // Frozen drip groups grow from the underside of the snow lip.
  for (const [x,z,y,l,r] of [
    [-1.676,1.461,2.045,.369,.071],[-1.526,1.505,2.112,.679,.102],[-1.378,1.514,2.119,.493,.065],
    [-1.258,1.515,2.127,.317,.052],[-.59,1.544,2.181,.497,.074],[-.479,1.571,2.16,.349,.053],
    [.799,1.46,2.233,.413,.071],[1.37,1.468,2.197,.692,.093],[1.515,1.446,2.219,.456,.069],
    [2.18,.694,2.235,.587,.076],[2.239,.549,2.206,.39,.069],[2.29,.421,2.199,.468,.047],
    [-1.51,-1.223,2.136,.368,.064],[-1.36,-1.276,2.145,.556,.067]
  ])icicle(x,z,y,l,r);

  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    for(const [name,attribute,n] of [['position',b.pos,3],['color',b.colors,3],['uv',b.uv,2]]){
      geo.setAttribute(name,new THREE.Float32BufferAttribute(attribute,n));
    }
    geo.setIndex(b.index);
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=b.name; mesh.castShadow=mesh.receiveShadow=true;
    rockFace.add(mesh);
  }
  return rockFace;
}
