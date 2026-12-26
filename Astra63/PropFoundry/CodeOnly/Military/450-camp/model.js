import * as THREE from 'three';

// 꺼진 모닥불 • a collapsed fire of split, partly ashed billets. No live coals.
// Set the foot of the fieldstones at ground level. Outside diameter ~1.25 m.
export const view = [.59,.86,1];
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=vec(0,1,0);
const radial=a=>vec(Math.cos(a),0,Math.sin(a));
const tau=Math.PI*2;
const color=c=>new THREE.Color(c);
const mix=(a,b,k)=>color(a).lerp(color(b),THREE.MathUtils.clamp(k,0,1));

function batch(){
  const p=[],rgb=[],uv=[],f=[];
  function put(v,c,u,t){
    p.push(v.x,v.y,v.z); rgb.push(c.r,c.g,c.b); uv.push(u,t);
    return p.length/3-1;
  }
  function bridge(a,n,closed=true,flip=false){
    for(let i=0;i<(closed?n:n-1);i++){
      const j=(i+1)%n;
      if(flip) f.push(a+i,a+j,a+i+n,a+j,a+j+n,a+i+n);
      else f.push(a+i,a+i+n,a+j,a+j,a+i+n,a+j+n);
    }
  }
  function cap(index,ring,n,reverse=false){
    for(let i=0;i<n;i++) {
      const a=ring+i,b=ring+(i+1)%n;
      if(reverse) f.push(index,b,a); else f.push(index,a,b);
    }
  }
  function bake(target,name,flat,roughness){
    const g=new THREE.BufferGeometry();
    for(const [key,data,s] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,s));
    g.setIndex(f);
    g.computeVertexNormals();
    // Blend the planar and shared normals for a worn, hand-cut silhouette.
    const geo=g.toNonIndexed(), smooth=geo.getAttribute('normal').clone();
    g.dispose(); geo.computeVertexNormals();
    const n=geo.getAttribute('normal'), v=vec(0,0,0);
    for(let i=0;i<n.count;i++) {
      v.fromBufferAttribute(smooth,i).lerp(vec(n.getX(i),n.getY(i),n.getZ(i)),flat).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
    const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true});
    target.add(new THREE.Mesh(geo,material));
  }
  return {put,bridge,cap,bake,f};
}

