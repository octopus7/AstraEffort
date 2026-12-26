import * as THREE from 'three';

// Civic corner on the 1 m grid. The two wall axes meet at the origin and
// extend to -X and -Z, 2 m each. 0.35 m wall, ground y=0, parapet y=4 m.
// Ashlar at +0.175, quoin faces at +0.205, plinth +0.26, coping +0.33.
export const view = [.85,.53,1];

export function createProp(){
  const corner=new THREE.Group();
  corner.name='Civic stonework | bonded rusticated corner';
  let seed=602181;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tone=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const pick=a=>a[Math.floor(random()*a.length)];
  // Three scales of mineral grain. The stonemason's tooth marks are
  // confined to the rough-picked centres of the alternating quoins.
  function finish(kind){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const ctx=canvas.getContext('2d');
    let s=61462+kind;
    const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    ctx.fillStyle='#faf9f7';ctx.fillRect(0,0,768,768);
    for(let i=0;i<18500;i++){
      const x=r()*768,y=r()*768,scale=(i<1300?32:i<3800?9:3)*(.13+r());
      ctx.fillStyle=i<1300?'rgba(64,53,43,.036)':r()>.48?'rgba(82,72,61,.13)':'rgba(255,255,249,.54)';
      ctx.beginPath();
      ctx.moveTo(x-scale,y);ctx.lineTo(x-scale*.28,y-scale*.47);ctx.lineTo(x+scale,y-scale*.12);
      ctx.lineTo(x+scale*.26,y+scale*.47);ctx.lineTo(x-scale*.58,y+scale*.31);ctx.fill();
    }
    if(kind===1){
      ctx.lineCap='round';
      for(let j=0;j<35;j++)for(let k=0;k<84;k++){
        const u=k*9.25+4*r(),v=j*22.2+9*r(),l=13+r()*12;
        for(let f=0;f<2;f++){
          ctx.lineWidth=1+r()*2;
          ctx.strokeStyle=f?'rgba(255,255,249,.64)':'rgba(79,59,39,.13)';
          ctx.beginPath();ctx.moveTo(u+f*2,v);ctx.lineTo(u+f*2+l*.43,v-l);ctx.stroke();
        }
      }
    }else{
      for(let i=0;i<90;i++){
        const x=r()*768,y=r()*768,w=3+r()*12,h=16+r()*160;
        const wash=ctx.createLinearGradient(x,y,x,y+h);
        wash.addColorStop(0,'rgba(65,49,33,0)');wash.addColorStop(.15,'rgba(65,49,33,.038)');wash.addColorStop(1,'rgba(65,49,33,0)');
        ctx.fillStyle=wash;ctx.fillRect(x,y,w,h);
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=kind?'Pointed chisel finish':'Quarry inclusions and rain marks';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const grain=finish(0),picked=finish(1);
  function batch(name,roughness,metalness=0,map=grain){
    return {p:[],c:[],uv:[],material:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map})};
  }
  const joint=batch('Warm recessed lime bedding',.96);
  const stone=batch('Warm granite | smooth ashlar',.82);
  const dress=batch('Pale drafted stone margins',.77);
  const boss=batch('Chisel-worked granite faces',.91,0,picked);
  const plinth=batch('Weathered granite water table',.87);
  const trim=batch('Carved sandstone cornice',.8);
  const copper=batch('Folded verdigris copper flashing',.5,.58);
  // Dominant-plane projection keeps the texture at metre scale on the
  // back, soffits and cut ends as well as the two street faces.
  function tri(m,a,b,c,A,B=A,C=A){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],s=c[0]-a[0],t=c[1]-a[1],p=c[2]-a[2];
    const nx=Math.abs(v*p-w*t),ny=Math.abs(w*s-u*p),nz=Math.abs(u*t-v*s);
    for(const pt of [a,b,c]){
      m.p.push(...pt);
      if(ny>nx&&ny>nz)m.uv.push(pt[0],pt[2]);
      else if(nx>nz)m.uv.push(-pt[2]+.327,pt[1]);
      else m.uv.push(pt[0],pt[1]);
    }
    for(const swatch of [A,B,C])m.c.push(swatch.r,swatch.g,swatch.b);
  }
  function quad(m,a,b,c,d,A,B=A,C=A,D=A){
    tri(m,a,b,c,A,B,C);tri(m,a,c,d,A,C,D);
  }
  // Horizontal profiles swept in one piece around the outside arris.
  // The re-entrant corner provides a common vertex for the two cap fans.
  function course(m,xLen,zLen,inner,profile,colour,bevel=.008){
    const segments=profile.map(([y,d,k,loss=0])=>{
      const x=-xLen+loss,z=-zLen+loss,e=bevel;
      const p=[[x,y,inner],[x,y,d-e],[x+e,y,d],[d-e,y,d],[d,y,d-e],[d,y,z+e],[d-e,y,z],[inner,y,z],[inner,y,inner]];
      return {p,c:tone(colour,k)};
    });
    for(let j=0;j<segments.length-1;j++){
      const {p:a,c:A}=segments[j],{p:b,c:B}=segments[j+1];
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        const f=(i===7||i===8) ? .88 : 1;
        quad(m,a[i],a[k],b[k],b[i],tone(A,f),tone(A,f),tone(B,f),tone(B,f));
      }
    }
    const bottom=segments[0],top=segments.at(-1);
    for(let i=0;i<7;i++){
      tri(m,bottom.p[8],bottom.p[i+1],bottom.p[i],bottom.c);
      tri(m,top.p[8],top.p[i],top.p[i+1],top.c);
    }
  }
  // A bevelled ashlar in local horizontal, vertical, depth coordinates.
  // Face 0 points out to the street. Face 1 returns around the corner.
  function map(face,x,y,d){
    if(face===0)return [x,y,d];
    if(face===1)return [d,y,x];
    if(face===2)return [x,y,-d];
    return [-d,y,x];
  }
  function panel(m,face,l,r,b,t,section,colour,cut=.007){
    const reverse=face===1||face===2;
    const rings=section.map(([d,a,k])=>{
      const x0=l+a,x1=r-a,y0=b+a,y1=t-a,s=cut;
      const p=[[x0,y0+s],[x0+s,y0],[x1-s,y0],[x1,y0+s],[x1,y1-s],[x1-s,y1],[x0+s,y1],[x0,y1-s]];
      return {p:(reverse?p.reverse():p).map(([x,y])=>map(face,x,y,d)),c:tone(colour,k)};
    });
    for(let j=0;j<rings.length-1;j++){
      const a=rings[j],b=rings[j+1];
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        quad(m,a.p[i],a.p[k],b.p[k],b.p[i],a.c,a.c,b.c,b.c);
      }
    }
    const a=rings[0],z=rings.at(-1);
    for(let i=1;i<7;i++){
      tri(m,a.p[0],a.p[i+1],a.p[i],a.c);
      tri(m,z.p[0],z.p[i],z.p[i+1],z.c);
    }
  }
  const granite=[0x998f80,0xa19785,0x9b8f7d,0xa59a8b,0xa1998a,0x998d7f];
  const light=[0xb9aa91,0xc0ae95,0xbbaa90,0xb7a78d,0xbcac94];
  const quoin=[0xb5a389,0xad9a80,0xafa189,0xb1a28d,0xb6a58e,0xafa087];
  // One continuous masonry core is visible only through the mortar joints.
  course(joint,2,2,-.128,[[.5,.105,.78],[3.5,.105,.9]],0xb2a38f,.002);
  for(let i=0;i<6;i++){
    const y=.5+i*.5;
    const arms=i%2?[.5,.75]:[.75,.5];
    const colour=pick(light);
    course(dress,arms[0]-.006,arms[1]-.006,.104,[
      [y+.005,.157,.57,.025],[y+.011,.174,.72,.014],[y+.031,.192,1.04],
      [y+.468,.192,.99],[y+.489,.173,.82,.014],[y+.495,.158,.69,.025]
    ],colour,.026);
    for(let face=0;face<2;face++){
      const end=arms[face];
      const middle=end===.75?1.25:1.5;
      for(const [a,b] of [[-2,-middle-.005],[-middle+.005,-end-.005]]){
        panel(stone,face,a,b,y+.005,y+.495,
          [[.104,0,.62],[.158,0,.75],[.173,.013,1.03],[.175,.018,.97]],
          tone(pick(granite),.93+.071*random()),.009);
      }
      // The inside returns are bonded in the opposite direction and have
      // a flatter finish. Their exposed ends terminate exactly at -2 m.
      const split=face===i%2?.815:1.296;
      for(const [a,b] of [[-2,-split-.004],[-split+.004,-.175]]){
        panel(stone,face+2,a,b,y+.004,y+.496,
          [[.1275,0,.62],[.166,0,.85],[.175,.008,.97]],pick(granite));
      }
      // Shallow, irregular pitched field, surrounded by dressed margins.
      // Perimeter chips are real geometry; the hand-tool grooves are finer.
      const steps=end===.75?16:12,rows=7,field=[];
      const x0=-end+.063,x1=.122;
      for(let j=0;j<=rows;j++){
        const line=[];
        for(let k=0;k<=steps;k++){
          const outer=k===0||k===steps||j===0||j===rows;
          const x=x0+(x1-x0)*k/steps+(random()-.5)*(outer ? .012 : .026);
          const h=y+.063+.374*j/rows+(random()-.5)*(outer ? .01 : .026);
          const d=outer ? .1914 : .2035+(random()-.46)*.006;
          const c=tone(quoin[i],outer ? .79+random()*.14 : .88+random()*.21);
          line.push({p:map(face,x,h,d),c});
        }
        field.push(line);
      }
      for(let j=0;j<rows;j++)for(let k=0;k<steps;k++){
        const a=field[j][k],b=field[j][k+1],c=field[j+1][k+1],d=field[j+1][k];
        const arr=face===0?[a,b,c,d]:[a,d,c,b];
        if((j+k)%2)arr.push(arr.shift());
        quad(boss,...arr.map(o=>o.p),...arr.map(o=>o.c));
      }
    }
  }
  // Solid stone at the foot, with a battered wall and a sloping wash
  // above the string course to shed rain away from the masonry.
  course(plinth,2,2,-.175,[
    [0,.254,.61],[.012,.26,.82],[.076,.26,.87],[.09,.255,1.01],
    [.109,.222,1.12],[.127,.215,.78],[.133,.215,.59],
    [.14,.206,.82],[.33,.203,.95],[.341,.203,.62],
    [.353,.233,.78],[.378,.247,1],[.411,.247,.96],[.422,.237,1.05],
    [.459,.192,1.03],[.47,.191,.83],[.493,.191,.94],[.5,.174,.75]
  ],0x998f80,.012);
  for(let face=0;face<2;face++){
    for(const [x0,x1] of [[-2,-1.225],[-1.219,-.55],[-.544,.168]]){
      panel(plinth,face,x0,x1,.139,.337,
        [[.201,0,.57],[.213,0,.76],[.221,.008,.97]],pick(granite),.006);
    }
  }
  // The frieze is deliberately plain behind the teeth. A small shadow
  // line runs beneath the crown and beneath the return of the metal cap.
  course(trim,2,2,-.175,[
    [3.5,.177,.73],[3.509,.207,.84],[3.53,.207,.97],
    [3.546,.184,1.04],[3.558,.181,.74],[3.669,.181,.84],[3.685,.208,.78],
    [3.704,.242,.89],[3.733,.267,1.02],[3.74,.267,.93],[3.745,.252,.61],
    [3.761,.252,.75],[3.77,.275,.94],[3.79,.275,1.03],[3.816,.247,.93],
    [3.837,.247,.81],[3.856,.261,.84],[3.876,.29,.96],[3.889,.314,1.02],
    [3.919,.314,.97],[3.931,.302,.84],[3.944,.302,.87],[3.953,.319,.99]
  ],0xb4a791,.009);
  for(let face=0;face<2;face++){
    for(let k=0;k<8;k++){
      const x=-1.874+.25*k;
      panel(trim,face,x-.073,x+.073,3.573,3.714,
        [[.18,0,.72],[.233,0,.96],[.241,.009,.99]],pick(light),.005);
    }
  }
  course(trim,.045,.045,.179,[[3.57,.23,.76],[3.579,.244,1.02],[3.714,.244,1]],0xbbae99,.012);
  course(copper,2,2,-.175,[
    [3.953,.321,.53],[3.958,.33,.85],[3.97,.33,1.19],
    [3.975,.324,.91],[3.993,.324,1],[4,.316,1.12]
  ],0x43716b,.007);
  for(const m of [joint,stone,dress,boss,plinth,trim,copper]){
    const g=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.material);
    mesh.name=m.material.name;
    corner.add(mesh);
  }
  return corner;
}
