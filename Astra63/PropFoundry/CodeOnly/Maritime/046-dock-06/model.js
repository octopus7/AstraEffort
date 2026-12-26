import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const PI=Math.PI;
function stock(w,h,d,r) {
  if (!r) return new THREE.BoxGeometry(w,h,d);
  const pos=[],norm=[],uv=[],extent=[w/2,h/2,d/2];
  r=Math.min(r,...extent.map(x=>x*.85));
  function corner(sign,axis) {
    return V(...extent.map((v,i)=>(v-(axis===i?0:r))*sign[i]));
  }
  function face(points,normal) {
    normal.normalize();
    const [a,b,c]=points;
    if (b.clone().sub(a).cross(c.clone().sub(a)).dot(normal)<0) points.reverse();
    const t=normal.toArray().map(Math.abs), dominant=t.indexOf(Math.max(...t));
    for (const index of (points.length===3?[0,1,2]:[0,1,2,0,2,3])) {
      const p=points[index],n=normal.clone();
      for(let i=0;i<3;i++) if (Math.abs(Math.abs(p.getComponent(i))-extent[i])<1e-6) {
        n.setComponent(i,n.getComponent(i)+Math.sign(p.getComponent(i))*.56);
      }
      pos.push(...p.toArray());
      norm.push(...n.normalize().toArray());
      uv.push(dominant===0?p.z:p.x,dominant===1?p.z:p.y);
    }
  }
  for(let axis=0;axis<3;axis++) for(const s of [-1,1]){
    const first=(axis+1)%3, second=(axis+2)%3;
    const signs=[0,0,0];
    signs[axis]=s;
    const n=V(...signs);
    face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>{
      signs[first]=a; signs[second]=b; return corner(signs,axis);
    }),n);
    for (const f of [-1,1]){
      signs[first]=f;signs[second]=-1;
      const p=corner(signs,axis),q=corner(signs,first);
      signs[second]=1;
      face([p,q,corner(signs,first),corner(signs,axis)],n.clone().setComponent(first,f));
    }
  }
  for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]){
    face([0,1,2].map(i=>corner([x,y,z],i)),V(x,y,z));
  }
  const g=new THREE.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  return g;
}

function workshop(seed) {
  const groups=new Map(),root=new THREE.Group();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  let matrix=new THREE.Matrix4();
  const material=(name,color,roughness=.7,metalness=0,map=null)=>new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,map,vertexColors:true
  });
  function frame(x,y,z,yaw,draw) {
    const parent=matrix;
    matrix=parent.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    draw();matrix=parent;
  }
  const quaternion=rot=>rot?.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0])));
  function add(geo,mat,x,y,z,rot,tint=1) {
    const local=new THREE.Matrix4().makeRotationFromQuaternion(quaternion(rot)).setPosition(x,y,z);
    geo.applyMatrix4(matrix.clone().multiply(local));
    const {position:p,normal:n,uv}=geo.attributes,indices=geo.index;
    if (!groups.has(mat)) groups.set(mat,{position:[],normal:[],uv:[],color:[],index:[]});
    const batch=groups.get(mat),start=batch.position.length/3;
    for (let i=0;i<p.count;i++) {
      batch.position.push(p.getX(i),p.getY(i),p.getZ(i));
      batch.normal.push(n.getX(i),n.getY(i),n.getZ(i));
      batch.uv.push(uv?.getX(i)||0,uv?.getY(i)||0);
      const t=typeof tint==='function'?tint(p.getX(i),p.getY(i),p.getZ(i)):tint;
      if (typeof t==='number') batch.color.push(t,t,t); else batch.color.push(...t);
    }
    for (let i=0;i<(indices?.count||p.count);i++) batch.index.push(start+(indices?indices.getX(i):i));
    geo.dispose();
  }
  function box(mat,x,y,z,w,h,d,r=0,rot=null,tint=1) {
    add(stock(w,h,d,r),mat,x,y,z,rot,tint);
  }
  function rod(mat,a,b,r,sides=12,rt=r,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    const center=u.lerp(v,.5);
    add(new THREE.CylinderGeometry(rt,r,dir.length(),sides),mat,...center.toArray(),q,tint);
  }
  function strap(mat,a,b,w,d,r=.008,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    box(mat,...u.lerp(v,.5).toArray(),w,dir.length(),d,r,q,tint);
  }
  function ring(mat,x,y,z,r,t,rot=null,sides=24,profile=7) {
    add(new THREE.TorusGeometry(r,t,profile,sides),mat,x,y,z,rot);
  }
  function finish() {
    for (const [mat,part] of groups) {
      const g=new THREE.BufferGeometry();
      for (const key of ['position','normal','uv','color']) g.setAttribute(key,new THREE.Float32BufferAttribute(part[key],key==='uv'?2:3));
      g.setIndex(part.index);
      const obj=new THREE.Mesh(g,mat);
      obj.name=mat.name;root.add(obj);
    }
    return root;
  }
  return {material,random,frame,add,box,rod,strap,ring,finish};
}

