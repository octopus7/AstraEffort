import * as THREE from 'three';

// 개킨 양모 이불. A continuous, doubled wool cloth concertina-folded into
// four layers; the finished package measures about 69 x 56 x 19 cm.
export const view=[.91,.73,1];
const {PI,sin,cos,pow,exp,abs}=Math;
const V=(...args)=>new THREE.Vector3(...args);
const clamp=x=>Math.min(1,Math.max(0,x));
const sq=x=>x*x;

function weave(random) {
  const canvas=document.createElement('canvas');
  const w=canvas.width=1536,h=canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#ba4737';
  g.fillRect(0,0,w,h);
  // Interlaced warp and weft, with smaller accent threads beside the broad sett.
  const dyes=[
    [0,94,'#612f39',.57],[0,66,'#273c49',.71],[0,46,'#152f38',.47],
    [-25,5,'#e5be82',.56],[25,5,'#e5be82',.56],[0,8,'#c9984b',.8],
    [-53,7,'#54232a',.63],[53,7,'#54232a',.63],
    [-62,3,'#eccb95',.77],[62,3,'#eccb95',.77],
    [128,49,'#862832',.35],[128,13,'#ffddac',.83],
    [110,4,'#e7a546',.86],[146,4,'#e7a546',.86]
  ];
  for(const [offset,size,tint,weight] of dyes) {
    g.fillStyle=tint;
    g.globalAlpha=weight;
    for(let i=0;i<=6;i++) g.fillRect(i*256+offset-size/2,0,size,h);
    g.globalAlpha=weight*.79;
    for(let i=0;i<=2;i++) g.fillRect(0,i*256+offset-size/2,w,size);
  }
  g.globalAlpha=1;
  // Wine-red selvedge straddles the round shoulders at both sides of the fold.
  for(const center of [0,w/2,w]) {
    g.fillStyle='#6d2c30';g.fillRect(center-39,0,78,h);
    g.fillStyle='#983e30';g.fillRect(center-30,0,60,h);
    for(const s of [-1,1]) {
      g.fillStyle='#dfa957';g.fillRect(center+s*33-2,0,4,h);
      g.fillStyle='#eac18c';g.fillRect(center+s*19-1,0,2,h);
    }
  }
  // Fine two-over-two twill and slubs in the wool yarn.
  g.lineWidth=1.35;
  for(let row=0;row<h;row+=16) {
    const dir=row%32===0?1:-1;
    for(const [dx,tint] of [[0,'#fff5d72c'],[2,'#21162822']]) {
      g.strokeStyle=tint;
      g.beginPath();
      for(let x=-22;x<w+22;x+=4) {
        g.moveTo(x+dx,row);g.lineTo(x+dx+dir*16,row+16);
      }
      g.stroke();
    }
  }
  for(let i=0;i<4600;i++) {
    const x=random()*w,y=random()*h;
    g.fillStyle=i%3?'#ffe9c313':'#2c112619';
    g.fillRect(x,y,random()*8+1,random()*1.8+.6);
  }
  g.lineCap='round';
  for(const cx of [0,w*.5,w]) {
    for(let j=0;j<21;j++) {
      const x=cx+1.6*sin(j*2.85),y=j*h/21+3;
      for(const [dx,dy,width,color] of [[1,1.8,4.2,'#592321'],[0,0,2.7,'#e2b574']]) {
        g.lineWidth=width;g.strokeStyle=color;
        g.beginPath();g.moveTo(x+dx-1.2,y+dy);g.lineTo(x+dx+1.2,y+dy+14);g.stroke();
      }
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=6;
  texture.name='Heathered madder tartan • broken twill';
  return texture;
}

export function createProp() {
  const blanket=new THREE.Group();
  blanket.name='개킨 양모 이불';
  let seed=420383;
  function random() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const between=(a,b)=>a+random()*(b-a);
  function textile(name,map=null) {
    const points=[],colors=[],uv=[],ids=[];
    function vertex(p,shade,u,t) {
      points.push(p.x,p.y,p.z);
      uv.push(u,t);
      colors.push(shade.r,shade.g,shade.b);
      return points.length/3-1;
    }
    function quad(a,b,c,d,flip=false) {
      if(flip) ids.push(a,c,b,a,d,c);
      else ids.push(a,b,c,a,c,d);
    }
    function finish() {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(ids);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({map,roughness:1,vertexColors:true,side:THREE.DoubleSide});
      mat.name=name;
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=name;blanket.add(mesh);
    }
    return {vertex,quad,finish};
  }
  const wool=textile('Madder and indigo • brushed wool',weave(random));
  const seam=textile('Madder selvedge • blanket binding');
  const yarn=textile('Oatmeal wool • buttonhole stitch and hand-twisted fringe');
  const width=.332, bevel=.019, half=.0208, turn=.022;
  const startZ=.201,endZ=.219,y0=.021;
  // The same displacement is applied to all four folds so the top layer
  // keeps the compression marks of the soft bundle underneath it.
  function drape(x,y,z) {
    const u=x/width,lift=clamp(y/.17),edge=pow(abs(u),5);
    const dx=.0041*sin(z*16+2*y)+.0063*cos(y*34+z*2.5)+.0025*sin(30*z+29*y)
      +.012*lift*z+.0044*pow(u,3)*cos(z*19+10*y);
    const valley=.048*exp(-sq((x-.103-.088*z)/.041))+.038*exp(-sq((x+.184+.05*z)/.032));
    const compression=.995+.061*cos(x*11+.6)*cos(z*8)+.023*sin(32*x+4*z)
      +.011*sin(55*x+13*z)+.015*cos(z*27+x*4)-valley;
    const dy=.0045*edge*sin(z*24+31*y+x*7)*lift+.0018*sin(62*x-8*z)*lift;
    const dz=.006*cos(x*14+y*17)+.004*sin(28*x-16*y)+.002*cos(57*x+13*y)
      -.013*edge*Math.tanh(z*20)+.018*lift*u;
    return V(x+dx,Math.max(0,y*compression+dy),z+dz);
  }

  // Path down the centre of the cloth, from the lower fringe to the upper.
  const path=[];
  const place=(y,z,dy,dz)=>{
    const last=path.at(-1);
    const s=last?last.s+Math.hypot(last.y-y,last.z-z):0;
    path.push({y,z,dy,dz,s});
  };
  function straight(y,z0,z1,n) {
    for(let i=path.length?1:0;i<=n;i++) place(y,z0+(z1-z0)*i/n,0,Math.sign(z1-z0));
  }
  function bend(y,z,direction) {
    for(let i=1;i<=10;i++) {
      const a=i*PI/10;
      place(y+turn*(1-cos(a)),z+direction*turn*sin(a),sin(a),direction*cos(a));
    }
  }
  straight(y0,startZ,-.195,14);
  bend(y0,-.195,-1);
  straight(y0+turn*2,-.195,.192,14);
  bend(y0+turn*2,.192,1);
  straight(y0+turn*4,.192,-.21,15);
  bend(y0+turn*4,-.21,-1);
  straight(y0+turn*6,-.21,endZ,17);
  for(let i=1;i<=7;i++) {
    const a=i*.157;
    place(y0+6*turn-.046*(1-cos(a)),endZ+.046*sin(a),-sin(a),cos(a));
  }
  const total=path.at(-1).s;
  const rows=[],section=[];
  // Along X the outer edge of the doubled cloth is pillowed, not a flat extrusion.
  for(let i=0;i<=4;i++) {
    const a=(1-i/4)*PI*.5;
    section.push([-width+bevel-bevel*sin(a),cos(a)]);
  }
  for(let i=1;i<31;i++) section.push([(width-bevel)*(2*i/31-1),1]);
  for(let i=0;i<=4;i++) {
    const a=i*PI/8;
    section.push([width-bevel+bevel*sin(a),cos(a)]);
  }
  const n=section.length-1;
  function point(p,x,ratio) {
    const bulge=(1+.024*sin(x*16+p.z*9)+.012*cos(52*x+7*p.y))*(1-.082*pow(abs(x/width),6));
    const edge=Math.min(p.s,total-p.s);
    const r=ratio*half*bulge*(.78+.22*clamp(edge/.047));
    return drape(x,p.y+p.dz*r,p.z-p.dy*r);
  }
  function value(p,x,t) {
    const buried=Math.abs(p.dz*t);
    const visibleTop=p.y>.137 && p.dz*t>0;
    const shade=visibleTop?.99:1-.65*buried;
    const edge=.82+.18*clamp(Math.min(p.s,total-p.s)/.028);
    return new THREE.Color(0xfff7ee).multiplyScalar(shade*edge*(.89+.08*cos(x*13+p.z*9)+.08*p.y/.18));
  }
  for(const p of path) {
    const row=[];
    for(let i=0;i<=2*n;i++) {
      const [x,ratio]=section[i<=n?i:2*n-i];
      const k=i<=n?ratio:-ratio;
      const index=i<=n?i:2*n-i;
      const transverse=index<4?.022*index/4:index>n-4?.5-.022*(n-index)/4:.25+.228*x/(width-bevel);
      const u=i<=n?transverse:1-transverse;
      row.push(wool.vertex(point(p,x,k),value(p,x,k),u,p.s/.449+.162));
    }
    const before=rows.at(-1);
    if(before) for(let i=0;i<2*n;i++) wool.quad(before[i],row[i],row[i+1],before[i+1]);
    rows.push(row);
  }
  // Cushioned bound edges curl back under the tartan without a sharp cut.
  const opening=[path[0],path.at(-1)];
  function edgePoint(p,x,a,sign) {
    const t=cos(a);
    const side=(abs(x)-width+bevel)/bevel;
    const taper=side>0?Math.sqrt(Math.max(0,1-side*side)):1;
    const sideOffset=half*.72*sin(a)*taper*sign;
    return point({...p,y:p.y+p.dy*sideOffset,z:p.z+p.dz*sideOffset},x,t*taper);
  }
  for(let j=0;j<2;j++) {
    const p=opening[j],sign=j?1:-1;
    let old=[];
    for(let i=0;i<=7;i++) {
      const row=[],a=PI*i/7;
      for(let k=0;k<section.length;k++) {
        const x=section[k][0],pt=edgePoint(p,x,a,sign);
        const c=new THREE.Color(0x9a392d).multiplyScalar(.69+.22*sin(a)+.09*cos(31*x));
        row.push(seam.vertex(pt,c,k/n,i/7));
        if(i&&k) seam.quad(old[k-1],row[k-1],row[k],old[k],j===0);
      }
      old=row;
    }
  }
  // Bundles and stitching are batched into the same yarn mesh.
  function thread(pts,radii,base,sides=5) {
    const xAxis=V(1,0,0);
    let prev=[];
    for(let i=0;i<pts.length;i++) {
      const tangent=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      const v=tangent.clone().cross(xAxis).normalize(),u=v.clone().cross(tangent);
      const row=[];
      for(let j=0;j<sides;j++) {
        const a=PI*2*j/sides+i*.18;
        const pt=pts[i].clone().addScaledVector(u,radii[i]*cos(a)).addScaledVector(v,radii[i]*sin(a));
        const shade=.9+.08*sin(a+i)+.09*cos(3*a+.5*i);
        row.push(yarn.vertex(pt,new THREE.Color(base).multiplyScalar(shade),j/sides,i/(pts.length-1)));
      }
      if(i) for(let j=0;j<sides;j++) {
        const k=(j+1)%sides;
        yarn.quad(prev[j],prev[k],row[k],row[j]);
      }
      prev=row;
    }
  }
  for(let k=0;k<2;k++) {
    const p=opening[k],dir=k?1:-1;
    const bundles=25;
    for(let j=0;j<bundles;j++) {
      const x=(j-(bundles-1)*.5)*.0256;
      const root=edgePoint(p,x,PI*.5,dir);
      const yBase=p.y, zBase=p.z;
      const fx=between(-.013,.01)+.008*sin(x*19);
      const length=between(.047,.066);
      const tint=j%6===3?0xb68950:0xd3af78;
      const knot=k?drape(x+fx*.12,yBase-.022,zBase+.012):drape(x+fx*.12,.015,zBase+.023);
      const lead=root.clone().add(V(0,k?.005:0,-.004));
      thread([lead,root,knot,mix(knot,root,-.55)],[.0046,.0066,.0082,.0056],tint,6);
      for(const s of [-1,0,1]) {
        const points=[knot];
        const len=length*between(.88,1.1);
        for(let l=1;l<=5;l++) {
          const t=l/5;
          const sx=x+fx*(.14+t*.86)+s*(.002+.0051*t)+.0022*sin(8*t+j+s)+(k?0:.006*t*sin(j));
          const y=k?yBase-.022-len*t:.015-.01*sin(t*PI*.59);
          const z=k?zBase+.012+.012*sin(t*2.3)+.0025*cos(j+6*t+s):zBase+.023+len*t*(.62+.13*sin(j*1.7));
          points.push(drape(sx,y,z));
        }
        thread(points,[.0035,.0038,.0034,.0035,.0028,.00025],s===0?tint:s>0?0xbe9563:0xeacb92);
      }
      if(k) {
        const arc=[];
        for(let i=0;i<=4;i++) arc.push(edgePoint(p,x+.011,.06+PI*.85*i/4,dir));
        thread(arc,[.0015,.00185,.00195,.00185,.0015],0xf7dda9);
      }
    }
  }
  wool.finish();seam.finish();yarn.finish();
  const bounds=new THREE.Box3().setFromObject(blanket);
  const origin=bounds.getCenter(new THREE.Vector3());
  for(const child of blanket.children) child.geometry.translate(-origin.x,-bounds.min.y,-origin.z);
  return blanket;
}

function mix(a,b,t) { return a.clone().lerp(b,t); }
