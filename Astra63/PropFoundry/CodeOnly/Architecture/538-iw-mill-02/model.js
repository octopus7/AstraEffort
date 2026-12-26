import * as THREE from 'three';

export const view = [0.46, 0.39, 1];

// Factory stringcourse, 4 m repeat along X. Six 125 mm courses from y=0,
// centre of the 350 mm wall at z=0. The weathered cap projects 155 mm
// towards the street (+Z). Put adjoining pieces at x +/-4 with no gap.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Mill exterior • corbelled brick stringcourse';

  let seed = 538;
  function roll() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function claySurface() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    const n = 512;
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = 4*(y*n+x);
      const waviness = 4*Math.sin(.11*x + 4*Math.sin(y*.04)) *
        Math.cos(y*.14 + .04*x) + 2.4*Math.sin(.33*y + .72*Math.cos(.18*x));
      const v = 243 + waviness + (roll()-.5)*17;
      pixels.data[i] = v;
      pixels.data[i+1] = v;
      pixels.data[i+2] = v;
      pixels.data[i+3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    for (let i=0; i<2400; i++) {
      const x = n*roll(), y = n*roll(), r = .5 + 2.6*roll()**3;
      ctx.fillStyle = i%3 === 0 ? 'rgba(255,255,246,.72)' : 'rgba(76,53,36,.28)';
      ctx.beginPath();
      ctx.moveTo(x-r, y);
      ctx.lineTo(x+r*.18, y-r*.48);
      ctx.lineTo(x+r, y+r*.23);
      ctx.lineTo(x, y+r*.55);
      ctx.fill();
    }
    for (let i=0; i<48; i++) {
      let x=roll()*n, y=roll()*n;
      const dx=roll()*5-2.5;
      ctx.strokeStyle = 'rgba(92,68,54,.19)';
      ctx.lineWidth = .5+roll();
      ctx.beginPath();
      ctx.moveTo(x,y);
      for(let j=0;j<6;j++) {
        x+=dx+roll()*4-2;
        y+=roll()*3.8;
        ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.name = 'Fired clay inclusions and faint hairline crazing';
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return map;
  }
  const map = claySurface();
  function batch(name,roughness) {
    const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness,map});
    material.name = name;
    return {p:[],c:[],uv:[],ix:[],material};
  }
  const red = batch('Kiln red pressed brick',.87);
  const blue = batch('Vitrified brown engineering brick',.56);
  const buff = batch('Buff glazed drip moulding',.58);
  const mortar = batch('Weathered warm lime pointing',.98);

  const V = (y,z)=>new THREE.Vector2(y,z);
  // The cross sections are drawn counterclockwise in the YZ plane.
  // Insetting the two outer sections gives each arris a small worn chamfer.
  function mould(profile,inset,rounding) {
    const ring = [];
    for (let j=0; j<profile.length; j++) {
      const at = profile[j], left = profile[(j+profile.length-1)%profile.length];
      const right = profile[(j+1)%profile.length];
      const v = at.clone().sub(left), w = right.clone().sub(at);
      const cutoff = Math.min(rounding,v.length()*.28,w.length()*.28);
      v.normalize();
      w.normalize();
      const corner = at.clone().addScaledVector(V(-v.y-w.y,v.x+w.x),inset/(1+v.dot(w)));
      if (!rounding) { ring.push(corner); continue; }
      const p = corner.clone().addScaledVector(v,-cutoff), q = corner.clone().addScaledVector(w,cutoff);
      ring.push(p,p.clone().add(q).multiplyScalar(.25).addScaledVector(corner,.5),q);
    }
    return ring;
  }
  function block(out,xa,xb,profile,tint,chamfer,rounding,cutA=false,cutB=false) {
    const outer = mould(profile,0,rounding), inner = mould(profile,chamfer,rounding);
    const rows = [];
    if (chamfer && !cutA) rows.push([xa,inner,1.09]);
    rows.push([xa+(cutA?0:chamfer),outer,1.0],[xb-(cutB?0:chamfer),outer,1.0]);
    if (chamfer && !cutB) rows.push([xb,inner,1.09]);
    const count = outer.length;
    const u = roll(), v = roll();
    const lengths = [0];
    for (let i=1;i<=count;i++) lengths.push(lengths[i-1]+outer[i-1].distanceTo(outer[i%count]));
    const start = out.p.length/3;
    const height = Math.max(...profile.map(p=>p.x))-Math.min(...profile.map(p=>p.x));
    const bottom = profile[0].x;
    const sideTone = .955+roll()*.075;
    for (const [x,ring,lum] of rows) {
      for(let i=0; i<=count; i++) {
        const point = ring[i%count], y=point.x,z=point.y;
        out.p.push(x,y,z);
        const high = (y-bottom)/height;
        const grime = .91 + .073*high + .03*Math.sin(x*96+y*40+z*58);
        const shade = tint.clone().multiplyScalar(lum*grime*(x<xa+.01 ? sideTone:1.04));
        out.c.push(shade.r,shade.g,shade.b);
        out.uv.push(u+(x-xa)*1.6,v+lengths[i]*1.6);
      }
    }
    for(let j=0;j<rows.length-1;j++) for(let i=0;i<count;i++) {
      const a=start+j*(count+1)+i,b=a+count+1;
      out.ix.push(a,a+1,b, a+1,b+1,b);
    }
    for(const side of [0,1]) {
      const [x,ring]=rows[side?rows.length-1:0];
      const base=out.p.length/3;
      for(const point of ring) {
        out.p.push(x,point.x,point.y);
        out.c.push(tint.r*.94,tint.g*.94,tint.b*.94);
        out.uv.push(u+point.y*1.6,v+point.x*1.6);
      }
      const triangles=THREE.ShapeUtils.triangulateShape(ring,[]);
      for(const [a,b,c] of triangles)
        out.ix.push(base+a,base+(side?b:c),base+(side?c:b));
    }
  }
  const backing = [
    [.008,-.161],[.742,-.161],[.742,.161],[.621,.161],[.549,.308],
    [.510,.308],[.502,.296],[.394,.296],[.381,.270],[.372,.182],
    [.244,.182],[.241,.217],[.224,.217],[.154,.161],[.008,.161]
  ].map(([y,z])=>V(y,z));
  block(mortar,-1.9996,1.9996,backing,new THREE.Color(0xc9bba6),0,0);

  const reds = [0xa7543c,0xb65d40,0xb85f44,0xaa4f39,0xc06747,0xa7543c,0xa95139,0xb15137];
  const corbels = [0xb85d3e,0xbb5838,0xc36946,0xb65b3c,0xae4d34];
  const slips = [0x693c36,0x76413b,0x693f3b,0x74433b];
  const ochres = [0xdca869,0xe6b579,0xe1ab6d,0xdbab73,0xd7a168];
  function pick(palette) {
    return new THREE.Color(palette[Math.floor(roll()*palette.length)]).multiplyScalar(.98+.08*roll());
  }
  for (let row=0;row<6;row++) {
    const pitch = row===2 ? .125 : .25;
    const shift = row===1 || row===4 ? .125 : 0;
    const low=row*.125+(row===0?0:.0055);
    const high=(row+1)*.125-(row===5?0:.0055);
    for(let i=shift?-1:0;i<4/pitch;i++) {
      const left=-2+shift+pitch*i, right=left+pitch;
      const xa=left<=-2 ? -2 : left+.005, xb=right>=2 ? 2 : right-.005;
      const recess=row===2 && i%2===1;
      const soot=(roll()-.5)*.003;
      const back=-.175+soot*.4;
      let front, out=red, palette=reds;
      if(row===1) {
        front=[[high,.234],[high-.026,.234],[low+.024,.177],[low,.177]];
        palette=corbels;
      } else if(row===2) {
        front=recess
          ? [[high,.195],[low,.195]]
          : [[high,.298],[low+.036,.298],[low,.246]];
        out=recess?blue:red;
        palette=recess?slips:corbels;
      } else if(row===3) {
        front=[[high,.317],[low+.048,.317],[low+.027,.311],[low,.281]];
        out=buff;
        palette=ochres;
      } else if(row===4) {
        front=[[high,.187],[low+.047,.322],[low+.029,.33],[low,.33]];
        palette=corbels;
      } else front=[[high,.175],[low,.175]];
      const profile=[V(low,back),V(high,back),...front.map(([y,z])=>V(y,z+soot))];
      block(out,xa,xb,profile,pick(palette),.0045,(row===3||row===4) ? .009 : .006,left<-2,right>2);
    }
  }
  for (const {p,c,uv,ix,material} of [red,blue,buff,mortar]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);
    g.computeVertexNormals();
    for (const attr of Object.values(g.attributes)) {
      if (!attr.array.every(Number.isFinite)) throw new Error('Invalid brick section');
    }
    const mesh=new THREE.Mesh(g,material);
    mesh.name=material.name;
    root.add(mesh);
  }
  return root;
}
