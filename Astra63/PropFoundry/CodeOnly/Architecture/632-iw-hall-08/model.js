import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Footbridge canopy. Repeat at 4 m along X, flush at X = ±2 m. Y = 0 is
// the deck, posts on Z = ±1.20 m. 3.16 m over 180 mm gutters, 3.40 m crown.
export const view=[.88,.485,1];

export function createProp(){
  const root=new THREE.Group();root.name='Railway footbridge canopy';
  const PI=Math.PI,V=THREE.Vector3;
  const material=(name,color,roughness=.53,metalness=.27)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const enamel=material('Deep teal railway enamel',0x255052),
        sea=material('Green iron edge mouldings',0x35766e,.44),
        dark=material('Iron web and shaded returns',0x1c3638,.61),
        bronze=material('Aged brass fasteners',0xcd9242,.41,.59),
        cream=material('Ivory painted fascia',0xe3d0a4,.61,.06),
        warm=material('Ochre edge lining',0xc39150,.54),
        underside=material('Tin lined underside',0x738780,.74,.19),
        copper=material('Weathered copper roof',0x528d80,.64,.32),
        copperAlt=material('Patinated copper sheets',0x609886,.62,.24),
        seam=material('Standing seams',0x82af96,.52,.35),
        pavement=material('Iron socket feet',0x405355,.51,.4),
        glass=material('Blue green rolled glazing',0x9dd2da,.21,.05);
  glass.transparent=true;glass.opacity=.61;glass.side=THREE.DoubleSide;glass.depthWrite=false;
  const bins=new Map();
  function put(geom,mat,x=0,y=0,z=0,rot){
    if(rot)geom.applyQuaternion(rot);
    geom.translate(x,y,z);
    if(!geom.index)geom.setIndex(Array.from({length:geom.attributes.position.count},(_,k)=>k));
    if(!bins.has(mat))bins.set(mat,[]);bins.get(mat).push(geom);
  }
  function box(x,y,z,w,h,d,mat,r=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  }
  const axisY=new V(0,1,0);
  function rod(from,to,r,m,n=8){
    const a=new V(...from),b=new V(...to),delta=b.clone().sub(a),mid=a.lerp(b,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(axisY,delta.clone().normalize());
    put(new THREE.CylinderGeometry(r,r,delta.length(),n),m,mid.x,mid.y,mid.z,q);
  }
  function strap(a,b,w,d,m){
    const from=new V(...a),to=new V(...b),v=to.clone().sub(from),mid=from.lerp(to,.5);
    put(new THREE.BoxGeometry(w,v.length(),d),m,mid.x,mid.y,mid.z,
      new THREE.Quaternion().setFromUnitVectors(axisY,v.normalize()));
  }
  function mould(points,m,r,n=12){
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new V(...a))),n,r,7);
    put(g,m);
  }
  function panel(nu,nv,fn,m,flip=false){
    const pos=[],uv=[],ix=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,k=j*(nu+1)+i,t=k+nu+1;
      pos.push(...fn(u,v));uv.push(u,v);
      if(i<nu&&j<nv)ix.push(...(flip?[k,k+1,t,k+1,t+1,t]:[k,t,k+1,k+1,t,t+1]));
    }
    const g=new THREE.BufferGeometry();g.setIndex(ix);
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();put(g,m);
  }

  // Rolled sections swept on circular centres. End and soffit surfaces
  // are real cut faces so the canopy can terminate as well as repeat.
  function vault(x,w,cy,cz,r,t,a,b,m,steps,lining=m){
    const point=(u,v,h)=>[x+(u-.5)*w,cy+h*Math.cos(a+(b-a)*v),cz+h*Math.sin(a+(b-a)*v)];
    panel(m===copper||m===copperAlt?8:1,steps,(u,v)=>point(u,v,r),m);
    if(!t)return;
    panel(1,steps,(u,v)=>point(u,v,r-t),lining,true);
    for(const k of [0,1]){
      panel(1,steps,(u,v)=>point(k,v,r-t+t*u),m,!!k);
      panel(1,1,(u,v)=>point(u,k,r-t+t*v),m,!!k);
    }
  }
  const R=1.82,C=1.51,A=.915,S=.397;
  for(let i=0;i<8;i++){
    const x=-1.75+i*.5;
    for(const s of [-1,1]){
      const [a,b]=s>0?[S,A]:[-A,-S];
      vault(x,.5,C,0,R,.025,a,b,i%3===0?copperAlt:copper,7,underside);
    }
    vault(x,.5,C,0,R-.015,0,-S,S,glass,12);
  }
  for(let i=0;i<=8;i++){
    const w=(i===0||i===8)?.042:.033;
    const x=Math.max(-2+w/2,Math.min(2-w/2,i*.5-2));
    vault(x,w,C,0,R+.024,.068,-A,A,i===0||i===8?sea:enamel,22);
    for(const s of [-1,1]){
      const [a,b]=s>0?[S,A]:[-A,-S];
      vault(x,w*.56,C,0,R+.034,.013,a,b,seam,7);
    }
  }
  for(const a of [-S,0,S]){
    const y=C+(R+.006)*Math.cos(a),z=(R+.006)*Math.sin(a);
    rod([-2,y,z],[2,y,z],a===0?.039:.034,sea,12);
    rod([-2,y+.031,z],[2,y+.031,z],.012,a===0?bronze:seam);
  }
  for(const s of [-1,1]){
    const z=s*1.2;
    box(0,2.532,z,4,.173,.124,enamel);
    box(0,2.635,z,4,.052,.191,sea);
    box(0,2.437,z,4,.039,.183,sea);
    box(0,2.415,z,4,.011,.15,warm);
    box(0,2.67,z,4,.065,.131,dark);
    // The U-shaped gutter has a rolled outer bead and exposed hangers.
    vault(0,4,2.615,s*1.484,.09,.011,PI*.5,PI*1.5,sea,10,dark);
    for(const t of [-1,1]){
      const edge=s*1.484+t*.086;
      rod([-2,2.615,edge],[2,2.615,edge],.011,t===s?seam:enamel,8);
    }
    for(let k=0;k<8;k++){
      const x=k*.5-1.75;
      vault(x,.034,2.615,s*1.484,.099,.012,PI*.5,PI*1.5,bronze,8);
      strap([x,2.554,s*1.25],[x,2.543,s*1.472],.037,.035,enamel);
    }
    // Pierced timber valance, sawn as an uninterrupted row of scallops.
    const fascia=new THREE.Shape();
    fascia.moveTo(-2,2.619);fascia.lineTo(2,2.619);fascia.lineTo(2,2.29);
    for(let k=0;k<16;k++){
      const x=2-k*.25;
      fascia.lineTo(x-.035,2.29);fascia.bezierCurveTo(x-.046,2.434,x-.204,2.434,x-.215,2.29);
      fascia.lineTo(x-.25,2.29);
      const hole=new THREE.Path();hole.absarc(x-.125,2.45,.023,0,PI*2,true);fascia.holes.push(hole);
    }
    fascia.closePath();
    const fg=new THREE.ExtrudeGeometry(fascia,{depth:.024,steps:1,curveSegments:5,bevelEnabled:false});
    put(fg,cream,0,0,s*1.357-.012);
    box(0,2.563,s*1.373,4,.054,.019,enamel);
    box(0,2.531,s*1.384,4,.011,.011,warm);
    for(let k=1;k<16;k++){
      const x=2-k*.25;
      rod([x,2.336,s*1.366],[x,2.336,s*1.389],.012,bronze);
    }
  }

  function casting(x,z,profile,m,n=12){
    put(new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,x,0,z);
  }
  for(const sx of [-1,1]){
    const x=sx*1.68;
    for(const sz of [-1,1]){
      const z=sz*1.2;
      box(x,.028,z,.29,.056,.29,pavement,.013);
      box(x,.067,z,.207,.035,.207,enamel,.008);
      for(const a of [-1,1])for(const b of [-1,1]){
        const X=x+a*.109,Z=z+b*.109;
        rod([X,.054,Z],[X,.078,Z],.021,bronze,6);
      }
      casting(x,z,[[.109,.077],[.109,.10],[.096,.117],[.09,.16],[.086,.382],[.098,.398],[.095,.422],[.081,.44],[.066,.475],[.061,.5],[.054,1.868],[.071,1.9],[.071,1.954],[.067,1.97],[.066,2.26],[.097,2.36],[.126,2.38],[.126,2.405]],enamel);
      casting(x,z,[[.098,.14],[.1,.153],[.098,.168],[.094,.18],[.09,.37],[.098,.381],[.098,.397]],sea,8);
      for(const [y,r] of [[.122,.102],[.411,.099],[1.907,.075],[2.303,.093]]){
        casting(x,z,[[r-.015,y-.016],[r,y-.01],[r,y+.009],[r-.012,y+.014]],bronze);
      }
      for(let j=0;j<6;j++){
        const a=PI*j/3;
        rod([x+.058*Math.sin(a),.478,z+.058*Math.cos(a)],[x+.052*Math.sin(a),1.873,z+.052*Math.cos(a)],.008,sea,5);
      }
      box(x,2.4,z,.263,.04,.263,sea,.009);
      // Ornamental quarter braces under the longitudinal girder.
      mould([[x,1.942,z],[x-sx*.105,2.14,z],[x-sx*.303,2.316,z],[x-sx*.585,2.405,z],[x-sx*.729,2.43,z]],enamel,.032);
      put(new THREE.TorusGeometry(.103,.019,6,16),sea,x-sx*.171,2.279,z);
      rod([x-sx*.171,2.279,z-.021],[x-sx*.171,2.279,z+.021],.029,bronze);
      for(const s of [-1,1])strap([x-sx*.171,2.279,z],[x-sx*.171+s*.067,2.279+s*.08,z],.018,.025,sea);
      // Curved transverse knee returns stay above pedestrian headroom.
      mould([[x,1.966,z],[x,2.18,z-sz*.085],[x,2.451,z-sz*.253],[x,2.655,z-sz*.5],[x,2.74,z-sz*.636]],sea,.035);
      strap([x,2.344,z],[x,2.595,z-sz*.335],.063,.043,enamel);
    }
    // Riveted bow truss and radial lattice below the glass lantern.
    vault(x,.137,C,0,1.778,.076,-.867,.867,enamel,26);
    vault(x,.159,C,0,1.719,.026,-.87,.87,sea,26);
    vault(x,.126,.737,0,2.114,.074,-.626,.626,enamel,20);
    vault(x,.143,.737,0,2.057,.026,-.626,.626,sea,20);
    for(let k=0;k<=14;k++){
      const z=1.18*(k/7-1),low=.737+Math.sqrt(2.114**2-z*z),high=C+Math.sqrt(1.71**2-z*z);
      if(k%2===0)strap([x,low-.016,z],[x,high+.006,z],.055,.033,sea);
      if(k<14){
        const next=1.18*((k+1)/7-1),h=C+Math.sqrt(1.71**2-next*next),l=.737+Math.sqrt(2.114**2-next*next);
        strap([x,k%2?high:low,z],[x,k%2?l:h,next],.044,.031,sea);
      }
      if(k%2===0){
        rod([x-.076,low-.029,z],[x+.076,low-.029,z],.014,bronze);
      }
    }
    rod([x-.04,3.028,0],[x+.04,3.028,0],.161,enamel,16);
    rod([x-.052,3.028,0],[x+.052,3.028,0],.127,bronze,16);
    rod([x-.061,3.028,0],[x+.061,3.028,0],.101,sea,16);
    rod([x-.072,3.028,0],[x+.072,3.028,0],.048,cream,12);
  }
  for(const [m,geos] of bins){
    const g=mergeGeometries(geos,false),p=g.attributes.position;
    const colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const tone=.975+.022*Math.sin(x*24.8+z*5.1)*Math.cos(y*12.6-z*8.1)-.13*Math.max(0,1-y/.39);
      if(m===copper||m===copperAlt){
        const seamShade=Math.pow(Math.abs(Math.cos(x*2*PI)),20);
        const oxide=Math.sin(x*59+Math.sin(y*16+z*6))*Math.cos(3.2*z+8*x);
        const tint=tone*(.95-.18*seamShade+.064*oxide);
        colors.push(tint+.024*oxide,tint,tint-.038*oxide);
      }else colors.push(tone,tone,tone*.99);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));m.vertexColors=true;
    for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Invalid '+m.name+' geometry');
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
