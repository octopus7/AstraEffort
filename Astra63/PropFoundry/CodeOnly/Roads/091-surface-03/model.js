import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.46, .31, 1];

// Outfall headwall. Two metre clear bore, spring at 1.25 m, invert at .12 m.
// Back mating plane z = -.46. The gate and apron project towards +Z.
export function createProp() {
  const root = new THREE.Group(), batches = new Map(), pi = Math.PI;
  root.name = 'Bricked outfall with hinged flood screen';
  let seed = 1027;
  const rand = () => (seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296;
  const V = (...p) => new THREE.Vector3(...p);
  function mat(name, palette, roughness=.82, metalness=0) {
    const m = new THREE.MeshStandardMaterial({name, vertexColors:true, roughness, metalness});
    batches.set(m, {palette:palette.split(' '), geo:[]});
    return m;
  }
  const lime = mat('Weathered lime pointing','746861');
  const reds = mat('Pressed red clay brick','a44e35 ae5b40 9f4935 ac5335 b75d40 b46948 944936');
  const wet = mat('Tide-stained clinker','724735 774137 854431 794531 85533e');
  const arch = mat('Radial firebrick','943d28 a14b2f ac5237 9f422e bd603e');
  const stone = mat('Honey limestone dressings','c9ae84 d6bd92 bda780 c6ac89 d4b48b');
  const dark = mat('Waterworn blue whinstone','626762 636863 696e6b 767972 727365');
  const iron = mat('Salt-aged bottle green iron','274445 304b48 385554 264342',.44,.61);
  const trim = mat('Raised edges of the casting','517271 496766',.4,.55);
  const rust = mat('Scale on hinge straps','905033 985b3a 865035',.62,.35);
  const brass = mat('Old brass pins and lock','bd853e d39f53',.34,.68);
  const voids = mat('Keyway and recesses','272c2b');
  const water = mat('Brackish tide','306362',.22,.27);
  const foam = mat('Pale ripples on the sill','7fa79a 68988a',.3,.18);
  const moss = mat('Saxifrage growing in joints','637438 889042 516238 708342',.91);
  function put(g,m,x=0,y=0,z=0,rot=null,tint=1) {
    if(g.index) g = g.toNonIndexed();
    if(rot) g.applyQuaternion(rot);
    g.translate(x,y,z);
    const b=batches.get(m), color=new THREE.Color('#'+b.palette[Math.floor(rand()*b.palette.length)]).multiplyScalar(tint);
    const c=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<c.length;i+=3) color.toArray(c,i);
    g.deleteAttribute('uv');
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    b.geo.push(g);
  }
  function rod(a,b,r,m,n=10,rTop=r) {
    const dir=V(...b).sub(V(...a));
    const mid=V(...a).addScaledVector(dir,.5);
    put(new THREE.CylinderGeometry(rTop,r,dir.length(),n),m,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  // Dressed prisms with an individually cut chamfer on every arris.
  function block(p,d,bevel,m,x=0,y=0,z=0,rot=null,tint=1) {
    const n=p.length, sides=[], inset=[], data=[];
    const tri=(a,b,c)=>data.push(...a,...b,...c);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    for(let i=0;i<n;i++) {
      const [a,b]=p[i], [c,d]=p[(i+1)%n], len=Math.hypot(c-a,d-b);
      sides.push([(b-d)/len,(c-a)/len]);
    }
    for(let i=0;i<n;i++){
      const [a,b]=sides[(i+n-1)%n], [c,d]=sides[i], h=bevel/(1+a*c+b*d);
      inset.push([p[i][0]+h*(a+c),p[i][1]+h*(b+d)]);
    }
    const rings=[inset,p,p,inset].map((rim,j)=>rim.map(v=>[...v,[-d/2,-d/2+bevel,d/2-bevel,d/2][j]]));
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      for(let k=0;k<3;k++)quad(rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]);
      if(i>0&&j){tri(rings[3][0],rings[3][i],rings[3][j]);tri(rings[0][0],rings[0][j],rings[0][i])}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
    g.computeVertexNormals(); put(g,m,x,y,z,rot,tint);
  }
  function box(x,y,z,w,h,d,m,b=.009,rot=null,tint=1) {
    block([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,b,m,x,y,z,rot,tint);
  }
  const cy=1.25;
  function voussoir(i,o,a,b,d,m,z,bevel=.009) {
    const at=(r,t)=>[r*Math.cos(t),cy+r*Math.sin(t)];
    block([at(i,a),at(o,a),at(o,b),at(i,b)],d,bevel,m,0,0,z);
  }

  // The backing is cut right through, so the bars are readable in silhouette.
  const wall=new THREE.Shape();
  wall.moveTo(-1.78,.06);wall.lineTo(-1.03,.06);wall.lineTo(-1.03,cy);
  wall.absarc(0,cy,1.03,pi,0,true);
  wall.lineTo(1.03,.06);wall.lineTo(1.78,.06);wall.lineTo(1.78,2.69);wall.lineTo(-1.78,2.69);wall.closePath();
  put(new THREE.ExtrudeGeometry(wall,{depth:.76,bevelEnabled:false,curveSegments:23}),lime,0,0,-.38);
  const curve=y=>y<=cy?1.435:Math.sqrt(Math.max(0,1.435**2-(y-cy)**2));
  for (const sign of [-1,1]) {
    for(let j=0;j<16;j++) {
      const y=.13+j*.16, a=curve(y), b=curve(y+.16);
      let x=1.81, w=(j%2 ? .22:.418);
      while(x>a+.008) {
        const last=x-w<a+.126, l=last?a:x-w, u=last?b:l;
        const p=[[l+.005,y+.005],[x-.005,y+.005],[x-.005,y+.155],[u+.005,y+.155]];
        if(sign<0){p.reverse();for(const v of p)v[0]*=-1}
        for(const s of [1,-1]) block(p,.105,.008,j<2?wet:reds,0,0,s*(.389+.009*rand()),null,j===2?.86:1);
        x=l; w=.38+.035*rand();
      }
    }
    const x=sign*1.774;
    box(x,1.38,.095,.491,2.59,1.012,lime);
    // Projecting flanking piers, bonded around the return.
    for(let j=0;j<14;j++) {
      const y=.37+j*.16, count=j%2?3:2;
      for(let i=0;i<count;i++){
        const span=1.09/count;
        box(x,y,-.458+span*(i+.5),.528,.15,span-.01,j===0?wet:reds);
      }
    }
    box(x,.115,.165,.665,.23,1.25,dark,.019);
    box(x,.269,.167,.614,.078,1.19,stone,.012,null,.77);
    box(x,2.592,.108,.572,.128,1.125,stone,.013);
    box(x,2.672,.106,.608,.052,1.19,dark,.009);
    box(x,2.804,.109,.69,.214,1.25,stone,.026);
    box(x,2.935,.107,.575,.061,1.123,stone,.014);
    // Staggered quoin stones bind the upright reveals.
    for(let j=0;j<4;j++) {
      const w=.307+(j%2)*.068;
      box(sign*(1+w/2),.26+.28*j,0,w,.275,.975,j===0?dark:stone,.012,null,j===1?.88:1);
    }
    box(sign*1.217,cy-.048,.01,.486,.128,1.056,stone,.014);
    box(sign*1.218,cy-.13,.01,.441,.043,1.008,dark,.006);
  }
  for(let i=0;i<31;i++) {
    voussoir(1.286,1.44,i*pi/31+.004,(i+1)*pi/31-.004,.944,arch,0);
  }
  for(let i=0;i<17;i++) {
    const key=i===8;
    voussoir(key?.969:1,key?1.476:1.306,i*pi/17+.003,(i+1)*pi/17-.003,key?1.126:.998+.026*rand(),stone,0,.013);
  }
  // Continuous drip edge under the capstones.
  box(0,2.716,0,3.073,.079,1.017,dark,.009);
  for(let i=-2;i<=2;i++)box(.61*i,2.818,0,.602,.135,1.076,stone,.014);
  box(0,.046,.145,3.046,.092,1.209,dark,.008);
  for(let i=-3;i<=3;i++) box(.418*i,.098,.66,.41,.11,.314,dark,.014);
  box(0,.13,.055,2.013,.034,1.053,water,.006);
  for(let i=0;i<12;i++){
    const x=rand()*1.61-.8,z=.349+rand()*.22;
    rod([x-.087,.147,z],[x+.044+rand()*.107,.147,z+.008],.005,foam,5,.002);
  }
  // Fanlight with a heavy concentric iron rim and a bronze axle boss.
  for (let i=0;i<24;i++) {
    voussoir(.918,.999,i*pi/24,(i+1)*pi/24,.12,iron,.178,.003);
    voussoir(.848,.878,i*pi/24,(i+1)*pi/24,.058,trim,.183,.002);
  }
  for (let i=1;i<12;i++) {
    const t=i*pi/12;
    rod([0,cy,.172],[.95*Math.cos(t),cy+.95*Math.sin(t),.172],.027,iron);
    const x=.864*Math.cos(t), y=cy+.864*Math.sin(t);
    rod([x,y,.21],[x,y,.233],.02,rust,8);
  }
  rod([0,cy,.09],[0,cy,.266],.185,iron,24);
  rod([0,cy,.259],[0,cy,.295],.132,trim,24);
  rod([0,cy,.294],[0,cy,.311],.094,iron,24);
  rod([0,cy,.3],[0,cy,.334],.046,brass,8);
  for (const s of [-1,1]) {
    box(s*.953,.704,.171,.089,1.126,.141,iron);
    box(s*.046,.699,.173,.073,1.088,.119,iron);
    for (let i=1;i<6;i++) {
      const x=s*.157*i;
      rod([x,.167,.168],[x,cy,.168],.03,iron,8);
      rod([x,.156,.17],[x,.304+rand()*.065,.17],.031,rust,8);
    }
    for(const y of [.246,.853,1.225]) {
      box(s*.478,y,.194,.946,.089,.138,iron,.008);
      box(s*.478,y+.026,.258,.93,.015,.02,trim,.003);
      for(let k=0;k<6;k++) {
        const x=s*(k===0?.048:.157*k);
        rod([x,y,.253],[x,y,.28],.018,k===0?brass:rust,8,.014);
      }
    }
    for(const y of [.332,1.059]) {
      box(s*.846,y,.248,.251,.077,.048,rust,.006);
      rod([s*.949,y-.084,.254],[s*.949,y+.084,.254],.045,iron,10);
      for(const h of [-.065,.065]) rod([s*.949,y+h-.012,.254],[s*.949,y+h+.012,.254],.048,brass);
    }
  }
  box(0,.86,.289,.343,.1,.046,rust,.008);
  rod([0,.864,.286],[0,.864,.371],.033,brass,10);
  put(new THREE.TorusGeometry(.056,.014,6,20),trim,0,.807,.356);
  box(0,.74,.357,.145,.137,.076,brass,.014);
  rod([0,.755,.391],[0,.755,.4],.017,voids,9);
  box(0,.73,.398,.017,.044,.009,voids,.002);

  // Tufts sprouting from wet masonry joints.
  for(const [x,y,z,count] of [[-1.58,.314,.682,12],[1.79,.307,.68,10],[-1.19,.14,.534,8],[1.29,.154,.583,9],[-1.44,2.688,.51,7],[1.956,.302,.602,7],[-1.61,.24,-.41,7]]) {
    for(let j=0;j<count;j++){
      const a=rand()*pi*2, h=.054+rand()*.116, b=x+rand()*.152-.076;
      const tilt=new THREE.Quaternion().setFromEuler(new THREE.Euler(.18+rand()*.92,a,rand()-.5,'YXZ'));
      const v=V(0,h*.36,0).applyQuaternion(tilt).add(V(b,y,z+rand()*.039));
      put(new THREE.OctahedronGeometry(1).scale(.023,h*.68,.013),moss,...v.toArray(),tilt);
    }
  }
  for(const [m,b] of batches) if(b.geo.length) {
    const mesh=new THREE.Mesh(mergeGeometries(b.geo),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
