import * as THREE from 'three';

// 흙길 모퉁이. 4 x 4 m tile, centred at XZ = 0 with the surface at Y = 0.
// The 3 m lane connects the middle of +Z to the middle of +X. Rotate in
// quarter turns about Y. Both end cuts are level and exactly 3 m across.
export const view = [.58,1.37,1];

const {sin,cos,PI,max,min,abs,sqrt,floor}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const tau=2*PI;
const clip=x=>max(0,min(1,x));
const smooth=x=>clip(x)**2*(3-2*clip(x));
const bell=x=>max(0,1-x*x)**2;
function generator(seed) {
  return function random(a=0,b=1) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*(seed/4294967296);
  };
}

// Separate low-frequency islands, strokes dragged along the curve, and
// small broken edges of sod. Each band blends to a fixed cut at either end.
function field() {
  const rnd=generator(73419);
  const table=Float32Array.from({length:4096},()=>rnd(-1,1));
  return function sample(x,z) {
    const i=floor(x),j=floor(z),u=smooth(x-i),v=smooth(z-j);
    const k=i&63,l=(i+1)&63,a=(j&63)*64,b=((j+1)&63)*64;
    return (table[a+k]*(1-u)+table[a+l]*u)*(1-v)
          +(table[b+k]*(1-u)+table[b+l]*u)*v;
  };
}

function paint(noise) {
  const n=512;
  const bytes=new Uint8Array(n*n*4);
  const tracks=[1.331,2.669];
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const x=4*(1-(i+.5)/n), z=4*(1-(j+.5)/n);
    const r=sqrt(x*x+z*z), a=Math.atan2(z,x);
    const f=smooth(min(x,z)*3.2);
    const cloud=noise(x*1.71,z*1.71), patch=noise(x*6+1.91,z*6+.6);
    const crumbs=noise(x*29,z*29), grain=noise(x*67,z*67);
    const edge=abs(r-2)-1.5+f*(.122*patch+.043*crumbs+.019*grain+.068*cloud);
    const moss=smooth((edge+.057)*10);
    const shoulder=smooth((edge+.42)/.43);
    const streaks=noise(r*39,a*13);
    const beds=noise(r*8,a*7);
    let clay=(13*cloud+8*patch+crumbs*5+grain*3+streaks*4+6*beds)*f;
    clay+=8*smooth((patch+.26)*5)*f-26*shoulder;
    for(const track of tracks) {
      const d=(r-track)+f*(.036*noise(a*5,track*4)+.013*streaks);
      const wear=noise(31*r+4,24*a)*f;
      const stroke=d+.013*wear;
      clay+=13*bell(d/.34)-33*bell(d/.126)-18*bell((stroke-.084)/.036);
      clay+=12*bell((stroke+.128)/.043)+7*bell((d+.03)/.049);
      clay+=bell(d/.243)*(streaks*11+8*wear);
    }
    clay-=6*bell((r-2)/.37);
    const speck=noise(x*13.4,z*14.1);
    const sod=14*cloud+13*patch+8*speck+5*crumbs+grain*2;
    const cut=18*smooth((edge+.035)*6)*smooth((.24-edge)*5);
    const lichen=13*smooth((patch+.07)*4);
    const p=(j*n+i)*4;
    const groundR=171+clay, groundG=108+clay*.844-shoulder*6, groundB=59+clay*.615;
    bytes[p]=groundR*(1-moss)+(88+sod+lichen+cut*.5)*moss;
    bytes[p+1]=groundG*(1-moss)+(112+sod*1.13+lichen-cut)*moss;
    bytes[p+2]=max(8,groundB*(1-moss)+(43+sod*.44+lichen*.48-cut*.45)*moss);
    bytes[p+3]=255;
  }
  // Narrow broken streaks in the clay follow the curved wheel grooves.
  // These are marks in the surface rather than raised travelling geometry.
  const brush=generator(5880);
  function stroke(angle,r,length,width,value) {
    const steps=Math.ceil(r*length*n/4),drift=brush(-.41,.41)*width;
    for(let k=0;k<steps;k++) {
      const f=k/steps, shape=sin(PI*f), t=angle+length*f;
      if(t<.023||t>PI*.5-.023) continue;
      for(let l=0;l<width*256*shape;l++) {
        const rr=r+drift*f+(l/128-width*shape);
        const i=floor((4-rr*cos(t))*n/4),j=floor((4-rr*sin(t))*n/4);
        if(i<1||j<1||i>=n-1||j>=n-1) continue;
        const at=(n*j+i)*4;
        for(let b=0;b<3;b++) bytes[at+b]=max(0,min(255,bytes[at+b]+value*(1-.15*b)));
      }
    }
  }
  for(let j=0;j<138;j++) {
    const t=brush(.016,1.527);
    const r=j<86 ? tracks[j%2]+brush(-.176,.176) : brush(.622,3.39);
    const arc=brush(.045,.325)/r;
    const w=brush(.006,.016);
    stroke(t,r,arc,w,brush(-12,-5));
    stroke(t,r-w*.91,arc*.76,w*.72,brush(6,13));
  }
  const tex=new THREE.DataTexture(bytes,n,n);
  tex.name='Interleaved loam, wheel scuffs and green turf';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

