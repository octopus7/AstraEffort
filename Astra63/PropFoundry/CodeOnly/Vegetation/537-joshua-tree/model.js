import * as THREE from 'three';

// Yucca brevifolia, a mature, forked specimen at the end of the spring rains.
export const view = [.43,.216,1];

const {PI,sin,cos,sqrt,pow,max,min,floor,abs}=Math;
const TAU=2*PI, golden=2.39996323;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=V(0,1,0);
const C=x=>x.isColor?x:new THREE.Color(x);
const tint=(c,f)=>C(c).clone().multiplyScalar(f);
const mix=(a,b,f)=>C(a).clone().lerp(C(b),f);
const lerp=(a,b,f)=>a+(b-a)*f;
const clamp=x=>min(1,max(0,x));
const ease=x=>x*x*(3-2*x);
const weight=p=>.29*pow(clamp(p.y/4.5),1.35);
function rng(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

function barkTexture() {
  const rand=rng(6738);
  const rows=512,cols=256, pixels=new Uint8Array(rows*cols*4);
  const table=Array.from({length:256*256},rand);
  const n=(x,y,nx,ny)=>{
    const u=x*nx,v=y*ny,i=floor(u),j=floor(v),s=ease(u-i),t=ease(v-j);
    const a=(i+nx)%nx,b=(a+1)%nx,c=((j+ny)%ny)*256,d=((j+ny+1)%ny)*256;
    return lerp(lerp(table[c+a],table[c+b],s),lerp(table[d+a],table[d+b],s),t);
  };
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const x=i/cols,y=j/rows;
    const u=x+.023*n(x,y,5,4)+.006*n(x,y,21,15);
    const v=y+.025*n(x,y,6,5);
    const furrow=n(u,v,43,9);
    const dry=n(u,v,23,17);
    const pock=n(u,v,89,57);
    const grain=n(u,v,69,8);
    const flake=n(u,v,43,36);
    const shade=pow(clamp(1.32-1.6*furrow),2);
    const cut=clamp(8.4*(.27-n(u,v,22,53)));
    const streak=clamp(12*(grain-.68))*clamp(8*(dry-.37));
    const split=clamp(9*(.21-grain))*clamp(8*(.68-dry));
    const value=max(32,min(247,151+31*dry+27*furrow+20*pock+21*flake+9*rand()
      -62*shade-57*cut+29*streak-49*split));
    const k=(j*cols+i)*4;
    pixels[k]=value+8*dry;
    pixels[k+1]=value;
    pixels[k+2]=value-9*dry;
    pixels[k+3]=255;
  }
  const tex=new THREE.DataTexture(pixels,cols,rows,THREE.RGBAFormat);
  tex.name='Fibrous yucca bark • weathered vertical fissures';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

export function createProp(){
  const tree=new THREE.Group();
  tree.name='조슈아트리';
  const random=rng(712456);
  const range=(a,b)=>lerp(a,b,random());
  const pick=a=>a[floor(random()*a.length)];
  const batches=[];
  function batch(name,roughness,double=true,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness:0,
      side:double?THREE.DoubleSide:THREE.FrontSide,map});
    const b={mat,p:[],c:[],w:[],uv:[],idx:[]};
    batches.push(b);
    return b;
  }
  const wood=batch('Yucca • russet fibres and sun-bleached bark',.93,false,barkTexture());
  const fronds=batch('Joshua tree • glaucous sword leaves and golden tips',.72);
  const skirt=batch('Attached straw • old leaves and fibrous scales',.91);
  const bloom=batch('Yucca • ivory tepals and green flower buds',.69);
  const vertex=(b,p,color,w,u,v)=>{
    const i=b.w.length;
    const c=C(color);
    b.p.push(p.x,p.y,p.z); b.c.push(c.r,c.g,c.b);
    b.w.push(clamp(w)); b.uv.push(u,v);
    return i;
  };
  const quad=(b,i,j,k,l)=>b.idx.push(i,j,k,i,k,l);
  const axisFrame=axis=>{
    const u=V(0,0,1).cross(axis).normalize();
    const v=axis.clone().cross(u);
    return a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
  };
  const line=(a,b,t)=>a.clone().lerp(b,t);
  const add=(p,u,d)=>p.clone().addScaledVector(u,d);

  // The main stem and all of its forks are separate bent, tapered rings.
  // Transport each section's frame along the stem, retaining the bark furrows.
  const heads=[];
  function limb(nodes,sides,scale=1,name='') {
    const path=new THREE.CatmullRomCurve3(nodes.map(([x,y,z])=>V(x,y,z)));
    const count=nodes.length-1, m=count*2, startOffset=range(0,TAU), v0=random();
    const ribs=Array.from({length:sides},(_,i)=>
      (i%2?.963:1.037)*range(.958,1.046));
    const points=[],rings=[];
    let u, arc=0;
    for(let j=0;j<=m;j++){
      const t=j/m;
      const p=path.getPoint(t);
      const dir=path.getTangent(t);
      if(!j&&name==='main')dir.copy(up);
      if(!u)u=V(0,0,1).cross(dir).normalize();
      else u.addScaledVector(dir,-dir.dot(u)).normalize();
      const side=dir.clone().cross(u);
      const k=min(count-1,floor(j*.5));
      const rad=lerp(nodes[k][3],nodes[k+1][3],j*.5-k);
      if(j>0)arc+=points.at(-1).center.distanceTo(p);
      const row=[], ring=[];
      for(let i=0;i<=sides;i++){
        const a=i/sides*TAU+startOffset+.15*sin(2.5*t)+.105*t;
        const n=u.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a));
        const r=rad*(ribs[i%sides]+.034*sin(3*a+arc*3)+.024*cos(a*5+arc*6));
        const x=add(p,n,r);
        if(!j&&name==='main')x.y=0;
        const ochre=mix(0xba9772,0x82705f,.44+.38*sin(2*a+2.21*arc));
        const mature=mix(0x6e5140,ochre,ease(clamp(p.y*.99)));
        const base=mix(mature,0x654229,.72*ease(clamp((t-.55)/.35)));
        const c=tint(base,(1.02+(ribs[i%sides]-1)*2.2+.064*sin(a*5+arc)));
        row.push(vertex(wood,x,c,weight(x),i/sides,v0+arc*.65));
        if(i<sides)ring.push({p:x,n,c});
      }
      if(j>0) for(let i=0;i<sides;i++){
        const last=rings.at(-1);
        quad(wood,last[i],last[i+1],row[i+1],row[i]);
      }
      points.push({center:p,ring,dir,rad});
      rings.push(row);
    }
    for(const j of [0,m]){
      const p=points[j].center;
      const h=vertex(wood,p,j?0xad8657:0x62432b,weight(p),.5,.5);
      for(let k=0;k<sides;k++){
        wood.idx.push(h,rings[j][k+(j?0:1)],rings[j][k+(j?1:0)]);
      }
    }
    // Short, still-attached bark scales cast a ragged edge on the silhouette.
    const pieces=name==='main'?66:floor(arc*10);
    for(let n=0;n<pieces;n++){
      const j=1+floor(random()*(m-2)), k=floor(random()*sides);
      const p=points[j], q=points[j-1], r=points[j+1];
      const a=p.ring[k];
      const tangent=p.dir.clone().cross(a.n);
      const w=p.rad*range(.038,.14);
      const lift=range(.007,.026);
      const top=add(line(a.p,r.ring[k].p,range(.19,.88)),a.n,-.004);
      const end=add(line(a.p,q.ring[k].p,range(.34,.96)),a.n,lift);
      const middle=add(a.p,a.n,lift*.64);
      const c=mix(a.c,0x997849,range(.12,.51));
      const h=vertex(skirt,top,tint(c,.52),weight(top),.5,1);
      const l=vertex(skirt,add(middle,tangent,-w),tint(c,.73),weight(middle),0,.55);
      const d=vertex(skirt,add(middle,tangent,w*.86),tint(c,.69),weight(middle),1,.55);
      const e=vertex(skirt,end,tint(c,1.09),weight(end),.45,0);
      skirt.idx.push(h,l,d,l,e,d);
    }
    if(scale>0){
      const last=points.at(-1);
      const axis=last.dir.clone().lerp(up,.19).normalize();
      heads.push({p:last.center,axis,scale,name,path,arc});
    }
  }

  limb([[0,0,0,.336],[-.038,.207,.018,.266],[-.092,.59,.027,.22],
    [-.055,1.01,-.035,.218],[.053,1.37,-.034,.22],[.132,1.69,-.003,.187],
    [.061,2.12,-.043,.169],[-.093,2.62,-.011,.154],[.047,3.02,-.063,.143],
    [.005,3.38,-.161,.121],[-.259,3.86,-.144,.101],[-.309,4.18,-.12,.1],
    [-.341,4.43,-.081,.096]],18,1.08,'main');
  limb([[.014,2.894,-.066,.118],[.254,3.165,-.225,.121],[.665,3.32,-.369,.111],
    [.839,3.521,-.433,.096],[.853,3.791,-.526,.089],[.813,4.015,-.584,.093]],12,.98,'east');
  limb([[-.032,2.385,.011,.139],[-.365,2.607,-.131,.126],[-.814,2.744,-.422,.104],
    [-1.209,2.99,-.574,.111],[-1.341,3.202,-.643,.103],[-1.352,3.502,-.688,.096]],
    12,1.04,'west');
  limb([[.051,2.05,-.05,.135],[.33,2.172,-.355,.119],[.842,2.258,-.761,.112],
    [1.313,2.259,-.892,.124],[1.529,2.484,-.938,.101],[1.565,2.721,-.936,.091],
    [1.694,3.094,-.884,.091]],12,1.01,'back');
  limb([[-1.182,2.97,-.571,.091],[-1.547,2.924,-.59,.095],[-1.82,3.002,-.586,.082],
    [-2.055,3.219,-.451,.078]],10,.77,'west spur');
  limb([[.044,1.4,.006,.166],[.47,1.628,.156,.152],[.885,1.75,.42,.147],
    [1.341,1.712,.466,.124],[1.745,1.723,.526,.124],[1.952,1.855,.569,.115],
    [1.996,2.071,.613,.092],[2.035,2.306,.579,.099]],14,1.08,'low east');
  limb([[.866,1.745,.41,.103],[.99,1.974,.649,.128],[1.153,2.105,.964,.118],
    [1.219,2.32,1.077,.108],[1.201,2.667,1.173,.098],[1.288,2.955,1.209,.092]],
    12,.98,'front');
  limb([[-.069,1.028,-.016,.17],[-.339,1.293,.045,.168],[-.792,1.441,.059,.15],
    [-1.19,1.511,.203,.134],[-1.643,1.727,.255,.125],[-1.776,1.967,.335,.117],
    [-1.764,2.267,.371,.104],[-1.881,2.56,.423,.106]],14,1.16,'low west');
  limb([[-.737,1.397,.027,.119],[-.954,1.612,.386,.111],[-.919,1.811,.719,.104],
    [-.775,1.969,.943,.099],[-.718,2.241,1.053,.091]],12,.95,'near');

  function blade(b,rows) {
    let prev;
    for(const {p,side,fold,w,width,depth,c,t} of rows) {
      if(width===0) {
        const end=vertex(b,p,c,w,.5,1);
        b.idx.push(prev[0],end,prev[1],prev[1],end,prev[2]);
      } else {
        const row=[
          vertex(b,add(p,side,-width),tint(c,.83),w,0,t),
          vertex(b,add(p,fold,depth),tint(c,1.14),w,.5,t),
          vertex(b,add(p,side,width),c,w,1,t)
        ];
        if(prev)for(let i=0;i<2;i++)quad(b,prev[i],row[i],row[i+1],prev[i+1]);
        prev=row;
      }
    }
  }
  function leaves({p,axis,scale,path,arc}) {
    const radial=axisFrame(axis);
    const offset=range(0,TAU), start=weight(p);
    const green=pick([0x326847,0x3e7445,0x346d59,0x467540]);
    // Old leaves break over at the petiole and form a pendant straw skirt.
    const dryCount=floor(43*scale);
    for(let i=0;i<dryCount;i++) {
      const a=golden*i+offset+range(-.115,.115), h=i/dryCount;
      const r=radial(a), side=axis.clone().cross(r);
      const center=path.getPointAt(clamp(1-(.092+.288*h)*scale/arc));
      const place=add(center,r,.076);
      const len=scale*range(.241,.405)*(1-.39*h);
      const outer=add(add(place,r,range(.049,.103)*scale),axis,-len*.34);
      const end=add(add(add(outer,axis,-len*.44),up,-len*.26),r,range(-.014,.076));
      end.addScaledVector(side,range(-.063,.056));
      const w=range(.022,.039)*scale;
      const dry=pick([0xac7647,0x8e5126,0xae7541,0xab8554,0x824c2c,0x825135]);
      const light=range(.84,1.06);
      const w0=weight(place);
      blade(skirt,[
        {p:place,side,fold:r,w:w0,width:w*.76,depth:.008,c:tint(0x61412d,light),t:0},
        {p:outer,side,fold:r,w:w0+.14,width:w,depth:.013,c:tint(dry,light*.91),t:.4},
        {p:end,w:range(.53,.8),width:0,c:mix(dry,0xe5b36b,random()*.72)}
      ]);
    }
    // Golden-angle packing gives each head a full, slightly irregular sphere.
    const count=floor(84*scale);
    for(let i=0;i<count;i++) {
      const h=(i+.35)/count;
      const a=offset+golden*i+range(-.082,.082);
      const r=radial(a);
      const y=lerp(-.635,.999,h);
      const width=sqrt(max(0,1-y*y));
      const dir=axis.clone().multiplyScalar(y).addScaledVector(r,width);
      const side=axis.clone().cross(r);
      const fold=dir.clone().cross(side);
      const len=range(.307,.425)*scale*(1-.1*y*y);
      const base=add(add(p,r,.089*width),axis,y*.126-.008);
      const thickness=range(.027,.043)*scale;
      const yaw=range(-.048,.048)*scale;
      const bend=lerp(.073,.011,h)*range(.65,1.22);
      const tips=range(-.31,.28);
      const light=range(.81,1.16);
      const fresh=mix(green,0x83a741,clamp(.72*h*h+.11*random()));
      const mid=tint(fresh,light);
      const baseColor=mix(0x27473a,0x546438,h);
      const tip=mix(mid,pick([0xaace61,0xa3b950,0xb3b655,0x97b656]),.32+.55*h);
      const old=h<.12&&random()<.62;
      const positions=[0,.31,.68,1];
      const colors=old?[0x58442e,0x806133,0xaf8342,0xdcb46d]:
        [baseColor,tint(mid,.78),mix(mid,tip,.24),tip];
      const widths=[.64,1,.68,0];
      const rows=positions.map((t,j)=>{
        const center=add(base,dir,len*t).addScaledVector(fold,bend*sin(PI*t))
          .addScaledVector(side,yaw*t*t);
        const twisted=side.clone().applyAxisAngle(dir,t*t*tips);
        return {p:center,side:twisted,fold,w:lerp(start,1,pow(t,1.23)),width:widths[j]*thickness,
          depth:thickness*(.42-.13*t),c:colors[j],t};
      });
      if(h<.24||h>.865) {
        rows[1].p.lerp(rows[2].p,.41);
        rows[1].w=lerp(start,1,.41);
        rows[1].t=.46;
        rows[1].c=mix(rows[1].c,rows[2].c,.37);
        rows.splice(2,1);
      }
      blade(fronds,rows);
    }
  }
  for(const head of heads)leaves(head);

  function spindle(base,axis,rings,n) {
    const dir=axis.clone().normalize(), radial=axisFrame(dir);
    let prev;
    for(const [offset,r,c,w] of rings) {
      const center=add(base,dir,offset),row=[];
      for(let j=0;j<n;j++) {
        const a=TAU*j/n;
        row.push(vertex(bloom,add(center,radial(a),r),j%2?tint(c,.89):c,w,j/n,offset));
      }
      if(prev)for(let j=0;j<n;j++)quad(bloom,prev[j],prev[(j+1)%n],row[(j+1)%n],row[j]);
      prev=row;
    }
    const end=vertex(bloom,add(base,dir,rings.at(-1)[0]+.002),rings.at(-1)[2],rings.at(-1)[3],.5,1);
    for(let j=0;j<n;j++)bloom.idx.push(prev[j],prev[(j+1)%n],end);
  }
  // A short, dense panicle of waxy ivory bells and unopened greenish buds.
  function flowers({p,axis},size) {
    const stem=axis.clone().lerp(up,.54).normalize(),radial=axisFrame(stem);
    const w0=weight(p);
    const count=floor(27*size);
    const top=.701*size;
    spindle(p,stem,[[0,.019,0x6e8947,w0],[top*.55,.024,0x9aa753,.42],
      [top*.86,.015,0xb7b95d,.63],[top,.007,0xd7d37e,.83]],7);
    for(let i=0;i<count;i++) {
      const h=i/count;
      const a=i*golden+2.1;
      const r=radial(a);
      const offset=top*(.561+.427*h);
      const joint=add(p,stem,offset);
      const pedicelDir=r.clone().addScaledVector(stem,lerp(.31,1.1,h)).normalize();
      const width=size*lerp(.082,.015,h)*range(.81,1.21);
      const bud=add(joint,pedicelDir,width);
      const w=.39+.43*h;
      spindle(joint,pedicelDir,[[0,.009,0x8d9c4e,w],[width,.006,0xccc068,w+.08]],3);
      const dir=r.clone().addScaledVector(stem,lerp(-.73,1.6,h)).normalize();
      const warm=pick([0xffedc1,0xffedc6,0xf0dfa4,0xf3e7be]);
      const l=range(.073,.098)*size;
      const radius=l*lerp(.434,.276,h);
      spindle(bud,dir,[
        [0,.005,0xa3b05a,w+.08],[l*.37,radius,0xe5d894,w+.1],
        [l*.81,radius*.96,warm,w+.15],[l,radius*(h>.72?.25:.62),0xfff5d4,w+.22]
      ],5);
    }
  }
  flowers(heads.find(h=>h.name==='main'),1);
  flowers(heads.find(h=>h.name==='front'),.84);

  for(const b of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    tree.add(mesh);
  }
  return tree;
}
