import * as T from 'three';

export const view = [.72, .39, 1];

// The security curtain folds in pairs into a pocket under the canopy.
const leaves = 10, pitch = .101, crown = 2.30, track = .883;
export function setState(root, active) {
  const step = active ? pitch : .0195;
  const fold = active ? 0 : Math.acos(step / pitch);
  for (let i = 0; i < leaves; i++) {
    const leaf = root.getObjectByName('Shutter leaf ' + (i + 1));
    leaf.position.set(0, crown - i * step, track + (i % 2) * Math.sin(fold) * pitch);
    leaf.rotation.x = i % 2 ? fold : -fold;
  }
  root.getObjectByName('Shutter draw rail').position.set(0, crown - leaves * step, track);
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Duty checkpoint · folding storm shutter';
  const tau = Math.PI * 2, right = Math.PI / 2;
  const paint = (name, color, roughness = .64, metalness = .18, extras = {}) =>
    new T.MeshStandardMaterial({ name, color, roughness, metalness, ...extras });
  const olive = paint('Olive lacquer', 0x697458);
  const armor = paint('Faded field paint', 0x85906c);
  const shade = paint('Recessed olive', 0x414e40);
  const trim = paint('Edge rails', 0x303d41, .5, .46);
  const gunmetal = paint('Folded steel', 0x536067, .5, .53);
  const zinc = paint('Exposed fasteners', 0xa4aba3, .38, .62);
  const seal = paint('Window seals', 0x192429, .84, .02);
  const rubber = paint('Rubber buffers', 0x242b2b, .9, .03);
  const amber = paint('Safety yellow', 0xedaf3e, .58, .15);
  const ivory = paint('Worn enamel', 0xead9ac, .74, .06);
  const chip = paint('Undercoat', 0xbcb38b, .82, .11);
  const lens = paint('Warning lens', 0xff8118, .23, .16, { emissive: 0xc53600, emissiveIntensity: .48 });
  const red = paint('Call button', 0xd3492c, .37, .17);
  const green = paint('Ready lamp', 0x86d6aa, .28, .08, { emissive: 0x26754e });
  const glass = paint('Laminated blue glazing', 0xffffff, .22, .31, { vertexColors: true });
  const glint = paint('Sky streaks', 0x75acb9, .28, .29);
  const soft = paint('Sky reflection', 0x54889a, .28, .29);

  // Keep manufactured assemblies separate for editing, batch their faces by finish.
  let transform = new T.Matrix4(), batches;
  function assembly(name, build) {
    const node = new T.Group();
    node.name = name;
    root.add(node);
    batches = new Map();
    build();
    for (const [mat, {xyz, colors}] of batches) {
      const geo = new T.BufferGeometry();
      const position = new T.Float32BufferAttribute(xyz, 3);
      geo.setAttribute('position', position);
      geo.computeVertexNormals();
      const normal = geo.attributes.normal, uv = [];
      for (let i = 0; i < position.count; i++) {
        const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i));
        const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
        if (ny > nx && ny > nz) uv.push(x, -z);
        else if (nx > nz) uv.push(-z, y);
        else uv.push(x, y);
      }
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      if (mat.vertexColors) geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const mesh = new T.Mesh(geo, mat);
      mesh.name = name + ' · ' + mat.name;
      node.add(mesh);
    }
  }
  function frame(x, y, z, yaw, tilt, roll, draw) {
    const old = transform;
    const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt, yaw, roll, 'YXZ'));
    local.setPosition(x, y, z);
    transform = old.clone().multiply(local);
    draw();
    transform = old;
  }
  function face(mat, vertices) {
    if (!batches.has(mat)) batches.set(mat, {xyz: [], colors: []});
    const batch = batches.get(mat);
    const world = vertices.map(([x, y, z]) => new T.Vector3(x, y, z).applyMatrix4(transform));
    for (let i = 2; i < vertices.length; i++) {
      for (const j of [0, i - 1, i]) {
        const v = world[j];
        batch.xyz.push(v.x, v.y, v.z);
        if (mat.vertexColors) batch.colors.push(...vertices[j][3].toArray());
      }
    }
  }
  function rectangle(x, y, w, h, c = 0) {
    const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
    if (!c) return [[l,b], [r,b], [r,t], [l,t]];
    return [[l+c,b], [r-c,b], [r,b+c], [r,t-c], [r-c,t], [l+c,t], [l,t-c], [l,b+c]];
  }
  const skin = (mat, poly, z) => face(mat, poly.map(([x,y]) => [x,y,z]));
  function solid(mat, rings) {
    face(mat, rings[0].slice().reverse());
    for (let k = 1; k < rings.length; k++) {
      const a = rings[k - 1], b = rings[k];
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length;
        face(mat, [a[i], a[j], b[j], b[i]]);
      }
    }
    face(mat, rings[rings.length - 1]);
  }
  function plate(mat, x, y, z, w, h, depth, cut = 0, bevel = 0) {
    const ring = (offset, inset) => rectangle(x, y, w - inset*2, h - inset*2, cut ? cut - .58*inset : 0)
      .map(([u,v]) => [u, v, z + offset]);
    const d = depth / 2;
    solid(mat, bevel
      ? [ring(-d, bevel), ring(-d+bevel, 0), ring(d-bevel, 0), ring(d, bevel)]
      : [ring(-d, 0), ring(d, 0)]);
  }
  function deck(mat, x, y, z, w, h, depth, cut = 0, bevel = 0) {
    frame(x, y, z, 0, -right, 0, () => plate(mat, 0, 0, 0, w, depth, h, cut, bevel));
  }
  function disc(mat, x, y, z, r, length, sides = 12, top = r) {
    const ring = (radius, offset) => Array.from({length: sides}, (_,i) => {
      const a = tau * (i+.5) / sides;
      return [x + radius * Math.cos(a), y + radius * Math.sin(a), z + offset];
    });
    solid(mat, [ring(r, -length/2), ring(top, length/2)]);
  }
  function post(mat, x, y, z, r, length, sides = 12, top = r) {
    frame(x, y, z, 0, -right, 0, () => disc(mat, 0, 0, 0, r, length, sides, top));
  }
  function bar(mat, p, q, r, sides = 8) {
    const d = new T.Vector3(...q).sub(new T.Vector3(...p));
    const old = transform, length = d.length();
    const local = new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1), d.normalize()));
    local.setPosition(...p);
    transform = old.clone().multiply(local);
    disc(mat, 0, 0, length/2, r, length, sides);
    transform = old;
  }
  function stud(x, y, z, size = .013) {
    disc(zinc, x, y, z+.003, size, .008, 6, size*.86);
  }
  function studs(x, y, z, dx, dy, size) {
    for (const i of [-1, 1]) for (const j of [-1, 1]) stud(x+i*dx, y+j*dy, z, size);
  }
  function scratch(x, y, z, w, h = .011, mat = chip) {
    skin(mat, [[x,y], [x+w*.34,y+h*.14], [x+w,y+h*.65], [x+w*.72,y+h], [x+w*.21,y+h*.65]], z);
  }

  // Clip streaks and safety bands to the chamfered parent surface.
  function band(mat, poly, z, left, width, slope, originY = 0) {
    let points = poly;
    for (const side of [-1,1]) {
      const dist = ([x,y]) => side * (x - slope*(y-originY) - left - (side>0 ? width : 0));
      const clipped = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i+1)%points.length];
        const da = dist(a), db = dist(b);
        if (da <= 0) clipped.push(a);
        if (da * db < 0) {
          const t = da/(da-db);
          clipped.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]);
        }
      }
      points = clipped;
    }
    if (points.length >= 3) skin(mat, points, z);
  }
  function windowPane(x, y, z, w, h) {
    plate(trim, x, y, z, w, h, .061, .068, .009);
    plate(seal, x, y, z+.029, w-.060, h-.060, .021, .054, .004);
    const pane = rectangle(x,y,w-.106,h-.106,.039);
    const lower = new T.Color(0x204051), upper = new T.Color(0x6094a0);
    face(glass, pane.map(([u,v]) => [u,v,z+.0405, lower.clone().lerp(upper, (v-y)/h+.5)]));
    const a = x - w*.26;
    band(soft, pane, z+.0414, a, .14*w, .43, y);
    band(glint, pane, z+.042, a+.17*w, .021*w, .43, y);
    band(soft, pane, z+.0418, x+.27*w, .034*w, .43, y);
    studs(x,y,z+.0305,w/2-.033,h/2-.033,.009);
  }
  function vents(x,y,z,w,h,n) {
    plate(shade, x,y,z,w,h,.03,.026,.005);
    const step = (h-.06)/n;
    for (let i = 0; i < n; i++) {
      const v = y + (i-(n-1)*.5)*step;
      plate(seal,x,v,z+.015,w-.063,step*.68,.008,.008);
      frame(x,v+step*.18,z+.023,0,-.42,0,() => plate(olive,0,0,0,w-.059,step*.48,.021,.006));
    }
  }

  assembly('Skids and lift pockets', () => {
    for (const x of [-.95,.95]) deck(rubber,x,.041,0,.40,.082,1.58,.051,.007);
    deck(trim,0,.113,0,2.48,.128,1.77,.116,.014);
    deck(gunmetal,0,.189,0,2.50,.054,1.79,.107,.008);
    for (const side of [0,Math.PI]) frame(0,0,0,side,0,0,() => {
      for (const i of [-1,1]) {
        plate(gunmetal, i*.687,.112,.887,.356,.106,.022,.015);
        plate(seal, i*.687,.112,.900,.322,.077,.012,.009);
        for (const end of [-1,1])
          plate(amber, i*.687+end*.199,.115,.887,.043,.077,.009,.004);
        stud(i*1.072,.114,.886,.015);
      }
    });
  });
  assembly('Armored shell and crash rails', () => {
    deck(shade, 0,1.315,0,2.30,2.23,1.56,.083,.014);
    for (const x of [-1.12,1.12]) for (const z of [-.744,.744]) {
      deck(trim,x,1.31,z,.188,2.24,.206,.041,.009);
      deck(olive,x,1.32,z,.161,2.198,.228,.035,.006);
      deck(armor,x,.366,z,.219,.279,.247,.040,.014);
      deck(trim,x,1.122,z,.219,.148,.247,.038,.009);
      deck(gunmetal,x,2.292,z,.222,.226,.25,.041,.008);
      deck(amber,x,1.126,z,.223,.051,.252,.042,.004);
    }
    for (const side of [0,Math.PI]) frame(0,0,0,side,0,0,() => {
      for (const x of [-1.12,1.12]) {
        for (const y of [.566,.966,1.326,1.95]) stud(x,y,.858,.017);
        for (const y of [.289,.449]) stud(x,y,.868,.018);
        plate(armor,x,1.676,.861,.057,.52,.014,.021);
        plate(shade,x,1.676,.870,.021,.451,.008,.007);
      }
    });
    for (const side of [right,-right]) frame(0,0,0,side,0,0,() => {
      for (const x of [-.744,.744]) {
        plate(olive,x,1.251,1.209,.109,1.704,.034,.018,.005);
        for (const y of [.58,.986,1.315,1.91]) stud(x,y,1.226,.016);
        plate(ivory,x,.853,1.227,.086,.082,.007,.005);
      }
    });
  });

  assembly('Inspection glazing and shutter guides', () => {
    windowPane(0,1.746,.797,1.174,1.104);
    for (const i of [-1,1]) {
      windowPane(i*.807,1.746,.797,.435,1.104);
      plate(olive,i*.589,1.744,.84,.044,1.096,.036,.014,.006);
      plate(gunmetal,i*.982,1.754,.873,.077,1.116,.142,.018,.009);
      plate(trim,i*.962,1.750,.945,.084,1.118,.030,.008,.004);
      for (const y of [1.242,1.733,2.02]) stud(i*.964,y,.960);
    }
    plate(olive,0,2.22,1.018,2.063,.236,.058,.031,.009);
    plate(gunmetal,0,2.115,1.044,2.015,.035,.032,.006,.004);
    for (const x of [-.944,-.291,.291,.944]) stud(x,2.182,1.047);
  });
  for (let i = 0; i < leaves; i++) assembly('Shutter leaf ' + (i+1), () => {
    plate(i % 2 ? olive : armor,0,-pitch/2,0,1.905,pitch-.002,.014,.004,.002);
    plate(shade,0,-.087,.007,1.843,.008,.003);
    for (const x of [-.87,.87]) disc(gunmetal,x,-pitch/2,.007,.011,.003,6);
  });
  assembly('Shutter draw rail', () => {
    plate(trim,0,-.044,.008,1.908,.089,.095,.017,.007);
    plate(gunmetal,0,-.035,.053,1.838,.045,.018,.009,.004);
    for (const i of [-1,1]) {
      plate(amber,i*.748,-.037,.064,.221,.033,.008,.004);
      plate(zinc,i*.148,-.048,.089,.030,.043,.071,.007);
    }
    plate(rubber,0,-.048,.124,.322,.036,.036,.007,.004);
  });
  setState(root, false);

  assembly('Service apron and pass-through', () => {
    for (const i of [-1,1]) {
      plate(olive, i*.79,.704,.799,.46,.968,.074,.052,.008);
      studs(i*.79,.704,.836,.183,.422);
    }
    plate(armor,0,.704,.799,1.099,.968,.074,.056,.009);
    studs(0,.704,.836,.498,.421);
    plate(olive,0,.586,.841,.929,.511,.042,.056,.007);
    plate(armor,0,.581,.862,.836,.408,.019,.040,.004);
    for (const x of [-.327,.327]) {
      plate(olive,x,.583,.873,.070,.306,.018,.028,.004);
      stud(x,.372,.8715);
    }
    // Recessed document hatch with folded lip and two cantilevers.
    plate(trim,0,.989,.850,.827,.194,.062,.029,.008);
    plate(seal,0,.989,.884,.736,.121,.016,.021);
    plate(gunmetal,0,.989,.895,.683,.082,.011,.008);
    for (const i of [-1,1]) {
      frame(i*.421,.831,.857,right,0,0,() => {
        const bracket = [[-.26,.079],[-.04,-.126],[.032,-.126],[.032,.079]];
        solid(trim,[bracket.map(([u,v])=>[u,v,-.021]),bracket.map(([u,v])=>[u,v,.021])]);
      });
      plate(zinc,i*.405,1.001,.892,.032,.083,.033,.004);
    }
    deck(gunmetal,0,.928,1.0,1.007,.06,.372,.081,.008);
    deck(trim,0,.959,1.02,.929,.015,.287,.063);
    deck(zinc,0,.955,1.178,.841,.046,.031,.009,.004);
    plate(trim,0,1.154,.873,2.079,.083,.173,.024,.009);
    plate(armor,0,1.19,.892,2.057,.036,.187,.014,.005);
    for (const i of [-1,1]) {
      plate(amber,i*.789,1.154,.961,.347,.031,.009,.004);
      stud(i*.984,1.154,.960);
    }
    vents(-.79,.683,.843,.348,.549,7);
    plate(gunmetal,.791,.795,.857,.299,.569,.097,.038,.012);
    plate(trim,.791,.795,.905,.253,.510,.024,.032,.006);
    for (let i=0;i<6;i++) plate(seal,.791,1.001-i*.037,.918,.173,.018,.007,.007);
    disc(zinc,.791,.692,.923,.066,.031,12);
    disc(red,.791,.692,.945,.049,.025,12,.044);
    plate(green,.791,.584,.92,.091,.021,.010,.006);
    scratch(-.951,.382,.837,.122);
    scratch(.14,.4,.873,.116);
    scratch(.255,.404,.873,.038,.007);
    scratch(-1.15,.753,.86,.048,.015);
  });

  assembly('Access hatch and tread', () => frame(0,0,0,right,0,0,() => {
    const x = .116;
    plate(olive,-.518,1.308,1.159,.235,2.17,.065,.025,.006);
    plate(trim,x,1.315,1.167,1.023,2.182,.080,.054,.009);
    plate(seal,x,1.32,1.207,.952,2.094,.030,.049,.004);
    plate(olive,x,1.315,1.220,.908,2.039,.054,.047,.008);
    plate(armor,x,1.52,1.247,.808,1.515,.021,.045,.004);
    windowPane(x,1.803,1.264,.766,.846);
    plate(shade,x,.569,1.25,.795,.422,.044,.042,.006);
    plate(gunmetal,x,.56,1.273,.742,.338,.020,.024,.005);
    for (let i = -3; i <= 3; i++) plate(trim,x+i*.089,.565,1.286,.039,.241,.021,.016,.003);
    for (const y of [.549,1.389,2.119]) {
      plate(gunmetal,.578,y,1.235,.180,.097,.079,.009,.006);
      post(zinc,.592,y,1.274,.026,.159,8);
      post(trim,.592,y,1.274,.031,.063,8);
      stud(.515,y,1.275,.012);
    }
    plate(trim,-.199,1.139,1.275,.13,.311,.061,.017,.006);
    disc(zinc,-.199,1.198,1.306,.052,.049);
    plate(amber,-.108,1.198,1.337,.235,.045,.049,.017,.006);
    disc(gunmetal,-.199,1.049,1.312,.032,.031,10);
    plate(seal,-.199,1.052,1.328,.010,.028,.005);
    vents(.259,1.068,1.259,.438,.363,4);
    // Shielded reader and its supply conduit.
    bar(trim,[-.52,.245,1.209],[-.52,2.338,1.209],.023);
    for (const y of [.506,1.028,1.701,2.131]) plate(zinc,-.52,y,1.212,.094,.034,.053,.008);
    plate(trim,-.52,1.353,1.235,.179,.341,.103,.021,.008);
    plate(rubber,-.52,1.353,1.291,.146,.307,.018,.011);
    plate(green,-.52,1.447,1.302,.094,.041,.007,.005);
    for (let i = 0; i < 4; i++)
      for (let j = -1; j < 2; j++) plate(gunmetal,-.52+.034*j,1.377-i*.043,1.303,.025,.026,.011,.004);
    deck(armor,-.52,1.534,1.257,.217,.042,.162,.021,.005);
    for (const x0 of [-.175,.406]) plate(gunmetal,x0,.118,1.281,.068,.094,.239,.013,.005);
    deck(trim,x,.186,1.318,.849,.069,.295,.042,.009);
    for (let i = -5; i <= 5; i++) deck(gunmetal,x+i*.068,.222,1.35,.038,.019,.167,.009);
    for (const i of [-1,1]) plate(amber,x+i*.308,.187,1.467,.146,.036,.008,.004);
    scratch(-.239,.384,1.273,.137);
    scratch(.23,.756,1.274,.121);
    scratch(.192,1.305,1.2585,.089,.016);
  }));

  assembly('Observation port and filtered air intake', () => frame(0,0,0,-right,0,0,() => {
    plate(olive,0,.702,1.169,1.26,.965,.072,.05,.01);
    plate(armor,0,1.768,1.166,1.27,1.136,.073,.044,.009);
    windowPane(0,1.76,1.209,1.178,1.012);
    for (const y of [1.367,1.544]) {
      for (const x of [-.557,.557]) plate(trim,x,y,1.253,.062,.074,.080,.009);
      bar(gunmetal,[-.577,y,1.283],[.577,y,1.283],.019);
    }
    plate(trim,0,1.188,1.205,1.28,.089,.137,.017,.008);
    vents(0,.719,1.219,.953,.584,8);
    studs(0,.7,1.206,.57,.381,.017);
    for (const i of [-1,1]) {
      plate(armor,i*.538,.72,1.23,.065,.561,.052,.017,.005);
      plate(amber,i*.443,1.187,1.276,.229,.033,.008,.004);
    }
    scratch(-.543,.272,1.206,.159);
    scratch(-.388,.263,1.206,.042);
  }));

  assembly('Rear lookout and power unit', () => frame(0,0,0,Math.PI,0,0,() => {
    for (const i of [-1,1]) {
      plate(olive,i*.516,.709,.797,1.011,.968,.071,.047,.009);
      plate(armor,i*.516,1.762,.797,1.011,1.137,.071,.044,.009);
      windowPane(i*.516,1.777,.848,.924,.853);
      studs(i*.516,.709,.833,.445,.414);
      for (const y of [1.426,2.124]) {
        for (const x of [-.4,.4]) plate(trim,i*.516+x,y,.891,.057,.077,.079,.013);
        bar(gunmetal,[i*.516-.42,y,.925],[i*.516+.42,y,.925],.017);
      }
    }
    plate(trim,0,1.191,.855,2.08,.083,.155,.014,.006);
    plate(olive,0,1.233,.877,2.062,.035,.163,.01,.004);
    for (const x of [-.807,-.076]) {
      plate(trim,x,.679,.855,.084,.838,.105,.012,.004);
      plate(gunmetal,x,.369,.961,.083,.071,.356,.009,.005);
    }
    plate(armor,-.443,.721,.971,1.030,.644,.323,.050,.011);
    plate(shade,-.443,.721,1.133,.943,.564,.029,.035,.004);
    disc(trim,-.602,.721,1.150,.263,.044,16);
    disc(seal,-.602,.721,1.173,.228,.021,16);
    for (let i = 0; i < 7; i++) frame(-.602,.721,1.187,0,0,tau*i/7,() => {
      skin(gunmetal,[[-.01,.024],[.065,.075],[.038,.193],[-.042,.207],[-.055,.128]],0);
    });
    disc(zinc,-.602,.721,1.188,.067,.041,10,.055);
    for (const i of [-2,-1,0,1,2]) {
      const h = Math.sqrt(.244**2-(i*.087)**2);
      bar(trim,[-.602-h,.721+i*.087,1.205],[-.602+h,.721+i*.087,1.205],.009,6);
    }
    for (const i of [-1,1]) bar(trim,[-.602+i*.111,.51,1.205],[-.602+i*.111,.932,1.205],.010,6);
    vents(-.168,.737,1.156,.245,.419,7);
    for (const x of [.238,.32]) {
      bar(trim,[x,.266,.864],[x,.989,.864],.023);
      bar(trim,[.038,.983,.865],[x,.983,.865],.023);
      bar(trim,[x,.429,.865],[.661,.429,.865],.023);
    }
    plate(gunmetal,.279,.633,.871,.171,.052,.065,.011);
    plate(trim,.657,.651,.867,.493,.626,.129,.038,.008);
    plate(olive,.657,.651,.936,.447,.554,.036,.024,.004);
    studs(.657,.651,.954,.176,.226,.012);
    plate(seal,.657,.735,.955,.313,.194,.016,.019);
    for (const i of [-1,0,1]) {
      disc(gunmetal,.657+i*.088,.768,.966,.029,.018,10);
      disc([amber,red,green][i+1],.657+i*.088,.768,.982,.019,.015,10);
    }
    plate(gunmetal,.657,.687,.968,.217,.026,.016);
    plate(trim,.657,.531,.965,.218,.046,.036,.007);
  }));

  assembly('Roof armor and drainage channels', () => {
    deck(trim,0,2.408,0,2.532,.104,1.829,.119,.012);
    deck(olive,0,2.508,-.015,2.682,.148,1.979,.111,.014);
    deck(gunmetal,0,2.589,-.095,2.722,.068,1.861,.101,.012);
    deck(armor,0,2.621,-.098,2.607,.046,1.752,.087,.008);
    deck(shade,0,2.644,-.097,2.377,.026,1.527,.065,.005);
    deck(olive,0,2.655,-.098,2.335,.029,1.485,.057,.006);
    for (let i = -2; i <= 2; i++) {
      deck(armor,.337*i,2.680,-.1,.091,.039,1.309,.037,.008);
      for (const end of [-.654,.454]) post(zinc,.337*i,2.703,end,.012,.010,6);
    }
    for (const yaw of [-right,right]) frame(0,0,0,yaw,0,0,() => {
      plate(shade,.053,2.505,1.34,1.191,.079,.021,.021,.004);
      for (let i=-4;i<=4;i++) plate(gunmetal,.053+.119*i,2.505,1.35,.083,.036,.015,.006);
      for (const x of [-.723,.723]) stud(x,2.506,1.341,.018);
    });
    for (const x of [-1.08,-.35,.35,1.08]) disc(gunmetal,x,2.506,-1.01,.022,.016,6);
  });
  assembly('Sloped awning and striped valance', () => {
    for (const i of [-1,1]) {
      // Side cheeks and hollow cantilever brackets.
      frame(i*1.152,0,0,right,0,0,() => {
        const cheek = [[-1.368,2.318],[-.841,2.318],[-.809,2.478],[-1.356,2.406]];
        solid(shade,[cheek.map(([u,v])=>[u,v,-.041]),cheek.map(([u,v])=>[u,v,.041])]);
        plate(trim,-.88,2.097,0,.075,.495,.106,.017,.008);
        plate(trim,-1.095,2.314,0,.492,.083,.098,.016,.006);
        frame(-1.087,2.128,0,0,0,-.767,() => plate(gunmetal,0,0,0,.583,.072,.092,.014,.006));
        for (const end of [-.057,.057]) {
          disc(zinc,-.903,1.95,end,.024,.018,6);
          disc(zinc,-1.286,2.316,end,.024,.018,6);
        }
      });
    }
    frame(0,2.535,1.087,0,.205,0,() => {
      deck(trim,0,0,0,2.764,.082,.743,.054,.009);
      deck(olive,0,.044,0,2.689,.036,.706,.043,.006);
      for (const x of [-1.187,-.596,0,.596,1.187]) deck(armor,x,.067,0,.056,.026,.615,.021,.005);
    });
    plate(trim,0,2.361,1.42,2.763,.214,.089,.037,.01);
    plate(rubber,0,2.363,1.464,2.655,.171,.016,.02);
    const valance = rectangle(0,2.363,2.637,.159,.016);
    for (let i = -4; i <= 4; i++) band(amber,valance,1.474,i*.317-.080,.170,.78,2.363);
    for (const i of [-1,1]) {
      plate(gunmetal,i*1.334,2.361,1.468,.079,.189,.030,.014,.004);
      stud(i*1.334,2.411,1.484,.012);
      stud(i*1.334,2.311,1.484,.012);
      plate(gunmetal,i*.642,2.438,1.15,.421,.047,.176,.011);
      plate(ivory,i*.642,2.413,1.15,.364,.022,.119,.008);
    }
    scratch(-1.237,2.393,1.476,.067,.009,shade);
    scratch(.861,2.309,1.476,.048,.013,shade);
  });
  assembly('Caged amber beacon', () => frame(-1.021,2.648,.423,0,0,0,() => {
    deck(trim,0,.042,0,.333,.067,.325,.061,.009);
    post(rubber,0,.091,0,.147,.054,12,.128);
    post(gunmetal,0,.124,0,.133,.027);
    post(lens,0,.202,0,.113,.143,12,.105);
    post(lens,0,.285,0,.105,.023,12,.083);
    post(amber,0,.184,0,.116,.018,12,.114);
    for (let i = 0; i < 5; i++) {
      const a = tau * i / 5;
      post(trim,.124*Math.cos(a),.219,.124*Math.sin(a),.009,.193,6);
    }
    post(gunmetal,0,.32,0,.135,.021,12,.123);
    post(trim,0,.336,0,.048,.019,8);
  }));
  assembly('Communication mast', () => frame(1.025,2.656,-.653,0,0,0,() => {
    deck(armor,0,.033,0,.284,.067,.294,.042,.005);
    post(gunmetal,0,.086,0,.099,.059,10,.071);
    post(rubber,0,.16,0,.053,.104,10,.033);
    for (let i=0;i<4;i++) post(trim,0,.121+i*.022,0,.058-i*.005,.013,10);
    post(trim,0,.346,0,.017,.301,8,.009);
    post(amber,0,.492,0,.015,.056,8);
    post(trim,0,.534,0,.017,.028,8,.012);
  }));
  return root;
}
