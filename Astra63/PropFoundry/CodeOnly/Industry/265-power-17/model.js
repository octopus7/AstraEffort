import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.44,0.27,1];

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

  const coat=finish('Deep Brunswick green',0x145550,.36,.33);
  const edge=finish('Cast emerald lips',0x29756a,.37,.32);
  const deep=finish('Oiled recesses',0x133e3c,.39,.47);
  const bore=finish('Carbon-black steam passage',0x182528,.13,.69);
  const bronze=finish('Old bronze',0x986236,.67,.38);
  const gild=finish('Rolled yellow brass',0xe5af5b,.72,.3);
  const weight=finish('Burnished brass flyballs',0xdf9341,.79,.285);
  const trim=finish('Newly machined brass',0xf0cb84,.7,.265);
  const dark=finish('Blued spring steel',0x273d48,.67,.34);
  const steel=finish('Nickel bearing steel',0xb4bfbf,.73,.245);
  const iron=finish('Milled carbon steel',0x65767a,.68,.34);
  const red=finish('Claret pulley enamel',0x972f27,.39,.37);
  const scarlet=finish('Red sealing paint',0xd15331,.32,.32);
  const oil=finish('Amber oil reservoir',0xc37028,.32,.23);

  // A flanged steam throttle with a butterfly spindle running towards the viewer.
  box(0,.012,0,.292,.024,.26,dark,.006);
  box(0,.026,0,.282,.018,.253,coat,.005);
  box(0,.038,0,.201,.017,.212,edge,.004);
  disc(0,.06,0,Y,.102,.051,coat,24,.078);
  for(const x of [-.111,.111])for(const z of [-.097,.097]){
    disc(x,.038,z,Y,.018,.007,bronze,14);
    disc(x,.048,z,Y,.013,.016,gild,6);
    disc(x,.06,z,Y,.007,.009,steel,10);
  }
  ball(0,.149,0,.112,coat,24).scale.set(1.132,.92,1);
  turn(0,.15,0,X,[[.055,-.191],[.068,-.141],[.082,-.104],[.092,0],[.082,.104],[.068,.141],[.055,.191],
    [.041,.191],[.041,-.191],[.055,-.191]],coat,32);
  for(const s of [-1,1]){
    const loop=[[.05,.149],[.073,.149],[.078,.16],[.1,.168],[.103,.173],[.103,.194],[.1,.197],
      [.076,.197],[.074,.201],[.051,.201],[.05,.149]].map(([r,t])=>[r,s*t]);
    turn(0,.15,0,X,s>0?loop:loop.reverse(),edge,32);
    disc(s*.149,.15,0,X,.073,.008,bronze,28);
    disc(s*.151,.15,0,X,.051,.002,bore,28);
    const lip=[[.049,.197],[.07,.197],[.07,.202],[.049,.202],[.049,.197]].map(([r,t])=>[r,s*t]);
    turn(0,.15,0,X,s>0?lip:lip.reverse(),gild,28);
    for(let i=0;i<8;i++){
      const a=tau*(i+.5)/8,y=.15+Math.sin(a)*.086,z=Math.cos(a)*.086;
      disc(.199*s,y,z,X,.0107,.008,bronze,12);
      disc(.205*s,y,z,X,.0087,.01,gild,6);
    }
  }
  disc(0,.15,0,Z,.046,.238,bronze,20);
  disc(0,.15,0,Z,.036,.264,gild,8);
  disc(0,.15,0,Z,.019,.298,dark,12);
  disc(0,.15,-.151,Z,.012,.008,steel,6);
  turn(0,0,0,Y,[[.065,.196],[.087,.213],[.092,.231],[.108,.236],[.108,.253],
    [.098,.262],[.063,.272],[.046,.283],[.046,.298],[0,.298]],edge,32);
  disc(0,.244,0,Y,.109,.007,gild,32);
  disc(0,.29,0,Y,.041,.025,bronze,20);
  disc(0,.308,0,Y,.029,.022,gild,12);
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8;
    disc(.091*Math.cos(a),.267,.091*Math.sin(a),Y,.011,.017,gild,6);
  }

  // Open drive frame, bevel gears and an overhung crowned belt pulley.
  for(const s of [-1,1]){
    const x=s*.086;
    box(x,.273,0,.052,.035,.082,deep,.007);
    box(x,.291,0,.043,.019,.073,edge,.005);
    box(x,.385,0,.036,.169,.066,coat,.011);
    box(x,.451,0,.049,.043,.074,edge,.006);
    for(const z of [-.031,.031]){
      box(x,.389,z,.019,.11,.008,edge,.003);
      box(x,.387,z*1.13,.008,.086,.003,bronze);
    }
  }
  disc(.109,.347,0,X,.044,.091,coat);
  disc(.138,.347,0,X,.038,.044,bronze);
  disc(.162,.347,0,X,.032,.012,gild,20);
  disc(.171,.347,0,X,.014,.262,steel,16);
  disc(.206,.347,0,X,.022,.023,dark,16);
  disc(.209,.347,0,X,.023,.009,gild,16);
  disc(0,.413,0,Y,.016,.213,steel,16);

  // Tooth roots follow the conical pitch surfaces on both shafts.
  disc(.046,.347,0,X,.033,.026,bronze,24,.054);
  disc(.062,.347,0,X,.054,.008,gild,24);
  disc(0,.394,0,Y,.034,.027,bronze,24,.055);
  disc(0,.411,0,Y,.055,.008,gild,24);
  for(let i=0;i<18;i++){
    const a=tau*i/18,b=a+tau/36;
    strip([.031,.347+.032*Math.cos(a),.032*Math.sin(a)],[.058,.347+.057*Math.cos(a),.057*Math.sin(a)],
      .011,.009,gild);
    strip([.032*Math.cos(b),.38,.032*Math.sin(b)],[.057*Math.cos(b),.407,.057*Math.sin(b)],
      .01,.01,gild);
  }
  box(0,.472,0,.236,.031,.102,coat,.01);
  box(0,.488,0,.229,.009,.096,edge,.004);
  for(const s of [-1,1])disc(s*.092,.501,0,Y,.012,.017,gild,6);
  disc(0,.484,0,Y,.061,.047,bronze,24);
  disc(0,.505,0,Y,.054,.019,gild,24);

  const pw=.259;
  turn(pw,.347,0,X,[[.095,-.035],[.097,-.038],[.114,-.038],[.118,-.029],[.118,.029],
    [.114,.038],[.097,.038],[.095,.035],[.095,-.035]],red,36);
  turn(pw,.347,0,X,[[.112,-.038],[.117,-.038],[.12,0],[.117,.038],
    [.112,.038],[.112,-.038]],iron,36);
  disc(pw,.347,0,X,.033,.069,red,24);
  disc(pw,.347,0,X,.026,.086,bronze,20);
  disc(pw+.048,.347,0,X,.018,.019,gild,6);
  disc(pw+.059,.347,0,X,.009,.007,steel,12);
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    rod([pw,.347+.024*Math.cos(a),.024*Math.sin(a)],[pw,.347+.103*Math.cos(a),.103*Math.sin(a)],.011,red,8,.007);
  }
  put(new THREE.TorusGeometry(.103,.002,6,36),scarlet,pw+.037,.347,0).rotation.y=Math.PI/2;

  // Polished spindle and the grooved sliding sleeve, coupled by a transverse fork.
  disc(0,.745,0,Y,.018,.497,steel,20);
  turn(0,0,0,Y,[[.038,.513],[.048,.518],[.048,.531],[.035,.535],
    [.035,.551],[.045,.554],[.048,.564],[.048,.582],[.036,.589],[.036,.603],
    [.044,.606],[.044,.625],[.037,.633],[.033,.656],[.023,.663],[0,.663]],bronze,24);
  for(const y of [.525,.57,.62])disc(0,y,0,Y,.048,.011,gild,24);
  disc(0,.598,0,Y,.043,.017,dark,24);
  disc(0,.661,0,Y,.026,.009,trim,20);
  disc(0,.672,0,Y,.021,.007,dark,20);
  for(const side of [-1,1]){
    const z=side*.052;
    strip([-.186,.576,z],[.019,.598,z],.019,.016,iron,.004);
    disc(0,.598,z,Z,.018,.024,dark,18);
    disc(0,.598,side*.066,Z,.013,.011,gild,12);
    strip([-.091,.478,z*.78],[-.12,.584,z],.027,.018,coat,.004);
  }
  disc(-.12,.583,0,Z,.022,.135,coat,20);
  disc(-.12,.583,0,Z,.014,.149,bronze,20);
  disc(-.12,.583,0,Z,.009,.161,steel,6);
  disc(-.177,.579,.043,Z,.014,.215,bronze,16);
  rod([-.177,.579,.145],[-.136,.195,.145],.0065,steel,12);
  strip([-.136,.195,.145],[0,.15,.145],.023,.02,iron,.004);
  disc(0,.15,.15,Z,.024,.025,iron,20);
  for(const [x,y] of [[-.177,.579],[-.136,.195],[0,.15]]){
    disc(x,y,.155,Z,.015,.016,bronze,12);
    disc(x,y,.168,Z,.01,.012,gild,6);
  }
  turn(.124,.385,0,Y,[[.006,0],[.006,.035],[.015,.04],[.015,.07],[.019,.071],[.019,.078],
    [.005,.084],[.005,.089],[0,.089]],gild,16);
  disc(.124,.441,0,Y,.0156,.023,oil,16);

  // The two flyball links pivot at the head and lift the lower pair of arms.
  turn(0,0,0,Y,[[.018,.918],[.025,.923],[.025,.935],[.04,.945],[.04,.98],
    [.042,.988],[.042,.999],[.034,1.004],[.025,1.011],[0,1.011]],bronze,24);
  disc(0,.989,0,Y,.044,.012,gild,24);
  disc(0,1.017,0,Y,.021,.021,gild,8);
  ball(0,1.028,0,.012,trim,14);
  box(0,.965,0,.102,.033,.049,coat,.007);
  for(const s of [-1,1]){
    const head=v(s*.046,.965,0), globe=v(s*.31,.697,0), axis=globe.clone().sub(head).normalize();
    const joint=head.clone().lerp(globe,.544),lower=v(s*.038,.626,0);
    const along=(u,z=0)=>[head.x+axis.x*u,head.y+axis.y*u,z];
    strip([...head],[...joint],.034,.034,coat,.007);
    strip([...joint],along(.305),.03,.03,coat,.006);
    for(const dir of [-1,1]){
      strip(along(.03,dir*.016),along(.179,dir*.016),.015,.005,gild,.002);
      strip(along(.035,dir*.019),along(.174,dir*.019),.007,.002,bronze);
      const z=dir*.023;
      strip([lower.x,lower.y,z],[joint.x,joint.y,z],.021,.012,iron,.004);
      strip([lower.x+(.14*s)*.09,lower.y+.017,dir*.029],
        [joint.x-(.14*s)*.09,joint.y-.017,dir*.029],.009,.003,steel);
    }
    for(const p of [head,joint,lower]){
      const k=(p===head?1:.85);
      disc(...p,Z,.027*k,.063,coat,20);
      disc(...p,Z,.023*k,.074,bronze,20);
      disc(...p,Z,.017*k,.082,gild,20);
      disc(...p,Z,.01*k,.091,dark,12);
      for(const sign of [-1,1])
        box(p.x,p.y,sign*.0454,.013*k,.002,.0017,steel).rotation.z=s*.68;
    }
    turn(...globe,axis,[[.014,-.16],[.022,-.151],[.023,-.121],[.033,-.116],
      [.036,-.103],[.047,-.094],[.047,-.086],[0,-.086]],bronze,20);
    for(const h of [-.15,-.122,-.094])
      disc(globe.x+axis.x*h,globe.y+axis.y*h,0,axis,h===-.094?.048:.026,.007,gild,20);
    ball(...globe,.101,weight,36);
    const seam=put(new THREE.TorusGeometry(.1007,.00165,6,44),trim,...globe);
    seam.quaternion.setFromUnitVectors(Z,axis);
    disc(globe.x+axis.x*.1,globe.y+axis.y*.1,0,axis,.032,.012,bronze,20);
    disc(globe.x+axis.x*.114,globe.y+axis.y*.114,0,axis,.02,.017,gild,8);
    disc(globe.x+axis.x*.125,globe.y+axis.y*.125,0,axis,.011,.01,dark,16);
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
