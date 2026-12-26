import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.66,.79,1];

// Exterior cellar hatch. Centre of the masonry at XZ = 0, approach at +Z.
// A raised stone sill and descending steps keep the piece above Y = 0.
export function createProp(){

  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=0,roughness=.77)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  // Keep each finish in one draw call, including small rivets and mouldings.
  const parts=new Map();
  function add(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(){
    const group=new THREE.Group();
    for(const [m,gs] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  // Plane-cut arrises, including a triangular mitre at each corner.
  function hewn(w,h,d,r){
    if(!r)return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2],pos=[],uv=[];
    function face(...p){
      const [v,b,c]=p.map(q=>V(...q));
      if(b.sub(v).cross(c.sub(v)).dot(v)<0)p.reverse();
      for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
        const [x,y,z]=p[i]; pos.push(x,y,z);
        uv.push(.5+x/w+.04*z/d,.5+y/h+.04*z/d);
      }
    }
    const pt=(i,s)=>a.map((n,k)=>(n-(i===k?0:r))*s[k]);
    const signs=[-1,1];
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const t of signs){
        const s=[1,1,1]; s[i]=t;
        const ring=[];
        for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
          s[j]=u;s[k]=v;ring.push(pt(i,s));
        }
        face(...ring);
        for(const u of signs){
          s[j]=u;s[k]=1; const p=pt(i,s),q=pt(j,s);
          s[k]=-1; face(p,q,pt(j,s),pt(i,s));
          if(i===0)for(const v of signs){s[k]=v;face(pt(0,s),pt(1,s),pt(2,s));}
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=.004,rz=0){
    add(hewn(w,h,d,r).rotateZ(rz),m,x,y,z);
  }

  // Eight cuts from the same plank stock. The annual rings deflect around
  // knots. Short, split fibres collect at the damp bottom of each board.
  function timberMap(){
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=1024;
    const ctx=c.getContext('2d');
    let seed=40079;
    function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
    const shade=ctx.createLinearGradient(0,0,0,1024);
    shade.addColorStop(0,'#fffefb');shade.addColorStop(.6,'#efe9df');
    shade.addColorStop(.89,'#d2c4b0');shade.addColorStop(1,'#948477');
    ctx.fillStyle=shade;ctx.fillRect(0,0,1024,1024);
    for(let slab=0;slab<8;slab++){
      ctx.save();ctx.translate(slab*128,0);
      ctx.beginPath();ctx.rect(0,0,128,1024);ctx.clip();
      const knotX=22+81*rnd(),knotY=126+774*rnd(),strength=.55+rnd()*.65;
      for(let i=0;i<133;i++){
        const a=rnd()*157-14,b=rnd()*1134-195,l=56+422*rnd(),q=1.3+7*rnd();
        const drift=rnd()*10-5;
        ctx.beginPath();
        for(let j=0;j<=20;j++){
          const y=b+l*j/20;
          const d=(a-knotX)/22,r=(y-knotY)/62;
          const x=a+3*Math.sin(y/82+slab)+Math.sin(y/22+q)+drift*j/20+
            Math.sign(d)*Math.exp(-d*d-r*r)*21*strength;
          if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.lineWidth=rnd()<.18?4+7*rnd():.5+2.2*rnd();
        ctx.strokeStyle=rnd()<.56?'rgba(84,44,20,.127)':'rgba(255,249,213,.29)';
        ctx.stroke();
      }
      for(let j=0;j<5;j++){
        ctx.beginPath();
        ctx.ellipse(knotX,knotY,2+3*j*strength,6+j*6.5*strength,-.08,.21,Math.PI*2);
        ctx.strokeStyle='rgba(92,54,37,.35)';ctx.lineWidth=j===1?5:1.8;ctx.stroke();
      }
      for(let j=0;j<39;j++){
        const x=rnd()*128,y=rnd()<.65?1024:0,len=(rnd()**2)*112+27;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1+rnd()*5,y);
        ctx.lineTo(x+rnd()*3,y+(y===0?len:-len));
        ctx.fillStyle='rgba(81,52,29,.19)';ctx.fill();
      }
      ctx.restore();
    }
    const texture=new THREE.CanvasTexture(c);
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    return texture;
  }
  const grain=timberMap();
  function wood(name,col){
    const m=mat(name,col,0,.84);
    m.map=grain;
    return m;
  }
  function plankUV(g,w,h,slab,bottom=-h/2){
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=THREE.MathUtils.clamp(p.getX(i)/w+.5,.015,.985);
      const v=THREE.MathUtils.clamp((p.getY(i)-bottom)/h,.008,.992);
      uv.setXY(i,((slab%8)+u)/8,v);
    }
    return g;
  }

  const brick=['#994b3b','#b76047','#ae573b','#bc704f','#934635','#c26c52'].map((c,i)=>mat('Clamp-fired brick '+(i+1),c));
  const mortar=mat('Tuckpointed grey lime','#a28d79');
  const stone=mat('Honey limestone coping','#c2a782');
  const edge=mat('Cut face of limestone','#d6bf98');
  const stair=['#beab92','#97846c','#796d5c','#605b52','#484746'].map((c,i)=>mat('Worn sill and step '+(i+1),c));
  const voidMat=mat('Cellar shadow','#222a2b');
  const oak=wood('Fumed oak inner frame','#81502e');
  const back=wood('Oiled pitch pine boards','#b58050');
  const plank=['#296563','#2e706b','#286364','#35726c'].map((c,i)=>wood('Green lead paint '+(i+1),c));
  const green=wood('Weathered hatch edge','#45847b');
  const iron=mat('Forged black steel','#354448',.6,.48);
  const rim=mat('Rubbed gunmetal','#53666a',.58,.49);
  const copper=mat('Copper strap fasteners','#b67941',.57,.46);
  const bronze=mat('Rubbed brass handles','#d6a35b',.71,.33);
  const pi=Math.PI,F=.91,R=.875,B=.318,rise=.545;
  const angle=Math.atan(rise),incline=angle-pi/2;
  const length=(F+R)/Math.cos(angle);
  const hinge=.808,pinHeight=.185;
  const top=x=>B+rise*(x+F);
  const roofY=top(R);
  function polygon(points,h,b=.003){
    const path=new THREE.Shape();
    path.moveTo(...points[0]);
    for(const p of points.slice(1))path.lineTo(...p);
    path.closePath();
    return new THREE.ExtrudeGeometry(path,{depth:h,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,
      bevelSegments:1,curveSegments:1}).translate(0,0,-h/2);
  }
  // Trim the brick courses neatly against the raked coping. The wall core is
  // set slightly behind the individual brick faces on both sides.
  function cheek(m,x,a,b,c,d,h,r){
    const start=Math.max(a,(c-B)/rise-F);
    if(start>b-.026||d-c<.022)return;
    const points=[[start,c],[b,c],[b,Math.min(d,top(b))]];
    const k=(d-B)/rise-F;
    if(k>start+.009&&k<b-.009)points.push([k,d]);
    if(top(start)>c+.01)points.push([start,Math.min(d,top(start))]);
    const g=polygon(points,h,r);
    add(g.rotateY(pi/2),m,x,0,0);
  }
  for(const s of [-1,1]){
    const x=s*.891;
    cheek(mortar,x,-F+.004,R,.04,roofY,.231,0);
    box(stair[1],x,.055,(F-R)/2,.272,.11,F+R,.009);
    for(let j=0;j<10;j++){
      const c=.115+j*.12;
      for(let i=0;i<8;i++){
        const a=-F+i*.3-.15*(j%2);
        cheek(brick[(i*7+j*5+7+s)%6],x,Math.max(-F,a)+.008,Math.min(R,a+.3)-.008,c,c+.105,.244,.003);
      }
    }
  }
  // Rear plinth with a recessed grille and stone surround.
  box(mortar,0,.666,-.965,2.012,1.292,.182,.004);
  box(stair[1],0,.056,-.965,2.052,.112,.198,.008);
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
    const a=-1.014+i*.29-.145*(j%2);
    const x0=Math.max(-1.014,a),x1=Math.min(1.014,a+.29);
    if(x1-x0<.03)continue;
    box(brick[(i*5+2*j)%6],(x0+x1)*.5,.172+j*.12,-.967,x1-x0-.009,.111,.193,.004);
  }
  box(stone,0,1.346,-.977,2.072,.087,.237,.009);
  box(edge,0,1.422,-.979,2.106,.078,.267,.009);
  box(stone,0,.794,-1.088,.825,.434,.071,.016);
  box(rim,0,.797,-1.127,.711,.326,.044,.011);
  box(voidMat,0,.797,-1.152,.655,.27,.017,.004);
  for(let i=-4;i<=4;i++)box(iron,i*.069,.797,-1.166,.022,.284,.031,.003);
  for(const y of [.733,.862])box(rim,0,y,-1.183,.684,.016,.018,.003);
  for(const s of [-1,1])for(const t of [-1,1])
    add(new THREE.CylinderGeometry(.014,.014,.011,7).rotateX(-pi/2),copper,s*.33,.797+t*.138,-1.15);

  // Stone nosings, a rebate for the hatch and the dark inner reveal.
  box(stair[1],0,.084,1.038,1.686,.168,.322,.019);
  box(stair[0],0,.163,1.043,1.72,.066,.336,.01);
  box(stair[0],0,.177,.798,1.567,.354,.239,.015);
  box(edge,0,.347,.802,1.609,.071,.271,.012);
  box(iron,0,.386,.835,1.536,.019,.091,.004);
  for(let i=0;i<4;i++){
    const h=.314-.084*i,z=.496-.37*i;
    box(stair[i+1],0,h/2,z,1.548,h,.373,.009);
    box(stair[i],0,h,z+.165,1.552,.028,.066,.005);
    box(stair[i+1],0,h+.003,z+.086,1.535,.008,.022,.002);
  }
  box(voidMat,0,.568,-.846,1.567,1.136,.051,.007);
  box(iron,0,.035,-.143,1.553,.063,1.446,.005);
  for(const s of [-1,1]){
    box(stair[3],s*.71,.56,-.824,.13,1.113,.115,.009);
    box(stair[2],s*.714,1.105,-.804,.169,.063,.145,.009);
  }
  box(stair[2],0,1.177,-.798,1.545,.112,.14,.009);

  // Local plane axes are right, uphill and out. Both leaves use the same
  // mortises and forged straps, one on its open iron stay.
  function slope(g,m,x,t,n){
    g.translate(x,t,n).rotateX(incline);
    add(g,m,0,B,F);
  }
  function beam(m,x,t,n,w,l,d,r=.005){
    slope(hewn(w,l,d,r),m,x,t,n);
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const l=length/4;
      beam((j%3)?stone:edge,s*.896,(j+.5)*l,.045,.319,l-.005,.104,.008);
    }
    beam(iron,s*.824,length*.5,.119,.109,length,.055);
    beam(green,s*.762,length*.5,.098,.046,length,.064);
    const rot=s<0?-1.765:0;
    function leaf(g,m,a,t,n){
      g.translate(-s*a,t,n).rotateY(rot);
      slope(g,m,s*hinge,0,pinHeight);
    }
    function block(m,a,t,n,w,l,d,r=.006){
      leaf(hewn(w,l,d,r),m,a,t,n);
    }
    function screw(a,t,n,sign=1,m=bronze,r=.014){
      leaf(new THREE.CylinderGeometry(.82*r,r,.013,7).rotateX(sign*pi/2),m,a,t,n);
    }
    const W=.766,u=.033;
    for(let i=0;i<6;i++){
      const w=W/6-.002,a=u+(i+.5)*W/6;
      const g=plankUV(hewn(w,length-.025,.053,.004),w,length,i+(s===1?2:0));
      leaf(g,plank[(i*3+2+s)%4],a,length/2,-.048);
      const underside=plankUV(hewn(w,length-.039,.019,.004),w,length,i+2);
      leaf(underside,back,a,length/2,-.081);
    }
    for(const a of [.082,.749]){
      block(green,a,length/2,-.013,.097,length-.014,.033);
      block(oak,a,length/2,-.103,.095,length-.014,.042);
    }
    for(const t of [.065,length-.065]){
      block(green,.4155,t,-.014,.584,.105,.035);
      block(oak,.4155,t,-.103,.584,.103,.044);
    }
    // Braces take the weight from the bottom knuckle to the far top corner.
    const diagonal=plankUV(hewn(.101,Math.hypot(.563,length-.604),.041,.006),.101,length-.5,6);
    diagonal.rotateZ(s*Math.atan2(.563,length-.604));
    leaf(diagonal,oak,.414,length*.5,-.111);
    if(s<0)block(iron,.505,1.14,-.109,.106,.118,.044);

    for(const t of [.256,length-.256]){
      beam(iron,s*.908,t,.113,.166,.144,.028,.005);
      for(const d of [-1,1]){
        beam(iron,s*.847,t+d*.079,.15,.086,.059,.069,.006);
        slope(new THREE.CylinderGeometry(.015,.019,.017,7).rotateX(pi/2),copper,
          s*.948,t+d*.039,.136);
        slope(new THREE.CylinderGeometry(.041,.041,.066,12),iron,s*hinge,t+d*.081,pinHeight);
        slope(new THREE.CylinderGeometry(.027,.027,.022,12),bronze,s*hinge,t+d*.124,pinHeight);
      }
      slope(new THREE.CylinderGeometry(.045,.045,.088,12),rim,s*hinge,t,pinHeight);
      const outline=[[0,-.04],[.164,-.056],[.184,-.04],[.499,-.03],[.545,-.055],[.641,0],[.545,.055],
        [.499,.03],[.184,.04],[.164,.056],[0,.04]].map(([a,b])=>[-s*a,b]);
      leaf(polygon(outline,.021,.003),iron,0,t,.017);
      block(rim,.336,t,-.009,.44,.052,.032,.004);
      block(oak,.416,t,-.109,.596,.114,.048);
      for(const a of [.093,.314,.545]){
        screw(a,t,.036,1,a===.314?copper:bronze,.018);
        screw(a,t,-.138,-1,iron,.022);
        screw(a,t,-.149,-1,copper,.011);
      }
      for(const a of [.074,.747])screw(a,t,-.135,-1,iron,.016);
    }
    // Rolled drip edges, a forged ring pull, and an open latch.
    for(const t of [.016,length-.016]){
      block(rim,.415,t,-.048,.776,.033,.122,.004);
      for(const a of [.079,.409,.751])screw(a,t,.021,1,copper,.01);
    }
    block(iron,.601,.758,-.003,.132,.222,.046,.012);
    for(const t of [.684,.833])screw(.601,t,.027,1,copper);
    leaf(new THREE.CylinderGeometry(.035,.047,.041,10).rotateX(pi/2),bronze,.601,.778,.041);
    leaf(new THREE.TorusGeometry(.078,.015,8,22),bronze,.601,.706,.062);
    block(iron,.752,.509,.023,.106,.131,.034);
    for(const t of [.465,.552])screw(.751,t,.049);
    if(s>0){
      block(rim,.668,.509,.053,.243,.061,.026);
      block(copper,.777,.509,.061,.025,.093,.04);
      block(iron,.591,.509,.068,.053,.024,.006,.002);
    }else{
      block(rim,.75,.509,.069,.037,.045,.073,.006);
    }
  }
  // Articulated stay on the raised leaf.
  const a=V(-.763,.646,.122),b=V(-.654,.884,.34),c=V(-.78,1.14,.692);
  for(const [p,q] of [[a,b],[b,c]]){
    const line=new THREE.LineCurve3(p,q);
    slope(new THREE.TubeGeometry(line,1,.018,7),iron,0,0,0);
  }
  for(const p of [a,b,c]){
    slope(new THREE.CylinderGeometry(.031,.031,.047,10).rotateZ(pi/2),rim,p.x,p.y,p.z);
    slope(new THREE.CylinderGeometry(.02,.02,.012,6).rotateZ(-pi/2),bronze,p.x+.024,p.y,p.z);
  }
  return finish();
}
