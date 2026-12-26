import * as THREE from 'three';

// 장작더미 • billets about 72 cm long, stacked with the cut ends along Z.
export const view = [0.74, 0.46, 1];

function sequence(s) {
  return () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296);
}

function growthRings() {
  const rand = sequence(5859);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const g = canvas.getContext('2d');
  for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) {
    g.save();
    g.translate(128 + u*256,128 + v*256);
    g.beginPath(); g.rect(-128,-128,256,256); g.clip();
    g.fillStyle = '#ffdb96'; g.fillRect(-128,-128,256,256);
    g.translate(rand()*25-12,rand()*25-12);
    g.rotate(rand()*6.28);
    const f = rand()*6.28, h = rand()*6.28;
    function pt(a,r) {
      const d = r*(1+.034*Math.sin(3*a+f)+.024*Math.cos(5*a+h)+.011*Math.cos(9*a+f));
      return [1.04*d*Math.cos(a), .98*d*Math.sin(a)];
    }
    function arc(radius,start,end,fill,stroke,width) {
      g.beginPath();
      for(let i=0;i<=96;i++)g.lineTo(...pt(start+(end-start)*i/96,radius));
      if(fill){g.fillStyle=fill;g.fill();}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
    }
    const r0 = 95+rand()*10;
    arc(r0,0,6.29,'#f4bf77','#edb069',2.5);
    arc(r0*.73,0,6.29,'#e6a360',null);
    arc(r0*.39,0,6.29,'#d79050',null);
    const count = 4 + ((2*u + v)%3);
    for(let j=0;j<count;j++){
      const r = r0*(1-.95*j/count)-rand()*6, a = rand()*6.28;
      arc(r,a,a+4.7+rand()*1.6,null,'#ac5e32a6',2.4+rand()*1.7);
      arc(r-2,a+.1,a+3.35,null,'#ffe3a791',1.9);
      arc(r-6,a+3,a+6,null,'#a95c3548',1.1);
    }
    arc(7,0,6.29,'#a35934',null);
    for(let j=0;j<38;j++){
      const a=rand()*6.28, r=rand()*114;
      arc(r,a,a+.15+rand()*.25,null,'#ffefbd53',1.1);
    }
    for(let j=0;j<3;j++) {
      g.rotate(1.5+rand()*1.5);
      const l=j===0?24+rand()*30:67+rand()*23;
      g.beginPath();
      g.moveTo(140,-8);g.lineTo(94,-2.5);g.lineTo(77,3);
      g.lineTo(l,1);g.lineTo(80,7);g.lineTo(96,3);g.lineTo(140,7);
      g.fillStyle='#783b24';g.fill();
      if(j===0){
        g.beginPath();g.moveTo(90,2);g.lineTo(72,-4);g.lineTo(60,-19);
        g.lineTo(77,-5);g.lineTo(94,0);g.fill();
      }
    }
    g.restore();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.name = 'Cross-grain and drying checks';
  return t;
}

