import * as THREE from 'three';

// 반투명 잎 나무. A glass-leaved ginkgo with opalescent fans and amber drupes.
// Dimensions in metres. The centre of the root flare is the wind anchor.
export const view = [.26,.236,1];
const {sin,cos,PI,abs,pow,min,max}=Math;
const tau=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=n=>new THREE.Color(n);
const X=V(1),Y=V(0,1);
const radial=a=>V(sin(a),0,cos(a));
const mix=(a,b,t)=>a.clone().lerp(b,t);
const shade=(a,f)=>a.clone().multiplyScalar(f);
const clamp=t=>min(1,max(0,t));

export function createProp() {
  const tree=new THREE.Group();
  tree.name='반투명 잎 나무';
  const bins=[];
  let state=547;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function finish(name,metalness,roughness,other={}) {
    const b={p:[],c:[],uv:[],w:[],ix:[],joins:[],material:new THREE.MeshStandardMaterial({
      name,metalness,roughness,vertexColors:true,side:THREE.DoubleSide,...other
    })};
    bins.push(b);
    return b;
  }
  const wood=finish('Pearlescent ash bark',.14,.53);
  const resin=finish('Honey-coloured cambium ridges',.29,.38);
  const vein=finish('Luminous leaf veins',.1,.37,{emissive:0x286c64,emissiveIntensity:.46});
  const glass=finish('Opaline translucent leaf fans',.12,.22,{
    transparent:true,depthWrite:false,emissive:0x0b4849,emissiveIntensity:.58
  });
  const fruit=finish('Ripening amber seed pearls',.17,.25,{
    emissive:0xf26912,emissiveIntensity:.39,flatShading:true
  });
  const aubergine=C(0x352546),cool=C(0x645177),mauve=C(0x9b7581),biscuit=C(0xd99866),cream=C(0xffe3a3);
  const umber=C(0x8d4e45),honey=C(0xe7a34b),light=C(0xffedac),amber=C(0xf18f24);
  const peacock=C(0x083b65),lagoon=C(0x019f98),mint=C(0x46e9ab),lime=C(0xd7ff8e);
  const indigo=C(0x432677),blue=C(0x1556c2),cyan=C(0x58e2fc),pearl=C(0xe3fefa);
  const violet=C(0xad6acf),lilac=C(0xf2bdff);
  function patch(b,n,m,fn,seam=false) {
    const start=b.p.length/3;
    for(let j=0;j<=m;j++){
      for(let i=0;i<=n;i++){
        const [p,c,w,alpha=1]=fn(i/n,j/m,i,j);
        b.p.push(p.x,max(0,p.y),p.z);
        b.c.push(c.r,c.g,c.b);
        if(b.material.transparent)b.c.push(alpha);
        b.uv.push(i/n,j/m);
        b.w.push(clamp(w));
        if(i<n&&j<m) {
          const a=start+j*(n+1)+i,k=a+n+1;
          b.ix.push(a,a+1,k,a+1,k+1,k);
        }
      }
      if(seam)b.joins.push([start+j*(n+1),start+(j+1)*(n+1)-1]);
    }
  }

  // A parallel-transport frame carries the winding buttresses into the crown.
  // The radius and wind weights interpolate between branch junctions.
  function limb(nodes,sides=7,step=2,ridges=0) {
    const curve=new THREE.CatmullRomCurve3(nodes.map(([x,y,z])=>V(x,y,z)));
    const rows=(nodes.length-1)*step,phase=rand()*tau,frames=[];
    let x;
    for(let j=0;j<=rows;j++) {
      const t=j/rows,d=curve.getTangent(t);
      if(!x)x=d.clone().cross(abs(d.y)>.88?X:Y);
      x.addScaledVector(d,-d.dot(x)).normalize();
      const i=min(nodes.length-2,Math.floor(j/step)),u=j/step-i;
      const size=(nodes[i][3]*(1-u)+nodes[i+1][3]*u)*(j===0&&nodes[0][4]>0?.54:1);
      const w=nodes[i][4]*(1-u)+nodes[i+1][4]*u;
      frames.push({p:curve.getPoint(t),d,x:x.clone(),y:d.clone().cross(x),size,w});
    }
    function point(a,j,offset=0) {
      const {p,x,y,size,w}=frames[j];
      const t=j/rows,theta=a+phase+(ridges>2?1.9:.75)*t+.09*sin(t*8);
      const normal=x.clone().multiplyScalar(cos(theta)).addScaledVector(y,sin(theta));
      const rib=cos(a*Math.floor(sides/3)+.49*sin(6*t));
      const q=p.clone().addScaledVector(normal,size*(1+.125*rib+.043*cos(a*3-5*t)+offset));
      if(!w&&j===0&&p.y===0)q.y=0;
      return [q,normal,rib,w];
    }
    patch(wood,sides,rows,(u,t,i,j)=>{
      const [q,n,rib,w]=point(u*tau,j);
      const warmth=clamp(.46+n.y*.36+.18*cos(u*tau*2+phase)+rib*.22);
      const c=mix(cool,biscuit,warmth);
      c.lerp(cream,clamp((q.y-1.85)*.26+.16*n.y));
      c.lerp(aubergine,.77*clamp(1-q.y*1.88));
      c.multiplyScalar(.79+.22*rib+.13*cos(u*tau*3+phase+t));
      return [q,c,w];
    },true);
    if(nodes[0][1]===0) {
      patch(wood,sides,1,(u,t)=>[point(u*tau,0)[0].multiplyScalar(1-.999*t),aubergine,0],true);
    }
    for(let k=0;k<ridges;k++) {
      const start=Math.floor(rand()*(rows*.39)),count=min(rows-start,Math.ceil((.59+.26*rand())*rows));
      const angle=tau*(k+rand()*.28)/ridges;
      patch(resin,2,count,(u,t,i,j)=>{
        const f=pow(sin(t*PI),.56),a=angle+.24*sin(5*t+k)+.21*(u-.5)*f;
        const lo=Math.floor(a*sides/tau),s=a*sides/tau-lo;
        const offset=.012+(i===1?.074:.01)*f;
        const [p,n,,w]=point(lo*tau/sides,j+start,offset);
        const q=point((lo+1)*tau/sides,j+start,offset)[0];
        const tint=i===0?mauve:i===1?mix(honey,cream,.44+.22*n.y):biscuit;
        return [p.lerp(q,s),mix(cool,tint,clamp(p.y*2.6+.25)),w];
      });
    }
    return frames[rows];
  }
  const fans=[];
  function spray(nodes,yaw,size,count,type,sides=6,ridges=0) {
    const {p,w}=limb(nodes,sides,ridges>1?3:2,ridges);
    fans.push({p,w,yaw,size,count,type});
  }

  // Exposed root flutes nearly disappear into the soil, keeping the pivot level.
  for(let i=0;i<7;i++) {
    const a=i*tau/7+.23*rand(),reach=.61+.41*rand(),high=.34+.38*rand();
    const nodes=[[0,high,.061],[.26,.24,.137],[.5,.118,.091],[.78,.04,.044],[1,.001,.003]]
      .map(([f,y,r],j)=>{
        const p=radial(a+.22*sin(i+j*1.8)).multiplyScalar(reach*f);
        return [j===0?-.08-.123*clamp((high-.26)/.43):p.x-.18*(1-f)**4,
          y,j===0?-.02:p.z,r*(1.05-.15*sin(i)),0];
      });
    limb(nodes,8,2,1);
  }
  spray([[0,0,0,.318,0],[-.068,.26,-.02,.253,0],[-.205,.69,-.02,.196,.01],
    [-.13,1.03,.045,.175,.024],[.167,1.418,.04,.146,.043],[.284,1.74,-.023,.143,.058],
    [.222,2.074,-.037,.123,.079],[.285,2.448,-.123,.095,.111],[.514,2.803,-.166,.062,.156],
    [.88,3.01,-.147,.035,.187],[1.01,3.273,-.08,.012,.261]],
    .5,.635,6,0,14,5);
  // Lower bow, with a small descending side shoot.
  spray([[-.143,1.035,.035,.135,.024],[-.378,1.346,.076,.115,.048],
    [-.711,1.512,.048,.087,.083],[-1.076,1.48,.083,.059,.141],
    [-1.377,1.604,.218,.034,.193],[-1.59,1.83,.285,.012,.263]],
    -1.42,.574,5,1,9,2);
  spray([[-.7,1.516,.053,.061,.083],[-.884,1.748,.194,.036,.147],
    [-.936,1.998,.414,.012,.243]],-.67,.495,5,0);
  spray([[-1.082,1.49,.078,.041,.141],[-1.31,1.56,-.27,.026,.193],
    [-1.393,1.787,-.444,.011,.248]],-2.38,.524,4,2);
  spray([[-1.32,1.58,.184,.036,.184],[-1.37,1.495,.416,.022,.244],
    [-1.541,1.465,.554,.009,.304]],-1.012,.397,3,2);

  spray([[.155,1.406,.036,.112,.043],[.48,1.59,.124,.094,.068],[.865,1.695,.16,.072,.113],
    [1.123,1.884,.036,.059,.156],[1.383,2.052,-.067,.039,.212],[1.655,2.154,.043,.01,.281]],
    1.165,.645,6,0,9,2);
  spray([[1.129,1.885,.043,.046,.156],[1.165,2.093,-.252,.029,.209],
    [1.128,2.354,-.479,.01,.256]],2.66,.523,5,1);
  spray([[.865,1.694,.153,.048,.113],[.944,1.884,.395,.041,.17],
    [.9,2.075,.689,.014,.252]],.53,.549,5,2);
  spray([[1.38,2.038,-.06,.032,.211],[1.606,1.905,-.248,.018,.279],
    [1.78,1.89,-.319,.01,.314]],1.84,.434,3,1);

  // High boughs, with staggered tiers facing all the way round the trunk.
  spray([[.223,2.082,-.04,.099,.08],[-.144,2.31,.019,.086,.116],[-.53,2.386,.084,.062,.157],
    [-.882,2.472,-.031,.046,.184],[-1.126,2.69,-.163,.028,.218],[-1.298,2.82,-.157,.011,.278]],
    -1.75,.596,6,0,8,2);
  spray([[-.537,2.387,.084,.054,.155],[-.651,2.635,.28,.035,.207],
    [-.718,2.869,.408,.013,.26]],-.79,.618,5,1);
  spray([[-.148,2.309,.02,.049,.116],[-.214,2.474,.336,.036,.159],
    [-.213,2.545,.562,.025,.217],[-.094,2.603,.824,.012,.278]],
    -.22,.491,5,0);
  spray([[.292,2.442,-.128,.069,.112],[.202,2.788,.047,.049,.161],
    [.082,3.075,.2,.037,.198],[.104,3.335,.26,.025,.234],[.204,3.582,.221,.01,.304]],
    -.13,.683,6,0,7,1);
  spray([[.093,3.08,.188,.028,.198],[-.197,3.237,.15,.021,.252],
    [-.501,3.365,-.054,.01,.302]],-1.97,.56,5,2);
  spray([[.518,2.804,-.159,.043,.156],[.739,2.919,.04,.036,.195],
    [.883,3.007,.326,.02,.253],[.893,3.168,.534,.01,.307]],
    .834,.559,5,1);
  spray([[.28,2.458,-.13,.068,.113],[.07,2.608,-.389,.056,.163],
    [-.099,2.832,-.582,.029,.20],[-.21,3.108,-.773,.012,.253]],-2.73,.592,5,0);
  spray([[.234,1.807,-.036,.072,.062],[.086,1.984,-.397,.051,.124],
    [.169,2.127,-.713,.03,.182],[.286,2.348,-.924,.012,.231]],2.94,.532,5,2);

  // Amber drupes occur in pairs on threadlike pendulous fruit stalks.
  function drupe(p,w,k,s) {
    const hang=.224*s,offset=(k===0?-.052:.065)*s;
    const q=p.clone().add(V(offset,-hang,.065*s));
    const r=.053*s;
    const weight=w+.095;
    limb([[p.x,p.y,p.z,.009,w],[q.x,p.y-hang*.52,q.z,.006,w+.048],
      [q.x,q.y,q.z,.005,weight]],4,2);
    const tiers=[[0,.035,umber],[-.021,.033,honey],[-.049,.049,amber],
      [-.082,.051,honey],[-.117,.034,light],[-.133,.001,cream]];
    patch(fruit,7,tiers.length-1,(u,t,i,j)=>{
      const [h,width,c]=tiers[j];
      const a=tau*u;
      return [q.clone().add(V(s*width*sin(a),s*h,s*width*cos(a))),shade(c,.88+.16*cos(a)),weight+.05*t];
    },true);
    patch(resin,6,2,(u,t)=>{
      const a=tau*u;
      return [q.clone().add(V(.8*r*t*sin(a),s*(.017-.041*t+.012*cos(a*4)*t),.8*r*t*cos(a))),
        mix(umber,light,t),weight];
    },true);
  }
  const clusters=[1,2,5,7,9,11,14,16];
  for(const index of clusters) {
    const {p,w}=fans[index];
    drupe(p,w,0,.84+.29*rand());
    if(index%3!==2)drupe(p,w,1,.58+.14*rand());
  }

  // Each fan is a bent, deeply pleated surface. The two lobes have irregular
  // scalloped margins, a central sinus and slender, radiating dichotomous veins.
  function fan(origin,wind,yaw,pitch,roll,length,palette) {
    const [base,body,tip,edge]=palette;
    const ahead=radial(yaw),right=Y.clone().cross(ahead);
    const axis=ahead.clone().multiplyScalar(cos(pitch)).addScaledVector(Y,sin(pitch));
    const side=right.applyAxisAngle(axis,roll);
    const normal=axis.clone().cross(side);
    const width=length*(.49+.177*rand()),phase=rand()*tau;
    const droop=length*(.157+.114*rand()),asymmetry=.126*(rand()-.5);
    const target=.885+.115*rand();
    function blade(x,t) {
      const notch=.212*max(0,1-abs(x)*5);
      const curve=1-.22*x*x-notch+.041*cos(5*PI*x+phase)+asymmetry*x;
      const l=t*(1-(1-curve)*pow(t,2));
      const spread=pow(t,1.18)*(1-.125*t);
      const ripple=sin(5*PI*x+phase+.63*t);
      const fold=length*(.054*cos(PI*x)+.032*ripple+.069*x*sin(phase+t*2))*spread;
      return origin.clone().addScaledVector(axis,length*l)
        .addScaledVector(side,width*x*(spread+.001))
        .addScaledVector(normal,fold+droop*sin(l*PI));
    }
    const flex=t=>wind+(target-wind)*pow(t,1.37);
    const stations=[0,.315,.64,.949,1];
    patch(glass,10,stations.length-1,(u,v,i,j)=>{
      const x=2*u-1,t=stations[j],a=abs(x);
      const c=t<.58?mix(base,body,t/.58):mix(body,tip,(t-.58)/.42);
      const fold=.73+.22*cos(x*5*PI+phase+1.1*t)+.067*x;
      c.multiplyScalar(fold);
      const rim=i===0||i===10||j===4;
      if(rim)c.lerp(edge,j===4?.84:.49);
      const opacity=rim?.955:.369+.196*a+.23*(1-t)+.07*cos(x*5*PI+phase);
      return [blade(x,t),c,flex(t),opacity];
    });
    // The raised ribs stay slightly visible through the reverse face.
    for(const k of [-.6,0,.6]) {
      patch(vein,1,3,(u,t,i,j)=>{
        const v=stations[j];
        const p=blade(k,v);
        const offset=(u-.5)*(.018-.014*v)*length;
        return [p.addScaledVector(side,offset),mix(base,edge,.57+.29*v),flex(v)];
      });
    }
  }
  const palettes=[
    [peacock,lagoon,mint,lime],[indigo,blue,cyan,pearl],
    [indigo,violet,cyan,lilac],[indigo,lagoon,cyan,pearl]
  ];
  for(const {p,w,yaw,size,count,type} of fans) {
    const phase=rand()*.58;
    for(let i=0;i<count;i++){
      const angle=yaw+i*2.39996+phase+rand()*.31;
      const pitch=[.074,.51,.85,-.42,.29,1.195][i]+(rand()-.5)*.47;
      const roll=.56*sin(angle*2.3+phase)+(rand()-.5)*.57;
      const length=size*(.9+.326*rand())*(i===5?.9:1);
      const palette=i===0?type:i===3?3:i===4&&type===2?1:rand()>.64?type:0;
      fan(p,w,angle,pitch,roll,length,palettes[palette]);
    }
  }
  for(const b of bins) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,b.material.transparent?4:3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    geo.setIndex(b.ix);
    geo.computeVertexNormals();
    const norm=geo.attributes.normal;
    for(const [a,k] of b.joins){
      const n=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,k)).normalize();
      norm.setXYZ(a,n.x,n.y,n.z);
      norm.setXYZ(k,n.x,n.y,n.z);
    }
    const mesh=new THREE.Mesh(geo,b.material);
    mesh.name=b.material.name;
    tree.add(mesh);
  }
  return tree;
}
