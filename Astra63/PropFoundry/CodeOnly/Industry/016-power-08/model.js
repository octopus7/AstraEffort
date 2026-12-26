import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.69,.21,1];

export function createProp(){
  // Batch permanent parts by finish to keep draw calls low.
  const prop=new THREE.Group(), parts=new Map();
  const V=(...p)=>new THREE.Vector3(...p), tau=Math.PI*2;
  const mat=(name,color,metalness=.33,roughness=.48)=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    parts.set(m,{p:[],n:[],uv:[]});
    return m;
  };
  function put(g,m,center=[0,0,0],q) {
    if(q)g.applyQuaternion(q);
    g.translate(...center);
    const {p,n,uv}=parts.get(m),a=g.attributes,index=g.index;
    for(let i=0;i<(index?.count??a.position.count);i++){
      const j=index?index.getX(i):i;
      p.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      n.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0);
    }
    g.dispose();
  }
  function finish(){
    for (const [m,{p,n,uv}] of parts){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  const axis=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...b).sub(V(...a)).normalize());
  const mid=(a,b)=>a.map((v,k)=>(v+b[k])*.5);
  const len=(a,b)=>V(...a).distanceTo(V(...b));
  const box=(c,s,m,r=0,q)=>put(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,c,q);
  const beam=(a,b,w,d,m,r=0)=>box(mid(a,b),[w,len(a,b),d],m,r,axis(a,b));
  const rod=(a,b,r,m,seg=12,end=r)=>put(new THREE.CylinderGeometry(end,r,len(a,b),seg),m,mid(a,b),axis(a,b));
  const rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function face(m,a,b,c,d){
    const normal=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize();
    const {p,n,uv}=parts.get(m);
    p.push(...a,...b,...c); uv.push(0,0,1,0,1,1);
    for(let i=0;i<3;i++) n.push(...normal);
    if(d){p.push(...a,...c,...d); uv.push(0,0,1,1,0,1);
      for(let i=0;i<3;i++) n.push(...normal);}
  }

  prop.name='Prairie pump • galvanized eighteen-sail wheel';
  const iron=mat('Blue spruce angle iron',0x30545b,.57);
  const edge=mat('Worn steel edges',0x789594,.62,.41);
  const dark=mat('Oiled steel',0x33414a,.68);
  const enamel=mat('Bottle green pump enamel',0x1d6965,.39,.34);
  const red=mat('Vermilion safety paint',0xb73b24,.27,.41);
  const rust=mat('Weathered oxide paint',0x943629,.46);
  const brass=mat('Brushed brass',0xd69b46,.64,.32);
  const copper=mat('Antique copper',0xb66b3b,.65,.38);
  const wood=mat('Sun cured oak',0xb7804b,.05,.67);
  const oak=mat('Sawn oak',0x95613c,.03,.73);
  const blades=[mat('Warm galvanized steel',0xe3dbbf,.39),mat('Worn ivory paint',0xece4c8,.27),mat('Zinc bloom',0xc7cabc,.44)];
  const band=mat('Cream pinstripe',0xffe6a9,.22);
  const bore=mat('Inside of pipe',0x211e1c,.1,.86);
  const cyl=(x,z,lo,hi,r,m,seg=16,end=r)=>rod([x,lo,z],[x,hi,z],r,m,seg,end);
  function bend(points,r,m){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false);
    put(new THREE.TubeGeometry(path,points.length*3,r,10),m);
  }
  // Tapered four-bay truss. The upper deck stays clear of the swept circle.
  const spread=y=>1.19-.163*y;
  const levels=[.26,1.83,3.13,4.15,5.55];
  for(const i of [-1,1])for(const k of [-1,1]){
    const x=i*spread(.17),z=k*spread(.17);
    box([x,.052,z],[.35,.104,.35],dark,.019);
    box([x,.132,z],[.246,.086,.246],rust,.01);
    for(const dx of [-1,1])for(const dz of [-1,1])
      cyl(x+dx*.126,z+dz*.126,.104,.139,.029,brass,6);
    const leg=y=>[i*spread(y),y,k*spread(y)];
    beam(leg(.12),leg(5.6),.117,.117,iron,.012);
    beam(leg(.15),leg(.48),.162,.162,iron,.016);
    beam([x+i*.055,.17,z+k*.055],[i*(spread(5.52)+.055),5.52,k*(spread(5.52)+.055)],.019,.019,edge);
    for(const y of levels){
      box(leg(y),[.174,.156,.174],enamel,.012);
      const s=spread(y);
      rod([i*s,y,k*(s+.075)],[i*s,y,k*(s+.11)],.035,brass,6);
      rod([i*(s+.075),y,k*s],[i*(s+.11),y,k*s],.035,brass,6);
    }
  }
  for(let f=0;f<4;f++){
    const at=(s,y,o=0)=>{
      const a=s*spread(y),b=spread(y)+o;
      return [[a,y,b],[b,y,-a],[-a,y,-b],[-b,y,a]][f];
    };
    levels.forEach((y,j)=>{
      if(f!==0||j>0)beam(at(-1,y),at(1,y),.071,.077,iron);
      if(!j)return;
      const lo=levels[j-1];
      if(!f&&j===1){
        for(const s of [-1,1])beam(at(s,1.09),at(s*.32,y),.069,.066,iron);
      } else {
        beam(at(-1,lo,.008),at(1,y,.008),.051,.05,edge);
        beam(at(1,lo,-.025),at(-1,y,-.025),.054,.051,iron);
        const c=mid(at(-1,lo),at(1,y));
        rod(c,[c[0]+[0,1,0,-1][f]*.073,c[1],c[2]+[1,0,-1,0][f]*.073],.051,dark,8);
      }
    });
  }
  for(const z of [-.19,.19]){
    beam([1.257,.19,z],[.544,4.18,z],.048,.048,rust);
    for(const y of [1.83,3.13])beam([spread(y),y,z],[spread(y)+.11,y,z],.045,.044,iron);
  }
  for(let i=0;i<13;i++){
    const y=.35+.295*i;
    rod([1.289-.179*y,y,-.216],[1.289-.179*y,y,.216],.022,edge,8);
  }
  for(const s of [-1,1]){
    beam([s*.48,4.076,-.77],[s*.48,4.076,.76],.071,.1,iron);
    beam([s*.242,4.076,-.77],[s*.242,4.076,.76],.062,.071,iron);
    beam([s*spread(3.18),3.18,-spread(3.18)],[s*.85,4.1,-.66],.07,.07,iron);
  }
  for(let i=-4;i<=4;i++){
    const z=i*.168;
    if(!i||Math.abs(i)===1){
      box([-.552,4.161,z],[.685,.085,.157],i?wood:oak,.009);
      box([.36,4.161,z],[.308,.085,.157],i?wood:oak,.009);
    }else box([0,4.161,z],[1.79,.085,.157],i%2?oak:wood,.009);
  }
  // Rising main, stuffing box, pump rod and gooseneck outlet.
  cyl(0,0,0,.072,.327,dark,16);
  cyl(0,0,.072,.191,.28,enamel,16,.197);
  cyl(0,0,.191,1.05,.167,enamel,20);
  cyl(0,0,.257,.8,.175,iron,20,.15);
  cyl(0,0,1.04,1.206,.203,enamel,20,.104);
  for(const [y,r,h,m] of [[.17,.235,.076,brass],[.282,.191,.055,edge],[.785,.195,.068,enamel],[1.05,.22,.069,red],[1.205,.12,.09,brass],[1.295,.084,.065,dark]]){
    cyl(0,0,y,y+h,r,m,20);
  }
  for(let i=0;i<8;i++){
    cyl(.246*Math.cos(tau*i/8),.246*Math.sin(tau*i/8),.092,.151,.028,dark,6);
  }
  cyl(0,0,1.321,5.875,.034,brass,10);
  for (const y of [1.83,3.13,4.155,5.55]){
    beam([-spread(y),y,0],[spread(y),y,0],.063,.082,dark);
    cyl(0,0,y-.09,y+.09,.081,copper,10);
  }
  bend([[0,.938,0],[0,.938,.197],[0,.999,.41],[0,.963,.596],[0,.869,.675],[0,.751,.675]],.085,copper);
  rod([0,.94,.152],[0,.94,.245],.119,brass,14);
  cyl(0,.675,.72,.803,.109,brass,16);
  cyl(0,.675,.714,.725,.076,bore,16);
  rod([.117,.645,0],[.329,.645,0],.048,brass);
  put(new THREE.TorusGeometry(.152,.022,7,20),red,[.341,.645,0],rot(0,tau/4));
  for(let i=0;i<3;i++){
    const a=tau*i/3;
    rod([.341,.645,0],[.341,.645+.15*Math.sin(a),.15*Math.cos(a)],.013,rust,6);
  }
  rod([.312,.645,0],[.379,.645,0],.044,brass,6);

  // Swivel gearbox and folded sheet-metal vane.
  const cy=6.217;
  box([0,5.56,0],[.737,.106,.737],iron,.015);
  cyl(0,0,5.597,5.679,.348,dark,20);
  cyl(0,0,5.677,5.75,.298,brass,20);
  cyl(0,0,5.749,6.1,.265,enamel,20,.177);
  box([0,cy-.051,0],[.461,.502,.932],enamel,.096);
  box([0,cy+.148,0],[.503,.121,.98],rust,.048);
  for (const s of [-1,1]){
    rod([s*.224,cy-.043,0],[s*.278,cy-.043,0],.172,iron,16);
    rod([s*.279,cy-.043,0],[s*.295,cy-.043,0],.119,brass,10);
  }
  rod([0,cy,.358],[0,cy,.961],.108,dark,20);
  for(const s of [-1,1]){
    rod([s*.182,cy+.013,-.29],[s*.048,cy+.082,-3.62],.044,iron,8);
    rod([s*.146,cy-.17,-.31],[s*.053,cy+.024,-2.095],.027,edge,8);
  }
  rod([0,cy,-1.02],[0,cy+.57,-2.87],.032,iron,8);
  function fin(points,width,m){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.008,bevelSize:.012,bevelSegments:1});
    put(g,m,[-width*.5,cy,0],rot(0,tau/4));
  }
  fin([[1.85,-.17],[3.64,-.619],[3.95,-.507],[3.95,.705],[3.693,.824],[1.85,.31]],.057,red);
  fin([[1.98,-.11],[3.481,-.48],[3.481,.67],[1.98,.247]],.079,blades[0]);
  fin([[3.59,-.512],[3.678,-.53],[3.678,.733],[3.59,.708]],.079,band);
  for(const d of [2.13,2.86,3.4,3.81]){
    rod([-.11,cy+.065,-d],[.11,cy+.065,-d],.037,brass,6);
  }
  // Each sail is cambered across its chord and has a folded return at both ends.
  const hubZ=.877;
  const wheel=(t,r,d=0)=>[r*Math.cos(t),cy+r*Math.sin(t),hubZ+d];
  const shaft=(r,lo,hi,m,n=24,end=r)=>rod(wheel(0,0,lo),wheel(0,0,hi),r,m,n,end);
  for(const r of [.788,1.757]){
    put(new THREE.TorusGeometry(r,.031,6,54),dark,wheel(0,0,-.106));
  }
  for (let k=0;k<6;k++){
    const t=tau*k/6+.11;
    for (const s of [-1,1]){
      rod(wheel(t,.14,-.17),wheel(t+s*.238,.788,-.103),.044,iron,8);
      rod(wheel(t+s*.238,.788,-.103),wheel(t+s*.126,1.76,-.103),.028,iron,8);
    }
    rod(wheel(t,.154,.101),wheel(t,.79,-.091),.035,edge,8);
  }
  for(let k=0;k<18;k++){
    const t=tau*k/18, shade=blades[[0,1,0,2,1,0][k%6]];
    const point=(v,u,h=0)=>{
      const r=.705+v*1.277;
      const a=t+(v-.5)*.033+u*(.138+.014*v-(v===1?.012:0));
      return wheel(a,r,.022+.115*u-.041*u*u+h);
    };
    const stations=[0,.788,.826,.96,1];
    for(let j=0;j<4;j++){
      const a=stations[j],b=stations[j+1],paint=[shade,band,red,red][j];
      for(let i=0;i<4;i++){
        const u=i*.5-1,v=u+.5,h=-.024;
        face(paint,point(a,u),point(b,u),point(b,v),point(a,v));
        face(paint,point(a,v,h),point(b,v,h),point(b,u,h),point(a,u,h));
        if(!j)face(edge,point(0,u,h),point(0,u),point(0,v),point(0,v,h));
        if(j===3)face(rust,point(1,u),point(1,u,h),point(1,v,h),point(1,v));
      }
      face(edge,point(a,1),point(b,1),point(b,1,-.024),point(a,1,-.024));
      face(edge,point(a,-1,-.024),point(b,-1,-.024),point(b,-1),point(a,-1));
    }
    for(const v of [.064,.824])rod(point(v,0,-.128),point(v,0,.021),.028,dark,6);
  }
  shaft(.27,-.214,-.118,red);
  shaft(.22,-.123,.128,rust);
  shaft(.274,.1,.161,red);
  shaft(.237,.16,.251,red,24,.165);
  shaft(.112,.249,.298,brass,16,.088);
  shaft(.067,.29,.337,dark,6);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    rod(wheel(a,.207,.177),wheel(a,.207,.223),.027,brass,6);
  }
  return finish();
}
