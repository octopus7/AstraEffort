import * as T from 'three';

export const view = [.96, .54, 1];

// All dimensions in metres. Each hinged assembly keeps its own local geometry.
export function createProp() {
  const root = new T.Group();
  root.name = 'Dune • armored utility 4×4';
  function paint(name, color, roughness = .71, metalness = .12) {
    const m = new T.MeshStandardMaterial({color, roughness, metalness});
    m.name = name;
    return m;
  }
  const sand = paint('Sunbleached ochre', 0xc8aa78);
  const rim = paint('Pale sand edge', 0xe2c695);
  const armour = paint('Dune tan', 0xb59562);
  const bronze = paint('Camouflage brown', 0x866c47);
  const shadow = paint('Recesses', 0x322f2b);
  const metal = paint('Phosphate steel', 0x40484a, .53, .44);
  const steel = paint('Exposed steel edges', 0x818580, .39, .61);
  const dark = paint('Blackened iron', 0x22292b, .54, .37);
  const rubber = paint('Rubber', 0x1f2325, .88, .01);
  const tread = paint('Dusty tire blocks', 0x303336, .86, .025);
  const canvas = paint('Olive canvas', 0x60664b, .96, .02);
  const olive = paint('Olive drab', 0x485140);
  const pane = paint('Storm glass', 0x234350, .195, .37);
  const sky = paint('Sky in glass', 0x426675, .225, .32);
  const glint = paint('Skylight glint', 0x638593, .185, .28);
  const lamp = paint('Warm headlamp', 0xffedbd, .27, .24);
  const amber = paint('Amber', 0xf48727, .32, .19);
  const red = paint('Safety oxide', 0xbf3f2a, .42, .23);
  lamp.emissive.setHex(0xffcc73).multiplyScalar(.22);
  amber.emissive.setHex(0xff8c19).multiplyScalar(.11);
  const X = 0, Y = 1, Z = 2, TAU = 2*Math.PI;
  const sides = [-1, 1];
  const axles = ['rear', 'front'];
  const paths = new Map();
  const vector = (x,y,z) => new T.Vector3(x,y,z);
  function part(name, x=0, y=0, z=0, parent=root) {
    const g = new T.Group();
    g.name = name; g.position.set(x,y,z);
    parent.add(g);
    paths.set(g, new Map());
    return g;
  }
  // Batch planar triangles by paint; use the dominant normal to project each face.
  function face(p,m,loop) {
    const batches = paths.get(p);
    if (!batches.has(m)) batches.set(m, {v:[], uv:[]});
    const {v,uv} = batches.get(m);
    const a=loop[0];
    for(let i=2;i<loop.length;i++) {
      const b=loop[i-1], c=loop[i];
      const u=vector(...b).sub(vector(...a));
      const n=u.cross(vector(...c).sub(vector(...a)));
      if(n.lengthSq() < 1e-17) continue;
      const d=n.toArray().map(Math.abs);
      const k=d.indexOf(Math.max(...d));
      for(const t of [a,b,c]) {
        v.push(...t);
        uv.push(t[(k+1)%3], t[(k+2)%3]);
      }
    }
  }
  const xyz=(ax,u,v,w) => ax===X ? [w,v,u] : ax===Y ? [u,w,v] : [u,v,w];
  function loft(p,m,ax,rings,caps=true) {
    const shape = rings[0][1].map(([x,y])=>new T.Vector2(x,y));
    const reverse = T.ShapeUtils.isClockWise(shape) !== (ax!==Z);
    const strip = rings.map(([w,l])=>l.map(([u,v])=>xyz(ax,u,v,w)));
    const emit = vertices => face(p,m,reverse ? vertices.reverse() : vertices);
    if(caps) for(const tri of T.ShapeUtils.triangulateShape(shape,[])) {
      // Earcut emits positive winding independent of the input contour.
      const base=tri.map(i=>strip[0][i]), top=tri.map(i=>strip.at(-1)[i]);
      face(p,m,ax===Z ? base.reverse() : base);
      face(p,m,ax===Z ? top : top.reverse());
    }
    for(let k=1;k<strip.length;k++) {
      const a=strip[k-1], b=strip[k];
      for(let i=0;i<a.length;i++) {
        const j=(i+1)%a.length;
        emit([a[i],a[j],b[j],b[i]]);
      }
    }
  }
  function slab(p,m,ax,a,b,points) {
    loft(p,m,ax,[[Math.min(a,b),points],[Math.max(a,b),points]]);
  }
  function rect(x,y,w,h,r=0) {
    const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;
    return r ? [[a+r,c],[b-r,c],[b,c+r],[b,d-r],[b-r,d],[a+r,d],[a,d-r],[a,c+r]]
             : [[a,c],[b,c],[b,d],[a,d]];
  }
  const plate=(p,m,ax,a,b,x,y,w,h,r=0)=>slab(p,m,ax,a,b,rect(x,y,w,h,r));
  const box=(p,m,x,y,z,w,h,d)=>plate(p,m,Z,z-d/2,z+d/2,x,y,w,h);
  const ring=(x,y,r,n,start=0)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n+start),y+r*Math.sin(i*TAU/n+start)]);
  const disk=(p,m,ax,a,b,x,y,r,n=10,phase=0)=>slab(p,m,ax,a,b,ring(x,y,r,n,phase));
  const cone=(p,m,ax,u,v,levels,n=16,caps=true)=>loft(p,m,ax,levels.map(([a,r])=>[a,ring(u,v,r,n)]),caps);
  function link(p,m,a,b,r,n=7) {
    const from=vector(...a), to=vector(...b), normal=to.clone().sub(from).normalize();
    const u=vector(0,1,0);
    if(Math.abs(normal.y)>.93) u.set(1,0,0);
    u.cross(normal).normalize().multiplyScalar(r);
    const v=normal.clone().cross(u);
    const end=o=>ring(0,0,1,n).map(([x,y])=>o.clone().addScaledVector(u,x).addScaledVector(v,y).toArray());
    const A=end(from), B=end(to);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(p,m,[A[i],A[j],B[j],B[i]]);
    }
    face(p,m,A.reverse());face(p,m,B);
  }

  // Wheel station in the local XY plane; +Z faces the outside.
  function wheel(p, spare=false) {
    const contour=[[-.169,.24],[-.18,.35],[-.139,.445],[-.105,.459],[.105,.459],[.139,.445],[.18,.364],[.183,.277],[.168,.249]];
    cone(p,rubber,Z,0,0,contour,24);
    const rot=(a,points)=>points.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
    for(let i=0;i<22;i++) {
      for(const s of sides) {
        const a=(i+(s>0?.39:0))*TAU/22;
        const blocks=[[-.050,.438],[.045,.438],[.044,.478],[.025,.495],[-.051,.491]];
        loft(p,tread,Z,[[s>0?-.003:-.154,rot(a,blocks)],[s>0?.154:.003,rot(a+.069*s,blocks)]]);
      }
    }
    cone(p,tread,Z,0,0,[[.174,.387],[.185,.37],[.185,.348],[.18,.345]],24,false);
    cone(p,armour,Z,0,0,[[.168,.281],[.197,.269],[.197,.24],[.181,.215]],20,false);
    disk(p,dark,Z,.169,.184,0,0,.227,20);
    cone(p,sand,Z,0,0,[[.183,.191],[.201,.142],[.205,.107]],14);
    disk(p,bronze,Z,.202,.221,0,0,.109,12);
    disk(p,metal,Z,.219,.249,0,0,spare?.074:.082,8);
    disk(p,spare?steel:armour,Z,.247,.258,0,0,.053,8);
    for(const [x,y] of ring(0,0,.249,10)) disk(p,bronze,Z,.196,.205,x,y,.014,5);
    for(const [x,y] of ring(0,0,.129,6)) disk(p,dark,Z,.2,.216,x,y,.018,6);
    for(const [x,y] of ring(0,0,.172,6,TAU/12)) disk(p,shadow,Z,.187,.196,x,y,.026,7);
  }
  const under=part('Ladder chassis and suspension');
  for(const side of sides) {
    box(under,dark,.478*side,.515,0,.14,.196,4.35);
    box(under,bronze,.86*side,.6,0,.13,.183,1.95);
    for(const a of sides) {
      const z=1.486*a;
      const p=part((a===1?'Steering':'Drive')+' '+side,.905*side,.495,z);
      const hub=part(axles[(a+1)/2]+' beadlock wheel '+side,0,0,0,p);
      hub.rotation.y=side*Math.PI/2;wheel(hub);
      link(under,metal,[side*.408,.356,z-.151],[side*.84,.467,z],.059);
      link(under,metal,[side*.408,.356,z+.151],[side*.84,.467,z],.059);
      link(under,dark,[side*.44,.86,z],[side*.74,.476,z],.068);
    }
  }
  for(const a of sides) {
    disk(under,dark,X,-.83,.83,a*1.486,.476,.087,10);
    disk(under,metal,X,-.201,.201,a*1.486,.438,.163,8);
    box(under,metal,0,.48,a*1.136,1.23,.129,.16);
  }
  disk(under,metal,Z,-1.44,1.44,0,.475,.083);
  box(under,shadow,0,.62,0,1.105,.202,4.21);
  box(under,bronze,0,.66,-.017,1.944,.138,1.84);
  box(under,metal,0,.521,1.861,1.07,.146,.643);
  box(under,armour,0,.692,-1.928,1.352,.18,.427);

  const tub=part('Armored tub and wheel arches');
  // Recessed wheel wells and angular flared eyebrows.
  const well=[[-.644,.49],[-.584,.781],[-.409,.995],[-.263,1.055],[.266,1.055],[.41,.995],[.589,.773],[.651,.49]];
  const lip=[[-.695,.49],[-.631,.806],[-.438,1.039],[-.272,1.1],[.275,1.1],[.44,1.039],[.638,.797],[.701,.49]];
  for(const a of sides) {
    const shift=points=>points.map(([z,y])=>[a*(1.486+z),y]);
    for(const s of sides) {
      const fender=[...well,[.687,.49],[.687,1.038],[.61,1.109],[-.656,1.119],[-.787,1.034],[-.787,.536]];
      slab(tub,armour,X,.573*s,1.037*s,shift(fender));
      slab(tub,dark,X,.535*s,.561*s,shift(well));
      const lining=well.map(([z,y])=>[z*.991,y-.011]);
      slab(tub,shadow,X,.553*s,1.07*s,shift([...lining,...well.slice().reverse()]));
      slab(tub,sand,X,.967*s,1.092*s,shift([...well,...lip.slice().reverse()]));
      slab(tub,metal,X,1.091*s,1.099*s,shift([...well,...well.slice().reverse().map(([z,y])=>[z*1.027,y+.013])]));
      for(const [z,y] of [[-.62,.722],[-.433,1.006],[.43,1.008],[.627,.721]]) {
        disk(tub,bronze,X,1.091*s,1.102*s,(1.486+z)*a,y,.011,6);
      }
      box(tub,rubber,s*.924,.43,1.486*a-.648,.32,.29,.027);
      box(tub,bronze,s*.924,.547,1.486*a-.662,.325,.055,.026);
      // Armored fender cap.
      slab(tub,sand,X,.582*s,1.054*s,shift([[-.679,1.096],[.617,1.096],[.642,1.111],[.587,1.136],[-.677,1.149]]));
    }
  }
  for(const s of sides){
    box(tub,armour,.89*s,.654,0,.225,.14,1.64);
    box(tub,bronze,.927*s,.54,0,.142,.105,1.694);
    for(const z of [-.625,0,.625]) box(tub,metal,s*1.034,.463,z,.425,.074,.077);
    plate(tub,metal,Y,.466,.508,s*1.081,0,.333,1.509,.067);
    for(let i=-6;i<=6;i++) box(tub,steel,1.124*s,.514,i*.108,.18,.014,.038);
    link(tub,dark,[1.228*s,.49,-.697],[1.228*s,.49,.697],.039);
    box(tub,rim,.998*s,.671,0,.024,.028,1.643);
    box(tub,bronze,s*.934,1.26,-.147,.164,1.11,.09);
    box(tub,armour,s*.965,1.258,-.147,.141,1.077,.065);
    // Front pillar and the rear edge of the cab.
    slab(tub,sand,X,.826*s,1.003*s,[[.777,.7],[.83,.7],[1.013,1.128],[.928,1.242],[.662,1.843],[.51,1.843],[.777,1.219]]);
    slab(tub,sand,X,.828*s,1.003*s,[[-1.18,1.09],[-.993,1.082],[-.993,1.843],[-1.129,1.843]]);
  }
  box(tub,bronze,0,1.469,-1.073,1.886,.74,.101);
  box(tub,olive,0,1.111,-1.054,1.78,.383,.087);
  box(tub,shadow,0,.731,-.077,1.774,.063,1.888);
  // Cockpit, center tunnel and four canvas seats behind the operating doors.
  const cab=part('Cabin seats and controls');
  plate(cab,olive,Z,-.99,.763,0,.881,.654,.308,.052);
  plate(cab,bronze,X,-.873,.873,.725,1.086,.335,.334,.026);
  plate(cab,dark,X,-.887,.887,.72,1.213,.354,.109,.025);
  for(const s of sides) for(const a of sides) {
    const z=a===1?.156:-.682;
    box(cab,dark,s*.588,.823,z,.448,.182,.462);
    plate(cab,canvas,Y,.88,1.013,s*.588,z,.47,.476,.054);
    plate(cab,olive,X,s*.347,s*.824,z-.193,1.154,.126,.481,.036);
    plate(cab,canvas,X,s*.365,s*.802,z-.123,1.177,.07,.371,.021);
    for(const d of sides) disk(cab,metal,Y,1.362,1.459,s*.588+d*.102,z-.178,.016,6);
    plate(cab,canvas,Z,z-.249,z-.126,s*.588,1.475,.293,.143,.036);
  }
  link(cab,dark,[.566,1.119,.625],[.566,1.249,.392],.035);
  const steering=part('Steering wheel',.566,1.249,.392,cab);
  steering.rotation.x=.56;
  const grip=ring(0,0,.156,12);
  grip.forEach(([x,y],i)=>link(steering,rubber,[x,y,0],[...grip[(i+1)%grip.length],0],.017,6));
  for(const [x,y] of ring(0,0,.155,3,.43)) link(steering,metal,[0,0,0],[x,y,0],.017,5);
  disk(steering,dark,Z,-.036,.024,0,0,.045,7);
  for(let i=0;i<5;i++){
    disk(cab,dark,Z,.54,.565,i*.136-.28,1.117,.056);
    disk(cab,steel,Z,.537,.542,i*.136-.28,1.117,.041);
  }
  link(cab,metal,[.112,1.02,.246],[.145,1.222,.17],.017);
  disk(cab,rubber,Y,1.196,1.258,.145,.17,.037,7);

  function door(s,a) {
    const front=a===1;
    const hinge=front?.774:-.194;
    const p=part('Door '+a+' '+s,s*1.015,0,hinge);
    const side=(m,d1,d2,c)=>slab(p,m,X,s*d1,s*d2,c);
    const layer=(m,d1,d2,z,y,w,h,r=0)=>plate(p,m,X,s*d1,s*d2,z,y,w,h,r);
    const outline=front?
      [[-.865,.722],[-.012,.722],[-.012,1.209],[-.274,1.788],[-.865,1.788]]:
      [[-.574,.722],[-.012,.722],[-.012,1.788],[-.79,1.788],[-.79,1.138],[-.57,.933]];
    // The trailing corner of the back door is relieved for the wheel arch.
    const inner=front?
      [[-.846,.741],[-.033,.741],[-.033,1.201],[-.289,1.767],[-.846,1.767]]:
      [[-.553,.741],[-.033,.741],[-.033,1.767],[-.768,1.767],[-.768,1.147],[-.553,.941]];
    side(rubber,-.124,.008,outline);
    side(sand,.006,.036,inner);
    side(olive,-.134,-.12,inner);
    layer(armour,.034,.054,front?-.441:-.403,1.223,front?.78:.687,.054,.011);
    const wd=front?
      [[-.799,1.279],[-.138,1.279],[-.138,1.314],[-.331,1.714],[-.799,1.714]]:
      rect(-.403,1.497,.617,.435,.057);
    const glass=front?
      [[-.746,1.331],[-.203,1.331],[-.359,1.663],[-.746,1.663]]:
      rect(-.403,1.497,.514,.332,.026);
    side(armour,.035,.077,wd);
    side(dark,.076,.082,glass);
    side(pane,.08,.084,front?
      [[-.728,1.349],[-.233,1.349],[-.371,1.645],[-.728,1.645]]:
      rect(-.403,1.497,.48,.296,.022));
    side(sky,.083,.085,front?
      [[-.722,1.451],[-.311,1.521],[-.376,1.639],[-.722,1.639]]:
      [[-.635,1.398],[-.171,1.474],[-.171,1.619],[-.191,1.639],[-.615,1.639],[-.635,1.617]]);
    const g=front?-.656:-.532;
    side(glint,.084,.086,[[g,1.494],[g+.054,1.502],[g+.137,1.636],[g+.081,1.636]]);
    side(pane,-.135,-.137,glass);
    const panel=front?-.44:-.307, w=front?.71:.424;
    layer(armour,.035,.049,panel,.962,w,.345,.036);
    layer(sand,.048,.056,panel,.962,w-.065,.277,.025);
    const handle=front?-.709:-.631;
    layer(dark,.036,.065,handle,1.16,.173,.074,.021);
    layer(metal,.065,.097,handle,1.168,.126,.027,.005);
    layer(metal,-.133,-.176,-.3,1.143,.215,.045,.013);
    for(const d of sides) {
      for(const h of [.801,1.129]) {
        disk(p,bronze,X,s*.054,s*.064,panel+d*(w*.5-.045),h,.014,6);
      }
    }
    for(const y of [.818,1.124]) {
      layer(armour,.035,.075,-.071,y,.149,.07,.013);
      disk(p,bronze,Y,y-.067,y+.067,s*.065,-.013,.026,7);
      disk(p,metal,X,s*.073,s*.083,-.113,y,.016,6);
    }
    if(front) {
      // Mirror and both braces swing with the leaf.
      link(p,dark,[s*.056,1.217,-.087],[s*.245,1.369,-.024],.017);
      link(p,dark,[s*.067,1.373,-.201],[s*.245,1.369,-.024],.017);
      plate(p,dark,Z,-.056,.021,s*.249,1.46,.172,.264,.026);
      plate(p,armour,Z,.019,.046,s*.249,1.46,.147,.223,.019);
      plate(p,glint,Z,-.061,-.053,s*.249,1.46,.147,.223,.019);
    }
  }
  for(const s of sides) for(const a of sides) door(s,a);

  const windshield=part('Split windscreen',0,1.18,.925);
  windshield.rotation.x=-.422;
  plate(windshield,sand,Z,-.093,0,0,.341,1.944,.717,.054);
  for(const s of sides){
    const u=.464*s;
    plate(windshield,bronze,Z,.001,.024,u,.354,.897,.584,.052);
    plate(windshield,dark,Z,.023,.041,u,.354,.827,.514,.035);
    plate(windshield,pane,Z,.04,.046,u,.354,.781,.466,.03);
    const reflection=[[-.379,.324],[.377,.224],[.377,.553],[.35,.58],[-.352,.58],[-.379,.552]];
    slab(windshield,sky,Z,.045,.047,reflection.map(([x,y])=>[u+x,y]));
    for(const d of [-.239,-.099]){
      const t=d<-.1?.081:.028;
      slab(windshield,glint,Z,.046,.048,[[u+d,.31],[u+d+t,.302],[u+d+t+.193,.58],[u+d+.191,.58]]);
    }
    plate(windshield,pane,Z,-.098,-.092,u,.354,.813,.513,.028);
    // Asymmetric parked blades.
    disk(windshield,dark,Z,.023,.074,u+s*.29,.084,.038,8);
    link(windshield,metal,[u+s*.29,.084,.071],[u+s*.02,.179,.078],.014);
    link(windshield,dark,[u+s*.306,.151,.079],[u-s*.248,.206,.079],.019);
    for(const x of [.047,.884]) for(const y of [.074,.626])
      disk(windshield,metal,Z,.022,.034,x*s,y,.014,6);
  }
  const bonnet=part('Vented bonnet');
  box(bonnet,armour,0,.908,1.46,1.16,.411,1.354);
  loft(bonnet,sand,Z,[
    [.808,rect(0,1.124,1.906,.166,.039)],
    [1.012,rect(0,1.133,1.967,.177,.031)],
    [2.143,rect(0,1.073,1.975,.147,.033)],
    [2.176,rect(0,1.074,1.911,.103,.021)]
  ]);
  const hood=part('Ducted engine cover',0,1.222,1.008);
  hood.rotation.x=.066;
  plate(hood,armour,Y,-.018,.012,0,.519,1.201,1.027,.058);
  plate(hood,bronze,Y,.009,.027,0,.398,.997,.599,.039);
  plate(hood,dark,Y,.025,.032,0,.398,.938,.548,.025);
  for(let i=0;i<10;i++) box(hood,armour,0,.047,.158+.0533*i,.948,.027,.021);
  box(hood,sand,0,.061,.397,.033,.018,.555);
  for(const s of sides) {
    plate(hood,rim,Y,.002,.032,s*.544,.536,.057,.895,.025);
    plate(hood,armour,Y,-.011,.022,s*.76,.739,.263,.431,.051);
    // Fitted lifting eyes on the hood shoulders.
    for(const dz of [-.081,.081]) disk(hood,bronze,Y,.022,.096,s*.731,.794+dz,.022,7);
    link(hood,metal,[s*.731,.093,.709],[s*.731,.093,.879],.021);
    box(bonnet,metal,s*.999,1.132,1.193,.044,.16,.079);
    box(bonnet,bronze,s*1.024,1.143,1.193,.017,.079,.101);
    box(bonnet,dark,s*1.029,1.124,1.193,.026,.024,.124);
    plate(bonnet,dark,Z,2.006,2.118,s*.882,1.178,.185,.137,.025);
    plate(bonnet,bronze,Z,2.009,2.124,s*.882,1.193,.183,.107,.025);
    plate(bonnet,amber,Z,2.12,2.14,s*.882,1.184,.124,.049,.011);
  }

  const nose=part('Recessed radiator and marker lights');
  plate(nose,armour,Z,2.077,2.176,0,.866,2.018,.514,.049);
  plate(nose,sand,Z,2.174,2.189,0,.869,1.201,.471,.046);
  for(let i=-3;i<=3;i++) {
    const x=i*.153;
    plate(nose,bronze,Z,2.188,2.2,x,.872,.121,.385,.041);
    plate(nose,dark,Z,2.199,2.207,x,.872,.087,.343,.029);
    for(let j=0;j<5;j++) box(nose,metal,x,.754+j*.06,2.208,.079,.011,.006);
  }
  for(const s of sides) {
    const x=s*.795;
    plate(nose,bronze,Z,2.174,2.192,x,.881,.358,.401,.033);
    cone(nose,dark,Z,x,.917,[[2.189,.158],[2.229,.149],[2.237,.125]]);
    disk(nose,steel,Z,2.23,2.245,x,.917,.118,14);
    cone(nose,lamp,Z,x,.917,[[2.244,.106],[2.26,.096],[2.269,.066]],14);
    plate(nose,dark,Z,2.184,2.214,x,.729,.258,.058,.016);
    plate(nose,amber,Z,2.213,2.23,x,.729,.186,.036,.012);
    disk(nose,dark,X,1.03*s,1.062*s,2.073,.908,.062,9);
    disk(nose,amber,X,1.057*s,1.072*s,2.073,.908,.043,9);
  }
  const guard=part('Brush guard and recovery bumper');
  plate(guard,dark,Z,2.147,2.392,0,.544,2.185,.215,.06);
  plate(guard,metal,Z,2.39,2.406,0,.538,2.086,.148,.043);
  plate(guard,armour,Z,2.406,2.43,0,.551,.821,.171,.022);
  plate(guard,dark,Z,2.426,2.448,0,.551,.573,.09,.036);
  plate(guard,steel,Z,2.447,2.456,0,.551,.424,.044,.018);
  for(const s of sides) {
    const x=s*.587;
    slab(guard,metal,X,x-.046,x+.046,[[2.224,.616],[2.389,.578],[2.398,1.165],[2.359,1.218],[2.297,1.218],[2.26,1.039]]);
    for(const z of [.459,.789,.97]) disk(guard,steel,Z,2.404,2.428,s*z,.553,.023,6);
    // Side wings wrap around the headlight buckets.
    link(guard,dark,[x,1.135,2.338],[s*1.016,1.135,2.295],.033,8);
    link(guard,dark,[s*1.016,1.135,2.295],[s*1.082,1.046,2.293],.033,8);
    link(guard,dark,[s*1.082,1.046,2.293],[s*1.082,.727,2.293],.033,8);
    link(guard,dark,[s*1.082,.727,2.293],[s*1.016,.657,2.293],.033,8);
    link(guard,dark,[s*1.016,.657,2.293],[x,.657,2.338],.033,8);
    link(guard,metal,[s*.983,1.136,2.301],[s*.983,.658,2.301],.019);
    plate(guard,armour,Z,2.402,2.492,s*.644,.522,.114,.137,.021);
    const loop=ring(s*.644,.447,.068,8);
    loop.forEach(([u,v],i)=>link(guard,red,[u,v,2.488],[...loop[(i+1)%8],2.488],.018,6));
    disk(guard,steel,X,s*.55,s*.731,2.465,.522,.026,7);
  }
  for(const y of [.691,.931,1.194]) link(guard,dark,[-.61,y,2.325],[.61,y,2.325],y>1?.043:.031,9);
  for(const x of [-.31,.31]) box(guard,metal,x,.934,2.317,.036,.499,.047);

  const roof=part('Cab roof and cupola');
  plate(roof,dark,Y,1.785,1.838,0,-.221,2.032,1.794,.066);
  loft(roof,sand,Y,[
    [1.821,rect(0,-.218,2.098,1.854,.08)],
    [1.858,rect(0,-.218,2.098,1.854,.08)],
    [1.889,rect(0,-.218,2.01,1.79,.073)]
  ]);
  for(const s of sides){
    plate(roof,armour,Y,1.883,1.933,s*.854,-.202,.064,1.581,.026);
    plate(roof,rim,Y,1.889,1.913,s*.717,-.202,.049,1.529,.021);
    for(const z of [-.88,.431]) {
      for(const d of sides) disk(roof,bronze,Y,1.884,1.965,s*.918,z+.063*d,.013,5);
      link(roof,metal,[s*.918,1.967,z-.074],[s*.918,1.967,z+.074],.014);
    }
  }
  const hatch=part('Sealed roof access hatch',0,1.886,-.234);
  cone(hatch,bronze,Y,0,0,[[0,.587],[.062,.555],[.069,.49]],16);
  disk(hatch,dark,Y,.064,.087,0,0,.467,16);
  cone(hatch,armour,Y,0,0,[[.085,.454],[.134,.454],[.155,.411]],16);
  disk(hatch,sand,Y,.15,.16,0,0,.358,16);
  for(const [x,z] of ring(0,0,.513,12)) disk(hatch,metal,Y,.064,.087,x,z,.023,6);
  for(const s of sides) {
    plate(hatch,bronze,Y,.107,.174,s*.168,-.38,.119,.219,.018);
    disk(hatch,metal,X,s*.078,s*.259,-.421,.159,.039,8);
    box(hatch,bronze,s*.109,.189,.164,.043,.074,.042);
  }
  link(hatch,metal,[-.126,.228,.164],[.126,.228,.164],.021);

  const rear=part('Slantback cargo bay and tow fittings');
  slab(rear,armour,X,-.977,.977,[[-2.144,1.069],[-1.063,1.064],[-1.065,1.826],[-1.113,1.826],[-2.144,1.147]]);
  box(rear,armour,0,.93,-1.638,1.317,.424,.984);
  plate(rear,sand,Z,-2.191,-2.106,0,.882,2.049,.548,.062);
  const slope=part('Ribbed rear hatch',0,1.489,-1.633);
  slope.rotation.x=-.588;
  plate(slope,bronze,Y,-.042,.021,0,0,1.852,1.23,.042);
  plate(slope,sand,Y,.02,.047,0,0,1.731,1.164,.035);
  for(const s of sides) {
    plate(slope,armour,Y,.04,.089,s*.794,0,.078,1.093,.03);
    for(const x of [.218,.396,.574]) plate(slope,armour,Y,.044,.069,s*x,.215,.078,.627,.032);
    plate(slope,bronze,Y,.026,.067,s*.51,.546,.26,.135,.024);
    disk(slope,metal,X,s*.355,s*.667,.57,.071,.037,8);
    plate(slope,dark,Y,.046,.071,s*.62,-.36,.185,.257,.024);
    plate(slope,armour,Y,.071,.112,s*.62,-.327,.162,.12,.014);
    // Side gusset with pressed corrugations.
    slab(rear,sand,X,s*.975,s*.996,[[-1.945,1.17],[-1.139,1.17],[-1.139,1.705]]);
    slab(rear,bronze,X,s*.995,s*1.012,[[-1.764,1.223],[-1.214,1.223],[-1.214,1.551]]);
    slab(rear,armour,X,s*1.011,s*1.023,[[-1.683,1.242],[-1.233,1.242],[-1.233,1.51]]);
    for(const z of [-1.85,-1.155]) disk(rear,metal,X,s*.995,s*1.011,z,1.192,.018,6);
    for(const x of [.802,.949]) {
      disk(rear,dark,Z,-2.223,-2.19,s*x,.922,.067);
      disk(rear,x>.85?amber:red,Z,-2.237,-2.22,s*x,.922,.048,9);
    }
    plate(rear,dark,Z,-2.222,-2.19,.867*s,.746,.224,.092,.026);
    plate(rear,red,Z,-2.235,-2.221,.867*s,.746,.189,.064,.014);
  }
  plate(rear,metal,Z,-2.336,-2.089,0,.543,2.16,.184,.048);
  plate(rear,armour,Z,-2.343,-2.332,0,.544,1.978,.116,.027);
  for(const s of sides) for(const x of [.265,.78,.916])
    disk(rear,steel,Z,-2.361,-2.341,s*x,.544,.02,6);
  plate(rear,dark,Z,-2.386,-2.307,0,.437,.351,.206,.04);
  disk(rear,steel,Z,-2.416,-2.374,0,.434,.061,7);
  plate(rear,dark,Z,-2.323,-2.118,.155,.861,.257,.688,.051);
  disk(rear,metal,Z,-2.403,-2.168,.155,1.149,.156,10);
  const spare=part('Rear spare',.155,1.149,-2.341);
  spare.rotation.y=Math.PI;
  wheel(spare,true);

  // Carrier and pressed steel can, with two cinch straps.
  const can=part('Supply can',-.588,1.002,-2.31);
  box(can,metal,0,-.289,.01,.401,.075,.283);
  plate(can,olive,Z,-.091,.102,0,0,.319,.502,.042);
  plate(can,canvas,Z,-.106,-.085,0,-.008,.267,.425,.024);
  for(const s of sides){
    link(can,olive,[s*.115,-.192,-.112],[-s*.115,.172,-.112],.019);
    box(can,dark,s*.131,-.023,-.113,.032,.469,.023);
    box(can,metal,s*.131,.214,.018,.032,.031,.286);
    box(can,olive,s*.087,.277,.002,.037,.104,.062);
  }
  box(can,olive,0,.331,0,.213,.042,.064);
  box(can,bronze,0,-.051,-.136,.319,.068,.027);
  box(can,steel,-.06,-.051,-.153,.079,.057,.015);

  const pouch=part('Canvas field pouch and girth straps',1.012,1.319,-1.389);
  plate(pouch,olive,X,-.031,.153,0,0,.405,.286,.046);
  plate(pouch,canvas,X,.024,.169,0,.012,.387,.254,.039);
  plate(pouch,olive,X,.005,.186,0,.097,.412,.143,.034);
  plate(pouch,canvas,X,-.016,.196,0,.116,.404,.114,.021);
  for(const z of [-.123,.123]) {
    box(pouch,shadow,.182,-.058,z,.032,.183,.038);
    box(pouch,bronze,.198,.077,z,.022,.181,.042);
    box(pouch,bronze,.084,.172,z,.239,.026,.042);
    box(pouch,metal,.208,-.021,z,.025,.062,.063);
    box(pouch,steel,.223,-.019,z,.012,.021,.048);
  }

  const snorkel=part('Cowl air intake',.793,1.183,.987);
  cone(snorkel,bronze,Y,0,0,[[0,.123],[.105,.123],[.144,.079],[.382,.079]],10);
  disk(snorkel,dark,Y,.356,.473,0,0,.115,10);
  cone(snorkel,armour,Y,0,0,[[.461,.145],[.51,.145],[.541,.108]],10);
  disk(snorkel,metal,Y,.386,.401,0,0,.119,10);
  disk(snorkel,metal,Y,.418,.433,0,0,.119,10);
  const aerial=part('Flexible whip and spring mount',.959,1.292,-1.736);
  box(aerial,armour,.044,-.017,.019,.158,.189,.204);
  disk(aerial,dark,Y,.055,.19,.08,0,.05,8);
  for(let i=0;i<4;i++) disk(aerial,steel,Y,.085+i*.026,.097+i*.026,.08,0,.054,8);
  link(aerial,dark,[.08,.19,0],[.09,1.009,-.23],.011);
  link(aerial,bronze,[.09,1.009,-.23],[.09,1.058,-.244],.018);

  for(const [g,batches] of paths) for(const [m,{v,uv}] of batches) {
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.computeVertexNormals();
    const mesh=new T.Mesh(geom,m);
    mesh.name=g.name+' • '+m.name;
    g.add(mesh);
  }
  // Ground pivot at the midpoint between the tire carrier and the tow eyes.
  for(const group of root.children) group.position.z+=.0465;
  return root;
}

export function setState(root,active) {
  for(const s of [-1,1]) {
    for(const a of [-1,1]) root.getObjectByName('Door '+a+' '+s).rotation.y=active?-s*(a===1?.99:.91):0;
    root.getObjectByName('Steering '+s).rotation.y=active?.36:0;
  }
  root.getObjectByName('Steering wheel').rotation.z=active?-.76:0;
}
