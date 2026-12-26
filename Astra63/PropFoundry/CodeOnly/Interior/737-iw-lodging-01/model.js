import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.265,2.03,1];

export function createProp(){
  // Bench dimensions below are in millimetres. Each moving assembly is
  // converted to metres around its own point of suspension on the split ring.
  const root=new THREE.Group(), pi=Math.PI;
  root.name='Harbour inn room key and enamel check';
  const metal=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const gilt=metal('Burnished brass relief',0xf5bd5d,.64,.29);
  const high=metal('Polished gold highlights',0xffdb88,.59,.25);
  const bronze=metal('Mellow aged brass',0xba7536,.61,.38);
  const patina=metal('Recessed dark bronze',0x774327,.51,.39);
  const enamel=metal('Bottle green vitreous enamel',0x175455,.19,.32);
  const outline=metal('Shadow in champleve cuts',0x112e33,.26,.47);
  const light=metal('Ivory porcelain numerals',0xffedbd,.08,.31);
  const copper=metal('Red copper edging',0xad5230,.52,.37);
  const iron=metal('Gunmetal key barrel',0x54636c,.61,.35);
  const steel=metal('Worn steel wards',0x98a19e,.66,.31);
  const black=metal('Oxide in the keyway',0x29373f,.54,.46);
  const ruby=metal('Red enamel accents',0xac3121,.25,.31);
  function assembly(name,x=0,y=0,z=0,a=0){
    const group=new THREE.Group(),parts=new Map();
    group.name=name;group.position.set(x*.001,y*.001,z*.001);group.rotation.y=a;
    root.add(group);
    function add(g,m,dx=0,h=0,dz=0){
      g.translate(dx,h-y,dz);
      if(!parts.has(m))parts.set(m,[]);
      parts.get(m).push(g.index?g.toNonIndexed():g);
    }
    function finish(){
      for(const [m,geos] of parts){
        const g=mergeGeometries(geos).scale(.001,.001,.001);
        const p=g.attributes.position,idx=[];
        const u=new THREE.Vector3(),v=u.clone(),w=u.clone();
        for(let j=0;j<p.count;j+=3){
          u.fromBufferAttribute(p,j);v.fromBufferAttribute(p,j+1).sub(u);w.fromBufferAttribute(p,j+2).sub(u);
          if(v.cross(w).lengthSq()>1e-28)idx.push(j,j+1,j+2);
        }
        g.setIndex(idx);
        // Quiet variations from the pooled green glaze and the oxidation on
        // the hand-contact faces of the metal. Keep adjoining vertices alike.
        if(m===enamel||m===bronze||m===iron||m===gilt){
          const tint=new Float32Array(p.count*3);
          for(let k=0;k<p.count;k++){
            const x=p.getX(k)*1000,z=p.getZ(k)*1000;
            const wear=.064*Math.sin(.8*x+1.9*z)+.05*Math.sin(.17*x+.15*z);
            const rim=(x/27.25)**2+((z-68.5)/38.78)**2;
            const value=m===enamel?1.2-.54*rim+wear*.36:.952+wear;
            tint.set([value,value,value],3*k);
          }
          g.setAttribute('color',new THREE.BufferAttribute(tint,3));m.vertexColors=true;
        }
        const mesh=new THREE.Mesh(g.toNonIndexed(),m);
        mesh.name=m.name;group.add(mesh);
      }
    }
    return {add,finish};
  }
  function lathe(path,n=32){
    return new THREE.LatheGeometry(path.map(p=>new THREE.Vector2(...p)),n);
  }
  const plate=(shape,depth,bevel=.23,segments=5)=>new THREE.ExtrudeGeometry(shape,{
    depth,curveSegments:segments,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1
  }).rotateX(-pi/2);
  const polygon=(points,d,b)=>plate(new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),d,b);
  const band=(r,wire,steps=40)=>new THREE.TorusGeometry(r,wire,8,steps).rotateX(-pi/2);
  const round=(r,h,n=16)=>new THREE.CylinderGeometry(r,r,h,n);
  function tube(points,r,segments=20,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
    return new THREE.TubeGeometry(curve,segments,r,8,closed);
  }
  // The upper rim of this spring ring is lifted by the two connecting links.
  const ring=assembly('Split ring');
  const angle=.31,R=18,H=7.55;
  ring.add(new THREE.TorusGeometry(R,1.82,10,56).rotateX(pi/2-angle),bronze,0,H,0);
  ring.add(new THREE.TorusGeometry(R,.68,7,52,pi*1.65).translate(0,0,1.38).rotateZ(-.57).rotateX(pi/2-angle),gilt,0,H,0);
  ring.finish();
  function hinge(name,t,turn){
    const x=R*Math.sin(t),z=R*Math.cos(angle)*Math.cos(t),y=H+R*Math.sin(angle)*Math.cos(t);
    const piece=assembly(name,x,y,z,turn);
    const oval=Array.from({length:16},(_,i)=>{
      const a=i*pi/8;
      return [0,9.45+8.04*Math.cos(a),7.4+12.02*Math.sin(a)];
    });
    piece.add(tube(oval,1.35,42,true),gilt);
    return piece;
  }
  const tag=hinge('Swinging room check, 27',-.48,-.205);
  // Cast suspension lug with a lined through-hole and peened fastenings.
  const lug=new THREE.Shape();
  lug.moveTo(-13,-30);lug.lineTo(-9,-17);lug.bezierCurveTo(-7,-7,7,-7,9,-17);lug.lineTo(13,-30);lug.closePath();
  const eye=new THREE.Path();eye.absarc(0,-18.4,4.5,0,pi*2,true);lug.holes.push(eye);
  tag.add(plate(lug,3.1,.58,14),bronze,0,4.6,0);
  for(const y of [4.18,8.15])tag.add(band(5.56,.81,28),gilt,0,y,18.4);
  for(const f of [-1,1])tag.add(round(1.28,4.8,10),high,f*7.19,6.25,22.3);
  // Turned oval check. A red copper edge separates two bevelled brass faces.
  const C=68.5;
  function oval(m,path){
    tag.add(lathe(path,56).scale(1,1,1.423),m,0,0,C);
  }
  oval(bronze,[[0,.65],[28,.65],[30.5,1.02],[32.2,2.36],[32.6,3.15],[32.6,7.2],[32.2,8.36],[30.5,9.43],[0,9.43]]);
  oval(copper,[[32.5,3.61],[32.86,3.86],[32.86,6.53],[32.55,6.83]]);
  oval(patina,[[32.84,4.8],[32.93,4.88],[32.93,5.5],[32.83,5.58]]);
  oval(gilt,[[28.1,9.25],[32.25,8.14],[32.45,8.69],[31.58,9.63],[30,10.01],[28.4,10.01],[27.78,9.18]]);
  oval(high,[[30.45,9.93],[30.11,10.16],[29.56,10.16],[29.33,10.01]]);
  oval(outline,[[28.31,9.27],[28.1,9.74],[27.2,9.74],[26.8,9.27]]);
  oval(enamel,[[27.25,9.38],[27.25,9.94],[26.5,10.17],[22,10.17],[16,10.17],[8,10.17],[0,10.17]]);
  oval(gilt,[[25.17,10.12],[25.01,10.52],[24.24,10.52],[24.07,10.12]]);
  oval(gilt,[[24.7,1.25],[25.4,.2],[26.9,0],[28.3,.15],[29.12,1.03]]);
  oval(patina,[[15.4,.75],[15.82,.48],[16.7,.48],[17.3,.75]]);
  for(const s of [-1,1]){
    for(const z of [C-21,C+21])tag.add(round(1.27,1.1,10),bronze,s*11.4,.61,z);
  }
  // Raised serif figures follow hand-cut punch outlines instead of a font.
  const two=new THREE.Shape();
  two.moveTo(-18.1,5.32);
  two.bezierCurveTo(-17.75,14.06,-2.6,15.4,-2.3,5.76);
  two.bezierCurveTo(-2.19,1.18,-8.85,-2.53,-14.34,-8.28);
  two.lineTo(-6.33,-8.28);two.lineTo(-3.5,-4.8);two.lineTo(-1.84,-5.1);
  two.lineTo(-3.04,-12.06);two.lineTo(-18.24,-12.06);two.lineTo(-18.24,-10.21);
  two.bezierCurveTo(-14.6,-4.6,-7.83,.8,-7.83,5.85);
  two.bezierCurveTo(-7.83,10.19,-12.44,11.41,-14.77,8.15);
  two.bezierCurveTo(-10.44,6.2,-13.12,1.98,-15.56,2.64);
  two.bezierCurveTo(-17.06,2.78,-18.19,3.78,-18.1,5.32);
  const seven=new THREE.Shape();
  seven.moveTo(1.63,12);seven.lineTo(18.53,12);seven.lineTo(18.53,9.95);
  seven.bezierCurveTo(13.5,2.4,10.91,-4.4,10.39,-10.32);
  seven.bezierCurveTo(10.13,-13.61,4.7,-13.15,5.43,-9.43);
  seven.bezierCurveTo(6.66,-2.2,11.21,2.53,15.19,7.84);
  seven.lineTo(5.38,7.84);seven.lineTo(2.63,4.21);seven.lineTo(.87,4.47);seven.closePath();
  for(const digit of [two,seven]){
    tag.add(plate(digit,.21,.55,12),outline,.28,10.26,C+1.17);
    tag.add(plate(digit,.48,.3,12),gilt,0,10.48,C+.85);
    tag.add(plate(digit,.27,.085,12),light,0,11.16,C+.85);
  }
  // An anchor in the enamel identifies the harbour inn without lettering.
  const crest=C-23.9;
  tag.add(band(1.85,.66,18),high,0,10.93,crest-5.5);
  tag.add(polygon([[-.62,4.22],[.62,4.22],[.71,-6.32],[-.71,-6.32]],.5,.11),gilt,0,10.43,crest);
  tag.add(polygon([[-4.35,3.06],[4.35,3.06],[4.35,1.92],[-4.35,1.92]],.47,.1),high,0,10.5,crest);
  for(const s of [-1,1]){
    tag.add(tube([[0,10.83,crest+6.16],[s*4.16,10.83,crest+4.3],[s*7,10.83,crest+.12]],.72,9),gilt);
    tag.add(polygon([[s*7.33,1.51],[s*4.22,-.83],[s*7.68,-2.67]],.46,.09),high,0,10.52,crest);
    tag.add(polygon([[s*3.82,0],[s*15.08,1.25],[s*10.2,-.72]],.37,.08),gilt,0,10.5,C+23.93);
    tag.add(round(1.06,.88),gilt,s*19.8,10.61,C+15.08);
    tag.add(round(1.06,.88),gilt,s*19.8,10.61,C-15.08);
  }
  const lozenge=[[0,4.7],[3.36,0],[0,-4.7],[-3.36,0]];
  tag.add(polygon(lozenge,.49,.26),high,0,10.58,C+23.8);
  tag.add(polygon(lozenge,.38,.13).scale(.69,1,.69),ruby,0,11.27,C+23.8);
  tag.finish();

  const key=hinge('Swinging mortise key',.945,.825);
  // Bow and pierced central opening. The projecting rim is worn at both faces.
  const bow=new THREE.Shape();
  bow.moveTo(0,14.8);
  for(const s of [1,-1]){
    if(s===1){
      bow.bezierCurveTo(18,14.8,21,1.2,12.8,-6.51);
      bow.bezierCurveTo(8.22,-10.34,5,-11.9,4.81,-17.24);bow.lineTo(-4.81,-17.24);
    }else{
      bow.bezierCurveTo(-5,-11.9,-8.22,-10.34,-12.8,-6.51);
      bow.bezierCurveTo(-21,1.2,-18,14.8,0,14.8);
    }
  }
  const cut=new THREE.Path();cut.absellipse(0,2.0,11.44,8.58,0,2*pi,true,0);bow.holes.push(cut);
  key.add(plate(bow,4.38,.64,12),bronze,0,3.08,26.99);
  for(const f of [-1,1]){
    key.add(band(12.83,.86,34).scale(1,1,.785),gilt,0,5.27+f*2.82,24.99);
    key.add(round(2.31,1.21),patina,0,5.27+f*2.84,39);
    key.add(round(1.32,1.74,8),high,0,5.27+f*3.33,39);
  }
  const barrel=(m,path,n=24)=>key.add(lathe(path,n).rotateX(pi/2),m,0,5.27,0);
  barrel(iron,[[0,40],[3.73,40],[3.73,106.42],[3.2,107.8],[1.86,107.8],[1.86,101],[0,101]]);
  barrel(gilt,[[4.22,41],[5.06,42],[5.06,44.5],[4.28,45.5],[4.28,47.5],[5.24,49],[5.24,51],[3.71,51.92]]);
  barrel(patina,[[4.25,45.64],[4.56,46.03],[4.56,47.17],[4.25,47.5]]);
  barrel(steel,[[3.62,54],[4.21,54.6],[4.21,56.1],[3.62,56.8]]);
  barrel(black,[[3.72,78.3],[3.96,78.65],[3.96,80.04],[3.72,80.3]]);
  barrel(gilt,[[3.66,82.1],[4.62,83.07],[4.62,85.21],[3.66,86.32]]);
  barrel(steel,[[3.7,103.8],[3.88,104],[3.88,106.3],[3.3,107.86],[1.84,107.86]]);
  barrel(black,[[1.86,107.84],[1.75,106.9],[1.75,104.23],[0,104.23]]);
  const bit=[[2,0],[14,0],[14,-3.2],[10.15,-3.2],[10.15,-6],[17.52,-6],[17.52,-10],[12.97,-10],[12.97,-13.23],[16.52,-13.23],[16.52,-16.89],[2,-16.89]];
  key.add(polygon(bit,3.52,.42),steel,0,3.51,86.64);
  for(const f of [-1,1]){
    key.add(polygon([[4.8,0],[6.4,0],[6.4,-15.67],[4.8,-15.67]],.3,.12),black,0,f===1?7.44:2.78,87.2);
  }
  key.finish();
  const bounds=new THREE.Box3().setFromObject(root,true),mid=bounds.getCenter(new THREE.Vector3());
  for(const child of root.children)child.position.sub(new THREE.Vector3(mid.x,bounds.min.y,mid.z));
  return root;
}
