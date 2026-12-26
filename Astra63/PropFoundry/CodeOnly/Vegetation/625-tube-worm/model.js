import * as THREE from 'three';

export const view = [.36, .285, 1];

const tau = 2 * Math.PI;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
const tint = (hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
function palette(stops,t) {
  for (let k=1;k<stops.length;k++) {
    const [hi,c] = stops[k], [lo,d] = stops[k-1];
    if (hi>=t) return tint(d).lerp(tint(c),Math.max(0,(t-lo)/(hi-lo)));
  }
  return tint(stops[stops.length-1][1]);
}

// 심해 발광 관벌레. One benthic colony, no rock or seabed included.
// The chitinous cases share a small holdfast area in the plane y=0.
export function createProp() {
  const colony = new THREE.Group();
  let seed=625113;
  const random = ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const bins=[];
  function finish(name,roughness,emissive=0,emissiveIntensity=0) {
    const b={name,roughness,emissive,emissiveIntensity,positions:[],colors:[],uv:[],weights:[],faces:[]};
    bins.push(b);
    return b;
  }
  const casework=finish('Chitin • blue mineral stain and pearl rims',.47);
  const gills=finish('Crimson branchial fans',.58,0x97082c,.26);
  const fringe=finish('Sunset radioles • warm photophores',.44,0xf52a22,.32);
  const amber=finish('Bioluminescent gill tips',.29,0xff8937,1.2);
  const aqua=finish('Bioluminescent blue mantle',.32,0x13f5ee,.91);

  function point(b,p,c,wind,u,w) {
    const id=b.weights.length;
    b.positions.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.weights.push(wind);
    b.uv.push(u,w);
    return id;
  }
  // Joined longitudinal rings. The frame is transported along each case
  // so the layers of chitin turn with it, including the inside of the lip.
  function loft(b,n,m,section,capStart=false,capEnd=false) {
    let last;
    for (let i=0;i<m;i++) {
      const row=[], center=v(0,0,0);
      let lastTint, weight;
      for (let j=0;j<n;j++) {
        const [p,c,w]=section(i,j,tau*j/n);
        row.push(point(b,p,c,w,j/n,i/(m-1)));
        lastTint=c;
        weight=w;
        center.add(p);
      }
      if (last) for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        b.faces.push(last[j],row[j],row[k],last[j],row[k],last[k]);
      }
      if((i===0&&capStart)||(i===m-1&&capEnd)) {
        const c=point(b,center.divideScalar(n),lastTint,weight,.5,.5);
        for(let j=0;j<n;j++) {
          const k=(j+1)%n;
          b.faces.push(c,row[i?k:j],row[i?j:k]);
        }
      }
      last=row;
    }
  }
  function pearl(b,color,p,r,w,u,out,wind) {
    loft(b,4,3,(i,j,a)=>{
      const k=i===1?1:.46;
      return [p.clone().addScaledVector(w,(i-1)*r*1.43)
        .addScaledVector(u,r*Math.cos(a)*k).addScaledVector(out,r*Math.sin(a)*k),
        tint(color,.88+i*.08),wind];
    },true,true);
  }

  // Each red crown consists of curved respiratory blades with paired,
  // staggered pinnules. Their fluted edges bow toward the current.
  function crown(p,w,u,d,r,scale,phase,count) {
    const fanColors=[[0,0x481533],[.24,0xa71448],[.58,0xee2244],[.86,0xff7942],[1,0xffc860]];
    const fingerColors=[[0,0x8d1a40],[.38,0xe72546],[.75,0xff6c43],[1,0xffcd63]];
    for(let k=0;k<=count;k++) {
      const core=k===count;
      const theta=k*tau/count+phase;
      const length=scale*r*(core?5.76:3.52+random()*1.72);
      const spread=core?.24:scale*(.95+.74*random());
      const offset=r*(core?.035:.36);
      const roll=.69+.51*random();
      const width=r*(core?.56:.43+.13*random());
      const strength=.77+.25*random();
      const frame=t=>{
        const a=theta+roll*t;
        const rad=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(d,Math.sin(a));
        const across=w.clone().cross(rad).normalize();
        const reach=offset+r*spread*(.55*t+.45*t*t);
        const center=p.clone().addScaledVector(w,length*(t-.103))
          .addScaledVector(rad,reach).addScaledVector(u,r*scale*(.47*t*t-.35*Math.sin(t*tau)));
        const radius=width*(.049+.6*(1-t)+.558*Math.sin(Math.PI*t));
        return {center,rad,across,radius};
      };
      const weight=t=>.105+.895*t*t;
      const layers=[0,.12,.29,.45,.6,.76,.88,.961,1];
      loft(gills,6,layers.length,(i,j,a)=>{
        const t=layers[i],{center,rad,across,radius}=frame(t);
        const pos=center.addScaledVector(across,radius*Math.cos(a))
          .addScaledVector(rad,radius*(core?.56:.45)*Math.sin(a));
        const color=palette(fanColors,t).multiplyScalar(strength*(j===1||j===2?1.13:.76));
        return [pos,color,weight(t)];
      },true,true);

      if(!core)for(const side of [-1,1]) {
        const rays=scale<.7?4:6;
        for(let h=0;h<rays;h++) {
          const t=.086+.69*(h+.19*random())/rays;
          const dt=(.139+random()*.06)*(1-.58*t);
          const start=frame(t),mid=frame(t+.68*dt),end=frame(t+dt);
          const flare=(.55+.42*Math.sin(Math.PI*t))*width;
          const root=start.center.addScaledVector(start.across,side*.53*start.radius);
          const bow=mid.center.addScaledVector(mid.across,side*(.87*mid.radius+.56*flare))
            .addScaledVector(mid.rad,.36*flare);
          const tip=end.center.addScaledVector(end.across,side*(end.radius+flare))
            .addScaledVector(end.rad,.86*flare);
          const baseCol=palette(fingerColors,t).multiplyScalar(strength*.67);
          const endCol=palette(fingerColors,t+.2).multiplyScalar(1.09);
          // Each barb has a folded cross-section, visible from both sides.
          const span=width*(.34-.16*t);
          const ends=[root,bow,tip];
          loft(fringe,3,3,(i,j,a)=>{
            const c=baseCol.clone().lerp(endCol,i/2);
            const size=[1,.8,.047][i]*span;
            return [ends[i].clone().addScaledVector(mid.across,size*Math.cos(a))
              .addScaledVector(mid.rad,size*Math.sin(a)),c,weight(t+[0,.68*dt,dt][i])];
          });
        }
      }
      const tip=frame(1);
      pearl(amber,0xffdf80,tip.center,width*(core?.274:.203),w,tip.across,tip.rad,1);
    }
  }

  function worm(base,handle1,handle2,top,r,scale,count,detail) {
    const curve=new THREE.CubicBezierCurve3(base,handle1,handle2,top);
    const phase=tau*random();
    const axis=t=>{
      const w=curve.getTangent(t);
      if(t===0)w.set(0,1,0);
      const u=v(1,0,0).addScaledVector(w,-w.x).normalize();
      return {p:curve.getPoint(t),w,u,d:u.clone().cross(w)};
    };
    const wind=t=>.105*t*t;
    const n=detail?13:10;
    const stops=[[0,0x242747],[.14,0x353f66],[.4,0x437897],[.64,0x74afbc],[.84,0xb4dcce],[1,0xffe0ba]];
    const sections=[];
    sections.push([0,1.24,.63],[.033,1.155,.94]);
    const bands=detail?9:6;
    for(let i=1;i<=bands;i++) {
      const t=.041+.826*(i-.11*random())/bands;
      const height=.91+.113*random();
      sections.push([t-.016,height+.018,.99],[t,height+.076,1.17],[t+.01,height-.013,.76]);
    }
    sections.push([.903,.984,.98],[.922,1.006,.89],[.955,1.014,1.05],
      [.974,1.102,1.06],[.995,1.105,1.18],[1,1.003,1.2],[.992,.841,.87],
      [.966,.769,.36],[.896,.676,.095]);
    const rings=sections.map(([t])=>axis(t));
    const ripple=(t,a)=>.031*Math.sin(3*a+phase+t*4)+.021*Math.cos(6*a-phase+t*3);
    function surface(frame,t,a,radius) {
      const {p,w,u,d}=frame;
      const rr=r*(radius+ripple(t,a));
      const undulation=(.081*Math.sin(a*2+phase+t*6)+.037*Math.cos(a*3-phase+t*7))*Math.min(1,t*27);
      const pos=p.clone().addScaledVector(u,rr*Math.cos(a)).addScaledVector(d,rr*Math.sin(a))
        .addScaledVector(w,r*undulation);
      pos.y=Math.max(0,pos.y);
      return pos;
    }
    loft(casework,n,sections.length,(i,j,a)=>{
      const [t,radius,gain]=sections[i];
      const stria=.971+.055*Math.cos(a*5+phase+t*3)+.099*Math.sin(2*a+t*7);
      let color=palette(stops,t).multiplyScalar(gain*stria);
      if(i===sections.length-1)color=tint(0x211b40);
      return [surface(rings[i],t,a,radius),color,wind(t)];
    },true,true);

    // The glowing skin peeks from a wavy slit immediately below each lip.
    const collar=[[.925,.989],[.934,1.031],[.947,1.054],[.958,.991]];
    loft(aqua,n,collar.length,(i,j,a)=>{
      const [t,q]=collar[i];
      return [surface(axis(t),t,a,q),tint(i===2?0x77ffdb:0x19969d),wind(t)];
    });
    const beads=detail?8:5;
    for(let i=0;i<beads;i++){
      const t=.862-.47*i/beads;
      const a=phase+.72*i;
      const frame=axis(t);
      const j=sections.findIndex(row=>row[0]>=t);
      const [ta,ra]=sections[j-1],[tb,rb]=sections[j];
      const pos=surface(frame,t,a,ra+(rb-ra)*(t-ta)/(tb-ta)-.021);
      const out=pos.clone().sub(frame.p).normalize();
      pearl(aqua,0x5ce6db,pos,r*(.095+.054*random()),frame.w,frame.w.clone().cross(out).normalize(),out,wind(t));
    }
    const {w,u,d}=axis(1);
    if(scale>0)crown(top,w,u,d,r,scale,phase,count);
  }

  // Asymmetrical rock-face growth: mature tubes trail the current while
  // a shorter, partly withdrawn crown is sheltered on the near side.
  worm(v(.008,0,-.041),v(-.045,.46,-.076),v(.163,.838,-.16),v(.085,1.146,-.114),.074,1.06,6,true);
  worm(v(-.133,0,-.025),v(-.166,.329,-.04),v(-.356,.481,.031),v(-.374,.796,.019),.067,.94,5,true);
  worm(v(.146,0,-.061),v(.142,.243,-.153),v(.339,.42,-.076),v(.402,.688,-.081),.069,.91,5,true);
  worm(v(-.035,0,.112),v(-.074,.163,.181),v(.025,.361,.232),v(-.042,.583,.248),.061,.94,5,false);
  worm(v(-.168,0,.106),v(-.183,.141,.117),v(-.302,.167,.186),v(-.322,.344,.23),.048,.69,4,false);
  worm(v(.121,0,.106),v(.169,.136,.103),v(.261,.202,.16),v(.246,.334,.21),.049,.38,4,false);

  for(const b of bins){
    const geometry=new THREE.BufferGeometry();
    for(const [name,values,arity] of [
      ['position',b.positions,3],['color',b.colors,3],['uv',b.uv,2],['windWeight',b.weights,1]
    ])geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,arity));
    geometry.setIndex(b.faces);
    geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({
      name:b.name,vertexColors:true,roughness:b.roughness,
      emissive:b.emissive,emissiveIntensity:b.emissiveIntensity
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=b.name;
    colony.add(mesh);
  }
  return colony;
}

