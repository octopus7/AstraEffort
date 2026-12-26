import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.58, .42, 1];

export function createProp() {
  const trunk = new THREE.Group();
  trunk.name = 'Cambered steamer trunk';
  let seed = 97429;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  // The long slats are quartersawn. Canvas has finer, crossed threads.
  function surface(wood,metal=false) {
    if (typeof document === 'undefined') return null;
    const tile = document.createElement('canvas');
    tile.width = 512; tile.height = wood ? 128 : 512;
    const g = tile.getContext('2d');
    g.fillStyle = wood ? '#f8eddf' : '#f2f1ee'; g.fillRect(0,0,512,tile.height);
    if (wood) {
      for (let i=0; i<235; i++) {
        let x = rand()*680-168, y = rand()*128, l = 14+rand()*260;
        g.strokeStyle = rand()<.35?'rgba(255,255,255,.68)':'rgba(110,46,20,.23)';
        g.lineWidth = rand()*1.7+.4;
        g.beginPath(); g.moveTo(x,y);
        g.bezierCurveTo(x+l*.42,y+3,x+l*.8,y-4,x+l,y+rand()*4); g.stroke();
      }
    } else if(metal) {
      for (let i=0; i<650; i++) {
        const x=rand()*512, y=rand()*512, r=3+rand()*43;
        const shade=g.createRadialGradient(x,y,0,x,y,r);
        shade.addColorStop(0,'rgba(95,84,70,.135)'); shade.addColorStop(1,'rgba(95,84,70,0)');
        g.fillStyle=shade; g.fillRect(x-r,y-r,r*2,r*2);
      }
      for(let i=0; i<800;i++) {
        g.fillStyle=rand()>.5?'rgba(255,255,255,.41)':'rgba(41,58,57,.21)';
        g.fillRect(rand()*512,rand()*512,rand()*21,1+rand()*4);
      }
    } else {
      for (let i=0; i<512; i+=3) {
        g.fillStyle = 'rgba(62,70,61,.095)'; g.fillRect(i,0,1,512); g.fillRect(0,i,512,1);
      }
      for (let i=0;i<1800;i++) {
        g.fillStyle=rand()>.45?'rgba(255,255,255,.2)':'rgba(127,100,75,.066)';
        g.beginPath(); g.arc(rand()*512,rand()*512,rand()*5,0,2*Math.PI); g.fill();
      }
    }
    const t=new THREE.CanvasTexture(tile);
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }
  const cloth=surface(false), grain=surface(true), patina=surface(false,true);
  const mat = (name,color,metalness=0,roughness=.6,map=null) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const teal = mat('Petrol waxed canvas',0x246261,.04,.72,cloth);
  const dark = mat('Blackened iron seams',0x273638,.52,.49);
  const bronze = mat('Aged brass binding',0xc49b65,.7,.4,patina);
  const pale = mat('Rubbed brass edges',0xf1bd6a,.75,.31);
  const iron = mat('Antique tinned steel',0x778a8d,.67,.39,patina);
  const oak = mat('Oiled oak runners',0xb1743b,.03,.53,grain);
  const leather = mat('Chestnut leather grips',0x753822,.03,.56);
  const edge = mat('Leather edge dressing',0xb5693b,.05,.58);
  const core = mat('Latch recess',0x1b201f,.17,.67);
  const parts = new Map();
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  function put(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,w,h,d,x,y,z,r=.003,rx=0,ry=0,rz=0) {
    put(m,r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  function pin(m,r,len,x,y,z,axis='z',sides=10) {
    put(m,new THREE.CylinderGeometry(r,r,len,sides),x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
  }
  function tack(x,y,z,axis='z',r=.0058,m=pale) {
    let g = new THREE.SphereGeometry(r,8,4,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.64,1);
    if(axis==='x')g.rotateZ(-Math.sign(x)*Math.PI/2);
    if(axis==='z')g.rotateX(Math.sign(z)*Math.PI/2);
    put(m,g,x,y,z);
  }
  function bead(m,points,r,n=10) {
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,6,false));
  }
  function emboss(m,coords,d,x,y,z,a=0) {
    const shape=new THREE.Shape(coords.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelSize:.0017,bevelThickness:.0017});
    g.translate(0,0,-d/2);
    put(m,g,x,y,z,0,a);
  }
  const arch = z=>.462+.09*(1-(z/.259)**2);
  const span = Array.from({length:19},(_,i)=>-.259+i*.518/18);
  const curve = y=>span.map(z=>[-z,arch(z)+y]);
  // Lid is a bent shell. Each vertical binding folds over its crown.
  box(teal,.92,.323,.518,0,.1835,0,.012);
  emboss(teal,[[.259,.356],...curve(0),[-.259,.356]],.916,0,0,0,Math.PI/2);
  box(dark,.929,.018,.529,0,.35,0,.004);
  for(const y of [.334,.368,.036]) {
    const h=y===.036?.04:.027;
    box(y===.036?bronze:iron,.936,h,.534,0,y,0,.006);
    box(pale,.938,.0045,.536,0,y+(y===.368?1:-1)*(h*.5-.004),0,.002);
  }
  for(const s of [-1,1]) {
    box(dark,.055,.022,.47,s*.337,.011,0,.005);
    for(const z of [-.15,0,.15]){
      const a=Math.atan(2*.09*z/(.259**2));
      // Split runners meet the steel binding, with brass end nails.
      for (const [x,l] of [[0,.456],[.3445,.145]]) {
        if (x===0 && s<0) continue;
        box(oak,l,.024,.046,s*x,arch(z)+.011,z,.005,a);
        for(const dir of [-1,1]) tack(s*x+dir*(l*.5-.019),arch(z)+.022,z,'y',.005,bronze);
      }
    }
    for(const corner of [false,true]){
      const x=s*(corner?.443:.25), w=corner?.048:.044;
      const metal=corner?bronze:iron;
      const fall=corner?.015:.011;
      emboss(metal,[...curve(fall),...curve(-.004).reverse()],w-.003,x,0,0,Math.PI/2);
      for(const b of [-1,1]) {
        for(const [y,h] of [[.183,.281],[.419,.094]]){
          box(metal,w,h,.015,x,y,b*.262,.003);
          for(const side of [-1,1])
            box(pale,.0036,h-.004,.003,x+side*(w/2-.0055),y,b*.27,.001);
        }
        for(const y of [.086,.217,.301,.44]) {
          if(!corner && ((b===1 && y>.25)||(b===-1 && y===.301)))continue;
          tack(x,y,b*.269);
        }
        bead(pale,span.map(z=>V(x+b*(w/2-.0055),arch(z)+fall+.001,z)),.002,18);
        if(b===1)for (const z of [-.23,-.115,0,.115,.23])tack(x,arch(z)+fall+.001,z,'y',.006);
      }
    }
    // Side irons, leather bail and two solid pinned brass knuckles.
    for (const t of [-1,1]) {
      const z=t*.237;
      for(const [y,h] of [[.18,.287],[.411,.086]]) {
        box(bronze,.015,h,.054,s*.461,y,z,.004);
        for (const u of [-1,1]) tack(s*.469,y+u*(h*.5-.018),z,'x');
      }
      for (const y of [.036,.425]) {
        // Reinforcing cheeks wrap across the front and back panels.
        box(bronze,.083,.055,.018,s*.428,y,t*.267,.008);
        tack(s*.403,y,t*.276,'z',.006);
        tack(s*.451,y,t*.276,'z',.006);
      }
      box(dark,.018,.077,.054,s*.462,.247,t*.13,.006);
      box(bronze,.022,.068,.046,s*.47,.247,t*.13,.007);
      for(const y of [.225,.269])tack(s*.481,y,t*.13,'x',.005);
      pin(pale,.014,.036,s*.483,.246,t*.13,'z',12);
    }
    const bail=[[-.138,.478,.245],[-.116,.496,.239],[-.083,.511,.216],[0,.516,.211],[.083,.511,.216],[.116,.496,.239],[.138,.478,.245]];
    bead(leather,bail.map(([z,x,y])=>V(s*x,y,z)),.016,22);
    bead(edge,bail.map(([z,x,y])=>V(s*(x+.012),y+.009,z)),.0022,22);
    for(const t of [-1,1]){
      pin(bronze,.017,.014,s*.511,.217,t*.081,'z');
      for (const x of [.132,.333])for(const y of [.335,.369,.036])tack(s*x,y,t*.267,'z',.0047);
      for(const z of [.085,.168])for (const y of [.335,.368,.036]) tack(s*.468,y,t*z,'x',.0046);
    }
    // Front draw catch with a steel staple and a hinged brass tongue.
    const u=s*.25;
    box(bronze,.065,.052,.017,u,.389,.276,.006);
    box(bronze,.065,.068,.017,u,.307,.276,.006);
    box(dark,.038,.052,.013,u,.312,.288,.004);
    box(pale,.024,.086,.013,u,.35,.294,.004);
    box(bronze,.04,.023,.019,u,.308,.303,.004);
    for(const v of [-1,1]){
      pin(iron,.011,.017,u+v*.023,.391,.291,'x');
      tack(u+v*.021,.292,.284);
      tack(u+v*.021,.402,.284);
    }
    pin(pale,.011,.03,u,.391,.291,'x');
    pin(iron,.007,.054,u,.312,.312,'x');
    for(const y of [.393,.306]){
      box(bronze,.073,.071,.018,u,y,-.275,.006);
      for (const t of [-1,1])tack(u+t*.023,y,-.284);
    }
    for(const t of [-1,0,1])pin(t===0?iron:pale,.014,.026,u+t*.027,.35,-.286,'x');
  }
  // Stepped lock escutcheon and projecting key barrel.
  const plate=[[-.061,.032],[-.061,-.033],[-.049,-.033],[-.035,-.05],[.035,-.05],[.049,-.033],[.061,-.033],[.061,.032],[.045,.047],[-.045,.047]];
  emboss(dark,plate,.015,0,.299,.269);
  emboss(bronze,plate.map(([x,y])=>[x*.94,y*.92]),.011,0,.299,.282);
  box(bronze,.076,.046,.016,0,.391,.272,.007);
  for (const s of [-1,1]) {
    for (const y of [.28,.319]) tack(s*.044,y,.289);
    tack(s*.026,.395,.28);
  }
  box(pale,.037,.094,.009,0,.348,.289,.004);
  pin(bronze,.012,.058,0,.388,.294,'x',14);
  pin(pale,.031,.014,0,.294,.298,'z',24);
  pin(bronze,.023,.005,0,.294,.307,'z',24);
  pin(core,.0075,.002,0,.299,.31,'z',14);
  box(core,.008,.016,.002,0,.289,.31,.0007);
  for(const [m,list] of parts) trunk.add(new THREE.Mesh(mergeGeometries(list),m));
  return trunk;
}
