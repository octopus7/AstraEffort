import * as THREE from 'three';

// Cast rainwater shoe. Align the riser about X=Z=0 on a .120 m OD pipe.
// The rolled lip just touches grade. Discharge points forward (+Z), 18° down.
// Mounting ears bed against the building at Z=-.095 m.
export const view=[.78,.55,1];
const V=THREE.Vector3;
export function createProp(){
  const {add,cap,finish}=buildPart('Cast iron rainwater shoe');
  const mat=(name,color,metalness,roughness,vertexColors=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const enamel=mat('Stippled sea green enamel','#36716c',.4,.43,true);
  const green=mat('Bottle green cast fittings','#255052',.45,.44);
  const relief=mat('Rubbed paint on raised seams','#51867a',.39,.46);
  const cavity=mat('Mineral stained pipe bore','#213737',.21,.71);
  const throat=mat('Shadowed wet iron','#14282b',.26,.57);
  const lip=mat('Worn copper lip','#c28448',.64,.39);
  const brass=mat('Burnished brass bolt heads','#e7b567',.73,.33);
  const dark=mat('Blackened iron fixing strap','#243c40',.59,.51);
  const oxide=mat('Russet paint loss at joints','#8d5135',.45,.59);
  const R=.135,A=Math.PI*.4,B=R*A,E=B+.154;
  const Y=R*Math.sin(A)+.15*Math.cos(A)+.0727*Math.sin(A);
  const pt=(s,r,a)=>{
    const t=THREE.MathUtils.clamp(s/R,0,A), tail=Math.max(0,s-B), proj=r*Math.cos(a);
    const y=Y+Math.max(0,-s)-(R-proj)*Math.sin(t)-tail*Math.cos(A);
    const z=R-(R-proj)*Math.cos(t)+tail*Math.sin(A);
    return [r*Math.sin(a),y,z];
  };
  // Sweep a rolled section around the centreline. The profiles include
  // both seating surfaces and a smaller bore below the pipe stop.
  function shell(m,profile){
    const n=48,positions=[],uv=[],colors=[],indices=[],dist=[0];
    for(let i=1;i<profile.length;i++)dist[i]=dist[i-1]+Math.hypot(profile[i][0]-profile[i-1][0],profile[i][1]-profile[i-1][1]);
    for(let i=0;i<profile.length;i++){
      const [s,r]=profile[i];
      for(let k=0;k<=n;k++){
        const u=k/n, a=(u-.5)*Math.PI*2;
        positions.push(...pt(s,r,a));uv.push(u,dist[i]/dist[dist.length-1]);
        if(m.vertexColors){
          const runoff=Math.pow(.5+.5*Math.sin(11*a+s*3+Math.cos(a*4)),5);
          const patina=.9+.067*Math.cos(a*3-2*s)+.08*Math.sin(49*s+3*a)+.038*Math.sin(119*s-17*a);
          const toe=Math.max(0,(s-B)/.154);
          colors.push(patina+.04*runoff+.065*toe,patina+.12*runoff-.05*toe,patina+.11*runoff-.062*toe);
        }
        if(k<n && i<profile.length-1){
          const l=i*(n+1)+k,b=l+n+1;
          indices.push(l,b,b+1,l,b+1,l+1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(let i=0;i<profile.length;i++){
      const l=i*(n+1),h=l+n,v=new V().fromBufferAttribute(normals,l);
      v.add(new V().fromBufferAttribute(normals,h)).normalize();
      for(const j of [l,h])normals.setXYZ(j,v.x,v.y,v.z);
    }
    add(m,g);
  }
  shell(lip,[[-.16,.061],[-.16,.074],[-.159,.076],[-.157,.0775]]);
  shell(green,[[-.157,.0775],[-.155,.078],[-.147,.078],[-.144,.075],[-.143,.072]]);
  shell(enamel,[[-.143,.072],[-.132,.071],[-.113,.0705],[-.095,.07],[-.091,.072]]);
  shell(lip,[[-.091,.072],[-.09,.073],[-.085,.073],[-.083,.071]]);
  shell(green,[[-.083,.071],[-.079,.07],[-.07,.061],[-.064,.06]]);
  const bend=Array.from({length:22},(_,i)=>B*i/21);
  shell(enamel,[[-.064,.06],[-.042,.06],[-.009,.06],...bend.map(s=>[s,.06]),
    ...[.025,.05,.075,.101,.117].map(t=>[B+t,.06])]);
  shell(green,[[E-.037,.06],[E-.033,.061],[E-.03,.064],[E-.027,.065],[E-.019,.065],
    [E-.017,.07],[E-.014,.073],[E-.007,.073]]);
  shell(lip,[[E-.007,.073],[E-.004,.0727],[E-.001,.07],[E,.067],[E,.058],[E-.002,.055]]);
  shell(cavity,[[E-.002,.055],[E-.016,.052],[E-.028,.052],[B+.088,.052],[B,.052]]);
  shell(throat,[...bend.slice().reverse().map(s=>[s,.052]),[-.09,.052]]);
  shell(cavity,[[-.09,.052],[-.093,.054],[-.093,.061],[-.16,.061]]);
  // Molded stop bead and the double rib along the casting parting lines.
  shell(oxide,[[E-.043,.0595],[E-.041,.0615],[E-.037,.0615],[E-.035,.0598]]);
  for(const sign of [-1,1]){
    for(const a of [Math.PI*.5,Math.PI*.5+.122]){
      const path=[-.018,...bend,B+.104,B+.109].map(s=>new V(...pt(s,.0598,sign*a)));
      path.push(new V(...pt(B+.112,.056,sign*a)));
      const curve=new THREE.CatmullRomCurve3(path);
      const high=a===Math.PI*.5;
      add(high?green:relief,new THREE.TubeGeometry(curve,28,high?.0035:.00165,7,false));
    }
  }
  // Two swept wall lugs, beveled at the outer corners. Each stud seats on
  // a bronze washer, backed by a tapered reinforcing gusset.
  const sy=Y+.034;
  shell(dark,[[-.059,.0595],[-.056,.065],[-.052,.0665],[-.016,.0665],[-.012,.065],[-.011,.059]]);
  shell(green,[[-.053,.066],[-.051,.069],[-.017,.069],[-.015,.066]]);
  function plate(m,p,z,h,b){
    const shape=new THREE.Shape(p.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});
    const u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.24,u.getY(i)/.24);
    add(m,g,0,sy,z);
  }
  for(const f of [-1,1]){
    const edge=[[.012,.027],[.062,.03],[.098,.037],[.119,.034],[.13,.024],[.13,-.024],
      [.119,-.034],[.098,-.037],[.062,-.03],[.012,-.027]];
    plate(green,edge.map(([x,y])=>[x*f,y]),-.092,.015,.003);
    const gusset=new THREE.Shape([new THREE.Vector2(.019*f,-.082),new THREE.Vector2(.077*f,-.082),
      new THREE.Vector2(.064*f,.006),new THREE.Vector2(.041*f,.012)]);
    const g=new THREE.ExtrudeGeometry(gusset,{depth:.031,bevelThickness:.002,bevelSize:.002,bevelSegments:1});
    g.rotateX(Math.PI*.5);
    add(green,g,0,sy+.0155,0);
    const x=.103*f;
    cap(oxide,[x,sy,-.076],[x,sy,-.071],.021,20);
    cap(dark,[x,sy,-.071],[x,sy,-.063],.019,20);
    cap(brass,[x,sy,-.063],[x,sy,-.05],.014,6);
    cap(lip,[x,sy,-.05],[x,sy,-.048],.014,6,.0115);
    cap(dark,[x,sy,-.048],[x,sy,-.044],.0077,12);
  }
  // Inspection boss on the strap, keyed into the centre of the band.
  cap(dark,[0,sy,.061],[0,sy,.074],.021,16);
  cap(lip,[0,sy,.074],[0,sy,.077],.018,16,.0165);
  cap(brass,[0,sy,.077],[0,sy,.082],.011,6);
  return finish();
}

// Bake transforms within each rigid part. Keep each primitive's own UVs and
// weld draw calls by finish without assigning an array of materials.
function buildPart(name){
  const root=new THREE.Group(), parts=new Map();
  root.name=name;
  function add(material,geometry,x=0,y=0,z=0,quaternion){
    if(!geometry.attributes.normal)geometry.computeVertexNormals();
    if(quaternion)geometry.applyQuaternion(quaternion);
    geometry.translate(x,y,z);
    const g=geometry.index ? geometry.toNonIndexed() : geometry;
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(g);
  }
  function cap(m,p,q,r,n=12,rEnd=r){
    const a=new V(...p), b=new V(...q), d=b.clone().sub(a), c=a.lerp(b,.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize());
    add(m,new THREE.CylinderGeometry(rEnd,r,d.length(),n),c.x,c.y,c.z,rot);
  }
  function finish(){
    for(const [m,all] of parts){
      const geometry=new THREE.BufferGeometry();
      for(const channel of (m.vertexColors?['position','normal','uv','color']:['position','normal','uv'])){
        const size=channel==='uv'?2:3;
        const count=all.reduce((n,g)=>n+g.attributes.position.count,0);
        const array=new Float32Array(count*size);
        let offset=0;
        for(const g of all){
          const a=g.attributes[channel].array;
          array.set(a,offset);
          offset+=a.length;
        }
        geometry.setAttribute(channel,new THREE.BufferAttribute(array,size));
      }
      const mesh=new THREE.Mesh(geometry,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,add,cap,finish};
}
