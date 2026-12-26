import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.53, .34, 1];

export function createProp() {
  const facade = new T.Group();
  facade.name = 'Apartment  •  breached end bay';
  const v = xyz => new T.Vector3(...xyz);
  let seed = 490724;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const choose = list => list[Math.floor(list.length * rand())];

  // Bake repeated details into flat, material-sorted batches per architectural element.
  const batches = new Map();
  const mat = (name, color, roughness=.88, metalness=.02) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const lime = mat('Sun-aged limewash', 0xdec798), ivory = mat('Chalk', 0xf0e1be);
  const ochre = mat('Ochre stucco', 0xc69963), sand = mat('Spalled stucco', 0xb29a78);
  const celadon = mat('Petrol blue paint', 0x517879), worn = mat('Faded paint', 0x7b9790);
  const concrete = mat('Cast stone', 0x979386), edge = mat('Sunlit edging', 0xc4baa4);
  const mix = mat('Fractured concrete', 0x777469), ash = mat('Soot', 0x57524a);
  const fissure = mat('Occlusion', 0x3f3935);
  const bricks = [mat('Clay',0xaf6345),mat('Firebrick',0x8f4d3b),mat('Brick dust',0xc67b55)];
  const iron = mat('Charcoal iron', 0x2d3738,.6,.51), rail = mat('Enamel',0x365356,.54,.41);
  const copper = mat('Rust',0x934b29,.67,.31), steel = mat('Galvanized steel',0x829496,.49,.5);
  const bone = mat('Painted trim',0xe4dcc1,.62,.17), dark = mat('Recess',0x1f2b32);
  const pane = mat('Smoked glass',0x305a6c,.23,.39), pane2 = mat('Blue glass',0x426f80,.2,.35);
  const glint = mat('Sky',0x80b4bb,.26,.34), crack = mat('Splintered glass',0xb6dcdb,.36,.29);
  const red = mat('Vermilion cloth',0xc64a31), redLight=mat('Sunlit fold',0xe06443);
  const redDark = mat('Shaded fold',0x98382b), gold = mat('Ochre thread',0xf2b253);
  let section;
  function part(name){ section = name; }
  function tri(m,a,b,c) {
    const key = section + ' — ' + m.name;
    if (!batches.has(key)) batches.set(key, {m, xyz:[]});
    batches.get(key).xyz.push(...a,...b,...c);
  }
  function quad(m,a,b,c,d){ tri(m,a,b,c); tri(m,a,c,d); }
  function add(m, g) {
    const p=g.attributes.position, idx=g.index;
    const point=i=>{ const j=idx?idx.getX(i):i;return [p.getX(j),p.getY(j),p.getZ(j)]; };
    const count=idx?idx.count:p.count;
    for(let i=0;i<count;i+=3) tri(m,point(i),point(i+1),point(i+2));
    g.dispose();
  }
  function box(m,x,y,z,w,h,d,r=0,rot=0) {
    const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
    add(m,geo.rotateZ(rot).translate(x,y,z));
  }
  function rod(m,a,b,r,n=8) {
    const axis=v(b).sub(v(a)), len=axis.length();
    const center=v(a).lerp(v(b),.5);
    const geo=new T.CylinderGeometry(r,r,len,n);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(v([0,1,0]),axis.normalize()));
    add(m,geo.translate(...center.toArray()));
  }
  function line(m,points,r,n=8) {
    for(let i=1;i<points.length;i++){
      const a=v(points[i-1]), b=v(points[i]), u=b.clone().sub(a).normalize();
      if(i>1) a.addScaledVector(u,-r*.33);
      if(i<points.length-1) b.addScaledVector(u,r*.33);
      rod(m,a.toArray(),b.toArray(),r,n);
    }
  }
  function wire(m,points,r=.014) {
    add(m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v)),points.length*3,r,6,false));
  }
  function panel(m, points, z0,z1, holes=[]) {
    const vec=xy=>new T.Vector2(...xy);
    const shape=new T.Shape(points.map(vec));
    for(const hole of holes) shape.holes.push(new T.Path(hole.map(vec)));
    const geo=new T.ExtrudeGeometry(shape,{depth:Math.abs(z1-z0),bevelEnabled:false});
    add(m,geo.translate(0,0,Math.min(z0,z1)));
  }
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  function mark(m,points,z,thick=.004) {
    panel(m,points,z-Math.sign(z)*.002,z+Math.sign(z)*thick);
  }
  function split(m,points,z,width=.016) {
    // Tapered branching fracture that remains readable on the thumbnail.
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1],[X,Y]=points[i],len=Math.hypot(X-x,Y-y);
      const nx=(Y-y)/len*width, ny=(x-X)/len*width, end=i===points.length-1?.035:.75;
      mark(m,[[x-nx,y-ny],[x+nx,y+ny],[X+nx*end,Y+ny*end],[X-nx*end,Y-ny*end]],z+i*.00012,.0028);
      width*=.75;
    }
  }

  // Floors have pitched fractures on the edges and a distinct wearing layer.
  function slab(points,bottom,top) {
    const pts=points.map(p=>new T.Vector2(...p));
    const face=(y)=>points.map(([x,z])=>[x,y,z]);
    const low=face(bottom), high=face(top);
    const lip=high.map(([x,y,z])=>[x,y-.033,z]);
    const mid=low.map(([x,y,z])=>[x+rand()*.07-.035,y+.055+rand()*.055,z+rand()*.08-.045]);
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[])) {
      tri(edge,high[c],high[b],high[a]); tri(mix,low[a],low[b],low[c]);
    }
    for(let i=0;i<points.length;i++) {
      const j=(i+1)%points.length;
      quad(choose([mix,concrete,ash]),low[i],low[j],mid[j],mid[i]);
      tri(choose([mix,concrete,concrete]),mid[i],mid[j],lip[j]);
      tri(concrete,mid[i],lip[j],lip[i]);
      quad(edge,lip[i],lip[j],high[j],high[i]);
    }
  }
  part('Sheared structural slabs');
  slab([[-2.51,.27],[-2.12,.41],[-1.62,.4],[-1.52,.29],[-1.37,.41],[.47,.42],[.61,.31],
    [.79,.42],[1.93,.42],[2.08,.28],[2.34,.3],[2.55,.16],[2.45,-.11],[2.55,-.41],
    [2.33,-.57],[2.41,-.82],[1.98,-.97],[1.61,-.82],[1.11,-1.13],[.92,-.96],[.79,-1.14],
    [-.74,-1.14],[-1.06,-.95],[-1.48,-1.08],[-1.73,-.89],[-1.82,-.98],[-2.1,-.8],
    [-2.42,-.91],[-2.31,-.56],[-2.53,-.34]],0,.18);
  slab([[-2.61,.2],[-2.47,.37],[-1.83,.37],[-1.83,1.32],[-1.72,1.44],[-1.04,1.44],
    [-.92,1.35],[-.69,1.44],[.22,1.44],[.37,1.26],[.53,1.36],[.62,1.2],[.94,1.22],
    [1.05,1.04],[1.32,1.1],[1.29,.86],[1.51,.81],[1.45,.63],[1.66,.56],[1.59,.37],
    [2.18,.37],[2.39,.29],[2.59,.33],[2.49,.03],[2.56,-.19],[2.39,-.43],[2.48,-.58],
    [2.13,-.81],[1.82,-.71],[1.58,-.88],[1.42,-.78],[1.03,-1.03],[.67,-.91],
    [.22,-1.13],[-.1,-.96],[-.33,-1.08],[-1.48,-1.08],[-1.72,-.88],
    [-2.03,-.97],[-2.18,-.78],[-2.52,-.8],[-2.43,-.51],[-2.62,-.42]],2.63,2.86);
  slab([[-2.65,.18],[-2.46,.37],[-1.28,.37],[-1.13,.22],[-.93,.31],[-.64,.07],
    [-.76,-.13],[-.48,-.34],[-.71,-.45],[-.69,-.7],[-1.12,-.71],[-1.3,-.92],
    [-1.69,-.83],[-1.91,-.96],[-2.1,-.72],[-2.35,-.78],[-2.52,-.49],[-2.6,-.18]],5.37,5.59);
  // Painted bands stop at the broken concrete.
  for(const [x,y,z,len] of [[-1.294,2.741,1.444,1.05],[-.24,2.741,1.444,.91],[-1.87,5.47,.374,1.18],
    [-2.14,2.74,.373,.62],[1.891,2.74,.374,.56]]) {
    box(bone,x,y,z,len,.138,.033);
    box(celadon,x,y-.052,z+.016,len,.034,.013);
  }
  for(const [a,b] of [[-.58,.33],[.72,1.78],[-1.37,-.71]]) {
    box(edge,(a+b)/2,.094,.418,b-a,.103,.029);
  }

  part('Exposed reinforcing bars');
  for (const [x,y,z,dx,dy,dz] of [
    [-.96,5.46,.16,.74,.07,.09],[-.8,5.43,-.09,.88,-.1,-.09],[-.81,5.51,-.41,.92,.18,.01],
    [2.29,2.74,.14,.64,-.18,.08],[2.34,2.78,-.28,.49,.095,-.11],
    [2.16,.096,-.38,.52,.08,-.21],[2.25,.093,.1,.45,-.071,.03],
    [.58,2.72,1.31,.65,-.36,.07],[.89,2.76,1.1,.84,-.12,.08],
    [1.21,2.72,.88,.65,.08,.11],[.99,2.71,.92,.12,-.26,.62],
    [1.35,2.76,.62,.08,-.19,.72],[.71,2.76,1.06,.07,-.11,.52],
    [-1.54,5.44,.1,.09,.52,.07],[-1.98,5.46,-.2,-.23,.31,.09],
    [.96,2.76,-.84,.11,-.12,-.62],[-.17,2.73,-.86,-.02,-.38,-.47],
    [-1.82,2.73,-.68,-.24,-.06,-.6]]) {
    line(choose([iron,copper,copper]),[[x,y,z],[x+dx*.6,y+dy*.19,z+dz*.48],[x+dx,y+dy,z+dz]],.018,7);
  }
  wire(iron,[[1.32,2.68,1.01],[1.71,2.59,1.02],[1.68,2.47,1.29],[1.11,2.61,1.31]],.013);
  wire(iron,[[-1.5,5.78,.155],[-1.31,5.74,-.17],[-2.23,5.61,-.28],[-1.95,5.71,.19],[-1.49,5.78,.155]],.012);
  part('Masonry and exposed bond');
  const hole=rect(-.1,.77,1.77,2.23);
  const lower=[[-2.45,.18],[2.34,.18],[2.49,.38],[2.37,.57],[2.52,.72],[2.45,.93],
    [2.31,.95],[2.34,1.13],[2.12,1.14],[2.16,1.36],[1.97,1.59],[2.17,1.65],[2.26,1.89],
    [2.53,1.99],[2.43,2.21],[2.52,2.36],[2.48,2.63],[-2.51,2.63],[-2.48,2.1],
    [-2.33,1.98],[-2.4,1.79],[-2.27,1.72],[-2.39,1.49],[-2.32,1.19],[-2.49,1.1],[-2.41,.77],[-2.5,.67]];
  const lowerSkin=[[-2.28,.18],[2.25,.18],[2.38,.43],[2.19,.59],[2.27,.71],[2.02,.82],
    [2.11,1.02],[1.94,1.1],[1.91,1.35],[1.83,1.53],[1.97,1.78],[2.03,2.04],
    [2.27,2.19],[2.16,2.29],[2.36,2.44],[2.26,2.63],[-2.42,2.63],[-2.42,2.19],[-2.24,2.02],
    [-2.26,1.84],[-2.13,1.52],[-2.21,1.36],[-2.18,.94],[-2.36,.78]];
  const aperture=[[-1.54,2.86],[-1.54,4.98],[.71,4.98],[.71,3.55],[-.54,3.55],[-.54,2.86]];
  const upper=[[-2.5,2.86],...aperture,[2.31,2.86],[2.28,3.02],[2.05,3.02],[2.01,3.19],[1.79,3.21],
    [1.88,3.39],[1.6,3.43],[1.67,3.63],[1.38,3.64],[1.4,3.81],[1.21,3.88],[1.29,4.1],
    [1.16,4.23],[1.45,4.4],[1.42,4.58],[1.13,4.63],[1.16,4.87],[.97,4.89],[1.04,5.14],
    [.74,5.1],[.59,5.21],[.31,5.14],[.13,5.26],[-.11,5.2],[-.39,5.33],[-.93,5.37],
    [-2.46,5.37],[-2.45,5.15],[-2.56,4.93],[-2.4,4.65],[-2.49,4.44],[-2.48,4.16],[-2.32,4.01],
    [-2.38,3.83],[-2.24,3.68],[-2.41,3.51],[-2.37,3.17]];
  const upperSkin=[[-2.42,2.86],...aperture,[1.94,2.86],[1.74,3.09],[1.35,3.18],[1.42,3.38],
    [1.17,3.53],[1.16,3.71],[.93,3.82],[1,4.04],[.89,4.22],[1.1,4.49],[.96,4.58],[1,4.72],
    [.83,4.72],[.81,5.04],[.32,5.04],[.07,5.15],[-.22,5.09],[-.42,5.22],[-.9,5.23],
    [-1.1,5.37],[-2.38,5.37],[-2.33,5.15],[-2.47,4.91],[-2.29,4.6],[-2.38,4.49],
    [-2.33,4.28],[-2.2,4.04],[-2.26,3.95],[-2.13,3.6],[-2.33,3.36]];
  panel(mix,lower,-.141,.141,[hole]);
  panel(mix,upper,-.141,.141);
  for(const s of [1,-1]) {
    panel(s>0?lime:worn,lowerSkin,s*.139,s*.18,[hole]);
    panel(s>0?ochre:lime,upperSkin,s*.139,s*.18);
    panel(s>0?celadon:rail,[[-2.29,.18],[2.26,.18],[2.34,.39],[2.23,.51],[2.01,.51],[1.89,.63],
      [1.15,.63],[1.08,.55],[.87,.63],[-.63,.63],[-.91,.57],[-1.06,.63],[-2.32,.63]],s*.177,s*.19);
    box(edge,0,.218,s*.19,4.55,.076,.04);
    box(bone,-.04,.662,s*.186,4.34,.032,.025);
    for(const [x,y,w] of [[2.37,.42,.23],[2.18,.63,.39],[2.22,.83,.32],[2.12,1.03,.36],[2.03,1.23,.23],
      [2.07,1.75,.2],[2.21,1.96,.3],[2.31,2.16,.27],[2.32,2.36,.38],[2.34,2.55,.25],[-2.35,1.01,.27],
      [-2.27,1.41,.25],[-2.25,1.61,.32],[-2.32,1.81,.25],[-2.29,2.01,.26],
      [1.71,2.94,.35],[2.08,2.94,.35],[1.8,3.12,.38],[1.39,3.12,.4],[1.65,3.3,.34],[1.42,3.5,.38],
      [1.15,3.69,.42],[1.1,3.88,.24],[1.11,4.06,.27],[1.01,4.24,.28],[1.24,4.43,.34],[1.03,4.62,.23],
      [.96,4.81,.3],[.83,5,.27],[.54,5.1,.28],[-.53,5.24,.38],[-2.24,3.58,.27],[-2.26,3.96,.22],[-2.35,4.15,.24]]) {
      const l=x-w/2,r=x+w/2;
      panel(choose(bricks),[[l,y-.077],[r-.036,y-.082],[r,y-.045],[r-.006,y+.064],[l+.036,y+.078],[l,y+.04]],s*.125,s*(.163+rand()*.012));
    }
  }
  for (const [x,y,w] of [[2.31,.74,.35],[2.41,2.03,.25],[2.14,2.94,.35],[1.84,3.12,.37],[1.74,3.32,.25],
    [1.56,3.53,.24],[1.30,4.47,.35],[1.05,4.81,.23],[-2.36,1.02,.31],[-2.34,4.43,.37]])
    box(choose(bricks),x,y,0,w,.162,.296,.016,(rand()-.5)*.13);
  part('Flaking paint and plaster cracks');
  for (const s of [-1,1]){
    split(ash,[[-.09,2.23],[-.34,2.34],[-.49,2.32],[-.71,2.49],[-.98,2.53]],s*.181);
    split(ash,[[-.1,.78],[-.41,.9],[-.55,.84],[-.68,.95],[-.81,.88]],s*.181);
    split(ash,[[1.8,2.23],[1.58,2.47],[1.42,2.43],[1.19,2.62]],s*.181);
    split(ash,[[-1.54,4.18],[-1.7,4.35],[-1.75,4.57],[-2.07,4.72],[-2.1,4.99],[-2.32,5.17]],s*.181,.021);
    split(ash,[[-1.76,4.55],[-1.91,4.4],[-2.14,4.43]],s*.181,.011);
    split(ash,[[1.19,3.51],[.85,3.29],[.59,3.38],[.44,3.18],[.11,3.09]],s*.181);
    split(ash,[[-2.23,1.49],[-2.03,1.29],[-1.81,1.34],[-1.69,1.06],[-1.36,.96]],s*.181);
    mark(sand,[[-1.52,2.63],[-1.44,2.42],[-1.36,2.46],[-1.2,2.31],[-1.16,2.53],[-.87,2.63]],s*.181);
    for(const [x,y,r] of [[-.67,2.02,.051],[-.54,1.94,.093],[-.41,1.76,.036],[-1.86,3.57,.089],[-1.77,3.71,.037],
      [-2.15,3.76,.052],[-.28,2.34,.04],[-1.2,.82,.087],[.25,3.32,.082],[.13,3.25,.032]]) {
      const rim=Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4,R=(.85+rand()*.54)*r;
        return [x+Math.cos(a)*R,y+Math.sin(a)*R];
      });
      mark(sand,rim,s*.181,.005);
      mark(ash,rim.map(([X,Y])=>[x+(X-x)*.6,y+(Y-y)*.56]),s*.186,.004);
      rod(fissure,[x,y,s*.188],[x,y,s*.193],r*.29,6);
    }
  }

  part('Window reveals and door jamb');
  function frame(x,y,X,Y,z,s,m) {
    for(const p of [x+s/2,X-s/2]) box(m,p,(y+Y)/2,z,s,Y-y,.146,.009);
    for(const p of [y+s/2,Y-s/2]) box(m,(x+X)/2,p,z,X-x-2*s,s,.143);
  }
  frame(-.1,.77,1.77,2.23,.031,.087,bone);
  frame(-1.54,2.86,-.54,4.98,.031,.085,bone);
  frame(-.54,3.55,.71,4.98,.031,.082,bone);
  for(const [x,y,w] of [[.835,.759,2.04],[.085,3.54,1.39]]) {
    box(edge,x,y,.187,w,.111,.244,.018);
    box(ivory,x,y+.043,.22,w+.057,.055,.252,.012);
    box(bone,x,y,-.173,w,.074,.146);
  }
  box(edge,.83,2.304,.185,2.128,.154,.129,.016);
  box(bone,.83,2.361,.22,2.15,.049,.152);
  box(bone,-.47,5.025,.169,2.29,.084,.125,.013,-.019);
  box(rail,.84,1.506,.025,.071,1.29,.139);
  box(bone,.835,1.918,.059,1.715,.062,.132);
  box(rail,.085,4.266,.029,.067,1.27,.138);
  box(rail,-1.04,4.586,.07,.85,.059,.112);
  box(rail,-1.04,3.55,.07,.85,.066,.112);
  box(celadon,-1.04,3.221,.035,.85,.587,.078);
  box(rail,-1.04,3.223,.079,.71,.47,.034);
  box(steel,-.575,3.837,.118,.068,.191,.05);
  rod(iron,[-.575,3.884,.134],[-.575,3.884,.216],.023);
  rod(iron,[-.575,3.884,.216],[-.724,3.884,.216],.02);

  part('Fractured blue glazing');
  const glazing = (m,pts)=>panel(m,pts,.016,.042);
  glazing(pane,rect(-1.465,3.575,-.617,4.56));
  glazing(pane2,rect(-1.465,4.605,-.617,4.91));
  glazing(pane2,rect(-.47,3.623,.061,4.905));
  glazing(pane,[[.105,3.62],[.639,3.62],[.639,4.22],[.53,4.02],[.48,4.14],[.395,3.85],[.309,3.99],[.249,3.93],[.105,4.47]]);
  glazing(pane,[[.106,4.91],[.639,4.91],[.639,4.47],[.51,4.71],[.405,4.48],[.26,4.731],[.106,4.65]]);
  glazing(pane,rect(-.017,1.939,1.687,2.151));
  glazing(pane2,rect(-.02,.853,.819,1.895));
  glazing(pane,[[.858,.85],[1.69,.85],[1.69,1.893],[1.441,1.894],[1.547,1.668],[1.412,1.597],
    [1.516,1.534],[1.322,1.391],[1.12,1.25],[1.281,1.207],[1.041,1.104],[.955,1.348],[.858,1.226]]);
  glazing(pane,[[.86,1.896],[1.323,1.896],[1.198,1.675],[1.003,1.747],[.91,1.513],[.86,1.563]]);
  for(const [x,y,X,Y] of [[-.018,.853,.815,1.888],[-1.46,3.58,-.625,4.555],[-.468,3.626,.058,4.897]]) {
    const w=X-x,h=Y-y;
    for(const s of [1,-1]) {
      const z=s>0?.042:.016;
      panel(glint,[[x,y+h*.25],[x,y+h*.46],[x+w*.59,Y],[x+w*.845,Y]],z,z+.002*s);
      panel(glint,[[x,y+h*.135],[x,y+h*.192],[x+w*.91,Y],[x+w*.973,Y]],z,z+.002*s);
    }
  }
  for(const p of [[[1.326,1.391],[1.365,1.22],[1.58,1.09],[1.64,.882]],[[1.36,1.22],[1.558,1.285],[1.68,1.195]],
    [[.392,3.86],[.37,3.732],[.16,3.641]],[[-.28,4.17],[-.18,4.31],[.044,4.39]],[[-.28,4.17],[-.42,4.21],[-.464,4.33]],
    [[-.28,4.17],[-.33,3.959],[-.14,3.692]],[[-.28,4.17],[-.126,4.092],[-.05,3.947]]]) split(crack,p,.0423,.009);
  rod(dark,[-.28,4.17,.041],[-.28,4.17,.052],.044,6);
  part('Battered balcony');
  const front=1.349;
  // The left corner is still square, the opposite rail has folded down and out.
  for (const x of [-1.731,-.791,.105]) {
    box(iron,x,2.89,front,.126,.073,.126,.009);
    box(rail,x,3.329,front,.059,.937,.059,.009);
    box(steel,x,3.677,front,.065,.047,.065);
  }
  for(let i=0;i<12;i++){
    const x=-1.731+i*.156;
    if(i%6!==0) box(rail,x,3.348,front,.026,.78,.03);
  }
  for(const y of [2.966,3.659,3.795]) {
    const r=y>3.7?.036:.023;
    rod(rail,[-1.731,y,.182],[-1.731,y,front],r);
    line(y>3.7?iron:rail,[[-1.75,y,front],[.115,y,front],[.436,y-.063,1.456],[.77,y-.464,1.673]],r);
    line(rail,[[y>3.6?1.075:1.447,y,.159],[1.48,y-.044,.589],[1.59,y-.174,.894],[1.62,y-.436,1.214],[1.41,y-.476,1.38]],r);
  }
  for(let i=0;i<6;i++) box(rail,-1.731,3.35,.345+i*.169,.027,.776,.029);
  for(const [x,y,z] of [[.28,2.932,1.406],[.418,2.908,1.449],[.574,2.719,1.54],[.726,2.547,1.645],
    [1.54,2.839,.755],[1.589,2.798,.89],[1.621,2.536,1.21]]) {
    rod(rail,[x,y,z],[x,y+.825,z],.018,6);
  }
  box(iron,1.477,2.888,.567,.117,.068,.111);
  rod(iron,[1.477,2.86,.567],[1.477,3.755,.567],.037);
  wire(dark,[[-.69,2.708,1.425],[-.55,2.35,1.352],[.13,2.2,1.333],[.44,2.37,1.345],[.62,2.57,1.366],[.585,2.704,1.191]],.013);
  wire(iron,[[1.48,2.696,.71],[1.83,2.38,.77],[1.76,1.78,.635],[1.94,1.57,.529]],.017);
  part('Torn woven blanket');
  // Closed, rucked cross sections over the handrail. Woven contrasting stripes.
  const xs=[-1.47,-1.403,-1.34,-1.273,-1.177,-1.11,-1.04,-.98,-.926,-.833];
  function cloth(i) {
    const x=xs[i], ripple=Math.sin(i*2.2)*.031, z=1.441+ripple;
    const bottom=[3.18,3.12,3.14,3.17,3.12,3.19,3.29,3.226,3.18,3.33][i];
    return [[x,3.32,1.257+ripple],[x,3.762,1.27+ripple*.25],[x,3.823,1.311],[x,3.831,1.371],
      [x,3.798,1.418+ripple*.3],[x,3.59,z],[x,bottom+.143,z+.016],[x,bottom+.117,z+.017],
      [x,bottom+.079,z+.02],[x,bottom+.041,z+.022],[x,bottom,z+.023]];
  }
  for(let i=1;i<xs.length;i++) {
    const a=cloth(i-1),b=cloth(i);
    for(let j=1;j<a.length;j++) {
      const m=j===7?ivory:j===9?gold:[redDark,redLight,red,redDark,redLight][i%5];
      quad(m,a[j-1],a[j],b[j],b[j-1]);
      const underside=([x,y,z])=>[x,y-.006,z+(j<=2?.004:-.005)];
      quad(m,underside(a[j]),underside(a[j-1]),underside(b[j-1]),underside(b[j]));
    }
  }
  part('Wall-mounted air conditioner');
  box(bone,-1.139,1.58,.426,1.079,.654,.436,.043);
  box(edge,-1.139,1.923,.426,1.114,.065,.457,.016);
  for(const x of [-1.521,-.766]) {
    box(iron,x,1.274,.238,.071,.461,.081);
    box(rail,x,1.231,.433,.073,.061,.496);
    rod(iron,[x,1.041,.22],[x,1.218,.533],.026,6);
  }
  const fan=(m,r,z,d)=>rod(m,[-1.304,1.579,z],[-1.304,1.579,z+d],r,24);
  fan(concrete,.282,.635,.022);fan(dark,.254,.652,.025);
  for(let i=0;i<7;i++) {
    const a=i*2*Math.PI/7;
    const blade=[[.026,.015],[.075,.013],[.163,.081],[.191,.052],[.22,.01],[.194,-.04],[.071,-.04]];
    panel(iron,blade.map(([x,y])=>[-1.304+Math.cos(a)*x-Math.sin(a)*y,1.579+Math.sin(a)*x+Math.cos(a)*y]),.672,.681);
  }
  for(const r of [.08,.134,.19,.245]) add(steel,new T.TorusGeometry(r,.007,5,24).translate(-1.304,1.579,.689));
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/4;
    rod(steel,[-1.304-.248*Math.cos(a),1.579-.248*Math.sin(a),.69],[-1.304+.248*Math.cos(a),1.579+.248*Math.sin(a),.69],.008,5);
  }
  fan(steel,.061,.677,.031);
  box(edge,-.819,1.594,.647,.298,.568,.016,.007);
  for(let i=0;i<9;i++) box(ash,-.822,1.397+i*.037,.659,.22,.019,.018);
  box(copper,-.858,1.795,.657,.157,.066,.018);
  for(const y of [1.406,1.576]) wire(copper,[[-1.636,y,.42],[-1.81,y,.387],[-1.872,y-.267,.313],[-1.771,y-.373,.164]],.021);

  part('Dented downpipe and saddle brackets');
  line(rail,[[-2.051,5.453,.39],[-2.051,5.093,.39],[-2.051,4.98,.311],[-2.051,3.138,.311],[-2.051,2.899,.46],[-2.051,2.603,.46],[-2.051,2.38,.325],[-2.033,1.775,.382],[-2.157,1.627,.593]],.075,12);
  line(rail,[[-2.052,.19,.423],[-2.052,.38,.32],[-2.052,1.243,.32],[-1.99,1.425,.346]],.075,12);
  for(const [y,z] of [[.52,.32],[1.2,.32],[2.275,.339],[2.755,.46],[3.28,.311],[4.729,.311],[5.352,.39]]) {
    rod(steel,[-2.051,y-.035,z],[-2.051,y+.035,z],.09,12);
    box(iron,-2.051,y,(z+.148)/2,.061,.042,z-.137);
    box(rail,-2.051,y,.189,.228,.081,.033);
  }
  rod(dark,[-2.157,1.627,.593],[-2.162,1.622,.601],.06);
  rod(copper,[-2.051,5.441,.39],[-2.051,5.486,.39],.085,12);
  rod(dark,[-2.051,5.485,.39],[-2.051,5.49,.39],.069,12);

  part('Interior radiator and services');
  for(const y of [.349,.612]) {
    rod(steel,[-.045,y,-.301],[1.74,y,-.301],.041);
    for(const x of [.19,1.49]) rod(iron,[x,y,-.301],[x,y,-.145],.029);
  }
  for(let i=0;i<17;i++) box(bone,.049+i*.101,.48,-.304,.074,.347,.167,.021);
  line(copper,[[-1.943,2.62,-.249],[-1.943,.363,-.249],[-1.827,.298,-.301],[-.217,.298,-.301],[-.187,.35,-.301],[.1,.35,-.301]],.025);
  line(copper,[[1.69,.35,-.301],[1.875,.35,-.301],[1.875,.18,-.302]],.024);
  for(const y of [.635,1.95]) rod(iron,[-1.941,y,-.17],[-1.941,y,-.276],.044);
  box(bone,-.443,1.34,-.201,.147,.145,.053,.009);
  box(edge,-.443,1.34,-.241,.116,.1,.034);
  for(const x of [-.472,-.419]) rod(iron,[x,1.34,-.25],[x,1.34,-.268],.009,7);
  wire(dark,[[-2.32,5.422,-.48],[-2.299,4.767,-.578],[-1.88,4.429,-.648],[-1.544,4.658,-.637],[-1.157,5.42,-.548]],.016);

  part('Fallen brick and screed');
  function rubble(x,y,z,r) {
    const g=new T.DodecahedronGeometry(1,0);
    g.rotateZ(rand()).scale(r,r*(.44+rand()*.32),r*.85).rotateY(rand()*Math.PI);
    g.computeBoundingBox();
    add(choose([mix,ash,edge,concrete,...bricks]),g.translate(x,y-g.boundingBox.min.y-.007,z));
  }
  for(let i=0;i<74;i++) {
    const r=.024+rand()**2*.11;
    if(i<25) rubble((rand()-.5)*4.22,.18,-.4-rand()*.35,r);
    else if(i<42) rubble((rand()-.5)*3.8,2.86,-.36-rand()*.34,r);
    else if(i<59) rubble(.252+rand()*.836,2.86,.39+rand()*.58,r);
    else if(i<67) rubble(-1.27+rand()*.5,2.86,.63+rand()*.44,r);
    else rubble(-2.29+rand()*.99,5.59,-.36+rand()*.475,r);
  }
  for(let i=0;i<14;i++) rubble(-1.77+rand()*3.47,.18,.271,rand()*.047+.018);

  part('Weathered lower courses');
  const stain = mat('Rain marks',0xc5ab80);
  const faded = mat('Lime deposits',0x8ea9a0);
  for(const [x,y,w,h] of [[-.04,2.265,.076,.24],[-.13,2.26,.038,.34],[1.837,2.24,.046,.22],
    [-1.44,1.23,.051,.271],[-1.374,1.23,.025,.157],[-.725,1.224,.061,.333],
    [-1.735,2.63,.144,.164],[-1.862,2.63,.047,.343],[-1.648,2.63,.04,.303]]) {
    const X=Math.min(-.105,x);
    const start=x===-.04?X:x;
    mark(stain,[[start-w,y],[start,y],[start-.26*w,y-h*.58],[start-.34*w,y-h],[start-.68*w,y-h*.73],
      [start-.74*w,y-h*.35],[start-w,y-h*.47]],.1804,.002);
  }
  for(const [x,y,w,h] of [[-1.43,.56,.051,.163],[-1.372,.536,.027,.094],[.82,.631,.18,.115],
    [.95,.626,.061,.248],[1.66,.631,.079,.191],[1.74,.631,.038,.238],[1.22,.622,.057,.085]]) {
    mark(worn,[[x-w,y],[x,y],[x-w*.13,y-h],[x-w*.58,y-h*.68],[x-w*.72,y-h*.32],[x-w,y-h*.39]],.1909,.002);
  }
  for(const s of [1,-1]) for(const [x,y,w] of [[-1.74,.313,.175],[-1.51,.336,.053],[-.57,.56,.09],[.13,.342,.052],
    [.405,.357,.16],[1.4,.496,.09],[1.498,.495,.053],[1.83,.413,.204]]) {
    const h=.012+w*.319;
    mark(s>0?faded:celadon,[[x,y],[x+w*.33,y+h*.71],[x+w*.457,y+h*.43],[x+w*.84,y+h],
      [x+w,y],[x+w*.57,y+h*.18],[x+w*.43,y-h*.43]],s*.191,.0024);
  }
  for (const [x,z] of [[-1.732,1.349],[-.791,1.349],[.105,1.349],[1.478,.567]]) {
    box(copper,x,2.94,z,.069,.048,.069);
    for(const dx of [-.045,.045]) rod(steel,[x+dx,2.918,z+.043],[x+dx,2.936,z+.043],.011,6);
  }

  // Project each triangle on its dominant plane for non-collapsed, metre-scale UVs.
  for(const [name,{m,xyz}] of batches) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.computeVertexNormals();
    const uv=[],norm=g.attributes.normal;
    for(let i=0;i<norm.count;i++) {
      const x=Math.abs(norm.getX(i)),y=Math.abs(norm.getY(i)),z=Math.abs(norm.getZ(i));
      const p=i*3;
      if(y>=x&&y>=z) uv.push(xyz[p],xyz[p+2]);
      else if(x>=z) uv.push(xyz[p+2],xyz[p+1]);
      else uv.push(xyz[p],xyz[p+1]);
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(g,m);
    mesh.name=name;
    facade.add(mesh);
  }
  const center=new T.Box3().setFromObject(facade,true).getCenter(new T.Vector3());
  facade.children.forEach(child=>child.geometry.translate(-center.x,0,-center.z));
  return facade;
}
