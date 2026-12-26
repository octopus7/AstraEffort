import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.43, .235, 1];
const TAU = 2 * Math.PI;

// Fine, wandering lines of grain. U runs along the bent felloes and up the turned staves.
function varnish() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const pen = canvas.getContext('2d');
  let seed = 78;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  pen.fillStyle = '#fae9d6';
  pen.fillRect(0,0,768,384);
  for (let i=0; i<360; ++i) {
    const y = rand()*384, w = rand()*4, s = rand()*8;
    pen.beginPath();
    for (let x=0; x<=768; x+=6) {
      const d = 4*Math.sin(x*.018+y*.058)+10*Math.sin(x*.009+y*.042)
        + Math.sin(x*.042+s)*w*.4;
      pen.lineTo(x, y+d);
    }
    pen.strokeStyle = i%3 ? 'rgba(101,45,18,.13)' : 'rgba(255,249,217,.53)';
    pen.lineWidth = i%13 ? rand()*1.8 : rand()*7;
    pen.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createProp() {
  const wheel = new THREE.Group();
  wheel.name = 'Eight spoke oak helm';
  const grain = varnish();
  const mat = (name,color,metalness,roughness,map=null) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const oak = mat('Honey oak under spar varnish',0xcd8044,.025,.39,grain);
  const oak2 = mat('Quarter sawn amber oak',0xb97039,.03,.42,grain);
  const rim = mat('Steam bent mahogany',0xb86136,.02,.38,grain);
  const rim2 = mat('Mahogany heartwood',0x9e4d2c,.02,.39,grain);
  const dark = mat('Darkened end grain',0x68311f,.02,.47,grain);
  const brass = mat('Soft gilded brass',0xeab768,.76,.28);
  const patina = mat('Old bronze',0x956038,.73,.43);
  const brassSkin = mat('Burnished yellow brass',0xf4cb82,.8,.24);
  const shadow = mat('Oil in recesses',0x3d302d,.39,.54);
  const enamel = mat('Petrol green stove enamel',0x205155,.32,.36);
  const hemp = mat('Waxed cotton whipping',0xe6d3a1,0,.76);
  const red = mat('Red tracer yarn',0xaf4026,.04,.63);
  function put(owner,geometry,material,x=0,y=0,z=0) {
    const piece = new THREE.Mesh(geometry,material);
    piece.position.set(x,y,z);
    owner.add(piece);
    return piece;
  }
  // Profiles are in radius and axial distance. Use the length of the meridian for grain UVs.
  function turned(profile,sides=24,a=0,arc=TAU,along=false) {
    const p = profile.map(([r,h])=>new THREE.Vector2(r,h));
    const g = new THREE.LatheGeometry(p,sides,a,arc);
    const d = [0];
    for (let i=1; i<p.length; i++) d.push(d[i-1]+p[i].distanceTo(p[i-1]));
    for (let i=0; i<=sides; i++) for (let j=0; j<p.length; j++) {
      let u=i/sides,v=d[j]/d[d.length-1];
      if (along) [u,v]=[v,u];
      g.attributes.uv.setXY(i*p.length+j,u,v);
    }
    return g;
  }
  function axial(material,profile,sides=64,start=0,arc=TAU) {
    return put(wheel,turned(profile,sides,start,arc).rotateX(Math.PI/2),material);
  }
  function bead(r,tube,z,material,n=64) {
    put(wheel,new THREE.TorusGeometry(r,tube,5,n),material,0,0,z);
  }
  function fastener(x,y,z,r,angle,sign=1) {
    const cap = new THREE.CylinderGeometry(r*.81,r,r*.44,10).rotateX(sign*Math.PI/2);
    put(wheel,cap,brassSkin,x,y,z+sign*r*.19);
    put(wheel,new THREE.BoxGeometry(r*1.32,r*.19,.00085),shadow,x,y,z+sign*r*.411).rotation.z=angle;
  }

  // Two scarf joints flank each handle. Gold and dark hairlines follow the roundover.
  const felloe = [[.479,-.033],[.483,-.043],[.492,-.049],[.566,-.049],
    [.579,-.044],[.585,-.035],[.585,.035],[.579,.044],[.566,.049],
    [.492,.049],[.483,.043],[.479,.033],[.479,-.033]];
  for(let i=0;i<8;i++) {
    axial(i%2 ? rim : rim2,felloe,12,(i-.5)*TAU/8,TAU/8);
  }
  for (const side of [1,-1]) {
    const strip = [[.504,.048],[.551,.048],[.548,.052],[.507,.052],[.504,.048]];
    axial(brass,side>0 ? strip : strip.map(([r,z])=>[r,-z]).reverse(),80);
    bead(.5,.0026,.049*side,dark,80);
    bead(.556,.0026,.049*side,dark,80);
  }
  // Pinned square tenons, turned balusters and flared handgrips.
  const stave = turned([[.032,.131],[.043,.165],[.042,.188],[.034,.195],
    [.034,.202],[.043,.21],[.044,.226],[.04,.239],[.031,.26],[.024,.298],
    [.022,.34],[.024,.365],[.032,.385],[.036,.39],[.036,.402],[.029,.409],
    [.032,.423],[.036,.433]],14,0,TAU,true);
  const grip = turned([[.036,.575],[.04,.608],[.042,.621],[.04,.632],[.033,.64],
    [.03,.654],[.03,.676],[.034,.704],[.04,.739],[.041,.765],[.037,.78],
    [.031,.787],[.028,.792],[.024,.797],[.015,.801],[0,.803]],16,0,TAU,true);
  const shoulder = new RoundedBoxGeometry(.077,.073,.075,1,.009);
  const collar = turned([[.038,.579],[.047,.585],[.048,.591],[.046,.601],
    [.043,.61],[.039,.613]],16);
  const foot = turned([[.042,.14],[.049,.148],[.049,.17],[.045,.175],[.042,.178]],16);
  const beadG = new THREE.TorusGeometry(.0345,.0038,5,14).rotateX(Math.PI/2);
  for (let i=0; i<8; i++) {
    const t = i*TAU/8, c=Math.cos(t),s=-Math.sin(t);
    const arm = new THREE.Group();
    arm.rotation.z=t;
    wheel.add(arm);
    put(arm,stave,i%3===0 ? oak2 : oak);
    put(arm,grip,i%3===0 ? oak : oak2);
    put(arm,foot,brass);
    put(arm,shoulder,rim,0,.447,0);
    put(arm,collar,i===0 ? brassSkin : brass);
    put(arm,beadG,dark,0,.2);
    put(arm,beadG,patina,0,.411);
    put(arm,beadG,dark,0,.64);
    for (const side of [1,-1]) {
      fastener(s*.527,c*.527,.052*side,.014,t+i*1.29,side);
      fastener(Math.sin(t+TAU/16)*.527,Math.cos(t+TAU/16)*.527,.052*side,.0089,t+.94,side);
    }
    // The king spoke is felt by the helmsman, even on a dark watch.
    if (i===0) {
      for(let k=0; k<8; k++) {
        put(arm,new THREE.TorusGeometry(.033+Math.abs(k-3)*.00055,.0047,5,16)
          .rotateX(Math.PI/2),k===3||k===4 ? red : hemp,0,.647+k*.00825);
      }
    }
  }

  // Hardwood barrel, brass cheek plates, and a real recessed shaft socket on the reverse.
  axial(rim2,[[.042,-.078],[.137,-.078],[.153,-.062],[.154,.058],
    [.143,.076],[.042,.076],[.042,-.078]],40);
  axial(brass,[[0,.069],[.146,.069],[.153,.073],[.153,.081],[.147,.089],
    [.104,.089],[.1,.095],[.1,.099],[.094,.105],[0,.105]],48);
  axial(enamel,[[0,.104],[.094,.104],[.093,.12],[.088,.126],[0,.126]],40);
  bead(.145,.004,.09,brassSkin,48);
  bead(.096,.004,.103,patina,48);
  bead(.079,.004,.126,brassSkin,40);
  axial(patina,[[0,.125],[.061,.125],[.063,.132],[.059,.137],[0,.137]],32);
  axial(brass,[[0,.135],[.054,.135],[.059,.14],[.059,.158],[.051,.165],[0,.165]],6);
  axial(brassSkin,[[0,.165],[.032,.165],[.03,.169],[.022,.173],[0,.175]],24);
  axial(patina,[[.038,-.138],[.075,-.138],[.085,-.13],[.087,-.103],[.098,-.095],
    [.143,-.095],[.151,-.088],[.151,-.075],[.038,-.075],[.038,-.138]],40);
  bead(.072,.005,-.138,brass,36);
  axial(shadow,[[0,-.026],[.043,-.026],[.043,0],[0,0]],24);
  for(let i=0;i<8;i++) {
    const t = TAU*(i+.5)/8;
    for (const side of [1,-1]) {
      const x=.123*Math.cos(t),y=.123*Math.sin(t);
      put(wheel,new THREE.CylinderGeometry(.013,.016,.011,6)
        .rotateX(side*Math.PI/2),side>0 ? patina : brass,x,y,side>0 ? .094 : -.1).rotation.z=t;
    }
  }
  for(const child of wheel.children) child.position.y+=.803;
  return wheel;
}
