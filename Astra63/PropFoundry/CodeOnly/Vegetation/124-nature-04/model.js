import * as THREE from 'three';

export const view = [.395,.245,1];

// Factory garden boundary. Brickwork flush at X +/-2, 4m high,
// 350mm masonry centered on Z=0. Coping projects 45mm on both faces.
export function createProp() {
  const group=new THREE.Group();
  group.name='South quay • Boston ivy wall';
  let seed=181904;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
  const TAU=Math.PI*2;

  function painted(n,paint) {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d');
    ctx.scale(n,n);
    paint(ctx);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const fired=painted(512,c=>{
    let s=352;
    const r=()=>((s=Math.imul(16807,s)>>>0)/4294967296);
    c.fillStyle='#faf8f3'; c.fillRect(0,0,1,1);
    // Flecks of lime, dark clinker and horizontal traces left by the mould.
    for(let i=0;i<4300;i++) {
      const x=r(),y=r(),w=r()**3*.019+.001;
      c.fillStyle=i%3?'rgba(101,70,60,.095)':'rgba(255,254,219,.4)';
      c.fillRect(x,y,w,.0009+r()*.003);
    }
    for(let i=0;i<300;i++){
      const y=i%2?.012:.988, x=r();
      c.fillStyle='rgba(110,58,40,.16)';
      c.beginPath();c.moveTo(x-.018,y);c.lineTo(x+.016,y);
      c.lineTo(x,y+(i%2?1:-1)*r()*.047);c.fill();
    }
  });
  const veins=painted(256,c=>{
    c.fillStyle='#e2e4de';c.fillRect(0,0,1,1);
    const trace=(x,y,a,b,w,tone)=>{
      c.strokeStyle=tone;c.lineWidth=w;c.beginPath();
      c.moveTo(.5+x/1.72,.90-y*.83);c.lineTo(.5+a/1.72,.90-b*.83);c.stroke();
    };
    for(const side of [-1,1]) {
      for(const [x,y] of [[.72,.53],[.565,.046],[.04,1]]){
        trace(0,0,x*side,y,.022,'#bfccb7');
        trace(.01,0,x*side+.01,y,.011,'#ffffb7');
      }
      for(let j=1;j<=4;j++) {
        trace(0,.16*j,side*(.49-.071*j),.31+.15*j,.005,'#ffffcc');
        trace(side*.13*j,.097*j,side*(.12+.135*j),.087*j-.14,.004,'#ffffcf');
      }
    }
  });

  function batch(name,roughness,map=null,twoSided=false) {
    const pos=[],rgb=[],tex=[],indices=[];
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,map,
      side:twoSided?THREE.DoubleSide:THREE.FrontSide});
    const geo=new THREE.BufferGeometry();
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=name;group.add(mesh);
    return {
      vertex(p,c,u=0,v=0) {
        pos.push(...p.toArray());rgb.push(c.r,c.g,c.b);tex.push(u,v);
        return pos.length/3-1;
      },
      face(...f) {indices.push(...f);},
      quad(a,b,c,d) {indices.push(a,b,c,c,d,a);},
      end() {
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
        geo.setIndex(indices);geo.computeVertexNormals();
      }
    };
  }
  const clay=batch('Oxide brick • rubbed arris',.92,fired);
  const stone=batch('Blue limestone coping and footings',.87,fired);
  const bark=batch('Furrowed russet vine bark',.96,null,true);
  const leaves=batch('Tricuspid ivy • waxed lamina',.55,veins,true);

  const grout=new THREE.Mesh(new THREE.BoxGeometry(3.987,3.993,.312),
    new THREE.MeshStandardMaterial({name:'Recessed sand lime mortar',color:0x998474,roughness:1}));
  grout.position.y=1.997;grout.name='Mortar shell';group.add(grout);

  const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
  function block(batch,x,y,w,h,depth,bevel,base) {
    const corners=square.map(([sx,sy])=>[sx*w/2,sy*h/2+
      (y<.15&&sy<0||y>3.9&&sy>0?0:range(-.0023,.0023))]);
    const ring=(side,d,cut,tint)=>{
      const n=corners.map(([a,b],j)=>{
        const [sx,sy]=square[j];
        return batch.vertex(V(x+a-sx*cut,y+b-sy*cut,side*d),
          base.clone().multiplyScalar(tint*(sy>0?1.045:.905)*range(.95,1.04)),.5+sx*.5,.5+sy*.5);
      });
      return n;
    };
    const front=ring(1,depth-bevel,0,.79),back=ring(-1,depth-bevel,0,.79);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;batch.quad(back[i],back[j],front[j],front[i]);
    }
    for(const side of [1,-1]){
      const near=ring(side,depth,bevel,1.12),outer=side===1?front:back;
      const face=ring(side,depth,bevel,1.0);
      if(side===1)batch.quad(...face);else batch.quad(...face.reverse());
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        if(side===1)batch.quad(outer[i],outer[j],near[j],near[i]);
        else batch.quad(outer[j],outer[i],near[i],near[j]);
      }
    }
  }
  const pick=a=>a[Math.floor(a.length*rnd())];
  for(let r=0;r<28;r++) {
    const isCap=r===27,isFoot=r===0;
    const step=4/(isCap?6:isFoot?7:13), h=isCap?.15:isFoot?.215:.135;
    const y=isCap?3.925:isFoot?.1075:.215+(r-.5)*h;
    for(let j=0,x=-2; x<1.999;j++) {
      const w=Math.min(j===0&&r%2&&!isCap?step/2:step,2-x);
      const offset=(x===-2?-.00125:x+w>1.999?.00125:0);
      if(isFoot||isCap)block(stone,x+w/2+offset,y,w-.005+Math.abs(offset*2),h,isCap?.22:.206,.012,
        color(pick(isCap?[0xb8ad96,0xb1a897,0xb5ae9f]:[0x7f796c,0x776e65,0x716c65]),range(.88,1.04)));
      else block(clay,x+w/2,y,w-.009,h-.010,range(.172,.177),.0064,
        color(pick([0xa7543c,0xb5583c,0xa7543c,0xae573e,0x9a4c39,0xb86242,0x9c4b38]),range(.89,1.06)*Math.min(1,.5+y*.36)));
      x+=w;
    }
  }
  // A projecting frieze of narrow soldier bricks underneath the coping.
  for(let i=0;i<20;i++)block(clay,-1.9+i*.2,3.787,.194,.117,.19,.008,color(0x974b35,range(.8,1.13)));

  function stem(points,radius,ns,finish=.12,base=0x67452e) {
    let prior;
    for(let i=0;i<points.length;i++) {
      const p=points[i], tangent=points[Math.min(i+1,points.length-1)].clone()
        .sub(points[Math.max(0,i-1)]).normalize();
      const dx=V(0,0,1).cross(tangent).normalize(),dy=tangent.clone().cross(dx);
      const rad=radius*(1-(1-finish)*i/(points.length-1));
      const ring=[];
      for(let j=0;j<ns;j++) {
        let a=TAU*j/ns;
        ring.push(bark.vertex(p.clone().addScaledVector(dx,Math.cos(a)*rad)
          .addScaledVector(dy,Math.sin(a)*rad),color(base,j%2?.76:1.17)));
      }
      if(prior)for(let j=0;j<ns;j++) {
        const k=(j+1)%ns; bark.quad(prior[j],prior[k],ring[k],ring[j]);
      }
      prior=ring;
    }
  }

  const shade=[0x2b5840,0x315e39,0x386538,0x376249,0x416832],
        sun=[0x547d35,0x4e883d,0x56813c,0x6a9538,0x427945],
        young=[0x92ae42,0x82a642,0x78a441,0xb4b549];
  // One split point per lobe. The root, saddle and tip form the folded midrib.
  const outline=[[0,0],[.30,-.076],[.54,.018],[.43,.174],[.69,.52],
    [.34,.39],[.285,.67],[0,1]];
  function leaf(p,angle,L,tone,side) {
    const R=V(Math.cos(angle)*side,Math.sin(angle),range(-.36,.36)*side).normalize();
    const D=V(Math.sin(angle)*side,-Math.cos(angle),range(.03,.53)*side).normalize();
    const twist=range(-.072,.072),fold=range(.13,.29),bend=range(.10,.32);
    const node=(x,t,brightness)=>{
      const q=p.clone().addScaledVector(R,x*L).addScaledVector(D,t*L);
      q.z+=side*L*(Math.abs(x)*fold+Math.sin(t*3.1)*bend-.097*t*t);
      return leaves.vertex(q,color(tone,brightness),.5+x/1.72,.10+t*.83);
    };
    const root=node(0,0,.8),ridge=node(0,.34,1.26),tip=node(0,1,1.03);
    for(const sign of [-1,1]) {
      let prev=root;
      for(let i=1;i<=7;i++) {
        const [x,t]=outline[i], brightness=(sign===1?.94:1.13)*range(.9,1.08);
        const v=i===7?tip:node(sign*x,t+twist*sign*x,brightness);
        if(sign===1)leaves.face(ridge,prev,v);else leaves.face(ridge,v,prev);
        prev=v;
      }
    }
  }

  // Each run is traced in the vertical plane. Vines keep to the masonry,
  // with young fans standing proud of the shadow leaves beneath.
  function runner(path,radius,density=1,side=1,air=.0,autumn=false) {
    const spine=new THREE.CatmullRomCurve3(path.map(([x,y])=>V(x,y,side*(.195+air+range(.003,.029)+
      (y>3.68||y<.26?.043:0)))));
    const len=spine.getLength();
    stem(spine.getSpacedPoints(Math.ceil(len/.119)),radius,radius>.025?6:4);
    const n=Math.ceil(len*5.9*density);
    for(let j=0;j<n;j++){
      const f=(j+.3)/n;
      if(f<.21&&radius>.037)continue;
      const a=spine.getPointAt(f),t=spine.getTangentAt(f);
      for(const sign of [-1,1]) {
        if(rnd()<.08)continue;
        const scale=(.91+range(-.07,.19))*(1-.46*f**5)*(density>.8?1:.81);
        const offset=range(.026,.175)*scale*sign;
        const light=rnd()>.55;
        const p=a.clone().add(V(t.y*offset+range(-.038,.038),-t.x*offset+range(-.025,.083),
          side*(light?.108:.03)*range(.68,1.3)));
        const angle=range(-.67,.67)+side*(p.x-a.x)*3.6;
        if(Math.abs(p.x)>1.93||p.y<.21)continue;
        const base=autumn&&light&&rnd()<.54?pick([0xbf6431,0xbc8038,0xa3472a,0xcea041]):
          pick(f>.84||light&&rnd()<.18?young:light?sun:shade);
        stem([a,p],.005,3,.56,0x86612e);
        leaf(p,angle,range(.169,.259)*scale,base,side);
      }
    }
  }
  runner([[-1.32,.02],[-1.39,.39],[-1.27,.88],[-1.36,1.26],[-1.06,1.6],[-.87,2.25],[-1,2.73],[-.66,3.17],[-.48,3.84],[-.05,4]],.056,1.3);
  runner([[-1.34,.06],[-1.22,.46],[-.99,.76],[-.85,1.3],[-.33,1.76],[-.21,2.34],[.22,2.69],[.81,2.87],[1.16,3.19]],.04,1.16,1,.033);
  runner([[-1.32,.34],[-1.56,.87],[-1.73,1.49],[-1.53,2.02],[-1.65,2.68],[-1.55,3.29],[-1.84,3.94]],.029,1.21);
  runner([[-1.72,1.52],[-1.24,1.94],[-1.35,2.47],[-1.21,3.02],[-.82,3.58],[-.85,3.98]],.024,1.12,1,.055);
  runner([[-1.01,2.19],[-.52,2.61],[-.37,3.15],[.16,3.43],[.88,3.67],[1.34,3.53],[1.72,3.13],[1.74,2.62]],.027,1.24,1,.019);
  runner([[-.69,3.4],[-.3,3.73],[.23,3.88],[.65,3.96],[1.1,3.85],[1.55,3.87],[1.89,3.65]],.023,1.23,1,.052);
  runner([[-.22,2.2],[.02,2.1],[.35,2.07],[.66,1.75],[.57,1.31]],.016,1,1,.008,true);
  runner([[-1.04,.82],[-.7,.82],[-.52,1.12],[-.2,1.23],[.23,1.12]],.015,.74);
  runner([[-1.34,.15],[-1.59,.31],[-1.82,.78]],.013,1);
  runner([[-1.28,.43],[-.95,.33],[-.56,.48],[-.19,.47],[.12,.33]],.01,.89);
  runner([[.37,3.61],[.21,3.31],[.27,2.99],[.47,2.72],[.49,2.48]],.011,1.04,1,.081);
  runner([[1.18,3.72],[1.34,3.21],[1.26,2.9],[1.33,2.47],[1.19,2.07]],.013,.96,1,.074,true);
  runner([[-1.67,2.16],[-1.89,2.59],[-1.86,3.19]],.009,.92);
  runner([[-.98,2.59],[-.71,2.06],[-.46,1.97],[-.59,1.65]],.013,.97,1,.1);
  runner([[-.19,3.36],[-.09,3.03],[-.28,2.52]],.014,1.14,1,.107);
  runner([[-1.39,1.43],[-1.25,2.16],[-1.49,2.64],[-1.26,3.24],[-1.34,3.87]],.016,1.25,1,.069);
  runner([[-1.09,1.68],[-.91,1.95],[-.71,2.51],[-.87,3.07],[-.66,3.71]],.016,1.24,1,.008);
  runner([[-1.32,1.37],[-.89,1.08],[-.65,1.42],[-.64,1.88]],.015,1.04,1,.027);
  runner([[-1.58,3.28],[-1.13,3.56],[-.32,3.69],[.21,3.63],[1.04,3.23]],.012,1.1,1,.089);
  runner([[-1.35,.17],[-1.5,.82],[-1.62,1.39],[-1.76,1.64]],.016,1.2,1,.044);
  for(const [x,drop] of [[-1.68,1.36],[-.83,.67],[-.57,1.76],[.17,.63],[.68,1.14],[1.56,.69]]) {
    const arch=new THREE.CatmullRomCurve3([V(x-.09,3.74,.241),V(x-.02,4.03,.23),
      V(x,4.045,.034),V(x+.04,4.03,-.21),V(x,3.85,-.24)]);
    stem(arch.getPoints(9),.014,4,.8);
    for(let i=0;i<5;i++)leaf(arch.getPointAt(.12+i*.157),range(-2.3,2.3),.164,pick(sun),i<3?1:-1);
    runner([[x,3.94],[x+.14,3.97-drop*.39],[x-.12,3.92-drop*.76],[x-.117,3.97-drop]],.014,.99,-1);
  }
  for(const part of [clay,stone,bark,leaves])part.end();
  return group;
}
