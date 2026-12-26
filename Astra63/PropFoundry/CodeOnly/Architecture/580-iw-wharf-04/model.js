import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI,tau=pi*2;
const v=(...q)=>new THREE.Vector3(...q);
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
function makeShop(title){
  const bins=new Map();
  function node(name,parent,p=[0,0,0]){
    const g=new THREE.Group();g.name=name;g.position.set(...p);
    if(parent)parent.add(g);
    bins.set(g,new Map());
    return g;
  }
  const root=node(title);
  function paint(name,color,metalness=.46,roughness=.44){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  function part(group,material,geo,p=[0,0,0],tint=1){
    const pos=geo.attributes.position,colors=new Float32Array(3*pos.count);
    for(let j=0;j<pos.count;++j){
      const x=pos.getX(j)+p[0],y=pos.getY(j)+p[1],z=pos.getZ(j)+p[2];
      const t=.068*Math.cos(14*y+5*z+2*x)*Math.sin(9*x+7*z-2*y)
       +.031*Math.cos(47*y+16*z-9*x)*Math.cos(35*x+6*z)+.021*Math.sin(82*z+41*y+29*x);
      colors[3*j]=tint*(1+t);colors[3*j+1]=tint*(1+t*1.22);colors[3*j+2]=tint*(1+t*1.38);
    }
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.translate(...p);
    const items=bins.get(group);
    if(!items.has(material))items.set(material,[]);
    items.get(material).push(geo.index?geo.toNonIndexed():geo);
  }
  function block(g,m,p,size,b=.005,ang=0,tint=1){
    const geo=b?new RoundedBoxGeometry(...size,1,b):new THREE.BoxGeometry(...size);
    part(g,m,geo.rotateZ(ang),p,tint);
  }
  function peg(g,m,p,r,h,a=Y,n=10,r2=r){
    const geo=new THREE.CylinderGeometry(r2,r,h,n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,a));
    part(g,m,geo,p);
  }
  function ring(g,m,p,r,d,a=Z,n=16,s=6){
    const geo=new THREE.TorusGeometry(r,d,s,n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,a));
    part(g,m,geo,p);
  }
  function finish(){
    for(const [g,items] of bins)for(const [m,parts] of items){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;g.add(mesh);
    }
    return root;
  }
  return {root,node,paint,part,block,peg,ring,finish};
}

