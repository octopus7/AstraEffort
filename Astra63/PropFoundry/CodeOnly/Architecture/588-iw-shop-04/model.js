import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI, TAU=PI*2, V=THREE.Vector3;
function paint(name,color,roughness=.56,metalness=.1,options={}) {
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
}
function frame(name,p,x=0,y=0,z=0,ry=0) {
  const q=new THREE.Group(); q.name=name;
  q.position.set(x,y,z); q.rotation.y=ry;
  if(p)p.add(q);
  return q;
}
function add(p,m,g,x=0,y=0,z=0){
  const o = new THREE.Mesh(g,m);o.name=m.name;
  o.position.set(x,y,z);p.add(o);return o;
}
function box(p,m,x,y,z,w,h,d,b=0) {
  return add(p,m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
}
function rod(p,m,a,b,r,t=r,n=10){
  const v=new V(...b).sub(new V(...a)), c=v.clone().multiplyScalar(.5).add(new V(...a));
  const o=add(p,m,new THREE.CylinderGeometry(t,r,v.length(),n),c.x,c.y,c.z);
  o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o;
}
function panel(p,m,points,z,d,bevel=0) {
  const shape=new THREE.Shape(points.map(u=>new THREE.Vector2(...u)));
  return add(p,m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),0,0,z);
}
function finish(p) {
  p.updateMatrixWorld(true);
  const materials=new Map();
  p.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!materials.has(o.material)) materials.set(o.material,[]);
    materials.get(o.material).push(g);
  });
  p.clear();
  for(const [m,gs] of materials)add(p,m,mergeGeometries(gs));
  return p;
}

// One 3 m residential shopfront post. Foot centred at the street datum, +Z out.
// 0.464 x 0.422 m shoe, 1.30 x 0.394 m lintel seat along the X bay at y=3.
export const view=[.46,.17,1];

