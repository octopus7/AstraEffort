import * as THREE from 'three';

// Moonwake.  The front and back are two faces of the same bent soundbox.
export const view = [0.36, 0.245, 1];

export function createProp() {
  const harp = new THREE.Group();
  harp.name = 'Moonwake | swan harp';
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const { PI, sin, cos, abs, sign, sqrt, pow } = Math, tau = PI * 2;
  const clamp = (a, b = 0, c = 1) => Math.min(c, Math.max(b, a));
  const mix = (a, b, t) => a * (1 - t) + b * t;
  const colors = new Map();
  function rgb(hex) {
    if (hex.isColor) return hex;
    if (!colors.has(hex)) colors.set(hex, new THREE.Color(hex));
    return colors.get(hex);
  }
  const tint = (a, b, t) => rgb(a).clone().lerp(rgb(b), clamp(t));
  const mul = (a, m) => rgb(a).clone().multiplyScalar(m);
  const material = (name, metalness, roughness, emissive = 0x000000, emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({name, metalness, roughness, vertexColors: true,
      emissive, emissiveIntensity});
  const shell = material('Opalescent carved ivory', .17, .31);
  const wood = material('Blue spruce twilight lacquer', .18, .35);
  const gold = material('Sunlit chased electrum', .64, .275);
  const bronze = material('Warm shadow gold', .52, .37);
  const vitreous = material('Kingfisher cloisonne', .32, .225);
  const dark = material('Swan mask and ebony pins', .12, .32);
  const stone = material('Glacial moonstone facets', .26, .155, 0x00bacc, .28);
  const pearl = material('Dew pearls', .24, .185, 0xe4eaff, .075);
  const bloom = material('Blush mother of pearl petals', .12, .37);
  const moonString = material('Moonlit silver strings', .28, .21, 0x85f5ff, .66);
  const sunString = material('Sunlit gold strings', .4, .26, 0xffb659, .6);
  const brass = 0xeca74c, bright = 0xffdc84, honey = 0xae5824;
  const calm = 0x198582, deep = 0x13364b, shadow = 0x091d37;
  const snow = 0xfff6dd, opal = 0xcde3ef;

  function add(geom, mat, name) {
    const o = new THREE.Mesh(geom, mat);
    o.name = name;
    harp.add(o);
    return o;
  }
  // A section may be elliptical, concave or ridged.  Weld normals over the UV seam.
  function skin(name, mat, n, m, sample, flip = false) {
    const verts = [], cols = [], tex = [], ids = [];
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        const [p, col] = sample(i / n, j * tau / m, i, j);
        verts.push(p.x, p.y, p.z);
        const c = rgb(col);
        cols.push(c.r, c.g, c.b);
        tex.push(i / n, j / m);
        if (i && j) {
          const h = i * (m + 1) + j, l = h - m - 2;
          if (flip) ids.push(l, l+1, h, l, h, h-1);
          else ids.push(l, h-1, h, l, h, l+1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    for (const [attr, data, size] of [['position',verts,3], ['color',cols,3], ['uv',tex,2]]) {
      g.setAttribute(attr, new THREE.Float32BufferAttribute(data, size));
    }
    g.setIndex(ids);
    g.computeVertexNormals();
    const normals = g.attributes.normal;
    for (let i = 0; i <= n; i++) {
      const k = i * (m + 1);
      const a = V().fromBufferAttribute(normals, k).add(V().fromBufferAttribute(normals, k+m)).normalize();
      normals.setXYZ(k, a.x, a.y, a.z);
      normals.setXYZ(k+m, a.x, a.y, a.z);
    }
    return add(g, mat, name);
  }
  function oval(name, mat, c, p, rx, ry, rz, rot = 0, res = 10) {
    const g = new THREE.SphereGeometry(1, res, Math.max(4, res/2));
    const pos = g.attributes.position, cs = [];
    for (let i = 0; i < pos.count; i++) {
      const col = mul(c, .92 + .15 * pos.getY(i));
      cs.push(col.r, col.g, col.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    const o = add(g, mat, name);
    o.position.copy(p);
    o.scale.set(rx, ry, rz);
    o.rotation.z = rot;
    return o;
  }
  function curve(rows, t) {
    const end = rows.length - 1;
    t = clamp(t, 0, end);
    const i = Math.min(end - 1, Math.floor(t)), f = t - i;
    const a = rows[Math.max(0,i-1)], b = rows[i], c = rows[i+1], d = rows[Math.min(end,i+2)];
    return b.map((x,j) => x + .5 * f * (c[j]-a[j] + f * (2*a[j]-5*x+4*c[j]-d[j] +
        f * (3*(x-c[j])+d[j]-a[j]))));
  }
  function line(name, mat, path, radius, col, n = 20, m = 7) {
    const frame = [];
    let axis = V(0,0,1);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = path(u), tangent = path(clamp(u+.001)).sub(path(clamp(u-.001))).normalize();
      if (abs(axis.dot(tangent)) > .99) axis = V(0,1,0);
      const bin = axis.clone().cross(tangent).normalize();
      axis = tangent.clone().cross(bin).normalize();
      frame.push([p, axis, bin, typeof radius === 'function' ? radius(u) : radius]);
    }
    return skin(name, mat, n, m, (u, a, i) => {
      const [p, v, w, r] = frame[i];
      return [p.clone().addScaledVector(v, cos(a)*r).addScaledVector(w, sin(a)*r),
        typeof col === 'function' ? col(u,a) : col];
    });
  }
  const path3 = nodes => s => V(...curve(nodes, s*(nodes.length-1)));
  const glint = (u,a) => tint(0xc7782d, 0xffdf86, .53 + .32 * cos(a-.52) + .14*sin(14*u));
  const spow = (x, p) => sign(x) * pow(abs(x), p);

  // From bill, over the withers and keel, to the upturned horn.
  // Each row is [outer silhouette, inner silhouette, half thickness] in cm.
  const body = [
    [-12.6,117.6,-12.6,117.5,.05],[-15.5,120.6,-14.7,117.2,1.48],
    [-21.4,125.1,-20.2,119.1,2.56],[-24.6,128.4,-23.7,120.65,3.19],
    [-26.9,131.15,-26.2,121.25,4.3],[-30.7,133.73,-29.4,120.65,5.67],
    [-37.3,134.2,-33.7,120.0,6.38],[-44.65,130.9,-36.2,117.1,6.7],
    [-49.1,123.2,-36.25,113.6,6.74],[-48.4,113.2,-34.5,107.4,6.58],
    [-44.2,102.6,-31.5,99.8,6.35],[-43.35,91.0,-31.45,92.0,5.95],
    [-47.4,76,-35,78.7,6.4],[-55.5,59.5,-39.3,64,7.65],
    [-61,43,-39,49,10.95],[-61.4,27,-34,39,13.35],
    [-55,14,-28,34,14.6],[-43,5,-19,31.5,15.3],
    [-29,1.2,-10,31.3,15.1],[-12,.7,1.5,33.8,14.1],
    [6,5,14,39.3,12.65],[23,14,25,47,11.5],
    [38,27,34,57.2,9.7],[50,44,41,69,8.45],
    [56.45,63,45,80,7.46],[57.65,81,45,91,6.43],
    [58.3,95,47,98,5.64],[61.75,104.4,51.6,105.9,4.6],
    [67.7,111.55,60.2,112.5,3.03],[73.5,115.5,73.43,115.55,.045]
  ];
  const arch = [
    [-40,105,-40,96,3.8],[-32,107.6,-32,97.4,4.75],
    [-23,108.2,-23,98.45,4.65],[-11,105.3,-11,95.85,4.55],
    [4,98.5,4,89.4,4.35],[18,93.35,18,84,4.25],
    [31,93.3,31,83.6,4.4],[43,97.36,43,86,4.74],[53,104.7,52,91.2,4.51]
  ];
  const power = (shape,t) => shape === arch ? .48 : .975 - .295*clamp((t-12)/3);
  function face(shape,t,u,side = 1, lift = 0) {
    const [x,y,X,Y,d] = curve(shape, t);
    const e = power(shape,t);
    const h = d * pow(Math.max(0,1 - pow(abs(2*u-1),2/e)),e*.5);
    return V(mix(x,X,u),mix(y,Y,u),(h+lift)*side);
  }
  const rim = (t,u,s,l) => face(body,t,u,s,l);
  const bridge = (t,u,s,l) => face(arch,t,u,s,l);
  function carve(name, shape, mat, a,b,n,m,col,thick = 0) {
    skin(name,mat,n,m,(s,w) => {
      const t = mix(a,b,s), [x,y,X,Y,d] = curve(shape,t);
      const e = power(shape,t), f = spow(cos(w),e);
      const u = (1-f)*.5, len = Math.max(.001,Math.hypot(X-x,Y-y));
      const v = u - thick*f/len;
      const p = V(mix(x,X,v), mix(y,Y,v), (d+thick)*spow(sin(w),e));
      return [p,col(t,u,w,p)];
    },shape === arch);
  }
  carve('Bill of amber',body,gold,0,2.68,14,16,(t,u,w) => tint(0xcb662a,bright,.9-u*.85+.1*cos(2*w)));
  carve('Obsidian cere',body,dark,2.68,3.22,5,20,(t,u) => tint(shadow,0x343f55,1-u));
  carve('Ivory swan',body,shell,3.22,14.65,78,28,(t,u,w,p) => {
    const glow = .8-.35*u+.11*sin(t*1.8)+.13*cos(w*2);
    const c = tint(0x92bdd4,0xfff7e5,glow);
    return mul(c, 1-.34*clamp((t-13.5)/1.1)-.18*clamp((4-t)/.8));
  });
  function lacquer(t,u,w) {
    const brightSide = .28+.17*sin(t*1.83)+.32*u+.115*cos(2*w);
    const c = tint(0x112340,0x186876,brightSide);
    return mul(c, .97 + .057*cos(u*57+sin(t*3)+.52*sin(t*6.2)) + .037*sin(u*145+2*t));
  }
  carve('Resonance chamber',body,wood,14.65,27.7,109,32,lacquer);
  carve('Golden finial',body,gold,27.7,29,15,24,(t,u,w) => glint(t,w));
  carve('Harmonic arch',arch,wood,0,8,70,24,lacquer);
  function band(name,shape,t,width,depth) {
    carve(name,shape,bronze,t-width,t+width,4,28,()=>honey,depth*.46);
    carve(name,shape,gold,t-.72*width,t+.72*width,4,28,(_,u,w)=>glint(t,w),depth);
  }
  band('Gorge torque',body,14.65,.205,.48);
  band('Tip ferrule',body,27.69,.122,.32);
  band('Tip fillet',body,27.36,.048,.24);
  for (const [t,width] of [[.96,.116],[7.24,.094]]) band('Harmonic arch scarf joint',arch,t,width,.3);

  // Relief inlay conforming to the curved soundbox. The stepped ridge catches a fine light.
  function vane(name,side,t0,t1,u0,u1,bend,width,lift,depth,base,tip,mat,rib = false,n = 18) {
    const center = s => mix(u0,u1,s)+bend*sin(PI*s);
    const belly = s => .008+pow(Math.max(0,sin(PI*s)),.74)*(1.25-.55*s);
    skin(name,mat,n,12,(s,w) => {
      const a = belly(s), t = mix(t0,t1,s), r = cos(w);
      const u = center(s)+r*width*a;
      const p = rim(t,u,side,lift+depth*a*(sin(w)-.24*abs(r)));
      const c = tint(base,tip,.10+.82*s+.11*cos(PI*r));
      return [p,mul(c,.92+.11*r+.11*sin(w)-.13*abs(r))];
    },(side>0)===(t1>t0));
    if (rib) line('Gilt feather shaft',gold,s => {
      const f = s*.88;
      return rim(mix(t0,t1,f),center(f),side,lift+depth*belly(f));
    },s => .035+.21*pow(1-s,.6),glint,n,6);
  }
  const sides = [1,-1];
  for (const k of sides) {
    // Brass fillets continue around the hand grip and body on both faces.
    for (const [u,r] of [[.059,.9],[.115,.195],[.915,.34],[.969,.72]]) {
      line('Keel moulding',gold,s => rim(mix(14.52,27.78,s),u,k),r,glint,68,7);
    }
    for (const [u,r] of [[.075,.59],[.20,.165],[.84,.195],[.968,.59]]) {
      line('Bridge moulding',gold,s => bridge(mix(.36,7.65,s),u,k),r,glint,44,7);
    }
    // The wing fans out from a single hinge, with long staggered primaries.
    vane('Outer wing',k,16.62,20.45,.57,.165,-.125,.113,.24,.61,0x214269,0x46daca,vitreous,true);
    vane('Outer wing',k,16.89,21.85,.53,.17,-.092,.116,.38,.74,0x145b73,0x8bf2da,vitreous,true);
    vane('Long primary',k,17.35,22.98,.51,.184,-.055,.125,.59,.85,0x509baf,opal,shell,true,25);
    vane('Long primary',k,17.05,23.7,.525,.24,.027,.127,.82,.99,0x6f9fc1,snow,shell,true,26);
    vane('Long primary',k,16.8,24.7,.626,.275,.067,.132,.97,1.17,0x8eb7d9,snow,shell,true,28);
    vane('Crescent primary',k,16.39,25.24,.658,.527,.142,.119,1.06,1.06,0x7faccb,0xfffceb,shell,true,32);
    vane('Wing covert',k,16.48,19.68,.415,.305,-.021,.103,1.78,.93,0x9eabc7,snow,shell);
    vane('Wing covert',k,16.54,20.31,.472,.489,.023,.122,1.84,.94,0x9dbbd5,snow,shell);
    vane('Wing covert',k,16.38,21.1,.526,.672,.096,.096,1.95,.87,0x86afb8,snow,shell);
    vane('Crown of the tail',k,24.19,28.28,.61,.51,.123,.097,.44,.51,0x127676,0x62ead9,vitreous,true);
    vane('Crown of the tail',k,24.16,27.88,.19,.49,.033,.085,.34,.6,0x247d91,0x6bffe0,vitreous,true);
    // Arrowhead patterns tie the white swan neck to the dark lower shell.
    vane('Teal gorget',k,14.78,10.1,.315,.135,-.043,.179,.17,.72,deep,0x57d2c1,vitreous,true,22);
    vane('Neck plume',k,14.89,11.49,.47,.427,.117,.14,.3,.72,0x15798a,0x86ead7,vitreous,true,22);
    vane('Neck plume',k,14.98,12.46,.58,.775,.098,.107,.45,.64,0x177287,0xaff8eb,vitreous,true);
    line('Leading gold edge',gold,s => rim(mix(8,14.83,s),.065+.013*sin(s*6),k),
      s => .05+.48*sin(s*PI*.63), glint,45);
    // Eye, cheek-stripe, seam of the bill and nostril.
    vane('Swan mask',k,3.19,5.97,.494,.399,.044,.185,.08,.22,shadow,0x0c2540,dark);
    const eye = rim(4.92,.456,k,.12);
    oval('Eye socket',gold,brass,eye,1.64,1.44,.66,.27,16);
    oval('Eye',dark,shadow,eye.clone().add(V(0,0,k*.33)),1.36,1.28,.83,.27,16);
    oval('Iris',vitreous,0x0a9da2,eye.clone().add(V(.15,-.11,k*.81)),.91,.89,.49,.27,14);
    oval('Pupil',dark,0x061129,eye.clone().add(V(.24,-.05,k*1.11)),.66,.73,.37,.27);
    oval('Catchlight',pearl,0xffffff,eye.clone().add(V(.5,.37,k*1.44)),.305,.305,.13);
    line('Bill edge',bronze,s => rim(mix(.35,3.1,s),.711+.04*cos(PI*s),k,.02),
      s=>.05+.1*sin(PI*s),0x894322,12,6);
    oval('Naris',bronze,0x713519,rim(2.24,.307,k,.035),.72,.252,.17,-.54);
    line('Cheek scroll',gold,s=>rim(mix(5.47,9.06,s),.48+.18*sin(s*4.3),k,.1),
      s=>.05+.33*pow(sin(PI*s),.65),glint,26);
  }

  function findT(shape,x,a,b) {
    for (let i=0; i<20; i++) {
      const t = (a+b)/2;
      if (face(shape,t,1).x < x) a=t;
      else b=t;
    }
    return (a+b)*.5;
  }
  for (let i=0; i<13; i++) {
    const x = -28.1 + 5.52*i;
    const tb = findT(body,x,15,24), ta = findT(arch,x,1,7.5);
    const lo = rim(tb,1), hi = bridge(ta,1);
    const accent = i%4===0;
    line('Singing wire',accent ? sunString : moonString,
      u=> V(x,mix(lo.y-.28,hi.y+.33,u),0),accent?.23:.186,
      (s,w)=>tint(accent?brass:0x6bd4ed,0xfffeeb,.53+.19*cos(w)+.28*cos(15*s+i*.54)),7,7);
    for (const [p,sy] of [[lo,1],[hi,-1]]) {
      oval('String foot',bronze,honey,p,1.54,1.06,1.61);
      oval('Wire collet',gold,bright,p.clone().add(V(0,.65*sy)),1.05,1.15,1.12);
      line('Wrapped end',gold,s=>p.clone().add(V(0,(1.34+1.85*s)*sy)),s=>.51-.21*s,brass,2,7);
    }
    for (const k of sides) {
      const p = bridge(ta,.51,k);
      oval('Tuning bezel',bronze,honey,p,1.95,1.87,.51);
      oval('Tuning pin',gold,bright,p.clone().add(V(0,0,k*.43)),1.58,1.56,.7,0,10);
      oval('Cloisonne button',accent?stone:vitreous,accent?0x6deee6:calm,
        p.clone().add(V(0,0,k*.98)),.89,.89,.46);
    }
  }

  // Turned bezels and an embossed crescent cut between two intersecting arcs.
  function turned(name,mat,c,k,p,rows,n = 26) {
    skin(name,mat,rows.length-1,n,(s,w,i) => {
      const [r,z,shade] = rows[i];
      return [p.clone().add(V(r*cos(w),r*sin(w),k*z)), mul(c,shade*(.94+.18*sin(w)))];
    },k>0);
  }
  function moon(k) {
    const axis = .53, ca = cos(axis), sa = sin(axis);
    const base = rim(16.61,.49,k,4.94);
    const local = (x,y,z) => base.clone().add(V(ca*x-sa*y,sa*x+ca*y,k*z));
    turned('Gilt rosette',gold,brass,k,base,[
      [.1,-8.35,.47],[9.54,-7.2,.5],[11.22,-3.69,.72],[11.56,-1.21,1],
      [11.44,-.58,1.3],[11.12,-.17,1.43],[10.75,-.2,.84],[10.36,-.38,.65],[.1,-.41,.7]
    ],36);
    turned('Midnight enamel',vitreous,0x154e69,k,base,[
      [10.54,-.36,.51],[10.39,-.1,.64],[9.94,.09,.77],[7.34,.24,1.02],[.002,.35,1.4]
    ],36);
    const d=.486, r=.84, a=Math.acos((1+d*d-r*r)/(2*d)), b=Math.acos((cos(a)-d)/r);
    skin('Repousse moon',gold,28,12,(s,w) => {
      const f = mix(a,tau-a,s), g = mix(b,tau-b,s), u = .5-.5*spow(cos(w),.68);
      const x = mix(cos(f),d+r*cos(g),u), y = mix(sin(f),r*sin(g),u);
      const h = .38+1.44*pow(sin(PI*s),.69)*spow(sin(w),.63);
      return [local(9.44*x,9.44*y,h),tint(0xcc762a,0xffe494,.74+.24*cos(w)+.21*y)];
    },k<0);
    // Kirigami-like eight-pointed north star, with a central teal cabochon.
    skin('Morning star',gold,3,16,(_,w,i,j)=>{
      const r0 = j%2===1 ? 1.91 : (j%4===0 ? 5.16 : 3.27);
      const rr = r0*[.03,1,.89,.01][i];
      return [base.clone().add(V(2.69+rr*cos(w),1.44+rr*sin(w)*1.18,[.2,.57,.89,2.1][i]*k)),
        i===1 ? brass : bright];
    },k>0);
    turned('Aqua spinel',stone,0x29ccca,k,local(3.053,-.123,1.23),
      [[1.72,0,.32],[1.75,.62,.71],[1.21,1.36,1.38],[.5,1.68,1.75],[.01,1.74,2.1]],8);
    for (const [x,y,r0] of [[1.2,5.12,.55],[2.17,-5.46,.46],[7.16,2.86,.31],[-1.72,3.6,.28]]) {
      oval('Star dust',pearl,0xfff2c5,local(x,y,.4),r0,r0,r0,0,8);
    }
  }
  function crest(k,pts,w0,tone,mat,vein=true,leaf=false) {
    const path = path3(pts);
    const a = u=>.017+pow(sin(PI*u),.76)*(1.24-.57*u);
    if (k>0 || leaf) skin(leaf?'Laurel leaf':'Swept diadem',mat,16,10,(u,w)=>{
      const v = path(clamp(u+.002)).sub(path(clamp(u-.002)));
      const q = V(-v.y,v.x,0).normalize(), p = path(u);
      p.z = leaf ? k*(p.z+.84*a(u)*sin(w)) : (p.z+.84*a(u))*sin(w);
      p.addScaledVector(q,w0*a(u)*cos(w));
      return [p,tint(tone,mat===gold?bright:0x52e5ca,u*.78+.18*cos(w))];
    },k>0);
    if (vein) line('Diadem spine',gold,u=>{
      const p = path(u); p.z = (p.z+.88*a(u))*k; return p;
    },u=>.035+.285*sin(PI*u),glint,15,6);
  }
  for (const k of sides) {
    moon(k);
    const clasp = V(-36.31,102.34,k*6.07);
    turned('Neck join',gold,brass,k,clasp,[
      [.1,-3.25,.53],[5.67,-2.11,.71],[5.87,-.4,.88],[5.44,.41,1.37],
      [4.89,.75,1.48],[4.32,.69,.91],[3.71,.72,.68],[.08,.67,.82]
    ]);
    turned('Porcelain join',wood,deep,k,clasp,[[4.39,.64,.4],[4.11,.91,.8],[3.84,1.09,1],[.1,1,1.2]],20);
    turned('Join boss',gold,bright,k,clasp,[[3.41,.91,.62],[3.16,1.37,1.18],[2.79,1.48,.83],[.15,1.1,.78]],16);
    turned('Chrysocolla jewel',stone,0x0da69e,k,clasp,[[2.83,1.34,.48],[2.49,1.92,.91],
      [1.59,2.82,1.57],[.09,3.04,1.98]],10);
    crest(k,[[-37.1,128.08,6.27],[-44.24,126.3,5.6],[-52.49,126.77,2.12],[-60.57,130.83,.08]],2.28,0x936326,gold,false);
    crest(k,[[-34.2,130.64,5.46],[-42.56,129.4,6.04],[-51.2,131.37,3.16],[-57.55,137.82,.11]],2.91,deep,vitreous);
    crest(k,[[-33.87,131.12,5.68],[-39.5,132.45,4.96],[-46.27,136.61,2.1],[-49.5,143.4,.07]],2.38,0xba6b31,gold,false);
    oval('Diadem fillet',gold,bright,V(-37.94,130.98,6.19*k),3.06,2.64,.93,-.48,14);
    oval('Diadem teal',stone,0x13bbb9,V(-37.89,131.03,6.91*k),2.14,1.8,.96,-.48,14);
  }

  // Five shell petals, cupped at the rim, with a bead of moonstone in the cup.
  function flower(k, t, u, radius, angle, lift) {
    const origin = rim(t,u,k,lift);
    for (let i=0; i<5; i++) {
      const a = angle+i*tau/5, x = cos(a), y = sin(a);
      skin('Shell blossom',bloom,7,8,(s,w)=>{
        const lobe = .014+pow(sin(PI*s),.55)*(.71+.77*s);
        const r = radius*s, v = radius*(lobe*cos(w)*.39+.094*sin(PI*s));
        const z = radius*(.31*s*s+.07*s+.136*sin(w)*lobe+.11*cos(w)**2*lobe);
        const p = origin.clone().add(V(x*r-y*v,y*r+x*v,k*z));
        const c = tint(0xe46687,0xfff7e7,pow(s,1.49));
        return [p,mul(c,.93+.11*sin(w))];
      }, k>0);
    }
    oval('Blossom calyx',gold,brass,origin.clone().add(V(0,0,k*radius*.13)),radius*.36,radius*.36,radius*.20);
    oval('Blossom heart',pearl,0xffedbd,origin.clone().add(V(0,0,k*radius*.273)),radius*.234,radius*.234,radius*.217);
  }
  for (const k of sides) {
    const shoot = (points,width) => crest(k,points.map(([t,u,z])=>rim(t,u,1,z).toArray()),width,0x094756,vitreous,true,true);
    shoot([[14.7,.48,.91],[14.67,.29,1.17],[14.32,.138,.52]],2.05);
    shoot([[14.76,.51,.78],[14.96,.72,.96],[14.85,.887,.17]],2.09);
    shoot([[14.79,.48,1.18],[15.36,.36,1.51],[15.77,.27,.33]],2.17);
    shoot([[15.13,.266,.98],[15.56,.178,1.23],[16.18,.135,.25]],1.76);
    shoot([[15.42,.542,1.63],[15.91,.704,2.76],[16.75,.811,1.98]],1.91);
    shoot([[25.34,.47,1.46],[24.83,.25,1.23],[24.1,.157,.46]],1.71);
    shoot([[25.62,.56,1.35],[26.29,.736,1.45],[27.22,.682,.55]],1.81);
    shoot([[24.83,.581,1.56],[24.21,.52,1.24],[23.19,.601,.62]],1.58);
    shoot([[26.12,.439,1.15],[26.73,.23,1.2],[27.31,.13,.26]],1.33);
    for (const [t,u,r,a,z] of [[14.73,.532,6.45,.32,2.22],[15.44,.568,4.62,.86,2.91],
            [15.02,.258,4.42,.2,2.43],[25.39,.54,6.43,.48,1.86],[24.71,.613,4.18,.11,2.04],
            [26.13,.419,4.39,.72,1.85]]) {
      oval('Bud socket',bronze,honey,rim(t,u,k,z*.25),.55*r,.55*r,z*1.12,0,8);
      flower(k,t,u,r,a,z);
    }
  }
  harp.scale.setScalar(.01);
  return harp;
}
