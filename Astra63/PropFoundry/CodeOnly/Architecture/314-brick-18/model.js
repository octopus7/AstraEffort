import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.57,.52,1];

// Stack at 4 m intervals above 186. Both ends are Ø2.4 m OD and Ø1.6 m ID.
// The ladder stiles and conductor also end precisely on the two join planes.
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const { PI, sin, cos, atan2 } = Math, tau = PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  function paint(name,color,roughness=.68,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  // Bake the transforms once, then batch per finish.
  function add(mat,geo,x=0,y=0,z=0,ry=0,rz=0) {
    if(rz) geo.rotateZ(rz);
    if(ry) geo.rotateY(ry);
    geo.translate(x,y,z);
    if(!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for(const [mat,list] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list),mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  function block(mat,x,y,z,w,h,d,b=0,ry=0,rz=0) {
    add(mat,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,ry,rz);
  }
  function rod(mat,p,q,r,n=10) {
    const a=V(...p), b=V(...q), v=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    add(mat,g,...a.lerp(b,.5).toArray());
  }
  function at(a,r,y,t=0) {
    return [r*sin(a)+t*cos(a),y,r*cos(a)-t*sin(a)];
  }
  // Continuous radial normals, sharp profile breaks and an unwrapped circumference.
  function turn(mat,profile,N=48,phase=0) {
    const pos=[],uv=[],norm=[],idx=[];
    for(let j=1;j<profile.length;j++) {
      const [r0,y0]=profile[j-1], [r1,y1]=profile[j];
      const dr=r1-r0,dy=y1-y0,len=Math.hypot(dr,dy);
      const start=pos.length/3;
      for(let i=0;i<=N;i++) {
        const a=phase+tau*i/N,s=sin(a),c=cos(a);
        pos.push(r0*s,y0,r0*c,r1*s,y1,r1*c);
        norm.push(dy*s/len,-dr/len,dy*c/len,dy*s/len,-dr/len,dy*c/len);
        uv.push(i/N,(j-1)/(profile.length-1),i/N,j/(profile.length-1));
        const k=start+i*2;
        if(i<N) idx.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [attr,data,size] of [['position',pos,3],['uv',uv,2],['normal',norm,3]])
      g.setAttribute(attr,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(idx);
    add(mat,g);
  }
  let seed=13579;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function masonry(name,cols,rows,design=()=>'red',soot=0) {
    const mat=paint(name,0xb45a3b,.9);
    if(typeof document==='undefined') return mat;
    const tex=document.createElement('canvas');
    const W=tex.width=cols*60, H=tex.height=rows*32;
    const ctx=tex.getContext('2d');
    ctx.fillStyle='#8b7366'; ctx.fillRect(0,0,W,H);
    const palette={
      red:['#b35036','#c36443','#af4f37','#ab4932','#bd5638','#c85f3c','#b9573e','#cb704e','#a74630','#a55742'],
      pale:['#d69a66','#eac18b','#e0b47c','#d59e6a','#e8b582'],
      blue:['#364648','#465355','#4e5452','#41494a'],
      ox:['#8d4436','#8b4030','#934438','#9c5039','#a54a35']
    };
    const select=a=>a[Math.floor(rand()*a.length)];
    const tone=ctx.createLinearGradient(0,0,0,32);
    tone.addColorStop(0,'#fff3be70');tone.addColorStop(.14,'#ffd19619');
    tone.addColorStop(.55,'#743c2c00');tone.addColorStop(.9,'#52191135');tone.addColorStop(1,'#3c191b68');
    function rounded(x,y,w,h,r) {
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    for(let j=0;j<rows;j++) {
      for(let i=0;i<cols;i++) {
        const x=(i-.5*(j%2))*60,y=H-(j+1)*32;
        const col=select(palette[design(i,j)]),round=1.5+rand()*2;
        const dy=rand()*.9;
        for(let off=0;off<=(x<0?W:0);off+=W) {
          ctx.save();ctx.translate(x+off,y+dy);
          ctx.fillStyle='#632f24';rounded(.25,.3,59.5,30.7,round);
          ctx.fillStyle=col;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle=tone;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle='#ffe2b344';ctx.fillRect(3,1.4,53,.9);
          for(let f=0;f<14;f++) {
            ctx.fillStyle=rand()<.56?'#88311f39':'#ffdfac29';
            ctx.fillRect(4+rand()*47,4+rand()*22,1+rand()*5,.6+rand()*1.4);
          }
          ctx.restore();
        }
      }
    }
    const veil=ctx.createLinearGradient(0,0,0,H);
    veil.addColorStop(0,'rgba(29,30,31,'+soot+')');veil.addColorStop(.16,'#50251909');
    veil.addColorStop(.78,'#50251900');veil.addColorStop(1,'#321f2338');
    ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
    for(let i=0;i<cols*3;i++){
      const x=rand()*W, w=6+rand()*36,h=(rand()*.35+.09)*H;
      const drip=ctx.createLinearGradient(x,0,x,h);
      drip.addColorStop(0,'rgba(42,29,24,'+(.1+soot*.2)+')');drip.addColorStop(1,'#4a271500');
      ctx.fillStyle=drip;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w,0);
      ctx.lineTo(x+w*.45,h);ctx.fill();
    }
    const map=new THREE.CanvasTexture(tex);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;map.anisotropy=6;
    mat.color.set(0xffffff);mat.map=map;
    return mat;
  }

  const iron=paint('Oiled black iron',0x344044,.49,.53);
  const enamel=paint('Bottle green banding',0x234f50,.421,.35);
  const verdigris=paint('Worn enamel highlights',0x52807b,.46,.39);
  const grey=paint('Galvanized clevis pin',0x899b9d,.39,.67);
  const bronze=paint('Oxidized gunmetal bronze',0xb2743d,.43,.53);
  const brass=paint('Yellow brass nuts',0xe7ac63,.33,.59);
  const hot=paint('Baked red clay headers',0xbf613e,.91);
  const clay=paint('Weathered bond bricks',0xaa4e35,.91);
  const pale=paint('Orange fired ends',0xd87a54,.88);
  const bed=paint('Refractory cement',0x7a6052,.89);
  const ceramic=paint('Cream porcelain',0xefdcb0,.29);
  const wire=paint('Bare copper down lead',0xc5653e,.39,.62);
  // A lozenge frieze made up of contrasting headers in the running bond.
  const barrel=masonry('Diamond patterned common brick',24,28,(i,j)=>{
    if(j===15||j===22)return 'pale';
    if(j>=16&&j<=21){
      const dx=(2*i-j%2+48)%8;
      const dist=Math.min(dx,8-dx)+Math.abs(j-19);
      if(dist===3)return 'pale';
      if(dist<3)return 'blue';
      return 'ox';
    }
    if(j===7||j===5)return 'ox';
    if(j===6)return i%2?'blue':'pale';
    return j<3||j>24?'ox':'red';
  },.18);
  turn(barrel,[[1.2,0],[1.2,3.982]],64,PI);
  const liner=masonry('Soot on the inner lining',20,28,()=> 'ox',.58);
  liner.color.set(0x776966);
  turn(liner,[[.8,4],[.8,0]],64);
  turn(bed,[[.8,0],[1.2,0]],64);
  turn(bed,[[1.2,3.98],[1.199,3.99],[.8,3.99]],64);
  function firebrick(i,count){
    const a=tau*i/count+.009,b=tau*(i+1)/count-.009;
    const s=new THREE.Shape();
    s.absarc(0,0,1.196,a,b,false);s.lineTo(.804*cos(b),.804*sin(b));
    s.absarc(0,0,.804,b,a,true);s.closePath();
    return new THREE.ExtrudeGeometry(s,{depth:.012,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:2}).rotateX(-PI/2);
  }
  for(let j=0;j<32;j++) {
    add([hot,clay,hot,pale,hot,clay,clay][j%7],firebrick(j,32),0,3.985,0);
  }
  // Three rolled bands with raised edges and threaded take-up fittings.
  function ring(mat,y,h,r){
    turn(mat,[[1.194,y-h],[r-.012,y-h],[r,y-h+.012],[r,y+h-.012],[r-.012,y+h],[1.194,y+h]],40);
  }
  function rivet(a,y,r,mat=grey) {
    rod(mat,at(a,r-.01,y),at(a,r+.025,y),.028,8);
  }
  for(const y of [.368,1.926,3.621]) {
    const main=y===1.926,h=main?.206:.093;
    ring(main?enamel:iron,y,h,1.262);
    for(const d of [-1,1])ring(main?verdigris:enamel,y+d*(h-.011),.025,1.28);
    for(let i=0;i<18;i++) {
      const a=tau*(i+.5)/18;
      if(!main)rivet(a,y,1.26,bronze);
      else for(const d of [-1,1])rivet(a,y+d*.12,1.261);
    }
    if(main)continue;
    for(const a of [.18,PI+.18])for(const d of [-1,1]){
      block(enamel,...at(a,1.277,y,d*.086),.082,.246,.144,.011,a);
      block(verdigris,...at(a,1.338,y,d*.086),.084,.212,.106,.012,a);
      rod(brass,at(a,1.324,y,d*.113),at(a,1.324,y,d*.168),.055,6);
      if(d>0)rod(grey,at(a,1.324,y,-.198),at(a,1.324,y,.198),.031);
    }
  }
  // Forged guy-wire anchor eyes, paired plates and captive bronze shackles.
  function plate(a,y,t) {
    const shape=new THREE.Shape();
    shape.moveTo(.005,-.157);shape.lineTo(.224,-.104);
    shape.absarc(.224,0,.104,-PI/2,PI/2,false);
    shape.lineTo(.005,.157);shape.closePath();
    const opening=new THREE.Path();
    opening.absarc(.222,0,.053,0,tau,true);
    shape.holes.push(opening);
    const g=new THREE.ExtrudeGeometry(shape,{depth:.039,bevelSegments:1,curveSegments:10,bevelThickness:.005,bevelSize:.005});
    add(iron,g,...at(a,1.283,y,t+.0195),a-PI/2);
  }
  const eyeY=1.926;
  for(let i=0;i<3;i++){
    const a=.067+tau*i/3;
    block(enamel,...at(a,1.267,eyeY),.454,.453,.091,.021,a);
    for(const d of [-1,1]){
      plate(a,eyeY,d*.097);
      for(const v of [-1,1])
        rod(bronze,at(a,1.306,eyeY+v*.153,d*.171),at(a,1.345,eyeY+v*.153,d*.171),.034,6);
    }
    rod(grey,at(a,1.505,eyeY,-.162),at(a,1.505,eyeY,.162),.047,12);
    for(const d of [-1,1])rod(brass,at(a,1.505,eyeY,.121*d),at(a,1.505,eyeY,.169*d),.067,6);
    const torus=new THREE.TorusGeometry(.116,.028,8,28);
    add(bronze,torus,...at(a,1.524,eyeY-.081),a+PI/2);
  }
  // Flat iron stringers with pegged round rungs and band-mounted standoffs.
  const angle=1.443;
  const ladder=(y,x=0,r=1.526)=>at(angle,r,y,x);
  for(const d of [-1,1]){
    block(enamel,...ladder(2,d*.284),.064,4,.097,.008,angle);
    for(const y of [.368,1.926,3.621]){
      block(iron,...ladder(y,d*.284,1.371),.068,.093,.322,.008,angle);
      block(verdigris,...ladder(y,d*.284,1.537),.097,.162,.111,.009,angle);
      rod(brass,ladder(y,d*.284,1.585),ladder(y,d*.284,1.618),.031,6);
    }
    for(const y of [.08,3.92])
      block(iron,...ladder(y,d*.284),.076,.115,.107,.007,angle);
  }
  for(let i=0;i<13;i++){
    const y=(i+.5)*4/13;
    rod(grey,ladder(y,-.329),ladder(y,.329),.024,8);
    rod(verdigris,ladder(y,-.229),ladder(y,.229),.028,8);
  }
  // The earthing cable is isolated by stacks of glazed porcelain.
  const lead=-.793;
  rod(wire,at(lead,1.426,0),at(lead,1.426,4),.022,10);
  for(const y of [.368,1.926,3.621]) {
    rod(iron,at(lead,1.238,y),at(lead,1.392,y),.061);
    for(const r of [1.277,1.336]){
      rod(ceramic,at(lead,r,y),at(lead,r+.044,y),.081,14);
      rod(ceramic,at(lead,r+.038,y),at(lead,r+.062,y),.052);
    }
    rod(bronze,at(lead,1.399,y),at(lead,1.458,y),.057);
    rod(brass,at(lead,1.436,y),at(lead,1.473,y),.037,6);
  }
  return finish();
}

