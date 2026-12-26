import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.58,.81,1];

export function createProp() {
  const model = new THREE.Group();
  model.name='Hand-cranked three grade ore screen';
  let seed=182;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const material=(name,color,metalness=.32,roughness=.54)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const wood=material('Oiled ash',0xbf7840,.03,.8),
    wood2=material('Amber oak',0x9a572c,.04,.77),
    late=material('Dark growth rings',0x754325,.05,.81),
    pale=material('Worn sapwood',0xde9f60,.08,.75),
    seam=material('Blackened corner iron',0x36454b,.54),
    light=material('Ground steel edges',0x99a7a8,.64,.41),
    wire=material('Woven iron',0x667781,.68,.44),
    bronze=material('Bronze bushes',0xd99744,.71,.37),
    green=material('Deep turquoise sheet metal',0x256361),
    lip=material('Worn green enamel',0x45857c),
    shadow=material('Soot inside chutes',0x233338,.31,.76),
    red=material('Cinnabar crank',0xb44023),
    stone=[material('Iron oxide host stone',0x80584c,.17,.83),material('Blue lead ore',0x495564,.15,.79),material('Silvery galena',0x6a707a,.25,.74),material('Green copper oxide',0x507779,.2,.81)],
    yellow=material('Iron sulphide inclusions',0xe6ac56,.61);
  const set=new Map(),pi=Math.PI,V=(...a)=>new THREE.Vector3(...a),up=V(0,1,0);
  const slope=Math.atan(.211);
  const deck=new THREE.Matrix4().makeRotationZ(-slope).setPosition(0,1.368,0);
  const mounted=(x,y,z)=>V(x,y,z).applyMatrix4(deck).toArray();
  function place(m,g,p,q,tilt=false){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!g.attributes.normal)g.computeVertexNormals();
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(tilt)g.applyMatrix4(deck);
    if(!set.has(m))set.set(m,[]);
    set.get(m).push(g);
  }
  function box(m,p,w,h,d,r=.008,tilt=false,q){
    place(m,r ? new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),p,q,tilt);
  }
  function strut(m,a,b,w,d,r=.006,tilt=false){
    const axis=V(...b).sub(V(...a)),p=a.map((v,i)=>(v+b[i])/2);
    box(m,p,w,axis.length(),d,r,tilt,new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()));
  }
  function bar(m,a,b,r,n=12,tilt=false,top=r){
    const axis=V(...b).sub(V(...a)),p=a.map((v,i)=>(v+b[i])/2);
    place(m,new THREE.CylinderGeometry(top,r,axis.length(),n),p,new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()),tilt);
  }
  function pin(x,y,z,s,r=.022,tilt=false,m=light){
    bar(seam,[x,y,z],[x,y,z+s*r*.29],r*1.34,10,tilt);
    bar(m,[x,y,z+s*r*.26],[x,y,z+s*r*.9],r,6,tilt,.89*r);
  }
  function quad(m,a,b,c,d,tilt=false){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
    place(m,g,null,null,tilt);
  }
  function splinters(c,w,h,z,sgn,tilt,count){
    for(let j=0;j<count;j++){
      const l=(.03+random()*.22)*w, x=c[0]+(random()-.5)*(w-l-.025),
        y=c[1]+(random()-.5)*(h-.02),dy=random()*.009-.004,
        t=.001+random()*.004;
      quad(j%4===0?pale:late,[x-sgn*l*.5,y,z],[x,y-t,z],[x+sgn*l*.5,y+dy,z],[x,y+t,z],tilt);
    }
  }

  // Fixed oak trestles. The screen oscillates above the solid pair of stringers.
  for(const s of [-1,1]){
    for(const i of [-1,1]){
      const x=1.259*i, y=1.158-.211*x;
      strut(i<0?wood2:wood,[1.395*i,.04,.644*s],[x,y,.56*s],.158,.134,.013);
      box(seam,[1.393*i,.066,.645*s],.19,.132,.164,.01);
      box(wire,[1.393*i,.028,.645*s],.209,.056,.186);
      pin(1.39*i,.09,.725*s,s,.018);
      strut(wood2,[1.33*i,.446,.569*s],[.84*i,1.055-i*.183,.563*s],.086,.106);
      pin(.864*i,1.055-i*.183,.617*s,s,.023);
      strut(seam,[1.374*i,.246,.527*s],[1.37*i,.246,.681*s],.054,.053);
    }
    box(wood2,[0,-.244,s*.564],2.855,.144,.135,.009,true);
    splinters([0,-.244],2.82,.125,.632*s,s,true,25);
    box(seam,[0,-.156,.564*s],2.894,.048,.146,.006,true);
    box(wood2,[0,.248,.624*s],2.749,.125,.109,.009);
    splinters([0,.248],2.7,.118,.679*s,s,false,20);
    for(const i of [-1,1]){
      box(seam,[1.345*i,.247,.694*s],.179,.132,.04,.007);
      pin(1.345*i,.247,.713*s,s,.03);
      box(seam,[1.257*i,-.243,.643*s],.223,.16,.032,.006,true);
      for(const f of [-1,1])pin(1.257*i+f*.063,-.234,.659*s,s,.024,true);
    }
  }
  for(const i of [-1,1]){
    box(wood,[1.351*i,.328,0],.122,.122,1.333);
    strut(seam,[1.239*i,1.128-.211*1.239*i,-.662],[1.277*i,.301,-.694],.042,.018);
    strut(wire,[1.258*i,.329,-.7],[0,1.137,-.656],.047,.025);
    pin(1.258*i,.33,-.71,-1,.022);
    for(const s of [-1,1]){
      strut(wood2,[1.356*i,.35,.214*s],[1.304*i,.747,.598*s],.084,.081);
      bar(seam,[1.354*i,.33,.568*s],[1.428*i,.33,.568*s],.047);
      bar(light,[1.419*i,.33,.568*s],[1.457*i,.33,.568*s],.031,6);
    }
  }
  box(seam,[0,1.114,-.648],.149,.142,.035);
  pin(0,1.113,-.67,-1,.034,false,bronze);

  // Three hung zinc-lined collection pockets terminate in open spouts.
  for(let i=-1;i<=1;i++){
    const x=.841*i, y=1.125-.211*x;
    const rim=(side,z)=>[x+side*.411,y-side*.087,z];
    const mouth=(side,z)=>[x+side*.223,.475-.193*(z-.489),z];
    const foot=(side,z)=>[x+side*.223,.367-.193*(z-.489),z];
    const coating=(a,b,c,d)=>{
      quad(green,a,b,c,d);
      quad(shadow,d,c,b,a);
    };
    coating(rim(-1,.514),mouth(-1,.489),mouth(1,.489),rim(1,.514));
    coating(rim(1,-.5),foot(1,.489),foot(-1,.489),rim(-1,-.5));
    for(const s of [-1,1]){
      const p=rim(s,.514),q=rim(s,-.5),r=mouth(s,.489),e=foot(s,.489);
      if(s<0)coating(p,q,e,r);
      else coating(r,e,q,p);
      strut(lip,p,r,.037,.04,.005);
      strut(lip,q,e,.036,.039,.005);
      strut(lip,p,q,.051,.045,.005);
      if(s<0)coating(e,foot(s,.829),mouth(s,.829),r);
      else coating(r,mouth(s,.829),foot(s,.829),e);
      strut(lip,r,mouth(s,.829),.033,.032,.004);
      pin(x+s*.208,.475,.516,1,.016,false,bronze);
      strut(green,foot(s,.488),foot(s,.826),.032,.032,.004);
    }
    coating(foot(-1,.489),foot(-1,.829),foot(1,.829),foot(1,.489));
    box(lip,[x,.473,.489],.489,.042,.056);
    box(seam,[x,.313,.831],.495,.042,.056);
    for(const s of [-1,1])strut(green,rim(-1,.504*s),rim(1,.504*s),.046,.032);
    box(shadow,[x,.424,.457],.45,.115,.033,.004);
    const count=7-2*i;
    for(let j=0;j<3*count;j++){
      const a=x+((j%count+random()*.5+.25)/count-.5)*.375,z=.505+.08*Math.floor(j/count)+.069*random(),r=.031+.016*random()+.009*i;
      place(stone[(j*3+i+1)%4],new THREE.DodecahedronGeometry(r,0).scale(1,.87,.82),[a,.367-.193*(z-.489)+r*.66,z],new THREE.Quaternion().setFromAxisAngle(up,j));
      if(j%7===2)place(yellow,new THREE.OctahedronGeometry(.37*r),[a,.367-.193*(z-.489)+r*1.26,z]);
    }
  }

  // A replaceable coarse, medium and fine wire screen, open to the light.
  for(const s of [-1,1]){
    box(wood,[0,.041,s*.55],2.922,.226,.089,.011,true);
    splinters([0,.042],2.868,.209,s*.595,s,true,39);
    box(pale,[0,.146,s*.55],2.915,.021,.089,.004,true);
    box(green,[0,-.05,s*.56],2.919,.071,.099,.006,true);
    box(wire,[0,-.027,s*.495],2.79,.046,.054,.005,true);
    for(const x of [-1.383,-.435,.435,1.38]){
      box(seam,[x,.032,.55*s],.095,.261,.114,.006,true);
      box(wire,[x,.157,.55*s],.099,.021,.123,.004,true);
      for(const y of [-.046,.098])pin(x,y,s*.607,s,.019,true,bronze);
    }
  }
  box(wood2,[-1.37,.043,0],.084,.237,1.056,.009,true);
  box(seam,[-1.37,.157,0],.089,.029,1.201,.004,true);
  for(const x of [-1.308,-.436,.436,1.308]){
    box(wire,[x,-.035,0],.059,.076,1.098,.006,true);
    box(light,[x,.006,0],.055,.012,1.009,.002,true);
  }
  for(let i=0;i<3;i++){
    const center=.872*(i-1), cols=[12,8,6][i],rows=[14,9,7][i],d=.014+.003*i;
    for(let j=1;j<cols;j++){
      const x=center+.872*(j/cols-.5);
      bar(light,[x,-.011,-.507],[x,-.011,.507],d*.55,7,true);
    }
    for(let j=1;j<rows;j++){
      const z=j/rows-.5;
      bar(wire,[center-.434,-.018,z],[center+.434,-.018,z],d*.6,7,true);
    }
  }
  box(wire,[1.418,-.022,0],.243,.047,1.013,.006,true);
  box(light,[1.525,-.02,0],.046,.059,1.027,.005,true);
  for(const s of [-1,1]){
    // Swing links and their pinned, bronze-bushed pivots.
    for(const x of [-.929,.936]){
      const end=[x+.083,.059,s*.652];
      box(green,[x,-.232,s*.638],.161,.145,.04,.009,true);
      strut(red,[x,-.232,s*.672],end,.078,.041,.006,true);
      for(const [u,v] of [[x,-.232],end]){
        bar(red,[u,v,s*.613],[u,v,s*.697],.063,16,true);
        pin(u,v,s*.696,s,.033,true,bronze);
      }
    }
  }

  // Outboard eccentric and hand crank. The wrist pin drives the offset strap.
  const x0=1.182,y0=.831,z0=.826;
  bar(wire,[x0,y0,-.712],[x0,y0,.893],.055,18);
  for(const s of [-1,1]){
    bar(green,[x0,y0,s*.524],[x0,y0,s*.687],.116,20);
    bar(bronze,[x0,y0,s*.685],[x0,y0,s*.711],.072,16);
  }
  const a=mounted(.354,.006,.697),b=[x0-.097,y0+.046,.719];
  const root=mounted(.354,.006,.59);
  bar(bronze,root,a,.049,16);
  strut(wire,a,b,.056,.041,.006);
  bar(red,[x0,y0,.726],[x0,y0,.755],.134,24);
  pin(a[0],a[1],.714,1,.031,false,bronze);
  pin(b[0],b[1],.738,1,.035);
  place(red,new THREE.TorusGeometry(.234,.031,9,40),[x0,y0,z0]);
  for(let j=0;j<4;j++){
    const t=j*pi/2+.586, dx=.236*Math.cos(t), dy=.236*Math.sin(t);
    strut(red,[x0,y0,z0],[x0+dx,y0+dy,z0],.041,.038);
    if(!j){
      const x=x0+dx,y=y0+dy;
      bar(bronze,[x,y,z0-.042],[x,y,z0+.102],.032);
      bar(wood2,[x,y,z0+.074],[x,y,z0+.249],.044,16,false,.039);
      bar(bronze,[x,y,z0+.249],[x,y,z0+.266],.04,16);
    }
  }
  bar(red,[x0,y0,.758],[x0,y0,.889],.083,20);
  pin(x0,y0,.889,1,.046,false,bronze);

  // A clump still awaiting sorting, then increasingly large retained stones.
  const rocks=[];
  for(let j=0;j<165;j++){
    const x=-1.195+random()**1.69*2.51,z=(random()-.5)*.784;
    const r=(.052+random()*.048)*(x<-.5?.84:x<.45?1:1.36);
    if(rocks.some(([u,v,t])=>Math.hypot(x-u,z-v)<(r+t)*(x<-.832?.98:1.86)))continue;
    rocks.push([x,z,r]);
    const geom=new THREE.DodecahedronGeometry(r,0),pos=geom.attributes.position;
    for(let k=0;k<pos.count;k++){
      const a=pos.getX(k),b=pos.getY(k),c=pos.getZ(k),f=.948+.164*Math.sin((a*7-b*3+c*5)/r+j);
      pos.setXYZ(k,a*f+.15*b,b*f*.805,c*f*.89);
    }
    geom.computeVertexNormals();
    const h=r*.625-(x>1.294?0:.004);
    place(stone[Math.floor(random()*4)],geom,[x,h,z],new THREE.Quaternion().setFromAxisAngle(up,j),true);
    if(random()<.36)place(yellow,new THREE.OctahedronGeometry(r*.319).scale(1,.53,.75),[x-.098*r,h+.631*r,z],null,true);
  }

  for(const [mat,parts] of set){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    model.add(mesh);
  }
  return model;
}
