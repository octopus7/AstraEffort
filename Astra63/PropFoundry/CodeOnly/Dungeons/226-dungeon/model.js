import * as THREE from 'three';

// 지하 석벽 모퉁이. Pivot at the wall axes. Butt faces x=-2 and z=-2,
// 0.50 m walls, 3 m overall height. The bonded corner pier projects on both sides.
export const view = [1, .46, .84];

function randomStream(s) {
  return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
}

function slate() {
  if (typeof document === 'undefined') return null;
  const sheet = document.createElement('canvas');
  const w = 256, h = 160;
  sheet.width = 6 * w; sheet.height = 6 * h;
  const c = sheet.getContext('2d'), rnd = randomStream(4934);
  function patch(x,y,rx,ry,angle,ink) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.beginPath();
    for (let j=0; j<12; j++) {
      const a = j*Math.PI/6;
      c.lineTo(rx*Math.cos(a) * (.58+rnd()*.57),ry*Math.sin(a)*(.66+rnd()*.52));
    }
    c.closePath(); c.fillStyle = ink; c.fill(); c.restore();
  }
  function fracture(x,y,angle,depth,weight) {
    for (let k=0; k<depth; k++) {
      const a = angle + (rnd()-.5)*1.46, len = (rnd()+.24)*17;
      const u = x+len*Math.cos(a), v = y+len*Math.sin(a);
      const width = weight*(.5+.5*rnd())*(1-k/depth);
      c.lineWidth = width;
      for (let j=1;j>=0;j--) {
        c.strokeStyle = j ? '#faf9efb0' : '#131625bc';
        c.beginPath(); c.moveTo(x+width*j,y+j); c.lineTo(u+width*j,v+j); c.stroke();
      }
      if (depth>=6 && k===2) fracture(u,v,a+1.11,4,width*.65);
      x=u; y=v;
    }
  }
  for (let i=0;i<36;i++) {
    c.save();
    c.translate(i%6*w,Math.floor(i/6)*h);
    c.beginPath(); c.rect(0,0,w,h); c.clip();
    c.fillStyle='#efeef2'; c.fillRect(0,0,w,h);
    const slope=(rnd()-.5)*.43;
    for(let j=0;j<62;j++) {
      const r=3+rnd()**2*41;
      patch(rnd()*w,rnd()*h,r*1.7,r*.58,slope+(rnd()-.5)*.3,['#14283622','#5e593920','#ffffff65','#32253311'][j%4]);
    }
    // Iron-rich inclusions running along the bedding planes.
    for(let j=0;j<6;j++) {
      const cx=w*rnd(), cy=h*rnd();
      for(let k=0;k<11;k++) {
        const dx=(rnd()-.5)*121;
        patch(cx+dx,cy+dx*slope+(rnd()-.5)*16,4+rnd()*34,1+rnd()*5,slope,j%2?'#75552a12':'#fbfff72a');
      }
    }
    if (i%3===1) fracture(w*(.25+.5*rnd()),2,.94 + rnd()*1.1,7,3.5);
    const x=w*rnd();
    for(let j=0;j<14;j++) {
      const dx=(rnd()-.5)*54;
      patch(x+dx,0,5+rnd()*12,10+rnd()**2*94,0,'#23463a13');
    }
    for(let j=0;j<35;j++) {
      const x=rnd()*w, y=rnd()*h, a=1+rnd()**2*6;
      patch(x,y+1,a,a*.49,slope,'#ffffff9f');
      patch(x,y,a,a*.49,slope,'#1b1e2953');
    }
    c.restore();
  }
  const tex = new THREE.CanvasTexture(sheet);
  tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  return tex;
}

const V = THREE.Vector3;
// Clip convex stone faces against an oblique chisel. The new cut closes the solid.
function crop(faces,n,d) {
  const next=[], rim=[];
  for(const face of faces) {
    const poly=[];
    for(let k=0;k<face.length;k++) {
      const a=face[k], b=face[(k+1)%face.length], da=n.dot(a)-d, db=n.dot(b)-d;
      if(da<=0) poly.push(a);
      if((da<0 && db>0)||(da>0 && db<0)) {
        const p=a.clone().lerp(b,da/(da-db));
        if(!rim.some(q=>p.distanceToSquared(q)<1e-12)) rim.push(p);
        poly.push(p);
      }
    }
    if(poly.length>2) next.push(poly);
  }
  if (rim.length>2) {
    const mid=rim.reduce((s,p)=>s.add(p),new V()).divideScalar(rim.length);
    const x=rim[0].clone().sub(mid).normalize(), y=new V().crossVectors(n,x).normalize();
    function angle(p) { const v=p.clone().sub(mid); return Math.atan2(y.dot(v),x.dot(v)); }
    rim.sort((a,b)=>angle(a)-angle(b));
    next.push(rim);
  }
  return next;
}

