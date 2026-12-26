import * as THREE from 'three';

// 자이언트 세쿼이아 — Sequoiadendron giganteum. Mature, with an old fire scar.
// The pivot is at the centre of the root collar, in metres.
export const view=[.392,.208,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='자이언트 세쿼이아';
  const {sin,cos,PI,pow,abs,sqrt,max,min,exp,atan2}=Math,tau=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=v=>new THREE.Color(v);
  const run=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const dir=a=>V(sin(a),0,cos(a)),up=V(0,1,0);
  const mix=(a,b,t)=>a+(b-a)*t, sat=t=>max(0,min(t,1));
  let seed=71460575;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const between=(lo,hi)=>mix(lo,hi,random());
  const data=[];
  function material(name,roughness){
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const batch={mat,pos:[],nor:[],rgb:[],uv:[],wind:[]};
    data.push(batch);
    return batch;
  }
  const bark=material('Sequoia • fibrous cinnamon bark',.91);
  const wood=material('Weathered broken limbs',.85);
  const leaves=material('Overlapping evergreen sprays',.82);
  function point(p,c,w){return {p,c,w:sat(w)}}
  function vertex(m,a,n,u,v){
    m.pos.push(a.p.x,a.p.y,a.p.z);
    m.nor.push(n.x,n.y,n.z);
    m.rgb.push(a.c.r,a.c.g,a.c.b);
    m.uv.push(u,v);
    m.wind.push(a.w);
  }
  // Closed section strips with continuous seam normals. Foliage retains
  // some of the plane differences while the wood rounds over the ridges.
  function strip(m,rows,facets=0,tiling=1,tips=false){
    const h=rows.length,n=rows[0].length;
    for(let j=0;j<h;j++)for(let i=0;i<n;i++){
      const da=rows[j][(i+1)%n].p.clone().sub(rows[j][(i+n-1)%n].p);
      const db=rows[min(j+1,h-1)][i].p.clone().sub(rows[max(0,j-1)][i].p);
      rows[j][i].n=da.cross(db).normalize();
    }
    function tri(i,j,k,l,o,p){
      const a=rows[j][i%n],b=rows[l][k%n],c=rows[p][o%n];
      const f=facets?b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize():null;
      const normal=q=>f?q.n.clone().lerp(f,facets).normalize():q.n;
      vertex(m,a,normal(a),i/n*tiling,j/(h-1));
      vertex(m,b,normal(b),k/n*tiling,l/(h-1));
      vertex(m,c,normal(c),o/n*tiling,p/(h-1));
    }
    if(tips){rows[0][0].n=V(0,-1,0);rows[h-1][0].n=V(0,1,0)}
    for(let j=0;j<h-1;j++)for(let i=0;i<n;i++){
      if(tips&&j===0)tri(0,j,i+1,j+1,i,j+1);
      else if(tips&&j===h-2)tri(i,j,i+1,j,0,j+1);
      else{tri(i,j,i+1,j,i,j+1);tri(i+1,j,i+1,j+1,i,j+1)}
    }
  }
  // Fine longitudinal strands are deliberately much quieter than the
  // fluted silhouette. The broad bark colours live on the mesh.
  function fibres(){
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f2ece6';ctx.fillRect(0,0,256,512);
    for(let j=0;j<351;j++){
      const x=between(-9,265),y=between(-172,508);
      const w=between(.45,2.5),h=between(24,178),t=between(-4,4);
      ctx.fillStyle=j%3===0?'rgba(255,250,234,.81)':'rgba(96,61,54,.20)';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+t,y+h*.29,x-t+w,y+h*.69,x+t,y+h);
      ctx.bezierCurveTo(x-t-w,y+h*.69,x+t-w,y+h*.29,x,y);
      ctx.fill();
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Long split bark fibres';tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }
  bark.mat.map=fibres();
  const spine=y=>V(.48*sin(.124*y)-.019*y+.00031*y*y,y,
    .27*sin(.171*y)+.41*sin(.087*y)-.01*y);
  const trunkWind=y=>.215*pow(max(0,y-4)/60,2.24);
  const bole=[
    [0,6.52],[.44,6.22],[1.29,5.53],[2.58,4.91],[4.26,4.31],[5.91,3.997],
    [7.46,3.816],[8.87,3.71],[10.23,3.64],[12.8,3.55],[16.6,3.401],
    [20.4,3.23],[23.73,3.116],[27.61,2.968],[31.53,2.799],[35.9,2.65],
    [40.7,2.42],[45.71,2.067],[50.21,1.746],[54.96,1.31],[59.77,.756],[62.18,.257]
  ];
  function trunk(){
    const n=60;
    const rows=bole.map(([y,r],j)=>run(n,i=>{
      const a=tau*i/n;
      const t=a+.087*sin(y*.209+a*2)+.011*sin(.79*y+a*3);
      const theta=t+.26+.006*y;
      const base=exp(-y*.285);
      const ridges=cos(8*t+sin(3*t)*1.16)*.5+.5;
      const veins=cos(17*t+.5*sin(y*.191+4*t)+sin(7*a)*.61);
      const flake=.5*cos(26*a+y*.27)+.5*sin(31*a-.208*y);
      const flame=.443*pow(max(0,1-y/10.2),.81);
      const edge=abs(atan2(sin(a),cos(a)))-flame;
      const scar=sat(-edge/.122)*sat((10.28-y)/1.76);
      const roll=exp(-pow(edge/.092,2))*sat((11.6-y)/3.3);
      const swell=base*(.456*pow(ridges,2.31)-.13)+.065*sin(5*t+.16*y);
      const d=r*(1+swell+.047*veins+.029*flake+.128*roll-.36*scar);
      const v=spine(y).addScaledVector(dir(theta),d);
      v.y+=min(.392,.17*y)*(sin(4*a+y*.21)+.55*sin(9*t));
      const color=C(0xb7653b).lerp(C(0x643933),base*.71+.49*sat((y-20)/36))
        .lerp(C(0xdb7e40),.24*max(0,veins)+.27*roll)
        .lerp(C(0x5d302b),.38*sat(-veins)+.21*sat(-flake));
      color.multiplyScalar(.861+.164*veins+.125*flake+.113*ridges+.074*sin(5*a+y*.33));
      color.lerp(C(0x2e2223),scar*.98);
      return point(v,color,trunkWind(y));
    }));
    // Long, loose folds of old bark. Sample the bole itself for each side
    // of a fold so it returns to the fluting at both ends.
    for(let k=0;k<31;k++){
      const i=(k*17+4)%n,first=k%9,last=min(bole.length-2,first+4+k%6);
      const lines=[];
      for(let j=first;j<=last;j++){
        const q=(j-first)/(last-first),root=rows[j][i];
        const normal=root.p.clone().sub(spine(bole[j][0]));
        normal.y=0;normal.normalize();
        const f=pow(max(0,sin(q*PI)),.65);
        const width=.113+f*(.54+.18*cos(k*21.4));
        const roll=[-.016,.157,.087,-.016].map((amt,s)=>{
          const vec=rows[j][(i+(s<2?n-1:1))%n];
          const p=root.p.clone().lerp(vec.p,[width,.19*width,.23*width,width][s])
            .addScaledVector(normal,amt*f-.027);
          const c=root.c.clone().lerp(vec.c,s===0||s===3?width:width*.22)
            .multiplyScalar([.91,1.26,.81,.78][s]);
          return point(p,c,root.w);
        });
        lines.push(roll);
      }
      for(let j=0;j<lines.length-1;j++)for(let r=0;r<3;r++){
        const a=lines[j][r],b=lines[j][r+1],c=lines[j+1][r],d=lines[j+1][r+1];
        const normal=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
        normal.lerp(rows[first+j][i].p.clone().sub(spine(bole[first+j][0])).normalize(),.41).normalize();
        const v0=j/lines.length,v1=(j+1)/lines.length;
        for(const [m,s,t] of [[a,0,v0],[b,.21,v0],[c,0,v1],[c,0,v1],[b,.21,v0],[d,.21,v1]])
          vertex(bark,m,normal,s,t);
      }
    }
    rows.unshift(run(n,i=>point(dir(i*tau/n+.26).multiplyScalar(.006),C(0x533a2e),0)));
    strip(bark,rows,.137,5);
  }
  // A continuous frame along each bough avoids twisting its ridgelines.
  function limb(path,radii,wind0,wind1,dry=false,n=8){
    let ref=V(.31,.8,.14).normalize();
    const rows=path.map((v,j)=>{
      const axis=path[min(j+1,path.length-1)].clone().sub(path[max(j-1,0)]).normalize();
      const u=axis.clone().cross(ref).normalize();
      ref=u.clone().cross(axis).normalize();
      return run(n,i=>{
        const t=j/(path.length-1),a=i*tau/n;
        const offset=u.clone().multiplyScalar(sin(a)).addScaledVector(ref,cos(a));
        const bulge=1+.047*sin(5*a+j*.63)+.035*sin(2*a-j*.72);
        const p=v.clone().addScaledVector(offset,radii[j]*bulge);
        if(dry&&j===path.length-1){
          p.addScaledVector(axis,radii[j]*(.43*cos(3*a)+.32*sin(5*a)));
        }
        if(j===1&&n>=8)p.y+=min(0,offset.y)*radii[j]*.63;
        const c=C(dry?0x956046:0x9f522e).lerp(C(0x613326),sat(.62-offset.y)*.76)
          .multiplyScalar(.91+.193*sin(3*a+t)+.138*cos(4*a-t));
        return point(p,c,mix(wind0,wind1,t*t));
      });
    });
    strip(bark,rows,.14);
    if(dry){
      const outer=rows.at(-1),core=path.at(-1);
      const axis=core.clone().sub(path.at(-2)).normalize();
      const cap=[1,.72,.008].map((s,k)=>outer.map(q=>point(
        core.clone().lerp(q.p,s).addScaledVector(axis,.045*k),C([0x724432,0xdf9b5f,0x9b5e38][k]),wind1
      )));
      strip(wood,cap,.26);
    }
  }
  function plume(center,angle,r,h,cold,bright,wind){
    const d=dir(angle),s=dir(angle+PI*.5);
    const reach=between(1.13,1.53),drop=between(.172,.376),sway=between(-.27,.27);
    function pt(t,x,y,light,flex){
      const p=center.clone().addScaledVector(d,r*t).addScaledVector(s,r*(x+t*sway));
      p.y+=y*h;
      return point(p,cold.clone().lerp(bright,light),mix(wind,1,flex));
    }
    const ridge=pt(.818,0,.229,.91,.56);
    const edge=[
      pt(.224,0,.31,.84,.22),pt(.735,-.397,.036,.57,.58),
      pt(reach*.927,-.314,-drop*.75,.22,.893),pt(reach*.733,-.146,-drop*.164,.36,.714),
      pt(reach,0,-drop,.16,1),pt(reach*.761,.16,-drop*.28,.33,.73),
      pt(reach*.83,.327,-drop*.726,.19,.92),pt(.69,.383,.02,.46,.63)
    ];
    for(let i=0;i<8;i++){
      const a=edge[i],b=edge[(i+1)%8];
      const norm=a.p.clone().sub(ridge.p).cross(b.p.clone().sub(ridge.p)).normalize();
      norm.lerp(up,.38).normalize();
      vertex(leaves,ridge,norm,.5,.6);
      vertex(leaves,a,norm,i/8,0);vertex(leaves,b,norm,(i+1)/8,0);
    }
  }
  function spray(center,bearing,w,h,depth,warm,at){
    const n=8;
    const radial=dir(bearing),cross=dir(bearing+PI*.5);
    w*=1.08;depth*=1.09;
    const twist=between(-.36,.36),drift=between(.164,.63)*depth;
    const ends=run(n,i=>[between(.75,1.16),between(-.058,.058),i%2?0:1]);
    const tint=between(.667,1.017);
    const hues=[C(0x133c32),C(0x18513d),C(0x2a6e49),C(0x3b793e),C(0x61903e)];
    const high=[C(0x1c4535),C(0x29633e),C(0x4e883e),C(0x719b3c),C(0x97ad52)];
    const rings=[[-.356,.012,-.21],[-.134,1,-.14],[.114,.865,.14],
      [.3,.545,.56],[between(.451,.645),.014,1]];
    const rows=rings.map(([dy,rr,lean],j)=>run(n,i=>{
      const a=(i+j*.2)*tau/n+twist,[z,delta,lobe]=ends[i];
      const width=rr*z*(j===1?.796+lobe*.353:j===2?1.08-lobe*.173:1);
      const y=dy+(j===1?delta-.164*lobe:j===2?delta+.033*lobe:j===3?delta*1.3+.073*lobe:0);
      const p=center.clone().addScaledVector(cross,w*width*sin(a))
        .addScaledVector(radial,depth*width*cos(a)+lean*drift);
      p.y+=y*h;
      const c=hues[j].clone().lerp(high[j],sat(warm+.17*sin(2*a)))
        .multiplyScalar(tint*(1+.21*delta+.149*cos(a)+.08*lobe));
      return point(p,c,mix(at,.979,[0,.43,.54,.69,.95][j]));
    }));
    strip(leaves,rows,.382,1,true);
    const m=random()<.35?2:3;
    for(let k=0;k<m;k++){
      const a=bearing+k*2.178+between(-.63,.63);
      const cold=hues[1].clone().lerp(high[1],sat(warm)).multiplyScalar(tint);
      const sun=hues[4].clone().lerp(high[4],sat(warm)).multiplyScalar(tint*.956);
      plume(center,a,(w+depth)*.496,h,cold,sun,at);
    }
  }
  function tuft(base,a,s,w){
    const side=dir(a+PI/2),d=dir(a);
    const warm=.11+.74*sat((base.y-20)/43)+between(-.24,.14);
    const p=base.clone().addScaledVector(up,.74*s);
    spray(p,a,2.26*s,4.89*s,2.56*s,warm,w);
    for(const f of [-1,1]){
      const q=p.clone().addScaledVector(side,1.55*f*s).addScaledVector(d,between(-.69,.7)*s);
      q.y+=between(-.71,.46)*s;
      spray(q,a+f*.83,1.52*s,between(2.74,4.23)*s,1.97*s,warm-.09,w+.047);
    }
    const crown=p.clone().addScaledVector(d,-.76*s).addScaledVector(side,between(-.7,.7)*s);
    crown.y+=1.59*s;
    spray(crown,a+.27,1.47*s,3.73*s,1.83*s,warm+.12,w+.07);
  }
  function bough([angle,y,reach,lift,radius,size]){
    const a=angle*PI/180+.374;
    const d=dir(a),width=dir(a+PI*.5),origin=spine(y);
    const t0=trunkWind(y),t1=t0+.22;
    const elbow=between(-1.24,1.24);
    const segment=bole.findIndex(q=>q[0]>y);
    const [ly,lr]=bole[segment-1],[hy,hr]=bole[segment];
    const start=mix(lr,hr,(y-ly)/(hy-ly));
    const p=(r,rise,bend)=>origin.clone().addScaledVector(d,r)
      .addScaledVector(up,rise).addScaledVector(width,bend);
    const path=[p(start*.55,-.44,0),p(start*.931,-.18,0),p(start+.69,.27,0),
      p(.45*reach,.29*lift,elbow*.66),p(.63*reach,.59*lift,elbow),
      p(.81*reach,.69*lift,elbow*.68),p(.947*reach,.824*lift,elbow*.32),p(reach,lift,0)];
    limb(path,[1.71,1.40,1.02,.874,.695,.466,.288,.14].map(k=>k*radius),t0,t1,false,8);
    tuft(path.at(-1),a,size,t1);
    for(let j=0;j<2;j++){
      const i=4+j,from=path[i],f=(j?1:-1)*(cos(y)>.1?-1:1);
      const h=1.2+lift*between(.17,.52);
      const length=between(2.14,3.81)*size;
      const u=dir(a+f*between(.77,1.29));
      const tip=from.clone().addScaledVector(u,length).addScaledVector(up,h);
      const bend=from.clone().addScaledVector(u,length*.53).addScaledVector(up,h*.22);
      const branch=[from,bend,bend.clone().lerp(tip,.61).addScaledVector(d,.34),tip];
      limb(branch,[.655,.39,.26,.083].map(k=>k*radius),mix(t0,t1,(i/7)**2),t1+.08,false,6);
      tuft(tip,a+f*.96,size*between(.674,.95),t1+.08);
    }
  }
  trunk();
  // Ancient broken branch bases mark the clear lower bole.
  for(const [a,y,l,r] of [[1.866,13.39,5.11,.77],[-.841,17.26,5.94,.669],
    [3.4,16.38,4.42,.54],[.143,22.01,4.65,.67],[2.16,28.7,6.1,.64]]){
    const origin=spine(y),d=dir(a);
    const path=[[2.29,-.281],[3.36,.02],[l-.57,.63],[l,.84]].map(([dist,rise])=>
      origin.clone().addScaledVector(d,dist).addScaledVector(up,rise));
    limb(path,[1.62,1.17,.71,.53].map(k=>k*r),trunkWind(y),trunkWind(y)+.023,true,9);
  }
  // Bearing, collar elevation, horizontal reach, rise, girth and leaf scale.
  [
    [-87,21.6,10.83,4.16,.687,.91],[142,24.13,10.46,6.83,.71,.876],
    [69,25.6,12.62,5.45,.916,1.04],[-156,27.1,11.06,5.36,.74,1.07],
    [-45,29.6,9.178,7.817,.97,1.09],[-101,33.1,13.27,5.954,.94,1.05],
    [159,34.94,12.67,7.42,.844,1.04],[9,35.3,10.19,7.75,.914,1.038],
    [95,37.29,12.71,8.31,.923,1.08],[-141,39.23,11.13,6.56,.864,.944],
    [62,40.54,10.62,6.53,.691,.917],[-67,42.01,11.45,6.97,.846,1.148],
    [178,43.55,10.93,7.486,.79,1.02],[123,45.88,11.16,6.715,.71,1.11],
    [-18,46.85,8.52,7.606,.73,1.168],[-96,47.53,9.65,8.556,.82,1.15],
    [-151,48.6,9.024,8.35,.71,1.047],[64,49.74,9.387,7.418,.736,1.131],
    [-42,51.46,7.3,7.89,.624,1.024],[124,52.73,6.73,7.712,.69,1.069],
    [-136,53.1,6.317,7.51,.63,1.068],[17,55.32,4.98,6.09,.61,1.031]
  ].forEach(bough);
  tuft(spine(62.04),-.622,1.19,.379);
  for(const {mat,pos,nor,rgb,uv,wind} of data){
    const g=new THREE.BufferGeometry();
    for(const [key,rows,n] of [['position',pos,3],['normal',nor,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(rows,n));
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;group.add(mesh);
  }
  return group;
}
