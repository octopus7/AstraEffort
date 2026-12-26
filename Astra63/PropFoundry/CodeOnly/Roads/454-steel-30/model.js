import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.72,.49,1];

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
      const mesh = new THREE.Mesh(mergeGeometries(shapes),mat);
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

  // Pipeline crossing. Stair toes are at X +/-2.0 m, the steel treads span
  // 1.50 m, the landing is at 1.33 m and the rail at 2.43 m. The short
  // integral spool crosses along Z with socket faces at Z +/-1.0 m, matching
  // the 400 mm OD / 620 mm flange standard at a centre height of 0.80 m.
  const body=paint('Blue green mill steel',0x235659,.45,.5);
  const edges=paint('Worn sea green angles',0x488184,.43,.5);
  const sole=paint('Dark iron pedestal',0x2a4049,.57,.58);
  const tread=paint('Graphite tread enamel',0x566a74,.54,.5);
  const silver=paint('Worn nickel nosings',0x99b1b2,.63,.4);
  const amber=paint('Bronze stair nosings',0xc98b40,.56,.43);
  const porcelain=paint('Ivory enamel grab rail',0xe5d4ac,.28,.46);
  const red=paint('Vermilion pipeline paint',0xb94b30,.42,.54);
  const oxide=paint('Burnt oxide flange casting',0x85362c,.47,.51);
  const lip=paint('Worn copper flange lips',0xd47742,.63,.41);
  const pipeInside=paint('Unpainted iron bore',0x362e30,.33,.78);
  const signs=[-1,1];
  // Pierced end flanges, unbroken bore and paired saddle clips.
  function sleeve(material,z0,z1,outer,inner,drill=false){
    const ring=new THREE.Shape();
    ring.absarc(0,0,outer,0,2*Math.PI,false);
    function hole(x,y,r){
      const p=new THREE.Path();
      p.absarc(x,y,r,0,2*Math.PI,true);
      ring.holes.push(p);
    }
    hole(0,0,inner);
    if(drill)for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4;
      hole(.258*Math.cos(a),.258*Math.sin(a),.022);
    }
    const g=new THREE.ExtrudeGeometry(ring,{depth:z1-z0,
      bevelEnabled:false,curveSegments:14});
    part(material,g,0,.8,z0);
  }
  function pipe(m,r,z0,z1,n=32,inward=false){
    const g=new THREE.CylinderGeometry(r,r,z1-z0,n,1,true);
    if(inward){
      const ix=g.index.array;
      for(let i=0;i<ix.length;i+=3){
        const k=ix[i]; ix[i]=ix[i+1]; ix[i+1]=k;
      }
      const normals=g.attributes.normal.array;
      for(let i=0;i<normals.length;i++) normals[i]*=-1;
    }
    part(m,g.rotateX(Math.PI/2),0,.8,(z1+z0)/2);
  }
  pipe(red,.20,-.874,.874);
  pipe(pipeInside,.163,-.85,.85,28,true);
  for(const s of signs){
    const ring=(m,a,b,o,i,drill)=>sleeve(m,Math.min(s*a,s*b),Math.max(s*a,s*b),o,i,drill);
    ring(oxide,.85,.936,.226,.163);
    ring(lip,.86,.88,.233,.221);
    ring(red,.936,.99,.306,.164,true);
    ring(lip,.934,.992,.310,.299);
    ring(amber,.99,.998,.223,.177);
    ring(silver,.99,1,.178,.164);
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4;
      const seat=new THREE.TorusGeometry(.0265,.005,5,12);
      part(sole,seat,.258*Math.cos(a),.8+.258*Math.sin(a),s*.991);
    }
    ring(sole,.601,.717,.222,.195);
    ring(lip,.623,.695,.235,.215);
    for(const t of signs){
      const x=t*.235;
      box(body,x,.801,s*.659,.093,.051,.128,.004);
      rod(amber,[x,.761,s*.659],[x,.843,s*.659],.022,6);
    }
  }
  // Seven rises per flight. Tread plates have a turned-down leading edge
  // and proud anti-slip ribs; the risers are open.
  for(const s of signs){
    for(let i=0;i<6;i++){
      const x=s*(1.89-.22*i), y=.19*(i+1);
      box(tread,x,y-.021,0,.217,.042,1.5,.006);
      box(sole,x+s*.09,y-.048,0,.033,.065,1.485,.003);
      box(amber,x+s*.089,y-.013,0,.041,.028,1.502,.004);
      for(const u of [-.073,-.032,.009,.05])
        box(i%2?tread:silver,x+s*u,y+.002,0,.014,.006,1.404);
      for(const z of [-.612,.612]){
        box(sole,x,y-.054,z,.154,.036,.101,.003);
        rod(silver,[x,y-.004,z],[x,y+.009,z],.014,6);
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.36/7;
    box(tread,x,1.307,0,.191,.046,1.5,.004);
    for(const u of [-.065,-.021,.021,.065]) box(i%2?tread:silver,x+u,1.332,0,.012,.005,1.425);
  }
  for(const s of signs) {
    box(amber,s*.666,1.318,0,.031,.028,1.5,.003);
    box(body,0,1.223,.495*s,1.34,.13,.067,.004);
    box(sole,0,1.165,.495*s,1.34,.024,.098,.003);
    // Inner load stringers fixed to the underside of the treads.
    for(const t of signs) {
      beam(sole,[s*.653,1.187,t*.612],[s*1.915,.095,t*.612],.089,.064,.005);
    }
  }
  const m=.19/.22, angle=Math.atan(m), theta=Math.PI/2-angle;
  const bend=.123, rail=2.396, a=.68-bend*Math.tan(angle/2), b=1.905-bend;
  const level=x=>rail-(x-.68)*m;
  for(const s of signs){
    const z=s*.738;
    box(body,0,1.224,z,1.379,.169,.093,.009);
    for(const y of [1.153,1.298])box(edges,0,y,z,1.406,.029,.132,.004);
    box(sole,0,1.184,z+s*.047,1.342,.013,.009);
    for(let i=-4;i<=4;i++)stud(silver,i*.131,1.231,z+s*.047,.012,s);
    // Beam under the pipe and the two vertical landing stanchions.
    box(body,0,.513,.659*s,1.30,.105,.086,.006);
    for(const y of [.47,.561])box(edges,0,y,.659*s,1.30,.016,.141,.002);
    box(sole,0,.579,.659*s,.195,.039,.123,.004);
    for(const t of signs){
      box(edges,.336*t,.514,.707*s,.081,.097,.029,.004);
      stud(amber,.336*t,.514,.722*s,.018,s);
    }
    // Centre handrails run tangent to the bent elbows on both flights.
    rod(porcelain,[-a,rail,z],[a,rail,z],.034,14);
    rod(edges,[-.681,1.857,z],[.681,1.857,z],.023,12);
    for(const t of signs) {
      const x=.641*t;
      box(sole,x,.025,z,.223,.05,.259,.006);
      box(edges,x,.069,z,.187,.047,.198,.007);
      box(body,x,.624,z,.113,1.112,.123,.008);
      box(edges,x,.593,z+.058*s,.061,.961,.027,.004);
      for(const y of [.127,.515,1.086]) {
        box(body,x,y,z,.152,.084,.164,.007);
        stud(amber,x,y,z+.082*s,.019,s);
      }
      for(const d of signs) {
        rod(silver,[x+d*.081,.049,z+s*.101],[x+d*.081,.066,z+s*.101],.013,6);
      }
      beam(body,[x,.853,z], [t*.307,1.155,z],.064,.067,.006);
      // Flanged sloping channels with an angle cleat at each tread.
      const low=[1.92*t,.101,z],high=[.643*t,1.204,z];
      beam(body,low,high,.168,.093,.008);
      for(const d of signs){
        const dx=d*t*.049, dy=d*.057;
        beam(edges,[low[0]+dx,low[1]+dy,z],[high[0]+dx,high[1]+dy,z],.023,.125,.004);
      }
      box(sole,1.89*t,.022,z,.22,.044,.23,.006);
      box(edges,1.897*t,.075,z,.176,.082,.144,.007);
      for(let i=0;i<6;i++){
        const u=t*(1.89-.22*i), y=.19*(i+1)-.065;
        stud(silver,u,y,z+s*.047,.015,s);
      }
      // Rolled return at the stair toe, and a shallower bend at the landing.
      function elbow(cx,cy,start,sweep){
        const g=new THREE.TorusGeometry(bend,.034,14,10,sweep);
        g.rotateZ(t===1?start:Math.PI-start-sweep);
        part(porcelain,g,t*cx,cy,z);
      }
      const cy1=rail-bend,cy2=cy1-(b-a)*m, dx=bend*Math.cos(theta),dy=bend*Math.sin(theta);
      elbow(a,cy1,theta,angle);
      elbow(b,cy2,0,theta);
      rod(porcelain,[t*(a+dx),cy1+dy,z],[t*(b+dx),cy2+dy,z],.034,14);
      rod(edges,[.679*t,1.857,z],[1.905*t,level(1.905)-.539,z],.023,10);
      for(const u of [.64,1.282,1.905]){
        const xx=u*t, base=1.205-(u-.64)*m;
        const top=u===1.905?cy2:u===.64?rail:level(u);
        const mid=u===.64?1.857:level(u)-.539;
        rod(body,[xx,base,z],[xx,top,z],.034,12);
        rod(lip,[xx,top-.096,z],[xx,top-.038,z],.044,12);
        rod(body,[xx,mid-.058,z],[xx,mid+.058,z],.046,12);
        stud(amber,xx,mid,z+.045*s,.013,s);
        box(sole,xx,base+.064,z,.104,.158,.135,.009);
        box(edges,xx,base+.157,z,.117,.044,.14,.004);
        rod(amber,[xx,base+.177,z],[xx,base+.201,z],.046,10);
        for(const d of signs)stud(silver,xx,base+.069+d*.038,z+s*.068,.013,s);
      }
    }
  }
  return finish();
}
