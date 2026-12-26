import * as T from 'three';

export const view = [.675, .454, 1];

// The two gates park at different angles to leave a clear view down the bay.
export function setState(root, active) {
  root.getObjectByName('Port hinge axis').rotation.y = active ? -1.95 : 0;
  root.getObjectByName('Starboard hinge axis').rotation.y = active ? 4.30 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Weathered field freight module';
  const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const signs = [-1, 1];
  const plus = (a, b) => a.map((x, i) => x + b[i]);
  const mul = (a, k) => a.map(x => x * k);
  const material = (name, color, roughness = .74, metalness = .22) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const paint = material('Olive drab enamel', '#687557');
  const fade = material('Sunbleached paint', '#778260');
  const well = material('Dull recessed olive', '#535f46');
  const frame = material('Heavy frame enamel', '#424f3e', .68, .34);
  const trim = material('Worn sage edges', '#949874');
  const cast = material('Manganese corner castings', '#505649', .62, .53);
  const steel = material('Blued latch steel', '#374342', .56, .58);
  const zinc = material('Dull galvanised steel', '#969e8f', .49, .64);
  const bright = material('Exposed metal', '#c2c6b2', .42, .62);
  const seal = material('Seam rubber', '#222826', .86, .03);
  const black = material('Socket shadows', '#101817', .94, .04);
  const sand = material('Ochre shipping paint', '#d99b42');
  const ivory = material('Ivory marking paint', '#ece1bd');
  const red = material('Vermilion reflectors', '#cc4d28', .43, .32);
  const oxide = material('Old oxidised scars', '#583f31', .91, .12);
  const rust = material('Orange rust', '#a5653f', .9, .12);
  const lining = material('Interior sage wash', '#818873');
  const timber = ['#937651', '#7b6549', '#846d50'].map((c, i) =>
    material('Worn hardwood ' + i, c, .91, .02));
  let seed = 4409;
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Build flat-shaded facets in material batches within each named assembly.
  const batches = [];
  function section(parent, name, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const group = new T.Group();
    group.name = name;
    group.position.set(...position);
    group.rotation.set(...rotation);
    parent.add(group);
    const data = new Map();
    batches.push({group, data});
    function face(mat, points, normal = axes[2]) {
      if (points.length < 3) return;
      if (!data.has(mat)) data.set(mat, {xyz: [], uv: []});
      const {xyz, uv} = data.get(mat);
      const abs = normal.map(Math.abs);
      const axis = abs.indexOf(Math.max(...abs));
      const u = (axis + 1) % 3, v = (axis + 2) % 3;
      const us = points.map(p => p[u]), vs = points.map(p => p[v]);
      const lo = Math.min(...us), bottom = Math.min(...vs);
      const w = Math.max(...us) - lo || 1, h = Math.max(...vs) - bottom || 1;
      for (let k = 1; k < points.length - 1; ++k) {
        const a = points[0], b = points[k], c = points[k + 1];
        const area = (b[u]-a[u])*(c[v]-a[v]) - (c[u]-a[u])*(b[v]-a[v]);
        if (Math.abs(area) < 1e-10) continue;
        for (const p of area * normal[axis] > 0 ? [a,b,c] : [a,c,b]) {
          xyz.push(...p);
          uv.push((p[u] - lo) / w, (p[v] - bottom) / h);
        }
      }
    }
    function box(mat, x, y, z, w, h, d, cut = 0, omit = []) {
      const center = [x, y, z], r = [w/2, h/2, d/2];
      const pt = (s, axis) => center.map((o, i) => o + s[i] * (r[i] - (i === axis ? 0 : cut)));
      for (let i = 0; i < 3; i++) {
        const j = (i+1)%3, k = (i+2)%3;
        for (const a of signs) {
          if (!omit.includes((i + 1) * a)) {
            face(mat, [[1,1],[-1,1],[-1,-1],[1,-1]].map(([b,c]) => {
              const side = []; side[i]=a; side[j]=b; side[k]=c;
              return pt(side, i);
            }), mul(axes[i], a));
          }
          if (!cut) continue;
          for (const b of signs) {
            const s = []; s[i]=a; s[j]=b; s[k]=-1;
            const t = s.slice(); t[k]=1;
            face(mat, [pt(s,i),pt(t,i),pt(t,j),pt(s,j)], plus(mul(axes[i],a), mul(axes[j],b)));
            if (i === 0) for (const p of [s,t]) face(mat, [pt(p,0),pt(p,1),pt(p,2)], p);
          }
        }
      }
    }
    function pin(mat,x,y,z,r,length,axis=1,n=8) {
      const at = (i,t) => {
        const p = [x,y,z], a = Math.PI*2*i/n;
        p[axis] += t * length / 2;
        p[(axis+1)%3] += r * Math.cos(a);
        p[(axis+2)%3] += r * Math.sin(a);
        return p;
      };
      const end = signs.map(t => Array.from({length:n}, (_, i) => at(i,t)));
      signs.forEach((t,i) => face(mat, end[i], mul(axes[axis], t)));
      for (let i=0;i<n;i++) {
        const j=(i+1)%n;
        const norm = at(i+.5,0).map((p,b)=>p-[x,y,z][b]);
        face(mat,[end[0][i],end[0][j],end[1][j],end[1][i]],norm);
      }
    }
    return {group, face, box, pin};
  }

  // A folded sheet, closed at the edges. Clip the paint to every fold so
  // even the sloping faces carry the same stripe without any flat overhang.
  function sheet(part, width, height, count, depth) {
    const h = height / 2, pitch = width / count;
    const folds = [];
    for (let i=0; i<count; i++) {
      const x0 = i*pitch - width/2;
      const points = [[0,-depth],[.143,-depth],[.302,0],[.698,0],[.857,-depth],[1,-depth]];
      for (let j=0;j<5;j++) {
        const x=x0+points[j][0]*pitch, z=points[j][1];
        const X=x0+points[j+1][0]*pitch, Z=points[j+1][1];
        const mat = j===2 ? (i%5===1 ? fade : paint) : j===0||j===4 ? well : paint;
        const front = [[x,-h,z],[X,-h,Z],[X,h,Z],[x,h,z]];
        const inner = front.map(([u,v,w])=>[u,v,w-.015]);
        part.face(mat,front);
        part.face(lining,inner,[0,0,-1]);
        for (const s of signs)
          part.face(frame,[[x,s*h,z],[X,s*h,Z],[X,s*h,Z-.015],[x,s*h,z-.015]],[0,s,0]);
        folds.push({x,X,z,Z});
      }
    }
    for (const s of signs) {
      const x=s*width/2;
      part.face(frame,[[x,-h,-depth],[x,h,-depth],[x,h,-depth-.015],[x,-h,-depth-.015]],[s,0,0]);
    }
    function clip(poly,edge,dir) {
      const out=[];
      for (let i=0;i<poly.length;i++) {
        const a=poly[i], b=poly[(i+1)%poly.length];
        const left=(a[0]-edge)*dir>=0, right=(b[0]-edge)*dir>=0;
        if (left) out.push(a);
        if (left!==right) out.push([edge,a[1]+(b[1]-a[1])*(edge-a[0])/(b[0]-a[0])]);
      }
      return out;
    }
    return (mat,poly,offset=.0018)=>{
      for (const {x,X,z,Z} of folds) {
        const pts = clip(clip(poly,x,1),X,-1);
        part.face(mat,pts.map(([u,v])=>[u,v,z+offset+(Z-z)*(u-x)/(X-x)]));
      }
    };
  }

  // Angular chips in the finish with a second, smaller patch of exposed rust.
  function chip(part,x,y,z,w,h,raw=false) {
    const patch = (m, f, dz) => part.face(m,
      [[-.50,-.07],[-.26,-.51],[.24,-.31],[.53,.10],[.02,.46],[-.32,.31]]
        .map(([u,v])=>[x+(u+.13*v)*w*f,y+v*h*f,z+dz]));
    patch(raw?trim:oxide,1,.0016);
    if (!raw) patch(rust,.56,.003);
  }
  function flakes(part,x,y,z,w,h,n) {
    for (let i=0;i<n;i++)
      chip(part,x+(rnd()-.5)*w,y+(rnd()-.5)*h,z,.023+rnd()*.104,.009+rnd()*.029,rnd()<.32);
  }
  const body = section(root,'Spine, load rails and end frames');
  const feet = section(root,'Eight recessed lifting castings');
  const deck = section(root,'Hardwood cargo deck');

  // Chamfered blocks with actual recessed oblong lifting apertures.
  function socket(center,axis,s,r,slotW,slotH) {
    const i=(axis+1)%3, j=(axis+2)%3;
    const pt = (u,v,z) => {
      const p=center.slice();
      p[i]+=u; p[j]+=v; p[axis]+=s*(r[axis]+z);
      return p;
    };
    const rim=[],lip=[],bore=[],base=[];
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6, u=Math.cos(a), v=Math.sin(a);
      const sx=Math.max(-1,Math.min(1,2*u)), sy=Math.max(-1,Math.min(1,2*v));
      rim.push(pt(sx*(r[i]-.014),sy*(r[j]-.014),0));
      lip.push(pt(u*slotW,v*slotH,0));
      bore.push(pt(u*(slotW-.008),v*(slotH-.008),-.009));
      base.push(pt(u*(slotW-.008),v*(slotH-.008),-.038));
    }
    const n=mul(axes[axis],s);
    for(let k=0;k<12;k++){
      const l=(k+1)%12;
      feet.face(cast,[rim[k],rim[l],lip[l],lip[k]],n);
      feet.face(zinc,[lip[k],lip[l],bore[l],bore[k]],n);
      const inner=plus(mul(axes[i],-Math.cos((k+.5)*Math.PI/6)),mul(axes[j],-Math.sin((k+.5)*Math.PI/6)));
      feet.face(steel,[bore[k],bore[l],base[l],base[k]],inner);
    }
    feet.face(black,base,n);
  }
  for (const s of signs) for (const end of signs) {
    body.box(frame,s*1.172,1.32,end*2.809,.161,2.314,.18,.014);
    body.box(well,s*1.248,1.32,end*2.809,.024,2.29,.091,.006);
    for (const t of signs) {
      const c = [s*1.168,1.32+t*1.228,end*2.813], r=[.104,.092,.105];
      feet.box(cast,...c,...mul(r,2),.014,[s,2*t,3*end]);
      socket(c,0,s,r,.043,.062);
      socket(c,1,t,r,.065,.042);
      socket(c,2,end,r,.06,.044);
    }
  }
  for (const end of signs) {
    body.box(frame,0,.119,end*2.8,2.196,.186,.166,.011);
    body.box(frame,0,2.533,end*2.805,2.196,.154,.157,.009);
    body.box(well,0,2.584,end*2.876,2.167,.032,.034,.005);
    body.box(steel,0,.195,end*2.88,2.165,.035,.042,.005);
  }
  deck.box(steel,0,.148,0,2.32,.058,5.48,.005);
  for(let i=0;i<12;i++) {
    const x=(i-5.5)*.191;
    deck.box(timber[i%3],x,.193,0,.187,.041,5.455,.003);
    for (const z of [-2.61,-.9,.9,2.61]) deck.pin(steel,x,.214,z,.011,.003,1,6);
  }
  for(let i=0;i<11;i++) body.box(frame,0,.08,(i-5)*.515,2.34,.099,.086,.006);
  for(const s of signs) {
    deck.box(zinc,s*1.129,.223,0,.042,.054,5.43,.004);
    for(let i=-3;i<=3;i++) {
      deck.box(steel,s*1.11,.26,i*.76,.047,.112,.137,.008);
      deck.pin(zinc,s*1.081,.263,i*.76,.026,.026,0);
    }
  }

  function vent(unit,x,y,front) {
    unit.box(frame,x,y,front+.014,.296,.166,.041,.009);
    unit.box(steel,x,y,front+.035,.252,.126,.011);
    for (let i=-1; i<=1; i++) {
      unit.box(seal,x,y+i*.037-.008,front+.041,.216,.022,.011);
      unit.box(trim,x,y+i*.037+.005,front+.047,.231,.012,.023);
    }
    for(const s of signs) unit.pin(zinc,x+s*.134,y,front+.037,.009,.01,2,6);
  }
  for(const s of signs) {
    const unit=section(root,s>0?'Starboard cargo wall':'Port cargo wall',[1.229*s,0,0],[0,s*Math.PI/2,0]);
    const wall=section(unit.group,'Folded side panel',[0,1.33,0]);
    const paintOn=sheet(wall,5.46,2.28,17,.066);
    const band=(x,w,m)=>paintOn(m,[[x,-1.13],[x+w,-1.13],[x+.81+w,1.13],[x+.81,1.13]]);
    band(-1.88,.335,sand);
    band(-1.42,.094,ivory);
    for(let i=0;i<17;i++){
      const x=(i-8)*5.46/17;
      for(const t of signs){
        const n=(t<0?4:2)+Math.floor(rnd()*3);
        for(let q=0;q<n;q++) {
          const w=.008+rnd()*.055, h=.012+rnd()*(t<0?.093:.055);
          const a=x+(rnd()-.5)*.066, b=t*(1.106-h*.54-rnd()*.085);
          chip(wall,a,b,.002,w,h,rnd()<.27);
        }
        if (rnd()<.42) {
          const a=x+(rnd()-.5)*.07;
          const b=t*1.109;
          const h=(.10+rnd()*.26)*-t;
          paintOn(oxide,[[a-.014,b],[a+.023,b],[a+.012,b+h*.43],[a+.002,b+h]],.004);
        }
      }
      if(i%4===0) flakes(wall,x,.14,.002,.028,1.52,4);
    }
    unit.box(frame,0,2.537,-.031,5.438,.155,.11,.011);
    unit.box(paint,0,2.59,.019,5.41,.033,.027,.004);
    unit.box(frame,0,.043,-.036,5.44,.048,.12,.006);
    unit.box(frame,0,.174,-.036,5.442,.082,.12,.006);
    unit.box(frame,0,.100,-.036,1.94,.072,.12);
    for (const t of signs) {
      unit.box(frame,t*2.057,.100,-.036,1.318,.072,.12);
      unit.box(black,t*1.183,.10,-.081,.434,.076,.033);
      unit.box(zinc,t*1.183,.139,.026,.435,.015,.016);
      unit.box(steel,t*1.183,.06,.026,.435,.015,.016);
      for(const a of signs) unit.box(cast,t*1.183+a*.209,.10,.024,.023,.088,.014);
      for (const y of [.176,2.531]) {
        unit.box(ivory,t*2.438,y,.026,.25,.032,.009);
        unit.box(red,t*2.61,y,.026,.08,.032,.009);
        unit.pin(zinc,t*2.682,y,.026,.016,.011,2,6);
      }
      for(const y of [.39,2.268]) unit.box(sand,t*2.81,y,.032,.094,.082,.006);
      vent(unit,t*2.39,2.251,0);
    }
    flakes(unit,0,2.487,.024,5.15,.024,25);
    flakes(unit,0,.183,.024,5.14,.023,35);
  }

  const end=section(root,'Closed end bulkhead',[0,1.33,-2.873],[0,Math.PI,0]);
  const paintEnd=sheet(end,2.211,2.28,7,.067);
  for (const side of signs){
    const x=side*.176;
    paintEnd(ivory,[[x-.046,.13],[x+.046,.13],[x+.046,.443],[x-.046,.443]]);
    paintEnd(ivory,[[x-.148,.436],[x+.148,.436],[x,.65]]);
    vent(end,side*.89,.92,0);
  }
  paintEnd(ivory,[[-.323,.044],[.323,.044],[.323,.095],[-.323,.095]]);
  for (let i=-3;i<=3;i++) {
    for(const t of signs) flakes(end,i*.315,t*1.023,0,.03,.145,8);
  }
  const roof=section(root,'Pressed weather roof',[0,2.56,0],[-Math.PI/2,0,0]);
  roof.box(well,0,0,-.025,2.334,5.53,.05,.005);
  for (let i=-8;i<=8;i++) {
    const y=i*5.46/17;
    const outline=[[-1.068,-.041],[-.987,-.098],[.987,-.098],[1.068,-.041],
      [1.068,.041],[.987,.098],[-.987,.098],[-1.068,.041]];
    const low=outline.map(([x,v])=>[x,y+v,-.002]);
    const high=outline.map(([x,v])=>[x*.963,y+v*.622,.043]);
    roof.face(i%4===2?paint:fade,high);
    for(let j=0;j<8;j++) {
      const k=(j+1)%8;
      roof.face(paint,[low[j],low[k],high[k],high[j]]);
    }
    for (const t of signs) {
      flakes(roof,t*.906,y,.043,.114,.055,3);
      flakes(roof,t*.974,y+.151,0,.162,.057,2);
    }
  }

  for (const s of signs) {
    const name=s<0?'Port':'Starboard';
    const axis=section(root,name+' hinge axis',[s*1.213,0,2.98]);
    const door=section(axis.group,name+' door',[-s*1.213,0,-2.98]);
    const cx=s*.544;
    const panel=section(door.group,'Pressed horizontal door folds',[cx,1.33,2.88],[0,0,Math.PI/2]);
    sheet(panel,2.127,.922,6,.049);
    const locks=section(door.group,'Twin locking bars and cam handles');
    for(const t of signs) {
      door.box(seal,cx+t*.517,1.33,2.815,.045,2.278,.074,.006);
      door.box(paint,cx+t*.479,1.33,2.843,.099,2.245,.098,.011);
      door.box(seal,cx,1.33+t*1.118,2.815,1.058,.044,.074,.006);
      door.box(paint,cx,1.33+t*1.075,2.843,1.008,.099,.098,.011);
      door.box(lining,cx,1.33+t*1.058,2.779,.873,.043,.061,.003);
      flakes(door,cx,1.33+t*1.074,2.892,.862,.038,15);
      for (let i=0;i<11;i++)
        chip(door,cx+t*.484,(rnd()*2.08)+.283,2.892,.015+rnd()*.035,.027+rnd()*.091,i%3===0);
    }
    for(const y of [.386,.941,1.729,2.283]){
      body.box(steel,s*1.165,y,2.919,.122,.188,.057,.008);
      for(const t of signs) {
        body.pin(cast,s*1.213,y+t*.075,2.979,.047,.056);
        body.pin(zinc,s*1.213,y+t*.106,2.979,.027,.013);
        body.pin(zinc,s*1.136,y+t*.053,2.953,.016,.017,2,6);
      }
      door.box(steel,s*1.06,y,2.915,.27,.10,.057,.01);
      door.box(zinc,s*1.065,y,2.949,.23,.067,.024,.006);
      door.pin(zinc,s*1.213,y,2.98,.044,.093,1,10);
      for(const t of signs) door.pin(steel,s*1.042+t*.054,y,2.966,.017,.017,2,6);
    }
    for (const bar of signs) {
      const x=cx+s*bar*.293;
      locks.pin(zinc,x,1.321,2.949,.032,2.384,1,10);
      for(const t of signs) {
        const y=1.325+t*1.192;
        body.box(steel,x,y,2.909,.194,.095,.06,.009);
        body.box(zinc,x+s*.047,y,2.953,.068,.081,.045,.005);
        locks.pin(steel,x,y,2.949,.044,.074);
        locks.pin(bright,x,y-t*.051,2.949,.037,.029);
      }
      for (const y of [.262,.80,1.884,2.394]) {
        locks.box(steel,x,y,2.894,.176,.094,.045,.007);
        locks.box(cast,x,y,2.927,.10,.074,.06,.009);
        locks.pin(bright,x,y,2.949,.047,.065);
        for(const a of signs) locks.pin(zinc,x+a*.069,y,2.924,.015,.017,2,6);
      }
      const y=bar<0?1.185:1.012;
      const inward=-s*bar;
      locks.box(steel,x+inward*.224,y,2.908,.097,.141,.067,.009);
      locks.pin(steel,x,y,2.949,.052,.115);
      locks.box(zinc,x+inward*.152,y,3.009,.341,.053,.043,.009);
      locks.box(sand,x+inward*.262,y,3.012,.127,.061,.046,.009);
      locks.box(steel,x+inward*.179,y,2.984,.047,.09,.118,.007);
      locks.pin(bright,x+inward*.179,y,3.048,.013,.015,2,6);
      locks.pin(cast,x,y,3.034,.018,.016,2,6);
    }
    // Reflective corner tabs, plus an unlettered two-tone cargo placard.
    for (const t of signs) {
      door.box(ivory,cx,1.33+t*1.075,2.894,.247,.042,.008);
      door.box(red,cx+s*.155,1.33+t*1.075,2.894,.055,.042,.008);
    }
    if(s>0) {
      const y=1.678;
      const placard=section(door.group,'Diamond load marker',[cx,y,2.899],[0,0,Math.PI/4]);
      placard.box(steel,0,0,-.012,.291,.291,.028,.004);
      placard.box(ivory,0,0,.006,.266,.266,.009);
      placard.face(sand,[[-.115,.115,.013],[.115,.115,.013],[.115,-.115,.013]]);
      placard.face(steel,[[-.115,.115,.013],[-.115,-.115,.013],[.115,-.115,.013]]);
    } else {
      door.box(frame,cx,1.702,2.898,.343,.197,.044,.005);
      door.box(sand,cx,1.728,2.924,.3,.101,.011);
      door.box(trim,cx,1.642,2.923,.294,.025,.011);
      for(const t of signs) door.pin(zinc,cx+t*.133,1.727,2.934,.013,.011,2,6);
    }
  }

  for(const {group,data} of batches) for (const [mat,{xyz,uv}] of data) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);
    mesh.name=group.name+' | '+mat.name;
    group.add(mesh);
  }
  return root;
}
