import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Three-sided, bracketed oriel for a 4 x 3 m house course.
// Rear mounting plane Z=-0.57 m. Projection including canopy 1.14 m.
export const view=[.61,.265,1];
export function createProp() {
  const result = new THREE.Group(), parts = new Map();
  const pi = Math.PI, c = Math.cos, s = Math.sin;
  function finish(name,color,roughness=.72,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  let X=0,Z=0,yaw=0;
  function put(m,geo,x=0,y=0,z=0,roll=0) {
    if (roll) geo.rotateZ(roll);
    geo.translate(x,y,z).rotateY(yaw).translate(X,0,Z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(m,x,y,z,w,h,d,b=0,roll=0) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,roll);
  }
  function bar(m,x1,y1,x2,y2,z,w,d,b=0) {
    box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,d,b,Math.atan2(y2-y1,x2-x1));
  }
  function relief(m,outline,z,d,b=0) {
    const shape = new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    put(m,new THREE.ExtrudeGeometry(shape,{depth:d-2*b, bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  const red=finish('Oxide red timber','#92402b',.53),
    mahogany=finish('Weathered mahogany','#642f25',.54),
    warm=finish('Rubbed cherry edges','#ba6540',.51),
    gold=finish('Aged brass catches','#e4a550',.32,.62),
    cream=finish('Linen white oil paint','#ecd9af',.53),
    shade=finish('Aged ochre paint','#c6a16d',.63),
    teak=finish('Waxed oak interior','#ad7144',.54),
    teal=finish('Painted green panels','#24534f',.42),
    verdigris=finish('Copper roof panels','#44867d',.53,.38),
    seams=finish('Raised patina seams','#34605c',.45,.45),
    alt=finish('Weathered copper','#55938a',.54,.38),
    brass=finish('Oxidised brass drip edge','#95623b',.45,.5),
    lead=finish('Leaded glass saddle bars','#353d41',.47,.41),
    glass=finish('Sky blue window glass','#6595a4',.21,.32),
    gem=finish('Amber bottle glass','#e5a34a',.25,.26),
    mint=finish('Mint green art glass','#68bfad',.22,.18),
    linen=finish('Pleated linen behind glass','#ddcaaa',.57,.1),
    braid=finish('Warm silk tiebacks','#a97c42',.48,.22),
    reflection=finish('Pearl blue glass sheen','#bfded8',.28,.12);
  reflection.transparent=true;
  reflection.opacity=.18;
  reflection.depthWrite=false;

  const W=.81,F=.394,B=-.57,side=1.346;
  const L=Math.hypot(side-W,F-B),turn=Math.atan2(F-B,side-W);
  function local(i) {
    X=i*(W+side)*.5;
    Z=i===0?F:(F+B)/2;
    yaw=i*turn;
  }
  function reset() {X=0;Z=0;yaw=0;}
  function ledge(m,y,h,ext,b=0) {
    const front=W+ext*Math.tan(turn/2);
    const rear=side+ext/s(turn);
    const p=[[-front,-F-ext],[front,-F-ext],[rear,-B],[-rear,-B]];
    const contour=new THREE.Shape(p.map(v=>new THREE.Vector2(...v)));
    const geo=new THREE.ExtrudeGeometry(contour,{depth:h-2*b,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1});
    put(m,geo.rotateX(-pi/2),0,y+b,0);
  }
  // Scroll-cut oak knee brackets rising from the same wall plane.
  const bracket=[[0,.074],[.142,.074],[.158,.152],[.240,.182],[.327,.217],
    [.448,.315],[.569,.355],[.752,.373],[.824,.422],[.855,.537],[0,.537]];
  for(const k of [-1,1]) {
    X=k*.674; Z=B;yaw=-pi/2;
    box(mahogany,.060,.267,0,.115,.534,.216,.009);
    box(red,.11,.039,0,.126,.071,.244,.01);
    box(shade,.11,.094,0,.143,.035,.234,.006);
    relief(red,bracket,0,.156,.009);
    for (const j of [-1,1]) {
      relief(warm,[[.165,.214],[.25,.245],[.41,.361],[.576,.411],[.731,.428],[.772,.488],[.165,.488]],j*.08,.028,.004);
      put(gold,new THREE.CylinderGeometry(.045,.045,.016,12).rotateX(pi/2),.249,.39,j*.101);
    }
    box(mahogany,.42,.52,0,.83,.072,.203,.012);
    box(shade,.445,.546,0,.884,.048,.233,.006);
    reset();
  }
  ledge(mahogany,.545,.085,.087,.014);
  ledge(shade,.616,.039,.108,.007);
  ledge(red,.648,.257,.029,.009);
  ledge(mahogany,.887,.047,.061,.009);
  ledge(cream,.92,.071,.139,.009);
  ledge(brass,.98,.018,.155,.004);
  ledge(teak,.994,.014,.023);
  box(warm,0,.753,B,2.638,.241,.036,.01);
  for(let j=-8;j<=8;j++)
    box(teak,j*.15,.763,B-.018,.141,.216,.014,.003);
  // Gathered fabric, with folds that compress at the ribbon instead of a flat cutout.
  function drape(k,span,inside=false) {
    const rows=[[1.042,.236],[1.09,.222],[1.286,.153],[1.365,.128],[1.4,.129],
      [1.476,.187],[1.69,.289],[1.873,.327],[2.032,.382]];
    const pos=[],uv=[],idx=[],count=25;
    for(let j=0;j<rows.length;j++) {
      const [y,w]=rows[j];
      for(let i=0;i<count;i++) {
        const u=i/(count-1),wave=c(pi*8*u), q=pos.length/3;
        pos.push(k*(span*.5-.042-u*w),y+(j===0?wave*.009:0),
          (inside?-.086:-.009)+wave*.016*(.48+w));
        uv.push(u,y);
        if(i*j>0) {
          const a=q-1-count, b=q-count, d=q-1;
          if(k===1)idx.push(a,q,b,a,d,q);
          else idx.push(a,b,q,a,q,d);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals();
    put(linen,g);
    box(braid,k*(span*.5-.109),1.381,inside?-.109:.011,.144,.043,.025,.006);
  }
  linen.side=THREE.DoubleSide;
  // The angled and front lights have their own true planes. Profile rails meet at the posts.
  for(const i of [-1,0,1]) {
    local(i);
    const width=i===0?2*W:L, bays=i===0?3:2;
    const step=(width-.076)/bays;
    const w=width-.072;
    box(glass,0,1.546,-.049,w,1.044,.026);
    box(mint,0,2.199,-.041,w,.286,.035);
    for(const k of [-1,1]) {
      drape(k,w);
      drape(k,w,true);
    }
    for(const [y,h] of [[1.036,.061],[2.045,.075],[2.35,.069]]) {
      box(red,0,y,.002,width,h,.179,.007);
      box(cream,0,y,.077,width,.034,.052,.005);
      box(teak,0,y,-.093,w,.039,.036,.005);
    }
    for(let j=0;j<bays;j++){
      const x=(j-(bays-1)/2)*step;
      // Paneled skirt with brass-centred lozenges and beaded edging.
      box(mahogany,x,.764,.036,step-.037,.198,.04,.008);
      box(shade,x,.764,.052,step-.062,.179,.032,.006);
      box(teal,x,.764,.067,step-.084,.15,.023,.006);
      const diamond=(m,a,b,z,d,y=.764)=>relief(m,[[x-a,y],[x,y-b],[x+a,y],[x,y+b]],z,d,.003);
      diamond(cream,.147,.058,.088,.026);
      diamond(red,.093,.039,.103,.017);
      put(gold,new THREE.CylinderGeometry(.021,.021,.021,10).rotateX(pi/2),x,.764,.119);

      if(j>0) {
        box(red,x-step*.5,1.685,-.014,.064,1.324,.174,.008);
        box(cream,x-step*.5,1.685,.069,.045,1.324,.041,.007);
        box(teak,x-step*.5,1.685,-.091,.047,1.324,.036,.004);
      }
      // Continuous diamond-pattern leadwork across the top lights.
      for(const side of [-1,1]) {
        const z=side===1?.014:-.073;
        const leaded=(a,b,y,m)=>{
          const p=[[x-a,y],[x,y-b],[x+a,y],[x,y+b]];
          relief(m,p,z+(m===gem?side*.009:0),.018);
          for(let l=0;l<4;l++) bar(lead,...p[l],...p[(l+1)%4],z+side*.013,.017,.018);
        };
        leaded(step*.49,.125,2.212,glass);
        leaded(.071,.101,2.212,gem);
        diamond(gem,.062,.089,z+side*.013,.01,2.212);
        for(const k of [-1,1]) {
          bar(lead,x+k*.242*step,2.151,x+k*.242*step,2.079,z,.014,.018);
          bar(lead,x+k*.242*step,2.273,x+k*.242*step,2.338,z,.014,.018);
        }
      }
      // Delicate flashed glints across the sash, with the gathered drape visible below.
      const x1=x-step/2+.03,x2=x+step/2-.03;
      const y=1.635-.26*x;
      for(const [lo,hi] of [[0,.112],[.136,.155]]) {
        relief(reflection,[[x1,y+lo+.06],[x2,y+lo-.06],[x2,y+hi-.06],[x1,y+hi+.06]],.036,.001);
      }
      box(brass,x,1.085,.052,.094,.041,.046,.006);
      box(gold,x,1.094,.076,.102,.027,.028,.004);
    }
    // Bracket blocks under the deep eaves.
    const n=bays*3;
    for(let j=0;j<n;j++)
      box(shade,((j+.5)/n-.5)*width,2.416,.091,.073,.086,.086,.005);
    reset();
  }

  for(const k of [-1,1]) {
    X=k*W;Z=F;yaw=k*turn/2;
    box(red,0,1.695,-.003,.139,1.446,.191,.014);
    box(mahogany,0,1.706,.087,.107,1.206,.038,.006);
    box(cream,0,1.706,.106,.058,1.208,.038,.006);
    box(cream,0,.766,.047,.116,.258,.145,.007);
    for(const y of [1.097,2.313]){
      box(cream,0,y,.014,.17,.107,.219,.008);
      box(shade,0,y,.032,.18,.031,.215,.005);
    }
    reset();
    box(red,k*(side-.045),1.693,B+.05,.172,1.396,.112,.008);
    box(cream,k*(side+.01),1.707,B+.094,.051,1.324,.09,.006);
  }
  ledge(mahogany,2.379,.062,.062,.009);
  ledge(cream,2.433,.057,.137,.008);
  ledge(teal,2.482,.059,.159,.008);
  ledge(brass,2.528,.032,.175,.006);
  // Three sloping sheet-copper faces meet along real hip seams.
  const eave=2.558, ridgeY=2.949, frontZ=F+.175;
  const f=W+.175*Math.tan(turn/2),r=.697,b=side+.175/s(turn);
  const pt=(x,y,z)=>new THREE.Vector3(x,y,z);
  const front=t=>pt(t*f,eave,frontZ),top=t=>pt(t*r,ridgeY,B),end=t=>pt(t*b,eave,B);
  function sheet(m,a,h,q,d){
    const g=new THREE.BufferGeometry().setFromPoints(d?[a,h,q,a,q,d]:[a,h,q]);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(d?[0,0,1,0,1,1,0,0,1,1,0,1]:[0,0,1,0,1,1],2));
    g.computeVertexNormals();
    put(m,g);
  }
  function bead(m,a,b,radius){
    const v=b.clone().sub(a);
    const cylinder=new THREE.CylinderGeometry(radius,radius,v.length(),8);
    cylinder.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(pt(0,1,0),v.normalize()));
    const mid=a.clone().lerp(b,.5);
    put(m,cylinder,mid.x,mid.y,mid.z);
  }
  for(let j=0;j<5;j++){
    const a=-1+j*.4,u=a+.4;
    sheet(j===1||j===4?alt:verdigris,front(a),front(u),top(u),top(a));
    if(j>0) bead(seams,front(a),top(a),.012);
  }
  for(const k of [-1,1]){
    let previous=front(k);
    for(let j=1;j<=3;j++) {
      const next=front(k).lerp(end(k),j/3);
      sheet(j===2?alt:verdigris,k>0?previous:next,k>0?next:previous,top(k));
      if(j<3) bead(seams,next,top(k),.012);
      previous=next;
    }
    bead(seams,front(k),top(k),.026);
    bead(verdigris,top(k),end(k),.02);
    bead(seams,front(k),end(k),.022);
    put(gold,new THREE.SphereGeometry(.028,10,6),k*f,eave,frontZ);
  }
  bead(seams,front(-1),front(1),.022);
  relief(mahogany,[[-b,2.537],[b,2.537],[r,ridgeY],[-r,ridgeY]],B+.012,.029);
  relief(teak,[[-b+.182,2.59],[b-.182,2.59],[r-.026,2.907],[-r+.026,2.907]],B-.005,.022);
  box(seams,0,2.95,B+.008,r*2+.067,.07,.074,.012);

  for (const [m,geos] of parts) {
    const geo=mergeGeometries(geos), p=geo.attributes.position;
    if([glass,red,cream,linen,verdigris,alt].includes(m)) {
      const colors=[];
      for(let j=0;j<p.count;j++) {
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
        let light=.96+.04*s(x*16+z*8)-.22*Math.exp(-5*Math.abs(y-2.426))-.12*Math.exp(-3*y);
        if(m===glass) light=.31+.72*(y-1)+.08*s(2*x+z*6);
        if(m===linen) light*=.86+.06*s(y*7);
        if(m===alt||m===verdigris)light*=.94+.11*c(11*x+z*15)+.03*s(x*6);
        colors.push(light,.055+light*.945,.12+light*.88);
      }
      m.vertexColors=true;
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    const mesh=new THREE.Mesh(geo,m);
    mesh.name=m.name;
    result.add(mesh);
  }
  return result;
}