function brokenStone(size,bevel,rnd) {
  const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)];
  let faces=[];
  const signs=[-1,1];
  for(let j=0;j<3;j++) for(const side of signs) {
    const face=[];
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      face.push(axes[j].clone().multiplyScalar(side)
        .addScaledVector(axes[(j+1)%3],u).addScaledVector(axes[(j+2)%3],v*side).multiply(size));
    }
    faces.push(face);
  }
  for(let j=0;j<3;j++) for(const s of signs) for(const t of signs) {
    const n=axes[j].clone().multiplyScalar(.19*(rnd()-.5)*bevel/size.getComponent(j))
      .addScaledVector(axes[(j+1)%3],s*(.78+rnd()*.52))
      .addScaledVector(axes[(j+2)%3],t);
    const cut=n.clone().setComponent(j,0).multiply(size);
    const d=Math.abs(cut.x)+Math.abs(cut.y)+Math.abs(cut.z);
    faces=crop(faces,n,d-bevel*(.74+rnd()*.52));
  }
  for (const x of signs) for (const y of signs) for (const z of signs) {
    const n=new V(x*(.77+rnd()*.48),y,z*(.76+rnd()*.42));
    const k=n.clone().multiply(size);
    const d=Math.abs(k.x)+Math.abs(k.y)+Math.abs(k.z);
    faces=crop(faces,n,d-bevel*(1.54+rnd()**2*1.49));
  }
  return faces;
}

function batch(root,material) {
  const pos=[],norm=[],col=[],uv=[];
  return {
    add(p,n,c,u,v) {
      pos.push(p.x,p.y,p.z); norm.push(n.x,n.y,n.z); col.push(c.r,c.g,c.b); uv.push(u,v);
    },
    finish(){
      const g=new THREE.BufferGeometry();
      for (const [name,array,size] of [['position',pos,3],['color',col,3],['normal',norm,3],['uv',uv,2]]) {
        g.setAttribute(name,new THREE.Float32BufferAttribute(array,size));
      }
      root.add(new THREE.Mesh(g,material));
    }
  };
}

