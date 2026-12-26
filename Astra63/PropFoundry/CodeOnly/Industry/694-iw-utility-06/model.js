import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.465,.31,1];

// The tommy bar can slide to one side to clear an obstruction in a valve box.
export function setState(root,active){
  const handle=root.getObjectByName('Sliding leverage bar');
  const lock=root.getObjectByName('Bronze locking screw');
  handle.position.x=active?.087:0;
  lock.rotation.z=active?-.74:0;
  lock.position.z=active?.061:.058;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='District mains shutoff key';
  const V=(...v)=>new THREE.Vector3(...v),pi=Math.PI, up=V(0,1,0),axisX=V(1,0,0);
  function group(name,p){
    const object=new THREE.Group();
    object.name=name;
    root.add(object);
    if(p)object.position.set(...p);
    return object;
  }
  const head=group('Forged shank and cast iron box socket');
  const yBar=.994;
  const handle=group('Sliding leverage bar',[0,yBar,0]);
  const lock=group('Bronze locking screw',[0,yBar,.058]);
  const tally=group('Waterworks brass check and keeper',[-.084,.768,.015]);
  tally.rotation.y=.193;
  let seed=694;
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const mat=(name,color,metalness=.46,roughness=.45)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=mat('Bottle green stove enamel',0x225a56,.4,.4),
    edge=mat('Worn green casting rims',0x3f8278),
    deep=mat('Oil blackened iron',0x26333a,.56),
    steel=mat('Forged blue steel',0x576874,.63,.42),
    bare=mat('Polished wear surfaces',0x99a6ac,.68,.37),
    paint=mat('Oxide red zone band',0xbb4830,.29,.54),
    cream=mat('Ivory zone band',0xffdc93,.24,.54),
    brass=mat('Brushed bronze',0xc98a40,.68,.39),
    gold=mat('Buffed brass lips',0xe7b260,.67,.33),
    dark=mat('Tarnished stamped recess',0x64402c,.54,.62),
    wood=mat('Turned honey ash',0xb97034,.06,.61),
    grain=mat('Stained ash growth rings',0x8c4827,.06,.68),
    straw=mat('Pale ash fibres',0xd5974f,.06,.61);
  const batches=new Map();
  function add(parent,m,g,p,q){
    if(g.index)g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.attributes.uv){
      const positions=g.attributes.position,uv=[];
      const a=V(),b=V(),c=V();
      for(let i=0;i<positions.count;i+=3){
        a.fromBufferAttribute(positions,i);b.fromBufferAttribute(positions,i+1);c.fromBufferAttribute(positions,i+2);
        const n=b.sub(a).cross(c.sub(a)),x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
        for(let j=i;j<i+3;j++){
          if(z>=x&&z>=y)uv.push(positions.getX(j)*4,positions.getY(j)*4);
          else if(x>y)uv.push(positions.getZ(j)*4,positions.getY(j)*4);
          else uv.push(positions.getX(j)*4,positions.getZ(j)*4);
        }
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }
    if(!batches.has(parent))batches.set(parent,new Map());
    const map=batches.get(parent);
    if(!map.has(m))map.set(m,[]);
    map.get(m).push(g);
  }
  function spindle(parent,m,profile,axis=up,origin=[0,0,0],n=28){
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    add(parent,m,g,origin,new THREE.Quaternion().setFromUnitVectors(up,axis));
  }
  function rod(parent,m,a,b,r,n=16,top=r){
    const axis=V(...b).sub(V(...a)),p=a.map((v,i)=>(v+b[i])/2);
    add(parent,m,new THREE.CylinderGeometry(top,r,axis.length(),n),p,new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()));
  }
  function cuboid(parent,m,p,size,r=.003){
    add(parent,m,new RoundedBoxGeometry(...size,1,r),p);
  }
  function plate(parent,m,corners,z,depth,bevel=.001,hole){
    const shape=new THREE.Shape(corners.map(p=>new THREE.Vector2(...p)));
    if(hole){
      const collet=new THREE.Path();
      collet.absarc(...hole,0,2*pi,true);
      shape.holes.push(collet);
    }
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelEnabled:bevel>0,bevelSegments:1,curveSegments:12});
    add(parent,m,g,[0,0,z-depth*.5]);
  }
  function triangles(parent,m,data){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
    add(parent,m,g);
  }
  // A chamfered square drive. Opposed fork notches also admit a flat plug stem.
  for(const s of [-1,1]){
    cuboid(head,steel,[s*.048,.041,0],[.025,.082,.119],.004);
    plate(head,steel,[[-.037,.002],[-.037,.079],[.037,.079],[.037,.002],[.024,.002],
      [.024,.044],[.020,.049],[-.020,.049],[-.024,.044],[-.024,.002]],s*.048,.019,.002);
    cuboid(head,bare,[s*.048,.008,0],[.026,.016,.121],.0027);
    for(const t of [-1,1])cuboid(head,bare,[s*.031,.008,t*.048],[.017,.016,.024],.002);
    cuboid(head,deep,[s*.061,.052,0],[.0024,.023,.069],.001);
    cuboid(head,steel,[s*.062,.052,0],[.0025,.013,.061],.001);
  }
  cuboid(head,deep,[0,.081,0],[.121,.017,.121],.003);
  function forgedShoulder(m,rows){
    const vertices=[];
    const loop=([y,a,b])=>[[-b,y,a],[b,y,a],[a,y,b],[a,y,-b],[b,y,-a],[-b,y,-a],[-a,y,-b],[-a,y,b]];
    for(let j=1;j<rows.length;j++){
      const a=loop(rows[j-1]),b=loop(rows[j]);
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        vertices.push(...a[i],...a[k],...b[k],...a[i],...b[k],...b[i]);
      }
    }
    triangles(head,m,vertices);
  }
  forgedShoulder(green,[[.083,.061,.052],[.09,.064,.05],[.116,.064,.046],[.135,.049,.032],[.16,.033,.015]]);
  forgedShoulder(edge,[[.081,.061,.049],[.086,.065,.048],[.091,.065,.048],[.094,.063,.049]]);
  forgedShoulder(steel,[[.156,.037,.017],[.16,.038,.017],[.172,.038,.017],[.178,.031,.014]]);
  for(const s of [-1,1]){
    rod(head,deep,[0,.109,.063*s],[0,.109,.067*s],.016,14);
    rod(head,bare,[0,.109,.067*s],[0,.109,.071*s],.011,8);
  }
  // Octagonal bar, zone paint, and the rubbed edges of a tool used in the street.
  const shaft=(m,y1,y2,r)=>add(head,m,new THREE.CylinderGeometry(r,r,y2-y1,8).rotateY(pi/8),[0,(y1+y2)/2,0]);
  shaft(steel,.156,.953,.0298);
  shaft(green,.244,.819,.0302);
  shaft(deep,.185,.21,.0318);
  shaft(brass,.207,.214,.0321);
  shaft(paint,.611,.704,.0307);
  shaft(cream,.621,.635,.031);
  shaft(cream,.686,.7,.031);
  shaft(deep,.709,.717,.03065);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const pt=(x,y,r)=>[r*Math.sin(a)+x*Math.cos(a),y,r*Math.cos(a)-x*Math.sin(a)];
    for(let j=0;j<6;j++){
      const x=(rnd()-.5)*.016,h=.015+rnd()*.069,y=.253+rnd()*(.337-h),w=.00026+rnd()*.00074;
      triangles(head,j===1?bare:steel,[...pt(x,y,.02803),...pt(x+w,y+h*.27,.02803),...pt(x-w*.7,y+h,.02803)]);
    }
    const x=(rnd()-.5)*.016;
    triangles(head,green,[...pt(x,.667,.0288),...pt(x+.0022,.686,.0288),...pt(x+.0001,.69,.0288)]);
  }
  spindle(head,green,[[.025,.783],[.034,.783],[.038,.792],[.038,.815],[.034,.821],
    [.034,.858],[.043,.902],[.058,.962],[.055,.993],[.026,1.012]]);
  spindle(head,edge,[[.035,.808],[.041,.812],[.041,.822],[.036,.826],[.033,.826]]);
  spindle(head,brass,[[.034,.846],[.038,.848],[.039,.856],[.034,.859]]);
  // Paired webbed gussets and a bronze-lined bore for the transverse bar.
  for(const s of [-1,1]){
    const pts=[[.015,.882],[.04,.893],[.105,.946],[.119,.967],[.018,.971]].map(([x,y])=>[s*x,y]);
    plate(head,green,pts,0,.026,.004,[s*.077,.941,.012]);
    plate(head,edge,[[s*.034,.88],[s*.121,.95],[s*.124,.964],[s*.033,.895]],0,.034,.0018);
    spindle(head,green,[[.02,0],[.053,0],[.053,.046],[.045,.06],[.039,.094],[.041,.109],[.036,.117],[.02,.117]],
      V(s,0,0),[0,yBar,0]);
    spindle(head,brass,[[.019,.107],[.039,.107],[.042,.113],[.042,.121],[.038,.125],[.019,.125],[.019,.107]],
      V(s,0,0),[0,yBar,0],20);
  }
  cuboid(head,green,[0,yBar,0],[.099,.108,.102],.012);
  cuboid(head,edge,[0,1.047,0],[.086,.012,.087],.004);
  rod(head,deep,[0,yBar,-.048],[0,yBar,-.057],.036,20);
  rod(head,brass,[0,yBar,-.056],[0,yBar,-.063],.027,8);
  rod(head,deep,[0,yBar,.045],[0,yBar,.058],.039,20);
  rod(lock,brass,[0,0,-.012],[0,0,.016],.031,8);
  rod(lock,gold,[0,0,.015],[0,0,.019],.025,16);
  cuboid(lock,brass,[0,0,.028],[.069,.014,.026],.004);
  cuboid(lock,gold,[0,0,.041],[.053,.007,.002],.001);
  // Through steel sliding handle with matching turned, pinned ash grips.
  rod(handle,bare,[-.383,0,0],[.383,0,0],.0188,24);
  for(const s of [-1,1]){
    const axis=V(s,0,0);
    spindle(handle,steel,[[.0185,.218],[.025,.22],[.03,.226],[.031,.24],[.025,.25],[.018,.25]],axis);
    spindle(handle,brass,[[.025,.232],[.033,.233],[.034,.248],[.03,.252],[.022,.252]],axis);
    spindle(handle,wood,[[.023,.241],[.031,.249],[.034,.254],[.034,.263],[.03,.27],[.029,.278],
      [.032,.304],[.0325,.335],[.03,.359],[.03,.37],[.035,.38],[.035,.391],[.03,.399],[.018,.399]],axis);
    for(const [p,r] of [[.258,.0343],[.265,.0332],[.376,.0339],[.384,.0353]]){
      spindle(handle,grain,[[r-.002,p-.0019],[r,p-.001],[r,p+.0011],[r-.002,p+.0018]],axis);
    }
    for(let i=0;i<22;i++){
      const a=rnd()*pi*2;
      const strip=[],start=.276+rnd()*.047,len=.013+rnd()*.027;
      function point(t,k){
        const x=start+t*len,r=x<.304?.0292+.003*(x-.278)/.026:x<.335?.0322+.0005*(x-.304)/.031:.03268-.0025*(Math.min(x,.359)-.335)/.024;
        const theta=a+t*.06+k*.027*Math.sin(t*pi);
        return [x*s,r*Math.cos(theta),r*Math.sin(theta)];
      }
      for(let j=0;j<5;j++){
        const v=j/5,w=v+.2;
        if(j>0)strip.push(...point(v,-s),...point(v,s),...point(w,s));
        if(j<4)strip.push(...point(v,-s),...point(w,s),...point(w,-s));
      }
      triangles(handle,i%3?grain:straw,strip);
    }
    spindle(handle,brass,[[.021,.392],[.032,.392],[.034,.396],[.034,.405],[.029,.41],[0,.41]],axis);
    rod(handle,steel,[s*.41,0,0],[s*.416,0,0],.017,8);
    rod(handle,gold,[s*.415,0,0],[s*.417,0,0],.01,8);
  }

  // Keeper chain threads an open eye in the web. The water-drop check is
  // embossed on both sides rather than printed on a modern label.
  for(let i=0;i<5;i++){
    const link=new THREE.TorusGeometry(.012,.0029,7,20).scale(1,1.61,1);
    if(i%2===0)link.rotateY(pi/2);
    if(!i)link.scale(1,1.069,2.15);
    add(head,i===0?brass:steel,link,[-.077-.00175*i,.928-i*.025,.00375*i]);
  }
  const token=[[-.018,.055],[.018,.055],[.04,.029],[.04,-.026],[.024,-.047],
    [-.024,-.047],[-.04,-.026],[-.04,.029]];
  plate(tally,brass,token,0,.006,.0018,[0,.041,.0072]);
  for(const s of [-1,1]){
    rod(tally,dark,[0,-.006,s*.004],[0,-.006,s*.0055],.033,32);
    rod(tally,green,[0,-.006,s*.0054],[0,-.006,s*.0064],.03,32);
    add(tally,gold,new THREE.TorusGeometry(.031,.0015,6,32),[0,-.006,s*.006]);
    const drop=[[0,.017],[.014,-.004],[.015,-.014],[.012,-.021],[.006,-.025],
      [-.006,-.025],[-.012,-.021],[-.015,-.014],[-.014,-.004]];
    plate(tally,gold,drop,s*.007,.0015,.00065);
    for(const x of [-.029,.029])rod(tally,gold,[x,.026,.004*s],[x,.026,.006*s],.0035,8);
  }
  for(const [parent,map] of batches)for(const [m,parts] of map){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);
    mesh.name=m.name;
    parent.add(mesh);
  }
  setState(root,false);
  return root;
}
