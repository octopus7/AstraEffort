import * as THREE from 'three';

// 갓 구운 빵 바구니 · 42 cm willow basket. Pivot on the underside of the base.
export const view=[.32,.56,1];
const {PI,sin,cos,sqrt,exp,abs,pow,max,min}=Math;
const TAU=2*PI;
const V=(...p)=>new THREE.Vector3(...p),C=hex=>new THREE.Color(hex);

function preparedCanvas(w,h,painter) {
  const surface=document.createElement('canvas');
  surface.width=w; surface.height=h;
  painter(surface.getContext('2d'),w,h);
  const texture=new THREE.CanvasTexture(surface);
  texture.anisotropy=4; texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

function gingham() {
  const texture=preparedCanvas(512,512,(c,w,h)=>{
    c.fillStyle='#f4edd5'; c.fillRect(0,0,w,h);
    c.fillStyle='#235eafa1';
    for(let i=0;i<12;i+=2) {
      c.fillRect(w*i/12,0,w/12,h); c.fillRect(0,h*i/12,w,h/12);
    }
    for(let i=0;i<12;i+=2) {
      c.fillStyle='#22497f43';
      c.fillRect(w*(i+.859)/12,0,2,h); c.fillRect(0,h*(i+.859)/12,w,2);
    }
    c.strokeStyle='#fff2ce'; c.lineWidth=4; c.strokeRect(8,8,w-16,h-16);
    c.strokeStyle='#2b4365'; c.lineWidth=2; c.setLineDash([6,6]); c.strokeRect(13,13,w-26,h-26);
  });
  texture.wrapS=THREE.RepeatWrapping;
  return texture;
}

// Slash coordinates are in the same unwrapped surface as the scored dough below.
const slashSets=[
  [.19,.365,.54,.715,.866].map((s,j)=>[.5,s,j===4?.106:.135,.044,.46]),
  [.244,.475,.712].map(s=>[.5,s,.14,.061,.42]),
  [[.457,.616,.127,.036,1.96],[.543,.384,.127,.036,1.96],
   [.457,.384,.127,.036,-1.96],[.543,.616,.127,.036,-1.96]],
  [[.495,.5,.155,.07,.95]]
];
function bake(rand) {
  return preparedCanvas(1024,1024,(c,w,h)=>{
    const size=w/2;
    for(let m=0;m<4;m++) {
      c.save(); c.translate((m%2)*size,(m>>1)*size);
      c.beginPath(); c.rect(0,0,size,size); c.clip();
      const g=c.createLinearGradient(0,0,size,0);
      const colors=m===2?['#56230e','#98431c','#b1541d','#9f3f16']:['#713613','#bf6525','#e68a32','#bc571b'];
      [0,.18,.3,.5].forEach((v,i)=>{
        g.addColorStop(v,colors[i]); if(v!==.5) g.addColorStop(1-v,colors[i]);
      });
      c.fillStyle=g;c.fillRect(0,0,size,size);
      for(let j=0;j<165;j++) {
        const x=rand()*size,y=rand()*size,r=rand()*46+8;
        const wash=c.createRadialGradient(x,y,0,x,y,r);
        wash.addColorStop(0,rand()>.5?'#ffd48547':'#73240139');
        wash.addColorStop(1,'#b65c1000'); c.fillStyle=wash;
        c.fillRect(x-r,y-r,r*2,r*2);
      }
      // Flour remains on the crown and along the outer edges of the score.
      for(let j=0;j<(m===2?2550:1450);j++) {
        const x=(.5+(rand()-.5)*.49)*size,y=rand()*size;
        const r=rand()**3*5+1;
        c.beginPath(); c.ellipse(x,y,r*.47,r,rand(),0,TAU);
        c.fillStyle=rand()>.23?'#fff0ba2d':'#6723153d';c.fill();
      }
      for(const [x,y,a,b,k] of slashSets[m]) {
        c.save(); c.translate(x*size,(1-y)*size);
        c.transform(a*size,-a*k*size,0,b*size,0,0);
        const crust=c.createRadialGradient(0,0,0,0,0,1.54);
        [[0,'#e9af56'],[.41,'#f1c67b'],[.7,'#cb7a29'],[.89,'#ad5017'],
          [1.02,'#8f421c'],[1.22,'#e89534'],[1.53,'#e4912600']].forEach(([d,c])=>crust.addColorStop(d/1.54,c));
        c.fillStyle=crust; c.fillRect(-1.55,-1.55,3.1,3.1);
        c.beginPath(); c.moveTo(-.935,0);c.bezierCurveTo(-.6,-1.36,.5,-1.2,.919,-.23);
        c.bezierCurveTo(.26,-.874,-.418,-.97,-.935,0);
        c.fillStyle='#f5c475';c.fill();
        for(let j=0;j<59;j++) {
          c.beginPath(); c.ellipse((rand()-.5)*1.47,(rand()-.5)*1.2,.014+rand()*.044,.042+rand()*.148,0,0,TAU);
          c.fillStyle=rand()>.46?'#fff1b36a':'#c074253f'; c.fill();
        }
        c.restore();
      }
      c.restore();
    }
  });
}

function batch(group,name,roughness,map=null) {
  const positions=[],colors=[],uv=[],triangles=[],seams=[];
  function point(p,c,u,v) {
    positions.push(p.x,p.y,p.z); colors.push(c.r,c.g,c.b); uv.push(u,v);
    return positions.length/3-1;
  }
  function grid(n,m,fn,reverse=false,periodic=false,joinEnds=false) {
    const initial=positions.length/3,width=periodic?n:n+1;
    if(joinEnds) for(let j=0;j<=m;j++) seams.push([initial+j*width,initial+j*width+n]);
    for(let j=0;j<=m;j++) for(let i=0;i<width;i++) {
      const [p,c,u=i/n,t=j/m]=fn(i/n,j/m,i,j);
      point(p,c,u,t);
      if(i===n||j===m) continue;
      const a=initial+j*width+i,b=initial+j*width+(i+1)%width;
      const c0=a+width,d=b+width;
      if(reverse) triangles.push(a,c0,b,b,c0,d);
      else triangles.push(a,b,c0,b,d,c0);
    }
  }
  function finish() {
    const geo=new THREE.BufferGeometry();
    for(const [k,n,arr] of [['position',3,positions],['uv',2,uv],['color',3,colors]]) {
      geo.setAttribute(k,new THREE.Float32BufferAttribute(arr,n));
    }
    geo.setIndex(triangles); geo.computeVertexNormals();
    const normals=geo.attributes.normal;
    for(const [a,b] of seams) {
      const N=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      normals.setXYZ(a,N.x,N.y,N.z); normals.setXYZ(b,N.x,N.y,N.z);
    }
    const material=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,material); mesh.name=name;
    group.add(mesh);
  }
  return {point,grid,triangles,finish};
}

