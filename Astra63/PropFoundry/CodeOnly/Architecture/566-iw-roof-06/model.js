import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A 4 x 4 m flat roof bay. Centre at XZ (0,0), field surface y=0, +Z street.
// All four sides butt flush. The deck is 125 mm deep. Keep a 190 mm diameter
// chase free at (0.625, 0.5) for the rainwater outlet, ending at y=-0.252 m.
export const view=[.49,1.22,1];

export function createProp(){
  const roof=new THREE.Group();
  roof.name='Hot laid felt roof with copper flashed rainwater outlet';
  const V=(...v)=>new THREE.Vector3(...v), pi=Math.PI;
  let state=566;
  function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const batch=new Map(), cx=.625, cz=.5;
  function mat(name,color,metalness=.04,roughness=.74){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const field=[mat('Mineral faced tarred felt',0x586976),mat('Blue slate surfaced felt',0x617482),
    mat('Seasoned ash grey felt',0x657681),mat('Graphite roof felt',0x526675)],
    pitch=mat('Hot pitch fillets',0x292e37,.1,.45),
    seam=mat('Tarred lap tape',0x37444b,.14,.48),
    fillet=mat('Mastic weathered to grey',0x677983,.17,.45),
    fibre=mat('Compressed cork bedding',0x996439),
    wood=[mat('Rough sawn heart pine',0xa97043),mat('Dry pine',0xbd8550),mat('Tung oiled pine',0x95623f)],
    endgrain=mat('Pine end grain checks',0x68442f),
    copper=mat('Rolled copper flashing',0xbf7244,.59,.4),
    patina=mat('Verdigris and copper oxide',0x487c71,.48,.59),
    brass=mat('Milled brass fasteners',0xd69c4e,.69,.34),
    iron=mat('Dark cast iron',0x26343a,.58,.51),
    enamel=mat('Deep teal rust proof enamel',0x245958,.42,.43),
    edge=mat('Weathered teal raised edges',0x4a8378,.42,.4),
    water=mat('Settled rainwater film',0x405c6b,.42,.126),
    trace=mat('Rainwater meniscus',0x96b9c2,.33,.21);
  // Fine slate granules, longer fibres and broad mottling share the same grain.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'),n=512;
    c.width=c.height=n;
    const ctx=c.getContext('2d'), pixels=ctx.createImageData(n,n);
    let key=12388;
    const noise=()=>((key=Math.imul(1664525,key)+1013904223>>>0)/4294967296);
    for(let z=0;z<n;z++)for(let x=0;x<n;x++){
      const a=x*2*pi/n,b=z*2*pi/n,i=4*(z*n+x);
      const light=214+(noise()-.5)*46+6*Math.cos(a*3+b)+7*Math.sin(a+b*2)+6*Math.sin(b*13+Math.sin(a*3));
      pixels.data[i]=light+2;
      pixels.data[i+1]=light+1;
      pixels.data[i+2]=light;
      pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    for(let k=0;k<2400;k++){
      const x=n*noise(),z=n*noise(),w=noise()**4*16+1;
      ctx.fillStyle=k%3===0?'rgba(81,80,83,0.21)':'rgba(255,250,222,0.49)';
      ctx.fillRect(x,z,w,1+noise());
    }
    const map=new THREE.CanvasTexture(c);
    map.name='Ground slate grit and jute fibres';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    for(const m of field)m.map=map;
  }

  function add(m,g,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.attributes.uv||field.includes(m)){
      const p=g.attributes.position,uv=[],a=V(),b=V(),c=V(),normal=new THREE.Vector3();
      for(let i=0;i<p.count;i+=3){
        a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
        normal.crossVectors(b.sub(a),c.sub(a));
        const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);
        for(let j=i;j<i+3;j++){
          if(ay>=ax&&ay>=az)uv.push(p.getX(j)*.5,p.getZ(j)*.5);
          else if(ax>az)uv.push(p.getZ(j)*.5,p.getY(j)*.5);
          else uv.push(p.getX(j)*.5,p.getY(j)*.5);
        }
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g);
  }
  function block(m,x,y,z,w,h,d,r=0){
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function panel(m,points,bottom,height,hole=0){
    const contour=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
    if(hole){
      const path=new THREE.Path();
      path.absarc(cx,-cz,hole,0,2*pi,true);
      contour.holes.push(path);
    }
    const g=new THREE.ExtrudeGeometry(contour,{depth:height,bevelEnabled:false,curveSegments:24});
    add(m,g.rotateX(-pi/2),0,bottom,0);
  }
  function rect(x,z,w,d,bevel=0){
    const a=x-w/2,b=x+w/2,f=z+d/2,t=z-d/2;
    return bevel ? [[a+bevel,t],[b-bevel,t],[b,t+bevel],[b,f-bevel],[b-bevel,f],[a+bevel,f],[a,f-bevel],[a,t+bevel]]
      :[[a,t],[b,t],[b,f],[a,f]];
  }
  function ring(m,profile,n=48){
    add(m,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),cx,0,cz);
  }
  function stud(m,x,y,z,r,height,n=8){
    add(m,new THREE.CylinderGeometry(.91*r,r,height,n),x,y+height*.5,z);
  }
  function triangles(m,vertices){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    add(m,g);
  }
  // Open jointed backing reveals the thickness and separate waterproof courses.
  for(let i=0;i<16;i++){
    const x=-1.875+.25*i;
    if(i===10)panel(wood[1],rect(x,0,.247,3.999),-.125,.072,.096);
    else block(wood[(i*7+(i%2))%3],x,-.089,0,.248,.072,3.999,.0038);
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const u=x+(.5-rnd())*.175,y=-.062-.055*rnd();
        const v=u+s*(.021+rnd()*.083),z=2*s;
        const a=Math.min(x+.112,Math.max(x-.112,v));
        triangles(endgrain,[u,y,z,a,y-.002,z,u,y+.003,z]);
      }
      for(const z of [-1.8,1.8])stud(iron,x+s*.072,-.126,z,.009,.003,7);
    }
  }
  panel(pitch,rect(0,0,4,4),-.055,.011,.096);
  panel(fibre,rect(0,0,4,4),-.044,.021,.096);
  panel(pitch,rect(0,0,4,4),-.023,.015,.096);
  for(let j=0;j<4;j++){
    const z=j-1.5,x=[.513,-1.098,-.61,1.284][j];
    for(const [a,b] of [[-2,x],[x,2]]){
      const m=field[(j+(a===-2?1:0))%4];
      panel(m,rect((a+b)*.5,z,b-a,1),-.008,.008,(j===2&&a===x)?.097:0);
    }
  }

  // Rolled overlaps have a pressed return on one side and an irregular mastic
  // squeeze-out on the other. The exposed end laps are staggered by course.
  function lap(x,z,length,cross=false){
    const sections=Math.ceil(length*14),tar=[],roll=[],edge=[];
    const at=(s,t,y)=>cross?[x-t,y,z+s]:[x+s,y,z+t];
    let prev;
    for(let i=0;i<=sections;i++){
      const t=length*(i/sections-.5),level=cross?.0015:0;
      const strip=[[-.065-rnd()*.03,.0004],[-.054,.004],[-.04,.012],[-.027,.016],
        [.024,.011],[.039,.006],[.046+rnd()*.022,.0006]].map(([u,y])=>at(t,u,y+level));
      if(prev){
        for(let j=0;j<6;j++){
          const g=j===0||j===5?tar:j===2?edge:roll;
          g.push(...prev[j],...prev[j+1],...strip[j+1],...prev[j],...strip[j+1],...strip[j]);
        }
      }
      prev=strip;
    }
    triangles(pitch,tar);
    triangles(seam,roll);
    triangles(fillet,edge);
  }
  for(const z of [-1,0,1])lap(0,z,4);
  for(let j=0;j<4;j++)lap([.513,-1.098,-.61,1.284][j],j-1.5,.926,true);
  for(const z of [-1.976,1.976])block(seam,0,.001,z,4,.006,.048,.002);
  // A small old field repair, with a second pad of grit-faced cloth.
  panel(pitch,[[-.754,-.78],[-.171,-.699],[-.121,-.606],[-.174,-.296],[-.756,-.358],[-.816,-.421]],.0001,.004);
  panel(field[3],[[-.727,-.742],[-.201,-.671],[-.15,-.602],[-.201,-.331],[-.745,-.392],[-.782,-.425]],.004,.005);
  for(let i=0;i<10;i++){
    const t=rnd()*.41;
    block(pitch,-.673+t,.0047,-.729+t*.135,.017+.061*rnd(),.001,.006+rnd()*.008);
  }

  // Broad, shallow traces of rain make the fall towards the drain legible.
  function pool(x,z,rx,rz,phase){
    const points=[];
    for(let i=0;i<49;i++){
      const a=2*pi*i/48;
      const f=.9+.079*Math.sin(a*3+phase)+.053*Math.sin(a*5)+.04*Math.cos(11*a+phase);
      points.push([x+rx*f*Math.cos(a),.0013,z+rz*f*Math.sin(a)]);
    }
    const skin=[],line=[];
    for(let i=0;i<48;i++){
      const a=points[i],b=points[i+1];
      skin.push(x,.0013,z,...b,...a);
      if(i>=8&&i<14||i>=25&&i<30||i>36&&i<39){
        const shrink=p=>[x+(p[0]-x)*.963,p[1]+.0003,z+(p[2]-z)*.947];
        line.push(...a,...shrink(a),...shrink(b),...a,...shrink(b),...b);
      }
    }
    triangles(water,skin);
    triangles(trace,line);
    if(rx>.2){
      for(const t of [-.21,.22]){
        const h=.00162,u=x-t*rx,v=z+t*rz*2;
        triangles(trace,[u-rx*.239,h,v, u,h,v+.009, u+rx*.137,h,v+.002]);
      }
    }
  }
  pool(-.87,1.47,.661,.211,1);
  pool(-.274,1.603,.105,.045,3);
  pool(-1.419,1.661,.164,.061,2);
  pool(1.307,-.466,.392,.141,2);
  pool(1.595,-.645,.09,.047,1);
  pool(.821,-.389,.092,.027,1);
  pool(-1.429,-1.389,.289,.088,3);
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const x=cx+(.5-rnd())*.857,z=cz+.436*s;
      const a=x+s*.012,b=z+s*(.012+.054*rnd());
      triangles(seam,[x-.019*s,.001,z, a,.001,b, x+.014*s,.001,z]);
    }
  }

  // A continuous flashing is clamped between the drain throat and the shoe.
  panel(pitch,rect(cx,cz,.996,.866,.106),0,.009,.096);
  panel(patina,rect(cx,cz,.916,.805,.098),.007,.006,.096);
  panel(copper,rect(cx,cz,.868,.768,.092),.012,.006,.096);
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const x=cx+.327*s,z=cz+.277*f;
      stud(patina,x,.018,z,.03,.004,12);
      stud(brass,x,.022,z,.017,.008);
      const ux=cx+.304*s,uz=cz+.258*f;
      triangles(patina,[ux,.0185,uz,ux-s*.134,.0185,uz-f*.068,ux-s*.058,.0185,uz-f*.063,
        ux,.0185,uz,ux-s*.058,.0185,uz-f*.063,ux-s*.134,.0185,uz-f*.068]);
    }
    block(patina,cx+.401*s,.019,cz,.009,.005,.581,.002);
    block(patina,cx,.019,cz+.359*s,.671,.005,.01,.002);
  }
  ring(iron,[[.082,-.252],[.093,-.252],[.093,-.142],[.112,-.139],[.112,-.125],[.093,-.125],
    [.093,.016],[.298,.018],[.305,.028],[.304,.036],[.288,.044],[.188,.044],[.114,.007],[.082,-.028],[.082,-.252]]);
  ring(copper,[[.093,-.233],[.102,-.229],[.102,-.207],[.093,-.203]]);
  ring(enamel,[[.296,.04],[.296,.048],[.289,.057],[.18,.057],[.173,.044],[.189,.041]]);
  ring(edge,[[.29,.052],[.291,.059],[.286,.062],[.278,.061],[.275,.054]]);
  ring(brass,[[.227,.056],[.227,.064],[.217,.065],[.215,.056]]);
  for(let i=0;i<8;i++){
    const a=i*pi/4+.1,x=cx+.252*Math.cos(a),z=cz+.252*Math.sin(a);
    stud(iron,x,.056,z,.024,.005,12);
    stud(brass,x,.061,z,.017,.014,6);
  }
  // Removable cast dome keeps leaves and loose grit clear of the open outlet.
  for(let j=0;j<12;j++){
    const a=2*pi*j/12,points=[];
    for(const [r,y] of [[.203,.053],[.197,.113],[.162,.17],[.116,.198],[.042,.215]])
      points.push(V(cx+r*Math.cos(a),y,cz+r*Math.sin(a)));
    add(enamel,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),10,.016,7,false));
  }
  ring(edge,[[.193,.104],[.21,.109],[.212,.118],[.204,.127],[.18,.127],[.18,.109],[.193,.104]]);
  stud(iron,cx,.186,cz,.081,.035,24);
  stud(edge,cx,.214,cz,.078,.014,24);
  stud(brass,cx,.226,cz,.047,.026,6);
  for(const [m,geometries] of batch){
    const mesh=new THREE.Mesh(mergeGeometries(geometries),m);
    mesh.name=m.name;
    roof.add(mesh);
  }
  return roof;
}
