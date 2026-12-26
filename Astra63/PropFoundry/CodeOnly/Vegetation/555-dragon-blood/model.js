import * as THREE from 'three';

export const view = [.608,.118,1];

// Subtle interrupted leaf-base scars run around the axes of older stems.
// Neutral paint lets the local bark colours show through.
function barkGrain() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#efeae5';ctx.fillRect(0,0,512,512);
  let state=38269;
  const next=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  function brush(x,y,length,width,curve,slope,col) {
    ctx.beginPath();
    for (const s of [-1,1])for(let i=0;i<=12;i++){
      const t=s>0?i/12:1-i/12;
      const v=x+length*t;
      const w=y+slope*t+Math.sin(t*Math.PI)*(s*width*.5+curve)+.77*next();
      ctx.lineTo(v,w);
    }
    ctx.closePath();ctx.fillStyle=col;ctx.fill();
  }
  ctx.save();ctx.translate(512,0);ctx.rotate(Math.PI/2);
  for(let i=0;i<210;i++){
    brush(next()*683-185,next()*512,52+next()*306,3+next()*38,8*next()-4,24*next()-12,
      next()>.46?'#ffffff82':'#986b502c');
  }
  ctx.restore();
  for(let i=-12;i<530;i+=10+next()*17){
    for(let x=-100;x<524;){
      const size=36+next()*129, slope=18*next()-9,curv=next()*13-4;
      const y=i+next()*18,width=next()*4+.84;
      brush(x,y,size,width,curv,slope,'#6b483965');
      brush(x+5,y+width*.76,size*.85,width*.84,curv,slope,'#fffdf0bb');
      if(next()>.63)brush(x+3,y-6,size*.74,width*.53,curv,slope,'#785e4a43');
      x+=size+next()*48;
    }
  }
  for(let i=0;i<340;i++)brush(next()*512,next()*512,7+next()*37,1+next()*3,3*next(),7*next()-4,
    next()>.52?'#74413846':'#fffdf3ce');
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

