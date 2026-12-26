import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function workshop(title){
  const root=new THREE.Group(),batches=new Map(), origins=new Map();
  const V=(...a)=>new THREE.Vector3(...a);
  root.name=title;
  origins.set(root,V());
  function part(name,position,parent=root){
    const child=new THREE.Group(),origin=V(...position);
    child.name=name;
    child.position.copy(origin).sub(origins.get(parent));
    origins.set(child,origin);
    parent.add(child);
    return child;
  }
  function add(parent,mat,g,p=[0,0,0],q=null){
    const v=V(...p).sub(origins.get(parent));
    if(q)g.applyQuaternion(q);
    g.translate(v.x,v.y,v.z);
    if(g.index)g=g.toNonIndexed();
    if(!batches.has(parent))batches.set(parent,new Map());
    const bin=batches.get(parent);
    if(!bin.has(mat))bin.set(mat,[]);
    bin.get(mat).push(g);
  }
  function block(parent,m,p,w,h,d,r=.006,q=null){
    add(parent,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),p,q);
  }
  function rod(parent,m,p,q,r,t=r,n=10){
    const a=V(...p),dir=V(...q).sub(a);
    add(parent,m,new THREE.CylinderGeometry(t,r,dir.length(),n),a.addScaledVector(dir,.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function cord(parent,m,points,r,n=8,count=points.length*2){
    add(parent,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),count,r,n));
  }
  function plate(parent,m,points,z,d,b=.003){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    // Project each planar and bevel face in its own dominant plane at metre scale.
    const {position,normal,uv}=g.attributes;
    for(let i=0;i<position.count;i++){
      const x=Math.abs(normal.getX(i)),y=Math.abs(normal.getY(i)),z=Math.abs(normal.getZ(i));
      if(z>=x&&z>=y)uv.setXY(i,position.getX(i),position.getY(i));
      else if(x>=y)uv.setXY(i,position.getZ(i),position.getY(i));
      else uv.setXY(i,position.getX(i),position.getZ(i));
    }
    add(parent,m,g,[0,0,z-d/2]);
  }
  function finish(){
    for(const [parent,bin] of batches)for(const [mat,geos] of bin){
      const geom=mergeGeometries(geos);
      const mesh=new THREE.Mesh(geom,mat);
      mesh.name=parent.name+' · '+mat.name;
      parent.add(mesh);
    }
    return root;
  }
  return {root,add,part,block,rod,cord,plate,finish,V};
}
const material=(name,color,roughness=.56,metalness=.28)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});

