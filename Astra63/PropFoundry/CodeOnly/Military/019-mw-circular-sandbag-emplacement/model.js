import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.36, .96, 1];

export function createProp() {
  let seed = 190197;
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const vary = span => span * (2 * random() - 1);
  const pick = array => array[Math.floor(array.length * random())];
  const pi = Math.PI, { sin, cos } = Math;
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const root = new T.Group();
  root.name = 'Circular sandbag emplacement';
  function group(parent, name, x=0, y=0, z=0, angle=0) {
    const node = new T.Group();
    node.name = name;
    node.position.set(x,y,z);
    node.rotation.y = angle;
    parent.add(node);
    return node;
  }
  function paint(name, color, roughness=.84, metalness=0) {
    return new T.MeshStandardMaterial({ name, color, roughness, metalness });
  }
  function part(parent, name, geo, mat, x=0, y=0, z=0) {
    const node = new T.Mesh(geo,mat);
    node.name = name;
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  // Four bevel rings, with independent face normals and planar UV islands.
  function bevel(w,h,d,b) {
    const points = [], uv = [];
    function face(a,c,e,f) {
      const n = c.clone().sub(a).cross(e.clone().sub(a));
      const [x,y,z] = n.toArray().map(Math.abs);
      const axes = x>=y && x>=z ? ['z','y'] : y>z ? ['x','z'] : ['x','y'];
      for (const p of (f ? [a,c,e,a,e,f] : [a,c,e])) {
        points.push(p.x,p.y,p.z);
        uv.push(p[axes[0]]+.5, p[axes[1]]+.5);
      }
    }
    const rings = [-1,-.5,.5,1].map((t,i) => {
      const inset = i===0 || i===3 ? b*.72 : 0;
      const x = w/2-inset, z = d/2-inset;
      const y = Math.sign(t) * (h/2 - (inset ? 0 : b));
      const a = x - b + inset*.67, c = z - b + inset*.67;
      return [[-a,z],[a,z],[x,c],[x,-c],[a,-z],[-a,-z],[-x,-c],[-x,c]]
        .map(([xx,zz])=>v(xx,y,zz));
    });
    for(let j=0;j<8;j++) {
      const k=(j+1)%8;
      for (let i=0;i<3;i++) face(rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]);
      face(v(0,h/2,0),rings[3][j],rings[3][k]);
      face(v(0,-h/2,0),rings[0][k],rings[0][j]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  const box = (parent,name,m,x,y,z,w,h,d,b=0) =>
    part(parent,name,b ? bevel(w,h,d,b) : new T.BoxGeometry(w,h,d),m,x,y,z);
  function rod(parent,name,m,start,end,r,n=10,r2=r) {
    const vector = end.clone().sub(start);
    const mesh = part(parent,name,new T.CylinderGeometry(r2,r,vector.length(),n),m);
    mesh.position.lerpVectors(start,end,.5);
    mesh.quaternion.setFromUnitVectors(v(0,1,0),vector.normalize());
    return mesh;
  }
  function cable(parent,name,m,points,r,segments=12) {
    const path = new T.CatmullRomCurve3(points);
    return part(parent,name,new T.TubeGeometry(path,segments,r,6,false),m);
  }
  // Bake repeated details locally so the public model stays inexpensive to draw.
  function batch(node) {
    const byPaint = new Map();
    for (const child of node.children) {
      if (!child.isMesh) continue;
      if (!byPaint.has(child.material)) byPaint.set(child.material,[]);
      byPaint.get(child.material).push(child);
    }
    for (const [mat,children] of byPaint) {
      if (children.length<2) continue;
      const g = mergeGeometries(children.map(mesh=>{
        mesh.updateMatrix();
        const old = mesh.geometry;
        const geom = old.index ? old.toNonIndexed() : old;
        node.remove(mesh);
        return geom.applyMatrix4(mesh.matrix);
      }));
      part(node,node.name+' · '+mat.name,g,mat);
    }
  }

  const canvas = paint('Weathered sackcloth',0xffffff,.99);
  canvas.vertexColors = true;
  const olive = paint('Field green enamel',0x647052,.65,.09);
  const moss = paint('Deep olive drab',0x414b3c,.71,.13);
  const metal = paint('Blued hardware',0x303c42,.43,.56);
  const edge = paint('Worn edges',0x7e847e,.42,.66);
  const brass = paint('Tarnished brass',0xc79a56,.43,.52);
  const rubber = paint('Charcoal rubber',0x22282a,.81);
  const black = paint('Recesses',0x121c20);
  const webbing = paint('Ochre webbing',0xb79458);
  const ivory = paint('Cream paint',0xefe4c3);
  const orange = paint('Safety enamel',0xd05a2c,.58,.15);
  const darkWood = paint('Endgrain',0x654831);
  const timber = paint('Hickory',0xad7747);
  const wall = group(root,'Staggered parapet');
  const radius = 1.565, step = pi/7, rise=.213;
  const shades = [0xb19767,0xc0a374,0xb59a6e,0xc7ae7e,0xb29b73,0xb69f70,0xa68b5d];
  const drabs = [0x86835b,0x91916b,0x9c976b,0x7c805a];
  // Longitudinal sections of a stuffed sack. The selvedge stands proud of the
  // two halves; each end collapses into different folds under the next course.
  const body = [
    [-1,.74,.23],[-.922,.89,.62],[-.795,.963,.93],[-.61,.99,.98],
    [-.32,1,1],[-.06,.984,.985],[.23,1,1],[.54,.98,1],
    [.765,.955,.94],[.91,.85,.68],[1,.71,.22]
  ];
  const section = [
    [0,-1],[.68,-.93],[.9,-.68],[.966,-.28],[1.018,0],[.97,.19],[.895,.7],[.63,.94],
    [0,1],[-.61,.935],[-.885,.68],[-.965,.235],[-1.01,0],[-.964,-.26],[-.9,-.68],[-.66,-.945]
  ];
  function bag(course, row, number, a, arc, base) {
    const pos=[],col=[],uv=[],indices=[];
    const width=.244+vary(.017), height=.126+vary(.007);
    const seat=radius+vary(.026)-row*.005, rake=vary(.084);
    const wave = vary(.014), twist = vary(.2), tilt = vary(.014);
    const phi = vary(pi), side = random()>.5?1:-1;
    const tint = new T.Color(base).multiplyScalar(.69+.025*row+vary(.045));
    const cells = section.length, pitch = cells+1;
    for (let i=0;i<body.length;i++) {
      const [s,w,h]=body[i];
      const arcX = arc*.527*s;
      const pinch = .035*sin(phi+s*9) + .012*sin(21*s+2*phi);
      const drift = sin(phi+s*4)*.011;
      const pleat = (i===2||i===8) ? .125 : -.008;
      const fold = vary(.04);
      for(let j=0;j<=cells;j++){
        const k = j%cells;
        const [z,y] = section[k];
        const seam = k===4 || k===12;
        const pleated = (i<4 || i>6) && (k===6||k===10||k===15||k===2);
        const tension = pleated ? pleat : 0;
        const Z = z*w*width*(1+pinch-tension)+drift + s*rake*.36;
        const Y = y*h*height*(1+fold) + s*tilt + wave*cos(s*4+phi)
          + z*twist*s*.078 + (seam ? .009*sin(s*6+phi) : 0)
          + (1-h)*(.027*side+.012*cos(k*2+phi)) - tension*.08;
        const d=seat+Z;
        const angle=a+arcX*(1-.031*z*z)-rake*Z*.47
          +.005*cos(phi+3*s+k*pi*.25);
        pos.push(sin(angle)*d,Math.max(0,row*rise+.106+Y),cos(angle)*d);
        let value = 1 + y*.16 - (1-h)*.35 + (seam ? .13 : 0) - tension*1.3;
        if (k===3||k===13) value*=.68;
        const c=tint.clone().multiplyScalar(value);
        col.push(c.r,c.g,c.b);
        uv.push(.5+s*.5,j/cells);
        if(i && j) {
          const p=i*pitch+j;
          indices.push(p-1-pitch,p-1,p, p-1-pitch,p,p-pitch);
        }
      }
    }
    for (const end of [0,1]) {
      const offset=end*(body.length-1)*pitch;
      const mid=pos.length/3;
      const avg = v(0,0,0);
      for(let j=0;j<cells;j++) avg.add(v().fromArray(pos,(offset+j)*3));
      avg.multiplyScalar(1/cells);
      pos.push(...avg.toArray());
      col.push(...tint.clone().multiplyScalar(.66).toArray());
      uv.push(end ? .95 : .05,.5);
      for(let j=0;j<cells;j++) {
        indices.push(mid,offset+j+end,offset+j+1-end);
      }
    }
    // Cut fabric strips directly from the bag's triangulation so they follow
    // the wrinkles even at the bent corners, without a texture dependency.
    const pt=(i,k)=>v().fromArray(pos,(i*pitch+k)*3);
    function ribbon(low,high,offset,tone,reverse=false) {
      const first=pos.length/3;
      const shade=tint.clone().multiplyScalar(tone);
      for(let j=0;j<low.length;j++) {
        for(const p of [low[j],high[j]]) {
          pos.push(...p.clone().add(offset).toArray());
          col.push(...shade.toArray());
          uv.push(j/(low.length-1),p===low[j]?0:1);
        }
        const idx=first+j*2;
        if(j) {
          if(reverse) indices.push(idx-2,idx-1,idx+1,idx-2,idx+1,idx);
          else indices.push(idx-2,idx,idx+1,idx-2,idx+1,idx-1);
        }
      }
    }
    for (const k of [4,12]) {
      const face=k===4?1:-1;
      const lower=body.map((_,i)=>pt(i,k));
      const upper=body.map((_,i)=>pt(i,k).lerp(pt(i,k+1),.26));
      ribbon(lower,upper,v(sin(a),0,cos(a)).multiplyScalar(.002*face),.59);
    }
    if ((row===4 || number===1 || number===[12,11,10,9][row]) && (number+row)%4!==0) {
      const i=(number+row)%2 ? 2:7;
      function selvedge(t) {
        const p=[];
        for(let k=5;k<12;k++){
          p.push(pt(i,k).lerp(pt(i+1,k),t),pt(i,k).lerp(pt(i+1,k+1),t));
        }
        p.push(pt(i,12).lerp(pt(i+1,12),t));
        return p;
      }
      ribbon(selvedge(.18),selvedge(.43),v(0,.0016,0),.56,true);
      ribbon(selvedge(.55),selvedge(.65),v(0,.0016,0),.75,true);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);
    g.computeVertexNormals();
    part(course,'Sandbag '+number,g,canvas);
  }
  for (let row=0;row<5;row++) {
    const n=[12,11,10,9,6][row];
    const layer=group(wall,'Course '+(row+1));
    for(let j=0;j<n;j++) {
      const angle=pi+(j-(n-1)/2)*step+(row===4 ? .006 : 0);
      const green = (row===0 && j%3!==1) || (row===2 && j%5===2) || (row===3 && j===1);
      bag(layer,row,j+1,angle+vary(.008),step,pick(green?drabs:shades));
    }
    batch(layer);
  }

  const duckboard=group(root,'Split planked duckboard');
  const boards = [0xa3764d,0x926644,0x986944,0xb07e53,0x855b3c].map((c,i)=>paint('Weathered plank '+(i+1),c));
  const grain = paint('Wood fissures',0x775036);
  const scuff = paint('Scraped wood',0xc09568);
  const deck = .104;
  for(const [z,w] of [[-.76,2.37],[0,2.64],[.76,2.37],[1.52,1.09]]) {
    box(duckboard,'Cross sleeper',darkWood,0,.016,z,w,.032,.125,.009);
  }
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.193;
    const back=Math.sqrt(1.425**2 - (Math.abs(x)-.093)**2);
    const front=(Math.abs(x)<.58?1.784:back)+vary(.033);
    const z=(front-back)*.5;
    const b=pick(boards);
    box(duckboard,'Plank '+i,b,x,deck-.036,z,.187,.072,back+front,.009);
    for(const zz of [-.76,.76,1.52]) {
      if (zz>front-.05 || Math.abs(x)>1.18) continue;
      const nx=x+vary(.046);
      rod(duckboard,'Flush nail',metal,v(nx,deck-.004,zz),v(nx,deck+.002,zz),.011,6);
    }
    for(let j=0;j<4;j++) {
      const px=x+vary(.074), pz=z+vary((back+front)*.375);
      const l=.04+random()*.155;
      const g=new T.BufferGeometry();
      const y=deck+.0007;
      g.setAttribute('position',new T.Float32BufferAttribute([
        px,y,pz-l, px-.003,y,pz, px+vary(.008),y,pz+l, px+.004,y,pz
      ],3));
      g.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,.5,.5,1,1,.5],2));
      g.setIndex([0,1,3,1,2,3]); g.computeVertexNormals();
      part(duckboard,'Split grain',g,j===0?scuff:grain);
    }
  }
  batch(duckboard);

  // Reinforced transit case, with a receiver perched on the lid.
  const station=group(root,'Signal station',-.555,deck,-.661,.558);
  const trunk=group(station,'Strapped transit case');
  box(trunk,'Pressing',olive,0,.179,0,.754,.358,.475,.021);
  box(trunk,'Foot rail',moss,0,.026,0,.77,.052,.486,.012);
  box(trunk,'Lid gasket',rubber,0,.353,0,.758,.022,.477,.006);
  box(trunk,'Pressed lid',olive,0,.396,0,.774,.074,.489,.012);
  box(trunk,'Raised lid panel',moss,0,.431,0,.664,.02,.385,.006);
  for(const sign of [-1,1]){
    const x=.261*sign;
    box(trunk,'Batten',moss,x,.19,0,.068,.301,.494,.009);
    box(trunk,'Toggle keeper',metal,x,.345,.25,.072,.119,.02,.006);
    box(trunk,'Latch tongue',brass,x,.341,.263,.043,.076,.009);
    box(trunk,'Latch spring',edge,x,.314,.266,.045,.015,.013);
    box(trunk,'Handle recess',moss,.38*sign,.194,0,.02,.133,.24,.008);
    box(trunk,'Side grip',metal,.411*sign,.214,0,.028,.034,.187);
    for (const s of [-1,1]) {
      box(trunk,'Grip returns',metal,.399*sign,.216,.08*s,.035,.032,.027);
      box(trunk,'Reinforcing band',moss,.35*sign,.191,.237*s,.045,.303,.024);
    }
  }
  for(let i=0;i<3;i++) box(trunk,'Stamped rib',moss,0,.105+i*.064,.238,.338,.026,.017,.006);
  batch(trunk);
  const comms = group(station,'Portable field receiver',0,.441,-.01);
  const dial = paint('Receiver window',0x398190,.27,.22);
  const glow = paint('Signal indicators',0xf5b354,.34);
  glow.emissive.setHex(0xbc4714);
  box(comms,'Receiver case',olive,0,.185,0,.629,.362,.326,.025);
  box(comms,'Bakelite face',rubber,0,.181,.162,.575,.306,.034,.015);
  box(comms,'Control panel',moss,.012,.181,.179,.538,.274,.022,.009);
  for (const sign of [-1,1]) {
    box(comms,'Bumper',metal,sign*.272,.185,0,.046,.37,.341,.014);
    box(comms,'Guard bar',edge,sign*.276,.184,.226,.021,.248,.024,.006);
    for (const y of [.063,.3]) box(comms,'Guard socket',metal,.276*sign,y,.192,.029,.026,.087);
    box(comms,'Handle foot',metal,sign*.105,.397,-.018,.035,.08,.044);
  }
  box(comms,'Leather grip',rubber,0,.439,-.018,.246,.039,.05,.011);
  for (let j=0;j<6;j++) {
    box(comms,'Vented cover',moss,.17+j*.013,.367,-.024,.006,.004,.147);
  }
  box(comms,'Speaker well',black,-.127,.174,.191,.183,.2,.016,.007);
  for (let j=0;j<7;j++) box(comms,'Speaker louvre',olive,-.126,.09+.028*j,.202,.184,.011,.018);
  box(comms,'Tuner surround',metal,.105,.242,.198,.216,.094,.019,.007);
  box(comms,'Tuner glass',dial,.105,.242,.208,.191,.071,.01);
  for(let j=0;j<8;j++) box(comms,'Dial division',ivory,.03+.021*j,.25,.214,.007,.018+(j%3===0?.012:0),.003);
  box(comms,'Dial needle',glow,.087,.242,.216,.008,.068,.005);
  for (const x of [.06,.161]){
    rod(comms,'Tuning ring',brass,v(x,.125,.184),v(x,.125,.211),.043,12);
    rod(comms,'Knurled knob',rubber,v(x,.125,.21),v(x,.125,.24),.037,12,.031);
    box(comms,'Index mark',ivory,x-.006,.141,.241,.008,.028,.003).rotation.z=.36;
  }
  for(let i=0;i<2;i++) rod(comms,'Pilot lamp',i===0?glow:orange,v(.226,.098+i*.043,.187),v(.226,.098+i*.043,.2),.012,8);
  rod(comms,'Aerial socket',rubber,v(-.218,.355,-.059),v(-.218,.415,-.059),.032,10,.024);
  rod(comms,'Aerial ferrule',brass,v(-.218,.405,-.059),v(-.222,.462,-.06),.019,10);
  rod(comms,'Flexible aerial',metal,v(-.222,.462,-.06),v(-.28,1.15,-.088),.012,8,.0065);
  rod(comms,'Contrasting tip',orange,v(-.279,1.141,-.088),v(-.281,1.172,-.089),.011,8);
  box(comms,'Cradle',moss,.323,.213,.07,.053,.153,.098,.015);
  box(comms,'Hand microphone',rubber,.362,.203,.108,.075,.191,.114,.022);
  box(comms,'Transmit switch',orange,.401,.211,.113,.011,.065,.048);
  for(let j=0;j<4;j++) box(comms,'Microphone grille',edge,.362,.203+j*.019,.166,.044,.006,.006);
  cable(comms,'Microphone cord',rubber,[
    v(.36,.123,.104),v(.398,.033,.162),v(.383,-.103,.289),
    v(.266,-.133,.303),v(.21,-.051,.275),v(.224,.056,.201)
  ],.011,20);
  batch(comms);

  // A second, battered wooden chest works as a writing surface.
  const plotting=group(root,'Map station',.519,deck,-.658,-.54);
  const chest=group(plotting,'Strip-framed chest');
  box(chest,'Slatted chest',darkWood,0,.195,0,.735,.39,.484,.011);
  for(let i=0;i<3;i++) box(chest,'Slat',boards[2+i%2],0,.085+i*.107,.242,.684,.101,.02);
  for (const s of [-1,1]){
    box(chest,'Skid',moss,s*.272,.035,0,.068,.07,.514);
    box(chest,'Upright',timber,s*.328,.199,0,.083,.384,.526,.008);
    box(chest,'End batten',timber,s*.366,.205,0,.035,.088,.414);
    for(const k of [-1,1]) {
      box(chest,'Pivot plate',metal,s*.389,.205,.111*k,.016,.066,.049,.005);
      rod(chest,'Hinge cap',brass,v(s*.395,.223,.111*k),v(s*.4,.223,.111*k),.009,7);
      rod(chest,'Pull handle lug',edge,v(s*.395,.197,.111*k),v(s*.429,.143,.102*k),.01,7);
    }
    rod(chest,'Chest pull',metal,v(s*.429,.143,-.114),v(s*.429,.143,.114),.016,8);
    for (const y of [.093,.329]) {
      rod(chest,'Nail',metal,v(.328*s,y,.259),v(.328*s,y,.267),.012,7);
    }
  }
  for (let i=0;i<4;i++) box(chest,'Lid plank',boards[1+(i%3)],0,.409,.134*(i-1.5),.766,.046,.13,.007);
  for(const s of [-1,1]) {
    box(chest,'Edge iron',metal,s*.308,.417,0,.054,.045,.552,.007);
    box(chest,'Iron tongue',metal,s*.308,.369,.266,.054,.061,.014);
  }
  box(chest,'Catch',metal,0,.356,.265,.113,.113,.031,.007);
  box(chest,'Catch clasp',brass,0,.36,.281,.071,.071,.021,.006);
  batch(chest);
  const map = group(plotting,'Three-fold map',0,.436,.003,.116);
  const paper = paint('Waxed chart',0xcdb990);
  const sea = paint('Map ink',0x628a91);
  const contour = paint('Topography',0x9da26e);
  for(let j=0;j<3;j++) {
    const fold = group(map,'Crease '+j,(j-1)*.17,.003,0);
    fold.rotation.z = (j%2 ? 1 : -1)*.052;
    box(fold,'Chart section',paper,0,0,0,.17,.006,.36);
    for(let k=0;k<3;k++) {
      const patch = box(fold,'Forest shading',contour,vary(.034),.0039,.106*(k-1),.054+random()*.031,.0015,.069);
      patch.rotation.y=vary(.38);
    }
    const a=[-.08,-.022,-.09,.08][j], b=[-.022,-.09,.08][j];
    box(fold,'River',sea,0,.0055,(a+b)/2,Math.hypot(.17,b-a),.0015,.022).rotation.y=-Math.atan2(b-a,.17);
    if (j!==2) {
      const px=vary(.045), pz=.11+vary(.018);
      for(const s of [-1,1]) box(fold,'Pencil mark',orange,px,.0068+s*.0003,pz,.05,.001,.009).rotation.y=.78*s;
    }
    batch(fold);
  }
  const compass = group(map,'Pocket compass',.167,.009,.083,-.58);
  rod(compass,'Compass rim',brass,v(0,0,0),v(0,.028,0),.062,16);
  rod(compass,'Compass face',black,v(0,.028,0),v(0,.031,0),.052,16);
  for(const s of [-1,1]) box(compass,'Magnetized needle',s<0?orange:ivory,0,.032,s*.021,.016,.003,.042);
  rod(map,'Grease pencil',orange,v(-.196,.013,.148),v(.016,.012,.122),.008,6);
  rod(map,'Pencil tip',timber,v(.016,.012,.122),v(.043,.012,.119),.008,6,.001);

  const roll=group(root,'Bedroll',-.966,deck+.172,.184,-1.357);
  const textile=paint('Moss canvas',0x506866);
  const hem=paint('Folded canvas',0x2d4343);
  const hide=paint('Russet straps',0x885231);
  const along=(x,r=0)=>v(x,r,0);
  rod(roll,'Wrapped blanket',textile,along(-.301),along(.301),.162,16);
  for(const s of [-1,1]) {
    rod(roll,'Rolled hem',textile,along(.296*s),along(.324*s),.162,16,.141);
    rod(roll,'Roll end',hem,along(.321*s),along(.326*s),.137,16);
    const spiral = [];
    for(let j=0;j<=29;j++) {
      const ang=j*.427,r=.016+.00394*j;
      spiral.push(v(.327*s,r*cos(ang),r*sin(ang)));
    }
    cable(roll,'Coiled cloth',textile,spiral,.015,32);
    rod(roll,'Leather strap',hide,along(.197*s-.031),along(.197*s+.031),.172,16);
    rod(roll,'Webbing',webbing,along(.197*s-.022),along(.197*s+.022),.173,16);
    box(roll,'Buckle',brass,.197*s,.171,0,.071,.018,.066,.005);
    box(roll,'Buckle insert',hide,.197*s,.18,0,.045,.004,.041);
  }
  cable(roll,'Carrying strap',hide,[v(-.19,.172,0),v(-.166,.218,0),v(0,.238,0),v(.166,.218,0),v(.19,.172,0)],.016,12);
  batch(roll);

  const lamp=group(root,'Portable safety lamp',.815,deck,.130,.25);
  const amber=paint('Amber diffuser',0xffbd4d,.34,.05);
  amber.emissive.setHex(0xca6d18);
  const at=y=>v(0,y,0);
  rod(lamp,'Foot',rubber,at(0),at(.033),.128,12);
  rod(lamp,'Battery',orange,at(.033),at(.117),.124,12,.113);
  rod(lamp,'Lamp cup',metal,at(.115),at(.139),.115,12,.103);
  rod(lamp,'Lens',amber,at(.137),at(.292),.089,12,.081);
  rod(lamp,'Shade',orange,at(.288),at(.342),.127,12,.082);
  rod(lamp,'Switch',rubber,at(.341),at(.369),.05,12);
  for(let j=0;j<5;j++){
    const a=2*pi*j/5;
    rod(lamp,'Lamp guard',metal,v(.1*cos(a),.123,.1*sin(a)),v(.099*cos(a),.299,.099*sin(a)),.007,6);
  }
  cable(lamp,'Wire handle',metal,[v(-.109,.293,0),v(-.124,.418,0),v(-.063,.476,0),v(.064,.476,0),v(.124,.418,0),v(.109,.293,0)],.008);
  batch(lamp);

  // A short spade rests against the back wall, blade down.
  const rear=group(root,'Field spade',-.59,0,-1.918,pi+.298);
  const spade=group(rear,'Raked shaft',0,.002616,0);
  spade.rotation.x=-.203;
  spade.rotation.z=-.085;
  const steel=paint('Worn shovel blade',0x4b5960,.51,.57);
  const shape=new T.Shape();
  shape.moveTo(-.122,.3);
  shape.lineTo(-.127,.11);shape.lineTo(-.102,.059);shape.lineTo(-.035,.011);
  shape.lineTo(.035,.011); shape.lineTo(.102,.059); shape.lineTo(.127,.11);
  shape.lineTo(.122,.3);shape.lineTo(.051,.3);shape.lineTo(.029,.271);
  shape.lineTo(-.029,.271);shape.lineTo(-.051,.3);shape.closePath();
  const blade = new T.ExtrudeGeometry(shape,{depth:.016,bevelThickness:.004,bevelSize:.008,bevelSegments:1});
  part(spade,'Spade blade',blade,steel,0,0,-.012);
  for (const s of [-1,1]) {
    rod(spade,'Reinforcing ridge',edge,v(.065*s,.103,.011),v(.065*s,.278,.011),.004,6,.009);
    rod(spade,'Foot tread',rubber,v(.046*s,.302,0),v(.127*s,.302,0),.015,8);
  }
  rod(spade,'Blade collar',metal,at(.107),at(.391),.011,10,.033);
  rod(spade,'Ash handle',timber,at(.382),at(.86),.027,10,.023);
  rod(spade,'Ferrule',brass,at(.39),at(.437),.029,10);
  rod(spade,'Rubber sleeve',rubber,at(.688),at(.816),.028,10);
  rod(spade,'Grip',orange,at(.814),at(.877),.031,10);
  for (const s of [-1,1]) {
    rod(spade,'Handle fork',orange,at(.858),v(.081*s,.969,0),.017,8);
  }
  rod(spade,'D-grip',rubber,v(-.093,.969,0),v(.093,.969,0),.025,10);
  batch(spade);

  return root;
}
