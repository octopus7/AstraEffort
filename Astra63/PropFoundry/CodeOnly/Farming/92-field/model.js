// 수확 전 보리밭 | Ripe two-row barley. Repeat on a 1.44 m X by 1.35 m Z
// lattice. The stalk roots are at y=0 and the drooping leaves overlap the seam.
import * as THREE from 'three';

export const view = [0.42, 0.43, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '수확 전 보리밭';
  let state = 1875;
  const rand = () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296);
  const range = (a,b) => a + (b-a)*rand();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = v => new THREE.Color(v);
  const up = V(0,1,0);
  const step = (p,s,v) => p.clone().addScaledVector(v,s);
  const tint = (base,k) => base.clone().multiplyScalar(k);
  const circle = a => V(Math.cos(a),0,Math.sin(a));
  const tau = Math.PI*2;

  function batch() {
    const pos=[], uv=[], rgb=[], idx=[];
    function pt(p,c,u,v) {
      pos.push(p.x,p.y,p.z);
      rgb.push(c.r,c.g,c.b);
      uv.push(u,v);
      return pos.length/3-1;
    }
    function finish(name,glow,roughness) {
      const g=new THREE.BufferGeometry();
      for(const [key,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,emissive:glow,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(g,m);
      mesh.name=name;
      root.add(mesh);
    }
    return {pt,idx,finish};
  }
  const blades=batch(), stems=batch(), seeds=batch(), bristles=batch();

  // A ridged, twisting ribbon, rising out of its sheath and bending over as it dries.
  function leaf(p,angle,length,width,dry,fall) {
    const d=circle(angle), side=circle(angle+Math.PI/2);
    const twist=range(-0.85,0.85), sweep=range(-0.28,0.28);
    const low=C(0x254d34).lerp(C(0x8f5921),dry);
    const mid=C(0x598b3e).lerp(C(0xd99732),dry);
    const top=C(0xa8c444).lerp(C(0xe7ad43),dry);
    const tone=range(.56,.98);
    const lift=range(1.16,1.37);
    let last;
    for (let k=0;k<4;k++) {
      const t=[0,.34,.7,1][k];
      const center=p.clone().addScaledVector(up,length*t*(lift-fall*t))
        .addScaledVector(d,length*t*(.34+.45*t)).addScaledVector(side,sweep*length*t*t);
      if(k===3) {
        const tip=blades.pt(center,tint(top,tone),.5,1);
        blades.idx.push(last,last+1,tip,last+1,last+2,tip);
        break;
      }
      const w=width*[.21,1,.74][k];
      const across=side.clone().multiplyScalar(Math.cos(twist*t)).addScaledVector(up,Math.sin(twist*t));
      const col=tint([low,mid,top.clone().lerp(mid,.55)][k],tone);
      const row=blades.pt(step(center,-w,across),tint(col,.82),0,t);
      blades.pt(step(center,-.43*w,up),tint(col,1.06),.5,t);
      blades.pt(step(center,w,across),tint(col,.93),1,t);
      if(k)for(let j=0;j<2;j++)
        blades.idx.push(last+j,last+j+1,row+j,last+j+1,row+j+1,row+j);
      last=row;
    }
  }

  function stalk(base,h,lean,green) {
    const bend = circle(range(0,tau)).multiplyScalar(range(0,.035));
    const point=t=>base.clone().addScaledVector(up,h*t)
      .addScaledVector(lean,t*t).addScaledVector(bend,Math.sin(Math.PI*t));
    const axis=V(0,h,0).addScaledVector(lean,2.25).addScaledVector(bend,-2.6).normalize();
    const length=range(.149,.197), ear=point(1);
    const straw=C(0xc28b39).lerp(C(0x71912a),green);
    const stemRows=[[point(0),.0065,C(0x54733e)],[point(.43),.0057,tint(straw,.66)],
      [point(.76),.0047,straw],[ear,.0039,tint(straw,1.18)],[step(ear,length,axis),.0029,straw]];
    const rot=rand()*tau;
    let prev;
    for(let i=0;i<stemRows.length;i++){
      const [p,r,c]=stemRows[i];
      let row;
      for(let j=0;j<3;j++) {
        const k=stems.pt(step(p,r,circle(rot-j*tau/3)),c,j/3,i/4);
        if(!j)row=k;
      }
      if(i)for(let j=0;j<3;j++){
        const a=(j+1)%3;
        stems.idx.push(prev+j,prev+a,row+j,prev+a,row+a,row+j);
      }
      prev=row;
    }

    leaf(point(.04),rot,range(.32,.55),range(.018,.024),range(.03,.42),range(.47,1.11));
    leaf(point(.27),rot+3.01,range(.28,.44),range(.016,.024),range(.17,.55),range(.56,1.35));
    leaf(point(.48),rot+.57,range(.26,.38),range(.014,.019),range(.28,.82),range(.66,1.43));
    leaf(point(.67),rot+3.94,range(.22,.32),range(.011,.018),range(.53,.98),range(.38,1.21));

    // The crowded kernels alternate on the rachis. Their two rows twist a little
    // along the head and the taper continues into long, fanned-out golden awns.
    const amber=C(0xcc7319).lerp(C(0xa9992c),green);
    const ripe=C(0xffba46).lerp(C(0xd5c34c),green);
    const sun=C(0xffe598).lerp(C(0xf5ec9b),green);
    const spin=range(-.83,.83), size=range(.86,1.07), beard=range(.112,.17);
    const across=axis.clone().cross(circle(rot)).normalize();
    const back=axis.clone().cross(across);
    for(let i=0;i<11;i++){
      const t=i/11;
      const theta=spin*t+(i%2)*Math.PI+range(-.19,.19);
      const outward=across.clone().multiplyScalar(Math.cos(theta)).addScaledVector(back,Math.sin(theta));
      const side=axis.clone().cross(outward);
      const w=(1-.34*Math.pow(2*t-.88,2))*size;
      const foot=step(ear,length*t,axis);
      const hub=step(foot,.024,axis).addScaledVector(outward,.012*w);
      const tip=step(foot,.051-.006*t,axis).addScaledVector(outward,.02*w);
      const value=range(.67,.91)+.11*t;
      const a=seeds.pt(foot,tint(amber,value*.58),.5,0);
      seeds.pt(step(hub,.011*w,outward),tint(ripe,value*1.13),0,.45);
      seeds.pt(step(hub,.012*w,side),tint(amber,value),.25,.45);
      seeds.pt(step(hub,-.011*w,outward),tint(amber,value*.77),.5,.45);
      seeds.pt(step(hub,-.012*w,side),tint(ripe,value*.9),.75,.45);
      const top=seeds.pt(tip,tint(sun,value),.5,1);
      for(let j=0;j<4;j++) {
        const b=a+j+1,c=a+1+(j+1)%4;
        seeds.idx.push(a,c,b,b,c,top);
      }
      const end=step(tip,beard*(.62+.4*t)*range(.85,1.12),axis)
        .addScaledVector(outward,range(.018,.038)*(1.08-.62*t))
        .addScaledVector(side,range(-.021,.021));
      const normal=side.clone().addScaledVector(outward,range(-.77,.77)).normalize();
      const start=step(tip,-.009,axis);
      const v=bristles.pt(step(start,-.00215,normal),ripe,0,0);
      bristles.pt(step(start,.00215,normal),ripe,1,0);
      bristles.pt(end,tint(sun,1.16),.5,1);
      bristles.idx.push(v,v+1,v+2);
    }
  }

  for(let j=0;j<9;j++)for(let i=0;i<10;i++){
    const x=(i-4.5)*.144+range(-.04,.04);
    const z=(j-4)*.15+range(-.04,.04);
    const wave=Math.sin(6*x+4*z);
    const h=range(.71,.94)+.057*wave;
    const breeze=V(-.115-.083*wave+range(-.08,.071),0,range(-.083,.093));
    const green=rand()**2*.64;
    stalk(V(x,0,z),h,breeze,green);
    if(rand()<.34) {
      const spread=circle(rand()*tau);
      stalk(step(V(x,0,z),.036,spread),h*range(.79,.94),step(breeze,.064,spread),green+.19);
    }
    for(let k=0;k<3;k++)leaf(V(x+range(-.054,.054),0,z+range(-.048,.048)),
      tau*rand(),range(.35,.57),range(.019,.031),rand()*.29,range(.29,.96));
  }
  blades.finish('Olive leaf blades with straw tips',0x111605,.79);
  stems.finish('Ripening barley straw',0x291b05,.66);
  seeds.finish('Amber barley husks',0x3e2004,.63);
  bristles.finish('Sunlit silken barley awns',0x4a320e,.5);
  return root;
}
