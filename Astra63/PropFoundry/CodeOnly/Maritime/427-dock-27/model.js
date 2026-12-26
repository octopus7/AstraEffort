import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Loaded square cargo sling. The bottom mesh rests at deck level.
export const view=[.556,.427,1];
export function createProp(){
  const P = Math.PI, tau = 2*P;
  const v = a => new THREE.Vector3(...a);
  const bins = new Map();
  function mat(name,color,roughness=.62,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index) g=g.toNonIndexed();
    g.clearGroups();
    if(Array.isArray(rot)) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    else g.applyQuaternion(rot);
    g.translate(...p);
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,r=[0,0,0]){
    piece(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,r);
  }
  function rod(m,a,b,R,r=R,n=12){
    const d=v(b).sub(v(a));
    piece(m,new THREE.CylinderGeometry(r,R,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  }
  function pipe(m,pts,r,n=16,k=7){
    piece(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),n,r,k,false));
  }
  function ring(m,p,R,r,rot=[P/2,0,0],n=24,arc=tau){
    piece(m,new THREE.TorusGeometry(R,r,7,n,arc),p,rot);
  }
  function finish(){
    const prop=new THREE.Group();
    for(const [m,parts] of bins){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    const ground=new THREE.Box3().setFromObject(prop,true).min.y;
    for(const member of prop.children)member.geometry.translate(0,-ground,0);
    return prop;
  }

  const flax=mat('Sun bleached hemp rope',0xe1ae69,.83);
  const twine=mat('Dressed hemp rope',0xc88e4c,.84);
  const knots=mat('Oiled sheet bends',0xa96934,.78);
  const ropeDark=mat('Spun sisal',0xb4763f,.76);
  const tar=mat('Tarred whippings',0x563a2c,.83);
  const leather=mat('Oxide tanned chafe sleeves',0x934831,.63);
  const steel=mat('Forged lifting ring',0x485c69,.38,.53);
  const polish=mat('Bright metal at hook',0x9ba5a1,.31,.71);
  const seam=mat('Sack mouth and seams',0x473629,.82);
  const canvas=mat('Heavy brown jute',0x8c5233,.9);
  const buff=mat('Flour sack tow',0xbd915d,.91);
  const stripe=mat('Wine red woven stripes',0xa34836,.85);
  const indigo=mat('Indigo woven stripes',0x334d55,.86);
  const green=mat('Pine crate in worn bottle green',0x225557,.61);
  const worn=mat('Verdegris scuffing',0x427572,.72);
  const cedar=mat('Red cedar crate',0x8b4e2c,.76);
  const lath=mat('Oak packing laths',0xb67543,.72);
  const band=mat('Packing hoops',0x354450,.52,.44);
  const signs=[-1,1];

  // Two shipping cases with skids and bracing. No pallet under this load.
  function crate(cx,cz,w,d,h,m,m2){
    const y=.071;
    box(seam,[cx,y+h*.5,cz],w-.078,h-.062,d-.077,.023);
    for(const s of signs){
      for(let k=0;k<4;k++){
        const q=y+h*(k+.5)/4;
        box(m,[cx,q,cz+s*(d/2-.037)],w-.058,h*.25-.009,.042);
        box(m,[cx+s*(w/2-.037),q,cz],.04,h*.25-.009,d-.066);
      }
      for(const t of signs){
        box(m2,[cx+t*(w/2-.065),y+h*.5,cz+s*(d/2-.017)],.093,h,.047);
        box(m2,[cx,y+h/2+t*(h/2-.056),cz+s*(d/2-.017)],w-.202,.084,.052);
        box(m2,[cx+s*(w/2-.017),y+h/2+t*(h/2-.056),cz],.053,.085,d-.084);
        box(band,[cx+s*(w/2-.019),y+h/2,cz+t*d*.288],.044,h,.054);
      }
      box(m2,[cx,y+h*.492,cz+s*(d/2-.016)],Math.hypot(w-.204,h-.191),.077,.046,0,
        [0,0,Math.atan2(h-.191,w-.204)*Math.sign(cx)]);
    }
    box(m,[cx,y+h-.021,cz],w-.043,.042,d-.036);
    return y+h;
  }
  const l=crate(-.368,.009,.719,.992,.633,green,worn);
  const r=crate(.368,-.014,.719,.994,.741,cedar,lath);
  // Shaped cloth, bunched at the neck and sewn with two narrow merchant stripes.
  function sack(x,y,z,w,d,h,lean,colour,dyed,phase){
    const levels=[
      [0,.752],[.061,.926],[.161,1],[.31,1.039],[.46,1.023],[.542,1.004],
      [.572,.996],[.601,.99],[.681,.947],[.764,.864],[.838,.695],[.913,.403],
      [.965,.243],[1,.195],[1.021,.201],[1.066,.309],[1.119,.38],[1.125,.206],[1.074,.038]
    ];
    const rows=levels.map(([q,k])=>{
      const neck=Math.max(0,q-.73)*.83;
      const puff=q<.91?.77:.951;
      const signpow=a=>Math.sign(a)*Math.abs(a)**puff;
      return Array.from({length:24},(_,j)=>{
        const a=j*P/12;
        const shade=1+(.022+neck*.46)*Math.sin(7*a+phase+q*.73)
          +.029*Math.cos(a*3+q*3.5)+neck*.31*Math.sin(11*a+.418);
        const xF=x+q*q*lean+w*k*shade*signpow(Math.sin(a));
        const zF=z+.07*q*Math.sin(q*3+phase)+d*k*shade*signpow(Math.cos(a));
        const yF=y+h*(q+(.012+.058*neck)*Math.cos(a*4+q*1.34+phase));
        return [xF,yF,zF];
      });
    });
    function direction(i,j){
      const u=v(rows[i][(j+1)%24]).sub(v(rows[i][(j+23)%24]));
      const w=v(rows[Math.min(rows.length-1,i+1)][j]).sub(v(rows[Math.max(0,i-1)][j]));
      return u.cross(w).normalize().toArray();
    }
    for(let i=1;i<rows.length;i++){
      const pos=[],uv=[],idx=[],norm=[];
      for(let j=0;j<24;j++){
        pos.push(...rows[i-1][j],...rows[i][j]);uv.push(j/24,0,j/24,1);
        norm.push(...direction(i-1,j),...direction(i,j));
        const k=j*2,b=(k+2)%48;
        idx.push(k,b,k+1,k+1,b,b+1);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
      g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
      piece(i===6||i===8?dyed:i===18?seam:colour,g);
    }
    const X=x+lean,Z=z+.07*Math.sin(3+phase),Y=y+h;
    for(let j=0;j<4;j++)ring(j===0||j===3?tar:knots,[X,Y-.024+j*.014,Z],.093,.011,[P/2,0,0],13);
    pipe(tar,[[X+.043,Y,Z+.078],[X+.128,Y-.013,Z+.087],[X+.132,Y-.097,Z+.133],[X+.191,Y-.128,Z+.164]],.008,9,5);
    pipe(knots,[[X+.049,Y,Z+.078],[X+.067,Y-.012,Z+.128],[X+.066,Y-.062,Z+.157]],.01,6,5);
    pipe(colour,rows.slice(1,13).map(row=>row[2]),.006,13,5);
  }
  sack(-.369,l,-.028,.371,.46,.891,.072,buff,stripe,.213);
  sack(.373,r,.023,.375,.458,.686,-.092,canvas,indigo,2.34);

  // Staggered rows of knots. Underneath, the two rope families turn up
  // and over the corners of the cases before converging on four pendants.
  const ribs=[
    [.272,.21,.031,0],[.533,.419,.046,0],[.817,.59,.074,.002],
    [.825,.581,.187,.002],[.824,.578,.367,.004],[.822,.58,.545,.008],
    [.825,.584,.719,.02],[.823,.588,.897,.044],[.805,.557,1.039,.117],
    [.752,.533,1.166,.19],[.692,.478,1.267,.296]
  ];
  const N=16;
  function node(j,t){
    const [w,d,h,lift]=ribs[j];
    const u=(t+2*N)%N/4,i=Math.floor(u),p=2*(u-i)-1;
    const taper=1-.083*p**8;
    const x=[p,1,-p,-1][i],z=[1,-p,-1,p][i];
    const f=.5+.5*Math.cos(tau*u);
    const swell=1+.009*Math.sin(u*3*P+j*.743);
    return v([w*x*taper*swell,h+lift*f+.004*Math.cos(tau*.75*u+j),d*z*taper*swell]);
  }
  for(const s of signs){
    for(let j=0;j<N;j++){
      const pts=[];
      for(let k=0;k<ribs.length;k++){
        const p=node(k,j+s*k/2);
        // Separate the two families by a fraction of the rope width.
        const axis=v([p.x**3,-Math.max(0,.41-.113*k),p.z**3*1.6]).normalize();
        const offset=(k%2?1:-1)*s*.006;
        pts.push(p.addScaledVector(axis,offset));
      }
      piece(s<0?flax:twine,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),22,.0185,6,false));
    }
  }
  // Opposed tucks across the belly and a seized centre.
  for(let j=0;j<8;j++){
    const p=node(0,j),q=node(0,j+8);
    rod(j%2?twine:flax,p.toArray(),q.toArray(),.015,.015,6);
  }
  for(let k=0;k<ribs.length;k++){
    for(let j=0;j<N;j++){
      const t=j+k/2;
      const p=node(k,t);
      const axis=node(k===10?10:k+1,t+.5).sub(node(k>0?k-1:0,t-.5)).normalize();
      const rot=new THREE.Quaternion().setFromUnitVectors(v([0,0,1]),axis);
      const bend=new THREE.TorusGeometry(.022,.0141,4,5);
      bend.scale(1.161,1,.883);
      piece(k%2?knots:ropeDark,bend,p.toArray(),rot);
    }
  }
  const edge=Array.from({length:N*4},(_,i)=>node(10,i/4));
  piece(ropeDark,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge,true),80,.029,7,true));
  // Hand-spliced bridle. Three strands of laid rope from each ear of the net.
  function bridle(a,b){
    const e=v(b).sub(v(a)).normalize();
    const U=e.clone().cross(v([0,0,1])).normalize(),V=e.clone().cross(U).normalize();
    const along=t=>v(a).lerp(v(b),t);
    for(let j=0;j<3;j++){
      const path=[];
      for(let k=0;k<=50;k++){
        const t=k/50,q=tau*(5.5*t+j/3);
        path.push(along(t).addScaledVector(U,.014*Math.cos(q)).addScaledVector(V,.014*Math.sin(q)));
      }
      piece([flax,twine,ropeDark][j],new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),50,.0158,5,false));
    }
    for(const q of [.042,.89]){
      rod(leather,along(q).toArray(),along(q+.067).toArray(),.038,.036,9);
      for(const t of [q-.005,q+.059])rod(tar,along(t).toArray(),along(t+.014).toArray(),.04,.041,9);
    }
  }
  for(let j=0;j<4;j++){
    const p=node(10,4*j),sx=Math.sign(p.x),sz=Math.sign(p.z);
    bridle(p.toArray(),[.127*sx,2.321,.139*sz]);
    pipe(knots,[node(10,4*j-.258).toArray(),p.toArray(),node(10,4*j+.258).toArray()],.037,7,6);
  }
  // Ropes pass over the lower bow of the master link, below the hook opening.
  ring(steel,[0,2.588,0],.163,.035,[0,0,0],32);
  ring(polish,[0,2.588,0],.163,.0357,[0,0,1.18],10,.852);
  for(const s of signs){
    pipe(twine,[[s*.127,2.321,.139],[s*.101,2.424,.08],[s*.085,2.502,.048],
      [s*.081,2.513,0],[s*.085,2.502,-.048],[s*.101,2.424,-.08],[s*.127,2.321,-.139]],.028,17,7);
  }
  return finish();
}