export function createProp() {
  const group=new THREE.Group(); group.name='갓 구운 빵 바구니';
  let seed=401;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const reed=batch(group,'Split willow · steamed and woven',.73);
  const dough=batch(group,'Fresh bread · blistered crust and golden crumb',.86,bake(rand));
  const linen=batch(group,'Washed cotton · blue gingham',.95,gingham());
  const sesame=batch(group,'Roasted sesame seeds',.84);
  function radial(a) {return V(cos(a),0,sin(a));}
  function rim(a,t,r=0) {
    const flare=t*(1.31-.31*t);
    return V((.151+.06*flare+r)*cos(a),.008+.109*t+.00135*t*sin(a*4),
      (.106+.046*flare+r)*sin(a));
  }

  // A shallow foot, with a close-woven dark inner layer.
  reed.grid(44,3,(t,u,i,j)=>{
    const p=rim(t*TAU,0,[-.145,-.005,.002,.004][j]);
    if(j===0) p.set(.0001*cos(t*TAU),0,.0001*sin(t*TAU));
    p.y=[0,0,.003,.012][j];
    return [p,C(['#694022','#8a4b22','#b57435','#6d3a1e'][j])];
  },true,true);
  reed.grid(50,4,(t,u)=>[rim(t*TAU,u,-.007),C('#5d331b').multiplyScalar(.65+u*.29)],true,true);
  // Paired willow uprights cross a succession of alternating over-under bands.
  const count=28;
  for(let j=0;j<count;j++) {
    const a=j*TAU/count;
    const color=C(j%4?'#ad642a':'#a25821');
    reed.grid(6,5,(v,t)=>{
      const p=rim(a,t);
      p.addScaledVector(radial(a),cos(v*TAU)*.00355)
        .addScaledVector(radial(a+PI/2),sin(v*TAU)*.0062);
      const c=color.clone().multiplyScalar((.68+.32*t)*(.85+.15*cos(v*TAU)));
      return [p,c];
    },true,true);
  }
  for(let row=0;row<9;row++) {
    const t=(row+.5)/9,base=C(['#a65b29','#bc7738','#b56c32','#a86025','#c17a38'][row%5]);
    reed.grid(count*3,5,(u,v,i,j)=>{
      const a=TAU*u, weave=(row%2?-1:1)*cos(a*count/2);
      const p=rim(a,t,.0056*weave+[-.002,.001,.0022,.0024,.001,-.002][j]);
      p.y+=[-.0056,-.00565,-.0025,.0032,.00565,.0056][j]+.0008*sin(5*a+row*.51);
      const shade=[.5,.82,1,.99,.89,.57][j]*(.67+.26*t+.16*weave+.08*cos(a*5+row));
      return [p,base.clone().multiplyScalar(shade)];
    },true,true);
  }
  // Twisted bundle around the mouth, and a plain round reed at the foot.
  for(const k of [-1,0,1]) {
    const n=k===0?48:168;
    reed.grid(6,n,(t,u)=>{
      const a=TAU*u,r=k===0?.006:.0064;
      const p=rim(a,k===0?0:1,.0036*k*cos(34*a)+r*cos(TAU*t));
      p.y+=.0036*k*sin(34*a)+r*sin(TAU*t);
      const c=C(k===1?'#c7833c':k===-1?'#a85a26':'#834819');
      return [p,c.multiplyScalar(.9+.1*sin(t*TAU))];
    },false,true);
  }
  for(const k of [-1,1]) {
    function handle(t) {
      return V(k*(.192+.047*sin(PI*t)),.106+.056*sin(PI*t),-.06*cos(PI*t));
    }
    const axis=V(.052*k,-.047,0).normalize();
    reed.grid(7,24,(u,t,i,j)=>{
      const a=u*TAU;
      const tangent=handle(t+.001).sub(handle(t-.001)).normalize();
      const p=handle(t).addScaledVector(axis,.0082*cos(a))
        .addScaledVector(axis.clone().cross(tangent),.0082*sin(a));
      return [p,C(j%2?'#be7332':'#915123')];
    },false,true);
  }

  // The liner gathers at the lip, then hangs out over one side of the basket.
  linen.grid(42,8,(u,t)=>{
    const a=TAU*u;
    const p=rim(a,t,-.016+.004*sin(15*a));
    p.y-=.011*t; return [p,C('#ffffff').multiplyScalar(.26+.37*t),u*5,t];
  },false,true);
  linen.grid(28,3,(u,t)=>{
    const p=rim(u*TAU,0,-.008).multiplyScalar(.001+.999*t);
    p.y=.009;
    return [p,C('#56524a'),p.x*4+.5,p.z*4+.5];
  },false,true);
  linen.grid(36,14,(u,t)=>{
    const a=1.19+u*1.198+.1*t+.029*sin(TAU*u);
    const folds=.008*sin(5*PI*u+t*2)+.004*cos(9*PI*u);
    const r=t<.5?-.077+.106*sin(PI*t-.243):.026+.005*sin((t-.5)*PI);
    const p=rim(a,1,r+folds);
    p.y+=t<.5?-.056+.084*sin(t*PI):.028-.105*pow(2*t-1,1.18)*(.82+.2*sin(PI*u)+.13*cos(TAU*u));
    p.y+=.005*cos(5*PI*u+.3)+.006*sin(t*8+u*6);
    return [p,C('#fffdf6').multiplyScalar(.74+.16*cos(5*PI*u+t*2)+.09*t),u,1-t];
  },true);

  // The crown is formed around a local long axis and steepened at each cut.
  function loaf(m,center,direction,up,length,width,height,toast,phase,segments,count=26,seeds=0) {
    const axis=direction.normalize();
    const side=axis.clone().cross(up).normalize();
    const normal=side.clone().cross(axis).normalize();
    const corners=[];
    function sample(t,s) {
      const a=TAU*(t-.5),l=2*s-1;
      const radius=pow(max(.00008,1-l*l),m===0?.36:.49);
      let depth=0;
      for(const [x,y,b,h,k] of slashSets[m]) {
        const d=sqrt(((t-x)/b)**2+((s-y-k*(t-x))/h)**2);
        if(d<1.67) depth+=-.103*exp(-d*d*2.9)+.072*exp(-((d-1.07)**2)*15);
      }
      const r=radius*(1+depth+.017*cos(3*a+phase+4*s)+.014*sin(7*a+phase-s*5));
      return center.clone().addScaledVector(axis,length*l)
        .addScaledVector(side,r*width*sin(a)+.05*width*sin(PI*s*1.45))
        .addScaledVector(normal,r*height*cos(a));
    }
    dough.grid(count,segments,(t,q,i,j)=>{
      const s=(1-cos(q*PI))*.5,p=sample(t,s);
      const c=C(toast).multiplyScalar((.61+.22*sin(PI*s))*(.49+.51*min(1,max(0,p.y-.042)/.12)));
      if(j===0||j===segments) corners.push(p);
      return [p,c,(m%2+.003+t*.994)*.5,1-((m>>1)+.003+(1-s)*.994)*.5];
    },false,false,true);
    // The ends are small discs instead of collapsed zero-area triangles.
    for(let k=0;k<2;k++) {
      const p=center.clone().addScaledVector(axis,length*(k?1:-1));
      const col=C(toast).multiplyScalar(.67),u=(m%2+.502)*.5,v=1-((m>>1)+.997-k*.993)*.5;
      const id=dough.point(p,col,u,v);
      for(let i=0;i<count;i++) dough.point(corners[k*(count+1)+i],col,u,v);
      for(let i=0;i<count;i++) {
        const a=id+1+i,b=id+1+(i+1)%count;
        if(k) dough.triangles.push(id,a,b); else dough.triangles.push(id,b,a);
      }
    }
    for(let j=0;j<seeds;j++) {
      const u=.31+rand()*.38,s=.12+.76*rand();
      if(abs(s-.5-(u-.5)*.95)<.098) continue;
      const p=sample(u,s);
      const du=sample(u+.001,s).sub(p).normalize();
      const dv=sample(u,s+.001).sub(p).normalize();
      const N=du.clone().cross(dv).normalize();
      du.applyAxisAngle(N,rand()*4);
      const T=N.clone().cross(du);
      sesame.grid(6,3,(u,t)=>{
        const r=.00124*max(.08,sin(t*PI));
        const q=p.clone().addScaledVector(du,.0048*(t-.5))
          .addScaledVector(T,r*cos(TAU*u)).addScaledVector(N,r*sin(TAU*u)*.8);
        return [q,C('#efc380')];
      },false,true);
    }
  }
  loaf(0,V(-.102,.197,-.041),V(-.335,.95,-.165),V(.38,.36,1),.183,.039,.038,'#ffefd6',.56,31);
  loaf(0,V(.004,.167,-.081),V(-.215,.97,-.19),V(.51,.16,1),.151,.044,.043,'#fffbde',2.56,29);
  loaf(2,V(.112,.163,-.013),V(.93,-.14,-.2),V(.37,.65,.81),.087,.079,.078,'#ffe7bc',1.29,25);
  loaf(1,V(-.009,.13,.081),V(.94,.18,.2),V(.16,.86,.66),.089,.055,.056,'#ffefd2',.7,22);
  loaf(3,V(-.128,.124,.043),V(.21,.49,-.76),V(-.09,.91,.31),.062,.052,.046,'#ffdcab',3.95,17,26,54);
  loaf(3,V(.104,.085,.063),V(.66,.33,-.21),V(.4,.53,.92),.061,.042,.045,'#efc98f',6.4,17);
  loaf(1,V(-.027,.047,.048),V(1,0,0),V(0,1,0),.077,.05,.044,'#ffdfb0',4.31,10,15);
  loaf(2,V(-.104,.065,-.003),V(.15,.18,1),V(0,1,0),.059,.043,.048,'#edca98',5.53,12,16);
  loaf(3,V(.102,.06,-.021),V(.7,.2,-.4),V(0,1,0),.067,.069,.055,'#edc382',2.17,12,16);
  reed.finish(); linen.finish(); dough.finish(); sesame.finish();
  return group;
}
