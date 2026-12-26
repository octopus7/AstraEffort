import * as THREE from 'three';

// 마을 음수대. Ground-centred, with the drinking lip at 0.89 m.
export const view=[.535,.415,1];

export function createProp(){
  const out=new THREE.Group();
  out.name='마을 음수대';
  const {sin,cos,abs,min,max,PI,sqrt}=Math;
  const tau=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const circle=(n,f)=>range(n,i=>f(i*tau/n,i));
  let seed=31073;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const batches=[];
  function mat(name,color,metalness,roughness,emissive=0){
    const material=new THREE.MeshStandardMaterial({
      name,color,metalness,roughness,emissive,vertexColors:true,side:THREE.DoubleSide
    });
    const part={material,p:[],n:[],c:[],uv:[]};batches.push(part);return part;
  }
  const rock=mat('Honey limestone and cool lime mortar',0xffffff,.01,.79);
  // Soft, directional mineral deposits, with sparse paired pores and pale
  // flecks. Planar projection is shared across the cuts in the limestone.
  function limestone(){
    const canvas=document.createElement('canvas'),N=256;
    canvas.width=canvas.height=N;
    const ctx=canvas.getContext('2d');
    const ink=ctx.createImageData(N,N);
    let k=74008;
    const random=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296);
    const octave=n=>{
      const grid=range(n*n,random);
      return (x,y)=>{
        x*=n; y*=n;
        const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
        const a=u*u*(3-2*u), b=v*v*(3-2*v);
        const f=(dx,dy)=>grid[(i+dx)%n+(j+dy)%n*n];
        return ((1-a)*f(0,0)+a*f(1,0))*(1-b)+((1-a)*f(0,1)+a*f(1,1))*b-.5;
      };
    };
    const big=octave(4),mid=octave(11),small=octave(28),grain=octave(71);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const x=i/N,y=j/N,idx=(j*N+i)*4;
      const cloud=big(x,y),k=231+21*cloud+22*mid(x,y)+13*small(x,y)+7*grain(x,y);
      ink.data[idx]=k+cloud*6;
      ink.data[idx+1]=k+2;
      ink.data[idx+2]=k-cloud*11;
      ink.data[idx+3]=255;
    }
    ctx.putImageData(ink,0,0);
    for(let i=0;i<97;i++){
      const x=random()*N,y=random()*N,r=.45+random()*1.49;
      for(const s of [1,0]){
        ctx.fillStyle=s?'rgba(255,248,227,.64)':'rgba(105,86,65,.23)';
        ctx.beginPath();
        ctx.ellipse(x,y+r*.69*s,r*(.86+random()),r*.65,random()*.34-.17,0,tau);
        ctx.fill();
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.name='Cloudy limestone inclusions';
    return map;
  }
  rock.material.map=limestone();
  const glaze=mat('Celadon and peacock glazed earthenware',0xffffff,.09,.295);
  const brass=mat('Handled brass with darkened recesses',0xda9146,.67,.265);
  const bronze=mat('Aged bronze',0x674231,.62,.36);
  const tin=mat('Hammered pewter cup',0xacc1c8,.68,.315);
  const water=mat('Blue green spring water',0xffffff,.19,.18,0x021014);
  const foam=mat('Bright meniscus and splashes',0xb4f7ef,.05,.19,0x163e48);
  const buff=C(0xbca47f), cream=C(0xd2b995), cool=C(0x938a76), moss=C(0x677052);
  const mortar=C(0x625d58),sea=C(0x237e83),mint=C(0x42938d);
  function emit(m,p,n,c,u,v){
    m.p.push(p.x,p.y,p.z);m.n.push(n.x,n.y,n.z);
    if(typeof c==='number')m.c.push(c,c,c);else m.c.push(c.r,c.g,c.b);
    if(m===rock)m.uv.push(p.x*1.06+p.z*.64,p.y*.976-p.z*.58);
    else m.uv.push(u,v);
  }
  function band(m,rows,tone=1,closed=true){
    const N=rows[0].length,M=rows.length,L=closed?N:N-1;
    const grid=rows.map((row,j)=>row.map((p,i)=>{
      const u=(i===N-1&&!closed?p:row[(i+1)%N]).clone()
        .sub(!i&&!closed?p:row[(i+N-1)%N]);
      const v=rows[min(j+1,M-1)][i].clone().sub(rows[max(j-1,0)][i]);
      return [p,u.cross(v).normalize(),typeof tone==='function'?tone(i,j,p):tone];
    }));
    const put=(i,j)=>emit(m,...grid[j][i%N],i/L,j/(M-1));
    for(let j=0;j<M-1;j++)for(let i=0;i<L;i++){
      put(i,j);put(i+1,j);put(i,j+1);put(i+1,j);put(i+1,j+1);put(i,j+1);
    }
  }
  // A soft green waterline and long warm veins run across adjoining stones.
  function patina(p,color,strength=1){
    const n=.5+.25*sin(15*p.x+18*p.z-7*p.y)+.16*sin(23*p.x+16*p.y)+.09*cos(36*p.z+13*p.x);
    const stain=.88*max(0,1-p.y*4.2)*(.47+n)+.36*max(0,1-abs(p.y-.70)*12)*n;
    return color.clone().lerp(moss,min(.79,stain)).multiplyScalar(strength*(.896+.14*n));
  }
  function profile(m,place,rows,n=20,tone=null){
    const rings=rows.map(([y,r],j)=>circle(n,(a,i)=>place(r*sin(a),y,r*cos(a),j,i)));
    band(m,rings,tone||((i,j)=>rows[j][2]??1));
  }
  const move=(x,y,z)=>(a,b,c)=>V(a+x,b+y,c+z);
  const front=(x,y,z)=>(a,b,c)=>V(x+a,y-c,z+b);
  function tube(m,path,width,n=10,tint=1,axis=V(1,0,0)){
    const rows=path.map((p,i)=>{
      const t=path[min(path.length-1,i+1)].clone().sub(path[max(0,i-1)]).normalize();
      const u=t.clone().cross(axis).normalize(),v=u.clone().cross(t).normalize();
      const r=typeof width==='function'?width(i/(path.length-1)):width;
      return circle(n,a=>p.clone().addScaledVector(u,r*sin(a)).addScaledVector(v,r*cos(a)));
    });
    band(m,rows,tint);
  }
  function sphere(m,p,r,h=r,c=1,n=10){
    profile(m,move(p.x,p.y,p.z),range(7,i=>{
      const a=(i/6-.5)*PI*.999;
      return [h*sin(a),r*cos(a),c];
    }),n);
  }
  function curve(p,n){return new THREE.CubicBezierCurve3(...p).getPoints(n)}
  // Bevel the perimeter of the masonry, retaining the bevel planes.
  function slab(m,xy,back,face,b,col){
    const shape=new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:face-back-2*b,steps:1,bevelSegments:1,
      bevelThickness:b,bevelSize:b,bevelEnabled:true,curveSegments:1});
    const {position,normal}=g.attributes;
    const p=V(0,0,0),nn=V(0,0,0);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);p.z+=back+b;
      nn.fromBufferAttribute(normal,i);
      const k=1+.073*nn.y+.039*sin(p.x*13+p.y*7);
      const c=m===rock?patina(p,col,k):col.clone().multiplyScalar(k*(.958+.042*sin(p.y*19)));
      emit(m,p,nn,c,p.x+p.z*.62,p.y+p.z*.53);
    }
    g.dispose();
  }
  function block(x,y,w,h,back,face,b,col,m=rock){
    const a=w/2-b,r=h/2-b;
    slab(m,[[x-a,y-r],[x+a,y-r],[x+a,y+r],[x-a,y+r]],back,face,b,col);
  }
  function arch(r,base,center){
    return [[-r,base],[r,base],...range(21,i=>[r*cos(PI*i/20),center+r*sin(PI*i/20)])];
  }
  function wedge(a,b,r,R,cy,back,face,bevel,color,m){
    const count=max(3,Math.ceil((b-a)*8));
    const coords=range(count+1,i=>a+(b-a)*i/count);
    slab(m,[...coords.map(u=>[R*cos(u),cy+R*sin(u)]),
      ...coords.reverse().map(u=>[r*cos(u),cy+r*sin(u)])],back,face,bevel,color);
  }
  function masonry(){
    const cy=1.35;
    // Backing, mortar beds, foot courses.
    slab(rock,arch(.458,.126,cy),-.504,-.193,.005,mortar);
    for(let i=0;i<3;i++){
      const y=.232+i*.229;
      block(0,y,.943,.222,-.529,-.149,.017,i===0?cool:buff);
    }
    block(0,1.079,.877,.568,-.511,-.168,.014,mortar);
    for(let j=0;j<2;j++)block(0,.934+j*.265,.687,.257,-.527,-.453,.011,cool.clone().lerp(buff,.63));
    for(const s of [-1,1]){
      const x=s*.425;
      block(x,1.003,.160,.447,-.523,-.101,.013,buff.clone().lerp(cream,.32));
      block(x,1.246,.180,.059,-.543,-.085,.009,cool);
      block(x,1.303,.202,.083,-.549,-.069,.013,cream);
    }
    // Polychrome tiles laid in a running bond below a small glazed half fan.
    for(let j=0;j<4;j++){
      const n=j%2===0?5:6;
      for(let k=0;k<n;k++){
        const a=max(-.342,-.342+.137*(k-(j%2)*.5));
        const b=min(.342,-.342+.137*(k+1-(j%2)*.5));
        const c=sea.clone().lerp(mint,rnd()*.87).multiplyScalar(.72+.089*j);
        block((a+b)/2,.864+j*.138,b-a-.004,.133,-.194,-.142-rnd()*.002,.004,c,glaze);
      }
    }
    for(let k=0;k<11;k++){
      const a=k*PI/11,b=(k+1)*PI/11;
      wedge(a+.033,b-.033,.116,.338,cy,-.201,-.146,.003,
        sea.clone().lerp(mint,(k%2)*.70+.29*rnd()),glaze);
    }
    slab(rock,arch(.336,1.331,cy),-.523,-.493,.009,buff);
    wedge(.009,PI-.009,.36,.472,cy,-.512,-.115,.004,mortar.clone().lerp(cool,.6),rock);
    for(let k=0;k<9;k++){
      const a=k*PI/9,b=(k+1)*PI/9,key=k===4;
      wedge(a+.033,b-.033,key?.329:.355,key?.54:.489+rnd()*.007,cy,-.531,
        key?-.056:-.091+rnd()*.008,.01,key?cream:buff.clone().lerp(cream,rnd()*.67),rock);
    }
  }
  function basin(){
    // Continuous D-shaped base with a rounded front and clipped back corners.
    const outline=[[-.516,-.551],[-.553,-.541],[-.57,-.506],[-.57,.041],
      ...range(23,i=>[-.57*cos(PI*(i+1)/24),.041+.509*sin(PI*(i+1)/24)]),
      [.57,.041],[.57,-.506],[.553,-.541],[.516,-.551],[.462,-.551],[-.462,-.551]];
    const foot=[[0,.001,.63],[0,.945,.71],[.014,.996,.72],[.039,1,.83],[.083,.997,.87],
      [.101,.979,.97],[.106,.937,.87],[.124,.93,.83],[.148,.922,.99],[.163,.89,1.03],[.163,.002,1]];
    band(rock,foot.map(([y,s])=>outline.map(([x,z])=>V(x*s,y,z*s))),
      (i,j,p)=>patina(p,buff,foot[j][2]));
    const support=(x,y,z)=>V(x*1.013,y,.062+z*.936);
    const plinth=[[.131,.348,.64],[.184,.379,.97],[.226,.374,1.04],[.238,.319,.87],
      [.272,.293,.77],[.339,.259,.93],[.43,.243,1],[.49,.254,.85],
      [.511,.283,.72],[.522,.318,.99],[.558,.325,1.04],[.58,.302,.85]];
    profile(rock,support,plinth,24,(i,j,p)=>patina(p,buff,plinth[j][2]));
    const bowl=[
      [.548,.219,.67,0],[.57,.297,.74,.01],[.602,.358,.88,.024],
      [.66,.422,.94,.042],[.714,.467,.97,.037],[.748,.493,.92,.021],
      [.761,.501,.78,.008],[.763,.487,.59,0],[.788,.497,.68,0],
      [.795,.523,.78,0],[.81,.545,.98,0],[.848,.555,1,0],[.877,.545,1.04,0],
      [.89,.524,1,0],[.893,.487,1,0],[.885,.456,.94,0],[.862,.439,.8,0],
      [.83,.436,.66,0],[.763,.422,.58,.008],[.635,.197,.51,0],[.63,.001,.53,0]];
    profile(rock,(a,b,c,j,i)=>{
      const d=1+bowl[j][3]*cos(12*tau*i/60);
      return V(a*d,b,.141+c*.738*d);
    },bowl,60,(i,j,p)=>{
      const spots=.42+.33*cos(i*1.7)+.22*sin(i*5.23);
      const shade=1-4.63*bowl[j][3]*(1-cos(12*tau*i/60));
      const rim=j>8&&j<17;
      return patina(p,(rim?cream:buff).clone().lerp(moss,spots*(rim?.091:.31)),bowl[j][2]*shade);
    });
    // A glazed strip sunk under the drinking lip.
    profile(glaze,(a,b,c)=>V(a,b,.141+c*.738),[
      [.761,.504,.84],[.769,.51,1.03],[.786,.508,.97],[.792,.495,.63]
    ],40,(i,j)=>sea.clone().multiplyScalar(j===0?.38:.53+.08*sin(i*2)));
  }
  function tap(){
    const who=front(0,1.35,0);
    profile(bronze,who,[[-.202,.024],[-.164,.132],[-.14,.149],[-.11,.146],[-.094,.117],[-.094,.001]],32);
    profile(brass,who,[[-.139,.149,.64],[-.122,.153,.88],[-.106,.151,1.16],
      [-.099,.142,1.11],[-.092,.132,.83],[-.095,.127,.68]],32);
    profile(brass,who,[[-.105,.113,.7],[-.089,.118,1],[-.08,.116,1.03],
      [-.075,.096,.78],[-.071,.077,.74],[-.052,.069,1.13],[-.042,.07,1],
      [-.032,.051,.67]],26);
    for(const a of [0,PI/2,PI,PI*1.5])sphere(bronze,V(.093*cos(a),1.35+.093*sin(a),-.075),.011);
    const pipe=curve([V(0,1.35,-.049),V(0,1.352,.039),V(0,1.351,.057),V(0,1.347,.109)],7);
    pipe.push(...curve([pipe.at(-1),V(0,1.34,.181),V(0,1.303,.208),V(0,1.244,.208)],12).slice(1));
    tube(brass,pipe,t=>.039+.006*cos(t*PI),18,(i,j)=>.78+.24*cos(i*tau/18)+.075*sin(4*i+3*j));
    profile(brass,who,[[-.053,.05,.72],[-.045,.064,1],[-.029,.064,1.09],[-.021,.053,.99],
      [-.016,.041,.58],[.004,.049,.75],[.017,.053,.91],[.059,.052,1.12],
      [.076,.044,.96],[.082,.037,.75]],18);
    profile(brass,move(0,1.34,.032),[[.011,.044,.72],[.068,.038,1],[.075,.044,1.16],
      [.091,.045,1],[.097,.03,.7],[.106,.018,.72],[.142,.018,1],[.149,.007,1]],16);
    const bar=curve([V(-.1,1.487,.05),V(-.06,1.473,.044),
      V(.06,1.473,.023),V(.1,1.487,.012)],11);
    tube(bronze,bar,t=>.012+.006*cos(t*tau),10,1,V(0,1,0));
    for(const p of [bar[0],bar.at(-1),V(0,1.48,.032)])sphere(brass,p,.024,.021,1.02,12);
    profile(brass,move(0,0,.208),[[1.193,.016,.43],[1.193,.049,.69],[1.201,.057,.96],
      [1.22,.057,1.12],[1.228,.053,.86],[1.232,.043,.76],
      [1.254,.041,.96],[1.265,.044,1.06],[1.271,.032,.68]],22);
  }
  function cup(){
    const x=.43,y=1.181;
    profile(bronze,front(x,y,0),[[-.136,.032,.66],[-.108,.039,1],[-.095,.031,.92],
      [-.086,.011,.74],[.038,.011,1],[.043,.002,1]],14);
    sphere(brass,V(x,y,.041),.023,.024);
    const tilt=-.824;
    const transform=(u,v,w)=>V(.521+u*cos(tilt)-v*sin(tilt),1.074+v*cos(tilt)+u*sin(tilt),.012+w);
    profile(tin,transform,[[-.077,.001,.65],[-.077,.055,.71],[-.072,.065,.84],
      [-.061,.069,.96],[.043,.08,1.15],[.069,.081,.92],[.078,.08,.87],
      [.078,.073,.69],[.065,.073,.62],[-.061,.059,.34],[-.062,.001,.39]],20);
    profile(brass,transform,[[.046,.079,.78],[.05,.083,.96],[.07,.084,1.01],
      [.076,.082,1.12],[.077,.077,1],[.071,.074,.88]],20);
    const handle=curve([transform(-.073,.055,0),transform(-.191,.098,0),
      transform(-.198,-.044,0),transform(-.063,-.048,0)],14);
    tube(brass,handle,.011,9,1,V(0,0,1));
  }
  function flow(){
    // The stream strikes forward of the bowl centre. Rings spread from the
    // point of impact and gradually return to the ellipse of the inner lip.
    const levels=[[.002,.847,0x9cece0],[.032,.853,0xc1ffef],[.057,.844,0x3ba9bb],
      [.105,.84,0x287f90],[.117,.846,0x79d6d0],[.129,.843,0x409baf],
      [.192,.84,0x31869a],[.209,.843,0x59b6bc],[.217,.84,0x3796ab],
      [.333,.841,0x247a87],[.424,.841,0x236773],[.439,.844,0x4d9c9a],
      [.444,.838,0x337c86]];
    const waterRows=levels.map(([r,h])=>circle(40,a=>{
      const s=r/.44, w=1-s;
      const k=r*(1+w*.048*sin(3*a-8*s));
      return V(k*sin(a),h+.0014*sin(5*a+20*s)*w,.141+.067*w*w+k*cos(a)*(.738+.252*w));
    }));
    band(water,waterRows,(i,j)=>C(levels[j][2]).multiplyScalar(.853+.13*cos(i*tau/40)+.037*cos(i-1.4*j)));
    const stream=range(12,j=>circle(13,a=>{
      const t=j/11,w=.016+.008*t+.015*(1-t)**8+.0018*cos(3*a-j*1.1);
      return V(w*sin(a)+.003*sin(8*t),.846+.354*t,.208+w*cos(a));
    }));
    band(water,stream,(i,j)=>C(i===2?0xe2fff1:i===1||i===7?0x97eff0:0x4cb5c5)
      .multiplyScalar(.84+.12*cos(1.3*j+i)));
    for(let k=0;k<3;k++){
      const r=[.055,.113,.207][k],a0=[1.29,4.74,.14][k],s=r/.44;
      const path=range(14,i=>{
        const a=a0+(1.8+.54*k)*i/13;
        return V(r*sin(a),.847+.002*cos(4*a)-k*.001,.141+.067*(1-s)**2+r*cos(a)*(.99-.25*s));
      });
      tube(foam,path,t=>.001+.0038*sin(PI*t),6,1,V(0,1,0));
    }
    for(let i=0;i<10;i++){
      const a=tau*i/10, r=.03+.025*rnd();
      sphere(foam,V(r*sin(a),.853,.208+r*cos(a)),.006+.006*rnd(),.008+.022*rnd(),.8,7);
      if(i%2===0)sphere(foam,V(r*1.24*sin(a),.889+.023*rnd(),.208+r*1.24*cos(a)),.004,.007,.86,6);
    }
  }
  masonry();basin();tap();cup();flow();
  for(const {material,p,n,c,uv} of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    const mesh=new THREE.Mesh(g,material);mesh.name=material.name;out.add(mesh);
  }
  return out;
}
