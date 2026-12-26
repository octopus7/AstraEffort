import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[-1.06,.45,1.36];

export function createProp(){
  const root=new THREE.Group(), batches=new Map(), tau=Math.PI*2;
  root.name='Coal dust | hooded discharge riser';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), up=V(0,1,0);
  function finish(name,color,metalness=.42,roughness=.45){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  function place(g,m,p,axis){
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis));
    if(p)g.translate(p.x,p.y,p.z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function box(x,y,z,w,h,d,r,m){
    place(new RoundedBoxGeometry(w,h,d,1,r),m,V(x,y,z));
  }
  function rod(a,b,r,m,n=12,r2=r){
    const v=b.clone().sub(a);
    place(new THREE.CylinderGeometry(r2,r,v.length(),n),m,a.clone().lerp(b,.5),v.normalize());
  }
  function tube(pts,r,m,steps=16,n=8,closed=false){
    place(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),steps,r,n,closed),m);
  }

  // Dedicated terminal. Feed from +X, 400 mm OD, 620 mm flange at 800 mm.
  // Work in the YZ plane, then turn the complete fabrication about Y.
  const zinc=finish('Weathered zinc shell',0x738791,.59,.49),
    dull=finish('Annealed sheet steel',0x677983,.57,.47),
    wear=finish('Planished seams',0xa2aba7,.68,.37),
    bore=finish('Coal-stained flue lining',0x252a30,.14,.85),
    iron=finish('Blued cast iron',0x3f505a,.53,.43),
    bolts=finish('Gunmetal fixings',0x34424b,.54,.49),
    red=finish('Red lead base coat',0x923d2d,.41,.47),
    oxide=finish('Oxide vermilion',0xc05b39,.38,.43),
    brass=finish('Old brass',0xbf8847,.67,.38),
    coal=finish('Caked coal dust',0x2e3030,.08,.96);
  const X=V(1,0,0);
  const v=t=>V(0,Math.cos(t),Math.sin(t));
  function circle(p,axis,r,w,m,n=32){
    place(new THREE.TorusGeometry(r,w,6,n).rotateX(Math.PI/2),m,p,axis);
  }
  // Sheet-metal gores meet on true miter planes at both bends.
  const bands=[];
  function station(p,t,half=0,r=.2){
    return {p,t,r,k:1/Math.cos(half),u:V(0,Math.sin(t),-Math.cos(t))};
  }
  function sample(f,a,d=0){
    return f.p.clone().addScaledVector(X,Math.cos(a)*(f.r+d))
      .addScaledVector(f.u,f.k*Math.sin(a)*(f.r+d));
  }
  function sheet(a,b,m,d=0,reverse=false,n=36){
    const pos=[],idx=[];
    for(let i=0;i<=n;i++){
      const t=tau*i/n;
      pos.push(...sample(a,t,d).toArray(),...sample(b,t,d).toArray());
      if(!i)continue;
      const j=i*2;idx.push(j-2,j,j+1,j+1,j-1,j-2);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(reverse?idx.reverse():idx);g.computeVertexNormals();place(g,m);
  }
  const inlet=V(0,.8,-1.01);
  bands.push(station(inlet,tau/4));
  for(let i=0;i<=4;i++){
    const t=tau/4-i*tau/16;
    bands.push(station(V(0,1.212-.412*Math.sin(t),-.676+.412*Math.cos(t)),t,tau/32));
  }
  bands.push(station(V(0,1.38,-.264),0));
  bands.push(station(V(0,1.56,-.264),0));
  for(let i=0;i<=6;i++){
    const t=i*tau/18;
    bands.push(station(V(0,1.99+.416*Math.sin(t),.152-.416*Math.cos(t)),t,tau/36));
  }
  const out=tau/3, dir=v(out), nose=bands[bands.length-1].p;
  const tip=l=>nose.clone().addScaledVector(dir,l);
  for(const [d,r] of [[.11,.2],[.18,.2],[.34,.252],[.402,.279],[.451,.292],[.476,.292]]){
    bands.push(station(tip(d),out,0,r));
  }
  for(let i=1;i<bands.length;i++){
    const a=bands[i-1],b=bands[i];
    const m=i===7?oxide:i>=19?iron:(i%3===0?dull:zinc);
    sheet(a,b,m);sheet(a,b,bore,-.014,true);
    if((i>1&&i<6)||(i>=9&&i<=14)){
      tube(Array.from({length:32},(_,j)=>sample(b,j*tau/32)),.0065,wear,32,6,true);
    }
    if(i<15){
      const k=.185;
      rod(sample(a,k),sample(b,k),.004,iron,6);
      for(const u of [.18,.82]){
        const c=sample(a,k).lerp(sample(b,k),u);
        rod(c,c.clone().addScaledVector(X,.009),.009,wear,8);
      }
    }
  }
  // Annular fittings are open through their bore.
  function ferrule(center,t,r1,r2,w,m,n=40){
    const coords=[[r1,-w/2],[r2-.006,-w/2],[r2,-w/2+.006],[r2,w/2-.006],[r2-.006,w/2],[r1,w/2],[r1,-w/2]];
    place(new THREE.LatheGeometry(coords.map(([r,l])=>new THREE.Vector2(r,l)),n),m,center,v(t));
  }
  ferrule(V(0,.8,-.983),tau/4,.182,.31,.054,iron);
  ferrule(V(0,.8,-.935),tau/4,.194,.233,.059,red);
  circle(V(0,.8,-.957),v(tau/4),.293,.006,wear);
  for(let j=0;j<10;j++){
    const f=station(inlet,tau/4,0,.265),p=sample(f,j*tau/10);
    rod(p.clone().add(V(0,0,.006)),p.clone().add(V(0,0,.072)),.024,bolts,10);
    rod(p.clone().add(V(0,0,.061)),p.clone().add(V(0,0,.09)),.02,brass,6);
  }
  for(const [y,r,w,m] of [[1.225,.23,.058,red],[1.375,.265,.079,iron],[1.415,.25,.025,wear],[1.54,.227,.048,red],[1.954,.239,.065,iron]]){
    ferrule(V(0,y,-.264),0,.194,r,w,m);
  }
  for(let j=0;j<8;j++){
    const a=(j+.5)*tau/8;
    const p=sample(station(V(0,1.423,-.264),0,0,.228),a);
    rod(p,p.clone().addScaledVector(up,.026),.017,brass,6);
  }
  // Flared outlet with a rolled, sooty lip. The open blade lies on the pivot axis.
  ferrule(tip(.143),out,.192,.222,.087,red);
  ferrule(tip(.192),out,.195,.231,.034,oxide);
  ferrule(tip(.46),out,.274,.31,.057,iron);
  circle(tip(.483),dir,.294,.014,coal,44);
  circle(tip(.428),dir,.291,.008,wear,44);
  ferrule(tip(.384),out,.258,.272,.028,bolts);
  rod(tip(.111).addScaledVector(X,-.245),tip(.111).addScaledVector(X,.245),.018,iron);
  place(new THREE.CylinderGeometry(.18,.18,.011,32),bore,tip(.111),V(0,Math.sin(out),-Math.cos(out)));
  for(const side of [-1,1]){
    const p=tip(.111).addScaledVector(X,.205*side);
    rod(p,p.clone().addScaledVector(X,.049*side),.047,bolts,16);
    rod(p.clone().addScaledVector(X,.047*side),p.clone().addScaledVector(X,.071*side),.031,brass,6);
  }
  const pivot=tip(.111).addScaledVector(X,.252);
  const handle=pivot.clone().add(V(0,.09,-.274));
  rod(pivot,handle,.029,oxide,8,.016);
  rod(handle,handle.clone().addScaledVector(X,.124),.024,brass,12,.029);
  place(new THREE.SphereGeometry(.03,12,8),red,handle.clone().addScaledVector(X,.117));

  // Clean-out door with a raised gasket, working hinge and bridge clamp.
  for(const [x,w,h,d,r,m] of [[.19,.048,.309,.232,.023,iron],[.218,.016,.269,.195,.008,bolts],[.232,.023,.241,.174,.011,dull]]){
    box(x,1.742,-.264,w,h,d,r,m);
  }
  for(const y of [1.65,1.832]){
    rod(V(.225,y-.04,-.362),V(.225,y+.04,-.362),.018,brass);
    box(.237,y,-.332,.023,.049,.067,.006,iron);
  }
  box(.25,1.74,-.242,.028,.039,.216,.01,iron);
  rod(V(.219,1.74,-.163),V(.304,1.74,-.163),.017,bolts);
  rod(V(.28,1.74,-.163),V(.313,1.74,-.163),.029,brass,6);
  rod(V(.292,1.666,-.163),V(.292,1.814,-.163),.01,brass);

  // Splayed angle-iron stand carries the weight at the clamped collar.
  for(const side of [-1,1]){
    const x=side*.303;
    box(x,.041,-.276,.185,.082,1.068,.015,iron);
    box(x,.091,-.276,.146,.052,.884,.012,red);
    box(x,1.362,-.264,.136,.125,.173,.015,iron);
    for(const s of [-1,1]){
      const foot=V(x,.095,-.264+s*.376),head=V(x,1.387,-.264+s*.028);
      const d=head.clone().sub(foot),unit=d.clone().normalize();
      const center=foot.clone().lerp(head,.5);
      place(new RoundedBoxGeometry(.091,d.length(),.063,1,.01),red,center,unit);
      place(new RoundedBoxGeometry(.116,d.length(),.018,1,.006),oxide,center.clone().add(V(0,0,s*.027)),unit);
      for(const p of [foot.clone().lerp(head,.055),foot.clone().lerp(head,.958)]){
        rod(p,p.clone().addScaledVector(X,side*.072),.024,brass,6);
      }
      const base=V(x,.081,-.276+s*.478);
      rod(base,base.clone().addScaledVector(up,.037),.03,bolts,6);
    }
    box(x,.543,-.264,.097,.069,.569,.009,iron);
  }
  box(0,.544,-.56,.63,.083,.137,.012,iron);
  box(0,.544,-.035,.63,.083,.137,.012,iron);
  box(0,.595,-.562,.272,.054,.158,.016,red);

  // Batch like finishes. The tint is continuous across adjoining triangles.
  for(const [m,list] of batches){
    const g=mergeGeometries(list.map(piece=>{
      const part=piece.index?piece.toNonIndexed():piece;
      part.deleteAttribute('uv');return part;
    }));
    const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=.047*Math.cos(x*12+y*7-z*14)+.036*Math.sin(30*y-23*x+z*14);
      const b=.024*Math.sin(85*x-64*y+57*z);
      const L=V(x,y,z).sub(nose).dot(dir);
      const dust=THREE.MathUtils.smoothstep(z,.39,.66)*THREE.MathUtils.smoothstep(L,.205,.49);
      const stain=.43+.28*Math.sin(x*23+y*18+z*13)+.22*Math.cos(25*x-11*y+18*z);
      const shade=(.96+a+b)*(1-Math.max(.2,stain)*dust*.83);
      col.push(shade+b,shade,shade-b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.rotateY(-Math.PI/2);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
