import * as THREE from 'three';

export const view = [.86, .43, 1];

// Mill line shaft, one 4 m bay along X. Journals at Y=.52, Z=0.
// Half couplings meet at X=+/-2; seat both top pads against the ceiling at Y=1.64.
export function createProp(){
  const assembly = new THREE.Group();
  assembly.name = 'Hanger mounted overhead shaft';
  const {cos,sin,PI}=Math, cy=.52, tau=PI*2;
  const finish=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness
  });
  const green=finish('Bottle green japanned iron',0x225857,.36,.36);
  const light=finish('Edge rubbed green enamel',0x397774,.35,.34);
  const shade=finish('Oil darkened casting',0x193d40,.43,.43);
  const stripe=finish('Yellow ochre coach line',0xf5ce7e,.34,.39);
  const metal=finish('Bearing steel',0x97aaad,.71,.31);
  const rim=finish('Belt polished steel',0xadbab7,.74,.28);
  const mid=finish('Grey forged steel',0x677b83,.68,.37);
  const dark=finish('Blued steel and grease',0x2d3840,.61,.39);
  const brass=finish('Brass journal liner',0xd39950,.69,.32);
  const copper=finish('Copper oil reservoir',0xd37139,.62,.32);
  const brick=finish('Signal red iron oxide',0xaf3e26,.37,.37);
  const red=finish('Raised red enamel',0xd45735,.36,.35);
  function place(g,m,x,y,z){
    const part=new THREE.Mesh(g,m);part.position.set(x,y,z);assembly.add(part);return part;
  }
  function upright(m,x,y,z,r,h,n=12,rt=r){
    return place(new THREE.CylinderGeometry(rt,r,h,n),m,x,y,z);
  }
  function axle(m,x,r,w,n=32,y=cy,z=0,rt=r){
    const part=place(new THREE.CylinderGeometry(rt,r,w,n),m,x,y,z);
    part.rotation.z=-PI/2;return part;
  }
  // Profile in (radius, axial distance) pairs. Flat shoulders and separately
  // turned edges share a smooth circumferential normal around the axle.
  function turned(m,x,profile,seg=48) {
    const p=[],n=[],indices=[],color=[];
    for(let j=0;j<profile.length;j++){
      const [r,s]=profile[j],[u,t]=profile[(j+1)%profile.length],
        len=Math.hypot(u-r,t-s), b=p.length/3;
      for(let i=0;i<=seg;i++){
        const a=i*tau/seg,c=cos(a),d=sin(a),tint=.95+.065*sin(7*a+s*6)+.025*cos(17*a);
        p.push(s,c*r,d*r,t,c*u,d*u);
        for(let k=0;k<2;k++){
          n.push((r-u)/len,c*(t-s)/len,d*(t-s)/len);
          color.push(tint,tint,tint*.986);
        }
        if(i<seg){
          const f=b+2*i;indices.push(f,f+2,f+1,f+1,f+2,f+3);
        }
      }
    }
    const geom=new THREE.BufferGeometry();
    for(const [key,v] of [['position',p],['normal',n],['color',color]])
      geom.setAttribute(key,new THREE.Float32BufferAttribute(v,3));
    geom.setIndex(indices);
    const mat=m.clone();mat.vertexColors=true;place(geom,mat,x,cy,0);
  }
  function washer(m,x,r,R,w,seg=36){
    turned(m,x,[[r,-w/2],[R,-w/2],[R,w/2],[r,w/2]],seg);
  }
  function shape(coords) {
    const p=new THREE.Shape(coords.map(([x,y])=>new THREE.Vector2(x,y)));
    p.closePath();return p;
  }
  function cast(path,depth,b,curves=4){
    const g=new THREE.ExtrudeGeometry(path,{depth:depth-2*b,bevelThickness:b,
      bevelSize:b,bevelEnabled:b>0,bevelSegments:1,curveSegments:curves});
    return g.translate(0,0,b-depth/2);
  }
  function cross(m,x,p,d,b,y=0,curves=4){
    const part=place(cast(p,d,b,curves),m,x,y,0);part.rotation.y=PI/2;
  }
  function pad(m,x,y,z,w,h,d,b){
    const a=w/2-b,q=d/2-b,l=Math.min(.033,a*.28,q*.28);
    const p=shape([[-a,-q+l],[-a+l,-q],[a-l,-q],[a,-q+l],[a,q-l],
      [a-l,q],[-a+l,q],[-a,q-l]]);
    const part=place(cast(p,h,b),m,x,y,z);part.rotation.x=-PI/2;
  }
  function nut(x,y,z,r) {
    upright(dark,x,y,z,r*1.3,r*.28);
    upright(metal,x,y+r*.48,z,r,r*.8,6,r*.93);
    upright(mid,x,y+r*1.04,z,r*.53,r*.4,9);
  }
  function flangeBolts(x,r,count,size,k) {
    for(let i=0;i<count;i++){
      const a=tau*(i+.5)/count,y=cy+r*sin(a),z=r*cos(a);
      axle(dark,x,size*1.14,.009,10,y,z);
      axle(metal,x+.012*k,size,.021,6,y,z);
    }
  }

  // A continuous steel bar and two half couplings. The faces at each end are flat.
  axle(metal,0,.075,3.86);
  for(const k of [-1,1]){
    axle(dark,1.904*k,.108,.17);
    axle(mid,1.958*k,.175,.06);
    axle(brass,1.928*k,.166,.012);
    axle(dark,1.992*k,.17,.012);
    axle(mid,1.997*k,.108,.005);
    axle(metal,1.999*k,.075,.002);
    for(let j=0;j<6;j++){
      const a=tau*(j+.5)/6;
      axle(mid,1.998*k,.023,.003,12,cy+.137*sin(a),.137*cos(a));
      axle(dark,1.999*k,.016,.002,10,cy+.137*sin(a),.137*cos(a));
    }
    flangeBolts(k*1.921,.137,6,.018,-k);
    axle(mid,1.839*k,.115,.023);
    axle(mid,1.641*k,.076,.039);
  }

  // The two pierced, splayed hangers are die cast in one piece over the
  // removable bearing caps. Raised outer ribs taper into the attachment feet.
  const hanger=new THREE.Shape();
  hanger.moveTo(-.238,.546);hanger.lineTo(.238,.546);
  hanger.bezierCurveTo(.247,.855,.315,1.185,.535,1.455);
  hanger.lineTo(.535,1.533);hanger.lineTo(-.535,1.533);hanger.lineTo(-.535,1.455);
  hanger.bezierCurveTo(-.315,1.185,-.247,.855,-.238,.546);
  const window=new THREE.Path();window.moveTo(-.094,.828);
  window.quadraticCurveTo(0,.742,.094,.828);
  window.bezierCurveTo(.16,1.025,.197,1.243,.302,1.37);
  window.quadraticCurveTo(.328,1.447,.223,1.447);window.lineTo(-.223,1.447);
  window.quadraticCurveTo(-.328,1.447,-.302,1.37);
  window.bezierCurveTo(-.197,1.243,-.16,1.025,-.094,.828);
  hanger.holes.push(window);
  for(const u of [-1,1]){
    const x=1.425*u;
    cross(green,x,hanger,.132,.018);
    pad(green,x,1.565,0,.384,.118,1.16,.016);
    pad(shade,x,1.625,0,.394,.022,1.169,.005);
    pad(light,x,1.534,0,.392,.019,1.16,.005);
    for(const k of [-1,1]){
      const rib=new THREE.Shape();rib.moveTo(.209*k,.59);
      rib.bezierCurveTo(.241*k,.874,.266*k,1.123,.49*k,1.479);
      rib.lineTo(.391*k,1.479);
      rib.bezierCurveTo(.18*k,1.166,.179*k,.896,.11*k,.599);rib.closePath();
      const key=new THREE.Shape();key.moveTo(.166*k,.66);
      key.bezierCurveTo(.223*k,.937,.246*k,1.221,.447*k,1.47);
      key.lineTo(.421*k,1.47);
      key.bezierCurveTo(.23*k,1.221,.206*k,.937,.154*k,.66);key.closePath();
      for(const v of [-1,1]){
        cross(light,x+.071*v,rib,.041,.009,0,8);
        cross(stripe,x+.093*v,key,.005,0,0,8);
        const xx=x+v*.126,zz=.442*k;
        upright(dark,xx,1.507,zz,.048,.022);
        upright(metal,xx,1.476,zz,.039,.045,6);
        upright(mid,xx,1.454,zz,.021,.021,10);
        upright(mid,xx,1.635,zz,.036,.01,12);
      }
      // Tapered shoulders below the bolt bosses.
      pad(shade,x,1.483,.436*k,.219,.069,.21,.014);
      const web=shape([[-.025,.624],[.025,.624],[.025,.85],[0,.917],[-.025,.85]]);
      place(cast(web,.128,.008),light,x,0,.189*k);
    }
    // Cap, part line and bronze bearing shells.
    const cap=shape([[-.233,.53],[-.233,.422],[-.146,.404],[-.09,.344],[.09,.344],
      [.146,.404],[.233,.422],[.233,.53]]);
    cross(green,x,cap,.295,.015);
    pad(light,x,.568,0,.32,.081,.56,.012);
    pad(dark,x,.522,0,.324,.014,.558,.004);
    pad(green,x,.49,0,.316,.055,.548,.009);
    axle(shade,x,.169,.313);
    axle(green,x,.151,.343);
    axle(brass,x,.121,.368);
    axle(dark,x,.091,.375);
    for(const k of [-1,1]){
      axle(rim,x+.209*k,.112,.043);
      axle(dark,x+.226*k,.113,.008);
      upright(mid,x,.494,k*.221,.022,.149,10);
      upright(metal,x,.426,k*.221,.04,.038,6);
      nut(x,.61,k*.221,.04);
    }
    // Screw-down lubricator stands in each opening, connected to the bearing.
    upright(brass,x,.816,0,.033,.144,10);
    upright(dark,x,.826,0,.054,.035,6);
    upright(brass,x,.884,0,.039,.05,16,.078);
    upright(copper,x,.958,0,.078,.104,16,.072);
    upright(brass,x,1.018,0,.085,.025,16);
    upright(dark,x,1.034,0,.064,.008);
    upright(brass,x,1.056,0,.024,.042,8);
  }

  // Large loose pulley. Six cast windows separate its hub from the crowned rim.
  const main=-.625, web=new THREE.Shape();web.absarc(0,0,.465,0,tau);
  for(let i=0;i<6;i++){
    const a=tau*i/6+.27,hole=new THREE.Path();
    hole.absarc(.301*cos(a),.301*sin(a),.105,0,tau,true);web.holes.push(hole);
  }
  cross(brick,main,web,.089,.012,cy,9);
  turned(red,main,[[.418,-.122],[.435,-.158],[.489,-.158],[.489,.158],
    [.435,.158],[.418,.122]]);
  turned(rim,main,[[.478,-.166],[.504,-.166],[.514,-.15],[.52,-.034],
    [.52,.034],[.514,.15],[.504,.166],[.478,.166]]);
  axle(red,main,.164,.234);
  axle(brick,main,.141,.363);
  axle(brass,main,.115,.396);
  for(const k of [-1,1]){
    washer(stripe,main+.159*k,.448,.464,.004);
    washer(mid,main+.135*k,.512,.516,.009,48);
    axle(dark,main+.213*k,.098,.034);
    flangeBolts(main+.118*k,.149,6,.012,k);
  }
  // Three-step change-speed cone. Each tread is very slightly crowned.
  const steps=[[.315,.384],[.51,.3],[.705,.215]];
  for(const [x,r] of steps){
    axle(brick,x,r-.029,.183,44);
    turned(metal,x,[[r-.034,-.096],[r-.009,-.096],[r,-.083],[r+.004,0],
      [r,.083],[r-.009,.096],[r-.034,.096]],44);
    for(const k of [-1,1]){
      washer(red,x+k*.095,r-.079,r-.03,.015);
      washer(stripe,x+k*.104,r-.057,r-.047,.003);
    }
  }
  axle(dark,.52,.128,.68);
  axle(brass,.52,.101,.712);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    const ridge=shape([[.113,-.026],[.322,-.011],[.322,.011],[.113,.026]]);
    const w=place(cast(ridge,.029,.006),red,.219,cy,0);
    w.rotation.set(a,PI/2,0);
  }
  flangeBolts(.864,.112,5,.013,1);
  flangeBolts(.178,.112,5,.013,-1);
  return assembly;
}
