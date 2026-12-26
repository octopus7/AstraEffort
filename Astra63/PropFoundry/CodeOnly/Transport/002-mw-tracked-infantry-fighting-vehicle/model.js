import * as T from 'three';

export const view = [1.16, .727, 1];

const PI = Math.PI;
const pivotY = .617;
const pivotZ = -3.087;

export function setState(root, active) {
  const ramp = root.getObjectByName('Rear boarding ramp');
  const a = active ? -PI / 2 - Math.asin(pivotY / Math.hypot(1.16, .087)) + Math.atan(.087 / 1.16) : 0;
  ramp.rotation.x = a;
  const y = pivotY + .727 * Math.cos(a) + .127 * Math.sin(a);
  const z = pivotZ + .727 * Math.sin(a) - .127 * Math.cos(a);
  for (const name of ['Port lift arm', 'Starboard lift arm']) {
    const arm = root.getObjectByName(name);
    const dy = y - arm.position.y, dz = z - arm.position.z;
    arm.rotation.x = Math.atan2(dz, dy);
    arm.scale.y = Math.hypot(dy, dz);
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel — tracked infantry carrier';
  const sides = [-1, 1];
  const up = new T.Vector3(0, 1, 0);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const paint = (name, color, metalness=.16, roughness=.69, emissive=0) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness, emissive });
  const olive = paint('Willow armour', 0x697753);
  const sage = paint('Sunwashed olive', 0x839067);
  const fern = paint('Forest green', 0x4e5e42);
  const shade = paint('Recessed armour', 0x384437);
  const steel = paint('Blacked steel', 0x303b40, .64, .45);
  const iron = paint('Track alloy', 0x505b59, .62, .58);
  const wear = paint('Burnished edges', 0xa7aa94, .59, .48);
  const sand = paint('Sand canvas', 0xba975f, .02, .93);
  const web = paint('Webbing', 0x645339, .08, .87);
  const rubber = paint('Tire rubber', 0x22272a, .04, .91);
  const dark = paint('Shadow gaps', 0x141c20, .08, .92);
  const ivory = paint('Recognition bands', 0xefe5b9, .14, .66);
  const blue = paint('Sight glass', 0x22637a, .45, .18);
  const glint = paint('Coated lenses', 0x7cd4d9, .45, .2, 0x123237);
  const amber = paint('Amber reflectors', 0xe38a30, .34, .28, 0x472307);
  const red = paint('Tail lamps', 0xbc4231, .38, .24, 0x4f0703);
  const light = paint('Ceramic lamps', 0xffe6b0, .28, .22, 0x5f4624);

  // Batch the small parts of each assembly while retaining the moving joints.
  let section = root;
  const batches = new Map();
  function joint(name, p=[0,0,0], r=[0,0,0]) {
    const g = new T.Group();
    g.name = name;
    g.position.set(...p);
    g.rotation.set(...r);
    section.add(g);
    return g;
  }
  function assembly(name, p, r, draw) {
    const parent = section;
    section = joint(name, p, r);
    draw();
    section = parent;
  }
  function emit(m, geo, p, r) {
    if (r?.isQuaternion) geo.applyQuaternion(r);
    else if (r) geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...r)));
    if (p) geo.translate(...p);
    if (!batches.has(section)) batches.set(section, new Map());
    const map = batches.get(section);
    if (!map.has(m)) map.set(m, []);
    const out = map.get(m);
    const a = geo.attributes.position;
    for (let k = 0; k < (geo.index?.count ?? a.count); k++) {
      const j = geo.index ? geo.index.getX(k) : k;
      out.push(a.getX(j), a.getY(j), a.getZ(j));
    }
    geo.dispose();
  }
  function bake() {
    for (const [g,map] of batches) for (const [mat,vertices] of map) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
      geo.computeVertexNormals();
      const n = geo.attributes.normal.array, uv = [];
      // Per-face planar mapping in local metres preserves density on sloped armour.
      for (let i = 0; i < n.length; i += 9) {
        const x = Math.abs(n[i]), y = Math.abs(n[i+1]), z = Math.abs(n[i+2]);
        const [u,v] = x > y && x > z ? [2,1] : y > z ? [0,2] : [0,1];
        for (let k = i; k < i+9; k += 3) uv.push(vertices[k+u],vertices[k+v]);
      }
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
      const mesh = new T.Mesh(geo,mat);
      mesh.name = g.name+' · '+mat.name;
      g.add(mesh);
    }
  }
  function box(m,p,size,r) { emit(m,new T.BoxGeometry(...size),p,r); }
  function rod(m,a,b,r,s=r,n=8) {
    const dir = V(...b).sub(V(...a)), len = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    emit(m,new T.CylinderGeometry(s,r,len,n), V(...a).lerp(V(...b),.5).toArray(),q);
  }
  function loft(m,rows,p,r) {
    const verts = [], center = V(0,0,0);
    for (const ring of rows) for (const v of ring) center.add(V(...v));
    center.divideScalar(rows.length*rows[0].length);
    function face(f) {
      const a=V(...f[0]), b=V(...f[1]), c=V(...f[2]);
      const flip = b.sub(a).cross(c.sub(a)).dot(a.sub(center)) < 0;
      for (let k=2;k<f.length;k++) verts.push(...f[0],...f[flip?k:k-1],...f[flip?k-1:k]);
    }
    face(rows[0]); face(rows.at(-1));
    for (let i=1;i<rows.length;i++) {
      const a=rows[i-1], b=rows[i];
      for (let k=0;k<a.length;k++) {
        const j=(k+1)%a.length;
        face([a[k],a[j],b[j],b[k]]);
      }
    }
    emit(m, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(verts,3)),p,r);
  }
  function oct(w,d,c) {
    const x=w/2,z=d/2;
    return [[-x+c,-z],[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c]];
  }
  function plate(m,p,w,h,d,c,r,bevel=0) {
    const ring=(y,i)=>oct(w-i*2,d-i*2,c-i*.55).map(([x,z])=>[x,y,z]);
    const rings=[ring(-h/2,0),ring(h/2-bevel,0)];
    if (bevel) rings.push(ring(h/2,bevel));
    loft(m,rings,p,r);
  }
  function side(m,p,w,zy,r) {
    loft(m,sides.map(i=>zy.map(([z,y])=>[i*w/2,y,z])),p,r);
  }
  function faceplate(m,p,w,h,d,c) {
    loft(m,sides.map(i=>oct(w,h,c).map(([x,y])=>[x,y,i*d/2])),p);
  }
  function grab(m,a,b,d,th=.014) {
    const aa=V(...a).add(V(...d)).toArray(), bb=V(...b).add(V(...d)).toArray();
    rod(m,a,aa,th,th,6); rod(m,b,bb,th,th,6); rod(m,aa,bb,th,th,6);
  }

  // The belt follows two tangent arcs at each raised end of the suspension.
  const R=.39, Y=.446, Z=1.965, X=1.35, climb=.331, reach=.697;
  const slope=Math.atan2(climb,reach), line=Math.hypot(climb,reach);
  const top=Z+reach, arc=(PI-slope)*R;
  const half=top+arc+line+R*slope+Z;
  function belt(s) {
    const mirror=s>half;
    let t=mirror ? half*2-s : s;
    let y,z,a;
    if (t < top) {
      y=Y+climb+R; z=t; a=0;
    } else if ((t-=top)<arc) {
      a=t/R; y=Y+climb+R*Math.cos(a); z=top+R*Math.sin(a);
    } else if ((t-=arc)<line) {
      a=PI-slope; y=Y+climb+R*Math.cos(a)-t*Math.sin(a); z=top+R*Math.sin(a)+t*Math.cos(a);
    } else if ((t-=line)<R*slope) {
      a=PI-slope+t/R; y=Y+R*Math.cos(a); z=Z+R*Math.sin(a);
    } else {
      y=Y-R; z=Z+R*slope-t; a=PI;
    }
    return [y,mirror?-z:z,mirror?-a:a];
  }
  function track(s) {
    const x=s*X, count=76, pitch=half*2/count;
    for (let k=0;k<count;k++) {
      const [y,z,a]=belt((k+.5)*pitch);
      const tread=(m,offset,w,h,l,dx=0)=>box(m,[x+s*dx,y+offset*Math.cos(a),z+offset*Math.sin(a)],[w,h,l],[a,0,0]);
      tread(k%7===2?steel:iron,0,.512,.068,pitch*.99);
      if (y>1.05) continue;
      // Allow the pad at the break in slope to sit flush against the floor.
      const clearance=Math.cos(a)<-.5 ? (y-.36*pitch*Math.abs(Math.sin(a)))/-Math.cos(a)-.014 : .042;
      tread(rubber,Math.min(.042,clearance),.388,.028,pitch*.72);
      tread(k%5===0?wear:steel,-.008,.054,.06,pitch*.76,.266);
      rod(k%3===0?wear:iron,[x+s*.284,y,z],[x+s*.305,y,z],.022,.022,5);
    }
    for (let k=0; k<6; k++) {
      const z=Z*(k*.4-1);
      rod(steel,[s*1.01,Y+.26,z-.21],[s*1.23,Y,z],.083,.087,6);
      wheel(s,Y,z,false);
    }
    for (const d of sides) wheel(s,Y+climb,d*top,true);
  }
  function wheel(s,y,z,end) {
    const turn=(m,x0,x1,r0,r1=r0,n=16)=>rod(m,[s*x0,y,z],[s*x1,y,z],r0,r1,n);
    const boltCircle=(m,count,r,x0,x1,radius,n=5)=>{
      for (let i=0;i<count;i++) {
        const a=2*PI*(i+.5)/count, b=y+r*Math.cos(a), c=z+r*Math.sin(a);
        rod(m,[s*x0,b,c],[s*x1,b,c],radius,radius,n);
      }
    };
    if (end) {
      turn(steel,1.015,1.543,.305);
      for (let i=0;i<12;i++) {
        const a=i*PI/6;
        box(iron,[s*1.391,y+.318*Math.cos(a),z+.318*Math.sin(a)],[.306,.085,.062],[a,0,0]);
      }
      turn(iron,1.527,1.575,.294,.277);
      boltCircle(dark,8,.211,1.571,1.581,.045,6);
      turn(fern,1.57,1.604,.143,.118,10);
      turn(wear,1.599,1.611,.071,.066,8);
    } else {
      turn(rubber,1.145,1.536,.362);
      turn(fern,1.528,1.56,.3,.283);
      turn(shade,1.55,1.566,.244);
      turn(olive,1.56,1.58,.2,.174,12);
      turn(sage,1.578,1.62,.106,.097,10);
      turn(steel,1.615,1.635,.058,.056,8);
      boltCircle(iron,5,.141,1.578,1.593,.023);
    }
  }
  for (const s of sides) assembly(s<0?'Port running gear':'Starboard running gear',undefined,undefined,()=>track(s));

  assembly('Armoured hull',undefined,undefined,()=>{
    side(fern,[0,0,0],2.03,[[-3.092,.41],[-2.95,.326],[2.395,.326],[2.763,.605],[-3.092,.605]]);
    side(olive,[0,0,0],2.124,[[-1.324,.585],[2.75,.585],[3.224,1.181],[3.224,1.232],[-1.324,1.232]]);
    box(olive,[0,1.537,.147],[1.937,.665,2.946]);
    box(fern,[0,1.806,-2.195],[1.94,.127,1.758]);
    for (const s of sides) {
      box(shade,[1.036*s,.932,-2.177],[.193,.668,1.798]);
      box(steel,[1.071*s,.923,.352],[.091,.54,3.445]);
      loft(olive,[-3.075,1.62].map(z=>[
        [.967*s,1.222,z],[1.617*s,1.222,z],[1.617*s,1.563,z],
        [1.353*s,1.87,z],[.967*s,1.87,z]
      ]));
      box(steel,[1.343*s,1.222,-.085],[.623,.075,5.978]);
    }
    function bow(z,w,edge,roof) {
      return [[-w,1.219,z],[w,1.219,z],[w,edge,z],[1.353,roof,z],[-1.353,roof,z],[-w,edge,z]];
    }
    loft(olive,[bow(1.62,1.617,1.563,1.87),bow(3.224,1.447,1.263,1.286)]);
    plate(fern,[0,1.238,3.194],2.929,.095,.151,.059);
    // Front tow eyes and the folded wave guard.
    side(fern,[0,0,0],1.742,[[2.763,.62],[2.81,.614],[3.227,1.139],[3.194,1.18]]);
    box(steel,[0,.952,3.059],[1.407,.319,.033],[-.672,0,0]);
    box(olive,[0,.947,3.082],[1.365,.242,.052],[-.672,0,0]);
    for (const s of sides) {
      const x=s*.885;
      box(iron,[x,1.02,3.105],[.173,.219,.094],[-.672,0,0]);
      grab(wear,[x-.064,1.069,3.186],[x+.064,1.069,3.186],[0,-.143,.08],.026);
      rod(steel,[x-.115,1.069,3.171],[x+.115,1.069,3.171],.043);
      for (const d of sides) box(sage,[x+.079*d,.79,2.93],[.038,.23,.053],[-.672,0,0]);
    }
  });

  const incline=Math.atan2(.584,1.604);
  assembly('Glacis and lamps',[0,1.578,2.422],[incline,0,0],()=>{
    plate(shade,[0,.015,.021],1.786,.044,1.188,.157);
    plate(olive,[0,.052,.024],1.746,.068,1.147,.153,null,.022);
    for (const s of sides) {
      const x=s*1.194;
      // Recessed double lamp group with a steel protective bow.
      box(shade,[x,.078,.441],[.417,.173,.341]);
      box(steel,[x,.168,.445],[.381,.145,.325],[-incline,0,0]);
      rod(iron,[x-.049*s,.2,.549],[x-.049*s,.227,.655],.091,.09,10);
      rod(light,[x-.049*s,.221,.647],[x-.049*s,.229,.667],.071,.067,10);
      box(amber,[x+.098*s,.218,.63],[.072,.073,.047],[-incline,0,0]);
      grab(steel,[x-.197,.012,.544],[x+.197,.012,.544],[0,.293,.004],.019);
      for (const d of sides) rod(steel,[x+.197*d,.305,.548],[x+.197*d,.009,.19],.019,.019,6);
      rod(iron,[s*.651,.125,-.482],[s*.851,.125,-.482],.043);
      box(fern,[s*.75,.065,-.491],[.101,.12,.206]);
      for (let i=0;i<3;i++) {
        const u=s*(.63+i*.051);
        box(sage,[u,.092,.073],[.024,.02,.433]);
      }
      rod(wear,[s*.718,.08,.442],[s*.718,.096,.442],.025,.025,6);
      box(fern,[x,.023,-.328],[.305,.051,.739]);
      for (let j=0;j<5;j++) box(steel,[x,.056,-.56+j*.117],[.247,.024,.056]);
    }
    // Stepped stripe spanning the foremost armour plate.
    for (let j=0;j<2;j++) box(ivory,[-.397+j*.191,.087,.03],[.11,.007,1.129]);
    for (const s of sides) box(iron,[.342*s,.034,.706],[.389,.079,.095]);
    grab(steel,[-.3,.069,.71],[.3,.069,.71],[0,.079,0]);
    // Front access cover with a recessed latch.
    plate(fern,[.203,.087,.027],.476,.026,.711,.066);
    plate(olive,[.203,.106,.027],.436,.021,.668,.046);
    box(shade,[.205,.12,.196],[.218,.022,.069]);
    box(iron,[.205,.132,.203],[.144,.023,.039]);
    for (const s of sides) {
      box(steel,[.205+.136*s,.12,-.287],[.082,.032,.121]);
      rod(wear,[.155+.136*s,.133,-.29],[.255+.136*s,.133,-.29],.021,.021,6);
    }
  });

  for (const s of sides) assembly(s<0?'Port skirt':'Starboard skirt',undefined,undefined,()=>{
    side(shade,[s*1.561,0,0],.138,[[-3.065,1.15],[-2.744,.943],[2.744,.943],[3.065,1.15],[3.065,1.489],[-3.065,1.489]]);
    for (let i=-2;i<=2;i++) {
      const z=i*1.215, x=s*1.654;
      const rise=i===2?.218:.089, rear=i===-2?.218:.089;
      side(i===-1 || i===2?fern:olive,[x,0,z],.173,[
        [-.591,1.551],[-.591,.925+rear],[-.591+rear,.925],[.591-rise,.925],[.591,.925+rise],[.591,1.551]
      ]);
      side(i===-1 || i===2?olive:sage,[x,0,z],.185,[[-.591,1.50],[.591,1.50],[.572,1.565],[-.572,1.565]]);
      box(shade,[s*1.738,1.032,z],[.021,.034,.661]);
      for (const d of sides) {
        const b=z+.388*d;
        rod(iron,[1.735*s,1.066,b],[1.758*s,1.066,b],.025,.025,6);
      }
      // Chips along the folded upper rim, arranged differently on each panel.
      const nick=z+.21*Math.sin(17*i+2*s);
      side(wear,[s*1.747,0,nick],.006,[[-.089,1.561],[.051,1.561],[.013,1.54],[-.036,1.55]]);
      side(wear,[s*1.747,0,nick+.09],.006,[[-.017,1.558],[.024,1.558],[-.004,1.54]]);
      for (const d of sides) {
        const b=z+.421*d;
        box(shade,[1.748*s,1.481,b],[.032,.165,.102]);
        rod(iron,[1.759*s,1.445,b],[1.786*s,1.445,b],.026,.026,6);
        rod(wear,[1.757*s,1.519,b],[1.786*s,1.519,b],.019,.019,6);
      }
      if (!i) for (const a of sides) box(ivory,[s*1.743,1.231,.106*a],[.011,.552,.116],[-.326,0,0]);
      if (i===-2||i===2) {
        const d=Math.sign(i);
        box(i<0?red:amber,[s*1.749,1.303,z+d*.453],[.021,.074,.11]);
        for (let k=0;k<3;k++) {
          const y=1.206+.081*k;
          side(shade,[s*1.745,0,z],.019,[[-.26,y],[.208,y],[.247,y+.039],[-.218,y+.039]]);
          box(olive,[s*1.753,y+.04,z],[.039,.02,.424]);
        }
      }
      if (i===1||i===-1) {
        for (const d of sides) box(iron,[s*1.741,1.291,z+.211*d],[.051,.094,.078]);
        grab(steel,[s*1.751,1.294,z-.214],[s*1.751,1.294,z+.214],[s*.063,0,0],.019);
      }
    }
    // Moulded guards over the leading and trailing corners.
    for (const d of sides) {
      side(fern,[1.372*s,0,3.017*d],.613,[[-.251*d,1.51],[.104*d,1.349],[.121*d,1.236],[-.251*d,1.238]]);
      box(rubber,[s*1.36,1.101,3.096*d],[.576,.331,.063],[-.149*d,0,0]);
      box(iron,[s*1.36,1.216,3.131*d],[.589,.063,.043]);
    }
    for (let i=0;i<3;i++) {
      const z=-2.733+i*1.263;
      grab(iron,[s*1.501,1.671,z],[s*1.501,1.671,z+.878],[s*.078,.09,0],.019);
    }
    for (const z of [-1.31,-.686,-.061,.564,1.189]) {
      box(fern,[s*1.485,1.722,z],[.312,.027,.046],[0,0,-.858*s]);
    }
  });

  assembly('Troop bay',undefined,undefined,()=>{
    box(steel,[0,.6,-2.191],[1.918,.048,1.782]);
    box(shade,[0,1.169,-1.348],[1.904,1.163,.067]);
    faceplate(steel,[0,1.124,-1.393],.865,.906,.048,.104);
    faceplate(fern,[0,1.138,-1.431],.727,.752,.046,.067);
    grab(iron,[.199,1.07,-1.446],[.199,1.335,-1.446],[0,0,-.06]);
    for (let k=0;k<8;k++) box(iron,[0,.634,-1.532-k*.193],[1.789,.026,.071]);
    for (const s of sides) {
      box(shade,[s*.962,1.466,-2.238],[.049,.61,1.682]);
      box(iron,[s*.717,.783,-2.171],[.332,.089,1.381]);
      for (let k=0;k<3;k++) {
        const z=-1.681-k*.496;
        box(steel,[s*.787,.696,z],[.349,.166,.123]);
        plate(fern,[s*.716,.884,z],.437,.145,.459,.049,null,.031);
        box(web,[s*.857,1.172,z],[.123,.469,.408],[0,0,s*-.121]);
        box(sand,[s*.771,1.178,z],[.024,.399,.072],[0,0,s*-.121]);
      }
      rod(wear,[s*.608,1.612,-1.347],[s*.608,1.612,-3.035],.021);
      for (const z of [-1.51,-2.953]) rod(wear,[s*.608,1.612,z],[s*.608,1.756,z],.022);
    }
    box(glint,[0,1.739,-2.21],[.102,.032,1.224]);
  });

  assembly('Tail frame and hinge blocks',undefined,undefined,()=>{
    for (const s of sides) {
      box(fern,[s*1.045,1.157,-3.085],[.19,1.176,.091]);
      box(shade,[s*1.299,1.458,-3.087],[.381,.335,.11]);
      faceplate(steel,[s*1.304,1.481,-3.158],.32,.246,.065,.042);
      box(red,[s*1.243,1.505,-3.195],[.145,.119,.029]);
      box(amber,[s*1.386,1.505,-3.195],[.078,.119,.029]);
      box(iron,[s*1.302,1.401,-3.191],[.242,.039,.026]);
      box(iron,[s*1.015,.806,-3.161],[.119,.265,.079]);
      box(steel,[s*.9,1.755,-3.144],[.268,.145,.103]);
      rod(iron,[s*.825,1.749,-3.222],[s*1.039,1.749,-3.222],.055);
      box(steel,[s*.706,.5,-3.119],[.203,.216,.126]);
      rod(iron,[s*.545,pivotY,pivotZ],[s*.826,pivotY,pivotZ],.096);
    }
    box(olive,[0,1.816,-3.094],[1.538,.079,.109]);
    box(light,[0,1.832,-3.154],[.27,.043,.039]);
    rod(steel,[-1.007,pivotY,pivotZ],[1.007,pivotY,pivotZ],.063);
  });
  assembly('Rear boarding ramp',[0,pivotY,pivotZ],undefined,()=>{
    faceplate(fern,[0,.58,-.015],1.891,1.16,.144,.039);
    faceplate(olive,[0,.578,-.092],1.565,.996,.04,.087);
    faceplate(shade,[0,.596,-.117],.984,.886,.036,.083);
    faceplate(fern,[0,.596,-.135],.884,.802,.024,.061);
    faceplate(steel,[0,.794,-.156],.558,.195,.032,.026);
    box(blue,[0,.793,-.179],[.446,.12,.016]);
    box(glint,[.011,.82,-.189],[.41,.026,.007]);
    grab(iron,[-.307,.405,-.143],[-.307,.607,-.143],[0,0,-.075]);
    for (const s of sides) {
      box(sage,[s*.638,.554,-.123],[.091,.754,.043]);
      box(iron,[s*.429,.559+.212*s,-.151],[.116,.068,.044]);
      box(iron,[s*.9,.727,-.094],[.078,.148,.092]);
      rod(wear,[s*.845,.727,-.127],[s*1.029,.727,-.127],.035);
      rod(fern,[s*.27,.003,0],[s*.541,.003,0],.088);
      box(fern,[s*.712,.578,.063],[.156,1.038,.043]);
      for (let j=0;j<3;j++) box(j===1?ivory:amber,[s*.711,.934+j*.058,.086],[.125,.047,.011]);
    }
    for (let k=0;k<7;k++) box(iron,[0,.167+.14*k,.068],[1.319,.045,.035]);
    for (let k=-3;k<=3;k++) box(k%2?iron:amber,[k*.212,1.098,-.096],[.196,.052,.018]);
  });
  for (const s of sides) {
    assembly(s<0?'Port lift arm':'Starboard lift arm',[s*.991,1.749,-3.222],undefined,()=>{
      rod(steel,[0,0,0],[0,.51,0],.037);
      rod(iron,[0,.423,0],[0,.512,0],.042);
      rod(wear,[0,.51,0],[0,1,0],.021);
    });
  }

  assembly('Top deck',undefined,undefined,()=>{
    for (const s of sides) {
      const x=s*.53;
      plate(shade,[x,1.875,-2.193],1.013,.049,1.34,.109);
      plate(olive,[x,1.918,-2.193],.95,.073,1.289,.09,null,.025);
      plate(fern,[x,1.962,-2.178],.697,.025,.934,.079);
      for (let j=0;j<6;j++) box(sage,[x,1.992,-2.523+j*.14],[.62,.044,.063],[.26,0,0]);
      for (const d of sides) {
        const z=-2.184+d*.44;
        rod(iron,[s*.988,1.942,z-.108],[s*.988,1.942,z+.108],.048);
      }
      grab(steel,[s*.17,1.949,-2.324],[s*.17,1.949,-2.048],[0,.085,0]);
    }
    plate(fern,[.774,1.892,1.213],.809,.085,.704,.097);
    plate(sage,[.774,1.965,1.213],.742,.095,.63,.093,null,.038);
    for (const d of [-1,0,1]) {
      box(steel,[.774+d*.2,2.051,1.421],[.18,.102,.177]);
      box(blue,[.774+d*.2,2.063,1.513],[.14,.055,.014]);
    }
    grab(iron,[.616,2.01,1.108],[.915,2.01,1.108],[0,.071,0]);
    plate(shade,[-.856,1.881,1.23],.747,.048,.658,.082);
    for (let j=0;j<8;j++) box(iron,[-1.144+j*.082,1.918,1.23],[.039,.05,.52],[0,0,.245]);
    // A strapped canvas roll and boxed tools on opposite shoulders.
    rod(web,[1.25,1.982,-2.906],[1.25,1.982,-1.603],.159,.164,10);
    rod(sand,[1.25,1.982,-2.889],[1.25,1.982,-1.625],.194,.199,10);
    rod(sand,[1.25,1.982,-2.914],[1.25,1.982,-1.594],.121,.129,10);
    rod(web,[1.25,1.982,-2.919],[1.25,1.982,-1.591],.077,.087,10);
    rod(sand,[1.25,1.982,-2.922],[1.25,1.982,-1.588],.049,.061,8);
    for (const z of [-2.641,-1.858]) {
      rod(web,[1.25,1.982,z-.038],[1.25,1.982,z+.038],.208,.209,10);
      box(iron,[1.445,2.026,z],[.041,.077,.074]);
    }
    for (let j=0;j<2;j++) {
      const z=-2.627+.663*j;
      plate(fern,[-1.233,1.962,z],.383,.26,.617,.055);
      plate(sage,[-1.233,2.127,z],.408,.085,.646,.062,null,.027);
      box(steel,[-1.414,2.069,z],[.072,.11,.097]);
      grab(iron,[-1.233,2.156,z-.129],[-1.233,2.156,z+.129],[0,.06,0]);
    }
  });

  assembly('Faceted remote turret',[-.057,0,.099],[0,-.177,0],()=>{
    const disk=(m,x,z,y0,y1,r,t=r,n=16)=>rod(m,[x,y0,z],[x,y1,z],r,t,n);
    disk(steel,0,0,1.863,1.975,.876);
    disk(fern,0,0,1.941,2.027,.925,.88);
    const outline=(y,w,h,c,offset=0)=>oct(w,h,c).map(([x,z])=>[x,y,z+offset]);
    loft(fern,[outline(1.991,1.792,1.665,.304),outline(2.148,1.948,1.842,.337)]);
    loft(olive,[outline(2.145,1.948,1.842,.337),outline(2.277,1.925,1.815,.339),
      outline(2.57,1.548,1.477,.304,-.062)]);
    plate(sage,[0,2.569,-.06],1.531,.053,1.47,.307,null,.024);

    for (const s of sides) {
      // Folded cheek armour, separation band and clustered smoke canisters.
      const cheek=(y,x,front,back)=>[[x*s,y,back],[(x+.123)*s,y,back+.024],[(x+.123)*s,y,front],[(x-.083)*s,y,front+.232],[(x-.198)*s,y,front+.17]];
      loft(fern,[cheek(2.077,.917,.612,-.576),cheek(2.173,.964,.647,-.582),cheek(2.462,.838,.488,-.489)]);
      loft(olive,[cheek(2.194,.978,.633,-.575),cheek(2.447,.874,.5,-.47)]);
      box(steel,[s*1.03,2.256,.284],[.156,.19,.442],[0,0,.346*s]);
      for (let j=0;j<3;j++) {
        const z=.11+j*.166;
        rod(iron,[s*1.044,2.234,z],[s*1.28,2.499,z+.076],.075,.073);
        rod(steel,[s*1.239,2.451,z+.063],[s*1.299,2.521,z+.082],.081,.08);
        rod(dark,[s*1.289,2.512,z+.079],[s*1.303,2.525,z+.083],.051);
      }
      for (const j of sides) box(ivory,[s*1.049,2.328,-.271+j*.076],[.017,.257,.084],[0,0,.39*s]);
      grab(iron,[s*.632,2.362,-.801],[s*.632,2.116,-.89],[s*.164,.007,-.152],.023);
      faceplate(fern,[s*.461,2.306,.851],.353,.321,.146,.057);
      box(shade,[s*.47,2.329,.939],[.234,.166,.042]);
      box(blue,[s*.47,2.329,.965],[.18,.109,.024]);
      box(glint,[s*.459,2.361,.982],[.13,.023,.014]);
    }

    assembly('Cannon and mantlet',[0,2.303,.778],[-.081,0,0],()=>{
      const barrel=(m,z0,z1,r,t=r,n=12)=>rod(m,[0,0,z0],[0,0,z1],r,t,n);
      faceplate(steel,[0,0,.106],.646,.49,.383,.111);
      faceplate(olive,[0,0,.261],.552,.413,.297,.085);
      barrel(steel,.399,.692,.167,.131);
      for (let j=0;j<3;j++) barrel(iron,.452+j*.092,.507+j*.092,.162-j*.011);
      barrel(fern,.681,1.181,.137,.106,8);
      barrel(sage,.72,.771,.137,.134,8);
      barrel(steel,1.157,2.104,.09,.069);
      barrel(iron,1.143,1.217,.111);
      barrel(iron,1.866,1.951,.083);
      barrel(ivory,1.792,1.856,.079);
      barrel(iron,2.061,2.139,.074,.109,8);
      barrel(steel,2.129,2.408,.106,.103,8);
      barrel(iron,2.395,2.443,.111,.109,8);
      barrel(dark,2.44,2.451,.076,.073,10);
      for (const s of sides) for (let k=0;k<3;k++) box(dark,[s*.103,0,2.185+k*.075],[.011,.067,.046]);
    });

    disk(steel,.336,-.121,2.575,2.655,.36);
    disk(fern,.336,-.121,2.649,2.704,.348,.325);
    disk(olive,.336,-.121,2.697,2.755,.328,.28);
    grab(steel,[.227,2.752,-.212],[.432,2.752,-.212],[0,.058,0]);
    rod(iron,[.202,2.714,-.419],[.47,2.714,-.419],.049);
    for (const d of sides) box(fern,[.336+.081*d,2.734,-.356],[.074,.056,.132]);
    for (let j=-1;j<=1;j++) {
      const a=j*.708;
      box(blue,[.336+.347*Math.sin(a),2.629,-.121+.347*Math.cos(a)],[.149,.054,.042],[0,a,0]);
    }
    plate(fern,[-.35,2.663,.167],.475,.23,.403,.046,null,.036);
    faceplate(steel,[-.35,2.706,.335],.45,.241,.196,.039);
    box(blue,[-.35,2.7,.441],[.352,.148,.022]);
    box(glint,[-.327,2.735,.457],[.269,.037,.017]);
    box(sage,[-.35,2.838,.243],[.492,.052,.453]);
    for (const s of sides) {
      const x=s*.507;
      disk(steel,x,-.56,2.559,2.646,.087,.081,8);
      disk(iron,x,-.56,2.627,2.72,.06,.037,8);
      const tip=s<0?3.497:3.117;
      rod(steel,[x,2.696,-.56],[x+s*.056,tip,-.718],.018,.009,6);
      rod(iron,[x+s*.056,tip-.027,-.715],[x+s*.056,tip+.024,-.722],.018,.017,6);
    }

    // Tubular bustle rack with fabric packs, tied-down lids and buckles.
    plate(steel,[0,2.11,-1.073],1.584,.083,.545,.071);
    for (const s of sides) {
      const x=s*.363;
      plate(s<0?sand:olive,[x,2.275,-1.081],.661,.24,.438,.072,null,.037);
      plate(s<0?sand:sage,[x,2.411,-1.076],.685,.119,.46,.073,null,.04);
      for (const j of sides) {
        box(web,[x+.191*j,2.314,-1.081],[.063,.331,.469]);
        box(wear,[x+.191*j,2.382,-1.316],[.068,.061,.028]);
      }
      grab(steel,[s*.752,2.121,-.876],[s*.752,2.121,-1.307],[0,.211,0],.025);
    }
    rod(steel,[-.765,2.301,-1.32],[.765,2.301,-1.32],.027);
  });

  bake();
  setState(root,false);
  return root;
}
