import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.38,.26,1];

export function createProp() {
  const mast=new THREE.Group();
  mast.name='Dock road enclosed carbon arc standard';
  const V=THREE.Vector3, Y=new V(0,1,0), pi=Math.PI;
  const P=-.986, L=.846;
  const finish=(name,color,metalness,roughness,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const metal=finish('Weathered blue grey steel',0x476071,.46,.43);
  const ridge=finish('Faded blue iron edges',0x6d8996,.49,.38);
  const black=finish('Anthracite cast iron',0x213541,.46,.43);
  const seam=finish('Oiled blue black rivets',0x192b34,.56,.48);
  const red=finish('Red oxide enamel',0xad4932,.35,.33);
  const terra=finish('Red lead primer at worn edges',0xcb6b41,.49,.45);
  const bronze=finish('Tarnished copper alloy',0x915432,.57,.42);
  const brass=finish('Oiled brass hardware',0xd9a35e,.66,.32);
  const cord=finish('Woven cable jacket',0x372f28,.04,.7);
  const china=finish('Ivory porcelain',0xeee0bd,.06,.22);
  const blue=finish('Glazed midnight blue enamel',0x224456,.35,.26);
  const reflector=finish('Porcelain reflector lining',0xfff1ce,.07,.32,{emissive:0xd4f8ff,emissiveIntensity:.26});
  const frost=finish('Cool opal arc globe',0xffffff,.06,.23,{emissive:0xbde9fc,emissiveIntensity:.17,vertexColors:true});
  function make(g,m,x=0,y=0,z=0) {
    const o=new THREE.Mesh(g,m);
    o.position.set(x,y,z);
    mast.add(o);
    return o;
  }
  function turn(m,x,stations,n=24,z=0){
    return make(new THREE.LatheGeometry(stations.map(([y,r])=>new THREE.Vector2(r,y)),n,pi/n),m,x,0,z);
  }
  function edging(m,x,y,r,h=.03,n=24) {
    const k=Math.min(h*.27,.009);
    return turn(m,x,[[y-h*.5,r-.018],[y-h*.5+k,r],[y+h*.5-k,r],[y+h*.5,r-.018]],n);
  }
  function pin(m,a,b,r,n=10,R=r) {
    const p=new V(...a),q=new V(...b),d=q.clone().sub(p);
    const o=make(new THREE.CylinderGeometry(R,r,d.length(),n),m,...p.lerp(q,.5).toArray());
    o.quaternion.setFromUnitVectors(Y,d.normalize());
    return o;
  }
  function box(m,x,y,z,w,h,d,b=.009){
    return make(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z);
  }
  function bend(m,points,r,steps=20,n=8) {
    const c=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    make(new THREE.TubeGeometry(c,steps,r,n,false),m);
    return c;
  }
  function fixedBand(m,curve,t,r,length) {
    const p=curve.getPoint(t),d=curve.getTangent(t).multiplyScalar(length/2);
    return pin(m,p.clone().sub(d).toArray(),p.clone().add(d).toArray(),r,16);
  }
  function rivet(x,y,z,r,s=1,m=brass){
    pin(m,[x,y,z],[x,y,z+s*.015],r,6,r*.91);
  }
  // Foundation bolts pass through the webbed cast foot.
  turn(black,P,[[0,0],[0,.33],[.016,.343],[.062,.343],[.073,.331],[.08,.301],
    [.094,.291],[.1,.268],[.125,.26],[.167,.227],[.183,.205]],16);
  edging(metal,P,.058,.347,.024,16);
  for(let i=0;i<8;i++) {
    const a=pi*(i+.5)/4, point=(y,r)=>[P+Math.sin(a)*r,y,Math.cos(a)*r];
    pin(bronze,point(.075,.304),point(.09,.304),.028,10);
    pin(ridge,point(.09,.304),point(.121,.304),.019,6);
    pin(metal,point(.112,.269),point(.309,.202),.026,7,.016);
  }
  turn(metal,P,[[.128,.232],[.16,.245],[.18,.24],[.209,.219],[.25,.212],[.89,.182],[.94,.182],
    [1.0,.179],[1.051,.17],[1.084,.152],[1.103,.132],[1.145,.119],[1.175,.112]],24);
  edging(black,P,.199,.245,.057);
  edging(terra,P,.243,.221,.025);
  edging(black,P,.941,.202,.072);
  edging(ridge,P,.979,.199,.023);
  edging(bronze,P,1.133,.145,.043);
  // Stiffening webs. Leave a flat for the cut-out cabinet on the front.
  for(let i=1;i<12;i++){
    const a=pi*i/6, p=(h,r)=>[P+Math.sin(a)*r,h,r*Math.cos(a)];
    pin(i%2?black:ridge,p(.236,.21),p(.927,.181),.014,8,.012);
    pin(black,p(.986,.179),p(1.129,.128),.018,7,.007);
  }
  box(black,P,.579,.184,.238,.567,.078,.035);
  box(bronze,P,.579,.222,.216,.54,.023,.021);
  box(metal,P,.579,.239,.195,.515,.022,.018);
  for(const y of [.405,.752]){
    pin(black,[P-.097,y-.044,.246],[P-.097,y+.044,.246],.021,10);
    pin(brass,[P-.097,y-.014,.246],[P-.097,y+.014,.246],.023,10);
    rivet(P+.071,y,.248,.013);
  }
  for(let i=0;i<3;i++)box(black,P,.656+.033*i,.252,.111,.016,.016,.005);
  pin(bronze,[P,.513,.246],[P,.513,.27],.05,16);
  pin(brass,[P,.513,.264],[P,.513,.289],.028,6);
  pin(seam,[P,.513,.288],[P,.513,.291],.014,4);
  // Rolled plate shaft, tapered sections joined with shrink bands.
  turn(metal,P,[[1.092,.13],[1.164,.126],[1.19,.13],[1.231,.114],[1.273,.11],
    [2.632,.091],[2.682,.087],[4.254,.073],[4.29,.084],[4.38,.078]],20);
  edging(black,P,1.199,.144,.071);
  edging(terra,P,1.238,.124,.019);
  edging(bronze,P,2.664,.109,.105);
  edging(black,P,2.624,.113,.029);
  edging(black,P,2.707,.109,.026);
  for(const s of [-1,1]){
    pin(ridge,[P,1.24,.105*s],[P,4.28,.07*s],.012,8,.008);
    for(const y of [1.36,1.65,2.05,2.437,2.807,3.19,3.55,3.904])
      rivet(P,y,(.115-.012*(y-1.24))*s,.013,s,seam);
  }
  // Separate service conduit and cast saddle clamps.
  bend(bronze,[[P+.177,.85,0],[P+.18,1.06,0],[P+.15,1.28,0],[P+.133,2.55,0],
    [P+.12,3.62,0],[P+.117,4.045,0],[P+.074,4.135,0]],.019,22);
  for(const [y,r] of [[1.45,.15],[2.666,.133],[3.734,.123]]){
    pin(black,[P+.064,y,0],[P+r,y,0],.026,8);
    pin(terra,[P+r,y-.027,0],[P+r,y+.027,0],.029,8);
  }
  edging(black,P,3.942,.109,.153);
  edging(ridge,P,3.872,.116,.021);
  edging(ridge,P,4.008,.116,.021);
  edging(black,P,4.314,.105,.132);
  edging(terra,P,4.372,.112,.033);
  // Bent steel outreach and its under-slung tension brace.
  const arm=bend(metal,[[P,4.337,0],[P+.003,4.524,0],[-.925,4.891,0],[-.711,5.25,0],
    [-.349,5.504,0],[.054,5.609,0],[.46,5.599,0],[.744,5.495,0],[L,5.341,0],[L,5.25,0]],.071,48,16);
  const brace=bend(black,[[P,3.948,0],[-.819,4.19,0],[-.596,4.667,0],[-.314,5.067,0],
    [.056,5.377,0],[.343,5.528,0],[.436,5.598,0]],.041,30,12);
  for(const t of [.241,.645,.941]){
    fixedBand(black,arm,t,.087,.107);
    fixedBand(terra,arm,t,.089,.043);
  }
  fixedBand(bronze,brace,.18,.052,.056);
  fixedBand(bronze,brace,.755,.052,.056);
  for(const [a,b] of [[.20,.322],[.35,.505],[.507,.67]]) {
    const p=arm.getPoint(a),q=brace.getPoint(b);
    pin(metal,p.toArray(),q.toArray(),.028,10);
    for (const here of [p,q])for(const s of [-1,1]){
      const r=here===p?.074:.045;
      pin(black,[here.x,here.y,(r-.012)*s],[here.x,here.y,(r+.005)*s],.04,10);
      rivet(here.x,here.y,r*s,.025,s,brass);
    }
  }
  // Twin cloth-insulated drops, porcelain petticoats, and regulator terminals.
  pin(black,[P,4.472,-.289],[P,4.472,.289],.034,10);
  for(const s of [-1,1]){
    const z=s*.228;
    pin(bronze,[P,4.444,z],[P,4.693,z],.019,10);
    turn(china,P,[[4.506,.026],[4.518,.066],[4.536,.066],[4.56,.044],[4.566,.059],
      [4.588,.059],[4.62,.041],[4.635,.041],[4.656,.051],[4.676,.043],[4.694,0]],14,z);
    turn(china,L,[[4.928,.034],[4.961,.051],[4.977,.051],[4.988,.031],
      [5.01,.031],[5.022,.046],[5.044,.044],[5.061,.026]],12,z);
    pin(brass,[L,5.034,z],[L,5.084,z],.02,8);
    box(black,L,4.948,z*.86,.131,.041,.134);
    bend(cord,[[P,4.626,z],[-.83,4.696,z],[-.658,4.967,s*.194],[-.42,5.228,s*.146],
      [-.096,5.479,s*.092],[.203,5.436,s*.128],[.49,5.39,s*.138],[.69,5.327,s*.103],
      [.734,5.175,s*.182],[.81,5.095,z],[L,5.071,z]],.0145,36);
    for(const [x,y,h] of [[-.096,5.478,5.59],[.69,5.327,5.535]])
      pin(bronze,[x,y,s*.094],[x,h,0],.018,8);
  }
  // Swivel suspension and the iron automatic carbon-feed drum.
  turn(black,L,[[5.109,0],[5.109,.102],[5.132,.098],[5.162,.072],[5.183,.055],
    [5.218,.052],[5.245,.094],[5.278,.094],[5.288,.07]]);
  edging(brass,L,5.231,.094,.026);
  pin(bronze,[L,5.173,-.084],[L,5.173,.084],.034,12);
  rivet(L,5.173,.083,.027);
  turn(blue,L,[[4.286,.188],[4.33,.213],[4.365,.206],[4.421,.19],[4.904,.19],
    [4.981,.197],[5.014,.224],[5.046,.224],[5.054,.19],[5.11,.123],[5.121,.076],[5.121,0]],28);
  edging(black,L,4.407,.217,.068);
  edging(brass,L,4.452,.203,.023);
  edging(black,L,4.954,.213,.067);
  edging(terra,L,5.032,.229,.036);
  edging(ridge,L,4.917,.207,.021);
  for(let i=0;i<12;i++){
    const a=(i+.5)*pi/6, pt=(y,r)=>[L+Math.sin(a)*r,y,r*Math.cos(a)];
    if(i%3!==1) pin(metal,pt(4.431,.19),pt(4.922,.19),.014,8);
    pin(seam,pt(4.964,.201),pt(4.964,.217),.017,8);
    pin(brass,pt(4.41,.209),pt(4.41,.227),.013,6);
  }
  for(const s of [-1,1]){
    box(black,L,4.681,s*.182,.246,.413,.047,.021);
    box(metal,L,4.681,s*.205,.211,.381,.031,.016);
    for(let i=0;i<4;i++)box(seam,L,4.719+i*.038,s*.221,.146,.018,.017,.008);
    pin(bronze,[L,4.576,s*.219],[L,4.576,s*.232],.052,16);
    rivet(L,4.576,s*.229,.03,s);
  }
  // Spun reflector and the porcelain interior sit under the mechanism.
  turn(reflector,L,[[4.281,.173],[4.278,.263],[4.242,.376],[4.171,.529],[4.171,.539]],40);
  turn(red,L,[[4.168,.523],[4.173,.539],[4.19,.539],[4.2,.516],[4.277,.366],
    [4.339,.255],[4.361,.225],[4.362,.186]],40);
  edging(terra,L,4.183,.543,.032,40);
  edging(brass,L,4.207,.506,.014,40);
  edging(bronze,L,4.341,.257,.026);
  turn(black,L,[[4.194,.162],[4.203,.213],[4.234,.222],[4.263,.211],[4.278,.181]],28);
  // Frosting turns cool at the thick pressed heel of the globe.
  const profile=[[3.612,.074],[3.631,.123],[3.669,.182],[3.716,.228],[3.788,.272],[3.86,.29],
    [3.912,.294],[3.989,.285],[4.056,.256],[4.139,.203],[4.192,.187],[4.224,.184]];
  const g = new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r,y)),36);
  const v=g.attributes.position, colors=[];
  for(let i=0;i<v.count;i++){
    const t=THREE.MathUtils.clamp((v.getY(i)-3.612)/.612,0,1);
    const c=new THREE.Color(0x699aab).lerp(new THREE.Color(0xfaf6db),Math.pow(Math.sin(t*pi),1.47));
    colors.push(...c.toArray());
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  make(g,frost,L);
  // Hinged globe cradle attached below the reflector.
  for(const s of [-1,1]){
    bend(black,[[L+s*.252,4.289,0],[L+s*.26,4.178,0],[L+s*.329,4.049,0],
      [L+s*.337,3.8,0],[L+s*.293,3.696,0],[L+s*.165,3.606,0],[L+s*.081,3.592,0]],.018,24);
    pin(bronze,[L+s*.303,4.097,-.034],[L+s*.303,4.097,.034],.041,10);
    rivet(L+s*.303,4.097,.033,.026);
  }
  turn(blue,L,[[3.51,0],[3.518,.036],[3.572,.043],[3.581,.089],[3.61,.122],
    [3.642,.145],[3.647,0]],20);
  edging(brass,L,3.628,.145,.025,20);
  // Keep the placement origin at ground level below the overall centre.
  for(const o of mast.children)o.position.x-=.030497;
  return mast;
}
