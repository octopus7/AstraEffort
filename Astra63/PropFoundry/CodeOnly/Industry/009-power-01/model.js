import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.56,0.41,1];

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

  const green=finish('Malachite engine enamel',0x20645c,.36,.35);
  const lip=finish('Raised green mouldings',0x398170,.32,.36);
  const inset=finish('Recessed bottle-green panels',0x123f40,.36,.47);
  const dark=finish('Oiled gunmetal',0x28393f,.62,.36);
  const tire=finish('Skimmed blue steel',0x77888a,.75,.28);
  const iron=finish('Satin iron',0x486064,.64,.36);
  const steel=finish('Polished piston steel',0xb3b9af,.76,.23);
  const red=finish('Vermilion flywheel',0xa93927,.37,.36);
  const rim=finish('Worn red lead edges',0xcf593c,.38,.38);
  const gold=finish('Rolled brass',0xd6a151,.74,.28);
  const bronze=finish('Bronze journals',0x996330,.64,.37);
  const copper=finish('Drawn copper',0xc67445,.67,.33);
  const line=finish('Old ivory coach lines',0xf0cd84,.3,.47);
  const oak=[0x955330,0xa86438,0xb16a38,0x98522a].map((c,i)=>finish('Varnished lagging '+(i+1),c,.08,.5));

  // Pattern-maker's deep box bed with raised, inset panels and mounting studs.
  box(-.24,.069,0,4.27,.138,1.165,dark,.032);
  box(-.24,.15,0,4.21,.097,1.13,green,.022);
  box(-.24,.21,0,4.08,.064,1.01,lip,.019);
  box(-.24,.425,0,3.99,.425,.939,green,.049);
  for(const s of [-1,1]){
    for(const [x,w] of [[-1.513,1.14],[-.238,1.16],[1.04,1.14]]){
      const p=(a,b,c)=>[[x-a,.43-b+c],[x-a+c,.43-b],[x+a-c,.43-b],[x+a,.43-b+c],
        [x+a,.43+b-c],[x+a-c,.43+b],[x-a+c,.43+b],[x-a,.43+b-c]];
      plate(p(w*.5,.146,.064),s*.468,.039,lip);
      plate(p(w*.5-.03,.115,.05),s*.487,.016,inset,.005);
      plate(p(w*.5-.072,.081,.039),s*.491,.012,green,.004);
    }
    for(const x of [-2.22,-.929,.423,1.73]){
      box(x,.245,.524*s,.157,.1,.139,green,.024);
      disc(x,.313,.52*s,Y,.047,.056,bronze,6);
      disc(x,.344,.52*s,Y,.024,.021,tire,10);
    }
  }
  for(const s of [-1,1]){
    box(-.24+s*1.995,.432,0,.037,.283,.773,lip,.018);
    box(-.24+s*2.013,.432,0,.021,.228,.72,inset,.01);
    box(-.24+s*2.023,.432,0,.015,.166,.635,green,.007);
  }
  box(-.24,.628,0,4.11,.073,1.03,green,.019);
  box(-.24,.671,0,4.12,.021,1.018,gold,.007);
  box(-.24,.701,0,4.19,.058,1.077,inset,.012);
  box(-.24,.76,0,4.155,.089,1.064,green,.018);

  // Main wheel. Six curved spokes broaden where they join the nave and rim.
  const cx=1.104, cy=1.435, wz=-.782;
  function wheel(path,m,n=64){turn(cx,cy,wz,Z,path,m,n)}
  wheel([[1.119,-.128],[1.137,-.146],[1.292,-.146],[1.312,-.126],
         [1.312,.126],[1.292,.146],[1.137,.146],[1.119,.128],[1.119,-.128]],red);
  wheel([[1.291,-.153],[1.316,-.153],[1.341,-.132],[1.341,.132],
         [1.316,.153],[1.291,.153],[1.291,-.153]],tire);
  for(const s of [-1,1]){
    const edge=(a,b,t,m)=>{
      const loop=[[a,s*.144],[b,s*.144],[b,s*t],[a,s*t],[a,s*.144]];
      wheel(s>0?loop:loop.reverse(),m);
    };
    edge(1.14,1.182,.152,rim);
    edge(1.226,1.242,.149,line);
  }
  const arm=[[.125,-.107],[.294,-.072],[.5,-.015],[.765,.005],[.965,-.029],[1.14,-.098],
    [1.162,.092],[1.015,.071],[.811,.092],[.609,.112],[.385,.113],[.128,.095]];
  for(let i=0;i<6;i++){
    const a=(i+.085)*tau/6, c=Math.cos(a),s=Math.sin(a);
    const pos=(r,d)=>[cx+r*c-s*d,cy+r*s+c*d];
    plate(arm.map(([r,d])=>pos(r,d)),wz,.158,red,.017);
    for(const side of [-1,1]){
      const boss=pos(1.204,0);
      disc(...boss,wz+side*.158,Z,.03,.025,dark,6);
      disc(...pos(.198,0),wz+side*.188,Z,.031,.029,gold,6);
    }
  }
  disc(cx,cy,wz,Z,.262,.324,red,36);
  disc(cx,cy,wz,Z,.231,.361,rim,32);
  disc(cx,cy,wz,Z,.167,.398,bronze);
  disc(cx,cy,wz,Z,.119,.462,dark);
  disc(cx,cy,wz-.24,Z,.092,.043,tire);
  disc(cx,cy,wz-.266,Z,.046,.026,gold,6);

  // Split plummer blocks, each with a bronze shell, cap bolts and drip cup.
  function cup(x,y,z,k=1){
    turn(x,y,z,Y,[[.019*k,0],[.019*k,.049*k],[.048*k,.064*k],[.048*k,.143*k],
         [.061*k,.147*k],[.061*k,.167*k],[.033*k,.179*k],[.012*k,.198*k],[0,.198*k]],gold,12);
    disc(x,y+.105*k,z,Y,.051*k,.055*k,copper,12);
  }
  for(const s of [-1,1]){
    const z=.391*s;
    box(cx,.869,z,.949,.14,.31,inset,.029);
    const foot=[[cx-.419,.92],[cx-.35,1.004],[cx-.254,1.29],[cx+.254,1.29],
      [cx+.35,1.004],[cx+.419,.92]];
    plate(foot,z,.254,green,.019);
    plate([[cx-.256,.974],[cx-.145,1.19],[cx+.145,1.19],[cx+.256,.974]],s*.521,.022,inset,.008);
    box(cx,1.31,z,.647,.191,.308,green,.026);
    box(cx,1.411,z,.68,.035,.33,gold,.008);
    box(cx,1.488,z,.635,.123,.312,iron,.021);
    disc(cx,cy,z,Z,.185,.328,iron);
    disc(cx,cy,z,Z,.151,.354,bronze);
    disc(cx,cy,z,Z,.121,.366,gold);
    for(const d of [-1,1]){
      disc(cx+d*.242,1.575,z,Y,.05,.069,gold,6);
      disc(cx+d*.242,1.619,z,Y,.029,.037,dark,10);
    }
    cup(cx,1.6,z,.82);
    disc(cx,cy,s*.449,Z,.087,.629,steel);
  }
  // Overhung eccentric on the near side drives the steam-chest rocker.
  disc(cx,cy,.626,Z,.149,.074,dark);
  disc(cx-.048,cy+.037,.686,Z,.19,.114,bronze,32);
  disc(cx-.048,cy+.037,.75,Z,.157,.027,tire);
  disc(cx,cy,.785,Z,.102,.063,dark);
  disc(cx,cy,.823,Z,.072,.031,steel,8);
  disc(cx,cy,.844,Z,.039,.018,gold,6);
  disc(cx,cy,-.944,Z,.106,.248,iron);

  // Crank, exposed big end, forged connecting rod and a slipper crosshead.
  const px=1.234, py=1.794, hx=-.394;
  for(const s of [-1,1]){
    plate([[.905,1.187],[.948,1.071],[1.155,1.061],[1.23,1.186],[1.233,1.44],
      [1.346,1.754],[1.322,1.861],[1.211,1.895],[1.127,1.826],[.998,1.503]],s*.153,.092,red,.018);
  }
  disc(px,py,0,Z,.092,.43,tire);
  strip([hx,cy,0],[px,py,0],.161,.139,tire,.023);
  for(const s of [-1,1]){
    strip([hx+.169,cy+.038,s*.071],[px-.207,py-.046,s*.071],.083,.019,iron,.009);
    strip([hx+.205,cy+.045,s*.082],[px-.248,py-.055,s*.082],.029,.007,steel);
  }
  disc(px,py,0,Z,.161,.201,dark);
  disc(px,py,0,Z,.132,.229,gold);
  for(const s of [-1,1]){
    disc(px,py,s*.209,Z,.089,.058,tire,18);
    disc(px,py,s*.252,Z,.054,.036,gold,6);
  }
  cup(px,py+.145,0,.67);
  for(const s of [-1,1]){
    const z=s*.267;
    box(-.33,1.018,z,1.226,.407,.14,green,.03);
    box(-.33,.989,s*.34,.95,.204,.033,inset,.016);
    box(-.33,.989,s*.357,.854,.125,.017,green,.008);
    for(const x of [-.84,.18])disc(x,.989,s*.345,Z,.033,.04,bronze,6);
    box(-.327,1.201,z,1.302,.107,.195,iron,.016);
    box(-.327,1.273,z,1.277,.052,.184,steel,.009);
    box(-.321,1.59,z,1.226,.069,.101,tire,.014);
    for(const x of [-.876,.24]){
      box(x,1.404,z,.106,.439,.156,green,.019);
      disc(x,1.639,z,Y,.049,.053,gold,6);
    }
  }
  box(hx,cy,0,.32,.263,.51,iron,.034);
  disc(hx,cy,0,Z,.106,.595,bronze);
  disc(hx,cy,0,Z,.077,.654,gold,12);
  disc(hx,cy,0,Z,.042,.68,dark,6);
  disc(-.674,cy,0,X,.066,.57,steel);
  disc(-.556,cy,0,X,.085,.097,bronze,8);

  // Timber-insulated cylinder, bolted end covers and stuffing box.
  const bx=-1.595;
  box(bx,.868,0,1.246,.139,.94,inset,.027);
  box(bx,.992,0,1.154,.193,.726,green,.036);
  disc(bx,cy,0,X,.481,1.161,dark,40);
  for(let i=0;i<26;i++){
    const a=tau*i/26;
    box(bx,cy+.484*Math.cos(a),.484*Math.sin(a),1.058,.039,.114,oak[(7*i+Math.floor(i/3))%4],.006).rotation.x=a;
  }
  for(const s of [-1,1]){
    const end=bx+s*.58;
    disc(bx+s*.352,cy,0,X,.516,.058,gold,40);
    disc(bx+s*.518,cy,0,X,.525,.041,bronze,40);
    disc(end,cy,0,X,.543,.094,green,40);
    disc(end+s*.056,cy,0,X,.514,.033,gold,40);
    disc(end+s*.084,cy,0,X,.497,.045,green,40);
    disc(end+s*.117,cy,0,X,.362,.062,lip,32,.337);
    disc(end+s*.138,cy,0,X,.302,.035,inset,32);
    for(let j=0;j<12;j++){
      const a=tau*(j+.5)/12;
      disc(end+s*.119,cy+.426*Math.sin(a),.426*Math.cos(a),X,.035,.039,gold,6);
    }
    disc(end+s*.156,cy,0,X,.147,.071,bronze);
    disc(end+s*.205,cy,0,X,.108,.064,gold,8);
  }
  disc(-2.427,cy,0,X,.058,.053,iron);
  box(bx,1.989,0,.824,.285,.531,green,.052);
  box(bx,2.131,0,.889,.06,.597,bronze,.012);
  box(bx,2.192,0,.872,.076,.599,green,.018);
  box(bx,2.237,0,.714,.038,.422,lip,.018);
  for(const x of [bx-.37,bx,bx+.37]) for(const s of [-1,1])
    disc(x,2.238,s*.247,Y,.029,.042,gold,6);
  cup(bx-.235,2.247,0,.93);
  disc(bx+.09,2.289,0,Y,.121,.078,bronze,20);
  pipe([[bx+.09,2.302,0],[bx+.09,2.562,0],[bx+.09,2.562,-.657],[bx+.09,1.161,-.657]],.081,copper,.159,14);
  for(const y of [1.173,1.276,2.288]){
    disc(bx+.09,y,-.657,Y,.125,.056,bronze,18);
    disc(bx+.09,y+.036,-.657,Y,.11,.022,gold,18);
  }
  disc(bx+.09,1.139,-.657,Y,.074,.015,dark,16);

  // Valve rod, rocker bearing, and separate copper lubricator delivery.
  disc(-1.126,2.017,0,X,.082,.181,gold,12);
  disc(-.717,2.017,0,X,.031,.781,steel);
  const rx=-.228;
  for(const z of [-.09,.362]) strip([-.41,1.611,z],[rx,1.821,z],.088,.099,green,.012);
  disc(rx,1.823,.222,Z,.065,.745,bronze);
  strip([rx,1.823,0],[-.325,2.017,0],.079,.081,iron,.009);
  disc(-.325,2.017,0,Z,.057,.129,gold);
  strip([rx,1.823,.589],[-.145,1.565,.639],.08,.093,iron,.014);
  rod([-.145,1.565,.637],[.961,1.479,.686],.029,steel);
  for(const [x,y,z] of [[rx,1.823,.607],[-.145,1.565,.653]]){
    disc(x,y,z,Z,.064,.075,gold,12);
    disc(x,y,z+.046,Z,.03,.035,dark,6);
  }
  pipe([[-1.78,2.08,.203],[-1.78,2.08,.48],[-1.78,1.95,.563],[-1.78,1.125,.563],
    [-1.634,1.059,.563],[-1.595,1.059,.188]],.017,copper,.08,8);
  disc(-1.78,1.311,.563,Y,.042,.097,gold,8);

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
