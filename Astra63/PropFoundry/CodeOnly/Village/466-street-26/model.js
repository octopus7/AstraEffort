import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.31,.275,1];

export function createProp() {
  const root=new THREE.Group(), bundle=new THREE.Group();
  root.name='Street sweeper’s tools';
  root.add(bundle);
  bundle.position.set(.018,0,-.128);
  const V=THREE.Vector3, pi=Math.PI;
  const mat=(name,color,metalness=.12,roughness=.49)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const iron=mat('Forged steel fittings',0x31424b,.57,.43);
  const steel=mat('Tempered blue steel',0x506675,.6,.44);
  const zinc=mat('Dip galvanised tin',0x829498,.64,.44);
  const worn=mat('Scoured metal edges',0xc0bca5,.7,.38);
  const gold=mat('Brass caps and rivets',0xd99b4e,.68,.34);
  const leather=mat('Russet harness leather',0x87452a,.08,.65);
  const brown=mat('Worn hide edge',0x542c23,.11,.6);
  const green=mat('Bottle green paint',0x1d635a,.25,.39);
  const scarlet=mat('Oxide red paint',0xad3e2c,.25,.4);
  const ash=mat('Turned ash wood',0xd99855,.08);
  const wood=mat('Oiled oak',0xaf6031,.09);
  const walnut=mat('Dark heartwood',0x82432a,.06);
  const straw=[mat('Golden broomcorn',0xd99831,.02,.7),mat('Flaxen straw',0xf4bf57,.02,.72),mat('Sun dried straw',0xe4a845,.02,.71),mat('Dark broomcorn',0xb87629,.04,.74)];
  const bristle=[mat('Brown coir fibre',0x99502b,.03,.78),mat('Tawny coir fibre',0xbf7535,.02,.78),mat('Coarse bassine',0x663726,.03,.8)];
  const towel=mat('Faded indigo ticking',0x407485,.01,.88);
  const white=mat('Unbleached cotton stripes',0xeddfc4,.01,.89);
  towel.side=white.side=THREE.DoubleSide;
  let seed=466;
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  function group(g,x=0,y=0,z=0) {
    const o=new THREE.Group();g.add(o);o.position.set(x,y,z);return o;
  }
  function mesh(g,geo,m,x=0,y=0,z=0) {
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function box(g,m,x,y,z,w,h,d,b=.004) {
    return mesh(g,new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function rod(g,m,a,b,r,t=r,n=12) {
    const p=new V(...a),q=new V(...b),c=p.clone().lerp(q,.5);
    const o=mesh(g,new THREE.CylinderGeometry(t,r,p.distanceTo(q),n),m,c.x,c.y,c.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());
    return o;
  }
  function pin(g,m,x,y,z,r) {
    const o=mesh(g,new THREE.SphereGeometry(r,8,5),m,x,y,z);
    o.scale.z=.61;return o;
  }
  function turn(g,m,profile,n=32){
    return mesh(g,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n),m);
  }
  function wire(g,m,positions,r,n=10,s=6){
    const curve=new THREE.CatmullRomCurve3(positions.map(p=>new V(...p)));
    return mesh(g,new THREE.TubeGeometry(curve,n,r,s,false),m);
  }
  function surface(g,m,xs,ys,point,flip=false) {
    const idx=[],pts=[],uv=[],nx=xs.length;
    for(let j=0;j<ys.length;j++) for(let i=0;i<nx;i++){
      pts.push(...point(xs[i],ys[j]));
      uv.push(i/(nx-1),j/(ys.length-1));
      const p=j*nx+i;
      if(i&&j)idx.push(...(flip?[p-nx-1,p-1,p-nx,p-nx,p-1,p]:[p-nx-1,p-nx,p-1,p-nx,p,p-1]));
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,m);
  }
  // Two sweeping tools and a shovel splay out into three contacts below a leather sling.
  const push=y=>[-.018+.474*(y-.94),y,-.018-.069*(y-.94)];
  const shovel=y=>[-.012-.53*(y-.94),y,.029+.026*(y-.94)];
  const besom=y=>[.03-.066*(y-.94),y,-.004+.223*(y-.94)];
  function shaft(fn,y0,y1,m,rad) {
    rod(bundle,m,fn(y0),fn(y1),rad,rad*.95,16);
    for(let i=0;i<3;i++){
      const from=y0+(.045+i*.23)*(y1-y0), to=Math.min(y1,from+(y1-y0)*.28);
      const path=[];
      for(let j=0;j<=5;j++){
        const t=from+(to-from)*j/5;
        const [x,y,z]=fn(t),angle=(i-1)*.48+.073*Math.sin(i+j*.55);
        const r=rad*(1-.05*(t-y0)/(y1-y0));
        path.push([x+Math.sin(angle)*r,y,z+Math.cos(angle)*r]);
      }
      wire(bundle,m===ash?wood:walnut,path,.0009,6,4);
    }
  }
  // Broad, stiff coir brush. Each tuft spreads towards the worn sweeping edge.
  const brush=group(bundle,...push(.152));
  brush.position.y=0;
  brush.rotation.y=.114;
  box(brush,walnut,0,.111,0,.498,.025,.133,.008);
  box(brush,wood,0,.143,0,.523,.061,.148,.013);
  box(brush,ash,0,.17,0,.509,.014,.137,.006);
  box(brush,green,0,.142,.074,.483,.029,.006,.002);
  for(const k of [-1,1]){
    box(brush,iron,.239*k,.146,0,.024,.067,.149,.006);
    pin(brush,gold,.239*k,.145,.078,.009);
    box(brush,iron,.148*k,.182,0,.057,.014,.065);
    pin(brush,gold,.149*k,.143,.078,.006);
  }
  for(let row=-1;row<=1;row++)for(let i=-9;i<=9;i++){
    const x=.0251*i,z=.039*row;
    const endX=x*1.116+(random()-.5)*.009;
    const endZ=z*1.26+(random()-.5)*.005;
    const hue=bristle[Math.floor(random()*3)];
    const tuft=rod(brush,hue,[endX,0,endZ],[x,.11,z],.021,.015,7);
    // Plane each angled tuft flush at the pavement.
    const pos=tuft.geometry.attributes.position;
    const inverse=tuft.quaternion.clone().invert(),v=new V();
    for(let n=0;n<pos.count;n++){
      v.fromBufferAttribute(pos,n).applyQuaternion(tuft.quaternion).add(tuft.position);
      if(v.y<.025)v.y=0;
      v.sub(tuft.position).applyQuaternion(inverse);pos.setXYZ(n,v.x,v.y,v.z);
    }
    if(row!==0){
      rod(brush,row===1?bristle[1]:bristle[0],[endX+.006,.004,endZ+row*.019],[x-.002,.1,z+row*.012],.0026,.0035,5);
    }
  }
  shaft(push,.164,1.474,ash,.021);
  rod(bundle,green,push(.152),push(.327),.033,.026);
  for(const y of [.175,.304])rod(bundle,gold,push(y),push(y+.012),.033,.033);
  for(const k of [-1,1]){
    const [x,y,z]=push(.278);
    const p=new V(k*.148,.184,0).applyQuaternion(brush.quaternion).add(brush.position);
    rod(bundle,iron,p.toArray(),[x,y,z],.0075);
    if(k===1)pin(bundle,gold,x,y,z+.028,.008);
  }
  rod(bundle,green,push(1.318),push(1.495),.022,.024);
  rod(bundle,gold,push(1.311),push(1.325),.023);
  rod(bundle,gold,push(1.49),push(1.506),.025,.02);
  const end=push(1.469);
  wire(bundle,leather,[[end[0],end[1],end[2]+.019],[end[0]+.032,1.49,-.022],[end[0]+.076,1.441,-.029],[end[0]+.047,1.382,-.045],[end[0]+.024,1.418,-.059],[end[0],end[1],end[2]-.02]],.0048,18);
  pin(bundle,gold,end[0],end[1],end[2]+.023,.008);

  // Curved pan and folded cheeks of a square-mouth street shovel.
  const cols=[-1,-.923,-.85,-.69,-.45,-.24,0,.24,.45,.69,.85,.923,1];
  const rows=[0,.023,.08,.23,.44,.62,.78,.93,1];
  function blade(u,v,offset=0){
    const y=.388*v-.059*v**8*Math.abs(u)**3;
    const [x,,z]=shovel(y);
    const width=.187-.017*v-.027*v**7;
    const dish=.076*(1-v)**3+.087*(Math.abs(u)**5)*Math.sin(v*2.14)+.009*u*u;
    return [x+u*width,y,z+dish+offset];
  }
  surface(bundle,steel,cols,rows,(u,v)=>blade(u,v,0));
  surface(bundle,iron,cols,rows,(u,v)=>blade(u,v,-.012),true);
  for(const k of [-1,1]){
    surface(bundle,iron,[-.012,0],rows,(d,v)=>blade(k,v,d),k===1);
    const rim=rows.map(v=>blade(k,v*.967,.001));
    rim[0][1]=.009;
    wire(bundle,zinc,rim,.006,14);
    const rib=[.084,.158,.289,.42,.6,.76,.85].map(t=>blade(.5*k,t,.003));
    wire(bundle,zinc,rib,.0058,14);
    for(const h of [.25,.72])pin(bundle,iron,...blade(.5*k,h,.007),.009);
  }
  for(const v of [0,1])surface(bundle,iron,cols,[-.012,0],(u,d)=>blade(u,v,d),v===1);
  surface(bundle,worn,cols,[0,.019,.074],(u,v)=>blade(u,v,.0015));
  for(const u of [-.81,-.76,-.38,-.17,.32,.62,.75,.84]){
    const len=.025+random()*.116;
    const start=.081+random()*.05;
    surface(bundle,zinc,[-1,0,1],[0,.5,1],(s,t)=>blade(u+.027*t+s*(.007-.006*t),start+t*len,.0018));
  }
  wire(bundle,zinc,cols.map(u=>blade(u,1,0)),.005,18);
  shaft(shovel,.324,1.268,wood,.025);
  rod(bundle,iron,shovel(.223),shovel(.537),.034,.032);
  for(const y of [.411,.516])rod(bundle,zinc,shovel(y),shovel(y+.014),.034);
  for(const y of [.301,.46]){
    const [x,,z]=shovel(y);
    pin(bundle,gold,x,y,z+.032,.009);
  }
  const grip=group(bundle,...shovel(1.242));
  grip.rotation.z=Math.atan(.53);
  rod(grip,iron,[0,-.035,0],[0,.045,0],.029,.032);
  rod(grip,gold,[0,-.029,0],[0,-.014,0],.031);
  for(const k of [-1,1]){
    wire(grip,iron,[[k*.012,.011,0],[k*.038,.054,0],[k*.081,.094,0],[k*.095,.132,0],[k*.095,.204,0]],.0165,12,8);
    rod(grip,iron,[k*.078,.198,0],[k*.112,.198,0],.029);
    rod(grip,gold,[k*.111,.198,0],[k*.117,.198,0],.017,.013);
  }
  rod(grip,ash,[-.083,.198,0],[.083,.198,0],.022);
  rod(grip,wood,[-.057,.198,0],[.057,.198,0],.023);

  // Upended corn broom. Flattened sheaves open above a wrapped wire socket.
  shaft(besom,.012,1.278,wood,.019);
  rod(bundle,iron,besom(.00496),besom(.049),.022);
  const broom=group(bundle,...besom(1.172));
  broom.rotation.set(.204,-.17,.063);
  rod(broom,scarlet,[0,-.021,0],[0,.084,0],.024,.045);
  for(const y of [.002,.023,.046,.071]) rod(broom,gold,[0,y,0],[0,y+.009,0],.03+.23*y);
  const fibres=[];
  for(let i=-7;i<=7;i++)for(let j=-1;j<=1;j++){
    const u=i/7, x=u*.128,z=j*.027;
    const end=.449-.023*u*u+random()*.01;
    const a=[.03*u,.061,.012*j],b=[u*.094,.24,z*.85],c=[x+(random()-.5)*.01,end,z];
    const m=straw[Math.floor(random()*4)];
    rod(broom,m,a,b,.009,.015,7);
    rod(broom,m,b,c,.015,.0175,7);
    if(j!==0)fibres.push([[a[0],a[1],a[2]+.01*j],[u*.066,.154,j*.033],[b[0],b[1],b[2]+.014*j],[x-.005,end+.006,z+.017*j]]);
  }
  for(const p of fibres) wire(broom,random()>.48?straw[1]:straw[3],p,.0024,5,4);
  function binding(y,w,d,r,m){
    const path=[];
    for(let k=0;k<25;k++){
      const a=2*pi*k/24;
      path.push(new V(w*Math.sin(a),y+.006*Math.sin(a)**2,d*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.31));
    }
    path.pop();
    mesh(broom,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path,true),30,r,6,true),m);
  }
  binding(.146,.077,.039,.01,scarlet);
  binding(.163,.083,.04,.006,leather);
  binding(.245,.111,.041,.008,scarlet);
  binding(.259,.113,.041,.004,leather);
  binding(.322,.124,.044,.005,scarlet);

  // Buckled carrying strap around the three shafts.
  turn(bundle,brown,[[.045,.884],[.066,.884],[.066,.961],[.045,.961],[.045,.884]],22);
  turn(bundle,leather,[[.064,.892],[.068,.894],[.068,.952],[.064,.954]],22);
  box(bundle,leather,.036,.923,.061,.092,.048,.018,.006);
  for(const k of [-1,1]){
    box(bundle,gold,.032*k,.923,.073,.009,.067,.012,.003);
    box(bundle,gold,0,.923+k*.03,.073,.066,.009,.012,.003);
  }
  box(bundle,gold,-.013,.923,.081,.045,.007,.007,.002);
  pin(bundle,gold,.061,.923,.071,.007);

  // Rolled-edge bucket with tapered inner wall, hoop feet and lowered wire bail.
  const pail=group(bundle,.016,0,.288);
  turn(pail,zinc,[[0,0],[.139,0],[.146,.013],[.183,.308],[.185,.321],[.175,.322],[.136,.026],[0,.026]],40);
  turn(pail,iron,[[.131,.001],[.15,.001],[.152,.009],[.153,.027],[.15,.036],[.141,.035]]);
  turn(pail,worn,[[.174,.305],[.189,.307],[.194,.315],[.194,.327],[.188,.335],[.175,.335],[.17,.33],[.17,.32],[.174,.316]],40);
  turn(pail,scarlet,[[.154,.112],[.164,.115],[.171,.208],[.163,.212]]);
  for(const y of [.053,.114,.207,.28]){
    const r=.146+.125*y;
    turn(pail,worn,[[r-.003,y-.008],[r+.006,y-.007],[r+.008,y],[r+.006,y+.006],[r-.004,y+.008]]);
  }
  for(const k of [-1,1]){
    box(pail,iron,k*.178,.269,0,.029,.093,.072,.009);
    rod(pail,worn,[k*.184,.27,0],[k*.21,.27,0],.022);
    rod(pail,iron,[k*.209,.27,0],[k*.215,.27,0],.012);
  }
  wire(pail,iron,[[-.204,.27,0],[-.197,.18,.08],[-.15,.11,.159],[-.072,.076,.185],[.072,.076,.185],[.15,.11,.159],[.197,.18,.08],[.204,.27,0]],.0065,24);
  rod(pail,wood,[-.071,.074,.185],[.071,.074,.185],.016);
  for(const k of [-1,1])rod(pail,gold,[k*.065,.074,.185],[k*.078,.074,.185],.0175);
  // Cotton rag folded over the rim. Both the border and body follow the same creases.
  const cloth=group(pail);
  cloth.rotation.y=-.44;
  const folds=[[.219,.082],[.269,.112],[.327,.142],[.35,.169],[.349,.195],[.327,.206],[.29,.204],[.241,.195],[.184,.19],[.15,.187]];
  function drape(u,v){
    const angle=.9*(u-.5);
    const [height,radius]=folds[v];
    const crease=Math.sin(17*u+v*.18)+.43*Math.cos(27*u-v*.11);
    const r=radius+.006*crease;
    return [Math.sin(angle)*r,height+.005*crease-(v>6?.016*(v-6)*u:0),Math.cos(angle)*r];
  }
  const hems=[0,.054,.088,.123,.171,.829,.877,.912,.946,1];
  for(let i=1;i<hems.length;i++){
    const a=hems[i-1],b=hems[i],n=Math.ceil((b-a)*22);
    const us=Array.from({length:n+1},(_,k)=>a+(b-a)*k/n);
    surface(cloth,i%2?towel:white,us,folds.map((_,j)=>j),drape,true);
  }
  // A small deck scrubber rests bristles down inside the pail.
  const scrubber=group(pail,.051,.228,-.029);
  scrubber.rotation.set(-.28,-.35,-.48);
  box(scrubber,wood,0,-.054,0,.082,.306,.04,.014);
  for(let i=-5;i<=2;i++) for(let j=-1;j<=1;j++)
    rod(scrubber,bristle[1+(j%2)],[j*.023,.033*i,-.013],[j*.028,.037*i,-.07],.014,.017,6);
  box(scrubber,ash,0,.169,0,.046,.182,.037,.014);
  pin(scrubber,iron,0,.235,.018,.009);
  return root;
}
