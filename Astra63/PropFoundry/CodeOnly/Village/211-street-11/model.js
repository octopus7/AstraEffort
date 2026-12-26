import * as THREE from 'three';

export const view = [.31,.18,1];

// Three independently clamped, two-sided cast fingerboards.
export function createProp(){
  const root=new THREE.Group(), tau=2*Math.PI;
  function mat(name,color,metalness,roughness,map){
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness});
    if(map)m.map=map;
    return m;
  }
  const cast=mat('Slate blue iron casting',0x224155,.54,.43),
    dark=mat('Iron joint recesses',0x182b38,.48,.53),
    lit=mat('Blue enamel on raised flutes',0x3c6674,.44,.34),
    brass=mat('Polished gunmetal bronze',0xd7a251,.7,.34),
    tarnish=mat('Old bronze edge',0x895336,.66,.52),
    nut=mat('Dull steel bolts',0x72777b,.66,.48),
    white=mat('Old ivory lining',0xf0ddb4,.2,.33);
  function fit(obj,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);obj.add(o);return o;
  }
  function turned(m,profile,segments=32){
    return fit(root,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments),m);
  }
  function ring(m,r,y,w,segments=32){
    fit(root,new THREE.TorusGeometry(r,w,6,segments),m,0,y).rotation.x=Math.PI/2;
  }
  function strip(parent,m,p,r,steps=18){
    const path=new THREE.CatmullRomCurve3(p.map(([x,y,z=0])=>new THREE.Vector3(x,y,z)));
    return fit(parent,new THREE.TubeGeometry(path,steps,r,8,false),m);
  }
  const ball=new THREE.SphereGeometry(1,12,8);
  function bead(parent,m,x,y,z,w,h,d){
    const o=fit(parent,ball,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  // Bolted octagonal shoe and a tapered fluted bollard section.
  turned(dark,[[0,0],[.256,0],[.263,.009],[.263,.039],[.251,.053],[0,.053]],8);
  turned(cast,[[.206,.05],[.216,.058],[.214,.082],[.196,.098],[.194,.123],[.176,.148],[.169,.221],[.152,.436],[.155,.476],[.17,.493],[.17,.525],[.153,.541],[.143,.593],[.115,.635],[.096,.669],[.089,.723],[.061,.749]],32);
  ring(lit,.196,.091,.009);
  ring(tarnish,.187,.134,.009);
  ring(brass,.161,.532,.008);
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=Math.sin(a)*.229,z=Math.cos(a)*.229;
    fit(root,new THREE.CylinderGeometry(.023,.025,.008,12),tarnish,x,.056,z);
    fit(root,new THREE.CylinderGeometry(.017,.019,.02,6),nut,x,.069,z);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    const o=bead(root,lit,.161*Math.sin(a),.319,.161*Math.cos(a),.018,.143,.011);
    o.rotation.set(-.076,a,0,'YXZ');
  }
  turned(cast,[[.078,.693],[.104,.702],[.108,.734],[.089,.765],[.085,.831],[.069,1.526],[.066,3.169],[0,3.169]]);
  ring(brass,.103,.72,.009);
  ring(lit,.083,.794,.01);
  for(let j=0;j<10;j++){
    const a=j*tau/10;
    const o=bead(root,lit,.078*Math.sin(a),1.149,.078*Math.cos(a),.009,.334,.008);
    o.rotation.set(-.021,a,0,'YXZ');
  }
  ring(tarnish,.074,1.498,.006);
  ring(lit,.075,1.522,.009);
  turned(cast,[[.065,3.089],[.084,3.143],[.104,3.159],[.107,3.188],[.085,3.203],[.073,3.232],[.035,3.247],[.049,3.396],[0,3.423]]);
  ring(brass,.103,3.175,.008);
  bead(root,brass,0,3.293,0,.088,.095,.088);
  turned(cast,[[.05,3.359],[.041,3.391],[.057,3.407],[.026,3.431],[0,3.521]],10);

  // Artwork atlas. Artwork is printed in both directions for the two faces.
  const canvas=document.createElement('canvas');
  const W=1536,H=420;
  canvas.width=W;canvas.height=H*6;
  const c=canvas.getContext('2d');
  function stroke(col,w,...p){
    c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
  }
  function dot(x,y,r,col,w=0){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
    else{c.fillStyle=col;c.fill();}
  }
  function fill(col,...p){
    c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
  }
  const warm='#ffebbf', blue='#1e4354';
  const boards=[
    {word:'GARE',y:2.932,yaw:.655,length:1.226,paper:'#155753',ink:warm},
    {word:'VIEUX PORT',y:2.474,yaw:Math.PI+.091,length:1.407,paper:'#f2dca7',ink:blue},
    {word:'HALLES',y:2.014,yaw:-.467,length:1.293,paper:'#973d2d',ink:warm}
  ];
  let seed=3612;
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function artwork(b,i,back){
    const {paper,ink,length}=b;
    c.save();c.translate(0,(2*i+back)*H);c.fillStyle=paper;c.fillRect(0,0,W,H);
    c.scale(W/length,1000);c.translate(.228,.21);c.scale(.001,.001);
    dot(0,0,86,ink,5);dot(0,0,75,ink);
    if(i===0){
      // Steam engine.
      c.fillStyle=paper;c.fillRect(-54,-38,42,54);c.fillRect(-14,-21,60,37);
      fill(paper,19,-21,16,-43,43,-43,40,-21);
      c.fillStyle=ink;c.fillRect(-45,-31,22,20);
      stroke(paper,7,-55,-40,-13,-40);stroke(paper,7,-52,15,49,15);
      for(let x of [-33,1,34]){dot(x,29,12,paper);dot(x,29,4,ink);}
    }else if(i===1){
      // Anchor with stock and flukes.
      dot(0,-44,12,paper,7);stroke(paper,10,0,-31,0,53);stroke(paper,10,-28,-18,28,-18);
      c.beginPath();c.moveTo(-48,10);c.quadraticCurveTo(-42,43,0,49);c.quadraticCurveTo(42,43,48,10);c.stroke();
      for(let s of [-1,1])fill(paper,54*s,0,25*s,20,s*57,27);
    }else{
      // Fishmongers' mark.
      c.fillStyle=paper;c.beginPath();c.ellipse(8,0,47,26,0,0,tau);c.fill();
      fill(paper,-24,0,-57,-23,-57,23);dot(35,-5,5,ink);
      c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.arc(43,0,23,2.13,4.15);c.stroke();
      fill(paper,15,-21,-1,-39,-20,-16);
    }
    const tw=length*1000-569;
    c.save();c.translate(111+tw/2,0);
    const h=i===1?133:161;
    c.font='bold '+h+'px Georgia';c.textAlign='center';
    c.scale((back?-1:1)*tw/c.measureText(b.word).width,1);
    c.fillStyle=ink;c.fillText(b.word,0,h*.35);c.restore();
    c.translate(length*1000-228,0);
    fill(ink,-154,-58,-86,0,-154,58,-132,0);
    c.restore();

    // Pinpoint wear and the occasional fine chip at the rim.
    c.save();c.translate(0,(2*i+back)*H);
    for(let j=0;j<950;j++){
      c.fillStyle=j%2?'#ffcda132':'#4f34302b';
      c.fillRect(rnd()*W,rnd()*H,1+5*rnd(),1+2*rnd());
    }
    for(let j=0;j<32;j++){
      const y=j%2===0?93+3*rnd():327-3*rnd(),x=rnd()*W;
      fill('#8d6a499c',x,y,x+rnd()*20,y,x+6,y+(j%2?-1:1)*rnd()*5);
    }
    c.restore();
  }
  boards.forEach((b,i)=>{artwork(b,i,0);artwork(b,i,1);});
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const enamel=mat('Fired enamel fingerboard legends',0xfffdf8,.15,.36,tex);
  enamel.side=THREE.DoubleSide;
  // Handled shoulders allow the point to flare above the blade.
  function blade(L,k){
    const s=new THREE.Shape(),x=.071+k,y=.141-k,q=L-.224-.4*k;
    s.moveTo(x,-.073+k);
    s.lineTo(x,.073-k);s.quadraticCurveTo(x+.041,.08-k,x+.055,.115-k);
    s.quadraticCurveTo(x+.06,y,x+.079,y);s.lineTo(q-.021,y);
    s.quadraticCurveTo(q,y,q,.159-1.36*k);s.lineTo(q,.179-1.7*k);
    s.lineTo(L-1.64*k,0);s.lineTo(q,-.179+1.7*k);
    s.lineTo(q,-.159+1.36*k);s.quadraticCurveTo(q,-y,q-.021,-y);
    s.lineTo(x+.079,-y);s.quadraticCurveTo(x+.06,-y,x+.055,-.115+k);
    s.quadraticCurveTo(x+.041,-.08+k,x,-.073+k);s.closePath();
    return s;
  }
  function casting(parent,shape,m,d,bevel){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:4});
    fit(parent,g,m,0,0,-d/2);
  }
  boards.forEach(({length:L,y,yaw},i)=>{
    const arm=new THREE.Group();arm.position.y=y;arm.rotation.y=yaw;root.add(arm);
    turned(dark,[[.062,y-.125],[.079,y-.117],[.08,y+.118],[.063,y+.128]],20);
    turned(lit,[[.074,y-.096],[.089,y-.082],[.089,y+.082],[.074,y+.096]],24);
    for(const h of [-.101,.101])ring(brass,.081,y+h,.008,24);
    for(const h of [-.052,.052])bead(arm,brass,-.088,h,0,.012,.016,.016);
    casting(arm,blade(L,0),cast,.036,.006);
    casting(arm,blade(L,.005),brass,.05,.003);
    casting(arm,blade(L,.014),i===1?cast:white,.058,.002);
    for(let back=0;back<2;back++){
      const g=new THREE.ShapeGeometry(blade(L,.022),5);
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let j=0;j<p.count;j++){
        uv.setXY(j,p.getX(j)/L,1-(i*2+back+.5-p.getY(j)/.42)/6);
      }
      fit(arm,g,enamel,0,0,(back?-1:1)*.0317);
      for(const v of [-.051,.051])bead(arm,tarnish,.12,v,(back?-1:1)*.029,.012,.012,.008);
    }
    // Rolled wrought-iron braces. One end is secured by a pin on the collar.
    strip(arm,cast,[[.066,-.298],[.144,-.29],[.254,-.259],[.387,-.199],[.51,-.152],[.618,-.142]],.018);
    strip(arm,lit,[[.362,-.212],[.285,-.173],[.209,-.16],[.166,-.188],[.18,-.233],[.218,-.229],[.218,-.208]],.012);
    bead(arm,brass,.217,-.206,0,.018,.018,.02);
    ring(lit,.072,y-.296,.013,24);
    bead(arm,cast,.572,-.145,0,.073,.013,.025);
  });
  return root;
}
