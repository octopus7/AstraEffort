import * as THREE from 'three';

// A single cast-iron gate standard. Hinge pins face +X. The two clevis
// centres are .612 and 1.735 metres above grade. Plinth centred at origin.
export const view=[.728,.322,1];
export function createProp(){
  const {orient,material,add,faces,box,turned,rod,finish}=workshop();
  const granite=material('Blue grey granite','#635e59');
  const stone=material('Dressed buff sandstone','#d3b387');
  const shaded=material('Sandstone undercut','#aa8764');
  const paint=material('Dark teal cast iron','#255052',.34,.45);
  const green=material('Weathered bottle enamel','#38716d',.31,.49);
  const trim=material('Rubbed green mouldings','#4e857c',.31,.42);
  const deep=material('Iron recesses','#18373c',.42,.55);
  const black=material('Blackened forged steel','#293539',.6,.42);
  const rust=material('Oxidised fastener seats','#885234',.48,.57);
  const brass=material('Aged golden bronze','#ba7d3c',.63,.39);
  const gold=material('Polished brass edges','#f2bb61',.68,.3);
  const steel=material('Worn steel pins','#839092',.72,.29);
  const sides=[-1,1],pi=Math.PI;
  function course(m,y,h,w,r=.009){box(m,0,y+h/2,0,w,h,w,r);}
  function frustum(m,y,h,width,top,bevel){
    const layer=(w,Y)=>{
      const a=w*.5,b=a-bevel;
      return [[-b,Y,-a],[b,Y,-a],[a,Y,-b],[a,Y,b],[b,Y,a],[-b,Y,a],[-a,Y,b],[-a,Y,-b]];
    };
    const L=layer(width,y),U=layer(top,y+h),p=[];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      p.push(...L[i],...U[i],...U[j],...L[i],...U[j],...L[j]);
      if(i>0&&j>0)p.push(...L[0],...L[i],...L[j],...U[0],...U[j],...U[i]);
    }
    faces(m,p);
  }
  const stud=(m,x,y,z,r,d,n=10)=>rod(m,[x,y,z],[x,y,z+d],r,n);
  const ring=(m,x,y,z,r,t,n=20)=>add(m,new THREE.TorusGeometry(r,t,6,n),x,y,z);
  function nut(x,y,z,r){
    stud(rust,x,y,z,r*1.39,.007);
    stud(brass,x,y,z+.007,r,.024,6);
    stud(black,x,y,z+.031,r*.57,.008,8);
  }
  // Stone plinth and a bolted foot for the main casting.
  course(granite,0,.123,.821,.018);
  course(shaded,.123,.034,.766,.007);
  course(stone,.157,.115,.779,.012);
  frustum(stone,.272,.042,.76,.67,.022);
  course(black,.314,.029,.735,.01);
  course(paint,.343,.054,.714,.012);
  frustum(green,.397,.091,.589,.538,.033);
  for(const x of sides)for(const z of sides){
    const a=x*.291,b=z*.291;
    rod(rust,[a,.397,b],[a,.409,b],.043,12);
    rod(brass,[a,.407,b],[a,.446,b],.032,6);
    rod(steel,[a,.446,b],[a,.457,b],.018,8);
  }
  course(deep,.488,.032,.554,.007);
  course(brass,.52,.018,.56,.004);
  course(paint,.537,.158,.555,.012);
  course(green,.695,.055,.59,.009);
  course(deep,.75,.034,.574,.005);
  frustum(paint,.779,1.196,.534,.528,.029);
  for(const x of sides)for(const z of sides){
    box(green,.237*x,1.376,.237*z,.085,1.216,.085,.014);
    box(trim,.254*x,1.376,.254*z,.059,1.211,.059,.011);
  }
  course(deep,1.97,.043,.576,.007);
  course(brass,2.013,.02,.593,.005);
  course(green,2.033,.061,.631,.008);
  course(paint,2.094,.225,.577,.009);
  course(deep,2.319,.036,.622,.007);
  frustum(green,2.355,.075,.62,.728,.041);
  course(paint,2.43,.062,.754,.012);
  course(brass,2.492,.021,.723,.005);
  course(deep,2.513,.03,.687,.007);
  frustum(paint,2.543,.117,.684,.368,.05);
  course(green,2.66,.046,.389,.011);
  // Arched fielded panels. The two narrower faces have shorter castings
  // to leave room for the through bolts of both hinge saddles.
  function panel(short){
    const y0=short?.859:.825, h=short?1.385:1.743,r=.161;
    box(deep,0,(h+y0)/2,.269,.338,h-y0,.022,.005);
    stud(deep,0,h,.26,.168,.02,24);
    box(paint,0,(h+y0)/2,.281,.276,h-y0-.036,.016,.004);
    stud(paint,0,h,.28,.138,.009,24);
    add(green,new THREE.TorusGeometry(r,.021,8,18,pi),0,h,.284);
    add(brass,new THREE.TorusGeometry(r-.024,.006,6,18,pi),0,h,.294);
    for(const s of sides){
      rod(green,[r*s,y0,.284],[r*s,h,.284],.021,8);
      rod(brass,[(r-.024)*s,y0+.021,.294],[(r-.024)*s,h,.294],.006,6);
    }
    box(green,0,y0,.284,.356,.043,.046,.008);
    box(brass,0,y0+.021,.294,.278,.014,.016,.003);
    for(let i=-2;i<=2;i++){
      const x=i*.051,lo=y0+.076+.021*Math.abs(i),hi=h+.081-.022*Math.abs(i);
      box(deep,x,(lo+hi)*.5,.293,.043,hi-lo,.022,.008);
      box(i?green:trim,x,(lo+hi)*.5,.308,.03,hi-lo-.035,.03,.008);
    }
  }
  // Cast flower on the frieze. Eight lobes relieve a shallow round recess.
  function rose(){
    const y=2.209;
    for(const s of sides){
      box(green,s*.19,y,.293,.143,.164,.029,.007);
      box(deep,s*.19,y,.308,.109,.131,.016,.007);
      box(brass,s*.19,y,.323,.056,.056,.02,.005,0,0,pi/4);
    }
    stud(deep,0,y,.287,.134,.034,24);
    ring(trim,0,y,.317,.126,.016,24);
    ring(brass,0,y,.329,.104,.009);
    for(let k=0;k<8;k++){
      const t=pi*k/4;
      const petal=new THREE.SphereGeometry(1,8,5).scale(.042,.021,.018);
      add(green,petal,.06*Math.cos(t),y+.06*Math.sin(t),.34,0,0,t);
    }
    stud(brass,0,y,.33,.042,.036,12);
    stud(gold,0,y,.366,.026,.013,8);
  }
  function saddle(y,right){
    box(black,0,y,.289,.358,.264,.054,.012);
    box(paint,0,y,.317,.321,.234,.031,.006);
    for(const s of sides)for(const j of sides)nut(.12*s,y+.075*j,.331,.018);
    if(!right){
      stud(deep,0,y,.326,.08,.03,12);
      stud(brass,0,y,.356,.061,.021,12);
      stud(black,0,y,.377,.046,.028,6);
      return;
    }
    for(const s of sides){
      box(paint,0,y+.096*s,.437,.133,.071,.241,.013);
      box(deep,0,y+.093*s,.429,.147,.031,.167,.006);
      const axis=.542;
      rod(paint,[0,y+.055*s,axis],[0,y+.136*s,axis],.088,14);
      rod(brass,[0,y+.053*s,axis],[0,y+.071*s,axis],.091,14);
      rod(black,[0,y+.129*s,axis],[0,y+.155*s,axis],.074,14);
      rod(brass,[0,y+.155*s,axis],[0,y+.18*s,axis],.054,8);
    }
    rod(steel,[0,y-.19,.542],[0,y+.19,.542],.034,14);
    rod(black,[-.075,y-.166,.542],[.075,y-.166,.542],.011,8);
  }
  for(let j=0;j<4;j++){
    orient(pi*.5*j);
    panel(j%2);
    rose();
    if(j%2){
      saddle(.612,j===1);
      saddle(1.735,j===1);
    }
    else{
      box(deep,0,.617,.283,.427,.104,.024,.005);
      box(green,0,.617,.296,.365,.058,.017,.006);
      for(const s of sides)nut(s*.192,.617,.299,.019);
    }
    for(let k=-2;k<=2;k++)box(trim,k*.122,2.397,.345,.064,.072,.043,.006);
  }
  orient(0);

  // A ribbed bronze acorn, with a separately cast cup on the pyramidal lid.
  turned(deep,0,2.694,0,[[.17,0],[.17,.031],[.097,.065],[.096,.113]],24);
  turned(brass,0,2.74,0,[[.116,0],[.124,.011],[.124,.039],[.098,.053]],24);
  turned(green,0,2.777,0,[[.093,0],[.135,.029],[.167,.073],[.184,.127],[.184,.153]],24);
  turned(deep,0,2.897,0,[[.184,0],[.195,.012],[.195,.033],[.176,.045]],24);
  turned(gold,0,2.924,0,[[.188,0],[.19,.01],[.188,.025],[.162,.027]],24);
  const acorn=new THREE.LatheGeometry([
    [.17,0],[.169,.069],[.154,.126],[.129,.176],[.094,.215],[.05,.244],[.022,.269],[.001,.29]
  ].map(([x,y])=>new THREE.Vector2(x,y)),60);
  const vert=acorn.attributes.position;
  for(let i=0;i<vert.count;i++){
    const x=vert.getX(i),z=vert.getZ(i);
    const mult=1-.046*Math.pow(.5-.5*Math.cos(12*Math.atan2(x,z)),2);
    vert.setXYZ(i,x*mult,vert.getY(i),z*mult);
  }
  acorn.computeVertexNormals();
  add(brass,acorn,0,2.94,0);
  return finish();
}

