import * as THREE from 'three';

// Four metre tile. The crown is at y=0. Kerb faces leave 3 m for traffic.
// T-junction. Through carriageway on X at z=0, side road enters from -Z.
export const view = [-0.375, 1.55, -1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Flint road | three-way junction';
  let state = 157807;
  const random = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
  const range = (min, max) => min + (max - min) * random();
  const pick = list => list[Math.floor(random() * list.length)];
  const { PI, sin, cos, hypot, abs, max, min } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const sat = t => Math.max(0, Math.min(1, t));
  const ease = t => sat(t) ** 2 * (3 - 2 * sat(t));
  const tint = (rgb, factor=1) => new THREE.Color(rgb).multiplyScalar(factor);
  const blend = (p,q,t) => p.map((v,i) => mix(v,q[i],t));
  const span = (a,b) => hypot(a[0]-b[0],a[1]-b[1]);
  const polar = (x,z,r,a) => [x + r*cos(a), z + r*sin(a)];
  const hash = (u,v) => {
    let h = Math.imul(u, 984559) ^ Math.imul(v, 756433);
    h = Math.imul(h ^ (h >>> 11), 0x7feb352d);
    return (h ^ (h >>> 16)) / 2147483648;
  };
  const noise = (x,z) => {
    let a = Math.floor(x), b = Math.floor(z), u=ease(x-a), v=ease(z-b);
    return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v);
  };
  // All plan coordinates below are [x,z], with elevation added as a third value.
  const ring = (points,y) => points.map(([x,z])=>[x,z,y]);
  function ordered(poly) {
    let area=0;
    for(let i=0; i<poly.length; ++i) {
      const a=poly[i], b=poly[(i+1)%poly.length];
      area+=a[0]*b[1]-a[1]*b[0];
    }
    return area<0 ? poly.slice().reverse() : poly;
  }
  const batches = [];
  function batch(name,roughness,metalness=0,map=null) {
    const pos=[], col=[], uv=[];
    function add(a,b,c,t,u=t,v=t) {
      for (const [p,color] of [[a,t],[c,v],[b,u]]) {
        pos.push(p[0],p[2],p[1]);
        col.push(color.r,color.g,color.b);
        if(map) uv.push(.25*p[0]+.5+.06*p[2],.5-.25*p[1]-.24*p[2]);
      }
    }
    function top(r,t) {
      for(let i=2; i<r.length; ++i) add(r[0],r[i-1],r[i],t);
    }
    function wall(lo,hi,a,b=a) {
      for(let i=0; i<lo.length; ++i) {
        const j=(i+1)%lo.length;
        add(lo[i],lo[j],hi[j],a,a,b);
        add(lo[i],hi[j],hi[i],a,b,b);
      }
    }
    batches.push(()=>{
      if(!pos.length) return;
      const geom = new THREE.BufferGeometry();
      const attr = (key,data,n=3) => geom.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
      attr('position',pos); attr('color',col);
      if(map) attr('uv',uv,2);
      geom.computeVertexNormals();
      const mesh = new THREE.Mesh(geom,new THREE.MeshStandardMaterial({
        name, vertexColors:true, metalness, roughness, map
      }));
      mesh.name=name;
      root.add(mesh);
    });
    return { add,top,wall };
  }

  // The sand between larger stones is laced with small crushed fragments.
  function grain(resolution, count, textureSeed) {
    const saved=state;
    state=textureSeed;
    if(typeof document==='undefined') { state=saved; return {}; }
    const can = document.createElement('canvas');
    can.width=can.height=resolution;
    const ctx=can.getContext('2d');
    const field=ctx.createImageData(resolution,resolution);
    for(let i=0; i<field.data.length; i+=4) {
      let v=range(count>5000?201:224,255);
      field.data.set([v,v,v,255],i);
    }
    ctx.putImageData(field,0,0);
    for(let i=0;i<count;i++) {
      const r=count>5000?range(.6,1.6)+4*random()**3:range(.4,1.5);
      const x=random()*resolution,y=random()*resolution;
      const a=range(0,PI*2), b=range(.46,.94);
      ctx.save();
      ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r*b);
      ctx.beginPath();
      for(let k=0;k<6;k++){
        let rad=range(.76,1.13),ang=k*PI/3;
        ctx.lineTo(rad*cos(ang),rad*sin(ang));
      }
      ctx.closePath();
      ctx.strokeStyle='rgba(58,47,43,.33)';
      ctx.lineWidth=.38;
      ctx.stroke();
      ctx.fillStyle=pick(['#fcfaf4','#e6d8c5','#c0b9b2','#a69c92','#fffbf8','#d4cbbd','#fcfaf4']);
      ctx.fill();
      ctx.restore();
    }
    state=saved;
    const texture=new THREE.CanvasTexture(can);
    texture.name=count>5000?'Grit and crushed flint':'Mineral flecks';
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.anisotropy=4;
    return { ctx, texture };
  }
  const grit=grain(768,15600,67013);
  const fleck=grain(512,4500,4096).texture;
  const stone=batch('Hammer dressed granite and clinker',.87,0,fleck);
  const bedding=batch('Mortared joints and compacted road layers',.98);
  const chips=batch('Loose quartz, hornstone and flint',.86);
  const iron=batch('Dark cast iron with polished arrises',.55,.47);
  const leaves=batch('Windblown leaves and joint weeds',.88);

  // Cart wheels polish the gravel in pairs. Wider, shallower scars mark older ruts.
  const trail = d => {
    const e=abs(abs(d)-.735);
    return .57*ease(1-e/.24)+.43*ease(1-e/.105);
  };
  function route(x,z) {
    const p=hypot(2-x,z+2), q=hypot(x+2,z+2);
    const meet=ease(min(2-abs(x),z+2)*1.7);
    const along=z+.039*meet*sin(2.8*x+.7);
    const sweep=max(trail(p-2),trail(q-2));
    const rut=max(trail(along),sweep*(1-.19*meet));
    return [min(1.5-z,p-.5,q-.5),rut,min(abs(along),abs(p-2),abs(q-2))];
  }
  const relief = (x,z,curb,rut)=>{
    const fade = ease((2-max(abs(x),abs(z)))*7);
    return -.019*ease((.55-curb)/.42) - .009*rut + fade*(.003*noise(x*9,z*9)+.003*noise(x*3,z*3));
  };
  const N=60, road=new THREE.PlaneGeometry(4,4,N,N);
  road.rotateX(-PI/2);
  const position=road.getAttribute('position'), roadColors=[];
  for(let i=0; i<position.count; i++) {
    const x=position.getX(i), z=position.getZ(i), [curb,rut,center]=route(x,z);
    position.setY(i,relief(x,z,curb,rut));
    const fade=ease((2-max(abs(x),abs(z)))*5);
    const stain=fade*(.28*noise(2.9*x,2.9*z)+.19*noise(7*x,7*z));
    const wearZone=ease((2-max(abs(x),abs(z)))*3);
    const wet=ease((.57-curb+stain*.58)/.44);
    const c=tint(0xb69b7c).lerp(tint(0xa68667),wearZone*.69)
      .lerp(tint(0xd6b68b),.24*ease(1-center/.34)+.83*rut);
    c.lerp(tint(0xe4c499),wearZone*ease(rut*1.55)*.51);
    c.lerp(tint(0x706556),wet*.92);
    c.multiplyScalar(1+stain+.12*fade*noise(17*x,17*z));
    roadColors.push(c.r,c.g,c.b);
  }
  road.setAttribute('color',new THREE.Float32BufferAttribute(roadColors,3));
  road.computeVertexNormals();
  const skin=new THREE.Mesh(road,new THREE.MeshStandardMaterial({
    name:'Wheel polished gravel and ochre fines',roughness:.93,vertexColors:true,map:grit.texture||null
  }));
  skin.name='Gravel carriageway';root.add(skin);

  // A cut section of rammed subgrade follows the surface all around the tile.
  const edge=[];
  for(let k=0;k<N;k++) edge.push(k);
  for(let k=0;k<N;k++) edge.push(N+k*(N+1));
  for(let k=0;k<N;k++) edge.push((N+1)**2-1-k);
  for(let k=0;k<N;k++) edge.push((N-k)*(N+1));
  const rim=edge.map(i=>[position.getX(i),position.getZ(i),position.getY(i)]);
  const courses=rim.map(([x,z])=>[x,z,-.065+.009*noise(x*6,z*6)]);
  bedding.wall(courses,rim,tint(0x745d48),tint(0x9a8064));
  bedding.wall(ring(rim,-.145),courses,tint(0x594b41),tint(0x594d43));
  bedding.top(ring([[-2,-2],[-2,2],[2,2],[2,-2]],-.145),tint(0x4f453a));

  function shadow(x,z,rx,rz,rot,density) {
    if(!grit.ctx) return;
    const g=grit.ctx;
    g.save();
    g.translate((x+2)*192,(z+2)*192);
    g.rotate(rot);
    g.scale(rx*192,rz*192);
    const wash=g.createRadialGradient(0,0,.4,0,0,1.55);
    wash.addColorStop(0,'rgba(39,29,19,'+density+')');
    wash.addColorStop(1,'rgba(39,29,19,0)');
    g.fillStyle=wash;g.fillRect(-1.6,-1.6,3.2,3.2);g.restore();
  }
  const fieldstone = [0xa69b87,0xd4b486,0xc5ac90,0xd8bd96,0x9c8064,0xab9582,
    0x787c7a,0x999d99,0xb69c85,0x887563,0xd2c9b1,0xb08969,0xada089,0x776e63];
  const filled=new Map();
  function occupy(x,z,r) {
    const i=Math.floor(x*10), j=Math.floor(z*10), index=i*100+j;
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      for(const p of filled.get(a*100+b)||[]) if(span(p,[x,z])<.8*(p[2]+r)) return false;
    }
    if(!filled.has(index)) filled.set(index,[]);
    filled.get(index).push([x,z,r]);
    return true;
  }
  function scatter(limit) {
    let placed=0;
    for(let j=0;j<limit*9 && placed<limit;j++) {
      let x=range(-2,2),z=range(-2,2);
      let [d,wear,mid]=route(x,z);
      const pocket=noise(3*x+1,4*z);
      if(d<.17 || random()<wear*1.49 || random()<.34-.3*pocket+.27*ease(1-mid/.3)) continue;
      const rx=range(.019,.048)*(1+.42*ease((.68-d)/.45)-.39*wear);
      const rz=rx*range(.53,.95);
      if(max(abs(x),abs(z))>2-rx*1.14 || d<.147+rx || !occupy(x,z,rx)) continue;
      const y=relief(x,z,d,wear),height=range(.33,.69)*rz;
      const angle=range(0,2*PI), ca=cos(angle),sa=sin(angle);
      const c=tint(pick(fieldstone),range(.72,1.01)*(1-.16*ease((.47-d)/.29)));
      const lower=[],upper=[], sides=rx>.042?6:5;
      for(let k=0;k<sides;k++) {
        let a=(k+range(-.13,.13))*2*PI/sides;
        let u=rx*cos(a)*range(.81,1.12), v=rz*sin(a)*range(.81,1.12);
        let px=u*ca-v*sa,pz=u*sa+v*ca;
        lower.push([x+px,z+pz,y-.0045]);
        let bevel=range(.49,.81);
        upper.push([x+px*bevel,z+pz*bevel,y+height*range(.55,.91)]);
      }
      chips.wall(lower,upper,c.clone().multiplyScalar(.56),c);
      for(let k=0;k<sides;k++) chips.add(upper[k],upper[(k+1)%sides],[x+.12*rx,z-.1*rz,y+height],c);
      shadow(x,z,rx,rz,angle,.43);
      placed++;
    }
  }

  function hoof(x,z,angle,strength) {
    occupy(x,z,.076);
    if(!grit.ctx) return;
    const ctx=grit.ctx;
    ctx.save();
    ctx.translate((x+2)*192,(z+2)*192);
    ctx.rotate(angle);
    ctx.globalAlpha=strength;
    for(const [dy,c,w] of [[1.5,'#fcf5d3',4.4],[0,'#594c3e',4.1],[-.6,'#786350',2.8]]) {
      ctx.beginPath();
      ctx.ellipse(0,dy,12,10,0,-2.25,2.25);
      ctx.strokeStyle=c;
      ctx.lineWidth=w;
      ctx.stroke();
    }
    ctx.fillStyle='#423127';
    for(const s of [-1,1]) for(const a of [.55,1.05,1.65]) {
      ctx.fillRect(12*cos(a)-.9,s*10*sin(a)-.9,1.8,1.8);
    }
    ctx.restore();
  }

  // The bevels are built in plan so joints follow both straight and radial courses.
  function ashlar(raw, bottom, y, color, bevel, gap=.003, batch=stone) {
    const p=ordered(raw), count=p.length;
    function trim(inset) {
      const cut=[];
      for(let i=0;i<count;i++) {
        let a=p[(i+count-1)%count], b=p[i], c=p[(i+1)%count];
        let l=max(.0001,span(a,b)), r=max(.0001,span(b,c));
        let d=min(inset,.16*l,.16*r);
        let u=blend(b,a,d/l),v=blend(b,c,d/r);
        const q=[u[0]+v[0]-b[0],u[1]+v[1]-b[1]];
        const corner=min(.011,.08*l,.08*r,bevel*1.6);
        cut.push(blend(q,a,corner/l),blend(q,c,corner/r));
      }
      return cut;
    }
    const shape=trim(gap);
    const lo=ring(shape,bottom), hi=ring(shape,y-bevel), cap=ring(trim(gap+bevel),y);
    batch.wall(lo,hi,tint(color,.52),color);
    batch.wall(hi,cap,color,tint(color,1.04));
    batch.top(cap,color);
  }
  const granite=[0xb4ac98,0xc3b7a0,0xb7b3a4,0xb7b0a2,0xc7b89e];
  const setts=[0x726d68,0x767673,0x87837e,0x8e8073,0x96908a,0x7d7a77];
  const clinker=[0x965d48,0xaf6850,0xa6573c,0xb66b49,0x9c5f46,0xb97c5a,0x975844];
  function bed(points, height=.058) {
    const p=ordered(points);
    const upper=ring(p,height);
    const a=tint(0x78695c),b=tint(0x8e7c6c);
    bedding.wall(ring(p,-.032),upper,a,b);
    bedding.top(upper,b);
  }

  // Flush cast-iron slot drain let into the channel, with a rusty seat and retaining studs.
  function drain(pt) {
    function plate(a,b,u,v,y,t,c,edge=.003) {
      const p=[pt(a,u),pt(b,u),pt(b,v),pt(a,v)];
      ashlar(p,y,t,tint(c),edge,.0004,iron);
    }
    plate(0,1,0,1,-.026,-.013,0x332e29);
    plate(0,1,0,.12,-.015,-.002,0x536261);
    plate(0,1,.88,1,-.015,-.002,0x576664);
    for(const a of [0,.912]) plate(a,a+.088,.12,.88,-.015,-.002,0x576664);
    for(let i=1;i<=8;i++) {
      let t=.088+i*.824/9;
      plate(t-.022,t+.022,.12,.88,-.014,-.003,0x606c68,.0025);
    }
    for(let t of [.044,.956]) {
      const [x,z]=pt(t,.5);
      const a=Array.from({length:6},(_,i)=>polar(x,z,.011,i*PI/3));
      iron.wall(ring(a,-.003),ring(a,.001),tint(0x725442));
      iron.top(ring(a,.001),tint(0xb49363));
    }
  }

  function sprig(x,z,y,size) {
    for(let i=0;i<12;i++) {
      const a=range(0,2*PI),h=size*range(.45,1.2);
      const v=polar(x,z,range(.001,.015),a);
      const c=tint(pick([0x757d3c,0x989242,0x748345,0xa2a35a]),range(.8,1.13));
      const q=polar(v[0],v[1],h*.79,a);
      const l=[...polar(v[0],v[1],.006,a+PI/2),y],r=[...polar(v[0],v[1],.006,a-PI/2),y];
      const m=[...polar(v[0],v[1],h*.25,a),y+h*.65], tip=[...q,y+h*.92];
      for(const [u,w] of [[l,m],[m,r]]) {
        leaves.add(u,w,tip,tint(c,.67),c,tint(c,1.2));
        leaves.add(w,u,tip,c,tint(c,.67),tint(c,1.2));
      }
    }
  }
  function autumn(x,z,y,angle,size) {
    const c=tint(pick([0xcc7825,0xb65125,0xd29439,0xc59539,0xcd9236]));
    const pt=(a,b,w)=>[x+size*(a*cos(angle)-b*sin(angle)),z+size*(a*sin(angle)+b*cos(angle)),y+.002+w*size];
    let left=[],right=[],spine=[];
    for(let i=0;i<=6;i++) {
      const t=i/6, h=sin(PI*t)**.8*.205;
      spine.push(pt(t-.5,.04*sin(t*PI),.025+.08*t*t));
      left.push(pt(t-.5,.04*sin(t*PI)-h,.086+.08*t*t));
      right.push(pt(t-.5,.04*sin(t*PI)+h,.075+.08*t*t));
    }
    for(let i=1;i<=6;i++) {
      leaves.add(left[i-1],left[i],spine[i],c);
      leaves.add(left[i-1],spine[i],spine[i-1],c);
      leaves.add(spine[i-1],spine[i],right[i],tint(c,.84));
      leaves.add(spine[i-1],right[i],right[i-1],tint(c,.84));
    }
    leaves.add(pt(-.76,0,.04),pt(-.44,-.027,.025),pt(-.41,.013,.025),tint(0x9b5525));
  }

  // Quarter-round pedestrian refuge. Both tangent points match the straight kerb.
  function refuge(sx,sz,weeds,drift) {
    const pt=(t,r)=>[sx*(2-r*cos(PI*.5*t)),sz*(2-r*sin(PI*.5*t))];
    const sector=(a,b,r,s)=>[pt(a,r),pt(a,s),pt(b,s),pt(b,r)];
    for(let i=0;i<6;i++) {
      const a=i/6,b=(i+1)/6;
      ashlar(sector(a,b,.5,.647),-.025,range(-.01,-.006),tint(pick(setts)),.005);
    }
    for(let i=0;i<4;i++) {
      const a=i/4,b=(i+1)/4;
      bed([pt(0,0),pt(a,.486),pt(b,.486)]);
      ashlar(sector(a,b,.327,.5),-.025,range(.081,.086),tint(pick(granite)),.009);
      ashlar(sector(a,b,.089,.327),.054,range(.075,.079),tint(pick(clinker)),.005);
    }
    ashlar([pt(0,0),pt(0,.089),pt(.5,.089),pt(1,.089)],.054,.077,tint(0x954e31),.004);
    if(weeds) sprig(...pt(weeds,.327),.076,range(.066,.09));
    for(let t of drift) autumn(...pt(t,.559),-.004,range(0,2*PI),range(.071,.115));
  }

  // Rectangular service box bedded in the brick verge. A raised lozenge tread
  // and two pick slots are cast into a separate lid inside a rust-stained flange.
  function serviceBox(pt) {
    const rect=(a,b,c,d)=>[pt(a,c),pt(b,c),pt(b,d),pt(a,d)];
    const slab=(a,b,c,d,y0,y1,rgb,w)=>ashlar(rect(a,b,c,d),y0,y1,tint(rgb),w,.001,iron);
    slab(0,1,0,1,.054,.066,0x765641,.004);
    slab(.018,.982,.027,.973,.065,.075,0x506564,.004);
    slab(.059,.941,.094,.906,.074,.076,0x27383a,.001);
    slab(.073,.927,.113,.887,.075,.077,0x705a43,.0017);
    slab(.083,.917,.13,.87,.076,.078,0x364748,.001);
    for(let k=0;k<7;k++) {
      for(let j=0;j<4;j++) {
        const x=.21+.096*k,z=.25+.166*j;
        const points=[pt(x-.047,z),pt(x,z+.079),pt(x+.047,z),pt(x,z-.079)];
        ashlar(points,.077,.082,tint(pick([0x586c6c,0x667575,0x5c6662])),.0016,.0016,iron);
      }
    }
    for(let a of [.12,.88]) {
      slab(a-.02,a+.02,.33,.67,.077,.079,0x202d2e,.001);
      for(let d of [.065,.935]) {
        const [x,z]=pt(a,d);
        const p=Array.from({length:6},(_,j)=>polar(x,z,.0085,j*PI/3));
        iron.wall(ring(p,.074),ring(p,.079),tint(0x886447));
        iron.top(ring(p,.079),tint(0xb7996a));
      }
    }
  }

  // d=0 at the kerb face. Positive d runs towards the footway.
  function avenue(pt, valve, sprigs, drift) {
    function block(a,b,d0,d1) { return [pt(a,d0),pt(b,d0),pt(b,d1),pt(a,d1)]; }
    bed(block(0,1,.012,.5));
    for(let i=0;i<20;i++) {
      if(i===valve) {
        drain((t,d)=>pt((i+(.02+.96*t)*2)/20,-.143+.14*d));
        i++; continue;
      }
      ashlar(block(i/20,(i+1)/20,-.147,0),-.025,range(-.01,-.006),tint(pick(setts)),.005);
    }
    for(let i=0;i<9;i++) {
      ashlar(block(i/9,(i+1)/9,0,.173),-.025,range(.081,.086),tint(pick(granite)),.009);
    }
    for(let i=0;i<29;i++) {
      if(i===19) {
        serviceBox((t,d)=>pt((i+4*t)/29,.173+d*.327));
        i+=3;
        continue;
      }
      ashlar(block(i/29,(i+1)/29,.173,.5),.055,range(.075,.079),tint(pick(clinker)),.0065);
    }
    for(let t of sprigs) sprig(...pt(t,.173),.077,range(.054,.09));
    for(let t of drift) autumn(...pt(t,range(-.1,-.05)),-.004,range(0,2*PI),range(.069,.116));
  }

  for(let i=0;i<4;i++) {
    const t=.22+i*.41;
    const [x,z]=polar(-2,-2,i%2===0?1.89:2.105,t);
    hoof(x,z,t+PI/2,range(.36,.64));
  }
  scatter(857);
  refuge(-1,-1,.25,[.26,.35,.6]);
  refuge(1,-1,.5,[.81,.88]);
  avenue((t,d)=>[4*t-2,1.5+d],4,[.165,.34,.625,.883],[.105,.155,.22,.32,.36,.625,.829]);

  for (const finish of batches) finish();
  return root;
}
