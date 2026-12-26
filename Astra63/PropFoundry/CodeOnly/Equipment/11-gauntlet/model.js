import * as THREE from 'three';

// The caldera gauntlet. Local dimensions in millimetres, with the back of
// the left hand towards +Z and the thumb on the radial (+X) side.
export const view = [0.41, 0.125, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Caldera | Left gauntlet';
  const {PI, sin, cos, abs, max, min, pow, sqrt} = Math;
  const TAU = 2 * PI;
  const rad = PI / 180;
  const range = (n, f) => Array.from({length:n}, (_,i)=>f(i));
  const mix = (a,b,t) => a+(b-a)*t;
  const lerp = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));
  const signpow = (v,n) => Math.sign(v)*pow(abs(v),n);
  let seed = 781117;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Several scales of dry brush marks, including the darker end of the stroke.
  function grain(kind) {
    if (typeof document === 'undefined') return null;
    const paper = document.createElement('canvas');
    paper.width = paper.height = 512;
    const ctx = paper.getContext('2d');
    ctx.fillStyle = '#f4f3f2';
    ctx.fillRect(0,0,512,512);
    const rock = kind==='rock', hide = kind==='hide';
    for (let i=0; i<2600; i++) {
      const x = random()*512, y = random()*512;
      const L = i<180 ? 26+random()*88 : 3+random()*(hide?9:36);
      const W = L*(i<180 ? (rock?0.43:0.22) : (hide?0.41:0.05));
      const a = (rock?0.82:0.12)+(random()-0.5)*(hide?5:rock?1.8:0.17);
      ctx.fillStyle = random()<0.49?'#fffcea':rock?'#3c324d':'#531734';
      ctx.globalAlpha = (0.013+random()*0.078)*(hide?1.1:rock?0.93:0.65);
      for (const px of [x,x<112?x+512:x-512]) for(const py of [y,y<112?y+512:y-512]) {
        if (px<-120 || py<-120 || px>632 || py>632) continue;
        ctx.setTransform(cos(a),sin(a),-sin(a),cos(a),px,py);
        ctx.beginPath();
        ctx.moveTo(-L*0.5,0);
        ctx.lineTo(L*0.21,-W*0.5);
        ctx.lineTo(L*0.5,-W*0.12);
        ctx.lineTo(L*0.37,W*0.42);
        ctx.lineTo(-L*0.35,W*0.36);
        ctx.closePath();
        ctx.fill();
      }
    }
    const map = new THREE.CanvasTexture(paper);
    map.name = kind+' | Dry brush';
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    return map;
  }
  const igneous = grain('rock'), skin = grain('hide'), metal = grain('metal');
  const batches = [];
  function pigment(name, color, metalness, roughness, map=null, emissive=0, emissiveIntensity=0) {
    const mat = new THREE.MeshStandardMaterial({
      name, color, metalness, roughness, map, vertexColors:true, emissive, emissiveIntensity
    });
    const data = {mat, p:[], uv:[], rgb:[]};
    batches.push(data);
    return data;
  }
  const basalt = pigment('Vesicular basalt | Blue slate',0x53607d,0.23,0.52,igneous);
  const obsidian = pigment('Glass basalt | Split edges',0x34354e,0.34,0.42,igneous);
  const flint = pigment('Polished stone | Ridge',0x8795ac,0.35,0.4,igneous);
  const recess = pigment('Oxide | Smoked iron',0x281e2a,0.34,0.58,metal);
  const copper = pigment('Rose copper | Raised chasing',0xe48043,0.65,0.35,metal);
  const gold = pigment('Burnished copper | Worn edges',0xffbb66,0.61,0.3,metal);
  const bronze = pigment('Blackened copper | Cast sockets',0x994327,0.56,0.42,metal);
  const leather = pigment('Oxblood leather | Buffed panels',0x813732,0.04,0.72,skin);
  const lining = pigment('Woven leather | Inside cuff',0x462328,0.02,0.84,skin);
  const dark = pigment('Charcoal hide | Joints and palm',0x402b34,0.03,0.8,skin);
  const red = pigment('Vermilion leather | Binding',0xb03e2a,0.05,0.62,skin);
  const flax = pigment('Waxed saffron thread',0xe79b59,0.03,0.75);
  const cinder = pigment('Scoria | Heated cracks',0xe3390d,0.14,0.46,null,0xdc1600,0.75);
  const fire = pigment('Molten rock | Orange rind',0xff6d0b,0.08,0.39,null,0xff4600,1.14);
  const sun = pigment('Molten rock | Yellow heart',0xffcf32,0.07,0.35,null,0xffb111,1.75);
  const light = pigment('Molten rock | White heat',0xfff5bc,0.03,0.3,null,0xffdd70,2.1);

  // Batched flat-shaded facets. The tint at each corner is the local
  // painted value, independent of the studio lighting.
  const Matrix = THREE.Matrix4;
  let transform = new Matrix();
  function local(x,y,z,rx,ry,rz,draw) {
    const parent = transform;
    const basis = new Matrix().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'ZXY'));
    basis.setPosition(x,y,z);
    transform = new Matrix().multiplyMatrices(parent,basis);
    draw();
    transform = parent;
  }
  function face(m,a,b,c,va=1,vb=va,vc=va) {
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const nx=abs(uy*vz-uz*vy), ny=abs(uz*vx-ux*vz), nz=abs(ux*vy-uy*vx);
    if(max(nx,ny,nz)<1e-6) return;
    const u=nx>nz && nx>ny ? 2:0, v=ny>nz && ny>=nx ? 2:1;
    const e=transform.elements;
    for(let i=0;i<3;i++) {
      const p=i===0?a:i===1?b:c, value=i===0?va:i===1?vb:vc;
      const [x,y,z]=p;
      m.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],
               e[1]*x+e[5]*y+e[9]*z+e[13],
               e[2]*x+e[6]*y+e[10]*z+e[14]);
      m.uv.push(p[u]/61,p[v]/61);
      if(typeof value==='number') m.rgb.push(value,value,value);
      else m.rgb.push(...value);
    }
  }
  function quad(m,a,b,c,d,va=1,vb=va,vc=va,vd=va) {
    face(m,a,b,c,va,vb,vc);
    face(m,a,c,d,va,vc,vd);
  }
  function join(m,inner,outer,lo=1,hi=lo,variation=0) {
    for(let i=0,n=inner.length;i<n;i++) {
      const j=(i+1)%n;
      const tint = 1+(random()-0.5)*variation;
      quad(m,inner[i],inner[j],outer[j],outer[i],lo*tint,lo*tint,hi*tint,hi*tint);
    }
  }
  // Profiles run from low Y to high Y. The first and last ring may also
  // be joined to form a hollow cuff or band.
  function loft(m,profile,n=16,power=1,closed=false) {
    let last,first;
    profile.forEach(([y,w,d,x=0,z=0,val=1],k)=>{
      let ring=range(n,i=>[x+w*signpow(sin(i*TAU/n),power),y,z+d*signpow(cos(i*TAU/n),power)]);
      if(k===0) first=ring;
      if(last) join(m,last,ring,profile[k-1][5]??1,val,0.06);
      if(!closed && (k===0||k===profile.length-1)) {
        for(let i=0;i<n;i++) {
          const j=(i+1)%n;
          face(m,[x,y,z],ring[k===0?j:i],ring[k===0?i:j],val);
        }
      }
      last=ring;
    });
    if(closed) join(m,last,first);
  }
  function wire(m,a,b,r,n=7,r2=r) {
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const length=sqrt(x*x+y*y+z*z);
    if(length<0.001) return;
    local(...a, Math.atan2(z,sqrt(x*x+y*y)),0,Math.atan2(-x,y),
      ()=>loft(m,[[0,r,r],[length,r2,r2]],n));
  }
  function line(m,path,r,n=6) {
    for(let i=0;i<path.length-1;i++) wire(m,path[i],path[i+1],r,n);
  }
  function stitch(path,step=5,r=0.42) {
    for(let i=1;i<path.length;i++) {
      const a=path[i-1],b=path[i],n=max(1,Math.round(Math.hypot(...a.map((v,k)=>v-b[k]))/step));
      for(let j=0;j<n;j++) wire(flax,lerp(a,b,(j+0.1)/n),lerp(a,b,(j+0.72)/n),r,5);
    }
  }
  function boss(m,x,y,z,r,h,sides=8) {
    local(x,y,z,PI/2,0,0,()=>loft(m,[
      [-h*0.22,r*0.9,r*0.9,0,0,0.5],[h*0.12,r,r,0,0,0.86],
      [h*0.6,r,r],[h,r*0.71,r*0.71,0,0,1.26]
    ],sides));
  }
  function stud(x,y,z,r=2.4) {
    boss(bronze,x,y,z,r*1.32,1.3);
    boss(gold,x,y,z+1,r,1.55,8);
  }
  // A forged plate follows a parametrized supporting surface. The last
  // course of stone is lighter, with a cool plane beyond the bevel.
  function plate(m,outline,map,h,b=0.15,crown=0,edge=m,center=null) {
    let area=0,cx=0,cy=0;
    const n=outline.length;
    outline.forEach(([x,y],i)=>{
      const [X,Y]=outline[(i+1)%n];
      area+=x*Y-y*X;
      cx+=x/n;
      cy+=y/n;
    });
    if(area<0) outline=outline.slice().reverse();
    if(center) [cx,cy]=center;
    const row=(s,d)=>outline.map(([x,y])=>map(mix(cx,x,s),mix(cy,y,s),d));
    const base=row(1-b*0.55,0), rim=row(1,h*0.21), side=row(1,h*0.61);
    const lip=row(1-b*0.78,h*0.94),top=row(1-b,h);
    join(m,base,rim,0.42,0.69,0.13);
    join(m,rim,side,0.72,0.91,0.12);
    join(edge,side,lip,0.88,1.24,0.14);
    join(edge,lip,top,1.38,1.18,0.12);
    const apex=map(cx,cy,h+crown);
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      face(m,map(cx,cy,0),base[j],base[i],0.51);
      const tone=0.94+0.14*random();
      face(m,top[i],top[j],apex,tone,tone,1.13*tone);
    }
  }
  const flat = z => (x,y,d)=>[x,y,z+d];
  const resize = (pts,sx,sy=sx,dx=0,dy=0)=>pts.map(([x,y])=>[x*sx+dx,y*sy+dy]);
  const diamond=[[0,-1],[1,0],[0,1],[-1,0]];
  const oct=[[-0.58,-1],[0.58,-1],[1,-0.52],[1,0.53],[0.54,1],[-0.54,1],[-1,0.53],[-1,-0.52]];

  // Each metacarpal has a small caldera. Bands of newly glowing stone are
  // visible in the spaces between broken, inward-leaning basalt wedges.
  function caldera(w,phase) {
    const high=w*1.07;
    plate(obsidian,resize(oct,w*1.12,high*1.13),flat(4),w*1.04,0.14,0);
    plate(bronze,resize(oct,w*1.15,high*1.14),flat(w*1.23),4.6,0.09,0,copper);
    plate(copper,resize(oct,w*1.105,high*1.085),flat(w*1.23+3.5),2,0.09,0,gold);
    const z=w*1.23+5.3;
    const n=12;
    const ring = (sx,sy,off,p=1,drift=0,twist=0) => range(n,i=>{
      const a=i*TAU/n+0.06+twist*cos(i*2.55+phase);
      const irregular=1+drift*sin(5*a+phase);
      return [w*sx*signpow(cos(a),p)*irregular,high*sy*signpow(sin(a),p)*irregular,z+off];
    });
    const base=ring(1.06,1.04,-0.6,0.71), waist=ring(1,0.98,3.1,0.76);
    const shoulder=ring(0.78,0.83,8.9,0.9,0.06,0.13);
    const vent=ring(0.46,0.63,10.9,1.2,0.09,-0.034);
    const hot=ring(0.39,0.54,10.4,1.16,0.06);
    const cracks=[phase%3,3+(phase+1)%3,6+(phase+2)%3,9+phase%3];
    for(let i=0;i<n;i++) {
      let j=(i+1)%n;
      const cutA=cracks.includes(i),cutB=cracks.includes(j);
      const v=0.8+random()*0.3;
      const courses=[base,waist,shoulder,vent,hot];
      const a=[],b=[];
      courses.forEach((band,index)=>{
        const t=[0.001,0.039,0.137,0.19,0.21][index];
        a.push(lerp(band[i],band[j],cutA?t:0));
        b.push(lerp(band[j],band[i],cutB?t:0));
      });
      for(let k=0;k<4;k++) {
        const band=courses[k],next=courses[k+1];
        const m=[obsidian,basalt,obsidian,cinder][k];
        const from=[0.56,0.75,1.2,1][k]*v;
        const to=k===2?[2.75,0.66,0.46]:[0.96,1.27,1,1][k]*v;
        quad(m,a[k],b[k],b[k+1],a[k+1],from,from,to,to);
        if(cutA) quad(k<2?cinder:fire,band[i],a[k],a[k+1],next[i]);
        if(cutB) quad(k<2?cinder:fire,b[k],band[j],next[j],b[k+1]);
      }
    }
    const flames=ring(0.32,0.46,13.1,1.14,0.1), heart=ring(0.18,0.32,14.6,1.2,0.15);
    join(fire,hot,flames,0.8,1.24);
    join(sun,flames,heart,0.88,1.05);
    for(let i=0;i<n;i++) face(i%4===1?sun:light,heart[i],heart[(i+1)%n],[0,0.5,z+15.5]);
  }

  function binding(m,y,w,d,height,thickness=1.6) {
    const l=y-height*0.5,h=y+height*0.5,t=min(1,height*0.25);
    loft(m,[[l,w-thickness,d-thickness,0,0,0.72],[l+t,w,d,0,0,1.2],
            [h-t,w,d],[h,w-thickness,d-thickness,0,0,0.8]],16,0.84,true);
  }
  function scaleMail(w,L,part) {
    const tip=part===2;
    const start=part===0?6:0;
    const sections=12;
    const chain=tip?
      [[start-2,0.83,0.82,0],[start+1,1.03,1.09,0],[start+3,1.025,1.1,0],
       [L*0.44,0.97,1.06,0],[L*0.73,0.88,0.95,-1.1],[L*0.8,0.85,0.9,-1.4],
       [L*0.89,0.73,0.69,-2],[L*0.932,0.46,0.44,-3],[L*0.97,0.23,0.21,-4]] :
      [[start-2,0.83,0.82,0],[start+1,1.035,1.12,0],[start+3.8,1.025,1.1,0],
       [L*0.65,0.97,1.01,0],[L-8,0.96,1,0],[L-5,1,1.02,0],
       [L-2.6,0.99,1,0],[L-0.2,0.81,0.88,0]];
    const band=(profile,inside)=>range(sections+1,i=>{
      const [y,sx,sy,z]=profile;
      const a=(i/sections-0.5)*3.95;
      const peak=pow(max(cos(a),0),6);
      const point=tip?max(0,(y/L-0.45)*2.1):min(1,max(0,(y-L+12)/11));
      const scallop=peak*point*(tip?1.8:4);
      const side=abs(a)>1.7?1:0;
      return [(sx*w-inside)*signpow(sin(a),0.87),y+scallop-side*point*1.5,
              z+(sy*(w+1.2)-inside)*signpow(cos(a),0.85)+peak*sy*2.8];
    });
    const tops=chain.map(p=>band(p,0)),backs=chain.map(p=>band(p,1.9));
    for(let j=0;j<chain.length-1;j++) {
      const m=(tip?[copper,gold,basalt,basalt,bronze,copper,copper,gold]:
        [obsidian,flint,basalt,basalt,basalt,copper,gold])[j];
      for(let i=0;i<sections;i++) {
        const lo=tops[j],hi=tops[j+1],u=backs[j],v=backs[j+1];
        const tint=0.81+0.18*cos((i+0.5-sections/2)*0.48)+random()*0.1;
        const a=tint*(j===0?0.56:0.97),b=tint*(j===0?1.18:1.04);
        quad(m,lo[i],lo[i+1],hi[i+1],hi[i],a,a,b,b);
        quad(obsidian,u[i],v[i],v[i+1],u[i+1],0.64);
        if(j===0) quad(obsidian,u[i],u[i+1],lo[i+1],lo[i]);
        if(j===chain.length-2) quad(bronze,v[i+1],v[i],hi[i],hi[i+1]);
      }
      for(const q of [0,sections]) {
        const s=[tops[j][q],tops[j+1][q],backs[j+1][q],backs[j][q]];
        quad(bronze,...(q===0?s:s.reverse()));
      }
    }
    // A small raised ridge on each knuckle guard follows the curvature
    // of the shell, leaving a visible shadow at its foot.
    const surface=(x,y,h)=>{
      const Y=y-min(1,max(0,(y-L+12)/11))*2;
      let j=0;
      while(j<chain.length-2 && Y>chain[j+1][0]) j++;
      const low=chain[j],high=chain[j+1];
      const [,sx,sy,z]=lerp(low,high,(Y-low[0])/(high[0]-low[0]));
      const c=sqrt(max(0,1-pow(abs(x)/(w*sx),2/0.87)));
      return [x,y,z+pow(c,0.85)*sy*(w+1.2)+pow(c,6)*sy*2.8+h-1.1];
    };
    const bottom=part===0?L*0.421:4,top=L*(tip?0.70:0.9);
    const ridge=resize([[0,-1],[-0.95,-0.66],[-0.73,0.36],[0,1],[0.73,0.36],[0.95,-0.66]],
      w*(tip?0.42:0.54),(top-bottom)*0.5,0,(top+bottom)*0.5);
    plate(obsidian,ridge,surface,2.4,0.29,1.1,basalt);
    if(part===0) {
      const badge=resize(diamond,w*0.184,4.2,0,(top+bottom)*0.49);
      plate(copper,badge,(x,y,z)=>surface(x,y,z+3.05),1.1,0.21,0.55,gold);
    }
    if(tip) {
      loft(bronze,[[L*0.785,w*0.73,w*0.76,0,-0.9],[L*0.837,w*0.819,w*0.87,0,-1],
        [L*0.927,w*0.77,w*0.81,0,-1.7],[L*1.01,w*0.62,w*0.65,0,-2.45],
        [L*1.063,w*0.46,w*0.48,0,-2.75],[L*1.085,w*0.32,w*0.35,0,-3.1]],16,0.88);
      loft(copper,[[L*0.904,w*0.74,w*0.77,0,-1.4],[L*0.94,w*0.78,w*0.809,0,-1.85],
        [L*1.03,w*0.62,w*0.66,0,-2.6],[L*1.097,w*0.38,w*0.42,0,-3.5],
        [L*1.133,w*0.18,w*0.21,0,-3.9,1.2]],16,0.86);
    } else {
      for(const side of [-1,1]) local(side*(w-0.6),L-7,0,0,side*PI/2,0,()=>{
        boss(recess,0,0,-1,w*0.34,1.8,10);
        boss(copper,0,0,0.5,w*0.27,1.6);
        boss(gold,0,0,1.7,w*0.135,0.85,6);
      });
    }
  }
  function phalange(w,L,part) {
    const tip=part===2;
    loft(dark,[[-7,w*0.57,w*0.58],[-3,w*0.81,w*0.82],
         [3,w*0.84,w*0.88],[L*0.59,w*0.81,w*0.8],
         [L-5,w*0.8,w*0.82,0,-0.9],[L-1,w*0.71,w*0.72,0,-1.5],
         [L+(tip?0.3:4),w*0.47,w*0.47,0,tip?-2.8:-1.5]],14,0.84);
    if(!tip) {
      binding(bronze,L-3.5,w*0.86,w*0.92,5.5);
      binding(copper,L-4,w*0.875,w*0.94,2.4,0.7);
    }
    binding(leather,3,w*0.88,w*0.915,5.4);
    scaleMail(w,L,part);
    local(0,L*0.48,0,0,PI,0,()=>{
      const pad=resize(oct,w*0.72,L*0.33);
      plate(leather,pad,(x,y,d)=>[x,y,w*0.74-x*x*0.027+d],w*0.21,0.19,0.75);
      for(const y of [-L*0.075,L*0.065]) {
        line(lining,[[-w*0.44,y,w*0.92],[0,y+1,w*0.99],[w*0.44,y,w*0.92]],0.55,5);
      }
    });
  }
  function finger(x,y,z,yaw,pitch,roll,w,lengths,bends,phase) {
    local(x,y,z,pitch*rad,roll*rad,yaw*rad,()=>{
      phalange(w,lengths[0],0);
      local(0,1,0,0,0,0,()=>caldera(w,phase));
      local(0,lengths[0],0,bends[0]*rad,0,0,()=>{
        phalange(w*0.91,lengths[1],1);
        local(0,lengths[1],0,bends[1]*rad,0,0,()=>phalange(w*0.83,lengths[2],2));
      });
    });
  }
  finger(-49,34,-5,20,-8,-10,12.3,[36,25,25],[-22,-28],1);
  finger(-19,44,-3,8,-4,-5,14.2,[43,30,29],[-19,-24],2);
  finger(14,49,-2,-3,0,2,14.8,[46,32,31],[-12,-18],3);
  finger(46,45,-4,-12,1,9,14.1,[42,31,29],[-16,-25],4);

  // Abducted thumb, with the nail rotated outwards around a separate axis.
  local(38,-18,-6,-14*rad,22*rad,-58*rad,()=>{
    loft(dark,[[-19,19,19],[-5,25,24],[15,25,23],[30,20,18],[47,14,15]],18,0.9);
    const saddle=resize(oct,21,29,0,13);
    plate(bronze,saddle,(x,y,h)=>[x,y,19.5-x*x*0.024-y*0.12+h],5,0.12,1,copper);
    plate(basalt,resize(saddle,0.9,0.89),(x,y,h)=>[x,y,23.5-x*x*0.024-y*0.12+h],5,0.16,1.9);
    const spine=[[-4,0],[-6,14],[0,26],[6,14],[4,0],[0,-6]];
    plate(obsidian,spine,(x,y,h)=>[x,y,28-x*x*0.024-y*0.12+h],3.2,0.18,1.1,basalt);
    plate(copper,resize(diamond,3.2,5.5,0,12),flat(30),2,0.2,1,gold);
    local(0,10,0,0,PI,0,()=>{
      const pad=(x,y,h)=>[x,y,21.4-0.023*x*x-y*0.106+0.52*max(x+3,0)+0.08*max(-y,0)+h];
      const leatherPatch=resize(oct,19.7,24.6);
      plate(leather,leatherPatch,pad,6.1,0.2,1.3);
      const seam=resize([...oct,oct[0]],13.6,17.3).map(p=>pad(...p,6.35));
      stitch(seam,5.1,0.49);
      for(const y of [-4,3]) {
        const path=[[-8,y-1],[1,y],[8,y-1]].map(p=>pad(...p,6.88));
        line(lining,path,0.66);
      }
    });
    binding(copper,36,19,18.8,5);
    local(0,42,0,-4*rad,15*rad,16*rad,()=>{
      phalange(16.1,39,0);
      caldera(15,5);
      local(0,39,0,-18*rad,0,9*rad,()=>phalange(14.7,35,2));
    });
  });

  // Fitted glove and the separate grip pads on the inside of the hand.
  loft(dark,[[-81,44,26,0,-3],[-61,45,28,0,-3],[-33,48,27,0,-2],
    [-12,56,27,0,-2],[14,62,25,-1,-2],[30,63,24,-1,-3],
    [39,59,21,0,-4],[47,49,17,4,-4],[52,33,11,8,-4]],24,0.72);
  local(0,0,0,0,PI,0,()=>{
    const palm=(z)=>(x,y,h)=>[x,y,z-0.0029*x*x-0.001*y*y+h];
    const padA=[[-20,18],[-12,27],[7,32],[40,28],[54,20],[53,8],[36,1],[14,2],[-7,7]];
    const padB=[[49,-6],[45,-24],[30,-38],[5,-40],[-17,-37],[-20,-27],[-7,-15],[13,-6],[34,-3]];
    const padC=[[-53,24],[-46,34],[-31,37],[-21,29],[-27,19],[-44,16]];
    [[padA,27.3],[padB,27.6],[padC,27.6]].forEach(([outline,z])=>{
      plate(leather,outline,palm(z-2),7,0.19,2);
      let pts=outline.map(([x,y])=>[x,y]);
      const ctr=pts.reduce(([u,v],[x,y])=>[u+x/pts.length,v+y/pts.length],[0,0]);
      const path=pts.map(pt=>palm(z+5.27)(...lerp(pt,ctr,0.28),0));
      stitch([...path,path[0]],5,0.49);
    });
    for(let i=0;i<2;i++) {
      const y=13+i*5;
      line(lining,[[-2,y+2,32.65],[10,y,33.4],[24,y-1,31.95],[37,y,28.25]],0.77);
    }
  });

  // Cut out the heraldic flame with a continuous bevel around the concave
  // contour. The three colours are separate castings with stepped heights.
  function relief(m,pts,map,h,bevel=0.8) {
    const poly=pts.map(([x,y])=>new THREE.Vector2(x,y));
    if (THREE.ShapeUtils.isClockWise(poly)) poly.reverse();
    const count=poly.length;
    const inside=poly.map((p,i)=>{
      const a=p.clone().sub(poly[(i+count-1)%count]).normalize();
      const b=poly[(i+1)%count].clone().sub(p).normalize();
      const k=bevel/max(0.62,1+a.dot(b));
      return new THREE.Vector2(p.x-(a.y+b.y)*k,p.y+(a.x+b.x)*k);
    });
    const ring=(path,z)=>path.map(p=>map(p.x,p.y,z));
    const bottom=ring(poly,0), rim=ring(poly,h*0.66), top=ring(inside,h);
    join(m,bottom,rim,0.54,0.85);
    join(m,rim,top,0.97,1.37,0.13);
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(inside,[])) {
      face(m,top[a],top[b],top[c],1+top[a][1]*0.005,1+top[b][1]*0.005,1+top[c][1]*0.005);
    }
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(poly,[])) face(m,bottom[c],bottom[b],bottom[a],0.56);
  }

  const dorsal=z=>(x,y,d)=>[x,y,z+d-x*x*0.0029-0.00095*y*y];
  const gaunt=[[-44,-32],[-58,-12],[-65,13],[-57,27],[-20,38],[15,40],
               [51,33],[61,18],[55,-6],[43,-29],[0,-49]];
  plate(recess,gaunt,dorsal(18),10,0.09,1.5);
  plate(bronze,resize(gaunt,0.985),dorsal(26),6.4,0.073,1,copper);
  plate(copper,resize(gaunt,0.951),dorsal(30),4,0.055,0,gold);
  plate(obsidian,resize(gaunt,0.893),dorsal(32),5,0.13,0);
  for(const s of [-1,1]) {
    const wing=[[s*13,-32],[s*37,-23],[s*49,-3],[s*56,16],[s*47,24],[s*30,19],[s*23,-9]];
    plate(basalt,wing,dorsal(34),5.6,0.21,1.6);
    const feather=[[11,-34],[33,-25],[44,-13],[49,2],[36,-13],[28,-18]];
    relief(copper,resize(feather,s,1),dorsal(38),3,0.73);
    relief(gold,resize([[19,-29],[31,-23],[41,-13],[33,-23]],s,1),dorsal(40.8),0.77,0.24);
    stud(s*48,12,31.8,2.75);
    stud(s*42,-20,30.9,1.85);
  }
  const shield=[[0,-40],[26,-19],[34,7],[30,24],[15,31],[-13,31],[-30,23],[-34,6],[-25,-19]];
  plate(bronze,shield,dorsal(35),5,0.103,0,copper);
  plate(basalt,resize(shield,0.93,0.922),dorsal(38),6.6,0.165,0.5);
  const flame=[
    [0,-25],[-13,-16],[-20,-6],[-20,4],[-14,12],[-14,4],[-11,1],
    [-8,8],[-8,16],[-1,24],[-1,30],[8,21],[12,12],[10,5],
    [15,8],[17,14],[21,4],[20,-6],[14,-15]
  ];
  relief(recess,resize(flame,1.12,1.085,0,-1),flat(43.4),2.8,0.68);
  relief(copper,flame,flat(45.2),3.2,0.61);
  const plume=[[0,-20],[-11,-13],[-15,-6],[-15,0],[-10,-4],[-5,5],[-4,14],
               [1,21],[7,13],[7,4],[4,-2],[10,0],[15,4],[15,-5],[11,-13]];
  relief(cinder,plume,flat(48.15),1.85,0.45);
  const tongue=[[0,-17],[-9,-11],[-11,-7],[-7,-9],[0,3],[1,13],[4,6],[3,-6],[12,-2],[9,-10]];
  relief(fire,tongue,flat(49.75),1.5,0.37);
  plate(sun,resize(diamond,5.1,8.8,0,-8.1),flat(50.9),2.2,0.28,0.9,fire);
  plate(light,resize(diamond,1.9,4.1,0,-8.4),flat(53.05),0.9,0.22,0.66);
  for(const s of [-1,1]) {
    relief(gold,resize([[0,-34],[16,-22],[25,-10],[18,-24]],s,1),dorsal(44),1.85,0.46);
  }

  // The creased wrist is left flexible between the two pieces of armour.
  binding(lining,-54,50,32,35,5);
  binding(leather,-51,52,35,21,4);
  binding(red,-58,53,35.8,4.6);
  binding(bronze,-43,52.4,35.7,3.4);
  binding(gold,-42.5,52.7,36.1,1.4);
  const beltArc=(a,y,h=0)=>[(52.3+h)*signpow(sin(a),0.84),y,(35.2+h)*signpow(cos(a),0.84)];
  for(const y of [-54.8,-46.8]) stitch(range(33,i=>beltArc(i*TAU/32,y)),5.7,0.49);
  for(const a of [0.81,-0.87,2.18,3.51,4.72]) {
    const [x,y,z]=beltArc(a,-51);
    local(x,y,z,0,a,0,()=>stud(0,0,-0.6,2.5));
  }
  local(52,-50,0,0,PI/2,0,()=>{
    plate(leather,resize(oct,16,12),flat(-4),5,0.12);
    line(copper,[[-12,-7,1],[-9,-10,1],[9,-10,1],[12,-7,1],[12,7,1],[9,10,1],[-9,10,1],[-12,7,1],[-12,-7,1]],2.3,8);
    wire(gold,[-13,0,3],[3,0,3],1.9,8);
    boss(bronze,3,0,0,3.2,2.5);
  });

  // Splayed, scalloped vambrace. One continuous leather liner turns around
  // the bell, into the open sleeve and back under the cuff at the wrist.
  function cuff(a,t,e=0) {
    const flare=pow(max(t,0),1.42);
    return [(49+31*flare+e)*sin(a),
      -62-96*t+cos(a)*(1+12*t)-3.5*cos(2*a)+0.9*cos(5*a),
      (32+22*flare+e)*cos(a)-2];
  }
  function wrap(m,profile,n=54) {
    let prev;
    for(let k=0;k<=profile.length;k++) {
      const [t,e,v=1]=profile[k%profile.length];
      const arr=range(n,i=>cuff(i*TAU/n,t,e));
      if(prev) join(m,prev,arr,profile[k-1][2]??1,v,0.1);
      prev=arr;
    }
  }
  wrap(lining,[[1.045,-3,1],[1.02,0,1],[0.89,0,1],[0.67,0,1],
    [0.35,0,1],[0.04,0,1],[-0.02,-2,1],[0,-8,0.42],
    [0.28,-9,0.28],[0.68,-9,0.48],[0.93,-9,0.85],[1.025,-8,1.2]]);
  wrap(leather,[[1.036,-1],[1.02,1.5],[0.9,2],[0.89,-1]]);
  wrap(red,[[1.067,-4],[1.057,-1,1.26],[1.04,1],[1.01,1,0.67],
    [1,-9,0.65],[1.045,-8,1.13]]);
  wrap(bronze,[[0.95,3],[0.78,3],[0.46,2],[0.1,2],[0.085,-1],[0.94,-1]]);

  const plates=9;
  for(let i=0;i<plates;i++) {
    const a=i*TAU/plates;
    const u=TAU/plates*0.49;
    const field=base=>(x,y,z)=>cuff(a+x*u,0.49-y*0.405,base+z);
    const scale=[[-1,-0.86],[0,-1.08],[1,-0.86],[1,0.53],[0.74,0.93],
                 [0,1.14],[-0.74,0.93],[-1,0.53]];
    plate(obsidian,scale,field(0.5),5.6,0.115,1.2);
    plate(i%3===0?basalt:obsidian,resize(scale,0.93,0.955),field(4.2),5.4,0.18,2.6,basalt);
    const flourish=[[0,-1.02],[0.74,-0.86],[0.86,-0.26],[0.71,0.03],
      [0.53,-0.61],[0,-0.76],[-0.53,-0.61],[-0.71,0.03],[-0.86,-0.26],[-0.74,-0.86]];
    relief(copper,flourish,field(8.1),4.2,0.047);
    const accent=[[0,-0.995],[0.73,-0.831],[0.77,-0.58],[0.66,-0.77],
                  [0,-0.906],[-0.66,-0.77],[-0.77,-0.58],[-0.73,-0.831]];
    relief(gold,accent,field(11.9),1.7,0.018);
    const rib=[[0,-0.66],[0.22,-0.19],[0.14,0.54],[0,0.85],[-0.14,0.54],[-0.22,-0.19]];
    plate(i%3===0?copper:basalt,rib,field(9.5),3.1,0.22,1.2);
    if(i%3===0) {
      const socket=resize(diamond,0.44,0.42,0,0.045);
      plate(bronze,socket,field(10.8),5.1,0.17,0,copper);
      plate(recess,resize(socket,0.755,0.81),field(15.1),2.2,0.19,0,gold);
      plate(cinder,resize(socket,0.51,0.59),field(17),2.25,0.24,0.7,fire);
      plate(sun,resize(socket,0.24,0.35),field(19.17),1.5,0.19,1.3,fire);
    }
    local(...cuff(a,0.21,11.3),0,a,0,()=>stud(0,0,0,2.15));
  }
  // Rolled top seam and the heavy copper welt at the mouth of the bell.
  wrap(copper,[[0.154,7],[0.131,11],[0.07,11,1.09],[0.025,7],[0.023,0],[0.13,0]]);
  wrap(gold,[[0.082,10.5],[0.075,11.85],[0.055,11.55],[0.046,9]]);
  wrap(bronze,[[1.018,3],[1.002,8.4],[0.97,10],[0.891,10],[0.864,6.7],[0.885,0.5],[1.015,-0.1]]);
  wrap(copper,[[0.985,9],[0.978,10.4],[0.885,10.4],[0.872,7.8],[0.912,5],[0.98,7]]);
  wrap(gold,[[1.01,6],[0.991,10.6],[0.971,11.2],[0.955,10.3],[0.98,8]]);
  wrap(gold,[[0.914,9.5],[0.904,11.2],[0.89,11.4],[0.88,9],[0.9,8]]);
  for(let i=0;i<plates;i++) {
    const a=(i+0.5)*TAU/plates;
    local(...cuff(a,0.943,10.1),0,a,0,()=>{
      local(0,0,0,-0.33,0,0,()=>stud(0,0,0,2.82));
    });
    const edge=range(5,k=>cuff((i+k/4)*TAU/plates,1.047,0.35));
    stitch(edge,6.5,0.55);
    const seam=range(6,k=>cuff(a,0.42+0.118*k,-9.1));
    line(lining,seam,1.12,6);
  }
  for(const {p,rgb,uv,mat} of batches) {
    if(!p.length) continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const piece=new THREE.Mesh(g,mat);
    piece.name=mat.name;
    root.add(piece);
  }
  root.scale.setScalar(0.001);
  root.rotation.z=0.72;
  return root;
}
