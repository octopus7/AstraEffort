import * as THREE from 'three';

const V=(...xyz)=>new THREE.Vector3(...xyz);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const TAU=Math.PI*2;
const {cos,sin}=Math;
function workshop(seed){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const materials=[];
  const root=new THREE.Group();
  function swatch(name,roughness=.75,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({roughness,metalness,map,vertexColors:true});
    mat.name=name;
    const buf={mat,p:[],n:[],uv:[],c:[]};
    materials.push(buf);
    return buf;
  }
  const col=(base,k=1)=>new THREE.Color(base).multiplyScalar(k);
  const uv0=[0,0],uv1=[1,0],uv2=[1,1],uv3=[0,1];
  function tri(m,a,b,c,ca,cb=ca,cc=ca,u=uv0,v=uv1,w=uv2,normals){
    const normal=V().subVectors(b,a).cross(V().subVectors(c,a));
    if(normal.lengthSq()<1e-19)return;
    normal.normalize();
    m.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(const n of normals||[normal,normal,normal])m.n.push(...n.toArray());
    m.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
    m.uv.push(...u,...v,...w);
  }
  function quad(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca,u=uv0,v=uv1,w=uv2,t=uv3){
    tri(m,a,b,c,ca,cb,cc,u,v,w);
    tri(m,c,d,a,cc,cd,ca,w,t,u);
  }
  function finish(){
    for(const {p,c,uv,n,mat} of materials){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [label,data,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        g.setAttribute(label,new THREE.Float32BufferAttribute(data,k));
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,rand,swatch,col,tri,quad,finish};
}

function timber(rand){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#e6dac9';c.fillRect(0,0,1024,512);
  const knots=[[162,84],[755,232],[508,414],[340,326],[904,40]];
  function wave(x,y){
    let bend=4*sin(x*.013+y*.054)+2*cos(x*.021-y*.032)+5*cos(x*.007+y*.031);
    for(const [kx,ky] of knots){
      const d=y-ky;
      bend+=Math.sign(d)*12*Math.exp(-((x-kx)**2/6100+d**2/320));
    }
    return bend;
  }
  function stroke(x,y,len,w,ink){
    c.beginPath();
    for(let i=0;i<=24;i++){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y));
    }
    for(let i=23;i>0;i--){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y)+w*sin(Math.PI*i/24));
    }
    c.closePath();c.fillStyle=ink;c.fill();
  }
  for(let i=0;i<570;i++){
    const y=rand()*540-14,x=rand()*1350-350,len=55+rand()*470;
    stroke(x,y,len,1+rand()*13,rand()<.56?'#79533726':'#fffbed65');
  }
  for(let i=0;i<380;i++){
    const x=rand()*1160-90,y=rand()*512;
    stroke(x,y,28+rand()*275,.5+rand()*2.7,rand()<.66?'#57362264':'#fffdf6ad');
  }
  for(const [kx,ky] of knots){
    c.save(); c.translate(kx,ky+wave(kx,ky));c.rotate(.028);
    for(let i=4;i>0;i--){
      c.beginPath();c.ellipse(2*i,0,8*i,2.5*i,0,0,TAU);
      c.fillStyle=['','#442411d0','#68411f88','#fff0d944','#84533155'][i];c.fill();
      c.strokeStyle='#6b48354d';c.lineWidth=1.65;c.stroke();
    }
    c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

function toolsOfTrade({rand,col,tri,quad}){
  function frame(dir,ref){
    const helper=ref&&Math.abs(dir.dot(ref))<.995?ref:Math.abs(dir.y)<.96?Y:Z;
    const h=V().crossVectors(dir,helper).normalize();
    return [V().crossVectors(h,dir).normalize(),h];
  }
  // Sections run along the grain. Keep the faces flat while catching light on narrow hand-cut arrises.
  function join(m,base,rings,wash=1){
    const rev=rand()>.5,u0=rev?1-rand()*.2:rand()*.2,v0=.53*rand(),du=(rev?-1:1)*(.62+rand()*.17);
    const n=rings[0].points.length;
    const last=rings.at(-1).u||1;
    for(let j=1;j<rings.length;j++){
      const A=rings[j-1],B=rings[j];
      const u=u0+du*A.u/last,v=u0+du*B.u/last;
      for(let i=0;i<n;i++){
        const ii=(i+1)%n;
        const tint=(A.tone?.[i]??1)*wash;
        const ca=col(base,tint*(A.k??1)),cb=col(base,tint*(B.k??1));
        const s=v0+.46*i/n,t=v0+.46*(i+1)/n;
        quad(m,A.points[i],A.points[ii],B.points[ii],B.points[i],ca,ca,cb,cb,[u,s],[u,t],[v,t],[v,s]);
      }
    }
    for(const r of [rings[0],rings.at(-1)]){
      const c=col(base,(r.k??1)*.85);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const a=r===rings[0]?j:i,b=r===rings[0]?i:j;
        tri(m,r.o,r.points[a],r.points[b],c,c,c,[.5,.5],
          [.5+.14*cos(a*TAU/n),.5+.20*sin(a*TAU/n)],[.5+.14*cos(b*TAU/n),.5+.2*sin(b*TAU/n)]);
      }
    }
  }
  function beam(m,base,a,b,width,thick,bevel=.008,ref=Y,endW=width,endT=thick){
    const d=V().subVectors(b,a),L=d.length();d.normalize();
    const [h,s]=frame(d,ref);
    const r=Math.min(bevel,L*.23,Math.min(width,thick,endW,endT)*.27);
    const rings=[0,r,L-r,L].map((u,j)=>{
      const o=a.clone().addScaledVector(d,u);
      const trim=(j===0||j===3)?r*.67:0;
      const w=(width+(endW-width)*u/L)/2-trim,t=(thick+(endT-thick)*u/L)/2-trim;
      const c=r-trim;
      const points=[[w,-t+c],[w,t-c],[w-c,t],[-w+c,t],[-w,t-c],[-w,-t+c],[-w+c,-t],[w-c,-t]]
        .map(([x,y])=>o.clone().addScaledVector(h,x).addScaledVector(s,y));
      return {points,o,u,k:trim?.84:1,tone:[1.07,1.24,1,1.05,.9,1.03,.985,1.18]};
    });
    join(m,base,rings);
  }
  // Turned shafts, pegs and iron ferrules. Profile distances are in metres.
  function turn(m,base,o,axis,profile,n=12,ref=Y){
    const d=axis.clone().normalize();
    const [h,s]=frame(d,ref);
    const rings=profile.map(([u,r,k=1])=>{
      const center=o.clone().addScaledVector(d,u);
      const points=Array.from({length:n},(_,i)=>{
        const a=(i+.5)*TAU/n;
        return center.clone().addScaledVector(h,r*cos(a)).addScaledVector(s,r*sin(a));
      });
      return {points,u,o:center,k};
    });
    join(m,base,rings);
  }
  function pin(m,base,o,axis,r=.013,n=6){
    turn(m,base,o,axis,[[0,r,.62],[r*.31,r],[r*.55,r*.77,1.28]],n);
  }
  function rim(m,base,o,inner,outer,depth,r,from,to,segments){
    const rings=[];
    for(let j=0;j<=segments;j++){
      const a=from+(to-from)*j/segments;
      const h=V(cos(a),sin(a),0),w=outer-inner,t=depth/2;
      const points=[[outer,t-r],[outer,-t+r],[outer-r,-t],[inner+r,-t],[inner,-t+r],[inner,t-r],[inner+r,t],[outer-r,t]]
        .map(([rad,z])=>o.clone().addScaledVector(h,rad).addScaledVector(Z,z));
      rings.push({points,o:o.clone().addScaledVector(h,inner+w/2),u:j/segments,
        k:j===0||j===segments?.89:1,tone:[1.02,1.24,1,.93,.79,.97,1,1.22]});
    }
    join(m,base,rings);
  }
  return {frame,join,beam,turn,pin,rim};
}

