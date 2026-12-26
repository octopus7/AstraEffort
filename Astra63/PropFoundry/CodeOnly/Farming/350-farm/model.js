import * as THREE from 'three';

// 통나무 운반 들것. Two-person timber litter, ~2.75 m between handle tips.
export const view = [1.03,.65,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='통나무 운반 들것';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1),Y=V(0,1),Z=V(0,0,1);
  const C=(c,v=1)=>new THREE.Color(c).multiplyScalar(v);
  let seed=350;
  const rnd=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const one=arr=>arr[Math.floor(rnd()*arr.length)];
  const {sin,cos,PI}=Math,T=2*PI;
  const surface=(name,roughness,metalness=0)=>({
    material:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide}),
    p:[],u:[],c:[],i:[]
  });
  const wood=surface('Planed ash | hand worn rails and yokes',.76);
  const bark=surface('Rough bark | split ridges and curls',.97);
  const grain=surface('Fresh timber | heartwood and sap rings',.85);
  const iron=surface('Forged iron | softened edges',.5,.56);
  const leather=surface('Oil dyed leather | pine green',.69);
  const hemp=surface('Hemp | twisted golden flax',.89);
  const steel='#586675',lip='#8997a0',deep='#34414c';
  function grid(m,nu,nv,fn) {
    const first=m.p.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const [p,c]=fn(i/nu,j/nv,i,j),k=first+i+j*(nu+1);
      m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);m.u.push(i/nu,j/nv);
      if(i<nu&&j<nv)m.i.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1);
    }
  }
  function tri(m,a,b,c,tint){
    const first=m.p.length/3;
    m.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(let i=0;i<3;i++)m.c.push(...tint.toArray());
    m.u.push(0,0,0,1,1,0);m.i.push(first,first+1,first+2);
  }
  function quad(m,a,b,c,d,col){
    tri(m,a,b,d,col);tri(m,b,c,d,col);
  }
  // Parallel-transport frames allow lashings to turn the corners of the load.
  function frames(path,normal=Y) {
    let a=normal;
    return path.map((p,i)=>{
      const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      if(Math.abs(tangent.dot(a))>.999)a=Math.abs(tangent.z)>.97?X:Z;
      const b=tangent.clone().cross(a).normalize();
      a=b.clone().cross(tangent).normalize();
      return [a,b];
    });
  }
  function round(m,pts,r,n,col,normal=Y,close=true){
    const frame=frames(pts,normal);
    const ring=(j,u)=>pts[j].clone().addScaledVector(frame[j][0],cos(T*u)*r[j])
      .addScaledVector(frame[j][1],sin(T*u)*r[j]);
    grid(m,n,pts.length-1,(u,v,i,j)=>[ring(j,u),
        C(Array.isArray(col)?col[j]:col,.931+.066*cos(T*u))]);
    if(close)for(const j of [0,pts.length-1]){
      const tint=C(Array.isArray(col)?col[j]:col,.93);
      for(let i=0;i<n;i++)tri(m,pts[j],ring(j,i/n),ring(j,(i+1)/n),tint);
    }
  }
  function spindle(m,o,axis,profile,n=12,ref=Y){
    round(m,profile.map(([t])=>o.clone().addScaledVector(axis,t)),profile.map(e=>e[1]),n,profile.map(e=>e[2]),ref);
  }
  function rivet(o,axis,r=.021) {
    spindle(iron,o,axis,[[-.006,r,deep],[.002,r,steel],[.009,r*.76,lip],[.011,r*.38,lip]],8,X);
  }
  function timber(pos,w,h,d,rx=0,tint='#ab6737'){
    const local=(x,y,z)=>V(x,y,z).applyAxisAngle(X,rx).add(pos);
    const l=w/2,b=h/2,k=d/2,f=Math.min(.012,l*.31,b*.23,k*.18);
    const cross=[[-l,-b+f],[-l+f,-b],[l-f,-b],[l,-b+f],[l,b-f],[l-f,b],[-l+f,b],[-l,b-f]];
    const end=(i,j)=>local(cross[i][0]*(j%3?1:1-f/l),cross[i][1]*(j%3?1:1-f/b),[-k,-k+f,k-f,k][j]);
    for(let i=0;i<8;i++){
      const n=(i+1)%8;
      for(let j=0;j<3;j++)quad(wood,end(i,j),end(n,j),end(n,j+1),end(i,j+1),
        C(tint,(i%2===0?1.19:.88)*(j===1?1:1.18)));
      for(const j of [0,3])tri(wood,end(i,j),end(n,j),local(0,0,j?k:-k),C('#d29352'));
    }
    for(let i=0;i<8;i++){
      const y=rnd(-b+f,b-f),x=rnd(-l+f,l-f),u=rnd(-.42,.42)*k,len=rnd(.15,.56)*k;
      const z=u-len;
      const c=C(one(['#804827','#894920','#ca8646']));
      tri(wood,local(l+.0004,y,z),local(l+.0004,y+.006,u),local(l+.0004,y,u+len),c);
      tri(wood,local(x,b+.0005,z),local(x+.005,b+.0005,u),local(x,b+.0005,u+len),c);
    }
    return local;
  }
  const railZ=.358;
  for(const s of [-1,1]){
    const z=s*railZ;
    const h=t=>.159+.057*Math.max(0,(Math.abs(t)-.87)/.51);
    const profile=[[0,.055],[.55,.055],[.81,.053],[.897,.051],[.966,.039],[1.307,.037],
      [1.332,.045],[1.359,.045],[1.377,.036]];
    const all=profile.slice(1).reverse().map(([t,r])=>[-t,r]).concat(profile);
    const section=(t,a,r)=>V(t,h(t)+r*cos(a),z+r*sin(a));
    grid(wood,14,all.length-1,(u,v,i,j)=>{
      const [t,r]=all[j];
      return [section(t,u*T,r*(1+.012*cos(4*u*T))),C('#a86835',.91+.095*cos(5*T*u)+.17*cos(T*u))];
    });
    for(let j=0;j<44;j++){
      const a=rnd(0,T),x=rnd(-.665,.665),length=rnd(.062,.243),w=rnd(.028,.11);
      const col=C(one(['#834720','#915129','#d39653','#d99856']));
      grid(wood,1,3,(u,v)=>[section(x+(v-.5)*2*length,a+.043*sin(v*5)+u*w*(.02+sin(v*PI)),.0559),col]);
    }
    for(const sign of [-1,1]){
      const o=section(1.377*sign,0,0),axis=V(sign,.112,0).normalize();
      spindle(grain,o,axis,[[-.004,.036,'#b67739'],[.001,.033,'#e2a656'],[.002,.022,'#a4622e'],
        [.0023,.019,'#d09249']],12);
      const start=section(.969*sign,0,0);
      spindle(iron,start,axis,[[-.074,.051,deep],[-.065,.056,lip],[-.012,.047,steel],[0,.042,lip]],10);
      spindle(leather,start,axis,[[0,.041,'#163b39'],[.324,.04,'#113732']],12);
      for(let j=0;j<7;j++){
        const from=j*.0465,wrap=one(['#326867','#396f69','#365e5a']);
        grid(leather,12,3,(u,v,i,k)=>{
          const r=[.041,.045,.045,.042][k];
          const t=from+[.001,.007,.04,.046][k]+.008*sin(T*u);
          return [start.clone().addScaledVector(axis,t).add(V(0,cos(T*u)*r,sin(T*u)*r)),
            C(wrap,[.52,1.28,.98,.68][k])];
        });
      }
      spindle(iron,start,axis,[[.319,.044,deep],[.324,.047,lip],[.342,.047,steel],[.351,.043,lip]],12);
      rivet(section(sign*.927,PI*.5*s,.053),V(0,0,s),.014);
      // The skids sit below the rails. Ends rise outboard to retain the logs.
      const x=sign*.545;
      timber(V(x,.06,z),.153,.12,.176,0,'#7e4326');
      rivet(V(x,.059,z+s*.087),V(0,0,s),.017);
      const peg=timber(V(x,.362,s*.407),.105,.095,.427,-s*1.26,'#bb7641');
      const d=V(0,cos(1.26),-s*sin(1.26));
      rivet(peg(.053,.005,s*.138),X,.019);
      rivet(peg(0,.049,-s*.06),d,.023);
      for(let j=0;j<3;j++){
        const p=peg(0,0,s*(.137+j*.019)),ax=V(0,s*sin(1.26),cos(1.26));
        spindle(hemp,p,ax,[[-.009,.067,'#92602d'],[-.004,.073,'#c39a55'],[.005,.073,'#e6ba70'],
            [.009,.067,'#b57833']],8,X);
      }
    }
  }
  for(const x of [-.545,.545]){
    timber(V(x,.248,0),.145,.094,.935,0,'#a76735');
    for(const s of [-1,1])rivet(V(x,.248,.468*s),V(0,0,s),.023);
  }
  // Nested sap rings follow an irregular saw cut, with a few radial splits.
  function disk(origin,axis,e,f,r,n,shape){
    const pith=origin.clone().addScaledVector(e,r*.125).addScaledVector(f,-.096*r);
    const edge=(a,k,off=0)=>pith.clone().lerp(shape(a),k).addScaledVector(axis,off);
    const rings=[[1,'#885027'],[.958,'#dda05d'],[.852,'#e0a95d'],[.825,'#c38748'],
       [.808,'#e5ae66'],[.667,'#d29a53'],[.635,'#ab7039'],[.607,'#d79b51'],[.472,'#d0924a'],
       [.451,'#a96939'],[.43,'#cc8a46'],[.291,'#c88946'],[.257,'#9d6435'],[.225,'#c58341'],[.076,'#b7793c']];
    grid(grain,n,rings.length-1,(u,v,i,j)=>{
      const a=u*T,[k,hue]=rings[j];
      return [edge(a,k+.01*sin(v*13)*cos(a*5),.0005),C(hue,.94+.076*cos(a)+.026*cos(7*a))];
    });
    for(let i=0;i<n;i++)tri(grain,pith,edge(T*i/n,.076,.0005),edge(T*(i+1)/n,.076,.0005),C('#9b5a2e'));
    for(let i=0;i<4;i++){
      const a=T*rnd(),b=.012+rnd()*.041,k=rnd(.24,.71);
      const c1=edge(a-b,.975,.0015),c2=edge(a+b,.975,.0015),q=edge(a-.034,k,.0015);
      tri(grain,c1,c2,q,C('#784027'));
      tri(grain,q,edge(a-.11,k+.09,.0015),edge(a-.176,k-.107,.0015),C('#773f25'));
    }
  }
  function log(o,len,r,tilt,hues){
    const ax=V(1,tilt,.012).normalize(),az=ax.clone().cross(Y).normalize(),ay=az.clone().cross(ax);
    const n=21,off=rnd(0,T);
    function radial(a) {return r*(1+.044*cos(4*a+off)+.026*cos(7*a)+.031*sin(9*a+off));}
    function pos(a,t,k,add=0) {
      const x=(t-.5)*len+.014*sin(a*.98+off)*k;
      const y=.012*sin(t*PI*2);
      const rad=k*radial(a)*(1-.056*t)+add;
      return o.clone().addScaledVector(ax,x).addScaledVector(ay,rad*cos(a)+y).addScaledVector(az,rad*sin(a));
    }
    const phase=[0,.013,.16,.31,.56,.72,.91,.985,1];
    const pool=Array.from({length:n},()=>one(hues));
    grid(bark,n,phase.length-1,(u,v,i,j)=>{
      const edge=j===0||j===phase.length-1;
      return [pos(u*T,phase[j],edge?.949:1),C(pool[i%n],edge?1.22:.75+.19*sin(u*T+.54)+.17*cos(u*T))];
    });
    for(const t of [0,1]){
      const origin=pos(0,t,0),dir=ax.clone().multiplyScalar(t?1:-1);
      disk(origin,dir,ay,az,r,n,a=>pos(a,t,.949));
    }
    // Flaking bark overlaps along the length; exposed sapwood shows in small chips.
    for(let j=0;j<n;j++){
      for(let i=0;i<4;i++){
        const a=T*(j+rnd(-.23,.23))/n,w=rnd(.075,.162),center=.125+i*.245+rnd(-.059,.059);
        const bend=rnd(-.081,.079),len=rnd(.064,.194),peel=rnd()<.062;
        const col=peel?'#bf7945':one(hues);
        grid(bark,3,4,(u,v,s,k)=>{
          const t=Math.max(.014,Math.min(.981,center+len*2*(v-.5)+u*.013));
          const b=a+(u-.5)*2*w*(.12+.86*sin(v*PI))+bend*cos(v*PI);
          const lift=(s===0||s===3?.001:.008)*(.39+sin(PI*v));
          return [pos(b,t,1,lift),C(col,[.62,1.02,1.11,.71][s]*(.8+.2*v))];
        });
      }
      for(let i=0;i<3;i++){
        const a=T*(j+.44)/n,t=rnd(.083,.928),l=rnd(.036,.107);
        const tint=C(i===0?'#cd8d48':'#482519');
        tri(bark,pos(a,Math.max(.01,t-l),1,.006),pos(a+.058,t,1,.007),pos(a-.039,Math.min(.987,t+l),1,.008),tint);
      }
    }
    for(const [a,t] of [[rnd(.92,1.64),rnd(.28,.54)],[rnd(3.53,4.77),rnd(.55,.73)],[.23,.844]]){
      const dir=ay.clone().multiplyScalar(cos(a)).addScaledVector(az,sin(a)).addScaledVector(ax,.44).normalize();
      const p=pos(a,t,.79);
      spindle(bark,p,dir,[[0,.067,hues[0]],[.041,.054,hues[3]],[.067,.035,hues[1]],
        [.083,.037,hues[0]],[.087,.03,'#c78244']],8,X);
      spindle(grain,p,dir,[[.087,.029,'#dd9b57'],[.088,.021,'#b6773b'],[.089,.016,'#db9c58']],8,X);
    }
  }
  log(V(-.036,.471,-.181),1.69,.182,-.008,['#5f3520','#80462b','#78422a','#955931']);
  log(V(.027,.472,.178),1.734,.178,.008,['#633520','#6a3821','#80462c','#874e31','#96582f']);
  log(V(-.064,.771,-.004),1.524,.176,.018,['#71351e','#8a3d21','#944c29','#a2532c','#834323']);
  function rope(pts,r,segments,normal=X){
    const curve=new THREE.CatmullRomCurve3(pts);
    const path=curve.getSpacedPoints(segments),f=frames(path,normal);
    // Two ridges spiral around each cord. Phase-dependent colors suggest fibre.
    const curveLength=PI*2*Math.round(segments/9);
    grid(hemp,7,segments,(u,v,i,j)=>{
      const a=T*u, twist=(a-v*curveLength)*2;
      const radius=r*(1+.117*cos(twist));
      const p=path[j].clone().addScaledVector(f[j][0],radius*cos(a)).addScaledVector(f[j][1],radius*sin(a));
      return [p,C('#dca55c',.81+.24*cos(twist)+.085*sin(a))];
    });
  }
  for(const sign of [-1,1]){
    const x=sign*.503;
    for(let k=0;k<2;k++){
      const off=x+sign*(k*.042-.016);
      const binding=[[.223,.322],[.162,.286],[.094,.328],[.094,.38],[.145,.424],
        [.228,.414],[.49,.377],[.576,.354],[.835,.177],[.898,.141],
        [.947,.08],[.963,0],[.947,-.084],[.898,-.141],[.834,-.177],[.57,-.354],[.481,-.376],
        [.223,-.413],[.144,-.428],[.092,-.385],[.094,-.327],[.143,-.288],[.225,-.31]];
      rope(binding.map(([y,z])=>V(off+sign*(.014*sin(y*5)-.112*Math.min(1,Math.max(0,(.431-y)*5.5))),y,z)),.021,72);
    }
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const knots=[[.114,.361],[.14,.421],[.219,.475],[.284,.459],[.296,.341],[.23,.283],[.145,.299],[.114,.369]];
        rope(knots.map(([y,z])=>V(sign*(.449+i*.024),y,side*z)),.0145,22);
      }
      const tie=[[.509,.259,.432],[.493,.301,.467],[.451,.271,.486],[.477,.239,.494],
          [.518,.266,.483],[.493,.287,.483],[.457,.223,.495],[.395,.162,.483],[.359,.127,.455]];
      rope(tie.map(([x,y,z])=>V(sign*x,y,side*z)),.014,24);
      for(let i=0;i<4;i++){
        const p=V(sign*.361,.128,.456*side);
        round(hemp,[p,p.clone().add(V(-sign*.014,-.013,rnd(-.012,.01))),
          p.clone().add(V(-sign*rnd(.014,.038),-.03,rnd(-.019,.023)))],[.005,.007,.001],4,'#dbb16b');
      }
    }
  }
  for(const m of [wood,bark,grain,iron,leather,hemp]){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,num] of [['position',m.p,3],['color',m.c,3],['uv',m.u,2]]){
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,num));
    }
    geo.setIndex(m.i);geo.computeVertexNormals();
    root.add(new THREE.Mesh(geo,m.material));
  }
  return root;
}
