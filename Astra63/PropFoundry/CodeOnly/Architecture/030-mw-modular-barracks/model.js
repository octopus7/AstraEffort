import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [0.64, 0.42, 1];
const hingeName = 'Entry door hinge';
export function setState(root, active) {
  root.getObjectByName(hingeName).rotation.y = active ? -Math.PI * .51 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Field quarters · four berths';
  const half = Math.PI / 2, both = [-1, 1];
  const v = (a) => new T.Vector3(...a);
  function paint(name, color, metalness = .14, roughness = .66, emissive = 0) {
    return new T.MeshStandardMaterial({ name, color, metalness, roughness, emissive });
  }
  const frame = paint('Cold-rolled frame', 0x364443, .48, .48);
  const trim = paint('Edge caps', 0x56635a, .44, .48);
  const worn = paint('Scuffed galvanized steel', 0xabb1a4, .70, .43);
  const dark = paint('Graphite', 0x222b30, .28, .72);
  const black = paint('Gaskets', 0x151e21, .03, .83);
  const boards = [0xb3ac88, 0xbbb491, 0xafa884, 0xb8b18e].map((c,i) => paint('Insulation ' + (i+1),c));
  const olive = paint('Service green', 0x727c57);
  const roof = paint('Moss enamel', 0x606e53, .35, .54);
  const rib = paint('Standing seams', 0x82906e, .41, .45);
  const sand = paint('Stone enamel', 0xd5cbab, .21);
  const saffron = paint('Ochre safety enamel', 0xe7a13c, .29, .49);
  const orange = paint('Oxide primer', 0xb95230);
  const white = paint('Ivory', 0xf1e7cc);
  const glass = paint('Smoke blue glazing', 0x31596a, .48, .21);
  const glint = paint('Sky reflection', 0x578093, .47, .28);
  const linen = paint('Cotton pillows', 0xeadaba, .02, .93);
  const quilt = paint('Sage canvas', 0x91a28a, .02, .9);
  const pack = paint('Bottle green canvas', 0x45625a, .02, .94);
  const blanket = paint('Wool blankets', 0xb26c42, .03, .94);
  const light = paint('Frosted work lamp', 0xffe3a0, .07, .31, 0xc88a41);

  // Batch disconnected details by finish within each meaningful assembly.
  const assemblies = new Map();
  let batch;
  function part(name, x=0, y=0, z=0, angle=0) {
    const group = new T.Group();
    group.name = name;
    group.position.set(x,y,z);
    group.rotation.y = angle;
    root.add(group);
    assemblies.set(group, batch = new Map());
  }
  function add(m, g, x,y,z, q) {
    if (g.index) g = g.toNonIndexed();
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if (!batch.has(m)) batch.set(m, []);
    batch.get(m).push(g);
  }
  function box(m, x,y,z, w,h,d, bevel=0, rx=0,ry=0,rz=0) {
    const g = bevel ? new RoundedBoxGeometry(w,h,d,1,bevel) : new T.BoxGeometry(w,h,d);
    add(m, g, x,y,z, new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)));
  }
  function between(m, a,b, w, d, n) {
    const A=v(a), B=v(b), dir=B.clone().sub(A), p=A.lerp(B,.5);
    const g = d ? new T.BoxGeometry(w,dir.length(),d) : new T.CylinderGeometry(w,w,dir.length(),n);
    add(m,g,p.x,p.y,p.z, new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  }
  const tube = (m,a,b,r,n=8) => between(m,a,b,r,0,n);
  const beam = (m,a,b,w,d=w) => between(m,a,b,w,d);
  const disc = (m,x,y,z,r,d,n=8) => tube(m,[x,y,z-d/2],[x,y,z+d/2],r,n);
  const stud = (x,y,z) => disc(worn,x,y,z,.024,.018,6);
  function elbow(m,points,r) {
    for (let i=1;i<points.length;i++) tube(m,points[i-1],points[i],r);
    for (const point of points.slice(1,-1)) add(m,new T.IcosahedronGeometry(r*1.14),...point);
  }

  const front=1, rear=-2.18, mid=-.59;
  const columns=[-3.12,-.86,1.13,3.12];
  part('Jacks and raised chassis');
  for (const x of columns) for (const z of [front,rear]) {
    box(trim,x, .042,z,.37,.084,.35,.016);
    box(dark,x,.245,z,.18,.34,.18);
    box(frame,x,.313,z,.23,.25,.23);
    box(worn,x,.184,z,.244,.054,.244);
    box(olive,x,.408,z,.31,.082,.285);
    for (const s of both) disc(worn,x,.305,z+s*.119,.036,.024,6);
  }
  for (const x of columns) box(frame,x,.527,mid,.19,.193,3.24);
  for (const z of [front,rear]) {
    const s = z===front ? 1 : -1;
    box(dark,0,.535,z,6.42,.202,.18);
    for (const y of [.451,.624]) box(trim,0,y,z,6.45,.043,.219);
    for (const x of [-2.78,-.49,.77,2.78]) {
      box(worn,x,.534,z+s*.094,.317,.118,.02);
      box(black,x,.534,z+s*.108,.267,.084,.016);
    }
    for (const x of [-3.12,3.12]) {
      box(black,x,.535,z+s*.105,.176,.11,.036);
      box(orange,x,.535,z+s*.126,.129,.067,.019);
      box(saffron,x,.55,z+s*.137,.123,.014,.008);
      beam(trim,[x,.293,z],[x-.249*Math.sign(x),.457,z],.056,.067);
    }
  }
  box(trim,0,.656,mid,6.4,.088,3.35);
  box(dark,0,.696,mid,6.18,.017,3.04);
  for(let i=0;i<12;i++) box(olive,0,.704,mid+(i-5.5)*.248,6.08,.015,.244);

  part('Riveted upright frame');
  for (const x of columns) for (const z of [front,rear]) {
    const s = z===front ? 1 : -1;
    box(frame,x,1.989,z,.167,2.65,.166);
    box(trim,x,1.993,z+s*.084,.093,2.59,.019);
    for(const [u,length] of [[1.037,.05],[1.13,.021],[2.775,.042]]) {
      const y = u + .011*x*s;
      box(worn,x+.039*Math.sign(x),y,z+s*.095,.011,length,.006,0,0,0,s*.11);
    }
    for (const y of [.83,3.127]) {
      box(frame,x,y,z,.213,.305,.215);
      box(trim,x,y,z+s*.11,.148,.191,.018);
      for (const offset of [-.06,.06]) stud(x,y+offset,z+s*.122);
      if (Math.abs(x)>3) {
        box(saffron,x,y+(y<1?.119:-.119),z,.218,.051,.22);
        box(trim,x+Math.sign(x)*.11,y,z,.019,.17,.147);
      }
    }
  }
  for (const s of both) {
    box(frame,s*3.12,.55,mid,.178,.19,3.36);
    box(trim,s*3.12,.452,mid,.205,.044,3.38);
  }

  // Each stacked wall has a recessed core. The windows are actual openings
  // beneath an upper glass transom so the bunks remain visible from outside.
  const seams=[.7,1.09,1.46,1.82,2.18,2.54,2.90,3.266];
  function stack(a,b,from,to,variation=0) {
    const x=(a+b)/2, w=b-a;
    box(trim,x,(seams[to]+seams[from])/2,-.012,w,seams[to]-seams[from],.076);
    for(let i=from;i<to;i++) {
      const y=(seams[i]+seams[i+1])/2, h=seams[i+1]-seams[i]-.012;
      const mat = i===0 ? olive : boards[(i+variation)%4];
      box(mat,x,y,0,w,h,.106);
      box(i===0?rib:sand,x,seams[i]+.018,.053,w,.017,.009);
    }
  }
  function opening(a,b,w,blind=false) {
    const x=(a+b)/2, l=x-w/2, r=x+w/2;
    stack(a,l,0,7);
    stack(r,b,0,7,1);
    stack(l,r,0,2,2);
    stack(l,r,6,7);
    for (const edge of [l,r]) box(frame,edge,2.18,.02,.083,1.476,.171);
    for (const y of [1.46,2.9,2.51]) box(frame,x,y,.022,w,.078,.172);
    box(trim,x,1.431,.082,w+.18,.074,.21);
    box(worn,x,1.47,.139,w+.13,.018,.098);
    box(trim,x,2.945,.079,w+.216,.069,.242,0,.115);
    box(black,x,2.705,.008,w-.072,.342,.064);
    for(const s of both) {
      box(glass,x+s*w*.237,2.705,.045,w*.462,.308,.023);
      box(glint,x+s*w*.237,2.816,.06,w*.445,.028,.008);
    }
    // Retracted roller blind with slotted end shoes.
    box(olive,x,2.418,-.004,w-.056,.117,.06);
    box(rib,x,2.357,.017,w-.06,.028,.036);
    for (const edge of [l,r]) {
      for(const y of [1.566,2.408]) stud(edge,y,.112);
      box(worn,edge,2.392,.098,.056,.094,.045);
    }
    if(blind) {
      box(glass,x,1.93,0,w-.076,.87,.036);
      box(trim,x,1.934,.037,.052,.906,.083);
      for(let i=0;i<3;i++) box(rib,x,2.293-i*.105,.08,w-.046,.088,.096,0,.22);
    }
  }
  function louver(x,y,w,h) {
    box(frame,x,y,.075,w,h,.084,.018);
    box(black,x,y,.118,w-.088,h-.074,.016);
    const n=Math.floor((h-.08)/.084);
    for (let i=0;i<n;i++) box(trim,x,y+(i-(n-1)/2)*.083,.151,w-.11,.055,.076,0,.49);
  }
  part('Entrance wall and open transoms',0,0,front);
  stack(-3.04,-2.408,0,7);
  stack(-1.352,-.94,0,7,1);
  stack(-2.408,-1.352,6,7);
  opening(-.78,1.05,1.455);
  opening(1.21,3.04,1.455);
  part('North wall and escape ladder',0,0,rear,Math.PI);
  opening(-3.04,-1.21,1.455);
  opening(-1.05,.78,1.455);
  stack(.94,3.04,0,7);
  louver(1.427,2.61,.691,.726);
  for(const x of [2.024,2.604]) {
    for (const y of [.754,1.96,3.237]) box(trim,x,y,.166,.104,.074,.273);
    elbow(frame,[[x,.527,.27],[x,3.683,.27],[x,3.785,.178],[x,3.785,-.098],[x,3.446,-.098]],.038);
    tube(saffron,[x,3.096,.27],[x,3.464,.27],.044);
  }
  for(let i=0;i<10;i++) tube(worn,[2.024,.681+.298*i,.27],[2.604,.681+.298*i,.27],.024);
  box(frame,1.411,1.445,.078,.553,.475,.104,.019);
  box(olive,1.411,1.445,.158,.481,.401,.101,.017);
  for (const x of [1.29,1.44,1.59]) box(sand,x,1.464,.212,.059,.182,.012,0,0,0,-.38);
  for (const x of [1.277,1.551]) {
    tube(trim,[x,.615,.095],[x,1.225,.095],.037);
    tube(worn,[x,1.158,.095],[x,1.235,.095],.047);
  }
  part('Service wall',-3.12,0,mid,-half);
  opening(-1.51,-.056,1.083,true);
  stack(.056,1.51,0,7,2);
  box(frame,0,1.984,0,.111,2.611,.146);
  louver(.79,2.504,.981,.542);
  louver(.79,1.257,.981,.431);
  for(const a of [-1.49,.076]) box(trim,a,1.983,.069,.041,2.599,.045);
  part('End wall and maintenance hatch',3.12,0,mid,half);
  stack(-1.51,-.146,0,7);
  box(frame,-.1,1.976,0,.11,2.576,.154);
  opening(-.046,1.51,1.125);

  part('Suspended air conditioner',3.12,0,mid+.826,half);
  for (const x of [-.435,.435]) {
    box(frame,x,1.393,.299,.079,.079,.519);
    box(trim,x,1.225,.094,.081,.463,.085);
    beam(frame,[x,1.025,.087],[x,1.387,.506],.061);
    box(black,x,1.458,.325,.116,.069,.296);
    stud(x,1.041,.145);
  }
  box(sand,0,1.997,.326,1.264,1.016,.441,.036);
  box(white,0,2.495,.314,1.297,.086,.491,.02);
  box(trim,0,1.535,.329,1.269,.058,.448);
  box(olive,.43,2,.551,.305,.832,.024);
  box(trim,-.632,2,.32,.019,.717,.264);
  for(let i=0;i<9;i++) box(worn,-.643,1.689+i*.077,.32,.027,.036,.259);
  for(let i=0;i<8;i++) box(frame,.43,1.716+i*.069,.567,.209,.031,.021);
  box(saffron,.423,2.313,.568,.145,.067,.022);
  for(const x of [-.577,.58]) for(const y of [1.608,2.403]) stud(x,y,.552);
  const hubX=-.163;
  disc(frame,hubX,2,.549,.419,.054,24);
  disc(black,hubX,2,.579,.386,.015,24);
  for (let i=0;i<7;i++) {
    const a = Math.PI*2*i/7;
    box(trim,hubX-.219*Math.sin(a),2+.219*Math.cos(a),.595,.127,.268,.027,0,0,0,a-.34);
  }
  for (const r of [.145,.226,.306,.387]) add(worn,new T.TorusGeometry(r,.0105,4,24),hubX,2,.62);
  for (let i=0;i<4;i++) {
    const a=.78*i+.386;
    box(dark,hubX,2,.628,.019,.798,.022,0,0,0,a);
  }
  disc(trim,hubX,2,.641,.095,.043,12);
  disc(worn,hubX,2,.668,.043,.013,8);
  elbow(dark,[[.627,1.658,.286],[.79,1.658,.286],[.895,1.55,.286],[.895,1.263,.286],[.992,1.164,.286],[1.272,1.164,.286],[1.272,1.164,.053]],.04);
  box(frame,1.502,1.099,.147,.53,.419,.178,.019);
  box(olive,1.502,1.099,.25,.491,.37,.04);
  box(saffron,1.386,1.17,.278,.129,.084,.026);
  for (let i=0;i<3;i++) box(dark,1.63,1.092+.057*i,.278,.117,.024,.021);

  const doorX=-1.88;
  part('Entrance lintel and canopy',doorX,0,front);
  for(const s of both) {
    box(frame,s*.559,1.799,.033,.077,2.197,.181);
    box(orange,s*.566,1.846,.131,.038,1.971,.03);
    for(const y of [.857,2.802]) stud(s*.559,y,.133);
    box(frame,s*.677,2.853,.074,.083,.585,.084);
    beam(trim,[s*.677,2.624,.082],[s*.677,3.005,.622],.059);
  }
  box(frame,0,2.9,.035,1.207,.098,.173);
  box(worn,0,.729,.087,1.149,.058,.241);
  box(frame,0,3.072,.395,1.633,.086,.755,.017,.132);
  box(olive,0,3.12,.393,1.59,.033,.723,0,.132);
  for (const x of [-.75,-.382,0,.382,.75]) box(rib,x,3.144,.394,.036,.024,.716,0,.132);
  box(saffron,0,3.032,.77,1.637,.071,.043);
  box(dark,0,2.994,.169,.604,.118,.271,.019);
  box(light,0,2.969,.266,.5,.077,.116,.009);
  for (const y of [.988,1.812,2.611]) tube(worn,[-.491,y-.098,.134],[-.491,y+.098,.134],.039);
  box(dark,.771,1.932,.109,.187,.271,.139,.017);
  box(olive,.771,1.926,.184,.155,.214,.039);
  box(light,.771,1.98,.211,.088,.043,.018);
  box(dark,.771,1.892,.211,.064,.054,.012);
  part(hingeName,doorX-.491,0,front+.134);
  box(olive,.491,1.802,-.046,1.013,2.075,.086,.014);
  for (const s of both) {
    const z = -.046+s*.047;
    box(frame,.491,2.368,z,.681,.573,.061,.021);
    box(glass,.491,2.368,z+s*.038,.589,.49,.025);
    box(glint,.491,2.511,z+s*.053,.58,.052,.01);
    for (const x of [.349,.632]) box(trim,x,2.368,z+s*.061,.029,.507,.039);
    box(trim,.491,1.351,z,.717,.779,.025);
    box(roof,.491,1.353,z+s*.014,.652,.697,.025);
    box(worn,.491,.859,z, .938,.134,.028);
    box(dark,.876,1.822,z+s*.013,.102,.253,.046);
    disc(worn,.876,1.866,z+s*.061,.045,.078);
    box(saffron,.8,1.866,z+s*.12,.212,.044,.047);
    for(const x of [.251,.369,.487]) box(sand,x,1.489,z+s*.029,.06,.223,.011,0,0,0,-.401);
  }
  for (const y of [.986,1.812,2.61]) box(trim,.078,y,.012,.179,.09,.022);

  part('Detachable grated entry stair',doorX,0,front);
  for(const s of both) {
    const x=s*.615;
    box(frame,x,.331,.618,.096,.638,.106);
    box(trim,x,.026,.618,.196,.052,.17);
    box(frame,x,.603,.396,.096,.087,.661);
    beam(trim,[x,.571,.671],[x,.055,1.494],.089,.117);
    box(frame,x,.031,1.461,.165,.062,.211);
    beam(frame,[x,.191,.623],[x,.571,.119],.056);
    for(const [y,z] of [[.632,.194],[.632,.68],[.114,1.482]]) {
      const p = s*.688;
      tube(frame,[p,y-.055,z],[p,y+.738,z],.034);
      tube(saffron,[p,y+.674,z],[p,y+.93,z],.039);
      box(trim,p,y,z,.109,.135,.097);
      stud(p,y,z+.048);
    }
    for(const h of [.489,.92]) {
      const p=s*.688;
      elbow(h>.6?saffron:trim,[[p,.632+h,.184],[p,.632+h,.679],[p,.114+h,1.499]],h>.6?.039:.024);
    }
  }
  for(let i=0;i<4;i++) {
    const y=.72-.18*i, z=i===0?.404:.867+(i-1)*.28, depth=i===0?.664:.277;
    box(frame,0,y-.05,z,1.373,.086,depth);
    const n=i===0 ? 8:4;
    for(let j=0;j<n;j++) box(worn,0,y-.01,z+depth*((j+.5)/n-.5),1.322,.019,depth/n-.017);
    box(saffron,0,y-.027,z+depth*.5,1.326,.039,.023);
    for(const s of both) box(dark,s*.533,y-.027,z+depth*.5+.013,.079,.042,.011,0,0,0,-.45);
  }

  function bunks(x, name, reversed) {
    part(name,x,0,-.624);
    for (const dx of [-.45,.45]) for (const z of [-1.016,1.016]) {
      box(frame,dx,1.622,z,.048,1.836,.052);
      box(worn,dx,2.532,z,.052,.049,.064);
      box(dark,dx,.761,z,.082,.101,.088);
    }
    for (const y of [1.028,2.009]) {
      const head = (y>1.5) === reversed ? -1 : 1;
      box(trim,0,y,0,.923,.093,2.074);
      box(linen,0,y+.113,0,.864,.147,1.983,.052);
      box(quilt,0,y+.156,-.194*head,.888,.13,1.575,.044);
      box(linen,0,y+.252,.783*head,.671,.138,.329,.068,0,-.066*head);
      box(blanket,0,y+.205,-.707*head,.908,.1,.45,.028);
      for(const z of [-.836,-.732]) box(sand,0,y+.255,z*head,.898,.013,.037);
      for(const s of both) {
        tube(trim,[-.45,y+.409,s*1.016],[.45,y+.409,s*1.016],.021);
        tube(frame,[s*.45,y+.386,-1.016],[s*.45,y+.386,.201],.019);
        tube(frame,[s*.45,y+.029,.201],[s*.45,y+.391,.201],.02);
      }
    }
    for (const dx of [.039,.41]) box(worn,dx,1.505,1.07,.035,1.593,.041);
    for(let i=0;i<5;i++) box(trim,.226,.86+.312*i,1.07,.388,.034,.041);
    for(const y of [1.028,2.009]) box(frame,.226,y,1.035,.392,.049,.076);
    box(olive,0,.844,.453,.683,.264,.886,.034);
    box(sand,0,.857,.896,.228,.043,.028);
  }
  bunks(-.228,'Port twin bunk and stepladder',false);
  bunks(1.779,'Starboard twin bunk and stepladder',true);
  part('Lockers and ceiling lights');
  for (let i=0;i<3;i++) {
    const x=-2.706+i*.52;
    box(olive,x,1.647,-1.752,.514,1.874,.546);
    box(trim,x,1.647,-1.468,.478,1.781,.047);
    for(let j=0;j<4;j++) box(dark,x,2.189+j*.062,-1.439,.294,.028,.013);
    box(worn,x+.141,1.604,-1.418,.051,.145,.041);
    box(white,x,2.019,-1.441,.169,.072,.019);
  }
  tube(pack,[-2.834,2.743,-1.732],[-2.068,2.743,-1.732],.174,10);
  for(const x of [-2.671,-2.239]) tube(sand,[x-.026,2.743,-1.732],[x+.026,2.743,-1.732],.184,10);
  for(const x of [-1.754,.789]) {
    box(frame,x,3.197,mid,.24,.087,1.156);
    box(light,x,3.151,mid,.179,.058,1.068);
  }

  part('Standing seam roof',0,0,mid);
  box(trim,0,3.306,0,6.42,.154,3.352);
  box(frame,0,3.374,0,6.592,.084,3.523);
  const pitch=.118;
  for (const s of both) {
    box(roof,0,3.517,s*.871,6.604,.093,1.767,0,s*pitch);
    box(frame,0,3.426,s*1.757,6.652,.126,.088);
    box(trim,0,3.468,s*1.786,6.681,.035,.052);
    for(let i=-6;i<=6;i++) box(rib,i*.531,3.573,s*.872,.046,.042,1.755,0,s*pitch);
    for(const side of both) {
      const x=3.24*side;
      box(trim,x,3.527,s*.876,.158,.168,1.783,0,s*pitch);
      box(frame,x,3.444,s*.443,.133,.136,.93);
      box(frame,x,3.395,s*1.144,.133,.07,.799);
      box(frame,x,3.506,s*.193,.133,.122,.424);
    }
  }
  box(trim,0,3.676,0,6.661,.095,.184,.026);
  for (const x of [-2.97,2.97]) for(const z of [-1.524,1.524]) {
    box(trim,x,3.524,z,.271,.088,.243,0,Math.sign(z)*pitch);
    elbow(frame,[[x-.082,3.55,z],[x-.082,3.64,z],[x-.043,3.687,z],[x+.043,3.687,z],[x+.082,3.64,z],[x+.082,3.55,z]],.026);
  }
  part('Collared exhaust cowl',2.32,0,mid-.887);
  box(frame,0,3.599,0,.479,.124,.461,.018,-pitch);
  tube(trim,[0,3.627,0],[0,3.732,0],.204,12);
  tube(worn,[0,3.689,0],[0,4.045,0],.137,12);
  tube(frame,[0,3.959,0],[0,4.029,0],.211,12);
  tube(dark,[0,4.026,0],[0,4.149,0],.144,12);
  for (const a of [0,half,Math.PI,3*half]) {
    const x=.173*Math.cos(a), z=.173*Math.sin(a);
    tube(trim,[x,4.018,z],[x,4.164,z],.019,6);
  }
  add(roof,new T.CylinderGeometry(.137,.266,.11,12),0,4.191,0);
  tube(trim,[0,4.098,0],[0,4.138,0],.263,12);

  for (const [group, finishes] of assemblies) {
    for (const [material, chunks] of finishes) {
      const mesh = new T.Mesh(mergeGeometries(chunks,false), material);
      mesh.name = group.name + ' / ' + material.name;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  const center = new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  for (const group of root.children) {
    group.position.x -= center.x;
    group.position.z -= center.z;
  }
  return root;
}
