import * as THREE from 'three';

// 소금 자루. A merchant's open sack of coarse rock salt, about 50 cm across.
export const view=[.45,.46,1];

export function createProp(){
  const root=new THREE.Group();root.name='소금 자루';
  const {PI,sin,cos,exp,pow,abs,sqrt}=Math, tau=PI*2;
  let seed=389225;
  const rng=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const rand=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(a.length*rng())];
  const C=c=>new THREE.Color(c), ink=C('#225057');
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), tone=(c,k)=>c.clone().multiplyScalar(k);
  // A little plain-weave swatch. Both yarns run continuously from one side
  // to the other and alternate their order at successive crossings.
  const texSize=128, pixels=new Uint8Array(texSize*texSize*4);
  for(let y=0;y<texSize;y++)for(let x=0;x<texSize;x++){
    const row=Math.floor(y/8),col=Math.floor(x/8);
    const warp=(row+col)%2===0;
    const a=sin(PI*((x%8)+.5)/8), b=sin(PI*((y%8)+.5)/8);
    const value=Math.min(252,Math.round(166+46*(warp?a:b)+21*(warp?b:a)+rand(-14,14)+6*sin(row*17+col)));
    pixels.set([value,value,value,255],4*(y*texSize+x));
  }
  const weave=new THREE.DataTexture(pixels,texSize,texSize,THREE.RGBAFormat);
  weave.name='Handloom jute weave';
  weave.wrapS=weave.wrapT=THREE.RepeatWrapping;
  weave.magFilter=THREE.LinearFilter;
  weave.minFilter=THREE.LinearMipmapLinearFilter;
  weave.generateMipmaps=true;
  weave.needsUpdate=true;
  function fabric(name,map=null,roughness=.89){
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,map});
    m.name=name; return m;
  }
  const sack=fabric('Tawny jute with sea-green selvedges',weave);
  const thread=fabric('Unbleached whip-stitched twine');
  const salt=fabric('Blue-white cubical sea salt',null,.44);
  const stamp=fabric('Block-printed salt merchant mark',weave);
  const parts=new Map();
  function buffer(mat){
    if(!parts.has(mat))parts.set(mat,{p:[],uv:[],c:[],indices:[]});
    return parts.get(mat);
  }
  function vertex(m,p,c,u=p.x+.7*p.y,v=p.z-.51*p.y){
    const d=buffer(m), id=d.p.length/3;
    d.p.push(p.x,p.y,p.z); d.c.push(c.r,c.g,c.b);d.uv.push(u,v); return id;
  }
  function tri(mat,a,b,c){buffer(mat).indices.push(a,b,c);}
  function quad(mat,a,b,c,d){tri(mat,a,b,c);tri(mat,a,c,d);}
  // Soft squared cross sections, with diagonal compression folds from the
  // two side seams and narrow gathers where the cuff pulls on the cloth.
  const line=x=>exp(-x*x),g=(t,w)=>exp((cos(t)-1)/(w*w));
  const rim=t=>.466+.013*sin(2*t-.72)+.011*cos(3*t+.71)+.005*cos(6*t)-.014*cos(t);
  const silhouette=[
    [0,.167],[.003,.19],[.009,.208],[.023,.224],[.044,.235],[.08,.247],
    [.139,.254],[.184,.25],[.235,.241],[.28,.231],[.324,.223],[.39,.209],[.447,.204]
  ];
  function width(y){
    let k=0;while(k<silhouette.length-2&&y>silhouette[k+1][0])k++;
    const [lo,a]=silhouette[k],[hi,b]=silhouette[k+1];
    return a+(b-a)*(y-lo)/(hi-lo);
  }
  function cloth(t,y,offset=0){
    const h=y/.447, lower=line((y-.074)/.092);
    const bulge=.006*sin(3*t+y*7)+.004*sin(7*t-3*y)+.0055*cos(4*t-1.9*y);
    const squash=1-.047*cos(4*t+.13)*line(y/.28);
    const wrinkles=.01*sin(9*t+.6*sin(12*y))+.006*cos(13*t+19*y);
    let rr=width(y)*squash+bulge+wrinkles*(.65*lower+.96*h*h);
    const crease=(k,w)=>line((y-k)/w);
    rr-=.018*crease(.068+.045*sin(t+.6),.017)*g(t+.39,.72);
    rr+=.009*crease(.118+.058*sin(t+.54),.031)*g(t+.4,.75);
    rr-=.019*crease(.248-.086*sin(t-.22),.019)*g(t-1.1,.48);
    rr+=.009*crease(.281-.086*sin(t-.22),.024)*g(t-1.1,.61);
    rr-=.022*crease(.318+.075*sin(1.42*t-.25),.019)*g(t+1.11,.53);
    rr-=.021*crease(.23+.101*sin(t-.8),.027)*g(t-2.74,.57);
    for(const [a,d] of [[.89,.35],[-.83,-.36],[2.13,.28],[-2.27,-.49]]){
      rr-=.019*g(t-a+d*(h-.3),.096)*line((h-.78)/.45);
      rr-=.013*g(t-a+.82*(.15-h),.094)*lower;
    }
    rr+=offset;
    const body=V((.006-.028*h*h)+rr*sin(t),y+(.52*h*h)*(rim(t)-.466),rr*cos(t)*(.83+.04*h)-.008*h);
    if(y>.32){
      const u=Math.min(1,(y-.32)/.08),roll=edge(t,[.203,-.055],offset);
      body.x+=(roll.x-body.x)*u*u*(3-2*u);
      body.z+=(roll.z-body.z)*u*u*(3-2*u);
    }
    return body;
  }
  const N=96;
  function shell(rows,profile,colour,vScale=1){
    let prior,under;
    for(let j=0;j<rows.length;j++){
      const row=[];
      for(let i=0;i<=N;i++){
        const t=tau*(i/N-.5), p=profile(t,rows[j]);
        const c=colour(t,rows[j],j);
        row.push(vertex(sack,p,c,34*i/N,vScale*(rows[j].v??p.y)*25));
      }
      if(prior)for(let i=0;i<N;i++)quad(sack,prior[i],prior[i+1],row[i+1],row[i]);
      else under=row;
      prior=row;
    }
    return under;
  }
  const heights=[0,.003,.009,.017,.024,.033,.041,.051,.054,.062,.064,.073,.085,
    .098,.111,.125,.14,.154,.168,.182,.197,.212,.226,.242,.256,.271,.284,
    .298,.311,.325,.34,.356,.371,.387,.405,.424,.441];
  const canvas=C('#bf884b'),honey=C('#d8a268');
  const feet=shell(heights,clothPoint,bodyColor);
  function clothPoint(t,y){return cloth(t,y)}
  function bodyColor(t,y){
    let c=canvas.clone().lerp(honey,.19+.74*y/.44);
    if(y===.041||y===.051||y===.062)c=ink.clone().lerp(canvas,.067);
    if(y===.033||y===.064)c=C('#d5aa6e');
    const shade=.92+.038*cos(t*9+5*y)+.017*sin(17*t-y*20)-.38*line(y/.043)-.29*line((y-.395)/.047);
    return tone(c,shade);
  }
  const bottom=vertex(sack,V(0,0,0),C('#68442b'),17,4);
  for(let i=0;i<N;i++)tri(sack,bottom,feet[i+1],feet[i]);
  // Fold back a double thickness. Stations begin behind the rolled lower
  // hem, sweep across the crest, then turn down inside the mouth.
  const cuff=[
    [.193,-.047,.54],[.209,-.077,.59],[.222,-.092,.68],[.234,-.095,.79],
    [.242,-.088,.94],[.243,-.081,1.04],[.24,-.074,1.06],[.237,-.07,1],
    [.235,-.067,1,1],[.232,-.061,.96,1],[.231,-.058,1],[.23,-.054,1],
    [.229,-.052,1,1],[.228,-.039,1,1],[.227,-.036,1],[.226,-.019,1.05],
    [.223,-.008,1.11],[.217,-.001,1.11],[.209,.002,1.08],[.201,-.001,.96],
    [.195,-.008,.84],[.193,-.022,.77],[.19,-.056,.52],[.184,-.121,.42]
  ];
  let length=0;
  cuff.forEach((k,j)=>{
    if(j)length+=Math.hypot(k[0]-cuff[j-1][0],k[1]-cuff[j-1][1]);
    k.v=length;
  });
  function edge(t,row,offset=0){
    const [radius,dy]=row;
    const r=radius+.008*sin(6*t+.92+6*dy)+.004*sin(10*t+.6)+.0029*cos(15*t-7*dy)+.009*cos(3*t-.9)+offset;
    return V(-.022+r*sin(t),rim(t)+dy*(1+.084*sin(4*t+.74)),r*cos(t)*.878-.008);
  }
  shell(cuff,edge,(t,d)=>{
    let base=d[3]?ink.clone().lerp(canvas,.037):C('#d3a268');
    return tone(base,d[2]*(.977+.055*sin(6*t+1.136)+.035*cos(9*t-8*d[1])));
  });
  // Raised welt and diagonal lacing along both sides of the sack.
  function cord(points,radius,c,sides=5){
    let last,axis;
    for(let j=0;j<points.length;j++){
      const p=points[j], tang=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize();
      if(!axis)axis=abs(tang.z)<.88?V(0,0,1):V(1,0,0);
      const b=tang.clone().cross(axis).normalize();axis=b.clone().cross(tang).normalize();
      const ring=[];
      for(let i=0;i<sides;i++){
        const a=tau*i/sides;
        const v=p.clone().addScaledVector(axis,radius*cos(a)).addScaledVector(b,radius*sin(a));
        ring.push(vertex(thread,v,tone(c,.94+.06*sin(a))));
      }
      if(last)for(let i=0;i<sides;i++)quad(thread,last[i],last[(i+1)%sides],ring[(i+1)%sides],ring[i]);
      last=ring;
    }
  }
  for(const sign of [-1,1]){
    const seam=y=>sign*(1.27+.052*sin(13*y)-.15*y);
    const path=[];
    for(let i=0;i<=38;i++){
      const h=.0095+i*.0102;
      path.push(cloth(seam(h),h,.0009));
    }
    cord(path,.0048,C('#936234'),7);
    for(let j=0;j<22;j++){
      const y=.016*j+.016;
      const path=[];
      for(let k=0;k<5;k++){
        let u=k/4,h=y+.009*u;
        path.push(cloth(seam(h)+sign*(u-.5)*.09,h,-.001+.0082*sin(PI*u)));
      }
      cord(path,.00173,C('#e4c08a'));
    }
  }
  for(let i=0;i<68;i++){
    const t=(i/68-.5)*tau;
    const path=[];
    for(let j=0;j<4;j++){
      const u=j/3;
      path.push(edge(t+.059*u,cuff[6],-.001+.0027*sin(PI*u)));
    }
    cord(path,.00121,C('#f0ce88'),4);
  }
  // Print made from three facets per grain, curved to follow the bag.
  function panel(a,b,c,d,k){
    const tint=C(k),n=5;
    let old;
    for(let j=0;j<=n;j++){
      const row=[],v=j/n;
      for(let i=0;i<=n;i++){
        const u=i/n;
        const f=l=>(1-v)*((1-u)*a[l]+u*b[l])+v*((1-u)*d[l]+u*c[l]);
        const t=f(0)/.234+.037,y=.218+f(1);
        row.push(vertex(stamp,cloth(t,y,.00158),tone(tint,.94+.05*cos(31*t)),(t/tau+.5)*34,y*25));
      }
      if(old)for(let i=0;i<n;i++)quad(stamp,old[i],old[i+1],row[i+1],row[i]);
      old=row;
    }
  }
  function merchantCrystal(x,y,s){
    const p=(a,b)=>[x+s*a,y+s*b];
    panel(p(-1,.51),p(0,.02),p(1,.51),p(0,1),'#2b6261');
    panel(p(-1,-.49),p(-.066,-1),p(-.066,-.10),p(-1,.35),'#2e5452');
    panel(p(.065,-1),p(1,-.49),p(1,.35),p(.065,-.10),'#244e50');
  }
  merchantCrystal(0,.044,.049);
  merchantCrystal(-.045,-.033,.039);
  merchantCrystal(.044,-.038,.039);
  // A rounded heap is visible between larger translucent-looking cleavage
  // faces. The last row tucks underneath the irregular inside of the rim.
  function mound(t,f){
    const q=edge(t,cuff[21]);
    const x=.003+(q.x-.003)*f,z=-.028+(q.z+.028)*f;
    const y=.566-(.566-rim(t)+.028)*pow(f,1.64)
      +.0038*sin(t*4+f*4)*f+.0022*cos(t*13+f*7)*f;
    return V(x,y,z);
  }
  const saltWhite=['#d2d4d5','#c2ced6','#c2d0da','#dadbd9','#cdd0c9','#b4cad9'];
  let last;
  const peak=vertex(salt,mound(0,0),C('#fcf8ea'));
  for(let j=1;j<=12;j++){
    const ring=[];
    for(let i=0;i<56;i++){
      let f=j/12,t=tau*i/56,p=mound(t,f);p.y+=rand(-.0027,.0028);
      const c=tone(C(pick(saltWhite)),.92-.38*pow(f,4));
      ring.push(vertex(salt,p,c));
    }
    for(let i=0;i<56;i++){
      const next=(i+1)%56;
      if(last)quad(salt,last[i],ring[i],ring[next],last[next]);
      else tri(salt,peak,ring[i],ring[next]);
    }
    last=ring;
  }
  function grain(p,s,onFloor=false){
    const matrix=new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-.6,.6),rand(0,tau),rand(-.59,.6)));
    const h=rand(.62,1.06),deep=rand(.61,1.04),base=C(pick(saltWhite));
    const rows=[[-h,.91],[h*.65,1],[h,.77]].map(([y,r])=>[
      [-1,1],[1,1],[1,-1],[-1,-1]
    ].map(([x,z])=>V(x*s*r,y*s,z*s*r*deep).applyQuaternion(matrix)));
    if(onFloor)p.y=-Math.min(...rows.flat().map(q=>q.y));
    for(let row of rows)for(let v of row)v.add(p);
    function facet(a,b,c,d,toneA,toneB){
      const lo=tone(base,toneA),hi=tone(base,toneB);
      quad(salt,vertex(salt,a,lo),vertex(salt,b,lo),vertex(salt,c,hi),vertex(salt,d,hi));
    }
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      for(let j=0;j<2;j++){
        const a=rows[j],b=rows[j+1];
        facet(a[i],a[k],b[k],b[i],j?.86:.52,j?1.06:.81);
      }
    }
    facet(...rows[2],.96,1.035);
    facet(...rows[0].slice().reverse(),.48,.54);
  }
  for(let i=0;i<487;i++){
    const t=rand(0,tau),f=i>=415?rand(.76,.918):sqrt(rng())*.912;
    const p=mound(t,f),s=.0024+.0108*pow(rng(),2.3);
    p.y-=s*.17;
    grain(p,s);
  }
  for(const [x,z,n] of [[.139,.216,17],[.254,.098,10],[-.159,.191,8]]){
    for(let i=0;i<n;i++){
      grain(V(x+rand(-.044,.046),0,z+rand(-.014,.039)),rand(.002,.0091),true);
    }
  }
  for(const [mat,d] of parts){
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(d.c,3));
    geom.setIndex(d.indices);
    geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,mat);mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
