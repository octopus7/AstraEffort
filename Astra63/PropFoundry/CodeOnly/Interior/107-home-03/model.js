import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.56, .63, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Rolled enamel slipper bath';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const tau = 2*Math.PI;
  const batches = new Map();
  function part(g,m,at,axis) {
    if (axis) g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()));
    if (at) g.translate(at.x,at.y,at.z);
    g.deleteAttribute('uv');
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish(name,color,roughness,metalness=0) {
    return new THREE.MeshStandardMaterial({ name,color,roughness,metalness });
  }
  const shell=finish('Peacock blue stove enamel',0x207072,.29,.16);
  const shadow=finish('Deep teal undercoat',0x174949,.45,.19);
  const glaze=finish('Warm ivory vitreous enamel',0xe4d6be,.24,.035);
  const bowl=finish('Glazed milk glass interior',0xb1c0bb,.29,.02);
  const brass=finish('Honey brass polished fittings',0xd79a49,.25,.79);
  const cast=finish('Antiqued bronze casting',0x936039,.39,.74);
  const edge=finish('Worn bright brass ridges',0xf0bd68,.27,.7);
  const rubber=finish('Vulcanized plug and gaskets',0x352f29,.65,.035);
  const cloth=finish('Madder red woven cotton',0xba5237,.87);
  const brick=finish('Bound russet selvage',0x903b2e,.84);
  const cotton=finish('Unbleached cotton stripe',0xffdfac,.88);
  const fire=finish('Red porcelain hot button',0xac3129,.22);
  const cool=finish('Blue porcelain cold button',0x27628c,.22);
  const up=V(0,1,0);
  function spindle(m,x,y,z,profile,axis=up,n=20){
    part(new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),m,V(x,y,z),axis);
  }
  function rod(m,a,b,r,segments=12){
    const d=b.clone().sub(a);
    part(new THREE.CylinderGeometry(r,r,d.length(),segments),m,a.clone().lerp(b,.5),d);
  }
  function oval(m,at,x,y=x,z=x,n=12){
    part(new THREE.SphereGeometry(1,n,8).scale(x,y,z),m,at);
  }
  function tube(m,pts,r,n=14,s=8){
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,s,false),m);
  }
  function sheet(rows,m,loop=true){
    const p=[],f=[],w=rows[0].length;
    for(const row of rows) for(const v of row) p.push(v.x,v.y,v.z);
    for(let j=1;j<rows.length;j++) for(let i=0;i<w-(loop?0:1);i++){
      const a=(j-1)*w+i, b=(j-1)*w+(i+1)%w;
      f.push(a,a+w,b,b,a+w,b+w);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(f); g.computeVertexNormals();
    part(g,m);
  }

  // The rising slipper end, the rolled edge and both skins use the same stations.
  const P=2.56;
  const lift=x=>.163*Math.pow(Math.max(0,-x),2.5);
  function ring([y,a,b,shift=0,rise=1]) {
    return Array.from({length:80},(_,i)=>{
      const t=tau*i/80, u=Math.cos(t), v=Math.sin(t);
      const d=(Math.abs(u)**P+Math.abs(v)**P)**(-1/P);
      return V(shift+a*d*u, y+rise*lift(d*u), b*d*v);
    });
  }
  const wall=(m,...rows)=>sheet(rows.map(ring),m);
  const sole=[.154,.556,.207,.046,0];
  wall(shadow,[.154,.00001,.00001,.046,0],sole,[.158,.586,.228,.044,0]);
  wall(shell,[.158,.586,.228,.044,0],[.173,.616,.252,.042,.04],[.204,.651,.28,.039,.13],
     [.246,.681,.303,.035,.25],[.301,.709,.319,.03,.4],[.38,.747,.339,.021,.62],
     [.47,.782,.355,.012,.82],[.531,.805,.366,.006,.94],[.592,.824,.375,0,1],[.619,.826,.376]);
  wall(brass,[.534,.807,.3676,.006,.94],[.538,.808,.3682,.0055,.944]);
  wall(edge,[.546,.811,.3695,.005,.955],[.556,.815,.371,.004,.965]);
  wall(shadow,[.596,.826,.377],[.613,.83,.383],[.621,.828,.381]);
  wall(glaze,[.607,.826,.379],[.606,.84,.394],[.609,.85,.403],[.618,.857,.41],
     [.63,.86,.413],[.642,.858,.411],[.652,.852,.405],[.659,.843,.396],[.662,.829,.382],
     [.66,.817,.37],[.653,.807,.360],[.642,.8,.354],[.627,.796,.35]);
  wall(bowl,[.627,.796,.35],[.576,.782,.345,.002,1],[.485,.742,.328,.016,.83],
     [.382,.691,.305,.033,.56],[.307,.655,.282,.047,.3],[.26,.62,.258,.056,.16],
     [.227,.585,.231,.058,.07],[.209,.544,.207,.062,.023],[.202,.503,.183,.062,0],
     [.2,.465,.153,.062,0],[.2,.00001,.00001,.062,0]);

  // Four cast ball-and-claw feet. Raised ribs follow each flared socket.
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const out=V(.65*sx,0,.76*sz),across=V(.76*sx,0,-.65*sz);
    const point=(h,r=0,t=0)=>V(.037+.506*sx,h,.223*sz).addScaledVector(out,r).addScaledVector(across,t);
    const ball=point(.046,.074);
    oval(brass,ball,.046,.046,.046,16);
    const levels=[[.056,.073,.031,.031],[.083,.064,.041,.039],[.098,.052,.033,.034],
       [.121,.041,.025,.029],[.134,.028,.026,.032],[.169,.009,.037,.047],
       [.209,.001,.045,.077],[.235,.008,.049,.086],[.254,.003,.038,.065],[.256,-.009,.026,.048]];
    const sculpt=(a,[h,r,depth,width])=>point(h,r+depth*Math.cos(a),width*Math.sin(a));
    const rings=levels.map(L=>Array.from({length:16},(_,i)=>sculpt(-sx*sz*i*tau/16,L)));
    sheet(rings,cast);
    for(let k=-2;k<=2;k++){
      const path=levels.slice(2,-1).map((L,i)=>sculpt(k*(.28+i*.053),L));
      tube(k===0?edge:brass,path,k===0?.0065:.0045,9,6);
    }
    for(let k=-1;k<=1;k++){
      const a=k*.94;
      const path=[[.091,.02],[.08,.038],[.056,.05],[.035,.046],[.025,.04]]
        .map(([h,r])=>point(h,.067+r*Math.cos(a),r*Math.sin(a)));
      tube(cast,path,.009,7,6);
      oval(edge,path[4],.007,.008,.007,8);
    }
    const tip=point(.229,.06);
    oval(brass,tip,.017,.022,.016);
  }

  // Freestanding mixer, on paired vertical supplies with compression nuts.
  const X=.885;
  for (const side of [-1,1]){
    const z=side*.104;
    spindle(cast,X,0,z,[[0,0],[0,.046],[.009,.046],[.013,.042],[.016,.034],[.026,.028],[.033,.02],[.045,.018]]);
    spindle(brass,X,0,z,[[.032,.019],[.048,.019],[.05,.0145],[.622,.0145],[.626,.019],[.65,.019],[.653,.016],[.72,.016]]);
    for(const y of [.045,.613,.663,.756]){
      spindle(edge,X,y,z,[[0,.015],[.003,.021],[.01,.021],[.013,.016]],up,8);
    }
    spindle(brass,X,0,z,[[.68,.016],[.687,.022],[.693,.022],[.697,.027],[.705,.03],[.733,.03],[.74,.024],[.754,.021],[.758,.022],[.761,.014],[.785,.011]]);
    spindle(cast,X,.745,z,[[0,.02],[.003,.024],[.009,.024],[.012,.018]],up,8);
    const center=V(X,.79,z);
    for(const d of [V(.94,0,.34),V(-.34,0,.94)]){
      rod(brass,center.clone().addScaledVector(d,-.047),center.clone().addScaledVector(d,.047),.007);
      for(const s of [-1,1]){
        const end=center.clone().addScaledVector(d,s*.043);
        spindle(glaze,end.x,end.y,end.z,[[-.017,.007],[-.01,.011],[.007,.012],[.013,.01],[.015,.005],[.015,0]],d.clone().multiplyScalar(s),12);
      }
    }
    spindle(edge,X,0,z,[[.778,.01],[.781,.018],[.797,.0195],[.804,.016],[.804,.008]]);
    oval(side===1?fire:cool,V(X,.804,z),.013,.004,.013);
  }
  rod(brass,V(X,.719,-.104),V(X,.719,.104),.0165,16);
  for(const z of [-.07,-.035,.035,.07])
    spindle(edge,X,.719,z,[[-.005,.016],[-.004,.021],[.004,.021],[.005,.016]],V(0,0,1),12);
  oval(cast,V(X,.719,0),.036,.032,.032);
  tube(brass,[V(X,.719,0),V(.84,.722,0),V(.775,.759,0),V(.722,.767,0),V(.683,.749,0),V(.673,.714,0)],.019,20,12);
  spindle(edge,.673,.695,0,[[0,.015],[0,.026],[.006,.027],[.01,.023],[.022,.021],[.025,.019]]);
  rod(rubber,V(.673,.696,0),V(.673,.694,0),.015);

  // Overflow, waste flange and tethered vulcanite stopper.
  spindle(brass,.503,.199,0,[[0,.014],[0,.04],[.004,.039],[.006,.032],[.006,.017],[.002,.014]]);
  spindle(rubber,.503,.2,0,[[0,0],[0,.022],[.009,.024],[.012,.023],[.012,0]]);
  spindle(edge,.503,.212,0,[[0,0],[0,.012],[.004,.011],[.011,.005],[.012,0]]);
  const inner=V(-.91,.41,0);
  spindle(brass,.745,.507,0,[[-.011,.044],[0,.045],[.006,.04],[.011,.027],[.011,0]],inner);
  for(const z of [-.015,0,.015]) oval(rubber,V(.737,.502,z),.005,.008,.004,8);
  tube(cast,[V(.737,.531,0),V(.708,.418,.016),V(.647,.277,.034),V(.572,.216,.033),V(.503,.224,0)],.0027,24,5);

  // Hanging bath linen. The folds continue around the roll into the bowl.
  const sweep=[[.501,-.098],[.557,-.09],[.623,-.085],[.654,-.076],[.671,-.054],[.675,-.028],
     [.673,-.009],[.665,.008],[.645,.019],[.616,.023],[.532,.021],[.44,.015],[.379,.012],
     [.37,.011],[.36,.011],[.338,.01],[.327,.01],[.308,.01],[.3,.01]];
  function fabric(i,u){
    const [h,r]=sweep[i], x=-.243+.345*u+.009*Math.sin(6*h+u*2);
    const e=.413*(1-Math.abs(x/.86)**P)**(1/P);
    const wave=(.008*Math.cos(18*u+.32*i)+.003*Math.sin(39*u-.19*i))*(i>1&&i<9?.58:1);
    const a=Math.min(Math.PI,Math.max(0,(i-2)*Math.PI/7));
    return V(x, h+lift(x/.86)+Math.sin(a)*wave+.004*Math.cos(u*10),
       e+r-Math.cos(a)*wave+Math.max(0,.46-h)*.035*Math.cos(u*16));
  }
  const folds=sweep.map((_,i)=>Array.from({length:33},(_,j)=>fabric(i,j/32)));
  for (const m of [cloth,cotton,brick]) m.side=THREE.DoubleSide;
  for (const [lo,hi,m] of [[0,12,cloth],[12,13,cotton],[13,14,cloth],[14,15,cotton],[15,16,cloth],[16,17,cotton],[17,18,brick]]){
    sheet(folds.slice(lo,hi+1),m,false);
  }
  for (const u of [0,1]) tube(brick,sweep.map((_,i)=>fabric(i,u)),.0026,30,5);
  tube(brick,folds[18],.0025,32,5);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
