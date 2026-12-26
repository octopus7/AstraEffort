import * as THREE from 'three';

// 성벽 직선 | ashlar stretcher. Repeat every 4 m along X, center Z = 0.
// The walking surface is Y = 4. The .5 m courses and flush 1 m ends
// also accept the separate parapet. Ground-center origin, front is +Z.
export const view = [.55,.344,1];

function bedding(R) {
  // Loose brushwork follows the sediment. Pockets of shell inclusions
  // and short fractures are painted into the same 16-swatch sheet.
  const c = document.createElement('canvas'), w = 320, h = 160;
  c.width = 4*w; c.height = 4*h;
  const b = c.getContext('2d');
  function line(points, pen, width) {
    b.beginPath(); points.forEach(([x,y],i)=>i ? b.lineTo(x,y) : b.moveTo(x,y));
    b.strokeStyle = pen; b.lineWidth = width; b.stroke();
  }
  function dab(x,y,a,d,ink,tilt=0) {
    b.fillStyle=ink; b.beginPath(); b.ellipse(x,y,a,d,tilt,0,Math.PI*2); b.fill();
  }
  for(let i=0;i<16;i++){
    b.save(); b.translate((i%4)*w, Math.floor(i/4)*h);
    b.beginPath(); b.rect(0,0,w,h); b.clip();
    const g=b.createLinearGradient(0,0,19,h);
    g.addColorStop(0,'#fffefc'); g.addColorStop(.48,'#f3f1ec'); g.addColorStop(1,'#dedbd6');
    b.fillStyle=g; b.fillRect(0,0,w,h);
    const tilt=(R()-.5)*.3;
    for(let k=0;k<34;k++){
      const x=R()*w,y=R()*h,a=10+R()*140,d=2+R()*30;
      b.fillStyle=R()<.5 ? 'rgba(144,123,91,.039)' : 'rgba(255,255,255,.20)';
      b.beginPath();
      for(let j=0;j<10;j++) {
        const ang=j*Math.PI/5, dx=a*Math.cos(ang)*(.6+.4*R());
        b.lineTo(x+dx,y+tilt*dx+d*Math.sin(ang)*(.4+.6*R()));
      }
      b.fill();
    }
    for(let j=0;j<25;j++) {
      const x=R()*w,y=h*R(),len=5+R()*58;
      line([[x,y],[x+len*.5,y+tilt*len*.5+R()*3],[x+len,y+tilt*len]],'rgba(121,108,87,.071)',R()*2+.45);
    }
    for(let j=0;j<21;j++) {
      const x=w*R(),y=h*R();
      for(let n=0;n<3+R()*6;n++) {
        const a=.5+R()**3*3.8, dy=y+(R()-.5)*13,dx=x+(R()-.5)*45;
        dab(dx,dy+.85,a,a*.6,'rgba(255,255,255,.69)',tilt-.2);
        dab(dx,dy,a,a*.52,'rgba(111,96,79,.23)',tilt-.2);
      }
    }
    if(i>3 && i%4===1) {
      const dir=R()>.5 ? 1 : -1, dx=R()>.5?1:-1;
      let x=44+R()*217,y=dir>0?0:h;
      for(let j=0;j<8;j++){
        const a=x+dx*(R()-.3)*23,d=y+dir*(4+R()*8),s=2.9-.32*j;
        line([[x+s*.6,y+1],[a+s*.6,d+1]],'rgba(255,255,255,.88)',s);
        line([[x,y],[a,d]],'rgba(76,61,52,.47)',s);
        if(j===3) line([[x,y],[x-14*dx,y+3*dir],[x-27*dx,y+17*dir]],'rgba(96,88,72,.35)',1.3);
        x=a;y=d;
      }
    }
    if(i<4) {
      const wash=b.createLinearGradient(0,h*.48,0,h);
      wash.addColorStop(0,'rgba(75,85,57,0)'); wash.addColorStop(1,'rgba(68,81,47,.53)');
      b.fillStyle=wash; b.fillRect(0,0,w,h);
      for(let t=0;t<5;t++){
        const x=R()*w,y=h-11-R()**2*68;
        const ink=R()<.22?'rgba(193,155,72,.61)':'rgba(141,152,103,.56)';
        for(let j=0;j<22;j++){
          const a=R()*Math.PI*2, len=R()**1.3,d=1+(1-len)*R()*7;
          const u=x+len*32*Math.cos(a),v=y+len*20*Math.sin(a);
          dab(u,v+.9,d+1,d*.9,'rgba(106,118,82,.42)',a);
          dab(u,v-.6,d,d*.8,ink,a);
        }
      }
    }
    b.restore();
  }
  const t=new THREE.CanvasTexture(c);
  t.name='Limestone beds, shell pockets and hairlines'; t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4; return t;
}

