import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.58,.435,1];

// A washed, quarter-sawn oak grain.  Coordinates on each piece follow its long axis.
function oakGrain(){
  if(typeof document==='undefined')return null;
  let seed=8394;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const c=document.createElement('canvas'); c.width=1024;c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f5eee5';ctx.fillRect(0,0,1024,512);
  for(let i=0;i<1450;i++){
    const v=rand()*512, len=22+rand()*545, start=-180+rand()*1200;
    ctx.beginPath();ctx.strokeStyle=rand()<.3?'#fff6da8f':'#80513b39';
    ctx.lineWidth=.28+rand()**4*2.9;
    for(let x=start;x<start+len;x+=5){
      const w=2.5*Math.sin(x*.014+v*.09)+4*Math.sin(x*.005+v*.087)+1.6*Math.sin(x*.029+v*.081);
      ctx.lineTo(x,v+w);
    }ctx.stroke();
  }
  for(let i=0;i<290;i++){
    ctx.fillStyle=rand()<.6?'#fff5ce5e':'#94593c30';
    ctx.beginPath();ctx.ellipse(rand()*1024,rand()*512,3+rand()*13,.5+rand()*1.2,rand()*.3-.15,0,Math.PI*2);ctx.fill();
  }
  const map=new THREE.CanvasTexture(c);map.wrapS=map.wrapT=THREE.MirroredRepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// Flat field with twelve planed arrises and clipped corner mitres.
function carcass(w,h,d,b){
  const r=[w/2,h/2,d/2],a=[],p=(s,k)=>r.map((t,i)=>s[i]*(i===k?t:t-b));
  function face(...v){
    const [P,Q,R]=v.map(t=>new THREE.Vector3(...t));
    if(Q.sub(P).cross(R.sub(P)).dot(P)<0)v.reverse();
    a.push(...v[0],...v[1],...v[2]);
    if(v[3])a.push(...v[2],...v[3],...v[0]);
  }
  for(let k=0;k<3;k++)for(const side of [-1,1]){
    const i=(k+1)%3,j=(k+2)%3,s=[1,1,1];s[k]=side;
    face(...[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>{s[i]=x;s[j]=y;return p(s,k)}));
    for(const sign of [-1,1]){
      s[i]=sign;s[j]=1;const t=s.slice();t[j]=-1;
      face(p(s,k),p(s,i),p(t,i),p(t,k));
      if(!k)for(const z of [-1,1]){s[j]=z;face(p(s,k),p(s,i),p(s,j));}
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  g.computeVertexNormals();return g;
}

export function createProp(){
  const root=new THREE.Group(),parts=new Map(),grain=oakGrain();
  root.name='Quarter sawn oak • S roll writing desk';
  const mat=(name,color,roughness=.42,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const oak=mat('Honey oak',0xaf6333,.39,0,grain),golden=mat('Worn oak nosing',0xd28b49,.36,0,grain),
    shade=mat('Stained oak',0x7a3b20,.47,0,grain),recess=mat('Smoked recess',0x512b1c,.58,0,grain),
    fields=[0xbe713c,0xc57b41,0xb76937].map((c,i)=>mat('Figured oak '+(i+1),c,.4,0,grain)),
    brass=mat('Polished brass',0xf2b753,.27,.72),antique=mat('Aged cast brass',0xa66b2c,.36,.64),
    hide=mat('Bottle green leather',0x174a42,.68),inlay=mat('Ochre gold tooling',0xd2a454,.47,.39),
    cream=mat('Linen paper',0xf1daab,.88),folder=mat('Manila card',0xc28d54,.84),cloth=mat('Faded teal board',0x467470,.77);
  let n=0;
  function add(g,m,x,y,z,rx=0,ry=0,rz=0,axis=0){
    if(g.index)g=g.toNonIndexed();g.clearGroups();
    const {position:p,normal:t}=g.attributes, uv=[];
    const offset=(n++*.173)%1;
    for(let j=0;j<p.count;j++){
      const v=[p.getX(j),p.getY(j),p.getZ(j)],u=[t.getX(j),t.getY(j),t.getZ(j)].map(Math.abs);
      const side=u.indexOf(Math.max(...u)),L=axis===side?(side+1)%3:axis;
      uv.push(v[L]*1.36+offset,v[3-side-L]*2.72+offset*2);
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  function board(m,x,y,z,w,h,d,b=.003,rx=0,ry=0,rz=0){
    const size=[w,h,d],axis=size.indexOf(Math.max(...size));
    add(b?carcass(w,h,d,Math.min(b,...size.map(v=>v*.42))):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz,axis);
  }
  const peg=(m,x,y,z,r,d,rt=r)=>add(new THREE.CylinderGeometry(rt,r,d,12),m,x,y,z,Math.PI/2);
  const stud=(m,x,y,z,r)=>add(new THREE.SphereGeometry(r,10,6),m,x,y,z);
  function rod(m,r,points,steps=10,k=6){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(curve,steps,r,k),m,0,0,0);
  }
  function bail(x,y,z,span){
    const l=span/2;
    for(const a of [x-l,x+l]){
      peg(antique,a,y,z+.003,.019,.006,.016);peg(brass,a,y,z+.008,.014,.005,.010);
      peg(brass,a,y,z+.017,.006,.018);stud(brass,a,y,z+.025,.009);
    }
    rod(brass,.005,[[x-l,y,z+.025],[x-l+.01,y-.024,z+.036],[x-l+.025,y-.033,z+.041],[x+l-.025,y-.033,z+.041],[x+l-.01,y-.024,z+.036],[x+l,y,z+.025]]);
    add(new THREE.CylinderGeometry(.008,.008,span-.054,10),antique,x,y-.034,z+.041,0,0,Math.PI/2);
  }
  function lock(x,y,z){
    peg(brass,x,y,z,.011,.003);peg(recess,x,y+.002,z+.002,.003,.002);
    board(recess,x,y-.002,z+.002,.0035,.008,.002,0);
  }
  // A sunk panel under a raised field on each face of the two pedestals.
  for(const s of [-1,1]){
    const X=s*.547;
    board(recess,X,.395,-.017,.411,.606,.749,.006);
    board(recess,X,.023,-.006,.404,.046,.754,.005);
    board(shade,X,.061,-.006,.438,.064,.79,.007);
    board(oak,X,.086,-.006,.448,.028,.805,.007);
    board(golden,X,.104,-.006,.435,.011,.793);
    for(const a of [-1,1]){
      const x=X+a*.196;
      board(shade,x,.4,-.013,.024,.588,.752);
      board(oak,x+a*.012,.402,-.016,.012,.476,.62);
      board(fields[2],x+a*.022,.402,-.016,.016,.426,.566,.007);
      for(const b of [-1,1]){
        board(oak,x,.404,b*.361-.007,.041,.59,.065,.005);
        board(golden,x+a*.014,.404,-.016+b*.32,.014,.476,.014);
        board(oak,x,.403+b*.262,-.015,.041,.046,.65,.004);
        board(golden,x+a*.014,.402+b*.24,-.016,.014,.013,.65);
        board(shade,x+.003*b,.404,.388,.005,.441,.005,.001);
      }
    }
    board(oak,X,.398,-.393,.35,.57,.022,.004);
    board(fields[1],X,.401,-.404,.285,.495,.022,.009);
    for(let i=0;i<4;i++){
      const y=.181+i*.146;
      board(oak,X,y,.366,.341,.139,.038,.005);
      board(shade,X,y,.385,.316,.114,.009);
      board(fields[(i+(s===1?1:0))%3],X,y,.391,.307,.105,.015,.006);
      bail(X,y+.01,.398,.128);
      if(i===3)lock(X,y+.036,.4);
    }
  }
  board(shade,0,.435,-.367,.697,.49,.049,.006);
  board(oak,0,.438,-.395,.607,.389,.024,.009);
  board(golden,0,.195,-.371,.682,.024,.058,.005);
  board(recess,0,.649,-.003,.67,.107,.736,.005);
  board(oak,0,.649,.38,.657,.107,.038,.004);
  board(fields[0],0,.649,.4,.613,.079,.016,.005);
  for(const s of [-1,1])bail(.196*s,.659,.407,.101);
  lock(0,.653,.41);
  // Stepped moulding, leather writing surface and a double ruled gilt edge.
  board(shade,0,.702,-.006,1.537,.034,.819,.006);
  board(golden,0,.72,-.006,1.557,.011,.838);
  board(oak,0,.743,-.006,1.59,.042,.86,.012);
  board(hide,0,.765,.151,1.034,.004,.422,.001);
  for(const k of [.014,.021])for(const s of [-1,1]){
    board(inlay,0,.76735,.151+s*(.211-k),1.034-2*k,.001,.0018,0);
    board(inlay,s*(.517-k),.76735,.151,.0018,.001,.422-2*k,0);
  }
  for(const s of [-1,1])for(const t of [-1,1])
    board(inlay,s*.482,.7675,.151+.176*t,.012,.001,.012,0,0,Math.PI*.25);
  // Pigeonholes, stationery drawers and the panelled back.
  board(shade,0,.995,-.398,1.487,.471,.045,.006);
  for(const x of [-.467,0,.467]){
    board(recess,x,.99,-.421,.433,.37,.01);
    board(oak,x,.99,-.427,.409,.345,.018,.008);
  }
  board(recess,0,.912,-.248,1.386,.282,.257);
  for(const side of [-1,1]){
    board(oak,side*.586,.892,-.11,.219,.253,.023);
    for(let i=0;i<3;i++){
      const y=.809+i*.083;
      board(fields[i],side*.586,y,-.088,.203,.072,.026,.004);
      peg(antique,side*.586,y,-.072,.015,.007);stud(brass,side*.586,y,-.061,.012);
    }
  }
  for(let i=-2;i<=2;i++)board(golden,i*.233,.9,-.094,.016,.27,.061,.002);
  for(let i=0;i<3;i++)board(oak,0,.778+i*.091,-.095,.935,.014,.064,.002);
  for(const [x,i,count] of [[-.35,0,3],[-.117,1,2],[.116,0,2],[.35,1,3]]){
    for(let j=0;j<count;j++)board([j%2?folder:cream,cloth,cream][(j+i)%3],x+.004*j,.791+i*.091+j*.012,-.077-.004*Math.sin(j*7),.164-j*.006,.011,.061,.001,0,j*.051);
  }
  // The tambour and both solid S-curved cheeks use the same section in the yz plane.
  const guide=new THREE.CurvePath();
  const v=(z,y)=>new THREE.Vector2(z,y);
  guide.add(new THREE.CubicBezierCurve(v(-.31,1.236),v(-.038,1.236),v(-.002,1.18),v(.069,.99)));
  guide.add(new THREE.CubicBezierCurve(v(.069,.99),v(.144,.79),v(.343,.925),v(.343,.766)));
  const arc=guide.getSpacedPoints(38);
  for(const s of [-1,1]){
    const shape=new THREE.Shape();shape.moveTo(-.42,.765);shape.lineTo(-.42,1.236);
    for(const q of arc)shape.lineTo(q.x,q.y);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.05,bevelSegments:2,bevelSize:.006,bevelThickness:.006,steps:1});
    add(g,oak,s*.732+.025,0,0,0,-Math.PI/2,0,1);
    rod(golden,.012,arc.map(q=>[.731*s,q.y+.002,q.x]),48,8);
    rod(shade,.009,arc.map(q=>[.76*s,.772+(q.y-.766)*.905,-.39+(q.x+.42)*.932]),44,6);
    rod(golden,.005,arc.map(q=>[.762*s,.772+(q.y-.766)*.872,-.378+(q.x+.42)*.888]),44,6);
    board(shade,s*.759,.993,-.392,.015,.421,.022);
    board(golden,s*.761,.804,-.061,.012,.012,.649);
    board(shade,s*.732,.782,-.04,.073,.037,.738,.008);
  }
  board(oak,0,1.227,-.363,1.541,.047,.139,.009);
  board(golden,0,1.246,-.363,1.55,.012,.147,.004);
  const strip=guide.curves[0].getSpacedPoints(20);
  for(let i=0;i<20;i++){
    const a=strip[i],b=strip[i+1],y=(a.y+b.y)/2,z=(a.x+b.x)/2;
    const angle=Math.atan2(a.y-b.y,b.x-a.x),d=a.distanceTo(b);
    board(shade,0,y-.013*Math.cos(angle),z-.013*Math.sin(angle),1.426,.018,d+.002,0,angle);
    board([fields[0],fields[1],fields[0],fields[2]][i%4],0,y,z,1.424,.023,d-.0006,.0034,angle);
  }
  board(shade,0,.978,.078,1.421,.049,.038,.007,.23);
  board(golden,0,.962,.086,1.422,.014,.041,.003,.23);
  for(const s of [-1,1]){
    const x=s*.408;
    for(const i of [-1,1])peg(antique,x+i*.069,.977,.107,.014,.024,.008);
    rod(brass,.008,[[x-.069,.977,.11],[x-.064,.978,.132],[x-.043,.979,.138],[x+.043,.979,.138],[x+.064,.978,.132],[x+.069,.977,.11]]);
  }
  lock(0,.982,.1);
  for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
