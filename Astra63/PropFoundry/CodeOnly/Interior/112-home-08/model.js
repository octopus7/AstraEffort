import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.397,.22,1];

export function createProp(){
  const cabinet=new THREE.Group();
  cabinet.name='Painted pine dresser and slipware';
  const pi=Math.PI, V=THREE.Vector3;
  const surface=(name,color,roughness=.58,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const brass=surface('Worn brass',0xd99840,.32,.68);
  const patina=surface('Oxidised brass',0x895225,.44,.65);
  const bone=surface('Milk glaze',0xffebc1,.27);
  const cobalt=surface('Cobalt slip',0x255782,.23);
  const madder=surface('Madder glaze',0xa94a30,.25);
  const celadon=surface('Celadon glaze',0x579e91,.24);
  const ochre=surface('Honey slip',0xe0a038,.28);
  const shadow=surface('Old dark wax',0x433026);
  const inset=surface('Deep green rebates',0x183c38);
  const wood=(name,color,strength)=>{
    const mat=surface(name,color,.56);
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=512;c.height=256;
    const ctx=c.getContext('2d'),px=ctx.createImageData(512,256);
    let seed=8152;
    for(let j=0;j<256;j++)for(let i=0;i<512;i++){
      const t=i/512,w=j + 3*Math.sin(13*t+j*.058) + 4*Math.cos(j*.072+3*t)
        + 10*Math.exp(-((j-142)**2)/390)*Math.sin(15*t);
      seed=seed*16807%2147483647;
      const g=248-strength*(15+7*Math.sin(w*.412)+5*Math.cos(w*1.92)+7*Math.cos(w*.137)+
        26*Math.pow(Math.abs(Math.cos(.077*w+1.8*Math.sin(4.1*t))),20)+seed/2147483647*14);
      const k=(j*512+i)*4;
      px.data[k]=g+5;px.data[k+1]=g;px.data[k+2]=g-3;px.data[k+3]=255;
    }
    ctx.putImageData(px,0,0);
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    mat.map=tex;
    return mat;
  };
  const pine=wood('Scrubbed pine boards',0xe2b47c,1);
  const oak=wood('Oiled oak work surface',0xc67940,1.12);
  const end=wood('Dark oak moulding',0x8c4824,.85);
  const frame=wood('Bottle green milk paint',0x24645f,.33);
  const paint=wood('Faded green panels',0x40827a,.38);
  const rim=wood('Rubbed green moulding',0x53968a,.22);
  const back=wood('Buttermilk paint',0xedce99,.32);
  function add(g,m,x=0,y=0,z=0,parent=cabinet){
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a;
  }
  function block(m,x,y,z,w,h,d,r=.004,parent){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    const a=add(g,m,x,y,z,parent);
    if(m.map){
      const uv=g.attributes.uv,phase=Math.abs(x*13+y*17+z*3)%2;
      for(let i=0;i<uv.count;i++){
        let u=uv.getX(i),v=uv.getY(i);
        if(h>Math.max(w,d)) [u,v]=[v,u];
        uv.setXY(i,u+phase,v*(Math.min(2,Math.max(w,h,d)/.8))+phase);
      }
    }
    return a;
  }
  function turn(m,x,y,z,path,n=24,parent){
    return add(new THREE.LatheGeometry(path.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z,parent);
  }
  function ball(m,x,y,z,r,h,d,n=12,parent){
    const a=add(new THREE.SphereGeometry(1,n,n<10?5:8),m,x,y,z,parent);
    a.scale.set(r,h,d);return a;
  }
  function tube(m,points,t,parent,segments=14){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    return add(new THREE.TubeGeometry(path,segments,t,7),m,0,0,0,parent);
  }
  function ornament(shape,thickness,m,x,y,z,r=.005){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:7});
    return add(geo,m,x,y,z);
  }
  function panel(parent,x,y,z,w,h,edge,fill){
    const b=(m,X,Y,Z,W,H,D,R)=>block(m,X,Y,Z,W,H,D,R,parent);
    b(inset,x,y,z,w-.012,h-.012,.018,.004);
    b(fill,x,y,z+.011,w-2*edge-.022,h-2*edge-.022,.034,.014);
    for(const s of [-1,1]){
      b(frame,x+s*(w-edge)/2,y,z+.016,edge,h,.042,.005);
      b(frame,x,y+s*(h-edge)/2,z+.016,w-2*edge,edge,.042,.004);
      b(rim,x+s*(w/2-edge-.004),y,z+.022,.013,h-2*edge,.017,.004);
      b(rim,x,y+s*(h/2-edge-.004),z+.022,w-2*edge,.013,.017,.004);
    }
  }
  // Turned feet, curved skirt, rear frame and inset tongue-and-groove panels.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=.644*s,z=.206*t;
    turn(frame,x,0,z,[[.001,0],[.053,0],[.056,.008],[.049,.023],[.041,.031],
      [.057,.049],[.066,.071],[.065,.085],[.055,.104],[.047,.108],[.047,.14]],16);
    turn(oak,x,0,z,[[.048,.106],[.056,.108],[.056,.119],[.05,.126]],16);
  }
  const apron=new THREE.Shape();
  apron.moveTo(-.685,.15);apron.lineTo(-.685,.089);apron.lineTo(-.582,.089);
  apron.bezierCurveTo(-.57,.14,-.26,.117,-.19,.119);
  apron.bezierCurveTo(-.07,.12,-.084,.08,0,.081);
  apron.bezierCurveTo(.084,.08,.07,.12,.19,.119);
  apron.bezierCurveTo(.26,.117,.57,.14,.582,.089);apron.lineTo(.685,.089);apron.lineTo(.685,.15);
  ornament(apron,.041,frame,0,0,.202);
  block(frame,0,.161,0,1.46,.063,.554,.013);
  block(rim,0,.194,0,1.438,.015,.558);
  block(inset,0,.542,0,1.356,.694,.485);
  for(const s of [-1,1]){
    const side=new THREE.Group();
    side.position.set(.685*s,0,0);side.rotation.y=s*pi/2;cabinet.add(side);
    panel(side,0,.541,0,.521,.685,.063,paint);
    block(frame,.674*s,.535,.243,.053,.673,.05);
  }
  const rear=new THREE.Group();rear.rotation.y=pi;cabinet.add(rear);
  for(const s of [-1,1]){
    panel(rear,s*.343,.543,.227,.681,.689,.056,paint);
    panel(cabinet,s*.321,.456,.247,.63,.497,.061,paint);
    const x=.071*s,y=.55;
    ball(patina,x,y,.285,.029,.029,.006);
    ball(brass,x,y,.295,.013,.013,.017);
    ball(brass,x,y,.311,.022,.022,.014);
    ball(brass,x,y-.072,.284,.013,.022,.004);
    ball(shadow,x,y-.071,.289,.004,.01,.002,8);
    for(const Y of [.283,.626]){
      block(patina,.623*s,Y,.285,.052,.032,.007,.003);
      turn(brass,.643*s,Y,.286,[[.001,-.029],[.008,-.028],[.009,.027],[.001,.03]],10);
      ball(brass,.608*s,Y,.29,.004,.004,.003,8);
    }
    // Dovetailed drawer fronts with pressed half-shell pulls.
    block(frame,.321*s,.795,.26,.632,.151,.051,.006);
    block(end,.321*s,.796,.286,.564,.112,.013,.006);
    block(oak,.321*s,.796,.289,.548,.096,.024,.009);
    const X=.321*s;
    block(patina,X,.797,.306,.172,.04,.009,.004);
    for(const sign of [-1,1])ball(brass,X+.073*sign,.798,.314,.006,.006,.004,8);
    const shell=add(new THREE.SphereGeometry(1,16,6,0,pi,0,pi/2),brass,X,.778,.308);
    shell.scale.set(.066,.049,.041);
    tube(brass,Array.from({length:9},(_,k)=>[X+.067*Math.cos(pi*k/8),.776,.307+.041*Math.sin(pi*k/8)]),.004);
  }
  block(rim,0,.718,.265,1.303,.021,.045);
  block(end,0,.898,0,1.472,.045,.566,.007);
  block(oak,0,.93,0,1.537,.052,.616,.012);
  for(const s of [-1,1])block(oak,.728*s,.954,0,.061,.008,.583,.003);
  // The rack is shallower than the worktop. Its sides sweep down into two corbels.
  for(let i=0;i<15;i++){
    const x=(i-7)*.09;
    block(i%4===0?pine:back,x,1.504,-.249,.089,1.095,.028,.003);
  }
  for(const s of [-1,1]){
    const shape=new THREE.Shape();
    shape.moveTo(-.272,0);shape.lineTo(.149,0);shape.lineTo(.149,.05);
    shape.bezierCurveTo(.14,.088,.044,.046,.035,.146);
    shape.bezierCurveTo(.03,.214,-.054,.21,-.054,.325);
    shape.bezierCurveTo(-.054,.465,.048,.413,.053,.551);
    shape.lineTo(.053,1.096);shape.lineTo(-.272,1.096);
    ornament(shape,.048,frame,.665*s+.024,.96,0,.005).rotation.y=-pi/2;
    block(rim,.686*s,1.785,.051,.02,.49,.025);
    block(frame,.686*s,.983,-.055,.071,.058,.43,.007);
    block(oak,.686*s,1.016,-.055,.073,.014,.412,.005);
  }
  for(const y of [1,1.52,2.015])block(frame,0,y,-.273,1.392,.075,.035);
  block(end,0,1.512,-.101,1.398,.042,.334,.006);
  block(oak,0,1.532,-.097,1.419,.024,.35,.005);
  block(oak,0,1.563,-.063,1.313,.029,.024,.004);
  block(frame,0,2.051,-.099,1.446,.06,.385,.008);
  block(rim,0,2.083,-.098,1.472,.018,.398);
  block(end,0,2.101,-.1,1.493,.03,.417,.007);
  block(oak,0,2.131,-.097,1.537,.036,.422,.009);
  const valance=new THREE.Shape();
  valance.moveTo(-.644,2.035);valance.lineTo(-.644,1.918);
  valance.bezierCurveTo(-.592,1.92,-.607,1.978,-.50,1.972);
  valance.bezierCurveTo(-.374,1.958,-.414,2.035,-.136,1.993);
  valance.bezierCurveTo(-.091,1.989,-.082,1.951,0,1.956);
  valance.bezierCurveTo(.082,1.951,.091,1.989,.136,1.993);
  valance.bezierCurveTo(.414,2.035,.374,1.958,.5,1.972);
  valance.bezierCurveTo(.607,1.978,.592,1.92,.644,1.918);
  valance.lineTo(.644,2.035);
  ornament(valance,.021,paint,0,0,.027);
  block(rim,0,2.022,.063,1.416,.02,.024);
  // Slip-banded dishes rest on their edges behind the shelf fillet.
  for(let i=0;i<4;i++){
    const plate=new THREE.Group();plate.position.set((i-1.5)*.315,1.681,-.144);
    plate.rotation.x=pi/2-.29;cabinet.add(plate);
    const dye=[cobalt,madder,cobalt,cobalt][i];
    const part=(m,p)=>turn(m,0,0,0,p,32,plate);
    part(bone,[[.001,-.017],[.087,-.017],[.123,0],[.148,.018],[.149,.024],[.145,.027],[.133,.023]]);
    part(dye,[[.133,.023],[.12,.016]]);
    part(bone,[[.12,.016],[.092,0]]);
    part(dye,[[.092,0],[.087,-.002]]);
    part(bone,[[.087,-.002],[.001,-.002]]);
    part(ochre,[[.022,-.001],[.001,-.001]]);
    for(let k=0;k<8;k++){
      const a=pi*k/4;
      const leaf=ball(dye,.051*Math.sin(a),-.001,.051*Math.cos(a),.009,.0018,.024,8,plate);
      leaf.rotation.y=a;
    }
  }
  // Three teacups hang by their handles from copper hooks.
  for(let i=0;i<3;i++){
    const x=(i-1)*.188;
    tube(brass,[[x,1.5,-.035],[x,1.426,-.035],[x,1.406,-.017],[x,1.419,.005]],.006);
    const cup=new THREE.Group();cabinet.add(cup);
    cup.position.set(x-.043,1.342,-.016);cup.rotation.z=.44;
    const part=(m,p)=>turn(m,0,0,0,p,18,cup);
    part(bone,[[.001,0],[.035,0],[.044,.009],[.055,.072]]);
    part(i===1?madder:cobalt,[[.055,.072],[.056,.084],[.052,.085]]);
    part(bone,[[.052,.085],[.039,.013],[.001,.013]]);
    tube(bone,[[.042,.011,0],[.077,.018,0],[.082,.053,0],[.053,.067,0]],.006,cup,10);
  }
  // Pitcher, lidded crock and stacked serving bowls.
  const jug=(m,p)=>turn(m,-.471,.956,-.035,p,26);
  jug(celadon,[[.001,0],[.08,0],[.085,.013],[.083,.027],[.112,.062],[.126,.134],[.122,.168],[.113,.193]]);
  jug(bone,[[.113,.193],[.097,.214],[.077,.232]]);
  jug(celadon,[[.077,.232],[.066,.25],[.071,.293],[.079,.301],[.079,.314],[.068,.315],[.06,.258],[.05,.173],[.001,.17]]);
  tube(celadon,[[-.404,1.222,-.035],[-.333,1.215,-.035],[-.315,1.175,-.035],[-.335,1.126,-.035],[-.357,1.095,-.035]],.015);
  const jar=(m,p)=>turn(m,-.20,.956,.027,p,22);
  jar(bone,[[.001,0],[.077,0],[.085,.012],[.085,.138],[.078,.154],[.065,.159],[.065,.17]]);
  jar(madder,[[.065,.162],[.073,.166],[.073,.176],[.063,.183],[.022,.193],[.012,.194],[.02,.21],[.015,.22],[.001,.221]]);
  jar(madder,[[.0852,.034],[.0853,.041]]);
  for(let i=0;i<4;i++){
    const bowl=(m,p)=>turn(m,.404,.956+.032*i,.014,p,26);
    bowl(bone,[[.001,0],[.067,0],[.07,.012],[.109,.032],[.137,.069],[.143,.087]]);
    bowl(i%2?cobalt:celadon,[[.143,.087],[.147,.103],[.142,.107],[.138,.106]]);
    bowl(bone,[[.138,.106],[.121,.066],[.087,.035],[.055,.023],[.001,.023]]);
  }
  return cabinet;
}
