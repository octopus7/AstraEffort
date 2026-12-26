import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C = c=>new THREE.Color(c);
const Y = V(0,1,0), TAU = Math.PI*2;
function workshop(seed) {
  const root=new THREE.Group(), parts=new Map();
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(){
    parts.forEach((gs,mat)=>{
      const piece=new THREE.Mesh(mergeGeometries(gs),mat);
      piece.name=mat.name;
      root.add(piece);
    });
    return root;
  }
  function mat(name, roughness=.8, metalness=0, options={}){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    parts.set(m,[]);
    return m;
  }
  function add(g,m,c,p=V(),rot){
    if(rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if(rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(p.x,p.y,p.z);
    if(!g.attributes.color) {
      const tint=C(c), rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3) tint.toArray(rgb,i);
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    }
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function rod(a,b,r1,r2,m,c,n=10) {
    const d=b.clone().sub(a);
    add(new THREE.CylinderGeometry(r2,r1,d.length(),n),m,c,a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function tube(points,r,m,c,n=14,k=6) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,k,false),m,c);
  }
  function grid(cols,rows,point) {
    const g=new THREE.BufferGeometry(),v=[],uv=[],rgb=[],ids=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const s=i/cols,t=j/rows,[p,c,u=s,w=t]=point(s,t,i,j);
      v.push(p.x,p.y,p.z);
      rgb.push(c.r,c.g,c.b);
      uv.push(u,w);
      let a=j*(cols+1)+i,b=a+cols+1;
      if(i<cols&&j<rows)ids.push(a,a+1,b,a+1,b+1,b);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids);
    g.computeVertexNormals();
    return g;
  }
  return {rand,finish,mat,add,rod,tube,grid};
}
// Wavy fibres run along the local X axis of each plank.
function grain(rand) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e9e9e9';ctx.fillRect(0,0,512,128);
  for(let i=0;i<95;i++){
    let y=rand()*140-6;
    const phase=rand()*TAU, freq=rand()*.035+.01;
    const start=rand()*740-240, len=rand()*380+35;
    const width=rand()**2*2.4+.35;
    function line(t,d){
      const x=start+t*len;
      const bend=Math.sin(x*.02+1.8)*2.5+2*Math.sin(x*freq+phase);
      const swirl=Math.exp(-((x-308)**2/2150)-((y-48)**2/530));
      ctx.lineTo(x,y+bend+Math.sign(y-48)*swirl*13+Math.sin(t*Math.PI)*d*width);
    }
    ctx.fillStyle=rand()>.55?'rgba(255,255,255,.8)':'rgba(48,35,24,.18)';
    ctx.beginPath();
    for(let j=0;j<=32;j++)line(j/32,1);
    for(let j=32;j>=0;j--)line(j/32,0);
    ctx.fill();
  }
  for(let i=0;i<3;i++){
    ctx.fillStyle=['#c1b8ac','#f8f5f3','#ab9e95'][i];ctx.beginPath();
    ctx.ellipse(308-i*1.8,48,27-9*i,7-2*i,-.03,0,TAU);ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

// 야전 공성추. Wheel contact plane y=0. Facing +Z. The pivot is between the axles.
// Lateral stance 2.58 m. Keep both ends of the swinging oak beam unobstructed.
export const view=[1.24,.56,1];
export function createProp(){
  const {rand,finish,mat,add,rod,tube,grid}=workshop(477);
  const fibres=grain(rand);
  fibres.wrapS=fibres.wrapT=THREE.MirroredRepeatWrapping;
  const oak=mat('Hewn oak and elm',.85,0,{map:fibres});
  const iron=mat('Hammered gunmetal',.5,.65);
  const bronze=mat('Warm brass ferrules and rivets',.43,.61);
  const leather=mat('Tarred leather straps and bindings',.81);
  const hide=mat('Oxide red oiled hide shelter',.94,0,{side:THREE.DoubleSide});
  const X=V(1,0,0),Z=V(0,0,1);
  const dark='#414451',metal='#626775',edge='#999da2',brass='#d9a050',aged='#af6b30';
  const timber=['#a96637','#9d562e','#b3743f','#b47141','#945731'];
  const bark=()=>timber[Math.floor(rand()*timber.length)];
  function spin(p,d,profile,m,c,n=20,faceted=false) {
    let g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    if(faceted){g=g.toNonIndexed();g.computeVertexNormals()}
    add(g,m,c,p,new THREE.Quaternion().setFromUnitVectors(Y,d));
  }
  // Eight-sided timbers with narrow end grain bevels and light-catching chamfers.
  function beam(a,b,h,w,r,m,c,roll=0) {
    const axis=b.clone().sub(a),len=axis.length();axis.normalize();
    const up=Math.abs(axis.y)>.996?X:Y;
    const width=axis.clone().cross(up).normalize().applyAxisAngle(axis,roll),height=width.clone().cross(axis);
    const pts=[],uv=[],rgb=[],tint=C(c),u0=rand()*.5;
    const shape=[[1,-1,0,1],[1,1,0,-1],[1,1,-1,0],[-1,1,1,0],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,1,0],[1,-1,-1,0]];
    function vert(j,i){
      const [hy,wz,fy,fz]=shape[i%8];
      const end=j===0||j===3;
      const x=[0,r,len-r,len][j];
      const dy=(h/2-(end?r*.73:0))*hy+fy*r*(end?.6:1);
      const dz=(w/2-(end?r*.73:0))*wz+fz*r*(end?.6:1);
      const p=a.clone().addScaledVector(axis,x).addScaledVector(height,dy).addScaledVector(width,dz);
      pts.push(...p.toArray());uv.push(u0+x/len,i/2);
      rgb.push(...tint.clone().multiplyScalar(end?.9:1+.042*hy).toArray());
    }
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      vert(j,i);vert(j,i+1);vert(j+1,i+1);
      vert(j,i);vert(j+1,i+1);vert(j+1,i);
    }
    for(let i=1;i<7;i++){
      vert(0,0);vert(0,i+1);vert(0,i);
      vert(3,0);vert(3,i);vert(3,i+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
    add(g,m);
  }
  function stud(p,d,r,m=bronze,c=brass){
    rod(p.clone().addScaledVector(d,-r*.27),p.clone().addScaledVector(d,r*.41),r,r*.78,m,c,7);
  }
  const axleY=.435;
  function wheel(s,z) {
    const hub=V(s*1.075,axleY,z),axis=V(s,0,0);
    function rim(profile,m,c,n=24,facet=false){spin(hub,axis,profile,m,c,n,facet)}
    // Recessed timber felloe under an iron tire.
    rim([[.314,-.065],[.323,-.079],[.413,-.079],[.414,.079],[.324,.079],[.314,.066],[.314,-.065]],oak,'#ba7742',24,true);
    rim([[.394,-.084],[.408,-.094],[.433,-.081],[.435,-.06],[.435,.06],[.433,.081],[.408,.094],[.394,.084],[.394,-.084]],iron,metal);
    for(let j=0;j<8;j++){
      const a=TAU*j/8+.18;
      const v=V(0,Math.cos(a),Math.sin(a));
      beam(hub.clone().addScaledVector(v,.083),hub.clone().addScaledVector(v,.337),.065,.06,.009,oak,bark());
      stud(hub.clone().addScaledVector(v,.36).addScaledVector(axis,.079),axis,.019,iron,dark);
    }
    rim([[.048,-.14],[.088,-.14],[.106,-.106],[.106,.097],[.089,.149],[.06,.153],[.048,.149]],oak,'#ca8647',12,true);
    rim([[.065,.085],[.111,.085],[.11,.122],[.102,.137],[.059,.136]],iron,dark,14);
    rim([[.06,.137],[.084,.137],[.084,.166],[.066,.18],[.042,.18]],bronze,aged,10,true);
    rod(hub.clone().addScaledVector(axis,.13),hub.clone().addScaledVector(axis,.217),.053,.048,iron,metal,10);
    const pin=hub.clone().addScaledVector(axis,.198);
    rod(pin.clone().add(V(0,-.076,-.019)),pin.clone().add(V(0,.083,.019)),.012,.015,bronze,brass,7);
  }
  function hangingChain(s,z){
    const origin=V(s*.244,1.347,z);
    for(let i=0;i<8;i++){
      const o=origin.clone().add(V(.012*s*i,i*.113,0));
      const q=new THREE.Quaternion().setFromAxisAngle(Y,(i%2)*Math.PI/2+.19);
      const g=new THREE.TorusGeometry(.056,.016,5,12);
      g.scale(.84,1.53,1);
      add(g,iron,i%2?metal:edge,o,q);
    }
  }
  for(const z of [-1.1,1.1]){
    rod(V(-1.09,axleY,z),V(1.09,axleY,z),.088,.088,iron,dark,12);
    beam(V(-.959,.557,z),V(.959,.557,z),.18,.23,.021,oak,bark());
    beam(V(-.639,2.26,z),V(.639,2.26,z),.186,.21,.021,oak,'#cd8341');
    for(const s of [-1,1]){
      wheel(s,z);
      const pt=(x,y)=>V(s*x,y,z);
      beam(pt(.846,.655),pt(.30,2.59),.193,.188,.022,oak,bark());
      beam(pt(.842,.648),pt(.802,.857),.218,.21,.021,iron,dark);
      beam(pt(.431,2.104),pt(.365,2.32),.21,.209,.018,iron,metal);
      stud(pt(.54,2.24).add(V(0,0,Math.sign(z)*.106)),V(0,0,Math.sign(z)),.038,bronze,brass);
      stud(pt(.932,.781),V(s,0,0),.038);
      // Reinforce the joint where the diagonal brace is pinned to the upright.
      const joint=y=>pt(.846-(y-.655)*.546/1.935,y);
      beam(joint(1.314),joint(1.474),.218,.212,.014,iron,metal);
      stud(joint(1.405).add(V(.114*s,0,0)),V(s,0,0),.033);
      stud(joint(1.405).add(V(0,0,.107*Math.sign(z))),V(0,0,Math.sign(z)),.03);
      stud(pt(.626,2.26),V(s,0,0),.049,iron,metal);
      // Diagonal knees stiffen the carriage along the direction of travel.
      const sign=Math.sign(z);
      beam(V(s*.831,.655,sign*.36),V(s*.626,1.437,z),.137,.147,.016,oak,'#bb7946');
      stud(V(s*.918,.677,.414*sign),V(s,0,0),.038,iron,metal);
      beam(pt(.344,2.12),pt(.344,2.371),.074,.114,.01,iron,dark);
      hangingChain(s,z);
    }
  }
  for(const s of [-1,1]){
    const pt=(y,z)=>V(s*.826,y,z);
    beam(pt(.655,-1.7),pt(.655,1.7),.214,.214,.027,oak,bark());
    for(const end of [-1,1]){
      beam(pt(.655,end*1.466),pt(.655,end*1.614),.228,.229,.013,iron,dark);
      stud(V(s*.941,.655,end*1.542),V(s,0,0),.032);
    }
    beam(V(.477*s,2.054,-1.473),V(.477*s,2.054,1.473),.135,.143,.012,oak,bark());
    for(const d of [-1,1]){
      beam(V(.477*s,2.054,d*1.33),V(.477*s,2.054,d*1.424),.149,.16,.009,iron,dark);
      stud(V(.477*s,2.054,d*1.47),V(0,0,d),.042);
      stud(V(.82*s,.655,d*1.7),V(0,0,d),.048,iron,metal);
    }
  }
  // One continuous oak shaft with binding hoops and four forged cheek straps.
  const center=V(0,1.227,0);
  const P=z=>V(0,center.y,z);
  function ring(z,profile,m,c,n=16,faceted=false){spin(P(z),Z,profile,m,c,n,faceted)}
  function hoop(z,r,length,m,c) {
    const h=length/2;
    ring(z,[[r-.035,-h],[r-.009,-h],[r,-h+.013],[r,h-.013],[r-.009,h],[r-.035,h]],m,c,16,true);
  }
  const expansion=Array.from({length:18},()=>rand()*.012);
  const woodColor=Array.from({length:18},()=>C('#ba7439').multiplyScalar(.78+rand()*.45));
  add(grid(18,11,(u,t,i)=>{
    const r=.224+.015*t+expansion[i%18]+.002*Math.sin(t*13+i%18);
    const a=TAU*u;
    return [V(r*Math.cos(a),center.y+r*Math.sin(a),-2.258+4.53*t),woodColor[i%18],2.4*t+.25*u+.18,2.6*u];
  }),oak);
  rod(P(-2.264),P(-2.23),.232,.229,oak,'#cc904d',18);
  for(const r of [.074,.135,.185]){
    add(new THREE.TorusGeometry(r,.003,4,16),oak,'#8e522c',P(-2.266));
  }
  for(const z of [-2.13,-1.1,1.1,1.908]) {
    hoop(z,.269,.168,iron,dark);
    for(let i=0;i<8;i++){
      const d=V(Math.cos(TAU*i/8),Math.sin(TAU*i/8),0);
      stud(P(z).addScaledVector(d,.268),d,.026);
    }
  }
  // A pair of tightly wound hemp slings for the side grips.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const loop=new THREE.TorusGeometry(.252,.018,5,18);
      add(loop,leather,i%2?'#ca904f':'#e1ac61',P((.44+.033*i)*s),[i*.012-.019,.013,0]);
    }
    for(const d of [-1,1]){
      tube([V(d*.214,1.353,.477*s),V(d*.318,1.25,.477*s),V(d*.331,1.147,.477*s),V(d*.217,1.082,.477*s)],.026,leather,'#a96b3e',8,5);
    }
    rod(V(s*.343,1.172,-.534),V(s*.343,1.172,.534),.039,.039,oak,'#754127',10);
    for(const d of [-1,1])
      rod(V(s*.343,1.172,d*.451),V(s*.343,1.172,d*.516),.049,.049,bronze,aged,10);
  }
  for(const z of [-1.1,1.1])for(const s of [-1,1]){
    const p=P(z).add(V(.246*s,.055,0));
    const g=new THREE.TorusGeometry(.063,.024,6,12);g.rotateY(Math.PI*.5);
    add(g,iron,metal,p);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.25,d=V(Math.cos(a),Math.sin(a),0);
    beam(P(1.673).addScaledVector(d,.246),P(2.336).addScaledVector(d,.246),.05,.121,.011,iron,metal,a-Math.PI/2);
    for(const t of [1.743,2.097]) stud(P(t).addScaledVector(d,.27),d,.024);
  }
  // A blunt, faceted impact shoe. Stepped shoulders protect the end grain.
  ring(2.174,[[.23,0],[.295,.014],[.303,.043],[.303,.152],[.27,.19],[.27,.28],[.331,.49],[.33,.54],[.27,.6],[0,.6]],iron,metal,10,true);
  hoop(2.25,.313,.077,bronze,aged);
  ring(2.63,[[.29,-.044],[.341,-.024],[.355,.012],[.355,.08],[.327,.112],[.301,.115]],iron,dark,10,true);
  ring(2.723,[[.32,-.01],[.35,.001],[.338,.032],[.284,.078],[.254,.083],[.24,.074],[0,.074]],iron,edge,10,true);
  ring(2.782,[[.206,0],[.205,.024],[.183,.045],[0,.045]],iron,metal,10,true);
  for(let i=0;i<10;i++){
    const a=TAU*(i+.5)/10,d=V(Math.sin(a),Math.cos(a),0);
    stud(P(2.674).addScaledVector(d,.337),d,.026,bronze,brass);
  }
  // Tipping bars with wrapped leather grips.
  rod(V(-.786,1.227,-1.86),V(.786,1.227,-1.86),.059,.059,oak,'#c68950',12);
  for(const s of [-1,1]){
    const grip=x=>V(x*s,1.227,-1.86);
    rod(grip(.33),grip(.72),.065,.065,leather,'#723723',12);
    for(let i=0;i<7;i++){
      add(new THREE.TorusGeometry(.062,.006,5,12),leather,'#995235',grip(.35+i*.056),[0,1.43,0]);
    }
    rod(grip(.715),grip(.773),.077,.072,bronze,aged,12);
  }
  // Open sides keep the suspension visible underneath the pitched rawhide roof.
  const stations=[-1.5,-1.1,0,1.1,1.5];
  for(const s of [-1,1]){
    for(const z of stations)
      beam(V(0,2.692,z),V(s*1.046,2.165,z),.121,.125,.013,oak,bark());
    beam(V(s*.962,2.13,-1.66),V(s*.962,2.13,1.66),.119,.112,.013,oak,'#b2713b');
    function roof(x,z,lift=0){
      const sag=Math.abs(z)<1.04?.05*Math.sin(Math.PI*Math.max(0,Math.abs(z)-.06)/.98)**2*Math.sin(Math.PI*x/1.09):0;
      const y=2.794-.507*x-sag+.008*Math.sin(z*21+x*3);
      return V(s*x,y+lift,z);
    }
    const cloth=grid(30,16,(u,t,i,j)=>{
      const z=(s===1?u-.5:.5-u)*3.24;
      const fold=j<12?0:[0,.084,.09,.12,.127][j-12];
      const x=j<12?j/12*1.065:1.067+fold*.17;
      const p=roof(x,z);
      if(j>=12)p.y-=fold+.01*(fold/.127)*Math.sin(z*17);
      if(j===16)p.y-=.059+.014*Math.sin(z*13)+.029*Math.sin(z*8);
      const shade=j===14||j===15?'#e4ac55':j===16?'#723125':'#ae432f';
      return [p,C(shade).multiplyScalar(.85+.15*rand()+.09*Math.sin(z*11)+.07*Math.sin(z*29+x*2))];
    });
    add(cloth,hide);
    for(const z of [-1.495,-1.1,0,1.1,1.495]){
      beam(roof(0,z,.01),roof(1.099,z,.01),.041,.095,.008,leather,'#4d3026');
      for(const x of [.258,.711,1.046])stud(roof(x,z,.034),V(.45*s,.892,0),.024);
      beam(roof(1.077,z,.021),roof(1.116,z,-.199),.039,.095,.006,leather,'#553426');
      stud(roof(1.129,z,-.119),V(s,0,0),.023);
    }
  }
  beam(V(0,2.801,-1.678),V(0,2.801,1.678),.106,.16,.021,oak,'#d08a45');
  for(const z of [-1.485,0,1.485]){
    beam(V(0,2.801,z-.062),V(0,2.801,z+.062),.117,.177,.012,iron,metal);
    stud(V(0,2.86,z),Y,.031);
  }
  return finish();
}
