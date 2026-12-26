import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.465, .344, 1];

export function createProp() {
  const prop = new THREE.Group();
  const batches = new Map();
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi, {cos,sin} = Math;
  const mat = (name,color,metalness=.04,roughness=.46) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function part(m,geo,p=v(),rot) {
    if(rot) geo.applyQuaternion(rot);
    geo.translate(...p.toArray());
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for (const [m,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name = m.name;
      prop.add(mesh);
    }
    const bounds = new THREE.Box3().setFromObject(prop,true);
    const centre = bounds.getCenter(v());
    for (const mesh of prop.children) mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z);
    return prop;
  }
  const axis = d => new THREE.Quaternion().setFromUnitVectors(v(0,1),d.clone().normalize());
  function rod(m,a,b,r,t=r,n=10,open=false) {
    part(m,new THREE.CylinderGeometry(t,r,a.distanceTo(b),n,1,open),a.clone().lerp(b,.5),axis(b.clone().sub(a)));
  }
  function band(m,a,b,start,end,r,t=r,n=12) {
    rod(m,a.clone().lerp(b,start),a.clone().lerp(b,end),r,t,n);
  }
  function tube(m,points,r,n=16,sides=8) {
    part(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,sides,false));
  }
  function bead(m,p,x,y=x,z=x,n=12) {
    part(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function block(m,p,x,y,z,r=.004,rz=0) {
    part(m,new RoundedBoxGeometry(x,y,z,1,r).rotateZ(rz),p);
  }
  function hoop(m,p,r,t,n=48,s=8,start=0,end=tau) {
    part(m,new THREE.TorusGeometry(r,t,s,n,end-start).rotateZ(start),p);
  }
  // Revolve a closed cross section around the axle. Positive angle goes up from +X.
  function rim(m,p,profile,n=64,a=0,b=tau) {
    const xyz=[],uv=[],idx=[],k=profile.length;
    for(let i=0;i<=n;i++) {
      const th=a+(b-a)*i/n;
      profile.forEach(([r,z],j)=>{
        xyz.push(r*cos(th),r*sin(th),z);
        uv.push(i/n,j/k);
        if(i<n) {
          const u=i*k+j,w=i*k+(j+1)%k;
          idx.push(u,u+k,w+k,u,w+k,w);
        }
      });
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    part(m,g,p);
  }
  function at(c,r,a,z=0) {return c.clone().add(v(r*cos(a),r*sin(a),z));}
  function axle(m,c,z1,z2,r,t=r,n=16) {
    rod(m,c.clone().add(v(0,0,z1)),c.clone().add(v(0,0,z2)),r,t,n);
  }
  // Leather top lofted across stations, narrower at the pommel.
  function leatherTop(m,rows) {
    const pos=[],uv=[],faces=[],n=16;
    rows.forEach(([x,y,w,h],i)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n;
        pos.push(x,y+h*cos(a),w*sin(a));
        uv.push(i/(rows.length-1),j/n);
        if (i) {
          const a=i*n+j,b=i*n+(j+1)%n;
          faces.push(a-n,b-n,b,a-n,b,a);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(faces);
    g.computeVertexNormals();
    part(m,g);
  }
  function coil(m,base,r,h,turns,t) {
    const pts=[];
    for(let i=0;i<=turns*9;i++) {
      const a=tau*i/9;
      pts.push(base.clone().add(v(r*cos(a),h*i/(turns*9),r*sin(a))));
    }
    tube(m,pts,t,turns*9,6);
  }

  const lacquer = mat('Oxblood frame lacquer',0xa72d21,.36,.3),
    wine = mat('Dark red baked enamel',0x661e1b,.39,.32),
    gold = mat('Gilt lining',0xe4ac5a,.68,.26),
    brass = mat('Aged brass',0xb67936,.73,.32),
    steel = mat('Gunmetal steel',0x3f4e55,.73,.42),
    nickel = mat('Buffed nickel',0xd2d3c6,.84,.23),
    wire = mat('Tinned steel wire',0xa8b4b6,.66,.35),
    rubber = mat('Solid rubber tyres',0x353332,.03,.69),
    saddle = mat('Oxhide saddle',0x863b21,.02,.49),
    seam = mat('Rawhide piping',0xbc7542,.04,.52),
    wood = mat('Shellacked cherry',0x9c4923,.04,.29),
    horn = mat('Ebonite pedal blocks',0x36261d,.07,.46);
  const high=v(.269,.704), low=v(-.747,.226);
  function wheel(center,R,N) {
    const large=N>30;
    const t=large?.023:.019, width=large?.042:.026;
    const r=R-t*1.55, k=large?88:44;
    hoop(rubber,center,R-t,t,k,10);
    rim(lacquer,center,[[r-.021,-.009],[r-.012,-.017],[r,-.02],[r,.02],[r-.012,.017],[r-.021,.009]],k);
    for (const s of [-1,1]) {
      hoop(gold,center.clone().add(v(0,0,.019*s)),r-.003,.00265,k,5);
      hoop(nickel,center.clone().add(v(0,0,.012*s)),r-.018,.0035,k,5);
      const flange=large?.048:.028;
      axle(brass,center,s*(width-.005),s*(width+.004),flange,flange,24);
      axle(nickel,center,s*width,s*(width+.011),flange*.83,flange*.58,20);
      axle(steel,center,0,s*(width+.049),flange*.41);
    }
    axle(wine,center,-width,width,large?.027:.016);
    for(let i=0;i<N;i++) {
      const a=tau*(i+.5)/N,s=i%2===0?1:-1;
      const hub=at(center,large?.043:.026,a,s*width);
      const end=at(center,r-.019,a,s*.003);
      rod(wire,hub,end,large?.0019:.00165,large?.0019:.00165,6,true);
      rod(brass,hub.clone().lerp(end,.956),end,.003,.0044,6,true);
    }
  }
  wheel(high,.704,48);
  wheel(low,.226,24);

  // One forged, continuously tapered backbone. The stripe follows the centre of each cheek.
  const path=new THREE.CatmullRomCurve3([
    v(.181,1.48),v(.014,1.445),v(-.188,1.342),v(-.344,1.204),
    v(-.476,1.003),v(-.557,.772),v(-.647,.511)
  ]);
  const backbone=new THREE.TubeGeometry(path,44,1,14,false);
  const size=u=>.033-.013*u;
  const pos=backbone.attributes.position;
  for(let i=0;i<=44;i++){
    const p=path.getPointAt(i/44);
    for(let j=0;j<=14;j++) {
      const k=i*15+j,delta=v().fromBufferAttribute(pos,k).sub(p);
      const result=p.clone().addScaledVector(delta,size(i/44));
      pos.setXYZ(k,...result.toArray());
    }
  }
  part(lacquer,backbone);
  for (const s of [-1,1]) {
    const pts=[];
    for(let i=0;i<=22;i++) pts.push(path.getPointAt(i/22).add(v(0,0,s*size(i/22))));
    tube(gold,pts,.00255,36,5);
  }
  for(const u of [.045,.061,.193,.208,.68,.696,.925,.939,.973]) {
    rod(u===.939?wine:gold,path.getPointAt(u),path.getPointAt(u+.007),size(u)+.002,size(u)+.002,16);
  }
  const crown=v(.186,1.466),stem=v(.161,1.606);
  rod(wine,crown,stem,.033,.029,18);
  for(const [a,b,r] of [[-.08,.016,.036],[.19,.238,.037],[.31,.36,.033],[.8,.865,.034],[.95,1.01,.036]])
    band(gold,crown,stem,a,b,r,r,20);
  const rearFork=path.getPointAt(1);
  rod(brass,rearFork,low.clone().lerp(rearFork,.932),.026,.023);
  for(const s of [-1,1]) {
    // Rear fork blades straddle the small wheel. Mounting peg is on the left.
    const end=low.clone().add(v(0,0,s*.046));
    tube(lacquer,[rearFork,v(-.663,.48,s*.038),v(-.69,.397,s*.044),end],.013,17,10);
    axle(wine,low,s*.035,s*.061,.022);
    axle(gold,low,s*.06,s*.073,.017,.014,6);
    const p=high.clone().add(v(0,0,s*.069)),q=crown.clone().add(v(0,0,s*.069));
    tube(lacquer,[crown,v(.186,1.465,s*.057),v(.191,1.447,s*.069),v(.195,1.404,s*.069)],.024,12,10);
    rod(lacquer,p,q,.015,.026,14);
    band(nickel,p,q,0,.306,.017,.022);
    for (const f of [.295,.321,.86,.875,.929]) {
      const r=.02+.012*f;
      band(f===.86?wine:gold,p,q,f,f+.009,r,r,16);
    }
    rod(gold,p.clone().lerp(q,.333).add(v(0,0,s*.019)),p.clone().lerp(q,.84).add(v(0,0,s*.024)),.0023);
    axle(brass,high,s*.055,s*.085,.036,.035,20);
    axle(steel,high,s*.084,s*.093,.028,.026,20);
    axle(nickel,high,s*.089,s*.117,.019);
    // Adjustable direct-drive cranks, cage pedals with opposed rubber treads.
    const a=-.51+(s<0?pi:0),b=at(high,0,0,s*.112),e=at(high,.176,a,s*.117);
    rod(nickel,b,e,.019,.012);
    rod(steel,at(b,.033,a,s*.016),at(e,-.027,a,s*.01),.003);
    axle(nickel,b,-.01,.01,.028);
    axle(brass,b,.009*s,.024*s,.018,.016,6);
    axle(steel,b,.024*s,.028*s,.009,.008,8);
    axle(nickel,e,-.01*s,.126*s,.011);
    for (const off of [-.031,.031]) {
      const t=e.clone().add(v(off,0,.024*s));
      axle(horn,t,0,.093*s,.013,.013,10);
      for(let j=0;j<5;j++) axle(steel,t,s*(.008+.017*j),s*(.012+.017*j),.0137,.0137,8);
    }
    for (const z of [.021,.119]) block(gold,e.clone().add(v(0,0,z*s)),.084,.018,.009,.004);
  }
  const peg=path.getPointAt(.949);
  axle(brass,peg,-.027,.027,.026);
  axle(steel,peg,-.149,-.025,.013);
  for(let j=0;j<7;j++) axle(nickel,peg,-.144+.014*j,-.137+.014*j,.014,.014,8);
  axle(gold,peg,-.154,-.146,.018);
  // Short flared splash shield over the little trailing wheel.
  rim(wine,low,[[.24,-.03],[.246,-.03],[.254,-.016],[.254,.016],[.246,.03],[.24,.03],[.249,.015],[.249,-.015]],24,pi*.28,pi*.994);
  for(const s of [-1,1]) {
    hoop(gold,low.clone().add(v(0,0,s*.027)),.248,.0028,24,5,pi*.28,pi*.994);
    rod(nickel,low.clone().add(v(0,0,s*.051)),at(low,.244,pi*.88,s*.028),.004);
    rod(brass,rearFork,at(low,.25,pi*.387,s*.019),.007);
  }

  // Cantilever seat spring, twin rear coils and a long riveted hide top.
  const anch=path.getPointAt(.18);
  rod(brass,anch,v(-.028,1.501),.016);
  const hide=[[-.242,1.573,.001,.001],[-.234,1.574,.068,.014],[-.196,1.571,.107,.023],
              [-.134,1.565,.104,.027],[-.074,1.554,.072,.025],[-.031,1.553,.041,.022],
              [.046,1.559,.033,.018],[.062,1.558,.001,.001]];
  leatherTop(saddle,hide);
  for(const s of [-1,1]) {
    tube(steel,[v(-.2,1.466,s*.061),v(-.035,1.482,s*.012),v(.049,1.549,s*.014)],.009);
    tube(nickel,[v(-.2,1.476,s*.061),v(-.04,1.491,s*.014),v(.034,1.546,s*.02)],.0045);
    coil(brass,v(-.19,1.47,s*.058),.027,.082,3,.0047);
    tube(seam,hide.map(([x,y,w])=>v(x,y-.004,s*w)),.0032,24,6);
    for(const i of [1,2,3,4,6]) {
      const [x,y,w]=hide[i];
      bead(gold,v(x,y+.004,s*w),.006,.006,.004,8);
    }
  }
  // Deep-drop moustache bars with turned wood grips; spoon brake pivots above the tyre.
  const bars=v(.164,1.649);
  rod(nickel,stem,bars,.02);
  axle(brass,bars,-.038,.038,.026);
  for(const s of [-1,1]) {
    const a=v(.143,1.567,s*.277),b=v(.005,1.54,s*.299);
    tube(nickel,[bars,v(.172,1.65,s*.122),v(.199,1.641,s*.219),v(.21,1.59,s*.264),a,b],.013,26,10);
    for(const j of [.25,.31,.34])axle(gold,v(.17,1.65),s*j*.36,s*(j+.023)*.36,.015);
    rod(wood,a,b,.018,.022);
    for (const f of [0,.086,.85,.94]) band(f===.086||f===.85?horn:gold,a,b,f,f+.064,.021+.004*f);
    bead(wood,b,.014,.023,.023);
  }
  tube(brass,[v(.204,1.613,.223),v(.17,1.585,.237),v(.121,1.523,.267),v(.055,1.498,.286)],.0055);
  axle(steel,v(.211,1.61),0,.247,.006);
  axle(brass,v(.211,1.61),.211,.255,.012);
  rod(steel,v(.171,1.607),v(.211,1.61),.013);
  tube(brass,[v(.211,1.61),v(.253,1.554),v(.293,1.443)],.0065);
  rod(nickel,v(.19,1.478),v(.292,1.427),.008);
  block(steel,v(.294,1.42),.081,.013,.041,.006,-.036);
  axle(gold,v(.291,1.431),-.027,.027,.009);
  return finish();
}