// 용혈수 — Dracaena cinnabari. The foot of the bole rests on y=0.
// Each pair of terminal buds carries a separate spiral of sword leaves.
export function createProp() {
  const tree=new THREE.Group();
  tree.name='용혈수';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
  const {PI,sin,cos,max,min,abs}=Math, turn=2*PI, golden=2.39996323;
  const radial=a=>V(sin(a),0,cos(a)),up=V(0,1,0);
  const at=(r,y,a)=>V(r*sin(a),y,r*cos(a));
  let seed=555378;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noise=n=>n*(random()*2-1);
  function surface(name,roughness,metalness=0) {
    return {name,roughness,metalness,p:[],c:[],uv:[],w:[],indices:[]};
  }
  const wood=surface('Dragon tree • silver cinnamon bark',.84);
  const leaf=surface('Dracaena • glaucous sword leaves',.58);
  const gum=surface('Dragon’s blood • exposed ruby resin',.32,.06);
  const fruit=surface('Dracaena • ripening ochre berries',.43);
  function vertex(m,p,c,u,v,w){
    const i=m.w.length;
    m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);m.w.push(min(1,max(0,w)));
    return i;
  }
  const tri=(m,a,b,c)=>m.indices.push(a,b,c);
  const quad=(m,a,b,c,d)=>m.indices.push(a,b,c,a,c,d);
  function bridge(m,a,b) {
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  const wind=y=>max(0,.014*y*y);

  // An uneven, fluted foot spreading into the ground. The basal ribs
  // converge into a single pale, gently torqued trunk just below the forks.
  const bole=[
    [0,.703,0x655349,.221],[.096,.678,0x7c6453,.215],[.284,.566,0x90705c,.183],
    [.56,.488,0xa8876b,.116],[.811,.458,0xb89c81,.074],[1.032,.444,0xa38976,.061],
    [1.29,.456,0xb29d86,.057],[1.484,.495,0xa18a73,.079],[1.657,.522,0x836e60,.093],
    [1.754,.423,0x7d685c,.068],[1.809,.303,0x806b5f,.037]];
  const facets=26;
  const radii=Array.from({length:facets},(_,i)=>.57*cos(7*i*turn/facets)+.43*sin(4*i*turn/facets)+noise(.23));
  const center=y=>V(.081*sin(y*2.1)-.012*y,y,-.065*sin(y*.83));
  const bolePoint=(k,i)=>{
    const [y,r,,flute]=bole[k], t=turn*i/facets+.098*y;
    const p=center(y).addScaledVector(radial(t),r+flute*radii[i%facets]);
    p.y+=min(.029,y*.19)*sin(5*t+.753*k);
    return p;
  };
  let previous;
  for(let k=0;k<bole.length;k++){
    const [y,,c]=bole[k],row=[];
    for(let i=0;i<facets;i++){
      const shade=.91+radii[i]*.21+noise(.043)+.08*sin(i*1.71+.16*k);
      row.push(vertex(wood,bolePoint(k,i),C(c,shade*1.13),abs(1-2*i/facets),y*.5,wind(y)));
    }
    if(previous)bridge(wood,previous,row);
    if(k===0||k===bole.length-1){
      const cap=vertex(wood,center(y),C(c,.81),.5,.5,wind(y));
      for(let i=0;i<facets;i++) {
        const edge=j=>vertex(wood,bolePoint(k,j%facets),C(c,.76),
          .5+.5*sin(turn*j/facets),.5+.5*cos(turn*j/facets),wind(y));
        const a=edge(i),b=edge(i+1);
        if(k===0)tri(wood,cap,b,a);else tri(wood,cap,a,b);
      }
    }
    previous=row;
  }

  // The old resin cut follows a single pair of the trunk's real facet
  // edges. A narrow amber lip and darker descending tears sit in the cut.
  function wound(i,red) {
    const point=(h,u,lift)=>{
      const k=Math.floor(h);
      const a=bolePoint(k,i).lerp(bolePoint(k+1,i),h-k);
      const b=bolePoint(k,i+1).lerp(bolePoint(k+1,i+1),h-k);
      return a.lerp(b,u).addScaledVector(radial((i+.5)*turn/facets),lift);
    };
    for(const [scale,hue,layer] of [[1,0x593323,.008],[.70,0xb96836,.013],[.43,red?0x90221a:0x572e21,.018]]){
      let last;
      for(const [k,h,w] of [[3.57,.37,.025],[4,.43,.172],[4.46,.46,.379],
        [5,.51,.412],[5.36,.55,.286],[6,.621,.132],[6.13,.66,.025]]) {
        const t=4.82+(k-4.82)*(.74+.26*scale);
        const row=[-1,1].map(s=>vertex(red?gum:wood,point(t,h+s*w*scale,layer),
          C(hue,s<0?1.23:.78),s===1?1:0,k/7,wind(point(t,h,layer).y)));
        if(last)quad(red?gum:wood,last[0],last[1],row[1],row[0]);
        last=row;
      }
    }
    if(red) {
      let last;
      for(const [h,u,w] of [[2.93,.29,.018],[3,.30,.145],[3.12,.33,.108],[3.61,.38,.058],
        [4,.41,.088],[4.56,.486,.169]]) {
        const row=[-1,0,1].map(s=>{
          const p=point(h,u+s*w,.020+(1-abs(s))*.011);
          return vertex(gum,p,C(s===0?0xcd3420:0x7b1513),s*.5+.5,h/5,wind(p.y));
        });
        if(last)for(let k=0;k<2;k++)quad(gum,last[k],last[k+1],row[k+1],row[k]);
        last=row;
      }
    }
  }
  wound(0,true);wound(13,false);wound(21,false);

  // Daughter axes start inside the parent. Bent sections and the swollen
  // fork collars give these branches their distinctive candelabrum profile.
  function branch(start,end,r0,r1,level,bow=0) {
    const dir=end.clone().sub(start).normalize();
    const normal=abs(dir.y)<.965?dir.clone().cross(up).normalize():V(0,0,1);
    const curve=new THREE.QuadraticBezierCurve3(start.clone().addScaledVector(dir,-.19*r0),
      start.clone().lerp(end,.51).add(V(0,-bow,0)).addScaledVector(normal,noise(r1*.68)),end);
    const phase=random()*turn;
    const n=[11,9,7,5][level];
    const tints=[0xb8a28c,0xbba794,0xaf9a85,0x9e886e];
    const shape=level<2?[[0,.85,.76],[.20,1,.99],[.42,.94,1.03],[.69,.91,.99],[.89,1.01,.91],[1,.98,.8]]:
      [[0,.86,.78],[.28,1,.98],[.68,.91,.96],[1,1.06,.81]];
    const ridges=Array.from({length:n},()=>noise(.089));
    let last;
    for(const [t,swelling,light] of shape){
      const a=curve.getPoint(t),axis=curve.getTangent(t),row=[];
      const v=axis.clone().cross(normal).normalize();
      const u=v.clone().cross(axis).normalize();
      for(let i=0;i<n;i++){
        const theta=phase+turn*i/n+.103*t;
        const r=(r0+(r1-r0)*t)*swelling*(1+ridges[i]+noise(.026));
        const p=a.clone().addScaledVector(u,r*cos(theta)).addScaledVector(v,r*sin(theta));
        const f=light*(.91+noise(.068)+ridges[i]+.117*cos(3*theta+.4*t));
        const total=.38+.22*r0;
        row.push(vertex(wood,p,C(tints[level],f),.033+.9*abs(1-2*i/n),t*total+phase/turn*(1-total),wind(a.y)));
      }
      if(last)bridge(wood,last,row);
      last=row;
    }
    const cap=end.clone().addScaledVector(curve.getTangent(1),r1*.40);
    const center=vertex(wood,cap,C(0x80654b),.5,1,wind(end.y));
    for(let i=0;i<n;i++)tri(wood,center,last[i],last[(i+1)%n]);
  }

  // Four major crowns. The unequal outer and inner forks spread into an
  // interlocking dome. A smaller upright leader fills the raised centre.
  const heads=[];
  const degree=PI/180;
  function crown(r,a) {
    const height=4.685-.093*r*r+.086*sin(3*a)+.055*cos(7*a)+noise(.117);
    const p=at(r,height,a);
    heads.push({p,a,r});return p;
  }
  for(let sector=0;sector<4;sector++){
    const az=sector*PI/2+1.042+noise(.044);
    const base=center(1.525+noise(.112)).addScaledVector(radial(az),.066);
    const split=at(1.03+noise(.139),2.26+noise(.123),az);
    branch(base,split,.354,.248,0,.138);
    for(const s of [-1,1]){
      const direction=az+s*(.403+noise(.035));
      const second=at(1.76+noise(.155),2.762+noise(.148),direction);
      branch(split,second,.232,.167,1,.113);
      const pairing=s<0?[[[3.28,-36],[2.16,-30]],[[3.21,-18],[2.18,-1]]]:
        [[[3.29,0],[2.19,30]],[[3.25,18],[3.22,36]]];
      for(const pair of pairing){
        const buds=pair.map(([r,a])=>crown(r+noise(.098),az+a*degree+noise(.039)));
        const fork=buds[0].clone().lerp(buds[1],.45+noise(.097));
        fork.x*=.829;fork.z*=.829;
        fork.y-=.61+noise(.108);
        branch(second,fork,.161,.116,2,.079);
        for(const bud of buds)branch(fork,bud,.109,.066,3,.132);
      }
    }
  }
  const leader=V(.196,2.798,-.19);
  branch(center(1.613),leader,.293,.193,0,.018);
  for(const s of [-1,1]){
    const a=s*PI/2+.73;
    const fork=at(.569,3.29+noise(.086),a);
    branch(leader,fork,.176,.143,1,.042);
    for(const k of [-1,1]){
      const b=a+k*.79;
      const split=at(.804,3.955+noise(.10),b);
      branch(fork,split,.133,.092,2,.076);
      for(const side of [-1,1]) {
        const bud=crown(1.104+noise(.075),b+side*.39);
        branch(split,bud,.101,.064,3,.055);
      }
      if(s===-1&&k===1)branch(split,crown(.083,0),.083,.052,3,.025);
    }
  }

  function rosette({p,a,r}) {
    const outward=radial(a);
    const phase=random()*turn;
    const size=1.025+noise(.093);
    const warmth=.42+noise(.215);
    const baseWind=wind(p.y);
    const startColor=C(0x123d35).lerp(C(0x515929),warmth*.66);
    const bodyColor=C(0x10534b).lerp(C(0x6e8e37),warmth);
    const tipColor=C(0x53a26b).lerp(C(0xacc559),warmth);
    // Tightly packed terminal leaves turn from a drooping outer skirt to
    // the upright new growth. The whole fan has a gentle outward lean.
    const count=r>2.8?42:37;
    for(let i=0;i<count;i++){
      const t=(i+random()*.46)/count,angle=i*golden+phase+noise(.057);
      const direction=radial(angle),across=radial(angle+PI/2);
      const spread=(.91-.05*t-.744*t*t)*size*(1+noise(.16));
      const lift=(-.267+1.27*t+.135*sin(PI*t)+noise(.125))*size;
      const arch=.126+.117*(1-t)+noise(.053);
      const width=(.105+.043*sin(t*PI)+noise(.017))*size;
      const lean=.065*r*size;
      const start=p.clone().addScaledVector(direction,.041).addScaledVector(up,.062*t);
      const twist=noise(.35),kink=noise(.135),hue=1+noise(.175);
      const old=t<.135&&random()<.26;
      const halfColor=old?C(0x8f7538):bodyColor.clone().multiplyScalar(hue*(.65+.44*t));
      const tip=old?C(0xc79450):tipColor.clone().multiplyScalar(hue*(.74+.47*t));
      const blade=(q,u,w,c)=>{
        const centre=start.clone().addScaledVector(direction,spread*q)
          .addScaledVector(up,lift*q+arch*sin(q*PI))
          .addScaledVector(outward,lean*q*q)
          .addScaledVector(across,kink*q*q);
        const pos=centre.addScaledVector(across,width*w*u)
          .addScaledVector(up,width*w*(twist*u-.27*abs(u)))
          .addScaledVector(direction,width*w*(.28*abs(u)-twist*u)*t);
        return vertex(leaf,pos,c,u*.5+.5,q,baseWind+(1-baseWind)*q*q);
      };
      const base=blade(0,0,0,startColor);
      const wide=[-1,0,1].map(u=>blade(.386,u,1,C(halfColor,u===0?1.29:u<0 ? .69 : .99)));
      const narrow=[-1,1].map(u=>blade(.745,u,.617,halfColor.clone().lerp(tip,.62).multiplyScalar(u<0 ? .89 : 1.08)));
      const end=blade(1,0,0,tip);
      for(let j=0;j<2;j++){
        tri(leaf,base,wide[j],wide[j+1]);
        tri(leaf,wide[j],narrow[j],wide[j+1]);
      }
      tri(leaf,wide[1],narrow[0],narrow[1]);
      tri(leaf,narrow[0],end,narrow[1]);
    }
  }
  for(const bud of heads)rosette(bud);

  // Small ripening fruit sprays hang just underneath a few older crowns.
  function fruits({p,a}){
    const stem=q=>Array.from({length:4},(_,k)=>{
      const x=q.clone().addScaledVector(radial(k*PI*.5),.017);
      return vertex(wood,x,C(0x725735),k/4,p.y-q.y,wind(p.y));
    });
    let prev=stem(p);
    for(let i=0;i<3;i++){
      const next=p.clone().addScaledVector(radial(a),.145+.058*i).addScaledVector(up,-.12-i*.097);
      const piece=stem(next);
      bridge(wood,piece,prev);prev=piece;
      for(let j=0;j<3;j++){
        const theta=j*turn/3+2*i, r=.046+noise(.009);
        const pos=next.clone().addScaledVector(radial(theta),.038).addScaledVector(up,noise(.012));
        const w=wind(p.y);
        const c=C(0xbc481e).lerp(C(0xea9227),random());
        const top=vertex(fruit,pos.clone().addScaledVector(up,r*1.06),C(c,1.26),.5,1,w);
        const low=vertex(fruit,pos.clone().addScaledVector(up,-r*1.08),C(c,.58),.5,0,w);
        const row=[];
        for(let l=0;l<5;l++)row.push(vertex(fruit,pos.clone().addScaledVector(radial(l*turn/5),r),c,l/5,.5,w));
        for(let l=0;l<5;l++){
          tri(fruit,top,row[l],row[(l+1)%5]);
          tri(fruit,low,row[(l+1)%5],row[l]);
        }
      }
    }
  }
  for(const i of [0,7,17,24,30])fruits(heads[i]);
  for(const m of [wood,leaf,gum,fruit]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(m.w,1));
    g.setIndex(m.indices);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,side:THREE.DoubleSide,
      roughness:m.roughness,metalness:m.metalness,map:m===wood?barkGrain():null});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=m.name;tree.add(mesh);
  }
  return tree;
}
