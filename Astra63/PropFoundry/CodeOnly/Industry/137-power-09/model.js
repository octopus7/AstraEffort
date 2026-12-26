import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.51,0.277,1];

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
  function ball(x,y,z,r,m,n=16) {
    return put(new THREE.SphereGeometry(r,n,Math.ceil(n*.65)),m,x,y,z);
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

  const cast=finish('Prussian blue ironwork',0x305264,.38,.43);
  const rim=finish('Worn cast ribs',0x547784,.38,.42);
  const blue=finish('Hollow cast webs',0x1e3746,.43,.47);
  const red=finish('Oxide red cylinder',0xa13b2c,.37,.4);
  const enamel=finish('Scarlet valve enamel',0xca503a,.32,.33);
  const gold=finish('Honey brass',0xd9a14e,.7,.29);
  const key=finish('Hammered bronze',0xa36a37,.62,.4);
  const dust=finish('Worn silver edges',0xc1c0ac,.66,.31);
  const copper=finish('Aged copper pipe',0xba6438,.64,.33);
  const gray=finish('Forged steel',0x4d585b,.63,.41);
  const steel=finish('Scoured dies',0x929a99,.73,.29);
  const chrome=finish('Ground piston rod',0xc7cec6,.8,.22);
  const dark=finish('Tempered iron',0x29373d,.62,.44);
  const gasket=finish('Graphite packing',0x18252c,.21,.65);
  const ivory=finish('Porcelain dial',0xffeabe,.14,.43);

  // The impact block sits independently of the steam hammer's two side frames.
  function anvil(layers,mat){
    const pts=[], idx=[];
    for(let i=0;i<layers.length;i++){
      const [y,w,d,c]=layers[i];
      for(const [x,z] of [[w-c,d],[w,d-c],[w,c-d],[w-c,-d],[c-w,-d],[-w,c-d],[-w,d-c],[c-w,d]])
        pts.push(x,y,z);
      if(i)for(let j=0;j<8;j++){
        const a=(i-1)*8+j,b=(i-1)*8+(j+1)%8;
        idx.push(a,b,b+8,b+8,a+8,a);
      }
    }
    const t=(layers.length-1)*8;
    for(let i=1;i<7;i++)idx.push(0,i+1,i,t,t+i,t+i+1);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setIndex(idx);
    const flat=g.toNonIndexed();
    flat.computeVertexNormals();
    const uv=[];
    for(let i=0;i<flat.attributes.position.count;i++)
      uv.push(flat.attributes.position.getX(i),flat.attributes.position.getY(i)+flat.attributes.position.getZ(i));
    flat.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    put(flat,mat,0,0,0);
  }
  anvil([[0,.65,.78,.135],[.126,.65,.78,.135],[.18,.612,.745,.13],[.245,.598,.736,.126]],dark);
  anvil([[.218,.59,.723,.126],[.275,.59,.723,.126],[.323,.548,.692,.135],
    [.622,.456,.59,.095],[.715,.455,.59,.092],[.751,.437,.575,.081]],gray);
  anvil([[.642,.471,.605,.096],[.701,.471,.605,.096],[.724,.447,.588,.096]],steel);
  box(0,.788,0,.928,.163,1.012,dark,.037);
  box(0,.913,0,.57,.135,.871,gray,.015);
  box(0,.996,0,.663,.135,.879,steel,.013);
  box(0,1.069,0,.636,.032,.852,dust,.008);
  for(const s of [-1,1]){
    box(.338*s,.898,0,.108,.071,.937,key,.009);
    for(const z of [-.488,.488])disc(.367*s,.878,z,Y,.047,.044,steel,6);
    box(0,.441,s*.669,.386,.147,.042,dark,.017).rotation.x=s*-.31;
    box(0,.43,s*.692,.238,.063,.04,gasket,.009).rotation.x=s*-.31;
  }

  // Broad splayed standards under one continuous cored, arched entablature.
  const outer=[[1.436,.288],[1.395,.509],[1.263,.928],[1.111,1.862],[1.038,2.635],
    [1.007,2.924],[.954,3.076],[.833,3.185],[.647,3.222]];
  const inner=[[.701,.288],[.672,.511],[.608,.946],[.594,1.292],[.594,2.379],
    [.575,2.573],[.519,2.706],[.426,2.82],[.275,2.897],[.128,2.927]];
  const mirror=path=>path.map(([x,y])=>[-x,y]);
  plate([...outer,...mirror(outer).reverse(),...mirror(inner),...inner.slice().reverse()],0,.755,cast,.036);
  for(const side of [-1,1]){
    const pos=p=>p.map(([x,y])=>[side*x,y]);
    const x=side*1.074;
    box(x,.074,0,.816,.148,1.474,dark,.027);
    box(x,.197,0,.788,.165,1.433,cast,.032);
    box(x,.288,0,.763,.062,1.39,rim,.016);
    box(x,.369,0,.726,.13,1.038,cast,.032);
    for(const dir of [-1,1]){
      for(const dx of [-.256,.256]){
        disc(x+dx,.337,dir*.596,Y,.079,.048,gray,12);
        disc(x+dx,.394,dir*.596,Y,.059,.085,key,6);
        disc(x+dx,.453,dir*.596,Y,.033,.052,steel,10);
      }
      const z=dir*.396;
      plate(pos([[.701,.392],[1.391,.392],[1.311,.649],[1.197,1.04],[1.063,1.88],
        [.976,2.769],[.927,2.948],[.811,3.092],[.623,3.11],[.618,1.264]]),z,.091,rim,.014);
      plate(pos([[.777,.539],[1.258,.539],[1.131,.978],[.981,1.824],
        [.902,2.643],[.836,2.851],[.729,2.885],[.716,1.294]]),dir*.443,.025,blue,.008);
      plate(pos([[.809,.591],[1.187,.591],[1.075,.977],[.935,1.791],
        [.852,2.643],[.783,2.718],[.767,1.242]]),dir*.458,.021,cast,.006);
      plate(pos([[.925,.583],[1.049,.583],[.887,1.694],[.804,2.46],[.804,1.76]]),
        dir*.483,.057,rim,.009);
      for(const [px,y] of [[1.119,.484],[.827,.484],[.816,2.992]])
        disc(side*px,y,dir*.47,Z,.044,.074,key,6);
    }
    // Replaceable ram guide strips and their clamping bolts.
    box(.573*side,1.959,0,.123,1.512,.786,blue,.018);
    box(.505*side,1.951,0,.043,1.443,.523,steel,.007);
    for(const dir of [-1,1]){
      box(.533*side,1.948,dir*.354,.139,1.492,.102,gray,.011);
      for(const y of [1.327,1.718,2.128,2.534]){
        disc(.531*side,y,dir*.421,Z,.046,.042,key,6);
        disc(.531*side,y,dir*.449,Z,.024,.021,steel,10);
      }
    }
    // Tapered lateral cheeks thicken towards the foot.
    const edge=[[1.41,.493],[1.274,.93],[1.12,1.866],[1.049,2.646],[1.018,2.901]];
    for(const z of [-.281,.281]){
      for(let i=1;i<edge.length;i++){
        strip([edge[i-1][0]*side,edge[i-1][1],z],[edge[i][0]*side,edge[i][1],z],.056,.064,rim,.012);
      }
    }
    for(const [dx,y] of [[1.376,.638],[1.253,1.068],[1.174,1.545],[1.107,2.035],[1.061,2.578]]){
      disc(dx*side,y,0,X,.078,.085,blue,12);
      disc((dx+.052)*side,y,0,X,.046,.049,key,6);
    }
  }
  for(const dir of [-1,1]){
    plate([[-.753,3.127],[-.607,2.742],[-.49,2.86],[-.336,2.95],[-.165,2.993],[.165,2.993],
      [.336,2.95],[.49,2.86],[.607,2.742],[.753,3.127]],dir*.394,.076,rim,.014);
    box(0,3.184,dir*.393,1.987,.138,.166,cast,.024);
    box(0,3.252,dir*.39,2.057,.04,.204,rim,.009);
    for(const x of [-.805,-.423,0,.423,.805])
      disc(x,3.185,dir*.484,Z,.045,.044,steel,6);
  }

  // Ram, removable wedges, upper and lower striking faces.
  disc(0,2.62,0,Y,.156,1.045,chrome,32);
  disc(0,2.866,0,Y,.274,.191,gray);
  disc(0,2.773,0,Y,.243,.061,gold);
  disc(0,2.729,0,Y,.19,.038,dark);
  box(0,1.937,0,.953,.682,.669,dark,.05);
  box(0,1.978,0,.858,.673,.785,gray,.039);
  box(0,2.254,0,.877,.082,.805,steel,.013);
  disc(0,2.318,0,Y,.285,.089,dark);
  disc(0,2.373,0,Y,.222,.066,key);
  disc(0,2.41,0,Y,.198,.032,gold);
  box(0,1.651,0,.879,.14,.835,dark,.022);
  box(0,1.549,0,.627,.128,.749,steel,.013);
  box(0,1.484,0,.579,.027,.732,dust,.006);
  for(const side of [-1,1]){
    box(0,1.947,side*.397,.477,.148,.051,dark,.017);
    box(-.024,1.952,side*.424,.341,.085,.039,key,.009);
    for(const x of [-.335,.335])for(const y of [1.781,2.125])
      disc(x,y,side*.406,Z,.042,.047,steel,6);
    box(side*.38,1.557,0,.089,.063,.866,key,.007);
  }

  // Ribbed steam cylinder, removable crown and twelve hold-downs.
  box(0,3.261,0,1.769,.169,.985,cast,.035);
  box(0,3.344,0,1.751,.058,.985,dark,.009);
  for(const x of [-.757,.757])for(const z of [-.362,.362]){
    disc(x,3.396,z,Y,.077,.082,key,6);
    disc(x,3.451,z,Y,.039,.043,steel,10);
  }
  disc(0,3.892,0,Y,.533,1.052,red,40);
  for(let i=0;i<24;i++){
    const a=tau*(i+.5)/24, x=Math.sin(a),z=Math.cos(a);
    box(x*.532,3.933,z*.532,.064,.771,.047,enamel,.017).rotation.y=a;
  }
  for(const y of [3.443,4.395]){
    disc(0,y,0,Y,.644,.129,red,40);
    disc(0,y+.031,0,Y,.649,.036,key,40);
    disc(0,y+.064,0,Y,.631,.028,gold,40);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      disc(.581*Math.sin(a),y+.092,.581*Math.cos(a),Y,.037,.054,steel,6);
    }
  }
  for(const y of [3.585,4.302])disc(0,y,0,Y,.574,.032,gold,40);
  turn(0,4.485,0,Y,[[.514,0],[.514,.038],[.487,.06],[.343,.111],[.232,.132],
    [.184,.164],[.184,.195],[0,.195]],red,40);
  disc(0,4.688,0,Y,.196,.033,key,24);
  disc(0,4.727,0,Y,.119,.062,gold,8);
  disc(0,4.772,0,Y,.07,.048,dark,12);
  
  // Steam inlet and throttle on one side, valve chest and trip rod on the other.
  box(.616,3.922,0,.34,.856,.441,red,.048);
  box(.794,3.922,0,.079,.918,.505,key,.013);
  box(.864,3.922,0,.087,.845,.465,cast,.022);
  box(.913,3.922,0,.051,.726,.337,blue,.019);
  for(const y of [3.579,3.924,4.265])for(const s of [-1,1])
    disc(.922,y,.189*s,X,.031,.05,gold,6);
  disc(.704,3.872,.328,Z,.097,.427,gray);
  disc(.704,3.872,.565,Z,.081,.083,gold);
  strip([.704,3.872,.602],[1.126,3.805,.602],.079,.053,gray,.009);
  rod([1.126,3.805,.602],[1.081,1.643,.579],.03,steel);
  disc(1.081,1.643,.39,Z,.104,.458,cast,16);
  disc(1.081,1.643,.622,Z,.078,.091,key,16);
  for(const [x,y] of [[.704,3.872],[1.126,3.805],[1.081,1.643]])
    disc(x,y,.666,Z,.044,.074,steel,6);
  strip([.915,1.698,.62],[1.458,1.374,.684],.081,.072,gray,.018);
  rod([1.458,1.374,.684],[1.598,1.292,1.064],.029,gold);
  rod([1.558,1.318,.969],[1.661,1.255,1.226],.057,red,16,.066);
  ball(1.664,1.254,1.226,.068,enamel,12);
  pipe([[-1.566,.345,-.094],[-1.566,3.96,-.094],[-.391,3.96,-.094]],.093,copper,.317,16);
  for(const y of [.383,.492,1.124,1.542,2.991,3.543]){
    disc(-1.566,y,-.094,Y,.143,.076,key,16);
    disc(-1.566,y+.045,-.094,Y,.126,.024,gold,16);
  }
  disc(-1.566,.338,-.094,Y,.085,.02,gasket,20);
  for(const y of [1.083,2.99])
    box(-1.31,y,-.094,.53,.112,.173,cast,.016);
  disc(-.601,3.96,-.094,X,.177,.14,key,18);
  disc(-.709,3.96,-.094,X,.15,.092,gold,18);
  disc(-1.566,1.334,-.094,Y,.135,.352,gray,16);
  disc(-1.566,1.334,.177,Z,.079,.445,key,12);
  disc(-1.566,1.334,.377,Z,.066,.09,gold,12);
  put(new THREE.TorusGeometry(.228,.025,8,32),red,-1.566,1.334,.393);
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    rod([-1.566,1.334,.393],[-1.566+.225*Math.sin(a),1.334+.225*Math.cos(a),.393],.014,enamel,8);
  }
  disc(-1.566,1.334,.44,Z,.035,.051,steel,6);
  pipe([[.72,3.924,-.17],[.72,3.924,-.65],[0,3.924,-.65],[0,2.675,-.65]],.089,gray,.128,14);
  disc(0,2.712,-.65,Y,.141,.092,key,20);
  disc(0,2.657,-.65,Y,.083,.019,gasket,16);
  pipe([[0,3.479,-.59],[0,3.479,-.861],[0,3.774,-.861],[0,3.774,-.619]],.019,copper,.062,8);

  // Water trap and Bourdon dial. Markings and pointer are separate geometry.
  pipe([[-.631,3.96,-.051],[-.631,3.96,.682],[-.631,3.639,.682],[-.318,3.639,.682],
    [-.318,3.884,.682]],.026,copper,.081,8);
  const gx=-.318,gy=3.982;
  disc(gx,gy,.616,Z,.227,.158,dark,32);
  disc(gx,gy,.699,Z,.219,.066,gold,36);
  disc(gx,gy,.734,Z,.183,.014,ivory,36);
  for(let i=0;i<=14;i++){
    const a=2.38*(i/7-1),c=Math.cos(a),s=Math.sin(a);
    box(gx+s*.146,gy+c*.146,.744,.011,i%2?.023:.038,.005,i>11?red:gasket).rotation.z=-a;
  }
  rod([gx-.038,gy-.032,.75],[gx+.099,gy+.078,.75],.009,dark,6);
  disc(gx,gy,.753,Z,.025,.012,key,12);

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