// Quarter-sawn boards with irregular pores, growth lines and the occasional knot.
function oakTexture(random) {
  if(typeof document==="undefined") return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f5eee4';c.fillRect(0,0,512,512);
  for(let i=0;i<620;i++){
    const x=random()*512, y=random()*512, dx=random()*7;
    c.strokeStyle=i%4?'rgba(82,54,28,.18)':'rgba(255,255,244,.4)';
    c.lineWidth=.4+random()**5*4;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-dx,y+23,x+dx,y+45,x,y+random()*135+60);c.stroke();
  }
  for(let i=0;i<14;i++){
    const x=random()*512,y=random()*512;
    c.fillStyle='rgba(81,49,28,.30)';
    c.beginPath();c.ellipse(x,y,3,7,.02,0,PI*2);c.fill();
    for(let j=0;j<4;j++){
      c.strokeStyle='rgba(99,60,30,.21)';
      c.beginPath();c.ellipse(x,y,4+j*3,10+j*8,.03,0,PI*2);c.stroke();
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  map.repeat.set(1.12,.57);map.anisotropy=4;
  return map;
}


// Irregular flecks in a split block, repeated in world metres.
function quarryTexture(random) {
  if (typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f0eee8';ctx.fillRect(0,0,512,512);
  for(let i=0;i<6200;i++){
    const r=1+random()**8*12,x=random()*512,y=random()*512;
    ctx.fillStyle=i%3?'rgba(94,77,60,.084)':'rgba(255,254,245,.4)';
    ctx.beginPath();ctx.ellipse(x,y,r*.85,r*.36,random()*1.2-.6,0,PI*2);ctx.fill();
  }
  for(let i=0;i<90;i++){
    const x=random()*512,y=random()*512;
    ctx.strokeStyle='rgba(89,81,59,.18)';ctx.lineWidth=.5+random();
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y+1);ctx.lineTo(x+random()*24+6,y+random()*5);ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;map.repeat.set(1.15,1.15);
  return map;
}

export const view=[.45,.48,1];

// Pair of closed oak mitre gates, 5.10 m between quoins. Sill at y=0,
// z-positive points towards the high pound. Heel centres z=-.24.
export function createProp(){
  const {random,material,frame,add,box,rod,strap,ring,finish}=workshop(4606);
  const grain=oakTexture(random);
  const oak=material('Oiled honey oak',0xc5804e,.83,0,grain);
  const end=material('Brown oak stiles',0x925539,.76,0,grain);
  const tread=material('Weathered elm decking',0xc49061,.82,0,grain);
  const teal=material('Verdigris green painted castings',0x245857,.49,.35);
  const deep=material('Tarred wrought iron',0x263c43,.55,.48);
  const steel=material('Bright wear edges',0x839294,.44,.64);
  const brass=material('Gunmetal fittings',0xc99349,.37,.63);
  const ivory=material('Linseed white',0xf8e4b9,.47,.12);
  const oxide=material('Vermilion counterweight',0xac4233,.52,.24);
  const flecks=quarryTexture(random);
  const stone=material('Rough dressed limestone',0xb69e86,.86,0,flecks);
  const cap=material('Sandstone coping',0xd3bf9e,.84,0,flecks);
  const joint=material('Deep lime mortar',0x726253,.93);
  const rust=material('Damp oxides',0x704b35,.77,.25);
  const blue=material('Stone footings',0x687373,.88);
  const theta=.284, L=2.55/Math.cos(theta), deck=2.66;
  function pin(x,y,z,side=1,r=.028,mat=steel){
    rod(mat,[x,y,z],[x,y,z+side*.025],r,6,r*.87);
  }
  function post(x,y,z,h){
    const up=(m,a,b,r1,r2=r1,n=12)=>rod(m,[x,y+a,z],[x,y+b,z],r1,n,r2);
    up(deep,0,.067,.16,.148);up(teal,.065,h-.04,.093,.113);
    up(brass,h-.07,h-.045,.119);up(deep,h-.045,h,.153,.143);up(ivory,h,h+.023,.14,.118);
  }
  for (const s of [1,-1]){
    const cx=-s*3.02;
    // Two coursed stone hinge piers, interrupted bond and damp plinth.
    box(joint,cx,1.18,0,.853,2.35,1.73);
    box(blue,cx,.155,0,.99,.31,1.92,.045);
    for (let i=0;i<6;i++){
      const y=.49+i*.342;

      if (i%2===0) {
        for(const j of [-1,1]) box(stone,cx,y,j*.449,.929,.332,.889,.025,null, .77+.23*random()+i*.028);
      } else {
        box(stone,cx,y,0,.924,.332,.91,.025,null, .81+.20*random()+i*.023);
        for(const j of [-1,1]) box(stone,cx,y,j*.682,.921,.332,.431,.023,null, .85+.16*random()+i*.02);
      }
    }
    box(blue,cx,2.374,0,.97,.088,1.859,.015);
    for(let i=0;i<3;i++) box(cap,cx,2.498,(i-1)*.643,1.01,.164,.636,.024,null,.9+random()*.18);
    post(cx-s*.07,2.58,.61,.315);
    box(deep,cx+s*.185,2.595,-.24,.6,.06,.42,.014);
    for (const d of [-1,1]) rod(brass,[cx+s*.01,2.612,-.24+d*.132],[cx+s*.01,2.658,-.24+d*.132],.035,6);
    // Wrought iron pintle anchor straps wrap around the heel post.
    for(const y of [.42,2.14]){
      box(deep,cx,y,.906,.50,.146,.042,.012);
      for(const off of [-.15,.15]) pin(cx+off,y,.921,1,.03,brass);
    }
    frame(-s*2.55,0,-.24,-s*theta,()=>{
      const B=(m,x,y,z,w,h,d,r=.012,rot,t)=>box(m,s*x,y,z,w,h,d,r,rot,t);
      // Narrow oak boards. The deeper, perpetually soaked ends are a darker tone.
      const boardSpan=(L-.27)/13;
      for(let i=0;i<13;i++){
        const u=.14+(i+.5)*boardSpan;
        const tone=.74+random()*.35;
        for(const [lo,hi] of [[.07,.73],[.73,1.18],[1.18,2.34]]) {
          B(oak,u,(hi+lo)/2,0,boardSpan-.004,hi-lo,.155,.005,null,(x,y,z)=>{
            const f=tone*Math.min(1,.32+.64*y);
            return [f,f*(.97+.035*y),f*(.98+.02*y)];
          });
        }
      }
      B(end,.092,1.24,0,.205,2.44,.24,.018);
      B(end,L-.092,1.23,0,.176,2.46,.253,.017);
      B(deep,L*.5,.083,0,L,.166,.288,.019);
      B(teal,L*.5,2.34,0,L-.025,.179,.334,.013);
      // Diagonal compression braces and paired metal straps on both faces.
      for(const zSide of [-1,1]){
        const side=zSide;
        for(const [y,h] of [[.255,.144],[1.024,.151],[2.186,.15]]) {
          B(deep,L/2,y,side*.131,L-.024,h,.09);
          B(teal,L/2,y+.009,side*.177,L-.03,h*.69,.028,.006);
          for(let i=0;i<6;i++) pin(s*(.107+i*(L-.214)/5),y+.008,side*.192,side,.023,steel);
        }
        const brace=(u0,y0,u1,y1)=>strap(teal,[s*u0,y0,side*.125],[s*u1,y1,side*.125],.145,.096,.012);
        brace(.235,1.09,L-.208,2.117);
        brace(1.27,.954,L-.24,.326);
        for(const u of [.11,L-.103]){
          B(teal,u,1.192,side*.146,.144,2.176,.083);
          for(const y of [.478,.804,1.27,1.922]) pin(s*u,y,side*.186,side,.024,brass);
        }
        // Low paddle outlet with cast lip and grille.
        B(deep,.765,.632,side*.119,.846,.633,.107,.023);
        B(teal,.765,.632,side*.177,.749,.535,.043,.026);
        B(deep,.765,.632,side*.2,.614,.397,.023,.01,null,.53);
        for(let i=0;i<5;i++) B(steel,.526+i*.118,.631,side*.223,.032,.389,.032,.009,null,.63);
        for(const u of [.438,1.091]) for(const y of [.416,.852]) pin(s*u,y,side*.207,side,.024,brass);
      }
      // Balance tail with a painted heel and riveted weight.
      B(end,-.662,2.755,0,1.746,.246,.219,.018);
      B(ivory,-.871,2.766,0,1.26,.222,.231,.014);
      B(oxide,-1.346,2.754,0,.473,.31,.292,.022);
      for(const u of [-1.534,-1.137,-.39]){
        B(deep,u,2.755,0,.086,.325,.307,.012);
        for(const side of [-1,1]) pin(s*u,2.761,side*.152,side,.025,brass);
      }
      B(ivory,-1.43,2.759,0,.12,.317,.3,.008);
      for(const y of [.27,1.03,2.2,2.525]){
        const rr=y===2.525?.18:.16;
        rod(teal,[0,y-.09,0],[0,y+.09,0],rr,14);
        rod(brass,[0,y+.061,0],[0,y+.085,0],rr+.012,14);
      }
      rod(deep,[0,.05,0],[0,2.93,0],.122,14);
      rod(brass,[0,2.92,0],[0,2.976,0],.14,14,.102);
      // Timber walkway on iron knees and a continuous rounded safety rail.
      for(const u of [.15,L/2,L-.17]){
        B(deep,u,2.522,-.135,.127,.115,.672);
        strap(teal,[s*u,2.14,-.185],[s*u,2.51,-.44],.085,.086);
      }
      for(let i=0;i<4;i++){
        const z=-.385+.161*i,g=stock(L-.016,.086,.156,.01),p=g.attributes.position;
        for(let k=0;k<p.count;k++) if(s*p.getX(k)>0)
          p.setX(k,p.getX(k)+s*(p.getZ(k)+z)*Math.tan(theta));
        add(g,tread,s*L/2,2.617,z,null,.86+random()*.24);
        for(const x of [.204,L-.195]) rod(deep,[s*x,2.657,z],[s*x,2.666,z],.019,7);
      }
      for(const u of [.136,L*.5,L-.142]){
        const base=[s*u,deck,-.368];
        rod(deep,base,[s*u,deck+.102,-.368],.068,10,.044);
        rod(teal,base,[s*u,deck+.79,-.368],.032,10);
        rod(brass,[s*u,deck+.738,-.368],[s*u,deck+.79,-.368],.046,10);
      }
      rod(teal,[s*.14,deck+.401,-.368],[s*(L-.141),deck+.401,-.368],.022,10);
      rod(ivory,[s*.129,deck+.8,-.368],[s*(L-.132),deck+.8,-.368],.042,12);
      for(const u of [.127,L-.129]) add(new THREE.SphereGeometry(.046,10,6),brass,s*u,deck+.8,-.368);
      // Paddle rack, guide shoes, pinion housing and detachable square windlass.
      const u=.773;
      B(teal,u,1.571,.247,.161,1.084,.09,.007);
      for(const y of [1.18,1.87,2.23]){
        B(deep,u,y,.257,.249,.104,.136,.012);
        for(const d of [-.08,.08])pin(s*(u+d),y,.322,1,.019,brass);
      }
      B(steel,u,2.795,.245,.074,1.203,.079,.004);
      for(let i=0;i<8;i++) B(rust,u+.043,2.925+i*.059,.246,.037,.026,.075,.002);
      B(teal,u+.117,2.548,.23,.425,.18,.234,.018);
      B(teal,u+.119,2.78,.239,.319,.362,.229,.022);
      const c=s*(u+.152);
      rod(deep,[c,2.875,.11],[c,2.875,.383],.151,16);
      rod(brass,[c,2.875,.377],[c,2.875,.419],.099,14,.078);
      rod(steel,[c,2.875,.38],[c,2.875,.49],.048,8);
      strap(oxide,[c,2.875,.49],[c+s*.202,3.06,.49],.046,.04);
      rod(brass,[c+s*.202,3.06,.469],[c+s*.202,3.06,.632],.027,10,.035);
    });
  }
  return finish();
}

