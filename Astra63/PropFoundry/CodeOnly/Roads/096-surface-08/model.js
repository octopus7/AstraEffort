import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.59,.35,1];

// A two-lift timber scaffold, including the outside gin block for raising mortar.
export function createProp(){
  const root = new THREE.Group(), bins = new Map();
  root.name = 'Wooden construction scaffold';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  let state=427;
  function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  function surface(name,color,roughness=.85,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f5eada';ctx.fillRect(0,0,1024,256);
  for(let j=0;j<510;j++){
    const y=random()*256, x=random()*1024, length=30+random()**2*520;
    ctx.lineWidth=.6+random()**3*5;
    ctx.strokeStyle=j%3?'rgba(88,45,17,.14)':'rgba(255,255,250,.6)';
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+.33*length,y+random()*9-4,x+.8*length,y-3,x+length,y+random()*7-4);
    ctx.stroke();
  }
  for(let i=0;i<8;i++){
    const x=random()*1024,y=random()*256;
    for(let k=1;k<5;k++){
      ctx.fillStyle='rgba(90,42,6,.14)';
      ctx.beginPath();ctx.ellipse(x,y,k*6,k*1.8,-.08,0,Math.PI*2);ctx.fill();
    }
  }
  const grain=new THREE.CanvasTexture(canvas);
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.colorSpace=THREE.SRGBColorSpace;grain.anisotropy=4;
  const fir=surface('Honey fir uprights',0xc08b58,.79,0,grain);
  const oak=surface('Seasoned red oak ledgers',0x99613d,.83,0,grain);
  const ash=surface('Planed ash ladder',0xddad75,.79,0,grain);
  const pine=surface('Resinous scaffold boards',0xd7a66c,.85,0,grain);
  const dark=surface('Creosoted timber soles',0x7e543b,.92,0,grain);
  const iron=surface('Wrought iron shoes and straps',0x475359,.51,.56);
  const nails=surface('Polished iron pins',0x9d9784,.36,.66);
  const rope=surface('Flax rope',0xd4ad70,.89);
  const paint=surface('Bottle green pail staves',0x367570,.8);
  const brass=surface('Oiled bronze sheave',0xbe8144,.44,.55);
  const inside=surface('Pail interior',0x553f2d);
  function emit(g,m,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p.toArray());
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function rod(a,b,r,m,n=9,rTop=r){
    const p=V(...a),t=V(...b).sub(p);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t.clone().normalize());
    emit(new THREE.CylinderGeometry(rTop,r,t.length(),n),m,p.addScaledVector(t,.5),q);
  }
  function cord(points,r,m=rope,n=12,closed=false){
    const path=new THREE.CatmullRomCurve3(points.map(a=>V(...a)),closed);
    emit(new THREE.TubeGeometry(path,n,r,6,closed),m);
  }
  // Each timber has a cut end and eight long facets. Grain follows its local axis.
  function beam(a,b,H,D,m=oak,bev=.009){
    const p=V(...a),x=V(...b).sub(p),L=x.length();x.normalize();
    const y=(Math.abs(x.z)<.001?V(0,0,1).cross(x):V(1,0,0).cross(x)).normalize();
    const z=x.clone().cross(y);
    const h=H/2,d=D/2,c=Math.min(h*.46,d*.46,L*.22,bev);
    const span=Math.max(3.3,L+.18);
    const pos=[],uv=[],offset=.015+random()*(.97-L/span),v=.29+random()*.42;
    const ring=(s,e)=>[[h-c,d-e],[-h+c,d-e],[-h+e,d-c],[-h+e,-d+c],
      [-h+c,-d+e],[h-c,-d+e],[h-e,-d+c],[h-e,d-c]]
      .map(([u,w])=>[s,u,w]);
    const rings=[ring(0,c*.6),ring(c,0),ring(L-c,0),ring(L,c*.6)];
    function tri(a,b,c,cap=false){
      for(const [s,t,w] of [a,b,c]){
        pos.push(s,t,w);uv.push(offset+(cap?t:s)/span,v+(t+w)*1.2);
      }
    }
    for(let j=0;j<3;j++){
      const r=rings[j],s=rings[j+1];
      for(let i=0;i<8;i++){
        const k=(i+1)%8;tri(r[i],r[k],s[k]);tri(r[i],s[k],s[i]);
      }
    }
    for(let i=1;i<7;i++){
      tri(rings[0][0],rings[0][i+1],rings[0][i],true);
      tri(rings[3][0],rings[3][i],rings[3][i+1],true);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    emit(g,m,p,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)));
  }
  function bind(x,y,z,w=.079){
    for(let j=-1;j<=1;j++){
      const h=y+j*.025,r=w+.012;
      cord([[x-r,h,z-w],[x-w,h,z-r],[x+w,h,z-r],[x+r,h,z-w],[x+r,h,z+w],[x+w,h,z+r],
        [x-w,h,z+r],[x-r,h,z+w]],.014,rope,16,true);
    }
    rod([x-w*.72,y-.048,z+w+.022],[x+w*.64,y+.044,z+w+.022],.016,rope,7);
  }
  function pin(x,y,z,side=1,r=.021){
    rod([x,y,z],[x,y,z+.018*side],r,iron,8);
    rod([x,y,z+.017*side],[x,y,z+.027*side],r*.63,nails,6);
  }
  const xs=[-1.84,0,1.84], sides=[-1,1];
  for(const x of xs){
    beam([x,.044,-.92],[x,.044,.92],.088,.315,dark,.012);
    for(const side of sides){
      const z=side*.605,top=x>1?2.96:x<0&&side>0?4.96:4.67;
      beam([x,.08,z],[x,top,z],.15,.15,fir,.014);
      for(const [y,h,w] of [[.147,.135,.165],[top-.105,.063,.161]]){
        beam([x,y-h/2,z],[x,y+h/2,z],w,w,iron,.004);pin(x,y,z+side*w*.5,side,.017);
      }
      bind(x,1.575,z);
      if(x<1)bind(x,3.35,z);
    }
    beam([x,.266,-.746],[x,.266,.746],.127,.118,oak);
  }
  for(const [deck,end] of [[1.89,1.84],[3.67,0]]){
    const start=-1.84,h=deck-.22;
    for(const s of sides){
      beam([start-.256,h,s*.5],[end+.235,h,s*.5],.156,.128,oak);
      beam([start-.164,deck+.785,s*.69],[s<0?end+.14:deck<2?-.02:end+.14,deck+.785,s*.69],.117,.073,fir);
      for(const x of xs.filter(x=>x<=end)){
        pin(x,h,s*.678,s,.031);
        if(s<0||x<=0)pin(x,deck+.785,s*.724,s);
      }
    }
    for(const xx of xs.filter(x=>x<=end)){
      const x=xx+(xx===end?-.142:.142);
      beam([x,deck-.113,-.82],[x,deck-.113,.82],.096,.125,fir);
      for(const s of sides){
        beam([x-.042,deck-.159,s*.754],[x+.042,deck-.159,s*.754],.218,.016,iron,.003);
        pin(x,deck-.12,s*.762,s,.014);
      }
    }
    for(let j=0;j<5;j++){
      const z=(j-2)*.205;
      beam([start-.292-random()*.05,deck-.036,z],[end+.236+random()*.053,deck-.036,z],
        .072,.199,[pine,fir,ash,pine,fir][j]);
      for(const x of [start+.142,end-.142])
        rod([x,deck-.004,z],[x,deck+.005,z],.014,iron,7);
    }
    beam([start-.112,deck+.103,-.684],[end+.085,deck+.103,-.684],.2,.051,oak);
    beam([start-.104,deck+.785,-.775],[start-.104,deck+.785,.767],.11,.068,fir);
    if(deck<2)beam([end+.105,deck+.785,-.735],[end+.105,deck+.785,.73],.11,.07,fir);
  }
  // Diagonal sway braces. Outside and inside braces pass on opposite faces.
  function brace(x0,y0,x1,y1,z,m=fir){
    beam([x0,y0,z],[x1,y1,z],.126,.063,m);
    const s=Math.sign(z);
    for(const [x,y] of [[x0,y0],[x1,y1]])pin(x,y,z+.03*s,s);
  }
  brace(-1.84,.37,0,1.48,.713);
  brace(0,.37,-1.84,1.48,.497,oak);
  brace(-1.84,.36,0,1.48,-.713,oak);
  brace(0,1.48,1.84,.37,-.713);
  brace(1.84,.671,1.085,1.65,.707);
  beam([1.085,1.696,.435],[1.085,1.696,.738],.104,.163,oak);
  brace(-1.84,3.26,0,2.02,-.713,fir);
  brace(-1.84,2.05,-1.107,3.331,.71,oak);
  beam([-1.107,3.386,.435],[-1.107,3.386,.738],.104,.163,fir);
  for(const x of [-1.947,1.947]){
    beam([x,.38,-.605],[x,1.48,.605],.127,.064,fir);
    if(x<0)beam([x,2.04,.605],[x,3.25,-.605],.127,.064,fir);
    for(const [z,y] of [[-.605,.38],[.605,1.48]])
      rod([x,y,z],[x+Math.sign(x)*.052,y,z],.025,iron,8);
  }
  function ladder(x,y,z,dx,dz,rise,steps){
    const perp=dx?[0,1]:[1,0];
    const point=(t,s=0)=>[x+dx*t+s*perp[0],y+rise*t,z+dz*t+s*perp[1]];
    for(const side of sides){
      const r=side*.27;
      beam(point(0,r),point(1,r),.074,.078,ash);
      for(const t of [.047,.927]){
        beam(point(t-.017,r),point(t+.017,r),.085,.09,iron,.004);
      }
    }
    for(let i=0;i<steps;i++){
      const t=(i+.9)/(steps+.7);
      rod(point(t,-.32),point(t,.32),.032,fir,10);
    }
  }
  ladder(.868,.014,1.434,0,-.984,2.337,7);
  ladder(1.072,1.91,.006,-.985,0,2.23,6);

  // Timber jib, bronze wheel, hand line and an open hooped bucket.
  const x=-1.84;
  beam([x,4.83,.25],[x,4.83,1.47],.139,.151,oak);
  beam([x,4.184,.65],[x,4.785,1.2],.112,.113,fir);
  bind(x,4.72,.605);
  for(const s of sides){
    beam([x+s*.09,4.55,1.334],[x+s*.09,4.91,1.334],.029,.15,iron);
  }
  rod([x-.067,4.603,1.334],[x+.067,4.603,1.334],.122,brass,20);
  rod([x-.118,4.603,1.334],[x+.118,4.603,1.334],.038,nails,10);
  cord([[x,1.34,.751],[x,4.60,1.208],[x,4.692,1.24],[x,4.731,1.334],[x,4.69,1.43],[x,4.60,1.46],[x,2.576,1.46]],.0135,rope,40);
  rod([x,1.31,.626],[x,1.31,.848],.034,iron);
  bind(x,1.33,.605);
  const by=2.04,bz=1.46;
  rod([x,by,bz],[x,by+.035,bz],.151,inside,16);
  inside.side=THREE.DoubleSide;
  emit(new THREE.CylinderGeometry(.168,.147,.302,16,1,true),inside,V(x,by+.155,bz));
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8;
    emit(new THREE.CylinderGeometry(.185,.158,.316,1,1,true,t,Math.PI/8-.017),paint,V(x,by+.158,bz));
  }
  for(const t of [.03,.215,.302]){
    const r=.163+t*.086;
    emit(new THREE.CylinderGeometry(r,r-.002,.028,16,1,true),iron,V(x,by+t,bz));
  }
  emit(new THREE.TorusGeometry(.177,.012,6,16).rotateX(Math.PI/2),iron,V(x,by+.31,bz));
  for(const s of sides)
    rod([x+s*.17,by+.266,bz],[x+s*.212,by+.266,bz],.024,brass,10);
  const handle=[];
  for(let i=0;i<=10;i++){
    const t=i*Math.PI/10;
    handle.push([x+.203*Math.cos(t),by+.266+.261*Math.sin(t),bz]);
  }
  cord(handle,.013,iron,15);
  rod([x,by+.495,bz],[x,by+.558,bz],.034,rope);
  for(const [m,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts,false).translate(0,0,-.3675),m);
    mesh.name=m.name; root.add(mesh);
  }
  return root;
}
