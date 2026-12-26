import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {sin,cos,PI}=Math, TAU=2*PI;
const mix=(a,b,f)=>a+(b-a)*f;
const sat=(t)=>Math.max(0,Math.min(1,t));
const shade=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),sat(t));

function assembly(name,seed){
  const group=new THREE.Group();
  group.name=name;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bins=[];
  function paint(name,roughness,metalness=0,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b={mat,pos:[],uv:[],col:[],idx:[]};
    bins.push(b);
    return b;
  }
  function dot(b,p,c,u,v){
    const i=b.pos.length/3, t=c.isColor?c:new THREE.Color(c);
    b.pos.push(p.x,p.y,p.z); b.col.push(t.r,t.g,t.b); b.uv.push(u,v);
    return i;
  }
  function sheet(b,n,m,point,tint,flip=false) {
    const off=b.pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n, v=j/m, p=point(u,v,i,j);
      dot(b,p,typeof tint==='function'?tint(u,v,p,i,j):tint,u,v);
      if(i && j){
        const a=off+(n+1)*(j-1)+i-1, d=a+n+2;
        if(flip) b.idx.push(a,d,a+1,a,d-1,d);
        else b.idx.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function finish(){
    for(const b of bins) {
      if(!b.idx.length) continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      g.setIndex(b.idx); g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.mat);
      mesh.name=b.mat.name;
      group.add(mesh);
    }
    return group;
  }
  return {random,paint,dot,sheet,finish};
}

// 숲 바닥 이끼판. Place the rhizoid mat flat on the forest floor at y = 0.
// Its open, asymmetric margins can be overlapped and rotated to carpet a bank.
export const view=[.47,.83,1];

function mossNap(random) {
  if(typeof document==='undefined') return null;
  const page=document.createElement('canvas');
  page.width=page.height=512;
  const c=page.getContext('2d');
  c.fillStyle='#f7f6ec'; c.fillRect(0,0,512,512);
  // Little pairs of brush strokes, the dark underside and the sunlit tip.
  for(let i=0;i<2600;i++){
    const x=random()*512,y=random()*512,a=random()*TAU,size=1.8+random()*3.2;
    const alpha=.15+random()*.2;
    for(let k=0;k<3;k++){
      const angle=a+k*2.09,dx=size*cos(angle),dy=size*sin(angle);
      c.globalAlpha=alpha;
      c.fillStyle='#565740'; c.beginPath();
      c.ellipse(x+dx*.68,y+dy*.68,size,size*.54,angle,0,TAU);
      c.fill();
      c.globalAlpha=.68;
      c.fillStyle='#fffef3'; c.beginPath();
      c.ellipse(x+dx,y+dy-.66,size*.88,size*.43,angle,0,TAU);
      c.fill();
    }
  }
  const texture=new THREE.CanvasTexture(page);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.name='Fine leafy moss nap'; texture.anisotropy=4;
  return texture;
}

export function createProp(){
  const {paint,random,dot,sheet,finish}=assembly('숲 바닥 이끼판',7144);
  const nap=paint('Velvet cushions • fern and sap green',.96,0,mossNap(random));
  const shoots=paint('Star moss • young growth',.78);
  const stems=paint('Spring sporophytes • amber capsules',.71);

  // x, z, horizontal radii, height, warmth
  const pillows=[
    [-.125,.03,.335,.259,.164,.46], [.228,-.08,.303,.251,.148,.86],
    [-.356,-.184,.208,.181,.107,.17], [.042,-.294,.246,.148,.096,.43],
    [.411,-.258,.173,.132,.078,.62], [.475,.06,.186,.185,.097,.19],
    [.273,.215,.244,.182,.116,.69], [-.022,.298,.227,.161,.088,.11],
    [-.289,.229,.183,.162,.102,.92],[-.454,.089,.209,.164,.117,.36],
    [-.593,-.124,.103,.118,.055,.75], [.602,-.079,.102,.089,.065,.88],
    [-.182,-.331,.107,.144,.064,.73], [.452,.28,.137,.107,.061,.28],
    [.176,.39,.138,.092,.061,.89], [-.42,.301,.117,.095,.066,.54],
    [-.552,.21,.089,.08,.046,.18],[-.481,-.308,.107,.091,.048,.5],
    [.29,-.381,.098,.084,.039,.14],[-.235,.387,.096,.071,.042,.61],
    [.002,-.439,.085,.057,.035,.94],[.663,.118,.085,.081,.049,.52],
    [-.72,.035,.066,.063,.039,.83],[-.61,-.281,.061,.051,.036,.75],
    [.59,-.278,.068,.054,.033,.28],[.326,.409,.059,.055,.032,.31]
  ];
  for(const [x,z,rx,rz,h,warmth] of pillows) {
    const big=rx>.135;
    const N=big?16:10;
    const levels=big?[0,.18,.45,.72,.89,.973]:[0,.32,.69,.917];
    const phase=random()*TAU;
    const start=nap.pos.length/3;
    const crown=shade(0x3a8838,0x9ec737,warmth);
    const root=shade(0x103526,0x364717,warmth);
    const centerX=x+.08*rx*sin(phase), centerZ=z+.07*rz*cos(phase);
    for(let j=0;j<levels.length;j++) {
      const t=levels[j];
      for(let i=0;i<N;i++){
        const a=TAU*i/N;
        const bump=.093*sin(3*a+phase)+.072*cos(5*a-phase*2)+.043*sin(7*a);
        const r=(1-.035*(t===0))*Math.pow(1-t, .46)*Math.sqrt(1+t*1.56)*(1+bump);
        const X=mix(x,centerX,t)+rx*r*sin(a),Z=mix(z,centerZ,t)+rz*r*cos(a);
        const p=V(X,h*t*(1+bump*.72*(1-t)+.049*sin(7*a+phase)*r),Z);
        const patch=sin(35*X+16*Z)*cos(35*Z+4*X)*.08+.11*sin(12*X+16*Z);
        const c=root.clone().lerp(crown,sat((t-.26)*1.33+patch)).multiplyScalar(.87+.16*random());
        let occlusion=0;
        for(const [cx,cz,sx,sz,height] of pillows){
          if(cx===x && cz===z)continue;
          const r2=((X-cx)/sx)**2+((Z-cz)/sz)**2;
          occlusion=Math.max(occlusion,sat(1.21-.77*r2)*sat(.55+12*(height-p.y)));
        }
        c.multiplyScalar(1-.46*occlusion);
        if(!j)c.multiplyScalar(.55);
        const idx=dot(nap,p,c,X*1.54,Z*1.54), next=start+j*N+(i+1)%N;
        if(j)nap.idx.push(idx-N,next-N,next,idx-N,next,idx);
      }
    }
    const center=dot(nap,V(centerX,h,centerZ),crown,centerX*1.54,centerZ*1.54);
    const last=center-N;
    for(let i=0;i<N;i++)nap.idx.push(last+i,last+(i+1)%N,center);
    const base=dot(nap,V(x,.007,z),0x1c2a14,x,z);
    for(let i=0;i<N;i++)nap.idx.push(start+i,base,start+(i+1)%N);
  }
  // Sample the actual uppermost triangle, so every sprig has a planted base.
  function top(x,z){
    let best=0;
    const {pos:p,idx}=nap;
    for(let i=0;i<idx.length;i+=3){
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
      const dx=x-p[a], dz=z-p[a+2], bx=p[b]-p[a], bz=p[b+2]-p[a+2], cx=p[c]-p[a], cz=p[c+2]-p[a+2];
      const det=bx*cz-bz*cx, u=(dx*cz-dz*cx)/det, v=(dz*bx-dx*bz)/det;
      if(u>=0 && v>=0 && u+v<=1)best=Math.max(best,p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v);
    }
    return best;
  }
  function sprig(x,z,size,count,warm) {
    const y=top(x,z);
    if(y<.007) return;
    const phase=random()*TAU;
    const tip=shade(0x78ce53,0xd8dc50,warm), mid=shade(0x26733a,0x80ad31,warm);
    for(let i=0;i<count;i++) {
      const a=phase+TAU*i/count, l=size*(.72+.59*random());
      const f=V(sin(a),0,cos(a)), s=V(cos(a),0,-sin(a));
      const b=V(x,y-.008,z), c=b.clone().addScaledVector(f,l*.37).add(V(0,.006+l*.56,0));
      const end=b.clone().addScaledVector(f,l*.84).add(V(0,.007+l*(.54+random()*.47),0));
      const j=dot(shoots,b,0x244524,0,0);
      dot(shoots,c.clone().addScaledVector(s,-l*.237),mid,.1,.6);
      dot(shoots,c.clone().addScaledVector(s,l*.237),mid,.9,.6);
      dot(shoots,end,tip,.5,1);
      if(count<5) shoots.idx.push(j,j+1,j+2,j+2,j+1,j+3);
      else {
        dot(shoots,c.add(V(0,.12*l,0)),tip,.5,.63);
        shoots.idx.push(j,j+1,j+4,j,j+4,j+2,j+1,j+3,j+4,j+4,j+3,j+2);
      }
    }
  }
  for(let i=0;i<pillows.length;i++){
    const [x,z,rx,rz,,warmth]=pillows[i];
    const n=rx>.2?13:rx>.12?8:4;
    const phase=random()*TAU;
    for(let j=0;j<n;j++){
      const a=phase+j*2.43,r=.11+.83*Math.sqrt((j+.4)/n);
      const large=j===1 && (rx>.11 || i%4===1);
      sprig(x+rx*r*sin(a),z+rz*r*cos(a),large?.05:.015+.017*random(),large?7:3,sat(warmth+random()*.47-.2));
    }
  }
  // Setae carry nodding spore cases. Group them in scattered fruiting patches.
  for(const [x,z,num] of [[-.34,.035,6],[.345,.071,5],[.045,-.226,4],[-.11,.291,3]]){
    const lean=random()*TAU;
    for(let i=0;i<num;i++){
      const a=i*2.38, r=.039*Math.sqrt(i),X=x+sin(a)*r,Z=z+cos(a)*r;
      const f=V(sin(lean+a*.4),0,cos(lean+a*.4)), q=V(f.z,0,-f.x);
      const h=.063+.074*random(), p=V(X,top(X,Z)-.009,Z);
      const center=t=>p.clone().add(V(0,t*h,0)).addScaledVector(f,h*(.13*t+.18*t*t*t));
      sheet(stems,4,3,(u,t)=>center(t).addScaledVector(f,.00249*cos(TAU*u)).addScaledVector(q,.00249*sin(TAU*u)),
        (u,t)=>shade(0x813620,0xd78b33,t));
      const end=center(1);
      const sizes=[.0027,.0082,.0088,.0016];
      sheet(stems,5,3,(u,t,j,k)=>end.clone().addScaledVector(f,.028*t+.56*sizes[k]*cos(TAU*u))
        .add(V(0,.021*t-.012*t*t-.85*sizes[k]*cos(TAU*u),0)).addScaledVector(q,sizes[k]*sin(TAU*u)),
        (u,t,p,j,k)=>[0x924422,0xe58b25,0xffd85c,0xa95a1d][k]);
    }
  }
  return finish();
}
