import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Four 1 m centres along X. Butt the bearer at x = +/-2 m.
// Fix the rear to the wall at z = -.50 m. Seat the eaves at y = 0.
export const view = [1.04, -.265, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Four oak knee braces and eaves bearer';
  const {sin,cos,PI} = Math;

  // Quarter-sawn oak. Meandering growth lines bend around the two small
  // knots, with a second, finer pass for the open vessels of the grain.
  function timberTexture() {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=512;
    c.height=256;
    const g=c.getContext('2d'), data=g.createImageData(512,256);
    let seed=571;
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for (let j=0;j<256;++j) {
      const v=j/256*2*PI;
      for (let i=0;i<512;++i) {
        const u=i/512*2*PI;
        const a=sin(u/2-.86)*4.6,b=sin(v/2-2.13)*2.7;
        const x=sin(u/2-2.26)*6.4,y=sin(v/2-.86)*3.9;
        const k=a*a+b*b,l=x*x+y*y;
        const ripple=.085*sin(u+sin(5*v))+.026*sin(3*u+2*v)+.012*cos(7*u-5*v);
        const w=v+ripple+1.9*b*Math.exp(-k)+1.88*y*Math.exp(-l);
        const fine=24*w+.5*sin(16*w+u);
        const streak=sin(7*w+cos(u))*.46+cos(13*w)*.45;
        const pores=15*Math.pow(.5+.5*cos(fine),4)+9*Math.pow(.5+.5*sin(54*w),10);
        const burl=44*(Math.exp(-k*13)+Math.exp(-l*11));
        const p=235+19*streak-pores-burl+13*(rand()-.5);
        const h=4*(j*512+i);
        data.data[h]=p+3;
        data.data[h+1]=p;
        data.data[h+2]=p-3;
        data.data[h+3]=255;
      }
    }
    g.putImageData(data,0,0);
    const grain=new THREE.CanvasTexture(c);
    grain.colorSpace=THREE.SRGBColorSpace;
    grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    grain.anisotropy=4;
    return grain;
  }
  const timber=timberTexture(), grainSize=1.32;
  const finish=(name,color,roughness=.6,metalness=0,map=null)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
  const oak=finish('Oiled honey oak',0xc48148,.64,0,timber);
  const heart=finish('Dark oak heartwood',0x94532f,.68,0,timber);
  const edge=finish('Sun-warmed oak moulding',0xd39a5b,.58,0,timber);
  const iron=finish('Blued wrought iron',0x303d42,.46,.63);
  const green=finish('Bottle green enamel',0x255052,.4,.42);
  const brass=finish('Old brass',0xbc8842,.36,.68);

  // Bake solid pieces by pivot and finish. Box projection keeps the wood
  // fibres parallel to the length of each member, even on the bevels.
  const batches=new Map();
  function add(m,geometry,axis=0,tone=1,parent=root) {
    if (!batches.has(parent)) batches.set(parent,new Map());
    const set=batches.get(parent);
    if (!set.has(m)) set.set(m,{p:[],n:[],uv:[],c:[]});
    const b=set.get(m);
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++) {
      const pos=[p.getX(i),p.getY(i),p.getZ(i)];
      const normal=[n.getX(i),n.getY(i),n.getZ(i)];
      b.p.push(...pos);
      b.n.push(...normal);
      if (m.map || !uv) {
        const u=(axis+1)%3,v=(axis+2)%3;
        const end=Math.abs(normal[axis])>.88;
        const along=end?pos[u]:pos[axis];
        const across=end?pos[v]:Math.abs(normal[u])>Math.abs(normal[v])?pos[v]:pos[u];
        b.uv.push(along/grainSize+tone*.72,across/grainSize*3.4+tone*3.04);
        const k=end?tone*.807:tone;
        b.c.push(k,k,k);
      } else {
        b.uv.push(uv.getX(i),uv.getY(i));
        b.c.push(tone,tone,tone);
      }
    }
    if (g!==geometry) g.dispose();
    geometry.dispose();
  }
  function box(m,x,y,z,w,h,d,r=0,t=1,parent=root) {
    const axis=w>=h&&w>=d?0:h>=d?1:2;
    const g=r>0 ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    add(m,g.translate(x,y,z),axis,t,parent);
  }
  function peg(m,x,y,z,r,h,axis=2,sides=10,t=1,parent=root) {
    const g=new THREE.CylinderGeometry(r,r,h,sides);
    if (axis===0) g.rotateZ(-PI/2);
    if (axis===2) g.rotateX(PI/2);
    add(m,g.translate(x,y,z),axis,t,parent);
  }

  // Saw the consoles across the side grain. The section is traced in Z,Y
  // and the thickness is along X. A single bevel softens the cut edges.
  function side(m,s,x,width,bevel,grain,tone) {
    const g=new THREE.ExtrudeGeometry(s,{depth:width-bevel*2,
      bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,
      bevelSegments:1,steps:1,curveSegments:6});
    g.translate(0,0,-width/2+bevel);
    g.rotateY(-PI/2);
    add(m,g.translate(x,0,0),grain,tone);
  }
  const nose=new THREE.Shape();
  nose.moveTo(-.39,-.209);
  nose.lineTo(.480,-.209);
  nose.lineTo(.480,-.281);
  nose.lineTo(.465,-.295);
  nose.bezierCurveTo(.398,-.298,.441,-.375,.362,-.375);
  nose.lineTo(.337,-.39);
  nose.lineTo(-.39,-.39);
  nose.closePath();

  const knee=new THREE.Shape();
  knee.moveTo(-.378,-1.159);
  knee.lineTo(-.291,-1.159);
  knee.lineTo(-.278,-1.124);
  knee.bezierCurveTo(-.264,-.871,-.096,-.583,.197,-.494);
  knee.bezierCurveTo(.236,-.481,.29,-.486,.307,-.431);
  knee.lineTo(.315,-.393);
  knee.lineTo(.097,-.393);
  knee.bezierCurveTo(-.082,-.467,-.254,-.636,-.378,-.874);
  knee.closePath();

  const panel=new THREE.Shape();
  panel.moveTo(-.334,-1.076);
  panel.bezierCurveTo(-.266,-.779,-.084,-.526,.219,-.448);
  panel.lineTo(.105,-.439);
  panel.bezierCurveTo(-.061,-.506,-.221,-.666,-.334,-.879);
  panel.closePath();

  function bolt(x,y,z) {
    peg(iron,x,y,z,.041,.014,2,12);
    peg(brass,x,y,z+.012,.023,.017,2,6,.85);
    peg(iron,x,y,z+.021,.012,.005,2,8,1.23);
  }

  // Continuous outer girder with a small stepped drip and the wall ledger.
  box(oak,0,-.11,.322,4,.195,.211,.007,.99);
  box(edge,0,-.033,.329,4,.066,.249,.007);
  box(heart,0,-.079,.421,4,.024,.042,.004,.82);
  box(heart,0,-.182,.33,4,.054,.213,.005,.94);
  box(edge,0,-.164,.436,4,.023,.038,.004,.98);
  box(heart,0,-.117,-.42,4,.234,.154,.007,1.08);
  box(edge,0,-.033,-.41,4,.061,.178,.006,.89);
  box(oak,0,-.191,-.358,4,.048,.127,.006,.88);

  for (let j=0;j<4;++j) {
    const x=j-1.5,t=[.96,1.045,.91,1.02][j];
    // Mortised wall standard and the stepped foot where it meets the masonry.
    box(oak,x,-.752,-.425,.215,1.09,.145,.008,t);
    box(heart,x,-1.31,-.434,.164,.118,.132,.008,t);
    box(edge,x,-1.287,-.41,.246,.048,.18,.005,.93*t);
    box(heart,x,-.294,-.41,.24,.185,.18,.007,t);
    side(oak,nose,x,.179,.006,2,t);
    side(oak,knee,x,.149,.007,1,t);
    side(heart,panel,x,.157,.003,1,t*.86);
    // Through-pins in the two tenons. The inset washers show on either side.
    for(const [z,y] of [[-.326,-.958],[.129,-.434]]) {
      peg(heart,x,y,z,.031,.171,0,12,.77);
      peg(edge,x,y,z,.02,.174,0,10,1.07);
    }
    // Steel saddle goes over the fascia and under the nose of the console.
    box(green,x,-.11,.457,.118,.218,.018,.004,.94);
    box(green,x,-.213,.471,.118,.023,.053,.004);
    box(green,x,-.245,.487,.118,.08,.014,.003);
    box(green,x,-.106,.203,.116,.21,.019,.004);
    bolt(x,-.123,.467);
    peg(brass,x,-.249,.495,.02,.010,2,6,.84);
    box(green,x,-1.213,-.345,.136,.097,.025,.004,.92);
    bolt(x,-1.211,-.328);
    // Rear fasteners seat in the ledger and the posts.
    for(const y of [-.122,-1.211]) {
      peg(iron,x,y,-.496,.038,.005,2,12);
      peg(brass,x,y,-.498,.02,.004,2,6,.81);
    }
    for(const s of [-1,1]) {
      box(iron,x+s*.12,-.296,-.408,.015,.134,.154,.003,1.18);
      peg(brass,x+s*.131,-.296,-.393,.024,.017,0,6,.82);
    }
  }

  for (const [parent,set] of batches) {
    for (const [material,{p,n,uv,c}] of set) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      const part=new THREE.Mesh(g,material);
      part.name=material.name;
      parent.add(part);
    }
  }
  return root;
}
