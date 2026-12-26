import * as THREE from 'three';

// 참나무 성목 • the root collar sits at (0,0,0), with a crown about 9 m wide.
export const view = [.36,.20,1];

export function createProp() {
  const tree = new THREE.Group();
  tree.name = '참나무 성목';
  const {sin,cos,PI,abs,sqrt} = Math, TAU=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=hex=>new THREE.Color(hex);
  const clamp=x=>Math.min(1,Math.max(0,x));
  let seed=586131;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const random=(a,b)=>a+(b-a)*rng();

  // A compact, seamless relief painting. Broad plates of bark buckle around
  // one another, with a dark cleft and a light lip on one side of each plate.
  function barkPainting() {
    const W=256,H=384,data=new Uint8Array(W*H*4);
    const lattice=(nx,ny)=>{
      const map=Array.from({length:nx*ny},rng);
      return (u,v)=>{
        const x=(u+4)*nx,y=(v+4)*ny,i=Math.floor(x),j=Math.floor(y);
        let a=x-i,b=y-j;
        a=a*a*(3-2*a); b=b*b*(3-2*b);
        const l=i%nx,r=(i+1)%nx,s=j%ny*nx,t=(j+1)%ny*nx;
        return (1-b)*((1-a)*map[s+l]+a*map[s+r])+b*((1-a)*map[t+l]+a*map[t+r]);
      };
    };
    const warp=lattice(7,3),rise=lattice(19,7),plates=lattice(23,5),chip=lattice(42,12);
    for(let j=0;j<H;j++) for(let i=0;i<W;i++) {
      const v=j/H,u=i/W+.046*warp(i/W,v)+.013*rise(i/W,v);
      const a=plates(u,v),f=chip(u,v),b=rise(u,v);
      const cleft=abs(a-.5+.16*(b-.5));
      const shade=.83+.13*a+.12*f-.20*clamp((.044-cleft)*34)
        -.12*clamp((.145-f)*9)+.10*clamp((.058-abs(cleft-.082))*24);
      const k=(j*W+i)*4;
      data[k]=Math.min(255,255*shade);
      data[k+1]=Math.min(255,255*shade*(.97+.045*f));
      data[k+2]=Math.min(255,255*shade*(.94+.083*f));
      data[k+3]=255;
    }
    const m=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
    m.name='Flowing oak fissures';
    m.colorSpace=THREE.SRGBColorSpace;
    m.wrapS=m.wrapT=THREE.RepeatWrapping;
    m.magFilter=THREE.LinearFilter; m.minFilter=THREE.LinearMipmapLinearFilter;
    m.generateMipmaps=true; m.needsUpdate=true;
    return m;
  }
  // Hand-layered dabs for the foliage, painted in overlapping fans. The
  // irregular shoulders and two values either side of the fold echo the
  // larger, three-dimensional leaves around the outline of each spray.
  function leafPainting() {
    const n=384,pix=new Uint8Array(n*n*4);
    let key=0x11c759;
    const rnd=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const k=(j*n+i)*4;
      pix[k]=174; pix[k+1]=193; pix[k+2]=189; pix[k+3]=255;
    }
    function dab(x,y,a,l,w,bright,tone) {
      const dx=sin(a),dy=-cos(a),r=Math.ceil(l*.69);
      const cx=x+dx*l*.46,cy=y+dy*l*.46;
      for(let j=Math.floor(cy-r);j<cy+r;j++) for(let i=Math.floor(cx-r);i<cx+r;i++) {
        const u=((i-x)*dx+(j-y)*dy)/l;
        if(u<=0||u>=1) continue;
        const v=((i-x)*dy-(j-y)*dx)/w;
        if(abs(v)>(1-3.93*(u-.50)*(u-.50))*(1+.09*cos(13*u))) continue;
        const k=(((j+n)%n)*n+((i+n)%n))*4;
        const value=bright*(.98-.067*u+(v>-.035?.039:-.025));
        pix[k]=Math.min(255,value*tone);
        pix[k+1]=Math.min(255,value);
        pix[k+2]=Math.min(255,value*(1.92-tone));
      }
    }
    for(let layer=0;layer<3;layer++) {
      const count=[340,220,77][layer];
      for(let i=0;i<count;i++) {
        const x=rnd()*n,y=rnd()*n,phi=(rnd()-.5)*2.4;
        const s=(.80+rnd()*.59)*[35,26,19][layer];
        const tone=.90+rnd()*.18;
        const warm=sin(x*TAU*4/n+.82*cos(y*TAU*3/n))+cos(y*TAU*4/n);
        const value=[202,221,235][layer]+(rnd()-.5)*35+warm*9;
        for(let j=-1;j<=1;j++) {
          dab(x,y,phi+j*(.6+.34*rnd()),s*(.77+.43*rnd()),s*(.23+.17*rnd()),value+rnd()*11,tone);
        }
      }
    }
    const tex=new THREE.DataTexture(pix,n,n,THREE.RGBAFormat);
    tex.name='Layered oak leaf brushwork';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true; tex.needsUpdate=true;
    return tex;
  }
  const batches=[];
  function batch(name,options={}) {
    const mat=new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness:.93,metalness:0,...options
    });
    const b={mat,pos:[],col:[],uv:[],idx:[]};
    batches.push(b);
    return b;
  }
  function point(b,p,c,u=0,v=0) {
    const i=b.pos.length/3;
    b.pos.push(p.x,p.y,p.z); b.col.push(c.r,c.g,c.b); b.uv.push(u,v);
    return i;
  }
  const bark=batch('Cinnamon oak bark and moss',{map:barkPainting()});
  const sapwood=batch('Weathered heartwood');
  const canopy=batch('Oak crown • deep green to warm spring tips',{map:leafPainting()});
  const tips=batch('New oak leaf sprays',{side:THREE.DoubleSide,roughness:.77});
  function join(b,l,r,n) {
    for(let i=0;i<n;i++) {
      b.idx.push(l+i,l+i+1,r+i,r+i,l+i+1,r+i+1);
    }
  }
  const up=V(0,1,0);
  const moss=color(0x7e8c38);
  const base=color(0x77482f),sun=color(0xba804b),dark=color(0x462d25);

  // Transport the section frame along every bough to carry the flutes around
  // a bend. End rings duck into the next fork, except for the old broken limb.
  function limb(controls,n,cut=false) {
    const centers=controls.map(s=>V(s[0],s[1],s[2]));
    let axis=V(0,0,1),length=0,prev,phase=random(0,TAU),a,b,t;
    const offset=rng(), order=n>15?8:5;
    const scale=controls[0][3]>.5?1:controls[0][3]>.19?.64:.36;
    for(let i=0;i<centers.length;i++) {
      const c=centers[i],radius=controls[i][3];
      t=centers[Math.min(i+1,centers.length-1)].clone()
        .sub(centers[Math.max(i-1,0)]).normalize();
      if(c.y===0) t.copy(up);
      axis.addScaledVector(t,-axis.dot(t)).normalize();
      a=axis.clone(); b=t.clone().cross(a);
      if(i) length+=centers[i-1].distanceTo(c);
      const first=bark.pos.length/3;
      for(let j=0;j<=n;j++) {
        const angle=j*TAU/n+.18*length+.10*sin(length*3+phase);
        const ridge=sin(TAU*j*order/n+phase+length*.52)*.058
          +.041*cos(3*angle+phase)+.04*sin(angle*5-.54*length);
        const out=a.clone().multiplyScalar(cos(angle)).addScaledVector(b,sin(angle));
        const p=c.clone().addScaledVector(out,radius*(1+ridge));
        const k=.55+.31*out.y+.075*c.y+.25*cos(angle*2+phase);
        const shade=base.clone().lerp(sun,clamp(k*.7)).lerp(dark,.12+.35*clamp((3.5-p.y)*.32));
        const green=clamp(1.28*out.y-.56+.25*sin(angle*3+length)+.27*out.x);
        shade.lerp(moss,green*.85).multiplyScalar(1+ridge*2.1);
        point(bark,p,shade,offset+scale*j/n,length*.275+.06*sin(3*angle));
      }
      if(i) join(bark,prev,first,n);
      prev=first;
    }
    const c=centers[centers.length-1],radius=controls[controls.length-1][3];
    if(cut) {
      let ring;
      for(const [r,z,tint] of [[1.02,0,0x865535],[.80,.015,0xddae73],[.68,.013,0xe6b777],
          [.59,.011,0xac7147],[.53,.013,0xc08b5a],[.32,.007,0xaa633b],[.24,.007,0xc5844f]]) {
        const start=sapwood.pos.length/3;
        for(let j=0;j<=n;j++) {
          const angle=j*TAU/n+.18*length+.10*sin(length*3+phase);
          const p=c.clone().addScaledVector(t,z).addScaledVector(a,radius*r*cos(angle))
            .addScaledVector(b,radius*r*sin(angle));
          if(r>1) p.fromArray(bark.pos,(prev+j)*3);
          point(sapwood,p,color(tint),.5+.5*r*cos(angle),.5+.5*r*sin(angle));
          if(j&&ring!==undefined) sapwood.idx.push(ring+j-1,ring+j,start+j-1,
            start+j-1,ring+j,start+j);
        }
        ring=start;
      }
      const middle=point(sapwood,c.clone().addScaledVector(t,.004),color(0x6d3f28),.5,.5);
      for(let j=0;j<n;j++) sapwood.idx.push(ring+j,ring+j+1,middle);
    } else {
      const end=point(bark,c,color(0x6f4731),.5,.5);
      for(let j=0;j<n;j++) bark.idx.push(prev+j,prev+j+1,end);
    }
  }

  // Low swept root buttresses meet the soil on their entire outer contour.
  for(let k=0;k<9;k++) {
    const az=TAU*k/9+random(-.24,.22),twist=random(-.37,.34);
    const span=random(1.36,2.10), rise=random(.80,1.22);
    const root=[[.21,.52,1.07],[.34,.47,.74],[.49,.36,.402],[.66,.264,.23],[.83,.163,.143],[.967,.077,.058],[1,.005,.006]];
    let prev;
    for(let i=0;i<root.length;i++) {
      const [s,width,h]=root[i];
      const a=az+twist*sin(s*4.8),dx=sin(a),dz=cos(a);
      const first=bark.pos.length/3;
      for(let j=0;j<=10;j++) {
        const f=j/10,angle=PI*f,relief=1+.085*cos(6*angle+i*.51);
        const x=width*relief*cos(angle);
        const q=V(dx*span*s+dz*x,rise*h*relief*sin(angle),dz*span*s-dx*x);
        const c=base.clone().lerp(dark,1-sin(angle)*.9)
          .lerp(moss,clamp((sin(angle)-.82+.13*sin(az*5+i))*3))
          .multiplyScalar(relief);
        point(bark,q,c,f*.38,s*.69+k*.75);
      }
      if(i) join(bark,prev,first,10);
      prev=first;
    }
  }
  limb([[0,0,0,1.03],[-.022,.23,.008,.861],[-.065,.55,.035,.732],[-.094,.94,.065,.641],
    [-.092,1.35,.103,.577],[-.045,1.76,.084,.565],[.067,2.14,.023,.601],[.22,2.52,-.035,.544],
    [.30,2.98,-.09,.456],[.22,3.44,-.12,.407],[-.004,3.88,-.14,.356],[-.206,4.25,-.148,.286],
    [-.19,4.82,-.21,.226],[.022,5.46,-.36,.178],[.04,6.7,-.22,.084]],32);
  limb([[.09,1.93,.07,.43],[-.29,2.40,.15,.437],[-.76,2.72,.18,.36],[-1.29,2.88,.23,.309],
    [-1.83,3.01,.36,.27],[-2.38,3.28,.49,.194],[-2.61,3.74,.63,.142],[-2.39,4.82,.94,.074]],20);
  limb([[-1.91,3.07,.37,.20],[-2.41,3.27,.30,.195],[-2.91,3.35,.15,.14],[-3.29,3.69,.03,.11],[-3.54,4.35,.15,.062]],12);
  limb([[-2.86,3.35,.17,.113],[-3.27,3.38,.35,.103],[-3.65,3.59,.45,.067],[-3.94,4.11,.53,.045]],10);
  limb([[-1.15,2.87,.22,.231],[-1.47,3.24,.19,.178],[-1.61,3.76,.09,.141],[-1.93,4.43,.40,.099],[-2.43,5.52,.45,.051]],12);
  limb([[.26,2.47,-.09,.39],[.64,2.93,.02,.376],[1.12,3.19,.22,.324],[1.59,3.36,.24,.28],
    [2.16,3.44,.22,.222],[2.61,3.73,.22,.176],[2.91,4.21,.071,.122],[3.16,5.24,.04,.069]],19);
  limb([[2.20,3.5,.19,.16],[2.66,3.71,.39,.14],[3.12,3.84,.62,.111],[3.47,4.04,.81,.076],[3.63,4.60,.91,.048]],12);
  limb([[1.03,3.21,.16,.236],[1.36,3.62,.65,.212],[1.50,3.98,.89,.142],[1.91,4.35,1.48,.115],[2.24,5.1,1.9,.068]],14);
  limb([[.23,3.43,-.13,.243],[.68,3.85,-.26,.246],[1.19,4.14,-.46,.183],[1.52,4.73,-.55,.14],[1.75,5.94,-.6,.07]],15);
  limb([[.14,2.28,.07,.30],[.16,2.64,-.59,.30],[.10,2.98,-1.0,.23],[-.30,3.38,-1.57,.194],[-.44,4.87,-2.38,.07]],14);
  limb([[.08,2.96,-1,.175],[.70,3.18,-1.54,.18],[1.58,3.44,-1.83,.131],[2.03,3.83,-1.88,.112],[2.48,4.55,-1.85,.048]],12);
  limb([[-.26,3.34,-1.48,.178],[-.77,3.6,-1.63,.154],[-1.49,3.68,-1.69,.144],[-2.15,3.89,-1.69,.086],[-2.86,4.63,-1.74,.042]],12);
  limb([[-.14,4.16,-.11,.244],[-.75,4.62,-.39,.205],[-1.27,4.89,-.69,.155],[-1.92,6.2,-.78,.07]],14);
  limb([[.22,3.13,.07,.259],[.18,3.56,.62,.218],[-.20,3.89,1.07,.186],[-.77,4.23,1.56,.156],[-.96,5.54,1.68,.063]],15);
  limb([[-.24,3.89,1.10,.172],[-.09,4.05,1.67,.142],[.31,4.21,2.17,.112],[.49,4.83,2.61,.043]],12);
  limb([[-.77,2.74,.23,.185],[-1.04,3.09,.88,.187],[-1.26,3.53,1.44,.144],[-1.62,3.79,1.85,.102],[-1.76,4.26,2.41,.049]],12);
  limb([[-.16,1.69,.27,.238],[-.273,1.85,.47,.227],[-.37,2.03,.64,.182],[-.42,2.13,.79,.146]],16,true);

  // Overlapping, uneven sprays of oak leaves soften the exposed perimeter
  // of each crown lobe. Each little leaf has a folded ridge and two shoulders.
  function spray(p,normal,c,size) {
    const tangent=normal.clone().cross(up);
    if(tangent.lengthSq()<.01) tangent.set(1,0,0);
    tangent.normalize();
    const down=normal.clone().cross(tangent).normalize();
    const twist=random(-1.6,1.6);
    for(let k=-1;k<=1;k++) {
      const tilt=twist+k*.83+random(-.27,.27);
      const dir=down.clone().multiplyScalar(cos(tilt)).addScaledVector(tangent,sin(tilt))
        .addScaledVector(normal,.46).normalize();
      const across=normal.clone().cross(dir).normalize();
      const l=size*random(.81,1.14),w=l*random(.27,.41);
      const tint=c.clone().multiplyScalar(random(.87,1.18));
      const pos=(x,y,z)=>p.clone().addScaledVector(across,w*x)
        .addScaledVector(dir,l*y).addScaledVector(normal,l*z);
      const base=point(tips,pos(0,-.09,-.20),c,.5,0);
      point(tips,pos(-.98,.49,.01),tint,0,.45);
      point(tips,pos(.02,.55,.165),tint.clone().multiplyScalar(1.08),.5,.55);
      point(tips,pos(1,.42,.01),tint,1,.45);
      point(tips,pos(.08,1,.005),tint.clone().multiplyScalar(1.04),.54,1);
      tips.idx.push(base,base+1,base+2,base,base+2,base+3,
        base+1,base+4,base+2,base+2,base+4,base+3);
    }
  }
  const deep=color(0x174539),mid=color(0x438330),high=color(0x99b437);
  const seams=[],poles=[];
  function green(t,k,w) {
    const c=t<.52?deep.clone().lerp(mid,clamp(t/.52)):mid.clone().lerp(high,clamp((t-.52)/.48));
    c.r*=w; c.b*=2-w;
    return c.multiplyScalar(k);
  }
  function lobe(cx,cy,cz,rx,ry,rz,value,warmth,core) {
    const n=core?12:9,O=V(cx,cy,cz),ph=rng()*TAU;
    const axes=V(rx,ry,rz);
    const tint=(e,d)=>green(clamp(value+.32*e+.011*(cy-4.7)),d,warmth);
    const across=Math.max(1,Math.round((rx+rz)*PI/3.5));
    const heightUV=ry*.80;
    const cap=(south,i,ring)=>{
      const sign=south?-1:1;
      const index=point(canopy,O.clone().add(V(0,sign*ry,0)),tint(sign,south?.66:1.08),
        canopy.uv[2*(ring+i)]+.5*across/n,ph+(south?-.17:.85)*heightUV);
      poles.push([index,sign]);
      return index;
    };
    let last;
    for(let k=0;k<5;k++) {
      const y=[-.79,-.47,-.06,.47,.82][k],h=sqrt(1-y*y);
      const first=canopy.pos.length/3;
      for(let i=0;i<n;i++) {
        const a=TAU*(i+k*.38)/n+ph, height=y+random(-.10,.10);
        const r=1+random(-.123,.132)+.07*cos(4*a+ph);
        const p=V(h*sin(a)*r,height,h*cos(a)*r).multiply(axes).add(O);
        const d=clamp(.86+.20*y+.08*r)*random(.94,1.05);
        const c=tint(height+.12*sin(3*a+ph),d);
        point(canopy,p,c,(i+.38*k)/n*across+ph,ph+k*.17*heightUV);
        if(k>0 && rng()<.22) {
          const norm=V(sin(a)*h/rx,y/ry,cos(a)*h/rz).normalize();
          spray(p,norm,c,random(.158,.303));
        }
      }
      const duplicate=point(canopy,V().fromArray(canopy.pos,3*first),
        new THREE.Color().fromArray(canopy.col,3*first),canopy.uv[2*first]+across,canopy.uv[2*first+1]);
      seams.push([first,duplicate]);
      for(let i=0;i<n;i++) {
        const j=i+1;
        if(!k) canopy.idx.push(cap(true,i,first),first+j,first+i);
        else canopy.idx.push(last+i,last+j,first+i,first+i,last+j,first+j);
      }
      last=first;
    }
    for(let i=0;i<n;i++) canopy.idx.push(last+i,last+i+1,cap(false,i,last));
  }
  function crown(x,y,z,w,h,d,t) {
    const tone=random(.81,1.15);
    lobe(x,y+.14*h,z,w*.85,h*.93,d*.86,t+.065,tone,true);
    const phi=rng()*TAU;
    for(let i=0;i<6;i++) {
      const a=TAU*i/6+phi, s=random(.49,.645);
      const rise=random(-.362,.277);
      lobe(x+w*s*sin(a),y+rise*h,z+d*s*cos(a),
        w*random(.438,.641),h*random(.56,.81),d*random(.445,.589),
        t+rise*.29+random(-.083,.047),tone*random(.89,1.12),false);
    }
  }
  crown(.015,6.55,-.28,2.18,1.37,2.04,.61);
  crown(-1.75,5.99,-.73,1.70,1.14,1.65,.53);
  crown(1.62,5.82,-.76,1.80,1.19,1.63,.52);
  crown(2.98,5.05,.08,1.49,1.10,1.44,.42);
  crown(2.12,4.82,1.73,1.36,.89,1.33,.455);
  crown(1.10,5.87,1.11,1.51,1.03,1.37,.54);
  crown(-1.05,5.38,1.63,1.48,1.02,1.51,.53);
  crown(-2.55,4.88,.89,1.66,1.03,1.37,.416);
  crown(-3.23,4.14,.15,1.35,.78,1.21,.35);
  crown(-2.74,4.54,-1.63,1.37,.96,1.29,.387);
  crown(-.18,5.06,-2.33,2.02,1.32,1.41,.43);
  crown(2.27,4.51,-1.94,1.47,.87,1.33,.37);
  crown(.45,4.79,2.64,1.19,.80,1.10,.45);
  crown(-1.61,4.35,2.43,1.09,.72,.85,.36);
  crown(3.54,4.52,.79,.95,.63,.80,.426);
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx); g.computeVertexNormals();
    if(b===canopy) {
      const normal=g.getAttribute('normal');
      for(const [i,sign] of poles) normal.setXYZ(i,0,sign,0);
      for(const [a,b] of seams) {
        const v=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
        normal.setXYZ(a,v.x,v.y,v.z); normal.setXYZ(b,v.x,v.y,v.z);
      }
    }
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name; tree.add(mesh);
  }
  return tree;
}
