import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2;
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function workshop(root) {
  function metal(name, color, metalness=.45, roughness=.42) {
    return new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  }
  function part(mat, geom, x,y,z, axis='y') {
    const o = new THREE.Mesh(geom,mat);
    o.position.set(x,y,z);
    if(axis==='x') o.rotation.z=-PI/2;
    if(axis==='z') o.rotation.x=PI/2;
    if(axis==='-x') o.rotation.z=PI/2;
    if(axis==='-z') o.rotation.x=-PI/2;
    root.add(o);
    return o;
  }
  function turn(mat, profile,x,y,z,axis='y',n=32) {
    return part(mat,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),x,y,z,axis);
  }
  function cyl(mat,r,h,x,y,z,axis='y',n=24,r2=r) {
    return part(mat,new THREE.CylinderGeometry(r2,r,h,n),x,y,z,axis);
  }
  function shape(mat,s,depth,b,x,y,z) {
    const geo=new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:12});
    geo.translate(0,0,-depth/2+b);
    return part(mat,geo,x,y,z);
  }
  function plate(mat,poly,depth,b,x,y,z) {
    const s = new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
    return shape(mat,s,depth,b,x,y,z);
  }
  function block(mat,w,h,d,b,x,y,z) {
    const a=w/2-b, c=h/2-b;
    return plate(mat,[[-a,-c],[a,-c],[a,c],[-a,c]],d,b,x,y,z);
  }
  function rod(mat,r,a,b,n=12,r2=r) {
    const from=V(...a), to=V(...b), t=to.clone().sub(from);
    const center=from.clone().add(to).multiplyScalar(.5);
    const o=cyl(mat,r,t.length(),...center.toArray(),'y',n,r2);
    o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());
    return o;
  }
  function pipe(mat,r,path,steps=18,sides=9) {
    const line=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    return part(mat,new THREE.TubeGeometry(line,steps,r,sides,false),0,0,0);
  }
  function ring(mat,r,t,x,y,z,axis='z',n=32) {
    const o=part(mat,new THREE.TorusGeometry(r,t,6,n),x,y,z);
    if(axis==='x') o.rotation.y=PI/2;
    if(axis==='y') o.rotation.x=PI/2;
    return o;
  }
  function bolt(mat,r,x,y,z,axis='y') {
    cyl(mat,r,r*.82,x,y,z,axis,6);
  }
  return {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt};
}

export const view=[-.49,.32,1];

