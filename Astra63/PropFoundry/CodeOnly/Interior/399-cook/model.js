import * as THREE from 'three';

// 밀가루 반죽판 | 65 x 45 cm pastry board, countertop at y = 0.
export const view = [.46,.946,1];

export function createProp() {
  const prop=new THREE.Group();
  prop.name='밀가루 반죽판';
  const {PI,cos,sin,pow,abs,exp,min,max}=Math;
  const tau=PI*2,W=.65,D=.45,H=.041, R=.036;
  const dx=-.041,dz=.05, pinZ=-.119,pinAngle=-.144;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const color=(n,w=1)=>new THREE.Color(n).multiplyScalar(w);
  const blend=(a,b,t)=>color(a).lerp(color(b),t);
  const sq=a=>a*a;
  const gaussian=t=>exp(-t*t);
  let seed=863;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const between=(a,b)=>lerp(a,b,rnd());
  const batches=[];
  function batch(name,texture=null,roughness=.68) {
    const material=new THREE.MeshStandardMaterial({
      name,map:texture,vertexColors:true,roughness,side:THREE.DoubleSide
    });
    const b={material,p:[],c:[],uv:[],tri:[]};
    batches.push(b);
    return b;
  }
  function patch(b,n,m,fn) {
    for(let i=0;i<=n;i++) for(let j=0;j<=m;j++) {
      const u=i/n,v=j/m;
      const [p,c,s=u,t=v]=fn(u,v,i,j);
      const k=b.p.length/3;
      b.p.push(...p);b.c.push(c.r,c.g,c.b);b.uv.push(s,t);
      if(i && j) b.tri.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
    }
  }
  const canvas=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  };
  function map(ctx,name) {
    const t=new THREE.CanvasTexture(ctx.canvas);
    t.name=name;t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=4;
    return t;
  }
  function oval(ctx,x,y,rx,ry,paint,angle=0) {
    ctx.fillStyle=paint;ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill();
  }
  // Hand-planed grain is bent around knots, with soft differences in colour
  // between the individual edge-glued staves.
  function wood(ctx,base,knots) {
    const {width:w,height:h}=ctx.canvas;
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    const shift=(x,y)=>{
      let d=3.2*sin(y*.068+x*.012)+6.6*sin(x*.0053+y*.014)+.0026*x;
      for(const [cx,cy,r] of knots) {
        const t=(y-cy)/(.68*r);
        d+=r*.87*t*exp(-.65*t*t-sq((x-cx)/(3.5*r)));
      }
      return d;
    };
    ctx.lineCap='round';
    function grain(start,end,y,width,shade) {
      ctx.beginPath();
      const n=1+Math.ceil((end-start)/9);
      for(let j=0;j<=n;j++) {
        const x=lerp(start,end,j/n);
        ctx.lineTo(x,y+shift(x,y));
      }
      ctx.strokeStyle=shade;ctx.lineWidth=width;ctx.stroke();
    }
    for(let y=-20;y<h+24;y+=between(8,21)) {
      grain(0,w,y,between(10,24),rnd()<.61?'#fdd28038':'#82381636');
      grain(0,w,y,between(1,4),'#74341250');
      grain(0,w,y+4,1.7,'#ffdc8e73');
    }
    for(let i=0;i<h*.64;i++) {
      const x=between(-70,w), y=between(0,h);
      grain(x,x+between(10,210),y,between(.7,2.2),rnd()<.54?'#6325143b':'#ffe59462');
    }
    for(const [x,y,r] of knots) {
      const v=y+shift(x,y);
      for(const [f,c] of [[1.84,'#8548265e'],[1.62,'#e1a65c'],[1.37,'#955126'],[1.19,'#db8a43'],[.88,'#723618'],[.71,'#9f4e22'],[.35,'#5c2b1b']]) {
        oval(ctx,x+r*.27*f,v,f*r,f*r*.373,c,.065);
      }
    }
  }
  const topCtx=canvas(1040,720);
  wood(topCtx,'#cd8546',[[141,142,20],[862,465,29],[283,607,17],[679,114,11]]);
  for(const y of [144,295,431,579]) {
    topCtx.fillStyle='#a448182d';topCtx.fillRect(0,y,1040,1.55);
    topCtx.fillStyle='#ffd07e5c';topCtx.fillRect(0,y+2,1040,1);
    topCtx.fillStyle='#ffda8614';topCtx.fillRect(0,y+3,1040,48);
  }
  const capCtx=canvas(720,180);
  wood(capCtx,'#a9582f',[[430,98,14]]);
  for(const s of [-1,1]) {
    topCtx.save();
    topCtx.translate(s===-1?0:1040,s===-1?720:0);
    topCtx.rotate(s*PI/2);
    topCtx.drawImage(capCtx.canvas,0,0,720,87);
    topCtx.fillStyle='#6d331f';topCtx.fillRect(0,86,720,2.6);
    topCtx.fillStyle='#f3b263';topCtx.fillRect(0,89,720,1.6);
    topCtx.restore();
  }
  const flank=canvas(780,168);wood(flank,'#b26b38',[[253,65,18],[642,135,10]]);
  const rollerCtx=canvas(768,512);
  wood(rollerCtx,'#e9b368',[[138,208,14],[619,375,20]]);
  for(let i=0;i<115;i++) {
    const x=between(150,605),y=between(0,512);
    oval(rollerCtx,x,y,between(4,66),between(1,7),'#fff2da1f',between(-.11,.11));
  }
  // Flour lives on the working surface only. The sweep of the previous
  // fold, finger tracks and the pin's contact mark stay on the board.
  function flour() {
    const ctx=topCtx;
    ctx.save();ctx.translate(520+dx*1600,360+dz*1600);
    for(let i=0;i<150;i++) {
      const x=between(-287,346),y=between(-239,217);
      oval(ctx,x,y,between(3,54),between(.5,1.3),i%2?'#5c271439':'#fff1a65c',between(-1.25,.91));
    }
    const dust=canvas(1040,720);
    dust.translate(520+dx*1600,360+dz*1600);
    const radial=dust.createRadialGradient(0,0,48,0,0,364);
    radial.addColorStop(0,'#ffeedccb');radial.addColorStop(.59,'#fcf4e2b9');
    radial.addColorStop(1,'#fff8ec00');
    dust.save();dust.scale(1.25,.77);
    oval(dust,0,0,400,400,radial);dust.restore();
    dust.lineCap='round';
    function swipe(x,y,r,a,l,w,shade) {
      dust.beginPath();dust.ellipse(x,y,r,r*.72,-.1,a,a+l);
      dust.lineWidth=w;dust.strokeStyle=shade;dust.stroke();
    }
    for(let i=0;i<98;i++) {
      const a=between(0,tau),r=between(163,321);
      swipe(20,-6,r,a,between(.06,1.8),between(1.1,8),i%2?'#fffdf451':'#fff0d637');
    }
    dust.globalCompositeOperation='destination-out';
    for(let i=0;i<38;i++) {
      const a=between(0,tau);
      swipe(20,-6,between(181,335),a,between(.1,.84),between(1,6),'#ffffff46');
    }
    for(let i=0;i<3;i++) {
      const r=251+i*20;
      swipe(-41,-35,r,.23+i*.08,.73,11,'#ffffff83');
      swipe(-41,-35,r,.24+i*.08,.716,5,'#ffffff75');
    }
    dust.globalCompositeOperation='source-over';
    for(let i=0;i<2650;i++) {
      const a=rnd()*tau,r=between(158,396);
      const x=12+r*cos(a), y=-10+.71*r*sin(a);
      if(abs(x)>343 || y>259) continue;
      const k=between(.5,2.4)*(rnd()<.09?1.95:1);
      oval(dust,x,y,k,k*.91,i%3?'#fff8eab5':'#fff2cd7b');
    }
    for(const [x,y,r] of [[-168,141,26],[184,-65,37],[246,71,16],[93,161,21]]) {
      for(let i=0;i<61;i++) {
        oval(dust,x+r*(rnd()+rnd()-1),y+.61*r*(rnd()+rnd()-1),
          between(.7,5),between(.6,4),'#fff7eaba');
      }
    }
    ctx.restore();
    ctx.drawImage(dust.canvas,0,0);
    // Darkening at points of contact, without any shadow on the floor.
    function contact(x,z,rx,rz,angle) {
      ctx.save();
      ctx.translate(520+x*1600,360+z*1600);ctx.rotate(angle);
      ctx.scale(rx*1600,rz*1600);
      const grd=ctx.createRadialGradient(0,0,.24,0,0,1);
      grd.addColorStop(0,'#541f10c6');grd.addColorStop(.64,'#5d311f7a');
      grd.addColorStop(1,'#6d311700');
      oval(ctx,0,0,1,1,grd);ctx.restore();
    }
    contact(dx,dz,.151,.119,-.17);
    for(let i=-3;i<=3;i++) contact(i*.046,pinZ+i*.046*sin(pinAngle),.059,.034,pinAngle);
    contact(.145,.088,.042,.029,.4);
  }
  flour();
  const surface=batch('Flour dust and knife marks | maple board',map(topCtx,'Maple with flour and finger sweeps'));
  const timber=batch('Oiled maple | board edges and underside',map(flank,'Side grain'));
  const pin=batch('Rolling pin | worn beech',map(rollerCtx,'Turned beech and flour'));
  const trim=batch('Walnut dowels and turned handles',null,.44);
  const paste=batch('Fresh kneaded dough | soft wheat',null,.94);
  const chalk=batch('Dry flour | crumbs on the board',null,.98);

  // Rounded breadboard ends, bevels and pegs. The underside is flush at y=0.
  const outline=[];
  for(let i=0;i<4;i++) {
    const a=PI*.5*i;
    const x=(i===0||i===3?1:-1)*(W/2-R),z=(i<2?1:-1)*(D/2-R);
    for(let j=0;j<=9;j++) {
      const ang=a+j*PI/18;
      outline.push([x,z,cos(ang),sin(ang)]);
    }
    if(i===0 || i===2) for(const f of [1,.944,.936,.928,0,-.928,-.936,-.944,-1]) {
      if(abs(f)<1) outline.push([x*f,z,0,i===0?1:-1]);
    }
  }
  function edge(i,r,y,f=1) {
    const [x,z,s,c]=outline[i%outline.length];
    return [(x+(R-r)*s)*f,y,(z+(R-r)*c)*f];
  }
  const profile=[[.008,0,.6],[.003,.002,.67],[0,.007,.81],[0,H-.007,.91],
    [.0015,H-.0036,1.12],[.0043,H-.0012,1.26],[.008,H,1.31]];
  patch(timber,outline.length,profile.length-1,(u,v,i,j)=>{
    const [r,y,k]=profile[j],p=edge(i,r,y);
    const end=abs(p[0])>.271;
    return [p,color(end?0xd69b77:0xffffff,k*.73),p[0]*2.7+p[2]*2.1,y*16+.05];
  });
  patch(surface,outline.length,1,(u,v,i)=>{
    const p=edge(i,.008,H,1-v*.99995);
    return [p,color(0xffffff,.628),.5+p[0]/W,.5-p[2]/D];
  });
  patch(timber,outline.length,1,(u,v,i)=>{
    const p=edge(i,.008,0,1-v*.99995);
    return [p,color(0xeebb8d),.5+p[0]/W,.5-p[2]/D];
  });
  function dowel(x,z) {
    patch(trim,14,4,(u,v,i,j)=>{
      const r=[.0092,.0082,.0077,.0047,.00003][j], a=tau*u;
      return [[x+r*cos(a),H+.00018+.0006*v,z+r*sin(a)],
        color([0x723919,0x562c1c,0xd5924f,0xa35e2f,0x7d4528][j],1+.12*cos(a*2))];
    });
  }
  for(const s of [-1,1]) for(const t of [-1,1]) dowel(s*.296,t*.159);

  const cp=cos(pinAngle),sp=sin(pinAngle),pr=.043;
  function roller(x,r,a) {
    return [x*cp-r*sin(a)*sp,H+pr+r*cos(a),pinZ+x*sp+r*sin(a)*cp];
  }
  const half=[[0,.043,1],[.08,.043,1],[.146,.043,.91],[.157,.0428,.91],
    [.162,.042,1.04],[.166,.039,1.11],[.168,.035,.9],[.168,.018,.65],[.168,.013,.41]];
  const body=half.slice(1).reverse().map(([x,r,k])=>[-x,r,k]).concat(half);
  patch(pin,body.length-1,44,(u,v,i)=>{
    const [x,r,k]=body[i];
    return [roller(x,r,v*tau+PI),color(0xffeed7,k*.72),.5+x/.345,v];
  });
  for(const side of [-1,1]) {
    const grip=[
      [.167,.013,0x5a2616],[.171,.017,0x9f5329],[.176,.017,0xd6843c],
      [.178,.016,0x823e22],[.182,.012,0x622d1c],[.195,.013,0x874222],
      [.217,.016,0xab592c],[.234,.019,0xbb6b34],[.246,.019,0x9b522a],
      [.248,.017,0x78341a],[.251,.019,0xd38c4e],[.256,.019,0xaa5928],
      [.262,.016,0x934d28],[.266,.01,0x8a4829],[.267,.0002,0xb6733d]
    ];
    patch(trim,grip.length-1,24,(u,v,i)=>{
      const [x,r,c]=grip[i],a=tau*v;
      return [roller(x*side,r,a),color(c,.94+.061*cos(5*a+3*u)+.05*sin(a*2))];
    });
    const bead=[[.133,.04296],[.134,.0432],[.136,.04322],[.137,.04296]];
    for(const shift of [0,.006]) patch(trim,3,36,(u,v,i)=>
      [roller((bead[i][0]+shift)*side,bead[i][1],v*tau),color(0xad6939)]);
  }

  // A single elastic mass. The rolled-in lip and creases are part of the
  // same continuous surface as the softly floured crown.
  function knead(x,z,rx,rz,h,turn,major) {
    const rings=major?38:13,around=major?76:27;
    const c=cos(turn),s=sin(turn);
    patch(paste,around,rings,(u,v)=>{
      const a=u*tau, t=PI*(.0003+.9994*v);
      const side=sin(t),up=(1-cos(t))*.5;
      let r=pow(side,.77)*(1.073-.21*up);
      const fold=gaussian((v-.42-.05*cos(2*a+.27))/.052);
      r+=.032*fold+.043*sin(3*a+v*2)*side+.023*sin(5*a-3*v)*side;
      const X=r*cos(a),Z=r*sin(a);
      const seam=gaussian((Z-.19+.22*cos(X*3.19)+.3*X)/.073)*gaussian((X+.13)/.57);
      const pinch=gaussian((X+.36+.49*Z)/.089)*gaussian((Z+.26)/.43);
      const fold2=gaussian((Z-.46-.19*sin(3*X))/.046)*gaussian((X-.23)/.38);
      const lip=gaussian((Z-.05+.2*cos(X*3.19)+.3*X)/.183)*gaussian((X+.18)/.57);
      const push=gaussian((X-.52-.27*Z)/.135)*gaussian((Z-.28)/.27);
      const dent=seam*.084+pinch*.07+fold2*.054+push*.048;
      const top=min(1,max(0,(v-.45)*5));
      const crown=pow(up,1.05)+top*(-dent+.069*lip+.009*sin(11*X+2*Z)*cos(8*Z));
      const A=rx*(X+.083*up),B=rz*(Z-.068*up);
      const p=[x+c*A-s*B,H+.00006+h*crown,z+s*A+c*B];
      const tint=blend(0x703918,0xd2a067,min(1,1.85*up+.08));
      const meal=.045*sin(X*11+Z*5)+.056*cos(15*Z-X*6)+.035*sin(26*X+7*Z);
      tint.lerp(color(0xf6dbb4),up*.72+meal);
      return [p,tint.multiplyScalar((major?.689:.765)*(1-top*dent*3.7-.074*fold))];
    });
  }
  knead(dx,dz,.123,.096,.092,-.19,true);
  knead(.145,.088,.031,.018,.024,.41,false);
  knead(.17,.06,.008,.006,.007,.4,false);
  // A few coarse flour clumps collect alongside the hand-drawn finer meal.
  for(const [x,z,spread] of [[-.151,.138,.019],[.078,.011,.026],[.104,.111,.016],[.025,.156,.013]]) {
    for(let k=0;k<13;k++) {
      const a=rnd()*tau,d=spread*rnd(),r=between(.0008,.0038);
      const X=x+d*cos(a),Z=z+d*.61*sin(a);
      patch(chalk,6,2,(t,v)=>{
        const radius=r*(1-.997*v*v);
        return [[X+radius*cos(t*tau),H+v*r*.74,Z+radius*sin(t*tau)*.88],blend(0xc3986e,0xffefc7,v)];
      });
    }
  }
  for(const b of batches) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.tri);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,b.material);
    mesh.name=b.material.name;
    prop.add(mesh);
  }
  return prop;
}
