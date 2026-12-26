import * as THREE from 'three';

export const view=[.285,.13,1];
const pi=Math.PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const smooth=x=>x*x*(3-2*x);
const clamp=x=>Math.max(0,Math.min(1,x));
const bulge=(x,w)=>Math.exp(-(x*x)/(w*w));

// Vegetable-tanned hide. Work the lights and darks into the leather before
// the small scars and saddle stitches, so the wear reads at a distance.
function hide(w,h,kind,seed,division=-1) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const grain=new Float32Array(65536);
  for(let i=0;i<grain.length;i++)grain[i]=rand()-.5;
  const noise=(x,y)=>{
    const ix=x|0,iy=y|0,dx=smooth(x-ix),dy=smooth(y-iy);
    const a=ix+iy*256;
    return (grain[a&65535]*(1-dx)+grain[(a+1)&65535]*dx)*(1-dy)
      +(grain[(a+256)&65535]*(1-dx)+grain[(a+257)&65535]*dx)*dy;
  };
  const data=ctx.createImageData(w,h),p=data.data;
  const strap=kind==='strap',bib=kind==='bib'||kind==='suede';
  const base=strap?[102,52,33]:bib?[157,84,43]:[175,97,49];
  const scale=bib?1.64:strap?2.8:2.1;
  for(let y=0;y<h;y++){
    const v=y/h,Y=y/scale;
    for(let x=0;x<w;x++){
      const u=x/w,X=x/scale,i=(x+y*w)*4;
      const edge=(strap?Math.min(x,w-x):Math.min(x,w-x,y,h-y))/scale;
      const grain=34*noise(X*.012,Y*.013)+17*noise(X*.043,Y*.041)
        +13*noise(X*.16,Y*.13)+10*noise(X*.38,Y*.37)+(rand()-.5)*19;
      let patina=9*bulge(edge-4,3)-29*bulge(edge,2.2)-14*bulge(edge,14);
      if(bib){
        patina+=16*bulge(u-.55,.33)*bulge(v-.62,.38)-20*bulge(v-.96,.15);
        patina-=26*bulge(u-.18,.1)*bulge(v-.67,.13);
        patina-=17*bulge(u-.82,.11)*bulge(v-.52,.19);
        patina+=20*bulge(u-.4,.19)*bulge(v-.78,.08);
        patina-=24*bulge(v-.62-.1*u,.075)*bulge(u-.78,.11);
        patina+=9*bulge(v-.38+.04*u,.015);
      }else if(!strap){
        patina+=14*bulge(v-.25,.2)-27*bulge(v,.132)-12*bulge(v-1,.19);
        if(division>0)patina-=26*bulge(u-division,.025);
      }
      const s=patina+grain;
      p[i]=base[0]+s;p[i+1]=base[1]+.83*s;p[i+2]=base[2]+.6*s;p[i+3]=255;
    }
  }
  ctx.putImageData(data,0,0);
  if(kind==='bib') {
    // Darken the nap below each pouch and at the waist where it sees less wear.
    ctx.save();
    ctx.filter='blur(14px)';ctx.fillStyle='rgba(60,22,11,.48)';
    for(const [x,y,a,b] of [[.107,.47,.371,.233],[.504,.47,.371,.22],[.276,.135,.396,.156]]){
      ctx.beginPath();ctx.roundRect(x*w,y*h,a*w,b*h,35);ctx.fill();
    }
    ctx.fillRect(0,.374*h,w,.056*h);ctx.restore();
  }
  for(let i=0;i<w*h/840;i++){
    const x=rand()*w,y=rand()*h,dx=(rand()-.55)*44,dy=(rand()-.5)*56;
    ctx.lineWidth=(.35+rand()*1.1)*scale;
    ctx.strokeStyle=rand()>.55?'rgba(49,22,14,.14)':'rgba(255,201,132,.18)';
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.65+rand()*3,y+dy*.3,x+dx,y+dy);ctx.stroke();
  }
  function seam(x1,y1,x2,y2){
    const len=Math.hypot(x2-x1,y2-y1);
    const dash=len/Math.max(1,Math.round(len/(scale*8.3)));
    ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
    ctx.strokeStyle='rgba(53,22,11,.56)';ctx.lineWidth=scale*3.8;ctx.stroke();
    ctx.setLineDash([dash*.61,dash*.39]);ctx.strokeStyle='#ebc58c';ctx.lineWidth=scale*1.94;
    ctx.stroke();ctx.setLineDash([]);
  }
  if(strap){
    seam(14,0,14,h);seam(w-14,0,w-14,h);
  }else if(!bib){
    seam(15,9,15,h-16);seam(w-15,9,w-15,h-16);seam(15,h-16,w-15,h-16);
    if(division>0) seam(division*w,8,division*w,h-17);
  }
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;
  if(strap)t.wrapT=THREE.RepeatWrapping;
  return t;
}

