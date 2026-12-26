import * as T from 'three';

// Cold wreckage. Local +Z is forward on both the tub and the fallen turret.
export const view = [1.17, 1.19, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'M057 • The hollow crown';
  const pi = Math.PI, tau = 2 * pi, {sin,cos} = Math;
  const vec = (x, y, z) => new T.Vector3(x,y,z);
  const sides = [-1,1];
  const X=vec(1,0,0), Y=vec(0,1,0), Z=vec(0,0,1);
  let seed = 275271;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rand()*a.length)];
  function coat(name,color,metalness=.18,roughness=.79) {
    return new T.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  }
  const field=coat('Dusty olive',0x737751), pale=coat('Sun bleached paint',0x999678),
    shadow=coat('Old green',0x4a5241), green=coat('Field green',0x61694a),
    stripe=coat('Faded ochre',0xd89a47,.14), ivory=coat('Old enamel',0xe4d5ae),
    tire=coat('Carbon rubber',0x292a29,.02,.94), ash=coat('Coal ash',0x393434,.12,.94),
    ink=coat('Deep soot',0x17191b,.02,.97), black=coat('Scorched metal',0x26272a,.32,.89),
    steel=coat('Oxide scale',0x484747,.52,.73), iron=coat('Rolled steel',0x626466,.62,.68),
    bright=coat('Raw edges',0xa9a08e,.61,.58), bronze=coat('Baked primer',0x955337,.35,.75),
    rust=coat('Red ochre',0xb7633b,.22,.86), sienna=coat('Heat bloom',0x684031,.32,.83),
    dirty=coat('Burnt umber',0x48312a,.28,.84), glass=coat('Sight',0x345265,.45,.22),
    amber=coat('Amber lens',0xf49c46,.3,.36), red=coat('Reflector',0xad422c,.3,.4);

  // Build each assembly in material batches. Facets get planar UVs in metres.
  const parts = new Map();
  let group;
  function part(name) {
    group = new T.Group();
    group.name = name;
    parts.set(group,new Map());
    root.add(group);
    return group;
  }
  function face(mat, vertices, inner=null, tints=null) {
    const batch=parts.get(group);
    if(!batch.has(mat)) batch.set(mat,{position:[],normal:[],color:[],uv:[]});
    const b=batch.get(mat);
    for(let i=1;i<vertices.length-1;i++){
      const indices=[0,i,i+1], [a,d,e]=indices.map(k=>vertices[k]);
      const u=d.clone().sub(a), n=u.clone().cross(e.clone().sub(a));
      if (n.lengthSq()<1e-16) continue;
      n.normalize();
      if(inner && n.dot(a.clone().sub(inner))<0) {
        n.negate(); indices.reverse();
      }
      u.normalize();
      const v=n.clone().cross(u);
      for(const k of indices){
        const p=vertices[k], c=tints?.[k]??1;
        b.position.push(...p);
        b.normal.push(...n);
        b.uv.push(p.dot(u),p.dot(v));
        b.color.push(c,c,c);
      }
    }
  }
  function solid(mat,rings,top=mat,edge=null) {
    const mid=vec(0,0,0);
    let count=0;
    rings.forEach(r=>r.forEach(p=>{mid.add(p);count++}));
    mid.divideScalar(count);
    face(mat,rings[0],mid);
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        face(edge?.(i,j)??mat,[a[j],a[k],b[k],b[j]],mid);
      }
    }
    face(top,rings.at(-1),mid);
  }
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
  function box(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const euler=new T.Euler(rx,ry,rz,'YXZ'), at=vec(x,y,z);
    solid(mat,sides.map(s=>corners.map(([a,b])=>
      vec(a*w/2,s*h/2,b*d/2).applyEuler(euler).add(at))));
  }
  function beam(mat,p,q,w,h=w) {
    const l=q.clone().sub(p).normalize(),u=(Math.abs(l.x)<.8?X:Y).clone().cross(l).normalize(),v=l.clone().cross(u);
    solid(mat,[p,q].map(c=>corners.map(([a,b])=>c.clone().addScaledVector(u,a*w/2).addScaledVector(v,b*h/2))));
  }
  // Revolution profiles run from the back centre outwards, then towards the face.
  function turn(p,axis,profile,materials,n=12,angle=0,end=tau) {
    const a=axis.clone().normalize(),u=(Math.abs(a.z)<.8?Z:X).clone().cross(a).normalize(),v=a.clone().cross(u);
    const loops=profile.map(([h,r])=>Array.from({length:n+1},(_,i)=>{
      const t=angle+i*end/n;
      return p.clone().addScaledVector(a,h).addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t));
    }));
    for(let k=1;k<loops.length;k++)for(let j=0;j<n;j++)
      face(Array.isArray(materials)?materials[k-1]:materials,[loops[k-1][j],loops[k-1][j+1],loops[k][j+1],loops[k][j]]);
  }
  const disc=(mat,c,a,r,d,n=12)=>turn(c,a,[[-d/2,0],[-d/2,r],[d/2,r],[d/2,0]],mat,n);
  const band=(mat,c,a,r,d,t,n=16)=>turn(c,a,[[-d/2,r-t],[-d/2,r],[d/2,r],[d/2,r-t],[-d/2,r-t]],mat,n);
  function loft(mat,outline,layers,roof=mat,edges) {
    solid(mat,layers.map(([y,s=1,t=s,x=0,z=0])=>outline.map(([u,v])=>vec(u*s+x,y,v*t+z))),roof,edges);
  }
  function clipped(x,z,w,d,b) {
    const a=w/2,c=d/2;
    return [[-a+b,-c],[a-b,-c],[a,-c+b],[a,c-b],[a-b,c],[-a+b,c],[-a,c-b],[-a,-c+b]].map(([u,v])=>[x+u,z+v]);
  }
  function plate(mat,x,y,z,w,h,d,b=.07,cap=mat) {
    loft(mat,clipped(0,0,w,d,b),[[y-h/2,1,1,x,z],[y+h/2,1,1,x,z]],cap);
  }
  // Uneven paint loss on a specified surface. A broad oxide halo around an exposed core.
  function flake(p,u,v,w,h,skin=bronze,core=ash) {
    const normal=u.clone().cross(v).normalize();
    const ring=Array.from({length:7},(_,i)=>{
      const r=.63+.5*rand(),a=i*tau/7;
      return p.clone().addScaledVector(u,w*cos(a)*r).addScaledVector(v,h*sin(a)*r);
    });
    face(skin,ring);
    if(core) face(core,ring.map(a=>p.clone().lerp(a,.62).addScaledVector(normal,.003)));
  }

  // Lower tub and inner drive arms
  part('Tub and broken running gear');
  loft(shadow,clipped(0,0,2.4,6.34,.26),[[.21,.83,.8],[.69,1],[.81,1]],black);
  for(const s of sides){
    box(ink,s*1.08,.94,.04,.18,.52,5.45);
    const axis=vec(s,0,0);
    for(let i=0;i<6;i++){
      const damaged=s===1&&i===4;
      const z=-2.125+i*.85, y=damaged?.523:.514, x=s*(damaged?1.55:1.445);
      const a=damaged?vec(.965,.22,.09).normalize():axis;
      const p=vec(x,y,z);
      const shell=s===1&&i===2 || damaged?bronze:i%2?shadow:green;
      beam(steel,vec(s*1.12,.77,z-.23),p,.14);
      turn(p,a,[[-.19,0],[-.19,.368],[-.155,.404],[.157,.404],[.19,.37],[.19,.335],[.202,.318],[.17,.27],[.17,.13],[.22,.11],[.22,0]],
        [ash,tire,tire,ash,tire,iron,shell,shell,steel,black],14);
      disc(i===3?iron:shell,p.clone().addScaledVector(a,.234),a,.085,.04,8);
      for(let j=0;j<6;j++){
        const t=j*pi/3+.3*i;
        const offset=vec(0,.202*sin(t),.202*cos(t)).applyQuaternion(new T.Quaternion().setFromUnitVectors(X,a));
        const bolt=p.clone().addScaledVector(a,.179).add(offset);
        disc(i===2?black:steel,bolt,a,.035,.024,5);
      }
    }
    for(const e of sides){
      const p=vec(s*1.445,.735,e*2.896);
      turn(p,axis,[[-.18,0],[-.18,.333],[.16,.333],[.2,.304],[.2,.255],[.16,.23],[.16,.123],[.237,.098],[.237,0]],
        [black,steel,iron,e===1?field:bronze,steel,e===1?green:shadow,iron,steel],14);
      for(let i=0;i<8;i++) {
        const a=i*pi/4;
        disc(ink,vec(s*1.616,.735+.185*cos(a),e*2.896+.185*sin(a)),axis,.052,.035,7);
        if(e===-1) box(iron,s*1.511,.735+.36*cos(a),e*2.896+.36*sin(a),.22,.08,.092,a);
      }
      disc(bright,p.clone().addScaledVector(axis,.24),axis,.055,.022,6);
    }
  }

  // Track shoes follow two distinct, piecewise paths. The starboard chain spills onto the ground.
  part('Port track and thrown shoes');
  function run(points,count,width=.566) {
    const curve=new T.CurvePath();
    for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(points[i-1],points[i]));
    let a=points[0];
    const length=curve.getLength()/count;
    for(let i=1;i<=count;i++){
      const b=curve.getPoint(i/count);
      const c=a.clone().lerp(b,.5), direction=b.clone().sub(a).normalize();
      const flat=Math.abs(direction.x)>.005;
      const side=flat?Y.clone().cross(direction).normalize():X.clone();
      const inner=direction.clone().cross(side).normalize();
      const step=(sideOffset,depth,advance)=>c.clone().addScaledVector(side,sideOffset).addScaledVector(inner,depth).addScaledVector(direction,advance);
      const tile=(mat,w,d,h,z=0)=>solid(mat,sides.map(s=>corners.map(([k,j])=>step(k*w/2,h+s*d/2,j*length*.463+z))));
      tile(pick([steel,steel,ash,steel,dirty]),width,.062,.011);
      tile(pick([black,tire,tire]),width*.762,.028,-.031);
      if(c.z>2.43 && c.y<.14 && c.x>0){
        solid(iron,[.031,.096].map(k=>corners.map(([u,v])=>step(u*.042,k,v*(.077-k*.437)))));
        for(const s of sides) {
          const pinTop=step(s*.181,.046,-.018);
          disc(i%3?steel:bronze,pinTop,inner,.033,.022,6);
        }
      }
      const pin=step(0,.015,length*.452);
      disc(i%8?iron:bronze,pin,side,.031,width*1.07,5);
      a=b;
    }
  }
  for(const s of sides) {
    const x=1.445*s;
    const rear=[vec(x,1.163,-2.89),vec(x,1.11,-3.1),vec(x,.943,-3.27),vec(x,.73,-3.319),
      vec(x,.49,-3.235),vec(x,.35,-3.08),vec(x,.065,-2.29),vec(x,.057,-2.09)];
    if(s===-1) {
      run([...rear,vec(x,.057,2.148),vec(x,.069,2.29),vec(x,.378,3.09),vec(x,.56,3.25),
        vec(x,.76,3.29),vec(x,.952,3.22),vec(x,1.097,3.06),vec(x,1.13,2.89),
        vec(x,1.023,1.89),vec(x,.978,.33),vec(x,1.045,-1.87),rear[0]],62);
    } else {
      run([vec(x+ .62,.06,-.08),vec(x+.491,.115,-.306),vec(x+.27,.316,-.44),vec(x+.218,.838,-.647),
        vec(x+.07,1.034,-.837),vec(x,1.048,-1.71),...rear,vec(x,.057,2.32),
        vec(x+.014,.057,2.86),vec(x+.144,.057,3.307),vec(x+.48,.057,3.635),
        vec(x+.91,.061,3.71),vec(x+1.23,.069,3.674)],54);
    }
  }

  // A true open fighting compartment, with relief still visible down in the shadows.
  part('Fighting compartment');
  const wellZ=.09;
  const centre=vec(0,1.564,wellZ);
  box(ink,0,.818,wellZ,2.103,.033,2.319);
  for(const s of sides){
    box(shadow,s*1.162,1.188,wellZ,.255,.753,2.46);
    for(let i=-2;i<=2;i++)box(black,s*.984,1.155,wellZ+i*.46,.12,.709,.109);
    box(ash,0,1.18,wellZ+s*1.169,2.08,.754,.145);
    beam(steel,vec(s*.76,.861,-.56),vec(s*.05,1.094,.21),.125,.088);
    beam(black,vec(s*.06,.928,.03),vec(s*.31,1.31,.734),.1,.13);
  }
  disc(black,vec(.32,.884,.013),Y,.292,.094,12);
  band(steel,vec(.32,.94,.013),Y,.215,.044,.037,12);
  box(dirty,-.51,.978,-.12,.371,.294,.526,.26,-.49,.19);
  const rim=(i,r,h)=>vec(r*cos(i*pi/20),h,wellZ+r*sin(i*pi/20));
  const square=(i,h)=>{
    const a=i*pi/20;
    const r=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)));
    return vec(1.297*r*cos(a),h,wellZ+1.24*r*sin(a));
  };
  for(let i=0;i<40;i++) {
    const mat=i%13===0?ash:i%11===0?dirty:green;
    face(mat,[rim(i,.925,1.564),rim(i+1,.925,1.564),square(i+1,1.564),square(i,1.564)],null,
      [.24,.24,.67+.28*rand(),.67+.28*rand()]);
    face(ink,[square(i,1.45),square(i+1,1.45),rim(i+1,.925,1.45),rim(i,.925,1.45)]);
    face(black,[square(i,1.45),square(i,1.564),square(i+1,1.564),square(i+1,1.45)]);
  }
  turn(centre,Y,[[-.231,.855],[-.214,.942],[.028,.942],[.028,1.096],[.085,1.096],[.085,.976],[.113,.945],[.113,.88],[.061,.855],[-.231,.855]],
    [ash,black,ink,steel,ash,iron,bronze,bright,black],40);
  for(let i=0;i<32;i++) {
    const t=tau*i/32;
    const pos=(r,h)=>vec(r*cos(t),h,wellZ+r*sin(t));
    disc(i%4?iron:ink,pos(1.035,1.657),Y,.037,.022,6);
    if(i>3&&i<26)box(i%3?steel:dirty,.84*cos(t),1.481,wellZ+.84*sin(t),.064,.21,.082,0,-t);
  }
  for(let i=0;i<6;i++){
    const angle=.53*i-.27;
    const rootP=vec(.885*cos(angle),1.566,wellZ+.885*sin(angle));
    beam(i%2?bronze:steel,rootP,rootP.clone().add(vec(-.09,.12+rand()*.302,-.08)),.056,.066);
  }

  // Armoured engine cover
  part('Scorched rear deck');
  loft(green,[[-1.297,-1.134],[-1.297,-3.118],[-1.202,-3.243],[1.202,-3.243],[1.297,-3.118],[1.297,-1.134]],
    [[.61,.913,.91],[1.32,1],[1.562,.994,.998]],shadow);
  box(black,0,1.567,-2.152,2.364,.032,1.732);
  for(const s of sides) {
    const x=s*.558;
    plate(s===1?shadow:green,x,1.613,-1.6,1.062,.068,.539,.054);
    for(let i=0;i<3;i++)box(s===1?steel:field,x,1.655,-1.437-i*.149,.865,.045,.057,.13);
    disc(ink,vec(x,1.61,-2.448),Y,.502,.058,20);
    band(s===1?steel:green,vec(x,1.643,-2.448),Y,.51,.047,.05,20);
    for(let j=-4;j<5;j++){
      const dz=j*.097;
      const w=Math.sqrt(.46**2-dz**2);
      if(s===1 && (j===2 || j===3)) {
        const c=vec(x+.114,1.706+j*.063,-2.411+dz);
        beam(j===2?bronze:steel,vec(x-w,1.667,-2.448+dz),c,.053);
        beam(ash,c,vec(x+w,1.667,-2.448+dz),.049);
      } else box(j%3?iron:steel,x,1.667,-2.448+dz,2*w,.06,.044,.38);
    }
    box(black,x,1.16,-3.248,.92,.419,.069);
    for(let i=0;i<5;i++) box(steel,x,1.012+.078*i,-3.301,.861,.039,.143,.31);
    box(shadow,.98*s,.816,-3.131,.336,.239,.28);
    box(red,.98*s,.848,-3.284,.212,.075,.04);
    const at=vec(s*1.074,1.426,-3.202);
    turn(at,vec(0,.25,-1),[[-.142,.143],[.197,.143],[.22,.12],[.22,.095],[.046,.095],[.046,0]],
      [steel,iron,bronze,black,ink],10);
    band(iron,vec(s*.827,.624,-3.03),X,.136,.069,.044,10);
    for(let i=0;i<5;i++) {
      const z=-1.39-rand()*1.52;
      flake(vec(s*1.137,1.589,z),Z,X,.064+rand()*.066,.039,dirty,i%2?black:bronze);
    }
  }
  box(steel,0,1.618,-2.137,.079,.09,1.765);
  for(let i=0;i<3;i++) box(iron,0,1.677,-1.55-.46*i,.108,.029,.078);

  part('Glacis and bent skirt plates');
  // Successive cross sections follow a broad sloping glacis.
  solid(green,[
    [vec(-1.16,.54,1.31),vec(1.16,.54,1.31),vec(1.297,1.564,1.31),vec(-1.297,1.564,1.31)],
    [vec(-1.148,.47,2.864),vec(1.148,.47,2.864),vec(1.297,1.108,2.864),vec(-1.297,1.108,2.864)],
    [vec(-1.134,.827,3.368),vec(1.134,.827,3.368),vec(1.17,.96,3.368),vec(-1.17,.96,3.368)]
  ],shadow,(layer,i)=>i===2?field:i===0?shadow:green);
  const slope=Math.atan(.604/2.058);
  const incline=(x,z,d=.005)=>vec(x,1.564-(z-1.31)*.604/2.058+d,z);
  const slopeV=vec(0,-sin(slope),cos(slope));
  const trim=(mat,x,z,w,h,d,lift)=>box(mat,...incline(x,z,lift),w,h,d,slope);
  trim(shadow,0,1.824,2.51,.056,.927,.019);
  trim(green,0,1.821,2.471,.034,.852,.063);
  for(const s of sides){
    trim(steel,s*1.123,2.755,.053,.044,.908,.014);
    for(let j=0;j<4;j++){
      disc(iron,incline(s*.984,1.516+.206*j,.096),vec(0,cos(slope),sin(slope)),.043,.035,6);
    }
    trim(shadow,s*.854,3.078,.353,.094,.329,.043);
    box(shadow,s*.837,.929,3.365,.216,.18,.191);
    band(steel,vec(s*.837,.911,3.501),X,.122,.091,.048,10);
    box(steel,s*.431,.921,3.38,.5,.074,.054);
    const head=vec(s*1.065,1.226,2.907);
    disc(steel,head,Z,.116,.148,10);
    disc(s===1?ink:ivory,head.clone().addScaledVector(Z,.083),Z,.09,.027,10);
    for(const k of sides)beam(shadow,vec(s*1.065+k*.136,1.11,2.946),vec(s*1.065+k*.136,1.373,2.963),.031);
    box(shadow,s*1.065,1.376,2.963,.303,.031,.034);
  }
  // A closed driver blister, a torn-off sight and a much-scuffed diagonal unit stripe.
  const driver=incline(-.473,1.798,.091);
  const normal=vec(0,cos(slope),sin(slope));
  turn(driver,normal,[[-.041,0],[-.041,.378],[.054,.378],[.081,.319],[.081,0]],
    [black,shadow,pale,green],14);
  trim(ash,-.476,1.946,.39,.154,.165,.188);
  trim(field,-.476,1.932,.451,.063,.212,.278);
  trim(glass,-.476,2.025,.282,.066,.043,.164);
  trim(iron,-.461,1.536,.206,.05,.056,.178);
  trim(field,.479,1.726,.579,.058,.39,.117);
  trim(black,.479,1.792,.32,.115,.124,.182);
  for(const [x,w] of [[-.581,.215],[-.403,.057]]){
    trim(stripe,x,2.807,w,.011,1.048,.011);
    box(stripe,x,.918,3.372,w,.09,.011);
  }
  trim(shadow,0,2.317,2.403,.041,.054,.021);
  for(let i=0;i<36;i++) {
    const z=2.467+rand()*.718,x=i<12?-.577+rand()*.181-.094:rand()*1.899-.95;
    flake(incline(x,z,.023+.00018*i),slopeV,X,.018+rand()*.108,.012+.031*rand(),pick([shadow,bronze,pale]),i%3?null:dirty);
  }
  flake(incline(.475,2.683,.039),slopeV,X,.266,.312,bronze,black);
  flake(incline(.475,2.683,.046),slopeV,X,.149,.153,steel,ink);
  for(const s of sides) {
    // The far skirt is still in place. Most of the near one has been ripped away.
    for(let i=0;i<6;i++) {
      if(s===1 && i===2) continue;
      const z=-2.536+i*1.017,burnt=s===1&&i===1;
      const bent=s===1&&i===3;
      const tint=burnt?dirty:i%2?green:field;
      const angle=bent?-.211:burnt?.13:0;
      const y=bent?1.382:1.389;
      box(tint,s*1.497,y,z,.559,.215,.999,angle,0,bent?.188:0);
      box(burnt?ash:shadow,s*1.498,y-.096,z,.62,.073,.985,angle,0,bent?.188:0);
      for(const k of sides)box(burnt?bronze:iron,s*1.496,y+.114-k*.374*sin(angle),z+k*.374*cos(angle),.461,.028,.045,angle,0,bent?.188:0);
      if(i===5) {
        box(amber,s*1.494,1.389,z+.505,.144,.071,.036);
        box(shadow,s*1.504,1.218,z+.53,.618,.086,.452,.529);
      }
      if(i===0 || i===4 || i===5 || (s<0 && i===2)){
        box(shadow,1.492*s,1.51,z,.176,.031,.121);
        beam(steel,vec(s*1.426,1.519,z),vec(s*1.427,1.572,z),.036);
        beam(steel,vec(s*1.559,1.519,z),vec(s*1.559,1.572,z),.036);
        box(iron,s*1.493,1.577,z,.156,.024,.036);
      }
      if(s===1 && i>0 && i<5){
        if(i===3)box(bronze,1.716,1.166,z+.266,.066,.46,.225,.34,-.141,.44);
        continue;
      }
      const x=s*1.812, lean=burnt?.12:s*.029;
      box(black,x,1.031,z,.056,.709,.972,0,0,lean);
      box(tint,x+s*.035,1.121,z,.074,.507,.954,0,0,lean);
      box(shadow,x+s*.071,1.325,z,.035,.094,.906,0,0,lean);
      for(const k of sides){
        disc(steel,vec(x+s*.096,1.322,z+k*.332),vec(s,0,0),.041,.028,6);
        box(steel,x+s*.039,.906,z+k*.31,.101,.093,.118);
      }
      if(i===5) {
        box(stripe,x+s*.076,1.106,z-.153,.019,.327,.168);
        box(stripe,x+s*.076,1.106,z+.011,.019,.327,.054);
      }
    }
  }
  // Burned-out bay: sheared plates, hanging cables and buckled inner ribs.
  for(let i=0;i<6;i++) {
    const z=-1.388+.313*i;
    box(i%2?ash:dirty,1.247,1.237,z,.112,.436,.256,0,.093*i,-.091*i);
    if(i>1&&i<5) {
      const h=1.627+rand()*.44;
      solid(i===3?bronze:steel,[0,.041].map(t=>[
        vec(1.231+t,1.348,z-.146),vec(1.231+t,1.348,z+.133),
        vec(1.394+t,h-.153,z+.128),vec(1.511+t,h,z-.101)
      ]));
    }
  }
  beam(sienna,vec(1.71,1.371,-1.082),vec(1.86,1.182,-.344),.058);
  beam(sienna,vec(1.86,1.182,-.344),vec(1.899,.986,-.19),.058);
  beam(steel,vec(1.571,1.323,.056),vec(1.693,1.155,-.363),.044);
  for(let i=0;i<13;i++) {
    const x=1.314+rand()*.342,z=-1.088-.79*rand();
    flake(vec(x,1.5+.002*i,z),Z,X,.037+rand()*.094,.051,black,i%3?ash:null);
  }
  // Stipple the top faces of the side lockers, keeping the wear on the panel seams.
  const previousSeed=seed;
  for(const s of sides)for(const i of [0,2,4,5]){
    if(i===2 && s>0) continue;
    for(let k=0;k<7;k++) {
      const x=s*(1.635+.074*rand()),z=-2.536+i*1.017+.515*rand()-.262;
      flake(vec(x,1.498+k*.00057,z),Z,X,.023+rand()*.064,.009+.028*rand(),
        pick([shadow,pale,bronze,shadow]),k%3?null:steel);
    }
  }
  for(let k=0;k<9;k++){
    const x=.475+.342*sin(.69*k),z=2.685+.269*cos(.69*k);
    flake(incline(x,z,.035+k*.0003),slopeV,X,.046+rand()*.084,.018+rand()*.042,
      k%2?shadow:dirty,k%4?null:bronze);
  }
  seed=previousSeed;

  // Detached turret
  const turret=part('Fallen turret');
  turret.rotation.set(.201,.076,-.231,'YXZ');
  turret.position.set(3.76,0,-.602);
  turn(vec(0,0,0),Y,[[0,0],[0,.846],[.075,.891],[.128,.891],[.145,.957],[.232,.957],[.232,0]],
    [black,steel,bronze,iron,ash,black],24);
  for(let i=0;i<19;i++){
    const a=tau*i/19;
    box(i%3?iron:sienna,.86*cos(a),.081,.86*sin(a),.107,.092,.14,0,-a);
  }
  const cheeks=[[-.84,-1.513],[.84,-1.513],[1.177,-1.193],[1.259,.156],
    [1.062,.828],[.448,1.422],[-.448,1.422],[-1.062,.828],[-1.259,.156],[-1.177,-1.193]];
  loft(green,cheeks,[[.21,.801,.79],[.36,.98,.97],[.621,1],[1.006,.804,.771,0,-.094],[1.044,.775,.73,0,-.094]],
    field,(l,i)=>l===1?shadow:l===2?(i===2?dirty:green):l===4?pale:i===0?shadow:i===3?green:field);
  // Armour brows stand proud of the shell and sweep diagonally into the mantlet.
  for(const s of sides) {
    const mask=[[s*.438,.737],[s*1.044,.322],[s*1.256,.451],[s*1.182,.877],[s*.553,1.526],[s*.431,1.508]];
    loft(s===1?green:field,mask,[[.338,.929,.957],[.593,1,1],[.883,.87,.82],[.936,.846,.78]],field,
      (l,i)=>l===1?shadow:l===2&&i===3?green:l===3?pale:field);
    box(steel,s*.711,.606,1.363,.198,.094,.078,0,.764*s);
    box(iron,s*.741,.61,1.398,.034,.063,.042,0,.764*s);
    const a=vec(s,0,0);
    if(s===1){
      // Blast damage at the near quarter.
      box(black,1.228,.551,-.572,.107,.402,.785,.067,.047,-.053);
      box(dirty,1.251,.678,-.857,.123,.483,.304,-.163,.077,.105);
      for(let j=0;j<5;j++){
        const z=-.667+.107*j, h=.823+rand()*.234;
        beam(j%2?steel:bronze,vec(1.247,.49,z),vec(1.224+rand()*.166,h,z+.069),.047);
      }
      box(ash,1.328,.392,-.516,.141,.124,.912,.23,.18,.03);
      box(steel,1.356,.466,-.278,.17,.271,.495,.274,.205,-.198);
      for(let j=0;j<12;j++)flake(vec(1.288+j*.001,.553+rand()*.16,-.83+rand()*.536),Y,Z,.076,.09,bronze,black);
    } else {
      for(let j=0;j<3;j++){
        const z=-1.016+.428*j;
        box(shadow,1.19*s,.669,z,.249,.408,.413);
        box(green,1.197*s,.866,z,.272,.071,.415);
        box(steel,1.321*s,.775,z,.038,.123,.083);
      }
    }
    beam(steel,vec(s*.974,.887,-.914),vec(s*1.135,.943,-.91),.038);
    beam(steel,vec(s*1.135,.943,-.91),vec(s*1.175,.949,-.221),.036);
    beam(steel,vec(s*1.175,.949,-.221),vec(s*1.008,.889,-.223),.038);
    // Small flared cylindrical covers on the side cheeks.
    box(shadow,s*1.143,.691,.239,.231,.157,.471);
    for(let j=0;j<3;j++) {
      const dir=vec(s*.74,.744,.249+.096*j);
      turn(vec(s*1.213,.752,.123+.143*j),dir,[[-.062,0],[-.062,.061],[.156,.067],[.177,.058],[.177,.048],[.102,.048],[.102,0]],
        [black,steel,iron,bright,ash,ink],8);
    }
  }
  // The rear stowage rack has sagged at one end.
  box(black,0,.501,-1.568,1.938,.098,.481);
  box(shadow,-.421,.718,-1.596,.917,.406,.367);
  box(green,-.421,.932,-1.596,.942,.054,.401);
  box(dirty,.364,.688,-1.616,.474,.343,.272,.063,-.164,-.212);
  for(const x of [-.705,-.16])box(steel,x,.744,-1.595,.053,.454,.428);
  for(let i=0;i<=6;i++){
    const x=-.943+.31*i;
    beam(steel,vec(x,.476,-1.784),vec(x,.939-i*.03,-1.842),.042);
  }
  beam(iron,vec(-.961,.936,-1.842),vec(.931,.755,-1.842),.053);
  beam(steel,vec(-.961,.497,-1.82),vec(.931,.497,-1.82),.063);
  for(const s of sides) {
    beam(steel,vec(.925*s,.501,-1.666),vec(.911*s,.738,-1.217),.068);
    box(steel,s*.947,.631,-1.784,.095,.339,.081);
  }
  // Hatches, bent aerial and exposed hinge. The raised cover is fixed in its damaged position.
  const hatch=vec(.387,1.056,-.315);
  disc(ink,hatch,Y,.374,.026,18);
  turn(hatch,Y,[[-.019,.354],[.055,.414],[.114,.364],[.114,.288],[.026,.288],[.026,.348]],
    [shadow,green,steel,black,ink],18);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    disc(i%2?bright:steel,vec(.387+.321*cos(a),1.175,-.315+.321*sin(a)),Y,.022,.016,6);
  }
  disc(steel,vec(.388,1.178,-.669),X,.058,.301,8);
  const cover=vec(.388,1.453,-.86),up=vec(0,-.567,-.823);
  turn(cover,up,[[-.053,0],[-.053,.256],[-.068,.278],[-.068,.321],[-.036,.362],[.027,.362],[.063,.304],[.063,0]],
    [black,steel,bronze,iron,shadow,pale,green],16);
  disc(steel,cover.clone().addScaledVector(up,-.06),up,.083,.042,8);
  disc(dirty,cover.clone().addScaledVector(up,-.089),up,.047,.038,6);
  for(const s of sides){
    const p=cover.clone().addScaledVector(up,-.064);
    p.x+=s*.166;
    box(steel,...p,.041,.067,.179,-.966);
    disc(bright,p.clone().addScaledVector(up,-.034),up,.022,.018,6);
  }
  const port=vec(-.414,1.058,-.12);
  turn(port,Y,[[-.018,0],[-.018,.408],[.049,.408],[.094,.357],[.094,0]],
    [steel,shadow,pale,green],16);
  box(steel,-.416,1.157,-.443,.247,.052,.114);
  for(const x of [-.504,-.317])box(shadow,x,1.19,-.162,.042,.09,.036);
  box(iron,-.411,1.236,-.162,.227,.031,.037);
  for(const x of [-.729,.79]){
    disc(shadow,vec(x,1.089,-.883),Y,.091,.108,10);
    const tip=vec(x+.108,1.457,-.927);
    beam(steel,vec(x,1.124,-.883),tip,.031);
    beam(steel,tip,tip.clone().add(vec(x>0?.075:-.258,.086,-.189)),.018);
  }
  for(const x of [-.537,.49]){
    box(black,x,1.124,.449,.301,.184,.206);
    box(glass,x,1.129,.55,.271,.096,.048);
    box(shadow,x,1.206,.466,.339,.075,.265);
    box(green,x,1.09,.352,.355,.088,.105);
  }
  box(shadow,.004,1.091,.69,.4,.101,.299);
  box(steel,.004,1.153,.69,.325,.04,.247);
  box(ink,.004,1.185,.69,.221,.045,.162);
  for(let i=0;i<27;i++){
    const x=.191+rand()*.625, z=-1.068+rand()*.887;
    flake(vec(x,1.048+i*.00053,z),Z,X,.072+rand()*.211,.037+rand()*.173,pick([ash,black,dirty,sienna]),i%3?null:bronze);
  }

  // Mantlet, folded dust gaiter, oxidised thermal jacket and deep muzzle recess.
  box(black,0,.683,1.312,.837,.55,.438,.127);
  const gunCentre=vec(0,.689,0);
  turn(gunCentre,Z,[[1.213,0],[1.213,.336],[1.445,.386],[1.599,.327],[1.621,.251],[1.676,.241],[1.746,.276],[1.812,.212],[1.881,.252],[1.961,.184],[2.033,.221],[2.097,.161],[2.097,0]],
    [shadow,green,field,steel,black,tire,ash,tire,ash,tire,ash,steel],12);
  turn(gunCentre,Z,[[2.033,0],[2.033,.139],[2.68,.139],[2.78,.177],[3.302,.177],[3.399,.126],[4.416,.116],[4.481,.149],[4.821,.149],[4.864,.132],[4.864,.09],[4.623,.09],[4.621,0]],
    [steel,green,iron,field,shadow,green,steel,ash,iron,bright,black,ink],12);
  for(const [z,r,d,m] of [[2.18,.166,.131,steel],[2.48,.151,.048,iron],[2.814,.195,.053,shadow],
      [3.223,.191,.064,shadow],[3.529,.142,.145,stripe],[3.671,.139,.04,stripe],
      [3.98,.131,.056,iron],[4.392,.14,.048,steel],[4.711,.156,.061,black]])
    disc(m,vec(0,.689,z),Z,r,d,12);
  box(green,-.32,.941,1.041,.235,.153,.458,.194);
  disc(black,vec(-.29,.853,1.587),Z,.068,.226,9);

  // Rub marks along the armoured sight, patchy carbon and exposed bright edges.
  for(let i=0;i<36;i++) {
    const block=i<18, z=block?-.361-rand()*.717:.179+rand()*.187;
    const x=(block?-.326:0)+.545*rand();
    flake(vec(x,1.047+i*.00031,z),Z,X,.039+rand()*.071,.022+rand()*.105,
      pick([sienna,ash,dirty,bronze,black]),i%4?null:steel);
  }
  for(const s of sides) {
    for(let i=0;i<8;i++) {
      const x=.439+.208*rand(),z=.143-.751*rand();
      if(s===1 && z<.04) continue;
      flake(vec(s*x,1.05+.0012*i,z),Z,X,.07,.04,shadow,i%4?null:pale);
    }
  }
  // Detached panels and small shards in the direction of the failed suspension.
  const debris=part('Scattered fragments');
  const loose=vec(2.537,0,1.741),yaw=-.396;
  function panel(m,x,y,z,w,h,d) {
    const p=vec(x,y,z).applyAxisAngle(Y,yaw).add(loose);
    box(m,...p,w,h,d,0,yaw);
  }
  panel(ash,0,.039,0,.653,.078,.938);
  panel(green,0,.089,0,.571,.055,.919);
  panel(shadow,-.189,.128,0,.096,.041,.887);
  panel(bronze,.217,.124,.163,.118,.037,.542);
  for(const k of sides) disc(iron,vec(-.189,.16,.33*k).applyAxisAngle(Y,yaw).add(loose),Y,.041,.04,6);
  for(let i=0;i<52;i++){
    let x=1.91+rand()*.598,z=-2.252+rand()*3.221;
    if(i<14){x=2.422+rand()*1.182; z=2.36+rand()*.895;}
    if(i>=35){x=-1.775-rand()*.667;z=-1.285+rand()*3.088;}
    if(i>44){x=-.239+rand()*1.887;z=3.529+rand()*.493;}
    const r=.023+.116*rand()**2, a=tau*rand();
    const profile=Array.from({length:5},(_,j)=>[r*cos(a+tau*j/5),.7*r*sin(a+tau*j/5)]);
    loft(pick([black,ash,bronze,steel,shadow,dirty]),profile,[[0,1,1,x,z],[r*(.18+rand()*.64),.55,.79,x+.12*r,z-.22*r]]);
  }
  // Fit both the ring edge and the muzzle to the same floor.
  const local=[];
  for(const b of parts.get(turret).values()){
    const a=b.position;
    for(let i=0;i<a.length;i+=3) {
      local.push([a[i]*sin(turret.rotation.z)+a[i+1]*cos(turret.rotation.z),a[i+2]]);
    }
  }
  let low=0,high=.3;
  for(let i=0;i<24;i++){
    const pitch=(low+high)/2, c=cos(pitch),s=sin(pitch);
    let base=Infinity,tip=Infinity;
    for(const [y,z] of local) {
      if(z>3) tip=Math.min(tip,c*y-s*z);
      else base=Math.min(base,c*y-s*z);
    }
    if(tip>base)low=pitch;
    else high=pitch;
  }
  turret.rotation.x=(low+high)/2;
  // Bake irregular carbon deposits into the vertex colours over contiguous plates.
  function scorch(data,fallen) {
    for(let k=0;k<data.position.length;k+=3) {
      const x=data.position[k],y=data.position[k+1],z=data.position[k+2];
      const turbulence=.066*sin(18*x+24*z)+.047*sin(13*x-11*z+9*y);
      const radius=fallen
        ? Math.hypot((x-.59)*.861,(y-.83)*1.14,(z+.446)*.724)
        : Math.hypot((x-.453)*.519,(y-1.48)*.909,(z+.389)*.509);
      const edge=T.MathUtils.clamp((radius+turbulence-.196)*1.336,0,1);
      const inside=edge*edge, ember=sin(pi*edge);
      data.color[k]  *=.105+.895*inside+.169*ember;
      data.color[k+1]*=.084+.916*inside+.036*ember;
      data.color[k+2]*=.122+.878*inside+.051*ember;
    }
  }
  for(const [assembly,batches] of parts){
    for(const [material,data] of batches) {
      if(assembly!==debris && material!==ink && material!==black && material!==glass && material!==bright)
        scorch(data,assembly===turret);
      const geo=new T.BufferGeometry();
      for(const key in data)geo.setAttribute(key,new T.Float32BufferAttribute(data[key],key==='uv'?2:3));
      const mesh=new T.Mesh(geo,material);
      mesh.name=assembly.name+' · '+material.name;
      assembly.add(mesh);
    }
  }
  turret.position.y=-new T.Box3().setFromObject(turret,true).min.y;
  const tub=root.children.filter(g=>g!==turret && g!==debris);
  const floor=Math.min(...tub.map(g=>new T.Box3().setFromObject(g,true).min.y));
  tub.forEach(g=>g.position.y-=floor);
  const mid=new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  root.children.forEach(g=>{g.position.x-=mid.x;g.position.z-=mid.z});
  root.updateMatrixWorld(true);
  return root;
}