// Loading wharf rail for a 4 m door bay. Foot bolts land at deck y=1.20,
// outer stanchions x=±1.77, handgrip y=2.30. Folds out onto the +Z side.
export const view=[.56,.42,1];
export function createProp(){
  const {root,node,part,paint,block,peg,ring,finish}=makeShop('Folding dock barrier');
  const blue=paint('Dark teal cast iron',0x255052,.39,.45);
  const verdigris=paint('Weathered green enamel',0x3e7772,.37,.42);
  const iron=paint('Hardened blue steel',0x485d68,.59,.39);
  const brass=paint('Worn bronze fittings',0xc48c49,.6,.39);
  const light=paint('Polished brass catches',0xe3b665,.64,.34);
  const dark=paint('Oiled hinge pins',0x2b363a,.46,.48);
  const red=paint('Red oxide kick plates',0xa54b32,.35,.5);
  const oak=paint('Burnished oak cap rails',0xb86c32,.07,.46);
  const cream=paint('Cream line paint',0xe6c793,.17,.5);
  const base=node('Deck fittings',root,[0,1.20,0]);
  const L=.805,knuckle=.065;
  for(const side of [-1,1]){
    const x=side*1.77,start=2*side*L,d=-side,hand=side<0?'Left':'Right';
    block(base,iron,[x,.024,0],[.32,.048,.324],.014);
    block(base,blue,[x,.054,0],[.261,.028,.257],.007);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const bx=x+.117*sx,bz=.116*sz;
      peg(base,dark,[bx,.065,bz],.027,.019);
      peg(base,brass,[bx,.082,bz],.021,.022,Y,6);
    }
    // One-piece tapering bollard socket with an integral rain cap.
    const profile=[[.056,.105],[.083,.114],[.108,.114],[.116,.103],[.139,.1],
      [.188,.078],[.236,.073],[.954,.069],[.981,.081],[1.015,.081],[1.046,.073],
      [1.109,.082],[1.133,.093],[1.155,.093],[1.17,.075]];
    part(base,blue,new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),20),[x,0,0]);
    for(const y of [.111,.212,.974,1.131]){
      const r=y<.15?.116:y<.4?.08:y<1?.085:.097;
      peg(base,brass,[x,y,0],r,.019,Y,18);
    }
    peg(base,cream,[x,1.021,0],.084,.052,Y,20);
    part(base,brass,new THREE.SphereGeometry(.078,16,8).scale(1,.73,1),[x,1.155,0]);
    peg(base,light,[x,1.21,0],.028,.016,Y,10,.017);
    for(let k=0;k<6;k++){
      const t=tau*k/6;
      peg(base,verdigris,[x+.071*Math.cos(t),.583,.071*Math.sin(t)],.008,.702,Y,6);
    }

    const outer=node(hand+' outer rail',base,[start,0,0]);
    const inner=node(hand+' inner rail',outer,[d*L,0,-knuckle]);
    // Offset knuckles allow the two frames to stack face to face.
    for(const y of [.234,.894]){
      block(base,blue,[(start+x)/2,y,0],[.165,.106,.076],.012);
      peg(base,iron,[start,y,0],.026,.254,Y,12);
      peg(base,brass,[start,y,0],.048,.111,Y,14);
      for(const r of [-1,1]){
        const a=y+.087*r;
        block(outer,blue,[d*.064,a,0],[.13,.054,.059],.008);
        peg(outer,iron,[0,a,0],.042,.055,Y,12);
        peg(base,light,[start,y+.123*r,0],.035,.018,Y,10);
      }
      const q=d*L;
      block(outer,iron,[q-d*.04,y,-knuckle+.023],[.104,.081,.078],.006);
      peg(outer,dark,[q,y,-knuckle],.021,.252,Y,10);
      peg(outer,brass,[q,y,-knuckle],.035,.089,Y,12);
      for(const r of [-1,1]){
        const a=y+.079*r;
        block(inner,iron,[d*.039,a,.025],[.088,.063,.083],.007);
        peg(inner,brass,[0,a,0],.035,.063,Y,12);
        peg(outer,light,[q,y+r*.116,-knuckle],.026,.017,Y,10);
      }
      block(outer,brass,[q-d*.061,y,.039],[.067,.121,.012],.005);
      block(inner,brass,[d*.061,y,knuckle+.039],[.067,.121,.012],.005);
    }
    for(const [g,z,isInner] of [[outer,0,false],[inner,knuckle,true]]){
      const A=isInner?.058:.086,B=L-(isInner?.042:.058),mid=(A+B)/2,w=B-A;
      const cx=d*mid;
      for(const s of [A,B]){
        block(g,blue,[d*s,.573,z],[.058,.971,.071],.009);
        for(const y of [.156,.976]){
          block(g,verdigris,[d*s,y,z],[.073,.125,.086],.009);
          peg(g,brass,[d*s,y,z],.018,.103,Z,8);
        }
      }
      block(g,blue,[cx,1.014,z],[w+.052,.072,.078],.01);
      block(g,blue,[cx,.113,z],[w+.052,.075,.084],.008);
      block(g,red,[cx,.169,z],[w-.044,.113,.051],.009);
      for(const face of [-1,1]){
        block(g,cream,[cx,.194,z+face*.026],[w-.053,.014,.003],0);
        block(g,iron,[cx,.116,z+face*.041],[w-.017,.023,.007],.003);
      }
      block(g,oak,[cx,1.082,z],[w+.061,.092,.121],.027,0,isInner?1:.89);
      for(const x0 of [A+.018,B-.018]){
        block(g,brass,[d*x0,1.077,z],[.049,.102,.13],.018);
        peg(g,light,[d*x0,1.079,z],.012,.134,Z,8);
      }
      // Crossed, individually forged flat bars with a through rivet.
      for(const sign of [-1,1]){
        const dx=w-.025,dy=.738;
        block(g,sign>0?verdigris:blue,[cx,.598,z+sign*.016],[Math.hypot(dx,dy),.056,.028],.006,
          sign*Math.atan2(dy,dx));
        for(const q of [-1,1]){
          const u=cx+q*dx/2,h=.598+q*sign*dy/2;
          peg(g,light,[u,h,z+sign*.042],.016,.014,Z,8);
        }
      }
      peg(g,iron,[cx,.598,z],.056,.071,Z,14);
      peg(g,brass,[cx,.598,z],.041,.086,Z,12);
      peg(g,light,[cx,.598,z],.021,.099,Z,10);
    }

    const q=d*L;
    block(inner,blue,[q-d*.08,.812,knuckle],[.142,.147,.078],.012);
    block(inner,iron,[q-d*.081,.812,knuckle+.049],[.134,.132,.021],.008);
    for(const r of [-1,1])peg(inner,brass,[q-d*.047,.812+r*.044,knuckle+.061],.012,.023,Z,8);
    if(side<0){
      const latch=node('Lift catch',inner,[q-.118,.816,knuckle+.08]);
      block(latch,light,[.125,.009,0],[.299,.052,.026],.012);
      block(latch,brass,[.253,-.018,0],[.042,.083,.029],.01);
      peg(latch,dark,[0,0,0],.031,.061,Z,10);
      peg(latch,brass,[0,0,.037],.017,.018,Z,6);
      ring(latch,brass,[.15,.062,.001],.039,.009,Z);
    }else{
      peg(inner,iron,[q+.094,.772,knuckle+.078],.023,.067,Z,14);
      peg(inner,brass,[q+.094,.772,knuckle+.113],.034,.015,Z,14);
    }
  }
  return finish();
}

export function setState(root,active){
  const a=active?pi*.469:0;
  root.getObjectByName('Lift catch').rotation.z=active?pi*.90:0;
  for(const [name,d] of [['Left',1],['Right',-1]]){
    root.getObjectByName(name+' outer rail').rotation.y=-d*a;
    root.getObjectByName(name+' inner rail').rotation.y=2*d*a;
  }
  root.updateMatrixWorld(true);
}
