import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-1.24,.625,1];

// Firehouse pole installation. Place the lower shoe on the ground and fit
// the upper landing's 1.33 m opening around the throat at y = 3.00 m.
// Ceiling mounting face at y = 5.12 m. The gate opens toward +Z.
export function createProp() {
  const parts = new Map();
  const pi = Math.PI, tau = 2 * pi;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const paint = (name, color, roughness=.42, metalness=.08) =>
    new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
  function place(mat, geo, pos, rot) {
    if (rot) geo.applyQuaternion(rot);
    geo.translate(...pos);
    if (!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  const along = d => new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize());
  function box(m,p,w,h,d,r=0,a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (a) g.rotateZ(a);
    place(m,g,p);
  }
  function rod(m,a,b,r,t=r,n=10) {
    const dir = v(...b).sub(v(...a));
    place(m,new THREE.CylinderGeometry(t,r,dir.length(),n),
      a.map((x,i)=>(x+b[i])/2),along(dir));
  }
  function turn(m,p,profile,n=24,axis=[0,1,0]) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    place(m,g,p,along(v(...axis)));
  }
  function ring(m,p,r,t,n=24,axis=[0,0,1],k=6) {
    const g=new THREE.TorusGeometry(r,t,k,n).rotateX(-pi/2);
    place(m,g,p,along(v(...axis)));
  }
  function pipe(m,r,points,n=16,k=8) {
    const c = new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    place(m,new THREE.TubeGeometry(c,n,r,k,false),[0,0,0]);
  }
  function oval(m,p,w,h=w,d=w,n=12) {
    place(m,new THREE.SphereGeometry(1,n,8).scale(w,h,d),p);
  }

  const brass=paint('Polished sliding brass',0xffc864,.264,.54);
  const gold=paint('Burnished handrail brass',0xe8a347,.3,.69);
  const bronze=paint('Oxidised bronze socket',0x996038,.41,.62);
  const teal=paint('Petrol blue cast iron',0x25474a,.39,.49);
  const jade=paint('Green enamel cast trim',0x36716a,.37,.35);
  const steel=paint('Blackened spring steel',0x37424b,.48,.62);
  const red=paint('Red enamel balusters',0xb63321,.34,.25);
  const light=paint('Bright vermilion gate tubing',0xd5422a,.36,.22);
  const pad=paint('Russet leather impact cushion',0xffffff,.56,.04);
  pad.vertexColors=true;
  const yAxis=[0,1,0];
  const band=(m,a,b,r,t=r,n=36)=>rod(m,[0,a,0],[0,b,0],r,t,n);
  const annulus=(m,h,a,b,n=56)=>turn(m,[0,h,0],[[b,0],[a,0]],n);
  const polar=(r,a,h)=>[r*Math.sin(a),h,r*Math.cos(a)];
  // Quilted, radially stitched landing mat on a shallow iron retainer.
  // Vary height and colour at each tucked seam, keeping the centre hole clear.
  function leatherMat() {
    const section=[
      [.119,.045,.15],[.682,.045,.12],[.739,.059,.31],[.763,.082,.5],
      [.766,.12,.61],[.748,.146,.83],[.713,.162,.97],[.682,.166,1],
      [.651,.16,1],[.644,.15,1],[.633,.159,1],[.591,.166,1],
      [.501,.172,1],[.324,.17,.87],[.236,.157,.69],[.206,.143,.51],
      [.173,.131,.38],[.13,.13,.22],[.119,.117,.21],[.119,.045,.15]
    ];
    const p=[],c=[],triangles=[],k=section.length,N=12*10;
    for(let i=0;i<=N;i++){
      const a=i*tau/N;
      const gather=Math.pow(.5+.5*Math.cos(12*a),5);
      for(let j=0;j<k;j++){
        const [r,h,f]=section[j];
        const off=.027*f*gather;
        p.push(...polar(r-(r>.704?off*.5:0),a,h-off));
        const base=new THREE.Color(0x993622);
        base.multiplyScalar((1+.041*Math.sin(4*a+.37)-.34*gather)*(.6+.44*f));
        c.push(base.r,base.g,base.b);
        const u=i*k+j;
        if(i<N && j<k-1) triangles.push(u,u+k,u+1,u+1,u+k,u+k+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(triangles);
    g.computeVertexNormals();
    place(pad,g,[0,0,0]);
  }
  band(teal,0,.05,.736,.764,48);
  ring(bronze,[0,.052,0],.748,.015,48,yAxis);
  leatherMat();
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const p=polar(.644,a+.262,.153);
    rod(bronze,p,[p[0],.162,p[2]],.014,.01,8);
  }
  // Turned foot and upper ferrule. The slide between them is seamless.
  band(teal,.024,.137,.143,.133);
  turn(bronze,[0,.111,0],[[.144,0],[.156,.017],[.154,.035],[.132,.047],
    [.093,.051],[.078,.067],[.068,.096],[.055,.109]],32);
  band(gold,.205,.235,.074,.067);
  band(brass,.225,4.892,.044,.044,32);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    rod(steel,polar(.118,a,.156),polar(.118,a,.17),.013,.013,6);
  }
  band(gold,4.823,4.891,.059,.074);
  turn(teal,[0,4.884,0],[[.048,0],[.084,0],[.094,.016],[.092,.045],
    [.118,.083],[.177,.134],[.212,.149],[.214,.166],[.134,.186]],32);
  ring(gold,[0,4.932,0],.095,.013,32,yAxis);
  band(bronze,5.022,5.053,.214,.22,32);
  band(teal,5.051,5.103,.275,.275,32);
  band(jade,5.103,5.117,.275,.263,32);
  annulus(gold,5.118,.184,.196,32);
  band(teal,5.117,5.119,.183,.182,32);
  band(bronze,5.118,5.12,.09,.09,24);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    rod(gold,polar(.243,a,5.033),polar(.243,a,5.053),.018,.018,6);
    rod(steel,polar(.231,a,5.116),polar(.231,a,5.12),.016,.016,8);
  }
  // Upper floor trim has a deep machined throat, riveted outer edge
  // and through-bolted pedestals. No floor is included.
  turn(teal,[0,3,0],[[.616,-.116],[.665,-.116],[.665,-.014],[.807,-.014],
    [.827,0],[.827,.038],[.81,.053],[.634,.053],[.616,.034],[.616,-.116]],56);
  turn(bronze,[0,3,0],[[.616,.047],[.6,.03],[.6,-.106],[.617,-.132],
    [.703,-.132],[.721,-.115],[.721,-.096],[.662,-.096]],56);
  ring(gold,[0,2.898,0],.717,.014,56,yAxis);
  ring(gold,[0,3.038,0],.621,.023,56,yAxis);
  ring(jade,[0,3.023,0],.824,.014,56,yAxis);
  annulus(jade,3.054,.642,.804);
  annulus(bronze,3.055,.788,.798);
  for(let i=0;i<16;i++){
    const a=tau*i/16+.106;
    rod(steel,polar(.768,a,3.053),polar(.768,a,3.067),.019,.019,6);
    rod(steel,polar(.681,a,2.889),polar(.681,a,2.867),.02,.02,6);
  }
  const R=.712, gap=.695, span=tau-2*gap;
  for(let i=0;i<=6;i++){
    const a=gap+span*i/6;
    const post=(m,l,h,r,t=r,n=16)=>rod(m,polar(R,a,l),polar(R,a,h),r,t,n);
    post(teal,3.045,3.095,.081,.072);
    post(gold,3.095,3.124,.061,.057);
    post(red,3.121,3.273,.054,.039);
    post(red,3.266,4.078,.031);
    for (const h of [3.276,3.554,3.967]){
      post(h===3.554?bronze:gold,h-.022,h+.022,.041);
    }
    post(red,3.983,4.077,.047,.052);
    post(gold,4.069,4.109,.053,.045);
    if (i!==3) oval(gold,polar(R,a,4.123),.046,.055,.046,12);
    if(i===0||i===6){
      // Bronze hinge sleeves and catch hardware
      for(const h of [3.406,3.894]) {
        post(bronze,h-.078,h+.078,.046);
        post(gold,h-.057,h+.057,.049);
      }
    }
  }
  function rail(m,h,w){
    const pts=[];
    for(let i=0;i<=36;i++) pts.push(polar(R,gap+span*i/36,h));
    pipe(m,w,pts,56,8);
  }
  rail(red,3.554,.023);
  rail(gold,4.036,.039);
  // Rear spine carries the upper socket. Its curved stay is above head height.
  const back=-R;
  rod(teal,[0,4.094,back],[0,4.719,back],.043,.045,16);
  for(const h of [4.149,4.644]) rod(bronze,[0,h,back],[0,h+.04,back],.056,.056,16);
  pipe(teal,.046,[[0,4.671,back],[0,4.818,-.699],[0,4.911,-.641],
    [0,4.965,-.535],[0,4.98,-.329],[0,4.98,-.118]],18,10);
  rod(gold,[0,4.98,-.209],[0,4.98,-.158],.058,.058,12);
  pipe(jade,.021,[[0,4.506,back],[0,4.628,-.668],[0,4.789,-.596],
    [0,4.89,-.487],[0,4.955,-.331]],14,7);
  // Swing gate, opened partway to expose the pole and boarding aperture.
  const pivot=polar(R,gap,0);
  const swing=1.515;
  const gate=(u,h,d=0)=>[pivot[0]-u*Math.cos(swing)+d*Math.sin(swing),h,
    pivot[2]+u*Math.sin(swing)+d*Math.cos(swing)];
  for(const h of [3.406,3.894]) {
    rod(gold,gate(.018,h),gate(.126,h),.023);
  }
  const loop=[[.102,3.643],[.102,3.456],[.119,3.386],[.189,3.353],
    [.492,3.353],[.727,3.353],[.789,3.389],[.807,3.459],[.807,3.87],
    [.779,3.943],[.715,3.973],[.428,3.994],[.182,3.973],[.119,3.952],
    [.102,3.892],[.102,3.643]].map(([u,h])=>gate(u,h));
  pipe(light,.025,loop,46,8);
  for(const u of [.278,.457,.637]){
    rod(red,gate(u,3.357),gate(u,3.973),.016);
    rod(gold,gate(u,3.624),gate(u,3.695),.025);
  }
  pipe(gold,.032,[gate(.177,3.972),gate(.433,3.994),gate(.722,3.972)],12);
  rod(gold,gate(.807,3.616),gate(.807,3.746),.037);
  rod(bronze,gate(.806,3.678),gate(.891,3.678),.018);
  const other=polar(R,tau-gap,3.68);
  box(bronze,[other[0]+.05,other[1],other[2]],.113,.074,.063,.012);
  // Return spring coiled over the hinge spindle.
  const spring=[];
  for(let i=0;i<=42;i++){
    const a=i*tau/7;
    spring.push([pivot[0]+.044*Math.cos(a),3.581+i*.0043,pivot[2]+.044*Math.sin(a)]);
  }
  spring.push(gate(.103,3.764));
  pipe(steel,.007,spring,60,5);
  const root = new THREE.Group();
  for (const [m, geos] of parts) {
    const geom = mergeGeometries(geos,false);
    const part = new THREE.Mesh(geom,m);
    part.name = m.name;
    root.add(part);
  }
  return root;
}
