import * as THREE from 'three';

export const view = [.53,.92,1];

// A kitchen-garden plot with four raised drills, 760 mm apart and running along Z.
// Lifting the table beets leaves the two rows of cabbages and the disturbed soil.
export function setState(root,active){
  const crop=root.getObjectByName('Table beet harvest');
  if(crop)crop.visible=!active;
}

export function createProp(){
  const plot=new THREE.Group();
  plot.name='Furrowed vegetable plot';
  const harvest=new THREE.Group();
  harvest.name='Table beet harvest';
  plot.add(harvest);
  const PI=Math.PI, tau=2*PI, V=THREE.Vector3;
  let seed=78537;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const range=(lo,hi)=>lo+(hi-lo)*random();
  const choose=colors=>colors[Math.floor(random()*colors.length)];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fade=x=>clamp(x)**2*(3-2*clamp(x));
  const color=(hex,v=1)=>new THREE.Color(hex).multiplyScalar(v);

  // Assemble the small individual surfaces directly into one indexed mesh per finish.
  function batch(parent,name,roughness,twoSided=false){
    const p=[],t=[],c=[],idx=[];
    return {
      point(v,col,u,w){
        const j=p.length/3;
        p.push(v.x,v.y,v.z); c.push(col.r,col.g,col.b);t.push(u,w);
        return j;
      },
      tri(...a){idx.push(...a);},
      quad(a,b,d,e){idx.push(a,b,d,b,e,d);},
      finish(){
        const g=new THREE.BufferGeometry();
        for(const [key,a,size] of [['position',p,3],['color',c,3],['uv',t,2]])
          g.setAttribute(key,new THREE.Float32BufferAttribute(a,size));
        g.setIndex(idx); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({name,roughness,metalness:0,
          vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide});
        const obj=new THREE.Mesh(g,m);
        obj.name=name;parent.add(obj);
      }
    };
  }
  const loam=batch(plot,'Moist umber loam',.99);
  const crumbs=batch(plot,'Sun dried earth clods and flint',.96);
  const mulch=batch(plot,'Cut oat straw',.9,true);
  const weeds=batch(plot,'Fresh shoots along the margin',.8,true);
  const brassica=batch(plot,'Cabbage leaves with pale midribs',.73,true);
  const bulbs=batch(harvest,'Crimson beet shoulders',.61);
  const tops=batch(harvest,'Ruby stems and chard greens',.75,true);
  const pitch=.76, halfW=1.52, halfL=1.635;
  function ridge(x,z){
    const drift=.012*Math.sin(5*z+3*x)+.009*Math.sin(3*x-8*z);
    return Math.pow(.5-.5*Math.cos((x+drift)*tau/pitch),1.19);
  }
  function margin(x,z){
    return fade((halfL-Math.abs(z))/.31)*fade((halfW-Math.abs(x))/.18);
  }
  function soil(x,z){
    const r=ridge(x,z);
    return margin(x,z)*(.028+.21*r+.006*Math.sin(18*x+24*z)+.009*Math.sin(7*x-7*z));
  }
  const beets=[],cabbages=[];
  for(let row=0;row<4;row++){
    const isBeet=row%2===1,n=isBeet?6:5;
    for(let j=0;j<n;j++){
      const x=(row-1.5)*pitch+range(-.039,.039);
      const z=(j-(n-1)/2)*(isBeet ? .476 : .575)+range(-.035,.035);
      (isBeet?beets:cabbages).push({x,z,s:range(.86,1.15),rot:range(0,tau)});
    }
  }

  // The sides run down to the ground in a broken earthen edge, without a backing slab.
  const nx=56,nz=39,surface=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const outside=(!i||!j||i===nx||j===nz);
    let x=halfW*(2*i/nx-1),z=halfL*(2*j/nz-1);
    x+=range(-.016,.016);z+=range(-.022,.022);
    x+=(.018*Math.cos(z*5.4)+.018*Math.sin(z*19))*fade((Math.abs(x)-1.32)/.18);
    z+=(.042*Math.cos(x*7.7)+.022*Math.sin(x*23))*fade((Math.abs(z)-1.36)/.22);
    const a=ridge(x,z),border=margin(x,z);
    let h=outside?0:soil(x,z)+range(-.016,.016)*Math.sqrt(border);
    let earth=color(0x533321).lerp(color(0xa8673d),a*.97);
    for(const crop of cabbages){
      const d=Math.hypot(x-crop.x,z-crop.z);
      earth.multiplyScalar(.22+.78*fade(d/(.317*crop.s)));
    }
    for(const crop of beets){
      const d=Math.hypot(x-crop.x,z-crop.z);
      if(d>.18)continue;
      h-=.062*(1-fade(d/.103));
      earth.lerp(color(0x3e2119),.95*(1-fade(d/.18)));
    }
    earth.multiplyScalar(range(.79,1.16)*(.73+.27*border));
    const v=new V(x,Math.max(0,h),z);
    surface.push(v);
    const b=loam.point(v,earth,i/nx,j/nz);
    if(i&&j)loam.quad(b-nx-2,b-1,b-nx-1,b);
  }
  const boundary=[];
  for(let i=0;i<nx;i++)boundary.push(i);
  for(let j=0;j<nz;j++)boundary.push(j*(nx+1)+nx);
  for(let i=nx;i>0;i--)boundary.push(nz*(nx+1)+i);
  for(let j=nz;j>0;j--)boundary.push(j*(nx+1));
  const center=loam.point(new V(),color(0x553324),.5,.5);
  const rim=boundary.map(j=>{
    const p=surface[j];
    return loam.point(p,color(0x543125),p.x/(halfW*2)+.5,p.z/(halfL*2)+.5);
  });
  for(let i=0;i<rim.length;i++)loam.tri(center,rim[i],rim[(i+1)%rim.length]);

  // Seat gravel, straw and shoots on the triangulated mound.
  function surfaceAt(x,z){
    const col=Math.floor(nx*(x/halfW+1)/2),row=Math.floor(nz*(z/halfL+1)/2);
    for(let i=Math.max(0,col-1);i<=Math.min(col+1,nx-1);i++){
      for(let j=Math.max(0,row-1);j<=Math.min(row+1,nz-1);j++){
        const n=j*(nx+1)+i;
        for(const [a,b,c] of [[n,n+nx+1,n+1],[n+nx+1,n+nx+2,n+1]]){
          const A=surface[a],B=surface[b],C=surface[c];
          const det=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z);
          const u=((B.z-C.z)*(x-C.x)+(C.x-B.x)*(z-C.z))/det;
          const v=((C.z-A.z)*(x-C.x)+(A.x-C.x)*(z-C.z))/det;
          if(u>=0&&v>=0&&u+v<=1)return u*A.y+v*B.y+(1-u-v)*C.y;
        }
      }
    }
    return 0;
  }
  // Scatter flattened, tilted clods. Values follow the shaded troughs.
  function stone(x,y,z,w,h,d,a,tone){
    const v=(dx,dy,dz)=>new V(x+dx*Math.cos(a)-dz*Math.sin(a),y+dy,z+dx*Math.sin(a)+dz*Math.cos(a));
    const top=crumbs.point(v(w*.17,h,d*.07),color(tone,1.02),.53,.54);
    const bottom=crumbs.point(v(0,-Math.min(.45*h,y),0),color(tone,.47),.5,.5);
    const indices=[];
    for(let j=0;j<6;j++){
      const t=j*tau/6,k=range(.74,1.15);
      indices.push(crumbs.point(v(w*k*Math.sin(t),h*range(-.17,.28),d*k*Math.cos(t)),
        color(tone,range(.69,.98)),.5+.5*Math.sin(t),.5+.5*Math.cos(t)));
    }
    for(let j=0;j<6;j++){
      const p=indices[j],q=indices[(j+1)%6];
      crumbs.tri(top,p,q,bottom,q,p);
    }
  }
  for(let i=0;i<146;i++){
    const x=range(-1.447,1.447),z=range(-1.51,1.51);
    const size=range(.016,.054),h=surfaceAt(x,z);
    if(h<.018)continue;
    const tone=choose([0x73432d,0x8c5135,0x9d6544,0x664130,0x80513b,0x75584a,0xb0835f]);
    stone(x,h-.005,z,size,size*range(.47,.84),size*range(.57,.95),range(0,tau),tone);
  }
  for(const crop of beets){
    for(let j=0;j<5;j++){
      const a=range(0,tau);
      const x=crop.x+.10*Math.cos(a),z=crop.z+.10*Math.sin(a);
      stone(x,surfaceAt(x,z)-.008,z,.038,.024,.025,a+PI/2,choose([0x623d2c,0x80503a,0x9e5935]));
    }
  }
  function blade(out,x,z,rot,len,w,h,tone){
    let prior;
    for(let j=0;j<4;j++){
      const t=j/3,dx=Math.cos(rot),dz=Math.sin(rot),r=t*len;
      const xx=x+dx*r,zz=z+dz*r;
      const y=h?surfaceAt(x,z)-.006+h*(1.64*t-.64*t*t):surfaceAt(xx,zz)+.002+.004*Math.sin(PI*t);
      const width=w*(1-.96*(t*t));
      const c=color(tone,h ? .59+.59*t : .73+.24*t);
      const a=out.point(new V(xx+dz*width,y,zz-dx*width),c,0,t);
      out.point(new V(xx-dz*width,y+.002,zz+dx*width),c,1,t);
      if(j)out.quad(prior,prior+1,a,a+1);
      prior=a;
    }
  }
  for(let i=0;i<79;i++){
    const x=range(-1.36,1.36),z=range(-1.4,1.4);
    blade(mulch,x,z,range(0,tau),range(.047,.133),range(.0024,.0055),0,choose([0xc69455,0xb8844d,0xe1ae61]));
  }
  for(let i=0;i<32;i++){
    const x=range(-1.39,1.39),z=range(-1.418,1.418);
    if(ridge(x,z)>.48)continue;
    for(let j=0;j<5;j++)blade(weeds,x,z,j*1.23+range(-.24,.24),range(.02,.062),
        range(.006,.013),range(.038,.103),choose([0x7a9b42,0x759348,0x9aab4f]));
  }

  // A leaf is a curved, ribbed sheet. Each row of the profile gives reach,
  // height, half-width, and the rise of the edges above the midrib.
  function leaf(out,x,y,z,angle,s,profile,tone,heart,isBeet=false){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    const bend=range(-.049,.049), phase=range(0,tau),shine=range(.9,1.095);
    const across=[-1,-.57,-.095,0,.095,.57,1];
    const rows=profile.length;
    let last;
    for(let j=0;j<rows;j++){
      const t=j/(rows-1),[r,e,w,curl]=profile[j];
      const width=w*range(.89,1.12);
      let first;
      for(let i=0;i<across.length;i++){
        const u=across[i],rib=i===3?1:0;
        const wrinkle=Math.sin(j*2.7+u*2.1+phase);
        const lateral=(width*u*(1+.105*wrinkle)+bend*t*t)*s;
        const radial=(r-.15*width*u*u+.004*wrinkle*Math.abs(u))*s;
        const height=(e+curl*u*u+Math.min(.011,width*.31)*wrinkle*u*u+.003*rib)*s;
        const v=new V(x+ca*radial-sa*lateral,y+height,z+sa*radial+ca*lateral);
        const leafColor=color(tone).lerp(color(heart),.04+.205*t+.47*rib*(1-t*.59));
        if(isBeet){
          const b=1-fade((t-.19)/.30);
          leafColor.lerp(color(0xc52845),b+.5*rib*(1-b)*(1-t*t));
        }
        leafColor.multiplyScalar(shine*(.37+.67*t+.15*Math.abs(u)+.074*wrinkle));
        const n=out.point(v,leafColor,(1+u)*.5,t);
        if(i===0)first=n;
        if(j&&i)out.quad(last+i-1,last+i,n-1,n);
      }
      last=first;
    }
  }

  // Outer, cupped and tightly folded leaves are grown from the same crown.
  const outer=[[.012,.006,.013,0],[.069,.049,.037,.021],[.124,.074,.083,.032],
    [.181,.092,.109,.036],[.228,.096,.099,.03],[.267,.079,.061,.022],[.276,.068,.014,.006]];
  const cupped=[[.017,.013,.018,0],[.065,.049,.063,.021],[.117,.086,.102,.042],
    [.151,.151,.106,.041],[.161,.195,.095,.022],[.149,.214,.067,.015],[.137,.228,.013,.006]];
  const folded=[[.024,.058,.016,0],[.086,.095,.068,.017],[.119,.148,.081,.018],
    [.107,.208,.09,.023],[.077,.238,.074,.004],[.035,.251,.054,-.009],[-.026,.246,.01,-.004]];
  for(const {x,z,s,rot} of cabbages){
    const y=surfaceAt(x,z)-.015;
    for(let i=0;i<6;i++)leaf(brassica,x,y,z,i*tau/6+rot,s*range(.84,1.06),outer,
      choose([0x285f47,0x2a6545,0x30754c,0x367957]),0x9fc76d);
    for(let i=0;i<5;i++)leaf(brassica,x,y,z,i*tau/5+rot+.43,s*range(.92,1.06),cupped,
      choose([0x478a4e,0x4d9455,0x40865b]),0xb6d873);
    for(let i=0;i<4;i++)leaf(brassica,x,y,z,i*tau/4+rot+1.2,s*(1-.045*i),folded,
      choose([0x78ac47,0x82b947,0x68a95a]),0xe2e78b);
  }

  function beet(x,y,z,s,a){
    const profile=[[-.107,.011,0x823738],[-.065,.055,0x702634],[-.021,.085,0x98203a],
      [.039,.092,0xb4233f],[.084,.075,0xc63849],[.113,.044,0x962240],[.116,.001,0x75322c]];
    let first;
    for(let j=0;j<profile.length;j++){
      const [h,r,tone]=profile[j];
      for(let i=0;i<=12;i++){
        const t=i*tau/12+a, radius=r*s*(1+.035*Math.sin(5*t));
        const v=new V(x+radius*Math.sin(t),y+h*s,z+radius*Math.cos(t));
        const b=bulbs.point(v,color(tone,.84+.14*Math.sin(3*t)+.18*j/6),i/12,j/6);
        if(!i)first=b;
        if(j&&i)bulbs.quad(b-14,b-13,b-1,b);
      }
    }
    for(let i=1;i<11;i++)bulbs.tri(first,first+i,first+i+1);
  }
  const greenLeaf=[[.007,.096,.006,0],[.024,.144,.007,.002],[.057,.197,.02,.008],
    [.092,.231,.05,.017],[.136,.257,.075,.024],[.174,.269,.073,.017],
    [.208,.263,.053,.003],[.231,.242,.007,0]];
  const upright=[[.001,.1,.005,0],[.01,.161,.008,.002],[.022,.224,.027,.009],
    [.041,.266,.058,.015],[.056,.334,.07,.017],[.081,.375,.056,.009],
    [.101,.398,.038,.001],[.122,.406,.006,0]];
  for(const {x,z,s,rot} of beets){
    const y=soil(x,z)+.004;
    beet(x,y,z,s,rot);
    for(let i=0;i<5;i++)leaf(tops,x,y,z,rot+i*tau/5,s*range(.86,1.09),greenLeaf,
      choose([0x406832,0x507939,0x345b31,0x3f6c37]),0x91aa52,true);
    for(let i=0;i<3;i++)leaf(tops,x,y,z,rot+.6+i*tau/3,s*range(.88,1.14),upright,
      choose([0x617c30,0x59863d,0x699237]),0xc1ce61,true);
  }

  for(const b of [loam,crumbs,mulch,weeds,brassica,bulbs,tops])b.finish();
  return plot;
}
