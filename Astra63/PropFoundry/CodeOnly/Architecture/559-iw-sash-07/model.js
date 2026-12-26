import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Decorated jack arch for a 1.60 x 1.60 m window. Sill origin (0,0,0),
// soffit y=1.60, 0.20 m bearing per jamb, 0.35 m wall thickness. Street faces +Z.
export const view = [.39,.365,1];
export function createProp() {
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI, both = [-1,1];
  const group = new THREE.Group(), parts = new Map();
  const frame = new THREE.Matrix4().makeTranslation(0,1.60,0);
  const paint = (name, color, roughness=.78, metalness=0, map=null) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness, map, vertexColors:true});
  function put(m,g,p,q,shade=1) {
    if(g.index) g = g.toNonIndexed();
    if(q) g.applyQuaternion(q.isQuaternion ? q : new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p).applyMatrix4(frame);
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n*3).fill(shade);
    if(m.map) {
      const {position:v,normal:t,uv}=g.attributes;
      for(let i=0;i<n;i++) {
        const x=v.getX(i),y=v.getY(i)-1.6,z=v.getZ(i);
        const up=Math.abs(t.getY(i))>.65, side=Math.abs(t.getX(i))>.65;
        uv.setXY(i,(side?z:x)*1.69,(up?z:y)*1.69);
        const occlusion=THREE.MathUtils.clamp((.385-y)*9+.22,.61,1);
        const a=shade*(z>.247||y>.38?1:occlusion)*(.98+.035*Math.cos(25*x+2*z));
        c.set([a,a,a],i*3);
      }
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,q=null,s=1) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,q,s);
  }
  function rod(m,a,b,r,n=10,r2=r,s=1) {
    const u=V(...a), v=V(...b), t=v.clone().sub(u);
    put(m,new THREE.CylinderGeometry(r2,r,t.length(),n),u.lerp(v,.5).toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t.normalize()),s);
  }
  function ring(m,p,r,t,q=null,n=20,k=6) {
    put(m,new THREE.TorusGeometry(r,t,k,n),p,q);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    return group;
  }
  group.name='Scallop keystone lintel';
  let seed=559;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function limestone() {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#f9f7f1';c.fillRect(0,0,512,512);
    for(let i=0;i<390;i++){
      const x=rand()*512,y=rand()*512;
      c.fillStyle=i%3?'#8258250c':'#c7a7891b';
      c.beginPath();c.ellipse(x,y,rand()*23+2,rand()*7+2,.04,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<21100;i++) {
      c.fillStyle=['#91735821','#4c35271d','#fffcf6c2','#b1855e51'][i%4];
      const r=rand()**5*2+.41;
      c.fillRect(rand()*512,rand()*512,r*1.6,r);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
    map.colorSpace=THREE.SRGBColorSpace;return map;
  }
  const grain=limestone();
  const stone=paint('Bath limestone ashlar',0xd5b28c,.83,0,grain);
  const ivory=paint('Dressed limestone arris',0xf2dbaf,.81,0,grain);
  const rust=paint('Golden sandstone',0xc49264,.87,0,grain);
  const granite=paint('Warm granite bed',0x998f80,.9,0,grain);
  const shadow=paint('Weather-darkened joints',0x685648,.9);
  const verdigris=paint('Patinated bronze scallop',0x35655e,.56,.32);
  const bronze=paint('Relief bronze',0xb37639,.51,.46);
  const raised=paint('Burnished high relief',0xe6b665,.47,.56);
  // Integral bevels on the splayed faces. All profiles are counterclockwise.
  const inset=(P,n)=>P.map(([x,y],i)=>{
    const A=P[(i+P.length-1)%P.length],B=P[(i+1)%P.length];
    const a=new THREE.Vector2(x-A[0],y-A[1]).normalize();
    const b=new THREE.Vector2(B[0]-x,B[1]-y).normalize();
    const k=n/(1+a.dot(b));
    return [x-k*(a.y+b.y),y+k*(a.x+b.x)];
  });
  function cut(m,P,layers,s=1){
    const N=P.length,v=[],uv=[];
    const rows=layers.map(([z,d])=>inset(P,d).map(([x,y])=>[x,y,z]));
    const tri=(a,b,c)=>{
      for(const p of [a,b,c]){ v.push(...p);uv.push(p[0],p[1]); }
    };
    for(let j=0;j<rows.length-1;j++){
      const a=rows[j],b=rows[j+1];
      for(let i=0;i<N;i++) {
        const k=(i+1)%N;
        tri(a[i],a[k],b[k]);tri(a[i],b[k],b[i]);
      }
    }
    const front=rows[rows.length-1],back=rows[0];
    for(let k=2;k<N;k++){tri(front[0],front[k-1],front[k]);tri(back[0],back[k],back[k-1]);}
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();put(m,g,[0,0,0],null,s);
  }
  box(shadow,[0,.176,-.003],1.98,.326,.331,.005);
  const joints=[[.139,.217],[.407,.496],[.691,.77],[1,1]];
  for(const side of both){
    for(let j=0;j<3;j++) {
      const [a,b]=joints[j],[c,d]=joints[j+1];
      const P=[[a,.001],[c,.001],[d,.354],[b,.354]].map(([x,y])=>[x*side,y]);
      if(side<0)P.reverse();
      const S=inset(P,.0025),tone=.94+rand()*.095;
      cut(granite,S,[[-.175,.009],[-.166,0],[.135,0],[.15,.01]],tone);
      cut(stone,S,[[.128,.005],[.146,0],[.183,0],[.197,.014]],tone);
      cut(shadow,S,[[.194,.032],[.199,.036]]);
      cut(ivory,S,[[.198,.037],[.212,.044],[.212,.052],[.203,.06]],tone);
      cut(stone,S,[[.201,.061],[.207,.063]],tone*.916);
      // Axed diamonds and a tiny lozenge on each terminal block.
      if(j===2) {
        const mx=(a+b+c+d)*side*.25;
        const diamond=[[mx,.073],[mx+.076,.175],[mx,.277],[mx-.076,.175]];
        cut(rust,diamond,[[.205,0],[.215,0],[.231,.015],[.237,.052]]);
        cut(ivory,diamond,[[.235,.048],[.241,.052],[.25,.057]]);
      } else {
        const center=(a+b+c+d)*side*.25, skew=(b-a+d-c)*.127*side;
        for(const k of [-1,0,1]){
          const x=center+k*.045;
          const lines=[[x-skew-.007,.094],[x-skew+.007,.094],[x+skew+.007,.261],[x+skew-.007,.261]];
          cut(rust,lines,[[.206,0],[.21,.001],[.213,.004]],1.01);
        }
      }
    }
  }
  // Drip course and roll beneath the dentillated, weather-sloping cornice.
  box(granite,[0,.37,.004],2.027,.048,.358,.006);
  box(stone,[0,.365,.188],2.074,.036,.099,.007);
  box(shadow,[0,.406,.18],2.017,.061,.055,.004);
  for(const s of both){
    for(let n=0;n<8;n++){
      const x=s*(.277+n*.098);
      box(ivory,[x,.404,.223],.061,.061,.051,.004,null,.89+rand()*.087);
    }
    rod(ivory,[s*.199,.358,.235],[s*1.024,.358,.235],.012,12);
  }
  box(rust,[0,.434,.023],2.061,.026,.395,.004);
  box(stone,[0,.435,.213],2.087,.027,.099,.004);
  box(ivory,[0,.464,.053],2.127,.053,.454,.008);
  box(granite,[0,.49,.013],2.077,.021,.372,.004);
  box(stone,[0,.486,.233],2.092,.019,.126,.005,[.104,0,0]);
  // The deep central key passes through the wall and is stepped on the interior face.
  const P=[[-.139,0],[.139,0],[.239,.453],[-.239,.453]];
  cut(rust,P,[[-.203,.014],[-.189,0],[.233,0],[.254,.014]]);
  cut(stone,P,[[.252,.022],[.279,.031],[.287,.04]]);
  cut(shadow,P,[[.285,.047],[.292,.052]]);
  cut(verdigris,P,[[.291,.056],[.297,.06]]);
  cut(stone,P,[[-.22,.058],[-.212,.042],[-.199,.04]]);
  box(granite,[0,.022,.061],.304,.044,.514,.007);
  box(ivory,[0,.045,.269],.304,.031,.104,.008);
  box(rust,[0,.426,.08],.49,.051,.491,.008);
  box(ivory,[0,.46,.074],.541,.034,.52,.008);
  box(stone,[0,.497,.071],.568,.053,.544,.008);
  box(ivory,[0,.527,.078],.529,.018,.509,.005);
  box(granite,[0,.538,.068],.491,.015,.485,.004);
  // Cast fan shell. Each rib broadens and curls over its rim.
  const center=V(0,.118,.298);
  for(let i=-4;i<=4;i++){
    const a=i*.172;
    const len=.231-.00237*i*i;
    const direction=V(Math.sin(a),Math.cos(a),0);
    const mid=center.clone().addScaledVector(direction,len*.54);
    const g=new THREE.SphereGeometry(1,16,12);
    const v=g.attributes.position;
    for(let j=0;j<v.count;j++) {
      const f=(v.getY(j)+1)/2;
      v.setXYZ(j,v.getX(j)*(.009+.022*f),v.getY(j)*len*.473,v.getZ(j)*(.016+.011*f));
    }
    g.computeVertexNormals();
    put(bronze,g,mid.toArray(),[0,0,-a],1.05-.024*Math.abs(i));
    const tip=center.clone().addScaledVector(direction,len*.939);
    tip.z=.313;
    rod(raised,[0,.124,.312],tip.toArray(),.0038,9,.0097);
    const bead=center.clone().addScaledVector(direction,len*1.088);
    bead.z=.302;
    put(raised,new THREE.SphereGeometry(.0092,10,7),bead.toArray());
  }
  for(const s of both){
    const ear=[[.008,.112],[.073,.092],[.087,.142],[.045,.177]].map(([x,y])=>[s*x,y]);
    if(s===-1)ear.reverse();
    cut(bronze,ear,[[.299,.001],[.318,.006],[.323,.013]]);
  }
  rod(verdigris,[0,.111,.293],[0,.111,.342],.046,24,.041);
  ring(raised,[0,.111,.341],.037,.0075,null,24,8);
  put(bronze,new THREE.SphereGeometry(.028,16,10),[0,.111,.34]);
  return finish();
}
