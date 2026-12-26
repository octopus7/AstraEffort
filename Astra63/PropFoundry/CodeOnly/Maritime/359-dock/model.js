import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 노 젓는 긴 노. Resting on its leather button, handle at -X, blade at +X.
// 2.66 m long. The rowlock bears on the leather at x=-0.48 m.
export const view = [1.12,1.30,1];
const V=THREE.Vector3;
const tau=Math.PI*2;
const L=1.33;

// Lay the grain along the full loom. The brush strokes widen together with
// the flared blade. The UV seam is on the narrow edge of the oar.
function paintAsh() {
  const canvas=document.createElement('canvas'), W=1536,H=256;
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  let seed=2177;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const xPos=x=>(x+L)*W/(2*L);
  const fade=ctx.createLinearGradient(0,0,W,0);
  for(const [x,color] of [[-L,'#804220'],[-1.26,'#a16235'],[-1.14,'#874b24'],
    [-1.105,'#d99951'],[-.675,'#b56c34'],[-.33,'#b9753b'],[.31,'#db984e'],
    [.56,'#ae652c'],[.82,'#d99144'],[1.12,'#daa160'],[L,'#bd7940']]) {
    fade.addColorStop(xPos(x)/W,color);
  }
  ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
  // Two light ash laminations and a darker central spine on each face.
  for(const mid of [H*.25,H*.75]) {
    for(const sign of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(xPos(.49),mid+sign*43);
      ctx.bezierCurveTo(xPos(.58),mid+sign*29,xPos(.63),mid+sign*20,W,mid+sign*21);
      ctx.lineTo(W,mid+sign*33);
      ctx.bezierCurveTo(xPos(.63),mid+sign*32,xPos(.58),mid+sign*51,xPos(.49),mid+sign*56);
      ctx.fillStyle='rgba(255,223,151,.54)';ctx.fill();
    }
    ctx.beginPath();ctx.moveTo(xPos(.31),mid-19);
    ctx.quadraticCurveTo(xPos(.58),mid-9,W,mid-6);
    ctx.lineTo(W,mid+6);ctx.quadraticCurveTo(xPos(.58),mid+9,xPos(.31),mid+19);
    ctx.fillStyle='rgba(109,46,17,.31)'; ctx.fill();
  }
  for(let j=0;j<355;j++) {
    const x=random()*(W+270)-270, y=random()*H;
    const len=20+random()**2*435, w=.38+random()**2*2.6;
    const dy=3.7*(random()-.5), curve=7*(random()-.5);
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+len*.22,y+curve,x+len*.78,y+dy-curve,x+len,y+dy);
    ctx.bezierCurveTo(x+len*.78,y+dy-curve+w,x+len*.24,y+curve+w,x,y);
    ctx.fillStyle=random()<.42?'rgba(255,226,155,.33)':'rgba(91,35,11,.26)';ctx.fill();
  }
  for(const [x,y,s] of [[.75,79,.95],[1.165,45,.86],[1.053,210,.8],[-.827,56,1],[.123,199,.8]]) {
    ctx.save();ctx.translate(xPos(x),y);ctx.scale(s,s);ctx.rotate(-.04);
    ctx.fillStyle='#804521';ctx.beginPath();ctx.ellipse(0,0,7,2.2,0,0,tau);ctx.fill();
    for(let i=0;i<3;i++) {
      const w=21+i*21,h=4+i*2;
      ctx.beginPath();ctx.moveTo(-w,0);
      ctx.bezierCurveTo(-w*.23,-h*.38,-w*.28,-h*1.6,w*.55,-h*.33);
      ctx.bezierCurveTo(w*1.51,1,w*.12,-1,-w*.12,h);
      ctx.quadraticCurveTo(-w*.3,h,-w,0);
      ctx.lineWidth=1.1;ctx.strokeStyle='rgba(109,48,15,.55)';ctx.stroke();
    }
    ctx.restore();
  }
  // Worn marine paint. Keep a little bare wood at each scuff.
  for (const [a,b,colour] of [[.833,.938,'#196e73'],[.957,.985,'#24777a'],
    [.801,.82,'#f7d8a3'],[.995,1.005,'#f7d8a3'],[-1.102,-1.057,'#206b71'],[.36,.418,'#206b71']]) {
    const x=xPos(a),r=xPos(b),w=r-x;
    ctx.save();ctx.beginPath();ctx.moveTo(x,0);
    for(let y=0;y<=H;y+=2) ctx.lineTo(x+random()*random()*2.4,y);
    for(let y=H;y>=0;y-=2) ctx.lineTo(r-random()*random()*1.8,y);
    for(let i=0;i<28;i++) {
      const u=random()>.5?x:r, v=random()*H;
      ctx.moveTo(u,v);ctx.lineTo(u+w*(random()-.5)*.74,v+.8);ctx.lineTo(u,v+random()*3);
    }
    ctx.clip('evenodd');
    ctx.globalAlpha=.95;ctx.fillStyle=colour;ctx.fillRect(x,0,w,H);
    for(let j=0;j<66;j++) {
      ctx.fillStyle=random()>.55?'rgba(20,51,54,.21)':'rgba(255,245,175,.25)';
      ctx.fillRect(x+random()*w,random()*H,w*random()*.5,.45+random());
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.flipY=false;
  map.name='Ash heartwood, growth rings and chipped boat paint';
  return map;
}

export function createProp() {
  const model=new THREE.Group();model.name='노 젓는 긴 노';
  const parts=new Map();
  function finish(name,color,roughness,metalness=0) {
    const material=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    parts.set(material,[]);return material;
  }
  const timber=finish('Hand planed ash with teal blade bands',0xffffff,.57);
  if(typeof document!=='undefined') timber.map=paintAsh(); else timber.color.setHex(0xbf7b38);
  const brass=finish('Brushed marine bronze',0xbd7b3d,.35,.73);
  const rivet=finish('Polished bronze pins',0xe5af5d,.29,.72);
  const hide=finish('Oiled leather rowlock sleeve',0x703921,.68);
  const edge=finish('Burnished saddle leather edge',0x42231b,.57);
  const cord=finish('Waxed flax whipping',0xd9af6e,.79);
  function add(mat,g){parts.get(mat).push(g.index?g.toNonIndexed():g);}
  // Exposed longitudinal sections use a superellipse that flattens out
  // into a spoon. A shallow spine runs out almost to the blade tip.
  // station = [x, half width Z, half height Y, raised spine, flatness, cup]
  function sweep(mat,profile,num=28) {
    const positions=[],normals=[],uv=[],idx=[],rings=[];
    for(const [x,w,h=w,spine=0,flat=1,cup=0] of profile) {
      const row=[];
      for(let i=0;i<num;i++) {
        const t=tau*i/num-Math.PI/2,s=Math.sin(t),c=Math.cos(t);
        const z=w*s;
        const y=h*Math.sign(c)*Math.pow(Math.abs(c),flat)+spine*Math.sign(c)*(1-Math.abs(s))**3+cup*s*s;
        row.push(new V(x,y,z));
      }
      rings.push(row);
    }
    for(let j=0;j<rings.length;j++) {
      const row=rings[j], end=j===rings.length-1;
      for(let i=0;i<=num;i++) {
        const k=i%num,v=row[k];
        const dt=row[(i+1)%num].clone().sub(row[(i+num-1)%num]).normalize();
        const dx=new V();
        if(!end) dx.add(rings[j+1][k].clone().sub(v).normalize());
        if(j) dx.add(v.clone().sub(rings[j-1][k]).normalize());
        positions.push(v.x,v.y,v.z);
        uv.push((v.x+L)/(L*2),i/num);
        normals.push(...dt.cross(dx).normalize().toArray());
        if(!end && i<num) {
          const a=j*(num+1)+i,b=a+num+1;idx.push(a,a+1,b,b,a+1,b+1);
        }
      }
    }
    for (const side of [-1,1]) {
      const row=side<0?rings[0]:rings[rings.length-1];
      const b=positions.length/3,x=row[0].x;
      positions.push(x,0,0);normals.push(side,0,0);uv.push((x+L)/(L*2),.25);
      for(let i=0;i<num;i++) {
        const p=row[i];positions.push(...p.toArray());normals.push(side,0,0);
        uv.push((x+L)/(L*2),i/num);const a=b+1+i,c=b+1+(i+1)%num;
        if(side<0)idx.push(b,c,a);else idx.push(b,a,c);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);add(mat,g);
  }
  function band(mat,x,r,w,step) {
    const a=x-w*.5,b=x+w*.5,f=Math.min(step,w*.28);
    sweep(mat,[[a,r-step],[a+f,r],[b-f,r],[b,r-step]],24);
  }
  function pin(mat,x,y,z,rx,ry,rz) {
    const g=new THREE.SphereGeometry(1,10,6);
    g.scale(rx,ry,rz);g.translate(x,y,z);add(mat,g);
  }
  function thread(points,radius,segments) {
    const path=new THREE.CatmullRomCurve3(points);
    add(cord,new THREE.TubeGeometry(path,segments,radius,6,false));
  }
  sweep(timber,[
    [-1.33,.011],[-1.328,.018],[-1.324,.023],[-1.314,.025],[-1.305,.024],[-1.29,.021],
    [-1.275,.020],[-1.212,.019],[-1.186,.0196],[-1.168,.022],[-1.151,.027],[-1.132,.029],
    [-1.09,.0292],[-.82,.029],[-.59,.03],[-.36,.0295],[.09,.027],[.31,.0255],
    [.451,.025],[.49,.027,.023,.002],[.535,.04,.018,.007,.8,.001],
    [.576,.064,.013,.012,.68,.002],[.62,.086,.010,.014,.61,.003],
    [.665,.102,.0085,.014,.57,.004],[.718,.111,.008,.0125,.54,.005],
    [.84,.117,.0077,.01,.51,.006],[1.04,.12,.0074,.007,.51,.006],
    [1.18,.117,.007,.004,.49,.005],[1.262,.112,.0069,.002,.46,.004],
    [1.284,.109,.0066,.001,.46,.004],[1.304,.104,.006,.0008,.52,.004]
  ],40);
  // Folded protective shoe, through-riveted into the end grain.
  sweep(brass,[
    [1.267,.1119,.007,.0019,.46,.004],[1.27,.1134,.0084,.002,.46,.004],
    [1.294,.111,.0084,.0016,.46,.004],[1.314,.105,.008,.001,.46,.003],
    [1.325,.096,.007,0,.51,.003],[1.33,.083,.0048,0,.61,.002]
  ],40);
  for(const z of [-.078,0,.078]) for(const side of [-1,1]) {
    const y=z===0?side*.010:side*.0075+.002;
    pin(rivet,1.291,y,z,.007,.0025,.007);
  }
  for (const [x,r,w] of [[-1.119,.031,.011],[-1.046,.0306,.009],[.35,.0278,.012],[.43,.028,.016]]) {
    band(brass,x,r,w,.0024);
  }
  // Leather button on the handle end stops the loom sliding outboard.
  sweep(hide,[[-.656,.03],[-.649,.036],[-.633,.04],[-.624,.047],[-.617,.052],[-.594,.052],
    [-.586,.04],[-.576,.035],[-.354,.0346],[-.342,.031]],28);
  band(edge,-.608,.054,.02,.003);
  band(edge,-.574,.037,.012,.003);
  band(edge,-.36,.0367,.015,.003);
  band(brass,-.374,.036,.0085,.002);
  band(brass,-.559,.036,.0085,.002);
  for(const x of [-.651,-.349]) {
    const line=[];
    for(let i=0;i<=100;i++) {
      const a=(i/100)*5*tau+Math.PI;
      line.push(new V(x+(i/100-.5)*.021,.034*Math.cos(a),.034*Math.sin(a)));
    }
    thread(line,.0022,130);
  }
  const seam=.61;
  function leatherPoint(x,theta,r) {return new V(x,r*Math.cos(theta),r*Math.sin(theta));}
  const ridge=new THREE.LineCurve3(leatherPoint(-.56,seam,.0343),leatherPoint(-.375,seam,.0343));
  add(edge,new THREE.TubeGeometry(ridge,2,.0022,8,false));
  for(let i=0;i<9;i++) for(const s of [-1,1]) {
    const x=-.548+i*.0185;
    thread([leatherPoint(x,seam-s*.22,.0343),leatherPoint(x+.006,seam,.0377+s*.0007),
      leatherPoint(x+.012,seam+s*.22,.0343)],5e-4+.00075,5);
  }
  for(const [mat,geos] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;model.add(mesh);
  }
  const base=new THREE.Box3().setFromObject(model,true).min.y;
  for(const mesh of model.children) mesh.geometry.translate(0,-base,0);
  return model;
}
