import * as THREE from 'three';

// 우산형 아카시아 • umbrella thorn. The root collar is at the origin.
export const view = [.62,.115,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='우산형 아카시아';
  const {sin,cos,PI}=Math, tau=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const dir=a=>V(cos(a),0,sin(a));
  const rgb=c=>new THREE.Color(c);
  const clamp=x=>Math.max(0,Math.min(x,1));
  let seed=516470;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const rand=(a,b)=>a+random()*(b-a);
  const list=[];
  function layer(name,settings) {
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,...settings});
    const b={mat,p:[],uv:[],col:[],weight:[],ix:[]};
    list.push(b);
    return b;
  }
  function emit(b,p,c,u,v,w) {
    b.p.push(p.x,p.y,p.z); b.uv.push(u,v);
    b.col.push(c.r,c.g,c.b); b.weight.push(clamp(w));
  }
  function quad(b,a,c,d,e){b.ix.push(a,c,d,a,d,e);}
  function paint(name,draw,tile=true) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    draw(c);
    const map=new THREE.CanvasTexture(canvas);
    map.name=name; map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    if(tile)map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const grain=paint('Long fissures and sunlit ridges',c=>{
    c.fillStyle='#efdfc8';c.fillRect(0,0,512,512);
    for(let j=0;j<178;j++){
      const x=rand(0,512),y=rand(0,512), length=rand(31,221);
      const width=j<67?rand(7,25):rand(1.2,5.1);
      const points=[];
      for(let i=0;i<=7;i++){
        const t=i/7,v=y+t*length;
        points.push([x+7*sin(v*.035+x*.017)+rand(-3,3),v,width*sin(t*PI)*rand(.38,1.23)]);
      }
      const tone=j<67?'#947361':'#4b3437';
      for(const dy of [0,-512])for(const dx of [0,-512,512]){
        if(x+dx<-40||x+dx>550||y+length+dy<0)continue;
        c.globalAlpha=j<67?.38:.53;
        c.beginPath();
        for(const [u,v] of points)c.lineTo(u+dx,v+dy);
        for(let i=7;i>=0;i--) {
          const [u,v,w]=points[i]; c.lineTo(u+dx+w,v+dy);
        }
        c.closePath();c.fillStyle=tone;c.fill();
        c.beginPath();
        for(const [u,v,w] of points)c.lineTo(u+w+dx+1,v+dy);
        c.strokeStyle='#fffadd';c.lineWidth=j<67?3.4:1.7;c.stroke();
      }
    }
  });
  const dapple=paint('Overlapping washes of acacia foliage',c=>{
    c.fillStyle='#f9fbe7';c.fillRect(0,0,512,512);
    for(let i=0;i<970;i++) {
      const x=rand(0,512),y=rand(0,512),r=i<210?rand(15,52):rand(3,15);
      const color=i%3===1?'#97ab88':i%3===2?'#fffdcf':'#829372';
      const alpha=rand(.12,.35),angle=rand(-1.3,1.3);
      const points=Array.from({length:9},(_,j)=>{
        const a=tau*j/9,l=r*rand(.64,1.25);
        return [l*cos(a)*cos(angle)-l*.6*sin(a)*sin(angle),l*cos(a)*sin(angle)+.6*l*sin(a)*cos(angle)];
      });
      for(const dx of [0,-512,512])for(const dy of [0,-512,512]){
        const px=x+dx,py=y+dy;
        if(px<-70||py<-70||px>582||py>582)continue;
        c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();
        for(const [a,b] of points)c.lineTo(px+a,py+b);
        c.closePath();c.fill();
      }
    }
  });
  // Bipinnate leaf fans. Their stems meet at the lower middle of each
  // curved strip. The two ranks of leaflets tilt towards the shoot tip.
  const feather=paint('Pairs of acacia leaflets',c=>{
    c.lineCap='round';
    function leaflet(x,y,a,len,w,tint) {
      c.save();
      c.translate(x,y);c.rotate(a);
      c.fillStyle=tint;
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(len*.18,-w*.66,len*.78,-w*.92,len,0);
      c.bezierCurveTo(len*.87,w*.68,len*.3,w*.82,0,0);
      c.fill();c.restore();
    }
    for(let i=0;i<5;i++){
      const dx=(i-2)*96.5,dy=-410+Math.abs(i-2)**1.75*47+rand(-28,14);
      const curve=t=>[256+dx*t+10*sin(t*PI+i)*t,508+dy*t-58*sin(t*PI)];
      c.beginPath();
      for(let j=0;j<=13;j++)c.lineTo(...curve(j/13));
      c.strokeStyle='#bac598';c.lineWidth=6.5;c.stroke();
      for(let j=0;j<9;j++){
        const t=.12+j*.102,[x,y]=curve(t),[xx,yy]=curve(t+.01);
        const angle=Math.atan2(yy-y,xx-x);
        const w=rand(24,37)*(1.1-.29*t),len=rand(46,73)*(1.08-.34*t);
        for(const sign of [-1,1])leaflet(x,y,angle+sign*rand(.64,1.28),len,w,
          j<3?'#d1dcba':j>6?'#ffffde':i%2?'#f3f7c6':'#e1edcd');
      }
      const [x,y]=curve(.95);
      leaflet(x,y,Math.atan2(dy,dx),52,22,'#fffeca');
    }
  },false);

  const timber=layer('Umbrella thorn • weathered sienna bark',{roughness:.91,map:grain});
  const foliage=layer('Flattened olive crown • cool undersides',{roughness:.91,map:dapple});
  const fans=layer('Tender compound leaves • warm tips',{
    roughness:.88,map:feather,alphaTest:.37,side:THREE.DoubleSide
  });

  // Swept polygonal branches with a parallel-transported cross section.
  // Every station carries an explicit bend weight inherited by its forks.
  function wood(knots,n=7,cut=false) {
    const rows=knots.map(([x,y,z,r,w])=>({p:V(x,y,z),r,w}));
    const start=timber.p.length/3;
    const phase=rand(0,PI),offset=random();
    let u=V(1,0,0),dist=0;
    for(let i=0;i<rows.length;i++){
      const {p,r,w}=rows[i],prior=rows[Math.max(0,i-1)].p;
      const t=rows[Math.min(rows.length-1,i+1)].p.clone().sub(prior).normalize();
      if(p.y===0)t.set(0,1,0);
      if(i===0&&Math.abs(t.x)>.87)u.set(0,0,1);
      u.addScaledVector(t,-u.dot(t)).normalize();
      const v=u.clone().cross(t).normalize();
      dist+=p.distanceTo(prior);
      for(let j=0;j<=n;j++){
        const a=phase+tau*j/n+i*.072;
        const size=r*(1+.076*cos(5*a+.33*i)+.049*cos(3*a-.72*i));
        const pt=p.clone().addScaledVector(u,size*cos(a)).addScaledVector(v,size*sin(a));
        pt.y=Math.max(0,pt.y);
        const shade=.42+.21*sin(3*a+.24*dist)+.13*cos(7*a)+.1*cos(a-1.4)+.035*p.y;
        const c=rgb(0x392637).lerp(rgb(0xa06b43),clamp(shade));
        if(cut&&i===rows.length-1)c.copy(rgb(0xdfb06d));
        emit(timber,pt,c,j/n*(n>9?1.6:.74),.45*dist+offset,w);
        if(i&&j){
          const d=start+i*(n+1)+j;
          quad(timber,d-n-2,d-1,d,d-n-1);
        }
      }
    }
    for(const end of [0,rows.length-1]){
      const k=start+end*(n+1);
      for(let j=2;j<n;j++){
        if(end)timber.ix.push(k,k+j,k+j-1);
        else timber.ix.push(k,k+j-1,k+j);
      }
    }
  }
  // Old stem, flared root spurs and an exposed storm scar.
  const split=[-.25,1.89,.09,.31,.034],crotch=[.074,2.58,-.09,.25,.075];
  wood([[0,0,0,.48,0],[.02,.214,-.02,.399,0],[-.03,.59,-.08,.31,.003],
    [-.19,1.08,-.03,.289,.011],[-.28,1.57,.061,.279,.021],split,
    [-.126,2.22,.02,.279,.044],crotch,[-.14,2.98,-.206,.209,.102],
    [-.457,3.47,-.208,.174,.14],[-.386,3.93,-.09,.138,.181],
    [.033,4.42,.035,.091,.237],[.143,4.89,-.028,.048,.33]],14);
  for(let i=0;i<7;i++){
    const a=i*tau/7+rand(-.16,.16),d=rand(.68,1.12);
    wood([[-.03,.63,-.068,.16,0],[.273*cos(a),.262,.273*sin(a),.188,0],
      [.56*cos(a+.12),.09,.56*sin(a+.12),.117,0],
      [d*cos(a+.25),.013,d*sin(a+.25),.024,0]],6);
  }
  wood([[-.2,1.24,.02,.119,.01],[-.04,1.46,.24,.107,.019],
    [-.01,1.6,.33,.079,.02],[-.027,1.64,.365,.07,.023]],8,true);

  const left=[-1.77,2.84,.26,.167,.115],right=[1.59,3.03,.083,.167,.123];
  wood([[-.25,1.76,.09,.19,.028],[-.654,2.14,.168,.239,.049],
    [-1.206,2.385,.26,.202,.073],left,[-2.186,3.19,.16,.151,.153],
    [-3,3.385,.196,.113,.203],[-3.63,3.834,.34,.069,.278]],10);
  wood([[.02,2.37,-.05,.159,.065],[.547,2.77,.08,.223,.083],
    [.94,2.846,.154,.188,.1],right,[2.125,3.368,.259,.146,.168],
    [2.91,3.46,.123,.103,.217],[3.48,3.79,.186,.062,.293]],10);
  const fore=[.27,3.61,1.32,.122,.162],rear=[-.818,3.652,-1.68,.122,.161];
  wood([[-.16,2.897,-.173,.157,.1],[.04,3.236,.562,.145,.131],fore,
    [.255,3.977,1.906,.083,.217],[.43,4.198,2.69,.064,.291]],8);
  wood([[-.061,2.62,-.117,.159,.079],[-.327,3.101,-.704,.141,.119],
    [-.505,3.274,-1.212,.136,.137],rear,[-.717,4.125,-2.264,.086,.236],
    [-.228,4.35,-2.731,.063,.303]],8);
  const tipList=[
    // Parent socket, hand-placed elbow, scaffold tip and horizontal spread.
    [null,null,[-3.63,3.834,.34],1.53,1.34],
    [left,[-2.308,3.54,-.71],[-3.03,4.176,-1.549],1.45,1.32],
    [left,[-2.372,3.256,1.53],[-2.72,3.855,2.03],1.36,1.16],
    [null,null,[3.48,3.79,.186],1.56,1.37],
    [right,[2.425,3.65,-.633],[2.92,4.051,-1.737],1.39,1.3],
    [right,[2.082,3.377,1.44],[2.514,3.91,2.24],1.47,1.14],
    [null,null,[.43,4.198,2.69],1.57,1.27],
    [fore,[-.62,3.892,1.784],[-1.306,4.23,2.086],1.41,1.3],
    [null,null,[-.228,4.35,-2.731],1.59,1.32],
    [rear,[-1.549,4.02,-1.685],[-1.749,4.43,-2.302],1.3,1.18],
    [[-.43,3.56,-.157,.119,.152],[-1.248,4.052,.01],[-1.947,4.597,.325],1.54,1.51],
    [[.935,2.844,.15,.119,.099],[1.018,3.996,.316],[1.674,4.53,.539],1.59,1.39],
    [[-.428,3.62,-.188,.124,.164],[.595,4.347,-.915],[1.496,4.483,-1.625],1.42,1.24],
    [null,null,[.143,4.89,-.028],1.83,1.77]
  ];

  function frond(base,a,w,l,rise,shade,tip,weight) {
    const fore=dir(a),across=dir(a+PI/2),curve=rand(-.18,.23)*w;
    const k=fans.p.length/3;
    for(let j=0;j<3;j++) {
      const t=j*.5;
      for(let i=0;i<3;i++) {
        const s=i-1;
        const p=base.clone().addScaledVector(fore,t*l-.11*l*s*s)
          .addScaledVector(across,s*w*.5+curve*t*t);
        p.y+=rise*t+.08*sin(PI*t)-.054*s*s*t;
        const tint=shade.clone().lerp(tip,Math.min(1,t*1.15));
        emit(fans,p,tint,i*.5,t,weight+(1-weight)*t*t);
        const d=k+j*3+i;
        if(i&&j)quad(fans,d-4,d-3,d,d-1);
      }
    }
  }
  function crown(center,rx,rz,h,rotation,brightness,wind,core) {
    const n=core?10:7, phase=rand(0,tau);
    const xaxis=dir(rotation),zaxis=dir(rotation+PI/2);
    const tilt=rand(-.12,.12);
    const spread=(a,r)=>xaxis.clone().multiplyScalar(rx*r*cos(a))
      .addScaledVector(zaxis,rz*r*sin(a));
    const low=rgb(0x0c3736).lerp(rgb(0x294d32),random()).multiplyScalar(brightness);
    const middle=rgb(0x34643c).lerp(rgb(0x53762f),random()).multiplyScalar(brightness);
    const high=rgb(0x7d9e36).lerp(rgb(0xc5af46),random()).multiplyScalar(brightness);
    const k=foliage.p.length/3;
    const ring=[[.63,-.67,low.clone().lerp(middle,.16)],
      [1.0,-.08,middle],[.75,.646,middle.clone().lerp(high,.66)]];
    function vertex(p,col,w){
      emit(foliage,p,col,p.x*.89+p.y*.68,p.z*.89+p.y*.76,w);
    }
    vertex(center.clone().setY(center.y-h*.94),low,wind);
    for(let j=0;j<ring.length;j++) {
      const [width,up,base]=ring[j];
      for(let i=0;i<n;i++) {
        const a=phase+tau*(i+j*.174)/n, l=width*(1+.095*sin(3*a+.35)+rand(-.069,.049));
        const p=center.clone().add(spread(a,l));
        p.y+=h*(up+rand(-.176,.163))+tilt*rx*cos(a)*width;
        vertex(p,base.clone().multiplyScalar(rand(.86,1.08)),wind+.07*j);
        const b=k+1+j*n,idx=b+i,next=b+(i+1)%n;
        if(j)quad(foliage,idx-n,idx,next,next-n);
        else foliage.ix.push(k,idx,next);
      }
    }
    const top=foliage.p.length/3;
    vertex(center.clone().setY(center.y+h*.98),high,wind+.15);
    for(let i=0;i<n;i++)foliage.ix.push(top,top-n+(i+1)%n,top-n+i);
    // The small feather sprays grow out through the outer shell, breaking
    // the outline at several inclinations without a camera-facing plane.
    const count=core?10:8;
    for(let i=0;i<count;i++){
      const a=phase+tau*i/count+rand(-.19,.19);
      const outer=i%3!==1;
      const root=center.clone().add(spread(a,outer?.638:.22));
      root.y+=h*(outer?rand(-.09,.42):rand(.65,.85))+tilt*rx*.46*cos(a);
      const width=Math.min(.92,rx)*rand(.61,.94),l=Math.min(1.13,rx)*rand(.55,.809);
      const rise=h*(outer?rand(-.71,.055):rand(.04,.62));
      frond(root,a+rotation,width,l,rise,outer?low:middle,
        high.clone().multiplyScalar(outer?.84:1.17),wind+.11);
    }
  }
  for(const [socket,elbow,endpoint,rx,rz] of tipList) {
    const end=V(...endpoint);
    if(socket) {
      const start=V(...socket),mid=V(...elbow);
      const a=start.clone().lerp(mid,.53),b=mid.clone().lerp(end,.58);
      a.y+=rand(-.139,.115);a.x+=rand(-.135,.135);
      b.y-=.12;b.z+=rand(-.151,.162);
      wood([[...start,.088,socket[4]],[...a,.108,.179],[...mid,.089,.211],
        [...b,.064,.258],[...end,.05,.31]],7);
    }
    const phase=rand(0,PI),tone=rand(.82,1.04)+(end.y-4.1)*.085;
    crown(end.clone().add(V(0,.326,0)),rx*.9,rz*.9,.42,0,tone,.34,true);
    for(let i=0;i<5;i++){
      const a=phase+tau*i/5+rand(-.239,.239);
      const spread=rand(.62,.845);
      const p=end.clone().add(V(rx*cos(a)*spread,rand(.157,.42),rz*sin(a)*spread));
      const limb=end.clone().lerp(p,.47);
      limb.y-=rand(.095,.191);
      limb.x+=rand(-.091,.091);
      wood([[...end,.049,.31],[...limb,.035,.392],[...p,.016,.504]],5);
      crown(p,rx*rand(.411,.562),rz*rand(.392,.538),rand(.21,.356),
        a,tone*rand(.74,1.15),.505,false);
    }
  }
  // Fine, low lateral forks show through the gaps beneath the umbrella.
  // Some have sparse new growth, others terminate inside the main crown.
  const twigs=[
    [[-3.41,3.69,.29],[-3.966,3.534,.51],[-4.55,3.73,.68],[-4.86,4.078,.72]],
    [[-2.63,3.29,.18],[-2.899,3.334,.731],[-3.19,3.57,1.16],[-3.27,3.96,1.22]],
    [[-1.34,2.507,.26],[-1.603,2.881,.59],[-2.014,3.113,.889],[-2.074,3.68,1.13]],
    [[-.302,3.214,-.18],[-.5,3.533,.475],[-.939,3.592,.84],[-1.352,4.152,1.17]],
    [[2.018,3.309,.221],[2.333,3.388,-.267],[2.783,3.54,-.675],[2.978,4.042,-.882]],
    [[2.759,3.442,.148],[3.212,3.375,.395],[3.715,3.47,.678],[4.142,3.91,.89]],
    [[3.12,3.584,.14],[3.74,3.48,-.19],[4.236,3.67,-.574],[4.65,3.987,-.61]],
    [[-.747,3.566,-1.563],[-1.154,3.532,-2.172],[-1.367,3.755,-2.947],[-1.525,4.376,-3.29]],
    [[.227,3.545,1.168],[.865,3.506,1.558],[.988,3.661,2.239],[1.368,4.216,2.692]]
  ];
  for(let i=0;i<twigs.length;i++){
    const [p,q,r,s]=twigs[i];
    const angle=Math.atan2(s[2]-p[2],s[0]-p[0]);
    const b=V(...r).addScaledVector(dir(angle+1.24),.328);
    b.y+=.235;
    const d=b.clone().addScaledVector(dir(angle+.8),.275);
    d.y+=.257;
    wood([[...p,.055,.204],[...q,.043,.291],[...r,.026,.385],[...s,.009,.54]],6);
    wood([[...q,.028,.291],[...b,.019,.409],[...d,.007,.534]],5);
    const lateral=V(...r).addScaledVector(dir(angle-1.516),.165);
    lateral.y+=.187;
    wood([[...r,.014,.388],[...lateral,.002,.57]],4);
    for(const pos of [s,d]){
      const bud=V(...pos);
      for(let j=-1;j<2;j++) {
        frond(bud,angle+j*1.09,.347,.31,rand(.046,.186),rgb(0x183627),rgb(0x6f8c37),.56);
      }
    }
    if(i===2||i===5)crown(V(...s),.604,.435,.209,angle,.86,.51,false);
  }
  for(const batch of list){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(batch.col,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(batch.weight,1));
    g.setIndex(batch.ix);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,batch.mat);
    mesh.name=batch.mat.name;
    tree.add(mesh);
  }
  return tree;
}
