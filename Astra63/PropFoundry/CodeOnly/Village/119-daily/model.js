import * as THREE from 'three';

// 낮은 작업 의자 · 51 cm carved saddle, four through-tenons, feet on y = 0.
export const view = [0.63, 0.65, 1];

const V = THREE.Vector3;
const tau = Math.PI * 2;
const tint = (hex, level = 1) => new THREE.Color(hex).multiplyScalar(level);

// Long scraped lines follow the grain and part around two small knots.
function maple() {
  const w = 512, h = 320, pixels = new Uint8Array(w*h*4);
  const knots = [[-0.26,0.245,0.95],[0.255,-0.23,0.64]];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i / w - .5, z = j / h - .5;
    let y = z + .011*Math.sin(x*9 + z*4) + .004*Math.sin(x*24 + z*11);
    let shade = 0;
    for (const [a,b,s] of knots) {
      const dx = (x-a)*1.1/s, dz = (y-b+(x-a)*.06)/s;
      const d = dx*dx + dz*dz;
      y -= s * dz * .82 * Math.exp(-d*71);
      const r = Math.sqrt(dx*dx+dz*dz*1.32)*27;
      shade += r<.44 ? -.27 : (r<1.5 ? .14*Math.sin(11*r)*Math.min(1,1.5-r) : 0);
    }
    const ring = (y*22 + .21*Math.sin(y*29+x*4)+.15*Math.sin(x*8-z*13));
    const phase = ring-Math.floor(ring);
    const variation = .54+.43*Math.sin(ring*.72+x*9);
    shade += variation * (phase<.11 ? -.158 : phase<.25 ? .062 : -.012)
      + .048*Math.sin(2.37*ring) + .02*Math.sin(89*y+x*6);
    const p = 4*(j*w+i);
    pixels[p] = Math.min(255,207+shade*156);
    pixels[p+1] = 132+shade*179;
    pixels[p+2] = 64+shade*133;
    pixels[p+3] = 255;
  }
  const map = new THREE.DataTexture(pixels,w,h);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function createProp() {
  const group = new THREE.Group();
  group.name = '낮은 작업 의자';
  const surfaces = [];
  function batch(name, roughness, map = null) {
    const material = new THREE.MeshStandardMaterial({name, vertexColors:true,roughness,map});
    const b = {material, p:[], c:[], uv:[], index:[]};
    surfaces.push(b);
    return b;
  }
  const seat = batch('Carved maple · rubbed linseed oil', .53, maple());
  const wood = batch('Turned elm and oak wedges',.62);
  const paint = batch('Worn blue spruce milk paint',.79);
  function vert(b,p,c,u,v) {
    b.p.push(...p); b.c.push(c.r,c.g,c.b); b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function strip(b,a,d,n) {
    for(let j=0;j<n;j++) {
      const k = (j+1)%n;
      b.index.push(a+j,d+j,a+k,a+k,d+j,d+k);
    }
  }
  // Concentric rounded rectangles. A small crown and a front scoop are
  // continuous through the rolled outer edge and the carry slot.
  const height = (x,z) => .321+.017*(x/.256)**2 + .009*(z/.155)**2 +.001*Math.sin(11*x+19*z);
  function outline(xr,zr,r,inner) {
    const points = [];
    for(let k=0;k<4;k++){
      const a = k*Math.PI/2, sx = k===1||k===2 ? -1 : 1, sz = k>=2 ? -1 : 1;
      for(let j=0;j<=8;j++) {
        const t=a+j*Math.PI/16;
        points.push([sx*(xr-r)+r*Math.cos(t),sz*(zr-r)+r*Math.sin(t)]);
      }
      const n=k%2===0?26:14, [x,z]=points[points.length-1];
      for(let j=1;j<n;j++) points.push(k%2===0?[x*(1-2*j/n),z]:[x,z*(1-2*j/n)]);
    }
    return points.map(([x,z])=> inner ? [x,z] :
      [x+.0013*Math.sin(31*z+12*x),z*(.912+.087*(x/.205)**2)+.0014*Math.sin(25*x+9*z)]);
  }
  let last;
  function rim(inset,dy,value,slot=false,blend=0){
    const points = slot ? outline(.067+inset,.021+inset,.020+inset,true) :
      outline(.255-inset,.154-inset,.055-inset,false);
    const other = blend ? outline(.068,.022,.021,true) : null;
    const start=seat.p.length/3;
    for(let i=0;i<points.length;i++){
      let [x,z]=points[i];
      if (blend) {
        x += (other[i][0]-x)*blend; z += (other[i][1]-z)*blend;
      }
      const c = tint(0xffffff,value*(.973+.027*Math.sin(i*1.35+.2)));
      const fold = Math.min(1,Math.max(0,(Math.abs(z)-.065)/.06));
      const grain = z + dy*.56*fold*Math.sign(z);
      vert(seat, [x,height(x,z)+dy,z],c,.5+x/.52,.5+grain/.33);
    }
    if(last!==undefined) strip(seat,last,start,points.length);
    last=start;
  }
  rim(0,-.028,.5,true); rim(0,-.049,.46,true); rim(.002,-.054,.57,true);
  rim(.008,-.057,.68,true);
  for(const t of [.82,.61,.4,.21,.04])rim(.013,-.057,.67,false,t);
  rim(.01,-.057,.73); rim(.004,-.055,.8); rim(.0005,-.05,.91);
  rim(0,-.045,.82); rim(0,-.012,.86);
  rim(.001,-.007,1.02); rim(.005,-.002,1.29); rim(.011,0,1.16);
  for(const t of [.029,.115,.24,.38,.5,.62,.74,.84,.93])rim(.013,0,1,false,t);
  rim(.008,0,1.07,true); rim(.003,-.0017,1.15,true); rim(0,-.006,.84,true);
  rim(0,-.028,.5,true);

  // Axial sections run from the foot toward the collar. The lowest
  // foot profile is cut flat despite the two-axis splay of its spindle.
  function turn(b,a,end,sections,n=16,phase=0,foot=false){
    const axis = end.clone().sub(a).normalize();
    const right = new V(1,0,0);
    if(Math.abs(axis.x)>.92)right.set(0,0,1);
    right.addScaledVector(axis,-axis.dot(right)).normalize();
    const front = right.clone().cross(axis);
    let prev;
    sections.forEach(([t,r,col,l=1],i)=>{
      const center = a.clone().lerp(end,t);
      const s=b.p.length/3;
      for(let j=0;j<n;j++){
        const f=j*tau/n+phase;
        const p = center.clone().addScaledVector(right,r*Math.cos(f)).addScaledVector(front,r*Math.sin(f));
        if(foot && t<.12)p.y=center.y;
        const v=.94+.048*Math.sin(f*5+phase)+.06*Math.sin(f*3)+.01*Math.cos(f*8);
        vert(b,p,tint(col,l*v),j/n,t);
      }
      if(i)strip(b,prev,s,n);
      // A few tapered scrapes in the paint, following the taper of a
      // single facet of the spindle. Exposed wood is pale at its edges.
      if(b===paint && (i===8||i===5)){
        for(let m=0;m<5;m++){
          const j=(m*3+Math.floor((phase+3)*7)+i)%n, k=(j+1)%n;
          const pt=id=>new V().fromArray(b.p,id*3);
          const A=pt(prev+j), B=pt(prev+k), C=pt(s+j), D=pt(s+k);
          const normal=C.clone().sub(A).cross(B.clone().sub(A)).normalize();
          const len=(i===8?.13:.65)*(.5+.37*Math.sin(j+phase));
          const offset=m%2?.02:.98-len;
          const w=m%2?.17:.06;
          const p0=wood.p.length/3;
          for(const [u,v,l] of [[.42,0,.84],[.52-w,.2,1],[.5+w,.36,.76],[.53-w*.47,.61,.81],[.59,1,.61]]){
            const vtx=A.clone().lerp(B,u).lerp(C.clone().lerp(D,u),offset+len*v).addScaledVector(normal,.00016);
            vert(wood,vtx,tint(0xc59159,l),u,v);
          }
          wood.index.push(p0,p0+1,p0+2,p0+1,p0+3,p0+2,p0+2,p0+3,p0+4);
        }
      }
      if(i===0||i===sections.length-1){
        const m = vert(b,center,tint(col,l),.5,.5);
        for(let j=0;j<n;j++) {
          const k=(j+1)%n;
          if(i===0)b.index.push(m,s+j,s+k); else b.index.push(m,s+k,s+j);
        }
      }
      prev=s;
    });
  }
  const oak=0xa7542b, caramel=0xcf783d, light=0xe69c50, bark=0x773e26;
  const dark=0x174649, teal=0x287175, sea=0x43988c;
  function point(i,j,t){
    return new V(i*(.204-.048*t),.299*t,j*(.131-.049*t));
  }
  for(const i of [-1,1]) for (const j of [-1,1]){
    const a=point(i,j,0), end=point(i,j,1), seed=i*1.3+j*.62;
    turn(wood,a,end,[
      [0,.022,bark],[.008,.026,oak],[.024,.027,caramel],[.09,.028,oak],
      [.098,.029,light],[.115,.028,oak],[.132,.025,bark]
    ],16,seed,true);
    turn(paint,a,end,[
      [.104,.026,dark],[.123,.028,teal],[.14,.031,sea],[.157,.0315,teal],
      [.185,.029,teal],[.212,.026,sea],[.236,.025,dark],[.25,.026,teal],
      [.5,.031,teal],[.704,.035,teal],[.733,.035,sea],[.742,.034,dark],
      [.764,.033,dark],[.787,.036,teal],[.81,.0365,sea],[.832,.034,teal],[.85,.031,dark]
    ],16,seed);
    turn(wood,a,end,[
      [.831,.031,bark],[.85,.034,caramel],[.86,.037,light],[.881,.038,caramel],
      [.893,.036,bark],[.912,.036,oak],[.937,.039,caramel],[.958,.039,oak],[1,.034,bark]
    ],16,seed);
    const x=i*.154,z=j*.08,h=height(x,z);
    const up = new V(-.52*x,1,-.76*z).normalize();
    const peg = new V(x,h,z);
    turn(wood,peg.clone().addScaledVector(up,-.006),peg.clone().addScaledVector(up,.0015),
      [[0,.018,bark],[.65,.018,bark],[.87,.017,oak],[1,.0158,caramel]],20,seed);
    const width = new V(1,0,i*j*.44).normalize();
    width.addScaledVector(up,-width.dot(up)).normalize();
    const c = peg.clone().addScaledVector(up,.0017);
    turn(wood,c.clone().addScaledVector(width,-.015),c.clone().addScaledVector(width,.015),
      [[0,.001,bark],[.09,.0019,bark],[.92,.0018,bark],[1,.001,bark]],8);
  }
  for(const i of [-1,1])for (const along of [true,false]){
    const t = along ? .39 : .584;
    const start = along ? point(-1,i,t) : point(i,-1,t);
    const end = along ? point(1,i,t) : point(i,1,t);
    const f=along?1:1.4;
    const profile = [[0,.016,bark],[.088*f,.0175,oak],[.103*f,.018,caramel],
      [.115*f,.018,light],[.126*f,.0155,bark],[.143*f,.0155,caramel],[.22*f,.0135,caramel]];
    turn(wood,start,end,[...profile,[.5,.013,caramel],...profile.slice().reverse().map(([s,r,c])=>[1-s,r,c])],14,i);
    for(const [x,y] of [[start,end],[end,start]]){
      const ax=x.clone().sub(y).normalize();
      turn(wood,x.clone().addScaledVector(ax,.024),x.clone().addScaledVector(ax,along?.032:.0345),
        [[0,.0105,bark],[.77,.0105,oak],[.94,.009,caramel],[1,.008,light]],14);
    }
  }
  for(const b of surfaces){
    const g = new THREE.BufferGeometry();
    for(const [name,v,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(v,n));
    g.setIndex(b.index); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g,b.material);
    mesh.name = b.material.name;
    group.add(mesh);
  }
  return group;
}
