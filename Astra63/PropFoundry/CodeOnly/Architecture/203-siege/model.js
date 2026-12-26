import * as THREE from "three";
import { addPull } from "./pull.js";

// 성문 오른쪽 문짝 • right leaf. View the closed pair from +Z.
// 3 m clear span arch, semicircular head, spring y=2 m, crown y=3.5 m.
// Ground pivots at x=−.75 and x=+.75 in the opening. The oak core is .18 m thick.
// Swing this leaf about its outer pintle (+.737 m, y, .152 m) in local space.
export const view = [-.40,.19,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = "성문 오른쪽 문짝";
  let seed = 49971;
  const rand = ()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const batches = [];
  function surface(name,roughness,metalness=0) {
    const batch = {name,roughness,metalness,p:[],n:[],c:[],uv:[]};
    batches.push(batch);
    return batch;
  }
  const oak = surface("Adzed oak – warm heartwood",.82);
  const iron = surface("Hammered blue-black hinge iron",.47,.67);
  const steel = surface("Worn bevels and forged nail heads",.38,.65);
  const brass = surface("Aged brass pull fittings",.38,.70);

  function emit(batch,geo,hex,x=0,y=0,z=0,rx=0) {
    if(rx)geo.rotateX(rx);
    geo.translate(x,y,z);
    const {position:p,normal:n,uv} = geo.attributes;
    const col = new THREE.Color(hex);
    for(let i=0;i<(geo.index?geo.index.count:p.count);i++){
      const j = i%3 ? i+(i%3===1?1:-1) : i;
      const k = geo.index?geo.index.getX(j):j;
      const X=p.getX(k), Y=p.getY(k), Z=p.getZ(k), nx=n.getX(k), ny=n.getY(k), nz=n.getZ(k);
      batch.p.push(-X,Y,Z);
      batch.n.push(-nx,ny,nz);
      const height = Math.max(0,Math.min(Y/.55,1));
      const f = batch===oak ? (.66+.31*height+.058*Y)*(1+.045*Math.sin(9*X+1.7*Y))*(Math.abs(nz)<.95?.86:1)
                            : (1+.12*ny+.041*Math.sin(12*Y+X*7));
      batch.c.push(col.r*f,col.g*f,col.b*f);
      batch.uv.push(uv.getX(k),uv.getY(k));
    }
    geo.dispose();
  }
  function cut(batch,outline,z,t,b,col) {
    const path = new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    emit(batch, new THREE.ExtrudeGeometry(path,{depth:t-2*b,steps:1,bevelEnabled:b>0,
      bevelSegments:1,bevelSize:b,bevelThickness:b}),col,0,0,z+b);
  }
  function block(batch,x,y,w,h,z,t,b,color) {
    const a=w*.5-b, d=h*.5-b;
    cut(batch,[[x-a,y-d],[x+a,y-d],[x+a,y+d],[x-a,y+d]],z,t,b,color);
  }
  function pin(batch,x,y,z,r,t,color,n=10) {
    emit(batch,new THREE.CylinderGeometry(r*.91,r,t,n),color,x,y,z+t*.5,Math.PI/2);
  }
  function nail(x,y,z,r=.029,back=false) {
    const f=back?-1:1;
    for(const [a,b,h,d,c] of [[1.18,1.12,0,.007,0x282832],[.94,.68,.005,r*.57,0x83878a]]){
      emit(a===1.18?iron:steel,new THREE.CylinderGeometry(r*b,r*a,d,8),c,x,y,z+f*(h+d*.5),f*Math.PI*.5);
    }
  }
  const head = x => 2+Math.sqrt(Math.max(0,1.469**2-(.75-x)**2));
  // Thin contrasting filaments and tapered checks follow the cut of each board.
  function mark(points,depth,color) {
    const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const geometry = new THREE.ShapeGeometry(shape);
    if(depth<0) {
      const ix=geometry.index.array;
      for(let i=0;i<ix.length;i+=3) [ix[i],ix[i+1]]=[ix[i+1],ix[i]];
      geometry.computeVertexNormals();
    }
    emit(oak,geometry,color,0,0,depth);
  }
  const timber = [0x955630,0x8b4b29,0xac6533,0x96532c,0x9f5a2d,0x894628,0xa96135];
  for(let i=0;i<7;i++){
    const l=-.701+.208*i, r=l+.184, c=(l+r)/2, bottom=.0105+(i===3?0:.004)*rand();
    const outline=[[l,bottom],[r,bottom+.005*rand()]];
    for(let j=0;j<=5;j++) {
      const x=r-(r-l)*j/5;
      outline.push([x,head(x)-.004*rand()]);
    }
    cut(oak,outline,-.09,.18,.0105,timber[6-i]);
    for(const side of [1,-1]) {
      const knot = (i+(side<0?1:0))%3===1;
      const mid = .72+rand()*1.72, cx=c+(rand()-.5)*.04;
      for(let k=0;k<6;k++){
        const u = l+.019+k*.029+.009*rand(), shift = u<cx?-1:1;
        const t = rand()*1.25+.17;
        const size = Math.min(.55+rand()*1.36,head(u)-t-.043);
        const w=.0028+rand()*.0054;
        const front=[],rev=[];
        for(let s=0;s<=12;s++) {
          const v=s/12, y=t+v*size;
          let x=u+.009*Math.sin(6*y+2*i)+.003*Math.sin(21*y+k);
          if(knot) x+=shift*.033*Math.exp(-(((y-mid)/.154)**2)-(((u-cx)/.05)**2));
          const d=w*Math.pow(Math.sin(Math.PI*v),.62)*(.55+rand()*.52);
          front.push([x-d,y]);
          if(s>0&&s<12) rev.unshift([x+d,y]);
        }
        const tone = new THREE.Color(timber[6-i]).lerp(new THREE.Color(k%3===1?0xda8a46:0x562912),.54);
        mark([...front,...rev],side*(.0903+k*.000043),tone);
      }
      if(knot) {
        for(const [rad,col,z] of [[.032,0x713518,.0908],[.023,0xbb743d,.091],[.014,0x582f20,.0913]]){
          const ring=[];
          for(let j=0;j<12;j++) {
            const a=j*Math.PI/6;
            ring.push([cx+rad*Math.cos(a)*(.9+.15*Math.sin(a)),mid+rad*2.42*Math.sin(a)]);
          }
          mark(ring,z*side,new THREE.Color(col).lerp(new THREE.Color(timber[6-i]),.24));
        }
      }
      const x0=(i%2===0?l+.04:r-.055);
      mark([[x0,.025],[x0+.008,.156],[x0+.005,.24+rand()*.15],[x0+.014,.153],[x0+.02,.032]],side*.091,0x4f301f);
    }
  }

  // Recessed seams have a shadowed timber tongue behind the beveled faces.
  for(let j=0;j<6;j++) {
    const x=-.505+.208*j, h=head(x)-.065;
    block(oak,x,.034+h/2,.044,h,-.061,.122,.002,0x47291c);
  }
  const arch=[];
  for(const [rad,sign] of [[1.463,1],[1.362,-1]]){
    for(let j=0;j<=22;j++) {
      const a=.003+(sign===1?j:22-j)/22*1.549;
      arch.push([.75-rad*Math.cos(a),2+rad*Math.sin(a)]);
    }
  }
  for(const side of [1,-1]) {
    const z=side===1?.087:-.118;
    cut(iron,arch,z,.031,.005,0x4b5158);
    block(iron,-.663,1.051,.112,1.90,z,.031,.006,0x4a5158);
    block(iron,.693,1.77,.085,3.286,z,.031,.005,0x424850);
    block(iron,.012,.081,1.449,.119,z,.032,.006,0x52565a);
    const cap=side*.119;
    for(let j=0;j<8;j++){
      const t=.089+.198*j;
      nail(.75-1.41*Math.cos(t),2+1.41*Math.sin(t),cap,.023,side<0);
    }
    for(const x of [-.657,-.244,.18,.68])nail(x,.08,cap,.023,side<0);
    for(const y of [.29,.78,1.33,1.941])nail(-.66,y,cap,.021,side<0);
    for(const y of [.33,.947,1.586,2.281,2.902,3.274])nail(.692,y,cap,.019,side<0);
  }
  // The long straps narrow away from the hinge. A third, shorter brace
  // follows the door into its curved head.
  for (const [j,y] of [.42,1.75,2.65].entries()) {
    const x0=j===2?-.485:-.698, x1=j===2?.483:.576;
    const band = [[x0,-.106],[x0+.178,-.106],[x0+.22,-.073],[x1-.245,-.049],[x1-.20,-.07],
      [x1-.123,-.07],[x1,-.012],[x1,.012],[x1-.123,.07],[x1-.20,.07],[x1-.245,.049],
      [x0+.22,.073],[x0+.178,.106],[x0,.106]];
    cut(iron,band.map(([x,v])=>[x,y+v]),.092,.042,.009,0x424851);
    const stop=x1-.155, start=x0+.106;
    for(let s=0;s<=3;s++)nail(start+(stop-start)*s/3,y,.134,.028);
    if(j<2){
      for (const [h,r,a,color] of [[0,.055,.337,0x434954],[.147,.063,.038,0x888682],[-.147,.063,.038,0x888682],
         [.092,.059,.024,0x616875],[-.092,.059,.024,0x616875],[.181,.038,.038,0x747578]]) {
        emit(iron,new THREE.CylinderGeometry(r,r,a,12),color,-.737,y+h,.152);
      }
    }
    // Through-bolted rear cross rails.
    const length=.61-x0;
    block(oak,.61-length*.5,y,length,.194,-.161,.077,.013,0x774021);
    for(const x of [x0+.089,x0+.265,.244,.523])nail(x,y,-.162,.029,true);
  }
  // Rectangular keep for a sliding timber bar on the inside of the gate.
  for(const x of [-.29,.467]){
    block(iron,x,1.14,.087,.42,-.131,.045,.007,0x444853);
    block(iron,x,1.012,.086,.054,-.304,.191,.007,0x555961);
    block(iron,x,1.114,.086,.233,-.314,.045,.007,0x4c4e56);
    nail(x,1.274,-.13,.022,true);
  }
  addPull(root,true);
  // The lock is on this leaf only. Escutcheon and case share the spindle.
  {
    const kx=.145,ky=1.38;
    const plate=[[-.113,-.114],[-.081,-.141],[.081,-.141],[.113,-.114],[.113,.091],
                 [.077,.131],[.033,.131],[0,.159],[-.033,.131],[-.077,.131],[-.113,.091]];
    cut(iron,plate.map(([x,y])=>[kx+x,ky+y]),.087,.033,.009,0x404651);
    pin(iron,kx,ky,.119,.09,.009,0x282832,12);
    pin(brass,kx,ky,.128,.08,.010,0xaf7431,12);
    pin(brass,kx,ky,.137,.068,.005,0xcd9148,12);
    pin(iron,kx,ky+.016,.142,.025,.004,0x161519,12);
    cut(iron,[[kx-.019,ky-.044],[kx+.019,ky-.044],[kx+.009,ky+.009],[kx-.009,ky+.009]],.142,.005,0,0x15151a);
    for(const f of [-1,1])for(const d of [-1,1])nail(kx+.082*f,ky+.098*d,.12,.014);
    block(iron,.259,ky,.532,.235,-.148,.064,.012,0x474d53);
    block(steel,.334,ky,.389,.098,-.168,.033,.008,0x727375);
    block(iron,.263,ky,.069,.186,-.183,.054,.007,0x373c46);
    block(iron,.457,ky,.069,.186,-.183,.054,.007,0x373c46);
    for(const x of [.263,.457])for(const f of [-1,1])nail(x,ky+.066*f,-.183,.013,true);
    pin(brass,kx,ky,-.187,.06,.047,0xa9793b);
    block(brass,kx,ky,.047,.135,-.223,.042,.009,0xc89558);
  }
  for(const {p,n,c,uv,name,roughness,metalness} of batches){
    const g = new THREE.BufferGeometry();
    for(const [key,data,d] of [["position",p,3],["normal",n,3],["color",c,3],["uv",uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,d));
    const mesh = new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true}));
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}
