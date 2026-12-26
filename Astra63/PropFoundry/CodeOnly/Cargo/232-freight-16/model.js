import * as THREE from 'three';

export const view=[.51,.32,1.1];

export function createProp(){
  const sack=new THREE.Group();
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const clamp=x=>Math.min(1,Math.max(0,x)),sq=x=>x*x, G=x=>Math.exp(-x*x);
  let seed=232;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function fabric(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),w=c.width=1536,h=c.height=1024;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#c7955b';ctx.fillRect(0,0,w,h);
    // Paired woven tracer stripes on each panel.
    for(const mid of [384,1152]){
      for(const side of [-1,1]){
        const stripe=(x,t,color)=>{ctx.fillStyle=color;ctx.fillRect(mid+side*x,0,side*t,h)};
        stripe(86,6,'#894735');stripe(101,23,'#90402c');stripe(128,4,'#a44932');
        stripe(137,5,'#f0c688');stripe(149,5,'#4c5645');
        stripe(3,8,'#81512e');
      }
    }
    // A miller's wheat ear, block printed directly on the cloth before sewing.
    ctx.save();ctx.translate(w/2,h*.565);ctx.scale(1,1.08);
    ctx.fillStyle=ctx.strokeStyle='#344f42';
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-3,131);ctx.quadraticCurveTo(-12,71,2,-105);
    ctx.lineWidth=9;ctx.stroke();
    for(let s of [-1,1]){
      ctx.save();ctx.scale(s,1);
      for(let i=0;i<5;i++){
        ctx.save();ctx.translate(-s*3,43-31*i+(s===1?-9:0));
        ctx.beginPath();ctx.moveTo(3,0);ctx.bezierCurveTo(28,0,39,-24,42,-44);
        ctx.bezierCurveTo(22,-39,2,-26,3,0);ctx.fill();
        ctx.beginPath();ctx.moveTo(37,-34);ctx.lineTo(49,-62);ctx.lineWidth=3.5;ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();ctx.moveTo(-5,116);ctx.quadraticCurveTo(18,58,92,19);
      ctx.quadraticCurveTo(76,69,-5,116);ctx.fill();ctx.restore();
    }
    ctx.beginPath();ctx.moveTo(2,-82);ctx.quadraticCurveTo(-26,-111,4,-158);
    ctx.quadraticCurveTo(26,-115,2,-82);ctx.fill();ctx.restore();
    const im=ctx.getImageData(0,0,w,h),data=im.data;
    const warp=Array.from({length:w},()=>rnd()-.5),weft=Array.from({length:h},()=>rnd()-.5);
    for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4){
      const ix=x>>2,iy=y>>2,over=(ix+iy)%2;
      const A=x%4,B=y%4;
      const grain=(over?A:B),cross=(over?B:A);
      const dent=(grain===0?-23:grain===2?14:5)+(cross===0?-8:4);
      const stray=(rnd()-.5)*24+warp[ix]*18+weft[iy]*20;
      const stain=3*sin(.022*x+.033*y)+4*sin(.006*x-.024*y)+6*cos(x*.035+2*cos(y*.032));
      const fade=(data[j]<180&&rnd()<.15)? .56:0;
      for(let a=0;a<3;a++)data[j+a]=data[j+a]*(1-fade)+[199,149,91][a]*fade+(dent+stray+stain)*[1,.9,.7][a];
    }
    ctx.putImageData(im,0,0);
    ctx.lineWidth=1;
    for(let k=0;k<9500;k++){
      const x=rnd()*w,y=rnd()*h;
      ctx.strokeStyle=k%2?'#ffdf9b44':'#56341633';ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+1+rnd()*7,y-3+rnd()*9);ctx.stroke();
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
  }
  const map=fabric();
  function material(name,color,extra={}){return new THREE.MeshStandardMaterial({name,color,roughness:.96,...extra})}
  const jute=material('Hessian with madder tracers and wheat print',map?0xffffff:0xc7955b,{map,vertexColors:true,side:THREE.DoubleSide});
  const seam=material('Felled burlap seam',0xa76d38),thread=material('Waxed flax stitching',0xf0ca83);
  const hemp=[material('Spun hemp cord',0xcc934e),material('Hemp twist in shadow',0x945c2a),material('Pale hemp strand',0xe6b877)];
  function add(g,m){const mesh=new THREE.Mesh(g,m);sack.add(mesh);return mesh}
  // Width, depth and the displacement of the bag's centre of pressure.
  const profile=[
    [0,.001,.001],[0,.145,.103],[0,.208,.154],[.009,.253,.185],[.028,.269,.193],
    [.061,.273,.196],[.105,.26,.191],[.166,.267,.203],[.244,.275,.209],
    [.33,.272,.204],[.41,.261,.202],[.487,.247,.191],[.544,.229,.182],[.585,.196,.162],
    [.623,.156,.138],[.65,.12,.111],[.68,.081,.081],[.694,.065,.065],
    [.704,.059,.059],[.721,.057,.057],[.737,.061,.061],[.748,.072,.072],
    [.77,.092,.082],[.798,.115,.093],[.823,.127,.102],[.832,.126,.104],
    [.836,.122,.101],[.831,.117,.095],[.818,.114,.093],[.79,.099,.076],
    [.756,.074,.066],[.74,.055,.05],[.733,.001,.001]
  ];
  function row(t){
    let j=Math.min(Math.floor(t),profile.length-2),f=t-j;
    return profile[j].map((v,k)=>{
      const a=profile[Math.max(j-1,0)][k],b=profile[j+1][k],c=profile[Math.min(j+2,profile.length-1)][k];
      return v+.5*f*(b-a+f*(2*a-5*v+4*b-c+f*(3*(v-b)+c-a)));
    });
  }
  function point(a,t){
    let [y,w,d]=row(t);
    const base=clamp((t-1)/3),top=clamp((y-.73)/.102),neck=G((y-.716)/.03);
    const body=base*(1-clamp((y-.53)/.17)),s=sin(a),c=cos(a);
    const root=.68+clamp(y/.35)*.3;
    const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),1-(1-root)*body);
    const left=sq(s),k=a+.3*sin(y*7+a);
    const finger=(1-neck*.86)*clamp((y-.49)/.175);
    const fold=sin(10*k+1.5*y)+.53*sin(17*a-3*y)+.43*cos(6*a+5*y);
    const ridge=(b,u)=>G((y-b)/u)-.52*G((y-b+1.65*u)/(u*1.5));
    let disp=body*(
      .007*cos(3*a+9*y)+.004*sin(7*a-13*y)+.0025*sin(9*a+22*y)
      -.017*ridge(.069+.029*cos(3*a)-.016*sin(8*a),.014)*(.32+.68*left)
      -.013*ridge(.12+.037*sin(3*a+.75)+.022*s,.019)*(.5+.5*left)
      -.009*ridge(.314-.07*sin(a-.32)+.043*cos(4*a),.021)*left
      -.013*ridge(.5+.053*sin(3*a+.4),.014)*(.18+.82*left)
      -.016*G((.6-y)/.094)*Math.pow(.5+.5*sin(9*a-10*y+cos(a*2)),4));
    disp+=finger*(.009+top*.014)*fold+.023*G((y-.032)/.037)*base*Math.pow(left,6);
    const x0=-.013*sin(y*6)+.027*clamp((y-.44)/.25),z0=.006*sin(7*y);
    const x=x0+(w+disp)*curve(s)+top*.017;
    const z=z0+(d+.93*disp)*curve(c);
    let h=Math.max(0,y+base*(.004*cos(3*a-y*9)*body+.006*sin(a+y*7)*body)
      +top*(.021*sin(3*a+1)+.013*sin(6*a)+.021*s));
    if(t<=2)h=0;
    const light=.95+.055*cos(3*a+17*y)+.045*sin(5*a-3*y)-.23*G(y/.065)
      -.24*G((y-.719)/.025)+.11*fold*finger+.06*clamp(disp/.02);
    return [V(x,h,z),light*(1-.89*clamp((t-26.4)/4.7)),y];
  }
  const n=96,m=76,verts=[],uv=[],colors=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const t=(profile.length-1)*j/m,u=i/n,a=(u-.5)*tau;
    const [p,val,h]=point(a,t);
    verts.push(...p.toArray());uv.push(u,.043+h*1.074);colors.push(val,val,val);
    const k=i+j*(n+1);
    if(i<n&&j<m)idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1);
  }
  const geo=new THREE.BufferGeometry();
  for(let [s,l,q] of [['position',verts,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(s,new THREE.Float32BufferAttribute(l,q));
  geo.setIndex(idx);geo.computeVertexNormals();add(geo,jute);
  function cable(ps,r,mat,steps=ps.length-1,sides=6){
    const spline=new THREE.CatmullRomCurve3(ps);
    add(new THREE.TubeGeometry(spline,steps,r,sides,false),mat);
  }
  // Corded side seams and hand stitching.
  for(const s of [-1,1]){
    const position=t=>point(s*Math.PI/2,t)[0];
    const ps=Array.from({length:45},(_,j)=>position(2+j*15/44));
    cable(ps,.0045,seam,60);
    for(let j=0;j<28;j++){
      const t=4+j*.44,p=position(t),q=position(t+.22);
      const a=p.clone().add(V(.003*s,0,.006)),b=q.clone().add(V(.003*s,0,-.006));
      cable([a,p.clone().lerp(q,.5).add(V(.006*s,0,0)),b],.00175,thread,3,4);
    }
  }
  const hem=Array.from({length:101},(_,i)=>point(tau*i/100,25.8)[0]);
  cable(hem,.0023,thread,110);
  // Each strand follows the same centreline, twisted in the normal plane.
  function braid(points,turns,steps,r=.0047){
    const path=new THREE.CatmullRomCurve3(points),frame=path.computeFrenetFrames(steps,false);
    for(let j=0;j<3;j++){
      const ps=[];
      for(let k=0;k<=steps;k++){
        const u=k/steps,a=(j/3+u*turns)*tau;
        ps.push(path.getPointAt(u).addScaledVector(frame.normals[k],cos(a)*r*.88).addScaledVector(frame.binormals[k],sin(a)*r*.88));
      }
      cable(ps,r,hemp[j],steps,5);
    }
  }
  const wrap=Array.from({length:61},(_,j)=>{
    const a=j/60*tau*2.2-.5;
    return V(.04+.065*sin(a),.699+.035*j/60+.002*cos(2*a),-.005+.065*cos(a));
  });
  braid(wrap,22,157);
  const knot=V(.068,.718,.061);
  const local=arr=>arr.map(p=>V(...p).add(knot));
  braid(local([[-.039,-.019,-.009],[-.021,-.011,.009],[.001,.011,.019],[.018,.014,.001],[.016,0,-.012],
    [.003,-.016,.003],[-.012,-.016,.015],[-.024,.005,.012],[-.013,.019,0],[.008,.014,-.005],
    [.018,-.007,.011],[.013,-.038,.038],[.025,-.068,.069],[.041,-.107,.081]]),10,84);
  braid(local([[.022,.013,-.014],[.008,.019,.01],[-.009,.007,.025],[-.017,-.023,.027],
    [-.038,-.053,.048],[-.055,-.084,.079],[-.057,-.119,.099],[-.067,-.14,.11]]),6,52);
  for(const p of local([[.041,-.107,.081],[-.067,-.14,.11]])){
    for(let j=0;j<8;j++){
      const a=j*tau/8;
      cable([p,p.clone().add(V(.004*cos(a),-.009,.004*sin(a))),p.clone().add(V(.011*cos(a),-.016-rnd()*.012,.01*sin(a)+.004))],.0017,hemp[j%3],3,4);
    }
  }
  return sack;
}
