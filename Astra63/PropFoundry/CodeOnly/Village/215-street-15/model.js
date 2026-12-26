import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.54,.69,1];

export function createProp() {
  const prop = new THREE.Group();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  const mat = (name,color,roughness=.74,metalness=0) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const parts = new Map();
  function put(m,g,x=0,y=0,z=0,rot) {
    if(rot) {
      if(rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    const geom=g.index ? g.toNonIndexed() : g;
    parts.get(m).push(geom);
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function rod(m,a,b,r,n=12,rb=r) {
    const p=V(...a), q=V(...b), mid=p.clone().lerp(q,.5), delta=q.sub(p);
    put(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
  }
  function pipe(m,pts,r,n=10,sides=7) {
    const c=new THREE.CatmullRomCurve3(pts.map(v=>V(...v)));
    put(m,new THREE.TubeGeometry(c,n,r,sides,false));
  }
  function sheet(m,outline,d,bevel,x,y,z,rot) {
    const s=new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,
      bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
    put(m,g.translate(0,0,-d/2),x,y,z,rot);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(geos,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  prop.name='Municipal wash trough • twin stations';
  const stone=mat('Warm dressed granite','#b2a290',.9),
    light=mat('Honed granite nosing','#d2c2a8',.83),
    shade=mat('Damp granite','#897f75',.97), grout=mat('Inlaid mortar','#666460',.94),
    green=mat('Verdigris iron enamel','#275455',.52,.2),
    celadon=mat('Glazed malachite trim','#408079',.39,.11),
    tile=mat('Ivory china','#e9e0c6',.38),
    blue=mat('Slip cast cobalt tile','#376381',.3,.08),
    brass=mat('Mellow brass','#c18a42',.34,.67),
    gold=mat('Bright brass edges','#daa653',.29,.68),
    cu=mat('Copper water pipe','#a55733',.43,.59),
    iron=mat('Cast gray iron','#424a4c',.61,.57),
    zinc=mat('Rippled zinc sheet','#95a5a6',.36,.69),
    zincBase=mat('Oxidised zinc','#667d81',.46,.58),
    oak=mat('Oiled scrub board','#b67136'),
    oakEdge=mat('Sanded maple','#d29959'),
    honey=mat('Tallow soap','#f4bd72',.49),
    cloth=mat('Washed natural cotton','#d5cbba',.92),
    stripe=mat('Indigo selvedge','#3c708d',.92),
    water=mat('Soapy water','#ffffff',.25,.14),
    foam=mat('Little soap suds','#e0f3e6',.36,.03),
    jet=mat('Clear stream','#9ddada',.22,.18),
    line=mat('Light on ripples','#80c5bd',.29,.16);
  water.vertexColors=true;
  cloth.side=stripe.side=THREE.DoubleSide;
  const oval=(m,x,y,z,a,b,c)=>put(m,new THREE.SphereGeometry(1,10,6).scale(a,b,c),x,y,z);
  const foot=(m,w,d,y,h,r=.026)=>box(m,0,y,0,w,h,d,r);

  // A continuous stone footing supports two separately lined bays.
  foot(shade,2.973,1.646,.077,.154,.034);
  foot(stone,2.927,1.605,.167,.087,.017);
  foot(grout,2.821,1.52,.387,.408);
  foot(green,2.88,1.565,.596,.069,.015);
  foot(celadon,2.897,1.582,.633,.028,.009);
  foot(shade,2.886,1.602,.665,.061,.014);
  box(shade,0,.702,-.675,2.88,.125,.262,.018);
  box(stone,0,.701,0,.149,.122,1.29,.013);
  box(light,0,.767,0,.171,.059,1.295,.012);
  for(const s of [-1,1]){
    const x=s*.704;
    for(let i=-1;i<=1;i++) {
      box(i===0?light:stone,x+i*.447,.391,.759,.44,.373,.051,.012);
      box(stone,x+i*.447,.391,-.761,.44,.373,.052,.012);
      box(stone,s*1.416,.389,i*.497,.054,.375,.486,.012);
    }
    box(light,s*1.361,.72,.018,.204,.141,1.214,.022);
    box(stone,s*1.359,.716,.689,.21,.152,.269,.02);
    box(stone,x,.694,.662,1.35,.106,.323,.015);
    // The front slabs pitch towards the tubs. Each has its own runnel.
    for(let i=-1;i<=1;i++){
      const u=s*.621+i*.417;
      box(i===0?stone:light,u,.771,.68,.411,.094,.346,.016,[-.198,0,0]);
      for(let k=-1;k<2;k++)
        box(stone,u+k*.097,.816,.678,.015,.009,.222,.004,[-.198,0,0]);
    }
    for(const sign of [-1,1]){
      box(shade,s*1.381,.382,sign*.735,.136,.389,.136,.015);
      box(light,s*1.381,.555,sign*.735,.152,.055,.152,.008);
    }

    // Shallow turquoise reflections with a radial disturbance below each tap.
    const surf=new THREE.PlaneGeometry(1.226,1.121,22,18);
    surf.rotateX(-pi/2);
    const pos=surf.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++) {
      const a=pos.getX(i),b=pos.getZ(i),d=Math.hypot(a,b+.137);
      const spin=Math.sin(d*45)*Math.exp(-3*d), ripple=Math.sin(15*a+31*b);
      const rim=Math.max(Math.abs(a)/.613,Math.abs(b)/.561);
      const v=.83+.135*ripple+.15*spin-.36*rim*rim;
      pos.setY(i,.005*ripple+.018*spin);
      colors.push(.105*v,.50*v,.493*v);
    }
    surf.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    surf.computeVertexNormals();
    put(water,surf,x,.727,.016);
    for(let i=0;i<(s===1?3:2);i++)
      put(line,new THREE.TorusGeometry(.079+.059*i,.0046,5,25,4.92-i*.38),
        x,.738,-.119,[-pi/2,0,2.5*i]);
  }

  // Scalloped splashbacks. The reveals follow a segmental arch rather than a full semicircle.
  function arch(m,x,y,z,w,rise,h,d,r){
    const outline=[[-w/2,0],[w/2,0],[w/2,h],[.423*w,h]];
    for(let j=0;j<=14;j++){
      const a=j/14;
      outline.push([(.377-.754*a)*w,h+.058+rise*Math.sin(pi*a)]);
    }
    outline.push([-.423*w,h],[-w/2,h]);
    sheet(m,outline,d,r,x,y,z);
  }
  for(const s of [-1,1]){
    const x=.704*s;
    arch(green,x,.704,-.667,1.381,.156,.635,.225,.016);
    arch(celadon,x,.747,-.647,1.281,.148,.553,.239,.009);
    arch(tile,x,.772,-.649,1.187,.138,.489,.26,.008);
    // Crown, glazed border and repeated lozenges.
    for(let i=-3;i<=3;i++){
      const u=x+i*.145;
      box(blue,u,1.233,-.51,.064,.064,.013,.004,[0,0,pi/4]);
      if(i!==3) box(celadon,u+.0725,1.233,-.509,.025,.025,.015,0,[0,0,pi/4]);
    }
    for(const y of [.821,1.169]) box(celadon,x,y,-.511,1.163,.022,.016,.004);
    for(const t of [-1,1]){
      box(blue,x+t*.543,1.001,-.511,.027,.311,.016,.004);
      box(celadon,x+t*.414,1.002,-.509,.108,.108,.017,.006,[0,0,pi/4]);
      box(tile,x+t*.414,1.002,-.496,.065,.065,.01,.005,[0,0,pi/4]);
    }
    // Rear service risers and clamps
    box(green,x,.856,-.792,.307,.377,.072,.023);
    rod(cu,[x,0,-.856],[x,1.052,-.856],.04);
    rod(iron,[x,0,-.856],[x,.065,-.856],.068,12,.056);
    pipe(cu,[[x,.996,-.856],[x,1.041,-.856],[x,1.066,-.837],[x,1.066,-.766]],.04,7,10);
    for(const y of [.236,.566,.918]){
      box(iron,x,y,-.838,.196,.051,.071,.008);
      rod(brass,[x,y-.028,-.856],[x,y+.028,-.856],.05);
      for(const t of [-1,1])rod(gold,[x+t*.076,y,-.866],[x+t*.076,y,-.883],.013,6);
    }

    // Wall-mounted brass bibcocks with cross handles and porcelain buttons
    const nozzle=(m,z1,z2,r,r2=r,n=18)=>rod(m,[x,1.042,z1],[x,1.042,z2],r,n,r2);
    nozzle(green,-.526,-.481,.123,.115);
    nozzle(brass,-.484,-.45,.108,.091);
    nozzle(gold,-.45,-.429,.082,.076,10);
    nozzle(brass,-.43,-.231,.047);
    nozzle(gold,-.399,-.379,.059);
    oval(brass,x,1.042,-.252,.079,.077,.087);
    pipe(brass,[[x,1.04,-.246],[x,1.037,-.18],[x,1.019,-.14],[x,.99,-.124],
      [x,.941,-.124]],.043,10,12);
    rod(gold,[x,.924,-.124],[x,.963,-.124],.056,14);
    rod(iron,[x,.919,-.124],[x,.926,-.124],.038,14);
    rod(gold,[x,1.085,-.26],[x,1.148,-.26],.044,8,.036);
    rod(brass,[x,1.126,-.26],[x,1.207,-.26],.021,10);
    const a=s===1?.28:-.57;
    for(let j=0;j<4;j++){
      const u=x+.089*Math.cos(a+pi*j/2),v=-.26+.089*Math.sin(a+pi*j/2);
      rod(gold,[x,1.196,-.26],[u,1.196,v],.014,8,.019);
      oval(gold,u,1.196,v,.023,.023,.023);
    }
    oval(tile,x,1.212,-.26,.03,.019,.03);
  }
  for(let i=-1;i<=1;i++){
    const x=i*1.385;
    box(green,x,1.056,-.65,.157,.684,.321,.016);
    box(celadon,x,1.058,-.481,.093,.476,.03,.013);
    box(green,x,1.074,-.464,.041,.393,.019,.009);
    box(celadon,x,1.378,-.65,.189,.078,.341,.013);
    box(light,x,1.43,-.65,.221,.077,.36,.015);
  }
  rod(jet,[.704,.727,-.124],[.704,.921,-.124],.018,10,.026);
  oval(foam,.704,.736,-.124,.049,.02,.051);

  // Boards made in local coordinates, tipped over the lip and down into the water.
  function scrubBoard(cx,cy,cz,pitch,yaw,w){
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
    const at=(u,v,t)=>V(u,v,t).applyQuaternion(q).add(V(cx,cy,cz)).toArray();
    const plank=(m,u,v,t,a,b,c,r)=>box(m,...at(u,v,t),a,b,c,r,q);
    plank(zincBase,0,-.063,0,w-.046,.631,.028,.005);
    for(let i=0;i<15;i++)
      rod(zinc,at(-w*.5+.032,.224-i*.04,.013),at(w*.5-.032,.224-i*.04,.013),.0187,9);
    for(const s of [-1,1]){
      plank(oak,s*(w/2-.025),0,0,.05,.89,.066,.01);
      plank(oakEdge,0,.274*s-.079*(1-s),0,w-.044,.05,.061,.008);
      for(const h of [.364,.275,-.397])
        rod(brass,at(s*(w/2-.025),h,.03),at(s*(w/2-.025),h,.04),.012,8);
    }
    plank(oakEdge,0,.412,0,w-.054,.062,.063,.012);
  }
  scrubBoard(-1.012,.929,-.113,-.976,-.061,.404);
  scrubBoard(.923,.814,.46,-1.797,.077,.426);
  // Fine soap suds congregate near the planks
  for(let i=0;i<38;i++){
    const r=.013+.019*(.5+.5*Math.sin(i*6.97));
    const x=(i<19?-.886:.85)+.158*Math.cos(i*6.03),z=(i<19?.225:.056)+.092*Math.sin(i*8.123);
    oval(foam,x,.731,z,r,r*.71,r);
  }
  // Folded linen flowing over the granite bullnose, woven blue stripes built into the hem.
  function linen() {
    const path=new THREE.CatmullRomCurve3([[.735,.225],[.762,.393],[.814,.493],[.853,.619],
      [.883,.831],[.839,.885],[.676,.897],[.493,.904],[.372,.938]].map(([y,z])=>V(0,y,z)));
    const stripes=[0,.039,.065,.094,.16,.203,.846,.907,.936,.961,1];
    const steps=27;
    function point(u,v) {
      const p=path.getPoint(v), tangent=path.getTangent(v);
      const wave=.021*Math.sin(u*22+2*v)+.007*Math.sin(40*u-2*v)+.006*Math.cos(v*14+u*9);
      p.x=-.249+(u-.5)*(.528+.045*Math.sin(8*v))+.036*Math.cos(4*v);
      p.y+=wave*tangent.z+.045*v**4*Math.cos(7*u);
      p.z-=wave*tangent.y+.021*Math.sin(u*8);
      return p.toArray();
    }
    for(let k=0;k<stripes.length-1;k++){
      const l=stripes[k],r=stripes[k+1],n=Math.ceil((r-l)*28);
      const positions=[],indices=[];
      for(let j=0;j<=steps;j++)for(let i=0;i<=n;i++){
        positions.push(...point(l+(r-l)*i/n,j/steps));
        if(i<n&&j<steps){
          const a=j*(n+1)+i;
          indices.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setIndex(indices);
      g.computeVertexNormals();
      put([1,3,6,8].includes(k)?stripe:cloth,g);
    }
  }
  linen();
  box(oak,-1.371,.796,.011,.163,.034,.297,.011);
  box(honey,-1.37,.846,.008,.125,.079,.185,.023,[0,.108,0]);
  return finish();
}