export function createProp(){
  const root=new THREE.Group();root.name='Riveted smith’s work apron';
  const m=new THREE.Group();m.scale.setScalar(.001);root.add(m);
  const material=(name,color,roughness,map=null,metalness=0)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,side:THREE.DoubleSide});
  const leather=hide(1024,1536,'bib',40286);
  const brown=material('Chestnut split hide',0xf2e2d5,.56,leather);
  const suede=material('Suede reverse',0xc2b698,.92,hide(640,960,'suede',74091));
  const edge=material('Burnished leather edges',0x512e21,.65);
  const piping=material('Oiled harness trim',0x71371e,.48);
  const bindings=hide(96,640,'strap',5342);
  const strap=material('Saddle stitched bridle leather',0xfde4c8,.5,bindings);
  const lightStrap=material('Rubbed russet strap',0xfffcf7,.55,bindings);
  const left=material('Copper brown pouch',0xe4c1b1,.51,hide(480,416,'pocket',567));
  const right=material('Divided tool pouch',0xd7b4a1,.51,hide(480,416,'pocket',734,.68));
  const top=material('Chest pocket with pencil seam',0xdab29c,.52,hide(352,280,'pocket',327,.75));
  const brass=material('Aged brass harness fittings',0xd49947,.31,null,.75);
  const gold=material('Rolled brass rivets',0xf4be6e,.27,null,.72);
  const recess=material('Blackened eyelet holes',0x2e1b15,.84);

  function add(g,mat,pos=V(0,0,0)){
    const o=new THREE.Mesh(g,mat);o.position.copy(pos);m.add(o);return o;
  }
  // Parametric panels preserve the rolled hem, pinched waist and the
  // continuation of each fold around to the suede back.
  function sheet(nx,ny,fn,mat,reverse=false,repeats=1){
    const p=[],uv=[],indices=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny;
      p.push(...fn(u,v).toArray());uv.push(u,v*repeats);
      if(i<nx&&j<ny){
        const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;
        if(reverse)indices.push(a,d,b,b,d,e);else indices.push(a,b,d,b,e,d);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();add(g,mat);
  }
  function rim(nx,ny,front,back){
    for(const t of [0,1]){
      sheet(nx,1,(u,v)=>front(u,t).lerp(back(u,t),v),edge);
      sheet(ny,1,(u,v)=>front(t,u).lerp(back(t,u),v),edge);
    }
  }
  function tube(path,r,mat,n=18,closed=false,sides=6){
    const spine=new THREE.CatmullRomCurve3(path,closed);
    add(new THREE.TubeGeometry(spine,n,r,sides,closed),mat);
  }
  function stud(p,r=7.7,direction=V(0,0,1)){
    const points=[[0,-3],[r,-3],[r,1],[r*.82,2.5],[r*.55,3.5],[0,4]];
    const g=new THREE.LatheGeometry(points.map(a=>new THREE.Vector2(...a)),14);
    const o=add(g,gold,p);o.quaternion.setFromUnitVectors(V(0,1,0),direction);
  }
  const width=y=>{
    if(y<=550)return 298+27*smooth(y/550)-29*bulge(y,28);
    if(y<=585)return 325-22*smooth((y-550)/35);
    return 143+160*Math.pow(clamp((900-y)/315),2.35)-9*bulge(y-900,12);
  };
  function drape(s,y,front=0){
    const v=y/900,waist=bulge(y-532,212);
    const x=s*width(y)+10*Math.sin(5.2*v-.6)+7*Math.cos(4*s+2*v)*(1-v);
    const low=Math.pow(1-v,4);
    const height=y+low*(14*Math.sin(s*6+2)+12*Math.cos(9*s)+8*s)
      -17*(1-s*s)*waist+16*s*s*v*v-5*s*v;
    const sweep=2.8*s+v;
    const folds=(22*Math.sin(10*s+2.7*v)+11*Math.cos(17*s-1.6*v)
      +10*Math.sin(7*s-2.8*v))*(1-.67*v);
    const leftFold=22*bulge(s+.52-.12*Math.sin(4*v),.092)*bulge(v-.48,.32);
    const crease=-14*bulge(y-464-99*s,20)*bulge(s-.76,.43)
      -11*bulge(y-478+109*s,19)*bulge(s+.7,.36);
    const z=38-54*v-(62+63*waist)*s*s + 15*Math.cos(sweep)*low
      +folds+leftFold+crease+10*s+front;
    return V(x,height,z);
  }
  const face=(u,v)=>drape(2*u-1,900*v),back=(u,v)=>drape(2*u-1,900*v,-5.6);
  sheet(52,52,face,brown);sheet(52,52,back,suede,true);rim(52,52,face,back);

  // Bound edges. The strap texture repeats in physical lengths along the seam.
  for(const side of [-1,1]){
    sheet(2,52,(u,v)=>drape(side*(1-u*13/width(900*v)),900*v,3+1.4*Math.sin(pi*u)),
      strap,false,7.3);
    sheet(1,52,(u,v)=>drape(side*(1-u*12/width(900*v)),900*v,-8),strap,true,7.3);
    sheet(52,1,(u,v)=>drape(side,900*u,-8+11*v),edge);
  }
  for(const start of [0,879]){
    sheet(2,52,(u,v)=>drape(v*2-1,start+21*u,3.8+1.6*Math.sin(pi*u)),strap,false,start?1.7:3.5);
    sheet(1,52,(u,v)=>drape(v*2-1,start+21*u,-8),strap,true,start?1.7:3.5);
    sheet(52,1,(u,v)=>drape(u*2-1,start?900:0,-8+11.8*v),edge);
  }

  // Gusseted pouches, open at the lip and attached on the other three sides.
  function pocket(x0,x1,y0,y1,slant,division,mat){
    const shape=(u,v,h=0)=>{
      const corner=(1-Math.pow(1-v,7));
      const x=x0+(x1-x0)*u+(1-2*u)*(1-corner)*17;
      const y=y0+v*(y1-y0)+slant*(u-.5)*v+10*(1-v)*Math.abs(2*u-1)**4
        -9*v*Math.sin(pi*u);
      const puff=division>0?1-.89*bulge(u-division,.065):1;
      const pocketDepth=(9+v*28)*Math.sin(pi*u)**.8*(1-(1-v)**6)*puff;
      return drape(x/width(y),y,7+pocketDepth+h);
    };
    const underside=(u,v)=>shape(u,v,-4.7);
    sheet(20,12,shape,mat);sheet(20,12,underside,edge,true);rim(20,12,shape,underside);
    for(const side of [0,1])
      sheet(1,12,(u,v)=>shape(side,v,-10*u),piping);
    sheet(20,1,(u,v)=>shape(u,0,-10*v),piping);
    // Doubled lip with a rolled edge and recessed join.
    sheet(2,20,(u,v)=>shape(v,1-u*14/(y1-y0),3+1.2*Math.sin(pi*u)),lightStrap,false,1.5);
    for(const u of [.057,.943])stud(shape(u,.929,5),6.2);
    if(division>0)stud(shape(division,.929,5),4.8);
  }
  pocket(-247,-12,280,484,8,-1,left);
  pocket(10,240,292,485,-11,.68,right);
  pocket(-86,86,653,790,7,.75,top);

  // Waist reinforcement has a turned edge and dark, independently visible lining.
  const waist=(u,v)=>drape(2*v-1,528+46*u,7+Math.sin(pi*u)*2);
  const lining=(u,v)=>drape(2*v-1,528+46*u,-11);
  sheet(3,46,waist,strap,false,2.35);sheet(2,46,lining,lightStrap,true,2.35);
  rim(3,46,waist,lining);
  for(const s of [-1,1]){
    for(const t of [.79,.935]){
      stud(drape(s*t,551,11),7,V(s*.45,0,1).normalize());
      stud(drape(s*t,551,-13),6,V(-s*.45,0,-1).normalize());
    }
  }

  // Cut a leather strip on a curved path. Twisting the local frame leaves
  // both the thickness and the two rows of stitching visible as it bends.
  function harness(nodes,w,n,twist,mat=strap){
    const path=new THREE.CatmullRomCurve3(nodes,false);
    const length=path.getLength();
    const sample=(u,v,offset=0)=>{
      const frame=path.getTangentAt(v),p=path.getPointAt(v);
      const across=frame.clone().cross(V(0,0,1)).normalize().applyAxisAngle(frame,twist(v));
      const outward=across.clone().cross(frame).normalize();
      const ww=w*(1-.2*bulge(v-1,.017));
      return p.addScaledVector(across,(u-.5)*ww)
        .addScaledVector(outward,offset+1.35*Math.sin(pi*u));
    };
    const a=(u,v)=>sample(u,v,2.9),b=(u,v)=>sample(u,v,-2.9);
    sheet(2,n,a,mat,false,length/238);sheet(2,n,b,strap,true,length/238);rim(2,n,a,b);
    return sample;
  }
  function buckle(belt,v,w,h){
    const org=belt(.5,v,8);
    const dir=belt(.5,v+.01,8).sub(belt(.5,v-.01,8)).normalize();
    const side=belt(1,v,8).sub(belt(0,v,8)).normalize();
    const up=side.clone().cross(dir).normalize();
    const pt=(x,y,z=0)=>org.clone().addScaledVector(side,x)
      .addScaledVector(dir,y).addScaledVector(up,z);
    const outline=[[-w+5,h],[w-5,h],[w,h-5],[w,-h+5],[w-5,-h],[-w+5,-h],
      [-w,-h+5],[-w,h-5]].map(([x,y])=>pt(x,y));
    tube(outline,4.5,brass,30,true,8);
    tube([pt(-w,0),pt(0,0),pt(w,0)],3.7,brass,5);
    tube([pt(0,0,1),pt(0,6,4),pt(0,h+5,1)],2.8,gold,8);
  }
  function holes(belt,t1,t2,n) {
    for(let i=0;i<n;i++){
      const t=t1+(t2-t1)*i/(n-1);
      const f=belt(.5,t+.002).sub(belt(.5,t-.002)).normalize();
      const across=belt(.9,t).sub(belt(.1,t)).normalize();
      const nrm=across.cross(f).normalize();
      const a=add(new THREE.CircleGeometry(3.85,12),recess,belt(.5,t,4));
      a.quaternion.setFromUnitVectors(V(0,0,1),nrm);
    }
  }
  const anchor=(s,y,z=13)=>drape(s*103/width(y),y,z);
  const neck=harness([anchor(-1,814),anchor(-1,889),V(-121,967,-44),
    V(-103,1058,-88),V(-69,1104,-124),V(-9,1117,-148),
    V(53,1093,-121),V(91,1025,-88),V(96,956,-54),anchor(1,889),anchor(1,814)],
    33,46,t=>.36*Math.sin(2*pi*t)+.44*bulge(.5-t,.13),lightStrap);
  buckle(neck,.18,21,19);
  holes(neck,.227,.36,6);
  sheet(3,4,(u,v)=>neck(-.08+v*1.16,.117+.024*u,6+2*Math.sin(v*pi)),strap,false,.23);
  for(const s of [-1,1]){
    for(const y of [831,877]){
      stud(anchor(s,y,18),7.4);
      stud(anchor(s,y,-9),6.5,V(0,0,-1));
    }
  }
  // Unequal free belt ends give the back a different silhouette.
  const l=harness([drape(-.82,551,-14),drape(-.98,550,-15),V(-356,502,-147),
    V(-350,431,-173),V(-330,357,-190),V(-338,296,-195)],
    36,25,t=>-.28-.98*Math.sin(pi*t));
  buckle(l,.894,23,23);
  const r=harness([drape(.8,551,-14),drape(.985,551,-15),V(365,511,-130),
    V(379,446,-140),V(362,370,-137),V(361,263,-116),
    V(338,182,-120),V(330,120,-144)],33,30,t=>.26+1.04*Math.sin(pi*t*1.45));
  holes(r,.68,.963,7);

  // Hammer loop riveted beyond the left pouch, curved away from the hide.
  const a=drape(-.94,482,8),b=drape(-.79,474,9);
  const hanger=harness([a,a.clone().add(V(-45,0,38)),a.clone().add(V(-25,-8,92)),
    b.clone().add(V(-9,-3,38)),b],31,21,t=>.14*Math.sin(pi*t));
  stud(hanger(.5,.015,6),6.8);stud(hanger(.5,.981,6),6.8);

  const bounds=new THREE.Box3().setFromObject(root,true),center=bounds.getCenter(new THREE.Vector3());
  m.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}
