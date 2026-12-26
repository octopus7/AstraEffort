import * as THREE from 'three';

// 얼어붙은 관목. The root collar is at the origin. A mature low shrub,
// roughly 1.5 m across, with a drift caught on each of the larger boughs.
export const view = [.46, .43, 1];

const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const tint = (c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const mix = (a,b,f)=>tint(a).lerp(tint(b),f);
const {sin,cos,PI} = Math, TAU=PI*2;
const radial=t=>V(cos(t),0,sin(t));
const Y=V(0,1,0);
const add=(p,d,s)=>p.clone().addScaledVector(d,s);
const between=(a,b,t)=>a.clone().lerp(b,t);

class Surface {
  constructor(name,roughness) {
    this.material = new THREE.MeshStandardMaterial({
      name, vertexColors:true, side:THREE.DoubleSide, roughness
    });
    this.p=[]; this.c=[]; this.indices=[]; this.uv=[];
  }
  grid(n,m,fn,loop=true) {
    const width=loop ? n : n+1;
    for(let j=0;j<=m;j++) for(let i=0;i<width;i++) {
      const [v,c]=fn(i/n,j/m,i,j), k=this.p.length/3;
      this.p.push(v.x,v.y,v.z);
      this.c.push(c.r,c.g,c.b);
      this.uv.push(i/n,j/m);
      if(j===m || i===n) continue;
      const b=k+1-(i===width-1?width:0);
      this.indices.push(k,b,k+width,b,b+width,k+width);
    }
  }
  mesh(){
    const g=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.material);
    mesh.name=this.material.name;
    return mesh;
  }
}

