import * as THREE from 'three';

// Repeat at 4 m along X. Flush ends at X = ±2 m. The bank rises toward
// -Z across a 3 m footprint, from the low toe to a roughly 1.48 m crest.
export const view=[.77,.61,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Grassed earth embankment';
  const {sin,cos,PI,exp}=Math;
  const tau=2*PI;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=c=>new THREE.Color(c);
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  let seed=250511;
  const roll=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*roll();

  function batch(name,twoSided=false){
    return {name,twoSided,p:[],n:[],c:[],uv:[]};
  }
  const turf=batch('Meadow turf');
  const cut=batch('Silty clay, gravel and rooted loam');
  const flint=batch('Exposed bank stones');
  const grass=batch('Fine fescue and meadow foxtail',true);
  const bloom=batch('Oxeye daisies and buttercups',true);
  function vertex(p,c,n,uv=[0,0]){return {p,c,n,uv};}
  function tri(dest,a,b,c){
    const normal=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
    if(normal.lengthSq()<1e-15)return;
    normal.normalize();
    for(const s of [a,b,c]){
      dest.p.push(...s.p.toArray());
      dest.c.push(...s.c.toArray());
      dest.n.push(...(s.n||normal).toArray());
      dest.uv.push(...s.uv);
    }
  }
  function quad(dest,a,b,c,d){
    tri(dest,a,b,c);tri(dest,a,c,d);
  }

  // Periodic contours make the soil and the lip meet on both ends.
  const theta=x=>PI*x*.5;
  function grassland(x,z){
    const t=theta(x);
    return .43*sin(3*t+2*z+sin(t+4*z))+.27*cos(6*t-4*z)+.18*sin(9*t+8*z)+.12*cos(15*t+17*z);
  }
  const scars=[[-1.13,.53,.51,.27],[.89,1.14,.68,.23],[.42,-.36,.39,.16],[-.33,1.37,.42,.31]];
  function wear(x,z){
    let n=0;
    for(const [u,w,rx,rz] of scars){
      const d=x-u-4*Math.round((x-u)/4);
      const dx=d/rx,dz=(z-w+.12*d)/rz;
      n+=exp(-1.34*(dx*dx+dz*dz));
    }
    return clamp(n*1.36+.21*grassland(x,z));
  }
  function height(x,z){
    const t=theta(x);
    const y=.218+1.24*smooth((1.36-z+.076*sin(2*t)+.043*cos(3*t+z))/2.55);
    const edge=Math.max(0,(Math.abs(z)-1.388)/.112);
    return y+.037*grassland(x,z)+.026*cos(t-4*z)+.015*sin(t*8-2*z)-.054*edge*edge-.041*wear(x,z);
  }
  function up(x,z){
    const d=.018;
    return v(height(x-d,z)-height(x+d,z),2*d,height(x,z-d)-height(x,z+d)).normalize();
  }
  function pasture(x,z){
    const t=theta(x);
    const m=clamp(.52+.58*grassland(x,z)+.18*sin(2*t-z*4)-z*.124);
    return color(0x325f33).lerp(color(0x8c9f40),m).lerp(color(0xa67b48),smooth(wear(x,z)*1.44-.13));
  }

  const nx=40,nz=30;
  const grid=Array.from({length:nx+1},(_,i)=>{
    const x=i*4/nx-2;
    return Array.from({length:nz+1},(_,j)=>{
      const z=j*3/nz-1.5;
      return vertex(v(x,height(x,z),z),pasture(x,z),up(x,z),[x*.75,z*.74]);
    });
  });
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=grid[i],b=grid[i+1];
    quad(turf,a[j],a[j+1],b[j+1],b[j]);
  }
  const rim=[];
  for(let j=0;j<nz;j++)rim.push(grid[0][j]);
  for(let i=0;i<nx;i++)rim.push(grid[i][nz]);
  for(let j=nz;j>0;j--)rim.push(grid[nx][j]);
  for(let i=nx;i>0;i--)rim.push(grid[i][0]);

  function section(s,arc){
    const {x,y,z}=s.p;
    const t=theta(x),m=grassland(x,z);
    const lip=Math.min(.066+.027*m+.016*sin(9*z+t*9),y*.34);
    const soil=Math.min(.241+.044*sin(4*z+t*4)+.052*m,y*.61);
    const lower=y-soil;
    const band=(h,c)=>vertex(v(x,h,z),c.clone().multiplyScalar(1+m*.126),null,[arc/2.8,1-(y-h)*.58]);
    return [
      band(0,color(0x6a452f)),
      band(lower*(.33+.074*m),color(0x965e3d)),
      band(lower*(.36+.069*m),color(0xbd8752)),
      band(lower*(.42+.063*m),color(0xb57c4b)),
      band(lower*(.81+.09*m),color(0x9b6039)),
      band(lower,color(0x734629)),
      band(y-lip*1.14,color(0x4e341d)),
      band(y-lip,color(0x455729)),
      band(y,s.c)
    ];
  }
  for(let i=0;i<rim.length;i++){
    const a=section(rim[i],i/10),b=section(rim[(i+1)%rim.length],(i+1)/10);
    for(let j=0;j<a.length-1;j++){
      quad(j>6?turf:cut,a[j],b[j],b[j+1],a[j+1]);
    }
    tri(cut,vertex(v(0,0,0),color(0x5d402e)),b[0],a[0]);
  }

  const ico=[0,1].map(i=>new THREE.IcosahedronGeometry(1,i).getAttribute('position'));
  function rock(x,z,r,detail){
    const sphere=ico[detail];
    const angle=roll()*tau;
    const n=up(x,z);
    const u=v(1,0,0).cross(n).normalize().applyAxisAngle(n,angle);
    const w=n.clone().cross(u);
    const tint=color([0x726b58,0x9d8467,0x83634c,0x68675a,0xb49869][Math.floor(roll()*5)]);
    const base=v(x,height(x,z)-r*.126,z);
    const depth=r*between(.45,.87),thickness=r*between(.34,.67);
    const corner=i=>{
      const a=sphere.getX(i),b=sphere.getY(i),h=sphere.getZ(i);
      const p=base.clone().addScaledVector(u,r*(a+.16*b*b)).addScaledVector(w,depth*b)
        .addScaledVector(n,thickness*(h-.15*a*b));
      const c=tint.clone().multiplyScalar(.54+clamp(h)*.69);
      return vertex(p,c);
    };
    for(let i=0;i<sphere.count;i+=3)tri(flint,corner(i),corner(i+1),corner(i+2));
  }
  for(const [x,z,a,b] of scars){
    if(z<1.25)rock(x,z,a*.36,1);
    for(let i=0;i<13;i++){
      const t=roll()*tau,r=between(.19,1);
      const X=x+a*r*cos(t),Z=z+b*r*sin(t);
      if(Z<1.4)rock(X,Z,between(.022,.091)*(1.1-r*.27),0);
    }
  }

  // Bowed blades share a dark root and turn toward the wind at the tip.
  function tuft(x,z,h,count){
    const tint=pasture(x,z);
    const dry=roll()<.17;
    const yellow=dry?color(0xc1ae58):color(0x99b53e);
    for(let i=0;i<count;i++){
      const angle=tau*i/count+roll()*.56;
      const dx=cos(angle),dz=sin(angle),s=roll()*.053;
      const X=x+dx*s,Z=z+dz*s;
      const heightY=h*between(.55,1.28);
      const p=v(X,height(X,Z)-.022,Z);
      const extent=heightY*between(.28,.74);
      const wind=heightY*.22;
      const mid=p.clone().add(v(dx*extent*.31+wind*.25,heightY*.61,dz*extent*.31+heightY*.14));
      const tip=p.clone().add(v(dx*extent+wind,heightY,dz*extent+heightY*.30));
      // Keep leaning blades inside the cut without a flat clipped silhouette.
      tip.x=Math.min(tip.x,1.96+(tip.x-1.96)*.27);
      if(tip.z>1.437)tip.z=1.437+.059*Math.tanh((tip.z-1.437)/.059);
      const width=v(-dz,0,dx).multiplyScalar(between(.008,.016)*Math.min(1.5,.72+h*2.6));
      const c=tint.clone().lerp(yellow,between(.08,.49));
      const bottom=c.clone().multiplyScalar(.31);
      const half=c.clone().multiplyScalar(.84);
      const apex=c.clone().lerp(yellow,.53).multiplyScalar(between(.9,1.26));
      const a=vertex(p.clone().sub(width),bottom),b=vertex(p.clone().add(width),bottom);
      const d=vertex(mid.clone().addScaledVector(width,-.63),half),e=vertex(mid.clone().addScaledVector(width,.63),half);
      quad(grass,a,b,e,d);
      tri(grass,d,e,vertex(tip,apex));
    }
  }
  for(let j=0;j<570;j++){
    const x=between(-1.855,1.83),z=between(-1.414,1.345);
    const fertility=grassland(x+.36,z-.21);
    if(roll()<wear(x,z)*1.31+.08-.18*fertility)continue;
    const length=between(.075,.169)+.055*fertility+(z<-.79?.057:0);
    tuft(x,z,length,5+Math.floor(roll()*5));
  }
  for(let j=0;j<44;j++){
    const x=between(-1.83,1.81);
    if(wear(x,1.35)<.57)tuft(x,1.38,between(.082,.167),7);
  }

  function stalk(a,b,r,lower,upper){
    const axis=b.clone().sub(a).normalize();
    const side=v(0,0,1).cross(axis).normalize(),across=axis.clone().cross(side);
    for(const u of [side,across]){
      quad(grass,vertex(a.clone().addScaledVector(u,-r),lower),vertex(a.clone().addScaledVector(u,r),lower),
        vertex(b.clone().addScaledVector(u,r*.64),upper),vertex(b.clone().addScaledVector(u,-r*.64),upper));
    }
  }
  function seedhead(x,z){
    const tipHeight=between(.198,.34);
    const p=v(x,height(x,z)-.024,z);
    const stem=v(between(-.024,.082),tipHeight,.061);
    const top=p.clone().add(stem);
    const u=stem.normalize();
    stalk(p,top,.005,color(0x435627),color(0xb5a154));
    const center=top.clone().addScaledVector(u,.051);
    const end=top.clone().addScaledVector(u,.124);
    const ring=[];
    for(let i=0;i<5;i++){
      const t=i*tau/5;
      ring.push(vertex(center.clone().add(v(cos(t)*.015,0,sin(t)*.015)),color(0xcba553)));
    }
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      tri(grass,vertex(top,color(0x94642e)),ring[i],ring[j]);
      tri(grass,vertex(end,color(0xf2d78c)),ring[j],ring[i]);
    }
  }
  for(const [cx,cz] of [[-1.38,-1.21],[-.64,-.94],[.93,-1.17],[1.46,.18],[-1.48,.91],[.26,.68]]){
    for(let i=0;i<9;i++)seedhead(cx+between(-.225,.225),cz+between(-.125,.12));
  }
  function flower(x,z,gold){
    const p=v(x,height(x,z)-.025,z);
    const head=p.clone().add(v(between(-.041,.047),between(.157,.253),.058));
    stalk(p,head,.005,color(0x294423),color(0x76963a));
    const n=v(between(-.5,.57),1,between(.17,.91)).normalize();
    const side=n.clone().cross(v(0,0,1)).normalize(),across=n.clone().cross(side);
    const petals=gold?5:8;
    const r=gold?.039:.051;
    const center=vertex(head.clone().addScaledVector(n,.013),color(0xffce48));
    const base=color(gold?0xd88319:0xebba3a),edge=color(gold?0xffcc36:0xfff6d3);
    const ray=t=>side.clone().multiplyScalar(cos(t)).addScaledVector(across,sin(t));
    for(let i=0;i<petals;i++){
      const k=tau/petals,t=i*k;
      const a=vertex(head.clone().addScaledVector(ray(t),r*.39),base);
      const b=vertex(head.clone().addScaledVector(ray(t+k),r*.39),base);
      const c=vertex(head.clone().addScaledVector(ray(t+k*.85),r).addScaledVector(n,.007),edge);
      const d=vertex(head.clone().addScaledVector(ray(t+k*.17),r).addScaledVector(n,.006),edge);
      tri(bloom,center,a,b);
      quad(bloom,a,d,c,b);
    }
    for(let i=0;i<7;i++){
      const t=i*tau/7;
      const axis=v(cos(t),0,sin(t)),side=v(-sin(t),0,cos(t));
      const mid=p.clone().addScaledVector(axis,.046).add(v(0,.108,0));
      const a=vertex(p,color(0x2b4b26)),b=vertex(mid.clone().addScaledVector(side,.022),color(0x50782b));
      const c=vertex(mid.clone().addScaledVector(axis,.058).add(v(0,.018,0)),color(0x92ab42));
      const d=vertex(mid.clone().addScaledVector(side,-.022),color(0x426e33));
      quad(grass,a,b,c,d);
    }
  }
  for(const [x,z,gold] of [[-1.42,-.43,false],[-.77,-.07,false],[-.35,.468,true],[.868,.535,false],[1.415,.834,true],[1.035,-.692,true]]){
    for(let i=0;i<6;i++)flower(x+between(-.225,.205),z+between(-.138,.139),gold);
  }

  // Brush strokes in the turf run downhill. The earth section reveals
  // pale gravel inclusions, thin rootlets and pockets of darker loam.
  function texture(earth){
    const canvas=document.createElement('canvas');
    canvas.width=earth?1024:512;
    canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=earth?'#e9e9e9':'#dedee1';
    ctx.fillRect(0,0,canvas.width,512);
    for(let i=0;i<(earth?24000:32000);i++){
      const x=roll()*canvas.width,y=roll()*512;
      const light=roll()<.57;
      ctx.fillStyle=light?'rgba(255,254,233,.46)':'rgba(43,38,28,.143)';
      const r=earth?between(.4,2.7):between(2.7,7.2);
      ctx.beginPath();ctx.ellipse(x,y,r,r*between(.18,.65),earth?roll()-.5:1.87+roll()-.5,0,tau);ctx.fill();
    }
    if(earth){
      for(let i=0;i<227;i++){
        const x=roll()*1024,y=between(42,512),r=between(2,11);
        ctx.fillStyle=roll()<.5?'#84756b':'#bcaaa1';
        ctx.beginPath();ctx.ellipse(x,y,r,r*.67,roll()-.5,0,tau);ctx.fill();
        ctx.fillStyle='rgba(255,244,219,.52)';
        ctx.beginPath();ctx.ellipse(x-r*.17,y-r*.22,r*.77,r*.33,roll()-.5,0,tau);ctx.fill();
      }
      for(let i=0;i<197;i++){
        const x=roll()*1024,y=between(5,23),end=between(26,91);
        ctx.strokeStyle='rgba(255,219,145,.46)';ctx.lineWidth=between(.67,1.55);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y+9);ctx.lineTo(x-2,y+24);ctx.lineTo(x+between(-14,14),end);ctx.stroke();
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=earth?'Exposed roots and alluvial gravel':'Cut grass strokes';
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  for(const b of [turf,cut,flint,grass,bloom]){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    const material=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:.91,
      side:b.twoSided?THREE.DoubleSide:THREE.FrontSide});
    if(typeof document!=='undefined'&&(b===turf||b===cut))material.map=texture(b===cut);
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;
    group.add(mesh);
  }
  return group;
}
