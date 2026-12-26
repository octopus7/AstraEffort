import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.48, .66, 1];

// Sixteen 187.5 mm rises in one revolution. 3 m upper floor, 1.1 m guard.
// Both thresholds are on the same radius. The floor flange and the
// newel shoe bear on Y = 0. Clear diameter inside the rolled stringer 2.12 m.
export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Dock office | cast and rolled steel spiral';
  const batches = new Map();
  const finish = (name, color, metalness, roughness) => {
    const m = new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
    batches.set(m, []);
    return m;
  };
  const paint = finish('Petroleum green japanned steel', 0x236461, .48, .44);
  const dark = finish('Deep verdigris in cast recesses', 0x193f43, .46, .54);
  const rim = finish('Dry brushed green enamel', 0x41837a, .4, .47);
  const step = finish('Worn blued steel pierced treads', 0x65787d, .67, .46);
  const shade = finish('Cold rolled steel in shadow', 0x485e67, .65, .5);
  const wear = finish('Bright edges on safety battens', 0xa9b5af, .73, .36);
  const bronze = finish('Oxidised bronze castings', 0xb87944, .69, .4);
  const brass = finish('Buffed yellow brass', 0xe0aa5b, .74, .29);
  const grip = finish('Polished chestnut handrail', 0x9b4827, .13, .29);
  const pi = Math.PI, count = 16, turn = 2*pi/count, rise = 3/count, start = 1.84;
  const pt = (a, r, y) => new THREE.Vector3(r*Math.cos(a), y, r*Math.sin(a));
  function add(g, m, pos, yaw = 0) {
    if (yaw) g.rotateY(-yaw);
    if (pos) g.translate(pos.x, pos.y, pos.z);
    g.deleteAttribute('uv');
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  const spindle = (pos, m, profile, sides = 12) => {
    add(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), sides), m, pos);
  };
  function ball(pos, r, m, h = r) {
    add(new THREE.SphereGeometry(1, 12, 7).scale(r,h,r), m, pos);
  }
  function block(a, r, y, z, w, h, d, m) {
    add(new THREE.BoxGeometry(w,h,d).translate(0,0,z), m, pt(a,r,y), a);
  }
  function bolt(a,r,y,axis,m,radius=.018) {
    const g = new THREE.CylinderGeometry(radius*.89,radius,.013,6);
    if (axis === 'out') g.rotateZ(-pi/2);
    add(g, m, pt(a,r,y), a);
  }
  // Section coordinates are radial offset and height. Use the same exact
  // pitch on the stringer, piped lower bead, guard bars and timber cap.
  function coil(r, y, profile, m, smooth, first=0, last=count) {
    const p=[], ix=[], n=profile.length, seg = Math.round((last-first)*5);
    for (let i=0; i<=seg; i++) {
      const f=first+(last-first)*i/seg;
      for(const [x,v] of profile) {
        const h = y+v;
        const toe = h<.14 ? Math.max(0,1-1.5*f) * (.14-h)*.435 : 0;
        p.push(...pt(start+turn*f,r+x,h+rise*f+toe).toArray());
      }
      if (i===seg) continue;
      for(let j=0;j<n;j++){
        const l=i*n+j, h=i*n+(j+1)%n;
        ix.push(l,h,h+n,l,h+n,l+n);
      }
    }
    for(let j=1;j<n-1;j++) {
      const k=seg*n;
      ix.push(0,j+1,j,k,k+j,k+j+1);
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    if(!smooth) g=g.toNonIndexed();
    g.computeVertexNormals();
    add(g,m);
  }
  const round = (r, n=8) => Array.from({length:n},(_,i)=>[r*Math.cos(2*pi*i/n),r*Math.sin(2*pi*i/n)]);
  const origin = new THREE.Vector3();
  spindle(origin, dark, [[0,0],[.286,0],[.286,.028],[.275,.041],[.202,.041],[.183,.054],[.142,.121],[.127,.157],[.121,.157],[.121,3.012]], 24);
  spindle(origin, bronze, [[.275,.041],[.256,.045],[.205,.045],[.194,.042]],24);
  for(let i=0; i<8; i++) bolt(i*pi/4,.234,.05,'up',brass,.021);
  // The top of the column reduces to a smaller turned exit post.
  spindle(origin,paint,[[.14,2.985],[.14,3.022],[.129,3.04],[.104,3.047],[.075,3.109],[.068,3.178],[.057,3.72],[.073,3.822],[.073,3.877],[.048,3.905],[0,3.905]],24);
  spindle(origin, bronze, [[.068,3.13],[.079,3.14],[.079,3.166],[.065,3.17]],20);
  spindle(origin, brass, [[.07,3.8],[.086,3.82],[.086,3.847],[.073,3.856]],20);
  ball(pt(0,0,3.938),.077,brass,.079);

  coil(1.074,.013,[[-.018,-.115],[.018,-.115],[.018,.115],[-.018,.115]],paint,false);
  coil(1.077,-.094,[[-.023,-.012],[.026,-.012],[.03,.003],[.023,.014],[-.023,.014]],dark,false);
  coil(1.077,.124,[[-.026,-.01],[.026,-.01],[.028,.005],[.022,.013],[-.026,.013]],rim,false);
  coil(1.096,-.056,[[-.005,-.005],[.004,-.005],[.004,.005],[-.005,.005]],bronze,false);
  coil(1.065, .652, round(.014),paint,true);
  coil(1.065,1.127,[[-.027,-.012],[.027,-.012],[.027,.012],[-.027,.012]],bronze,false);
  coil(1.065,1.16,round(.041,12),grip,true);
  // A single punched plate pattern, with webs remaining between slots.
  const outline = new THREE.Shape();
  outline.moveTo(.139,.006);
  for(let k=0;k<=5;k++) outline.lineTo(1.066*Math.cos(turn*k/5),-1.066*Math.sin(turn*k/5));
  outline.lineTo(.139*Math.cos(turn),-.139*Math.sin(turn));
  outline.closePath();
  for(let k=0; k<6; k++){
    const r=.321+k*.125, half = r*Math.tan(turn/2)-.072;
    const slot=new THREE.Path();
    for(let j=0; j<8; j++) {
      const b=pi*(j+.5)/4, x=r+.042*Math.cos(b), z=Math.sign(Math.sin(b))*half+.042*Math.sin(b);
      const u=x*Math.cos(turn/2)-z*Math.sin(turn/2), v=-x*Math.sin(turn/2)-z*Math.cos(turn/2);
      if(!j) slot.moveTo(u,v); else slot.lineTo(u,v);
    }
    slot.closePath();
    outline.holes.push(slot);
  }
  const plate = new THREE.ExtrudeGeometry(outline,{depth:.029,bevelEnabled:false}).rotateX(-pi/2);
  const web = new THREE.Shape();
  web.moveTo(.138,-.025); web.lineTo(1.063,-.025); web.lineTo(1.063,-.09);
  web.quadraticCurveTo(.57,-.038,.287,-.125); web.lineTo(.184,-.177); web.lineTo(.138,-.177);web.closePath();
  const rib = new THREE.ExtrudeGeometry(web,{depth:.032,curveSegments:6,bevelEnabled:false}).translate(0,0,-.016);
  for (let i = 0; i < count; i++) {
    const a = start + turn*i, h = rise*(i+1);
    spindle(pt(0,0,h),paint,[[.122,-rise],[.134,-rise],[.143,-.158],[.143,-.057],[.16,-.052],[.16,-.011],[.145,-.002],[.121,-.002]],16);
    spindle(pt(0,0,h),bronze,[[.14,-.074],[.151,-.071],[.151,-.058],[.142,-.055]],16);
    add(plate.clone(),i%4===2 ? shade:step,pt(0,0,h-.029),a);
    add(rib.clone(),dark,pt(0,0,h),a+.034);
    block(a,.611,h-.015,.009,.918,.038,.033,rim);
    block(a,.611,h+.004,.01,.909,.006,.022,wear);
    block(a,.624,h+.004,.036,.845,.007,.012,shade);
    for(const j of [0,1]) bolt(a+turn*(j?.81:.18),1.096,h-rise*(j?.19:.82)+.044,'out',bronze,.017);
    // A narrower intermediate bar lands on each casting.
    spindle(pt(a+turn*.5,1.065,h-rise/2),dark,[[.019,.115],[.019,.235],[.011,.258],[.011,1.123]],8);
  }
  for (let i=0; i<=count; i++) {
    const a=start+turn*i, h=i*rise, base=pt(a,1.065,h), end=i===0||i===count;
    spindle(base,paint,[[.033,.128],[.042,.145],[.042,.222],[.029,.253],[.02,.297],[.02,1.043],[.03,1.075],[.032,1.121]],10);
    spindle(base,bronze,[[.036,.218],[.045,.218],[.045,.241],[.031,.249]],10);
    spindle(base,brass,[[.021,1.052],[.038,1.069],[.038,1.103],[.025,1.122]],10);
    if(end) {
      spindle(base,paint,[[.032,.014],[.049,.088],[.049,.186],[.039,.2],[.029,.281],[.026,1.049],[.039,1.085],[.04,1.152]],14);
      ball(pt(a,1.065,h+1.161),.062,bronze,.061);
      ball(pt(a,1.065,h+1.224),.039,brass,.045);
    }
  }
  spindle(pt(start,1.065,0),dark,[[0,0],[.117,0],[.117,.025],[.109,.037],[.074,.037],[.056,.085],[.046,.098]],16);
  // Close the outer end of the last post against its tread.
  spindle(pt(start,1.065,3),bronze,[[0,-.024],[.063,-.024],[.063,.022],[.05,.055],[.041,.066]],14);
  for(const [mat,parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name = mat.name;
    prop.add(mesh);
  }
  return prop;
}