// 농부의 쟁기. Ground datum is the share and gauge wheel, travel is towards -X.
export const view=[-.48,.44,1];
export function createProp(){
  const shop=workshop(342);
  const {root,rand,swatch,col,tri,quad,finish}=shop;
  const {frame,join,turn,pin,beam,rim}=toolsOfTrade(shop);
  root.name='농부의 쟁기';
  const grain=timber(rand);
  const wood=swatch('Steam bent ash and oiled elm',.73,0,grain);
  const red=swatch('Worn red oxide paint',.72,0,grain);
  const iron=swatch('Forged blue-black iron',.49,.56);
  const trim=swatch('Weathered bronze fastenings',.41,.65);
  const grip=swatch('Buff leather and twine wrap',.84);
  const board=swatch('Hardened steel mouldboard',.46,.58);
  const edge=swatch('Bright share cutting edge',.34,.65);
  const black='#393b41',blue='#4c5460',bright='#aeb8be',bronze='#c58a40',rust='#af4730';
  const bolt=(p,D,r=.016)=>pin(trim,bronze,p,D,r,8);
  const rod=(a,b,r,mat=iron,base=blue,n=9)=>{
    const d=b.clone().sub(a),l=d.length();
    turn(mat,base,a,d,[[0,r*.9],[.002,r],[l-.002,r],[l,r*.9]],n);
  };

  function bow(material,base,stations,up=Y,count=22){
    const curve=new THREE.CatmullRomCurve3(stations.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.41);
    const rings=[];
    for(let i=0;i<=count;i++){
      const u=i/count,o=curve.getPoint(u),D=curve.getTangent(u);
      const [h,s]=frame(D,up);
      const j=Math.min(stations.length-2,Math.floor(u*(stations.length-1)));
      const a=stations[j],b=stations[j+1],t=u*(stations.length-1)-j;
      const w=(a[3]*(1-t)+b[3]*t)/2,d=(a[4]*(1-t)+b[4]*t)/2;
      const r=Math.min(w,d)*.33;
      const points=[[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r],[-w+r,-d],[w-r,-d]]
        .map(([x,y])=>o.clone().addScaledVector(h,x).addScaledVector(s,y));
      rings.push({points,o,u,k:i===0||i===count?.77:1,tone:[1.07,1.25,1,.91,.8,.92,1,1.27]});
    }
    join(material,base,rings);
  }

  // Draft beam, metal cap and slotted clevis for the traces.
  bow(red,rust,[[-1.203,.586,0,.083,.087],[-.947,.635,0,.098,.099],[-.655,.667,0,.115,.107],
    [-.391,.67,0,.127,.115],[-.118,.631,0,.135,.119],[.073,.558,0,.132,.125],[.221,.461,0,.102,.12]]);
  const eye=V(-1.313,.565,0);
  rim(iron,blue,eye,.029,.054,.047,.006,0,TAU,20);
  beam(iron,black,V(-1.281,.57,0),V(-1.168,.589,0),.052,.052,.007);
  beam(iron,blue,V(-1.218,.582,0),V(-1.143,.596,0),.099,.102);
  bolt(V(-1.181,.592,.049),Z);
  bolt(V(-1.181,.592,-.049),V(0,0,-1));
  // Socket straps. The yellow pin heads read distinctly against the dark forgings.
  for(const [x,y,theta,h,d] of [[-.905,.641,.14,.113,.117],[-.364,.668,-.07,.145,.132],[.096,.542,-.54,.15,.144]]){
    const p=V(x,y,0),D=V(cos(theta),sin(theta),0);
    beam(iron,blue,p.clone().addScaledVector(D,-.045),p.clone().addScaledVector(D,.045),h,d,.007);
    for(const s of [-1,1]){
      const N=V(0,0,s);
      bolt(p.clone().addScaledVector(N,d/2-.001),N,.019);
    }
  }
  // Vertical standard and the diagonal stay carry the thrust back into the beam.
  bow(iron,blue,[[.123,.588,0,.132,.103],[.123,.439,-.019,.104,.089],[.069,.272,-.057,.105,.086],
    [-.012,.134,-.058,.121,.083],[-.102,.066,-.058,.1,.074]],X,13);
  beam(iron,black,V(-.21,.58,-.028),V(.067,.196,-.028),.047,.045,.006,X);
  beam(iron,'#555960',V(-.31,.052,-.052),V(.479,.052,-.052),.094,.061,.011);
  beam(edge,'#8f9395',V(-.37,.02,-.052),V(.51,.02,-.052),.032,.069,.006);
  for(const x of [-.156,.063,.362])pin(iron,blue,V(x,.059,-.08),V(0,0,-1),.017);
  // A sharpened coulter hangs immediately ahead of the share.
  const bladePts=[[-.403,.741],[-.329,.741],[-.343,.47],[-.341,.33],[-.317,.148],[-.395,.219],[-.431,.327]];
  const knife=bladePts.map(([x,y])=>V(x,y,.012));
  const side=knife.map(p=>p.clone().add(V(0,0,-.028)));
  const center=V(-.36,.377,.012);
  for(let i=0;i<knife.length;i++){
    const k=(i+1)%knife.length;
    const c=col(i>=4?'#a5b6be':'#68707b');
    tri(iron,center,knife[k],knife[i],c);
    tri(iron,center.clone().add(V(0,0,-.028)),side[i],side[k],c);
    quad(iron,knife[i],knife[k],side[k],side[i],col('#444b54'));
    if(i>=4){
      const a=knife[i].clone().addScaledVector(Z,.001),b=knife[k].clone().addScaledVector(Z,.001);
      quad(edge,a,b,b.clone().addScaledVector(X,.012),a.clone().addScaledVector(X,.012),col(bright));
    }
  }
  // Swept two-sided steel shell, from the pointed opener to the flared overturning wing.
  function surface(u,v){
    const toe=-.461+.455*v-.067*sin(Math.PI*v);
    const tail=.406+.29*v-.055*sin(Math.PI*v);
    const x=toe+(tail-toe)*u;
    const low=.005+.014*u+.095*u**3;
    const high=.289+.188*u+.079*sin(u*Math.PI);
    const y=low+(high-low)*v;
    const z=-.032+u*.285+.106*u*u+v*(.041-.127*u)-.082*sin(v*Math.PI)*(.39+.61*u);
    return V(x,y,z);
  }
  function norm(u,v){
    const du=surface(u+.0002,v).sub(surface(u-.0002,v));
    const dv=surface(u,v+.0002).sub(surface(u,v-.0002));
    return du.cross(dv).normalize();
  }
  const count=27,VV=[0,.026,.091,.15,.18,.216,.28,.355,.433,.51,.59,.682,.76,.835,.907,.968,1];
  const shell=(u,v,k=0)=>surface(u,v).addScaledVector(norm(u,v),k);
  for(let i=0;i<count;i++){
    const l=i/count,r=(i+1)/count;
    for(let j=0;j<VV.length-1;j++){
      const v=VV[j],w=VV[j+1];
      const tint=['#dfdcce','#b5c4c6','#889aa2','#8b939a','#45505f','#637b89','#657c8b',
        '#718895','#6d8191','#65788c','#627686','#607385','#677989','#70818b','#7d8f96','#adb9be'][j];
      const base=j===0||j===1||j===15?edge:board;
      const at=(u,t,back=false)=>{
        const no=norm(u,t),p=surface(u,t);
        const lift=.0035*(j<4?1:0);
        const k=(.91+u*.08+.035*sin(u*9+t*6)+.025*sin(u*22+t*8));
        return [p.addScaledVector(no,back?-.024:lift),no.multiplyScalar(back?-1:1),col(tint,k*(back?.71:1)),[u,t]];
      };
      const part=(q,a,b,c)=>tri(q,a[0],b[0],c[0],a[2],b[2],c[2],a[3],b[3],c[3],[a[1],b[1],c[1]]);
      const a=at(l,v),b=at(r,v),c=at(r,w),d=at(l,w);
      const e=at(l,v,true),f=at(r,v,true),g=at(r,w,true),h=at(l,w,true);
      part(base,a,b,c);part(base,c,d,a);part(board,g,f,e);part(board,e,h,g);
      const lip=col('#78838c');
      if(j===0)quad(edge,b[0],a[0],e[0],f[0],lip);
      if(j===15)quad(edge,d[0],c[0],g[0],h[0],lip);
      if(i===0)quad(edge,a[0],d[0],h[0],e[0],lip);
      if(i===count-1)quad(edge,c[0],b[0],f[0],g[0],lip);
      if(j===3)quad(iron,d[0],c[0],shell(r,w),shell(l,w),col(black));
    }
  }
  // Rubbed streaks follow the flow of the soil, without a repeating steel texture.
  for(let i=0;i<72;i++){
    const v=.04+rand()*.89;
    if(v>.115&&v<.235)continue;
    const u=.035+rand()*.73,len=.034+rand()*.19,shade=col(rand()<.52?'#80939d':'#bac5ca');
    const edit=(t,d=0)=>shell(u+len*t,v+t*.011+d,v<.18?.0043:.0009);
    for(let j=0;j<4;j++){
      const a=j/4,b=(j+1)/4;
      quad(board,edit(a),edit(b),edit(b,.005*sin(b*Math.PI)),edit(a,.005*sin(a*Math.PI)),shade);
    }
  }
  for(const [u,v] of [[.25,.113],[.56,.113],[.89,.113],[.218,.79],[.41,.48],[.83,.783]]){
    const o=shell(u,v,v<.18?.003:0);
    pin(iron,'#3a4550',o,norm(u,v),.015,8);
    pin(edge,'#a2aba6',o.clone().addScaledVector(norm(u,v),.007),norm(u,v),.008,6);
  }
  // Rear brace and mouldboard frog.
  rod(V(.295,.051,-.044),shell(.721,.64,-.024),.021);
  rod(V(.016,.196,-.027),shell(.393,.502,-.024),.025);
  rod(V(.092,.337,-.008),shell(.692,.79,-.024),.015);
  turn(iron,black,V(.156,.434,-.136),Z,[[0,.027],[.033,.036],[.07,.045],[.202,.045],[.239,.036],[.272,.027]]);
  // Paired ash handles split outwards and turn down gently at the wrists.
  for(const s of [-1,1]){
    const N=V(0,0,s);
    bow(wood,s>0?'#bd7439':'#b46935',[[.108,.383,.077*s,.115,.063],[.286,.595,.13*s,.095,.063],
      [.588,.887,.217*s,.086,.059],[.827,1.047,.282*s,.072,.055],[1.018,1.088,.334*s,.062,.054]],Y);
    bolt(V(.156,.434,.135*s),N,.022);
    beam(iron,blue,V(.158,.435,.121*s),V(.245,.574,.15*s),.045,.016,.004,Y);
    bolt(V(.238,.562,.156*s),N,.013);
    rod(V(.078,.304,-.047+.019*s),V(.425,.731,.165*s),.013);
    const o=V(.989,1.092,.327*s),D=V(.98,-.133,.172*s).normalize();
    turn(wood,'#bb723a',o,D,[[0,.04],[.036,.044],[.064,.038],[.26,.036],[.319,.043],[.348,.04],[.365,.026]],14);
    turn(iron,blue,o,D,[[.002,.043],[.01,.048],[.044,.048],[.051,.041]],14);
    turn(trim,bronze,o,D,[[.025,.047],[.029,.049],[.036,.049],[.038,.047]],14);
    for(let i=0;i<9;i++){
      const d=.062+i*.026;
      turn(grip,i%3===0?'#81432c':'#8f5232',o,D,[[d,.041,.72],[d+.004,.044],[d+.021,.044],[d+.026,.041]],12);
    }
    turn(grip,'#d5a55e',o,D,[[.297,.044],[.303,.046],[.317,.046],[.321,.043]],14);
  }
  beam(wood,'#94502d',V(.614,.91,-.224),V(.614,.91,.224),.058,.062,.009);
  for(const s of [-1,1]){
    const N=V(0,0,s);
    pin(iron,black,V(.614,.911,.245*s),N,.024,8);
    bolt(V(.614,.911,.258*s),N,.015);
  }
  // Small adjustable gauge wheel with an open-spoked cast centre.
  const c=V(-.844,.211,0);
  for(const s of [-1,1]){
    const a=V(-.912,.694,.068*s),b=V(-.834,.184,.068*s);
    beam(iron,blue,a,b,.056,.022,.006,X);
    for(let i=0;i<3;i++)pin(iron,black,V(-.891+i*.008,.558-.056*i,.078*s),V(0,0,s),.012,10);
    bolt(V(-.904,.644,.078*s),V(0,0,s),.02);
    bolt(V(-.84,.211,.079*s),V(0,0,s),.021);
  }
  rim(iron,black,c,.183,.211,.074,.005,0,TAU,32);
  rim(red,rust,c,.157,.187,.064,.007,0,TAU,32);
  turn(iron,blue,c,Z,[[-.057,.034],[-.049,.045],[-.029,.052],[.029,.052],[.049,.045],[.057,.034]],12);
  for(let j=0;j<7;j++){
    const a=TAU*j/7+.07,D=V(cos(a),sin(a),0);
    turn(red,'#b7492e',c,D,[[.035,.018],[.072,.013],[.135,.011],[.162,.015]],8,Z);
  }
  return finish();
}

