import * as T from 'three';

export const view = [1.13, .73, 1];
const paradeAngle = -.145;

export function setState(root, active) {
  root.getObjectByName('Turret traverse').rotation.y = active ? -1.375 : paradeAngle;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Bastion | Main battle tank';
  function group(parent, name) {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  }

  const turret = group(root, 'Turret traverse');
  turret.position.z = .14;
  const pi = Math.PI, c = Math.cos, s = Math.sin;
  const V = (...p) => new T.Vector3(...p);
  const toVec = a => a.isVector3 ? a : V(...a);
  function paint(name, color, roughness = .68, metalness = .22) {
    return new T.MeshStandardMaterial({name, color, roughness, metalness, flatShading: true});
  }
  const green = paint('Ranger green', 0x687453);
  const pale = paint('Dry sage', 0x88916b);
  const olive = paint('Brushed olive', 0x535f45);
  const deep = paint('Shadow green', 0x394639);
  const moss = paint('Lichen', 0x737f5d);
  const pine = paint('Pine disruptive paint', 0x495747);
  const khaki = paint('Dusty canvas', 0xab9166, .93, 0);
  const strap = paint('Webbing', 0x5c5039, .91, 0);
  const white = paint('Warm ivory paint', 0xe2dbb3);
  const gold = paint('Ochre', 0xe1a53d);
  const red = paint('Oxide red', 0xb7472e);
  const black = paint('Recesses', 0x161e21, .72, .14);
  const rubber = paint('Worn rubber', 0x272d30, .91, .02);
  const iron = paint('Track steel', 0x43484a, .66, .55);
  const edge = paint('Exposed metal', 0x868983, .43, .58);
  const steel = paint('Oiled steel', 0x303d41, .38, .51);
  const glass = paint('Periscope', 0x236075, .17, .36);
  const teal = paint('Coated lens', 0x44b7c6, .19, .31);
  const lamp = paint('Lamp glass', 0xffebba, .21, .26);
  lamp.emissive.setHex(0x593b13);
  teal.emissive.setHex(0x072e39);

  // Compile all fixed faces of each assembly into one mesh per finish.
  let batch;
  function assembly(parent, label, build) {
    const scope = group(parent, label), previous = batch;
    batch = new Map();
    build();
    for (const [m, b] of batch) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, m);
      mesh.name = label + ' | ' + m.name;
      scope.add(mesh);
    }
    batch = previous;
  }
  const centroid = pts => pts.reduce((a, p) => a.add(p), V()).divideScalar(pts.length);

  // Project each facet onto a local, metric tangent plane for texture export.
  function facet(m, points, inside) {
    const p = points.map(toVec);
    const u = p[1].clone().sub(p[0]).normalize();
    const n = V().crossVectors(u, p[2].clone().sub(p[0])).normalize();
    const v = V().crossVectors(n, u);
    if (inside && n.dot(p[0].clone().sub(inside)) < 0) {
      p.reverse();
      v.negate();
    }
    if (!batch.has(m)) batch.set(m, {pos: [], uv: []});
    const b = batch.get(m);
    const st = p.map(t => [t.dot(u), t.dot(v)]);
    const [x0, y0] = [0, 1].map(i => Math.min(...st.map(a => a[i])));
    const d = Math.max(...st.map(([x,y]) => Math.max(x - x0, y - y0)), .001);
    for (let j = 1; j < p.length - 1; j++) {
      for (const k of [0, j, j + 1]) {
        b.pos.push(...p[k].toArray());
        b.uv.push((st[k][0] - x0) / d, (st[k][1] - y0) / d);
      }
    }
  }
  function bridge(m, a, b, inward = false) {
    const ctr = centroid(a.concat(b));
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      const p = [a[i], a[j], b[j], b[i]];
      facet(m, p, inward ? centroid(p).multiplyScalar(2).sub(ctr) : ctr);
    }
  }
  function solid(m, rings) {
    const pts = rings.map(r => r.map(toVec)), ctr = centroid(pts.flat());
    facet(m, pts[0], ctr);
    facet(m, pts.at(-1), ctr);
    for (let i = 1; i < pts.length; i++) bridge(m, pts[i-1], pts[i]);
  }
  function box(m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
    const o = V(x, y, z);
    solid(m, [-1,1].map(t => [[-1,-1],[1,-1],[1,1],[-1,1]]
      .map(([i,j]) => V(w*i/2, h*t/2, d*j/2).applyQuaternion(q).add(o))));
  }
  function outline(w, d, k) {
    w /= 2; d /= 2; k = Math.min(k, w*.9, d*.9);
    return [[-w+k,-d],[w-k,-d],[w,-d+k],[w,d-k],[w-k,d],[-w+k,d],[-w,d-k],[-w,-d+k]];
  }
  function plate(m, x, y, z, w, h, d, k = .06, lip = 0) {
    const ring = (v, inset) => outline(w-2*inset,d-2*inset,k)
      .map(([u,t]) => [x+u, v, z+t]);
    const low = ring(y-h/2,0), top = ring(y+h/2,lip);
    solid(m, lip ? [low, ring(y+h/2-lip,0), top] : [low, top]);
  }
  const side = (m, x0, x1, yz) => solid(m, [x0,x1].map(x => yz.map(([y,z]) => [x,y,z])));
  function barrel(m, a, b, r, res = 10, end = r, caps = 3, inward = false) {
    a = toVec(a); b = toVec(b);
    const axis = b.clone().sub(a).normalize();
    const u = V().crossVectors(Math.abs(axis.y) < .94 ? V(0,1,0) : V(1,0,0), axis).normalize();
    const v = V().crossVectors(axis,u);
    const ring = (pt, rad) => Array.from({length:res}, (_,i) => {
      let theta = 2*pi*i/res;
      return pt.clone().addScaledVector(u, rad*c(theta)).addScaledVector(v, rad*s(theta));
    });
    let f = ring(a,r), g = ring(b,end);
    bridge(m, f, g, inward);
    if (caps & 1) facet(m, f, b);
    if (caps & 2) facet(m, g, a);
  }
  const post = (m,x,y0,y1,z,r,res=12,end=r,caps=2) => barrel(m,[x,y0,z],[x,y1,z],r,res,end,caps);
  const rod = (m,a,b,r=.021,res=6) => barrel(m,a,b,r,res);
  function handle(m,a,b,raise,r=.018) {
    const p = toVec(a).clone().add(toVec(raise)), q = toVec(b).clone().add(toVec(raise));
    rod(m,a,p,r); rod(m,p,q,r); rod(m,q,b,r);
  }

  for (const sign of [-1,1]) {
    const flank = sign === 1 ? 'Right' : 'Left';
    assembly(root, flank + ' linked track', () => {
      const link = (angle, z, index) => {
        const mat = index%7 === 1 ? steel : iron;
        const y = .594 + .52*c(angle);
        const center = z + .52*s(angle);
        box(mat,sign*1.458,y,center,.716,.076,.184,angle);
        for (const offset of [-.147,.147]) {
          box(rubber, sign*1.458+offset,y+.056*c(angle),center+.056*s(angle),.261,.036,
            angle === 0 || angle === pi ? .147 : .116, angle);
        }
        barrel(index%5 ? edge : olive, [sign*1.812,y,center],[sign*1.834,y,center],.036,6,.032,2);
      };
      for (let i = 0; i < 28; i++) {
        link(0,(i-13.5)*.203,i);
        link(pi,(i-13.5)*.203,i+28);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i+.5)*pi/8;
        link(a, 2.842, i);
        link(a+pi, -2.842, i+8);
      }
    });
    assembly(root, flank + ' running gear', () => {
      function wheel(z, drive) {
        const y = drive ? .594 : .492;
        const disc = (m, x0, x1, r, er = r, n = 16, caps = 2) =>
          barrel(m,[sign*x0,y,z],[sign*x1,y,z],r,n,er,caps);
        disc(steel,.94,1.3,.166,.166,10,0);
        disc(drive ? iron : rubber,1.18,1.657,drive ? .426 : .38,drive ? .426 : .38,16,3);
        disc(drive ? olive : deep,1.652,1.688,drive ? .369 : .308,drive ? .346 : .29);
        disc(olive,1.683,1.711,drive ? .31 : .26,drive ? .298 : .221);
        disc(steel,1.707,1.74,.139,.127,10);
        disc(moss,1.737,1.764,.106,.094,10);
        const n = drive ? 8 : 6;
        for (let i = 0; i < n; i++) {
          const a = (i+.5)*pi*2/n, r = drive ? .225 : .181;
          const Y = y+c(a)*r, Z = z+s(a)*r;
          barrel(drive ? black : edge,[sign*1.71,Y,Z],[sign*1.723,Y,Z],
            drive ? .054 : .022, 5, drive ? .049 : .02, 2);
        }
        if (drive) for (let i = 0; i < 14; i++) {
          const a = i*pi/7;
          box(iron,sign*1.581,y+.441*c(a),z+.441*s(a),.184,.075,.10,a);
        }
      }
      wheel(-2.842,true);
      for (let i = 0; i < 6; i++) wheel((i-2.5)*.794,false);
      wheel(2.842,true);
    });
  } // Running gear

  assembly(root, 'Armoured keel and upper glacis', () => {
    const slice = (y,x,z0,z1,k) => [[-x+k,z0],[x-k,z0],[x,z0+k],[x,z1-k],
      [x-k,z1],[-x+k,z1],[-x,z1-k],[-x,z0+k]].map(([u,t]) => [u,y,t]);
    solid(deep,[slice(.438,.956,-2.99,2.887,.18),slice(.957,1.111,-3.36,3.611,.095),
      slice(1.222,1.077,-3.32,3.311,.115)]);
    solid(green,[slice(1.012,1.125,-3.418,3.637,.12),slice(1.126,1.142,-3.432,3.615,.11),
      slice(1.545,1.184,-3.321,2.102,.152)]);
    plate(olive,0,1.36,-.46,3.582,.302,5.74,.27,.055);
    plate(green,0,1.508,-.59,3.437,.069,5.58,.225,.021);
    box(olive,0,.985,3.561,2.142,.114,.159);
    const slope = Math.atan(.419/1.513), noseY = z => 1.545-(z-2.102)*.419/1.513;
    for (const sign of [-1,1]) {
      box(moss,sign*.535,noseY(2.863)+.034,2.863,.991,.078,1.407,slope);
      box(olive,sign*.55,noseY(3.491)+.086,3.491,.969,.036,.08,slope);
      for (const z of [2.346,3.38]) for (const x of [.174,.924]) {
        box(pale,sign*x,noseY(z)+.099,z,.064,.034,.06,slope);
      }
      box(olive,sign*.785,.863,3.527,.232,.211,.163,slope);
      handle(edge,[sign*.783,.917,3.526],[sign*.783,.789,3.526],[0,-.04,.183],.045);
      box(red,sign*.784,.813,3.718,.085,.119,.089,slope);
      for (let j=0;j<3;j++) {
        box(deep,sign*.881,noseY(2.736+j*.105)+.093,2.736+j*.105,.215,.047,.068,slope);
      }
    }
    // Low armoured driver's visor and shaded windows.
    plate(olive,0,1.564,2.26,.956,.143,.529,.118,.039);
    plate(deep,0,1.639,2.34,.713,.078,.282,.053,.019);
    for (const x of [-.218,0,.218]) box(teal,x,1.629,2.486,.174,.056,.026);
    box(pale,0,1.686,2.453,.737,.031,.163);
    for (let i=0;i<3;i++) box(olive,0,noseY(2.79+i*.123)+.091,2.79+i*.123,.477,.047,.052,slope);
    post(black,0,1.538,1.628,.14,1.361,24,1.336);
    post(moss,0,1.622,1.696,.14,1.344,24,1.316);
    post(steel,0,1.691,1.731,.14,1.276,24);
  });

  for (const sign of [-1,1]) {
    assembly(root,(sign > 0 ? 'Right' : 'Left') + ' modular side armour', () => {
      // Continuous, inset rubber backing keeps the daylight between plates dark.
      side(rubber,sign*1.754,sign*1.865,[[.756,-2.898],[.747,2.76],[1.176,3.266],
        [1.271,3.19],[1.405,-3.148],[1.065,-3.243]]);
      side(olive,sign*1.059,sign*1.884,[[1.206,-3.32],[1.206,3.371],[1.275,3.435],
        [1.527,2.328],[1.527,-3.159],[1.428,-3.344]]);
      side(iron,sign*1.118,sign*1.822,[[.812,-3.484],[.812,-3.411],[1.264,-3.27],[1.264,-3.353]]);
      for (let i=0; i<7; i++) {
        const z = (i-3)*.906, front = i===6, rear = i===0;
        const h = front ? 1.411 : 1.46;
        const low = i===3 || i===4 ? .791 : .819;
        const color = [olive,green,green,moss,green,moss,olive][i];
        side(color,sign*1.844,sign*1.971,[
          [1.448,z-.441],[low+(rear ? .269 : .082),z-.441],[low,z-(rear ? .219 : .352)],
          [low,z+(front ? .055 : .31)],[low+(front ? .421 : .139),z+.441],
          [h-.072,z+.441],[h,z+.361],[1.493,z-.394]
        ]);
        // Hinge locks, bolt heads and a thin rubbing strip.
        for (const o of [-.259,.259]) {
          box(deep,sign*1.973,1.392,z+o,.04,.157,.097);
          box(pale,sign*1.973,1.457,z+o,.084,.066,.149);
          box(edge,sign*1.989,1.02+(front || rear ? .092 : 0),z+o,.038,.048,.048,.785);
        }
        if (!front && !rear) box(olive,sign*1.967,low+.079,z,.033,.047,.634);
        if (!front && !rear) {
          box(green,sign*1.616,1.539,z,.721,.057,.887);
          box(pale,sign*1.867,1.58,z,.073,.036,.811);
        }
      }
      // Forward direction graphic and a small colour-keyed recognition block.
      for (const d of [-1,1]) {
        box(white,sign*1.975,1.16+d*.091,1.855,.013,.071,.304,d*.64);
      }
      box(gold,sign*1.974,1.184,1.543,.019,.291,.082);
      // Small irregular edge chips interrupt the long, repeating skirt modules.
      const marks = [[-2.82,1.105,.079],[-2.743,1.122,.056],[-2.91,1.119,.031],
        [-1.992,.949,.105],[-1.84,.954,.062],[-.635,1.102,.13],[-.666,1.073,.07],
        [.401,1.276,.095],[.537,1.197,.135],[.562,1.227,.038],[1.163,.926,.095],[2.67,1.179,.147]];
      for (let i = 0; i < marks.length; i++) {
        const [z,y,l] = marks[i];
        if (sign < 0 && i%3 === 1) continue;
        const dz = sign < 0 ? -.026 : 0;
        facet(i%3 ? pale : edge,
          [[1.974*sign,y,z+dz],[1.974*sign,y+.018,z+dz+.021],[1.974*sign,y+.031,z+dz+l]],
          V(1.96*sign,y,z+dz));
      }
      box(olive,sign*1.546,1.304,3.324,.789,.149,.344,.213);
      box(rubber,sign*1.544,1.144,3.485,.734,.257,.064,.166);
      box(moss,sign*1.546,1.396,3.155,.817,.076,.659,.217);
      // Recessed headlight pairs and protective eyebrow.
      const cx = sign*1.526;
      box(deep,cx,1.51,3.031,.562,.264,.414,.16);
      box(steel,cx,1.504,3.248,.477,.185,.052);
      for (const dx of [-.103,.103]) {
        const xx = cx+dx;
        barrel(edge,[xx,1.514,3.27],[xx,1.514,3.296],.083,10,.079,2);
        barrel(lamp,[xx,1.514,3.294],[xx,1.514,3.307],.064,10,.057,2);
      }
      box(green,cx,1.651,3.127,.612,.073,.417,.115);
      box(gold,cx+sign*.254,1.55,3.262,.067,.079,.059);
      for (const dx of [-.23,.23]) {
        rod(olive,[cx+dx,1.391,3.317],[cx+dx,1.631,3.316],.022);
      }
      // Rear skirt step and engine deck accessories.
      box(olive,sign*1.545,1.418,-3.252,.766,.196,.365);
      box(steel,sign*1.57,1.382,-3.439,.562,.136,.045);
      box(red,sign*1.666,1.389,-3.474,.273,.093,.041);
      box(gold,sign*1.446,1.389,-3.474,.118,.093,.041);
      plate(olive,sign*1.461,1.55,-2.74,.726,.125,.91);
      box(moss,sign*1.461,1.616,-2.738,.618,.029,.77);
      for (const t of [-.24,.24]) box(steel,sign*1.461,1.635,-2.74+t,.664,.043,.048);
    });
  }
  assembly(root, 'Louvred power deck', () => {
    for (const sign of [-1,1]) {
      const x = sign*.657;
      plate(deep,x,1.551,-2.661,1.134,.089,1.11,.087);
      box(black,x,1.593,-2.66,1.013,.019,.975);
      for (let i=0;i<10;i++) box(olive,x,1.622,-3.079+i*.093,.962,.039,.055,.522);
      box(green,x,1.654,-2.66,.047,.04,.99);
      plate(olive,x,1.573,-1.806,1.094,.072,.493);
      for (const dx of [-.401,.401]) box(pale,x+dx,1.624,-1.824,.048,.035,.211);
      box(olive,sign*.577,1.267,-3.399,.991,.44,.142);
      box(black,sign*.577,1.267,-3.475,.923,.358,.049);
      for (let j = 0; j < 4; j++) box(iron,sign*.577,1.134+j*.094,-3.506,.927,.038,.091,.188);
      handle(steel,[sign*.736,.752,-3.202],[sign*.969,.752,-3.202],[0,-.07,-.197],.048);
      box(green,sign*.85,.773,-3.26,.342,.158,.128);
    }
    plate(deep,0,1.581,-2.506,.149,.082,1.377);
  }); // Power deck

  assembly(turret,'Wedge turret and cheek inserts', () => {
    function contour(y, pts) { return pts.map(([x,z]) => [x,y,z]); }
    solid(olive, [
      contour(1.723,[[-1.10,-1.58],[1.10,-1.58],[1.42,-1.283],[1.411,.63],
        [.727,1.45],[-.727,1.45],[-1.411,.63],[-1.42,-1.283]]),
      contour(2.113,[[-1.193,-1.723],[1.193,-1.723],[1.603,-1.285],[1.574,.642],
        [.833,1.51],[-.833,1.51],[-1.574,.642],[-1.603,-1.285]]),
      contour(2.548,[[-1.052,-1.561],[1.052,-1.561],[1.371,-1.311],[1.326,.623],
        [.774,1.27],[-.774,1.27],[-1.326,.623],[-1.371,-1.311]])
    ]);
    plate(moss,0,2.546,-.201,2.58,.075,2.698,.249,.023);
    for (const sign of [-1,1]) {
      const wedge = (y, pts) => contour(y, pts.map(([x,z]) => [sign*x,z]));
      const base = [[.405,-.169],[.405,1.632],[1.126,1.32],[1.547,.498],[1.534,-.436]];
      const nose = [[.421,-.18],[.421,2.169],[1.274,1.764],[1.81,.64],[1.795,-.461]];
      const upper = [[.421,-.185],[.421,2.145],[1.269,1.739],[1.793,.622],[1.781,-.457]];
      const top = [[.422,-.186],[.422,1.535],[1.028,1.293],[1.443,.598],[1.446,-.417]];
      solid(olive,[wedge(1.782,base),wedge(2.086,nose)]);
      solid(deep,[wedge(2.086,nose),wedge(2.136,upper)]);
      solid(green,[wedge(2.136,upper),wedge(2.571,top)]);
      // Paint follows the same diagonal split as the two sculpted cheek faces.
      const low = wedge(2.136,upper).map(toVec), high = wedge(2.571,top).map(toVec);
      for (const j of [1,2]) {
        const [a,b,g,d] = [low[j],low[j+1],high[j+1],high[j]];
        const inner = V(0,2.01,.31);
        const onPanel = (u,v) => {
          const k = sign > 0 ? Math.min(u,v) : Math.max(0,u+v-1);
          return V().addScaledVector(a,1-u-v+k).addScaledVector(b,u-k)
            .addScaledVector(g,k).addScaledVector(d,v-k).add(V(.002*sign,.003,.002));
        };
        // Split across the existing facet edge to keep the stripe flush.
        const stripe = (mat, u0,u1,v0,v1) => {
          const cut = (u,v) => sign>0 ? u-v : u+v-1;
          const shape = [[u0,v0],[u1,v0],[u1-.25*(v1-v0),v1],[u0-.25*(v1-v0),v1]];
          for (const q of [-1,1]) {
            const pts = [];
            for (let i=0; i<4; i++) {
              const p = shape[i], next = shape[(i+1)%4], t = cut(...p), w = cut(...next);
              if (q*t>=0) pts.push(onPanel(...p));
              if (t*w<0) pts.push(onPanel(p[0]+(next[0]-p[0])*t/(t-w),p[1]+(next[1]-p[1])*t/(t-w)));
            }
            if (pts.length>2) facet(mat,pts,inner);
          }
        };
        if (j === 2) {
          stripe(pine,.474,.796,.002,.994);
          stripe(olive,.831,.912,.006,.995);
        } else {
          stripe(olive,.693,.789,.034,.625);
          stripe(olive,.825,.869,.034,.625);
        }
      }
      // Thick welded lip at the upper corner of each glacis plate.
      rod(moss, [sign*.424,2.579,1.531],[sign*1.025,2.579,1.293],.022);
      rod(moss, [sign*1.025,2.579,1.293],[sign*1.44,2.579,.594],.022);
      // Side cheek panel ribs visually separate the outer add-on armour.
      rod(olive,[sign*1.806,2.138,.185],[sign*1.443,2.569,.164],.021);
      rod(olive,[sign*1.279,2.151,1.74],[sign*1.025,2.576,1.29],.018);
      box(pale,sign*1.207,2.592,.15,.213,.062,.395);
      for (const z of [.019,.279]) post(iron,sign*1.207,2.621,2.646,z,.039,6);
      handle(deep,[sign*1.258,2.586,.478],[sign*1.01,2.586,.946],[0,.083,0],.023);
      // Side bustle lockers with chamfered ends and recessed clasps.
      side(deep,1.302*sign,1.718*sign,[[1.849,-1.688],[1.849,-.456],
        [2.487,-.456],[2.487,-1.538],[2.338,-1.688]]);
      for (const j of [0,1]) {
        const z = -.753-.596*j;
        side(j ? olive : green,1.667*sign,1.811*sign,[
          [1.916,z-.283],[1.885,z+.201],[1.964,z+.287],[2.398,z+.287],
          [2.493,z+.171],[2.493,z-.195],[2.409,z-.283]]);
        box(moss,sign*1.671,2.513,z,.346,.078,.563);
        box(deep,sign*1.831,2.333,z,.045,.119,.099);
        box(edge,sign*1.856,2.339,z,.027,.045,.087);
        if (j) {
          for (const zz of [-.084,.084]) box(white,sign*1.814,2.112,z+zz,.015,.244,.093,-.31);
        } else {
          box(olive,sign*1.813,2.098,z,.019,.113,.306);
        }
      }
      // A swept fan of capped, dark canisters on its own side casting.
      box(deep,sign*1.767,2.211,-.124,.228,.196,.518);
      for (let i=0;i<4;i++) {
        const z = -.338+i*.151;
        const start = [sign*1.808,2.193,z];
        const end = [sign*(1.997+(i%2)*.025),2.517+(i%2)*.041,z+.145+i*.009];
        const p = toVec(end).lerp(toVec(start),.175);
        barrel(steel,start,end,.067,8);
        barrel(olive,p,end,.078,8,.074,2);
        barrel(black,end,toVec(end).lerp(toVec(start),-.04),.052,8,.048,2);
      }
    }
  });

  assembly(turret,'Gun cradle, thermal sleeve and bore', () => {
    const line = z => [0,2.064+z*.047,z];
    const tube = (m,z0,z1,r0,r1=r0,caps=2,n=16) => barrel(m,line(z0),line(z1),r0,n,r1,caps);
    const face = (z,w,h,k) => outline(w,h,k).map(([x,y]) => [x,line(z)[1]+y,z]);
    solid(steel, [face(1.202,1.022,.858,.176),face(1.655,.809,.756,.145),
      face(1.857,.65,.632,.127)]);
    solid(olive,[face(1.385,.956,.802,.142),face(1.718,.801,.747,.116)]);
    tube(rubber,1.832,2.144,.314,.269);
    for (let i=0;i<4;i++) tube(iron,1.858+i*.073,1.899+i*.073,.326-i*.013,.322-i*.013,3);
    tube(green,2.12,2.29,.293,.212,3);
    tube(pale,2.267,2.328,.226,.209,3);
    tube(steel,2.316,5.981,.166,.108);
    tube(olive,2.459,3.43,.19,.167,3);
    tube(moss,2.494,3.366,.183,.172,3);
    tube(green,3.483,3.609,.162,.227,3);
    tube(olive,3.609,4.136,.227,.204);
    tube(green,4.136,4.233,.204,.153);
    for (const z of [3.611,3.998]) tube(moss,z,z+.062,.239-(z-3.61)*.054,.234-(z-3.61)*.054,3);
    tube(olive,4.23,5.723,.147,.122,3);
    tube(moss,4.253,5.035,.153,.137,3);
    tube(white,5.282,5.431,.138,.136,3);
    tube(white,5.505,5.553,.134,.132,3);
    tube(steel,5.718,5.853,.14,.166,3);
    tube(iron,5.847,6.104,.173,.178,0);
    tube(edge,6.104,6.141,.178,.162,0);
    tube(steel,6.141,6.143,.162,.108,0);
    barrel(black,line(5.963),line(6.143),.096,16,.108,0,true);
    // Front sight block on the muzzle collar.
    box(olive,0,2.532,5.919,.159,.104,.193,-.047);
    box(black,0,2.549,6.016,.084,.038,.02);
  }); // Gun and mantle

  assembly(turret,'Commander cupola and loader hatch', () => {
    const x = .66, z = -.524;
    post(deep,x,2.552,2.673,z,.536,20,.501);
    post(steel,x,2.647,2.79,z,.458,20);
    for (let i=0;i<10;i++) {
      const a = i*pi/5;
      box(olive,x+.443*s(a),2.743,z+.443*c(a),.274,.157,.108,0,a);
      box(glass,x+.495*s(a),2.749,z+.495*c(a),.185,.077,.014,0,a);
      box(teal,x+.505*s(a),2.773,z+.505*c(a),.177,.017,.009,0,a);
    }
    post(pale,x,2.806,2.868,z,.511,20,.473,3);
    post(deep,x,2.866,2.886,z,.414,16);
    post(green,x,2.878,2.946,z,.389,16,.348);
    for (const dx of [-.147,.147]) {
      box(olive,x+dx,2.92,z-.314,.087,.081,.264);
      barrel(edge,[x+dx-.062,2.958,z-.401],[x+dx+.062,2.958,z-.401],.043,8);
    }
    handle(steel,[x-.13,2.94,z+.114],[x+.13,2.94,z+.114],[0,.072,0],.022);
    post(moss,x-.213,2.939,2.971,z-.026,.059,8);
    const u = -.674, v = -.56;
    post(olive,u,2.569,2.634,v,.487,16);
    post(black,u,2.633,2.651,v,.423,16);
    post(green,u,2.644,2.713,v,.391,16,.372);
    post(moss,u,2.712,2.733,v,.319,16);
    for (let i=0;i<8;i++) {
      const a = (i+.5)*pi/4;
      post(edge,u+.434*s(a),2.623,2.657,v+.434*c(a),.026,6);
    }
    box(olive,u,2.723,v-.364,.292,.091,.151);
    barrel(iron,[u-.194,2.757,v-.379],[u+.194,2.757,v-.379],.053,8);
    handle(deep,[u-.11,2.72,v+.147],[u+.11,2.72,v+.147],[0,.073,0]);
    box(olive,u-.462,2.657,v+.106,.158,.169,.461);
    for (let i=0;i<3;i++) box(glass,u-.545,2.689,v-.032+i*.131,.027,.068,.104);
  });

  assembly(turret,'Sensor housings and search optics', () => {
    const optic = (x,y,z,w,d,h) => {
      plate(deep,x,y+.028,z,w+.073,.093,d+.056,.057);
      plate(olive,x,y+h/2+.041,z,w,h,d,.049,.035);
      box(black,x,y+h*.551,z+d/2,w*.801,h*.651,.059);
      box(green,x,y+h+.026,z+.042,w+.023,.051,d+.124);
    };
    optic(.649,2.565,.692,.636,.612,.351);
    box(glass,.649,2.774,1.032,.442,.173,.016);
    box(teal,.609,2.821,1.045,.351,.043,.018);
    box(white,.819,2.748,1.043,.035,.098,.017);
    box(olive,.673,2.68,1.068,.558,.06,.069);
    optic(-.765,2.569,.561,.472,.491,.272);
    for (const x of [-.839,-.686]) {
      barrel(steel,[x,2.724,.821],[x,2.724,.877],.077,10,.074,2);
      barrel(teal,[x,2.724,.876],[x,2.724,.887],.054,10,.046,2);
    }
    for (let i = 0; i<5; i++) box(olive,-.813,2.588,1.008+i*.057,.31,.029,.029);
    const x = -.122, z = -1.171;
    post(olive,x,2.569,2.649,z,.279,12,.253);
    post(steel,x,2.64,2.962,z,.159,12);
    post(moss,x,2.769,2.868,z,.188,12);
    optic(x,2.909,z,.429,.421,.341);
    barrel(steel,[x,3.11,z+.234],[x,3.11,z+.279],.117,12);
    barrel(glass,[x,3.11,z+.276],[x,3.11,z+.293],.092,12,.077);
    barrel(teal,[x,3.11,z+.291],[x,3.11,z+.299],.061,10,.049);
    box(red,x-.211,3.142,z+.117,.032,.066,.074);
    // Two raised prisms just above the gun shield.
    for (const dx of [-.139,.139]) {
      box(deep,dx,2.627,.689,.263,.138,.276);
      box(glass,dx,2.643,.831,.188,.068,.021);
      box(pale,dx,2.702,.719,.26,.029,.324);
    }
  });

  assembly(turret,'Rear stowage rack and antennae', () => {
    plate(deep,0,2.083,-1.849,2.961,.486,.72,.094,.04);
    plate(olive,0,1.871,-1.902,3.107,.131,.791,.061,.035);
    for (const sign of [-1,1]) {
      plate(green,sign*.753,2.34,-1.926,1.384,.166,.638,.072,.032);
      box(olive,sign*.768,2.142,-2.225,1.35,.277,.065);
      for (const off of [-.411,.411]) {
        box(deep,sign*.753+off,2.29,-2.258,.127,.218,.072);
        box(edge,sign*.753+off,2.32,-2.302,.111,.047,.038);
      }
      const x = sign*1.175, z = -1.348;
      post(olive,x,2.476,2.644,z,.151,10,.126);
      post(steel,x,2.638,2.824,z,.074,8,.052);
      for (let i=0;i<3;i++) post(iron,x,2.681+i*.051,2.704+i*.051,z,.079-i*.006,8);
      const tip = [sign*1.212, sign > 0 ? 3.692 : 3.434,-1.522];
      barrel(steel,[x,2.812,z],tip,.021,6,.011);
      barrel(gold,toVec(tip).lerp(V(x,2.821,z),.091),tip,.017,6,.016);
      // Rail uprights wrap the crate ends.
      for (const off of [-.49,.49]) {
        rod(olive,[sign*.884+off,1.851,-2.278],[sign*.884+off,2.544,-2.291],.029);
      }
    }
    rod(moss,[-1.538,2.536,-2.297],[1.538,2.536,-2.297],.034);
    rod(olive,[-1.538,2.045,-2.297],[1.538,2.045,-2.297],.027);
    for (const sign of [-1,1]) {
      rod(olive,[sign*1.513,1.851,-2.283],[sign*1.513,2.534,-2.295],.032);
      rod(moss,[sign*1.513,2.534,-2.295],[sign*1.513,2.534,-1.566],.032);
    }
    // An asymmetric rolled canvas and stacked waterproof bags.
    barrel(khaki,[-.355,2.564,-1.923],[1.271,2.564,-1.923],.194,10,.203);
    barrel(strap,[1.271,2.564,-1.923],[1.282,2.564,-1.923],.145,10,.142,2);
    barrel(khaki,[1.281,2.564,-1.923],[1.291,2.564,-1.923],.112,10,.099,2);
    for (const x of [-.122,.923]) {
      barrel(strap,[x,2.564,-1.923],[x+.086,2.564,-1.923],.213,10,.213);
      box(edge,x+.043,2.753,-1.996,.102,.043,.071);
    }
    plate(olive,-.927,2.489,-1.905,.86,.154,.481,.085,.041);
    plate(khaki,-.935,2.594,-1.936,.783,.141,.49,.094,.05);
    for (const x of [-1.166,-.737]) {
      box(strap,x,2.667,-1.935,.069,.017,.42);
      box(strap,x,2.565,-2.18,.069,.155,.021,-.062);
    }
  }); // Rear kit

  setState(root, false);
  return root;
}
