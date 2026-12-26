import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [0.30, 0.19, 1];

// The three keepers of the storm. Dimensions are in metres, the front faces +Z.
export function createProp() {
  const totem = new THREE.Group();
  totem.name = 'Keepers of the storm';
  const { PI, sin, cos, abs, pow, hypot } = Math;
  const tau = 2 * PI;
  let state = 724671;
  const random = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const vec = (x,y) => new THREE.Vector2(x,y);
  const signed = (x,p) => Math.sign(x) * pow(abs(x),p);
  const sides = [-1,1];

  // Transparent stains and dry brush marks running along the grain of each piece.
  function woodgrain() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 768;
    const c = canvas.getContext('2d');
    c.fillStyle = '#f4f2f0';
    c.fillRect(0,0,768,768);
    const knots = [[97,170,16,41],[288,645,19,50],[414,421,14,31],[690,112,23,48]];
    function grain(x,y) {
      const w = tau*y/768;
      let offset = 6*sin(w*2 + x*.012) + 4*cos(3*w-x*.029) + 1.3*sin(6*w+x*.06);
      for (const [a,b,r,h] of knots) {
        const dx = x-a, dy = (y-b+1152)%768-384;
        const d = (dx*dx)/(r*r)+(dy*dy)/(h*h);
        if(d<10) offset += Math.sign(dx)*r*1.42*Math.exp(-d*.63);
      }
      return offset + x;
    }
    function stroke(x,y,len,width,color) {
      const n = Math.max(4, Math.ceil(len/8));
      c.beginPath();
      for (let i=0; i<=n; i++) {
        const t=y+len*i/n;
        c.lineTo(grain(x,t),t);
      }
      for (let i=n;i>=0;i--) {
        const t=y+len*i/n;
        c.lineTo(grain(x,t)+width*sin(PI*i/n)*(.88+.24*random()),t);
      }
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    for(let i=0;i<586;i++) {
      const x = random()*768, y=random()*768;
      const w = i<64 ? 14+random()*19 : .8+random()*3;
      const h = 27+random()*(i<64?560:206);
      const col = (i%3===0 ? 'rgba(255,255,255,' : 'rgba(64,35,30,') +
        (i%3===0?.56:.041+random()*.112)+')';
      stroke(x,y,h,w,col);
      if(y+h>768) stroke(x,y-768,h,w,col);
    }
    for (const [x,y,r,h] of knots) {
      for (let i=1;i<=4;i++) {
        c.beginPath();
        c.ellipse(x,y,r*i*.28,h*i*.28,-.04*i,0,tau);
        c.strokeStyle='rgba(54,24,14,.09)';
        c.lineWidth=1.9;
        c.stroke();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.name = 'Split cedar • brushed stain';
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
  const grain = woodgrain();
  const batches = new Map();
  function paint(name,color,roughness=.65,metalness=0,wood=true,light=0) {
    const m = new THREE.MeshStandardMaterial({ name,color, roughness,metalness,
      vertexColors:true, map:wood?grain:null, emissive: light?color:0, emissiveIntensity:light });
    batches.set(m,[]);
    return m;
  }
  const cedar = paint('Split red cedar',0x9b4826);
  const cut = paint('Cedar • honeyed end grain',0xd47536);
  const bark = paint('Deep walnut cuts',0x492432);
  const ink = paint('Night indigo paint',0x18213b);
  const blue = paint('Rain blue paint',0x21507a);
  const sea = paint('Deep malachite paint',0x09626a);
  const jade = paint('Kingfisher turquoise paint',0x0eb7ac);
  const foam = paint('Sea glass edge paint',0x71e0c7);
  const ruby = paint('Lacquered madder',0x952535,.48);
  const red = paint('Vermilion lacquer',0xeb4930,.48);
  const coral = paint('Apricot paint',0xff8a3f,.56);
  const sun = paint('Golden ochre paint',0xffb52c,.52);
  const cream = paint('Chalk and ochre',0xfbd590);
  const horn = paint('Polished ivory',0xffe7b3,.44,0,false);
  const bronze = paint('Aged hammered bronze',0xb45a26,.45,.47,false);
  const gold = paint('Burnished brass',0xffbc45,.35,.55,false);
  const cord = paint('Waxed rawhide',0x6a3525,.84,0,false);
  const shadow = paint('Obsidian',0x111429,.34,.08,false);
  const eye = paint('Lightning opal',0x4effec,.26,.08,false,.38);
  const amber = paint('Honey amber',0xffbe36,.32,0,false,.27);
  const glint = paint('Opal sparks',0xffffec,.24,0,false,.43);
  const plumage = paint('Teal feather vanes',0x15b2b2,.74,0,false);
  const crimson = paint('Scarlet feather vanes',0xf84225,.74,0,false);
  const chalk = paint('Ivory feather barbs',0xffe7bb,.76,0,false);

  function mesh(mat,g,s=1,angle=0,back=1) {
    const p=g.attributes.position, q=g.attributes.tone, a=cos(angle), b=sin(angle);
    const uv=[], colors=[];
    const tint = .965+.069*random();
    let low=Infinity, high=-Infinity;
    for(let i=0;i<p.count;i++) {
      const y=p.getY(i);
      low=Math.min(low,y); high=Math.max(high,y);
    }
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const f=(y-low)/(high-low+.044);
      const light=tint*(q?q.getX(i):1);
      colors.push(light*(.75+.40*f),light*(.76+.36*f),light*(.84+.25*f));
      uv.push((a*x-b*y+z*.28)*1.45+s*.19,(b*x+a*y+z*.19)*1.09);
      p.setXYZ(i,x*s,y,z*back);
    }
    if(s*back<0) {
      const idx=g.index.array;
      for(let i=0;i<idx.length;i+=3) { const k=idx[i]; idx[i]=idx[i+2]; idx[i+2]=k; }
    }
    if(g.attributes.normal) {
      const n=g.attributes.normal;
      for(let i=0;i<n.count;i++) n.setXYZ(i,n.getX(i)*s,n.getY(i),n.getZ(i)*back);
    } else g.computeVertexNormals();
    g.deleteAttribute('tone');
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
    batches.get(mat).push(g);
  }
  function build() {
    const p=[],i=[],shade=[];
    function vertex(x,y,z,t=1) {
      p.push(x,y,z); shade.push(t); return shade.length-1;
    }
    function quad(a,b,c,d) { i.push(a,b,c,a,c,d); }
    function end() {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('tone',new THREE.Float32BufferAttribute(shade,1));
      g.setIndex(i);
      return g;
    }
    return {vertex,quad,end,i};
  }
  function block(mat,x,y,z,rx,ry,rz,s=1,round=1,tilt=0,yaw=0,n=16,back=1) {
    const g = new THREE.SphereGeometry(1,n,Math.round(n*.625));
    const p=g.attributes.position, norm=g.attributes.normal;
    for(let i=0;i<p.count;i++) {
      const a=p.getX(i), b=p.getY(i), c=p.getZ(i);
      p.setXYZ(i,signed(a,round),signed(b,round),signed(c,round));
      norm.setXYZ(i,signed(a,2-round),signed(b,2-round),signed(c,2-round));
    }
    g.scale(rx,ry,rz);
    g.rotateZ(tilt); g.rotateY(yaw); g.translate(x,y,z);
    mesh(mat,g,s,-tilt,back);
  }
  function ring(mat,x,y,z,r,t,s=1,yaw=0,back=1,n=24) {
    const g=new THREE.TorusGeometry(r,t,7,n);
    g.rotateY(yaw); g.translate(x,y,z);
    mesh(mat,g,s,0,back);
  }
  function line(mat,points,r,s=1,back=1,segments=0) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    const g=new THREE.TubeGeometry(path,segments||Math.max(2,(points.length-1)*3),r,7,false);
    mesh(mat,g,s,0,back);
  }
  // Profile lathe for log ends, beak, tusks and bands. A row is height, radius,
  // front-to-back radius, depth offset, lateral offset and optional colour value.
  function lathe(mat,rows,n=18,s=1,power=1) {
    const m=build();
    for(const [j,row] of rows.entries()) {
      const [y,rx,rz=rx*.83,z=-.034,x=0,tone=1]=row;
      for(let i=0;i<n;i++) {
        const a=(i+.5)*tau/n, l=sin(a), d=cos(a);
        const k=m.vertex(x+rx*signed(l,power),y,z+rz*signed(d,power),tone);
        if(j) {
          const next=i===n-1?k+1-n:k+1;
          m.quad(k-n,next-n,next,k);
        }
      }
    }
    for (const j of [0,rows.length-1]) {
      const [y,rx,rz=rx*.83,z=-.034,x=0]=rows[j];
      const k=m.vertex(x,y,z);
      for(let i=0;i<n;i++) {
        const l=j*n+i, d=j*n+(i+1)%n;
        m.i.push(k,...(j?[l,d]:[d,l]));
      }
    }
    mesh(mat,m.end(),s);
  }
  // Shaped relief with a cut bevel, darker exposed sides, and a worn light rim.
  // Every outline has a closed rear face; bends follow the round of the trunk.
  function plate(mat,path,z,depth,b,s=1,bend=0,dir=0,back=1) {
    const points=[];
    for (const p of path) {
      if(p.length===2) { points.push(vec(...p)); continue; }
      const a=points.at(-1);
      const curve=p.length===4
        ? new THREE.QuadraticBezierCurve(a,vec(...p.slice(0,2)),vec(...p.slice(2)))
        : new THREE.CubicBezierCurve(a,vec(...p.slice(0,2)),vec(...p.slice(2,4)),vec(...p.slice(4)));
      points.push(...curve.getPoints(p.length===4?4:6).slice(1));
    }
    if(points.at(-1).distanceToSquared(points[0])<.000001) points.pop();
    if(THREE.ShapeUtils.isClockWise(points)) points.reverse();
    const n=points.length, m=build();
    const inset=points.map((p,i)=>{
      const u=p.clone().sub(points[(i+n-1)%n]).normalize();
      const w=points[(i+1)%n].clone().sub(p).normalize();
      const l=1+u.dot(w);
      return vec(-u.y-w.y,u.x+w.x).multiplyScalar(1/Math.max(.08,l)).clampLength(0,1.6);
    });
    const bevel=Math.min(b,depth*.47);
    const zAt=(x,d)=>z+d-bend*x*x;
    const layers=[
      [.74,-depth,.69],[0,-depth+bevel*.7,.73],[0,-bevel,.8],
      [.32,-bevel*.23,1.17],[1,0,1.03]
    ];
    const caps=[];
    for(const [j,[offset,d,tone]] of layers.entries()) {
      const row=points.map((p,i)=>p.clone().addScaledVector(inset[i],bevel*offset));
      caps.push(row);
      for(let i=0;i<n;i++) {
        const {x,y}=row[i];
        const k=m.vertex(x,y,zAt(x,d),tone);
        if(j) {
          const next=i===n-1?k+1-n:k+1;
          m.quad(k-n,next-n,next,k);
        }
      }
    }
    for (const j of [0,layers.length-1]) {
      const outline=caps[j];
      const tris=THREE.ShapeUtils.triangulateShape(outline,[]);
      const d=layers[j][1];
      for(const [a,b,c] of tris) {
        let ids=[a,b,c].map(i=>i+n*j);
        if(!j) ids.reverse();
        m.i.push(...ids);
      }
    }
    mesh(mat,m.end(),s,dir,back);
  }
  function diamond(mat,x,y,z,w,h,d,s=1,back=1) {
    plate(mat,[[x,y+h],[x+w,y],[x,y-h],[x-w,y]],z,d,.017,s,0,0,back);
  }
  function opal(x,y,z,w,h,s=1) {
    const vertices=[[0,h,0],[w,0,0],[0,-h,0],[-w,0,0],
      [-w*.12,h*.52,w*.36],[w*.43,0,w*.36],[-w*.12,-h*.52,w*.36],[-w*.55,0,w*.36]];
    const m=build();
    const facet=(a,b,c,d,tone)=>{
      const ids=[a,b,c,d].map(j=>{ const [u,v,f]=vertices[j]; return m.vertex(x+u,y+v,z+f,tone); });
      m.quad(...ids);
    };
    facet(0,4,5,1,1.54); facet(1,5,6,2,.67);
    facet(2,6,7,3,.398); facet(3,7,4,0,1.11);
    facet(4,7,6,5,1.03); facet(0,1,2,3,.55);
    mesh(eye,m.end(),s);
  }
  function inset(path,x,y,scale) {
    return path.map(row=>row.map((a,i)=>i%2? y+(a-y)*scale:x+(a-x)*scale));
  }

  // The split-cedar shaft and the carved ferrules separating the three masks.
  lathe(cedar,[[0,.504],[.042,.574],[.143,.572],[.21,.504],[.34,.485],
    [1,.458],[1.16,.443],[1.3,.494],[2.34,.508],[2.56,.485],
    [2.83,.559],[3.65,.538],[3.93,.39]],18,1,.9);
  function belt(y,r,width,mat) {
    lathe(mat,[[y-width*.5,r-.037],[y-width*.4,r],[y+width*.34,r],
      [y+width*.5,r-.028]],20);
  }
  belt(.085,.618,.138,bark);
  belt(.139,.617,.036,bronze);
  belt(.05,.622,.031,cut);
  belt(.201,.549,.093,sea);
  for (const [y,r] of [[1.164,.535],[2.525,.575]]) {
    belt(y,r,.185,ink);
    belt(y,r+.007,.101,jade);
    for(const s of sides) {
      belt(y+s*.071,r+.011,.043,bronze);
      belt(y+s*.059,r+.015,.016,gold);
    }
  }

  // Splayed, stepped pinions. All bands share the individual feather's sweep.
  const primaries = [
    [.55,3.33,2.39,4.181,.218,.14,jade],
    [.54,3.18,2.31,3.61,.223,.114,sea],
    [.55,3.09,2.15,3.13,.222,.091,jade],
    [.54,2.99,1.89,2.69,.215,.068,sea],
    [.52,2.96,1.51,2.339,.213,.020,jade],
    [.53,2.935,1.076,2.188,.172,.018,sea]
  ];
  for(const s of sides) {
    for(const [i,[x0,y0,x1,y1,width,curve,tone]] of primaries.entries()) {
      const dx=x1-x0, dy=y1-y0, len=hypot(dx,dy), dir=Math.atan2(dx,dy);
      function at(t,u) {
        const f=u*width-4*curve*t*(1-t);
        return [x0+dx*t-dy*f/len,y0+dy*t+dx*f/len];
      }
      const path=pts=>pts.map(row=>{
        const points=[];
        for(let n=0;n<row.length;n+=2) points.push(...at(row[n],row[n+1]));
        return points;
      });
      const z=-.137+i*.052;
      const outline=path([[0,.75],[.41,1.13,.91,.96,1,.54],[.97,-.18,.88,-.76,.746,-.96],
        [.33,-1.15,.01,-.58]]);
      plate(bark,outline,z,.143,.036,s,0,dir);
      const inner=path([[.15,.62],[.46,.92,.86,.77,.978,.47],[.899,-.42,.813,-.75,.69,-.77],
        [.43,-.87,.13,-.48]]);
      plate(tone,inner,z+.021,.035,.013,s,0,dir);
      plate(ink,path([[.22,.52],[.54,.54,.86,.39,.955,.327],
        [.72,-.03,.58,-.22,.23,-.44]]),z+.032,.022,.008,s,0,dir);
      plate(i%2===0?foam:jade,path([[.32,.37],[.62,.38,.888,.248],
        [.62,.096,.324,-.09]]),z+.04,.017,.006,s,0,dir);
      if(i>1) plate(cream,path([[.694,.754],[.755,.675],[.705,.071],[.78,-.69],
        [.71,-.758],[.624,.03]]),z+.047,.022,.008,s,0,dir);
      plate(i%2===0?sea:blue,inner,.161-z,.03,.012,s,0,dir,-1);
      plate(i%2===0?jade:cream,path([[.29,.40],[.73,.37,.95,.322],
        [.71,-.02,.637,-.49],[.627,.064],[.27,-.135]]),.175-z,.027,.011,s,0,dir,-1);
    }
    const arm=[[.362,3.434],[.597,3.65,1.075,3.62],[1.378,3.593,1.725,3.736],
      [1.605,3.477,1.511,3.371],[1.648,3.347],[1.517,3.136,1.39,3.063],
      [1.497,3.045],[1.286,2.85,1.178,2.832],[1.258,2.779],[.935,2.498,.441,2.64]];
    plate(bark,arm,.14,.466,.05,s,0,1.22);
    plate(ink,inset(arm,1.01,3.21,.937),.177,.069,.028,s,0,1.22);
    const redPlume=[[.45,3.145],[.601,3.512,.844,3.487],[1.132,3.613,1.62,3.65],
      [1.452,3.392,1.26,3.326],[1.49,3.313],[1.29,2.994,1.124,3.009],
      [1.284,2.954],[1.07,2.767,.938,2.808],[1.038,2.708],[.734,2.599,.465,2.78]];
    plate(red,redPlume,.208,.055,.022,s,0,1.32);
    const bolt=[[1.00,3.386],[1.864,3.784],[1.723,3.547],[2.187,3.625],
      [1.357,3.161],[1.511,3.459],[1.074,3.137]];
    plate(bark,bolt,.215,.435,.033,s,0,1.17);
    plate(sun,inset(bolt,1.526,3.474,.882),.248,.061,.019,s,0,1.17);
    const curl=[[.64,3.187],[.71,3.707,1.265,3.617,1.332,3.339],
      [1.412,3.032,1.106,2.93],[.93,2.828,.819,2.779],[.91,2.954,.895,2.966],
      [.711,2.99,.64,3.187]];
    plate(cream,curl,.248,.071,.021,s);
    block(ink,1.034,3.275,.248,.254,.242,.059,s,.87,.15);
    ring(gold,1.034,3.275,.29,.204,.018,s);
    block(sea,1.034,3.275,.302,.177,.167,.033,s,.8,.17);
    block(jade,1.034,3.275,.337,.131,.123,.035,s,.78,.21);
    diamond(ink,1.034,3.275,.38,.098,.103,.033,s);
    opal(1.034,3.275,.379,.058,.075,s);
    // Mortised spars and painted backing of the wing.
    plate(blue,inset(arm,1.01,3.21,.938),.352,.087,.034,s,0,1.22,-1);
    plate(red,redPlume,.368,.049,.02,s,0,1.31,-1);
    plate(bark,bolt,.366,.174,.021,s,0,1.17,-1);
    plate(cream,inset(bolt,1.526,3.474,.882),.39,.048,.018,s,0,1.17,-1);
    block(ink,1.038,3.247,.363,.233,.231,.055,s,.9,0,0,16,-1);
    ring(bronze,1.038,3.247,.416,.19,.022,s,0,-1);
    block(gold,1.038,3.247,.418,.105,.105,.042,s,.7,.785,0,10,-1);
  }
  // Thunder keeper. The crest is a fan of five separate carved blades.
  function crestBlade(path,cx,cy,z,s,mat,angle) {
    plate(bark,path,z,.222,.035,s,0,angle);
    const painted=inset(path,cx,cy,.874);
    plate(mat,painted,z+.023,.04,.017,s,0,angle);
    plate(mat,painted,.244-z,.039,.017,s,0,angle,-1);
    const spine=inset(path,cx,cy,.625).map(row=>row.map((a,i)=>i%2?a:cx+(a-cx)*.42));
    plate(sun,spine,z+.042,.032,.014,s,0,angle);
    plate(cream,spine,.263-z,.032,.014,s,0,angle,-1);
  }
  for(const s of sides) {
    crestBlade([[.265,3.46],[.304,3.943,.828,4.206],[.812,3.69,.674,3.542],[.55,3.4,.265,3.46]],
      .572,3.798,.104,s,jade,.545);
    crestBlade([[.051,3.61],[.02,4.035,.43,4.443],[.615,4.002,.384,3.617],[.268,3.499,.051,3.61]],
      .291,3.991,.18,s,red,.277);
  }
  crestBlade([[0,3.56],[-.24,3.883,-.216,4.283,0,4.604],
    [.216,4.283,.24,3.883,0,3.56]],0,4.115,.253,1,red,0);
  diamond(sun,0,4.197,.311,.12,.202,.04);
  diamond(cream,0,4.197,.327,.068,.126,.027);

  block(bark,0,3.228,.038,.668,.662,.414,1,.602,0,0,24);
  block(sea,0,3.268,.116,.642,.63,.366,1,.644,0,0,22);
  const head=[[0,3.986],[.393,3.907,.58,3.697],[.751,3.78],[.731,3.383,.62,3.111],
    [.672,3.009],[.322,2.683,0,2.616],[-.322,2.683,-.672,3.009],[-.62,3.111],
    [-.731,3.383,-.751,3.78],[-.58,3.697],[-.393,3.907,0,3.986]];
  plate(sea,head,.452,.35,.061);
  const whisk=[[.314,3.461],[.663,3.663,.8,3.922],[.875,3.626,.677,3.339],
    [.804,3.408],[.783,3.158,.61,3.016],[.741,3.024],
    [.615,2.816,.35,2.702],[.16,2.965]];
  const socket=[[.022,3.497],[.403,3.729,.715,3.613],[.645,3.138,.409,3.034],
    [.141,2.915,.066,3.217]];
  const brow=[[.009,3.458],[.26,3.735,.478,3.751],[.678,3.798,.79,3.953],
    [.787,3.592,.566,3.572],[.302,3.549,.137,3.376],[.076,3.367]];
  for(const s of sides) {
    plate(ink,whisk,.49,.238,.038,s,.22,.28);
    plate(jade,inset(whisk,.503,3.302,.89),.535,.075,.029,s,.22,.28);
    plate(foam,[[.393,3.525],[.66,3.545,.779,3.775],[.69,3.459,.504,3.417]],
      .553,.035,.011,s,.22,.58);
    plate(cream,[[.252,3.136],[.478,3.105,.715,3.296],[.639,3.067,.333,2.975]],
      .571,.047,.017,s,.24,.86);
    plate(red,[[.227,3.013],[.357,2.941,.63,2.979],[.466,2.803,.258,2.774]],
      .577,.05,.018,s,.24,.93);
    plate(ink,socket,.592,.147,.039,s,.235,.33);
    plate(cream,inset(socket,.342,3.34,.813),.617,.067,.023,s,.235,.32);
    block(ink,.318,3.339,.596,.184,.183,.057,s,.91,.19,.155,20);
    block(amber,.309,3.337,.632,.146,.148,.05,s,.98,.19,.155,18);
    block(shadow,.296,3.336,.665,.104,.111,.039,s,1,0,.16);
    block(glint,.271,3.381,.701,.028,.031,.012,s,1,0,0,10);
    plate(ruby,brow,.716,.152,.034,s,.229,.872);
    plate(red,inset(brow,.367,3.635,.93),.743,.066,.028,s,.229,.872);
    plate(coral,[[.095,3.509],[.265,3.723,.522,3.73],[.664,3.759,.739,3.847],
      [.702,3.697,.533,3.681],[.308,3.667,.095,3.509]],.765,.035,.012,s,.229,.872);
    plate(jade,[[.021,3.63],[.242,3.868,.499,3.809],[.358,3.752,.124,3.619]],
      .543,.115,.023,s,.15,.97);
  }
  diamond(ink,0,3.805,.632,.212,.27,.204);
  diamond(gold,0,3.806,.675,.18,.23,.082);
  diamond(sea,0,3.806,.703,.126,.171,.048);
  opal(0,3.805,.701,.095,.142);
  // Two-piece hooked beak and nostril insets.
  block(ink,0,2.999,.467,.326,.299,.214,1,.665);
  block(ruby,0,2.975,.565,.256,.226,.23,1,.735);
  block(coral,0,2.938,.628,.222,.149,.175,1,.882);
  lathe(sun,[
    [2.684,.012,.015,.88,0,.83],[2.742,.052,.064,.922,0,.91],
    [2.843,.097,.116,.926],[2.971,.149,.19,.886],[3.08,.211,.257,.795],
    [3.165,.249,.26,.747],[3.264,.233,.226,.702],
    [3.365,.177,.174,.669],[3.488,.056,.087,.676],[3.509,.018,.048,.66]
  ],18);
  for(const s of sides) {
    block(cut,.149,3.242,.882,.071,.032,.02,s,.86,-.44,.677,12);
    block(bark,.151,3.24,.89,.057,.021,.016,s,.86,-.44,.677,12);
  }

  // The red mountain cat. Crescent fangs sit in front of a recessed lower jaw.
  block(bark,0,1.842,.019,.57,.612,.412,1,.591,0,0,22);
  block(ruby,0,1.862,.082,.561,.571,.39,1,.59,0,0,20);
  block(red,0,1.954,.138,.493,.478,.372,1,.607,0,0,20);
  const ears=[[.236,2.197],[.352,2.426,.681,2.58],[.744,2.227,.528,2.018],
    [.333,2.03]];
  const mane=[[.263,2.192],[.525,2.296,.729,2.169],[.629,2.021],
    [.768,2.046],[.694,1.867,.578,1.789],[.686,1.794],[.523,1.49,.273,1.469]];
  const lid=[[.026,2.129],[.154,2.191,.305,2.265],[.452,2.349,.61,2.21],
    [.482,2.205,.382,2.135],[.222,1.98,.117,1.982]];
  for(const s of sides) {
    plate(bark,ears,.287,.354,.04,s,.103,.51);
    plate(red,inset(ears,.504,2.272,.856),.314,.068,.027,s,.103,.51);
    plate(ink,inset(ears,.506,2.273,.635),.335,.041,.017,s,.103,.51);
    plate(coral,inset(ears,.495,2.334,.369),.352,.032,.013,s,.103,.51);
    plate(ruby,mane,.424,.249,.051,s,.225,.32);
    plate(red,inset(mane,.455,1.885,.896),.45,.068,.023,s,.225,.32);
    plate(cream,[[.28,1.856],[.522,1.962,.683,1.966],[.523,1.786,.425,1.751],
      [.57,1.738],[.447,1.589,.302,1.578]],.488,.079,.021,s,.206,.99);
    plate(ink,[[.263,1.939],[.426,2.013,.625,2.064],[.523,1.901,.374,1.886]],
      .513,.101,.018,s,.205,.83);
    block(ink,.254,2.011,.489,.242,.172,.078,s,.742,.291,.19);
    block(eye,.26,1.999,.536,.174,.112,.05,s,.857,.36,.19);
    block(sea,.246,1.991,.575,.086,.092,.039,s,.92,.31,.194,14);
    block(shadow,.244,1.988,.604,.034,.073,.019,s,.88,-.083,.19,12);
    block(glint,.222,2.009,.625,.02,.021,.009,s,1,0,0,10);
    plate(ink,lid,.637,.21,.035,s,.235,.92);
    plate(sun,inset(lid,.271,2.131,.81),.666,.063,.021,s,.235,.92);
    plate(cream,[[.1,2.133],[.258,2.193,.337,2.236],[.416,2.27,.492,2.227],
      [.36,2.221,.147,2.088]],.681,.026,.011,s,.235,.92);
    ring(bronze,.568,1.642,.261,.106,.025,s,.579);
    block(gold,.576,1.743,.262,.055,.061,.05,s,.77,.2,.348,10);
    block(jade,.558,1.539,.251,.061,.073,.063,s,.8,0,0,10);
  }
  plate(ink,[[-.263,2.411],[0,2.284],[.263,2.411],[.21,2.27],[0,2.161],[-.21,2.27]],
    .543,.202,.03);
  diamond(sun,0,2.293,.563,.102,.082,.037);
  block(cedar,0,1.477,.356,.475,.218,.203,1,.575);
  block(coral,0,1.387,.477,.411,.106,.154,1,.548);
  block(ink,0,1.559,.506,.429,.199,.137,1,.605);
  block(ruby,0,1.515,.606,.268,.134,.052,1,.71);
  block(red,0,1.466,.644,.172,.072,.034,1,.728);
  for(const s of sides) {
    block(horn,.078,1.443,.67,.071,.054,.041,s,.46,.015,0,10);
    block(horn,.193,1.456,.654,.044,.056,.047,s,.493,.042,0,10);
    lathe(horn,[[1.26,.011,.013,.735,.208,.886],[1.329,.04,.031,.74,.265],
      [1.449,.073,.057,.725,.304],[1.577,.086,.069,.685,.314],
      [1.678,.101,.071,.624,.298]],12,s,.887);
    block(cream,.174,1.729,.541,.238,.151,.174,s,.761,.033,.138);
    for(const [x,y,z] of [[.223,1.702,.713],[.287,1.744,.687],[.316,1.683,.663]]) {
      block(cut,x,y,z,.017,.015,.012,s,.9,0,0,8);
    }
  }
  block(coral,0,1.944,.504,.14,.172,.134,1,.721);
  const nose=[[-.174,1.885],[0,1.943,.174,1.885],[.179,1.811,.116,1.779],
    [.045,1.721,0,1.723],[-.045,1.721,-.116,1.779],[-.179,1.811,-.174,1.885]];
  plate(ink,nose,.771,.191,.045);
  for(const s of sides) {
    block(shadow,.096,1.819,.766,.042,.023,.015,s,.9,.481,.174,12);
    line(blue,[[.013,1.883,.775],[.062,1.885,.775],[.115,1.871,.767]],.01,s);
  }

  // The low guardian, a blue bear with inward coiling gilt ear carvings.
  block(bark,0,.688,.032,.522,.463,.392,1,.57,0,0,18);
  block(blue,0,.685,.112,.495,.442,.36,1,.59,0,0,18);
  block(ink,0,.722,.241,.484,.317,.265,1,.692);
  for(const s of sides) {
    block(bark,.491,.897,.056,.214,.226,.157,s,.796,-.28,.298);
    block(bronze,.506,.89,.166,.184,.191,.129,s,.792,-.28,.298);
    block(ink,.516,.883,.222,.158,.161,.103,s,.829,-.28,.298);
    const spiral=[];
    for(let j=0;j<18;j++) {
      const t=j/17, a=t*PI*2.37+PI;
      const r=.151-.129*t;
      spiral.push([.517+r*cos(a),.882+r*sin(a),.296+.037*t-.034*cos(a)]);
    }
    line(sun,spiral,.028,s,1,24);
    const cheek=[[.142,.705],[.485,.853,.575,.74],[.551,.449,.321,.413],[.178,.478]];
    plate(sea,cheek,.437,.236,.037,s,.334,.62);
    plate(jade,inset(cheek,.392,.609,.849),.464,.072,.02,s,.334,.62);
    plate(cream,[[.287,.578],[.474,.663],[.404,.551],[.294,.502]],
      .475,.045,.012,s,.27,.9);
    block(amber,.25,.786,.479,.13,.118,.054,s,1,0,.202);
    block(shadow,.244,.793,.507,.083,.088,.042,s,.94,.176,.184);
    block(glint,.216,.824,.547,.018,.021,.008,s,1,0,0,8);
    const arch=[[.019,.746],[.066,.935,.218,1.019],[.355,1.094,.508,.878],
      [.322,.906,.26,.88],[.116,.84,.066,.748]];
    plate(sea,arch,.57,.21,.036,s,.316,1.54);
    plate(jade,inset(arch,.218,.891,.89),.598,.063,.023,s,.316,1.54);
    plate(foam,[[.112,.894],[.247,1.073,.406,.942],[.307,.974,.112,.894]],
      .608,.029,.012,s,.316,1.54);
    block(cedar,.387,.244,.286,.196,.143,.165,s,.716,.129,.361);
    for(const j of [0,1,2]) {
      const x=.278+j*.105;
      block(cut,x,.206,.421-j*.027,.058,.101,.074,s,.674,.03,.17,10);
      block(cream,x,.177,.462-j*.027,.04,.067,.045,s,.934,.018,.17,10);
    }
  }
  diamond(gold,0,.973,.527,.088,.132,.06);
  diamond(red,0,.971,.551,.048,.079,.037);
  block(sea,0,.413,.414,.302,.182,.15,1,.581);
  block(ink,0,.449,.511,.281,.134,.091,1,.605);
  for(const s of sides) {
    block(horn,.056,.421,.601,.05,.072,.034,s,.402,.025,0,10);
    block(horn,.166,.431,.593,.047,.064,.034,s,.406,.072,.15,10);
    block(cream,.124,.572,.527,.197,.124,.124,s,.768,.064,.12,14);
  }
  block(ink,0,.631,.625,.175,.089,.084,1,.651,0,0,14);
  for(const s of sides) {
    block(shadow,.093,.621,.696,.039,.025,.017,s,1,.259,.144,10);
  }
  // Plumes hanging from the bronze loops on the spar ends. Each vane curls
  // around the shaft and has an uneven silhouette with split barbs.
  function plume(s,x,y,z,l,w,lean,mat) {
    const a=sin(lean), b=cos(lean);
    function at(t,u) {
      const f=w*u+.09*l*sin(PI*t);
      return [x+l*t*a+b*f,y-l*t*b+a*f];
    }
    function vane(path) {
      return path.map(row=>{
        const points=[];
        for(let j=0;j<row.length;j+=2) points.push(...at(row[j],row[j+1]));
        return points;
      });
    }
    const shape=vane([[.06,0],[.183,.74,.292,.873],[.343,.592],[.32,.93],
      [.415,1.06,.539,.951],[.579,.546],[.574,.93],[.821,.764,1,0],
      [.825,-.618,.705,-.793],[.653,-.47],[.671,-.834],
      [.354,-1.105,.251,-.827],[.285,-.487],[.226,-.754],[.148,-.56,.06,0]]);
    plate(mat,shape,z,.028,.01,s,0,-lean);
    const band=vane([[.36,-.951],[.488,0],[.368,.952],[.481,.963],[.616,0],[.49,-.944]]);
    const stripe=vane([[.551,-.908],[.658,0],[.634,.813],[.711,.734],[.772,0],[.642,-.855]]);
    for(const o of sides) {
      const d=o===1?z:.028-z;
      plate(chalk,band,d+.007,.013,.005,s,0,-lean,o);
      plate(ink,stripe,d+.008,.014,.005,s,0,-lean,o);
      line(cream,[[-.02,0],[.18,0],[.45,0],[.687,0],[.906,0]].map(([t,u])=>[...at(t,u),d+.011]),.007,s,o,8);
    }
  }
  for(const s of sides) {
    for(const i of [0,1]) {
      const x=i?1.819:1.24, y=i?2.917:2.616;
      const end=i?2.148-.045*s:1.671+.059*s;
      const drift=i?.077*s:-.072*s;
      const z=i?.098:.192, ex=x+drift;
      const shaft=new THREE.CylinderGeometry(.046,.046,z+.21,12);
      shaft.rotateX(PI/2); shaft.translate(x,y,(z-.21)/2);
      mesh(bronze,shaft,s);
      block(gold,x,y,-.208,.065,.066,.038,s,.794,.28,0,10);
      block(bronze,x,y,z,.079,.079,.066,s,.742,.28,0,12);
      block(gold,x,y,z+.045,.051,.052,.039,s,.79,.28,0,10);
      ring(gold,x,y-.098,z,.078,.017,s,.152,1,16);
      line(cord,[[x,y-.154,z],[x-.014,y-.211,z+.056],
        [x+drift*.52,(y-.17+end)*.5,z+.052],[ex,end,z+.073]],.015,s);
      line(cord,[[x+.038,y-.154,z],[x+.015,y-.211,z+.035],
        [x+drift*.52+.017,(y-.17+end)*.5,z+.044],[ex,end,z+.071]],.013,s);
      for(const j of [0,1,2]) {
        block(j===1?(i?red:jade):gold,x,y-.205-.051*j,z+.033,.04,j===1?.038:.018,.04,s,.631,0,0,10);
      }
      const bz=z+.066;
      block(gold,ex,end+.14,bz,.049,.027,.05,s,.598,0,0,10);
      block(i?jade:red,ex,end+.067,bz,.083,.082,.081,s,.74,.18,0,12);
      ring(bronze,ex,end-.033,bz,.056,.014,s,.123,1,14);
      block(gold,ex,end-.004,bz,.065,.033,.061,s,.61,0,0,10);
      if(!i) plume(s,ex,end-.055,bz-.026,.582,.098,.374-.061*s,plumage);
      plume(s,ex,end-.055,bz+.035,i?.669:.705,i?.123:.128,
        i?.143+.125*s:-.173+.067*s,i?plumage:crimson);
    }
  }

  // Reverse side. A drum-like sun disc protects the central wing join.
  const tail=[[0,2.54],[.416,2.358,.487,2.018],[.351,1.584,0,1.221],
    [-.351,1.584,-.487,2.018],[-.416,2.358,0,2.54]];
  plate(bark,tail,.49,.235,.048,1,0,0,-1);
  plate(sea,inset(tail,0,1.92,.886),.521,.064,.023,1,0,0,-1);
  for(const s of sides) {
    for (const j of [0,1,2]) {
      const y=1.42+.237*j, w=.188+.068*j;
      plate(j===2?cream:jade,[[0,y],[w,y+.216],[w+.016,y+.347],[0,y+.145]],
        .553,.054,.015,s,0,.965,-1);
    }
    for (const y of [.391,.693,.987,1.493,1.846,2.184]) {
      block(bronze,.387,y,-.299,.037,.04,.038,s,.735,0,0,8);
    }
    plate(cut,[[.151,.345],[.313,.547],[.244,.97],[.075,.733]],
      .456,.145,.029,s,.636,.831,-1);
    diamond(gold,.185,.651,.469,.056,.124,.065,s,-1);
  }
  block(cedar,0,3.223,-.337,.626,.634,.202,1,.895,0,0,20);
  ring(bronze,0,3.223,-.44,.555,.049);
  ring(gold,0,3.223,-.489,.48,.018);
  block(ink,0,3.223,-.474,.459,.459,.095,1,.956,0,0,20);
  for(let i=0;i<12;i++) {
    const a=tau*i/12;
    const radial=(r,angle=0)=>[r*sin(a+angle),3.223+r*cos(a+angle)];
    plate(i%2===0?red:cream,[radial(.43),radial(.338,.176),radial(.338,-.176)],
      .561,.085,.017,1,0,-a,-1);
    if(i%2===0) block(gold,...radial(.551),-.48,.04,.04,.025,1,.78,a,0,8);
  }
  block(sea,0,3.223,-.553,.33,.33,.051,1,.91,0,0,20);
  ring(jade,0,3.223,-.589,.29,.026);
  plate(sun,[[.029,3.46],[.168,3.46],[.027,3.249],[.161,3.265],[-.123,2.966],
    [-.033,3.172],[-.169,3.163]],.648,.081,.02,1,0,.652,-1);

  for(const [material,geometries] of batches) {
    if(!geometries.length) continue;
    const g=mergeGeometries(geometries,false);
    const part=new THREE.Mesh(g,material);
    part.name=material.name;
    totem.add(part);
    for(const piece of geometries) piece.dispose();
  }
  return totem;
}
