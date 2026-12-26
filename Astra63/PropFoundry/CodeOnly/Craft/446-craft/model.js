import * as THREE from 'three';

// 가죽 무두질 틀 • front faces +Z. The hide is tensioned between four
// greenwood spars. Feet rest at y=0, with a roughly 1.9 x .87 m footprint.
export const view=[.43,.249,1];

const {sin,cos,abs,sqrt,min,max,hypot,exp}=Math;
const PI=Math.PI,TAU=PI*2;
const pt=(...p)=>new THREE.Vector3(...p);
const col=n=>new THREE.Color(n);
const mul=(c,s)=>c.clone().multiplyScalar(s);
const blend=(a,b,t)=>a.clone().lerp(b,t);
const clip=x=>max(0,min(1,x));
const seeded=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);

// Water blooms, scraping marks and pores are painted into the grain itself.
function finish(leather){
  const rnd=seeded(leather?441:834);
  const canvas=document.createElement('canvas');
  const w=canvas.width=leather?640:512, h=canvas.height=leather?640:256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=leather?'#e7ddd1':'#ede2d6';ctx.fillRect(0,0,w,h);
  if(leather){
    for(let i=0;i<340;i++){
      const r=24+rnd()*99, x=rnd()*w,y=rnd()*h;
      const wash=ctx.createRadialGradient(x,y,0,x,y,r);
      wash.addColorStop(0,i%2?'rgba(255,253,240,.28)':'rgba(164,90,54,.112)');
      wash.addColorStop(1,i%2?'rgba(255,252,240,0)':'rgba(178,92,63,0)');
      ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<360;i++){
      const x=rnd()*w,y=rnd()*h;
      const n=2+4*rnd(),A=(rnd()-.5)*.88;
      const L=14+rnd()*68;
      ctx.save();ctx.translate(x,y);ctx.rotate(A);
      for(let j=0;j<n;j++){
        const d=rnd()*18, s=L*(.51+rnd()*.57);
        ctx.fillStyle=j%2?'rgba(255,243,213,.123)':'rgba(134,74,49,.063)';
        ctx.beginPath();ctx.moveTo(d,0);ctx.quadraticCurveTo(d+6,s*.5,d-1,s);
        ctx.quadraticCurveTo(d+3,s*.5,d,0);ctx.fill();
      }
      ctx.restore();
    }
    for(let i=0;i<13000;i++){
      ctx.fillStyle=i%2?'rgba(71,44,32,.094)':'rgba(255,253,231,.28)';
      ctx.fillRect(w*rnd(),h*rnd(),.35+rnd()*1.04,.45+rnd());
    }
    for(let i=0;i<23;i++){
      const x=rnd()*w,y=rnd()*h,dx=(rnd()-.5)*89,dy=15+rnd()*60;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+dx*.43+2,y+dy*.35);
      ctx.lineTo(x+dx*.59,y+dy*.64);
      ctx.lineTo(x+dx,y+dy);
      ctx.strokeStyle='rgba(132,62,38,.42)';ctx.lineWidth=2.24;ctx.stroke();
      ctx.translate(1.1,-1);ctx.strokeStyle='rgba(255,245,203,.78)';
      ctx.lineWidth=1.37;ctx.stroke();ctx.translate(-1,1);
    }
  }else{
    for(let i=0;i<390;i++){
      const x=rnd()*w,y=rnd()*h,r=rnd()*.9+.23,l=rnd()*180+22;
      ctx.fillStyle=i%4===0?'rgba(255,251,208,.25)':i%2?'rgba(111,68,43,.26)':'rgba(115,70,42,.14)';
      for(const f of [0,-w]){
        ctx.beginPath();
        for(let j=0;j<=22;j++){
          const t=j<11?j/11:2-j/11,p=x+t*l+f;
          const v=y+1.65*sin(p/w*TAU*2+y*.04)+1.73*cos(p/w*TAU-y*.08);
          ctx.lineTo(p,v+sin(PI*t)*r*(j>11?1.52:-.75));
        }
        ctx.fill();
      }
    }
    for(let j=0;j<6;j++){
      const x=51+rnd()*(w-102),y=15+rnd()*(h-30);
      for(let i=1;i<=3;i++){
        ctx.strokeStyle='rgba(100,54,33,.41)';ctx.lineWidth=1.31;
        ctx.beginPath();ctx.ellipse(x,y,i*6,i*2,.021,0,TAU);ctx.stroke();
      }
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='가죽 무두질 틀';
  const rnd=seeded(76);
  const batches=[];
  function material(name,roughness,metalness,map){
    const b={p:[],uv:[],c:[],mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map:map||null})};
    batches.push(b);return b;
  }
  const wood=material('Split ash • scraped bark and growth lines',.78,.01,finish(false));
  const sawn=material('Hand-sawn ash end grain',.78,.01);
  const cord=material('Hemp cord • looped lashings',.92,0);
  const binding=material('Saddle-brown rawhide straps',.68,.01);
  const hide=material('Vegetable-tanned hide • grain and flesh',.784,0,finish(true));
  const iron=material('Hand-forged iron pins and straps',.46,.48);
  const ochre=col(0xe4ad5e),straw=col(0xf1ce88),umber=col(0x5d3220);
  const brown=col(0x914831),chestnut=col(0x904f2d),steel=col(0x485056);
  function tri(batch,a,b,c,colors,uv){
    for(const [j,p] of [a,b,c].entries()){
      const C=Array.isArray(colors)?colors[j]:colors;
      batch.p.push(p.x,p.y,p.z);batch.c.push(C.r,C.g,C.b);
      if(uv)batch.uv.push(...uv[j]);else batch.uv.push(.5+p.x*.637,.5+(p.y-1.11)*.637);
    }
  }
  function quad(batch,a,b,c,d,colors,uv){
    const k=Array.isArray(colors)?colors:[colors,colors,colors,colors];
    tri(batch,a,b,c,k.slice(0,3),uv?.slice(0,3));
    tri(batch,a,c,d,[k[0],k[2],k[3]],uv&&[uv[0],uv[2],uv[3]]);
  }
  const place=(o,X,a,Y,b)=>o.clone().addScaledVector(X,a).addScaledVector(Y,b);
  function basis(axis){
    const X=pt(...(abs(axis.z)>.91?[0,1,0]:[0,0,1])).cross(axis).normalize();
    return [X,axis.clone().cross(X).normalize()];
  }
  // A turned or hand-hewn spar with bevel cuts and a slightly bowed shaft.
  function spar(A,B,r,color,{batch=wood,n=12,taper=0,warp=.004,depth=1,bevel=.009,profile=null,steps=5}={}){
    const Z=B.clone().sub(A).normalize();
    const [X,Y]=basis(Z), L=A.distanceTo(B);
    const dist=[0],phase=TAU*rnd(),u0=rnd(),v0=rnd();
    const pts=profile||Array.from({length:n},(_,j)=>{
      const a=TAU*(j+.5)/n;
      const k=batch===wood?.96+.088*rnd():1;
      return [cos(a)*k,sin(a)*k];
    });
    n=pts.length;
    for(let j=0;j<=steps;j++)dist.push(bevel+(L-bevel*2)*j/steps);
    dist.push(L);
    const variation=Array.from({length:n},()=>batch===wood?.805+rnd()*.249:1);
    let prev,cu,prevShade;
    for(let i=0;i<dist.length;i++){
      const s=dist[i],t=s/L,cap=!i||i===dist.length-1;
      const radius=r*(1+taper*(t-.5))-(cap?bevel*.71:0);
      const centre=place(blend(A,B,t),X,warp*sin(t*PI)*cos(phase),Y,warp*sin(t*TAU));
      const row=pts.map(([x,y])=>place(centre,X,x*radius,Y,y*radius*depth));
      const u=u0+s*.735;
      const shade=(.55+.45*clip(centre.y/.58))*(batch===wood?.94+.094*sin(t*5+phase):1);
      if(prev){
        for(let j=0;j<n;j++){
          const k=(j+1)%n, v=v0+j/n,V=v0+(j+1)/n;
          const f=(i===1||cap?1.24:1)*variation[j];
          const c0=mul(color,f*prevShade),c1=mul(color,f*shade);
          quad(batch,prev[j],prev[k],row[k],row[j],[c0,c0,c1,c1],[[cu,v],[cu,V],[u,V],[u,v]]);
        }
      }
      if(cap){
        const C=batch===wood?mul(ochre,.68*shade):mul(color,shade);
        const side=batch===wood?sawn:batch;
        for(let j=0;j<n;j++){
          const k=(j+(i?1:n-1))%n;
          if(batch===wood){
            const inner=(index,r)=>blend(centre,row[index],r+.038*sin(phase+TAU*index/n));
            const m=inner(j,.62),p=inner(k,.62);
            const o=inner(j,.536),q=inner(k,.536);
            const u=inner(j,.28),v=inner(k,.28);
            quad(side,row[j],row[k],p,m,C);
            quad(side,m,p,q,o,mul(C,.57));
            quad(side,o,q,v,u,mul(C,.823));
            tri(side,centre,u,v,mul(C,.62));
          }else tri(side,centre,row[j],row[k],C);
        }
      }
      prev=row;cu=u;prevShade=shade;
    }
  }
  const square=[[-.8,-1],[.8,-1],[1,-.8],[1,.8],[.8,1],[-.8,1],[-1,.8],[-1,-.8]];
  const pin=(x,y,z,f,r=.025)=>spar(pt(x,y,z),pt(x,y,z+.026*f),r,steel,{batch:iron,steps:1,n:8,bevel:.005,warp:0});
  const CY=1.116,side=.792,bar=.821,Zp=-.034,Zb=.064;
  for(const f of [-1,1]){
    const x=f*side;
    spar(pt(x,.077,Zp),pt(x,2.081+f*.025,Zp),.068,chestnut,{n:13,taper:-.093,steps:10});
    spar(pt(-.94,CY+bar*f,Zb),pt(.942,CY+bar*f,Zb),.0595,col(f>0?0xad6733:0x9e5730),{steps:9});
    // Two mortised skids. Their bottom faces set the placement plane.
    spar(pt(x,.064,-.442),pt(x,.064,.442),.093,coarse(f),{profile:square,depth:.064/.093,warp:0,steps:4,bevel:.011});
    for(const t of [1,-1]){
      spar(pt(x,.55,Zp+.032*t),pt(x,.106,Zp+(t===1?.415:.368)*t),.043,col(0x965026),{profile:square,depth:.923,steps:2,bevel:.008,warp:0});
      const z=Zp+.326*t;
      spar(pt(x,.064,z-.021),pt(x,.064,z+.021),.098,steel,{batch:iron,profile:square,depth:.65,bevel:.005,steps:1,warp:0});
      // Pins through the braces, visible on either side.
      for(const h of [-1,1]){
        const centre=Zp+(t===1?.335:.298)*t;
        spar(pt(x+.038*h,.199,centre),pt(x+.058*h,.199,centre),.014,steel,{batch:iron,n:7,bevel:.004,warp:0,steps:1});
      }
    }
    pin(x,.171,.019,1,.018);
  }
  function coarse(f){return col(f>0?0x84412a:0x844629);}

  // Parallel-transported sections keep the fine ropes round as they pass
  // through the punched holes and turn around the spars.
  function strand(P,r,batch,color,n=6,closed=true){
    const m=P.length;
    const axis=P.map((p,i)=>{
      const j=i===0?(closed?m-1:0):i-1,k=i===m-1?(closed?0:m-1):i+1;
      return P[k].clone().sub(P[j]).normalize();
    });
    let X=basis(axis[0])[0];
    const rows=[];
    for(let i=0;i<m;i++){
      const Z=axis[i];
      X=X.clone().addScaledVector(Z,-X.dot(Z)).normalize();
      const Y=Z.clone().cross(X).normalize();
      const R=typeof r==='number'?r:r[i];
      rows.push(Array.from({length:n},(_,j)=>place(P[i],X,cos(j*TAU/n)*R,Y,sin(j*TAU/n)*R)));
    }
    for(let i=0;i<(closed?m:m-1);i++){
      const k=(i+1)%m;
      for(let j=0;j<n;j++){
        let l=(j+1)%n;
        const f=1+.113*cos(1.9*j+i*1.58);
        quad(batch,rows[i][j],rows[i][l],rows[k][l],rows[k][j],mul(color,f));
      }
    }
    if(!closed)for(const k of [0,m-1])for(let i=0;i<n;i++){
      tri(batch,P[k],rows[k][i],rows[k][(i+(k?1:n-1))%n],color);
    }
  }
  const tied=col(0xa55c2c);
  for(const sx of [1,-1])for(const sy of [1,-1]){
    const x=sx*side,y=CY+sy*bar;
    for(const d of [1,-1]){
      // Rawhide wraps in a cross lashing, over the crossbar and behind the upright.
      for(let i=-1;i<=1;i++){
        const a=i*.021;
        const loop=[];
        for(let j=0;j<16;j++){
          const theta=j*TAU/16;
          const v=.092*cos(theta);
          loop.push(pt(x+v+a,y+d*(v-a),.014+(.14+(d<0?.018:0))*sin(theta)));
        }
        strand(loop,.0126,binding,d>0?brown:tied,7);
      }
    }
    pin(x,y,Zb+.052,1,.025);
  }
  // Contour points are also tension stations. Each lists the attachment
  // on either the horizontal crossbar or one side pole.

  const half=[
    [.143,.693,'top',.129],[.234,.551,'top',.269],
    [.355,.486,'top',.43],[.575,.642,'top',.622],
    [.641,.533,'side',.608],[.479,.351,'side',.423],
    [.431,.181,'side',.214],[.465,.008,'side',.021],
    [.477,-.176,'side',-.177],[.476,-.304,'side',-.369],
    [.639,-.556,'side',-.498],[.579,-.637,'base',.621],
    [.353,-.496,'base',.425],[.159,-.562,'base',.215]
  ];
  const pattern=[[.002,.691,'top',0],...half,[.034,-.662,'base',0],...half.slice().reverse().map(([x,y,e,a])=>[-x,y,e,e==='side'?a:-a])];
  const anchors=pattern.map(([x,y,e,a])=>{
    const p=pt(x+(rnd()-.5)*.032,y+(rnd()-.5)*.045,0);
    const pole=e==='side'?pt(Math.sign(x)*side,CY+a,Zp):pt(a,CY+bar*(e==='top'?1:-1),Zb);
    return {p,pole,sideways:e==='side'};
  });
  const M=8,N=M*anchors.length;
  // Maintain the angular order through the deep underarm scallops.
  let prior=-1;
  const directions=anchors.map(({p},i)=>{
    const R=p.length(),a=Math.atan2(p.x,p.y);
    const t=max(prior+.101,a+(i>0&&a<0?TAU:0));
    p.set(R*sin(t),R*cos(t),0);prior=t;
    return t;
  });
  const outline=new THREE.CatmullRomCurve3(anchors.map(a=>a.p),true,'catmullrom',.328);
  const rim=Array.from({length:N},(_,i)=>{
    const a=outline.getPoint(i/N);
    const j=Math.floor(i/M),fraction=(i%M)/M;
    const t=directions[j]*(1-fraction)+(directions[j+1]??TAU+directions[0])*fraction;
    const R=a.length()*(1-.017*(1-cos(i*TAU/M))+.004*sin(i*1.719));
    return pt(R*sin(t),R*cos(t),0);
  });
  const burnt=col(0x733b23),tan=col(0xb46333),buff=col(0xf2b76b),suede=col(0xe2b475);
  const rings=[0,.183,.355,.526,.676,.802,.907,-.094,-.063,-.044,-.025,-.011,-.00001];
  const face=[],back=[];
  function skin(i,k){
    const edge=rim[i],L=edge.length(),a=rings[k],arm=a<0?-a:L-(L-.094)*a*a-.338*a*(1-a);
    const theta=TAU*i/N,angle=Math.atan2(edge.x,edge.y);
    const weight=clip((L-arm)/L*1.67);
    const A=theta+Math.atan2(sin(angle-theta),cos(angle-theta))*weight;
    const p=pt((L-arm)*sin(A),(L-arm)*cos(A),0);
    const station=Math.round(i/M),ds=i-station*M;
    if(abs(ds)<=1&&abs(k-9)<=1){
      // Eight-sided real cutouts, two edges wide. The lacing passes through them.
      const T=anchors[station%anchors.length].p;
      const radial=T.clone().normalize(),U=pt(radial.y,-radial.x,0);
      const scale=.0137/max(1,hypot(k-9,ds));
      p.copy(T).addScaledVector(radial,-.044+(k-9)*scale).addScaledVector(U,ds*scale);
    }
    const {x,y}=p;
    const q=clip(1-arm/L);
    const ph=TAU*i/M;
    const tension=exp(-arm*10)*q;
    const strain=cos(ph+.36*sin(2*ph)*q);
    const pull=.011*tension*strain+.0045*sin(2*ph)*tension;
    const wave=.014*sin(x*7+y*5)+.024*cos(x*3.6-y*4.1)-.016*sin(x*5.6-y*3.4);
    const dimple=abs(k-9)<=1&&abs(ds)<=1;
    const z=.02+wave*.72+(.017*cos(theta*7)+.009*sin(theta*13))*q**3.7+pull+(dimple?.006:0);
    const patch=clip(.376+.188*cos(13*y+sin(9*x))+.134*sin(19*x-4*y)+.161*cos(4*x-5*y));
    const light=1+.101*sin(12*x+7*y)+.049*sin(23*y-14*x)-.081*cos(19*x+13*y);
    const edgeColor=clip((q-.681)/.244);
    let C=blend(tan,buff,clip(patch*.485+.668*edgeColor));
    if(k===11)C.lerp(burnt,.389);
    if(k===12)C.lerp(burnt,.57);
    if(dimple)C.lerp(burnt,.84);
    const vellum=blend(suede,buff,.51*patch);
    if(k===12||dimple)vellum.lerp(burnt,.71);
    const gain=light*(1+.124*tension*sin(ph*1.9)+.093*strain*q**5);
    const thickness=.0055+.0026*q;
    return [{p:pt(x,CY+y,z+thickness),c:mul(C,gain)},{p:pt(x,CY+y,z-thickness),c:mul(vellum,gain)}];
  }
  for(let i=0;i<N;i++){
    face.push([]);back.push([]);
    for(let k=0;k<rings.length;k++){
      const [a,b]=skin(i,k);face[i].push(a);back[i].push(b);
    }
  }
  const fabric=(a,b,c)=>tri(hide,a.p,b.p,c.p,[a.c,b.c,c.c]);
  const edgeWall=(i,k,j,l)=>quad(hide,face[i][k].p,back[i][k].p,back[j][l].p,face[j][l].p,burnt);
  for(let i=0;i<N;i++){
    const j=(i+1)%N;
    for(let k=0;k<rings.length-1;k++){
      const h=k+1;
      if((k===8||k===9)&&(i%M===7||i%M===0)){
        if(k===8)edgeWall(j,k,i,k);
        if(k===9)edgeWall(i,h,j,h);
        if(i%M===7)edgeWall(i,k,i,h);
        if(i%M===0)edgeWall(j,h,j,k);
        continue;
      }
      if(k){
        fabric(face[i][k],face[j][k],face[j][h]);
        fabric(back[i][k],back[j][h],back[j][k]);
      }
      fabric(face[i][k],face[j][h],face[i][h]);
      fabric(back[i][k],back[i][h],back[j][h]);
    }
    edgeWall(j,12,i,12);
  }
  anchors.forEach(({pole,sideways},i)=>{
    const hole=blend(face[i*M][9].p,back[i*M][9].p,.5);
    const d=sideways?pt(Math.sign(pole.x),0,0):pt(0,Math.sign(pole.y-CY),0);
    const across=pt(-d.y,d.x,0);
    const radius=sideways?.077:.068;
    const width=.026+rnd()*.025;
    const P=[hole,hole.clone().add(pt(0,0,.025))];
    for(let j=0;j<=10;j++){
      const phi=PI*(-.173+j*.1346);
      const p=place(pole,d,radius*sin(phi),across,width*cos(phi));
      p.z+=radius*cos(phi);
      P.push(p);
    }
    P.push(hole.clone().add(pt(0,0,-.025)));
    strand(P,.0082,cord,mul(straw,.81+.16*rnd()),6);
  });
  // The lashings have tied-off ends on opposite corners.
  for(const f of [1,-1]){
    const x=f*.835,y=CY+bar*f;
    const loop=[];
    for(let j=0;j<14;j++){
      const a=TAU*j/14;
      loop.push(pt(x+.03*cos(a),y-.04+.017*sin(a),.101+.039*sin(a)));
    }
    strand(loop,.014,binding,umber,7);
    for(const s of [1,-1]){
      const crv=new THREE.CatmullRomCurve3([
        pt(x,y-.042,.112),pt(x+.024*s,y-.077,.159),
        pt(x+.033*s,y-.122,.156),pt(x+.03*s+.014*f,y-.167,.166),
        pt(x+.049*s+.011*f,y-(s<0?.214:.193),.149)
      ]);
      strand(crv.getPoints(10),Array.from({length:11},(_,j)=>.0118-.00051*j),binding,s<0?brown:tied,6,false);
    }
  }

  for(const {mat,p,c,uv} of batches){
    const g=new THREE.BufferGeometry();
    const attrs=[['position',p,3],['uv',uv,2],['color',c,3]];
    if(mat===hide.mat){
      const ids=new Map(),indices=[],verts=[];
      for(let i=0;i<p.length;i+=3){
        const key=[p[i],p[i+1],p[i+2],c[i]].map(x=>Math.round(100000*x)).join(',');
        if(!ids.has(key)){ids.set(key,ids.size);verts.push(i/3);}
        indices.push(ids.get(key));
      }
      for(const [key,data,size] of attrs){
        const list=[];
        for(const j of verts)for(let k=0;k<size;k++)list.push(data[j*size+k]);
        g.setAttribute(key,new THREE.Float32BufferAttribute(list,size));
      }
      g.setIndex(indices);
    }else for(const [key,data,size] of attrs)g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
