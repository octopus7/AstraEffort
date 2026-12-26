import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Stand-alone civic portal, sill at +0.30 m. The two stone treads face +Z.
export const view = [.40,.235,1];
export function createProp() {
  const result = new THREE.Group(), parts = new Map();
  const pi = Math.PI, c = Math.cos, s = Math.sin;
  function finish(name,color,roughness=.72,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function put(m,geo,x=0,y=0,z=0,roll=0) {
    if (roll) geo.rotateZ(roll);
    geo.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(m,x,y,z,w,h,d,b=0,roll=0) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,roll);
  }
  function bar(m,x1,y1,x2,y2,z,w,d,b=0) {
    box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,d,b,Math.atan2(y2-y1,x2-x1));
  }
  function relief(m,outline,z,d,b=0) {
    const shape = new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    put(m,new THREE.ExtrudeGeometry(shape,{depth:d-2*b, bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  function arc(m,x,y,z,inside,outside,a0,a1,d,n=16,b=0) {
    const outline = [];
    for (let i=0;i<=n;i++) {
      const a=a0+(a1-a0)*i/n;
      outline.push([x+outside*c(a),y+outside*s(a)]);
    }
    if (inside===0) outline.push([x,y]);
    else for (let i=n;i>=0;i--) {
      const a=a0+(a1-a0)*i/n;
      outline.push([x+inside*c(a),y+inside*s(a)]);
    }
    relief(m,outline,z,d,b);
  }
  function circle(m,x,y,z,r,d,n=24) {
    put(m,new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),x,y,z);
  }
  const body=finish('Honey limestone','#d3b88e'),
    shade=finish('Sandstone returns','#af916c'),
    light=finish('Carved Bath stone','#dfc9a3'),
    edge=finish('Fresh cut limestone','#ecd6ae'),
    tan=finish('Oxide stained ashlar','#c4a47d'),
    joint=finish('Lime mortar in shade','#88735e'),
    stair=finish('Honed granite steps','#999289'),
    base=finish('Water stained plinths','#746b60'),
    painted=finish('Bottle green oak','#174747',.49),
    raised=finish('Bolection mouldings','#25605b',.42),
    depth=finish('Dark rebated wood','#102e30',.56),
    bronze=finish('Patinated door bronze','#88532a',.43,.58),
    gold=finish('Burnished bronze','#e2a64d',.31,.69),
    yellow=finish('Bright brass edges','#ffd381',.26,.67),
    copper=finish('Patinated copper roof','#37746c',.54,.42),
    slate=finish('Enamelled frieze','#244c4a',.34,.24),
    glints=[finish('Antique blue glass','#55929b',.18,.30),finish('Antique glass shaded','#35606d',.22,.32)];

  function turned(m,x,z,profile,n=32) {
    put(m,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),x,0,z);
  }
  function bead(m,x,y,z,r,t=0.01,n=24) {
    put(m,new THREE.TorusGeometry(r,t,6,n),x,y,z);
  }
  function moulding(m,x,y,z,w,h,r,d,b=0) {
    for (const k of [-1,1]) {
      box(m,x+k*(w-r)/2,y,z,r,h,d,b);
      box(m,x,y+k*(h-r)/2,z,w-2*r,r,d,b);
    }
  }

  // Stone side walls and the actual semicircular opening between them.
  const spring=2.40;
  for (const [y,w,z,d] of [[.075,3.80,0,1.58],[.225,3.58,-.14,1.30]]) {
    box(stair,0,y,z,w,.15,d,.013);
    box(body,0,y+.045,z+d/2-.016,w+.012,.050,.073,.009);
    box(base,0,y+.012,z+d/2-.014,w-.03,.017,.038);
  }
  for (const k of [-1,1]) {
    box(joint,k*1.303,1.87,-.54,.755,3.14,.435);
    for (let j=0;j<10;j++) {
      const h=.314;
      box([body,tan,body,shade,body][(j+(k+1))%5],k*1.307,.30+h*(j+.5),-.54,.782,h-.007,.48,.018);
    }
    box(shade,k*1.306,.49,-.535,.8,.38,.51,.017);
    box(body,k*1.305,.69,-.53,.845,.075,.565,.011);
    box(light,k*1.3,spring-.047,-.529,.87,.09,.56,.01);
    box(light,k*.944,1.35,-.49,.156,2.1,.464,.012);
    box(shade,k*.89,1.35,-.26,.047,2.1,.06,.007);
    box(body,k*.88,1.35,-.235,.034,2.1,.065,.009);
  }
  const bridge=[[-.922,3.445],[.922,3.445],[.922,spring]];
  for (let j=0;j<=32;j++) bridge.push([.85*c(j*pi/32),spring+.85*s(j*pi/32)]);
  bridge.push([-.922,spring]);
  relief(body,bridge,-.541,.472);
  for(let j=0;j<15;j++) {
    const a=j*pi/15,b=(j+1)*pi/15;
    arc(j===7?edge:[light,body,light][j%3],0,spring,-.28,.875,j===7?1.046:1.017,a+.012,b-.012,
        j===7?.202:.117,3,.006);
  }
  arc(shade,0,spring,-.24,.837,.882,0,pi,.075,36,.004);
  arc(light,0,spring,-.215,.839,.865,0,pi,.070,36,.004);

  // Glazed fan with a second set of bronze spokes over the radiating panes.
  for (let j=0;j<10;j++) {
    const a=j*pi/10;
    arc(glints[(j+(j>4?1:0))%2],0,spring,-.554,0,.84,a,a+pi/10,.047,4);
  }
  arc(depth,0,spring,-.525,.789,.871,0,pi,.26,36);
  arc(painted,0,spring,-.39,.772,.854,0,pi,.065,36,.004);
  arc(gold,0,spring,-.365,.765,.779,0,pi,.038,36);
  for(const face of [-.505,-.602]) {
    for(let j=1;j<10;j++) {
      const a=j*pi/10;
      bar(painted,.12*c(a),spring+.12*s(a),.804*c(a),spring+.804*s(a),face,.032,.045);
      bar(gold,.188*c(a),spring+.188*s(a),.79*c(a),spring+.79*s(a),face+(face<-.55?-.025:.025),.012,.018);
    }
    arc(gold,0,spring,face,.492,.515,0,pi,.047,32);
    arc(slate,0,spring,face,.0,.19,0,pi,.061,20);
    arc(yellow,0,spring,face,.164,.187,0,pi,.073,20);
  }
  box(depth,0,spring-.032,-.53,1.79,.116,.33,.011);
  box(raised,0,spring-.005,-.368,1.776,.068,.076,.009);
  box(gold,0,spring+.01,-.33,1.735,.012,.021);
  for(const k of [-1,1]) {
    const x=k*.406;
    box(depth,k*.858,1.347,-.539,.13,2.10,.33,.008);
    box(raised,k*.840,1.35,-.375,.087,2.1,.084,.009);
    box(gold,k*.805,1.35,-.334,.013,2.1,.016);
    box(painted,x,1.324,-.526,.798,2.042,.172,.007);
    for(const [y,h] of [[.829,.508],[1.764,.936]]) {
      for(const side of [-1,1]) {
        const z=-.526+side*.09;
        box(depth,x,y,z,.573,h,.023);
        moulding(raised,x,y,z+side*.018,.63,h+.038,.044,.051,side===1?.007:0);
        moulding(gold,x,y,z+side*.027,.539,h-.050,.012,.024);
        box(raised,x,y,z+side*.019,.452,h-.130,.042,.019);
        box(painted,x,y,z+side*.037,.39,h-.196,.018,side===1?.006:0);
      }
    }
    box(bronze,x,.433,-.43,.696,.156,.027,.006);
    box(gold,x,.484,-.416,.666,.018,.016);
    box(gold,x,.382,-.416,.666,.018,.016);
    box(raised,x,1.18,-.43,.67,.109,.038,.009);
    box(gold,x,1.18,-.408,.57,.012,.009);
    for(const side of [-1,1]) {
      const px=k*.099,z=-.526+side*.116;
      box(bronze,px,1.277,z,.084,.37,.034,.01);
      for(const y of [1.13,1.424]) {
        circle(gold,px,y,z+side*.029,.053,.046,12);
        circle(yellow,px,y,z+side*.079,.022,.071,10);
      }
      put(gold,new THREE.CylinderGeometry(.02,.02,.33,10),px,1.277,z+side*.110);
    }
  }
  box(raised,0,1.32,-.432,.041,2.026,.043,.005);
  box(gold,0,1.316,-.407,.012,2.015,.013);

  // Flutes fade into collars at both ends, with slight entasis.
  function shaft(x,z) {
    const verts=[], index=[], uv=[], count=16*6;
    const rows=[[.894,.211,0],[.953,.209,.89],[1.84,.197,1],[2.879,.17,.96],[2.932,.17,0]];
    rows.forEach(([y,rad,flute],j)=>{
      for(let i=0;i<count;i++){
        const a=2*pi*i/count,r=rad-flute*[0,.004,.014,.018,.014,.004][i%6];
        verts.push(x+r*c(a),y,z+r*s(a));
        uv.push(i/count,(y-.894)/2.04);
        if(j) {
          const u=i+count*(j-1),v=(i+1)%count+count*(j-1);
          index.push(u,u+count,v, v,u+count,v+count);
        }
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();put(light,g);
  }
  for(const k of [-1,1]) {
    const x=k*1.289,z=.034;
    box(base,x,.353,z,.742,.106,.722,.012);
    box(tan,x,.432,z,.702,.072,.67,.01);
    box(body,x,.559,z,.617,.205,.596,.014);
    box(light,x,.683,z,.676,.065,.65,.012);
    box(body,x,.733,z,.619,.05,.59,.008);
    turned(tan,x,z,[[.26,.758],[.276,.78],[.263,.808],[.219,.818],[.217,.851],[.225,.873],[.216,.9]]);
    turned(light,x,z,[[.224,.841],[.246,.857],[.248,.872],[.216,.905]]);
    shaft(x,z);
    turned(body,x,z,[[.173,2.92],[.19,2.94],[.192,2.96],[.179,2.974],[.182,3.018],
                      [.231,3.055],[.264,3.12],[.265,3.169]]);
    turned(edge,x,z,[[.192,2.987],[.194,3.012],[.215,3.03],[.245,3.073],[.246,3.094]]);
    box(tan,x,3.19,z,.584,.144,.548,.023);
    box(body,x,3.255,z,.649,.058,.624,.009);
    box(light,x,3.311,z,.683,.069,.679,.013);
    box(body,x,3.398,z,.716,.117,.697,.014);
    for (const q of [-1,1]) {
      const cx=x+.213*q;
      circle(light,cx,3.153,z+.025,.117,.581);
      circle(tan,cx,3.153,z+.317,.093,.013);
      bead(edge,cx,3.153,z+.327,.085,.014,18);
      circle(body,cx,3.153,z+.327,.052,.032,16);
      bead(light,cx,3.153,z+.345,.039,.013,14);
    }
    box(edge,x,3.233,z+.296,.458,.046,.061,.014);
  }

  // Shadow courses, dentils and a copper-capped classical gable.
  for (const [m,y,w,h,d,b] of [
    [light,3.470,3.521,.082,1.25,.012],[shade,3.536,3.432,.052,1.14,.005],
    [tan,3.648,3.442,.182,1.082,.009],[light,3.762,3.56,.066,1.206,.009],
    [shade,3.837,3.54,.088,1.21,.007],[edge,3.913,3.722,.089,1.305,.015],
    [body,3.981,3.824,.068,1.355,.01]
  ]) box(m,0,y,-.18,w,h,d,b);
  box(slate,0,3.646,.358,3.344,.16,.036,.006);
  for (const k of [-1,1]) {
    box(gold,0,3.646+k*.068,.378,3.33,.013,.012);
    box(gold,k*.81,3.646,.38,1.052,.012,.021);
    for (const x of [.18,1.48]) {
      box(bronze,k*x,3.646,.386,.088,.088,.022,0,pi/4);
      box(yellow,k*x,3.646,.402,.056,.056,.018,0,pi/4);
    }
  }
  for(let j=-10;j<=10;j++) {
    for (const z of [.445,-.804]) box(body,j*.164,3.834,z,.093,.09,.091);
  }
  for (const k of [-1,1]) for (let i=-3;i<=3;i++)
    box(body,k*1.783,3.834,-.18+i*.16,.087,.09,.091);

  relief(body,[[-1.854,4],[0,4.612],[1.854,4]],-.184,1.176,.006);
  relief(tan,[[-1.50,4.042],[0,4.535],[1.50,4.042]],.412,.036,.004);
  for (const k of [-1,1]) {
    bar(shade,0,4.544,k*1.797,3.959,-.18,.08,1.26,.006);
    bar(edge,0,4.616,k*1.89,4.0,-.18,.115,1.375,.012);
    bar(copper,0,4.698,k*1.924,4.073,-.18,.064,1.427,.011);
    for (let j=1;j<6;j++) {
      const x=k*j*.32;
      box(copper,x,4.733-Math.abs(x)*.325,-.18,.027,.03,1.39,0,-k*.314);
    }
    // Laurel sprays carved in low relief on either side of the central boss.
    bar(light,k*.220,4.069,k*1.017,4.104,.459,.027,.049,.004);
    for(let j=0;j<5;j++) {
      const x=.245+j*.135, len=.145-j*.018;
      relief(light,[[k*x,4.085],[k*(x+.020),4.085+len*.6],[k*(x+.123),4.085+len],
        [k*(x+.092),4.085+len*.31]],.459,.067,.006);
    }
  }
  circle(shade,0,4.241,.452,.206,.054,36);
  circle(light,0,4.241,.481,.182,.069,36);
  circle(slate,0,4.241,.519,.145,.023,36);
  bead(gold,0,4.241,.537,.137,.013,32);
  for(let j=0;j<8;j++) {
    const a=j*pi/4;
    box(gold,.06*c(a),4.241+.06*s(a),.55,.092,.032,.031,.009,a);
  }
  circle(yellow,0,4.241,.568,.046,.027,16);

  for (const [m,geometries] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries),m);
    if([light,body,edge,tan,shade,stair,...glints].includes(m)) {
      const g=mesh.geometry, p=g.attributes.position, tint=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const v=.96-.16*Math.exp(-y*2)-.20*Math.exp(-Math.abs(y-3.409)*5)
          +.035*s(x*9+z*10+y*17)+.027*s(z*14-y*8-x*6);
        const a=glints.includes(m)?.50+1.06*(y-spring):v;
        tint.push(a,a,.04+.96*a);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      m.vertexColors=true;
    }
    mesh.name=m.name;
    result.add(mesh);
  }
  return result;
}
