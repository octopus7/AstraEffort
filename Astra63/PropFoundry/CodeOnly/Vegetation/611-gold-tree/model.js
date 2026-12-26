import * as THREE from 'three';

// 황금 잎 성목. The crown is made of curled, heart-shaped leaves on woody
// sprays. The same amber sap exposed in the old trunk fills the hanging pods.
// Units are metres. The root collar is the origin, Y is up, +Z is the front.
export const view=[.29,.215,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='황금 잎 성목';
  let state=9381611;
  const rand=()=> (state=Math.imul(state,1664525)+1013904223>>>0)/4294967296;
  const range=(lo,hi)=>lo+(hi-lo)*rand();
  const V=(...p)=>new THREE.Vector3(...p);
  const C=hex=>new THREE.Color(hex);
  const mix=(a,b,f)=>a+(b-a)*f;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
  const radial=a=>V(cos(a),0,sin(a));
  const up=V(0,1,0);
  const bark={name:'Pearlescent ash bark and copper shoots',roughness:.78};
  const canopy={name:'Gold foil leaves, saffron to lemon',roughness:.63,metalness:.19,
    side:THREE.DoubleSide,emissive:0xec6b06,emissiveIntensity:.041};
  const sap={name:'Honey light in the heartwood and ripe seeds',roughness:.34,
    metalness:.19,emissive:0xffa51d,emissiveIntensity:.66};
  for(const batch of [bark,canopy,sap]){
    batch.p=[];batch.n=[];batch.rgb=[];batch.uv=[];batch.wind=[];batch.idx=[];
  }
  function vertex(out,p,n,c,u,v,w){
    out.p.push(p.x,p.y,p.z);out.n.push(n.x,n.y,n.z);
    out.rgb.push(c.r,c.g,c.b);out.uv.push(u,v);out.wind.push(clamp(w));
    return out.wind.length-1;
  }
  function band(batch,f,g,n,seam=false){
    for(let j=0;j<n;j++){
      const k=seam?j+1:(j+1)%n;
      batch.idx.push(f+j,f+k,g+k,f+j,g+k,g+j);
    }
  }

  // Moving frames keep each longitudinal flute continuous around a bend.
  function frame(t,base){
    const v=t.clone().cross(base).normalize();
    return [v.clone().cross(t).normalize(),v];
  }
  function surface(limb,t,a,offset){
    const f=clamp(t)*(limb.rows.length-1);
    const row=Math.min(limb.rows.length-2,Math.floor(f));
    const u=(((a/tau)%1)+1)%1*limb.sides;
    const j=Math.floor(u)%limb.sides,k=(j+1)%limb.sides;
    const A=limb.rows[row],B=limb.rows[row+1];
    const blend=arr=>arr[j].clone().lerp(arr[k],u-Math.floor(u));
    const p=blend(A.pts).lerp(blend(B.pts),f-row);
    const n=blend(A.ns).lerp(blend(B.ns),f-row).normalize();
    p.addScaledVector(n,offset);
    return {p,n,w:mix(A.wind,B.wind,f-row)};
  }

  // Inlaid longitudinal ribbons follow the actual polygonal shell, including
  // its taper, so the veins wrap around the roots rather than facing the view.
  function trace(limb,out,steps,formula,shade,relief=.008){
    for(let i=0;i<=steps;i++){
      const u=i/steps,[t,a,h]=formula(u), width=Math.max(.0017,h);
      const at=out.wind.length;
      for(const side of [-1,1]){
        const {p,n,w}=surface(limb,t,a+side*width,relief);
        const c=C(shade).multiplyScalar(side===-1?.75:1.13);
        vertex(out,p,n,c,(side+1)/2,u,w);
      }
      if(i)out.idx.push(at-2,at-1,at+1,at-2,at+1,at);
    }
  }
  function treeLimb(nodes,sides,steps,wind0,wind1,kind='bough'){
    const isRoot=kind==='root',trunk=kind==='bole';
    const path=new THREE.CatmullRomCurve3(nodes.map(n=>V(n[0],n[1],n[2])));
    const rows=[],phase=range(0,tau),twist=trunk?1.69:range(-1.1,1.67);
    const begin=bark.wind.length;
    let u=isRoot?V(0,1,0):V(0,0,1);
    for(let i=0;i<=steps;i++){
      const t=i/steps,nt=t*(nodes.length-1),j=Math.min(nodes.length-2,Math.floor(nt));
      const r=mix(nodes[j][3],nodes[j+1][3],nt-j);
      const p=path.getPoint(t),tangent=path.getTangent(t);
      if(trunk&&i===0)tangent.copy(up);
      if(Math.abs(u.dot(tangent))>.98)u=V(1,0,0);
      const [a,b]=frame(tangent,u);u=a;
      const pts=[],ns=[];
      const wind=mix(wind0,wind1,t*t);
      const start=bark.wind.length;
      const taper=(nodes[j][3]-nodes[j+1][3])/Math.max(.05,
        path.getPoint((j+1)/(nodes.length-1)).distanceTo(path.getPoint(j/(nodes.length-1))));
      for(let k=0;k<sides;k++){
        const index=k/sides,theta=tau*index+twist*t+.07*sin(10*t+phase);
        const flute=sin(index*tau*(sides>10?6:3)+phase+t*3);
        const ripple=.073*flute+.049*cos(index*tau*8-phase+t*4);
        const d=a.clone().multiplyScalar(cos(theta)).addScaledVector(b,sin(theta));
        const ridge=.147*cos(index*tau*(sides>10?6:3)+phase+t*3);
        const n=d.clone().addScaledVector(tangent,taper*.45)
          .addScaledVector(a,sin(theta)*ridge).addScaledVector(b,-cos(theta)*ridge).normalize();
        const q=p.clone().addScaledVector(d,r*(1+ripple));
        if(trunk&&i===0)q.y=0;
        if(isRoot&&q.y<.006)q.y=0;
        const sun=clamp(q.y*.19);
        const c=C(0x775348).lerp(C(0xc49569),sun*.91);
        c.lerp(C(0x354d50),clamp(1-q.y/1.26)*.96);
        c.lerp(C(0x6b3e20),clamp((.13-r)*6));
        const light=.84+2.3*ripple+.163*sin(index*tau*3+phase-t*5);
        c.multiplyScalar(light);
        pts.push(q);ns.push(n);
        vertex(bark,q,n,c,index,t,wind);
      }
      // Duplicate just the seam so the vertical grain does not smear over it.
      vertex(bark,pts[0],ns[0],C(0).fromArray(bark.rgb,3*start),1,t,wind);
      if(i)band(bark,start-sides-1,start,sides,true);
      rows.push({pts,ns,wind});
    }
    for(const j of [0,steps]){
      const row=rows[j],norm=path.getTangent(j/steps).multiplyScalar(j?1:-1);
      const cap=path.getPoint(j/steps);
      if(trunk&&!j)cap.y=0;
      const center=vertex(bark,cap,norm,C(0x684939),.5,.5,row.wind);
      const at=begin+j*(sides+1);
      for(let k=0;k<sides;k++){
        const next=(k+1)%sides;
        if(j)bark.idx.push(center,at+k,at+next);
        else bark.idx.push(center,at+next,at+k);
      }
    }
    return {sides,rows};
  }

  const bole=treeLimb([
    [0,0,0,.75],[-.027,.34,-.013,.65],[-.157,.8,-.05,.538],
    [-.165,1.35,-.067,.464],[.012,1.9,-.064,.424],[.262,2.36,-.017,.392],
    [.33,2.84,.03,.35],[.15,3.34,.012,.289],[-.158,3.88,-.115,.229],
    [-.166,4.46,-.045,.181],[.052,4.98,.015,.132],[.205,5.46,-.05,.083],
    [.047,5.86,-.135,.029]
  ],21,30,0,.137,'bole');

  // Flared root buttresses alternate with smaller, outward-forking toes.
  for(let i=0;i<8;i++){
    const a=tau*i/8+.105+range(-.07,.07),l=range(1.42,2.167);
    const side=range(.082,.185),height=range(.711,1.165);
    const foot=(f,h,turn,r)=>[cos(a+turn)*f*l-.11*h,h,sin(a+turn)*f*l,r];
    const rt=treeLimb([foot(.094,height,-.33,.239),foot(.219,.607,-.195,.289),
      foot(.414,.344,-.03,.261),foot(.632,.179,.11,.191),foot(.79,.105,side,.11),
      foot(.934,.055,side-.046,.066),foot(1,.014,side-.083,.014)],8,9,0,0,'root');
    treeLimb([foot(.507,.232,.038,.124),foot(.636,.137,-.096,.096),
      foot(.733,.051,-.209,.054),foot(.858,.012,-.283,.01)],5,5,0,0,'root');
    trace(rt,bark,10,t=>[.13+.79*t,-.28+.21*sin(t*5),.14*sin(t*Math.PI)],0x645044,.005);
    if(i%3!==0)trace(rt,sap,9,t=>[.17+.54*t,.24-.31*t,.049*sin(t*Math.PI)],0xd58b19,.007);
  }

  // Fine raised, wandering bark fibers, and the two lips of a sap-filled scar.
  for(let j=0;j<18;j++){
    const a=j*tau/18,lo=range(.006,.24),span=range(.29,.64);
    trace(bole,bark,17,t=>[lo+t*span,a+.15*sin(j+8*t)+.06*cos(t*12),
      (.029+.031*sin(4*t+j)**2)*sin(Math.PI*t)],j%4===0?0xa57e56:0x56382c,.008);
  }
  for(const side of [-1,1]){
    trace(bole,bark,19,t=>[.131+t*.263,.126-.859*t+side*.496*sin(Math.PI*t)**1.6,
      .121*sin(Math.PI*t)],0x4a261d,.014);
    trace(bole,sap,21,t=>[.131+t*.262,.126-.859*t+side*.487*sin(Math.PI*t)**1.6,
      .051*sin(Math.PI*t)],0xffcc52,.022);
    trace(bole,sap,14,t=>[.206+.113*t,-.108-.39*t+side*.134*sin(Math.PI*t),
      .132*sin(Math.PI*t)],0xffea7d,.018);
  }
  for(let j=0;j<7;j++){
    const offset=j*tau/7+.56;
    trace(bole,sap,22,t=>[.045+.69*t,offset+.39*sin(5*t+offset)-.4*t,
      .024*(.73+.26*sin(25*t))*sin(t*Math.PI)],0xffbb39,.012);
  }

  // Crown framework. Each terminal carries a radial group of independent
  // shoots. The low left bough bows down before rising at the outer tip.
  const blooms=[];
  function arm(points,r,spread,load=1){
    const strong=points[0][3]>.17;
    const branch=treeLimb(points,strong?9:7,strong?10:6,
      .014*points[0][1],.172+points.at(-1)[1]*.012);
    const end=points.at(-1);
    blooms.push({p:V(...end.slice(0,3)),r,spread,load});
    if(strong){
      trace(branch,sap,10,t=>[.07+.72*t,.23*sin(t*5)+.41,.049*sin(Math.PI*t)],0xf4b241,.007);
      trace(branch,bark,11,t=>[.02+.79*t,-.47+.21*cos(t*4),.092*sin(Math.PI*t)],0x5f3928,.005);
    }
  }
  arm([[-.014,1.78,-.04,.316],[-.57,2.27,.055,.266],[-1.24,2.53,.172,.217],
    [-1.94,2.635,.134,.162],[-2.45,2.96,.008,.11],[-2.79,3.41,-.067,.031]],1.04,3.1);
  arm([[-1.2,2.51,.16,.154],[-1.37,2.96,.48,.116],[-1.31,3.34,.88,.072],
    [-1.56,3.66,1.24,.035]],.97,2.09);
  arm([[-1.96,2.67,.128,.127],[-2.07,3.14,-.26,.101],
    [-1.96,3.57,-.61,.068],[-2.17,4.05,-.88,.026]],1.09,3.96);
  arm([[-2.4,2.96,0,.084],[-2.62,3.14,.42,.062],[-2.85,3.286,.71,.022]],.68,2.31,.75);
  arm([[.292,2.49,.006,.304],[.89,2.96,.109,.243],[1.49,3.162,.098,.195],
    [2.16,3.284,.08,.142],[2.632,3.53,-.042,.082],[2.875,4.022,-.158,.033]],1.02,-.31);
  arm([[1.49,3.15,.098,.142],[1.98,3.184,.51,.112],
    [2.27,3.495,1.047,.064],[2.466,3.74,1.238,.024]],.924,.68);
  arm([[1.53,3.14,.13,.158],[1.774,3.53,-.206,.127],
    [1.7,3.994,-.65,.084],[1.99,4.53,-.967,.035]],1.08,-.56);
  arm([[.8,2.95,.076,.128],[1.17,3.125,.68,.088],[1.129,3.505,1.19,.034]],.85,1.42,.86);
  arm([[.028,2.04,-.18,.235],[-.47,2.59,-.86,.173],[-.645,3.174,-1.42,.114],
    [-.51,3.77,-2.11,.038]],1.12,-1.7);
  arm([[-.63,3.086,-1.36,.121],[-1.31,3.31,-1.572,.085],[-1.742,3.68,-1.913,.035]],.91,-2.37,.89);
  arm([[.22,2.573,-.17,.188],[.725,3.292,-.91,.143],[.815,3.905,-1.59,.091],
    [1.21,4.23,-1.889,.036]],1.11,-1.16);
  arm([[.147,3.265,.083,.181],[.176,3.704,.63,.143],[.37,3.988,1.219,.097],
    [.469,4.38,1.74,.038]],1.04,1.18);
  arm([[.298,3.869,1.068,.1],[-.39,3.897,1.446,.081],[-.583,4.04,1.989,.029]],.79,1.99,.77);
  arm([[-.13,3.782,-.091,.19],[-.625,4.156,.008,.148],[-1.243,4.393,.073,.106],
    [-1.583,4.999,-.208,.039]],1.178,2.96);
  arm([[-.659,4.177,0,.114],[-.726,4.614,.381,.084],
    [-1.032,5.116,.926,.036]],.985,2.066);
  arm([[-.16,4.39,-.071,.145],[.67,4.809,.19,.116],[1.241,4.88,.367,.088],
    [1.66,5.296,.161,.038]],1.134,.15);
  arm([[.05,4.95,.03,.089],[.489,5.252,.634,.053],[.7,5.5,1.079,.029]],.91,1.04,.83);
  arm([[-.16,4.412,-.013,.134],[-.397,4.855,-.655,.097],[-.763,5.33,-1.153,.046]],1.111,-2.06);
  arm([[.181,5.41,-.132,.085],[.561,5.638,-.683,.057],[.881,5.702,-1.057,.037]],.91,-.78,.78);
  blooms.push({p:V(.047,5.86,-.135),r:1.22,spread:1.973,load:1.2});

  // Twig and fruit pedicel sweep.
  function stalk(points,radii,weights,shade,segments=3){
    let axis=V(0,0,1);
    for(let i=0;i<points.length;i++){
      const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      if(Math.abs(tangent.dot(axis))>.95)axis=V(1,0,0);
      const [a,b]=frame(tangent,axis);axis=a;
      const start=bark.wind.length;
      for(let j=0;j<segments;j++){
        const n=a.clone().multiplyScalar(cos(tau*j/segments)).addScaledVector(b,sin(tau*j/segments));
        const p=points[i].clone().addScaledVector(n,radii[i]);
        vertex(bark,p,n,C(shade).multiplyScalar(.79+.35*i/points.length),j/segments,i/points.length,weights[i]);
      }
      if(i)band(bark,start-segments,start,segments);
    }
  }

  // Folded heart leaves with a prominent midrib and a long curved drip tip.
  function leaf(p,a,len,rise,down,tint,w,inner=false){
    const f=radial(a),side=radial(a+Math.PI*.5);
    const camber=range(-.36,.36),half=range(.294,.389)*len;
    const light=clamp(tint.g*1.83);
    const tip=C(0xf99612).lerp(C(0xffec79),light);
    const colors=[C(0x893410).lerp(tint,.18),tint,tint.clone().lerp(tip,.33),tip];
    const lift=range(-.11,.09);
    const start=canopy.wind.length;
    for(let j=0;j<4;j++){
      if(inner&&j===2)continue;
      const t=[0,inner?.437:.303,.69,1][j],bend=rise*t-down*t*t;
      const x=j===1?half:j===2?half*.61:0;
      const mid=p.clone().addScaledVector(f,t*len).addScaledVector(up,len*bend).addScaledVector(side,lift*len*t*t);
      const normal=up.clone().addScaledVector(f,-rise+2*down*t).normalize();
      for(let b=x?-1:0;b<=(x?1:0);b++){
        const v=mid.clone().addScaledVector(side,x*b);
        if(b)v.addScaledVector(up,x*(-.315+camber*b)).addScaledVector(f,j===1?-.052*len:-.071*len);
        const n=normal.clone().addScaledVector(side,.47*b-camber).normalize();
        const c=colors[j].clone().multiplyScalar((b?b<0?.869:.954:1.127)*(.73+.183*light));
        vertex(canopy,v,n,c,(1+b)*.5,t,mix(w,1,t**1.21));
      }
    }
    const s=start;
    if(inner){
      canopy.idx.push(s,s+2,s+1,s,s+3,s+2,s+1,s+2,s+4,s+2,s+3,s+4);
      return;
    }
    canopy.idx.push(s,s+2,s+1,s,s+3,s+2,
      s+1,s+2,s+5,s+1,s+5,s+4,s+2,s+3,s+6,s+2,s+6,s+5,
      s+4,s+5,s+7,s+5,s+6,s+7);
  }

  const lower=[0xaa4711,0xbd520a,0xcf6308,0xb8500b,0xc77211];
  const upper=[0xfdb60e,0xf6c226,0xffb904,0xffa312,0xf5cf34];
  for(const {p,r,spread,load} of blooms){
    const shoots=Math.round((9.3+r*2.65)*load);
    const shift=range(-.36,.37);
    const clusterHue=range(-.13,.122);
    for(let i=0;i<shoots;i++){
      const rank=i/(shoots-1),a=spread+i*2.39996+shift+range(-.17,.17);
      const reach=r*(.77-.572*rank**1.76)*range(.91,1.087);
      const y=r*(-.101+.598*rank+range(-.07,.084));
      const curl=range(-.31,.31);
      const baseTilt=.094*cos(a-spread);
      const get=t=>p.clone().addScaledVector(radial(a+t*curl),reach*t)
        .addScaledVector(radial(spread),r*.132*t).addScaledVector(up,y*t+r*.12*sin(Math.PI*t));
      const w=.184+p.y*.012;
      const first=get(.45),last=get(1);
      stalk([p,first,last],[.028*r,.017*r,.0056],[w,.389,.63],0x9f6328);
      const warmth=clamp(rank*.81+.31*(p.y-3.2)/2.69+clusterHue+baseTilt);
      const base=C(lower[Math.floor(rand()*5)]).lerp(C(upper[Math.floor(rand()*5)]),warmth);
      for(let j=0;j<3;j++){
        for(let side of [-1,1]){
          const t=(j+1)*.278+side*.044;
          const stem=t<.45?p.clone().lerp(first,t/.45):first.clone().lerp(last,(t-.45)/.55);
          const yaw=a+curl*t+side*(1.45-.29*j+range(-.19,.17));
          const len=range(.356,.539)*Math.sqrt(r)*(1-j*.067);
          const tint=base.clone().multiplyScalar(range(.86,1.087)*(.77+.116*j));
          leaf(stem,yaw,len,range(.046,.501)+rank*.63,range(.55,.887),tint,.243+.356*t,j===0);
        }
      }
      leaf(last,a+curl,range(.34,.489)*Math.sqrt(r),.098+.78*rank,range(.62,.91),base,.63);
    }
  }

  // Long pendant seed sprays. The drop at the end is a faceted amber fruit,
  // formed from the same luminous material as the sap in the split trunk.
  function drop(p,l,r,w){
    const m=7;
    const profile=[[.001,.09],[.43,.68],[.668,1],[.83,.81],[1,.024]];
    for(let i=0;i<profile.length;i++){
      const [t,s]=profile[i],start=sap.wind.length;
      for(let j=0;j<m;j++){
        const a=tau*j/m+t*.4;
        const q=p.clone().addScaledVector(radial(a),s*r).addScaledVector(up,-l*t);
        const n=radial(a).addScaledVector(up,[.54,.28,.016,-.56,-.92][i]).normalize();
        const c=C([0xc87913,0xffb01e,0xffdf58,0xfff093,0xffefbe][i]).multiplyScalar(j%2?.82:1.06);
        vertex(sap,q,n,c,j/m,t,mix(w,1,t));
      }
      if(i)band(sap,start-m,start,m);
    }
  }
  function pendant(origin,length,phase){
    const base=V(...origin),pts=[],weights=[],radii=[];
    const n=Math.ceil(length*8);
    for(let j=0;j<=n;j++){
      const t=j/n;
      const p=base.clone().add(V(.12*sin(4*t+phase)*t,-t*length,.116*sin(3*t)*t));
      const w=.23+.64*t;
      pts.push(p);weights.push(w);radii.push(.015-.009*t);
      if(j>0&&j<n){
        const a=(j%2?0:Math.PI)+.5*sin(j*4+phase);
        leaf(p,a,.224*(1-t*.62),-.46,.5,C(j%3?0xf0ac1d:0xf5d541),w);
      }
    }
    stalk(pts,radii,weights,0xb97927);
    drop(pts[n],.153,.054,.871);
  }
  pendant([-2.624,3.142,.422],.84,.74);
  pendant([-2.841,3.29,.703],.61,1.17);
  pendant([-1.455,3.547,1.099],1.09,0);
  pendant([-1.97,3.49,-.55],.91,2.84);
  pendant([2.265,3.486,1.04],1.075,1.18);
  pendant([2.465,3.742,1.238],.77,3.1);
  pendant([1.13,3.511,1.19],.89,2.1);
  pendant([-.583,4.04,1.988],.915,4.08);
  pendant([-.517,3.77,-2.111],.924,.62);
  pendant([1.214,4.23,-1.88],1.035,1.119);

  // A subtle repeating grain breaks up the wide faces of the exposed wood.
  // Its streaks run lengthwise in bark coordinates on both roots and boughs.
  const texels=new Uint8Array(128*256*4);
  for(let j=0;j<256;j++)for(let i=0;i<128;i++){
    const u=i/128,v=j/256;
    const dx=.012*sin(14*v+tau*u*4)+.009*cos(27*v+tau*u*2);
    const x=u+dx+.007*sin(8*v+tau*u*7);
    const furrow=(.5+.5*sin(tau*x*13+4*v))**6;
    const pores=(.5+.5*cos(tau*x*23-9*v+sin(tau*u*6)))**6;
    const thickness=.5+.5*sin(18*v+tau*u*9);
    const shade=.967+.026*cos(tau*8*x+4*v)-.19*furrow*thickness-.117*pores*(1-thickness);
    const k=(j*128+i)*4;
    texels[k]=255*shade;texels[k+1]=254*shade;texels[k+2]=250*shade;texels[k+3]=255;
  }
  const grain=new THREE.DataTexture(texels,128,256);
  grain.name='Tapered ash grain';
  grain.colorSpace=THREE.SRGBColorSpace;
  grain.wrapS=THREE.RepeatWrapping;
  grain.magFilter=THREE.LinearFilter;grain.minFilter=THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  for(const out of [bark,canopy,sap]){
    const geometry=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',out.p,3],['normal',out.n,3],['color',out.rgb,3],
      ['uv',out.uv,2],['windWeight',out.wind,1]]){
      geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    }
    geometry.setIndex(out.idx);
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:out.roughness,
      metalness:out.metalness??0,side:out.side??THREE.FrontSide,
      emissive:out.emissive??0,emissiveIntensity:out.emissiveIntensity??0});
    if(out===bark)material.map=grain;
    material.name=out.name;
    const mesh=new THREE.Mesh(geometry,material);mesh.name=out.name;
    root.add(mesh);
  }
  return root;
}
