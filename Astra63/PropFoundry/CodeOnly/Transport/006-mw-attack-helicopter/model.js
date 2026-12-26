import * as T from 'three';

export const view = [1, .451, .94];

// The swept tips and the offset tail fan both change silhouette between poses.
export function setState(root, active) {
  root.getObjectByName('Main rotor').rotation.y = active ? -.124 : .142;
  root.getObjectByName('Tail rotor').rotation.x = active ? 1.00 : .28;
  root.getObjectByName('Chin turntable').rotation.y = active ? 1.10 : .12;
  root.getObjectByName('Optical cradle').rotation.x = active ? .48 : .04;
  root.getObjectByName('Daylight lens').material.emissiveIntensity = active ? 2.2 : .25;
}

export function createProp() {
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const xyz = p => new T.Vector3(...p);
  const mean = pts => pts.reduce((m,p) => m.add(xyz(p)), V()).divideScalar(pts.length);
  const side = s => s>0 ? 'Starboard' : 'Port';
  const signs = [-1,1], tau = Math.PI*2;
  const paint = (name, color, roughness=.65, metalness=.15, glow=0) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness, emissive:glow, emissiveIntensity:.25});
  const olive = paint('Sage green enamel',0x74815c);
  const sage = paint('Sunlit sage',0x93a076);
  const moss = paint('Moss drab',0x566749);
  const forest = paint('Deep olive',0x3d4d3c);
  const shadow = paint('Lower fairings',0x303b36);
  const charcoal = paint('Graphite leading edges',0x303c42,.45,.38);
  const metal = paint('Machined steel',0x829295,.35,.63);
  const gunmetal = paint('Smoky steel',0x52646a,.43,.54);
  const nickel = paint('Satin nickel',0xbac3b8,.32,.56);
  const exhaust = paint('Tempered exhaust shroud',0x826b52,.41,.62);
  const gasket = paint('Gaskets and shadows',0x131c20,.92,.0);
  const rubber = paint('Tyre sidewalls',0x252a2b,.86,.03);
  const white = paint('Bone white markings',0xeee3bc);
  const ochre = paint('Marigold safety paint',0xf7af38);
  const orange = paint('Vermilion tabs',0xc5472b);
  const red = paint('Red marker glass',0xff5938,.22,.16,0xff3013);
  const green = paint('Green marker glass',0x49dfa7,.22,.16,0x31de8e);
  const window = paint('Armoured glass',0x35627a,.18,.42);
  const sky = paint('Sky-facing glass',0x5b95aa,.17,.44);
  const blue = paint('Recessed tinted glass',0x1c3746,.21,.34);
  const glare = paint('Glass reflections',0x8dc3c6,.24,.31);
  const optic = paint('Daylight lens',0x36c6c7,.16,.37,0x16acc8);
  const lamp = paint('Warm running light',0xffecb8,.28,.15,0xffcc62);

  // Emit flat-shaded polygons in component space. Each component batches its
  // facets by finish so that all pivots remain editable without a draw per bolt.
  const parts = new Map();
  function part(parent,name,x=0,y=0,z=0) {
    const group = new T.Group();
    group.position.set(x,y,z);
    group.name = name;
    parent?.add(group);
    parts.set(group,new Map());
    return group;
  }
  function face(parent,mat,points,out) {
    const batches=parts.get(parent);
    if (!batches.has(mat)) batches.set(mat,{pos:[],uv:[]});
    const batch=batches.get(mat), vertices=points.map(xyz);
    const o=vertices[0],u=vertices[1].clone().sub(o).normalize();
    const n=u.clone().cross(vertices[2].clone().sub(o)).normalize();
    const v=n.clone().cross(u), reverse=n.dot(xyz(out))<0;
    for(let k=1;k<vertices.length-1;k++) {
      const b=vertices[k],c=vertices[k+1];
      if(b.clone().sub(o).cross(c.clone().sub(o)).lengthSq()<1e-18) continue;
      for(const p of reverse?[o,c,b]:[o,b,c]) {
        const d=p.clone().sub(o);
        batch.pos.push(...p.toArray());
        batch.uv.push(d.dot(u),d.dot(v));
      }
    }
  }
  function seam(parent,a,b,mat) {
    const middle=mean(a.concat(b));
    for(let k=0;k<a.length;k++) {
      const j=(k+1)%a.length, points=[a[k],a[j],b[j],b[k]];
      face(parent,Array.isArray(mat)?mat[k]:mat,points,mean(points).sub(middle).toArray());
    }
  }
  function loft(parent,rings,mat,caps=mat) {
    const first=rings[0],last=rings.at(-1);
    const axis=mean(last).sub(mean(first));
    for(let k=1;k<rings.length;k++) seam(parent,rings[k-1],rings[k],mat);
    if(caps) {
      face(parent,Array.isArray(caps)?caps[0]:caps,first,axis.clone().negate().toArray());
      face(parent,Array.isArray(caps)?caps[1]:caps,last,axis.toArray());
    }
  }
  function box(parent,mat,x,y,z,w,h,l) {
    loft(parent,signs.map(s=>[[x-w/2,y-h/2,z+s*l/2],[x+w/2,y-h/2,z+s*l/2],
      [x+w/2,y+h/2,z+s*l/2],[x-w/2,y+h/2,z+s*l/2]]),mat);
  }
  function plate(parent,mat,x,w,yz,edges=mat) {
    loft(parent,signs.map(s=>yz.map(([y,z])=>[x+s*w/2,y,z])),edges,mat);
  }
  function rod(parent,mat,a,b,r,t=r,count=8,cap=mat) {
    const d=xyz(b).sub(xyz(a)).normalize();
    const u=(Math.abs(d.y)>.92?V(0,0,1):V(0,1,0)).cross(d).normalize();
    const v=d.clone().cross(u);
    function ring(p,radius) {
      return Array.from({length:count},(_,i)=>{
        const angle=tau*(i+.5)/count;
        return xyz(p).addScaledVector(u,radius*Math.cos(angle)).addScaledVector(v,radius*Math.sin(angle)).toArray();
      });
    }
    loft(parent,[ring(a,r),ring(b,t)],mat,cap);
  }
  const vert=(p,m,x,z,y1,y2,r,t=r,n=12,cap=m)=>rod(p,m,[x,y1,z],[x,y2,z],r,t,n,cap);
  const axial=(p,m,x,y,z1,z2,r,t=r,n=12,cap=m)=>rod(p,m,[x,y,z1],[x,y,z2],r,t,n,cap);
  const across=(p,m,y,z,x1,x2,r,t=r,n=12,cap=m)=>rod(p,m,[x1,y,z],[x2,y,z],r,t,n,cap);
  function fuselage([z,w,b,h,x=0]) {
    const a=(h-b)*.23;
    return [[x-w*.62,b,z],[x+w*.62,b,z],[x+w,b+a,z],[x+w,h-a,z],
            [x+w*.73,h,z],[x-w*.73,h,z],[x-w,h-a,z],[x-w,b+a,z]];
  }
  const root=part(null,'Kestrel • tandem attack helicopter');
  const hull=part(root,'Armoured monocoque');
  loft(hull,[
    [-2.43,.39,1.30,2.11],[-1.72,.72,.99,2.31],[-.83,.85,.78,2.28],
    [.48,.84,.735,1.78],[1.72,.765,.775,1.71],[2.60,.714,.90,1.68],
    [3.51,.58,1.12,1.64],[3.94,.427,1.21,1.57],[4.095,.29,1.32,1.49]
  ].map(fuselage),[shadow,forest,moss,olive,olive,olive,moss,forest],forest);
  loft(hull,[
    [-2.24,.31,1.77,2.18],[-1.5,.53,1.94,2.51],[-.68,.55,2.03,2.79],
    [.13,.57,1.64,2.87],[.41,.56,1.6,2.83],[.60,.51,1.62,2.63]
  ].map(fuselage),[forest,moss,moss,olive,sage,olive,moss,moss],moss);
  loft(hull,[[3.38,.58,1.48,1.74],[3.78,.5,1.45,1.68],[4.12,.31,1.4,1.57]].map(fuselage),
    [moss,moss,olive,olive,sage,olive,olive,moss],forest);
  for(const s of signs) {
    const p=part(hull,side(s)+' cheek armour');
    loft(p,[[1.36,.153,.95,1.62,s*.67],[2.28,.187,1.03,1.615,s*.666],
      [3.23,.134,1.15,1.60,s*.586],[3.66,.07,1.30,1.57,s*.49]].map(fuselage),
      [forest,moss,olive,sage,olive,sage,olive,moss],moss);
    // Longitudinal access hatch, catches and doorway step.
    plate(p,moss,s*.842,.042,[[1.12,1.66],[1.12,2.18],[1.23,2.235],[1.47,2.235],
      [1.54,2.13],[1.54,1.61],[1.47,1.56],[1.21,1.56]],forest);
    plate(p,olive,s*.865,.016,[[1.15,1.67],[1.15,2.16],[1.24,2.20],[1.46,2.20],
      [1.51,2.12],[1.51,1.63],[1.45,1.59],[1.22,1.59]]);
    box(p,metal,s*.881,1.435,1.86,.033,.046,.18);
    for (const z of [1.69,2.16]) across(p,nickel,1.223,z,s*.87,s*.889,.024,.024,6);
    // Flush inspection slots, paint chips and the canopy release.
    const cheek=(y,z,lift=.005)=>[s*(.853-.14*(z-2.28)+lift),y,z];
    const stripe=(mat,pts,lift)=>face(p,mat,pts.map(([y,z])=>cheek(y,z,lift)),[s,0,.14]);
    stripe(forest,[[1.265,2.42],[1.265,2.918],[1.423,2.967],[1.423,2.467]]);
    for(let i=0;i<5;i++) {
      const z=2.446+i*.094;
      stripe(shadow,[[1.27,z],[1.27,z+.056],[1.414,z+.101],[1.414,z+.045]],.009);
      stripe(sage,[[1.27,z],[1.27,z+.012],[1.414,z+.062],[1.414,z+.045]],.012);
    }
    stripe(white,[[1.308,3.029],[1.307,3.135],[1.371,3.093]]);
    stripe(sage,[[1.468,2.712],[1.465,2.845],[1.442,2.833]]);
    stripe(moss,[[1.243,2.914],[1.237,2.954],[1.223,2.933]]);
    rod(p,ochre,[s*.802,1.554,2.36],[s*.786,1.554,2.487],.024,.024,6);
    rod(p,orange,[s*.824,1.554,2.29],[s*.812,1.554,2.369],.026,.026,6);
    for(const z of [2.42,2.90]) rod(p,gunmetal,[s*.66,1.11,z],[s*.96,.92,z],.033);
    rod(p,metal,[s*.96,.92,2.39],[s*.96,.92,2.93],.043);
    // Tapered sensor whisker and a cheek navigation light.
    rod(p,forest,[s*.42,1.447,3.52],[s*.62,1.39,3.8],.082,.056);
    rod(p,metal,[s*.616,1.39,3.8],[s*.704,1.39,4.185],.029,.019,6);
    axial(p,charcoal,s*.211,1.475,4.08,4.143,.08,.075,10);
    axial(p,lamp,s*.211,1.475,4.14,4.16,.057,.046,10);
    // Intake under the front windscreen.
    for(let j=0;j<3;j++) {
      const z=3.64+.085*j;
      rod(p,forest,[s*.127,1.716-.017*j,z],[s*.3,1.716-.017*j,z],.018,.018,5);
    }
  }

  // Two distinct sloping windscreens and a narrow eyebrow over each seat.
  const canopy=part(root,'Stepped tandem canopy');
  const hoops=[
    [.32,.584,1.68,2.85],[.95,.622,1.67,2.87],[1.79,.621,1.64,2.39],
    [2.43,.602,1.62,2.37],[3.49,.468,1.57,1.776]
  ].map(([z,w,b,t])=>[[-w,b,z],[w,b,z],[.852*w,t-.101,z],[.61*w,t,z],
                       [-.61*w,t,z],[-.852*w,t-.101,z]]);
  const frame=(a,b,r=.034)=>rod(canopy,forest,a,b,r,r,6);
  function glint(quad,uvs,m,normal) {
    const [a,b,c,d]=quad.map(xyz);
    const pts=uvs.map(([u,v])=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v)
      .addScaledVector(xyz(normal),.012).toArray());
    face(canopy,m,pts,normal);
  }
  for(let i=0;i<4;i++) {
    const a=hoops[i],b=hoops[i+1], wind=i%2===1;
    seam(canopy,a,b,[shadow,window,sky,wind?sky:olive,sky,window]);
    for(let k=0;k<6;k++) frame(a[k],b[k],k===0||k===1?.049:.033);
    if(wind) {
      frame(mean([a[3],a[4]]).toArray(),mean([b[3],b[4]]).toArray(),.029);
      glint([a[3],a[4],b[4],b[3]],[[.15,.1],[.31,.1],[.40,.86],[.30,.80]],glare,[0,.8,.57]);
    }
    for(const s of signs) {
      const [bot,top]=s>0?[1,2]:[0,5];
      const pane=[a[bot],b[bot],b[top],a[top]];
      // Cool lower edge and hard reflections break up the broad glazing.
      glint(pane,[[.05,.035],[.942,.035],[.93,.26],[.07,.12]],blue,[s,.14,0]);
      glint(pane,[[.125,.9],[.34,.9],[.68,.16],[.55,.22]],sky,[s,.14,0]);
      glint(pane,[[.40,.90],[.456,.90],[.637,.47],[.592,.47]],sky,[s,.14,0]);
      if(!wind) {
        const handle=xyz(a[bot]).lerp(xyz(b[bot]),.5);
        box(canopy,metal,s*(Math.abs(handle.x)+.021),handle.y-.047,handle.z,.06,.051,.207);
      }
    }
  }
  hoops.forEach((hoop,k)=>{
    for(let j=0;j<6;j++) frame(hoop[j],hoop[(j+1)%6],k===2?.067:.05);
  });
  face(canopy,forest,hoops[0],[0,0,-1]);
  face(canopy,forest,hoops.at(-1),[0,0,1]);
  for(const s of signs) {
    const engine=part(root,side(s)+' turbine nacelle');
    const x=s*.84;
    loft(engine,[[-1.97,.31,1.76,2.40,x],[-1.57,.425,1.64,2.53,x],
      [-.44,.45,1.63,2.564,x],[.08,.429,1.71,2.53,x],[.54,.366,1.83,2.46,x]].map(fuselage),
      [forest,moss,olive,sage,olive,sage,olive,moss],moss);
    axial(engine,forest,x,2.146,.43,.605,.384,.353,10);
    axial(engine,gunmetal,x,2.146,.602,.66,.355,.334,10);
    axial(engine,gasket,x,2.146,.66,.678,.293,.291,10);
    for(let j=-2;j<=2;j++) {
      const h=Math.sqrt(.266**2-(j*.092)**2);
      box(engine,gunmetal,x+j*.092,2.146,.687,.028,h*2,.027);
    }
    rod(engine,moss,[x-.269,2.146,.702],[x+.269,2.146,.702],.021,.021,6);
    axial(engine,metal,x,2.146,.69,.749,.089,.04,10);
    // Heat-stained cutback exhausts and protective collars.
    axial(engine,forest,x,2.115,-1.76,-2.02,.403,.373);
    axial(engine,charcoal,x,2.115,-2.015,-2.19,.367,.361);
    axial(engine,exhaust,x,2.115,-2.169,-2.414,.36,.316,12);
    axial(engine,metal,x,2.115,-2.393,-2.453,.331,.332);
    axial(engine,gasket,x,2.115,-2.453,-2.462,.286,.281);
    axial(engine,charcoal,x,2.115,-2.462,-2.473,.189,.177);
    axial(engine,gasket,x,2.115,-2.473,-2.48,.127,.112);
    // Contrasting removable access panel and slotted cooler.
    plate(engine,moss,s*1.271,.036,[[1.91,-1.32],[1.91,-.74],[1.979,-.65],
      [2.245,-.65],[2.315,-.75],[2.315,-1.35],[2.23,-1.44],[2.01,-1.44]]);
    plate(engine,gasket,s*1.292,.028,[[1.95,-1.303],[1.95,-.77],[2.22,-.708],[2.22,-1.25]]);
    for (let j=0;j<6;j++) {
      const z=-1.269+j*.095;
      rod(engine,gunmetal,[s*1.307,1.954,z],[s*1.307,2.236,z+.062],.023,.023,5);
    }
    for(let j=0;j<3;j++) {
      const z=-.46+j*.141;
      rod(engine,j<2?white:ochre,[s*1.273,2.01,z],[s*1.287,2.25,z+.075],.037,.037,4);
    }
    for(const z of [-1.46,-.655]) {
      rod(engine,moss,[s*1.129,2.552,z],[s*.585,2.552,z],.028,.028,5);
      rod(engine,moss,[s*1.115,2.552,z],[s*1.271,2.326,z],.024,.024,5);
    }
    // Visible joists under the nacelles.
    rod(engine,shadow,[s*.69,1.115,-1.245],[s*1.067,1.865,-1.265],.116,.10);
    box(engine,moss,s*.795,1.31,-.60,.25,.47,.83);
  }

  for(const s of signs) {
    const wing=part(root,side(s)+' swept stub wing');
    function foil(x,y,z,depth,h) {
      return [[-.5,-.52],[.5,-.45],[.65,.30],[.21,.5],[-.31,.5],[-.48,.13]]
        .map(([dy,dz])=>[s*x,y+dy*h,z+dz*depth]);
    }
    loft(wing,[foil(.63,1.535,.119,1.49,.32),foil(1.31,1.445,.103,1.28,.23),
      foil(2.28,1.349,-.047,.81,.173),foil(2.59,1.251,-.115,.655,.14)],
      [moss,olive,sage,moss,forest,forest],moss);
    loft(wing,[foil(2.334,1.333,-.058,.792,.194),foil(2.427,1.303,-.08,.743,.185)],
      ochre);
    plate(wing,forest,s*2.57,.115,[[.919,-.473],[1.31,-.456],[1.373,-.33],
      [1.305,.18],[1.18,.24],[1.01,.20]],moss);
    across(wing,gunmetal,1.205,-.145,s*2.607,s*2.651,.092,.086,8);
    across(wing,s>0?green:red,1.205,-.145,s*2.651,s*2.688,.075,.057,8);
    // Faceted carrier fairings below the wing and a short cylindrical store.
    const pod=part(wing,side(s)+' outer pod');
    const px=s*1.683;
    plate(pod,forest,px,.266,[[1.106,-.61],[1.39,-.394],[1.423,.554],[1.121,.672]],moss);
    axial(pod,forest,px,.89,-.81,1.04,.315,.321,12);
    axial(pod,moss,px,.89,-.73,.885,.329,.334,12);
    for(const z of [-.62,.611]) {
      axial(pod,gunmetal,px,.89,z-.046,z+.046,.352,.352,12);
      box(pod,metal,px+s*.346,.89,z,.037,.096,.089);
    }
    axial(pod,ochre,px,.89,.828,.934,.343,.343);
    axial(pod,metal,px,.89,1.005,1.15,.345,.31);
    axial(pod,charcoal,px,.89,1.15,1.168,.29,.283);
    axial(pod,gunmetal,px,.89,-.807,-.954,.322,.284);
    axial(pod,gasket,px,.89,-.954,-.962,.258,.258,12);
    for(let k=0;k<7;k++) {
      const a=k*tau/6, r=k===6?0:.172;
      const x=px+r*Math.sin(a),y=.89+r*Math.cos(a);
      axial(pod,gunmetal,x,y,1.166,1.196,.08,.076,8);
      axial(pod,gasket,x,y,1.196,1.20,.059,.059,8);
    }
    const rail=part(wing,side(s)+' outboard rail');
    const rx=s*2.284;
    plate(rail,charcoal,rx,.136,[[1.004,-.644],[1.27,-.457],[1.31,.298],[1.085,.466]],gunmetal);
    box(rail,metal,rx,1.072,-.089,.261,.094,1.27);
    axial(rail,olive,rx,.926,-.944,.764,.134,.131,10);
    axial(rail,forest,rx,.926,-.926,-1.056,.157,.151,10);
    axial(rail,gasket,rx,.926,-1.056,-1.07,.112,.101,10);
    axial(rail,white,rx,.926,.708,1.095,.137,.12,10);
    axial(rail,ochre,rx,.926,.811,.899,.14,.14,10);
    axial(rail,charcoal,rx,.926,1.09,1.285,.121,.061,10);
    axial(rail,red,rx,.926,1.284,1.338,.061,.031,10);
    for(const t of signs) {
      plate(rail,moss,rx,.044,[[.926+t*.102,-.4],[.926+t*.272,-.78],
        [.926+t*.27,-1.027],[.926+t*.102,-.912]],forest);
      loft(rail,signs.map(v=>[[rx+t*.10,.926+v*.019,-.431],[rx+t*.278,.926+v*.019,-.81],
        [rx+t*.269,.926+v*.019,-1.067],[rx+t*.10,.926+v*.019,-.916]]),forest,olive);
    }
  }
  // Rounded, stepped tyre profiles. The two front tyres meet the ground.
  function wheel(parent,x,y,z,r) {
    const a=Math.PI/16;
    const rim=(dx,radius)=>{
      const b=radius*r/Math.cos(a);
      return Array.from({length:16},(_,i)=>[x+r*dx,y+b*Math.cos(i*tau/16+a),z+b*Math.sin(i*tau/16+a)]);
    };
    loft(parent,[rim(-.39,.69),rim(-.35,.88),rim(-.212,1),rim(.212,1),
      rim(.35,.88),rim(.39,.69)],rubber,rubber);
    for(const s of signs) {
      const end=x+s*r*.38;
      across(parent,gasket,y,z,end,end+s*r*.022,r*.61,r*.597,16);
      across(parent,metal,y,z,end+s*r*.021,end+s*r*.068,r*.518,r*.488);
      across(parent,forest,y,z,end+s*r*.066,end+s*r*.104,r*.386,r*.326);
      across(parent,nickel,y,z,end+s*r*.101,end+s*r*.145,r*.208,r*.189,8);
      if(x*s>0) for(let i=0;i<6;i++) {
        const phi=i*tau/6;
        across(parent,nickel,y+r*.28*Math.sin(phi),z+r*.28*Math.cos(phi),
          end+s*r*.09,end+s*r*.123,r*.038,r*.034,6);
      }
    }
  }
  for(const s of signs) {
    const gear=part(root,side(s)+' main undercarriage');
    wheel(gear,s*1.087,.354,1.384,.354);
    across(gear,forest,1.17,1.125,s*.62,s*.902,.201,.17,8);
    rod(gear,forest,[s*.792,1.19,1.125],[s*.928,.735,1.242],.14,.114);
    rod(gear,nickel,[s*.92,.79,1.234],[s*.964,.455,1.35],.076,.073);
    rod(gear,charcoal,[s*.94,.543,1.316],[s*.934,.335,1.40],.101,.108);
    rod(gear,gunmetal,[s*.587,.909,.18],[s*.916,.466,1.378],.051,.04);
    rod(gear,moss,[s*.667,1.115,1.972],[s*.921,.445,1.389],.048,.042);
    across(gear,gunmetal,.355,1.386,s*.837,s*1.064,.117,.122,10);
    across(gear,metal,1.17,1.125,s*.899,s*.938,.087,.083,8);
  }
  const rear=part(root,'Tailwheel and fork');
  wheel(rear,0,.20,-3.372,.20);
  for(const s of signs) {
    rod(rear,moss,[s*.24,1.563,-2.584],[s*.142,.534,-3.144],.077,.057);
    rod(rear,metal,[s*.143,.55,-3.128],[s*.106,.2,-3.37],.045,.053);
    rod(rear,charcoal,[s*.144,.62,-3.10],[s*.203,1.61,-3.43],.041,.054);
  }
  across(rear,gunmetal,.199,-3.375,-.174,.174,.056,.056,8);

  const boom=part(root,'Tapered tail boom');
  const stations=[
    [-5.529,.147,1.865,2.249],[-4.62,.193,1.75,2.236],
    [-3.48,.312,1.548,2.222],[-2.48,.411,1.305,2.169],[-1.92,.487,1.222,2.144]
  ];
  loft(boom,stations.map(fuselage),[shadow,forest,moss,olive,sage,olive,moss,forest],moss);
  function boomSection(z) {
    let j=1;
    while(stations[j][0]<z) j++;
    const a=stations[j-1], b=stations[j], u=(z-a[0])/(b[0]-a[0]);
    const [,w,l,h]=a.map((v,k)=>v+(b[k]-v)*u);
    return fuselage([z,w+.012,l-.013,h+.013]);
  }
  for(const [z,l,m] of [[-4.772,.12,ochre],[-4.542,.061,white],[-3.774,.047,forest],
    [-3.062,.053,forest],[-2.52,.062,forest]]) loft(boom,[boomSection(z),boomSection(z+l)],m);
  rod(boom,olive,[0,2.206,-2.132],[0,2.282,-5.013],.105,.061);
  // A long, raked fin with a bright tip and a tapered ventral kick plate.
  plate(boom,olive,0,.247,[[1.77,-5.52],[1.78,-4.895],[2.264,-4.771],[3.501,-5.492],
    [3.539,-5.913],[3.477,-5.995]],moss);
  plate(boom,ochre,0,.256,[[3.232,-5.923],[3.212,-5.318],[3.488,-5.488],
    [3.52,-5.908],[3.47,-5.975]],sage);
  plate(boom,moss,0,.154,[[1.23,-5.671],[1.24,-5.424],[1.847,-4.958],[2.073,-5.386]],forest);
  vert(boom,charcoal,0,-5.773,3.537,3.576,.064,.055,8);
  vert(boom,red,0,-5.773,3.574,3.642,.051,.04,8);
  for(const s of signs) {
    const a=s*.126;
    face(boom,forest,[[a,2.391,-5.58],[a,3.18,-5.799],[a,3.179,-5.563],[a,2.401,-5.283]],[s,0,0]);
    const stripe=s*.129;
    face(boom,white,[[stripe,2.92,-5.833],[stripe,2.931,-5.169],[stripe,3.06,-5.243],[stripe,3.049,-5.87]],[s,0,0]);
    const tab=(x,y,z,d,h)=>[[y,z-d*.62],[y+h,z-d*.49],[y+h,z+d*.28],[y+.024,z+d*.4]]
      .map(([yy,zz])=>[s*x,yy,zz]);
    loft(boom,[tab(.074,1.91,-3.978,.834,.15),tab(1.134,2.045,-4.198,.461,.107),
        tab(1.296,2.111,-4.26,.348,.092)],[forest,olive,sage,moss],moss);
    plate(boom,moss,s*1.26,.055,[[2.033,-4.498],[2.029,-4.194],[2.40,-4.256],
      [2.432,-4.422]],olive);
    rod(boom,white,[s*1.262,2.36,-4.443],[s*1.262,2.335,-4.244],.031,.031,5);
    // Discrete recognition marks on the sides of the boom.
    for(const [z,m] of [[-2.894,white],[-2.717,ochre]]) {
      const p=boomSection(z),q=boomSection(z+.088);
      const mark=(section,index)=>[s*Math.abs(section[index][0]),section[index][1],section[index][2]];
      const a=mark(p,2),b=mark(q,2),c=mark(q,3),d=mark(p,3);
      for(const v of [c,d]) {v[2]+=.086; v[0]+=s*.008;}
      face(boom,m,[a,b,c,d],[s,0,0]);
    }
  }
  // Tail rotor, exposed mounting flange and four swept, tip-marked blades.
  across(boom,forest,2.54,-5.368,-.198,.247,.242,.176,10);
  across(boom,gunmetal,2.54,-5.368,-.195,-.231,.184,.147,10);
  across(boom,olive,2.54,-5.368,-.23,-.282,.145,.094,10);
  across(boom,metal,2.54,-5.368,-.28,-.308,.063,.059,8);
  across(boom,metal,2.54,-5.368,.246,.319,.133,.123,10);
  const fan=part(root,'Tail rotor',.327,2.54,-5.368);
  across(fan,charcoal,0,0,-.05,.048,.17,.17,10);
  across(fan,metal,0,0,.047,.096,.136,.114,10);
  across(fan,ochre,0,0,.096,.121,.069,.055,8);
  for(let j=0;j<4;j++) {
    const blade=part(fan,'Tail blade '+(j+1));
    blade.rotation.x=j*tau/4;
    plate(blade,charcoal,0,.054,[[.098,-.057],[.192,-.104],[.732,-.12],[.98,-.057],
      [.978,.082],[.222,.089],[.111,.048]],gunmetal);
    plate(blade,ochre,0,.057,[[.861,-.087],[.955,-.063],[.955,.081],[.861,.082]]);
    plate(blade,white,0,.057,[[.759,-.111],[.804,-.098],[.804,.082],[.759,.082]]);
    across(blade,metal,.19,0,.025,.055,.044,.043,6);
  }

  const housing=part(root,'Chin gimbal mount');
  vert(housing,forest,0,3.601,1.022,1.289,.355,.398,12);
  vert(housing,gunmetal,0,3.601,1.00,1.096,.343,.362,12);
  const turntable=part(root,'Chin turntable',0,.819,3.601);
  vert(turntable,charcoal,0,0,.184,.247,.342,.351,12);
  const ball=part(turntable,'Optical cradle');
  for(const s of signs) {
    plate(turntable,moss,s*.337,.097,[[-.084,-.132],[-.155,-.051],[-.100,.101],
        [.229,.134],[.24,-.18]],forest);
    across(turntable,metal,0,0,s*.37,s*.4,.108,.092,10);
    across(turntable,charcoal,0,0,s*.4,s*.414,.064,.06,8);
  }
  const swivel=[
    [-.304,.179],[-.218,.268],[-.07,.335],[.116,.316],[.221,.253],[.293,.152]
  ].map(([y,r])=>Array.from({length:12},(_,i)=>[Math.sin(i*tau/12)*r,y,Math.cos(i*tau/12)*r]));
  loft(ball,swivel,charcoal,gunmetal);
  axial(ball,forest,0,-.033,.17,.313,.304,.261,10);
  axial(ball,gasket,0,-.033,.309,.34,.242,.228,10);
  axial(ball,metal,-.066,-.025,.335,.383,.141,.126,12);
  axial(ball,blue,-.066,-.025,.382,.403,.115,.102,12);
  axial(ball,optic,-.066,-.025,.403,.423,.095,.072,12);
  axial(ball,glare,-.091,.009,.419,.428,.029,.021,8);
  for(const j of [-1,1]) {
    axial(ball,gunmetal,.111,-.031+.081*j,.335,.379,.071,.066,8);
    axial(ball,j>0?red:sky,.111,-.031+.081*j,.379,.396,.049,.045,8);
  }

  const tower=part(root,'Transmission and swashplate',0,0,-.069);
  vert(tower,forest,0,0,2.505,2.945,.529,.403,10);
  vert(tower,moss,0,0,2.925,3.035,.417,.351,10);
  vert(tower,charcoal,0,0,3.033,3.091,.339,.336);
  vert(tower,metal,0,0,3.087,3.343,.183,.18);
  vert(tower,gunmetal,0,0,3.171,3.245,.357,.362);
  vert(tower,nickel,0,0,3.245,3.281,.335,.34);
  vert(tower,charcoal,0,0,3.274,3.465,.176,.178);
  for(const s of signs) for(const t of signs) {
    rod(tower,metal,[s*.31,2.748,t*.425],[s*.183,3.216,t*.201],.037,.031,6);
    rod(tower,moss,[s*.31,2.724,t*.439],[s*.258,2.987,t*.331],.062,.048,6);
  }
  // The blade profile has a thick nose, thin trailing edge, and swept outer tip.
  const rotor=part(root,'Main rotor',0,3.477,-.069);
  vert(rotor,gunmetal,0,0,-.08,.091,.352,.355,12);
  vert(rotor,metal,0,0,.087,.158,.264,.228,12);
  vert(rotor,forest,0,0,.145,.233,.296,.344,12);
  vert(rotor,olive,0,0,.233,.347,.344,.205,12,sage);
  vert(rotor,ochre,0,0,.346,.366,.096,.091,8);
  for(let j=0;j<4;j++) {
    const blade=part(rotor,'Main blade '+(j+1));
    blade.rotation.y=j*tau/4;
    across(blade,gunmetal,0,0,.235,.847,.148,.086,8);
    across(blade,nickel,0,0,.396,.501,.157,.152,10);
    across(blade,charcoal,0,0,.522,.663,.141,.123,10);
    for(const s of signs) {
      rod(blade,metal,[.20,-.204,s*.22],[.628,-.032,s*.098],.024,.031,6);
      rod(blade,charcoal,[.541,0,s*.081],[.814,.007,s*.11],.052,.04,6);
      vert(blade,metal,.791,s*.091,.039,.103,.046,.043,6);
    }
    vert(blade,charcoal,.321,0,.095,.169,.077,.073,8);
    vert(blade,nickel,.321,0,.169,.191,.05,.049,6);
    const profile=(x,y,z,w,h)=>[
      [x,y-h*.47,z-w*.52],[x,y+h*.21,z-w*.52],[x,y+h*.57,z-w*.33],
      [x,y+h*.30,z+w*.475],[x,y-h*.035,z+w*.54],[x,y-h*.56,z-w*.25]];
    const sections=[profile(.672,0,0,.217,.136),profile(.895,.008,.018,.32,.115),
      profile(1.042,.01,.022,.335,.089),profile(1.141,.01,.027,.339,.087),
      profile(3.776,-.027,.034,.324,.064),profile(4.475,-.061,.038,.311,.063),
      profile(4.581,-.069,.039,.305,.063),profile(4.705,-.085,.064,.302,.06),
      profile(4.949,-.12,.137,.292,.059),profile(5.043,-.155,.189,.239,.046)];
    const graphite=[gunmetal,gunmetal,charcoal,charcoal,shadow,gasket];
    const paintwork=[gunmetal,moss,ochre,graphite,graphite,white,graphite,ochre,charcoal];
    for(let k=0;k<sections.length-1;k++) seam(blade,sections[k],sections[k+1],paintwork[k]);
    face(blade,gunmetal,sections[0],[-1,0,0]);
    face(blade,metal,sections.at(-1),[1,0,0]);
  }
  // Bake local batches. Rotating groups keep their separate coordinate systems.
  for(const [component,batches] of parts) {
    for(const [material,{pos,uv}] of batches) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new T.Mesh(g,material);
      mesh.name=material===optic?'Daylight lens':component.name+' / '+material.name;
      component.add(mesh);
    }
  }
  setState(root,false);
  const centre=new T.Box3().setFromObject(root,true).getCenter(V());
  for(const p of root.children) {
    p.position.x-=centre.x;
    p.position.z-=centre.z;
  }
  root.updateMatrixWorld(true);
  return root;
}
