import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.62,.598,1];

// Bench quarry. The front working ledge is at 1.119 m with the drill row running along X.
export function createProp() {
  let seed = 435612;
  const rnd = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296);
  const vary = n => n*(rnd()*2-1);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const col = c => new THREE.Color(c);
  const tau = 2*Math.PI;
  const mat = (name,color,roughness=.76,metalness=0,options={}) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
  function mesh(parent,geo,material,x=0,y=0,z=0) {
    const m=new THREE.Mesh(geo,material); m.position.set(x,y,z); parent.add(m); return m;
  }
  function box(parent,m,x,y,z,w,h,d,r=.012){
    const geo=r ? new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.46,h*.46,d*.46)) : new THREE.BoxGeometry(w,h,d);
    return mesh(parent,geo,m,x,y,z);
  }
  function pin(parent,m,x,y,z,r,len,sides=8,axis='z'){
    const o=mesh(parent,new THREE.CylinderGeometry(r*.97,r,len,sides),m,x,y,z);
    if(axis==='z')o.rotation.x=Math.PI/2;
    if(axis==='x')o.rotation.z=-Math.PI/2;
    return o;
  }
  function surface(parent,m){
    const pos=[],uv=[],rgb=[];
    function tri(a,b,c,tint,p=[0,0],q=[1,0],r=[1,1]){
      pos.push(...a,...b,...c); uv.push(...p,...q,...r);
      for(const v of Array.isArray(tint)?tint:[tint,tint,tint])rgb.push(v.r,v.g,v.b);
    }
    function done(){
      if(!pos.length)return;
      const g=new THREE.BufferGeometry();
      for(const [k,data,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(data,n));
      g.computeVertexNormals(); return mesh(parent,g,m);
    }
    return {tri,done};
  }
  const root=new THREE.Group(), slab=new THREE.Group();
  root.add(slab);
  const stoneSeed=seed;
  // The shallow mineral lenses pass through several benches. All faces use one projection.
  function lithology(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=1024;c.height=1024;
    const brush=c.getContext('2d');
    brush.fillStyle='#f0efe9';brush.fillRect(0,0,1024,1024);
    function polygon(color,points){
      brush.fillStyle=color; brush.beginPath();
      for(const [x,y] of points)brush.lineTo(x,y);
      brush.closePath();brush.fill();
    }
    for(let j=0;j<480;j++){
      const x=rnd()*1024,y=rnd()*1024,r=7+55*rnd();
      polygon(j%3?'#6262520b':'#ffffff46',[[x-r,y],[x-r*.5,y-r*.54],[x+r,y-r*.39],[x+r*.55,y+r*.5],[x-r*.14,y+r*.34]]);
    }
    const shape=x=>x*.227+17*Math.sin(x/95)+6*Math.cos(x/63)+3*Math.sin(x/23);
    function ribbon(y,x0,n,w,color,skew=0,noise=2.6){
      const points=[],edge=[];
      for(let i=0;i<=n;i++){
        const x=x0+i*9,a=y+shape(x)+skew*(x-x0)+vary(noise);
        const k=w*(1+vary(.34))*Math.sin(Math.PI*i/n)**.5;
        points.push([x,a-k]);edge.unshift([x,a+k]);
      }
      polygon(color,[...points,...edge]);
    }
    for(const y of [113,347,516,667,825]){
      ribbon(y,-40,126,19,'#64645328',0,8);
      ribbon(y+11,-40,126,7.6,'#81462140');
      ribbon(y+8,-39,125,2.6,'#6d513972',0,1.9);
      ribbon(y+3,-37,125,3.9,'#ffffe2ce',0,1.6);
      for(let j=0;j<7;j++) ribbon(y+vary(49),rnd()*872,6+Math.floor(24*rnd()),1+rnd()*1.9,j%3?'#7d532756':'#ffffffaa',vary(.18));
    }
    for(let j=0;j<8600;j++){
      const x=rnd()*1024,y=rnd()*1024,r=.6+rnd()**4*3.4;
      polygon(j%4?'#534a432a':'#ffffffb4',[[x-r,y],[x+.3*r,y-r*.69],[x+r,y+.21*r],[x+.34*r,y+.55*r]]);
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=6;
    map.name='Quartz lenses, oxidised grains and mica';
    return map;
  }
  const granite=mat('Pale blue whinstone · fresh split',0xffffff,.89,0,{vertexColors:true,map:lithology()});
  seed=stoneSeed;
  const fracture=mat('Mineral scoring and open fissures',0xffffff,.91,0,{vertexColors:true,side:THREE.DoubleSide});
  const steel=mat('Hammered tool steel',0x939995,.45,.62);
  const forged=mat('Oxide-blue forged iron',0x374449,.56,.62);
  const rust=mat('Ferrous scale',0x965131,.66,.4);
  const red=mat('Red lead wedge heads',0xbb5031,.63,.33);
  const sage=mat('Tufted quarry grass',0xffffff,.88,0,{vertexColors:true,side:THREE.DoubleSide});
  const rock=surface(slab,granite),marks=surface(root,fracture);
  const uv=([x,y,z])=>[.506+.147*(x-.45*z),.107+.213*(y-.217*z)];
  function face(a,b,c,base,factor=1) {
    const lum=base.clone().multiplyScalar(factor);
    rock.tri(a,b,c,lum,uv(a),uv(b),uv(c));
  }

  // In plan, the row of half-round scores is carved into the last split face.
  function bores(z,locations,r=.046){
    const out=[];
    for(const x of locations)for(let i=0;i<=8;i++){
      const a=i*Math.PI/8;
      out.push([x+r*Math.cos(a),z,r*Math.sin(a),.21+rnd()*.015]);
    }
    return out;
  }
  const course=[-1.35,-1.012,-.674,-.336,.002,.34,.678,1.016];
  const drillRows=new Map([
    [1.119,course.map(x=>[x,.943,.08])],
    [1.563,[0,1,2,3].map(i=>[.316+i*.346,.119,.058])],
    [.79,[0,1,2].map(i=>[1.58,.521+i*.204,.045])]
  ]);
  function bench(plan,base,top,tint,off=.042){
    const h=top-base, tone=col(tint);
    const minX=Math.min(...plan.map(k=>k[0])),maxX=Math.max(...plan.map(k=>k[0]));
    const minZ=Math.min(...plan.map(k=>k[1])),maxZ=Math.max(...plan.map(k=>k[1]));
    const cx=(minX+maxX)*.5,cz=(minZ+maxZ)*.5;
    const dist=Math.min(h*.39,.297), b=Math.min(off,h*.13);
    const rings=[[base,b*1.1,0],[base+b,0,0],[top-dist-.053,0,0],[top-dist,0,.92],[top-b,0,1],[top,b,1]]
      .map(([y,e,g])=>plan.map(([x,z,r=0])=>[x+(cx-x)*2*e/(maxX-minX),y,z+(cz-z)*2*e/(maxZ-minZ)-r*g]));
    const n=plan.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n, inBore=(plan[i][2]||0)>.001||(plan[j][2]||0)>.001;
      const joint=1+vary(.02);
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k][i],u=rings[k][j],v=rings[k+1][j],w=rings[k+1][i];
        const shade=[.62,.884,.916,.978,1.13][k]*joint*(inBore&&k>=2?.57:1);
        face(a,w,v,tone,shade);face(a,v,u,tone,shade);
      }
      face([cx,base,cz],rings[0][i],rings[0][j],tone,.61);
    }
    // Recess the drill sockets into the top surface, below a worn mineral lip.
    const outline=rings[5].map(([x,y,z])=>new THREE.Vector2(x,z)),holes=[];
    for(const [x,z,r] of drillRows.get(top)??[]){
      const slices=16;
      const rings=[[r*1.14,top],[r*.97,top-.014],[r*.93,top-.159]].map(([R,Y])=>
        Array.from({length:slices},(_,i)=>[x+R*Math.cos(i*tau/slices),Y,z+R*Math.sin(i*tau/slices)]));
      holes.push(rings[0].map(([u,v,w])=>new THREE.Vector2(u,w)));
      for(let i=0;i<slices;i++){
        const j=(i+1)%slices;
        for(let layer=0;layer<2;layer++){
          const a=rings[layer][i],b=rings[layer][j],c=rings[layer+1][j],d=rings[layer+1][i];
          const shade=layer?.273:.746;
          face(a,d,c,tone,shade);face(a,c,b,tone,shade);
        }
        face([x,top-.159,z],rings[2][j],rings[2][i],tone,.096);
      }
    }
    const triangles=THREE.ShapeUtils.triangulateShape(outline,holes);
    const coords=[...outline,...holes.flat()].map(p=>[p.x,top,p.y]);
    for(const [a,b,c] of triangles)face(coords[a],coords[c],coords[b],tone,1.037);
  }
  const sill=[[-2.23,-.733],[-1.72,-1.359],[-.794,-1.523],[.838,-1.425],[1.635,-1.199],
    [2.117,-.663],[2.25,.26],[2.113,1.13],[1.62,1.451],[.667,1.56],[-1.552,1.552],[-2.096,.973],[-2.298,.123]];
  bench(sill,0,.39,0x727b7a,.071);

  // A tall unworked heel remains behind the two successive lifts.
  bench([[-2.143,-.515],[-1.711,-1.269],[-.658,-1.27],[-.077,-1.06],[.12,-.46],
    [.12,.315],[-.042,.473],...bores(.473,[-.268,-.546,-.824,-1.102,-1.38,-1.658],.039),[-1.85,.473],[-2.095,.262]],.184,2.37,0x93a4a6,.056);
  bench([[.04,-.971],[.792,-1.274],[1.574,-1.093],[1.867,-.736],[1.93,.18],[1.785,.433],
    ...bores(.433,[1.538,1.202,.866,.53,.194],.043),[.087,.433],[-.007,.236]],.198,1.563,0x829394);
  bench([[-1.59,.423],[1.173,.345],[1.361,.494],[1.361,1.249],[1.228,1.373],
    [-1.464,1.373],[-1.623,1.227],[-1.659,.641]],.247,1.119,0xadb4b0,.033);
  bench([[1.328,.329],[1.818,.322],[2.017,.587],[1.979,.942],[1.847,1.099],[1.345,1.099]],.283,.79,0x8f9d9e,.034);

  // Weathered irregular planes on the rear wall, and shards of spall at the toe.
  function crag(x,y,z,w,h,d,c,slope,lean=0,angle=0){
    const tint=col(c),cs=Math.cos(angle),sn=Math.sin(angle);
    const points=[[-.97,-.58],[-.49,-.9],[.61,-.99],[1,-.28],[.94,.52],[.46,1],[-.65,.847],[-1,.2]];
    const outline=points.map(([u,v])=>[u+vary(.078),v+vary(.063),vary(.122)]);
    const levels=[[0,.75],[.175,1],[.74,.953],[.98,.65]];
    const rings=levels.map(([t,k],l)=>outline.map(([u,v,f])=>{
      const X=(u*k+vary(.051))*w*.5,Z=(v*k+vary(.035))*d*.5;
      return [x+X*cs-Z*sn+lean*t,y+h*(t+(l>0?f*(l===3?.43:1)+slope*u*t:0)),z+Z*cs+X*sn];
    }));
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let k=0;k<3;k++){
        const [a,b,p,q]=[rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]];
        const tone=[.64,.93,1.061][k]+vary(.083);
        face(a,q,p,tint,tone);face(a,p,b,tint,tone+vary(.062));
      }
      face([x,y,z],rings[0][i],rings[0][j],tint,.53);
      face([x+lean,y+h,z],rings[3][j],rings[3][i],tint,1.09+vary(.062));
    }
  }
  crag(-1.386,.24,-.906,1.63,2.24,1.26,0x697775,.145,.057,.21);
  crag(-.235,.215,-.935,1.55,2.135,1.464,0x737c7b,-.14,-.041,-.149);
  crag(.885,.18,-1.169,1.649,1.84,1.036,0x737974,-.122,-.165,.114);
  crag(1.723,.154,-.719,1.019,1.424,1.375,0x697274,-.156,-.074,-.169);
  crag(-1.106,2.17,-.532,1.599,.692,1.536,0x9c9885,.083,-.139,-.023);
  crag(-.282,2.093,-.577,1.097,.607,1.44,0x898d83,-.15,-.058,.111);
  crag(-1.847,.244,.57,.842,1.112,1.411,0x76817d,.184,.049,.182);
  crag(-2.05,.191,-.143,.622,1.812,1.153,0x687474,.153,.103,-.027);
  crag(1.857,.319,-.041,.729,.846,1.144,0x6b7373,-.132,-.04,.036);
  crag(.585,1.347,-.71,1.123,.794,1.143,0x87887c,-.19,-.06,.14);
  crag(1.447,1.356,-.558,.886,.522,1.036,0x7b847f,-.188,-.075,-.23);
  crag(-.857,2.64,-.639,1.28,.43,.829,0x99937e,-.16,-.095,.122);
  for(const [x,z,w,h,d] of [[-1.917,1.137,.86,.793,.974],[-2.177,.628,.689,.473,.741],
    [2.098,.227,.726,.733,.86],[1.9,.93,.601,.577,.711],[1.623,1.265,.796,.541,.618],
    [-.021,-1.529,.859,.718,.894],[-1.469,-1.355,1.013,.939,.823],[1.826,-1.107,.772,.72,.827]])
    crag(x,0,z,w,h,d,0x787c76,vary(.11),vary(.105),vary(.31));
  const scree=[0x778480,0x92948b,0x6e7778,0x918372,0x9a9e96];
  for(let i=0;i<43;i++){
    let a=i*2.39,x=2.258*Math.cos(a)+vary(.184),z=1.671*Math.sin(a)+vary(.117);
    const r=.119+rnd()**1.23*.381;
    crag(x,0,z,1.32*r,r*(.46+rnd()*.613),r,scree[i%5],vary(.167),vary(.039),a);
  }
  const geo=rock.done();
  // Hand scabbling and jagged fissures taper into the dressing marks.
  function scratch(a,b,width,tone,onTop=false) {
    const d=col(tone),mid=a.map((n,i)=>(n+b[i])*.5);
    const x=V(...b).sub(V(...a)).normalize().cross(onTop?V(0,1,0):V(0,0,1)).multiplyScalar(width);
    const u=V(...mid).add(x).toArray(),w=V(...mid).sub(x).toArray();
    marks.tri(a,u,b,d);marks.tri(a,b,w,d);
  }
  for(const [l,r,b,t,z] of [[-1.439,1.191,.471,1.072,1.376],[-1.82,-.063,1.151,2.07,.476],[.173,1.737,1.149,1.218,.436]]){
    const n=Math.floor((r-l)/.074);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n;
      const h=(t-b)*(.29+rnd()*.627),y=b+rnd()*(t-b-h);
      scratch([x,y,z],[x+.047,y+h,z],.005+rnd()*.004,i%3?0x868f8c:0xbac2bb);
      scratch([x+.012,y,z],[x+.058,y+h,z],.004,0xc0c4b9);
    }
  }
  function fault(z,points){
    for(let i=1;i<points.length;i++){
      const [x,y,w]=points[i-1],[u,v,r]=points[i],f=col(0x505454);
      marks.tri([x-w,y,z],[u-r,v,z],[x+w,y,z],f);
      if(r>0)marks.tri([u-r,v,z],[u+r,v,z],[x+w,y,z],f);
      scratch([x+w+.006,y,z],[u+r+.006,v,z],.005,0xd0cec0);
    }
  }
  fault(1.38,[[-.676,1.091,.023],[-.637,.991,.015],[-.504,.879,.013],[-.577,.765,.01],[-.472,.598,.009],[-.513,.451,0]]);
  fault(1.38,[[-.576,.765,.011],[-.799,.664,.008],[-.849,.678,.005],[-.948,.511,0]]);
  fault(.48,[[-1.653,2.092,.017],[-1.606,1.933,.017],[-1.295,1.781,.014],[-1.372,1.694,.01],[-1.114,1.55,.007],[-1.066,1.239,0]]);
  fault(.439,[[1.198,1.274,.012],[1.251,1.183,.008],[1.483,1.055,.01],[1.422,.947,.005],[1.487,.747,0]]);

  // Set of steel plugs and curled iron feathers in the active split.
  function socket(x,y,z,rad,occupied=false){
    if(!occupied)return;
    pin(root,rust,x,y-.054,z,rad*.695,.118,10,'y');
    const d=occupied;
    const wedge=mesh(root,new THREE.CylinderGeometry(.084,.044,d,4,1),forged,x,y+d/2,z);
    wedge.rotation.y=Math.PI*.25;
    box(root,red,x,y+d-.008,z,.128,.045,.128,.009);
    box(root,steel,x,y+d+.022,z,.129,.037,.13,.014);
    for(const s of [-1,1]){
      const profile=new THREE.Shape();
      profile.moveTo(.039,0);profile.lineTo(.039,.093);
      profile.quadraticCurveTo(.039,.153,.115,.14);
      profile.lineTo(.132,.128);profile.lineTo(.127,.104);
      profile.lineTo(.097,.107);profile.quadraticCurveTo(.069,.11,.069,.084);profile.lineTo(.069,0);
      profile.closePath();
      const feather=new THREE.ExtrudeGeometry(profile,{depth:.084,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:4});
      const cheek=mesh(root,feather,s<0?forged:steel,x+s*.042,y,z);cheek.rotation.y=-Math.PI*.5*s;
    }
  }
  for(let i=0;i<course.length;i++){
    const x=course[i],Z=.943;
    socket(x,1.119,Z,.08,[false,.162,.187,.203,.182,.229,.257,false][i]);
    if(i) {
      scratch([course[i-1]+.09,1.121,Z],[x-.09,1.121,Z],.011,0x525659,true);
      scratch([course[i-1]+.09,1.121,Z+.015],[x-.09,1.121,Z+.015],.006,0xf3f0d9,true);
    }
  }
  for(let i=0;i<4;i++)socket(.316+i*.346,1.563,.119,.058);
  for(let i=0;i<3;i++)socket(1.58,.79,.521+.204*i,.045);
  for(const z of [.605,.78,.946,1.114,1.28]){
    scratch([-.682,1.124,z-.074],[-.664,1.124,z+.078],.009,0x545b5c,true);
  }
  marks.done();

  // Root only in the weathered cap and outside clefts, never on a dressed bench.
  const herbs=surface(root,sage),ray=new THREE.Raycaster();
  for(const [x,z,h] of [[-1.66,-.385,.241],[-.37,-.562,.26],[-.584,-.71,.19],[-1.186,-.43,.153],
    [-2.13,.578,.296],[1.611,-.674,.265],[2.062,-.337,.22],[1.128,-1.326,.246],
    [-.391,-1.503,.265],[.164,-.574,.211],[-1.961,1.173,.127],[2.169,.56,.149]]) {
    for(let j=0;j<18;j++){
      const X=x+vary(.095),Z=z+vary(.064),a=rnd()*tau,L=h*(.46+rnd()*.784);
      ray.set(V(X,6,Z),V(0,-1,0));
      const hit=ray.intersectObject(geo,false)[0];
      if(!hit||hit.point.y<.11)continue;
      const y=hit.point.y-.025,b=.024+rnd()*.011,u=Math.cos(a),v=Math.sin(a);
      const k=col(j%4===0?0xb9a25b:0x7e8f4b);
      herbs.tri([X-b*v,y,Z+b*u],[X+b*v,y,Z-b*u],[X+L*.5*u,y+L,Z+L*.5*v],
        [k.clone().multiplyScalar(.42),k.clone().multiplyScalar(.55),k.clone().multiplyScalar(1.437)]);
    }
  }
  herbs.done();
  // Keep draw calls independent of the number of bolts and pieces of joinery.
  const batches=new Map(),out=new THREE.Group();
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  for(const [material,parts] of batches) {
    const o=mesh(out,mergeGeometries(parts),material); o.name=material.name;
  }
  const center=new THREE.Box3().setFromObject(out,true).getCenter(new THREE.Vector3());
  for(const m of out.children)m.geometry.translate(-center.x,0,-center.z);
  return out;
}
