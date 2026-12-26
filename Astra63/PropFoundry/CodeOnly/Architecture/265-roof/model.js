import * as THREE from 'three';

// 기와 경사 지붕. 4 m wide and 4 m horizontal run, ascending 30° toward -Z.
// Front eave at z=+2, underside y=0. Ridge cut z=-2, rise 4*tan(30°).
// Repeat at dx=4. For a gable pair, rotate the mate by pi about Y and move dz=-4.
export const view=[.59,.45,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='기와 경사 지붕';
  const C=hex=>new THREE.Color(hex);
  const {PI,cos,sin}=Math;
  const slope=Math.tan(PI/6);
  let seed=115324;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const pick=arr=>arr[Math.floor(rand()*arr.length)];

  // Grain and kiln washes keep the important forms in the geometry.
  function surfaceMap(type){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'), w=c.width=type==='oak'?768:384, h=c.height=256;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#efebe4';
    ctx.fillRect(0,0,w,h);
    if(type==='oak'){
      for(let i=0;i<315;i++){
        const y=rand()*h,a=range(2,13),x=rand()*w;
        ctx.strokeStyle=rand()<.55?'rgba(85,51,31,.18)':'rgba(255,244,220,.35)';
        ctx.lineWidth=range(.6,3.4);
        ctx.beginPath();ctx.moveTo(-25,y);
        ctx.bezierCurveTo(x*.4,y-a,x,y+a*1.2,w+25,y);
        ctx.stroke();
      }
      for(let j=0;j<16;j++){
        const x=rand()*w,y=rand()*h;
        ctx.save();ctx.translate(x,y);ctx.rotate(range(-.07,.07));
        for(const r of [2,6,11,17]){
          ctx.strokeStyle='rgba(85,45,30,.26)';
          ctx.beginPath();ctx.ellipse(0,0,r*1.9,r*.47,0,0,2*PI);ctx.stroke();
        }
        ctx.restore();
      }
    }else{
      for(let i=0;i<165;i++){
        const x=w*rand(), y=h*rand(),r=range(12,64);
        const tint=ctx.createRadialGradient(x,y,0,x,y,r);
        tint.addColorStop(0,rand()<.5?'rgba(91,63,41,.14)':'rgba(255,255,255,.38)');
        tint.addColorStop(1,'rgba(243,239,227,0)');
        ctx.fillStyle=tint; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      for(let i=0;i<790;i++){
        const x=w*rand(), y=h*rand();
        ctx.strokeStyle=rand()<.5?'rgba(91,51,35,.11)':'rgba(255,255,250,.43)';
        ctx.lineWidth=range(.43,1.45);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+range(-2,2),y+range(1,16)); ctx.stroke();
      }
    }
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const meshData=[];
  function material(name,roughness,map=null,metalness=0){
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness,map,metalness});
    mat.name=name;
    const batch={mat,p:[],c:[],uv:[],i:[]};
    meshData.push(batch);
    return batch;
  }
  const clay=material('Cinnamon terracotta pantiles',.74,surfaceMap('clay'));
  const timber=material('Quarter-sawn chestnut',.79,surfaceMap('oak'));
  const metal=material('Weathered square-cut nails',.44,null,.52);
  const shade=(col,s)=>col.clone().multiplyScalar(s);
  function vert(m,[x,u,h],c,uv){
    m.p.push(x,u*slope+h,2-u);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(...uv);
    return m.p.length/3-1;
  }
  function join(m,a,b,closed=false){
    for(let i=0;i<a.length-(closed?0:1);i++){
      const j=(i+1)%a.length;
      m.i.push(a[i],a[j],b[j],a[i],b[j],b[i]);
    }
  }
  function quad(m,a,b,c,d,col,uv){
    const ids=[a,b,c,d].map((p,i)=>vert(m,p,col,uv[i]));
    m.i.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  // Bevelled framing sawn flush to the vertical module boundaries.
  function beam(long,lo,hi,mid,width,low,high,bevel,tint){
    const a=mid-width/2,b=mid+width/2,r=bevel;
    const profile=[[a+r,low],[b-r,low],[b,low+r],[b,high-r],[b-r,high],[a+r,high],[a,high-r],[a,low+r]];
    const colors=[.75,1.18,.95,1.28,1,.99,.83,.86];
    const base=C(tint);
    const point=(s,[t,y])=>long?[t,s,y]:[s,t,y];
    const uv0=rand(),uv1=rand();
    for(let i=0;i<8;i++){
      const p=profile[i],q=profile[(i+1)%8];
      const length=Math.hypot(q[0]-p[0],q[1]-p[1])/.53;
      const start=uv0,end=uv0+(hi-lo)/3;
      quad(timber,point(lo,p),point(hi,p),point(hi,q),point(lo,q),shade(base,colors[i]),
        [[start,uv1],[end,uv1],[end,uv1+length],[start,uv1+length]]);
    }
    for(const s of [lo,hi]){
      const cs=shade(base,s===lo?1.06:.74);
      const center=vert(timber,point(s,[mid,(high+low)*.5]),cs,[.6,.4]);
      const ids=profile.map(p=>vert(timber,point(s,p),shade(cs,.8),[.6+(p[0]-mid),.4+(p[1]-low)*2]));
      for(let j=0;j<8;j++)timber.i.push(center,ids[j],ids[(j+1)%8]);
    }
  }
  // Plank soffit. Slat gaps stop under the lip of the next course.
  for(let k=0;k<14;k++){
    beam(false,-2,2,(k+.5)*4/14,4/14,.178,.247,.006,pick([0x915839,0xa0633b,0x845437,0x9c643d]));
  }
  beam(false,-2,2,.142,.099,.014,.189,.012,0x945432);
  beam(false,-2,2,3.928,.144,.014,.189,.012,0x673a28);
  beam(false,-2,2,.032,.064,.183,.259,.007,0xc38448);
  for(const x of [-1.939,1.939])beam(true,0,4,x,.122,0,.186,.011,0x7e462a);

  function rivet(x,u,h,r){
    let ring;
    for(const [k,d,c] of [[1,.001,0x291e1a],[.96,-.008,0x6f5040],[.68,-.015,0xa7896b]]){
      const ids=[];
      for(let i=0;i<8;i++){
        const a=i*PI/4+PI/8;
        ids.push(vert(metal,[x+r*k*cos(a),u+d,h+r*k*sin(a)],C(c),[.5+.5*cos(a),.5+.5*sin(a)]));
      }
      if(ring)join(metal,ring,ids,true);
      ring=ids;
    }
    for(let i=1;i<7;i++)metal.i.push(ring[0],ring[i],ring[i+1]);
  }
  for(let j=0;j<6;j++){
    const x=(j+.5)*4/6-2;
    beam(true,.019,3.89,x,.158,0,.181,.013,pick([0xab6941,0x9c5b34,0xa8643d]));
    rivet(x,.019,.099,.019);
  }
  // One compound roll and pan per width. The roll has a distinct unglazed lip
  // and a faintly darker, sheltered skirt beneath the next overlapping row.
  const warm=[0xbc5536,0xc6603d,0xd5804b,0xbe5932,0xb14d35,0xc3643e,0xbd5e3d,0xca6544,0xd17549];
  const arc=[[0,0,.85],[.115,.006,.81],[.226,.017,.54],[.229,.04,.59],[.26,.061,.95],[.308,.109,.96],
    [.403,.136,1.06],[.5,.143,1.08],[.597,.136,1],[.692,.109,.94],[.74,.061,.96],[.771,.04,.63],
    [.774,.017,.54],[.885,.006,.81],[1,0,.85]];
  const pitch=4/12, stride=4/11;
  const courses=Array.from({length:12},(_,j)=>Array.from({length:13},(_,i)=>j===0?0:j===11?4:j*stride+range(-.008,.008)));
  for(const row of courses) row[12]=row[0];
  for(let j=0;j<11;j++)for(let i=0;i<12;i++){
    const x0=-2+pitch*i, tint=C(pick(warm)).multiplyScalar(range(.91,1.05));
    const v=rand(),u=rand(),vary=range(-.007,.007);
    let previous;
    const sections=[
      // Distance up the course, vertical height, roll factor, value.
      [0,.238,.82,.16],[0,.296,.99,.52],[.018,.319,1,1.08],
      [.052,.324,1,1.37],[.15,.314,.985,1.02],[.84,.269,.874,.82],[1,.254,.86,.34]
    ];
    for(const [t,h,k,value] of sections){
      const row=arc.map(([f,dh,paint])=>{
        const start=courses[j][i]+f*(courses[j][i+1]-courses[j][i]);
        const end=courses[j+1][i]+f*(courses[j+1][i+1]-courses[j+1][i]);
        const depth=start+(end-start)*t;
        const y=h+(dh*k+vary*sin(f*PI)*(.93+.07*t));
        return vert(clay,[x0+pitch*f,depth,y],shade(tint,paint*value),[u+f*.52,v+t*.72]);
      });
      if(previous)join(clay,previous,row);
      previous=row;
    }
    if(j===0){
      // Hollow, fired-clay noses. The soffit closes the arches just behind them.
      const a=arc.map(([f,dh])=>vert(clay,[x0+pitch*f,0,.238+dh*.82+vary*sin(f*PI)*.93],shade(tint,.33),[f,0]));
      const b=arc.map(([f,dh])=>vert(clay,[x0+pitch*f,.062,.232+dh*.75],shade(tint,.14),[f,.1]));
      join(clay,b,a);
      const c=arc.map(([f])=>vert(clay,[x0+pitch*f,.062,.226],shade(tint,.19),[f,.2]));
      join(clay,c,b);
    }
    if(j===10){
      const a=arc.map(([f])=>vert(clay,[x0+pitch*f,4,.233],shade(tint,.41),[f,0]));
      join(clay,previous,a);
    }
    if(i===0||i===11){
      const f=i===0?0:1;
      let row;
      for(const [t,h,,value] of sections.slice(1)){
        const a=courses[j][i+f], b=courses[j+1][i+f], s=a+t*(b-a);
        const next=[vert(clay,[x0+pitch*f,s,.243],shade(tint,.41),[0,t]),
          vert(clay,[x0+pitch*f,s,h],shade(tint,.72*value),[.12,t])];
        if(row)join(clay,row,next);
        row=next;
      }
    }
  }
  for(const {mat,p,c,uv,i} of meshData){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
