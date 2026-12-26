import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.92, .54, 1];

export function createProp() {
  const v = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const tau = Math.PI*2;
  const group = (parent,name) => {
    const g = new T.Group();
    g.name = name;
    if(parent) parent.add(g);
    return g;
  };
  const root = group(null,'Concertina wire • 3.6 m repeat');
  const finish = (name,color,metalness=.38,roughness=.56) =>
    new T.MeshStandardMaterial({name,color,metalness,roughness});
  const core = finish('Drawn steel',0x596974,.72,.38);
  const edge = finish('Sheared zinc',0x9baaad,.65,.34);
  const worn = finish('Weathered zinc',0x78867f,.64,.43);
  const iron = finish('Rolled blue iron',0x344046,.64,.5);
  const oxide = finish('Oxidized fasteners',0x9f6841,.51,.58);
  const cap = finish('Dark phosphate',0x222d30,.52,.62);
  const olive = finish('Field enamel',0x627155);
  const rim = finish('Faded enamel',0x919471);
  const recess = finish('Olive shadow',0x3f4a3d);
  const signal = finish('Signal vermilion',0xcf5031,.18,.51);
  const reflector = finish('Ivory reflector',0xeee0b8,.21,.42);
  const amber = finish('Hazard yellow',0xf4af2b,.14,.42);
  const ink = finish('Enamel charcoal',0x202629,.16,.49);
  const batches = new Map();
  function put(parent,material,geometry,pos=v(),rotation) {
    if(rotation) geometry.applyQuaternion(rotation);
    geometry.translate(pos.x,pos.y,pos.z);
    if(!batches.has(parent)) batches.set(parent,new Map());
    const parts = batches.get(parent);
    if(!parts.has(material)) parts.set(material,[]);
    parts.get(material).push(geometry.index ? geometry.toNonIndexed() : geometry);
  }
  const axes = (x,y) => new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(x,y,v().crossVectors(x,y)));
  const aroundX = new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2);
  const bevelRect = (w,h,r) => {
    const a=w/2, b=h/2;
    return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]];
  };
  function press(outline,depth,bevel=0) {
    const shape = new T.Shape(outline.map(([x,y]) => new T.Vector2(x,y)));
    return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:1}).translate(0,0,-depth/2);
  }
  function plate(part,mat,x,y,z,w,h,d,r=.006) {
    put(part,mat,press(bevelRect(w,h,r),d),v(x,y,z));
  }
  const stud = (part,mat,x,y,z,r,d,n=8) => {
    put(part,mat,new T.CylinderGeometry(r,r,d,n,1).rotateX(Math.PI/2),v(x,y,z));
  };

  // Adjacent turns meet on alternating sides. Both cut faces have the same
  // ellipse in the tile plane, so the strand continues into the next module.
  const turns=10, pitch=.36, radius=.515, cy=.538, gauge=.014;
  const coil=group(root,'Scalloped concertina');
  function frame(u) {
    const th=tau*u, phase=1.5*th;
    const radial=v(0,Math.cos(th),Math.sin(th));
    const p=v((u-turns/2)*pitch+.158*Math.sin(phase),cy,0).addScaledVector(radial,radius);
    const tangent=v(pitch+.158*1.5*tau*Math.cos(phase),-tau*radius*radial.z,tau*radius*radial.y).normalize();
    return {p,radial,tangent,side:v().crossVectors(tangent,radial)};
  }
  const rings=turns*72, sides=8, points=[], norms=[], uv=[], faces=[];
  for(let i=0;i<=rings;i++) {
    const {p,radial,tangent,side}=frame(turns*i/rings);
    for(let j=0;j<=sides;j++) {
      const a=tau*j/sides;
      const normal=radial.clone().multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a));
      const q=p.clone().addScaledVector(normal,gauge);
      if(i===0 || i===rings) q.addScaledVector(tangent,(p.x-q.x)/tangent.x);
      points.push(...q.toArray());
      norms.push(...normal.toArray());
      uv.push(i/rings,j/sides);
      if(i<rings && j<sides) {
        const k=i*(sides+1)+j, m=k+sides+1;
        faces.push(k,k+1,m, m,k+1,m+1);
      }
    }
  }
  const strand=new T.BufferGeometry();
  strand.setAttribute('position',new T.Float32BufferAttribute(points,3));
  strand.setAttribute('normal',new T.Float32BufferAttribute(norms,3));
  strand.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  strand.setIndex(faces);
  put(coil,core,strand);
  for(const s of [-1,1]) {
    const cut = new T.CircleGeometry(gauge,8).scale(1/frame(0).tangent.x,1,1);
    cut.rotateY(s*Math.PI/2);
    put(coil,worn,cut,v(s*(pitch*turns/2-.0002),cy+radius,0));
  }

  const locks = group(root,'Folded joint clips');
  for(let i=0;i<14;i++) {
    const u=1/6+2*i/3;
    const {p,radial}=frame(u);
    p.x=(u+.5-turns/2)*pitch;
    const rot=axes(v(1,0,0),radial);
    put(locks,iron,press(bevelRect(.077,.038,.008),.062,.002),p,rot);
    put(locks,i%5===2?oxide:worn,press(bevelRect(.084,.045,.009),.025),p,rot);
  }

  const blades=group(root,'Alternating razor tabs');
  const barb=[[-.044,.009],[-.021,.016],[-.061,.064],[-.009,.047],[.015,.021],[.044,.009],
              [.044,-.009],[.021,-.016],[.061,-.064],[.009,-.047],[-.015,-.021],[-.044,-.009]];
  for(let n=0;n<turns;n++) {
    for(let k=0;k<12;k++) {
      // Leave the ground contact and folded joints clear.
      if(k===5 || k===6) continue;
      const cutClearance = n===0 && k===0 ? .006 : n===turns-1 && k===11 ? -.006 : 0;
      const u=n+(k+.5+.045*Math.sin(1.7*n+k))/12+cutClearance;
      const {p,radial,tangent}=frame(u);
      const bank=((n+k)%2?-.62:.78)+.17*Math.cos(2*n+k);
      radial.applyAxisAngle(tangent,bank);
      if((n+k)%3===1) radial.negate();
      put(blades,(13*n+k)%7===1?worn:edge,press(barb,.007),p,axes(tangent,radial));
      const collar = new T.CylinderGeometry(.017,.017,.042,8);
      put(blades,(n+2*k)%11===3?oxide:iron,collar,p,axes(radial,tangent));
    }
  }

  function stake(u,h,front,marked,index) {
    const g=group(root,marked?'Warning post':(front?'End post':'Rear picket '+index));
    g.position.set(frame(u).p.x,0,(front?1:-1)*.585);
    if(!front) g.rotation.y=Math.PI;
    function band(mat,y,w,d,height,r=.011) {
      put(g,mat,press(bevelRect(w,d,r),height),v(0,y,0),aroundX);
    }
    band(olive,h/2,.100,.084,h);
    band(recess,.082,.109,.093,.164);
    band(iron,.042,.115,.098,.084);
    band(oxide,.088,.113,.095,.010);
    band(cap,h-.051,.112,.093,.105);
    band(iron,h-.009,.125,.103,.026);
    band(worn,h+.005,.112,.088,.006);
    band(signal,h-.083,.116,.096,.058);
    band(reflector,h-.126,.108,.090,.019);
    band(recess,h-.149,.105,.088,.013);
    const top=h-.182;
    for(const [low,high] of [[.176,.455],[.625,top]]) {
      if(high-low<.052) continue;
      plate(g,recess,0,(low+high)*.5,.042,.047,high-low,.004,.011);
      plate(g,rim,.020,(low+high)*.5,.045,.004,high-low-.024,.002,.001);
      for(let y=low+.043;y<high-.019;y+=.092) {
        plate(g,cap,0,y,.045,.020,.031,.003,.005);
      }
    }
    // Folded strap around the upright with a short return at the cable.
    band(iron,cy,.118,.108,.112);
    plate(g,cap,0,cy,-.073,.116,.064,.055,.008);
    plate(g,worn,0,cy,-.101,.114,.028,.014,.005);
    plate(g,worn,0,cy,.055,.082,.085,.008,.014);
    stud(g,cap,0,cy,.063,.028,.009,10);
    stud(g,edge,0,cy,.075,.021,.018,6);
    stud(g,iron,0,cy,.085,.008,.004,6);
    for(const sign of [-1,1]) {
      plate(g,rim,sign*.034,.328,.042,.005,.20,.002,.002);
      stud(g,iron,sign*.025,.121,.049,.012,.011,6);
    }
    for(let j=0;j<4;j++) {
      const y=.215+.082*j+.008*index;
      const x=j%2?.033:-.032;
      put(g,j%3===2?oxide:rim,press([[-.006,-.019],[.003,-.002],[.006,.017],[-.004,.009]],.0025),v(x,y,.043));
    }
    return g;
  }
  stake(1.25,1.14,true,false,0);
  stake(3.75,.870,false,false,1);
  const post=stake(6.25,1.18,true,true,2);
  stake(8.75,.934,false,false,3);

  const marker=group(post,'Enamel caution triangle');
  marker.position.set(0,.925,.085);
  const triangle = s => [[-.303,-.174],[-.318,-.159],[-.318,-.135],[-.023,.367],
    [0,.379],[.023,.367],[.318,-.135],[.318,-.159],[.303,-.174]].map(([x,y])=>[s*x,s*y]);
  for(const y of [-.105,.156]) {
    plate(marker,iron,0,y,-.028,.143,.058,.041,.009);
    stud(marker,worn,0,y,-.136,.019,.022,6);
  }
  put(marker,iron,press(triangle(1),.020,.005));
  put(marker,worn,press(triangle(.987),.005),v(0,0,-.017));
  put(marker,amber,press(triangle(.985),.006),v(0,0,.016));
  put(marker,ink,press(triangle(.901),.003),v(0,0,.020));
  put(marker,amber,press(triangle(.740),.003),v(0,0,.023));
  put(marker,ink,press([[-.019,-.008],[-.039,.147],[-.029,.163],[.029,.163],[.039,.147],[.019,-.008]],.004),v(0,0,.026));
  stud(marker,ink,0,-.060,.027,.030,.005,10);
  for(const [x,y] of [[-.260,-.124],[.260,-.124],[0,.30]]) {
    stud(marker,iron,x,y,.023,.014,.008);
    stud(marker,edge,x,y,.029,.009,.008,6);
    stud(marker,iron,x,y,-.023,.012,.009,6);
  }
  for(const [x,y] of [[-.133,-.148],[.146,-.038],[.215,.004],[-.118,.133],[-.193,-.086]]) {
    put(marker,worn,press([[-.015,.004],[-.008,-.003],[.019,-.009],[.005,-.002]],.008),v(x,y,.022));
  }
  // Batch small repeated details while keeping the named assemblies editable.
  for(const [assembly,parts] of batches) {
    for(const [material,geometries] of parts) {
      const mesh=new T.Mesh(mergeGeometries(geometries),material);
      mesh.name=assembly.name+' • '+material.name;
      assembly.add(mesh);
    }
  }
  return root;
}