export function createProp() {
  const root=new THREE.Group(), rnd=randomStream(2485226);
  root.name='지하 석벽 모퉁이';
  const stone=batch(root,new THREE.MeshStandardMaterial({name:'Water worn blue shale',map:slate(),vertexColors:true,roughness:.77}));
  const peat=batch(root,new THREE.MeshStandardMaterial({name:'Moss and damp pointing',vertexColors:true,roughness:.97}));
  let stoneIndex=0;
  function hew(x0,x1,y0,y1,z0,z1,b,hue,core=false) {
    const size=new V(x1-x0,y1-y0,z1-z0).multiplyScalar(.5);
    const offset=new V(x0+x1,y0+y1,z0+z1).multiplyScalar(.5);
    const faces=brokenStone(size,b,rnd);
    const base=new THREE.Color(hue), tile=(stoneIndex++*7)%36;
    const normals=new Map(), faceNormals=[];
    for(const f of faces) {
      const n=new V().crossVectors(f[1].clone().sub(f[0]),f[2].clone().sub(f[0])).normalize();
      faceNormals.push(n);
      for(const p of f) {
        const key=p.toArray().map(t=>t.toFixed(6)).join('/');
        if (!normals.has(key)) normals.set(key,new V());
        normals.get(key).add(n);
      }
    }
    for(let k=0;k<faces.length;k++) {
      const f=faces[k],n=faceNormals[k];
      if(n.lengthSq()<.1) continue;
      const plane = Math.abs(n.y)>.67 ? 1 : Math.abs(n.z)>.67 ? 2 : 0;
      const sw=(tile+plane*13)%36;
      const light=(.95+rnd()*.08)*(1+n.y*.11);
      function emit(p) {
        const key=p.toArray().map(t=>t.toFixed(6)).join('/');
        const normal=n.clone().lerp(normals.get(key).normalize(),.24).normalize();
        const a=p.x/size.x, b=p.y/size.y, c=p.z/size.z;
        const color=base.clone().multiplyScalar(light*(.9+.135*b));
        const v=p.clone().add(offset);
        if (v.y<.65 && !core) color.lerp(new THREE.Color('#465039'),.44*(1-v.y/.65));
        const u=(sw%6+.5+(plane===0 ? c:a)*.48)/6;
        const t=1-(Math.floor(sw/6)+.5-(plane===1 ? c:b)*.48)/6;
        (core ? peat : stone).add(v,normal,color,u,t);
      }
      for(let i=1;i<f.length-1;i++) { emit(f[0]); emit(f[i]); emit(f[i+1]); }
    }
  }
  hew(-1.949,.184,.05,2.95,-.184,.184,.016,'#31303a',true);
  hew(-.184,.184,.05,2.95,-1.949,-.12,.016,'#31303a',true);
  hew(-.334,.231,.065,2.935,-.334,.231,.021,'#31303a',true);
  const shades=['#737780','#777775','#777c86','#666c7a','#7e8588','#646875','#8c8782','#6a7175'];
  function course(y0,y1,depth,bevel,pitch,tint) {
    for(let a=0;a<2;a++) {
      const ranges=[-2,pitch-.06*a,-.399];
      for(let j=0;j<2;j++) {
        const x0=ranges[j]+(j===1 ? .006:0),x1=ranges[j+1]-.004;
        const d=depth-(depth<.25 ? .006*rnd():0);
        const hue=tint || shades[Math.floor(rnd()*shades.length)];
        if (a===0) hew(x0,x1,y0,y1,-d,d,bevel,hue);
        else hew(-d,d,y0,y1,x0,x1,bevel,hue);
      }
    }
  }
  course(0,.22,.25,.035,-1.26,'#727676');
  course(.227,.313,.246,.014,-.984,'#908979');
  course(.324,.78,.232,.045,-1.3);
  course(.791,1.238,.236,.039,-.895);
  course(1.25,1.781,.235,.052,-1.416);
  course(1.792,2.23,.236,.038,-1.034);
  course(2.242,2.653,.232,.041,-1.38);
  course(2.663,2.76,.246,.016,-.925,'#948d7b');
  course(2.767,3,.25,.026,-1.22,'#787882');
  function pier(y0,y1,lo,hi,bevel,hue) { hew(lo,hi,y0,y1,lo,hi,bevel,hue); }
  pier(0,.234,-.49,.39,.031,'#828481');
  pier(.241,.357,-.455,.354,.022,'#aa9e86');
  pier(.364,.55,-.416,.322,.037,'#8e8a87');
  pier(.557,1.094,-.398,.295,.041,'#82858d');
  pier(1.102,1.568,-.403,.296,.052,'#8f8b83');
  pier(1.576,2.157,-.399,.301,.046,'#747985');
  pier(2.165,2.556,-.402,.294,.033,'#868584');
  pier(2.563,2.687,-.432,.328,.018,'#999286');
  pier(2.694,2.794,-.467,.366,.02,'#ae9f86');
  pier(2.801,3,-.5,.399,.032,'#8c8b83');

  // Low cushions of wall moss where water persists in the bed joints.
  const pad=new THREE.IcosahedronGeometry(1,0).getAttribute('position');
  function moss(axis,side,x,y,d,len,rad) {
    const count=Math.ceil(len/(rad*.58));
    for(let i=0;i<count;i++) {
      const t=(i+.5)/count;
      const r=rad*(.24+Math.sin(Math.PI*t)*.95)*(.42+rnd()*.91);
      const u=x+(t-.5)*len, v=y+(rnd()-.5)*rad*.9, w=d+(rnd()-.5)*.018;
      const center=axis===0 ? new V(u,v,side*w) : new V(side*w,v,u);
      const scale=new V(r*(axis===0?1.5:.65),r*(.55+rnd()*.65),r*(axis===0?.65:1.5));
      const hue=new THREE.Color().lerpColors(new THREE.Color('#4e5935'),new THREE.Color('#86904f'),rnd());
      for(let k=0;k<pad.count;k++) {
        const n=new V().fromBufferAttribute(pad,k);
        const p=n.clone().multiply(scale).add(center);
        peat.add(p,n.clone().divide(scale).normalize(),hue.clone().multiplyScalar(.69+.4*n.y),.5+n.x*.5,.5+n.y*.5);
      }
    }
  }
  for (const axis of [0,1]) for (const s of [-1,1]) {
    moss(axis,s,-1.4+rnd()*.45,.217,.237,.41+rnd()*.48,.036);
    moss(axis,s,-.73-rnd()*.21,.316,.226,.36,.023);
    moss(axis,s,-.676-rnd()*.99,.781,.221,.17+rnd()*.31,.026);
    moss(axis,s,s>0?-.09:-.305,.551,s>0?.301:.4,s>0?.3:.146,.034);
    if(axis===1 || s===-1) moss(axis,s,-1.24+rnd()*.5,2.655,.215,.42,.028);
  }
  stone.finish(); peat.finish();
  return root;
}