class Finish {
  constructor(name,roughness,map=null) {
    this.mat=new THREE.MeshStandardMaterial({name,roughness,map,side:THREE.DoubleSide,vertexColors:true});
    this.pos=[];this.col=[];this.uv=[];this.idx=[];
  }
  grid(n,m,fn,loop=false) {
    const w=loop?n:n+1;
    for(let j=0;j<=m;j++) for(let i=0;i<w;i++) {
      const [p,c,u=i/n,v=j/m]=fn(i/n,j/m,i,j);
      const k=this.pos.length/3;
      this.pos.push(p.x,p.y,p.z);
      this.col.push(c.r,c.g,c.b);
      this.uv.push(u,v);
      if(i===n||j===m) continue;
      const b=k+1-(i===w-1?w:0);
      this.idx.push(k,k+w,b,b,k+w,b+w);
    }
  }
  mesh() {
    const g=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',this.pos,3],['color',this.col,3],['uv',this.uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.mat);
    mesh.name=this.mat.name;
    return mesh;
  }
}

export function createProp() {
  const noise=field(),rnd=generator(403617);
  const top=new Finish('Compacted russet earth and turf',.92,paint(noise));
  const soil=new Finish('Cut bank of rooted topsoil',.96);
  const stones=new Finish('Embedded flint, sandstone and grit',.86);
  const grass=new Finish('Low meadow blades and plantain',.79);

  function height(x,z) {
    const r=Math.hypot(2-x,2-z),t=Math.atan2(2-z,2-x);
    const end=smooth((2-max(abs(x),abs(z)))*3.42);
    let y=-.004-.004*noise(x*4.1,z*4.1);
    for(const line of [1.331,2.669]) {
      const d=r-line+end*.036*noise(t*5,line*4);
      y-=.039*bell(d/.166);
    }
    y-=.011*bell((abs(r-2)-1.46)/.124);
    return y*end;
  }

  top.grid(72,72,(u,v)=>{
    const x=4*u-2,z=4*v-2;
    return [V(x,height(x,z),z),C(0xffffff)];
  });
  // All four cut faces meet on the same square. Soil strata are a painted
  // cross-section within the module, with no horizontal overhang.
  for(let side=0;side<4;side++){
    const a=side*PI/2;
    soil.grid(40,4,(u,v,i,j)=>{
      const s=4*u-2, x=2*sin(a)+s*cos(a), z=2*cos(a)-s*sin(a);
      const r=Math.hypot(x-2,z-2), sod=abs(r-2)>1.5;
      const y=[0,-.023,-.058,-.105,-.151][j];
      const heave=noise(x*3.8,z*3.8);
      const h=y+(j>0&&j<4?.016*heave:0);
      const c=[sod?0x748335:0xb77843,sod?0x697037:0xa6673a,
        0x8c562e,0x76432b,0x5c3726][j];
      return [V(x,h,z),C(c,.92+heave*.146)];
    });
  }
  soil.grid(1,1,(u,v)=>[V(u*4-2,-.151,v*4-2),C(0x603627)]);

  // Small pieces of road metal, blunted on top by traffic. The base
  // penetrates the soil so no pebble floats on a rut or at a grass verge.
  const palette=[0x926146,0xb17e50,0x9b7658,0xcd9c65,0xb39a76,0x966347,0xc48b51];
  const pick=list=>list[floor(rnd(0,list.length))];
  const inside=(x,z,margin)=>max(abs(x),abs(z))<2-margin;
  function stone(x,z,r,sod=false) {
    if(!inside(x,z,1.25*r)) return;
    const n=r>.056 ? 7:5;
    const a=rnd(-PI,PI);
    const h=r*rnd(.31,.635), w=r*rnd(.53,.89), roll=rnd(-.22,.22);
    const offsets=Array.from({length:n},()=>rnd(.79,1.13));
    const base=height(x,z), col=pick(palette);
    const normal=sod ? C(col,.75).lerp(C(0x929550),.33) : C(col);
    stones.grid(n,3,(u,v,i,j)=>{
      const t=u*tau,f=offsets[i]*[.815,1,.682,.019][j];
      const dx=cos(t)*f*r,dz=sin(t)*f*w;
      const p=V(x+dx*cos(a)+dz*sin(a),base+h*[-.89,.21,.877,.96][j]+dx*roll*.36,
        z+dz*cos(a)-dx*sin(a));
      return [p,C(normal,[.53,.81,1.045,1.09][j]*(.85+.156*offsets[i]))];
    },true);
  }
  function clump(x,z,h,wide=false) {
    if(!inside(x,z,h*1.21)) return;
    const foot=height(x,z)-.011;
    const count=wide?6:floor(rnd(4,8)),a=rnd(0,tau);
    const high=pick(wide?[0x84ad39,0x8eb648,0x78a442]:[0xbacc4e,0xdcc550,0x93b744,0xa0bd43]);
    const low=wide?0x26421f:0x3b451b;
    for(let i=0;i<count;i++) {
      const dir=a+i*2.46, side=V(-sin(dir),0,cos(dir));
      const span=h*rnd(.33,.91), width=h*(wide?rnd(.18,.32):rnd(.11,.191));
      const highPoint=h*(wide?rnd(.26,.581):rnd(.51,1.114));
      const curl=rnd(-.35,.35);
      const forward=V(cos(dir),0,sin(dir));
      grass.grid(2,wide?3:2,(u,v,k,j)=>{
        const q=2*u-1,f=wide?[.099,.854,1,.02][j]:[.646,1,.02][j];
        const p=V(x,foot,z).addScaledVector(forward,span*(.15+v**1.6))
          .addScaledVector(side,width*(f*q+curl*v*v));
        p.y+=highPoint*((wide?1.16:.21)*sin(PI*v)+v*(wide?.606:1))
          +(q===0?.38*width*f:0);
        return [p,C(low).lerp(C(high),v).multiplyScalar(q===0?1.08:.85)];
      });
    }
  }

  // The rake marks run clear of the grass except for a few encroaching
  // tufts. Place most of the stone chips in small, loose families.
  for(let i=0;i<50;i++) {
    const t=rnd(.023,PI*.5-.028);
    const band=i<29?rnd(3.1,3.538):i<39?rnd(.498,.877):rnd(.775,3.18);
    const x=2-band*cos(t),z=2-band*sin(t);
    const r=rnd(.031,.093)*(i<39?1:.72);
    stone(x,z,r);
    const count=floor(rnd(1,5));
    for(let j=0;j<count;j++) {
      const a=rnd(0,tau), s=r*rnd(1.18,3.23);
      stone(x+s*cos(a),z+s*sin(a),r*rnd(.19,.51));
    }
  }
  for(let i=0;i<38;i++) {
    const t=rnd(.042,PI*.5-.028),r=rnd(.682,3.417);
    stone(2-r*cos(t),2-r*sin(t),rnd(.012,.031));
  }
  for(let i=0;i<67;i++) {
    const a=rnd(.008,PI*.5-.008), r=i<56?rnd(3.36,3.805):rnd(.128,.561);
    clump(2-r*cos(a),2-r*sin(a),rnd(.081,.157),i%5===1);
  }
  let accepted=0;
  for(let i=0;i<470&&accepted<64;i++) {
    const x=rnd(-1.939,1.91),z=rnd(-1.939,1.91);
    if(Math.hypot(2-x,2-z)<3.733) continue;
    const r=rnd(.086,.155);
    clump(x,z,r,accepted%4===0);
    if(accepted%4===0) {
      stone(x-.112,z-.043,r*.685,true);
      stone(x-.147,z+.041,r*.407,true);
    }
    accepted++;
  }
  for(let i=0;i<19;i++) {
    const t=rnd(.081,1.49),r=rnd(3.47,3.93);
    const x=2-r*cos(t),z=2-r*sin(t);
    clump(x,z,.163,true);
    clump(x-.103,z+.041,.11);
    clump(x+.081,z-.065,.086);
  }
  const group=new THREE.Group();
  group.name='흙길 모퉁이';
  for(const b of [top,soil,stones,grass]) group.add(b.mesh());
  return group;
}
