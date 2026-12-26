import * as THREE from 'three';

export const view = [0.48, 0.27, 1];

// Starbells. All measurements are in metres, with the wood grain running along X.
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const { sin, cos, PI } = Math;
const turn = PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = x => Math.min(1, Math.max(0, x));
const color = x => new THREE.Color(x);
const blend = (a, b, u) => color(a).lerp(color(b), clamp(u));
const basis = (point, up, hint = v(1, 0, 0)) => {
  const z = hint.clone().cross(up).normalize();
  const x = up.clone().cross(z).normalize();
  return (a, b, c) => point.clone().addScaledVector(x, a).addScaledVector(up, b).addScaledVector(z, c);
};
function sequence(n) {
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

// The profile's arc length is also the vertical texture parameter. This keeps
// the spots circular through the transition from a flat crown to a rolled lip.
const dome = [[.001,.748],[.09,.741],[.17,.72],[.25,.691],[.33,.649],
  [.415,.59],[.50,.517],[.575,.445],[.65,.37],[.72,.301],[.79,.239],
  [.855,.19],[.916,.149],[.958,.12],[.99,.085],[1,.053],[.998,.03],
  [.989,.008],[.969,-.011],[.946,-.017]];
let arc = 0;
for (let i = 0; i < dome.length; i++) {
  const p = dome[i], q = dome[i-1];
  if (i) arc += Math.hypot(p[0]-q[0], p[1]-q[1]);
  p.push(arc);
}
for (const p of dome) p[2] /= arc;

function starPaint(variant) {
  const rng = sequence(6116 + variant * 412);
  const width = 1536, height = 384;
  const spots = [];
  // Uneven bands with bright, four-pointed stars among the smaller milk drops.
  const bands = [[.155, 3], [.326, 6], [.52, 9], [.696, 11], [.816, 13]];
  const phase = [0.3, 0.5, 0.15, 0.7, 0.53];
  bands.forEach(([t, count], band) => {
    for (let j=0; j<count; j++) {
      const a = 0.5 + (j + phase[band] + .36*(rng()-.5))/count;
      const u = a - Math.floor(a);
      const at = t + (rng()-.5) * (band===4 ? .055 : .098);
      const big = (j===0 && band===2) || (j===count-2 && band===3) || (j===4 && band===2);
      const radius = big ? .115 : [.074, .089, .079, .071, .035][band] * (.49 + .69*rng());
      spots.push([u, at, radius, big, rng()]);
      if (!big && rng()<.42 && band>0 && band<4) {
        spots.push([u+.037, at-.033, radius*.37, false, rng()]);
      }
    }
  });
  function layer(glow) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext('2d');
    c.scale(width, height);
    const base = c.createLinearGradient(0, 0, 0, 1);
    const stops = glow ? [[0,'#0b1042'],[.33,'#050c32'],[.58,'#070629'],[.77,'#000b3d'],
      [.867,'#013881'],[.92,'#11a6e1'],[.966,'#9efffa'],[1,'#209ac5']] :
      [[0,'#5353d9'],[.14,'#3831ad'],[.32,'#142092'],[.51,'#100e66'],[.645,'#131874'],
      [.77,'#0837a5'],[.859,'#0a61bc'],[.918,'#16b8e2'],[.957,'#81fff6'],[1,'#219bc8']];
    for (const [s, value] of stops) base.addColorStop(s, value);
    c.fillStyle = base;
    c.fillRect(0,0,1,1);
    if (!glow) {
      for (let i=0; i<268; i++) {
        const u = rng(), lo = rng()*.72, hi = .70+.24*rng();
        const skew = .01*(rng()-.5), w = .0015 + .013*rng();
        c.beginPath();
        c.moveTo(u, lo);
        c.bezierCurveTo(u+w+skew, lo+.19, u+w, hi-.08, u, hi);
        c.quadraticCurveTo(u+skew, (lo+hi)*.5, u, lo);
        c.fillStyle = i%2 ? 'rgba(85,202,255,.048)' : 'rgba(38,10,115,.075)';
        c.fill();
      }
    }
    for (const [u,t,r,star,variation] of spots) {
      const k = dome.findIndex(p=>p[2]>=t);
      const [r1,,s1] = dome[k-1], [r2,,s2] = dome[k];
      const rad = mix(r1,r2,(t-s1)/(s2-s1));
      for (const offset of [-1, 0, 1]) {
        if (u+offset<-.15 || u+offset>1.15) continue;
        c.save();
        c.translate(u+offset, t);
        c.scale(r/(turn*rad), r/arc);
        c.rotate((variation-.5)*.35);
        if (star) c.scale(.96,1.19);
        const gradient = c.createRadialGradient(0,0,.1,0,0,2.32);
        gradient.addColorStop(0,'rgba(77,255,251,.92)');
        gradient.addColorStop(.36,glow?'rgba(0,170,255,.75)':'rgba(26,212,255,.79)');
        gradient.addColorStop(.53,'rgba(0,156,255,.32)');
        gradient.addColorStop(1,'rgba(0,123,255,0)');
        c.fillStyle = gradient;
        c.fillRect(-2.56,-2.56,5.12,5.12);
        c.beginPath();
        if (star) {
          c.moveTo(0,-1.27);
          for (let s=0;s<4;s++) {
            c.quadraticCurveTo(.135,-.135,1.27,0);
            c.rotate(PI/2);
          }
        } else {
          c.moveTo(1,0);
          c.bezierCurveTo(.98,.68,.59,.94,-.04,.93);
          c.bezierCurveTo(-.75,.92,-1,.47,-1,-.08);
          c.bezierCurveTo(-.99,-.64,-.51,-.99,.12,-1);
          c.bezierCurveTo(.66,-.99,1.02,-.57,1,0);
        }
        c.closePath();
        const pearl = c.createLinearGradient(0,-1,0,1);
        pearl.addColorStop(0, '#fffde5');
        pearl.addColorStop(.54, glow ? '#befff6' : '#dcfff8');
        pearl.addColorStop(1, glow ? '#58fdf8' : '#60eef8');
        c.fillStyle = pearl;
        c.fill();
        c.restore();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.name = 'Starbell ' + (glow ? 'luciferin' : 'pigment') + ' ' + variant;
    return tex;
  }
  return {map:layer(false), emissiveMap:layer(true)};
}

export function createProp() {
  const prop = new THREE.Group();
  prop.name = 'Starbell colony';
  const rng = sequence(11901);
  const batches = [];
  function material(name, roughness=.65, options={}) {
    const m = new THREE.MeshStandardMaterial({name, roughness, vertexColors:true, ...options});
    const batch = {m, pos:[], col:[], uv:[], idx:[], seams:[]};
    batches.push(batch);
    return batch;
  }
  // Accumulate small surfaces by finish. Keep UV seams split but weld normals.
  function patch(b, n, m, sample, flip=false, closed=true) {
    const start = b.pos.length/3;
    for (let j=0;j<=m;j++) {
      for (let i=0;i<=n;i++) {
        const [p,c,uv] = sample(i/n, j/m, i, j);
        b.pos.push(p.x,p.y,p.z);
        b.col.push(c.r,c.g,c.b);
        if (uv) b.uv.push(...uv);
        else b.uv.push(i/n, j/m);
        if (!j || !i) continue;
        const d = start + (n+1)*j+i, a=d-n-2;
        if (flip) b.idx.push(a,a+1,d, a,d,d-1);
        else b.idx.push(a,d-1,d, a,d,a+1);
      }
      if (closed) b.seams.push([start+j*(n+1),start+j*(n+1)+n]);
    }
  }
  function finish() {
    for (const {m,pos,col,uv,idx,seams} of batches) {
      if (!idx.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const nn = g.getAttribute('normal');
      for (const [a,b] of seams) {
        const average = v().fromBufferAttribute(nn,a).add(v().fromBufferAttribute(nn,b)).normalize();
        nn.setXYZ(a,average.x,average.y,average.z);
        nn.setXYZ(b,average.x,average.y,average.z);
      }
      const mesh = new THREE.Mesh(g,m);
      mesh.name = m.name;
      prop.add(mesh);
    }
  }
  const caps = [0,1,2].map(i=>material(['Cobalt starbell','Twilight starbell','Young starbell'][i],
    .47, {...starPaint(i), emissive:0xffffff, emissiveIntensity:.91}));
  const gills = material('Luminous aqua and lilac gills',.61,{emissive:0x073262,emissiveIntensity:.96});
  const ivory = material('Silken ivory stems',.6);
  const frill = material('Pleated gold and pearl veils',.56,{side:THREE.DoubleSide});
  function mushroom(points, tilt, radius, height, seed, type, foot) {
    const p = points.map(a=>v(...a));
    const axis = v(...tilt).normalize(), center = p[p.length-1];
    const at = basis(center, axis);
    const detail = type===2 ? 32 : 64;
    function capPoint(a, r, h) {
      const wave = sin(3*a+seed)*.033+sin(5*a-seed)*.019+sin(8*a-.71*seed)*.012;
      const s = r*(1+.029*sin(3*a+.5*seed)+.012*sin(7*a-seed)+.036*sin(2*a+seed));
      return at(radius*(sin(a)*s-.079*(1-r)*sin(seed)),
        radius*(h*height + wave*r*r + .027*sin(2*a+seed)*r),
        radius*(cos(a)*s*.956 + .048*(1-r)*cos(seed)));
    }
    patch(caps[type], detail, dome.length-1, (u,t,i,j)=>{
      const [r,h,s] = dome[j];
      const a = (u-.5)*turn;
      const light = .956+.044*sin(7*a+seed)*r+.04*sin(13*a-seed)*r;
      return [capPoint(a,r,h),color(0xffffff).multiplyScalar(light),[u,1-s]];
    });
    // Incised radial gills alternate between full-length blades and short forks.
    const underside = [[.095,-.219],[.18,-.219],[.285,-.196],[.42,-.162],
      [.61,-.109],[.776,-.061],[.897,-.023],[.946,-.017]];
    const ribs = type===2 ? 16 : 32;
    patch(gills,ribs*6,underside.length-1,(u,t,i,j)=>{
      const [r,y] = underside[j];
      const a = (u-.5)*turn;
      const ridge = [1,.13,0,.71,0,.13][i%6] * (i%6===3 ? clamp((r-.22)*2.7) : 1);
      const fade = Math.pow(sin(t*PI),.51);
      const base = blend(0x3b2788,0x168cc1,r);
      const col = blend(base,0xb5ffeb, ridge*fade+.34*r);
      return [capPoint(a,r,y-.052*ridge*fade),col];
    },true);

    const top = center.clone().addScaledVector(axis,-.103*radius*height);
    const curve = new THREE.CatmullRomCurve3(p.slice(0,-1).concat([top]));
    // The stem meets the gills inside their raised central collar.
    const taper = [[0,1],[.10,1.13],[.22,1.04],[.34,.896],[.5,.735],
      [.65,.659],[.774,.666],[.838,.71],[.91,.83],[1,.865]];
    const stemRad = t => {
      const j = taper.findIndex(a=>a[0]>=t);
      if (j<=0) return taper[0][1]*foot;
      const [x,r] = taper[j-1], [y,s] = taper[j];
      return mix(r,s,(t-x)/(y-x))*foot;
    };
    const sections = [];
    // A gently bowed shaft, with the last control point just inside the cap.
    const sweep = type===2 ? 9 : 15;
    for (let j=0;j<=sweep;j++) {
      const t=j/sweep;
      sections.push(basis(curve.getPointAt(t),curve.getTangentAt(t)));
    }
    patch(ivory,type===2?18:36,sweep,(u,t,i,j)=>{
      const a = turn*u, rib = sin(a*9+t*3+seed)*.5 + sin(13*a-3*t)*.34 + sin(a*5+t*5)*.16;
      const r=stemRad(t)*(1+.024*rib+.039*sin(3*a+seed+t*4));
      const body = blend(0x95423a,0xefa866,t*2.15);
      body.lerp(color(0xf2d99f), clamp((t-.28)*2));
      body.lerp(color(0x46a5c2), clamp((t-.6)*3.34));
      body.multiplyScalar(.886 + .157*rib + .039*sin(4*a+seed));
      return [sections[j](sin(a)*r,0,cos(a)*r),body];
    },true);
    if (type!==2) {
      const t=.713, frame=basis(curve.getPointAt(t),curve.getTangentAt(t));
      const skirt=[[.72,-.3,0x8c5648],[1.14,-.49,0xaa542b],[1.32,-.46,0xdc7327],
        [1.316,-.375,0xffb539],[1.18,-.276,0xfbd276],[.829,.081,0xe5dfb3],[.63,.356,0x51a7bf]];
      patch(frill, 60, skirt.length-1, (u,t,i,j)=>{
        const a=turn*u, [r,h,c]=skirt[j], wave=cos(10*a+seed)*.78+.22*sin(5*a);
        const s=foot*r*(1+.10*wave*(1-.7*t));
        return [frame(s*sin(a),foot*(h+.118*wave+.098*sin(3*a+seed)),s*cos(a)),
          color(c).multiplyScalar(.755+.208*wave)];
      }, true);
    }
  }

  // The large cap presents the stars, the left one the gills. The young
  // fruiting bodies are still bell-shaped and grow out toward the viewer.
  mushroom([[-.02,.159,-.013],[.013,.271,-.028],[-.025,.397,-.038],[-.002,.532,-.049]],
    [.122,.945,-.303],.188,1.04,2.06,0,.046);
  mushroom([[-.144,.162,.019],[-.14,.24,.035],[-.163,.308,.041],[-.198,.367,.04]],
    [-.41,.84,-.33],.123,.956,4.31,1,.031);
  mushroom([[.134,.142,.006],[.122,.237,.022],[.16,.31,.043],[.203,.354,.048]],
    [.432,.89,.17],.104,1.16,1.32,1,.033);
  mushroom([[.062,.127,.074],[.052,.195,.096],[.059,.277,.111]],
    [.122,.985,-.053],.053,1.5,4.8,2,.0172);
  mushroom([[.091,.124,.072],[.103,.185,.093],[.126,.231,.109]],
    [.46,.832,.31],.032,1.54,5.4,2,.012);

  const bark = material('Chestnut bark and broken scales',.86);
  const grain = material('Honey heartwood and amber sap rings',.76);
  const grainMarks = material('Dark checks and bark etching',.89,{side:THREE.DoubleSide});
  const underBark = material('Inner bark',.91);
  // Work in cylindrical coordinates on an uneven spine. The break line is
  // shared by the dark inner cylinder, heartwood end cuts and individual scales.
  const cut = (end,a)=>end ? .325-.017*cos(a)+.003*sin(3*a+.7)+.002*sin(5*a)+.001*sin(11*a-2)
    : -.325-.014*cos(a)+.005*sin(3*a)+.004*sin(7*a-.5)+.0015*sin(12*a);
  function axisAt(t) {
    return v(mix(-.325,.325,t),.117+.006*cos(turn*t)+.004*sin(2*turn*t),
      -.01*sin(turn*t));
  }
  function wood(t,a,dh=0) {
    const c = axisAt(t);
    const r = .092*(1+.055*cos(2*a-1)+.039*sin(4*a+t)+.027*sin(7*a-t)+.033*cos(t*turn))+dh;
    c.x = mix(cut(0,a),cut(1,a),t);
    c.y += r*sin(a);
    c.z += r*cos(a);
    return c;
  }
  patch(underBark,84,14,(u,t)=>[wood(t,u*turn),color(0x48212c)]);
  const rings = [[.0001,0x7c3826],[.067,0x9e5031],[.096,0xd68142],[.136,0xe09655],
    [.177,0xbd6032],[.19,0x8e422d],[.215,0xd98241],[.306,0xe5a958],[.327,0xa75b34],
    [.347,0xbb6c3a],[.366,0xeca257],[.476,0xe79e56],[.502,0xac5c36],[.519,0xaa5132],
    [.542,0xf2ac62],[.65,0xe49b56],[.674,0xc96938],[.692,0x994127],[.724,0xedaa56],
    [.807,0xeaa458],[.832,0xab5b2e],[.85,0xde8746],[.869,0xf5bd70],[.931,0xffcb86],
    [.964,0xe68a43],[.991,0x995233],[1,0x672f28]];
  for (const end of [0,1]) {
    const mid = axisAt(end).add(v(0,end?.009:-.014,end?.006:.003));
    function endPoint(a,r,raise=0) {
      const q = r+(.027*sin(4*a+7*r)+.018*sin(2*a-6*r)+.009*sin(8*a+4*r))*sin(PI*r);
      const p = mid.clone().lerp(wood(end,a),q);
      p.x += (end?1:-1)*raise;
      return p;
    }
    patch(grain,84,rings.length-1,(u,t,i,j)=>{
      const [r,c] = rings[j], a=turn*u;
      return [endPoint(a,r),color(c).multiplyScalar(.97+.051*sin(6*a+3*r)+.036*sin(13*a-r))];
    },!!end);
    for (let j=0;j<8;j++) {
      const a = (j+.28*rng())*turn/8;
      const start = j%3===0 ? .21+.24*rng() : .58+.29*rng();
      const w = .012+.021*rng();
      const line = t=> a+.05*sin(9*t+j)+.13*(1-t);
      patch(grainMarks,1,7,(u,t)=>{
        const r=mix(start,.998,t);
        const angle=line(t)+(u-.5)*w*(.03+1.8*t);
        return [endPoint(angle,r,.00115),color(0x71302a)];
      },false,false);
    }
  }

  const lanes=14;
  const laneWidths=Array.from({length:lanes},()=>rng()-.5);
  function furrow(i,t) {
    const a = turn*i/lanes;
    return a + .095*laneWidths[i%lanes] + .132*sin(a*2+5*t)+.066*sin(12*t+a*3)
      + .035*sin(27*t-2*a)+.069*cos(t*7);
  }
  const ridges = [[0,-.002,.37],[.033,.008,.47],[.119,.016,.725],[.228,.021,1.01],
    [.47,.022,1.075],[.644,.02,.907],[.813,.021,1.05],[.946,.014,.73],[.995,.007,.4],[1,-.002,.34]];
  const palette=[0x753337,0x864029,0x944431,0x773532,0x773132,0xa4552f,0x713039];
  for (let i=0;i<lanes;i++) {
    const base = rng()*turn;
    const cuts = i%3===0 ? [0,.21+.13*rng(),.61+.25*rng(),1]
      : i%3===1 ? [0,.34+.39*rng(),1] : [0,1];
    const crack=(k,u)=>k===0?-.002*(.52+.48*sin(u*5+base)):
      k===cuts.length-1 ? 1+.001*(1+sin(u*3.2+base)) :
      cuts[k]+.041*sin(u*3+base+k)+.021*cos(u*6-k)+.004*sin(14*u);
    for (let k=0;k<cuts.length-1;k++) {
      const tint=palette[Math.floor(rng()*palette.length)];
      const tone=.84+.22*rng(), thick=.87+.35*rng();
      const len=cuts[k+1]-cuts[k];
      const steps=Math.ceil(16*len)+4;
      const coords=(u,t,depth)=>{
        const q=mix(crack(k,u)+.001,crack(k+1,u)-.001,t);
        const a=mix(furrow(i,q),furrow(i+1,q),u);
        const d=thick*depth*(1+.123*sin(17*q+base+2*u)+.08*sin(7*q-u*4+2*base));
        return wood(q,a,d);
      };
      patch(bark,ridges.length-1,steps,(s,t,p,j)=>{
        const [u,h,value]=ridges[p];
        let q=(j-2)/(steps-4);
        q=.024/len+q*(1-.048/len);
        if (j===0||j===steps) q=t;
        if (j===1||j===steps-1) q=j===1?.006/len:1-.006/len;
        const lip=j===0||j===steps;
        const bevel=j===1||j===steps-1;
        const shade=.98+.091*cos(14*q+base)+.047*sin(29*q+base*1.5);
        const c=color(tint).multiplyScalar(tone*value*shade);
        if (bevel) c.lerp(color(0xf89753),.235);
        if (lip) c.lerp(color(0x4b2423),.74);
        return [coords(u,q, lip?-.003:bevel?h*.754:h),c];
      },false,false);
      // Tapered scuffs nest on the convex flanks of the raised bark.
      for (let h=0;h<3;h++) {
        const a=.155+rng()*.374,b=a+.145+.17*rng(),mid=.28+h*.192;
        const w=.016+rng()*.035;
        const ink=h===2 ? 0xcc7141 : 0x602f2a;
        patch(grainMarks,1,8,(s,t)=>{
          const u=mid+.047*sin(t*5+base)+(s-.5)*w*(.05+sin(PI*t));
          const p=ridges.findIndex(r=>r[0]>=u);
          const [x,dh]=ridges[p-1], [y,eh]=ridges[p];
          return [coords(u,mix(a,b,t),mix(dh,eh,(u-x)/(y-x))+.00054),color(ink)];
        },false,false);
      }
    }
  }

  // Branch scars have swollen, fluted collars surrounding a small broken cut.
  function knot(origin, direction, radius) {
    const frame = basis(origin,direction.normalize());
    const spec=[[1.22,-.24,0x5b2c2d],[1.09,.22,0x783832],[.935,.47,0xad5d39],
      [.788,.565,0x79342a],[.715,.525,0x612f2a],[.664,.744,0xae5636],[.62,.862,0xc77442],
      [.526,.908,0xf2a454],[.464,.848,0x9b462f],[.4,.833,0xe18f46],[.21,.783,0xc96b39],
      [.14,.79,0x893729],[.0001,.79,0x723627]];
    patch(bark,36,spec.length-1,(u,t,i,j)=>{
      const [r,h,c] = spec[j], a=u*turn;
      const fluting = .51*sin(6*a+1)+.29*cos(4*a)+.2*sin(11*a);
      const d = radius*r*(1+.119*fluting);
      return [frame(d*sin(a),radius*(h+r*.13*sin(3*a)),d*cos(a)*.93),
        color(c).multiplyScalar(.93+.16*fluting)];
    },true);
  }
  knot(v(-.184,.117,.103),v(.29,.117,1),.043);
  knot(v(.128,.099,-.095),v(-.27,.25,-1),.052);

  const moss = material('Velvet moss cushions',.92);
  const foliage = material('Jade and citron leaf blades',.6,{side:THREE.DoubleSide});
  const shoots = material('Curled fern stems',.72);
  function cushion(x,a,width,size) {
    const t=(x+.325)/.65;
    const base=wood(t,a,.014);
    const frame=basis(base,v(0,sin(a),cos(a)));
    const blobs=[[0,0,0,width,.037*size,.054*size]];
    for (let j=0;j<5;j++) {
      const angle=j*turn/5+1.36*a;
      const s=(.019+.012*rng())*size;
      blobs.push([width*.78*cos(angle),.005*size,size*.039*sin(angle),s*1.19,s*.925,s]);
    }
    for (const [bx,by,bz,w,h,d] of blobs) {
      const seed=turn*rng();
      const top=blend(0x24813b,0x92c12b,rng()*.94);
      patch(moss,bx===0?20:12,7,(u,p)=>{
        const b=turn*u, k=(p-.5)*(PI-.0001);
        const s=cos(k)*(1+.092*sin(4*b+seed)+.071*cos(7*b-.71*seed));
        const lobe=.081*sin(5*b+seed+3*k)*s;
        const c=blend(0x0c342f,0x206b39,p*1.43);
        c.lerp(top,clamp(2.23*(p-.53)+lobe));
        return [frame(bx+w*s*sin(b),by+h*(sin(k)+lobe),bz+d*s*cos(b)),c];
      },true);
    }
  }
  for (const tuft of [[-.255,1.48,.063,.82],[-.165,1.13,.061,.81],[-.084,1.76,.069,1.11],
    [-.042,.733,.059,.94],[-.021,.205,.031,.7],[.072,1.71,.064,.99],[.154,1.14,.068,.93],
    [.214,.556,.06,.82],[.276,1.493,.042,.711],[.021,2.4,.046,.93],[-.226,2.58,.061,.68],
    [.218,2.18,.049,.87],[.078,.385,.051,.66]]) cushion(...tuft);

  const leafPalette = [[0x105353,0x38b771,0xc2e969],[0x23483b,0x93c532,0xffdf56],
    [0x86381f,0xf49721,0xffe473],[0x163e41,0x218f71,0x74e799]];
  function leaf(origin, vector, normal, width, bow, type=0) {
    const [dark,mid,tip] = leafPalette[type];
    const across = vector.clone().cross(normal).normalize();
    const face = across.clone().cross(vector).normalize();
    const curve = rng()-.5;
    const ribs = [-1,-.11,0,.11,1];
    patch(foliage,4,6,(u,t,i)=>{
      const flare = (.008+Math.pow(sin(PI*Math.pow(t,.865)),.8));
      const w=width*flare;
      const p = origin.clone().addScaledVector(vector,t)
        .addScaledVector(face,bow*sin(PI*t)+w*(.267*Math.abs(ribs[i])+(i===2?.16:0)))
        .addScaledVector(across,w*(ribs[i]+curve*.43));
      const c=blend(dark,mid,t*1.93);
      c.lerp(color(tip),clamp((t-.484)*1.68));
      if (i===2) c.lerp(color(tip),.58);
      if (i===3) c.multiplyScalar(.76);
      return [p,c];
    },false,false);
  }
  function spray(origin, direction, length, type) {
    for (let j=0;j<5;j++) {
      const theta= -.92+j*.455+.13*rng();
      const len=length*(.5+.41*cos(theta)+.19*rng());
      const n=v(sin(theta),cos(theta),.24+.68*rng()).normalize();
      n.applyAxisAngle(v(0,0,1),-direction);
      leaf(origin,n.multiplyScalar(len),v(.19,.46,1),len*(.15+.05*rng()),.14*len,j%2?type:0);
    }
  }
  spray(v(-.254,.206,.029),-.66,.095,1);
  spray(v(-.089,.211,.05),-.206,.082,3);
  spray(v(-.064,.142,.108),-1.43,.068,1);
  spray(v(.195,.186,.06),1.08,.09,1);
  spray(v(.245,.219,-.035),.73,.084,3);
  spray(v(.036,.172,-.086),-.7,.085,1);
  spray(v(-.206,.181,-.073),-.52,.074,3);
  function fern(start,control,end,width,leafCount,type) {
    const curve=new THREE.QuadraticBezierCurve3(start,control,end);
    patch(shoots,7,15,(u,t)=>{
      const axis = curve.getTangent(t);
      const frame=basis(curve.getPoint(t),axis,v(0,0,1));
      const w=mix(.0032,.00055,t);
      return [frame(w*sin(turn*u),0,w*cos(turn*u)),blend(0x556821,0xc4d95a,t)];
    },true);
    for (let j=0;j<leafCount;j++) {
      for (const side of [-1,1]) {
        const t=.12+.78*(j+(side===1?.25:0))/leafCount;
        const base=curve.getPoint(t);
        const axis=curve.getTangent(t);
        const face=v(.24,.26,1);
        const normal=axis.clone().cross(face).normalize();
        const size=width*(.98+.24*sin(PI*t)-.54*t);
        const vector=normal.multiplyScalar(size*side).addScaledVector(axis,size*(.39+.48*t));
        leaf(base,vector,face,size*.25,size*.16,type);
      }
    }
    leaf(curve.getPoint(.86),curve.getTangent(1).multiplyScalar(.76*width),v(.24,.27,1),.17*width,.002,type);
  }
  fern(v(-.106,.204,-.033),v(-.042,.309,-.008),v(-.132,.412,.023),.045,7,0);
  fern(v(.223,.202,-.008),v(.272,.32,-.009),v(.32,.386,-.018),.04,6,1);
  fern(v(.181,.194,.086),v(.171,.124,.206),v(.133,.048,.125),.032,6,0);
  fern(v(-.292,.188,-.031),v(-.356,.215,-.051),v(-.377,.271,-.056),.032,5,1);

  // The moss sends up small sprays of amber spore capsules on wiry stalks.
  const amber = material('Honey-gold spore capsules',.41,{emissive:0x4a1600});
  function sporeSpray(base, size, sign) {
    const face=Math.sign(base.z);
    const pods=[[-.024,.029,.018,.0081],[.003,.043,.012,.0096],[.025,.021,.024,.0064]];
    for (const [x,y,z,r] of pods) {
      const tip = base.clone().add(v(sign*x,y,face*z).multiplyScalar(size));
      const middle = base.clone().add(v(.23*sign*x,y*.86,face*z*.93).multiplyScalar(size));
      const stalk = new THREE.QuadraticBezierCurve3(base,middle,tip);
      patch(shoots,7,6,(u,t)=>{
        const axis=stalk.getTangent(t);
        const at=basis(stalk.getPoint(t),axis,v(0,0,1));
        const w=mix(.0021,.0012,t)*size;
        return [at(w*sin(u*turn),0,w*cos(u*turn)),blend(0x6c4626,0xeeaf34,t)];
      },true);
      const frame = basis(tip,stalk.getTangent(.78),v(0,0,1));
      const fruit = [[.02,-1.3,0x7b3325],[.6,-.94,0xb84913],[.9,-.49,0xe36f0f],
        [1,.11,0xf99517],[.88,.66,0xffbc23],[.49,1.07,0xffdf56],[.001,1.19,0xffeb8f]];
      patch(amber,12,fruit.length-1,(u,t,i,j)=>{
        const [s,h,c]=fruit[j], d=s*r*size*(1+.052*sin(6*turn*u));
        return [frame(d*sin(turn*u),r*h*size,d*cos(turn*u)),color(c)];
      },true);
    }
    for (let i=-2;i<=2;i++) {
      leaf(base,v(.014*i,.018-.004*Math.abs(i),face*(.036-.003*i*i)).multiplyScalar(size),
        v(.04,.87,face),.0068*size,.004*size,i%2===0?1:3);
    }
  }
  sporeSpray(v(-.038,.162,.12),1,1);
  sporeSpray(v(.231,.169,.132),.84,-1);
  sporeSpray(v(-.217,.179,-.109),.86,1);
  sporeSpray(v(.055,.178,-.087),1.14,-1);
  finish();
  return prop;
}