export function createProp(){
  const root = new THREE.Group();
  root.name = '장작더미';
  const rand=sequence(12385), rr=(a,b)=>a+rand()*(b-a);
  const V=(...a)=>new THREE.Vector3(...a);
  const C=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
  function batch(name,roughness,map=null){
    const p=[],colors=[],uv=[];
    const vertex=(v,c,t)=>{
      p.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);uv.push(...(t??[v.x+v.y,v.z]));
    };
    return {
      triangle(a,b,c,t,u,v,w){
        vertex(a,t,u);vertex(b,t,v);vertex(c,t,w);
      },
      quad(a,b,c,d,t,s=t) {
        vertex(a,t);vertex(b,t);vertex(c,s);vertex(a,t);vertex(c,s);vertex(d,s);
      },
      emit(){
        const g = new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.computeVertexNormals();
        const m = new THREE.MeshStandardMaterial({vertexColors:true,roughness,map});
        m.name=name;
        const mesh = new THREE.Mesh(g,m); mesh.name=name; root.add(mesh);
      }
    };
  }
  const bark=batch('Rough chestnut bark and cleft edges',.91);
  const ends=batch('Air-dried honey heartwood',.81,growthRings());
  let number=0;
  function billet(x,y,z,r,len,cutAngle,cutDepth){
    const id=number++, n=14, spin=rr(-.21,.21);
    const na=Math.cos(cutAngle),nb=Math.sin(cutAngle);
    const poly=[];
    for(let i=0;i<n;i++){
      const a=spin+2*Math.PI*i/n, w=rr(.956,1.05);
      poly.push(V(w*Math.cos(a),w*Math.sin(a),0));
    }
    // Intersect the bark profile with a splitting plane. The cleft stays
    // planar across the sapwood, with no ring of dark bark on that edge.
    let outline=[];
    const dist=p=>na*p.x+nb*p.y-cutDepth;
    for(let i=0;i<n;i++){
      const a=poly[i],b=poly[(i+1)%n], da=dist(a), db=dist(b);
      if(da<=0)outline.push(a);
      if(da*db<0) outline.push(a.clone().lerp(b,da/(da-db)));
    }
    const count=outline.length, onCut=p=>Math.abs(dist(p))<1e-5;
    const slopeX=rr(-.14,.14), slopeY=rr(-.12,.12);
    const bowX=rr(-.045,.045),bowY=rr(-.035,.035), lean=rr(-.095,.095);
    const taper=rr(-.075,.075), phase=rr(0,6.28);
    function pos(q,t){
      const bulge=Math.sin(Math.PI*t);
      const size=r*(1+taper*(t-.5)+.012*bulge);
      return V(x+q.x*size+r*(bulge*bowX+lean*(t-.5)),
        y+q.y*size+r*bulge*bowY,z+len*(t-.5)+r*(q.x*slopeX+q.y*slopeY));
    }
    const core=outline.map(q=>{
      const k=rr(.831,.895), p=q.clone().multiplyScalar(k);
      if(onCut(q)){p.x+=na*cutDepth*(1-k);p.y+=nb*cutDepth*(1-k);}
      return p;
    });
    const base=['#85482c','#693c2c','#955431','#674333','#945835','#66372a'][id%6];
    const value=rr(.75,1.1);
    const faceTint=[0xfff7ed,0xf3dcca,0xf5d5b5,0xfff6e1][id%4];
    for(let end=0;end<2;end++){
      const ix=(id*5+end*4)%9, cx=ix%3, cy=Math.floor(ix/3);
      const tex=q=>[(cx+.5+.448*q.x)/3,(cy+.5+.448*q.y)/3];
      const o=V(0,0,0),center=pos(o,end), tint=C(faceTint,value);
      for(let i=0;i<count;i++){
        const j=(i+1)%count, a=end?core[i]:core[j],b=end?core[j]:core[i];
        ends.triangle(center,pos(a,end),pos(b,end),tint,tex(o),tex(a),tex(b));
      }
    }
    const tracks=[.016,.23,.49,.75,.984];
    for(let i=0;i<count;i++){
      const j=(i+1)%count, a=outline[i], b=outline[j];
      const split=onCut(a)&&onCut(b);
      const skin=C(split?'#e9a662':base,value*rr(.78,1.18));
      const normal=V(b.y-a.y,a.x-b.x,0).normalize();
      const point=(u,t,h=0)=>pos(a.clone().lerp(b,u),t).addScaledVector(normal,h*r);
      const shade=.85+.14*Math.sin(i*2.7+phase);
      for(let k=0;k<tracks.length-1;k++){
        const t0=tracks[k],t1=tracks[k+1];
        bark.quad(point(0,t0),point(1,t0),point(1,t1),point(0,t1),
          skin.clone().multiplyScalar(.88+.12*Math.sin(Math.PI*t0)),skin);
      }
      for(let end=0;end<2;end++){
        const t=end?.984:.016;
        const al=pos(core[i],end), ar=pos(core[j],end);
        const left=point(0,t),right=point(1,t);
        const color=split?C('#ffce82'):skin.clone().multiplyScalar(1.17);
        if(end)bark.quad(left,right,ar,al,color);
        else bark.quad(al,ar,right,left,color);
      }
      // Taper the woodfibres and sweep them around the subtle bow of the log.
      const streaks=split?11:3;
      const knotU=.45+.18*Math.sin(id*3), knotT=.46+.17*Math.cos(id*4);
      for(let k=0;k<streaks;k++){
        const u=(k+rr(.21,.74))/streaks;
        const widest=rr(.11,.31)/streaks;
        const t0=rr(.018,.55), t1=rr(t0+.13,.982);
        const col=skin.clone().multiplyScalar(k%2===0?(split?.71:.52)*shade:rr(1.25,1.55));
        const side=(t,sign)=>{
          const w=widest*Math.sin(t*Math.PI);
          const tPos=t0+t*(t1-t0);
          const bend=split ? .103*Math.sign(u-knotU)*Math.exp(-45*(tPos-knotT)**2-14*(u-knotU)**2) : 0;
          return point(u+w*sign+Math.sin(phase+5*t)*widest*.59+bend, tPos,.007);
        };
        const start=side(0,0),l=side(.33,-1),m=side(.33,1),p=side(.69,1),q=side(.69,-1);
        bark.triangle(start,m,l,col);
        bark.quad(l,m,p,q,col);bark.triangle(q,p,side(1,0),col);
      }
      if(split && id%4!==1){
        const rings=[[.135,.081,.011,1.14],[.098,.067,.016,.67],[.073,.052,.021,.84],[.045,.037,.025,.42],[.018,.019,.028,.28]];
        for(const [w,h,d,s] of rings){
          const at=a=>point(knotU+w*Math.cos(a)*(.92+.21*Math.sin(a)),knotT+h*Math.sin(a),d);
          for(let k=0;k<16;k++)
            bark.triangle(point(knotU,knotT,d),at(k*Math.PI/8),at((k+1)*Math.PI/8),skin.clone().multiplyScalar(s));
        }
      }
      if(!split){
        const t0=.09+.16*Math.cos(i+phase)**2, t1=.86-.16*Math.cos(i*3+phase)**2;
        const u=.4+.12*Math.sin(i*2+phase);
        const a0=point(u-.17,t0,.004),a1=point(u+.02,t0-.049,.004);
        const b0=point(u-.28,t0+.17,.004),b1=point(u+.13,t0+.14,.045),b2=point(u+.41,t0+.15,.004);
        const c0=point(u-.12,t1-.05,.004),c1=point(u+.16,t1-.075,.028),c2=point(u+.27,t1-.1,.004);
        const d=point(u+.01,t1,.004),hi=skin.clone().multiplyScalar(1.25),lo=skin.clone().multiplyScalar(.66);
        bark.quad(a0,a1,b1,b0,hi);bark.triangle(a1,b2,b1,lo);
        bark.quad(b0,b1,c1,c0,hi);bark.quad(b1,b2,c2,c1,lo);
        bark.triangle(c0,c1,d,hi);bark.triangle(c1,c2,d,lo);
      }
    }
  }
  // Low broad base and irregular split crowns. Diameters include the bark.
  for(let row=0;row<5;row++){
    const count=6-row;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.223+rr(-.004,.004), y=.111+.19*row;
      let cutAngle=0,cut=2;
      if(!row){cutAngle=-Math.PI/2;cut=.92;}
      if(row===4){cutAngle=i===0?2.05:.72;cut=i===0?.42:.29;}
      if(row===2&&i===0 || row===3&&i===0){cutAngle=2.78;cut=.79;}
      if(row===1&&i===4 || row===3&&i===2){cutAngle=.49;cut=.71;}
      billet(x,y,rr(-.079,.079),rr(.114,.119),rr(.61,.83),cutAngle,cut);
    }
  }
  billet(.786,.103,.057,.118,.65,.85,.15);
  bark.emit();ends.emit();
  const box=new THREE.Box3().setFromObject(root);
  const center=box.getCenter(new THREE.Vector3());
  root.children.forEach(m=>m.geometry.translate(-center.x,-box.min.y,-center.z));
  return root;
}
