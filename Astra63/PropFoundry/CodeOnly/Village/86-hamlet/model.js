import * as THREE from 'three';

const V=(...xyz)=>new THREE.Vector3(...xyz);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const TAU=Math.PI*2;
const {cos,sin}=Math;
function workshop(seed){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const materials=[];
  const root=new THREE.Group();
  function swatch(name,roughness=.75,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({roughness,metalness,map,vertexColors:true});
    mat.name=name;
    const buf={mat,p:[],n:[],uv:[],c:[]};
    materials.push(buf);
    return buf;
  }
  const col=(base,k=1)=>new THREE.Color(base).multiplyScalar(k);
  const uv0=[0,0],uv1=[1,0],uv2=[1,1],uv3=[0,1];
  function tri(m,a,b,c,ca,cb=ca,cc=ca,u=uv0,v=uv1,w=uv2,normals){
    const normal=V().subVectors(b,a).cross(V().subVectors(c,a));
    if(normal.lengthSq()<1e-19)return;
    normal.normalize();
    m.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(const n of normals||[normal,normal,normal])m.n.push(...n.toArray());
    m.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
    m.uv.push(...u,...v,...w);
  }
  function quad(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca,u=uv0,v=uv1,w=uv2,t=uv3){
    tri(m,a,b,c,ca,cb,cc,u,v,w);
    tri(m,c,d,a,cc,cd,ca,w,t,u);
  }
  function finish(){
    for(const {p,c,uv,n,mat} of materials){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [label,data,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        g.setAttribute(label,new THREE.Float32BufferAttribute(data,k));
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,rand,swatch,col,tri,quad,finish};
}

function timber(rand){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#e6dac9';c.fillRect(0,0,1024,512);
  const knots=[[162,84],[755,232],[508,414],[340,326],[904,40]];
  function wave(x,y){
    let bend=4*sin(x*.013+y*.054)+2*cos(x*.021-y*.032)+5*cos(x*.007+y*.031);
    for(const [kx,ky] of knots){
      const d=y-ky;
      bend+=Math.sign(d)*12*Math.exp(-((x-kx)**2/6100+d**2/320));
    }
    return bend;
  }
  function stroke(x,y,len,w,ink){
    c.beginPath();
    for(let i=0;i<=24;i++){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y));
    }
    for(let i=23;i>0;i--){
      const u=x+len*i/24;
      c.lineTo(u,y+wave(u,y)+w*sin(Math.PI*i/24));
    }
    c.closePath();c.fillStyle=ink;c.fill();
  }
  for(let i=0;i<570;i++){
    const y=rand()*540-14,x=rand()*1350-350,len=55+rand()*470;
    stroke(x,y,len,1+rand()*13,rand()<.56?'#79533726':'#fffbed65');
  }
  for(let i=0;i<380;i++){
    const x=rand()*1160-90,y=rand()*512;
    stroke(x,y,28+rand()*275,.5+rand()*2.7,rand()<.66?'#57362264':'#fffdf6ad');
  }
  for(const [kx,ky] of knots){
    c.save(); c.translate(kx,ky+wave(kx,ky));c.rotate(.028);
    for(let i=4;i>0;i--){
      c.beginPath();c.ellipse(2*i,0,8*i,2.5*i,0,0,TAU);
      c.fillStyle=['','#442411d0','#68411f88','#fff0d944','#84533155'][i];c.fill();
      c.strokeStyle='#6b48354d';c.lineWidth=1.65;c.stroke();
    }
    c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

function toolsOfTrade({rand,col,tri,quad}){
  function frame(dir,ref){
    const helper=ref&&Math.abs(dir.dot(ref))<.995?ref:Math.abs(dir.y)<.96?Y:Z;
    const h=V().crossVectors(dir,helper).normalize();
    return [V().crossVectors(h,dir).normalize(),h];
  }
  // Sections run along the grain. Keep the faces flat while catching light on narrow hand-cut arrises.
  function join(m,base,rings,wash=1){
    const rev=rand()>.5,u0=rev?1-rand()*.2:rand()*.2,v0=.53*rand(),du=(rev?-1:1)*(.62+rand()*.17);
    const n=rings[0].points.length;
    const last=rings.at(-1).u||1;
    for(let j=1;j<rings.length;j++){
      const A=rings[j-1],B=rings[j];
      const u=u0+du*A.u/last,v=u0+du*B.u/last;
      for(let i=0;i<n;i++){
        const ii=(i+1)%n;
        const tint=(A.tone?.[i]??1)*wash;
        const ca=col(base,tint*(A.k??1)),cb=col(base,tint*(B.k??1));
        const s=v0+.46*i/n,t=v0+.46*(i+1)/n;
        quad(m,A.points[i],A.points[ii],B.points[ii],B.points[i],ca,ca,cb,cb,[u,s],[u,t],[v,t],[v,s]);
      }
    }
    for(const r of [rings[0],rings.at(-1)]){
      const c=col(base,(r.k??1)*.85);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const a=r===rings[0]?j:i,b=r===rings[0]?i:j;
        tri(m,r.o,r.points[a],r.points[b],c,c,c,[.5,.5],
          [.5+.14*cos(a*TAU/n),.5+.20*sin(a*TAU/n)],[.5+.14*cos(b*TAU/n),.5+.2*sin(b*TAU/n)]);
      }
    }
  }
  function beam(m,base,a,b,width,thick,bevel=.008,ref=Y,endW=width,endT=thick){
    const d=V().subVectors(b,a),L=d.length();d.normalize();
    const [h,s]=frame(d,ref);
    const r=Math.min(bevel,L*.23,Math.min(width,thick,endW,endT)*.27);
    const rings=[0,r,L-r,L].map((u,j)=>{
      const o=a.clone().addScaledVector(d,u);
      const trim=(j===0||j===3)?r*.67:0;
      const w=(width+(endW-width)*u/L)/2-trim,t=(thick+(endT-thick)*u/L)/2-trim;
      const c=r-trim;
      const points=[[w,-t+c],[w,t-c],[w-c,t],[-w+c,t],[-w,t-c],[-w,-t+c],[-w+c,-t],[w-c,-t]]
        .map(([x,y])=>o.clone().addScaledVector(h,x).addScaledVector(s,y));
      return {points,o,u,k:trim?.84:1,tone:[1.07,1.24,1,1.05,.9,1.03,.985,1.18]};
    });
    join(m,base,rings);
  }
  // Turned shafts, pegs and iron ferrules. Profile distances are in metres.
  function turn(m,base,o,axis,profile,n=12,ref=Y){
    const d=axis.clone().normalize();
    const [h,s]=frame(d,ref);
    const rings=profile.map(([u,r,k=1])=>{
      const center=o.clone().addScaledVector(d,u);
      const points=Array.from({length:n},(_,i)=>{
        const a=(i+.5)*TAU/n;
        return center.clone().addScaledVector(h,r*cos(a)).addScaledVector(s,r*sin(a));
      });
      return {points,u,o:center,k};
    });
    join(m,base,rings);
  }
  function pin(m,base,o,axis,r=.013,n=6){
    turn(m,base,o,axis,[[0,r,.62],[r*.31,r],[r*.55,r*.77,1.28]],n);
  }
  function rim(m,base,o,inner,outer,depth,r,from,to,segments){
    const rings=[];
    for(let j=0;j<=segments;j++){
      const a=from+(to-from)*j/segments;
      const h=V(cos(a),sin(a),0),w=outer-inner,t=depth/2;
      const points=[[outer,t-r],[outer,-t+r],[outer-r,-t],[inner+r,-t],[inner,-t+r],[inner,t-r],[inner+r,t],[outer-r,t]]
        .map(([rad,z])=>o.clone().addScaledVector(h,rad).addScaledVector(Z,z));
      rings.push({points,o:o.clone().addScaledVector(h,inner+w/2),u:j/segments,
        k:j===0||j===segments?.89:1,tone:[1.02,1.24,1,.93,.79,.97,1,1.22]});
    }
    join(m,base,rings);
  }
  return {frame,join,beam,turn,pin,rim};
}

// 빈 손수레. Wheel track 1.22 m, outside width 1.48 m. Stand and both tyres land at y=0.
export const view=[.73,.62,1];
export function createProp(){
  const shop=workshop(86);
  const {root,rand,swatch,col,tri,quad,finish}=shop;
  const {beam,turn,pin,rim}=toolsOfTrade(shop);
  root.name='빈 손수레';
  const grain=timber(rand);
  const wood=swatch('Weathered honey elm',.74,0,grain);
  const paint=swatch('Worn blue-green milk paint',.64,0,grain);
  const steel=swatch('Forged iron and burnished edges',.49,.55);
  const brass=swatch('Peened brass fittings',.43,.62);
  const wrap=swatch('Flax cord handle windings',.94);
  const dark='#493e3b',iron='#48505a',edge='#777d80',gold='#d8a24c';
  const teal='#419996',oak='#ad663d',frame='#8e4f32',honey='#c37a42';
  const bolt=(o,d,r=.013)=>pin(steel,iron,o,d,r,7);
  const ax=-.636,ay=.46;
  // Underframe and the cargo bed.
  turn(steel,dark,V(ax,ay,-.64),Z,[[0,.046],[.24,.046],[.25,.039],[1.03,.039],[1.04,.046],[1.28,.046]]);
  for(const x of [-1.185,ax,.15]){
    beam(wood,frame,V(x,.564,-.425),V(x,.564,.425),.069,.116);
  }
  for(let j=0;j<7;j++){
    const z=(j-3)*.112;
    beam(wood,['#c2834f','#c48b58','#cf9057','#ba7947'][j%4],V(-1.265,.619,z),V(.24,.619,z),.045,.109,.0065);
    for(const x of [-1.172,.141])bolt(V(x,.64,z),Y,.0095);
  }
  for(const s of [-1,1]){
    const out=V(0,0,s);
    const z=.298*s,z2=.273*s;
    beam(wood,frame,V(-1.264,.493,z),V(.627,.493,z),.104,.084,.011,Y,.086,.078);
    beam(steel,iron,V(ax,.412,z-.058),V(ax,.412,z+.058),.103,.174,.015);
    beam(steel,iron,V(ax,.479,z-.051),V(ax,.479,z+.051),.113,.13,.01);
    // The heel iron and spreading wooden leg support a parked cart.
    const foot=V(.372,.007,.338*s),shoulder=V(.257,.497,z);
    beam(wood,'#985233',foot,shoulder,.071,.066,.009,X,.091,.078);
    beam(steel,iron,V(.372,.000,.338*s),V(.36,.061,.333*s),.079,.074,.005,X);
    beam(wood,oak,V(.333,.155,.332*s),V(-.026,.457,z),.053,.052,.006,Z);
    beam(steel,iron,V(.276,.425,z+s*.041),V(.242,.543,z+s*.041),.102,.015,.004,X);
    bolt(V(.267,.49,z+s*.048),out,.02);
    // Taper from rectangular rails to turned handles, then ease upwards to the grip.
    const e=V(.544,.49,z),f=V(1.15,.638,z2);
    const D=f.clone().sub(e).normalize();
    beam(wood,oak,e,f,.087,.076,.013,Y,.067,.065);
    const g=f.clone().addScaledVector(D,-.046);
    turn(wood,honey,g,D,[[0,.044],[.016,.047],[.073,.042],[.09,.037],[.244,.035],[.262,.04],[.281,.039],[.292,.024]]);
    turn(steel,iron,g,D,[[.004,.048],[.009,.05],[.042,.049],[.047,.044]]);
    turn(paint,teal,g,D,[[.07,.043],[.077,.045],[.094,.044],[.098,.037],[.23,.036],[.236,.042],[.249,.042],[.252,.038]]);
    for(let i=0;i<12;i++){
      const x=.091+i*.012;
      turn(wrap,i%3===0?'#cf974e':'#e9c48a',g,D,[[x,.041-i*.00013,.62],[x+.0055,.044-i*.00013],[x+.012,.041-i*.00013,.72]],12);
    }
    for(const x of [-1.206,.187]){
      const outward=x<0?-1:1;
      const p=V(x,.557,.421*s),q=V(x+.062*outward,1.144,.509*s);
      beam(wood,'#8e5132',p,q,.08,.062,.008,X);
    }
    // Flared sideboards, with stepped ends showing the tenons.
    const up=V(0,1,.15*s).normalize(),face=V(0,-.15,s).normalize();
    for(let j=0;j<3;j++){
      const y=.701+.148*j,zz=(.391+(y-.61)*.15)*s;
      const a=-1.252-.016*j,b=.225+.016*j;
      beam(j===2?paint:wood,[honey,'#c8844e',teal][j],V(a,y,zz),V(b,y,zz),.141,.044,.0075,up);
      for(const x of [-1.206,.187]){
        const xx=x+Math.sign(x)*(y-.557)*.106;
        const spot=V(xx,y,(.421+(y-.557)*.15+.029)*s);
        bolt(spot,face,.016);
        pin(brass,gold,spot.clone().addScaledVector(face,.008),face,.009);
      }
      // Small grain strips exposed where the paint has scraped away.
      if(j===2){
        for(const [u,len,dy] of [[-.96,.16,.038],[-.918,.122,.045],[-.42,.268,-.054],[-.222,.058,-.049],[.008,.041,.027]]){
          const p=V(u,y,zz).addScaledVector(face,.0225).addScaledVector(up,dy);
          const q=p.clone().addScaledVector(X,len*.43).addScaledVector(up,.006);
          const r=p.clone().addScaledVector(X,len).addScaledVector(up,.003);
          const cs=col('#c18a50');
          if(s>0)tri(paint,p,r,q,cs);else tri(paint,p,q,r,cs);
        }
      }
    }
    const railZ=.466*s;
    beam(wood,'#da9455',V(-1.331,1.105,railZ),V(.307,1.105,railZ),.063,.076,.01);
    for(const x of [-1.267,.248]){
      // Wrought corner cuffs and riveted brass rosettes.
      beam(steel,iron,V(x,1.069,.507*s),V(x,1.151,.507*s),.096,.071,.008,X);
      pin(brass,gold,V(x,1.105,.542*s),out,.016,8);
      bolt(V(x,1.149,.509*s),Y,.014);
    }
  }
  for(const s of [-1,1]){
    const ux=V(s*.106,1,0).normalize();
    for(let j=0;j<3;j++){
      const y=.701+j*.148,x=(s<0?-1.207:.179)+s*(y-.609)*.106;
      const z=.369+(y-.608)*.15;
      beam(j===2?paint:wood,[honey,'#bc7543','#3f908d'][j],V(x,y,-z),V(x,y,z),.141,.048,.007,ux);
      for(const zz of [-z+.078,z-.078]){
        bolt(V(x+s*.022,y,zz),V(s,-.106,0).normalize(),.012);
      }
    }
    for(const zz of [-.284,.284]){
      const a=s<0?-1.247:.219;
      beam(wood,frame,V(a,.593,zz),V(a+.056*s,1.081,zz),.058,.047,.008,Z);
      for(let j=0;j<3;j++){
        bolt(V(a+s*(.025+(.108+.148*j)*.106),.701+j*.148,zz),V(s,-.106,0).normalize(),.014);
      }
    }
    const x=s<0?-1.259:.231;
    beam(wood,'#cf8950',V(x,1.105,-.43),V(x,1.105,.43),.063,.068,.009);
  }
  // Steam-bent felloes, shrink-fit tyres, and separately faceted ash spokes.
  for(const s of [-1,1]){
    const c=V(ax,ay,.61*s),normal=V(0,0,s);
    const polar=(r,t,z=0)=>c.clone().add(V(cos(t)*r,sin(t)*r,z*s));
    for(let i=0;i<10;i++){
      const t=TAU*i/10+TAU*.025;
      rim(wood,['#b56b36','#c07e40','#c58349'][i%3],c,.368,.444,.084,.007,t-.312,t+.312,4);
      const d=V(cos(t),sin(t),0);
      turn(wood,i%2===0?'#d99751':'#cd8546',c,d,
        [[.075,.036,.76],[.112,.037],[.143,.029],[.292,.021],[.346,.024],[.374,.025,.8]],8,Z);
      turn(steel,iron,c,d,[[.093,.037],[.099,.039],[.112,.038],[.116,.033]],8,Z);
      pin(steel,dark,polar(.407,t,.041),normal,.014);
    }
    rim(steel,iron,c,.437,.46,.099,.006,0,TAU,40);
    rim(steel,edge,c.clone().addScaledVector(normal,.044),.436,.451,.014,.003,0,TAU,40);
    turn(wood,frame,c,normal,[[-.121,.073],[-.101,.089],[-.074,.094],[-.063,.087],[.058,.087],[.072,.097],[.099,.094],[.113,.072]],16);
    turn(steel,iron,c,normal,[[.065,.095,.7],[.071,.101],[.098,.1],[.104,.091]],16);
    turn(paint,teal,c,normal,[[.1,.084],[.107,.086],[.122,.082],[.134,.069]],16);
    turn(steel,edge,c,normal,[[.126,.061],[.135,.063],[.149,.057]],12);
    turn(brass,gold,c,normal,[[.145,.036],[.156,.038],[.17,.03]],8);
    bolt(c.clone().addScaledVector(normal,.169),normal,.015);
  }
  return finish();
}