function workshop(){
  const root=new THREE.Group(), batches=new Map(), V=THREE.Vector3;
  function material(name,color,metalness=0,roughness=.81){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  let side=0;
  function orient(r){side=r;}
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(!g.attributes.normal) g.computeVertexNormals();
    if(rx) g.rotateX(rx);
    if(ry) g.rotateY(ry);
    if(rz) g.rotateZ(rz);
    g.translate(x,y,z);
    if(side) g.rotateY(side);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g);
  }
  function faces(m,pts,...transform){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    add(m,g,...transform);
  }
  // Four sloped arrises, with diagonal facets meeting at each corner.
  function box(m,x,y,z,w,h,d,r=0,...angles){
    if(!r) return add(m,new THREE.BoxGeometry(w,h,d),x,y,z,...angles);
    const a=w/2,b=h/2,c=d/2, e=Math.min(r,.9*a,.9*b,.9*c), u=a-e,v=b-e,t=c-e;
    const corners=[[-u,-t],[u,-t],[u,t],[-u,t]];
    const ring=[[-u,-c],[u,-c],[a,-t],[a,t],[u,c],[-u,c],[-a,t],[-a,-t]];
    const layer=(list,Y)=>list.map(([X,Z])=>[X,Y,Z]);
    const p=layer(corners,-b),q=layer(corners,b),l=layer(ring,-v),k=layer(ring,v),pts=[];
    const quad=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
    quad(...p);quad(q[3],q[2],q[1],q[0]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(l[i],k[i],k[j],l[j]);
      const s=i>>1,n=(s+1)%4;
      if(i%2===0){quad(p[s],l[i],l[j],p[n]);quad(k[i],q[s],q[n],k[j]);}
      else pts.push(...p[n],...l[i],...l[j],...k[i],...q[n],...k[j]);
    }
    faces(m,pts,x,y,z,...angles);
  }
  function turned(m,x,y,z,profile,sides=12,rx=0,rz=0) {
    add(m,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),sides),x,y,z,rx,0,rz);
  }
  function rod(m,p,q,r,sides=10){
    const a=new V(...p),b=new V(...q),dir=b.clone().sub(a),mid=a.lerp(b,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    add(m,g,...mid.toArray());
  }
  function finish(){
    for(const [m,parts] of batches){
      const geo=new THREE.BufferGeometry();
      for(const channel of ['position','normal']){
        const array=new Float32Array(parts.reduce((n,g)=>n+g.attributes.position.count*3,0));
        let offset=0;
        for(const g of parts){array.set(g.attributes[channel].array,offset);offset+=g.attributes[channel].array.length;}
        geo.setAttribute(channel,new THREE.BufferAttribute(array,3));
      }
      const obj=new THREE.Mesh(geo,m);obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  return {orient,material,add,faces,box,turned,rod,finish};
}