export function createProp() {
  let seed=384089;
  function rnd(a,b) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296;
  }
  const group=new THREE.Group();
  group.name='얼어붙은 관목';
  const wood=new Surface('Cinnamon bark and dormant tips',.82);
  const greens=new Surface('Wax leaves with rime on the margins',.48);
  const snow=new Surface('Fresh snow and compressed blue crust',.84);
  const ice=new Surface('Blue ice and frozen drips',.20);
  const berries=new Surface('Scarlet winter fruit',.32);

  function branch(path,radii,n=6) {
    const guide=V(1,0,.25);
    const frames=path.map((p,j)=>{
      const d=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize();
      const a=guide.clone().cross(d).normalize();
      const b=d.clone().cross(a).normalize();
      guide.copy(b);
      return [a,b];
    });
    wood.grid(n,path.length-1,(u,v,i,j)=>{
      const [a,b]=frames[j], r=radii[j];
      const p=add(path[j],a,r*cos(TAU*u)).addScaledVector(b,r*sin(TAU*u));
      if(path[j].y===0) p.y=0;
      const c=mix(0x482834,0xa35d3c,v).multiplyScalar(.86+.27*cos(3*TAU*u+.6));
      return [p,c];
    });
  }

  // Each leaf is slightly spoon-shaped and twists away from its twig.
  const tips=[0x297f7f,0x46949d,0x257e80,0x366691,0x499483];
  function leaf(o,t,len,w,rise,bend,frost) {
    const d=radial(t), side=radial(t+PI*.5);
    const spin=rnd(-.72,.72), curl=rnd(-.27,.27), tone=tips[Math.floor(rnd(0,tips.length))];
    const wide=frost>.82;
    greens.grid(wide?4:2,4,(u,v,i,j)=>{
      const q=wide ? [-1,-.81,0,.81,1][i] : u*2-1, span=w*[.055,.72,1,.78,.02][j];
      const p=add(o,d,v*len).addScaledVector(side,q*span+curl*len*v*v);
      p.y+=len*(rise*v-bend*v*v)+span*(spin*q*v+(q===0?.31:0));
      p.y=Math.max(.014,p.y);
      const light=q===0 ? 1.36 : q>0 ? .69 : .93;
      const c=mix(0x072e40,tone,Math.pow(v,.82)).multiplyScalar(light*.83);
      const rim=Math.abs(q)===1;
      const rime=j===4 ? .64 : rim&&wide ? .39*v*v : 0;
      return [p,c.lerp(tint(0xb9e1fc),rime*frost)];
    },false);
  }

  function icicle(top,r,h,spin) {
    const lean=radial(spin).multiplyScalar(rnd(-.35,.35)*r);
    const heights=[0,.17,.37,.66,.95,1], widths=[.68,1,.66,.42,.12,.013];
    ice.grid(6,5,(u,v,i,j)=>{
      const p=add(top,radial(u*TAU+spin+v*.18),r*widths[j]).addScaledVector(lean,v);
      p.y-=h*heights[j];
      let c=[0xbfe3ff,0x70bde1,0x3898c1,0x75caf1,0xb8f6ff,0xf6ffff][j];
      if(i===1 || (i===4&&j===3)) c=0xd0f5ff;
      return [p,tint(c,i===3?.72:1)];
    });
  }

  function drift(o,rx,rz,h,a,large,tilt) {
    const n=large?27:9;
    const lip=[.013,.61,.91,1,.907,.66,.358,.016];
    const rise=[-.89,-.704,-.52,-.22,.28,.638,.875,.935];
    const tones=[0x3e6792,0x5887b4,0x598dc0,0x87bfe3,0xb7d5f0,0xc4def0,0xd7e4ef,0xdde7f5];
    function shell(t,j) {
      const lump=.076*sin(3*t+a)+.121*sin(5*t-a)+.048*cos(7*t+1.7*a);
      const q=(1+lump)*lip[j];
      const p=o.clone();
      p.x+=rx*cos(t)*q;
      p.z+=rz*sin(t)*q;
      p.y+=h*(rise[j]+lip[j]*(tilt*cos(t+a)+lump*.83));
      if(j<5) p.y-=h*.24*Math.max(0,sin(5*t+1.3*a))*q;
      return p;
    }
    snow.grid(n,7,(u,v,i,j)=>{
      const p=shell(u*TAU,j);
      return [p,tint(tones[j],.848+.083*cos(TAU*u*3+a))];
    });
    if(large) {
      const hook=rnd(.79,1.77);
      for(const [t,height] of [[hook,rnd(.178,.239)],[hook+.26,rnd(.08,.131)],[hook-1.1,rnd(.116,.188)],[hook+2.93,.121]]) {
        const p=shell(t,3).lerp(o,.022);
        icicle(p,rnd(.014,.024),height,t);
      }
    }
  }

  function fruit(o,r,snowy) {
    const color=rnd(0,1)>.52 ? 0xe7332a : 0xc51d30;
    const widths=[.02,.731,1,.933,.526,.018];
    const height=[-1,-.73,-.11,.435,.89,1];
    berries.grid(8,5,(u,v,i,j)=>{
      const p=add(o,radial(u*TAU),widths[j]*r);
      p.y+=height[j]*r*1.09;
      return [p,mix(0x630e2b,color,Math.min(1,v*1.55)).lerp(tint(0xff7040),v**4*.68)];
    });
    if(snowy) drift(add(o,Y,.87*r),r*.84,r*.81,r*.52,rnd(0,6),false,.31);
    else branch([add(o,Y,.961*r),add(o,Y,1.15*r),add(o,Y,1.17*r)],[r*.225,.006,.001],5);
  }

  function cluster(o,angle,s) {
    const d=radial(angle), side=radial(angle+PI*.5);
    const main=add(o,d,-.074*s).addScaledVector(Y,-.061*s);
    const fork=add(o,Y,-.023*s);
    branch([main,fork,o],[.017,.013,.008]);
    for(const [x,y,z,f] of [[-.056,.008,.025,1],[.047,-.011,.035,.91],
      [.012,.054,-.024,1.03],[-.004,-.062,-.005,.87]]) {
      const p=add(o,side,x*s).addScaledVector(Y,y*s).addScaledVector(d,z*s);
      branch([fork,p],[.007,.004],4);
      fruit(p,.043*s*f,y>.004);
    }
    for(const k of [-1,1]) leaf(main,angle+k*1.15,.177*s,.049*s,.53,.39,.65);
  }

  // Each tuft is built as a separate, weight-bent fork of the same root.
  const crowns=[
    [-.072,.824,-.103,.263,.225,.124],
    [-.343,.64,-.192,.221,.213,.105],
    [.253,.69,-.177,.249,.225,.109],
    [.018,.55,-.368,.223,.197,.089],
    [-.426,.476,.063,.218,.183,.095],
    [.421,.497,.008,.229,.192,.105],
    [-.085,.614,.201,.245,.211,.112],
    [.254,.391,.313,.193,.172,.081],
    [-.244,.302,.321,.182,.157,.084]
  ];
  crowns.forEach(([x,y,z,rx,rz,h],idx)=>{
    const t=Math.atan2(z,x), d=radial(t), side=radial(t+PI*.5);
    const root=add(V(0,0,0),d,rnd(.008,.087));
    const base=V(x*.74,y*.648,z*.74), p=V(x,y-.052,z);
    const bend=between(root,base,.45).addScaledVector(side,rnd(-.063,.058));
    bend.y-=.038;
    branch([root,bend,base,p],[.041,.032,.024,.013],8);
    const lower=between(bend,base,.51);
    for(let j=0;j<6;j++) {
      const angle=TAU*j/6+.58*idx+rnd(-.135,.135), dir=radial(angle);
      const a=between(base,p,rnd(.31,.62));
      const tip=add(p,dir,rx*rnd(.77,.991)).addScaledVector(Y,rnd(-.033,.011));
      const mid=between(a,tip,.57).addScaledVector(Y,.028);
      branch([a,mid,tip],[.014,.01,.006],5);
      const s=rx/.24;
      for(const k of [-1,1]) {
        leaf(mid,angle+k*rnd(.59,.97),rnd(.223,.269)*s,rnd(.055,.078)*s,rnd(.03,.52),rnd(.61,1.14),rnd(.37,.8));
        leaf(tip,angle+k*rnd(.26,.7),rnd(.173,.222)*s,rnd(.057,.077)*s,rnd(.29,.65),rnd(.48,1.16),rnd(.71,1));
      }
      leaf(tip,angle,.177*s,.056*s,.67,.45,.86);
      if(idx>0 && j===(idx*5+1)%6) {
        const off=add(tip,dir,.055);
        off.y+=.052;
        drift(off,.083*s,.082*s,.055,angle,false,.24);
      }
    }
    for(const k of [-1,1]) {
      const off=t+k*.56;
      const shoot=add(lower,radial(off),.148);
      shoot.y+=.046;
      branch([lower,shoot],[.014,.009],5);
      for(let j=-2;j<=2;j++) leaf(shoot,off+j*.61,.215,.061,.49,.64+j*.146,.72);
    }
    drift(V(x,y+.018,z),rx*1.113,rz*1.133,h*1.104,.63*idx,true,.18);
  });
  // Exposed sprays of fruit surrounding the shorter snow cushions.
  for (const [x,y,z,angle,s,i] of [
    [-.381,.626,.252,1.88,.96,4],[.224,.615,.32,1.05,1.14,6],
    [.609,.427,.349,.73,1.02,5],[-.056,.34,.589,1.48,.94,8],
    [-.454,.438,-.27,3.6,.95,1],[.167,.478,-.457,4.96,1.11,3],
    [.114,.826,.174,1.33,.78,0]
  ]) {
    const [a,b,c]=crowns[i], p=V(x,y,z);
    const fork=add(p,radial(angle),-.074*s).addScaledVector(Y,-.061*s);
    branch([V(a,b-.074,c),fork],[.015,.012],5);
    cluster(p,angle,s);
  }
  for(const surf of [wood,greens,snow,ice,berries]) group.add(surf.mesh());
  return group;
}
