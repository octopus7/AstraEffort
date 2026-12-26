import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.573,0.34,1];

export function createProp() {
  const group = new THREE.Group(), v = (x,y,z) => new THREE.Vector3(x,y,z);
  const tau = Math.PI*2, X = v(1,0,0), Y = v(0,1,0), Z = v(0,0,1);
  const finish = (name,color,metalness=.38,roughness=.42) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function put(g,m,x,y,z) {
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z);
    group.add(o);
    return o;
  }
  function box(x,y,z,w,h,d,m,r=0) {
    return put(r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function turn(x,y,z,axis,path,m,n=32) {
    const g = new THREE.LatheGeometry(path.map(([r,t])=>new THREE.Vector2(r,t)),n);
    const o = put(g,m,x,y,z);
    o.quaternion.setFromUnitVectors(Y,axis);
    return o;
  }
  function rod(a,b,r,m,n=12,end=r) {
    const start = v(...a), delta = v(...b).sub(start), mid = start.addScaledVector(delta,.5);
    const o = put(new THREE.CylinderGeometry(end,r,delta.length(),n),m,...mid);
    o.quaternion.setFromUnitVectors(Y,delta.normalize());
    return o;
  }
  function disc(x,y,z,axis,r,h,m,n=24,end=r) {
    const o = put(new THREE.CylinderGeometry(end,r,h,n),m,x,y,z);
    o.quaternion.setFromUnitVectors(Y,axis);
    return o;
  }
  function strip(a,b,w,d,m,r=0) {
    const delta = v(...b).sub(v(...a)), mid = v(...a).addScaledVector(delta,.5);
    const o = box(...mid,w,delta.length(),d,m,r);
    o.quaternion.setFromUnitVectors(Y,delta.normalize());
    return o;
  }
  function plate(points,z,d,m,b=.009) {
    const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:d-b*2,bevelEnabled:b>0,bevelSegments:1,
      bevelThickness:b,bevelSize:b,curveSegments:12});
    return put(g,m,0,0,z-d/2+b);
  }
  function pipe(points,r,m,bend=.09,n=10) {
    const p = points.map(a=>v(...a)), path = new THREE.CurvePath();
    let prev = p[0];
    for(let i=1;i<p.length-1;i++){
      const a=p[i], len=Math.min(bend,.48*a.distanceTo(p[i-1]),.48*a.distanceTo(p[i+1]));
      const l=a.clone().addScaledVector(p[i-1].clone().sub(a).normalize(),len);
      const h=a.clone().addScaledVector(p[i+1].clone().sub(a).normalize(),len);
      path.add(new THREE.LineCurve3(prev,l));
      path.add(new THREE.QuadraticBezierCurve3(l,a,h));
      prev=h;
    }
    path.add(new THREE.LineCurve3(prev,p.at(-1)));
    // Equal segment budgets keep the elbows round even on long steam runs.
    const count=path.curves.length;
    for(const method of ['getPoint','getTangent']){
      path[method+'At']=(t,out)=>{
        const i=Math.min(count-1,Math.floor(count*t));
        return path.curves[i][method](count*t-i,out);
      };
    }
    return put(new THREE.TubeGeometry(path,count*6,r,n,false),m,0,0,0);
  }

  const sea=finish('Sea green engine enamel',0x186058,.365,.375);
  const surf=finish('Light green cast rims',0x367f71,.355,.37);
  const deep=finish('Shaded iron webs',0x103f42,.39,.43);
  const jacket=finish('Bottle green cylinders',0x18504b,.39,.365);
  const white=finish('Ivory enamel',0xe3d4af,.22,.39);
  const red=finish('Oxide red motion parts',0xa63526,.4,.38);
  const edge=finish('Red lead rim',0xd0573b,.37,.39);
  const steel=finish('Machined crank steel',0x96a9a9,.73,.3);
  const polished=finish('Piston rod chrome',0xcbd0c1,.77,.24);
  const dark=finish('Parkerized hardware',0x25353b,.58,.43);
  const gray=finish('Gunmetal guides',0x52676c,.64,.385);
  const copper=finish('Annealed copper',0xc47643,.68,.29);
  const bronze=finish('Patinated bearings',0x936336,.64,.37);
  const brass=finish('Polished English brass',0xe3ac51,.73,.28);
  const rubber=finish('Carbon gaskets',0x172328,.2,.68);

  // A short ship engine bedplate with open throws between its three journals.
  box(0,.059,0,3,.118,1.482,dark,.025);
  box(0,.127,0,2.953,.059,1.441,sea,.014);
  for(const s of [-1,1]){
    box(0,.218,s*.544,2.859,.176,.271,sea,.027);
    box(0,.297,s*.544,2.909,.048,.305,surf,.011);
    for(const [x,w] of [[-.658,.846],[.595,.997]]){
      box(x,.221,s*.672,w,.111,.038,deep,.017);
      box(x,.226,s*.693,w-.089,.059,.017,sea,.008);
    }
    for(const x of [-1.314,-.114,1.315]){
      box(x,.207,s*.665,.166,.123,.13,sea,.016);
      disc(x,.28,s*.674,Y,.05,.041,bronze,6);
      disc(x,.306,s*.674,Y,.026,.024,steel,10);
    }
  }
  const bases=[-1.24,-.077,1.229];
  const y0=.675;
  for(const x of bases){
    box(x,.238,0,.331,.182,1.294,sea,.024);
    box(x,.368,0,.311,.126,.619,deep,.023);
    box(x,.505,0,.275,.181,.526,sea,.022);
    box(x,.608,0,.327,.088,.606,gray,.013);
    box(x,.667,0,.319,.039,.598,bronze,.007);
    box(x,.738,0,.311,.116,.609,gray,.019);
    disc(x,y0,0,X,.167,.312,gray);
    disc(x,y0,0,X,.131,.359,bronze);
    disc(x,y0,0,X,.101,.378,brass);
    for(const z of [-.233,.233]){
      disc(x,.823,z,Y,.046,.057,brass,6);
      disc(x,.861,z,Y,.025,.034,dark,10);
    }
  }
  for(const [start,end] of [[-1.713,-.848],[-.475,.406],[.756,1.667]]){
    disc((start+end)/2,y0,0,X,.081,end-start,steel,24);
  }

  // Opposite end fittings. A bolted propeller shaft coupling and barring wheel.
  disc(-1.584,y0,0,X,.153,.199,gray,20);
  disc(-1.689,y0,0,X,.247,.095,dark,32);
  disc(-1.734,y0,0,X,.23,.039,steel,32);
  disc(-1.759,y0,0,X,.112,.029,gray);
  disc(-1.774,y0,0,X,.079,.012,rubber);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    disc(-1.757,y0+.183*Math.cos(a),.183*Math.sin(a),X,.023,.035,bronze,6);
  }
  const fx=1.614;
  turn(fx,y0,0,X,[[.47,-.095],[.485,-.108],[.575,-.108],[.586,-.098],
    [.586,.098],[.575,.108],[.485,.108],[.47,.095],[.47,-.095]],red,48);
  turn(fx,y0,0,X,[[.566,-.11],[.591,-.11],[.606,-.093],[.606,.093],
    [.591,.11],[.566,.11],[.566,-.11]],steel,48);
  disc(fx,y0,0,X,.141,.26,red,28);
  disc(fx,y0,0,X,.118,.282,bronze,28);
  disc(fx,y0,0,X,.084,.321,dark,16);
  disc(fx+.164,y0,0,X,.063,.027,steel,8);
  for(let i=0;i<6;i++){
    const a=(i+.25)*tau/6, c=Math.cos(a), s=Math.sin(a);
    rod([fx,y0+.096*c,.096*s],[fx,y0+.494*c,.494*s],.055,red,10,.036);
    disc(fx+.116,y0+.522*c,.522*s,X,.018,.021,dark,8);
    disc(fx+.137,y0+.118*c,.118*s,X,.017,.023,brass,6);
  }
  put(new THREE.TorusGeometry(.489,.01,6,48),edge,fx+.108,y0,0).rotation.y=Math.PI/2;

  // Turned stanchions in front. The rear is carried on webbed, stayed castings.
  const sockets=[[.116,.307],[.124,.328],[.124,.366],[.096,.396],[.093,.488],
    [.111,.504],[.111,.531],[.081,.553],[.081,.571],[0,.571]];
  for(const x of bases){
    turn(x,0,.519,Y,sockets,sea,18);
    disc(x,.386,.519,Y,.111,.023,surf,18);
    disc(x,.531,.519,Y,.113,.017,brass,18);
    disc(x,1.295,.519,Y,.077,1.486,white,18,.055);
    for(const y of [.593,1.91]){
      disc(x,y,.519,Y,.089,.036,bronze,18);
      disc(x,y+.016,.519,Y,.094,.019,brass,18);
    }
    turn(x,0,.519,Y,[[.063,1.936],[.082,1.966],[.099,1.972],[.099,2.019],
      [.133,2.044],[.133,2.104],[0,2.104]],sea,18);
    disc(x,2.042,.519,Y,.13,.022,surf,18);
    for(const dz of [-.086,.086]){
      plate([[x-.151,.312],[x+.151,.312],[x+.085,.748],[x+.064,1.766],
        [x+.119,2.076],[x-.119,2.076],[x-.064,1.766],[x-.085,.748]],
        -.478+dz,.079,sea,.009);
    }
    box(x,1.217,-.48,.084,1.755,.21,deep,.016);
    box(x,.402,-.48,.368,.158,.301,sea,.021);
    box(x,2.012,-.48,.306,.123,.313,sea,.019);
  }

  const cylinders=[[-.658,.438,-.65],[.585,.551,.921]];
  for(const [x,r,theta] of cylinders){
    // Forged rods on quartered cranks, slippers and rear guide frames.
    const y=y0+.247*Math.sin(theta),z=.247*Math.cos(theta);
    const cross=y+Math.sqrt(.82**2-z*z);
    for(const s of [-1,1]){
      const wx=x+s*.175;
      strip([wx,y-.014,z],[wx,y0-.77*(y-y0),-.77*z],.113,.217,red,.032);
      disc(wx,y,z,X,.108,.113,red,18);
      disc(wx,y0-.69*(y-y0),-.69*z,X,.134,.109,red,18);
      disc(wx,y0,0,X,.139,.118,edge,18);
      disc(wx+.051*s,y,z,X,.066,.05,steel,16);
      disc(wx+.078*s,y,z,X,.039,.029,bronze,6);
      const rail=x+s*.194;
      box(rail,1.546,-.259,.074,1.04,.191,gray,.013);
      box(rail,1.517,-.157,.091,.969,.045,steel,.009);
      box(x+s*.369,1.057,-.356,.526,.103,.318,sea,.013);
      box(rail,2.033,-.269,.155,.069,.276,sea,.013);
      disc(rail,1.06,-.185,Z,.028,.051,bronze,6);
      strip([x+s*.371,1.069,-.473],[x+s*.539,.568,-.473],.062,.126,surf,.009);
    }
    disc(x,y,z,X,.071,.358,steel,18);
    disc(x,y,z,X,.127,.239,gray,20);
    disc(x,y,z,X,.105,.261,brass,20);
    strip([x,y,z],[x,cross,0],.135,.146,steel,.022);
    strip([x,y+.091,z+.04],[x,cross-.064,.083],.074,.016,gray,.008);
    box(x,y,z,.23,.132,.272,dark,.019);
    for(const s of [-1,1]){
      disc(x+s*.076,y+.075,z+.095,Y,.028,.038,bronze,6);
      disc(x+s*.076,y+.099,z+.095,Y,.017,.018,steel,8);
    }
    box(x,cross,-.074,.45,.237,.186,gray,.027);
    disc(x,cross,0,X,.103,.38,bronze,20);
    disc(x,cross,0,X,.072,.447,polished,18);
    box(x,cross,.064,.291,.149,.112,steel,.015);
    for(const s of [-1,1])disc(x+s*.096,cross,.121,Z,.031,.026,brass,6);
    rod([x,cross+.037,0],[x,2.164,0],.056,polished,18);
    disc(x,cross+.124,0,Y,.098,.051,bronze,8);
    disc(x,2.018,0,Y,.183,.14,gray);
    disc(x,1.94,0,Y,.131,.067,bronze,16);
    disc(x,1.904,0,Y,.101,.032,brass,16);
    disc(x,1.873,0,Y,.081,.031,dark,16);
    // Eccentric and valve stem on the rear side.
    const ex=x-.297;
    disc(ex,y0-.031,-.039,X,.138,.076,bronze,18);
    disc(ex,y0-.031,-.039,X,.106,.094,gray,18);
    rod([ex,y0-.031,-.116],[ex,1.306,-.372],.022,bronze);
    disc(ex,1.306,-.372,X,.048,.081,brass,12);
    rod([ex,1.306,-.372],[ex,2.187,-.372],.023,steel);
  }

  // Compound expansion. Smaller high pressure cylinder and larger low pressure one.
  box(0,2.121,0,2.812,.144,1.334,sea,.031);
  box(0,2.183,0,2.851,.044,1.363,surf,.012);
  box(0,2.218,0,2.815,.048,1.33,deep,.011);
  for(const x of bases){
    for(const s of [-1,1]){
      disc(x,2.25,s*.553,Y,.047,.055,bronze,6);
      disc(x,2.287,s*.553,Y,.025,.033,steel,10);
    }
  }
  for(const [x,r] of cylinders){
    disc(x,2.659,0,Y,r,.859,jacket,40);
    for(let i=0;i<20;i++){
      const a=(i+.5)*tau/20;
      box(x+(r-.003)*Math.sin(a),2.652,(r-.003)*Math.cos(a),.028,.639,.034,sea).rotation.y=a;
    }
    for(const y of [2.298,3.032]){
      disc(x,y,0,Y,r+.059,.107,sea,40);
      disc(x,y+.031,0,Y,r+.066,.034,surf,40);
      disc(x,y-.039,0,Y,r+.063,.023,bronze,40);
    }
    for(const y of [2.408,2.922]){
      disc(x,y,0,Y,r+.031,.045,brass,40);
      disc(x,y+.024,0,Y,r+.032,.012,bronze,40);
    }
    for(let i=0;i<12;i++){
      const a=(i+.5)*tau/12;
      const dx=(r+.012)*Math.sin(a),dz=(r+.012)*Math.cos(a);
      disc(x+dx,3.118,dz,Y,.031,.076,bronze,6);
      disc(x+dx,3.167,dz,Y,.018,.028,steel,10);
      disc(x+dx,2.343,dz,Y,.028,.035,bronze,6);
    }
    turn(x,3.08,0,Y,[[r-.041,0],[r-.041,.051],[r-.091,.071],[r*.52,.088],
      [r*.339,.116],[r*.282,.134],[0,.134]],surf,36);
    disc(x,3.137,0,Y,r-.062,.019,brass,40);
    disc(x,3.215,0,Y,r*.35,.046,deep,24);
    disc(x,3.243,0,Y,.093,.041,bronze,18);
    disc(x,3.274,0,Y,.063,.038,brass,8);
    for(const s of [-1,1]){
      const tx=x+s*.51*r;
      disc(tx,3.189,.18,Y,.047,.088,bronze,12);
      put(new THREE.TorusGeometry(.052,.014,6,18),brass,tx,3.25,.18);
    }
    // Cylinder cocks, copper drain and a brass test valve.
    const px=x-(r+.037)*.344, pz=(r+.037)*.932;
    disc(px,2.647,pz-.038,Z,.089,.133,bronze,16);
    disc(px,2.647,pz+.047,Z,.062,.071,brass,8);
    disc(px,2.647,pz+.086,Z,.036,.038,dark,12);
    rod([px-.089,2.699,pz+.108],[px+.084,2.598,pz+.108],.015,brass,10);
    pipe([[px,2.615,pz+.048],[px,2.492,pz+.048],[px+.146,2.492,pz+.048],
      [px+.146,2.254,pz+.048]],.013,copper,.043,8);
  }

  // Valve chests, receiver crossover and service pipework.
  for(const s of [-1,1]){
    const x=1.206*s;
    box(x,2.646,0,.357,.771,.583,sea,.053);
    box(1.383*s,2.646,0,.048,.795,.63,bronze,.011);
    box(1.431*s,2.646,0,.059,.741,.59,surf,.016);
    box(1.47*s,2.646,0,.049,.609,.422,deep,.018);
    box(1.495*s,2.646,0,.019,.528,.344,sea,.008);
    for(const z of [-.226,.226])for(const y of [2.353,2.647,2.941])
      disc(1.47*s,y,z,X,.027,.037,brass,6);
    disc(x,3.017,0,Y,.088,.067,bronze,16);
    disc(x,3.087,0,Y,.052,.095,brass,12);
    disc(x,3.143,0,Y,.079,.04,bronze,16);
    disc(x,3.174,0,Y,.023,.046,brass,10);
  }
  pipe([[-.652,2.784,-.262],[-.652,2.784,-.67],[-.652,3.379,-.67],
    [.598,3.379,-.67],[.598,2.784,-.67],[.598,2.784,-.315]],.095,copper,.17,14);
  for(const x of [-.652,.598]){
    disc(x,3.064,-.67,Y,.134,.084,bronze,20);
    disc(x,3.061,-.67,Y,.138,.029,brass,20);
  }
  for(const x of [-.088,-.011])disc(x,3.379,-.67,X,.144,.069,bronze,20);
  disc(-.049,3.379,-.67,X,.129,.029,dark,20);
  pipe([[-1.198,2.746,.16],[-1.198,2.746,.523],[-1.58,2.746,.523],[-1.58,1.172,.523]],
    .079,copper,.137,14);
  disc(-1.198,2.746,.323,Z,.124,.081,bronze,18);
  disc(-1.198,2.746,.375,Z,.112,.033,brass,18);
  for(const y of [1.19,1.29,2.336]){
    disc(-1.58,y,.523,Y,.126,.073,bronze,20);
    disc(-1.58,y+.035,.523,Y,.121,.023,brass,20);
  }
  disc(-1.58,1.145,.523,Y,.077,.021,rubber,20);
  box(-1.403,2.162,.522,.372,.098,.106,sea,.012);
  disc(-1.58,1.715,.523,Y,.118,.218,gray,18);
  disc(-1.58,1.715,.655,Z,.067,.214,brass,16);
  pipe([[1.233,2.757,-.136],[1.233,2.757,-.801],[1.233,1.328,-.801]],
    .115,gray,.178,16);
  for(const y of [1.348,2.097,2.461]){
    disc(1.233,y,-.801,Y,.15,.079,dark,20);
    disc(1.233,y+.036,-.801,Y,.156,.019,bronze,20);
  }
  disc(1.233,1.299,-.801,Y,.11,.021,rubber,20);
  box(1.233,2.101,-.668,.145,.083,.278,sea,.013);

  // Reversing screw and the smaller inlet stop wheel.
  const hx=1.216,hy=1.456;
  box(hx,hy,.55,.227,.208,.266,sea,.039);
  disc(hx,hy,.673,Z,.13,.123,bronze,20);
  disc(hx,hy,.722,Z,.096,.158,brass,20);
  disc(hx,hy,.797,Z,.044,.174,dark,16);
  for(const [x,y,z,r] of [[hx,hy,.885,.254],[-1.58,1.715,.778,.166]]){
    put(new THREE.TorusGeometry(r,.019,8,32),red,x,y,z);
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      rod([x,y,z-.01],[x+r*Math.sin(a),y+r*Math.cos(a),z],.023,edge,8,.013);
    }
    disc(x,y,z,Z,.062,.069,red,18);
    disc(x,y,z+.043,Z,.038,.043,brass,8);
    disc(x,y,z+.069,Z,.018,.019,dark,10);
  }
  rod([hx,hy+.254,.882],[hx,hy+.254,1.031],.018,brass,10);
  disc(hx,hy+.254,.993,Z,.029,.109,dark,14);
  disc(hx,hy+.254,1.049,Z,.021,.012,brass,12);
  rod([hx,hy+.066,.608],[hx,2.094,.608],.023,steel);
  pipe([[-1.257,.52,.555],[-1.257,.52,.69],[1.233,.52,.69],[1.233,.52,.556]],.022,copper,.076,8);
  for(const x of bases){
    disc(x,.52,.616,Z,.04,.173,bronze,12);
    disc(x,.52,.711,Z,.032,.036,brass,6);
  }

  // Batch the static castings by finish and retain per-face normals and UVs.
  const parts = new Map();
  for(const o of group.children){
    o.updateMatrix();
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    if(!parts.has(o.material)) parts.set(o.material,[]);
    parts.get(o.material).push(g.applyMatrix4(o.matrix));
  }
  group.clear();
  for(const [mat,geos] of parts){
    const piece = new THREE.Mesh(mergeGeometries(geos),mat);
    piece.name = mat.name;
    group.add(piece);
  }
  return group;
}
