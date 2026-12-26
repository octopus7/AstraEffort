import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.66,.50,1];

// Portable mason's work staging on two splayed trestles.
// The two short treads are carried by hooked, removable stringers.
export function createProp(){
  const group=new THREE.Group(), parts=new Map();
  group.name='Construction work platform';
  let seed=5787;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const V=(...a)=>new THREE.Vector3(...a);
  function woodgrain(coat){
    const c=document.createElement('canvas');c.width=1536;c.height=384;
    const g=c.getContext('2d');
    g.fillStyle=coat?'#a1452f':'#f8eddd';g.fillRect(0,0,c.width,c.height);
    for(let i=0;i<1200;i++){
      const x=rand()*1790-254,y=rand()*384,len=12+rand()**2*580;
      const sag=rand()*5;
      g.strokeStyle=rand()<.56?'rgba(83,38,19,.18)':'rgba(255,238,203,.22)';
      g.lineWidth=.38+rand()**4*4;
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+len*.19,y-sag,x+len*.72,y+sag,x+len,y+rand()*2);g.stroke();
    }
    for(let i=0;i<(coat?5:19);i++){
      const x=rand()*1536,y=rand()*384;
      for(let k=0;k<6;k++){
        const s=3+k*2;
        g.strokeStyle='rgba(93,43,23,.16)';
        g.fillStyle='rgba(72,36,17,.088)';
        g.beginPath();g.ellipse(x,y,s*2,s*.69,.05,0,2*Math.PI);g.stroke();g.fill();
      }
    }
    if(coat)for(let i=0;i<500;i++){
      g.fillStyle=rand()>.5?'rgba(245,179,93,.6)':'rgba(96,52,25,.55)';
      g.fillRect(rand()*1536,rand()*384,rand()*16,rand()*3);
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const oak=woodgrain(false),red=woodgrain(true);
  function mat(name,color,map=null,metalness=0,roughness=.86){
    return new THREE.MeshStandardMaterial({name,color,map,metalness,roughness});
  }
  const deck=[0xe0ad70,0xc89155,0xdba465,0xd49c63].map((c,i)=>mat(
    ['Worn pine','Amber pitch pine','Clear pine','Sanded pine'][i],c,oak));
  const beam=mat('Chestnut stretchers',0x965d37,oak);
  const frame=mat('Red lead paint on trestles',0xffffff,red);
  const dark=mat('Dark heartwood',0x794c32,oak);
  const iron=mat('Blued steel fittings',0x364950,null,.59,.43);
  const steel=mat('Rubbed metal nosing',0x778487,null,.53,.53);
  const brass=mat('Warm brass hex nuts',0xd3a96a,null,.62,.37);
  const nails=mat('Recessed iron nails',0x464544,null,.45,.47);
  function put(geo,material,point,orientation){
    if(orientation)geo.applyQuaternion(orientation);
    geo.translate(...point.toArray());
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(geo.index?geo.toNonIndexed():geo);
  }
  function rod(a,b,r,material,n=9){
    const p=V(...a),d=V(...b).sub(p);
    put(new THREE.CylinderGeometry(r,r,d.length(),n),material,p.addScaledVector(d,.5),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function rounded(l,h,d,r,m){
    const geo=new RoundedBoxGeometry(l,h,d,1,r);
    if(m.map){
      const uv=geo.getAttribute('uv'),p=geo.getAttribute('position');
      const u=.5+(rand()-.5)*(.97-l/3.1),v=.246+rand()*.508;
      for(let i=0;i<p.count;i++){
        uv.setXY(i,u+p.getX(i)/3.1,v+(p.getY(i)+p.getZ(i))*.99);
      }
    }
    return geo;
  }
  function bar(a,b,h,d,m,r=.009){
    const A=V(...a),x=V(...b).sub(A),l=x.length();A.addScaledVector(x,.5);x.normalize();
    const y=(Math.abs(x.z)<.0001?V(0,0,1).cross(x):x.clone().cross(V(1,0,0))).normalize();
    const z=x.clone().cross(y);
    put(rounded(l,h,d,r,m),m,A,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)));
  }
  const cross=(x,y,z0,z1,h,w,m,r=.009)=>bar([x,y,z0],[x,y,z1],h,w,m,r);
  const rail=(x0,x1,y,z,h,d,m,r=.009)=>bar([x0,y,z],[x1,y,z],h,d,m,r);
  function rivet(x,y,z,side,r=.018){
    rod([x,y,z-.002*side],[x,y,z+.009*side],r*1.6,iron,10);
    rod([x,y,z+.008*side],[x,y,z+.024*side],r,brass,6);
    rod([x,y,z+.023*side],[x,y,z+.027*side],r*.52,steel,8);
  }
  // Sloped legs are trimmed level to meet the ground. Local timber axis = X.
  function foot(x,s,y0,y1,width,thick,m,radius){
    const g=rounded(y1-y0,width,thick,radius,m);
    g.rotateZ(Math.PI/2);
    g.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,-s*.251,0,0));
    const y=(y1+y0)/2;
    put(g,m,V(x,y,s*(.553-.251*y)));
  }
  // Trestles and the carrying grips set just below the deck.
  for(const x of [-1.027,1.027]){
    cross(x,.795,-.434,.434,.122,.162,frame,.012);
    cross(x,.291,-.51,.51,.093,.084,beam);
    for(const s of [-1,1]){
      foot(x,s,.015,.777,.132,.11,frame,.011);
      foot(x,s,0,.085,.143,.12,iron,.006);
      foot(x,s,.566,.738,.146,.12,iron,.006);
      rivet(x,.655,s*.449,s,.023);
      rivet(x,.050,s*.601,s,.016);
      const sign=Math.sign(x);
      const shaft=x+sign*.099;
      rod([x,.294,s*.472],[shaft,.294,s*.472],.02,iron,8);
      const left=x>0?x-.388:x+.112;
      const right=left+.276;
      const z=s*.441;
      for(const pos of [left,right]){
        rail(pos-.026,pos+.026,.748,z,.092,.019,iron,.004);
        rivet(pos,.773,z+s*.01,s,.011);
      }
      const path=new THREE.CatmullRomCurve3([
        V(left,.735,z),V(left,.677,z+s*.068),V(left+.052,.661,z+s*.088),
        V(right-.052,.661,z+s*.088),V(right,.677,z+s*.068),V(right,.735,z)]);
      put(new THREE.TubeGeometry(path,16,.015,7,false),iron,V(0,0,0));
      rod([left+.058,.66,z+s*.088],[right-.058,.66,z+s*.088],.022,beam,10);
    }
    for(const s of [-1,1]){
      // A pair of longitudinal braces leave the central space clear.
      bar([x,.343,.355*s],[x*.489,.742,.355*s],.084,.069,frame,.008);
      rivet(x*.945,.404,.391*s,s,.018);
      rivet(x*.565,.69,.391*s,s,.016);
    }
  }
  for(const s of [-1,1]){
    rail(-1.256,1.277,.773,s*.397,.159,.077,beam,.012);
    rail(-1.264,1.285,.84,s*.399,.029,.085,dark,.005);
    for(const x of [-1.027,1.027]){
      rail(x-.062,x+.062,.771,s*.451,.155,.031,iron,.007);
      rivet(x,.785,s*.467,s,.022);
    }
  }
  // A longitudinal low stretcher and the pair of intermediate deck battens.
  rail(-1.116,1.115,.303,0,.117,.124,dark);
  for(const x of [-.378,.378]){
    cross(x,.807,-.397,.397,.096,.101,beam);
    for(const s of [-1,1])rivet(x,.787,s*.435,s,.015);
  }
  // Independent, foot-worn planks. Iron straps arrest checking at the ends.
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.231;
    rail(-1.36,1.36,.897,z,.086,.223,deck[i],.009);
    for(const x of [-1.028,-.378,.378,1.028]){
      for(const k of [-1,1]){
        rod([x,.938,z+k*.065],[x,.944,z+k*.065],.011,nails,8);
      }
    }
    for(const s of [-1,1]){
      const x=1.338*s;
      rail(x-.031,x+.031,.898,z,.093,.225,iron,.005);
      rail(x-.018,x+.018,.944,z,.006,.206,steel,.002);
      for(const w of [-1,1])rod([x,.944,z+w*.069],[x,.951,z+w*.069],.011,brass,8);
    }
  }
  // Two hooked side stringers with hardwood treads and iron wear strips.
  for(const s of [-1,1]){
    const z=s*.397;
    bar([1.2,.796,z],[1.967,.054,z],.128,.087,frame);
    bar([1.241,.754,z],[1.426,.576,z],.137,.096,iron,.007);
    bar([1.867,.152,z],[1.968,.054,z],.14,.097,iron,.005);
    rail(1.87,2.015,.035,z,.07,.112,iron,.005);
    rivet(1.322,.689,z+s*.05,s,.021);
    rivet(1.93,.094,z+s*.05,s,.014);
  }
  for(const [x,y] of [[1.504,.624],[1.824,.312]]){
    cross(x,y-.035,-.358,.358,.07,.274,deck[1],.009);
    cross(x+.123,y-.008,-.36,.36,.021,.037,steel,.005);
    cross(x+.136,y-.036,-.36,.36,.055,.015,iron,.004);
    for(const s of [-1,1]){
      const z=.302*s;
      rail(x-.122,x+.084,y-.086,s*.326,.042,.081,dark,.006);
      rivet(x-.077,y-.046,s*.445,s,.016);
      for(const dx of [-.07,.051])rod([x+dx,y-.004,z],[x+dx,y+.006,z],.013,nails,8);
    }
  }
  for(const [material,pieces] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(pieces,false).translate(-.326,0,0),material);
    mesh.name=material.name;group.add(mesh);
  }
  return group;
}
