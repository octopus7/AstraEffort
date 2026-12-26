import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 1.13 m wide roll of vulcanised, fabric-reinforced rubber. The two
// lashings support the weight. The loose outer edge is towards +Z.
export const view = [1.24, .61, 1];
export function createProp() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TAU = Math.PI * 2;
  const parts = new Map();

  // Talc bloom on the rubber and short irregular fibres in the canvas.
  function patina() {
    if (typeof document === 'undefined') return null;
    let seed = 1861;
    const next = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 512, 512);
    for (let n = 0; n < 3000; ++n) {
      const x = next() * 512, y = next() * 512, r = 3 + next() ** 4 * 29;
      ctx.fillStyle = n % 3 === 0 ? 'rgba(96,66,43,.024)' : 'rgba(31,57,71,.016)';
      ctx.beginPath();
      for (let k = 0; k < 6; ++k) {
        const a = TAU * k / 6, d = r * (.5 + next() * .5);
        ctx.lineTo(x + d * Math.cos(a), y + .8 * d * Math.sin(a));
      }
      ctx.fill();
    }
    for (let n = 0; n < 14000; ++n) {
      ctx.fillStyle = n % 2 === 0 ? 'rgba(128,74,33,.19)' : 'rgba(245,251,254,.36)';
      ctx.fillRect(next() * 512, next() * 512, .5 + next() ** 4 * 2, .6 + next() ** 12 * 8);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const wear = patina();
  function metal(name, color, metalness = .55, roughness = .42, aged = false) {
    const m = new THREE.MeshStandardMaterial({ name, color, metalness, roughness,
      map: aged ? wear : null, side: THREE.DoubleSide });
    parts.set(m, []);
    return m;
  }
  function add(g, m) {
    // Batch independent fittings by finish and project the same fine grain
    // in metres over all the cut edges.
    if (g.index) g = g.toNonIndexed();
    const a = g.getAttribute('position');
    {
      const uv = [], u = V(), v = V(), w = V();
      for (let i = 0; i < a.count; i += 3) {
        u.fromBufferAttribute(a, i);
        v.fromBufferAttribute(a, i + 1).sub(u);
        w.fromBufferAttribute(a, i + 2).sub(u);
        const n = v.cross(w), x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
        for (let j = i; j < i + 3; ++j) {
          u.fromBufferAttribute(a, j);
          uv.push((x > y && x > z ? u.z : u.x) * 1.3, (y > x && y > z ? u.z : u.y) * 1.3);
        }
      }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    }
    parts.get(m).push(g);
  }
  function finish(name) {
    const obj = new THREE.Group();
    obj.name = name;
    for (const [m, pieces] of parts) {
      if (!pieces.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(pieces), m);
      mesh.name = m.name;
      obj.add(mesh);
    }
    return obj;
  }
  function rod(m, a, b, r, count = 12, top = r) {
    const axis = V(...b).sub(V(...a)), c = V(...a).lerp(V(...b), .5);
    const g = new THREE.CylinderGeometry(top, r, axis.length(), count);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize()));
    add(g.translate(...c.toArray()), m);
  }

  const rubber = metal('Slate black vulcanised rubber',0x344247,.02,.47,true);
  const gum = metal('Unbuffed rubber lining',0x212d32,.02,.66,true);
  const highlight = metal('Glazed rubber shoulders',0x516269,.04,.38,true);
  const section = metal('Talc dusted cut edge',0x58636a,.02,.7,true);
  const scrim = metal('Cotton scrim in cut edge',0x907557,.03,.72,true);
  const canvas = metal('Madder canvas chafe strips',0xb35233,.02,.84,true);
  const cord = metal('Ochre hemp lashing',0xaa713d,.01,.8,true);
  const yarn = metal('Sun bleached rope lay',0xd5a65e,.01,.76,true);
  const tracer = metal('Twisted hemp fibres',0x89552e,.01,.85,true);
  rubber.shadowSide=THREE.FrontSide;
  const edge = metal('Unbleached cotton selvage',0xe7ca93,.01,.8,true);
  const shadow = metal('Compressed canvas edge',0x632f23,.02,.8,true);

  // Build a smooth strip in two parameters. The open sheet has a real
  // continuous spiral at both ends, including the thin reinforcing ply.
  function panel(m, length, width, vertex) {
    const positions=[], faces=[];
    for (let i=0;i<=length;++i) for(let j=0;j<=width;++j) {
      positions.push(...vertex(i,j));
      if(i<length&&j<width) {
        const k=i*(width+1)+j;
        faces.push(k,k+width+1,k+1,k+1,k+width+1,k+width+2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(faces);
    g.computeVertexNormals();
    add(g,m);
  }
  const count=380, turns=10, start=.041, pitch=.020, half=.00945;
  const end=1.186, outer=start+pitch*turns+half, lashing=.336;
  function polar(a,x,r) {
    const pinch=(Math.abs(x)-lashing)/.052;
    r-=.005*Math.exp(-pinch*pinch);
    let y=.269-r*Math.cos(a);
    if(y<.045) y=.045+(y-.045)*.30;
    return [x,y,r*Math.sin(a)];
  }
  function sheet(i,x,offset) {
    const angle=end+TAU*turns*(i/count-1);
    const radial=start+pitch*turns*i/count+offset;
    const stagger=.008*Math.sin((angle-end)*.147)+.0017*Math.sin(3*angle);
    return polar(angle,x+stagger,radial);
  }
  const xs=[-.561,-.49,-.41,-.38,-.353,-.336,-.32,-.29,-.26,0,
    .26,.29,.32,.336,.353,.38,.41,.49,.561];
  for(const s of [-1,1]) {
    const m=s>0?rubber:gum;
    panel(m,count-48,1,(i,j)=>sheet(i,j===0?-.561:.561,s*half));
    panel(m,48,xs.length-1,(i,j)=>sheet(count-48+i,xs[j],s*half));
    const bevel=[[-half,.561],[-.0063,.565],[-.0009,.565],[.0009,.565],[.0063,.565],[half,.561]];
    const finish=[gum,section,scrim,section,highlight];
    for(let k=0;k<5;k++) {
      panel(finish[k],count,1,(i,j)=>{
        const [offset,x]=bevel[k+j];
        return sheet(i,x*s,offset);
      });
    }
  }
  for(const i of [0,count]) {
    panel(section,xs.length-1,1,(u,j)=>sheet(i,xs[u],j===0?-half:half));
    panel(scrim,xs.length-1,1,(u,j)=>sheet(i+(i===0?-.007:.007),xs[u],j===0?-.001:.001));
    for(const side of [-1,1]) {
      const w=[.561,.565,.565,.561], offsets=[-half,-.0063,.0063,half];
      panel(section,1,1,(u,j)=>sheet(i,side*w[j===0?u:3-u],offsets[j===0?u:3-u]));
    }
  }

  // Each protective cloth wraps the free edge and bridges the small
  // step in the spiral. The cord compresses the rubber beneath the ties.
  function envelope(a) {
    const u=((a-end)%TAU+TAU)%TAU;
    return outer - pitch*(1-u/TAU)*Math.min(1,u/.39);
  }
  function band(s,a,x,extra) {
    const center=s*lashing+.003*Math.sin(a*2+s);
    return polar(a,center+x,envelope(a)+extra);
  }
  function rope(m,points,r,n) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new THREE.TubeGeometry(curve,n,r,7,false),m);
  }
  for(const s of [-1,1]) {
    const seam=2.2+.115*s;
    const widths=[-.058,-.052,-.046,.046,.052,.058];
    const finishes=[canvas,edge,canvas,edge,canvas];
    for(let i=0;i<5;i++) panel(finishes[i],60,1,(k,j)=>{
      const a=end+TAU*k/60;
      return band(s,a,widths[i+j],.004);
    });
    for(const side of [-1,1]) {
      panel(shadow,60,1,(k,j)=>band(s,end+TAU*k/60,side*.058,j===0?.004:-.0007));
      // Two turns of heavy three-strand line. The three scallops in the
      // cross-section advance with distance to model a twisted lay.
      panel(side===1?cord:yarn,120,9,(i,j)=>{
        const a=end+TAU*i/120, b=TAU*j/9;
        const twist=.0107+.00155*Math.cos(3*b-TAU*i/4);
        const x=side*(.013+.002*Math.cos(3*a))+.004*Math.sin(a)+twist*Math.cos(b);
        return band(s,a,x,.014+twist*Math.sin(b));
      });
      const line=Array.from({length:120},(_,i)=>{
        const a=end+TAU*i/120, b=TAU*i/12;
        const x=side*(.013+.002*Math.cos(3*a))+.004*Math.sin(a)+.012*Math.cos(b);
        return V(...band(s,a,x,.014+.012*Math.sin(b)));
      });
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line,true),84,.0016,5,true),tracer);
    }
    // Crossed turns of the reef knot, followed by two tucked tails.
    function knot(x,d,h) { return band(s,seam+d/.258,s*x,h); }
    const first=[[-.014,-.065,.014],[-.009,-.036,.034],[.019,-.021,.037],
      [.036,0,.029],[.028,.027,.039],[.008,.031,.043],[-.016,.012,.051],
      [-.045,-.026,.032],[-.095,-.041,.016],[-.129,-.066,.009]];
    const second=[[.014,.064,.014],[.012,.047,.024],[-.015,.032,.029],
      [-.034,.014,.034],[-.029,-.012,.051],[-.009,-.026,.064],[.027,-.011,.055],
      [.059,.013,.031],[.091,.027,.013],[.123,.022,.011]];
    for (const [tail,m] of [[first,cord],[second,yarn]]) {
      rope(m,tail.map(t=>knot(...t)),.0118,31);
      const sign=tail===first?-1:1;
      const [x,d,h]=tail[tail.length-1];
      const q=knot(x,d,h), r=knot(x+.009*sign,d,h);
      rod(m,q,r,.012,9,.01);
      for(let i=-1;i<=1;i++) {
        const dr=.006*i;
        const tip=knot(x+sign*(.024+.006*i),d+dr*1.5,h+.002*i);
        rod(i===0?cord:yarn,knot(x+.006*sign,d+dr,h),tip,.0044,6,.0028);
      }
    }
  }
  const bundle = finish('Hemp bound roll of industrial rubber sheet');
  const floor = new THREE.Box3().setFromObject(bundle).min.y;
  for (const piece of bundle.children) piece.geometry.translate(0,-floor,0);
  return bundle;
}
