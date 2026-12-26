import * as THREE from 'three';

// 성벽 흉벽. Place y=0 on the 4 m walkway. Tile along X every 4 m.
// Z+ faces the field, the two bow loops splay open toward the wall walk.
export const view = [0.56, 0.445, 1];

const V = THREE.Vector3;
const axis = (i, sign = 1) => new V().setComponent(i, sign);
const signs = [-1, 1];

// Clip the whole ashlar before colouring it. Each broken corner leaves an
// actual fracture plane, including the underside and inside of each loop.
function clip(faces, normal, distance) {
  const kept = [], cut = [];
  for (const f of faces) {
    const points = [];
    for (let i = 0; i < f.points.length; ++i) {
      const a = f.points[i], b = f.points[(i+1) % f.points.length];
      const da = a.dot(normal)-distance, db = b.dot(normal)-distance;
      if (da <= 0) points.push(a);
      if ((da > 0) !== (db > 0)) {
        const c = a.clone().lerp(b, da / (da-db));
        points.push(c);
        if (!cut.some(p => p.distanceToSquared(c) < 1e-14)) cut.push(c);
      }
    }
    if (points.length >= 3) kept.push({ points, tint:f.tint });
  }
  if (cut.length >= 3) {
    const center = cut.reduce((s,p) => s.add(p), new V()).divideScalar(cut.length);
    const u = cut[0].clone().sub(center).normalize();
    const v = normal.clone().normalize().cross(u);
    const angle = p => Math.atan2(v.dot(p)-v.dot(center),u.dot(p)-u.dot(center));
    cut.sort((a,b) => angle(a)-angle(b));
    kept.push({points:cut,tint:1.065});
  }
  return kept;
}