export function createProp(){
  const fire=new THREE.Group(); fire.name='꺼진 모닥불';
  const stone=batch(), ash=batch(), logs=batch();
  let seed=450593;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rnd()*(b-a);
  const superellipse=x=>Math.sign(x)*Math.abs(x)**.81;
  // Hand-set fieldstones, wider across the ring than toward the fire.
  function rock(theta,dist,width,depth,height,tint){
    const away=radial(theta),center=away.clone().multiplyScalar(dist);
    const across=radial(theta+tau/4+range(-.1,.1));
    const n=10,skew=range(-.17,.14), dip=range(-.13,.13),offset=range(-.15,.15);
    const points=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n+range(-.095,.095),r=range(.88,1.08);
      points.push([superellipse(Math.cos(a))*r,superellipse(Math.sin(a))*r]);
    }
    const layers=[[0,.81],[.19,.976],[.58,1],[.865,.918],[.975,.715]];
    let first,last;
    for(let j=0;j<layers.length;j++){
      const [t,r]=layers[j];
      for(let i=0;i<n;i++){
        const [x,z]=points[i],w=r*range(.954,1.05);
        const y=t===0?0:(t+range(-.06,.06)+t*(x*dip+z*skew));
        const v=center.clone().addScaledVector(away,(x*w+offset*t)*depth)
          .addScaledVector(across,z*w*width).addScaledVector(up,height*y);
        const smoke=THREE.MathUtils.smoothstep(-x*(1.35-.49*t),-.28,.97);
        const c=mix('#4c403a',tint,Math.min(1,t*1.28)).lerp(color('#312930'),smoke*.96);
        c.multiplyScalar(range(.77,1.09)*(1+.13*t*t));
        const id=stone.put(v,c,i/n,t);
        if(i===0)last=id;
      }
      if(j)stone.bridge(last-n,n);else first=last;
    }
    stone.cap(stone.put(center,color('#463e3f'),.5,.5),first,n);
    const top=center.clone().addScaledVector(away,offset*depth).addScaledVector(up,height*1.046);
    stone.cap(stone.put(top,color(tint).multiplyScalar(.995),.5,.5),last,n,true);
  }
  const tones=['#85796b','#737888','#978970','#697075','#838789','#8b7a66',
    '#706d76','#8f8374','#838990','#797374','#998476'];
  const heights=[.176,.143,.137,.177,.193,.153,.164,.187,.154,.184,.205];
  for(let i=0;i<11;i++){
    rock(i*tau/11+.123+range(-.023,.023),range(.491,.526),range(.138,.158),
      range(.091,.126),heights[i],tones[i]);
  }
  // Ash has settled into low ripples between the charcoal fragments.
  function ashLevel(r,a){
    return .049*(1-(r/.471)**2)+.011*Math.sin(a*4+r*17)+.007*Math.sin(a*8-r*19)+.009;
  }
  const seg=30;
  let base,last;
  for(const [r,tone] of [[.454,'#423837'],[.432,'#564a45'],[.38,'#7e7470'],
    [.308,'#948982'],[.254,'#6a605e'],[.195,'#7e7173'],[.132,'#655957'],[.062,'#554b4a']]){
    for(let j=0;j<seg;j++){
      const a=tau*j/seg,u=r+range(-.019,.019),y=r>.45?0:Math.max(.006,ashLevel(u,a)+range(-.01,.012));
      const v=radial(a).multiplyScalar(u).addScaledVector(up,y);
      const c=color(tone).multiplyScalar(range(.68,1.21));
      last=ash.put(v,c,.5+v.x,.5+v.z);
    }
    if(r>.45)base=last-seg+1;
    else ash.bridge(last-2*seg+1,seg);
  }
  ash.cap(ash.put(vec(0,0,0),color('#3a3030'),.5,.5),base,seg);
  ash.cap(ash.put(vec(0,.068,0),color('#716266'),.5,.5),last-seg+1,seg,true);
  function coal(x,y,z,width,height,tint,angle) {
    const n=5;
    let start;
    for(let j=0;j<3;j++){
      for(let i=0;i<n;i++){
        const a=angle+i*tau/n, r=width*range(.83,1.18)*[.79,1,.67][j];
        const v=vec(x+Math.cos(a)*r,Math.max(0,y+height*(j*.72-.6+range(-.17,.17))),z+Math.sin(a)*r*.74);
        const c=color(tint).multiplyScalar(range(.8,1.13)*(.62+.29*j));
        last=ash.put(v,c,i/n,j/2);
      }
      if(j===0)start=last-n+1;else ash.bridge(last-2*n+1,n);
    }
    ash.cap(ash.put(vec(x,Math.max(0,y-height*.8),z),color(tint),.5,.5),start,n);
    ash.cap(ash.put(vec(x,y+height,z),color(tint).multiplyScalar(1.16),.5,.5),last-n+1,n,true);
  }
  for(let i=0;i<103;i++){
    const r=range(.17,.395),a=rnd()*tau,size=range(.011,.042);
    const tone=['#35303a','#463b39','#776d6a','#4b4244','#b8ae9f','#302931'][i%6];
    coal(r*Math.cos(a),Math.max(.015,ashLevel(r,a)),r*Math.sin(a),size,size*range(.53,1.18),tone,a);
  }
  // A log consists of a dark core, irregular checks in the bark, and end
  // grain. The hottest surfaces have turned from black to silvery ash.
  function log(a,b,r0,r1,seedAngle,burn,tipBurn,twig=false) {
    const dir=b.clone().sub(a),axis=dir.clone().normalize();
    const u=axis.clone().cross(up).normalize(),v=u.clone().cross(axis).normalize();
    const n=twig?8:13;
    const uneven=Array.from({length:n},()=>range(.943,1.067));
    const fractures=Array.from({length:n},()=>range(-.41,.23));
    const arc=(i,t)=>{
      const j=(Math.floor(i)+n)%n;
      const h=THREE.MathUtils.lerp(uneven[j],uneven[(j+1)%n],i-Math.floor(i));
      const angle=seedAngle+tau*i/n+.12*Math.sin(t*5+seedAngle)+.13*t+
        .063*Math.sin(13*t+tau*i*3/n);
      return u.clone().multiplyScalar(Math.cos(angle)*h).addScaledVector(v,Math.sin(angle)*h);
    };
    function local(t,i,k) {
      const j=(Math.floor(i)+n)%n;
      const split=THREE.MathUtils.lerp(fractures[j],fractures[(j+1)%n],i-Math.floor(i));
      const r=(r0+(r1-r0)*t)*(1+.034*Math.sin(7*t+seedAngle+i*2.1));
      return a.clone().addScaledVector(dir,t).addScaledVector(arc(i,t),r*k)
        .addScaledVector(axis,r*split*(t**5*tipBurn+.15*(1-t)**5))
        .addScaledVector(v,r*.08*Math.sin(t*Math.PI));
    }
    function thermal(t,i){
      const dir=arc(i,t);
      const spot=.10*Math.sin(i*2+seedAngle)+.05*Math.sin(9*t+i*.7);
      const char=THREE.MathUtils.smoothstep(t+spot,.027,.435);
      const heat=burn+(1-burn)*char;
      const powder=THREE.MathUtils.smoothstep(t+.14*dir.y+spot,.63,1.12);
      const bark=mix('#854026','#292731',heat);
      return bark.lerp(color('#9b9794'),powder*tipBurn*.86);
    }
    let first,end;
    for(let j=0;j<=8;j++) {
      const t=j/8;
      for(let i=0;i<n;i++){
        const c=mix('#502819','#201d25',Math.min(1,burn+t*2.3));
        last=logs.put(local(t,i,.89),c,i/n,t);
      }
      if(j)logs.bridge(last-2*n+1,n);
      else first=last-n+1;
    }
    end=last-n+1;
    for(let i=0;i<n;i++){
      const count=twig?2:5+Math.floor(rnd()*3);
      let low=0;
      const gain=range(.78,1.23);
      for(let j=0;j<count;j++){
        const high=j===count-1?1:(j+range(.73,1.29))/count;
        const tone=thermal((low+high)*.5,i+.5).multiplyScalar(gain*range(.68,1.27));
        const crown=range(.96,1.065);
        const rows=twig?[0,.14,.88,1]:[0,.11,.46,.88,1];
        for(let k=0;k<rows.length;k++) {
          const s=rows[k],t=low+.004+s*(high-low-.008);
          const rim=(k===0||k===rows.length-1);
          for(let l=0;l<4;l++){
            const m=[.02,.175,.84,.98][l],edge=l===0||l===3;
            const h=t+.035*Math.sin(18*t+6*m+i)*Math.sin(Math.PI*t);
            const b=local(h,i+m,edge||rim?.89:crown*(1+.048*Math.sin(31*t+i+l)));
            const c=tone.clone().lerp(thermal(h,i+m),.32);
            c.multiplyScalar((edge||rim?.43:1)*(l===1?1.17:.93));
            last=logs.put(b,c,(i+m)/n,h);
          }
          if(k) logs.bridge(last-7,4,false);
        }
        low=high;
      }
    }
    // Split, elliptical saw cuts: rings are off-centre and interrupted by
    // shrinkage checks. A heavily burnt end leaves just a few pale bands.
    for(let face=0;face<2;face++){
      const r=face?r1:r0,char=face?tipBurn:burn;
      const rings=twig?[.86,.5,.08]:[.854,.795,.732,.58,.534,.397,.335,.19,.125];
      let prev;
      const middle=(face?b:a).clone().addScaledVector(axis,(face?1:-1)*r*.037)
        .addScaledVector(u,r*.09).addScaledVector(v,r*.055);
      for(let j=0;j<rings.length;j++){
        const k=rings[j];
        for(let i=0;i<n;i++){
          const c=mix(j%2?'#a9653c':'#dc9a5e',j%2?'#413a43':'#655e61',char);
          if((i===3||i===n-2) && k>.4)c.multiplyScalar(.65);
          const border=local(face,i,.89);
          const q=border.lerp(middle,1-k/.89).addScaledVector(axis,(face?1:-1)*r*.019);
          const angle=i*tau/n;
          last=logs.put(q,c.multiplyScalar(range(.93,1.03)),.5+.5*k*Math.cos(angle),.5+.5*k*Math.sin(angle));
        }
        if(j===0){
          const next=last-n+1,core=face?end:first;
          for(let i=0;i<n;i++){
            const k=(i+1)%n;
            if(face)logs.f.push(core+i,next+i,core+k,core+k,next+i,next+k);
            else logs.f.push(core+i,core+k,next+i,core+k,next+k,next+i);
          }
        } else logs.bridge(prev,n,true,!face);
        prev=last-n+1;
      }
      logs.cap(logs.put(middle,mix('#915033','#292430',char),.5,.5),prev,n,!!face);
      if(twig) continue;
      for(const [i,k] of [[1,.5],[6,.22],[10,.58]]){
        const c=mix('#5a3022','#28232a',char);
        const edge=local(face,i,.89),left=local(face,i+.29,.89);
        const idx=logs.put(edge.clone().lerp(middle,.045).addScaledVector(axis,(face?1:-1)*r*.026),c,.1,.9);
        logs.put(left.lerp(middle,.04).addScaledVector(axis,(face?1:-1)*r*.026),c,.18,.9);
        logs.put(edge.lerp(middle,1-k).addScaledVector(axis,(face?1:-1)*r*.026),c,.12,.32);
        if(face)logs.f.push(idx,idx+2,idx+1); else logs.f.push(idx,idx+1,idx+2);
      }
    }
  }
  log(vec(.278,.113,.175),vec(-.326,.115,.086),.078,.063,.1,.17,.98);
  log(vec(-.265,.11,-.169),vec(.291,.098,-.121),.067,.056,.4,.31,.95);
  log(vec(-.163,.265,.286),vec(.021,.206,-.298),.074,.061,1.6,.07,1);
  log(vec(.326,.233,.164),vec(-.221,.419,-.095),.073,.06,2.5,.24,.92);
  log(vec(.117,.072,-.315),vec(.156,.214,-.094),.046,.036,1.9,.83,1);
  log(vec(-.249,.302,.18),vec(-.117,.235,.124),.031,.038,.83,.4,.8,true);
  log(vec(-.308,.054,-.134),vec(-.217,.058,.234),.02,.029,.71,.67,1,true);
  log(vec(.16,.055,.316),vec(-.17,.058,.247),.028,.021,2.16,.81,.92,true);
  stone.bake(fire,'Fire ring • smoke-stained granite and slate',.44,.92);
  ash.bake(fire,'Spent charcoal and cold ash',.66,.99);
  logs.bake(fire,'Split campwood • scorched bark, pale ash and end grain',.36,.94);
  return fire;
}