export function createProp() {
  const p=frame('Fluted cast-iron shopfront column');
  const iron=paint('Exposed blued cast iron',0x293e42,.51,.54),
    oil=paint('Dark teal enamel',0x255052,.39,.27),
    high=paint('Raised teal enamel',0x407d77,.4,.24),
    shaft=paint('Fluted green enamel',0xffffff,.45,.22,{vertexColors:true}),
    recess=paint('Deep turquoise rebates',0x133c40,.51,.16),
    gild=paint('Honey bronze highlight',0xe6af57,.34,.60),
    brass=paint('Aged brass fillets',0xc0853d,.39,.57),
    patina=paint('Patinated bronze casting',0x94542b,.43,.49),
    buff=paint('Worn pale green edges',0x66a095,.46,.19);
  function band(m,y,r,h,R=r,n=24) {
    rod(p,m,[0,y,0],[0,y+h,0],r,R,n);
  }
  function turned(m,profile,n=28) {
    add(p,m,new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r,y)),n));
  }
  function line(q,m,points,r,n=14,s=6) {
    add(q,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new V(...v))),n,r,s));
  }
  function slab(m,y,w,d,h,b=.005) {
    box(p,m,0,y+h/2,0,w,h,d,b);
  }
  function bolt(q,x,y,z,r=.014) {
    rod(q,iron,[x,y,z],[x,y,z+.007],r*1.25,r*1.25,10);
    rod(q,brass,[x,y,z+.006],[x,y,z+.018],r,r*.95,6);
  }
  // Bed plate and four through bolts. The upper plinth has a cast recessed
  // panel on each face, with clipped corners and diamond-shaped bosses.
  slab(iron,0,.464,.422,.048,.009);
  slab(oil,.048,.394,.359,.037,.007);
  slab(high,.085,.355,.336,.025);
  slab(patina,.11,.328,.309,.012,.003);
  slab(oil,.122,.296,.28,.346,.009);
  for(const x of [-.199,.199]) for(const z of [-.177,.177]){
    rod(p,iron,[x,.048,z],[x,.056,z],.023,.023,12);
    rod(p,brass,[x,.055,z],[x,.074,z],.017,.017,6);
    rod(p,iron,[x,.074,z],[x,.08,z],.009,.009,8);
  }
  function clipped(q,m,w,h,c,z,d) {
    panel(q,m,[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]],z,d,.0018);
  }
  for(let i=0;i<4;i++){
    const q=frame('Shoe casting',p,0,.295,0,i*PI/2);
    const z=i%2?.148:.14;
    clipped(q,high,.116,.149,.028,z,.008);
    clipped(q,brass,.103,.136,.021,z+.008,.004);
    clipped(q,recess,.098,.131,.02,z+.012,.004);
    panel(q,oil,[[0,-.109],[.074,0],[0,.109],[-.074,0]],z+.016,.009,.003);
    panel(q,brass,[[0,-.055],[.035,0],[0,.055],[-.035,0]],z+.027,.005,.001);
    bolt(q,0,0,z+.032,.013);
  }
  slab(iron,.468,.318,.302,.018);
  slab(high,.486,.356,.341,.041,.007);
  slab(oil,.527,.324,.308,.024);
  // Small chips on the exposed edges of the foot paint.
  for(let i=0;i<4;i++){
    const q=frame('Worn foot edge',p,0,0,0,i*PI/2),z=i%2?.148:.14;
    for(let j=0;j<4;j++){
      const y=.15+.083*j+.008*Math.sin(j+i);
      const x=(i%2?.127:.136)*(j%2?1:-1);
      panel(q,j===2?iron:buff,[[x,y],[x-.002,y+.007],[x+.001,y+.023],[x+.0015,y+.005]],z,.0005);
    }
  }
  // Classical ogee foot, repeated neck rings, and reed collars.
  turned(oil,[[.55,.149],[.554,.151],[.571,.158],[.586,.154],[.61,.13],[.634,.118],[.655,.118]]);
  band(brass,.559,.157,.012,.163,28);
  band(gild,.571,.163,.009,.162,28);
  band(recess,.627,.124,.025);
  band(high,.652,.127,.031,.139);
  band(brass,.683,.143,.016,.141);
  band(oil,.699,.136,.051,.115);
  // A continuous surface with 14 shallow concave flutes and narrow reeds.
  // The shaft swells slightly at its lower third before tapering to the neck.
  const profile=[[.715,.121],[.845,.116],[1.12,.114],[1.54,.109],[1.95,.101],[2.223,.098],[2.331,.101]];
  const offsets=[0,.17,.45,.56,.45,.17,0,-.025];
  const pos=[],uv=[],indices=[],colors=[];
  const n=14*offsets.length;
  for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
    const [y,r]=profile[j],u=i/n,a=TAU*u,f=offsets[i%8],rr=r*(1-f*.219);
    pos.push(Math.sin(a)*rr,y,Math.cos(a)*rr);
    uv.push(u,(y-.715)/1.616);
    const c=new THREE.Color(0x3a7972).lerp(new THREE.Color(0x174349),f*1.76);
    if(i%8===7)c.lerp(new THREE.Color(0x68a394),.41);
    c.multiplyScalar(.949+.058*Math.sin(a*5+j*.7));
    colors.push(c.r,c.g,c.b);
    if(j&&i){
      const d=(n+1)*j+i,b=d-(n+1);
      indices.push(b-1,b,d,d,d-1,b-1);
    }
  }
  const stem=new THREE.BufferGeometry();
  for(const [name,arr,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
    stem.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
  stem.setIndex(indices);stem.computeVertexNormals();add(p,shaft,stem);
  // Leaf ribs on the bell and foot are shaped as tapered raised castings.
  function leaf(y,sign,length,r,spread,tip,m,count) {
    for(let i=0;i<count;i++){
      const q=frame('Leaf on bell',p,0,y,0,TAU*i/count);
      const vertices=[],tex=[],tri=[];
      for(let j=0;j<=5;j++)for(let k=0;k<3;k++){
        const t=j/5;
        const w=spread*[.35,.87,1,.82,.47,.035][j];
        const x=(k-1)*w, z=r+(tip-r)*t+(k===1?.014:.001)*Math.sin((.1+t*.81)*PI);
        vertices.push(x,t*length*sign,z);tex.push(k*.5,t);
        if(j&&k){
          const d=j*3+k,b=d-3;
          if(sign>0)tri.push(b-1,b,d,d,d-1,b-1);
          else tri.push(b-1,d,b,d,b-1,d-1);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.setIndex(tri);g.computeVertexNormals();
      m.side=THREE.DoubleSide; add(q,m,g);
    }
  }
  leaf(.726,1,.202,.127,.029,.116,high,14);
  leaf(.727,1,.153,.13,.014,.122,brass,7);
  band(high,.914,.12,.022,.119);
  band(brass,.936,.119,.01,.117);
  band(oil,2.134,.101,.025,.108);
  band(brass,2.159,.111,.019,.108);
  band(high,2.178,.107,.023,.113);
  band(iron,2.201,.11,.036,.112);
  band(gild,2.237,.117,.016,.119);
  turned(oil,[[2.252,.112],[2.283,.116],[2.332,.132],[2.351,.145],[2.362,.148]]);
  leaf(2.353,-1,.107,.147,.026,.115,brass,14);
  band(high,2.354,.149,.028,.155);
  band(oil,2.382,.151,.036,.132);
  band(brass,2.418,.133,.016,.131);
  // Slender central block between the rising brackets.
  slab(oil,2.434,.235,.226,.119,.009);
  slab(high,2.553,.267,.262,.029);
  slab(brass,2.582,.291,.281,.026);
  slab(oil,2.608,.304,.288,.247,.01);
  for(let i=0;i<4;i++){
    const q=frame('Collar bolt',p,0,2.494,0,i*PI/2);
    const z=i%2?.117:.112;
    box(q,high,0,0,z,.182,.059,.012,.004);
    bolt(q,0,0,z+.006,.015);
  }
  // Twin open scroll brackets. A wide load-bearing web is flanked by
  // proud cream-bronze beads on both faces of the casting.
  const sweep=[[.105,2.356],[.20,2.427],[.326,2.592],[.476,2.728],[.571,2.78],[.592,2.86]];
  for(const s of [-1,1]){
    const q=frame('Open spandrel',p,0,0,0,s<0?PI:0);
    const path=new THREE.CatmullRomCurve3(sweep.map(([x,y])=>new V(x,y,0)));
    const outside=[],inside=[];
    for(let i=0;i<=22;i++){
      const pt=path.getPoint(i/22),d=path.getTangent(i/22),w=.026+.022*Math.pow(i/11-1,4);
      outside.push([pt.x+d.y*w,pt.y-d.x*w]);
      inside.push([pt.x-d.y*w,pt.y+d.x*w]);
    }
    panel(q,oil,[...outside,...inside.reverse()],-.048,.096,.004);
    for(const t of [-1,1]){
      line(q,brass,sweep.map(([x,y])=>[x,y,t*.054]),.0068,26);
      rod(q,oil,[.537,2.804,0],[.537,2.804,.071*t],.055,.055,16);
      rod(q,patina,[.537,2.804,t*.07],[.537,2.804,t*.075],.04,.039,16);
      rod(q,gild,[.537,2.804,t*.075],[.537,2.804,t*.09],.026,.019,8);
    }
    line(q,high,[[.171,2.432,0],[.205,2.56,0],[.317,2.652,0],[.384,2.752,0],
      [.341,2.829,0],[.237,2.83,0],[.191,2.764,0],[.218,2.7,0],[.277,2.7,0],[.285,2.743,0],[.256,2.759,0]],.021,36,9);
    rod(q,brass,[.256,2.759,-.026],[.256,2.759,.026],.028,.028,12);
    line(q,oil,[[.383,2.743,0],[.426,2.794,0],[.459,2.843,0]],.021,9);
    rod(q,oil,[.537,2.758,0],[.537,2.86,0],.057,.082,12);
    box(q,high,.534,2.856,0,.179,.042,.189,.009);
  }
  // Radiating floral medal on all four cheek faces.
  for(let i=0;i<4;i++) {
    const q=frame('Cast rosette',p,0,2.73,0,i*PI/2);
    const z=i%2?.151:.143;
    clipped(q,high,.121,.108,.035,z,.008);
    rod(q,brass,[0,0,z+.007],[0,0,z+.02],.101,.097,24);
    rod(q,recess,[0,0,z+.019],[0,0,z+.027],.086,.086,24);
    for(let j=0;j<8;j++) {
      const a=TAU*j/8;
      const petal=add(q,j%2?brass:gild,new THREE.SphereGeometry(1,7,5),
        .052*Math.sin(a),.052*Math.cos(a),z+.027);
      petal.scale.set(.017,.029,.009);petal.rotation.z=-a;
    }
    bolt(q,0,0,z+.026,.022);
  }
  slab(high,2.85,.366,.325,.039);
  slab(oil,2.871,1.228,.306,.045);
  slab(brass,2.916,1.255,.338,.013,.003);
  slab(iron,2.929,1.3,.394,.071,.01);
  for(const s of [-1,1]) {
    box(p,high,0,2.963,s*.198,1.23,.023,.005,.002);
    for(const x of [-.58,-.255,.255,.58]){
      const q=frame('Lintel fixing',p,x,2.965,s*.2,s<0?PI:0);
      bolt(q,0,0,0,.013);
    }
  }
  return finish(p);
}