export function createProp() {
  const group = new THREE.Group();
  group.name = '성벽 흉벽';
  let seed = 731209;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const pick = array => array[Math.floor(rand()*array.length)];
  const stone = [0x8c8679,0x958e7f,0x928e82,0xa29d90,0x9d907d,0xaaa594];
  const trim = [0xb3ac98,0xb6ad96,0xa09a89,0xb1a991];
  const pos=[], norm=[], uv=[], col=[];
  function vertex(p,n,c) {
    pos.push(...p.toArray()); norm.push(...n.toArray()); col.push(...c.toArray());
    uv.push((Math.abs(n.x)>.77?p.z:p.x)*.55, (Math.abs(n.y)>.77?p.z:p.y)*.55);
  }
  const dirt = new THREE.Color(0x615c44);
  // Chips with an umber core and sunlit edge. Coordinates in the local
  // face plane use the same units as the block.
  function patina(x,y,z,side,path,color) {
    const n=new V(0,0,side);
    const place=([dx,dy])=>new V(x+dx*side,y+dy,z);
    const draw=(a,b,c,tone)=>{
      for(const p of [a,b,c]) vertex(place(p),n,color.clone().multiplyScalar(tone));
    };
    for(let i=0;i<path.length-1;i++) {
      const [a,b,k]=path[i], [c,d,l]=path[i+1];
      draw([a-k,b],[c-l,d],[a+k,b],.48);
      if(l>0) draw([c-l,d],[c+l,d],[a+k,b],.63);
      draw([a+k,b],[c+l,d],[a+k*2,b],1.2);
      if(l>0) draw([c+l,d],[c+l*2,d],[a+k*2,b],1.28);
    }
  }
  function lichen(x,y,z,side,base) {
    const n=new V(0,0,side);
    const spots = [[0,0,.045],[.044,-.003,.022],[-.02,.034,.02],[-.052,.018,.015],
      [.031,.032,.009],[.076,.012,.009],[-.069,-.008,.007]];
    for (const [dx,dy,r] of spots) {
      const center = new V(x+dx,y+dy,z);
      z+=side*.00012;
      const pigment = base.clone().lerp(new THREE.Color(0x787733),.47);
      let a = null;
      for(let k=0;k<=11;k++) {
        const angle=k*Math.PI*2/11, radial=r*(.86+.16*Math.sin(k*8*Math.PI/11));
        const b=center.clone().add(new V(radial*Math.cos(angle),side*radial*.66*Math.sin(angle),0));
        if(a) {
          vertex(center,n,pigment);
          for (const p of [a,b]) vertex(p,n,pigment.clone().lerp(base,.38).multiplyScalar(1.06));
        }
        a=b;
      }
    }
  }
  function block(left,right,bottom,top,depth,palette,bevel,opts = {}) {
    const base = new THREE.Color(pick(palette));
    const size = [(right-left)*.5,(top-bottom)*.5,depth*.5];
    const offset = new V((right+left)/2,(bottom+top)/2,0);
    let faces = [];
    for(let i=0;i<3;i++) for(const s of signs) {
      const j=(i+1)%3, k=(i+2)%3;
      const points = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) =>
        axis(i,size[i]*s).setComponent(j,a*size[j]).setComponent(k,b*size[k]*s));
      faces.push({points,tint:1});
    }
    if (bevel) {
      for(let i=0;i<3;i++) for(const s of signs) for(const t of signs) {
        const j=(i+1)%3, k=(i+2)%3;
        const r=.80+rand()*.37;
        const seam = (j===0 && Math.abs(offset.x+s*size[0])>1.999) ||
          (k===0 && Math.abs(offset.x+t*size[0])>1.999);
        const cut = seam?.006:bevel*(.72+.44*rand());
        faces = clip(faces,axis(j,s).setComponent(k,t*r),size[j]+r*size[k]-cut);
      }
      for(const x of signs) for(const y of signs) for(const z of signs) {
        const a=.42+rand()*.78, b=.66+rand()*.7;
        const chip = rand()<.22 ? 1.8+rand()*1.55 : 1.18+rand()*.6;
        faces=clip(faces,new V(x*a,y*b,z),a*size[0]+b*size[1]+size[2]-bevel*chip);
      }
    }
    const mapPoint = p => {
      const q=p.clone();
      if(opts.splay) q.x += opts.splay*.135*(.5-q.z/depth)*(.5-opts.splay*q.x/(size[0]*2));
      if(opts.slope) q.y-=opts.slope*(q.z/depth)*(.5+q.y/(size[1]*2));
      return q.add(offset);
    };
    const smooth = new Map(), key = p=>p.toArray().map(v=>Math.round(v*1e6)).join(',');
    for (const f of faces) {
      f.points=f.points.map(mapPoint);
      f.center = f.points.reduce((s,p)=>s.add(p),new V()).divideScalar(f.points.length);
      const a=f.points[0].clone().sub(f.center);
      f.n=a.cross(f.points[1].clone().sub(f.center)).normalize();
      if (f.n.lengthSq()<.5) continue;
      for(const p of f.points) {
        const k=key(p);
        if(!smooth.has(k)) smooth.set(k,new V());
        smooth.get(k).add(f.n);
      }
    }
    for (const f of faces) {
      if (f.n.lengthSq()<.5) continue;
      const shade = (p,center) => {
        const height = THREE.MathUtils.clamp((p.y-bottom)/(top-bottom),0,1);
        const weather = .038*Math.sin(13*p.x+7*p.y)+.026*Math.cos(23*p.y-6*p.x);
        const sill = opts.splay && Math.abs(f.n.x)>.7 && f.n.x*opts.splay<0;
        const c=base.clone().lerp(dirt,(1-height)*(.13+.09*Math.sin(19*p.x))+.13*Math.max(0,1-p.y*6));
        return c.multiplyScalar((.735+.32*height+weather)*(center?1.0:.97)*f.tint*(sill?.46:1));
      };
      const corner = p => {
        const soft = smooth.get(key(p)).clone().normalize();
        vertex(p,f.n.clone().lerp(soft,.33).normalize(),shade(p,false));
      };
      for(let i=0;i<f.points.length;i++) {
        vertex(f.center,f.n,shade(f.center,true));
        corner(f.points[i]); corner(f.points[(i+1)%f.points.length]);
      }
    }
    if (!bevel) return;
    // Sparse incised tool marks. A bright lower lip catches grazing light.
    for (const side of signs) {
      const face=side*(depth/2+.00038);
      if ((bottom===.154 && left<-.7 && left>-1.75) || (bottom===1.246 && left>1)) {
        const x=left+(right-left)*.68;
        const y=top-bevel*1.15;
        patina(x,y,face,side,[[0,0,.009],[-.018,-.036,.004],[-.009,-.052,.005],
          [-.051,-.10,.003],[-.047,-.126,.002],[-.062,-.17,0]],base);
        patina(x,y,face+side*.00024,side,[[-.012,-.055,.003],[.027,-.068,.002],[.043,-.096,0]],base);
      }
      if (bottom===.154 && (left>0.4 && left<1 || left<-1.75)) {
        lichen(left+.163,bottom+.094,face,side,base);
      }
      if (bottom===.835 && left<-.8 && left>-1.3) lichen(right-.145,bottom+.081,face,side,base);
      for(let k=0;k<Math.floor((right-left)*(top-bottom)*11);k++) {
        const relX=(.13+.74*rand())*(right-left);
        const x=left+relX, y=bottom+(.21+rand()*.58)*(top-bottom), z=side*(depth/2+.00045);
        if (opts.splay && side<0 && Math.abs(x-(opts.splay>0?left:right))<.19) continue;
        const w=.012+rand()**2*.054,h=.002+rand()*.008, skew=w*(rand()-.5)*.32;
        const a=new V(x-w/2,y-skew,z),b=new V(x+w/2,y+skew,z);
        const lip=new V(x-.16*w,y-h*.2,z),n=new V(0,0,side);
        const mark=(pts,v)=>{ for(const p of side>0?pts:pts.reverse()) vertex(p,n,base.clone().multiplyScalar(v)); };
        mark([a,lip,new V(x,y+h,z)],.62);
        mark([lip,b,new V(x,y+h,z)],.75);
        mark([a,new V(x+w*.12,y-h,z),b],1.18);
      }
    }
  }
  const mortar=[0x544e42,0x534f47];
  block(-1.995,1.995,.014,.816,.491,mortar,0);
  function course(xs,b,t,d,pal,bvl,settings) {
    for(let i=1;i<xs.length;i++) {
      const l=xs[i-1],r=xs[i];
      block(l+(l===-2?0:.004),r-(r===2?0:.004),b,t,d+rand()*.008,pal,bvl,settings);
    }
  }
  course([-2,-1.01,.06,1.04,2],0,.147,.635,stone,.021);
  course([-2,-1.48,-.52,.49,1.51,2],.154,.637,.563,stone,.026);
  course([-2,-1.7,-.30,.30,1.7,2],.644,.829,.687,trim,.022);
  for (const x of [-1,1]) {
    const w=.582;
    for(const side of signs) {
      const lo=side<0?x-w:x+.052,hi=side<0?x-.052:x+w;
      block(lo+.009,hi-.009,.82,1.684,.483,mortar,0,{splay:side});
      block(lo,hi,.835,1.239,.565+rand()*.014,stone,.025,{splay:side});
      block(lo,hi,1.246,1.665,.562+rand()*.017,stone,.027,{splay:side});
    }
    block(x-.553,x+.553,1.665,1.703,.512,mortar,0);
    block(x-.614,x+.614,1.672,1.757,.622,trim,.014);
    block(x-.665,x+.665,1.76,1.968,.733,trim,.033,{slope:.081});
  }
  const g=new THREE.BufferGeometry();
  for (const [name,values,n] of [['position',pos,3],['normal',norm,3],['color',col,3],['uv',uv,2]]) {
    g.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
  }
  const mat=new THREE.MeshStandardMaterial({name:'Hewn warm limestone and lime mortar',roughness:.9,vertexColors:true});
  group.add(new THREE.Mesh(g,mat));
  return group;
}