export function createProp() {
  let seed = 970003;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();
  root.name='성벽 직선';
  const core = new THREE.Mesh(new THREE.BoxGeometry(3.93,3.922,.813),
    new THREE.MeshStandardMaterial({name:'Recessed warm lime mortar',color:0x514a43, roughness:1}));
  core.position.y=1.991; root.add(core);
  const P=[],N=[],C=[],U=[];
  const vec = (x,y,z)=>new THREE.Vector3(x,y,z);
  const tint = (col,f)=>col.clone().multiplyScalar(f);
  const stone = (low,high,row,index,depth,base)=>{
    const w=high-low, h=(row===7||row===0)?.491:.482, x=(low+high)/2, y=.25+.5*row+(row===7?.0045:row===0?-.0045:0);
    const mirror=R()<.5;
    const sheet=row===0?index:4+(row*5+index*7)%12, dent=Math.floor(R()*4), vtx=[];
    function point(u,v,dx,dy,chip=0) {
      vtx.push({u,v,dx,dy,chip, wear:R()*.015,seed:R()});
    }
    // Counterclockwise contour. Each of the cuts travels through three
    // progressively wider bevel rings, so nicks cast real, shallow shadows.
    for(let side=0;side<4;side++){
      let len=side%2?h:w;
      function cut(t,d=0){
        if(side===0) point(t,0,0,1,d);
        if(side===1) point(w,t,-1,0,d);
        if(side===2) point(w-t,h,0,-1,d);
        if(side===3) point(0,h-t,1,0,d);
      }
      cut(.035+R()*.043);
      if((side===dent || R()<.29) && len>.39){
        const c=.161+(len-.322)*R(), a=.022+R()*.023, d=.01+R()*.032;
        cut(c-a*1.55);cut(c-a*.46,d*.82);cut(c+a*.37,d);cut(c+a*1.38);
      } else cut(len*(.41+R()*.18));
      cut(len-.033-R()*.043);
    }
    function vertex(p,c,uv,n) {return {p,c,uv,n};}
    function tri(A,B,D,flip=false,mix=0) {
      if(flip) [A,D]=[D,A];
      const normal=B.p.clone().sub(A.p).cross(D.p.clone().sub(A.p)).normalize();
      for(const a of [A,B,D]) {
        P.push(...a.p.toArray());
        const n=normal.clone();
        if(a.n && mix) n.lerp(a.n,mix).normalize();
        N.push(...n.toArray()); C.push(a.c.r,a.c.g,a.c.b);
        U.push(((sheet%4)+.025+.95*(mirror ? 1-a.uv[0] : a.uv[0]))/4, (3-Math.floor(sheet/4)+.025+.95*a.uv[1])/4);
      }
    }
    const borders=[];
    for (const sign of [1,-1]){
      const z=depth-(row===7 ? 0:R()*.009);
      const rings=[0,1,2,3].map(k=>vtx.map(({u,v,dx,dy,chip,wear,seed})=>{
        const f=[0,.012,.030,.045][k]+wear*[0,.4,.8,1][k];
        const a=f+chip*[.12,.43,.87,1.12][k];
        const shiftX=(u<w*.5?1:-1)*Math.max(0,f-Math.min(w-u,u)*.62);
        const shiftY=(v<h*.5?1:-1)*Math.max(0,f-Math.min(h-v,v)*.62);
        const px=low+u+(dx?dx*a:shiftX),py=y-h/2+v+(dy?dy*a:shiftY);
        const pz=z-[.07,.032,.008,0][k]-(1-seed)*[.004,.01,.008,.004][k]-chip*[.28,.54,.32,0][k];
        const color=tint(base,[.55,.84,1.085,1][k]*(.96+seed*.076)*(1-chip*3));
        const nm=vec(-dx,-dy,sign*[.04,.48,1.1,10][k]).normalize();
        return vertex(vec(px,py,sign*pz),color,[(px-low)/w,(py-y)/h+.5],nm);
      }));
      borders.push(rings[0]);
      const center=vertex(vec(x,y,sign*z),tint(base,1.033),[.5,.5],vec(0,0,sign));
      for(let i=0;i<vtx.length;i++){
        const j=(i+1)%vtx.length;
        for(let k=0;k<3;k++) {
          const a=rings[k],b=rings[k+1];
          tri(a[i],a[j],b[j],sign<0,.53);tri(a[i],b[j],b[i],sign<0,.53);
        }
        tri(rings[3][i],rings[3][j],center,sign<0,.84);
      }
    }
    for(let i=0;i<vtx.length;i++){
      const j=(i+1)%vtx.length;
      const a=borders[0][i], b=borders[0][j], c=borders[1][j], d=borders[1][i];
      const horizontal=Math.abs(a.p.x-b.p.x)>Math.abs(a.p.y-b.p.y);
      const side = pt => vertex(pt.p,tint(base,horizontal && pt.p.y>y ? 1.03 : .86),
        [horizontal?(pt.p.x-low)/w:(pt.p.y-y)/h+.5,pt.p.z+.5]);
      tri(side(a),side(d),side(c));tri(side(a),side(c),side(b));
    }
  };
  const shades=[0xaba593,0xa49d8e,0xaaa594,0xb6ae9b,0x928e82,0x9e9a8f,0xb1ab9c,0xa49e90,0xb0a796];
  for(let row=0;row<8;row++){
    const count=row%2?5:4, ends=[-2];
    for(let i=1;i<count;i++) ends.push(-2+i-(row%2)*.5+(R()-.5)*.23);
    ends.push(2);
    for(let i=0;i<count;i++) {
      const col=new THREE.Color(shades[Math.floor(R()*shades.length)]);
      if(row===0) col.lerp(new THREE.Color(0x757768),.26);
      if(row===7) col.lerp(new THREE.Color(0xbfb8a4),.44);
      const d=row===7?.5:row===0?.493:.466+R()*.025;
      stone(ends[i]+(i===0?0:.0065),ends[i+1]-(i===count-1?0:.0065),row,i,d,col);
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [key,data,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])
    geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  root.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
    name:'Dressed warm limestone with worn arrises', color:0xe2e4e9, map:bedding(R), vertexColors:true, roughness:.89
  })));
  return root;
}
