import * as THREE from 'three';

export const view = [1.07,.665,1];

// 구름다리 상판 | modular rope bridge deck. Snap on 4 m centres along X.
// Walking surface y=0. Continuous carrier cables at z=+/-0.726, y=-0.18.
// Four forged eyes take the hanging lines of the surrounding bridge.
export function createProp(){
  const group=new THREE.Group();
  group.name='구름다리 상판';
  const V=(...p)=>new THREE.Vector3(...p), C=c=>new THREE.Color(c);
  const {sin,cos,exp,sqrt,PI,abs,pow}=Math, tau=2*PI;
  const series=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n));
  let seed=304934;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();

  // Four cuts of timber share one painted grain sheet. The fibres sweep
  // around the knots, with finer latewood streaks breaking up the long runs.
  const w=160,h=656;
  const data=new Uint8Array(w*4*h*4);
  for(let page=0;page<4;page++){
    const knots=series(page===0?0:page===1?1:2,(i)=>[range(.21,.79),range(.18,.42)+i*.4,range(.61,1.21)]);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/(w-1),v=j/(h-1), p=(j*4*w+page*w+i)*4;
      let g=u+.018*sin(10*v+3*u+page*13)+.031*sin(6*v-4*u+page)-.005*cos(35*v+11*u),knot=0;
      for(const [x,y,scale] of knots){
        const dx=(u-x)/scale,dy=4.2*(v-y)/scale;
        if(abs(dy)>1.6)continue;
        const d=sqrt(dx*dx+dy*dy);
        g+=dx*exp(-19*d*d)*1.6;
        knot+=exp(-33*d*d)*(.28*sin(74*d)-.26)-.33*exp(-245*d*d);
      }
      const f=g*69+1.8*sin(17*g+v*8)+page*17;
      const streak=pow(.5+.5*sin(f*1.67+.52*sin(f+v*12)),8);
      const value=.831+.047*cos(7*g+5*v)+.034*sin(f*3.17)+.037*sin(f*.72)-
        .167*streak+.072*cos(f*.31)+.059*(rand()-.5)+knot+.046*sin(f+4*v);
      const b=Math.min(255,Math.max(45,value*255));
      data[p]=b;data[p+1]=b*.972;data[p+2]=b*.944;data[p+3]=255;
    }
  }
  const grain=new THREE.DataTexture(data,w*4,h,THREE.RGBAFormat);
  grain.colorSpace=THREE.SRGBColorSpace;
  grain.generateMipmaps=true;
  grain.minFilter=THREE.LinearMipmapLinearFilter;
  grain.magFilter=THREE.LinearFilter;
  grain.needsUpdate=true;
  const mat=(name,roughness,metalness=0,map=null)=>{
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map});
    m.name=name;return m;
  };
  const boards=mat('Riven larch • sun bleached woodgrain',.79,0,grain);
  const ends=mat('Crosscut timber • exposed growth rings',.83);
  const cord=mat('Golden hemp • cordage and seizing',.87);
  const tar=mat('Tarred hemp • carrier ropes',.91);
  const iron=mat('Wrought iron • blue oxide',.44,.58);
  const steel=mat('Hammered steel • worn bolt heads',.34,.63);
  const batches=new Map();
  function batch(m){
    if(!batches.has(m))batches.set(m,{p:[],f:[],uv:[],c:[]});
    return batches.get(m);
  }
  function point(b,p,c,uv){
    b.p.push(...p);b.c.push(...c);b.uv.push(...uv);
  }
  function wrap(m,n,steps,sample,closed=false){
    const b=batch(m),start=b.p.length/3;
    for(let j=0;j<steps+(closed?0:1);j++){
      for(let i=0;i<n;i++)point(b,...sample(i,j,i/n,j/steps));
      if(j===steps)continue;
      const k=start+n*j,l=closed&&j===steps-1?start:k+n;
      for(let i=0;i<n;i++){
        const r=(i+1)%n;
        b.f.push(k+i,k+r,l+i,k+r,l+r,l+i);
      }
    }
  }
  function tube(m,path,axis,r,n,color,twist=0){
    const dirs=path.map((p,j)=>{
      const direction=path[(j+1)%path.length].clone().sub(path[(j+path.length-1)%path.length]).normalize();
      const v=direction.clone().cross(axis).normalize(),u=v.clone().cross(direction).normalize();
      return [u,v];
    });
    wrap(m,n,path.length,(i,j,s,t)=>{
      const [u,v]=dirs[j];
      const spin=tau*(s*2+t*twist);
      const k=r*(1+cos(spin)*.045);
      const p=path[j].clone().addScaledVector(u,k*cos(s*tau)).addScaledVector(v,k*sin(s*tau));
      const c=C(color).multiplyScalar((m===cord?.76:.91)+cos(spin)*(m===cord?.245:.12)+.105*sin(s*tau)+.08*Math.sign(p.y));
      return [p,c,[s,t]];
    },true);
  }
  const pitch=4/14;
  const across=.726;
  for(const sign of [1,-1]){
    // Six complete turns per section keep the laid strands continuous at joins.
    wrap(tar,15,88,(i,j,s,t)=>{
      const theta=tau*(s+t*6), strand=cos(tau*s*3);
      const r=.086*(.95+.13*strand);
      const p=V(-2+4*t,-.18+r*cos(theta),sign*across+r*sin(theta));
      const c=C(0x99613b).multiplyScalar(.93+.33*strand+.14*sin(theta));
      return [p,c,[s,t]];
    });
    const b=batch(tar);
    for(const cap of [-1,1]){
      const first=b.p.length/3;
      point(b,V(cap*2,-.18,sign*across),C(0x512d1c),[.5,.5]);
      for(let i=0;i<15;i++){
        const a=tau*i/15,r=.086*(.95+.13*cos(3*a));
        point(b,V(cap*2,-.18+r*cos(a),sign*across+r*sin(a)),C(0x986243),[.5+.5*cos(a),.5+.5*sin(a)]);
        const k=first+1+i,l=first+1+(i+1)%15;
        b.f.push(...(cap>0?[first,k,l]:[first,l,k]));
      }
    }
  }
  function bolt(x,y,z,r){
    const section=[[0,r*.92],[.005,r],[.016,r*.91],[.022,r*.70],[.022,.0002]];
    wrap(steel,7,section.length-1,(i,j,s,t)=>{
      const [a,k]=section[j];
      return [V(x+k*sin(s*tau),y+a,z+k*cos(s*tau)),C(0x8191a0).multiplyScalar(.58+.72*t),[s,t]];
    });
  }
  function tie(x,z,sign,r,offset,lean,raised,shade){
    const profile=[[-.117,.009],[-.084,.018],[-.045,.021],[0,.021],[.045,.021],[.084,.018],[.117,.009],
      [.135,-.019],[.136,-.086],[.116,-.133],[.076,-.218],[.033,-.255],[0,-.261],
      [-.033,-.255],[-.076,-.218],[-.116,-.133],[-.136,-.086],[-.135,-.019]];
    const path=profile.map(([u,v])=>{
      const top=v>0&&abs(u)<.086;
      const lift=top?raised*(1-abs(u)/.095):0;
      const tight=Math.max(0,Math.min(1,(-v-.112)/.117));
      const shift=(offset+u*lean)*(1-tight)+tight*(lean===0?offset*.43:Math.sign(lean)*.023);
      const px=Math.min(1.982,Math.max(-1.982,x+u));
      return V(px,v+lift-abs(shift)*.066,z+shift*sign);
    });
    tube(cord,path,V(0,0,1),r,6,shade,5);
  }

  function anchor(x,z){
    // Bent bands over the timber with an integral upright rope eye.
    const profile=[[-.132,-.102],[-.132,-.019],[-.125,.003],[-.098,.016],
      [.098,.016],[.125,.003],[.132,-.019],[.132,-.102]];
    const path=profile.map(([a,b])=>V(x+a,b,z));
    const cross=[[-.083,-.013],[.083,-.013],[.094,-.005],[.094,.005],[.083,.013],[-.083,.013],[-.094,.005],[-.094,-.005]];
    wrap(iron,8,path.length-1,(i,j,s,t)=>{
      const d=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize();
      const p=path[j].clone().add(V(d.y*cross[i][1],-d.x*cross[i][1],cross[i][0]));
      return [p,C(0x404f62).multiplyScalar(i===0||i===1?1.27:.91),[s,t]];
    });
    const eye=series(20,(_,t)=>V(x+.085*sin(t*tau),.091-.085*cos(t*tau),z));
    tube(iron,eye,V(0,0,1),.025,8,0x5c7181);
    bolt(x-.076,.028,z-.049,.027);
    bolt(x+.076,.028,z+.049,.027);
    for(const side of [-1,1])tie(x,z,side,.015,.118,0,0,0xac773e);
  }
  const colors=[0xb3683f,0xae6639,0xc67c46,0xb96d3d,0xd78a51,0xc07645,0xc88451];
  for(let k=0;k<14;k++){
    const x=pitch*(k-6.5), shade=C(colors[(k*5+Math.floor(rand()*3))%colors.length]);
    const anchorBoard=k===2||k===11;
    const half=anchorBoard?.119:k===0||k===13?.108:range(.111,.12);
    const back=range(.884,.979),front=range(.895,.985), depth=range(.105,.119);
    const tilt=range(-.007,.007),bow=range(-.008,.008);
    const shift=range(-.008,.008),wave=range(0,tau);
    const page=(3*k+Math.floor(rand()*2))%4;
    const profile=[[1,-.085,.7],[1,-.015,.85],[.87,0,1.23],[.5,0,1.02],[0,0,.94],
      [-.5,0,1],[-.87,0,1.17],[-1,-.015,.93],[-1,-.085,.73],[-.865,-.111,.7],[.865,-.111,.69]];
    const cuts=[0,.01,.053,.116,.142,.176,.211,.29,.44,.61,.735,.79,.83,.871,.913,.963,.989,1];
    const splits=series(2,()=>[range(-.64,.64),range(.092,.246),range(-.16,.16)]);
    const corners=[range(-.028,.028),range(-.028,.028)];
    function surface(dx,v,y=0){
      const z=v*(back+front)-back;
      const dz=corners[v<.5?0:1]*dx*pow(2*abs(.5-v),6);
      const px=x+dx*half+shift*z+.003*sin(8*z+wave);
      const py=tilt*z+bow*(1-z*z)+.003*sin(6*z+wave)*dx+y;
      return V(px,py,z+dz);
    }
    function ring(i,j){
      const [a,b,f]=profile[i],v=cuts[j],end=j===0||j===cuts.length-1;
      const dx=a*(end?.864:1);
      const dy=(b*(depth/.111)+depth*.5)*(end?.67:1)-depth*.5;
      const p=surface(dx,v,dy);
      const binding=abs(abs(p.z)-across);
      const ao=1-.34*exp(-140*binding*binding);
      const edge=1+.16*pow(abs(2*v-1),4);
      const c=shade.clone().multiplyScalar(f*ao*edge*(.965+.049*sin(13*v+wave))*(end?.82:1));
      const u=.5+.43*dx+(i===0||i===8?.034:0);
      return [p,c,[(page+u)*.25,.02+.96*(k%2?v:1-v)]];
    }
    wrap(boards,profile.length,cuts.length-1,ring);
    const endBatch=batch(ends);
    for(const s of [0,1]){
      const j=s?cuts.length-1:0,n=profile.length;
      const first=endBatch.p.length/3;
      const cp=surface(.09,s,-depth*.74);
      point(endBatch,cp,shade.clone().multiplyScalar(.57),[.5,.5]);
      for(let level=1;level<=4;level++){
        for(let i=0;i<n;i++){
          const [a,b]=profile[i];
          const p=cp.clone().lerp(ring(i,j)[0],level/4);
          point(endBatch,p,shade.clone().multiplyScalar([0,.42,.74,.51,.82][level]),[a*.5+.5,1+b/depth]);
          const lower=first+(level-1)*n, k1=lower+1+i,k2=lower+1+(i+1)%n;
          if(level===1)endBatch.f.push(...(s?[first,k1,k2]:[first,k2,k1]));
          else if(s)endBatch.f.push(k1-n,k1,k2,k1-n,k2,k2-n);
          else endBatch.f.push(k1-n,k2,k1,k1-n,k2-n,k2);
        }
      }
      const [a,len,d]=splits[s];
      const fissure=[[a-.052,.008],[a-.02,.033],[a+d-.018,.066],[a+d*.55,len],
        [a+d+.017,.068],[a+.036,.037],[a+.04,.008]];
      const o=endBatch.p.length/3;
      for(const [dx,v] of fissure){
        point(endBatch,surface(dx,s?1-v:v,.0025),shade.clone().multiplyScalar(.19),[dx+.5,v]);
      }
      const tris=[0,1,6,1,5,6,1,2,5,2,4,5,2,3,4].map(i=>o+i);
      endBatch.f.push(...(s?tris.reverse():tris));
      const sign=s?1:-1,z=sign*across;
      if(anchorBoard)anchor(x,z);
      else{
        const alt=k%2===0?1:-1;
        const crossed=k%3!==1;
        const root=alt*.052;
        tie(x,z,sign,.018,root+(crossed?0:.022),crossed?.395:0,0,0xd5984f);
        tie(x,z,sign,.017,root-(crossed?0:.022),crossed?-.395:0,crossed?.046:0,0xe9b76c);
        bolt(x,tilt*z+bow*(1-z*z)-.003,sign*(across-alt*.101),.029);
      }
    }
  }
  for(const [m,b] of batches){
    const g=new THREE.BufferGeometry();
    for(const [attr,values,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]]){
      g.setAttribute(attr,new THREE.Float32BufferAttribute(values,n));
    }
    g.setIndex(b.f);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
