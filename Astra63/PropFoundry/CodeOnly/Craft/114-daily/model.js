import * as THREE from 'three';

export const view = [.60,.44,1];

// 거친 나무 벤치. Seat 2.06 x .52 m, 49 cm high. Ground pivot between the feet.
const V=(...v)=>new THREE.Vector3(...v);
const sin=Math.sin, cos=Math.cos, tau=Math.PI*2;
function wood(rand,ends=false) {
  const paper=document.createElement('canvas');
  const w=paper.width=ends?256:1024,h=paper.height=ends?256:512;
  const ctx=paper.getContext('2d');
  ctx.fillStyle='#f4ecdf'; ctx.fillRect(0,0,w,h);
  function path(arr,color) {
    ctx.fillStyle=color;ctx.beginPath();
    for (let [x,y] of arr) ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  }
  if (ends) {
    for(let r=10;r<230;r+=12+rand()*9){
      const points=[];
      for(let j=0;j<=100;j++){
        const a=tau*j/100,t=r+sin(a*5+r*.02)*2.8+sin(a*11);
        points.push([124+cos(a)*t*1.15,140+sin(a)*t]);
      }
      ctx.beginPath(); for(let p of points)ctx.lineTo(...p);
      ctx.lineWidth=4;ctx.strokeStyle='#7b421e56';ctx.stroke();
      ctx.lineWidth=1.8;ctx.strokeStyle='#4e260c77';ctx.stroke();
    }
    for(let i=0;i<6;i++){
      const a=rand()*tau;
      ctx.save();ctx.translate(124,140);ctx.rotate(a);
      path([[205,-6],[109,0],[95,-3],[42+rand()*44,-1],[93,-6],[106,-4],[198,-14]],'#45200aa1');
      ctx.restore();
    }
  } else {
    // Draw four distinct sawn faces. Surround the knots with diverted fibres.
    for(let k=0;k<4;k++) {
      ctx.save();ctx.translate(0,k*128);ctx.beginPath();ctx.rect(0,0,w,128);ctx.clip();
      const eyes=[[190+rand()*137,30+rand()*65,1],[535+rand()*195,25+rand()*75,.6+rand()*.5]];
      function wave(x,y) {
        let z=y+2.8*sin(.02*x+y*.033+k*8)+1.8*sin(.042*x+y*.098)+.7*sin(.117*x+.4*y);
        for(let [a,b,u] of eyes) {
          let dy=y-b,dx=x-a;
          z+=u*Math.sign(dy)*14*Math.exp(-Math.pow(dx/(92*u),2)-Math.abs(dy)*.055);
        }
        return z;
      }
      for(let i=0;i<90;i++){
        const arr=[],x0=rand()*1270-290,len=35+rand()*425,y0=rand()*147-11,s=i<19?5+rand()*16:.85+rand()*2.1;
        for(let j=0;j<=45;j++){
          const x=x0+len*j/45,y=wave(x,y0),o=s*sin(Math.PI*j/45)**1.25*(.93+.17*sin(j));
          arr.push([x,y]);arr.unshift([x,y+o]);
        }
        path(arr,i<19?'#93441123':i%4===1?'#fff8dcb3':i%4===2?'#7d390938':'#652b0d5a');
      }
      for(let [a,b,u] of eyes) {
        ctx.save();ctx.translate(a,b);ctx.scale(u,u);ctx.rotate(.025*cos(a));
        for(let [j,c] of [[1,'#71301277'],[.86,'#fff2ce'],[.65,'#743008bc'],[.47,'#c18e61'],[.34,'#4e2210']]){
          ctx.beginPath();ctx.ellipse(0,0,29*j,13*j,0,0,tau);ctx.fillStyle=c;ctx.fill();
        }
        path([[0,2],[36,-3],[112,-3],[32,-5],[0,-2]],'#492009aa');ctx.restore();
      }
      for(let side of [0,1]) {
        ctx.save();ctx.translate(w*side,0);ctx.scale(1-2*side,1);
        for(let i=0;i<3;i++){
          const y=15+rand()*98,len=45+rand()*110;
          path([[-3,y-3],[.34*len,y-1],[.43*len,y-5],[len,y-4],[.45*len,y-3],[.37*len,y+2],[-3,y+5]],'#4a2413c2');
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  let seed=2483;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();root.name='거친 나무 벤치';
  const batches=[];
  function material(name,map,roughness,metalness=0){
    const b={mat:new THREE.MeshStandardMaterial({name,map,roughness,metalness,vertexColors:true}),p:[],uv:[],c:[]};
    batches.push(b);return b;
  }
  const oak=material('Adze-cut oak | flowing grain and split fibres',wood(rand),.79),
    end=material('Split oak end grain',wood(rand,true),.89),
    metal=material('Oil-blackened forged pegs',null,.46,.64);
  function emit(b,a,c,d,e) {
    for(const [p,u,v,color] of e?[a,c,d,a,d,e]:[a,c,d]) {
      b.p.push(p.x,p.y,p.z);b.uv.push(u,v);b.c.push(color.r,color.g,color.b);
    }
  }
  let piece=0;
  const seats=[];
  function timber(from,to,h,d,col,options={}){
    const {up=[0,1,0],bevel=Math.min(h,d)*.142,wild=0,rise=0,variant=piece,foot=false}=options;
    const A=V(...from),D=V(...to).sub(A),len=D.length(),x=D.normalize(),z=V().crossVectors(x,V(...up)).normalize(),y=V().crossVectors(z,x);
    const tint=new THREE.Color(col),phi=(++piece)*6.18+rand()*4;
    // Section ordered clockwise from the lower front corner as seen from the right.
    const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
    const parts=[];
    for(let i=0;i<4;i++){
      const [y0,z0]=corners[i],[y1,z1]=corners[(i+1)%4];
      for(let t of (wild?[0,.23,.48,.67,.84,1]:[0,.5,1])) {
        const py=y0===y1?y0*h/2:(y0*(h/2-bevel))*(1-2*t);
        const pz=z0===z1?z0*d/2:(z0*(d/2-bevel))*(1-2*t);
        parts.push([py,pz,i,t]);
      }
    }
    const steps=wild?[0,bevel/len,.063,.16,.222,.248,.306,.41,.535,.62,.686,.692,.737,.817,.92,.959,1-bevel/len,1]:[0,bevel/len,.19,.46,.78,1-bevel/len,1];
    const rings=steps.map((t,idx)=>{
      const cap=idx===0||idx===steps.length-1;
      const chip=idx===5||idx===11;
      return parts.map(([py,pz,i,s],j)=>{
        let u=py/(h/2),v=pz/(d/2);
        let lift=rise*sin(t*Math.PI)+wild*(.009*sin(7*t+phi)+.006*sin(17*t+phi));
        let Y=py+lift+wild*(.009*sin(11*t+phi+u)*u+.003*(rand()-.5));
        let Z=pz+wild*(.007*sin(9*t+phi+v)+.002*(rand()-.5));
        if(wild&&chip&&u>0&&v>.35){Y-=.012*u;Z-=.009*v}
        if(wild&&idx===7&&u<0&&v>.4){Y+=.013;Z-=.008}
        let X=len*t+wild*(Math.abs(t-.5)*2)**4*(.016*sin(3*u+v+phi+t*4)+.009*v+.015*u);
        if(cap){Y-=bevel*.77*u; Z-=bevel*.77*v;}
        let point=A.clone().addScaledVector(x,X).addScaledVector(y,Y).addScaledVector(z,Z);
        if(foot) point.y=Math.max(0,point.y);
        const value=(.95+.045*sin(t*8+phi)+.025*rand())*(foot?.72+.28*t:1);
        return {point,value,cu:py/h+.5,cv:pz/d+.5};
      });
    });
    if(options.pin)seats.push([rings,parts.length]);
    for(let j=0;j<parts.length;j++) {
      const next=(j+1)%parts.length, [, ,i,t]=parts[j],beveled=t===1;
      const band=(i+variant)%4;
      const factor=beveled?[1.27,1.13,.88,1.04][i]:[1,1.04,.94,.77][i];
      const bark=options.waney===i&&!beveled;
      function vert(k,index,s){
        const {point,value}=rings[k][index];
        const face=s*.94+.03;
        const c=bark?new THREE.Color('#895033').lerp(tint,.08+.13*s+.1*Math.sin(15*steps[k]+5*s)):tint.clone();
        return [point,steps[k],(band+face)*.25,c.multiplyScalar(factor*value*(k===0||k===steps.length-1?.87:1))];
      }
      for(let k=1;k<steps.length;k++) {
        let v0=beveled?.91:t,v1=beveled?.97:parts[next][3];
        emit(oak,vert(k-1,j,v0),vert(k,j,v0),vert(k,next,v1),vert(k-1,next,v1));
      }
    }
    for(let s of [0,1]){
      const ring=rings[s*(steps.length-1)],center=ring.reduce((sum,a)=>sum.add(a.point),V()).multiplyScalar(1/ring.length);
      const color=tint.clone().multiplyScalar(1.02);
      const edge=p=>[p.point,p.cu,p.cv,color];
      for(let j=0;j<parts.length;j++)emit(end,[center,.5,.5,color],edge(ring[(j+s)%parts.length]),edge(ring[(j+1-s)%parts.length]));
    }
  }
  function peg(o,n,r,index) {
    let Z=V(...n).normalize(),X=V().crossVectors(V(1,0,0),Z).normalize(),Y=V().crossVectors(Z,X);
    // Project each spike onto its local uneven board so even recessed knots sit flush.
    if(index!==undefined){
      const [rings,count]=seats[index],ray=new THREE.Ray(V(...o).addScaledVector(Z,.12),Z.clone().negate());
      const hit=V();let dist=.35;
      for(let k=1;k<rings.length;k++)for(let j=0;j<count;j++){
        const l=(j+1)%count,a=rings[k-1][j].point,b=rings[k][j].point,c=rings[k][l].point,d=rings[k-1][l].point;
        if(ray.intersectTriangle(a,b,c,false,hit)||ray.intersectTriangle(a,c,d,false,hit)){
          const t=ray.origin.distanceTo(hit);
          if(t<dist){o=hit.toArray();dist=t;}
        }
      }
    }
    let phase=rand()*.82,prev;
    for(let [rad,h,color] of [[1.07,-.75,0x432f24],[1.15,.05,0x392b29],[.94,.13,0x525254],[.86,.32,0x333942],[.63,.54,0x808793]]) {
      const ring=Array.from({length:9},(_,j)=>{
        let a=tau*j/9+phase;
        return [V(...o).addScaledVector(X,cos(a)*r*rad).addScaledVector(Y,sin(a)*r*rad).addScaledVector(Z,r*h),.5+.5*cos(a),.5+.5*sin(a),new THREE.Color(color)];
      });
      if(prev)for(let i=0;i<9;i++)emit(metal,prev[i],prev[(i+1)%9],ring[(i+1)%9],ring[i]);
      prev=ring;
    }
    for(let j=1;j<8;j++)emit(metal,prev[0],prev[j],prev[j+1]);
  }
  const post={up:[-1,0,0],foot:true};
  for(let s of [-1,1]) {
    const x=s*.718;
    timber([x+s*.054,0,.218],[x,.409,.139],.145,.135,'#9d6039',post);
    timber([x+s*.028,0,-.159],[x-s*.024,1.015,-.355],.121,.127,'#925632',post);
    timber([x,.338,.263],[x,.338,-.292],.117,.162,'#ae7242',{bevel:.015});
    timber([x+s*.028,.185,.195],[x+s*.028,.185,-.216],.092,.11,'#865132');
    timber([x-s*.255,.214,-.007],[x,.362,-.007],.082,.079,'#955731',{bevel:.011});
    peg([x,.338,.267],[0,0,1],.016);
    peg([x+s*.03,.182,.25],[0,0,1],.014);
  }
  timber([-.868,.197,-.005],[.868,.197,-.005],.117,.094,'#a56337',{rise:-.006});
  for(let s of [-1,1])timber([s*.823,.11,-.005],[s*.833,.273,-.005],.03,.051,'#d5914b',{up:[-1,0,0]});
  timber([-1.035,.446,.141],[1.028,.446,.141],.106,.256,'#c28349',{wild:.78,bevel:.014,rise:-.005,variant:1,pin:true,waney:0});
  timber([-1.005,.445,-.117],[1.012,.445,-.117],.102,.235,'#c48a4c',{wild:.69,bevel:.013,rise:-.005,variant:2,pin:true,waney:2});
  timber([-.996,.816,-.22],[.984,.826,-.22],.276,.096,'#c68342',{wild:1.25,bevel:.016,rise:-.017,up:[0,1,-.193],variant:0,pin:true,waney:1});
  for(let s of [-1,1]){
    for(let y of [.744,.89]) peg([s*.698,y,-.17-(y-.816)*.193],[0,.193,1],.021,2);
    for(let z of [.152,-.09])peg([s*.716,.5,z],[0,1,0],.015,z>0?0:1);
  }
  for(let {mat,p,c,uv} of batches){
    let geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const obj=new THREE.Mesh(geo,mat);obj.name=mat.name;root.add(obj);
  }
  return root;
}
