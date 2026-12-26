import * as THREE from 'three';

export const view = [0.42, 0.53, 1];

// London pattern, 326 mm high. Origin at the centre of the four bearing pads.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Harbour forge • cast iron anvil';
  const alloy = (name, color, metalness, roughness, vertexColors = false) =>
    Object.assign(new THREE.MeshStandardMaterial({ color, metalness, roughness, vertexColors }), { name });
  const iron = alloy('Sand cast iron with firescale', 0xffffff, .54, .61, true);
  const cheek = alloy('Blue-black iron shoulder', 0x495561, .58, .54);
  const face = alloy('Hammer bright tool steel', 0xa9b3b7, .76, .33);
  const horn = alloy('Drawn and polished beak', 0xffffff, .69, .39, true);
  const dark = alloy('Mill scale at the face weld', 0x303941, .48, .62);
  const relief = alloy('Burnished edges of foundry mark', 0x74818a, .63, .44);
  const abrasion = alloy('Old strikes in the face', 0x78838a, .59, .46);
  const bright = alloy('Fresh slip marks', 0xcbd2ce, .71, .38);
  function put(geometry, material) {
    const mesh = new THREE.Mesh(geometry, material);
    root.add(mesh);
    return mesh;
  }
  function surface(p, c, ix, material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    if (c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return put(g, material);
  }

  // A continuous flared casting. The scallops at the foot flatten out above
  // the mounting pads. Each row specifies height, ends, half depth, fillet,
  // recess in plan and the local iron colour.
  const sections = [
    [0,    -.206,.206,.144,.017,.035,0x3c4147],
    [.004, -.212,.212,.150,.018,.035,0x715b4c],
    [.012, -.212,.212,.150,.018,.035,0x565455],
    [.030, -.211,.211,.149,.018,.034,0x53575b],
    [.035, -.209,.209,.147,.019,.033,0x78746e],
    [.040, -.201,.201,.139,.018,.029,0x505760],
    [.042, -.193,.193,.132,.019,.026,0x42474f],
    [.047, -.187,.187,.128,.022,.024,0x59616a],
    [.063, -.164,.164,.114,.024,.017,0x56636c],
    [.080, -.137,.139,.095,.024,.010,0x485462],
    [.103, -.113,.114,.076,.022,.003,0x42505c],
    [.124, -.103,.104,.069,.021,0,0x404d58],
    [.150, -.104,.104,.067,.022,0,0x455361],
    [.177, -.113,.109,.068,.023,0,0x44515f],
    [.199, -.131,.120,.071,.024,0,0x46515c],
    [.218, -.154,.138,.076,.022,0,0x4d5965],
    [.233, -.169,.159,.081,.020,0,0x475361],
    [.244, -.176,.181,.086,.016,0,0x4b5762],
    [.252, -.176,.207,.089,.013,0,0x495561],
    [.259, -.176,.232,.089,.012,0,0x495561]
  ];
  {
    const p = [], c = [], ix = [];
    let count;
    function ring([y, left, right, d, r, notch], shade) {
      const a = (right - left) / 2, ox = left + a;
      const arc = [];
      for (let i = 0; i < 7; i++) {
        const t = i/7;
        arc.push([a - notch * (1 - t*t)**3, (d-r)*t]);
      }
      for (let i = 0; i < 6; i++) {
        const angle = i*Math.PI/10;
        arc.push([a-r+r*Math.cos(angle), d-r+r*Math.sin(angle)]);
      }
      for (let i = 1; i <= 13; i++) {
        const t = 1-i/13;
        arc.push([(a-r)*t, d - notch*(1 - t*t)**3]);
      }
      count = 4*(arc.length-1);
      const start = p.length/3;
      for (let q = 0; q < 4; q++) {
        for (let i = 0; i < arc.length-1; i++) {
          const [ax, az] = arc[q%2 ? arc.length-1-i : i];
          const x = ox + (q===0 || q===3 ? ax : -ax), z = q<2 ? az : -az;
          const mottling = Math.sin(82*x+93*y+z*233)*Math.cos(y*166+x*32-z*81);
          const rust = Math.sin(42*x-z*20+4)*Math.cos(27*y+3)*Math.sin(x*192-y*105-z*169);
          const col = shade.clone().lerp(new THREE.Color(0x975c39), Math.max(0,rust-.48) * (y < .09 ? 1.3 : .55));
          col.multiplyScalar(1 + .085*mottling);
          p.push(x,y,z);
          c.push(col.r,col.g,col.b);
        }
      }
      if (start) for (let i=0;i<count;i++) {
        const k = start+i, l = start+(i+1)%count;
        ix.push(k-count,k,l-count, l-count,k,l);
      }
    }
    for (let s=1; s<sections.length; s++) {
      const a=sections[s-1], b=sections[s], n=Math.ceil((b[0]-a[0])/.007);
      for (let i=s===1 ? 0:1; i<=n; i++) {
        ring(a.map((v,j)=>v+(b[j]-v)*i/n), new THREE.Color(a[6]).lerp(new THREE.Color(b[6]),i/n));
      }
    }
    const end = p.length/3;
    p.push(0,0,0, 0,.259,0);
    c.push(.04,.043,.045,.06,.07,.08);
    for(let i=0; i<count; i++) {
      const j=(i+1)%count;
      ix.push(end,i,j, end+1,end-count+j,end-count+i);
    }
    surface(p,c,ix,iron);
  }

  // Both punches go right through the overhanging heel and the welded face.
  function roundRect(left,right,bottom,top,r, shape = new THREE.Shape()) {
    shape.moveTo(left+r,bottom);
    shape.lineTo(right-r,bottom);
    shape.quadraticCurveTo(right,bottom,right,bottom+r);
    shape.lineTo(right,top-r);
    shape.quadraticCurveTo(right,top,right-r,top);
    shape.lineTo(left+r,top);
    shape.quadraticCurveTo(left,top,left,top-r);
    shape.lineTo(left,bottom+r);
    shape.quadraticCurveTo(left,bottom,left+r,bottom);
    return shape;
  }
  function plate(lo,hi,left,right,d,r,b,mat,holes) {
    const outline = roundRect(left+b,right-b,-d+b,d-b,r);
    if (holes) {
      const s = .018+b;
      const hardy = roundRect(.267-s,.267+s,-s,s,.0025+b,new THREE.Path());
      const pritchel = new THREE.Path();
      pritchel.absarc(.321,-.039,.010+b,0,Math.PI*2,true);
      outline.holes.push(hardy,pritchel);
    }
    const g = new THREE.ExtrudeGeometry(outline,{depth:hi-lo-2*b, bevelThickness:b,
      bevelSize:b, bevelSegments:3, curveSegments:6});
    g.rotateX(-Math.PI/2);
    g.translate(0,lo+b,0);
    put(g,mat);
  }
  plate(.255,.301,-.178,.352,.090,.008,.004,cheek,true);
  plate(.300,.305,-.178,.352,.090,.009,.0009,dark,true);
  plate(.304,.326,-.181,.354,.092,.007,.003,face,true);
  plate(.281,.297,-.244,-.172,.078,.016,.003,cheek,false);

  // Tapered horn has a level work surface, a sloped belly and a square root.
  {
    const p=[], c=[], ix=[], n=40;
    const profile = [
      [-.482,.294,.289,.002,1,0xb6babe],
      [-.478,.296,.285,.006,1,0xb5bfc1],
      [-.459,.297,.276,.012,1,0x9aa8b1],
      [-.421,.298,.259,.023,1,0x929faa],
      [-.377,.298,.240,.036,1,0x85939e],
      [-.335,.297,.222,.049,1,0x85919b],
      [-.290,.296,.204,.063,.97,0x73808c],
      [-.263,.295,.195,.071,.82,0x6d7c8a],
      [-.240,.294,.188,.077,.64,0x586777],
      [-.203,.294,.182,.081,.5,0x53616d],
      [-.164,.294,.182,.079,.48,0x495561],
      [-.119,.291,.201,.070,.50,0x495561]
    ];
    for (const [x,top,bottom,w,power,tint] of profile) {
      const start=p.length/3;
      for (let i=0;i<n;i++) {
        const theta=2*Math.PI*i/n, a=Math.cos(theta), b=Math.sin(theta);
        const f=v=>Math.sign(v)*Math.abs(v)**power;
        p.push(x,(top+bottom)/2+(top-bottom)*f(a)/2,w*f(b));
        const tone=new THREE.Color(tint).multiplyScalar(.85+.2*a+.05*Math.cos(5*theta));
        c.push(tone.r,tone.g,tone.b);
        if (start) {
          const k=start+i,l=start+(i+1)%n;
          ix.push(k-n,l-n,k, l-n,l,k);
        }
      }
    }
    for(let i=1;i<n-1;i++) ix.push(0,i+1,i);
    surface(p,c,ix,horn);
  }

  // Raised anchor maker's device, cast into both flanks, with rubbed edges.
  for (const side of [-1,1]) {
    const device=new THREE.Group();
    device.position.set(-.005,.154,side*.067);
    if(side<0) device.rotation.y=Math.PI;
    root.add(device);
    const stamp=new THREE.Shape();
    const coords=[[0,-.033],[-.018,-.023],[-.029,-.011],[-.032,-.016],[-.035,-.002],
      [-.021,-.006],[-.025,-.009],[-.014,-.018],[-.0035,-.021],[-.0025,.013],
      [-.019,.013],[-.019,.018],[-.0025,.018],[-.0025,.023],[.0025,.023],
      [.0025,.018],[.019,.018],[.019,.013],[.0025,.013],[.0035,-.021],
      [.014,-.018],[.025,-.009],[.021,-.006],[.035,-.002],[.032,-.016],
      [.029,-.011],[.018,-.023]];
    coords.forEach(([x,y],i)=> i ? stamp.lineTo(x,y) : stamp.moveTo(x,y));
    stamp.closePath();
    const reliefMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(stamp,{depth:.005,bevelThickness:.001,
      bevelSize:.0008,bevelSegments:2}),relief);
    reliefMesh.position.z=-.001;
    device.add(reliefMesh);
    const eye=new THREE.Mesh(new THREE.TorusGeometry(.0068,.0026,7,20),relief);
    eye.position.set(0,.029,.0026);
    device.add(eye);
  }

  // Knife-thin marks taper away at each end, grouped by hammering direction.
  for(const [index,material] of [abrasion,bright].entries()) {
    const p=[], ix=[];
    for(let i=0;i<29;i++) {
      const k=i*31+index*17, x=.024+.175*Math.sin(k*14.53), z=.072*Math.sin(k*42.37);
      const dx=.003+.011*Math.sin(6.65*k)**2, dz=dx*(.28+.48*Math.sin(k*8.94));
      const j=p.length/3;
      p.push(x-dx,.32604,z-dz,x,.32605,z+.00045,x+dx,.32604,z+dz,x,.32605,z-.00023);
      ix.push(j,j+1,j+2,j,j+2,j+3);
    }
    surface(p,[],ix,material);
  }
  return root;
}
