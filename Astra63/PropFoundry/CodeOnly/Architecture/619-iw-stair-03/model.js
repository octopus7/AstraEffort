import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Quarter-turn winder. Nine 1/6 m rises, 1.50 m treads, 2.00 m arc
// on the walking centreline. Enter from +Z at y=0, leave to +X at y=1.5.
// Flight ends lie on z=+1.01162 and x=+1.01162, centred in XZ.
export const view=[.37,.64,1];

function grainMap(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=512;c.height=192;
  const b=c.getContext('2d');
  b.fillStyle='#f7e9d7';b.fillRect(0,0,512,192);
  for(let j=0;j<104;j++){
    b.strokeStyle=j%4?'rgba(92,34,15,.16)':'rgba(255,255,220,.6)';
    b.lineWidth=.5+1.5*Math.cos(j*3.9)**2;
    b.beginPath();
    for(let i=0;i<=64;i++){
      const t=i*Math.PI/32;
      const y=-5+1.99*j+Math.sin(j*47.33)+2.7*Math.sin(t+j*.12)+1.5*Math.cos(3*t+j*.37)+.55*Math.sin(7*t+j*2.67);
      b.lineTo(i*8,y);
    }
    b.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Quarter-turn iron stair with oak winders';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0),sweep=Math.PI/2,R=2/sweep,origin=(R+.75)/2;
  const count=9,step=sweep/count,rise=1.5/count;
  const point=(r,a,h)=>V(origin-r*Math.cos(a),h,origin-r*Math.sin(a));
  const radial=a=>V(-Math.cos(a),0,-Math.sin(a));
  const tangent=a=>V(Math.sin(a),0,-Math.cos(a));
  const wood=grainMap(), batches=new Map();
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const oak=mat('Oiled oak treads',0xc67f45,.47,0,wood);
  const honey=mat('Amber quartered oak',0xb67340,.44,0,wood);
  const rail=mat('Polished mahogany handrail',0x863e29,.29,0,wood);
  const iron=mat('Bottle green cast iron',0x255052,.38,.37);
  const raised=mat('Green raised mouldings',0x39716e,.37,.32);
  const dark=mat('Oiled iron recesses',0x253b3e,.5,.48);
  const brass=mat('Aged brass ferrules',0xc18945,.35,.71);
  const bright=mat('Rubbed brass caps and nosings',0xe7b965,.3,.71);
  const steel=mat('Steel mounting bolts',0x889490,.36,.72);
  function add(g,m,at,axis){
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,axis.clone().normalize()));
    if(at)g.translate(at.x,at.y,at.z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(p,profile,m,n=12){
    add(new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),m,p);
  }
  function pin(p,dir,length,r,m,n=10){
    add(new THREE.CylinderGeometry(r,r,length,n),m,p,dir);
  }
  function bead(p,r,m,n=12){
    add(new THREE.SphereGeometry(r,n,8),m,p);
  }
  // Bend a bevelled plank and its normals to the same cylindrical stations.
  function sector(m,r,a,y,width,angle,h,bev=.004){
    const depth=angle*r;
    const g=new RoundedBoxGeometry(width,h,depth,1,bev);
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),v=p.getY(i);
      const t=a-z/r,q=point(r-x,t,y+v);
      const d=V(0,n.getY(i),0).addScaledVector(radial(t),-n.getX(i)).addScaledVector(tangent(t),-n.getZ(i)).normalize();
      uv.setXY(i,x*.89+.52+1.75*a+v*.13,z*3.8+v*4.13+y*.83);
      p.setXYZ(i,q.x,q.y,q.z);
      n.setXYZ(i,d.x,d.y,d.z);
    }
    add(g,m);
  }
  // A quadrilateral strip along the flight, with winding checked against
  // its physical outside. Longitudinal UVs also follow the rise.
  function ribbon(m,a0,a1,segments,from,to,outer,unit=.22){
    const p=[],f=[],uv=[];
    for(let j=0;j<=segments;j++){
      const a=a0+(a1-a0)*j/segments;
      const v=from(a),w=to(a);
      p.push(...v.toArray(),...w.toArray());
      uv.push(a*1.13,0,a*1.13,w.distanceTo(v)/unit);
      if(j){
        const k=(j-1)*2;
        f.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
    const n=V().fromArray(p,6).sub(V().fromArray(p)).cross(V().fromArray(p,3).sub(V().fromArray(p)));
    if(n.dot(outer(a0))<0)f.reverse();
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(f);g.computeVertexNormals();add(g,m);
  }
  // Continuous flanges and cap rails swept up a helix. Profile is defined
  // as radial offset and height above the pitch line.
  function helical(m,r,profile,base,u0=0,u1=sweep){
    for(let i=0;i<profile.length;i++){
      const [x,y]=profile[i], [u,v]=profile[(i+1)%profile.length];
      const side=a=>V(0,x-u,0).addScaledVector(radial(a),v-y);
      ribbon(m,u0,u1,36,a=>point(r+x,a,base(a)+y),a=>point(r+u,a,base(a)+v),side);
    }
  }
  const pitch=a=>1.5*a/sweep;
  const soffit=a=>Math.max(.015,pitch(a)-.20);
  const railY=a=>pitch(a)+1.04;

  for(let i=0;i<count;i++){
    const t=i*step,mid=t+step/2,y=rise*(i+1);
    // Rebated oak tread, metal pan, two fine non-slip brass lines.
    sector(i%3===1?honey:oak,R,mid,y-.032,1.5,step-.001,.064,.009);
    sector(iron,R,mid,y-.077,1.465,step-.003,.028,.005);
    for(const u of [.12,.207])sector(u<.14?brass:bright,R,t+u*step,y+.0008,1.241,.009,.0025,.0009);
    sector(raised,R,t+.029,y-.099,1.38,.037,.039,.004);
    // Retainers on the underside of each pan.
    for(const side of [-1,1]){
      const r=R+side*.577;
      pin(point(r,t+.029,y-.121),Y,.011,.017,steel,6);
      pin(point(r,t+.146,y-.095),Y,.011,.015,steel,6);
    }
  }

  for(const s of [-1,1]){
    const r=R+s*.687,half=.028;
    for(let i=0;i<count;i++){
      const a0=i*step,a1=(i+1)*step,h=(i+1)*rise-.066;
      // Stepped cast cheek, shaped to bear directly on each individual pan.
      for(const side of [-1,1]){
        const rr=r+side*half;
        ribbon(iron,a0,a1,4,a=>point(rr,a,soffit(a)),a=>point(rr,a,h),a=>radial(a).multiplyScalar(side));
        const face=radial(a0+.38*step).multiplyScalar(side);
        const at=point(rr+side*.003,a0+.38*step,h-.049);
        pin(at,face,.009,.017,dark);
        pin(at.clone().addScaledVector(face,.007),face,.013,.0115,brass,8);
      }
      const top=h, bottom=i?i*rise-.066:soffit(0);
      sector(iron,r,a0+.002,h-(top-bottom)/2,half*2,.004,top-bottom,.001);
    }
    const end=1.5-.066;
    sector(iron,r,sweep-.002,(end+soffit(sweep))/2,half*2,.004,end-soffit(sweep),.001);
    helical(raised,r,[[-.045,-.012],[.045,-.012],[.049,-.007],[.049,.012],[.042,.018],[-.042,.018],[-.049,.012],[-.049,-.007]],soffit);
    helical(brass,r+s*.0285,[[-.001,.032],[.001,.032],[.001,.038],[-.001,.038]],soffit);
    // Anchor shoe and through-bolted upper mounting face.
    const spread=s>0?.175:.255;
    sector(iron,r,spread/2,.014,.125,spread,.028,.005);
    for(const d of [-.045,.045]){
      pin(point(r+d,spread*.57,.032),Y,.012,.011,steel,6);
    }
    sector(raised,r,sweep-.012,1.371,.115,.024,.19,.004);
    for(const y of [1.319,1.423])pin(point(r,sweep-.002,y),tangent(sweep),.002,.017,steel,8);

    // Newels and balusters. Tall end posts enclose both terminations of
    // the swept handrail, including the return plate under its moulding.
    const aStart=.063/r, aEnd=sweep-aStart;
    const stations=[aStart];
    for(let j=1;j<count-1;j++)stations.push((j+.5)*step);
    stations.push(aEnd);
    const post=(a,i,heavy)=>{
      const base=rise*(i+1),h=railY(a)-base;
      const p=point(r,a,base);
      if(heavy){
        turn(p,[[0,.059],[.015,.059],[.022,.052],[.047,.047],[.061,.041],[.155,.036],
          [.169,.046],[.182,.044],[.199,.034],[h-.172,.029],[h-.14,.043],[h-.116,.043],
          [h-.105,.034],[h+.046,.043],[h+.064,.052],[h+.075,.047],[h+.082,.024],[h+.082,0]],iron,16);
        for(const u of [.045,.174,h-.132,h+.06]){
          turn(p,[[u-.009,.034],[u-.007,.048],[u+.007,.048],[u+.009,.034]],brass);
        }
        bead(point(r,a,railY(a)+.113),.045,bright,16);
      }else{
        turn(p,[[0,.035],[.015,.035],[.021,.026],[.048,.019],[.126,.014],[.149,.024],
          [.172,.016],[h-.21,.012],[h-.18,.025],[h-.164,.02],[h-.14,.014],[h-.075,.018],[h-.05,.028],[h-.039,.028]],iron,10);
        for(const u of [.15,h-.179])pin(point(r,a,base+u),Y,.019,.024,brass,10);
      }
    };
    stations.forEach((a,i)=>post(a,i,i===0||i===count-1));
    if(s>0){
      for(let i=0;i<count-1;i++){
        const a=(stations[i]+stations[i+1])/2-(i>0&&i<count-2?.014:0);
        const h=(Math.floor(a/step)+1)*rise;
        const cy=railY(a)-.33;
        const ring=new THREE.TorusGeometry(.083,.011,6,20);
        ring.rotateY(Math.PI/2-a);
        add(ring,raised,point(r,a,cy));
        const end=cy-.082;
        pin(point(r,a,(h+end)/2),Y,end-h,.012,iron,8);
        pin(point(r,a,h+.01),Y,.021,.023,brass,10);
        pin(point(r,a,cy+.18),Y,.207,.012,iron,8);
        for(const dy of [-.085,.085])pin(point(r,a,cy+dy),Y,.028,.018,brass,8);
      }
    }
    helical(raised,r,[[-.03,-.066],[.03,-.066],[.03,-.035],[-.03,-.035]],railY,aStart,aEnd);
    helical(bright,r,[[-.033,-.044],[.033,-.044],[.033,-.034],[-.033,-.034]],railY,aStart,aEnd);
    helical(rail,r,[[-.033,-.037],[.033,-.037],[.043,-.029],[.044,-.008],[.036,.012],
      [.021,.022],[-.021,.022],[-.036,.012],[-.044,-.008],[-.043,-.029]],railY,aStart,aEnd);
  }
  for(const [m,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
