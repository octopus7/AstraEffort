import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 1.600 m square iron sash, set at the sill centre of a 1.6 x 1.6 m opening.
// The wall centre plane is z = 0. The daylight hopper swings out over the street (+Z).
export const view = [.37,.23,1];

export function setState(root,active){
  root.getObjectByName('Top hung daylight sash').rotation.x=active?-.39:0;
  root.getObjectByName('Interior turn catch').rotation.z=active?Math.PI*.5:0;
}

export function createProp(){
  const root = new THREE.Group();
  root.name='Cast iron prism window';
  const V=a=>new THREE.Vector3(...a), up=V([0,1,0]), sides=[-1,1];
  const mat=(name,color,metalness=.35,roughness=.51)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const teal=mat('Bottle green iron','#255052'), lip=mat('Polished green bead','#42746f'),
    iron=mat('Cast iron shadow','#183537',.46), edge=mat('Worn verdigris edge','#628e83'),
    lead=mat('Electroglazed copper cames','#354a50',.56,.43), tin=mat('Tinned glazing rebate','#76918b',.48,.42),
    black=mat('Blackened screw slots','#1e3137',.61), copper=mat('Bronze ironmongery','#a06530',.66,.45),
    brass=mat('Handled brass','#dfa453',.67,.32), gold=mat('Old gilt fillet','#b88b4c',.57,.41);
  const glass=mat('Aqua flint prism glass',0xffffff,.18,.192);
  glass.vertexColors=true;
  glass.emissive.set('#12333b');
  glass.transparent=true;
  glass.opacity=.91;
  const sash=new THREE.Group(),dog=new THREE.Group();
  sash.name='Top hung daylight sash';
  sash.position.set(0,1.533,.097);
  dog.name='Interior turn catch';
  dog.position.set(0,1.081,-.111);
  root.add(sash,dog);
  const bins=new Map();
  let target=root;
  function join(g,m,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(!bins.has(target))bins.set(target,new Map());
    const bucket=bins.get(target);
    if(!bucket.has(m))bucket.set(m,[]);
    bucket.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(p,d,m,r=0,q)=>join(r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),m,p,q);
  function pin(a,b,r,m,n=12,t=r){
    const v=V(b).sub(V(a)),l=v.length();
    join(new THREE.CylinderGeometry(t,r,l,n),m,V(a).lerp(V(b),.5).toArray(),new THREE.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function screw(x,y,z,s=1,r=.011){
    pin([x,y,z],[x,y,z+s*.005],r,brass,12,r*.84);
    const q=new THREE.Quaternion().setFromAxisAngle(V([0,0,1]),x*19+y*13);
    box([x,y,z+s*.0052],[r*1.15,r*.23,.0008],black,0,q);
  }
  function sheet(m){
    const pos=[],uv=[],cols=[];
    function quad(points,colors,flip=false){
      const [a,b]=points.map(V),d=V(points[points.length-1]);
      const width=a.distanceTo(b),height=a.distanceTo(d);
      const indices=points.length===3?(flip?[0,2,1]:[0,1,2]):(flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]);
      for(const k of indices){
        pos.push(...points[k]);
        uv.push(k===1||k===2?width:0,k>=2?height:0);
        if(colors)cols.push(...colors[k].toArray());
      }
    }
    function close(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      if(cols.length)g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
      g.computeVertexNormals();join(g,m);
    }
    return {quad,close};
  }
  // Mitred rectangular mouldings made from a continuous stepped casting profile.
  function frame(cx,cy,w,h,profile){
    const layers=new Map();
    const rect=([k,z])=>[[cx-w*.5+k,cy-h*.5+k,z],[cx+w*.5-k,cy-h*.5+k,z],
      [cx+w*.5-k,cy+h*.5-k,z],[cx-w*.5+k,cy+h*.5-k,z]];
    for(let i=0;i<profile.length;i++){
      const a=rect(profile[i]), b=rect(profile[(i+1)%profile.length]),m=profile[i][2];
      if(!layers.has(m))layers.set(m,sheet(m));
      for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        layers.get(m).quad([a[j],a[k],b[k],b[j]]);
      }
    }
    for(const layer of layers.values())layer.close();
  }
  frame(0,.8,1.6,1.6,[
    [0,-.087,iron],[0,.067,teal],[.007,.082,lip],[.014,.087,teal],[.033,.087,lip],
    [.037,.084,iron],[.037,.073,gold],[.043,.073,iron],[.043,.064,teal],
    [.061,.064,lip],[.07,.053,iron],[.07,-.055,teal],[.063,-.076,lip],
    [.059,-.082,teal],[.021,-.082,iron],[.014,-.093,lip],[.005,-.093,teal]
  ]);
  function rail(x,y,w,h,vertical){
    box([x,y,0],[w,h,.117],iron,.006);
    for(const s of sides){
      const shape=(a,d)=>vertical?[a,h,d]:[w,a,d];
      box([x,y,s*.059],shape((vertical?w:h)-.006,.022),teal,.006);
      box([x,y,s*.072],shape(.028,.012),lip,.004);
      box([x,y,s*.078],shape(.009,.005),gold);
    }
  }
  rail(0,1.082,1.464,.068,false);
  rail(0,.56,.062,.983,true);
  // Recessed glazing seats have separate front and interior finish beads.
  const beadProfile=[[0,-.044,iron],[0,.046,teal],[.006,.051,lip],[.011,.05,tin],
    [.015,.037,lead],[.015,-.032,tin],[.01,-.038,teal]];
  for(const s of sides)frame(s*.38,.559,.701,.982,beadProfile);
  // Each pressed tile has a bevel, diamond facets and real horizontal prisms on the inner face.
  function panes(cx,cy,w,h,nx,ny,transom=false){
    const tile=sheet(glass);
    const dx=w/nx,dy=h/ny;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=cx+(i+.5-nx*.5)*dx,y=cy+(j+.5-ny*.5)*dy;
      const id=i+nx*j, phase=Math.sin(3.21*id+7.75*x+2.1*y);
      const A=(dx-.0095)*.5, B=(dy-.0095)*.5;
      const at=(u,v,z)=>[x+A*u,y+B*v,z];
      const tone=transom?new THREE.Color('#88bdb2'):new THREE.Color('#5d9ca9');
      tone.lerp(new THREE.Color('#8cdac0'),.13+.13*phase);
      const tint=(f,a=0)=>tone.clone().multiplyScalar((.94+.12*phase+.11*y)*f)
        .lerp(new THREE.Color('#fff6d7'),a);
      const corner=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const edge=corner.map(([u,v])=>at(u,v,.016));
      const inside=corner.map(([u,v])=>at(u*.889,v*.889,.024));
      const back=corner.map(([u,v])=>at(u,v,-.01));
      for(let k=0;k<4;k++){
        const q=(k+1)%4;
        tile.quad([edge[k],edge[q],inside[q],inside[k]],[tint(.57),tint(.66),tint(1,.24),tint(1,.18)]);
        tile.quad([back[k],back[q],edge[q],edge[k]],[tint(.42),tint(.42),tint(.61),tint(.61)]);
      }
      for(let k=0;k<4;k++){
        const [u,v]=corner[k],H=transom?.048:.037;
        const factor=[.83,1.06,.95,.75][k];
        const poly=[inside[k],at(0,v*.889,.024),at(0,0,H),at(u*.889,0,.024)];
        if(transom){
          const left=at(0,v*.72,.033),right=at(u*.72,0,.033);
          tile.quad([poly[0],poly[1],poly[3]],[tint(.54*factor),tint(.82*factor),tint(.9*factor)],u*v<0);
          tile.quad([poly[1],left,right,poly[3]],[tint(.55),tint(1,.42),tint(1,.38),tint(.84)],u*v<0);
          tile.quad([left,poly[2],right],[tint(.65*factor),tint(1.23*factor,.32),tint(.89*factor)],u*v<0);
        }else{
          tile.quad(poly,[tint(.56*factor),tint(.88*factor,.085),tint(1.31*factor,.33),tint(1.05*factor,.09)],u*v<0);
        }
      }
      for(let k=0;k<5;k++){
        const a=-1+.4*k, b=a+.29, c=a+.4;
        tile.quad([at(-1,a,-.01),at(1,a,-.01),at(1,b,-.024),at(-1,b,-.024)],
          [tint(.7),tint(.8),tint(1.15,.21),tint(1.17,.26)],true);
        tile.quad([at(-1,b,-.024),at(1,b,-.024),at(1,c,-.01),at(-1,c,-.01)],
          [tint(1.1,.19),tint(1.02,.2),tint(.65),tint(.72)],true);
      }
    }
    tile.close();
    for(let i=1;i<nx;i++){
      const x=cx-w*.5+dx*i;
      box([x,cy,0],[.012,h,.058],lead);
      for(const s of sides)box([x,cy,s*.03],[.004,h,.003],tin);
    }
    for(let j=1;j<ny;j++){
      const y=cy-h*.5+dy*j;
      box([cx,y,0],[w,.012,.059],lead);
      for(const s of sides)box([cx,y,s*.031],[w,.004,.003],tin);
    }
    for(let i=1;i<nx;i++)for(let j=1;j<ny;j++){
      const x=cx-w*.5+dx*i,y=cy-h*.5+dy*j;
      box([x,y,.032],[.016,.016,.006],tin,0,new THREE.Quaternion().setFromAxisAngle(V([0,0,1]),Math.PI/4));
    }
  }
  for(const s of sides)panes(.38*s,.559,.674,.954,4,6);
  // Fixed corner gussets and the split hinges of the outward-opening upper light.
  for(const s of sides){
    for(const t of sides){
      const x=.761*s,y=.8+.761*t;
      for(const side of sides){
        box([x,y,side*.089],[.063,.063,.014],lip,.006);
        pin([x,y,.095*side],[x,y,.101*side],.021,iron,14);
        screw(x,y,.1*side,side,.014);
      }
    }
    for(const y of [.37,.81,1.339])screw(.777*s,y,.087);
    for(const x of [.29,.56])screw(x*s,.022,.087);
    box([.765*s,1.082,.082],[.057,.059,.019],teal,.004);
    screw(.765*s,1.082,.092,1,.012);
    const x=.487*s;
    box([x,1.56,.089],[.178,.05,.016],teal,.004);
    for(const t of sides){
      const f=x+.066*t;
      pin([f-.025,1.533,.097],[f+.025,1.533,.097],.022,iron);
      pin([f-.018,1.533,.097],[f+.018,1.533,.097],.023,gold);
      screw(f,1.568,.097,1,.009);
    }
    pin([x-.1,1.533,.097],[x+.1,1.533,.097],.013,brass);
  }
  for(const y of [.146,.973])screw(0,y,.081);
  // The bottom bead is undercut to clear the header throughout the outward swing.
  box([0,1.131,-.078],[1.46,.05,.017],teal,.003);
  pin([0,1.081,-.076],[0,1.081,-.102],.031,copper,20);
  target=dog;
  pin([0,1.081,-.091],[0,1.081,-.124],.021,brass);
  box([0,1.115,-.103],[.024,.115,.022],brass,.009);
  box([0,1.16,-.087],[.029,.021,.03],copper,.005);
  screw(0,1.081,-.124,-1,.013);
  target=sash;
  frame(0,1.322,1.448,.396,[[0,.029,iron],[0,.068,lip],[.007,.075,teal],
    [.022,.075,gold],[.026,.069,teal],[.035,.053,lip],[.039,.048,lead],
    [.039,-.038,teal],[.034,-.065,lip],[.028,-.067,teal]]);
  panes(0,1.322,1.374,.322,8,2,true);
  for(const s of sides){
    const x=.487*s;
    pin([x-.039,1.533,.097],[x+.039,1.533,.097],.022,teal);
    box([x,1.506,.084],[.079,.049,.023],lip,.005);
    screw(x,1.503,.096);
    for(const y of [1.143,1.5])screw(s*.701,y,.075);
  }
  box([0,1.164,-.067],[.115,.015,.013],copper,.003);
  for(const s of sides)screw(.041*s,1.164,-.074,-1,.006);
  for(const [group,bin] of bins)for(const [m,list] of bin){
    const g=mergeGeometries(list);
    g.translate(...group.position.clone().negate().toArray());
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    group.add(mesh);
  }
  return root;
}