// I548 · Plate steel fire door. Sill centre at (0,0,0). +Z faces the street.
// Clear passage 1.20 x 2.30 m, .35 m wall, 1.372 x 2.396 m structural rebate.
// The overlapping face of the door clears the jamb as it swings outward.
export const view=[.453,.235,1];
export function setState(root,active){
  root.getObjectByName('Lift latch').rotation.z=active?1.08:0;
  root.getObjectByName('Fire door leaf').rotation.y=active?-1.84:0;
}
export function createProp(){
  const {root,part,add,block,rod,cord,plate,finish,V}=workshop('Riveted fire door and casing');
  const frame=part('Rebated iron jamb',[0,0,0]),
        leaf=part('Fire door leaf',[-.648,0,.335]),
        latch=part('Lift latch',[.397,.968,.354],leaf);
  const green=material('Dark teal frame enamel',0x255052,.43),
        rim=material('Worn teal arrises',0x497878,.49),
        dark=material('Blackened wrought iron',0x273337,.45,.61),
        blued=material('Blued iron hardware',0x415058,.41,.59),
        steel=material('Polished steel edges',0x909b9c,.36,.69),
        seam=material('Burnt umber seams',0x642d22,.62),
        ox=material('Red lead paint',0xb7422b,.51,.2),
        scarlet=material('Vermilion iron sheet',0xc54d32,.47,.19),
        red=material('Weathered iron oxide',0x9e3925,.56,.22),
        rivet=material('Peened red iron',0x833628,.44,.34),
        brass=material('Antique gunmetal bronze',0xb38141,.39,.58),
        glint=material('Brushed brass high spots',0xe3b267,.33,.64),
        enamel=material('Warm porcelain enamel',0xffe5ac,.32,.08),
        fire=material('Scarlet vitreous relief',0xba2c1a,.36,.13),
        timber=material('Ebonised beech handle',0x51261c,.46,.03);
  const pin=(group,m,x,y,z,r=.012,h=.01,n=8)=>rod(group,m,[x,y,z],[x,y,z+h],r,r*.78,n);
  // Deep backing angles and cast flanges on both sides of the wall.
  for(const s of [-1,1]){
    block(frame,green,[s*.643,1.15,0],.086,2.3,.35,.007);
    for(const f of [-1,1]){
      block(frame,green,[s*.673,1.154,f*.191],.146,2.308,.039,.006);
      block(frame,rim,[s*.733,1.198,f*.214],.014,2.372,.012,.004);
      block(frame,dark,[s*.706,1.175,f*.212],.008,2.304,.005,.002);
      block(frame,dark,[s*.691,.086,f*.2],.128,.172,.063,.01);
      block(frame,blued,[s*.691,.162,f*.209],.136,.026,.069,.005);
      pin(frame,steel,s*.688,.085,f*.23,.016,f*.012,6);
      for(const y of [.55,1.498,1.799,2.357]){
        pin(frame,dark,s*.677,y,f*.211,.019,f*.006,12);
        pin(frame,steel,s*.677,y,f*.217,.012,f*.009,6);
      }
    }
  }
  block(frame,green,[0,2.348,0],1.372,.096,.35,.006);
  for(const f of [-1,1]){
    block(frame,green,[0,2.351,f*.192],1.488,.102,.04);
    block(frame,rim,[0,2.379,f*.214],1.495,.014,.013,.004);
    block(frame,dark,[0,2.403,f*.205],1.528,.037,.064,.006);
    block(frame,rim,[0,2.422,f*.216],1.559,.022,.078,.004);
    for(const x of [-.457,0,.457])pin(frame,steel,x,2.354,.212*f,.011,.007*f,6);
  }
  // Inset flush sill with a steel nosing.
  block(frame,dark,[0,-.018,.01],1.202,.036,.371,.004);
  block(frame,steel,[0,-.011,.191],1.204,.021,.019,.003);
  for(const z of [-.129,-.071,.079,.131])block(frame,blued,[0,-.001,z],1.18,.0024,.016,0);
  // Door leaf. Folded edges and overlapping front and back iron skins.
  block(leaf,seam,[0,1.166,.26],1.23,2.3,.075,.012);
  for(const f of [1,-1]){
    const z=f>0?.297:.222;
    for(const [j,[a,b]] of [[.03,.447],[.449,1.081],[1.083,1.927],[1.929,2.303]].entries()){
      block(leaf,[red,ox,scarlet,ox][j],[0,(a+b)/2,z],1.15,b-a,.012,.004);
      if(j>0){
        block(leaf,red,[0,a,z+f*.008],1.151,.024,.01,.003);
        block(leaf,scarlet,[0,a+.009,z+f*.013],1.147,.005,.004,.001);
        for(const x of [-.452,-.265,-.09,.09,.265,.452])pin(leaf,rivet,x,a,z+f*.012,.009,f*.006);
      }
    }
    for(const s of [-1,1]){
      const edge=f===1?.586:.567;
      block(leaf,red,[s*edge,f===1?1.166:1.154,z+f*.006],.061,f===1?2.292:2.268,.023,.005);
      block(leaf,ox,[s*(edge-.024),1.159,z+f*.018],.009,2.264,.006,.002);
      for(let j=0;j<=12;j++)pin(leaf,rivet,s*edge,.079+.18*j,z+f*.015,.011,.008*f);
    }
    for(const y of [.047,f===1?2.283:2.261]){
      block(leaf,red,[0,y,z+.007*f],1.124,.061,.024,.004);
      for(const x of [-.46,-.23,0,.23,.46])pin(leaf,rivet,x,y,z+.017*f,.012,.008*f);
    }
  }
  // Thinning paint on the folded edges, in small groups near the toe and catch.
  for(const [x,y,l] of [[.392,.473,.05],[.437,.47,.013],[-.465,.471,.021],[-.438,.473,.007],[.329,.897,.016],[.257,.948,.033],[.22,.94,.009],[-.421,1.104,.017],[-.292,1.949,.046],[.492,1.95,.023],[.469,1.951,.011],[-.517,2.235,.028]]){
    plate(leaf,red,[[x-l,y-.002],[x-l*.3,y-.005],[x+.002,y],[x+l*.1,y+.004],[x-l*.57,y+.001]],.304,.0009,0);
    plate(leaf,ox,[[x-l*.82,y-.004],[x-l*.34,y-.008],[x,y-.002]],.305,.0007,0);
  }
  // Wrought strap hinges. The outer knuckles stay on the frame.
  for(const [i,y] of [.316,1.181,2.109].entries()){
    const x=-.648,z=.335,L=i===1?.453:.543;
    block(frame,dark,[-.673,y,.235],.127,.275,.042,.01);
    for(const t of [-1,1]){
      const v=y+t*.093;
      block(frame,blued,[-.667,v,.28],.076,.066,.109,.009);
      rod(frame,dark,[x,v-.034,z],[x,v+.034,z],.035,.035,14);
      rod(frame,brass,[x,v-.01,z],[x,v+.01,z],.036,.036,14);
      pin(frame,steel,-.711,y+t*.107,.254,.013,.01,6);
    }
    rod(frame,steel,[x,y-.137,z],[x,y+.137,z],.023,.023,12);
    rod(frame,brass,[x,y+.126,z],[x,y+.149,z],.031,.024,10);
    rod(leaf,blued,[x,y-.057,z],[x,y+.057,z],.038,.038,16);
    for(const t of [-1,1])rod(leaf,steel,[x,y+.05*t,z],[x,y+.056*t,z],.039,.039,16);
    const outline=[[.013,.05],[.108,.054],[.17,.038],[L-.095,.028],[L-.05,.041],[L,.0],[L-.05,-.041],[L-.095,-.028],[.17,-.038],[.108,-.054],[.013,-.05]];
    plate(leaf,dark,outline.map(([u,v])=>[x+u,y+v]),.322,.028,.004);
    plate(leaf,blued,[[x+.089,y+.035],[x+L-.089,y+.015],[x+L-.044,y],[x+L-.089,y-.015],[x+.089,y-.035]],.34,.004,.001);
    for(const u of [.125,.253,L-.055]){
      pin(leaf,brass,x+u,y,.342,.018,.006,10);
      pin(leaf,steel,x+u,y,.347,.012,.009,6);
      pin(leaf,blued,x+u,y,.217,.019,-.012,8);
    }
    block(leaf,red,[x+L/2+.029,y,.216],L-.04,.059,.016,.005);
  }
  // Brushed kick guards with folded corners, close-set fixing heads and a few shoe scuffs.
  for(const f of [-1,1]){
    const z=f>0?.317:.201;
    plate(leaf,blued,[[-.546,.062],[.546,.062],[.546,.202],[.525,.223],[-.525,.223],[-.546,.202]],z,.009,.004);
    for(const x of [-.515,-.214,.214,.515])for(const y of [.089,.197])pin(leaf,steel,x,y,z+f*.008,.009,f*.005);
    for(let i=0;i<7;i++){
      const x=.13+.217*Math.cos(i*2.469),y=.127+.028*Math.sin(3*i),l=.022+.005*i;
      plate(leaf,i%2?steel:dark,[[x-l,y],[x+.006,y+.002],[x+l,y+.006],[x,y+.004]],z+f*.009,.001,0);
    }
  }
  // Enamelled fire insignia cast into a bronze escutcheon, visible from both approaches.
  function escutcheon(f){
    const z=f===1?.314:.205, cy=1.559;
    const shield=[[-.19,.153],[0,.219],[.19,.153],[.19,-.01],[.168,-.094],[.109,-.155],[0,-.222],[-.109,-.155],[-.168,-.094],[-.19,-.01]];
    const icon=(m,pts,scale,a,depth,b)=>plate(leaf,m,pts.map(([x,y])=>[x*scale,cy+y*scale]),z+f*a,depth,b);
    icon(dark,shield,1.04,0,.019,.006);
    icon(brass,shield,.988,.014,.012,.005);
    icon(enamel,shield,.884,.024,.007,.003);
    const flame=[[-.052,-.122],[-.09,-.09],[-.11,-.048],[-.103,.004],[-.075,.042],[-.074,-.001],[-.06,-.014],[-.041,.016],[-.035,.055],[-.043,.116],[-.057,.158],[-.009,.133],[.025,.096],[.04,.059],[.041,.024],[.064,.042],[.079,.085],[.094,.056],[.112,.017],[.115,-.027],[.104,-.072],[.078,-.102],[.032,-.127],[-.007,-.132]];
    icon(fire,flame,1,.030,.004,.001);
    icon(enamel,[[-.025,-.124],[-.044,-.102],[-.051,-.078],[-.047,-.049],[-.023,-.067],[-.006,-.037],[.003,.019],[.024,-.013],[.041,-.056],[.048,-.082],[.035,-.11],[.011,-.127]],1,.0335,.002,.0006);
    for(const x of [-.139,.139])pin(leaf,brass,x,cy+.105,z+.028*f,.009,.007*f);
  }
  escutcheon(1);escutcheon(-1);
  // Lift-to-release locking bar, open-top keeper and through spindle.
  block(frame,dark,[.681,.968,.232],.127,.221,.063,.009);
  block(frame,blued,[.681,.928,.317],.069,.041,.154,.007);
  block(frame,dark,[.681,.965,.397],.073,.114,.041,.009);
  for(const y of [.883,1.053])pin(frame,brass,.68,y,.265,.015,.013,6);
  for(const f of [-1,1]){
    const z=f===1?.316:.203;
    const base=[[.325,.831],[.469,.831],[.487,.881],[.473,1.049],[.444,1.076],[.35,1.076],[.321,1.049],[.307,.881]];
    plate(leaf,dark,base,z,.017,.005);
    for(const y of [.862,1.044])for(const x of [.346,.448])pin(leaf,brass,x,y,z+f*.012,.011,.008*f);
    pin(leaf,blued,.397,.968,z+f*.011,.068,.013*f,22);
    pin(leaf,brass,.397,.968,z+f*.024,.051,.012*f,22);
    pin(leaf,brass,.397,.905,z+f*.014,.016,.005*f,12);
    rod(leaf,dark,[.397,.905,z+f*.018],[.397,.905,z+f*.022],.008,.008,12);
    block(leaf,dark,[.397,.892,z+f*.021],.009,.021,.005,.002);
  }
  rod(latch,dark,[.397,.968,.111],[.397,.968,.408],.031,.031,16);
  plate(latch,blued,[[.39,.955],[.672,.948],[.704,.954],[.707,.98],[.679,.991],[.4,.996]],.362,.019,.003);
  for(const f of [-1,1]){
    const z=f===1?.395:.124;
    pin(latch,dark,.397,.968,z-.013*f,.047,.033*f,16);
    pin(latch,glint,.397,.968,z+.02*f,.021,.01*f,8);
    cord(latch,brass,[[.394,.969,z],[.343,.977,z],[.303,1.005,z],[.271,1.009,z]],.019,10,10);
    rod(latch,timber,[.115,1.009,z],[.28,1.009,z],.025,.022,14);
    for(const x of [.111,.128,.272])rod(latch,glint,[x-.006,1.009,z],[x+.006,1.009,z],.027,.027,14);
  }
  return finish();
}
