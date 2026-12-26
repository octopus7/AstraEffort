import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.4,.54,1];
const V = (x,y,z) => new T.Vector3(x,y,z);
const tau = Math.PI*2;
const sp = (n,p) => Math.sign(n)*Math.pow(Math.abs(n),p);

export function createProp(){
  const root = new T.Group();
  root.name = 'Abandoned field gear';
  const group = (parent,name,x=0,y=0,z=0) => {
    const g = new T.Group();
    g.position.set(x,y,z); g.name=name; parent.add(g);
    return g;
  };
  function material(name,color,roughness=.86,metalness=0) {
    return new T.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const canvas=material('Olive duck','#66704c'), shadow=material('Deep field olive','#404a36'),
    face=material('Sun faded canvas','#7a825a'), os=material('Grey olive edge binding','#525d43'),
    hem=material('Worn hems','#a8a378'), tape=material('Biscuit webbing','#ac915e'),
    belt=material('Khaki webbing','#8a7952'), leather=material('Oiled leather','#634638'),
    rubber=material('Edge rubber','#262b2a',.64), black=material('Nylon clips','#202523',.52),
    graphite=material('Dark steel','#374046',.44,.45), metal=material('Scuffed hardware','#979e95',.41,.6),
    brass=material('Old brass','#c49b59',.48,.56), orange=material('Orange cord','#d55d2d'),
    wool=material('Camel wool','#c5a272'), felt=material('Rolled felt','#95744f'),
    blanketEdge=material('Blanket stitch','#e3c28d'), white=material('Ivory tape','#ecdfbf'),
    armor=material('Painted shell','#959062',.71), trim=material('Sand composite','#706e4d',.68),
    lens=material('Goggle glass','#23617a',.2,.4), gleam=material('Sky reflection','#69adb9',.3,.25),
    blue=material('Steel blue enamel','#456068',.58,.28);

  // Fabric pattern dimensions and curved sweeps are drawn in centimetres.
  function mesh(g,name,mat,geo,x=0,y=0,z=0){
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);m.name=name;g.add(m);
    return m;
  }
  function box(g,name,mat,x,y,z,w,h,d,r=0){
    return mesh(g,name,mat,r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),x,y,z);
  }
  function cylinder(g,name,mat,x,y,z,r,h,n=12,rt=r){
    return mesh(g,name,mat,new T.CylinderGeometry(rt,r,h,n),x,y,z);
  }
  function cord(g,name,mat,points,r=.15,steps=0,sides=5,closed=false){
    const path=new T.CatmullRomCurve3(points.map(v=>V(...v)),closed);
    return mesh(g,name,mat,new T.TubeGeometry(path,steps||points.length*2,r,sides,closed));
  }
  function stud(g,name,mat,x,y,z,r=.27,depth=.26){
    const m=cylinder(g,name,mat,x,y,z,r,depth,8);
    m.rotation.x=Math.PI/2;return m;
  }
  // Each ring winds clockwise when seen from the far end of the sweep.
  function sweep(g,name,mat,rings,caps=true){
    const vertices=[],uv=[],indices=[],n=rings[0].length,h=rings.length;
    for(let j=0;j<h;j++){
      for(let i=0;i<=n;i++){
        vertices.push(...rings[j][i%n]);uv.push(i/n,j/(h-1));
        const a=j*(n+1)+i,b=a+n+1;
        if(i<n && j+1<h) indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
    if(caps) for(const j of [0,h-1]){
      const start=vertices.length/3;
      for(let i=0;i<n;i++){
        vertices.push(...rings[j][i]);
        uv.push(.5+.48*Math.cos(tau*i/n),.5+.48*Math.sin(tau*i/n));
        if(i>1) j ? indices.push(start,start+i,start+i-1) : indices.push(start,start+i-1,start+i);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return mesh(g,name,mat,geom);
  }
  function web(g,name,mat,points,width,depth=.3,axis=[1,0,0]){
    const p=points.map(v=>V(...v)),w=V(...axis).normalize();
    const rings=p.map((v,i)=>{
      const t=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize();
      const normal=w.clone().cross(t).normalize();
      const across=t.clone().cross(normal);
      return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>v.clone()
        .addScaledVector(across,a*width*.5).addScaledVector(normal,b*depth*.5).toArray());
    });
    const m=sweep(g,name,mat,rings);
    m.geometry=m.geometry.toNonIndexed();m.geometry.computeVertexNormals();
    return m;
  }
  function sack(g,name,mat,sections,p=.49,n=20,wrinkle=0){
    return sweep(g,name,mat,sections.map(([y,w,d,x=0,z=0,slope=0],j)=>
      Array.from({length:n},(_,i)=>{
        const a=tau*(i+.5)/n,ax=sp(Math.cos(a),p),az=sp(Math.sin(a),p);
        const ripple=wrinkle*Math.sin(3*a+j*3.2)*Math.sin(j*Math.PI/(sections.length-1));
        return [x+ax*(w+ripple),y+slope*ax+ripple*.42,z+az*(d+ripple*.64)];
      })));
  }
  function buckle(parent,x,y,z,angle=0){
    const b=group(parent,'Side release buckle',x,y,z);b.rotation.z=angle;
    box(b,'Shell',black,0,0,0,3.7,4.1,.86,.38);
    box(b,'Bridge',graphite,0,-.34,.42,3.24,1.66,.35,.12);
    for(const s of [-1,1]){
      box(b,'Latch',rubber,1.81*s,.4,0,.55,1.5,.69);
      box(b,'Webbing',belt,0,1.56*s,.39,2.42,.49,.24);
    }
    box(b,'Catch',metal,0,-.35,.61,.93,.27,.08);
    return b;
  }
  const pack=group(root,'Collapsed rucksack',-11.5,0,-5);
  pack.rotation.y=-.095;
  sack(pack,'Boot',shadow,[[0,15.6,10.4],[.76,17.85,11.2],[3,18.7,11.7],[6.7,18,11.5,0,.2,-.72]],.48,24,.3);
  sack(pack,'Gathered canvas body',canvas,[
    [4.3,17.7,11.3],[7,18.75,12.1,0,0,-.7],[10.8,18,11.6,.6,.1,1],
    [14,18.6,12.35,.6,-.2,.45],[22,17.2,11.5,-.4,-.25,-.62],
    [26.5,17.8,12,-1,-.1,-1.65],[29.7,16.9,11.4,-1.6,-.3,-1],
    [34.7,17.3,11.75,-1.6,-.6,-1.1],[38.1,15.1,10.75,-1.9,-.7,-1.58],
    [42.2,11,7.6,-2,-.9,-1.65]],.53,24,.58);
  sack(pack,'Fold over top',shadow,[
    [32.6,16.6,11.85,-1.5,-.1,-1.2],[33.6,18,12.9,-1.75,0,-1.15],
    [36.6,18,12.9,-1.75,-.1,-1.46],[41.1,16.2,11.01,-2,-.2,-1.5],
    [43.8,13.4,8.87,-2.1,-.3,-1.4],[44.7,9.8,7.8,-2.4,-.3,-1.5]],.46);
  sack(pack,'Rain flap',face,[
    [26.7,11.45,1.3,-1.7,13,-1.15],[27.6,14.3,2.1,-1.5,12.44,-1.2],
    [30,15.5,2.63,-1.38,11.96,-1.22],[35.4,15.93,3.2,-1.74,11.34,-1.32],
    [39.6,15.2,3.5,-1.9,10.22,-1.5],[42.1,13.02,2.28,-2,9.47,-1.4],
    [42.7,11.66,2.09,-2,8.42,-1.43]],.43,20,.22);
  cord(pack,'Flap welt',os,[[-17,31,12.4],[-14.8,29.4,13.97],[-11.4,28.5,14.29],[-2,27.4,14.57],[9.3,26.5,14.18],[12.5,27.1,13.67],[13.9,29,12.58]],.25,21);
  const badge=group(pack,'Repaired patch',-1.6,33.9,14.67);
  badge.rotation.z=-.086;
  box(badge,'Hook and loop panel',os,0,0,0,11.5,5.9,.64,.31);
  box(badge,'Unmarked tape patch',belt,0,0,.38,10,4.73,.29,.14);
  for(const s of [-1,1]) box(badge,'Thread',hem,0,s*1.95,.55,8.92,.13,.09);
  box(badge,'Signal tape',orange,-1.5,.05,.59,4.8,1.92,.18).rotation.z=.052;
  box(badge,'Signal tape',white,2.18,-.03,.61,1.08,1.89,.17).rotation.z=-.09;

  const pouch=group(pack,'Front organizer pocket',0,0,0);
  sack(pouch,'Zipper gusset',shadow,[
    [2.8,12.7,3.65,0,13],[4.1,15.32,5.21,0,13.37],[8.86,16,5.68,.31,13.8],
    [19.4,15.81,5.94,-.43,13.2,-.81],[23.2,15.23,5.24,-.83,13.04,-.86],
    [25.4,13.59,4.21,-1.05,12.55,-.99],[26.2,11.51,2.49,-1.1,12.26,-.96]],.43);
  sack(pouch,'Pocket front',canvas,[
    [4.05,12.64,1.99,0,16.28],[6.5,14.45,2.4,.34,17.51],[10.4,14.67,2.9,.22,17.52],
    [18.7,14.23,2.8,-.31,17.32,-.66],[21.7,13.77,2.38,-.8,17.06,-.91],
    [22.9,12.48,1.72,-.9,16.58,-.99]],.42);
  const zip=[[-14.68,12.3,18.66],[-15.4,20.6,18.1],[-13.4,23.7,17.9],[-8.8,23.85,17.95],[6.8,22.92,17.87],
    [11.4,22.29,17.7],[13.7,19.9,18.28],[14.58,15.7,18.72],[15.07,10.8,18.79]];
  cord(pouch,'Zipper tape',black,zip,.48,23);
  cord(pouch,'Zip teeth',metal,zip.map(([x,y,z])=>[x,y+.11,z+.32]),.17,23);
  box(pouch,'Slider',graphite,4.1,23.18,18.44,1.86,1.47,.77,.19);
  cord(pouch,'Zip cord',orange,[[4,23.8,18.5],[4.4,23.1,19.6],[5,20.3,20],[4.6,19.2,20.35],[3.68,20.3,20.18],[4,23.1,18.88]],.2,11);
  box(pouch,'Zip pull',black,4.52,19.15,20.43,1.1,2.45,.64,.25).rotation.z=.14;
  for(const s of [-1,1]){
    const tab=group(pouch,'Zipper stop',s*14.93,11.12-s*.67,18.74);
    tab.rotation.y=s*.64;
    box(tab,'Stop',shadow,0,0,0,2.55,2.96,.78,.28);
    stud(tab,'Rivet',brass,.12,0,.48,.41,.25);
  }
  for(let j=0;j<3;j++){
    const row=group(pouch,'Accessory loops',-.1,8.8+j*4.14,20.29-.13*j);
    row.rotation.z=-.029*j;
    web(row,'Attachment strip',os,[[-14,0,-2.6],[-12,0,-.99],[-8,0,-.35],[0,0,.04],[7,0,-.2],[12,0,-.84],[14,0,-2.4]],2.47,.44,[0,1,0]);
    for(let k=-1;k<=1;k++){
      const x=4.23*k,z=.44-.15*Math.abs(k);
      web(row,'Woven loop',face,[[x-2.1,0,z-.29],[x-1.5,0,z+.17],[x+1.4,0,z+.17],[x+2.08,0,z-.28]],2.18,.29,[0,1,0]);
      for(const h of [-.78,.78])box(row,'Bar tack',hem,x,h,z+.34,2.54,.093,.06);
    }
  }
  // Fraying and a small field repair across the bottom of the canvas pocket.
  for(const [x,y,z,w,r] of [[-4.24,6.22,19.88,2.01,-.21],[-3.48,5.88,19.81,1.24,-.22],
    [-2.17,6.45,19.98,.66,-.19],[3.52,6.02,19.86,3.43,.052]]){
    box(pouch,'Abraded hem',face,x,y,z,w,.22,.13).rotation.z=r;
  }

  // Two compression straps continue over a pinched, spiral-wrapped bedroll.
  const roll=group(pack,'Wool bedroll',-2.15,49.5,-.58);
  roll.rotation.z=-.108;roll.rotation.y=-.064;
  const cross=(x,r,n=24)=>Array.from({length:n},(_,i)=>{
    const a=tau*i/n;
    return [x,Math.cos(a)*r,-Math.sin(a)*r*1.066];
  });
  const folds=[[-24.1,6.77],[-23.5,7.45],[-20.63,7.8],[-16.1,7.6],[-12.3,7.34],[-11.2,6.87],[-8.32,6.87],[-6.4,7.4],[.18,7.68],[6.4,7.4],[8.24,6.87],[11.2,6.87],[12.3,7.36],[16.86,7.72],[21.25,7.58],[23.5,7.25],[24,6.87]];
  sweep(roll,'Rolled blanket',wool,folds.map(([x,r])=>cross(x,r)));
  cord(roll,'Turned seam',felt,folds.map(([x,r])=>[x,r*.425,r*.97]),.18,31);
  for(const s of [-1,1]){
    const q=s*9.77;
    sweep(roll,'Leather strap backing',leather,[-1.84,-1.45,1.45,1.84].map((v,i)=>cross(q+v,i===0||i===3?7.12:7.22)),false);
    sweep(roll,'Bedroll strap',tape,[-1.38,1.38].map(v=>cross(q+v,7.33)),false);
    for(const [xx,r,w,m] of [[22.29,7.62,.48,blanketEdge],[21.18,7.74,.76,felt],[20.4,7.85,.38,felt]]){
      sweep(roll,'Woven edge stripe',m,[cross(s*xx-w/2,r),cross(s*xx+w/2,r)],false);
    }
    const edge=s===1?24:-24.1;
    const end=cylinder(roll,'Felt layers',felt,edge,0,0,6.68,.36,24);
    end.rotation.z=Math.PI*.5;end.scale.z=1.063;
    const spiral=Array.from({length:75},(_,i)=>{
      const a=.298*i,r=1.06+i*.076;
      return [edge+s*.2,r*Math.sin(a),r*Math.cos(a)*1.06];
    });
    cord(roll,'Cut wool spiral',wool,spiral,.62,76,6);
    cord(roll,'Spiral highlight',blanketEdge,spiral.map(([x,y,z])=>[x+s*.57,y,z]),.119,76,4);
    box(roll,'Bedroll keeper',leather,q,.55,7.85,3.38,1.22,.53,.23);
    stud(roll,'Rivet',brass,q,.57,8.16,.32,.16);
    const x=s*9.77;
    const strap=[[x-2,49.6-x*.108,6.9+x*.064],[x-2,45-x*.108,8.2],[x-1.91,41-x*.108,13.18],
      [x-1.7,37-x*.096,14.55],[x-1.45,29.3-x*.08,14.8],[x-1.2,26.6-x*.08,15.89],
      [x-.96,22.3-x*.062,19.92],[x-.48,18.1-x*.05,20.45],[x-.05,9.32,20.58],[x,5.4,19.91],[x,3.1,17.21],[x,2.6,10.48]];
    web(pack,'Compression strap',belt,strap,3.04,.45);
    for(const side of [-1,1]) cord(pack,'Woven edge',tape,strap.slice(1,-1).map(([a,b,c])=>[a+side*1.18,b,c+.19]),.102,21,4);
    const y=30.24-.085*x;
    buckle(pack,x-1.48,y,15.18,-.045);
    box(pack,'Belt keeper',shadow,x-.2,12.78,20.72,3.69,1.76,.71,.25);
    const tip=s===1 ? [[x-1.4,y-.7,15.6],[x-1.29,26.8,16.1],[x-.99,23,20.15],[x,20,20.8],[x+.58,18.4,21]]
      : [[x-1.4,y-.7,15.6],[x-1.4,28,16.27],[x-1.42,25.8,18.16],[x-2.43,22.51,20.38],[x-3.05,21.31,20.58]];
    web(pack,'Loose end',tape,tip,2.35,.28);
  }

  // Side pouches and shoulder harness slump with the main compartment.
  const flask=group(pack,'Canteen carrier',20.35,0,-.3);
  flask.rotation.y=Math.PI*.5;flask.rotation.x=-.055;
  sack(flask,'Enamel canteen',blue,[[11,5.2,3.55],[18,6.8,4.25],[23.8,6.36,4.23],
    [26.11,5.74,4.02],[28.66,3.36,2.61],[29.32,2.49,2.17]],.71);
  sack(flask,'Canvas sling',os,[[3.86,5.26,3.15],[5.5,7,4.75],[9.6,7.72,5.4],
    [16.6,7.5,5.21],[20.65,7.31,4.94,0,0,.61]],.56,16,.27);
  sack(flask,'Top binding',face,[[19.62,7.52,5,0,0,.68],[21,7.42,5.12,0,0,.67]],.56,16);
  for(const y of [8.2,16.39])web(flask,'Tie down',belt,[[-6.77,y,-4.6],[-7.88,y,.3],[-7.52,y,2.72],[-6.95,y,4.19],[-4.1,y,5.3],[0,y,5.61],[4.1,y,5.3],[7.06,y,4.08],[7.71,y,2.77],[7.92,y,.26],[6.74,y,-4.2]],2.24,.35,[0,1,0]);
  web(flask,'Retainer',canvas,[[0,29,-2],[.12,29.2,2.72],[.45,26.9,4.34],[.46,20.9,5.37],[.23,15.56,5.94]],2.9,.43);
  stud(flask,'Snap',brass,.22,16.63,6.1,.62);
  cylinder(flask,'Neck',metal,0,29.54,0,2.34,1.22);
  cylinder(flask,'Cap',rubber,0,31.07,0,2.93,2.21,16);
  cylinder(flask,'Cap top',graphite,0,32.26,0,2.41,.27,16);
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    box(flask,'Grip',graphite,2.91*Math.sin(a),31.12,2.91*Math.cos(a),.43,1.76,.3).rotation.y=a;
  }
  cord(flask,'Cap leash',rubber,[[2.14,31.07,0],[4.53,30.37,.24],[4.8,28.31,.56],[2.4,29.4,1]],.34,11);
  const side=group(pack,'Side utility pocket',-21.2,0,.23);side.rotation.y=-Math.PI/2;
  sack(side,'Bellows',os,[[4.13,5,3.11],[5.76,6.97,4.81],[14.62,7.86,5.9],[21.3,7.14,5.03],[23.31,6.12,3.75]],.45,16,.19);
  sack(side,'Pocket lid',face,[[19.34,6.55,5.86],[20.83,7.48,6.21],[24.96,7.04,5.11,0,0,-.58],[26.02,5.68,3.88,0,0,-.54]],.48,16);
  web(side,'Pocket strap',tape,[[0,25.8,1.42],[0,24.78,5.58],[0,22.61,6.31],[0,17,6.27],[0,9.37,5.83],[0,5.7,5.13],[0,4.83,.11]],2.87,.36);
  buckle(side,0,17.63,6.55);
  for(const s of [-1,1]){
    for(const j of [0,1]){
      const y=27.47+j*4.1;
      web(pack,'Side webbing',belt,[[s*13.6-1.13,y,-9.57],[s*16.36-1.33,y,-7.38],[s*17.86-1.34,y,-2.1],
        [s*17.61-1.37,y,5.12],[s*16.46-1.25,y,9.39],[s*12.42-1.45,y,12.37]],2.3,.35,[0,1,0]);
    }
    const pad=group(pack,'Ventilated back pad',s*6.88-.93,0,-11.14);
    sack(pad,'Padded canvas',shadow,[[4.3,3.17,1.66],[7.62,6.22,2.63],[15.19,6.3,3.22],[21.6,5.21,2.87],[31.6,6.74,3.04],[37.4,5.58,2],[39.43,4.55,.85]],.58,16);
    for(let j=0;j<4;j++)box(pad,'Padding rib',os,0,10.7+j*6.3,-2.61,8.43,2.94,.88,.37);
    const x=s*8-1;
    const yoke=[[x,40.39,-8.7],[x+.3,39.5,-13.51],[x+s*2.59,36.24,-17.34],
      [x+s*4.38,29.32,-20.78],[x+s*4.94,21.34,-23.35],[x+s*6.62,13.31,-22.71],[x+s*7.6,10.16,-20.7]];
    web(pack,'Padded shoulder strap',os,yoke,6.42,1.68);
    web(pack,'Load adjuster',belt,yoke.map(([a,b,c])=>[a,b+.46,c-1]),2.87,.42);
    for(const k of [-1,1])cord(pack,'Bound edge',canvas,yoke.map(([a,b,c])=>[a+k*3.04,b+.23,c-.64]),.27,16);
    const tab=buckle(pack,x+s*6.6,14.17,-23.94,s*.23);
    tab.rotation.y=Math.PI;
    web(pack,'Strap tail',belt,[[x+s*6.61,14,-23.76],[x+s*8,6.62,-20.91],[s*15,2.38,-12.61],[s*12,3.18,-8.53]],2.81,.36);
    web(pack,'Chest loop',shadow,[[x+s*6.74,24.1,-20.64],[x+s*8.35,24.9,-23.52],[x+s*4.63,24.82,-24.42],[x,24,-23],[s*5.7,21.71,-22.94],[s*.35,22.47,-23.3]],2.31,.37,[0,1,0]);
  }
  buckle(pack,0,22.15,-23.29,Math.PI*.5).rotation.y=Math.PI;
  web(pack,'Grab loop',shadow,[[-7.76,38.4,-10],[-7.38,43.68,-13.48],[-5.41,46.53,-14.04],
    [1.75,46.16,-14.57],[3.02,44.55,-14.16],[4.15,38.63,-10]],3.22,.72,[0,0,1]);
  web(pack,'Loose waist belt',os,[[-11.5,7.86,-11.41],[-20.57,7.65,-12.72],[-29.66,5.23,-11.81],[-32.05,3.24,-7.7],[-31.6,2.64,.7],[-29.84,2.68,4.73],[-25.25,2.73,9.8]],4.92,.56,[0,1,0]);
  web(pack,'Fallen waist strap',belt,[[-27.42,2.96,7.23],[-26.75,1.84,9.48],[-27.8,.37,13.04],[-29.34,.35,17.37],[-28.81,.4,21.7],[-26.26,.62,25.54]],3.26,.42,[1,0,0]);
  const clip=buckle(pack,-25.84,.63,26.31);clip.rotation.order='YXZ';clip.rotation.set(-Math.PI/2,-.42,0);
  web(pack,'Loose waist strap',os,[[11.5,7.46,-10.81],[19.06,5.45,-13.7],[23.16,2.52,-18.71],[28.55,2.46,-19.3],[34.75,2.47,-17.24]],4.7,.57,[0,1,0]);
  web(pack,'Tail webbing',belt,[[33.15,2.8,-17.94],[36.21,1.34,-16.51],[39.31,.34,-15.13],[43.03,.33,-14.32],[46.13,.34,-15.67]],3.31,.5,[0,0,1]);

  const helmet=group(root,'Fallen ballistic helmet',27.06,0,11.97);
  helmet.rotation.order='YXZ';helmet.rotation.set(.088,.139,-.306);
  const N=32;
  const shellRing=(y,r,drop=0,flare=0)=>Array.from({length:N},(_,i)=>{
    const a=tau*i/N,x=Math.cos(a),z=Math.sin(a);
    const ear=Math.pow(Math.max(0,1-2.27*Math.abs(z+.16)),.64);
    return [14.3*x*r,y-drop*(ear*2.12+Math.max(-z,0)*2.56),16*z*r+flare*Math.max(0,z)**3];
  });
  sweep(helmet,'Kevlar shell',armor,[
    shellRing(2.14,1,1,1.15),shellRing(4.6,1,.71,.58),shellRing(8.09,.973,.4,.23),
    shellRing(11.76,.888),shellRing(14.67,.747),shellRing(17.42,.542),shellRing(18.99,.315),shellRing(19.68,.124)],false);
  sweep(helmet,'Crown',armor,[shellRing(19.66,.128),shellRing(19.76,.056)]);
  sweep(helmet,'Rolled rubber brim',black,[shellRing(2.59,.925,1,1.09),shellRing(1.96,.939,1,1.02),
    shellRing(1.64,.972,1,1.11),shellRing(1.85,1.012,1,1.16),shellRing(2.84,1.022,1,1.18),shellRing(3.04,.992,1,1.05)],false);
  sweep(helmet,'Interior padding',rubber,[shellRing(17.43,.31),shellRing(15.71,.53),shellRing(10.4,.825),shellRing(7.23,.9,.31),shellRing(2.55,.929,1,1.09)]);
  sweep(helmet,'Goggle band',rubber,[shellRing(5.41,1.014,.53,.6),shellRing(8.03,.99,.36,.5),shellRing(10.41,.951,.1,.26)],false);
  sweep(helmet,'Elastic trim',trim,[shellRing(6.3,1.014,.5,.51),shellRing(6.99,1.009,.48,.5)],false);
  sweep(helmet,'Elastic trim',trim,[shellRing(9.04,.989,.27,.43),shellRing(9.47,.981,.2,.3)],false);
  const railPoint=(s,a,y,r)=>[s*Math.cos(a)*14.3*r,y,16*Math.sin(a)*r];
  for(const s of [-1,1]){
    const rail=group(helmet,'Helmet side hardware');
    const samples=[[-.98,1.96],[-.79,2.15],[-.64,2.61],[-.41,3.47],[-.11,3.72],[.12,3.72],[.37,4.58],[.55,4.61]];
    web(rail,'Accessory rail',trim,samples.map(([a,y])=>railPoint(s,a,y,1.018)),2.46,.65,[0,1,0]);
    web(rail,'Recessed guide',shadow,samples.slice(1,-1).map(([a,y])=>railPoint(s,a,y,1.039)),.82,.42,[0,1,0]);
    for(const j of [0,3,7]){
      const [a,y]=samples[j],p=railPoint(s,a,y,1.054);
      const cap=stud(rail,'Fastener',graphite,...p,.63,.49);
      cap.rotation.order='YXZ';cap.rotation.y=s*(Math.PI/2-a);
      const dot=stud(rail,'Hex head',metal,...railPoint(s,a,y,1.07),.33,.26);
      dot.rotation.order='YXZ';dot.rotation.y=s*(Math.PI/2-a);
    }
    const tab=group(rail,'Band adjustment',s*14.02,7.49,-.95);tab.rotation.y=s*(Math.PI/2+.06);
    box(tab,'Band keeper',black,0,0,0,3.94,5.24,.97,.44);
    box(tab,'Elastic',os,0,.22,.54,2.46,3.89,.39,.14);
    box(tab,'Caution patch',orange,0,.27,.79,1.78,1.01,.17);
    for(const a of [-.77,.18]){
      const p=[[10.53,.962],[11.76,.91],[14.67,.766],[17.42,.562],[18.96,.326]];
      web(rail,'Velcro patch',trim,p.map(([y,r])=>railPoint(s,a,y,r)),4.46,.31,[-s*Math.sin(a),0,Math.cos(a)]);
    }
  }
  const rear=group(helmet,'Rear goggle buckle',0,7.16,-15.74);rear.rotation.y=Math.PI;
  box(rear,'Adjuster',black,0,0,0,6.35,4.97,1.33,.52);
  box(rear,'Elastic webbing',trim,.07,0,.74,4.17,3.56,.37,.17);
  box(rear,'Centre bar',graphite,.07,0,1.09,.94,4.44,.44,.12);
  const shoe=group(helmet,'Helmet front mounting plate',0,15,11.99);shoe.rotation.x=-.687;
  box(shoe,'Shroud',trim,0,0,0,6.1,5.45,1.15,.46);
  box(shoe,'Insert',rubber,0,.16,.49,4.69,3.91,.66,.25);
  box(shoe,'Shoe',graphite,0,.49,.92,3.36,2.31,.57,.21);
  box(shoe,'Slot',black,0,.64,1.22,2.63,.63,.17);
  for(const s of [-1,1])stud(shoe,'Rivet',metal,s*2.55,1.88,.65,.27,.16);
  // A convex two-piece shield with a rubber seal, nose bridge and sky glints.
  const eyewear=group(helmet,'Dust goggles');
  const brow=group(eyewear,'Flexible bridge',0,10.15,15.79);brow.rotation.x=-.32;
  box(brow,'Bridge',black,0,0,0,5.28,4.79,2.1,.86);
  box(brow,'Nose',graphite,0,.16,1.02,2.55,3.48,.76,.29);
  for(const s of [-1,1]){
    const points=[[1.29,12.25],[2.33,12.87],[8.23,12.63],[10.57,11.85],[11.73,10.44],[11.76,7.03],
      [10.48,5.36],[8.74,4.67],[4.82,4.64],[3.43,5.24],[1.07,8.36],[.66,10.51]];
    if(s<0)points.reverse();
    const place=(x,y,z)=>[x*s,y,15.96*Math.sqrt(1-(x/15.34)**2)-.312*(y-8)+z];
    const frame=(r,d)=>points.map(([x,y])=>place(6.49+(x-6.49)*r,8.78+(y-8.78)*r,d));
    sweep(eyewear,'Foam seal',black,[frame(.99,-1.62),frame(1.08,.67),frame(1.045,1.56),frame(.89,1.86)],false);
    sweep(eyewear,'Visor frame',graphite,[frame(.97,1.36),frame(.9,2.02),frame(.823,1.99)],false);
    sweep(eyewear,'Curved lens',lens,[frame(.847,1.92),frame(.716,2.23),frame(.44,2.35),frame(.21,2.41)]);
    const streak=(x,y,x2,y2,w)=>{
      web(eyewear,'Sky glint',gleam,[place(x,y,2.32),place((x+x2)*.5,(y+y2)*.5,2.47),place(x2,y2,2.35)],w,.077,[1,0,0]);
    };
    streak(6+s*1.3,11.1,6-s*1.8,6.47,.76);
    streak(6+s*2.49,11.07,6+s*.46,8.17,.27);
    const tab=group(eyewear,'Strap eyelet',s*11.89,8.47,10.67);tab.rotation.y=s*.908;
    box(tab,'Hinge',black,0,0,0,2.38,5.86,1.26,.48);
    box(tab,'Hinge keeper',trim,0,0,.67,1.07,4,.55,.26);
  }
  helmet.position.y=-new T.Box3().setFromObject(helmet,true).min.y;
  helmet.updateWorldMatrix(true,false);
  const a=helmet.localToWorld(V(-12.12,2.1,4.35)).toArray();
  const b=helmet.localToWorld(V(11.7,2.08,5)).toArray();
  const chin=group(root,'Slack chin strap');
  web(chin,'Chin strap',shadow,[a,[a[0]-.51,5,a[2]+1.5],[12.81,2.03,20.22],[10.73,1.37,23.66],
    [10.44,1.24,28.41],[12.29,1.22,31.11],[16.77,1.22,32.84],[21.56,1.22,32.71]],2.3,.37,[0,1,0]);
  web(chin,'Chin strap',shadow,[b,[36.54,1.54,22.51],[34.45,1.24,27.42],[32.19,1.22,31.26],
    [28.77,1.22,32.78],[25.16,1.22,32.25],[22.01,1.22,32.81]],2.31,.38,[0,1,0]);
  const catchTab=buckle(chin,22,1.86,32.59,Math.PI/2);catchTab.scale.setScalar(.8);
  web(chin,'Chin cup',rubber,[[11.98,1.64,30.81],[14.65,1.72,32.3],[16.44,1.68,32.77],[19.5,1.56,32.97]],2.94,.78,[0,1,0]);

  // Pocket effects: a bent field diary, pencil and two tags on a ball chain.
  const notes=group(root,'Dropped field diary',-7.51,0,27.26);notes.rotation.y=-.358;
  box(notes,'Leather cover',leather,0,.29,0,10.24,.53,13.93,.25);
  box(notes,'Paper block',white,.18,.88,-.04,9.54,.92,13.26,.31);
  box(notes,'Yellowed sheets',blanketEdge,.34,.74,.16,9.43,.21,13.31);
  box(notes,'Binding',leather,-4.87,.88,.03,1.04,1.71,13.92,.45);
  box(notes,'Leather cover',leather,0,1.55,.04,10.18,.6,13.93,.29).rotation.y=.024;
  box(notes,'Cover inset',felt,.04,1.84,.06,9.41,.12,13.08);
  box(notes,'Elastic band',black,3.1,1.96,.04,.83,.24,14.1);
  for(const s of [-1,1])box(notes,'Elastic turn',black,3.1,1.12,s*7.015+.04,.83,1.78,.21);
  box(notes,'Cloth repair',tape,-3.18,1.94,-4.88,3.87,.1,1.16).rotation.y=.72;
  const pencil=group(notes,'Field pencil',-7.33,.42,1.12);pencil.rotation.y=.167;
  for(const [z,r,h,mat,rt=r] of [[0,.42,9.11,orange],[5,.435,1.05,brass],[5.74,.394,.47,rubber],[-5.04,.42,1.1,white,.11],[-5.75,.111,.38,graphite,.028]]){
    cylinder(pencil,'Pencil',mat,0,0,z,r,h,6,rt).rotation.x=-Math.PI/2;
  }
  const chain=group(notes,'Identification tags',-.85,2.27,.4);
  const necklace=[[-1.91,.23,-.08],[-2.83,.04,-1.66],[-2.05,.08,-3.51],[-.25,.03,-4.71],
    [1.57,.05,-4.44],[2.79,.04,-3.42],[2.76,.05,-2.7],[1.41,.02,-1.92],[.66,.41,.97]];
  const thread=cord(chain,'Ball chain',metal,necklace,.076,27,4);
  const beadPath=thread.geometry.parameters.path;
  for(let j=0;j<29;j++){
    const p=beadPath.getPointAt(j/28);
    mesh(chain,'Bead',metal,new T.OctahedronGeometry(.182),p.x,p.y,p.z);
  }
  for(const s of [-1,1]){
    const tag=group(chain,'Unmarked tag',s*1.13,s*.135+.043,2.42+s*.45);
    tag.rotation.y=-.27*s;
    box(tag,'Rubber rim',rubber,0,0,0,2.94,.255,5.03,.12);
    box(tag,'Steel blank',metal,0,.129,0,2.56,.12,4.69);
    cylinder(tag,'Eyelet',black,0,.21,-1.84,.32,.092,8);
    for(let j=0;j<3;j++)box(tag,'Press marks',graphite,.14,.203,-.59+j*.49,1.42-.19*j,.048,.127);
  }

  // Bake the static subassemblies by finish to keep the draw count low.
  root.updateMatrixWorld(true);
  const out=new T.Group();
  out.name=root.name;
  function batch(part){
    const batches=new Map(),assembly=group(out,part.name);
    part.traverse(m=>{
      if(!m.isMesh)return;
      const geo=m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      geo.applyMatrix4(m.matrixWorld);
      geo.scale(.01,.01,.01);geo.clearGroups();
      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material).push(geo);
    });
    for(const [mat,pieces] of batches){
      mesh(assembly,part.name+' / '+mat.name,mat,mergeGeometries(pieces));
    }
  }
  for(const part of root.children)batch(part);
  const bounds=new T.Box3().setFromObject(out,true);
  const centre=bounds.getCenter(V());
  out.traverse(m=>{if(m.isMesh)m.geometry.translate(-centre.x,-bounds.min.y,-centre.z)});
  return out;
}
