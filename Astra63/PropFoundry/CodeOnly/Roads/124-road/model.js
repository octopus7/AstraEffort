import * as THREE from 'three';

// 흙길 수레자국. 4 m square. Repeat every 4 m on X. Grade at y=0,
// road shoulders at z=±1.5, wheel centres ±0.725. The cut faces match.
export const view = [1, 1.54, .59];

const clamp = x => Math.max(0, Math.min(1, x));
function smooth(a,b,x) {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
const mix = (a,b,t) => a + (b-a)*t;
const tau = Math.PI*2;
function generator(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}

// The horizontal coordinates in the painting follow the road. Pulling
// the mesh and the brushstrokes together keeps the wheel marks registered.
function paint() {
  const canvas = document.createElement('canvas');
  const size=1024;
  canvas.width=canvas.height=size;
  const c=canvas.getContext('2d');
  const im=c.createImageData(size,size);
  const rng=generator(17244);
  const table=Float32Array.from({length:16384},()=>rng()-.5);
  function noise(u,v,k,l=k){
    const a=u*k,b=v*l,x=Math.floor(a),y=Math.floor(b);
    const s=smooth(0,1,a-x),t=smooth(0,1,b-y);
    const i=x%k,j=y%l,m=(x+1)%k,n=(y+1)%l;
    return mix(mix(table[i+j*128],table[m+j*128],s),mix(table[i+n*128],table[m+n*128],s),t);
  }
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u=x/size,v=y/size,z=Math.abs(4*v-2);
    const broad=noise(u,v,7,9),mid=noise(u,v,17,32),small=noise(u,v,58,102);
    const dust=noise(u,v,115,121), streak=noise(u,v,10,118);
    const verge=smooth(1.35,1.60,z+.21*broad+.13*mid+.07*small);
    const wheel=Math.abs(z-.725+.009*mid+.009*small);
    const channel=1-smooth(.043,.087,wheel+.018*streak+.016*mid);
    const rut=1-smooth(.055,.144,wheel+.035*mid);
    const rim=smooth(.07,.109,wheel)*(1-smooth(.11,.19,wheel));
    const polish=1-smooth(.012,.052,wheel);
    const bank=smooth(1.17,1.5,z+.21*broad);
    const median=1-smooth(.10,.50,z+.14*mid);
    const speck=small*10+dust*9+(rng()-.5)*5;
    const light=broad*31+mid*17+speck
      -31*channel-26*rut+rim*14+polish*14+(26*streak+17*mid)*rut
      -21*bank-median*(10+14*mid);
    const green=22*broad+22*mid+speck+11*small;
    const i=(y*size+x)*4;
    im.data[i]=mix(178+light,109+green,verge);
    im.data[i+1]=mix(125+light-8*rut,132+green,verge);
    im.data[i+2]=mix(77+.77*light-3*rut,55+.59*green,verge);
    im.data[i+3]=255;
  }
  c.putImageData(im,0,0);
  function fleck(x,y,w,h,angle,fill) {
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle=fill;c.beginPath();c.moveTo(-w,-h*.18);
    c.lineTo(-w*.36,-h);c.lineTo(.64*w,-h*.62);
    c.lineTo(w,h*.14);c.lineTo(w*.21,h*.91);
    c.lineTo(-w*.7,h*.62);c.closePath();c.fill();c.restore();
  }
  for(let i=0;i<6600;i++){
    const x=rng()*size,y=rng()*size,z=Math.abs(y-512);
    const onGrass=z>383;
    const w=1+rng()**4*(onGrass?5:8);
    const h=w*(.17+rng()*.46);
    if(x<w+1||x>size-1-w||y<w+1||y>size-w-1) continue;
    const tilt=(rng()-.5)*(onGrass?3:1.4);
    fleck(x,y,w,h,tilt,onGrass?(rng()<.6?'#d3cf602d':'#40553722'):
      (rng()<.55?'#ffd18a45':'#743d2126'));
  }
  // Clay plates and hairline splits on the compacted shoulders.
  for(let i=0;i<52;i++) {
    const x=35+954*rng(),y=512+(rng()<.5?1:-1)*(rng()<.6?242+96*rng():128*rng());
    let a=rng()*tau;
    c.beginPath();c.moveTo(x,y);
    for(let k=1;k<7;k++){
      a+=tau/7;
      const d=6+14*rng();
      c.lineTo(x+Math.cos(a)*d*1.15,y+Math.sin(a)*d*.69);
    }
    c.strokeStyle='#ffe39345';c.lineWidth=2.8;c.stroke();
    c.strokeStyle='#874d343d';c.lineWidth=1.5;c.stroke();
  }
  for (const side of [-1,1]) {
    const y=512+.725*256*side;
    for (let j=0;j<215;j++) {
      const len=4+rng()**2*52,x=len+(1024-2*len)*rng();
      const v=(rng()-.5)*53;
      fleck(x,y+v,len, .4+rng()*.91,(rng()-.5)*.07,
        rng()<.6?'#f2c08046':'#582c2339');
    }
    // Sparse iron rim joint impressions.
    for (let j=0;j<12;j++) {
      const x=43+85*j+rng()*8, a=Math.PI/2+(rng()-.5)*.22;
      fleck(x+2,y,8+rng()*6,1.4,a,'#f4b6687c');
      fleck(x,y,9+rng()*5,1.3,a,'#5c2f2369');
    }
  }
  // Alternating, slightly scuffed horseshoe prints.
  for (let j=0;j<10;j++) {
    c.save();
    c.translate(50+j*102+34*(rng()-.5),500+(j%2?31:-34)+rng()*21+Math.sin(j)*17);
    c.rotate((rng()-.5)*.74);
    c.lineCap='round';
    const f=(j===2||j===7?.16:.46)+rng()*.42;
    c.globalAlpha=f;
    for (const [dy,width,col] of [[2,7,'#ffe1a0a3'],[0,6,'#9b5b36b0'],[-1,3,'#753e29ae']]) {
      c.beginPath();c.moveTo(-13,dy-11);c.bezierCurveTo(21,dy-19,21,dy+18,-12,dy+11);
      c.lineWidth=width;c.strokeStyle=col;c.stroke();
    }
    fleck(-1,-4,7,2,.19,'#ffc78073');
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Buff earth, worn treads and shoe impressions';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

function road(x,s) {
  const t=(x+2)*tau/4;
  const b=Math.abs(s),sign=Math.sign(s);
  const bend=.043*Math.sin(t)+.019*Math.sin(t*2)+.006*Math.sin(5*t);
  const edge=.051*Math.sin(5*t+sign*2)+.024*Math.sin(t*11)+.014*Math.sin(17*t);
  const z=s+(bend+edge*smooth(.93,1.52,b)+sign*.015*Math.sin(t*3)*smooth(.15,.68,b))*(1-smooth(1.58,2,b));
  const d=Math.abs(b-.725);
  const groove=1-smooth(.038,.116,d);
  const heave=smooth(.075,.118,d)*(1-smooth(.119,.22,d));
  const dirt=.006*Math.sin(t*6+11*s)*Math.cos(23*s-t*3)+.003*Math.sin(t*19+s*37);
  const sod=smooth(1.29,1.65,b)*(1-smooth(1.76,2,b));
  const level=-.022+.008*Math.cos(4*s+t)+dirt
    +heave*(.018+.005*Math.sin(t*8+sign))
    -groove*(.055+.008*Math.sin(4*t+9*s))+.011*sod;
  return [x,Math.min(0,level*(1-smooth(1.93,2,b))),z];
}

function surface(pos,ids,uv,colors) {
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(colors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(ids);g.computeVertexNormals();
  return g;
}
export function createProp() {
  const root=new THREE.Group();
  root.name='흙길 수레자국';
  function add(g,material){
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial(material));
    m.name=material.name;root.add(m);
  }
  const zones=[0,.086,.17,.25,.33,.41,.49,.55,.59,.617,.638,.662,.684,.704,.725,
    .746,.766,.788,.812,.834,.86,.9,.96,1.025,1.09,1.16,1.235,1.31,1.38,1.45,1.52,1.6,1.68,1.76,1.84,1.92,2];
  const rows=zones.slice(1).reverse().map(t=>-t).concat(zones);
  const p=[],uv=[],ind=[],steps=64,stride=steps+1;
  rows.forEach((s,j)=>{
    for(let i=0;i<=steps;i++){
      const k=p.length/3;
      p.push(...road(i/steps*4-2,s));uv.push(i/steps,.5-s*.25);
      if(i>0&&j>0)ind.push(k-stride-1,k-1,k,k-stride-1,k,k-stride);
    }
  });
  add(surface(p,ind,uv),{name:'Rutted ochre clay with grassy shoulders',map:paint(),roughness:.98});

  // Continuous cutaway underneath, no lip on the placement boundary.
  const sp=[],si=[],sc=[],su=[],loops=[];
  for(let i=0;i<=steps;i++)loops.push(i);
  for(let j=1;j<rows.length;j++)loops.push(j*stride+steps);
  for(let i=steps-1;i>=0;i--)loops.push((rows.length-1)*stride+i);
  for(let j=rows.length-2;j>=0;j--)loops.push(j*stride);
  loops.forEach((n,i)=>{
    const [x,y,z]=p.slice(3*n,3*n+3);
    const a=i*3,b=(i+1)%loops.length*3;
    const k=.009*Math.sin(x*7+z*5);
    sp.push(x,y,z,x,-.11+k,z,x,-.17,z);
    const grass=Math.abs(z)>=1.49;
    for(const col of [grass?0x8a813b:0xb77945,0x96603e,0x774633]){
      const c=new THREE.Color(col).multiplyScalar(1+6*k);
      sc.push(c.r,c.g,c.b);
    }
    su.push(i/loops.length,1,i/loops.length,.34,i/loops.length,0);
    si.push(a,b,a+1,b,b+1,a+1,a+1,b+1,a+2,b+1,b+2,a+2);
  });
  const base=sp.length/3;
  sp.push(-2,-.17,-2,2,-.17,-2,2,-.17,2,-2,-.17,2);
  for(let k=0;k<4;k++)sc.push(.14,.055,.03);
  su.push(0,0,1,0,1,1,0,1);si.push(base,base+1,base+2,base,base+2,base+3);
  add(surface(sp,si,su,sc),{name:'Stratified reddish subsoil',vertexColors:true,roughness:1});
  const rand=generator(1245);
  const rocks=[],rc=[],ri=[],ru=[];
  const stone=new THREE.DodecahedronGeometry(1,0);
  const a=stone.attributes.position;
  const point=new THREE.Vector3();
  for(let j=0;j<147;j++){
    const bank=j<87;
    const x=3.78*(rand()-.5),s=(rand()<.5?1:-1)*(bank?1.2+.64*rand():rand()*1.21);
    if(Math.abs(Math.abs(s)-.725)<.077)continue;
    const [cx,cy,cz]=road(x,s);
    const size=.013+rand()**2*(bank?.071:.032);
    const col=new THREE.Color([0x9b7452,0x9a8770,0xbb956d,0xc9aa7b,0xdabc8a,0x8c7663][Math.floor(rand()*6)]);
    const rotation=new THREE.Euler(rand()*.55,rand()*tau,rand()*.6);
    const h=size*(rand()*.36+.28),w=size*(.47+rand()*.51);
    for(let k=0;k<a.count;k++){
      point.fromBufferAttribute(a,k).applyEuler(rotation);
      const m=1+Math.sin(point.x*4+point.y*5+j)*.11;
      rocks.push(cx+point.x*size*m,cy+point.y*h*m+.002,cz+point.z*w*m);
      ri.push(ri.length);ru.push(stone.attributes.uv.getX(k),stone.attributes.uv.getY(k));
      const v=.81+.22*point.y;
      rc.push(col.r*v,col.g*v,col.b*v);
    }
  }
  stone.dispose();
  add(surface(rocks,ri,ru,rc),{name:'Flint, soft sandstone and clay gravel',roughness:.92,vertexColors:true});
  const gp=[],gc=[],gi=[],gu=[];
  for(let j=0;j<140;j++){
    const x=(rand()-.5)*3.72, s=(rand()<.5?1:-1)*(1.37+.50*rand());
    const [cx,cy,cz]=road(x,s);
    const len=(.05+.117*rand())*(s<0?.92:1);
    const tip=new THREE.Color([0xc6ca57,0xb0bc46,0xe0d670,0x95b048][j%4]);
    for(let k=0;k<6;k++) {
      const angle=k*tau/6+rand(),dx=Math.cos(angle),dz=Math.sin(angle);
      const h=len*(.56+.44*rand()),w=.009+.012*rand(),lean=.32+.55*rand();
      const n=gp.length/3;
      for(const [t,f,v] of [[0,1,.24],[.62,.7,.7],[1,0,1]]){
        const ax=cx+dx*(.01+t*t*lean*h)+.015*t;
        const az=cz+dz*(.01+t*t*lean*h);
        const ay=cy-.014+h*t;
        for(const side of (f?[-1,1]:[0])){
          gp.push(ax-side*w*f*dz,ay,az+side*w*f*dx);
          gu.push(.5+.5*side,t);gc.push(tip.r*v,tip.g*(v+.06),tip.b*v);
        }
      }
      gi.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);
    }
  }
  add(surface(gp,gi,gu,gc),{name:'Meadow grass with sunlit tips',vertexColors:true,roughness:.9,side:THREE.DoubleSide});
  return root;
}
