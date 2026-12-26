import * as THREE from 'three';

export const view = [.24,.12,1];

export function createProp() {
  const elm = new THREE.Group();
  elm.name = 'Old elm';
  let state = 231109;
  const random = () => ((state = (Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const between = (a,b) => a+(b-a)*random();
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const col = hex => new THREE.Color(hex);
  const pi = Math.PI, tau = 2*pi, cos = Math.cos, sin = Math.sin;
  const up = v(0,1,0);
  // Keep the convoluted surface continuous at the joins between rings.
  function surface(name, doubleSided=false) {
    const p=[], c=[], f=[];
    function vert(point, color) {
      c.push(color.r,color.g,color.b);
      p.push(point.x,Math.max(0,point.y),point.z);
      return p.length/3-1;
    }
    function join(a,b) {
      for(let i=0;i<a.length;i++) {
        const j=(i+1)%a.length;
        f.push(a[i],a[j],b[i],a[j],b[j],b[i]);
      }
    }
    function lid(a,mid,flip=false) {
      a.forEach((n,i)=>f.push(mid,...(flip?[a[(i+1)%a.length],n]:[n,a[(i+1)%a.length]])));
    }
    function add() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.setIndex(f); geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.92,side:doubleSided?THREE.DoubleSide:THREE.FrontSide});
      const m = new THREE.Mesh(geo, mat);
      m.name = name; elm.add(m);
    }
    return {vert,join,lid,add,f};
  }
  const wood=surface('Elm bark with lichen and umber furrows'), heart=surface('Amber heartwood and shelf fungi'),
    crown=surface('Elm foliage in dappled light'), blades=surface('New elm leaves',true);

  // A swept, tapering bole.  Longitudinal ridges split and corkscrew as they climb.
  function limb(path,n=9,kind='limb',tone=1) {
    const pts=path.map(q=>v(...q));
    let u=v(1,0,0), previous;
    const flutes=[];
    const phase=between(0,tau), ridge=Array.from({length:n},(_,i)=>
      (kind==='bole'? .11*cos(7*tau*i/n):0)+between(-.055,.055));
    const colors=ridge.map(r=>between(.77,1.1)+r*2.55);
    for(let k=0;k<pts.length;k++){
      const here=pts[k], t=pts[Math.min(k+1,pts.length-1)].clone().sub(pts[Math.max(0,k-1)]).normalize();
      if(Math.abs(u.dot(t))>.95) u=v(0,0,1);
      u.addScaledVector(t,-u.dot(t)).normalize();
      const w=t.clone().cross(u);
      const ring=[], r=path[k][3], contour=[];
      for(let j=0;j<n;j++){
        const a=tau*j/n+phase+.09*k;
        const rr=r*(1+ridge[j]+.038*cos(a*3+k*.4)+between(-.024,.024));
        const p=here.clone().addScaledVector(u,cos(a)*rr).addScaledVector(w,sin(a)*rr);
        const moss=Math.max(0,Math.min(.84, (.75-p.y)*1.4+.26*sin(a*6)+between(-.19,.17)));
        contour.push(p);
        let color=col(kind==='root'?0x69432f:0x6c4029).lerp(col(0x637133),moss)
          .multiplyScalar(colors[j]*between(.9,1.08)*tone);
        if(p.y<.12) color.multiplyScalar(.64);
        ring.push(wood.vert(p,color));
      }
      if(previous) wood.join(previous,ring);
      if(!k) wood.lid(ring,wood.vert(here,col(0x533824)),true);
      if(k===pts.length-1) wood.lid(ring,wood.vert(here,col(0x956944)));
      previous=ring;
      flutes.push(contour);
    }
    // Taper dark fissures between the curling strips of bark.
    if(n>=11) for(let j=0;j<n;j+=kind==='bole'?2:3) {
      const lo=j%3===0?1:0, hi=pts.length-1-(j%2);
      const cut=col(j%3===0?0x43271f:0x533123), lip=col(0x875135);
      let old;
      for(let k=lo;k<=hi;k++){
        const p=flutes[k][j].clone().lerp(pts[k],-.008);
        const w=sin(pi*(k-lo)/(hi-lo))*.24+.012;
        const ids=[wood.vert(p.clone().lerp(flutes[k][(j+n-1)%n],w),lip),
          wood.vert(p.clone().lerp(pts[k],-.021),cut),wood.vert(p.clone().lerp(flutes[k][(j+1)%n],w),cut)];
        if(old)for(let l=0;l<2;l++)wood.f.push(old[l],old[l+1],ids[l],old[l+1],ids[l+1],ids[l]);
        old=ids;
      }
    }
  }
  limb([[0,.005,0,1.03],[-.03,.29,0,.97],[-.08,.7,.04,.81],[-.1,1.2,.02,.71],
    [-.04,1.84,-.025,.68],[.08,2.15,-.02,.75],[.04,2.62,-.07,.73],[-.06,3.03,-.13,.58],
    [-.26,3.43,-.19,.42],[-.36,3.96,-.23,.24]],42,'bole');
  for(let i=0;i<10;i++) {
    const a=tau*i/10+between(-.12,.12), l=between(1.38,2.15), bend=between(-.27,.27);
    const foot=(d,y,r,b=0)=>[cos(a+b)*d,y,sin(a+b)*d,r];
    limb([foot(.44,between(1.05,1.8),.21),foot(.65,.71,.28),foot(.84,.36,.295),
      foot(1.06,.155,.232,bend*.48),foot(l*.88,.052,.115,bend),foot(l,.012,.027,bend*.86)],11,'root');
    if(i%2===0) limb([foot(.95,.18,.14),foot(l*.8,.074,.116,-.11),foot(l*.98,.024,.056,-.22),foot(l*1.14,0,.012,-.21)],8,'root');
  }

  // The arching leaders leave windows of daylight below the crown.
  const leaders=[
    [[-.04,2.29,.03,.53],[-.64,2.91,.02,.5],[-1.02,3.38,.13,.414],[-1.72,3.77,.31,.35],[-2.54,4.08,.37,.27],[-3.01,4.68,.45,.18],[-3.38,5.52,.26,.11],[-3.95,6.05,.21,.045]],
    [[-.05,2.1,.01,.5],[.44,2.91,.18,.5],[.78,3.53,.26,.407],[1.48,4.22,.34,.336],[2.2,4.5,.43,.288],[2.82,5.08,.63,.19],[3.23,5.88,.71,.126],[3.98,6.36,.77,.04]],
    [[-.02,2.51,-.05,.46],[-.27,3.51,-.14,.435],[-.34,4.17,-.18,.37],[-.08,5,-.24,.327],[.04,5.67,-.2,.27],[-.42,6.54,-.17,.21],[-.38,7.31,-.24,.15],[-.78,8.4,-.15,.046]],
    [[.21,2.47,-.17,.42],[.49,3.34,-.58,.38],[.67,3.9,-1.35,.327],[1.22,4.45,-1.92,.23],[1.5,5.32,-2.36,.168],[2.22,6.48,-2.76,.08]],
    [[-.24,2.78,-.18,.34],[-.93,3.68,-.76,.325],[-1.41,4.47,-1.1,.242],[-1.55,5.39,-1.95,.185],[-2.09,5.92,-2.72,.131],[-2.23,6.7,-3.19,.056]],
    [[.15,2.29,.08,.34],[.02,2.98,.46,.313],[-.1,3.61,.93,.244],[-.54,4.01,1.55,.202],[-.49,4.78,2.01,.14],[-1,5.24,2.84,.103],[-1.21,5.99,3.48,.04]]
  ];
  leaders.forEach(path=>limb(path,14));
  [
    [[-2.17,3.95,.35,.216],[-2.9,4.36,.47,.186],[-3.7,4.47,.8,.134],[-4.21,4.97,1.05,.088],[-4.48,5.36,1.71,.025]],
    [[-3.72,4.48,.81,.098],[-4.43,4.62,.53,.071],[-4.99,5.18,.29,.026]],
    [[-1.31,3.62,.22,.25],[-1.79,4.23,.64,.202],[-1.84,5.11,.88,.161],[-2.32,6.07,1.45,.082],[-2.3,6.7,1.62,.034]],
    [[-1.8,4.83,.82,.123],[-2.5,5.42,1.64,.095],[-3.14,5.56,2.14,.054],[-3.32,6,2.53,.026]],
    [[-3,4.65,.45,.159],[-3.29,5.29,-.45,.126],[-4.09,5.68,-1.02,.09],[-4.43,6.06,-1.38,.035]],
    [[-3.29,5.28,-.44,.1],[-3.24,5.99,-.82,.08],[-3.16,6.36,-1.47,.032]],
    [[-.32,4.24,-.2,.247],[-.8,5.12,-.14,.202],[-1.57,5.97,-.19,.184],[-1.92,6.48,.1,.108],[-2.34,7.48,.31,.04]],
    [[-.06,4.86,-.2,.22],[.45,5.41,-.15,.19],[1.13,5.76,-.37,.147],[1.61,6.49,-.1,.095],[1.5,7.8,.03,.042]],
    [[.56,5.46,-.18,.12],[1.07,6.25,-.87,.095],[.96,6.86,-1.75,.041]],
    [[1.48,4.17,.35,.254],[1.92,4.74,.96,.225],[2.42,5.06,1.76,.158],[2.81,5.81,2.47,.104],[3.14,6.51,2.69,.031]],
    [[2.2,4.44,.44,.218],[2.98,4.82,.41,.19],[3.63,4.91,.24,.15],[4.12,5.3,.28,.111],[4.77,5.53,.05,.064],[5.09,6.05,-.04,.032]],
    [[3.6,4.93,.24,.106],[4.02,5.46,.87,.092],[4.07,6.11,1.61,.025]],
    [[.62,3.42,.26,.222],[.96,4.27,.51,.173],[.87,4.97,1.07,.144],[1.18,5.79,1.56,.12],[.91,6.63,1.93,.045]],
    [[.82,4.97,1.03,.121],[.57,5.57,1.75,.099],[.86,5.93,2.84,.08],[1.39,6.18,3.21,.031]],
    [[1.22,4.44,-1.87,.205],[2.28,4.96,-1.98,.157],[3.16,5.25,-2.18,.118],[3.68,5.92,-2.21,.038]],
    [[.73,3.95,-1.35,.226],[.45,4.78,-2.25,.171],[.01,5.21,-3,.14],[-.15,6.07,-3.63,.06]],
    [[-.51,4.1,1.58,.154],[-1.22,4.42,1.89,.129],[-1.85,4.61,2.46,.101],[-2.13,5.33,2.86,.036]],
    [[-.45,4.6,1.92,.132],[.04,5.07,2.62,.099],[.15,5.39,3.29,.071],[.11,5.9,3.95,.021]]
  ].forEach(path=>limb(path));
  // Cambium rolls inwards around a healed wound.
  function burl(at,angle,width,h,depth) {
    const out=v(sin(angle),0,cos(angle)), side=v(cos(angle),0,-sin(angle));
    let last;
    for(const [s,d,color] of [[1.34,-.18,0x6d4a31],[1,.01,0x8e5c37],[.83,.06,0xab764a],[.66,.053,0x764628],[.54,.017,0x452618],[.29,-.012,0x321f1a]]) {
      const ring=[];
      for(let j=0;j<20;j++){
        const a=tau*j/20, q=s*(1+.06*sin(a*5)+.08*cos(a*3));
        const p=at.clone().addScaledVector(out,depth*(d+.013*cos(a*5))).addScaledVector(up,h*q*sin(a)).addScaledVector(side,width*(q*cos(a)+.21*sin(a)));
        ring.push(wood.vert(p,col(color).multiplyScalar(between(.85,1.08))));
      }
      if(last)wood.join(last,ring);
      last=ring;
    }
    wood.lid(last,wood.vert(at.clone().addScaledVector(out,-.03),col(0x261717)));
  }
  burl(v(.13,1.62,.75),.28,.26,.475,1.25);
  burl(v(-.78,1.18,-.28),-1.98,.172,.25,.85);
  burl(v(.27,1.91,-.74),2.7,.19,.31,1);
  function conk(x,y,z,s) {
    let prev;
    for (const [r,f,c] of [[.38,-.19,0xb58556],[.96,-.09,0xf3d494],[1,.025,0xf0b968],[.84,.105,0xb45b23],[.54,.214,0xc97a30],[.24,.24,0x934222]]) {
      const ring=[];
      for(let j=0;j<13;j++) {
        const a=tau*j/13;
        ring.push(heart.vert(v(x+cos(a)*s*r,y+s*(f+.05*sin(3*a))+.025*s*cos(a),z-s*sin(a)*r*.8),
          col(c).multiplyScalar(between(.9,1.02))));
      }
      if(prev)heart.join(prev,ring);
      else heart.lid(ring,heart.vert(v(x,y-.22*s,z),col(0xcc9861)),true);
      prev=ring;
    }
    heart.lid(prev,heart.vert(v(x,y+.26*s,z),col(0x883c23)));
  }
  conk(-.64,1.03,.57,.22); conk(-.72,1.225,.435,.147); conk(-.53,.91,.7,.127);
  conk(.54,1.15,-.46,.183); conk(.41,.97,-.665,.216);

  // Broad interlocking fans, each with a scalloped perimeter of smaller sprays.
  function puff(center,rx,ry,rz,spin,sides,layers,base,light,shade){
    const a0=between(-pi,pi);
    let prev;
    for(let i=1;i<layers;i++) {
      const h=-cos(i*pi/layers),ring=[];
      for(let j=0;j<sides;j++){
        const a=tau*(j+.26*(i%2))/sides, k=1+.12*cos(3*a+a0)+.068*sin(5*a-a0)+between(-.103,.1);
        const x=rx*k*cos(a)*sin(pi*i/layers), z=-rz*k*sin(a)*sin(pi*i/layers);
        const p=v(cos(spin)*x+sin(spin)*z,ry*(h+.08*cos(a*2+a0)+between(-.075,.075)),cos(spin)*z-sin(spin)*x).add(center);
        const c=base.clone().lerp(light,Math.max(0,Math.min(1,.4+.51*h-.08*x/rx+between(-.12,.12))));
        ring.push(crown.vert(p,c.multiplyScalar(shade*between(.86,1.12))));
      }
      if(prev)crown.join(prev,ring);
      else crown.lid(ring,crown.vert(center.clone().addScaledVector(up,-ry),base.clone().multiplyScalar(.84*shade)),true);
      prev=ring;
    }
    crown.lid(prev,crown.vert(center.clone().addScaledVector(up,ry),light.clone().multiplyScalar(shade)));
  }
  function leaf(start,dir,size,color) {
    const cross = up.clone().cross(dir).normalize();
    const middle=start.clone().addScaledVector(dir,size*.49);
    const a=blades.vert(start,color.clone().multiplyScalar(.71)),
      b=blades.vert(middle.clone().addScaledVector(cross,.35*size),color),
      c=blades.vert(start.clone().addScaledVector(dir,size),color.clone().multiplyScalar(1.12)),
      d=blades.vert(middle.clone().addScaledVector(cross,-.35*size),color.clone().multiplyScalar(.9)),
      e=blades.vert(middle.addScaledVector(up,.14*size),color.clone().multiplyScalar(1.15));
    blades.f.push(a,b,e,b,c,e,c,d,e,d,a,e);
  }
  function fan(x,y,z,rx,ry,rz,shade){
    const center=v(x,y,z),spin=between(-.38,.38);
    const young=between(0,1);
    const base=col(0x123d36).lerp(col(0x335329),young*.47);
    const light=col(0x428936).lerp(col(0x98af38),young*.72);
    puff(center,rx,ry,rz,spin,12,7,base,light,shade);
    for(let i=0;i<7;i++) {
      const a=tau*i/7+between(-.25,.25), s=between(.32,.58),h=between(-.4,.43);
      const p=center.clone().add(v(cos(a)*rx*.78,h*ry,sin(a)*rz*.81));
      const local=shade*(1+h*.48)*between(.83,1.08);
      puff(p,rx*s,ry*s*1.16,rz*s,a*.36,8,4,base,light,local);
      for(let j=0;j<5;j++){
        const b=a+between(-1.89,1.89), t=between(-.85,1);
        const pos=p.clone().add(v(rx*s*cos(b)*Math.sqrt(1-t*t)*.81,ry*s*t,rz*s*sin(b)*Math.sqrt(1-t*t)*.81));
        const color=base.clone().lerp(light,Math.max(.08,.67+.46*t)).multiplyScalar(local);
        for(let l=-1;l<=1;l++){
          const q=b+l*.89;
          leaf(pos,v(cos(q),t*.81+between(-.77,.4),sin(q)).normalize(),between(.25,.47),
            color.clone().multiplyScalar(between(.66,1.55)));
        }
      }
    }
  }
  [
    [-4.68,5.27,1.05,1.26,.82,1.16,.87],[-3.97,6.18,-.83,1.6,1.15,1.6,.84],
    [-2.66,5.65,2.59,1.49,.91,1.22,.86],[-1.01,5.91,3.53,1.18,.85,1.1,.86],
    [.36,6.16,3.92,.79,.55,.86,.93],[2,6.23,3.1,1.46,.945,1.24,.94],
    [3.61,6.51,1.89,1.38,1.14,1.52,.92],[4.59,6.22,.04,1.19,.77,1.26,.87],
    [3.68,6.35,-1.72,1.44,1.16,1.47,.87],[2.2,6.7,-3.08,1.62,1.24,1.62,.85],
    [-.1,6.24,-3.82,1.67,1.03,1.23,.77],[-2.67,6.79,-2.92,1.69,1.14,1.52,.9],
    [-2.71,7.14,-.05,1.93,1.34,1.52,.97],[-2.16,6.99,1.76,1.4,1.145,1.2,1.07],
    [-.5,7.04,2.18,1.59,1.135,1.33,.98],[1.39,7.44,1.47,1.61,1.19,1.69,1.04],
    [2.89,7.45,-.24,1.63,1.19,1.81,1.06],[.94,7.87,-1.87,1.81,1.35,1.67,1.03],
    [-1.31,7.83,-1.57,1.84,1.39,1.66,1.07],[.95,8.4,.02,1.57,1.16,1.51,1.13],
    [-.81,8.58,.18,1.7,1.22,1.65,1.16]
  ].forEach(params=>fan(...params));

  wood.add(); heart.add(); crown.add(); blades.add();
  return elm;
}