export function createProp(){
  const root=new THREE.Group();root.name="Cast iron village lift pump";
  const {metal,part,turn,cyl,shape,plate,block,rod,pipe,ring,bolt}=workshop(root);
  const green=metal('Bottle green iron enamel',0x246653,.37,.41);
  const shade=metal('Oil darkened green enamel',0x1c4b42,.4,.47);
  const edge=metal('Weathered green cast edges',0x467e68,.41,.41);
  const gold=metal('Polished yellow brass',0xd7a253,.65,.31);
  const bronze=metal('Water stained bronze',0x9b643a,.64,.4);
  const iron=metal('Blackened wrought iron',0x354248,.63,.45);
  const bore=metal('Wet interior of cast pipe',0x172827,.25,.66);
  const steel=metal('Machined steel pins',0x9ba6a5,.76,.29);
  const oak=metal('Linseed oiled ash handle',0xaf5f2c,.08,.43);
  const casting=metal('Mottled green pedestal',0x327362,.32,.44);
  casting.vertexColors=true;
  oak.vertexColors=true;
  const main=(mat,p,n=48)=>turn(mat,p,0,0,0,'y',n);
  const tone=(x,y,z)=>.98+.036*Math.sin(78*x+57*y+41*z)+.03*Math.sin(178*z+81*y+29*x)+.019*Math.sin(380*x+63*z);
  // Swept rings of the casting. Shared vertices keep the flutes smoothly blended.
  function castingRings(rows,n){
    const xyz=[],rgb=[],idx=[],uv=[];
    rows.forEach((row,i)=>{
      for(let j=0;j<n;j++) {
        const a=TAU*j/n;
        const [x,y,z,highlight]=row(a);
        xyz.push(x,y,z);uv.push(j/n,i/(rows.length-1));
        const v=highlight*tone(x,y,z);
        rgb.push(v*(1+.03*Math.cos(y*28)),v,v*.98);
        if(i>0){
          const t=(i-1)*n+j, next=(i-1)*n+(j+1)%n;
          idx.push(t,next,t+n,next,next+n,t+n);
        }
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return part(casting,g,0,0,0);
  }
  // Bell foot, fixing flange and buttresses.
  main(iron,[[0,0],[.194,0],[.201,.005],[.201,.018],[.196,.023],[0,.023]]);
  main(shade,[[0,.015],[.195,.015],[.202,.022],[.202,.036],[.195,.043],[.165,.043],[.16,.052],[.151,.061],
    [.14,.073],[.13,.09],[.116,.127],[.11,.151],[.111,.18],[0,.18]]);
  main(green,[[.122,.081],[.142,.081],[.145,.085],[.145,.096],[.141,.101],[.133,.105],[.121,.137],[.115,.164],[.11,.165]]);
  ring(edge,.172,.004,0,.044,0,'y',48);
  for(let j=0;j<4;j++){
    const a=(j+.5)*TAU/4,x=.173*Math.cos(a),z=.173*Math.sin(a);
    cyl(iron,.024,.008,x,.046,z,'y',16);
    bolt(bronze,.019,x,.057,z);
    cyl(steel,.011,.007,x,.067,z,'y',10);
    const web=plate(green,[[.098,.047],[.163,.047],[.15,.061],[.119,.146],[.103,.15]],.023,.004,0,0,0);
    web.rotation.y=-a+PI/4;
  }
  // Tapered reed-fluted column, including curved stops cast into both ends.
  const levels=[[.143,.117,0],[.17,.108,0],[.183,.105,.06],[.189,.105,.28],[.2,.104,.82],[.212,.103,1],
    [.26,.099,1],[.31,.0957,1],[.36,.093,1],[.41,.09,1],[.46,.087,1],[.51,.084,1],[.555,.083,1],
    [.578,.082,1],[.592,.081,.74],[.599,.081,.28],[.605,.081,.06],[.625,.081,0]];
  castingRings(levels.map(([y,r,s])=>a=>{
    const groove=Math.pow(.5+.5*Math.cos(12*a),.65)*s;
    const v=r-.008*groove;
    return [Math.sin(a)*v,y,Math.cos(a)*v,.99-.23*groove+.04*Math.sin(12*a)];
  }),96);
  for(const [y,r] of [[.163,.118],[.619,.091]]){
    main(green,[[r-.018,y-.016],[r-.003,y-.016],[r+.004,y-.008],[r+.004,y+.01],[r,y+.019],[r-.015,y+.019]]);
    ring(gold,r+.004,.0035,0,y+.001,0,'y',44);
  }
  main(shade,[[0,.619],[.08,.619],[.081,.655],[.083,.673],[.096,.698],[.112,.717],[.12,.739],[.12,.778],[0,.778]]);
  main(green,[[0,.746],[.12,.746],[.126,.754],[.126,.77],[.121,.776],[.117,.776],
    [.118,.809],[.124,.86],[.124,.992],[.121,1.028],[.116,1.055],[.116,1.079],[0,1.079]]);
  main(bronze,[[.114,.769],[.121,.769],[.121,.79],[.113,.79]]);
  for(const h of [.794,1.044])ring(edge,.12,.0055,0,h,0,'y',48);
  for(const s of [-1,1]){
    block(green,.027,.244,.018,.005,0,.913,s*.119);
    cyl(shade,.044,.034,0,.919,s*.127,'z',28);
    cyl(bronze,.033,.023,0,.919,s*.151,'z',20);
    bolt(gold,.023,0,.919,s*.169,'z');
  }
  // The upper casting has a split cap retained by opposed studs.
  main(shade,[[.102,1.054],[.133,1.054],[.139,1.059],[.139,1.081],[.132,1.085],[.11,1.085]]);
  main(iron,[[0,1.077],[.136,1.077],[.136,1.091],[0,1.091]]);
  main(green,[[0,1.089],[.138,1.089],[.142,1.094],[.142,1.115],[.137,1.12],[.119,1.12],
    [.115,1.135],[.103,1.15],[.087,1.161],[.065,1.166],[0,1.166]]);
  ring(gold,.14,.003,0,1.106,0,'y',44);
  for(let j=0;j<4;j++){
    const a=(j+.5)*TAU/4,x=.131*Math.cos(a),z=.131*Math.sin(a);
    cyl(green,.022,.060,x,1.087,z,'y',16);
    cyl(iron,.011,.1,x,1.088,z,'y',12);
    bolt(bronze,.017,x,1.123,z);
    bolt(iron,.015,x,1.051,z);
  }

  // Tapered goose-neck. Section axes follow the curve to the open mouth.
  const path=new THREE.CatmullRomCurve3([[-.075,.945],[-.17,.948],[-.285,.955],[-.36,.947],
    [-.411,.914],[-.433,.862],[-.434,.813]].map(([x,y])=>V(x,y,0)));
  const sections=[];
  for(let i=0;i<=36;i++){
    const t=i/36,p=path.getPointAt(t),v=path.getTangentAt(t),r=.064-.026*t;
    sections.push(a=>[p.x-v.y*r*Math.cos(a),p.y+v.x*r*Math.cos(a),r*Math.sin(a),1-.075*Math.cos(a)]);
  }
  castingRings(sections,28);
  turn(shade,[[0,.074],[.081,.109],[.086,.118],[.085,.143],[.078,.155],[.065,.162],[.051,.193],[0,.193]],0,.945,0,'-x',32);
  cyl(gold,.085,.012,-.143,.945,0,'x',32);
  // Pierced gusset below the branch and upturned lug for a pail handle.
  const brace=new THREE.Shape();
  brace.moveTo(-.113,.81);brace.bezierCurveTo(-.145,.84,-.192,.859,-.247,.876);
  brace.quadraticCurveTo(-.289,.893,-.313,.912);brace.lineTo(-.119,.916);brace.closePath();
  const eye=new THREE.Path();
  eye.moveTo(-.144,.85);eye.quadraticCurveTo(-.164,.862,-.211,.88);eye.quadraticCurveTo(-.22,.887,-.15,.881);
  eye.quadraticCurveTo(-.136,.877,-.144,.85);eye.closePath();brace.holes.push(eye);
  shape(green,brace,.033,.003,0,0,0);
  pipe(shade,.012,[[-.359,.913,0],[-.377,.953,0],[-.389,.993,0],[-.403,1.021,0],[-.418,1.025,0]],12,10);
  turn(shade,[[0,-.013],[.011,-.01],[.015,0],[.012,.009],[0,.014]],-.418,1.025,0,'y',14);
  turn(green,[[.029,.784],[.044,.784],[.05,.79],[.05,.803],[.044,.811],[.042,.833],[.034,.84]],-.434,0,0);
  turn(bronze,[[.028,.78],[.045,.78],[.047,.784],[.047,.79],[.032,.79],[.03,.809]],-.434,0,0);
  turn(bore,[[0,.813],[.03,.813],[.03,.78],[.028,.78]],-.434,0,0);
  ring(gold,.047,.003,-.434,.795,0,'y',32);
  // Pivot bracket and the packing on the polished pump rod.
  main(bronze,[[0,1.16],[.061,1.16],[.066,1.172],[.061,1.183],[.039,1.19],[0,1.19]],32);
  cyl(gold,.043,.025,0,1.201,0,'y',8);
  cyl(iron,.028,.013,0,1.218,0,'y',16);
  cyl(steel,.016,.135,0,1.286,0,'y',20);
  const bracket=new THREE.Shape();
  bracket.moveTo(.055,1.124);bracket.lineTo(.132,1.1);bracket.quadraticCurveTo(.161,1.092,.174,1.145);
  bracket.lineTo(.174,1.296);bracket.lineTo(.124,1.293);bracket.quadraticCurveTo(.113,1.183,.055,1.124);
  shape(green,bracket,.061,.005,0,0,0);
  block(shade,.05,.073,.078,.007,.142,1.127,0);
  cyl(gold,.021,.092,.143,1.13,0,'z',16);
  const px=.15,py=1.302;
  for(const s of [-1,1]){
    const link=plate(iron,[[-.008,-.021],[.144,-.027],[.166,0],[.144,.026],[-.008,.021]],.018,.003,0,1.362,.045*s);
    link.rotation.z=Math.atan2(py-1.362,px);
    cyl(iron,.029,.02,0,1.362,s*.044,'z',20);
    for(const [x,y,r] of [[0,1.362,.022],[px,py,.038]]){
      cyl(bronze,r,.022,x,y,.056*s,'z',20);
      bolt(gold,r*.68,x,y,.071*s,'z');
    }
  }
  cyl(iron,.033,.062,0,1.362,0,'z',22);
  cyl(shade,.054,.088,px,py,0,'z',32);
  cyl(steel,.019,.128,px,py,0,'z',16);
  // Forged lever with an integral raised centre web and a turned ash grip.
  const lever=new THREE.Shape();
  lever.moveTo(.149,1.342);
  lever.bezierCurveTo(.278,1.335,.408,1.278,.47,1.158);
  lever.bezierCurveTo(.524,1.046,.524,.934,.566,.832);
  lever.lineTo(.507,.812);
  lever.bezierCurveTo(.462,.929,.455,1.029,.408,1.12);
  lever.bezierCurveTo(.353,1.217,.231,1.243,.148,1.261);
  lever.closePath();
  shape(shade,lever,.056,.005,0,0,0);
  const web=new THREE.Shape();
  web.moveTo(.198,1.296);
  web.bezierCurveTo(.29,1.28,.389,1.244,.44,1.143);
  web.bezierCurveTo(.48,1.064,.492,.952,.534,.842);
  web.bezierCurveTo(.489,.916,.478,1.055,.427,1.134);
  web.bezierCurveTo(.373,1.229,.273,1.261,.198,1.284);web.closePath();
  shape(edge,web,.062,.002,0,0,0);
  const grip=(m,p,n=24)=>{
    const o=turn(m,p,.536,.822,0,'y',n);
    o.rotation.z=.343;
    return o;
  };
  grip(bronze,[[0,-.037],[.031,-.037],[.044,-.023],[.047,.024],[.044,.035],[0,.035]]);
  grip(gold,[[.04,-.017],[.048,-.014],[.048,.002],[.04,.006]]);
  const wood=grip(oak,[[0,-.256],[.033,-.256],[.041,-.245],[.041,-.234],[.034,-.221],[.03,-.203],[.031,-.158],
    [.033,-.123],[.034,-.096],[.032,-.073],[.029,-.05],[.031,-.023],[0,-.023]],36);
  const p=wood.geometry.attributes.position, grain=[];
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i)),h=p.getY(i),v=.97+.064*Math.sin(17*a+2.5*Math.sin(h*12))+.052*Math.cos(9*a+h*25);
    grain.push(v,.975*v,.96*v);
  }
  wood.geometry.setAttribute('color',new THREE.Float32BufferAttribute(grain,3));
  grip(gold,[[.029,-.244],[.042,-.244],[.042,-.236],[.03,-.236]]);
  grip(iron,[[0,-.28],[.02,-.277],[.033,-.268],[.036,-.253],[.028,-.25],[0,-.25]]);
  return root;
}
