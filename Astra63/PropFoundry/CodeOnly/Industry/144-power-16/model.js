import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.665,.31,1];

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
  prop.name='Millwright’s overshot waterwheel';
  const iron=mat('Blue charcoal cast iron',0x394854,.52,.54);
  const green=mat('Petroleum green enamel',0x27615f,.36,.43);
  const rim=mat('Rubbed verdigris enamel',0x50807a,.48,.43);
  const red=mat('Red oxide primer',0x9d432e,.38);
  const scarlet=mat('Red lead pulley enamel',0xbc5336,.29);
  const steel=mat('Machined steel',0x98a79d,.7,.37);
  const band=mat('Ochre coach lining',0xe2b169,.36);
  const gold=mat('Bronze bearing metal',0xce8f47,.64,.34);
  const stone=mat('Sandstone bearing block',0x988371,.02,.81);
  const stoneCap=mat('Dressed limestone',0xcab396,.02,.74);
  const grease=mat('Greased iron',0x263336,.51,.36);
  // Long grain follows each timber. Short curved strokes and narrow end checks.
  const timber=mat('Oiled white oak',0xdaa165,.03,.69),
    damp=mat('Water stained oak',0xa46843,.03,.78),
    heart=mat('Oak heartwood',0xc1874d,.03,.7);
  if(typeof document!=='undefined'){
    let seed=18489;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f6eddb';ctx.fillRect(0,0,512,128);
    for(let i=0;i<155;i++){
      const x=rand()*675-164,y=rand()*132-2;
      const width=rand()*224+38,j=rand()*8-4;
      ctx.lineWidth=.45+rand()**4*4;
      ctx.strokeStyle=i%3?'rgba(116,67,41,.17)':'rgba(255,255,236,.6)';
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+width*.33,y+j,x+width*.8,y-j*.6,x+width,y);
      ctx.stroke();
    }
    for(let i=0;i<18;i++){
      const x=i%2?512:0,y=rand()*118+5;
      ctx.fillStyle='rgba(83,47,25,.28)';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(i%2?-1:1)*(rand()*78+12),y-1);
      ctx.lineTo(x,y+rand()*4);ctx.fill();
    }
    const grain=new THREE.CanvasTexture(canvas);
    grain.colorSpace=THREE.SRGBColorSpace;
    timber.map=damp.map=heart.map=grain;
  }
  let boardId=0;
  function board(c,s,q,m,bevel=.012){
    let g;
    if(bevel){
      // Longitudinal chamfers only. The cut ends sit inside iron sockets.
      const x=s[2]/2,y=s[1]/2,h=bevel;
      const poly=[[-x+h,-y],[x-h,-y],[x,-y+h],[x,y-h],[x-h,y],[-x+h,y],[-x,y-h],[-x,-y+h]];
      const shape=new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
      g=new THREE.ExtrudeGeometry(shape,{depth:s[0],bevelEnabled:false});
      g.translate(0,0,-s[0]/2).rotateY(tau/4);
    }else g=new THREE.BoxGeometry(...s);
    const {position:p,normal:n,uv}=g.attributes;
    const k=boardId++;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)/s[0],y=p.getY(i)/s[1],z=p.getZ(i)/s[2];
      const side=Math.abs(n.getX(i))<.72;
      uv.setXY(i,.5+(side?x:y)*(k%2?.998:-.998),.5+(Math.abs(n.getY(i))>.68?z:side?y:z)*(k%3?.96:-.82));
    }
    put(g,m,c,q);
  }
  const H=2.798;
  const polar=(t,r,z)=>[r*Math.cos(t),H+r*Math.sin(t),z];
  const bar=(r,start,end,m,seg=24,rEnd=r)=>rod([0,H,start],[0,H,end],r,m,seg,rEnd);
  function shapedRing(profile,m,n=80,t0=0,t1=tau){
    for(let j=0;j<n;j++){
      const a=t0+(t1-t0)*j/n,b=t0+(t1-t0)*(j+1)/n;
      for(let i=0;i<profile.length;i++){
        const [r,z]=profile[i], [s,w]=profile[(i+1)%profile.length];
        face(m,polar(a,r,z),polar(b,r,z),polar(b,s,w),polar(a,s,w));
      }
    }
  }
  function moulding(profile,sign,m,n=72){
    const p=profile.map(([r,z])=>[r,z*sign]);
    shapedRing(sign>0?p:p.reverse(),m,n);
  }
  function ring(inner,outer,back,front,sign,m,n=72){
    moulding([[inner,back],[outer,back],[outer,front],[inner,front]],sign,m,n);
  }
  function lining(inner,outer,z,sign,m,n=72){
    for(let i=0;i<n;i++){
      const a=i*tau*sign/n,b=(i+1)*tau*sign/n;
      face(m,polar(a,inner,z*sign),polar(a,outer,z*sign),polar(b,outer,z*sign),polar(b,inner,z*sign));
    }
  }
  function rivet(t,r,z,sign,m=gold,d=.046,h=.038){
    rod(polar(t,r,z*sign),polar(t,r,(z+h)*sign),d,m,6,d*.92);
  }
  // Twenty-four bent buckets. The two planks meet at the change in slope.
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    const pt=(r,u,z=0)=>[r*Math.cos(a)-u*Math.sin(a),H+r*Math.sin(a)+u*Math.cos(a),z];
    function plank(r,v,l,w,depth,m,chamfer){
      const theta=Math.atan2(w-v,l-r);
      const q=rot(0,0,a+theta).multiply(rot(0,tau/4));
      board(pt((l+r)/2,(w+v)/2),[1.516,depth,Math.hypot(l-r,w-v)],q,m,chamfer);
    }
    plank(1.93,.104,2.312,-.091,.089,i%3?heart:damp,.011);
    plank(2.298,-.092,2.624,-.018,.091,[timber,heart,timber,timber,heart][i%5],.014);
    box(pt(2.613,-.019),[.057,.114,1.543],i%3?iron:rim,0,rot(0,0,a+.21));
    const angle=a+tau/48;
    board(polar(angle,1.921,0),[1.498,.072,.498],rot(0,0,angle+tau/4).multiply(rot(0,tau/4)),i%3?damp:heart,0);
    rod(pt(2.267,-.156,-.831),pt(2.267,-.156,.831),.036,iron,8);
    for(const s of [-1,1]){
      const z=s*.714;
      box(pt(2.405,-.071,z),[.363,.15,.079],red,0,rot(0,0,a+.213));
      box(pt(2.535,-.04,z),[.074,.141,.094],iron,0,rot(0,0,a+.213));
    }
  }
  // Built-up cast shrouds with an outer lip, a recessed web and coach lining.
  for(const s of [-1,1]){
    moulding([[1.872,.675],[2.424,.675],[2.463,.711],[2.463,.82],[2.435,.852],[1.898,.852],[1.872,.82]],s,green);
    ring(2.394,2.47,.816,.873,s,iron);
    lining(2.404,2.456,.876,s,rim);
    ring(1.864,1.941,.802,.894,s,iron);
    lining(1.886,1.936,.897,s,rim);
    lining(2.33,2.36,.855,s,band);
    lining(2.006,2.026,.855,s,band);
    for(let i=0;i<24;i++){
      const t=i*tau/24-.0687;
      rivet(t,2.27,.849,s,iron,.069,.022);
      rivet(t,2.27,.867,s,steel,.044,.037);
      rivet(t,2.099,.849,s,gold,.037,.031);
    }
    // Through-bolted spoke sockets follow the timber taper at both ends.
    for(let i=0;i<8;i++){
      const t=i*tau/8+.169;
      const sq=(r,z,sz,m,bev=0)=>box(polar(t,r,z*s),sz,m,bev,rot(0,0,t));
      board(polar(t,1.102,s*.667),[1.573,.22,.226],rot(0,0,t),i%3?timber:heart,.024);
      sq(1.792,.685,[.284,.295,.263],red,.023);
      sq(1.693,.685,[.066,.307,.277],iron);
      sq(1.922,.799,[.3,.238,.072],rim);
      rivet(t,1.814,.827,s,steel,.051,.056);
      sq(2.172,.856,[.578,.122,.057],iron);
      for(const r of [2.085,2.268])rivet(t,r,.879,s,gold,.042,.04);
      sq(.602,.667,[.192,.29,.25],red,.018);
      sq(.689,.667,[.066,.299,.268],iron);
      rivet(t,.579,.775,s,steel,.05,.039);
      rod(polar(t,.846,.545*s),polar(t+tau/8,1.678,.564*s),.025,iron,8);
      rivet(t,.861,.766,s,iron,.039,.048);
    }
    bar(.474,.516*s,.779*s,iron,32);
    bar(.506,.767*s,.817*s,green,32);
    bar(.476,.813*s,.856*s,green,32,.436);
    bar(.348,.84*s,.925*s,red,24,.299);
    bar(.272,.919*s,.971*s,gold);
    lining(.365,.384,.859,s,band,32);
    for(let k=0;k<8;k++)rivet(k*tau/8+.169,.417,.852,s,steel,.038,.038);
  }
  bar(.21,-1.926,1.474,grease);
  bar(.357,-.567,.567,red);
  for(let i=0;i<8;i++){
    const t=i*tau/8+.169;
    rod(polar(t,1.463,-.693),polar(t,1.463,.693),.049,iron,10);
    for(const s of [-1,1])rivet(t,1.463,.771,s,iron,.054,.043);
  }
  // Two matching taper-frame journal stands and removable bearing caps.
  for(const s of [-1,1]){
    const z=s*1.242;
    box([0,.122,z],[1.884,.244,.61],stone,.039);
    box([0,.274,z],[1.966,.112,.667],stoneCap,.02);
    box([0,.367,z],[1.661,.078,.388],iron,.018);
    for(const side of [-1,1]){
      const foot=.604*side;
      box([foot,.468,z],[.412,.132,.393],green,.024);
      const p=[foot,.497,z],q=[side*.192,2.55,z];
      beam(p,q,.222,.236,green,.029);
      beam([foot,.497,z+s*.119],[side*.192,2.55,z+s*.119],.092,.031,rim,.014);
      for(const a of [-.138,.138]){
        for(const b of [-.124,.124])
          rod([foot+a,.511,z+b],[foot+a,.583,z+b],.046,steel,6);
      }
      rod([side*.422,1.292,z],[side*.422,1.292,z+s*.167],.059,gold,6);
    }
    box([0,1.292,z],[.889,.113,.156],iron,.014);
    box([0,2.51,z],[.933,.113,.428],green,.014);
    box([0,2.69,z],[.714,.256,.384],green,.037);
    rod([0,H,z-.198],[0,H,z+.198],.327,green,24);
    box([0,H,z],[.908,.088,.429],iron,.016);
    rod([0,H,z+s*.197],[0,H,z+s*.227],.273,gold,24,.239);
    rod([0,H,z+s*.226],[0,H,z+s*.246],.198,grease,24);
    for(const side of [-1,1]){
      const x=.381*side;
      rod([x,H-.27,z],[x,H+.103,z],.043,steel,8);
      rod([x,H+.042,z],[x,H+.115,z],.072,gold,6);
    }
    rod([0,H+.292,z],[0,H+.388,z],.057,iron);
    rod([0,H+.372,z],[0,H+.461,z],.087,gold,12,.074);
  }
  // Keyed nose and flanged cast-iron drive pulley on the factory side.
  bar(.176,1.469,1.561,steel,16);
  bar(.117,1.558,1.584,iron,8);
  bar(.066,1.582,1.612,gold,6);
  bar(.278,-1.49,-1.868,red,24);
  bar(.247,-1.867,-1.924,steel,16);
  ring(.701,.806,1.533,1.826,-1,iron,44);
  for(const z of [1.526,1.812])ring(.679,.845,z,z+.033,-1,scarlet,44);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    box(polar(a,.485,-1.671),[.505,.126,.204],red,.023,rot(0,0,a));
  }
  return finish();
}
