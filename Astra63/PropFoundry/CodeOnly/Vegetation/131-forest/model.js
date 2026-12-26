import * as THREE from 'three';

// 늘어진 버드나무. The pivot sits in the root flare at ground level.
export const view = [.31, .16, 1];

export function createProp() {
  const willow=new THREE.Group();
  willow.name='늘어진 버드나무';
  const {sin,cos,PI,max,min,pow}=Math, TAU=2*PI;
  const V=(...v)=>new THREE.Vector3(...v);
  const C=c=>c.isColor?c.clone():new THREE.Color(c);
  const dye=(c,d)=>C(c).multiplyScalar(d);
  const mix=(a,b,t)=>C(a).lerp(C(b),min(1,max(0,t)));
  let seed=13191;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rnd();

  // Draw both sides of a willow leaf separately. The concave side of the
  // folded blade stays in shade, with just a sliver of light at the tip.
  function leaf(ctx,x,y,dx,dy,w,value){
    const h=Math.hypot(dx,dy);
    const k=between(-.7,.7)*w;
    ctx.save();ctx.translate(x,y);ctx.rotate(-Math.atan2(dx,dy));
    for(const sign of [-1,1]){
      const l=Math.round(value*(sign===-1?.92:1));
      ctx.fillStyle='rgb('+l+','+l+','+l+')';
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(k+sign*w,h*.18,k+sign*w,h*.52,0,h);
      ctx.quadraticCurveTo(k,h*.5,0,0);ctx.fill();
    }
    ctx.restore();
  }
  function canvas(kind,w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const ctx=el.getContext('2d');
    if(kind==='Crown'){
      ctx.fillStyle='#c4c4c4';ctx.fillRect(0,0,w,h);
      for(let j=13;j>=-3;j--)for(let i=-1;i<=22;i++){
        const x=(i+rnd())*w/22,y=(j+rnd())*h/13;
        const a=sin(x*.032+y*.006)*21+between(-10,10);
        leaf(ctx,x,y,a,between(70,117),between(19,33),between(177,255));
      }
    }else if(kind==='Catkins'){
      // Four independently sagging shoots. Only the stem at the centre
      // reaches the end of the strip, breaking up the lower contour.
      for(const [phase,len,ix] of [[4,.79,.40],[1,.906,.82],[2,.704,.15],[3,.988,.61]]){
        const stem=t=>ix*w+(sin(phase+t*8)*.056+cos(phase+t*13)*.023)*w;
        ctx.beginPath();ctx.moveTo(stem(0),0);
        for(let t=0;t<=len-.043;t+=.005)ctx.lineTo(stem(t),h*t);
        ctx.strokeStyle='#a9a9a9';ctx.lineWidth=5.2;ctx.stroke();
        for(let j=0;j<40;j++){
          const t=len-.085-j*.024;
          if(t<-.11)break;
          const s=j%2===0?1:-1;
          const x=stem(t);
          const dx=between(51,98)*s*(.9-.32*t);
          const y=t*h;
          const f=1-max(0,t-.58)*.35;
          leaf(ctx,x,y,max(9-x,min(w-x-9,dx)),between(108,176)*f,between(15,29)*f,between(195,255));
        }
        leaf(ctx,stem(len-.086),(len-.086)*h,17,.086*h,20,234);
      }
    }else{
      ctx.fillStyle='#e2e2e2';ctx.fillRect(0,0,w,h);
      for(let i=0;i<95;i++){
        const x=rnd()*w,y=between(-140,h);
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x+6,y+54,x-11,y+125,x+1,y+238);
        ctx.strokeStyle=i%3?'rgba(37,18,8,.114)':'rgba(255,246,206,.5)';
        ctx.lineWidth=between(2,8);ctx.stroke();
      }
    }
    const tex=new THREE.CanvasTexture(el);
    tex.name='Willow '+kind;tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const data=[];
  function finish(name,params={}){
    const mat=new THREE.MeshStandardMaterial({name,roughness:.91,vertexColors:true,...params});
    const batch={mat,p:[],rgb:[],uv:[],idx:[]};data.push(batch);return batch;
  }
  const bark=finish('Russet willow bark and moss',{map:canvas('Bark',512,512)});
  const heart=finish('Warm exposed heartwood');
  const crown=finish('Olive canopy in dappled shade',{map:canvas('Crown',768,512)});
  const curtains=finish('Trailing yellow-green willow shoots',{
    map:canvas('Catkins',512,1536),side:THREE.DoubleSide,alphaTest:.43,roughness:.86
  });
  function patch(mesh,m,n,fn,reverse=false){
    const base=mesh.p.length/3;
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const [pt,c,u=j/n,v=1-i/m]=fn(j/n,i/m,i,j);
      mesh.p.push(pt.x,pt.y,pt.z);mesh.rgb.push(c.r,c.g,c.b);mesh.uv.push(u,v);
      if(i<m&&j<n){
        const a=base+i*(n+1)+j,b=a+1,d=b+n,e=d+1;
        if(reverse)mesh.idx.push(a,d,b,b,d,e);
        else mesh.idx.push(a,b,d,b,e,d);
      }
    }
  }
  // Transport the ring frames along each bough. Helical furrows turn with
  // the wood, with lichen on the top side and in crevices at the roots.
  function limb(points,n=10,res=3,twist=.36,end=false){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const count=(points.length-1)*res, phase=rnd()*TAU;
    let front=V(0,0,1);
    const rings=[];
    for(let i=0;i<=count;i++){
      const t=i/count;
      const p=path.getPoint(t),axis=path.getTangent(t);
      if(Math.abs(front.dot(axis))>.96)front=V(0,1,0);
      const side=V().crossVectors(axis,front).normalize();
      front=V().crossVectors(side,axis).normalize();
      const j=min(points.length-2,Math.floor(i/res));
      const r=THREE.MathUtils.lerp(points[j][3],points[j+1][3],i/res-j);
      rings.push({p,side,front,r,axis});
    }
    const freq=Math.round(n*.33);
    patch(bark,count,n,(u,v,i)=>{
      const a=u*TAU, f=a*freq+phase+twist*v*4;
      const {p,side,front,r}=rings[i];
      const ripple=sin(f)+.51*cos(a*3+phase+v)+.37*sin(f*2.02);
      const dir=side.clone().multiplyScalar(sin(a)).addScaledVector(front,cos(a));
      const pt=p.clone().addScaledVector(dir,r*(1+.111*ripple));
      pt.y=max(0,pt.y);
      const moss=max(0,.88-pt.y+sin(a*3+v*8)*.3)*.67+max(0,dir.y)*.31;
      const paint=mix(mix(0x835039,0xc59057,.36+.20*ripple),0x75803a,moss);
      return [pt,dye(paint,(.88+.19*ripple)*(.79+.24*min(1,pt.y))),u,v];
    });
    if(end){
      const {p,front,side,r,axis}=rings[count];
      const ring=[[1.072,0,0x633928],[.87,.14,0xb76e3f],[.73,.161,0xcb954e],[.59,.161,0x945028],
        [.503,.17,0xc89449],[.268,.186,0x975430],[.007,.21,0x753d26]];
      patch(heart,ring.length-1,n,(u,v,i)=>{
        const [k,z,c]=ring[i],a=u*TAU;
        return [p.clone().addScaledVector(side,r*k*sin(a)).addScaledVector(front,r*k*cos(a))
          .addScaledVector(axis,r*z),C(c)];
      });
    }
  }
  limb([[0,0,0,.871],[.073,.33,.096,.625],[.114,.83,.092,.535],[.076,1.38,.042,.526],
    [-.158,1.942,-.006,.471],[-.418,2.452,.096,.397],[-.322,2.982,.119,.339],
    [.061,3.48,.136,.283],[.277,4.111,-.019,.235],[.147,4.94,-.192,.186],[-.183,5.7,-.16,.06]],30,3,1.01);
  for(let i=0;i<9;i++){
    const a=i/9*TAU+between(-.13,.13);
    const len=between(.99,1.686),bend=between(-.29,.33);
    const h=between(.9,1.61);
    const root=(r,y,b,w)=>[sin(a+b)*r+.075,y,cos(a+b)*r+.057,w];
    limb([root(.353,h,-.53,.161),root(.444,h*.555,-.22,.237),root(.593,.283,0,.268),
      root(.811,.152,bend*.4,.209),root(len*.824,.065,bend*.7,.129),root(len,.025,bend,.058),
      root(len+.13,0,bend+.058,.006)],10,2,.02);
  }
  limb([[.084,1.075,.291,.211],[.29,1.289,.421,.181],[.402,1.46,.592,.139]],16,3,.06,true);
  limb([[-.102,1.829,.174,.252],[-.342,1.597,.389,.125],[-.355,1.112,.411,.110],
    [-.306,.62,.442,.123],[-.394,.257,.727,.162],[-.677,0,1.032,.019]],9,3,.74);

  // x,y,z of crown shoulder, canopy width radii, dome rise, trailing
  // length and branch fork height. A high central opening reveals the bole.
  const sprays=[
    [-2.36,3.71,.74,1.367,1.32,1.07,3.20,1.81],
    [-1.98,4.16,-1.36,1.381,1.246,1.12,3.40,2.11],
    [.11,3.89,-2.05,1.565,1.354,1.19,3.44,2.51],
    [2.09,3.681,-1.163,1.405,1.492,1.05,3.19,2.23],
    [2.322,3.85,.945,1.387,1.373,1.222,3.45,1.62],
    [1.147,4.416,1.785,1.204,1.058,1.107,2.85,2.82],
    [-1.021,4.017,1.886,1.161,1.145,1.009,2.376,2.32],
    [-1.403,4.967,.12,1.614,1.512,1.207,2.75,3.33],
    [.133,4.977,-1.108,1.802,1.533,1.232,3.25,3.41],
    [1.438,4.994,.165,1.603,1.513,1.045,3.103,3.31],
    [-.19,5.274,1.047,1.546,1.231,.966,2.963,3.84],
    [-.059,5.602,-.207,1.507,1.644,1.037,2.462,4.015]
  ];
  for(let i=0;i<sprays.length;i++){
    const [x,y,z,rx,rz,h,l,base]=sprays[i];
    const sx=base<2.15?-.106:base<3.333?-.361:.106;
    const sy=y-base, rr=base<2.8?.302:.205;
    const k=i%2===0?1:-1;
    limb([[sx,base,.025,rr],[sx+x*.24,base+sy*.172,z*.209,rr*.879],
      [x*.58,base+sy*.345,z*.562+k*.121,rr*.633],
      [x*.762+k*.126,base+sy*.738,z*.879,rr*.513],
      [x,y+.14,z,.083],[x+.55*k,y+.288,z+.217,.018]],12,3,.581);
    if(i<7){
      for(const s of [-1,1]){
        limb([[x*.58,base+sy*.345,z*.562+k*.121,rr*.505],[x*.712-z*.214*s,base+sy*.586,z*.68+x*s*.17,.098],
          [x-z*s*.39,y-.217,z+x*s*.32,.065],[x-z*s*.428,y+.192,z+x*s*.397,.012]],7,2,.02);
      }
    }
  }
  const dome=[[.003,.982],[.413,.931],[.694,.761],[.882,.487],[.992,.167],
    [.968,-.105],[.798,-.322],[.46,-.412],[.003,-.461]];
  for(let i=0;i<sprays.length;i++){
    const [x,y,z,rx,rz,h,l]=sprays[i];
    const phase=rnd()*TAU, hue=rnd();
    const key=mix(0x398641,0xaac83d,.072+.534*hue+.41*i/12);
    const shade=mix(0x0a514f,0x21713c,hue);
    const bulge=a=>1+.065*cos(3*a+phase)+.035*sin(7*a+phase);
    const lift=a=>.121*sin(2*a+phase)+.07*cos(5*a-phase);
    patch(crown,dome.length-1,22,(u,v,j)=>{
      const a=u*TAU,[rad,up]=dome[j],r=rad*bulge(a);
      const col=mix(shade,key,1.07-v*1.25);
      return [V(x+rx*r*sin(a),y+h*up+lift(a)*rad,z+rz*r*cos(a)),
        dye(col,1.10+.079*sin(11*a)+.087*cos(4*a+phase)),u*2,1-v];
    },true);
    const count=15;
    for(let j=0;j<23;j++){
      const outer=j>=count;
      const angle=phase+TAU*(outer?(j+.32)/(23-count):j/count);
      const full=between(.59,1.09)*(outer?.704:1);
      const windowX=x+rx*sin(angle)-.31*(z+rz*cos(angle));
      const opening=i===5||i===6||i===10?max(0,1-Math.abs(windowX-.186)/1.253):0;
      const reach=min(y-.142,l*full*(1-.582*opening));
      const w=between(.82,1.29)*PI/count*(outer?.63:1.19);
      const breadth=outer?between(1.043,1.11):between(.978,1.037);
      const wind=between(-.215,.215), sun=between(.914,1.17)*(outer?1.152:1);
      const tint=mix(key,0x69ac33,rnd()*.42);
      const flip=j%2===1;
      const rows=[
        [.36,.918*h,.004,.7],[.622,.82*h,.069,.861],[.805,.659*h,.132,.95],
        [.947,.41*h,.205,1],[1.014,.092,.303,1],[1.057,-reach*.161,.419,.961],
        [1.078,-reach*.424,.592,.91],[1.06,-reach*.725,.798,.83],[1.036,-reach,1,.771]
      ];
      patch(curtains,rows.length-1,3,(u,v,q)=>{
        const [r,up,t,s]=rows[q],a=angle+w*s*(2*u-1)+wind*t;
        const rad=r*bulge(a)*breadth;
        const vv=y+up+lift(a)*r*(1-t);
        const pt=V(x+rx*rad*sin(a)+wind*t*t,vv,z+rz*rad*cos(a)+.059*sin(t*4+phase));
        const f=t<.5?mix(tint,shade,t*1.55):mix(mix(tint,shade,.775),mix(key,0xced645,.321),pow((t-.5)*2,1.61));
        return [pt,dye(f,sun*(1+.06*cos(a*7))),flip?1-u:u,1-t];
      },true);
    }
  }
  for(const batch of data){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(batch.rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    geo.setIndex(batch.idx);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,batch.mat);mesh.name=batch.mat.name;willow.add(mesh);
  }
  return willow;
}
