import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.74,.39,1];

export function createProp(){
  const prop = new THREE.Group(), batches = new Map();
  const paint = (name, color, metalness=.44, roughness=.54) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const yAxis = vec(0,1,0), xAxis = vec(1,0,0);
  const align = (axis,direction) => new THREE.Quaternion().setFromUnitVectors(axis,direction);
  function part(mat,g,x,y,z,q) {
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if (!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function finish(){
    for(const [mat,shapes] of batches){
      const mesh = new THREE.Mesh(mergeGeometries(shapes).translate(0,0,.02141),mat);
      mesh.name = mat.name;
      prop.add(mesh);
    }
    return prop;
  }
  // Flat rolled faces, narrow chamfers and clipped corners. Each bevel uses 44 triangles.
  function block(w,h,d,b){
    if(!b) return new THREE.BoxGeometry(w,h,d);
    const dims=[w/2,h/2,d/2], points=[], uv=[];
    b=Math.min(b, ...dims.map(t=>t*.95));
    const corner=(f,s)=>vec(...dims.map((a,i)=>s[i]*(a-(i===f?0:b))));
    const signs=[-1,1];
    function face(a,c,e,f){
      const n=c.clone().sub(a).cross(e.clone().sub(a));
      const verts=f?[a,c,e,a,e,f]:[a,c,e];
      if(n.dot(a)<0) verts.reverse();
      for(const v of verts){
        points.push(v.x,v.y,v.z);
        const u=Math.abs(n.x),v2=Math.abs(n.y),w=Math.abs(n.z);
        if(u>v2 && u>w) uv.push(v.z,v.y);
        else if(v2>w) uv.push(v.x,v.z);
        else uv.push(v.x,v.y);
      }
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const s of signs){
        const p=(u,v)=>{const t=[]; t[i]=s; t[j]=u; t[k]=v; return corner(i,t)};
        face(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
        for(const t of signs){
          const l=[s,t,-1],r=[s,t,1]; l[i]=r[i]=s; l[j]=r[j]=t; l[k]=-1; r[k]=1;
          face(corner(i,l),corner(j,l),corner(j,r),corner(i,r));
        }
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const s=[x,y,z];
      face(corner(0,s),corner(1,s),corner(2,s));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  const box=(m,x,y,z,w,h,d,b=0)=>part(m,block(w,h,d,b),x,y,z);
  function beam(m,a,b,h,d,ch=0){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,block(v.length(),h,d,ch),p.x,p.y,p.z,align(xAxis,v.normalize()));
  }
  function rod(m,a,b,r,n=12,r2=r){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,new THREE.CylinderGeometry(r2,r,v.length(),n),p.x,p.y,p.z,align(yAxis,v.normalize()));
  }
  function stud(m,x,y,z,r,s=1){
    const g=new THREE.SphereGeometry(r,8,2,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.63,1).rotateX(Math.PI*s/2);
    part(m,g,x,y,z);
  }

  // 4 m railway-bridge parapet, flush at +/-2 m. Fix shoes to the deck at
  // y=0, put +Z outboard. The running head of the rail is 1.10 m above deck.
  const steel=paint('Prussian blue riveted iron',0x354e60,.51,.54);
  const lap=paint('Satin blue edge coat',0x557387,.44,.53);
  const deep=paint('Gunmetal joint recesses',0x243a45,.58,.56);
  const oxide=paint('Coral lead lattice straps',0xb14f32,.44,.59);
  const darkLead=paint('Weathered red splice plates',0x813c30,.47,.59);
  const heel=paint('Polished rail steel',0xa8b5b4,.68,.35);
  const cream=paint('Ivory rail paint',0xe4cca0,.26,.52);
  const bronze=paint('Bronze lock nuts',0xc8904e,.67,.4);
  const rust=paint('Chain of iron oxide stains',0x865039,.27,.75);
  const z=-.105, sides=[-1,1], pitch=1.256;
  // Actual rail cross section: flared base, filleted web and crowned head.
  function profiled(m,x0,x1,points,depth=z){
    const shape=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(-u,v)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:x1-x0,bevelEnabled:false});
    part(m,g.rotateY(Math.PI/2),x0,0,depth);
  }
  profiled(steel,-2,2,[
    [-.071,.971],[-.071,.983],[-.027,.992],[-.013,1.004],
    [-.013,1.038],[-.021,1.047],[-.042,1.052],[-.042,1.063],
    [.042,1.063],[.042,1.052],[.021,1.047],[.013,1.038],
    [.013,1.004],[.027,.992],[.071,.983],[.071,.971]
  ]);
  profiled(cream,-2,2,[[-.047,1.056],[-.047,1.086],[-.039,1.094],
    [0,1.096],[.039,1.094],[.047,1.086],[.047,1.056]]);
  profiled(heel,-2,2,[[-.041,1.091],[-.037,1.097],[-.026,1.1],
    [.026,1.1],[.037,1.097],[.041,1.091]]);
  // C-section bottom keeper and intermediate channel.
  box(steel,0,.141,z,4,.145,.039,.004);
  box(deep,0,.08,z,4,.022,.104,.003);
  box(lap,0,.208,z,4,.021,.094,.003);
  box(steel,0,.675,z,4,.073,.04,.004);
  for(const y of [.64,.709]) box(lap,0,y,z,4,.014,.074,.003);
  for(const side of sides) {
    box(cream,0,.186,z+.02*side,4,.009,.003);
    box(deep,0,.103,z+.02*side,4,.012,.003);
  }
  for(let i=0;i<4;i++){
    const x=pitch*(i-1.5);
    // Outboard feet have a lightening hole in a rolled, triangular gusset.
    box(deep,x,.019,0,.23,.038,.42,.006);
    box(lap,x,.048,0,.198,.022,.391,.004);
    box(steel,x,.505,z,.113,.905,.117,.009);
    box(lap,x,.533,z-.066,.152,.856,.02,.004);
    box(lap,x,.361,z+.057,.143,.592,.021,.003);
    box(lap,x,.825,z+.065,.145,.225,.019,.004);
    for(const t of sides){
      for(const p of [-.162,.148]){
        const dx=t*.074;
        rod(deep,[x+dx,.058,p],[x+dx,.065,p],.021,10);
        rod(bronze,[x+dx,.064,p],[x+dx,.086,p],.016,6);
        rod(heel,[x+dx,.085,p],[x+dx,.091,p],.01,8);
      }
    }
    const shape=new THREE.Shape([[.06,.058],[-.183,.058],[-.183,.102],
      [.034,.593],[.06,.593]].map(a=>new THREE.Vector2(...a)));
    shape.closePath();
    for(const [r,y,off] of [[.055,.187,.046],[.031,.342,.008]]){
      const hole=new THREE.Path();
      hole.absarc(-off,y,r,0,2*Math.PI,true);
      shape.holes.push(hole);
    }
    const plate=new THREE.ExtrudeGeometry(shape,{depth:.036,curveSegments:9,
      bevelEnabled:true,bevelThickness:.003,bevelSize:.002,bevelSegments:1});
    part(steel,plate.rotateY(Math.PI/2),x-.018,0,0);
    const angle=Math.atan2(.217,.491);
    const rake=new THREE.Quaternion().setFromAxisAngle(xAxis,-angle);
    part(lap,block(.090,.548,.027,.005),x,.348,.0745,rake);
    part(steel,block(.066,.464,.008,.002),x,.342,.094,rake);
    for(const f of [.12,.87]){
      const y=.102+.491*f, zz=.183-.217*f+.02;
      stud(bronze,x,y,zz,.013);
    }
    // Forged collars clamp the rails against the upright channels.
    for(const s of sides){
      const p=z+s*.08;
      box(darkLead,x,.674,p,.182,.146,.035,.01);
      box(oxide,x,.674,p+s*.021,.146,.104,.012,.005);
      rod(deep,[x,.674,p+s*.025],[x,.674,p+s*.04],.045,12);
      rod(bronze,[x,.674,p+s*.039],[x,.674,p+s*.059],.032,6);
      stud(heel,x,.674,p+s*.059,.014,s);
      for(const t of sides){
        stud(heel,x+t*.055,.674,p+s*.027,.011,s);
        stud(heel,x+t*.047,.875,z+s*.075,.011,s);
        stud(heel,x+t*.047,.793,z+s*.075,.011,s);
      }
      box(deep,x,.944,z+s*.062,.201,.058,.044,.006);
      box(lap,x,.989,z+s*.041,.162,.033,.073,.005);
      box(lap,x,1.012,z+s*.024,.162,.061,.027,.005);
      for(const t of sides){
        stud(bronze,x+t*.044,1.02,z+s*.037,.014,s);
        stud(heel,x+t*.059,.944,z+s*.084,.012,s);
      }
      if(s===-1){
        box(steel,x,.159,p,.144,.184,.023,.005);
        for(const y of [.113,.191])for(const t of sides)
          stud(bronze,x+t*.044,y,p-.012,.012,-1);
      }
    }
    box(steel,x,.921,z,.194,.046,.196,.008);
    box(lap,x,.965,z,.207,.022,.201,.004);
    if(i===3) continue;
    // Pairs of lapped flat bars create repeated triangular shear panels.
    for(let j=0;j<5;j++) {
      const u=x+.072+(pitch-.144)*j/4, high=j%2===1;
      const h=high?.668:.189;
      if(j<4){
        const v=x+.072+(pitch-.144)*(j+1)/4;
        beam(oxide,[u,h,z],[v,high?.189:.668,z],.062,.022,.004);
        beam(darkLead,[u,h,z-.013],[v,high?.189:.668,z-.013],.029,.011,.002);
      }
      if(j===0||j===4) {
        for(const side of sides){
          const xo=u+(j===0?.031:-.031);
          box(darkLead,xo,.206,z+side*.041,.071,.078,.016,.005);
          stud(bronze,xo,.205,z+side*.049,.014,side);
        }
        continue;
      }
      for(const side of sides){
        const q=z+side*.033;
        box(darkLead,u,high?.631:.224,q,.084,.109,.018,.005);
        box(oxide,u,high?.631:.224,q+side*.011,.058,.097,.012,.004);
        for(const dy of [-.025,.025])stud(bronze,u,(high?.631:.224)+dy,q+.017*side,.011,side);
      }
    }
    for(const s of sides){
      for(let j=0;j<6;j++){
        const u=x+.155+j*.189;
        stud(heel,u,.134,z+s*.02,.012,s);
        if(j%3===i%3)box(rust,u,.117,z+s*.0203,.004,.024,.002);
      }
      for(let j=0;j<3;j++){
        const u=x+.181+.369*j;
        box(rust,u,1.059,z+s*.0473,.024+.012*(i+j),.005,.001);
      }
    }
  }
  return finish();
}
