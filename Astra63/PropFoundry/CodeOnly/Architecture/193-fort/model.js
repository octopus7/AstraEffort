import * as THREE from 'three';

export const view = [-1.03, 0.83, -1.28];

// 성벽 안쪽 모서리 | Snap at the intersection of both wall centre lines.
// Butt joints x = -2, z = -2 (1 m thick). Eight 0.50 m courses, walkway y = 4.
// The interior faces look toward -X and -Z. No cap or parapet is included.
export function createProp() {
  const root = new THREE.Group();
  root.name = '성벽 안쪽 모서리';
  let state = 193;
  const rng = () => (state = Math.imul(state,1664525) + 1013904223 >>> 0) / 4294967296;
  const range = (a,b) => a+(b-a)*rng();
  const choose = a => a[Math.floor(rng()*a.length)];
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const rgb = hex => new THREE.Color(hex);

  // A single pale wash of mineral inclusions and fine, broken bedding planes.
  function flintWash() {
    const cvs = document.createElement('canvas');
    cvs.width = cvs.height = 1024;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle='#efeeeb';
    ctx.fillRect(0,0,1024,1024);
    function flecks(n,lo,hi,ratio,alpha) {
      for(let i=0;i<n;i++) {
        const x = rng()*1024, y = rng()*1024, r = range(lo,hi);
        const slope = range(-0.18,0.06);
        ctx.fillStyle = choose(['#746452','#ffffff','#aca89d','#ffffff','#9f9484']);
        ctx.globalAlpha = range(alpha*0.23,alpha);
        ctx.beginPath();
        const steps = r<7 ? 5 : 12;
        for(let t=0;t<steps;t++) {
          const ang=t*Math.PI*2/steps;
          const dx=range(0.72,1.23)*r*Math.cos(ang);
          const dy=range(0.5,1.3)*r*ratio*Math.sin(ang);
          ctx.lineTo(x+dx,y+dy+slope*dx);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    flecks(400,20,88,0.54,0.10);
    flecks(1260,5,42,0.38,0.12);
    flecks(3300,1.5,11,0.49,0.21);
    flecks(12600,0.4,2.2,0.68,0.27);
    // The lower shelf in the wash atlas carries two hand-drawn fracture patterns.
    function split(points,w) {
      for(let k=1;k<points.length;k++) {
        const [x,y] = points[k-1], [u,v] = points[k];
        const width=w*(1-k/(points.length+0.05));
        ctx.globalAlpha=.93;
        ctx.strokeStyle='#fffef8';
        ctx.lineWidth=width*1.0;
        ctx.beginPath();ctx.moveTo(x-width*.84,y);ctx.lineTo(u-width*.7,v);ctx.stroke();
        ctx.globalAlpha=.78;
        ctx.fillStyle='#544d45';
        ctx.beginPath();
        ctx.moveTo(x-width*.8,y);ctx.lineTo(x+width*.62,y);
        ctx.lineTo(u+width*.48,v);ctx.lineTo(u-width*.45,v);
        ctx.closePath();ctx.fill();
      }
    }
    split([[364,769],[347,802],[350,816],[332,827],[326,851],[293,880],[289,892],[251,903]],7);
    split([[332,827],[302,832],[298,838],[260,851]],3.5);
    split([[641,1024],[676,997],[678,976],[692,967],[694,943],[717,916],[719,908]],9);
    split([[694,943],[681,936],[681,925],[649,897]],4);
    for(let i=0;i<85;i++){
      const x=range(6,1014), y=range(11,1018);
      const k=range(3,19);
      ctx.globalAlpha=range(.14,.57);
      ctx.fillStyle='#6b6356';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+k*.31,y-k*.2);
      ctx.lineTo(x+k,y-k*.33);ctx.lineTo(x+k*.63,y);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffffff';ctx.fillRect(x,y+.5,k*.75,1.7);
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.name = 'Limestone • pale fossil seams';
    tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;
    return tex;
  }
  const stone = new THREE.MeshStandardMaterial({
    name: 'Dressed warm grey limestone', map:flintWash(),
    roughness:0.93, vertexColors:true,
  });
  const pos = [], norm = [], uv = [], color = [];
  const faceted = [];
  function tri(a,b,c) {
    const face=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
    for(const v of [a,b,c]) v.sum.add(face);
    faceted.push([a,b,c,face]);
  }
  function put(p,col) {
    return {p,col,sum:vec(0,0,0)};
  }
  function finish(row,x0,x1,z0,z1,alongZ) {
    const samples=Array.from({length:5},(_,k)=>[
      rng()<.5 ? 0 : .5, k===4 ? 0 : choose([0,.25,.5,.25,.5,.75]), rng()<.5,
    ]);
    for (const [a,b,c,f] of faceted) {
      const axis = Math.abs(f.y)>0.73 ? 1 : Math.abs(f.z)>Math.abs(f.x) ? 2 : 0;
      for (const v of [a,b,c]) {
        const p=v.p, n=f.clone().lerp(v.sum.clone().normalize(),0.32).normalize();
        pos.push(p.x,p.y,p.z);
        norm.push(n.x,n.y,n.z);
        const x = ((alongZ?p.z:p.x)-x0)/(x1-x0);
        const z = ((alongZ?-p.x:p.z)-z0)/(z1-z0);
        const [du,dv,flip]=samples[axis===1?4:axis===0?(f.x>0?0:1):(f.z>0?2:3)];
        const tx = axis===1?x:(axis===0)!==alongZ?z:x;
        const ty = axis===1?z:p.y*2-row;
        uv.push(du+.008+(flip?1-tx:tx)*.484,1-dv-.005-(1-ty)*.24);
        color.push(v.col.r,v.col.g,v.col.b);
      }
    }
    faceted.length=0;
  }

  const shades = [0xa8a18e,0xa7a292,0x989488,0x928e82,0xaaa594,0x9c998f,
                  0xaaa392,0xb0a893,0xa19a89,0xa19d93,0xada897];
  const stain = rgb(0x596337);
  // Each block is cut from nine stepped perimeter loops. Chipped arrises
  // dip unevenly into the front face, leaving the bed of the joint visible.
  function ashlar(a,b,row,alongZ) {
    const r=0.5*row;
    const x0 = a === -2 ? -2 : a + range(.004,.011);
    const x1 = b === .5 ? .5 : b - range(.004,.011);
    const z0 = -.5+range(0,.012), z1 = .5-range(0,.012);
    const y0 = row===0 ? 0 : r+range(.003,.009);
    const y1 = row===7 ? 4 : r+.5-range(.003,.009);
    const toWorld=(x,y,z) => alongZ ? vec(-z,y,x) : vec(x,y,z);
    const midX=(x0+x1)/2, midZ=(z0+z1)/2;
    const contour = [];
    const base = rgb(choose(shades)).multiplyScalar(range(.91,1.10)*(row===7?1.08:1));
    const chips = () => {
      const deep = rng()<0.16;
      return [deep?range(.052,.081):range(.022,.041),deep?range(.067,.11):range(.02,.047)];
    };
    const corners=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];
    const cut=corners.map(([x])=> x===-2?range(.017,.029):range(.033,.076));
    for(let side=0;side<4;side++){
      const after=(side+1)%4;
      const [xx,zz]=corners[side], [nx,nz]=corners[after];
      const ax=Math.sign(nx-xx), az=Math.sign(nz-zz);
      const len=Math.abs(xx-nx)+Math.abs(zz-nz);
      const count=Math.ceil(len/.16);
      for(let i=0;i<=count;i++){
        const u = (i===0 || i===count) ? i/count : (i + range(-.28,.28))/count;
        const d = cut[side] + (len-cut[side]-cut[after])*u;
        contour.push([xx+ax*d,zz+az*d,-az,ax]);
      }
      const ix=Math.sign(nx-midX), iz=Math.sign(nz-midZ);
      contour.push([nx-ix*cut[after]*.31,nz-iz*cut[after]*.31,ix*.78,iz*.78]);
    }
    const loops = Array.from({length:9},()=>[]);
    for (const [xx,zz,dx,dz] of contour) {
      const [bw,bh]=chips(), [tw,th]=chips();
      const cornerLimit=.7*(Math.min(xx-x0,x1-xx)+Math.min(zz-z0,z1-zz));
      const cutEnd = xx===-2;
      const dark = range(.78,.94);
      const tooth = range(.91,1.04);
      const damp = range(.32,.92);
      const section=[
        [y0,bw+0.009,dark], [y0+bh*.32,bw*.52,.87],
        [y0+bh,.006,1], [y0+.13+range(-.019,.03),.004,1],
        [r+.25+range(-.023,.023),.002,1], [y1-.135+range(-.03,.02),.004,1],
        [y1-th,.005,1.03], [y1-th*.27,tw*.45,1.19], [y1,tw+.008,row===7?1.07:.96],
      ];
      for(let j=0;j<9;j++) {
        const [y,bend,val]=section[j];
        const depth=Math.min(cornerLimit,Math.max(0,bend+range(-.003,.004)));
        const x = cutEnd && j>0 && j<8 ? -2 : xx-dx*depth;
        const z = zz-dz*depth;
        const p = toWorld(x,y,z);
        const shelter = THREE.MathUtils.clamp(1 - (Math.hypot(p.x+.5,p.z+.5)-.08)/.7,0,1);
        const soil = THREE.MathUtils.clamp(1-y/1.05,0,1);
        const tint=base.clone().lerp(stain,soil*damp);
        const fade = (1-.31*soil-.09*soil*soil)*(1-.21*shelter);
        tint.multiplyScalar(tooth*val*fade*range(.966,1.035));
        loops[j].push(put(p,tint));
      }
    }
    const bottom=put(toWorld(midX,y0,midZ),base.clone().multiplyScalar(.80));
    const top=put(toWorld(midX,y1,midZ),base.clone().multiplyScalar(row===7?1.05:.96));
    for (let i=0;i<contour.length;i++){
      const k=(i+1)%contour.length;
      for(let j=1;j<loops.length;j++) {
        const a=loops[j-1][i], b=loops[j-1][k], c=loops[j][k], d=loops[j][i];
        if((i+j)%2) {tri(a,b,c);tri(c,d,a);}
        else {tri(a,b,d);tri(b,c,d);}
      }
      tri(bottom,loops[0][k],loops[0][i]);
      tri(top,loops[8][i],loops[8][k]);
    }
    finish(row,x0,x1,z0,z1,alongZ);
  }

  // Alternating lap at the outside quoin, with a staggered inner wythe.
  const bond = [[-1.01,-1.49],[-.98,-1.51],[-1.12,-1.61],[-1.04,-1.55],
                [-.99,-1.47],[-.91,-1.46],[-1.08,-1.52],[-1.02,-1.58]];
  for(let i=0;i<8;i++) {
    const [s,t]=bond[i], z=Boolean(i%2);
    ashlar(-2,s,i,z);
    ashlar(s,.5,i,z);
    ashlar(-2,t,i,!z);
    ashlar(t,-.5,i,!z);
  }
  const geo = new THREE.BufferGeometry();
  for (const [name,buffer,count] of [['position',pos,3],['color',color,3],['normal',norm,3],['uv',uv,2]]) {
    geo.setAttribute(name,new THREE.Float32BufferAttribute(buffer,count));
  }
  root.add(new THREE.Mesh(geo,stone));
  // The mortar is a shallow continuous elbow, recessed behind the worked stones.
  const mortar = new THREE.MeshStandardMaterial({name:'Recessed umber lime mortar',color:0x554e43,roughness:1});
  const shape = new THREE.Shape();
  shape.moveTo(-1.997,-.459);
  shape.lineTo(.459,-.459);
  shape.lineTo(.459,1.997);
  shape.lineTo(-.459,1.997);
  shape.lineTo(-.459,.459);
  shape.lineTo(-1.997,.459);
  shape.closePath();
  const core=new THREE.ExtrudeGeometry(shape,{depth:3.934,bevelEnabled:false});
  core.rotateX(-Math.PI/2);
  core.translate(0,.033,0);
  root.add(new THREE.Mesh(core,mortar));
  return root;
}
