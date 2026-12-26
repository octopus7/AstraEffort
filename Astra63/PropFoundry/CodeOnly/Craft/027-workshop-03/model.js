import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Petrol pressure torch. Millimetres in the workshop drawings.
export const view = [-.57,.34,1];
export function createProp(){
  const out = new THREE.Group();
  out.name = 'Brass pressure blowlamp';
  const V=(...a)=>new THREE.Vector3(...a), Y=V(0,1,0);
  const tau=2*Math.PI, {sin,cos}=Math;
  const bins = new Map();
  function metal(name,color,metalness=.77,roughness=.34,opts={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opts});
  }
  // Fine turning marks, tarnish pooled along the solder and open-grained oiled wood.
  function finish(wood){
    if(typeof document==='undefined')return null;
    let state=3491;
    const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
    const c=document.createElement('canvas');
    c.width=768;c.height=512;
    const ctx=c.getContext('2d');
    ctx.fillStyle=wood?'#be7652':'#edd394';ctx.fillRect(0,0,768,512);
    if(wood){
      for(let i=0;i<620;i++){
        const x=rand()*768, y=-210+rand()*530;
        ctx.beginPath();ctx.lineWidth=rand()*3+.15;
        ctx.strokeStyle=rand()<.6?'rgba(84,20,9,.23)':'rgba(255,198,123,.19)';
        ctx.moveTo(x,y);ctx.bezierCurveTo(x+16,y+90,x-26,y+200,x+rand()*45-25,y+400*rand()+230);
        ctx.stroke();
      }
    }else{
      for(let i=0;i<2050;i++){
        const x=rand()*768,y=rand()*512,r=rand()*rand()*31+1;
        const wash=ctx.createRadialGradient(x,y,0,x,y,r);
        wash.addColorStop(0,rand()>.6?'rgba(255,248,195,.23)':'rgba(97,54,24,.11)');
        wash.addColorStop(1,'rgba(187,118,52,0)');
        ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      for (let i=0;i<4000;i++){
        ctx.fillStyle=rand()<.42?'rgba(255,235,145,.25)':'rgba(99,60,18,.12)';
        ctx.fillRect(rand()*768,rand()*512,rand()*95,rand()*.66);
      }
      for (let i=0;i<2900;i++){
        const y=[65,386,423,478][i%4]+(rand()-.5)*rand()*28;
        ctx.fillStyle=rand()<.68?'rgba(69,58,33,.23)':'rgba(53,123,105,.33)';
        ctx.fillRect(rand()*768,y,rand()*4,rand()*3);
      }
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=THREE.RepeatWrapping; tex.anisotropy=4;
    return tex;
  }
  const tank=metal('Turned yellow brass with tarnish',0xe9b868,.73,.38,{map:finish(false)});
  const brass=metal('Drawn brass',0xd89841),gold=metal('Polished lip brass',0xffcf79,.8,.26);
  const bronze=metal('Oxidised brass joint',0x98602b),umber=metal('Solder shadow',0x583a26,.58,.45);
  const steel=metal('Blued steel flame tube',0x485564,.76,.37),edge=metal('Heat coloured steel',0x98867a,.81,.32);
  const coal=metal('Blackened burner interior',0x292528,.48,.59),copper=metal('Annealed copper',0xc4673d,.72,.36);
  const walnut=metal('Shellac on turned beech',0xbf7148,.08,.35,{map:finish(true)});
  const wheel=metal('Burgundy hard rubber',0x842d21,.11,.35);
  function put(g,m,p=[0,0,0],d=[0,1,0]){
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,V(...d).normalize()));
    g.translate(...p);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,p,profile,n=32,d=[0,1,0],fit=false){
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    if(fit){
      g.rotateY(Math.PI);
      const pos=g.attributes.position,uv=g.attributes.uv;
      const low=profile[0][1],h=profile[profile.length-1][1]-low;
      for(let i=0;i<pos.count;i++)uv.setY(i,(pos.getY(i)-low)/h);
    }
    if(n<10){const f=g.toNonIndexed();f.computeVertexNormals();put(f,m,p,d);}
    else put(g,m,p,d);
  }
  function disk(m,p,r,y,h,b=.5,n=28,d){
    turn(m,p,[[0,y],[r-b,y],[r,y+b],[r,y+h-b],[r-b,y+h],[0,y+h]],n,d);
  }
  function flute(m,p,r,y,h,n,depth,d){
    const g=new THREE.LatheGeometry([[r-depth-.3,y],[r-depth,y],[r,y+.65],[r,y+h-.65],[r-depth,y+h],[r-depth-.3,y+h]].map(a=>new THREE.Vector2(...a)),n*2);
    const a=g.attributes.position;
    for(let i=6;i<a.count;i+=12)for(let j=i+2;j<i+4;j++){
      a.setXYZ(j,a.getX(j)*(1-depth/r),a.getY(j),a.getZ(j)*(1-depth/r));
    }
    const f=g.toNonIndexed();f.computeVertexNormals();put(f,m,p,d);
  }
  function pipe(m,r,points,n=16,k=8){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>V(...a))),n,r,k,false),m);
  }
  const O=[0,0,0];
  turn(tank,O,[[0,4],[44,4],[50,3],[55,4],[56,7],[55,12],[54,14],[54,84],[54.5,88],[54,92],[52,96],[48,100],[41,104],[31,107],[17,109],[0,109]],64,undefined,true);
  turn(bronze,O,[[48,4],[49,1],[50,0],[56,0],[58,.8],[58.5,2],[58,6],[57,8],[54,9]],56);
  turn(gold,O,[[56,4],[58.3,4.5],[58.6,5.7],[58,7],[56,8],[55,8]],56);
  for (const y of [12,85]){
    turn(umber,O,[[53.3,y-1],[54.7,y-1],[54.8,y+3],[53,y+3]],56);
    turn(brass,O,[[54,y-.8],[55.5,y-.6],[56.1,y],[56.2,y+1.6],[55.4,y+2.4],[54,y+2.6]],56);
  }
  for(const y of [17.2,19.1,79,81]){
    turn(bronze,O,[[53.9,y-.35],[54.18,y],[53.9,y+.4]],56);
  }

  // Two formed strap brackets terminate in ferrules on the wooden side grip.
  for(const top of [false,true]){
    const points=[[50,36],[57,36],[58,35],[58,25],[59,23],[65,20],[87,20],[87,16],[65,16],[61,17],[56,20],[54,22],[52,24],[50,24]];
    const strap=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,top?118-y:y)));
    put(new THREE.ExtrudeGeometry(strap,{depth:12,bevelThickness:.8,bevelSize:.8,bevelSegments:2}),brass,[0,0,-6]);
    const base=[54,top?88:30,0];
    disk(bronze,base,10,-3,5,1,24,[1,0,0]);
    for(const side of [-1,1])disk(gold,[55,top?88:30,side*5.9],2.15,-1,4.5,.6,12,[1,0,0]);
  }
  const H=[89,0,0];
  turn(walnut,H,[[0,21],[8,21],[10,25],[10.3,28],[12,31],[12.5,34],[11,38],[10.5,44],[11,53],[12.3,66],[12.7,78],[13.3,83],[12.3,87],[10.2,90],[9.8,96],[0,96]],32,undefined,true);
  for(const [y,r] of [[21,10.8],[90,10.8]]){
    disk(brass,H,r,y,7,1);disk(gold,H,r+.35,y+2.6,1,.28);
  }
  for(const [y,r] of [[32,12.45],[35,12.2],[81,13.14],[84,13.1]])disk(umber,H,r,y,.8,.21);
  for(const y of [15,97])disk(brass,H,9,y,6,1.2);
  for(const y of [12,102])disk(bronze,H,5.4,y,4,.45,6);

  // Pump shaft and filler are raked outwards on opposite sides of the dome.
  const pump=[-28,99,22], pd=[-.31,.93,.22];
  disk(umber,pump,13,0,4,1,28,pd);
  disk(brass,pump,12.4,2,7,1.1,28,pd);
  disk(bronze,pump,11,8,5,.5,6,pd);
  flute(gold,pump,11.3,12,5,27,.7,pd);
  turn(brass,pump,[[0,13],[9.7,13],[9.7,18],[8.8,19],[5,19],[5,21],[4,22],[0,22]],24,pd);
  disk(edge,pump,2.8,20,15,.4,16,pd);
  turn(gold,pump,[[0,31],[4,31],[5,33],[10,34.6],[11,35.8],[11,38],[10,39],[7,39],[6,38],[0,38]],32,pd);
  const filler=[24,98,27],fd=[.24,.92,.31];
  disk(bronze,filler,12,0,6,1,28,fd);
  disk(umber,filler,11,5,3,.35,24,fd);
  disk(brass,filler,11,7,8,1,28,fd);
  flute(gold,filler,12,8,6,25,.6,fd);
  disk(bronze,filler,6,14,3,.4,6,fd);
  disk(brass,filler,3.4,16,4,.4,16,fd);
  disk(gold,filler,6,19,3,.65,18,fd);

  // Spirit priming saucer below the vaporiser.
  const S=[-5,0,-5];
  disk(bronze,S,18,107,5,1.1);
  disk(gold,S,16,111,4,.6,6);
  disk(brass,S,10,112,28,.7);
  const pan=[-16,0,-5];
  turn(copper,pan,[[0,119],[23,119],[27,120],[29,122],[31,130],[31.5,131],[30,132],[29,131],[27,124],[23,122],[0,122]],40);
  turn(umber,pan,[[28,127],[29,130],[28.8,130.6],[26.9,125],[24,123],[0,123]],36);
  turn(edge,pan,[[29.5,130],[31.5,129.8],[32,130.5],[31.8,131.7],[30.5,132.5],[29,132]],36);
  disk(bronze,S,12,127,7,.8,6);
  turn(brass,S,[[0,132],[10,132],[10,137],[8.4,139],[8.4,147],[10,149],[10,161],[0,161]]);
  disk(bronze,S,11,142,3,.5);
  const B=[0,163,-5],left=[-1,0,0],right=[1,0,0];
  turn(brass,B,[[0,-45],[5,-45],[6,-43],[6,-33],[10,-31],[10,-27],[12,-26],[12,8],[11,10],[7,11],[7,20],[0,20]],32,right);
  disk(bronze,B,13.8,-25,8,.85,6,right);
  disk(gold,B,12.9,-15,3,.6,28,right);
  disk(bronze,B,9.4,14,8,.6,6,right);
  disk(edge,B,4,20,17,.4,16,right);
  disk(brass,B,8.5,30,6,.75,22,right);
  turn(wheel,B,[[0,32],[10,32],[13,31],[15,32],[15,41],[13,42],[9,40],[7,39],[0,39]],36,right);
  flute(wheel,B,16.6,31.8,9,20,1.65,right);
  disk(brass,B,6,38,3,.45,18,right);
  disk(gold,B,4,40,3,.4,6,right);

  // Punch rounded air inlets out of flat stock, then roll it into a hollow tube.
  const R=18, width=tau*R/8, sh=new THREE.Shape();
  sh.moveTo(33,0);
  for(let i=0;i<=6;i++)sh.lineTo(109,width*i/6);
  for(let i=6;i>=0;i--)sh.lineTo(33,width*i/6);
  sh.closePath();
  for(const [a,b,r] of [[42,56,4.1],[71,85,3.3],[96,96,2.4]]){
    const v=width*.5,hole=new THREE.Path();
    hole.absarc(a,v,r,Math.PI*.5,Math.PI*1.5,false);
    hole.absarc(b,v,r,Math.PI*1.5,Math.PI*2.5,false);hole.closePath();sh.holes.push(hole);
  }
  const shell=new THREE.ExtrudeGeometry(sh,{bevelEnabled:false,depth:1.65,curveSegments:4});
  const a=shell.attributes.position,ns=shell.attributes.normal;
  for(let i=0;i<a.count;i++){
    const u=a.getX(i),t=a.getY(i)/R,r=R+a.getZ(i);
    a.setXYZ(i,-u,r*cos(t),r*sin(t));
    const ny=ns.getY(i),nz=ns.getZ(i);
    ns.setXYZ(i,-ns.getX(i),nz*cos(t)-ny*sin(t),nz*sin(t)+ny*cos(t));
  }
  for(let i=0;i<8;i++)put(shell.clone().rotateX(tau*i/8),steel,B);
  turn(bronze,B,[[9,26],[13,26],[17,28],[20,32],[20.5,34],[20.5,36],[19.7,37],[18,37],[17,33],[12,30],[8,30],[8,26]],36,left);
  turn(coal,B,[[0,60],[15.3,60],[16.1,63],[16.1,107],[14.7,108],[14.5,76],[0,75]],36,left);
  turn(edge,B,[[17.6,103],[19.8,103],[20.5,104],[20.5,111],[19.8,112],[17.3,112],[16.9,111],[17.4,107],[17.6,103]],40,left);
  for(const t of [63,103])turn(bronze,B,[[19,t],[20.3,t],[20.7,t+.7],[20.7,t+2],[19.2,t+2.7]],36,left);
  turn(bronze,B,[[0,75],[7,75],[6,81],[4,82],[3,81],[0,81]],22,left);
  // Exposed copper return bends feeding the jet.
  for(const s of [-1,1]){
    pipe(copper,3.05,[[-4,141,-5],[-16,142,-5+9*s],[-24,151,-5+18*s],[-33,163,-5+22*s],[-35,174,-5+18*s],[-29,181,-5+11*s],[-19,180,-5+7*s],[-12,172,-5+5*s]],25,10);
  }
  pipe(edge,2.3,[[-12,172,-6],[-11,188,-6],[-16,195,-6],[-26,197,-6],[-34,194,-6],[-34,188,-6]],22);
  disk(bronze,[-12,171,-6],5.4,0,8,.6,6);

  // Both vertices of a lathed quad meet on the spindle at a cap.
  // Drop the collapsed half before the finished mesh is exported.
  function cleanCaps(g){
    const p=g.attributes.position,a=V(),b=V(),c=V(),faces=[];
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
      if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14)faces.push(i,i+1,i+2);
    }
    g.setIndex(faces);return g.toNonIndexed();
  }
  for(const [m,parts] of bins){
    const g=cleanCaps(mergeGeometries(parts));g.scale(.001,.001,.001);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;out.add(mesh);
  }
  return out;
}
