import * as THREE from 'three';

// 토끼풀 군락 — a low mat of Trifolium repens, ~43 cm across. Root plane y=0.
export const view = [0.43, 0.76, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '토끼풀 군락';
  const V = (x,y,z) => new THREE.Vector3(x,y,z), col = hex => new THREE.Color(hex);
  const up = V(0,1,0), right = V(1,0,-0.43).normalize(), near = V(.43,0,1).normalize();
  const pos = (x,y,z) => right.clone().multiplyScalar(x).addScaledVector(near,z).addScaledVector(up,y);
  const tau = Math.PI * 2;
  let seed = 69971;
  function roll(){seed = (Math.imul(1664525,seed)+1013904223) >>> 0;return seed/4294967296;}
  function batch(name,roughness,side=THREE.FrontSide) {
    const p=[], c=[], f=[];
    return {
      dot(q,paint){
        p.push(.01*q.x,.01*q.y,.01*q.z);
        c.push(paint.r,paint.g,paint.b);
        return p.length/3-1;
      },
      face(a,b,d,e) {
        f.push(a,b,d);
        if(e !== undefined) f.push(a,d,e);
      },
      close(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
        g.setIndex(f); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side});
        m.name=name;
        const mesh = new THREE.Mesh(g,m);
        mesh.name=name;root.add(mesh);
      }
    };
  }
  const stems=batch('Runners and ribbed petioles',.78);
  const leaves=batch('White clover • folded leaflets and pale watermarks',.68,THREE.DoubleSide);
  const petals=batch('Clover florets • blush, honey and cream',.8);

  function joinRings(b,a,d,n) {
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      b.face(a+j,a+k,d+k,d+j);
    }
  }
  function stem(points,radius,n,creeping=false) {
    const path = new THREE.CubicBezierCurve3(...points);
    const color0=col(creeping?0x804b32:0x814032), color1=col(0x57903b), color2=col(0xafd454);
    let last;
    for(let i=0;i<=n;i++){
      const t=i/n, center=path.getPoint(t), D=path.getTangent(t);
      const X= new THREE.Vector3().crossVectors(D,creeping?up:right).normalize(), Y=D.clone().cross(X);
      const paint=t<.4?color0.clone().lerp(color1,t/.4):color1.clone().lerp(color2,(t-.4)/.6);
      const r=radius*(1-t*.32+.16*(i===n));
      let start;
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        const q=center.clone().addScaledVector(X,r*Math.cos(a)).addScaledVector(Y,r*Math.sin(a));
        q.y=Math.max(0,q.y);
        const id=stems.dot(q,paint.clone().multiplyScalar(.9+.13*Math.cos(a*2)));
        if(!j)start=id;
      }
      if(i)joinRings(stems,last,start,5);
      if(i===n) for(let j=1;j<4;j++)stems.face(start,start+j,start+j+1);
      last=start;
    }
  }
  const nodes=[[-13,-1],[-7,-5],[-2,1],[3,-3],[7,3],[12,1],[1,7]].map(([x,z])=>pos(x,.17,z));
  for(let j=1;j<nodes.length;j++){
    const a=nodes[j===6?2:j-1], b=nodes[j];
    stem([a,a.clone().lerp(b,.35).add(pos(1,.22,1.4)),a.clone().lerp(b,.72).add(pos(-.3,0,1)),b],.175,5,true);
  }
  function stalk(head,radius,node) {
    const foot=nodes[node];
    const A=foot.clone().lerp(head,.31).add(pos(roll()*4-2,-.14*head.y,roll()*4-2));
    const B=foot.clone().lerp(head,.87).add(pos(roll()*2-1,-.26*head.y,roll()*2-1));
    stem([foot,A,B,head],radius,6);
  }

  // Length and half width along a single leaflet. The pale band follows a chevron.
  const ribs=[[0,.046],[.24,.62],[.435,.89],[.48,.923],[.585,.972],[.64,1],[.81,.956],[1,.659]];
  const palette=[[0x115a35,0x65b840,0xc9e58a],[0x115338,0x3d9f51,0x9ad77b],
                 [0x226a31,0x89bf32,0xd9ed7a],[0x145536,0x50a841,0xb5da66],
                 [0x235e26,0x74b52d,0xd3e877]];
  function cluster(x,z,y,L,station,variant,angle,tilt) {
    const origin=pos(x,y,z);
    stalk(origin,.118,station);
    const N=pos(roll()*.9-.45,1,tilt+.24*Math.sin(x*1.6+z)).normalize(), X=N.clone().cross(near).normalize(), Y=N.clone().cross(X);
    const [base,edge,band]=palette[variant].map(col);
    const spread=.1+roll()*.20;
    for(let j=0;j<3;j++) {
      const a=angle+j*tau/3+(roll()-.5)*.105;
      const D=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a));
      const W=N.clone().cross(D);
      const len=L*(.92+.15*roll()), half=len*(.47+roll()*.065);
      const lift=spread+.39*roll(), twist=roll()*.47-.235, hue=.64+.26*roll(), pale=.4+.24*roll();
      for(let i=0;i<ribs.length;i++) {
        for(let k=0;k<=4;k++) {
          const w=(k-2)*.5, side=Math.abs(w);
          let [s,r]=ribs[i];
          if(i>=2 && i<=5) s+=.104*(1-1.68*side);
          if(i===6) s+=.038*(1-1.82*side);
          if(i===7) s=[.929,1,.884,.996,.931][k];
          const h=lift*s - .41*s*s + .209*r*side + twist*w*s + .04*Math.sin(j+x+w*3.2)*side*s;
          const q=origin.clone().addScaledVector(D,len*s).addScaledVector(W,half*w*r).addScaledVector(N,len*h);
          const paint=base.clone().lerp(edge,.9*s+.08*side);
          if(i===3||i===4)paint.lerp(band,pale*(1-side*.63)*(i===3?.87:1));
          if(i===7)paint.lerp(band,.13);
          paint.multiplyScalar(hue*(k===2?.83:k<2?.93:1.03));
          const v=leaves.dot(q,paint);
          if(i&&k) leaves.face(v-6,v-1,v,v-5);
        }
      }
      // A narrow raised midrib, tapering out before the notch.
      for(let i=0;i<=4;i++) {
        const t=i/4, s=.024+t*.79;
        const q=origin.clone().addScaledVector(D,len*s).addScaledVector(N,len*(lift*s-.41*s*s+.008));
        const paint=base.clone().lerp(band,.31-.19*t);
        const a=leaves.dot(q.clone().addScaledVector(W,.013*len*(1-t*.85)),paint);
        leaves.dot(q.clone().addScaledVector(W,-.013*len*(1-t*.85)),paint);
        if(i)leaves.face(a-1,a+1,a,a-2);
      }
    }
  }

  // Irregular spread of the crowns. A few low new leaves fill the edges of the patch.
  [
    [-10,-10,7.8,4.0,1,2,.2,.19],[-3.3,-11.5,12.8,4.35,1,1,.77,.26],[4.3,-11,10.3,4.7,3,0,.31,.27],[11,-8,7.3,4.2,5,4,1.94,.31],
    [-15,-5,10.2,4.1,0,0,1.38,.44],[-8.3,-4.4,12.4,4.5,1,3,.6,.41],[-1,-4.3,9.8,4.55,2,0,1.3,.3],[6.8,-4,14.2,4.25,3,2,1.44,.48],[14,-2.4,11.7,4.2,5,1,.18,.45],
    [-17,2.2,6,3.5,0,4,.92,.32],[-11,1.8,8.1,4.13,0,1,.34,.36],[-4,1,12.8,4.68,2,2,1.68,.26],[3.2,1.5,10.3,4.3,3,3,.7,.36],[10.4,2.9,9,4.2,4,0,1.81,.49],[16.4,4.8,5.4,3.4,5,2,.22,.33],
    [-11.8,8.6,5.5,3.7,0,2,1.37,.6],[-6,7.2,9.3,4.35,2,3,.35,.45],[.8,7.4,7.5,4.25,6,1,1.31,.52],[7.4,8.7,10.2,4.4,4,4,1.02,.47],[12,10,4.5,3.45,4,3,1.45,.35],
    [-4,12.5,4.9,3.7,6,0,.31,.37],[3.7,13.45,5.1,3.8,6,4,1.65,.46],
    [-2.5,-.8,4.9,4.45,2,1,.5,.2],[6.5,1.7,5.1,4.12,3,3,.3,-.15],
  ].forEach(a=>cluster(...a));

  function blossom(x,z,y,r,station,lean,bud=false) {
    const center=pos(x,y,z), N=pos(lean,1,.18).normalize(), X=N.clone().cross(near).normalize(), Y=N.clone().cross(X);
    stalk(center,.16,station);
    const bands=bud?[[7,-.5,.63],[7,.08,.97],[6,.58,1.15],[3,1.13,1.1]] :
                      [[9,-.62,.88],[10,-.13,1.04],[9,.36,1.04],[7,.86,1],[4,1.255,.94]];
    // Each floret has a tucked-in rose throat and a rounded, tilted banner.
    for(let l=0;l<bands.length;l++) {
      const [n,alt,scale]=bands[l];
      for(let i=0;i<n;i++) {
        const a=tau*(i+.49*(l%2)+.05*roll())/n;
        const R=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a));
        const W=N.clone().cross(R);
        const alpha=alt+.18*(roll()-.5);
        const D=R.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(N,Math.sin(alpha));
        const H=D.clone().cross(W);
        const length=r*scale*(.91+.14*roll());
        const color=col(bud?0xc85474:0xbb584a).lerp(col(0xf88372),roll()*.76);
        const cream=col(l===0?0xe5bb9e:0xfff4dd).lerp(col(bud?0xff839b:0xffbebf),roll()*(bud?.79:.28));
        const base=center.clone().addScaledVector(N,r*(-.32+.09*l));
        let last;
        for(const [t,w,h,curl] of [[.09,.08,.09,0],[.58,.232,.17,.016],[.90,.192,.145,.115]]) {
          const p=base.clone().addScaledVector(D,t*length).addScaledVector(H,curl*length);
          let start;
          for(let k=0;k<5;k++){
            const b=tau*k/5+Math.PI/2;
            const q=p.clone().addScaledVector(W,Math.cos(b)*w*r).addScaledVector(H,Math.sin(b)*h*r);
            const paint=color.clone().lerp(cream,Math.max(0,t*1.3-.36));
            if(k===0)paint.lerp(col(0xffeda4),t<.8?.65:.08);
            const id=petals.dot(q,paint);
            if(!k)start=id;
          }
          if(last!==undefined) joinRings(petals,last,start,5);
          last=start;
        }
        const tip=petals.dot(base.clone().addScaledVector(D,length).addScaledVector(H,.175*length),cream);
        for(let j=0;j<5;j++) petals.face(last+j,last+(j+1)%5,tip);
      }
    }
  }
  blossom(-10.9,-3,17.9,2.19,1,-.29);
  blossom(2.4,-5.8,20.2,2.36,3,.27);
  blossom(11,.55,15.2,1.95,5,.4);
  blossom(-2.6,7.5,13.1,1.57,6,-.48,true);
  stems.close(); leaves.close(); petals.close();
  return root;
}
