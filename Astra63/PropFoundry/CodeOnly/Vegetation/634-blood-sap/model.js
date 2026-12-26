import * as THREE from 'three';

// 피눈물 수액 나무. The resin bleeds through the splits in pale cork and
// collects beneath the forks. The trunk and buttress soles meet at y=0.
export const view=[.33,.225,1];

export function createProp(){
  const tree=new THREE.Group();tree.name='피눈물 수액 나무';
  const V=(...a)=>new THREE.Vector3(...a),C=c=>new THREE.Color(c);
  const {sin,cos,pow,PI}=Math,TAU=2*PI;
  const lerp=(a,b,t)=>a+(b-a)*t,sat=t=>Math.min(1,Math.max(0,t));
  let seed=974152;
  function rand(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lerp(a,b,seed/4294967296);
  }
  function mix(c,d,t){return C(c).lerp(C(d),sat(t))}
  function batch(name,roughness,emissive=0,sides=THREE.FrontSide){
    const pos=[],uv=[],rgb=[],wind=[],faces=[];
    function vert([p,c,w],u,v){
      pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,v);wind.push(sat(w));
    }
    function surface(n,m,fn,loop=true,invert=false){
      const start=wind.length,stride=loop?n:n+1;
      for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
        vert(fn(i,j,i/n,j/m),i/n,j/m);
        if(j===m||i===n)continue;
        const a=start+j*stride+i,b=start+j*stride+(i+1)%stride;
        if(invert)faces.push(a,a+stride,b,b,a+stride,b+stride);
        else faces.push(a,b,a+stride,b,b+stride,a+stride);
      }
    }
    function commit(){
      const g=new THREE.BufferGeometry();
      for(const [key,array,width] of [['position',pos,3],['uv',uv,2],['color',rgb,3],['windWeight',wind,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(array,width));
      g.setIndex(faces);g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,emissive,side:sides});
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;tree.add(mesh);
    }
    return {surface,commit};
  }
  const bark=batch('Pale split cork',.91);
  const slit=batch('Scorched cambium and scar lips',.85,0,THREE.DoubleSide);
  const leaf=batch('Petrol blue sword leaves',.66,0,THREE.DoubleSide);
  const resin=batch('Blood red resin',.23,0x2a0001,THREE.DoubleSide);
  const gleam=batch('Ember light caught in resin',.36,0x923407,THREE.DoubleSide);

  // Radius and transported basis of each limb are retained for the scar,
  // drip and shoot attachments. Branch weights inherit their parent's motion.
  function limb(points,n,sub,w0,w1,root=false){
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.44);
    const m=(points.length-1)*sub;
    const levels=[],phase=rand(0,TAU);
    let previous;
    const weight=t=>lerp(w0,w1,pow(sat(t),1.54));
    for(let j=0;j<=m;j++){
      const t=j/m,q=t*(points.length-1),k=Math.min(points.length-2,Math.floor(q));
      const r=lerp(points[k][3],points[k+1][3],q-k);
      const p=curve.getPoint(t),d=curve.getTangent(t);
      const N=previous?previous.clone():Math.abs(d.z)>.86?V(1,0,0):V(0,0,1);
      N.addScaledVector(d,-N.dot(d)).normalize();
      const U=d.clone().cross(N).normalize();
      previous=N;
      const row=[];
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        const ridge=cos(5*a+.74*sin(t*7)+phase+t*2.1);
        const fold=sin(3*a+phase-t*3.9);
        const lobe=1+ridge*.079+fold*.044+.028*cos(8*a+t*3.8+phase);
        const v=p.clone().addScaledVector(N,cos(a)*r*lobe).addScaledVector(U,sin(a)*r*lobe);
        v.y=Math.max(0,v.y);
        const tint=mix('#493749','#bba99c',.525+.389*ridge+.167*fold+.09*sin(j*.61+i*2+phase));
        tint.lerp(C('#655661'),.45*sat((.92-v.z)*.53));
        tint.multiplyScalar(.56+.42*sat(v.y/1.1)+.06*sin(q*2+a));
        if(root)tint.lerp(C('#443044'),.52*sat(t*1.42));
        row.push([v,tint,weight(t)]);
      }
      levels.push({p,N,U,row,r});
    }
    bark.surface(n,m,(i,j)=>levels[j].row[i]);
    bark.surface(n,1,(i,j)=>j?[levels[m].p,C('#5a3e40'),w1]:levels[m].row[i]);
    if(!w0)bark.surface(n,1,(i,j)=>j?[levels[0].p,C('#38293b'),0]:levels[0].row[i],true,true);
    function skin(t,a,h=0){
      const q=sat(t)*m,j=Math.min(m-1,Math.floor(q)),b=q-j;
      const u=((a/TAU%1+1)%1)*n,i=Math.floor(u)%n,l=(i+1)%n,k=u-Math.floor(u);
      const f=levels[j],g=levels[j+1];
      const p=f.row[i][0].clone().lerp(f.row[l][0],k).lerp(g.row[i][0].clone().lerp(g.row[l][0],k),b);
      const out=p.clone().sub(f.p.clone().lerp(g.p,b)).normalize();
      return p.addScaledVector(out,h);
    }
    function angle(t,direction){
      const b=levels[Math.round(t*m)];
      return Math.atan2(b.U.dot(direction),b.N.dot(direction));
    }
    return {skin,angle,weight,at:t=>curve.getPoint(t),tip:levels[m].p,w1};
  }
  const trunk=limb([[0,0,0,.432],[.012,.263,.014,.378],[-.112,.61,.045,.319],
    [-.151,1.01,.064,.348],[-.083,1.405,.045,.334],[.097,1.766,-.004,.286],
    [.177,2.091,-.024,.237],[.106,2.42,-.034,.18],[-.13,2.72,-.038,.157],
    [-.237,2.963,-.012,.117],[-.18,3.233,.084,.09],[.062,3.467,.089,.058],
    [.192,3.651,.035,.021]],16,3,0,.296);
  for(let i=0;i<8;i++){
    const a=TAU*i/8+rand(-.19,.19),l=rand(.78,1.23);
    const section=(t,y,r,k)=>[l*t*cos(a+k),y,l*t*sin(a+k),r];
    limb([section(.14,rand(.38,.74),.115,.15),section(.25,.32,.167,.06),section(.383,.17,.152,0),
      section(.546,.105,.111,-.014),section(.73,.058,.079,.109),section(.876,.039,.045,.068),section(1,.003,.012,-.089)],8,1,0,0,true);
  }
  function fork(base,t,steps,width=.08,ends=.43,n=7,sub=2){
    const p=base.at(t);
    return limb([[...p.toArray(),width],...steps],n,sub,base.weight(t),ends);
  }
  const left=fork(trunk,.258,[[-.45,1.323,-.061,.197],[-.69,1.684,-.058,.166],[-.961,1.864,-.078,.141],
    [-1.258,1.923,-.08,.112],[-1.544,1.912,-.058,.078],[-1.803,2.069,-.03,.043],[-1.94,2.261,-.057,.015]],.236,.377,10);
  const right=fork(trunk,.406,[[.465,1.866,.043,.217],[.665,2.125,.013,.174],[.949,2.292,-.049,.142],
    [1.303,2.354,-.095,.112],[1.584,2.43,-.041,.08],[1.758,2.664,.006,.049],[1.818,2.842,.009,.015]],.257,.387,11);
  const topL=fork(trunk,.615,[[-.301,2.697,-.114,.127],[-.561,2.797,-.171,.097],[-.914,2.911,-.226,.083],
    [-1.114,3.092,-.174,.059],[-1.231,3.287,-.132,.018]],.137,.362,8);
  const topR=fork(trunk,.775,[[.012,2.977,-.147,.098],[.335,3.079,-.225,.077],
    [.563,3.278,-.257,.063],[.896,3.394,-.305,.043],[1.081,3.531,-.299,.019]],.132,.405,8);
  const clumps=[[trunk,1.11],[left,1.04],[right,1.06],[topL,.99],[topR,.86]];
  function shoot(b,t,arr,s=1,r=.079){
    const l=fork(b,t,arr.map((a,i)=>[...a,lerp(r,.014,(i+1)/arr.length)]),r,rand(.404,.537),5,2);
    clumps.push([l,s]);return l;
  }
  const lowL=shoot(left,.29,[[-.985,1.677,.166],[-1.143,1.749,.442],[-1.327,1.894,.626]],.937,.102);
  shoot(left,.465,[[-1.118,2.087,-.171],[-1.103,2.319,-.286],[-.914,2.532,-.319]],.958,.105);
  shoot(left,.636,[[-1.447,2.103,.143],[-1.573,2.243,.367],[-1.558,2.4,.512]],.843);
  shoot(left,.67,[[-1.502,2.159,-.264],[-1.523,2.413,-.426],[-1.684,2.581,-.457]],.781);
  shoot(left,.409,[[-1.183,1.81,-.451],[-1.267,1.972,-.699],[-1.18,2.194,-.786]],.926);
  const lowR=shoot(right,.259,[[.762,2.058,.201],[.981,1.902,.344],[1.294,1.883,.516],[1.538,2.134,.588]],1.02,.121);
  shoot(right,.444,[[1.169,2.484,.225],[1.16,2.698,.304],[1.035,2.852,.338]],.85,.1);
  shoot(right,.563,[[1.441,2.423,.212],[1.689,2.44,.467],[1.828,2.537,.568]],.861,.089);
  shoot(right,.518,[[1.264,2.376,-.421],[1.324,2.569,-.658],[1.503,2.729,-.774]],.897);
  shoot(right,.724,[[1.601,2.669,-.142],[1.567,2.899,-.197],[1.398,3.031,-.173]],.747);
  shoot(topR,.54,[[.572,3.434,-.074],[.624,3.624,.104],[.766,3.734,.163]],.887);
  shoot(topL,.624,[[-.861,3.147,-.038],[-.713,3.318,.116],[-.73,3.43,.315]],.948);
  shoot(topL,.39,[[-.492,3.047,-.397],[-.663,3.245,-.637],[-.812,3.401,-.762]],.821);
  shoot(trunk,.797,[[-.372,3.268,.141],[-.436,3.514,.063],[-.324,3.718,-.066]],.877);
  shoot(trunk,.698,[[-.002,2.718,.201],[.251,2.766,.309],[.4,2.981,.481]],.874,.096);
  shoot(trunk,.526,[[.176,2.353,-.443],[.362,2.476,-.87],[.568,2.834,-1.082]],1,.119);

  // Stretched scallops of cork follow the cambium up from each fork.
  // Angular widths shrink to a fine point at both ends of a scale.
  function seam(b,t0,t1,az,sweep,width,lift,old){
    const phase=rand(-2,2);
    slit.surface(3,7,(i,j,u,v)=>{
      const t=lerp(t0,t1,v),f=.007+.993*pow(sin(v*PI),.71);
      const a=az+sweep*v+.092*sin(8*v+phase)+f*width*(u-.5);
      const p=b.skin(t,a,.001+f*lift*[.01,.89,.51,.01][i]);
      const shade=old?['#53404a','#7a5b5b','#644e55','#453441']:['#765862','#ccae91','#ab9185','#594753'];
      return [p,C(shade[i]).multiplyScalar(.46+.49*sat(p.y/1.17)),b.weight(t)];
    },false);
  }
  for(let i=0;i<11;i++){
    const a=i*TAU/11-.196;
    seam(trunk,rand(.013,.098),rand(.18,.29),a,.407,rand(.19,.43),.024,i%3!==0);
    if(i>1&&i<10)seam(trunk,rand(.136,.26),rand(.37,.552),a+.434,-.115,rand(.124,.27),.009,i%2===0);
  }
  for(const b of [left,right,topL,topR]){
    seam(b,.083,.57,1.607,-.444,.287,.009,true);
    seam(b,.228,.773,-1.413,.433,.299,.011,false);
    seam(b,.551,.863,.363,-.429,.166,.008,true);
  }
  seam(trunk,.344,.689,-.483,.425,.295,.015,false);
  seam(trunk,.494,.731,1.548,-.369,.284,.014,true);
  seam(trunk,.676,.876,-.264,.351,.281,.009,false);
  // Fan-shaped splits in the cork expose a red inner layer. An irregular
  // inner edge and long raised lips let each scar wrap around its own bough.
  function wound(b,t,r,a,w,s) {
    const profile=[[1.12,-.006,'#63515b'],[1.009,.026,'#a68773'],[.883,.047,'#c9a185'],
      [.738,.04,'#6b3639'],[.638,.021,'#3d1428'],[.493,.026,'#7a1425'],
      [.381,.042,'#ba1420'],[.215,.051,'#f3361d'],[.016,.055,'#ff9234']];
    slit.surface(a>3?14:20,profile.length-1,(i,j,u)=>{
      const [k,h,tone]=profile[j],q=u*TAU;
      const y=t+r*k*cos(q),v=sin(q);
      const x=a+w*k*(Math.sign(v)*pow(Math.abs(v),1.49)+.265*sin(2*q+.36)+.056*cos(5*q));
      return [b.skin(y,x,h*s),C(tone).multiplyScalar(.91+.164*sin(q*4.8)+.07*cos(q*3)),b.weight(y)];
    });
  }
  wound(trunk,.319,.111,.306,.735,1);
  wound(left,.407,.122,.617,.706,.648);
  wound(right,.394,.125,-.349,.65,.735);
  wound(trunk,.55,.069,.713,.439,.654);
  wound(trunk,.278,.091,3.452,.613,.827);
  wound(trunk,.584,.083,3.721,.537,.623);
  wound(left,.338,.144,3.421,.714,.517);

  // Thin descending rivulets. The edge colour darkens where the sap meets
  // bark and a warm streak catches the light above each pendant.
  function run(b,t0,t1,a,twist,width,height){
    const rows=[0,.043,.131,.228,.319,.421,.509,.621,.702,.785,.853,.902,.934,.96,.988,1];
    const profile=[.154,.52,.702,.63,.74,.668,.64,.53,.584,.721,1.293,1.64,1.647,1.276,.781,.024];
    function line(u,v,k){
      const t=lerp(t0,t1,v);
      const x=a+twist*v+.061*sin(v*9)+width*k*(2*u-1);
      const h=.002+height*(.12+.88*sin(PI*u))*(.94*sat(1-v*2)+k*.714);
      return [b.skin(t,x,h),b.weight(t)];
    }
    resin.surface(6,rows.length-1,(i,j,u)=>{
      const [p,w]=line(u,rows[j],profile[j]);
      const shade=['#641029','#a50722','#ff3821','#f1121a','#b50621','#860b23','#640c2a'][i];
      return [p,C(shade),w];
    },false);
    gleam.surface(1,4,(i,j,u,v)=>{
      const [p,w]=line(.39+.034*(u-.5)*sin(PI*v),rows[9+j],profile[9+j]);
      p.z+=.0056;
      return [p,C('#ffbb5f'),w];
    },false);
  }
  run(trunk,.331,.126,.316,-.198,.142,.073);
  run(trunk,.269,.167,.626,.094,.067,.039);
  run(trunk,.549,.454,.748,-.156,.094,.039);
  run(trunk,.29,.166,3.481,-.231,.096,.061);
  run(left,.407,.373,.638,-1.177,.156,.038);
  run(right,.395,.414,-.329,1.294,.143,.044);

  function drop(b,t,angle,h,r,offset=0){
    const p=b.skin(t,angle,offset),w=b.weight(t);
    const profile=[[0,.07,'#650926'],[.044,.43,'#920723'],[.207,.206,'#b10823'],
      [.37,.226,'#c70820'],[.569,.488,'#c80620'],[.729,.924,'#e10c1a'],
      [.825,1,'#de0d16'],[.913,.832,'#eb1915'],[.978,.424,'#ff4211'],[1,.008,'#fe9228']];
    const swing=rand(-.144,.144);
    function point(i,j,u,v){
      const [y,k,col]=profile[j],q=TAU*u;
      const x=p.x+r*(k*sin(q)+swing*y*y);
      const z=p.z+r*(k*cos(q)+.136*y);
      const tone=C(col).multiplyScalar(.836+.243*cos(q+.24)+.084*sin(3*q));
      return [V(x,p.y-h*y,z),tone,w+.072*y];
    }
    resin.surface(9,profile.length-1,point,true,true);
    gleam.surface(1,4,(i,j,u,v)=>{
      const y=lerp(.586,.817,v),q=-.169-.34*v+.142*(u-.5)*sin(PI*v);
      const k=v<.62?lerp(.53,.93,v/.62):lerp(.93,1,(v-.62)/.38);
      return [V(p.x+r*(k*sin(q)+swing*y*y),p.y-y*h,p.z+r*(k*cos(q)+.136*y+.017)),C('#ffc56a'),w+.072*y];
    },false);
  }

  function pendant(b,t,h,r){drop(b,t,b.angle(t,V(.102,-.91,.405)),h,r,-.018)}
  pendant(lowL,.385,.412,.096);pendant(lowL,.563,.188,.042);
  pendant(lowL,.755,.326,.058);pendant(lowR,.423,.534,.099);
  pendant(topL,.4,.197,.042);

  // Layers of keeled sword leaves. The outer whorls are longer and curl
  // back under the crown. Upright new leaves are warmer at the tip.
  for(const [shoot,size] of clumps){
    const p=shoot.tip,phase=rand(0,TAU),tint=rand(.84,1.11);
    const count=17;
    for(let i=0;i<count;i++){
      const a=phase+2.39996*i+rand(-.19,.19);
      const outer=1-i/(count-1),length=size*rand(.387,.632)*(.561+.46*outer);
      const reach=length*(.39+.65*outer),h=length*(rand(.951,1.248)-.467*outer);
      const fall=length*(rand(.871,1.378)*outer-.027),width=size*rand(.060,.102)*(.571+.43*outer);
      const roll=rand(-.72,.75),turn=rand(-.47,.47);
      const F=V(cos(a),0,sin(a)),L=V(-sin(a),0,cos(a));
      const low=C('#152739'),mid=mix('#114054','#2f807c',rand(.135,.99));
      const high=i===15?C('#d87438'):mix('#488b83','#bcbd5e',rand(.036,1));
      const tone=(1.019-.229*outer)*tint;
      const narrow=i>=9;
      leaf.surface(2,narrow?3:4,(l,j,u,t)=>{
        const s=2*u-1;
        const wide=width*(narrow?[.094,.88,.784,.011]:[.094,.777,1,.682,.011])[j];
        const f=reach*(1.52*t-.52*t*t);
        const curl=turn*length*t*t;
        const v=p.clone().addScaledVector(F,f).addScaledVector(L,wide*s+curl);
        v.y+=h*(2*t-t*t)-fall*t*t+wide*(roll*s-.392*Math.abs(s));
        const color=low.clone().lerp(mid,sat(t*2.2)).lerp(high,pow(t,2.48)*.91);
        color.multiplyScalar(tone*(l===1?1.21:l===0?.91:1.027));
        return [v,color,lerp(shoot.w1,1,t*t*.53+.47*t)];
      },false);
    }
  }
  for(const b of [bark,slit,leaf,resin,gleam])b.commit();
  return tree;
}
