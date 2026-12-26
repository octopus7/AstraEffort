import * as THREE from 'three';

// 석탄 양동이. Origin at the bottom of the rolled foot. Pour toward +Z.
export const view = [1.134,.753,.912];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);
const {sin,cos,PI}=Math;
const tau=2*PI;
const sat=t=>Math.min(1,Math.max(0,t));
function sequence(key) {
  return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
}
function paint() {
  const rnd=sequence(711530);
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=384;
  const ctx=canvas.getContext('2d');
  const enamel=ctx.createLinearGradient(0,0,0,384);
  for(const [stop,tint] of [[0,'#143943'],[.064,'#2a6671'],[.143,'#37818a'],[.28,'#367e86'],
    [.55,'#296a75'],[.787,'#21545f'],[.906,'#1b4551'],[1,'#153441']]) enamel.addColorStop(stop,tint);
  ctx.fillStyle=enamel;ctx.fillRect(0,0,1536,384);
  for(let i=0;i<342;i++) {
    const x=rnd()*1536, y=rnd()*384-69, len=38+rnd()*228, spread=2+rnd()*41;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+spread*.7,y+len*.41,x+spread*.42,y+len*.82,x+3,y+len);
    ctx.lineTo(x+4,y+len*.47);ctx.closePath();
    ctx.fillStyle=i%2?'rgba(178,234,181,.035)':'rgba(6,8,28,.067)';ctx.fill();
  }
  // Enamel wears first at the rolled beads. A bright cut edge borders the
  // older iron exposed at the centre of each chipped patch.
  function chip(x,y,w,h,angle) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const rim=Array.from({length:12},(_,i)=>{
      const a=tau*i/12;
      return [w*cos(a)*(.68+.45*rnd()),h*sin(a)*(.74+.42*rnd())];
    });
    for(const [dx,dy,s,col] of [[0,1.2,1.09,'#61a49c'],[0,0,1,'#192f39'],[-.7,-.2,.76,'#805035'],[0,-.3,.46,'#b57b46']]) {
      ctx.beginPath();
      for(const [p,q] of rim) ctx.lineTo(p*s+dx,q*s+dy);
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }
    ctx.restore();
  }
  for(let j=0;j<44;j++) {
    const x=rnd()*1536,y=[36,63,315,350][j%4]+(rnd()-.5)*20;
    const r=3+rnd()*13;
    chip(x,y,r,r*.43,(rnd()-.5)*.49);
    if(j%3!==1) chip(x+r*1.35,y-5,r*.23,r*.16,rnd()*PI);
  }
  for(let i=0;i<77;i++) {
    const x=rnd()*1536,y=46+rnd()*291, a=rnd()*2.1-.74, length=rnd()*53+7;
    const dx=cos(a)*length,dy=sin(a)*length;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*.8,y+dy*.8+2);ctx.lineTo(x+dx,y+dy);
    ctx.lineTo(x+dx*.73,y+dy*.73);ctx.closePath();
    ctx.fillStyle=i%3?'rgba(132,198,172,.34)':'rgba(8,24,37,.46)';
    ctx.fill();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=THREE.RepeatWrapping;
  tex.name='Teal enamel | exposed iron, abrasion and kiln streaks';
  return tex;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='석탄 양동이';
  const random=sequence(49035);
  const parts=[];
  function finish(name,metalness,roughness,opt={}) {
    const mat=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true,...opt});
    const b={mat,p:[],c:[],uv:[],tri:[],seam:[]};
    parts.push(b);
    return b;
  }
  const outer=finish('Kiln-fired teal enamel',.33,.428,{map:paint()});
  const inner=finish('Seasoned iron and coal dust',.23,.72);
  const trim=finish('Rubbed bronze rolled seams',.69,.377);
  const iron=finish('Forged iron bail and ears',.61,.421);
  const grip=finish('Turned pearwood',.026,.5);
  const coal=finish('Fractured anthracite',.276,.36);
  function add(b,p,c,u,t) {
    const i=b.p.length/3;
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,t);
    return i;
  }
  function join(b,row,next,flip=false) {
    for(let i=0;i<row.length-1;i++) {
      const a=row[i],d=row[i+1],e=next[i],f=next[i+1];
      if(flip) b.tri.push(a,e,d,d,e,f);
      else b.tri.push(a,d,e,d,f,e);
    }
  }
  function bands(b,n,len,fn,flip=false) {
    let prev;
    for(let j=0;j<len;j++) {
      const row=[];
      for(let i=0;i<=n;i++) {
        const [p,c,v]=fn(i*tau/n,j,i);
        row.push(add(b,p,c,i/n,v??j/(len-1)));
      }
      b.seam.push([row[0],row[n]]);
      if(prev) join(b,prev,row,flip);
      prev=row;
    }
  }
  // The rolled opening extends and rises to form the short pouring lip.
  const pour=a=>Math.pow(Math.max(cos(a),0),4.6);
  const shell=(a,y,r,lip=0)=>{
    const s=pour(a)*lip;
    return V(r*sin(a),y+.043*s,r*cos(a)+.058*s);
  };
  const barrel=[
    [.111,.009,0,.36],[.115,.016,0,.53],[.117,.024,0,.92],
    [.1175,.032,0,1],[.12,.037,0,1.15],[.121,.04,0,1.06],[.12,.043,0,.78],
    [.119,.046,0,.72],[.12,.053,0,.95],[.126,.087,.026,1],
    [.133,.128,.114,1],[.141,.172,.31,1],[.1445,.191,.47,.94],
    [.1455,.197,.556,.74],[.1495,.20,.601,.9],[.151,.203,.643,1.21],
    [.1505,.207,.682,1.14],[.149,.21,.724,.78],
    [.15,.214,.77,.84],[.153,.226,.911,1],[.157,.236,1,.68]
  ];
  bands(outer,88,barrel.length,(a,j)=>{
    const [r,y,l,b]=barrel[j];
    const flute=Math.pow(.5+.5*cos(18*a),4)*sat((y-.043)/.022)*sat((.199-y)/.027);
    const p=shell(a,y,r+.0018*flute,l);
    return [p,C(0xffffff).multiplyScalar(b*(.961+.088*flute+.044*cos(4*a))),y/.236];
  });
  const lining=[[.157,.236,1,0x806042],[.15,.237,1,0x575355],[.146,.228,.917,0x393d49],
    [.143,.21,.713,0x252532],[.125,.138,.119,0x191d28],[.109,.018,0,0x201e25],
    [.001,.018,0,0x1b1d24]];
  bands(inner,88,lining.length,(a,j)=>{
    const [r,y,p,c]=lining[j];return [shell(a,y,r,p),C(c)];
  });
  function ring(b,profile,count=72,lip=false) {
    bands(b,count,profile.length,(a,j)=>{
      const [r,y,c]=profile[j];
      return [shell(a,y,r,lip?1:0),C(c).multiplyScalar(1+.069*sin(8*a)+.041*cos(15*a))];
    });
  }
  ring(trim,[[.0001,.008,0x463933],[.096,.008,0x39404e],[.103,.005,0x242732],
    [.108,.001,0x3e3633],[.112,0,0x684531],[.119,0,0x765030],[.123,.002,0xb5814a],
    [.124,.005,0xc4924f],[.124,.014,0xa57845],[.122,.018,0xdbad66],[.118,.02,0x715336],
    [.114,.019,0x523a2c],[.112,.01,0x403937]]);
  ring(trim,[[.15,.231,0x774526],[.158,.23,0x91613a],[.163,.231,0xb78554],
    [.165,.235,0xb38b54],[.164,.24,0xe5ba6c],[.16,.243,0xe9c379],
    [.154,.244,0xcc9855],[.149,.242,0xb58244],[.147,.238,0x7d583d],
    [.147,.234,0x553c30],[.15,.231,0x694730]],88,true);
  function makeFrame(origin,unit,hint) {
    const z=hint.clone().cross(unit).normalize();
    const x=unit.clone().cross(z).normalize();
    return (u,h,w)=>origin.clone().addScaledVector(x,u).addScaledVector(unit,h).addScaledVector(z,w);
  }
  function spindle(b,origin,axis,profile,n=18) {
    const frame=makeFrame(origin,axis,Math.abs(axis.z)>.9?V(1,0,0):V(0,0,1));
    bands(b,n,profile.length,(a,j)=>{
      const [r,y,c]=profile[j];
      const grain=b===grip?(.92+.112*sin(8*a+31*y)+.046*cos(14*a-72*y)) :1;
      return [frame(r*sin(a),y,r*cos(a)),C(c).multiplyScalar(grain)];
    });
  }
  function button(b,origin,axis,r) {
    spindle(b,origin,axis,[[r,-.003,0x4f382e],[r,.0005,0x80502f],[r*.77,.0023,0xe7b968],
      [r*.35,.0031,0xd99f56],[.00001,.0032,0xd1a15a]],12);
  }
  function bentBar(points,radius,segments,hint) {
    const curve=new THREE.CatmullRomCurve3(points);
    const frames=[];
    for(let j=0;j<=segments;j++) {
      const t=j/segments;
      frames.push(makeFrame(curve.getPointAt(t),curve.getTangentAt(t),hint));
    }
    bands(iron,10,frames.length,(a,j)=>{
      const color=C(0x474a51).lerp(C(0x87817b),.28+.16*cos(a*3));
      return [frames[j](radius*sin(a),0,radius*cos(a)),color];
    });
  }
  // Tapered mounting ears lie against the flaring body. Counter-rivets secure
  // the spring wire at the two pivots, clear of the rolled lip.
  for(const side of [-1,1]) {
    const outline=[[-.013,.136],[.013,.136],[.02,.145],[.018,.178],[.024,.188],
      [.021,.205],[.013,.215],[-.013,.215],[-.021,.204],[-.024,.188],[-.018,.177],[-.02,.145]];
    const bodyAt=y=>.112+.18*y;
    const levels=[[-.002,.91,0x24242b],[.009,1,0x313540],[.013,.895,0x666566]];
    let prev;
    for(const [d,s,col] of levels) {
      const row=outline.map(([z,y])=>{
        const h=.179+(y-.179)*s;
        return add(iron,V(side*(bodyAt(h)+d),h,z*s),C(col),.5+z*16,(y-.13)*10);
      });
      row.push(row[0]);
      if(prev) join(iron,prev,row,side===1);
      prev=row;
    }
    const mid=add(iron,V(side*(bodyAt(.179)+.0135),.179,0),C(0x505057),.5,.5);
    for(let i=0;i<outline.length;i++) {
      const tri=[mid,prev[i+1],prev[i]];
      iron.tri.push(...(side===1?tri:tri.reverse()));
    }
    const axis=V(side,0,0);
    button(trim,V(side*(bodyAt(.152)+.013),.152,0),axis,.0075);
    spindle(trim,V(.157*side,.196,0),axis,[[.012,-.006,0x7b452c],[.013,.001,0xa36a43],
      [.012,.009,0xd3a65f],[.014,.012,0x8a5935],[.016,.017,0xb6783d],[.014,.02,0xe5b364],
      [.008,.021,0x9f663a],[.00001,.021,0x714632]]);
    // Wound eye at the end of the bail.
    const eye=[];
    for(let i=0;i<=16;i++) eye.push(V(.166*side,.196+.013*cos(i*tau/16),.013*sin(i*tau/16)));
    bentBar(eye,.0045,20,V(1,0,0));
  }
  const right=new THREE.CubicBezierCurve3(V(.166,.206,0),V(.188,.304,-.03),
    V(.143,.415,-.066),V(.054,.415,-.066)).getPoints(18);
  const bail=right.concat(right.slice().reverse().map(p=>V(-p.x,p.y,p.z)));
  bentBar(bail,.00455,46,V(0,0,1));
  const center=V(0,.415,-.066);
  const handle=[[.006,-.056,0x673622],[.013,-.056,0x89401e],[.016,-.053,0xe49541],
    [.016,-.047,0xb96b2f],[.014,-.045,0x6d2c19],[.0145,-.042,0xb66229],[.016,-.035,0xd68d47],
    [.018,-.009,0xd5924f]];
  spindle(grip,center,V(1,0,0),handle.concat(handle.slice().reverse().map(([r,y,c])=>[r,-y,c])),24);
  for(const side of [-1,1]) {
    spindle(trim,center,V(side,0,0),[[.014,.053,0x845330],[.014,.057,0xd99f50],
      [.012,.059,0xa47344],[.004,.059,0x694733]],20);
  }
  // Tip using a short secondary loop, clear of the base.
  bentBar([V(-.044,.085,-.114),V(-.048,.084,-.146),V(-.037,.074,-.176),V(0,.071,-.181),
    V(.037,.074,-.176),V(.048,.084,-.146),V(.044,.085,-.114)],.0063,22,V(0,1,0));
  for(const side of [-1,1]) {
    const axis=V(side*.344,-.166,-.924).normalize();
    button(trim,V(side*.044,.085,-.118),axis,.0126);
  }
  // The load is built of split, bevel-edged lumps with alternating dull
  // cleavage planes and steely glints. A darker inner bed closes the gaps.
  ring(inner,[[.133,.202,0x151926],[.14,.222,0x11131b],[.089,.245,0x17161e],
    [.024,.258,0x11121a],[.001,.26,0x181823]],60);
  function lump(origin,w,d,h,tilt) {
    const n=5+Math.floor(3*random()), phase=tau*random();
    const base=C([0x252938,0x262735,0x1a1e27,0x303344,0x20212a][Math.floor(5*random())]);
    const crownSize=.46+random()*.411;
    const cutX=.46*(random()-.5), cutZ=.368*(random()-.5);
    const shape=[];
    for(let i=0;i<n;i++) {
      const a=(i+.46*(random()-.5))*tau/n;
      shape.push({x:sin(a)*(.83+.32*random()),z:cos(a)*(.86+.26*random()),
        cap:random()*.46-.23,kink:random()-.5,b:.68+.65*random()});
    }
    const profile=[[.071,-.925,.38],[.795,-.74,.59],[1,-.075,.81],[.941,.565,.86],
      [crownSize+.1,.781,1.34],[crownSize,.834,1.02]];
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,phase,random()*1.41-.686));
    const first=coal.p.length/3;
    bands(coal,n,profile.length,(a,j,i)=>{
      const k=shape[i%n], [r,y,c]=profile[j];
      const s=r*(1+k.kink*(j===2?.305:.168));
      const p=V(w*(k.x*s+cutX*y),h*(y+k.cap*r),d*(s*k.z+cutZ*y)).applyQuaternion(q).add(origin);
      return [p,base.clone().multiplyScalar(c*k.b)];
    });
    const last=coal.p.length/3-n-1;
    const upper=V(w*cutX*.855,h*.855,d*cutZ*.855).applyQuaternion(q).add(origin);
    const lower=V(w*cutX*-.925,h*-.925,d*cutZ*-.925).applyQuaternion(q).add(origin);
    const cap=add(coal,upper,base.clone().multiplyScalar(1.18),.5,1);
    const foot=add(coal,lower,base.clone().multiplyScalar(.38),.5,0);
    for(let i=0;i<n;i++) coal.tri.push(cap,last+i,last+i+1,foot,first+i+1,first+i);
  }
  for(const [count,dist,y,w,dy] of [[15,.111,.236,.038,.033],[10,.075,.257,.042,.031],[5,.038,.281,.035,.029]]) {
    for(let j=0;j<count;j++) {
      const a=(j+random()*.35)*tau/count;
      const tip=pour(a)*Math.pow(dist/.111,2.25);
      const p=V(dist*sin(a),y+.042*tip+(random()-.5)*.016,dist*cos(a)+.052*tip);
      lump(p,w*(.82+.34*random()),w*(.8+.157*random()),dy*(.77+.48*random()),(random()-.5)*.86);
    }
  }
  lump(V(.006,.306,.019),.049,.031,.034,.57);
  for(let j=0;j<16;j++) {
    const a=(j+.6)*tau/16;
    const r=.056+.052*random(), p=pour(a)*r/.114;
    lump(V(r*sin(a),.302-r*.462+.028*p,r*cos(a)+.04*p),.023,.014,.015,.6);
  }
  for(const b of parts) {
    let g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.tri);g.computeVertexNormals();
    const nn=g.getAttribute('normal');
    for(const [a,d] of b.seam) {
      const avg=V().fromBufferAttribute(nn,a).add(V().fromBufferAttribute(nn,d)).normalize();
      nn.setXYZ(a,avg.x,avg.y,avg.z);nn.setXYZ(d,avg.x,avg.y,avg.z);
    }
    if(b===coal) {
      const sharp=g.toNonIndexed();
      const smooth=sharp.getAttribute('normal').clone();
      sharp.computeVertexNormals();
      const norm=sharp.getAttribute('normal');
      for(let j=0;j<norm.count;j++) {
        const a=V().fromBufferAttribute(norm,j).lerp(V().fromBufferAttribute(smooth,j),.183).normalize();
        norm.setXYZ(j,a.x,a.y,a.z);
      }
      g.dispose();g=sharp;
    }
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    group.add(mesh);
  }
  return group;
}
