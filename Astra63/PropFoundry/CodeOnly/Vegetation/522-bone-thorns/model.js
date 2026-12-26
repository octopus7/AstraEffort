import * as THREE from 'three';

// 뼈가시 덤불 — a marrow briar. Its thorn sheaths turn to pale,
// fluted bone as they grow. Units below are centimetres at the root.
export const view=[.219,.241,1];
export function createProp(){
  const briar=new THREE.Group();
  briar.name='뼈가시 덤불';
  const {PI,sin,cos,abs,min,max,pow}=Math,tau=2*PI;
  const V=(...xyz)=>new THREE.Vector3(...xyz),X=V(1,0,0),Z=V(0,0,1),Y=V(0,1,0);
  const C=(c,s=1)=>new THREE.Color(c).multiplyScalar(s);
  const clamp=t=>min(1,max(0,t));
  const dye=(a,b,t)=>C(a).lerp(C(b),clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t;
  let seed=122521;
  const rand=()=>{seed=seed*48271%2147483647;return seed/2147483647;};
  const curve=p=>new THREE.CatmullRomCurve3(p.map(q=>q.isVector3?q:V(...q)));
  const batches=[];
  function material(name,roughness,extra={}){
    const b={pos:[],col:[],wt:[],uv:[],ix:[],weld:[],
      mat:new THREE.MeshStandardMaterial({name,roughness,metalness:.018,vertexColors:true,side:THREE.DoubleSide,...extra})};
    batches.push(b);return b;
  }
  const wood=material('Twisted winewood bark',.766);
  const marrow=material('Amber-rooted ivory thorns',.426);
  const foliage=material('Verdigris leaves and scarlet new growth',.57);
  const fruit=material('Luminous resin berries',.248,{emissive:0xf7250b,emissiveIntensity:.224});
  function sheet(b,n,m,at,seam=false,flip=false) {
    const {pos,col,wt,uv,ix,weld}=b,start=pos.length/3;
    for(let j=0;j<=m;j++){
      const row=start+(n+1)*j;
      if(seam)weld.push([row,row+n]);
      for(let i=0;i<=n;i++){
        const u=i/n,v=j/m,[p,c,w]=at(u,v,i,j);
        pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b);uv.push(u,v);wt.push(clamp(w));
        if(i<n&&j<m){
          const a=row+i,d=a+1,e=d+n,f=e+1;
          if(flip)ix.push(a,e,d,d,e,f);else ix.push(a,d,e,d,f,e);
        }
      }
    }
  }
  // Sweep along a transported frame. Attachment weights are sampled
  // from the parent cane, even on downward-growing spurs.
  function tube(b,path,n,stops,form) {
    let hint=abs(path.getTangent(0).z)<.836?Z:X;
    const rings=stops.map(t=>{
      const T=path.getTangent(t),A=hint.clone().addScaledVector(T,-hint.dot(T)).normalize();
      hint=A;
      return {p:path.getPoint(t),a:A,c:A.clone().cross(T),t};
    });
    sheet(b,n,stops.length-1,(u,v,i,j)=>{
      const {p,a,c,t}=rings[j],angle=tau*u;
      const d=a.clone().multiplyScalar(sin(angle)).addScaledVector(c,cos(angle));
      const [r,col,w]=form(t,angle,d,j,i);
      return [p.clone().addScaledVector(d,r),col,w];
    },true);
  }
  const steps=n=>Array.from({length:n+1},(_,i)=>i/n);
  function cane(points,base,tip,flex,phase=rand()*PI) {
    const path=curve(points),radius=t=>mix(base,tip,t**.76)*(1+.079*cos(t*22+phase)+.047*sin(12*t-phase));
    const wind=t=>flex*pow(max(0,t-.043)/.957,1.514);
    const p=t=>path.getPoint(t),T=t=>path.getTangent(t);
    const b={path,p,T,radius,wind};
    tube(wood,path,10,steps(22),(t,a,d)=>{
      const rib=.753*cos(4*a+7.9*t+phase)+.35*sin(2*a-6*t);
      const crest=max(0,cos(a*3+4*t+phase));
      const c=dye(0x180f24,0x692235,.08+.622*t+.246*max(0,d.y)+.269*rib);
      c.lerp(C(0xc43b29),.483*crest**6+.044*max(0,d.y));
      c.multiplyScalar(.673+.36*rib+.15*d.y+.146*sin(13*t+phase));
      const end=t>.945?mix(1,.56,(t-.945)/.055):1;
      return [radius(t)*(1+.139*rib)*end,c,wind(t)];
    });
    return b;
  }
  const crown=cane([[-3,-1,-4],[4,19,-11],[-6,42,-13],[-16,61,-9],[-15,77,-6],[-5,87,-4],[9,88,-1],[18,83,3]],6.95,3.4,.65);
  const west=cane([[4,-1,1],[-10,16,6],[-30,26,7],[-44,40,4],[-52,54,-1],[-50,64,-6],[-44,70,-7]],6.6,2.81,.59);
  const east=cane([[-5,-1,3],[5,19,8],[26,32,5],[42,46,-4],[49,59,-11],[47,70,-15],[41,76,-16]],6.25,2.76,.613);
  const far=cane([[2,-1,-5],[-9,13,-17],[-28,26,-27],[-46,30,-24],[-60,25,-11],[-69,32,-3]],5.52,2.658,.54);
  const near=cane([[-2,-1,1],[9,15,17],[23,21,25],[39,23,23],[53,32,18],[65,34,13]],5.62,2.78,.572);
  const coil=cane([[-2,-1,6],[-17,14,19],[-21,29,25],[-11,41,24],[2,49,18],[9,58,12]],5.25,2.71,.578);
  const rear=cane([[1,-1,-4],[8,18,-24],[15,28,-38],[23,36,-42],[18,39,-35]],4.77,2.61,.49);

  // The ivory grows out through overlapping crimson scales. A hook has
  // a broad socket, a fluted blade and a very fine backward-curled barb.
  function spur(b,t,dir,bend,length,width,terminal=false) {
    const A=terminal?b.T(.984):V(...dir).normalize(),B=V(...bend).normalize();
    const P=b.p(t).addScaledVector(A,(terminal?-.52:.407)*b.radius(t));
    const cp=(a,e)=>P.clone().addScaledVector(A,length*a).addScaledVector(B,length*e);
    const path=new THREE.CubicBezierCurve3(P,cp(.431,.0),cp(.778,.058),cp(.656,.491));
    const w=b.wind(t),f=rand();
    const rad=[.879,1.04,.991,.856,.786,.605,.372,.189,.008];
    const tint=[0x37192b,0x702437,0xaf3921,0x6a1e22,0xc57137,0xe0ae69,0xf3d6a0,0xf1e3ca,0xfff5d6];
    const stops=[0,.058,.105,.139,.181,.312,.548,.781,1];
    if(terminal){
      stops.splice(6,2,.412,.503,.59,.668,.757,.859,.935);
      tint.splice(6,2,0xeec788,0xf0d29c,0xf3dba7,0xf4ddbb,0xf6e3c4,0xf7ebcf,0xf8ebd6);
      rad.splice(6,2,.529,.424,.343,.272,.191,.112,.066);
    }
    if(!terminal){stops.splice(1,1);tint.splice(1,1);rad.splice(1,1);}
    tube(marrow,path,terminal?8:7,stops,(u,a,d,j)=>{
      const flute=cos(a*3+u*2+f), light=clamp(.46+.37*d.y+.173*d.z);
      const c=C(tint[j]);
      if(u>.175)c.lerp(C(0xbfa9ad),.347*(1-light)).lerp(C(0xfff4d7),.17*light);
      c.multiplyScalar(.852+.195*light+(.088-.048*u)*flute);
      return [width*rad[j]*(1+.119*flute),c,mix(w,terminal?.853:min(1,w+.139),u)];
    });
  }
  function cap(b,bend,len,r) {spur(b,.976,null,bend,len,r,true);}
  cap(crown,[-.748,-1,.079],26,4.35);
  cap(west,[1,.17,.481],23,4.02);
  cap(east,[-1,.15,.267],20,3.88);
  cap(far,[.173,1,.021],21,3.77);
  cap(near,[.147,1,.3],23,3.86);
  cap(coil,[-.86,.71,.3],20,3.64);
  cap(rear,[-1,-.67,.26],14,3.53);
  function row(b,data){for(const args of data)spur(b,...args);}
  row(crown,[
    [.291,[1,0,-.1],[.15,1,-.26],14,3.48],
    [.418,[-1,.3,-.1],[-.53,1,-.1],17,3.53],
    [.526,[1,.031,.151],[.32,1,.3],14.4,3.31],
    [.616,[-.77,.69,.15],[-.08,1,.2],21.2,4.35],
    [.725,[-.12,1,-.25],[.62,.94,-.197],23.8,4.23],
    [.848,[.395,.97,.418],[1,.2,.234],17.5,3.37]
  ]);
  row(west,[
    [.255,[-.754,-.27,.691],[-1,.27,.24],15.6,3.84],
    [.39,[-.13,1,.721],[.31,1,.54],17,3.58],
    [.493,[-1,.07,.183],[-.73,.801,.346],18.6,3.73],
    [.655,[.645,.42,.4],[.72,1,.02],15.5,3.32],
    [.71,[-1,.314,.011],[-.25,1,.06],22.4,4.40],
    [.845,[-.469,1,-.42],[.18,1,-.24],18.9,3.63]
  ]);
  row(east,[
    [.327,[.43,.931,.741],[.01,1,.16],17.4,3.6],
    [.462,[-.62,.72,.74],[-.4,1,.17],14.26,3.4],
    [.588,[1,.14,.2],[1,.72,.2],22.7,4.02],
    [.683,[-.69,.4,-.4],[-.173,1,-.5],13,2.77],
    [.751,[.825,.64,-.3],[.32,1,-.1],19.87,3.8],
    [.865,[.384,1,.168],[-.25,1,.214],16.3,3.15]
  ]);
  row(far,[
    [.355,[-1,.1,-.89],[-.4,1,-.3],17,3.37],
    [.57,[-.13,.7,-.83],[-.73,.24,-.7],16.6,3.25],
    [.86,[-1,-.046,.3],[-1,.725,.2],21.4,3.9]
  ]);
  row(near,[
    [.327,[.73,.301,1],[.44,.91,.374],17.8,3.25],
    [.48,[-.61,.93,.247],[.011,1,.17],18.72,3.9],
    [.621,[.14,-.09,.93],[1,.24,.633],15.7,3.42],
    [.755,[-.15,1,.52],[.58,.86,.285],19.3,3.69],
    [.931,[.77,-.3,.744],[1,.419,.455],19.8,3.46]
  ]);
  row(coil,[
    [.28,[-.73,.17,.641],[-.19,1,.356],17.7,3.19],
    [.469,[-.579,.67,.57],[-.714,.8,.31],18.43,3.79],
    [.651,[.49,.15,.86],[.941,.41,.627],14,3.21],
    [.807,[-.33,.81,.366],[.17,1,.45],15.4,3.37]
  ]);
  row(rear,[
    [.381,[.77,.22,-.97],[.7,.69,-.61],21,3.34],
    [.506,[-.77,.69,-.38],[-.1,.81,-.68],19,3.15],
    [.817,[.83,.731,-.281],[.33,.077,-1],17.5,3.03]
  ]);
  // The lower canes braid into a crown of exposed woody runners.
  for(let i=0;i<6;i++){
    const a=tau*i/6+.2;
    const R=V(cos(a),0,sin(a)),L=R.clone().cross(Y);
    const p=(r,y,d)=>V(0,y,0).addScaledVector(R,r).addScaledVector(L,d);
    const runner=curve([p(2,14,1),p(8.7,7,5),p(17.5,4,3),p(25,1,-4.32),p(36+4*rand(),-2.2,-6)]);
    tube(wood,runner,6,steps(8),(t,angle,d)=>{
      const ridge=sin(angle*3+3.17*t);
      return [mix(5.13,.57,t)*(1+.166*ridge),dye(0x251c2a,0x6e3139,.43+.23*d.y+.256*ridge),0];
    });
  }

  // Serrate leaves with a folded blade, sharp teeth and a contrasting midrib.
  // The older leaves have cold blue shadows; the new tips are oxblood red.
  const colours=[
    [0x0b1c2a,0x104653,0x329681,0x99cb8e],
    [0x12182f,0x20305e,0x267569,0x83b28b],
    [0x24162e,0x671831,0xa8313d,0xf49053]
  ];
  function leaf(P,D,H,L,r,w,type) {
    const T=D.clone().normalize(),A=T.clone().cross(H).normalize(),N=A.clone().cross(T);
    const sway=.126*(rand()-.5),fall=.17+.211*rand(),twist=.59*rand()-.34;
    const palette=colours[type],shade=.81+.25*rand();
    const breadth=[.061,.662,.991,.614,.803,.314,.464,.007];
    const xs=L<21?[-1,-.053,.053,1]:[-1,-.086,0,.086,1];
    sheet(foliage,xs.length-1,7,(u,v,i,j)=>{
      const x=xs[i],ax=abs(x);
      const across=breadth[j]*r*x;
      const tooth=j===2||j===4||j===6;
      const p=P.clone().addScaledVector(T,L*v+(tooth?.338:-.078)*abs(across))
        .addScaledVector(A,across+L*sway*v*v)
        .addScaledVector(N,L*(.081*sin(v*PI)-fall*v*v*v)
          +across*twist*v-.351*abs(across)+.031*L*sin(v*PI)*(ax===0?1:0));
      const c=dye(palette[0],palette[1],v*2.3).lerp(C(palette[2]),.071+.817*v*v);
      if(ax<.06)c.lerp(C(palette[3]),.34+.22*v);
      else if(tooth&&ax===1)c.lerp(C(palette[3]),.251);
      c.multiplyScalar(shade*(i>2?.944:1.095)*(.74+.246*v));
      return [p,c,mix(w,1,v**1.44)];
    });
  }
  function spray(p,wt,angle,lift,len,tint,n=3) {
    for(let k=0;k<n;k++) {
      const split=(k-(n-1)*.5),a=angle+split*.688+rand()*.131;
      const b=lift+.31*cos(k*3.16)+.19*(rand()-.5), size=len*(.75+.306*rand());
      const direction=V(cos(a)*cos(b),sin(b),sin(a)*cos(b));
      const normal=V(-cos(a)*sin(b),cos(b),-sin(a)*sin(b)).applyAxisAngle(direction,1.22*(rand()-.5));
      leaf(p,direction,normal,size,size*(.197+.06*rand()),wt,(tint+k)%2===0&&tint!==2?0:tint);
    }
  }
  for(let i=0;i<7;i++) {
    const a=.173+tau*i/7;
    spray(V(3*cos(a),5,3*sin(a)),0,a,.858,(i===5?31:42)+rand()*10,i===5?2:i%2,3);
  }
  for(const [b,t,a,lift,size,pal,count] of [
    [far,.44,3.89,.358,25,1,3],[far,.745,3.06,-.188,25,0,3],
    [west,.325,1.913,.4,22,1,3],[west,.601,3.63,.22,17,0,3],
    [east,.277,5.83,.72,23,0,3],[east,.549,5.95,.35,20,1,3],
    [crown,.359,2.71,.12,22,0,3],[crown,.572,3.56,.27,17,2,2],
    [near,.513,1.261,.316,24,1,3],[near,.836,.51,.23,20,0,3],
    [coil,.37,2.116,.237,23,0,3],[coil,.78,2.33,.211,15,2,2],
    [rear,.319,4.96,.467,27,0,3],[rear,.743,4.16,.458,21,1,3]
  ]) spray(b.p(t),b.wind(t),a,lift,size,pal,count);

  spray(V(1,9,11),.054,1.385,.561,32,0,5);
  spray(V(-7,12,8),.071,2.652,.461,37,1,4);
  spray(V(5,13,9),.067,.286,.507,36,0,4);
  spray(coil.p(.48),coil.wind(.48),1.186,.309,22,1,3);
  spray(crown.p(.44),crown.wind(.44),.75,.497,20,0,3);
  spray(crown.p(.674),crown.wind(.674),4.27,.55,16,0,3);
  spray(west.p(.815),west.wind(.815),4.6,.224,16,1,3);
  spray(east.p(.817),east.wind(.817),5.56,.25,13,2,2);
  // Small hanging triads of ripe, glowing sap fruit. The dark calyx
  // and gold shoulders echo the colour transition at the thorn sockets.
  function berries(b,t,direction,scale,count=3) {
    const D=V(...direction).normalize(),S=Y.clone().cross(D).normalize(),w=b.wind(t);
    const base=b.p(t),tip=base.clone().addScaledVector(D,scale*5.7).addScaledVector(Y,-1.31*scale);
    for(let k=0;k<count;k++){
      const r=scale*[3.65,3.25,3.05][k]*(.811+.267*rand());
      const top=tip.clone().addScaledVector(S,scale*[-3.23,3.54,.285][k])
        .addScaledVector(Y,-scale*[1.32,3.14,7.2][k]*(.92+.3*rand())).addScaledVector(D,scale*[1.1,1.64,3.722][k]);
      const stalk=curve([base,tip,top]);
      tube(wood,stalk,4,steps(3),(v,a,d)=>[mix(1.17,.693,v)*scale,dye(0x432137,0x9c4d36,.68*v+.226*d.y),w+.086*v]);
      const rows=[
        [0,.15,0x341728],[.186,.718,0x63302b],[.358,.895,0x763032],[.394,.708,0x3d1b2d],
        [.517,.86,0xa01c3a],[.914,1,0xde151d],[1.448,.901,0xff4415],
        [1.771,.546,0xff8824],[2.046,.016,0xf64c15]
      ];
      const at=(i,j,u)=>{
        const [h,rad,tint]=rows[j],a=tau*u;
        const p=top.clone().addScaledVector(Y,-r*(h+(j===2&&i%2===1?.309:0)))
          .addScaledVector(S,r*sin(a)*rad).addScaledVector(D,r*(cos(a)*rad+.152*h));
        const c=C(tint,.762+.2*sin(a+.8)+.174*cos(3*a));
        if(j===6)c.lerp(C(0xffc047),.41*max(0,cos(a))**4);
        return [p,c,w+.086+.129*h];
      };
      sheet(wood,8,3,(u,v,i,j)=>at(i,j,u),true,true);
      sheet(fruit,8,5,(u,v,i,j)=>at(i,j+3,u),true,true);
    }
  }
  berries(west,.588,[-.293,0,1],1.07);
  berries(east,.715,[.15,0,1],1.14);
  berries(near,.826,[.225,0,1],.867,2);
  berries(coil,.658,[-.3,0,1],1.056);
  berries(rear,.54,[.45,0,-1],1.08,2);
  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',b.pos,3],['uv',b.uv,2],['color',b.col,3],['windWeight',b.wt,1]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    geo.setIndex(b.ix);geo.computeVertexNormals();
    const n=geo.attributes.normal;
    for(const [i,j] of b.weld){
      const v=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,j)).normalize();
      n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(j,v.x,v.y,v.z);
    }
    const mesh=new THREE.Mesh(geo,b.mat);mesh.name=b.mat.name;briar.add(mesh);
  }
  briar.scale.setScalar(.01);
  return briar;
}
