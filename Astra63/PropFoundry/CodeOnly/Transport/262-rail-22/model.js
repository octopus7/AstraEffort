import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.43,.24,1];

function surfaces(){
  let n=3481;
  const roll=()=>(n=n*16807%2147483647)/2147483647;
  const grain=document.createElement('canvas');
  grain.width=grain.height=512;
  const c=grain.getContext('2d');
  c.fillStyle='#f0c898';c.fillRect(0,0,512,512);
  for(let i=0;i<760;i++){
    const x=roll()*540-14;
    c.strokeStyle=roll()>.52?'#8c5431':'#ffdfbd';
    c.lineWidth=.25+roll()**4*4;c.globalAlpha=.05+roll()*.2;
    c.beginPath();
    for(let y=0;y<=512;y+=8)c.lineTo(x+5*Math.sin(y*.012+x*.06)+
      3*Math.cos(x*.13-y*.025)+.35*roll(),y);
    c.stroke();
  }
  for(let i=0;i<850;i++){
    c.globalAlpha=roll()*.16;c.fillStyle='#703c29';
    c.fillRect(roll()*512,roll()*512,roll()*1.4,roll()*39);
  }
  const texture=new THREE.CanvasTexture(grain);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const vents=document.createElement('canvas');
  vents.width=vents.height=512;
  const d=vents.getContext('2d');
  d.translate(256,256);d.fillStyle='#dfa353';d.fillRect(-256,-256,512,512);
  for(let row=0;row<7;row++){
    const count=row*6||1;
    for(let j=0;j<count;j++){
      for(const [dy,color,r] of [[2,'#ffdf93',14],[-1,'#784e2b',13],[0,'#142e2a',11]]){
        d.fillStyle=color;d.beginPath();d.arc(0,row*36+dy,r,0,2*Math.PI);d.fill();
      }
      d.rotate(2*Math.PI/count);
    }
  }
  const screen=new THREE.CanvasTexture(vents);screen.colorSpace=THREE.SRGBColorSpace;
  return {texture,screen};
}

export function createProp(){
  const root=new THREE.Group(),P=Math.PI;
  root.name='Arched booking office wicket';
  function make(name,color,metalness=.03,roughness=.43,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const {texture,screen}=surfaces();
  const oak=make('Fumed oak joinery',0x925636,.045,.43,texture);
  const oakLight=make('Shellac on quartered oak',0xb78051,.04,.4,texture);
  const shade=make('Recessed walnut fillet',0x593728,.07,.53);
  const green=make('Marine green paint',0x235954,.26,.35);
  const greenDark=make('Deep green moulding shadow',0x173d3e,.29,.41);
  const edge=make('Waxed green mouldings',0x35756a,.27,.34);
  const brass=make('Brushed yellow brass',0xd29a49,.69,.27);
  const bronze=make('Forged bronze hardware',0x8a5329,.64,.39);
  const gold=make('Polished brass lips',0xf0c371,.71,.235);
  const grille=make('Pierced brass speaking disk',0xffffff,.4,.36,screen);
  const cream=make('Cream stone writing counter',0xe7cda0,.09,.29);
  const jade=make('Sea green opal transom',0x78bda8,.18,.22);
  const amber=make('Honey opal transom',0xe7b75e,.18,.235);
  const ivory=make('Ivory opal transom',0xffe7b3,.16,.25);
  const red=make('Red oxide enamel',0xa23621,.33,.34);
  const carbon=make('Darkened steel',0x314044,.52,.4);
  const paper=make('Buff card ticket stock',0xe1c78a,0,.78);
  const blue=make('Blue card ticket stock',0x7fa59e,0,.76);
  const rose=make('Salmon card ticket stock',0xc57759,0,.76);
  function put(geo,mat,x=0,y=0,z=0){
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;
  }
  function block(mat,x,y,z,w,h,d,b=0){
    return put(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function shaft(mat,x,y,z,r,len,axis='y',segments=12){
    const m=put(new THREE.CylinderGeometry(r,r,len,segments),mat,x,y,z);
    if(axis==='x')m.rotation.z=P/2;
    if(axis==='z')m.rotation.x=P/2;
    return m;
  }
  function rim(mat,r,t,y,z,x=0,n=32){
    put(new THREE.TorusGeometry(r,t,6,n),mat,x,y,z);
  }
  // Arc sections lie in the facade and pass through to the clerk's side.
  function sector(mat,y,z,ri,ro,depth,start=0,stop=P,n=32){
    const shape=new THREE.Shape();
    shape.moveTo(ro*Math.cos(start),ro*Math.sin(start));
    for(let i=1;i<=n;i++){
      const a=start+(stop-start)*i/n;shape.lineTo(ro*Math.cos(a),ro*Math.sin(a));
    }
    if(!ri)shape.lineTo(0,0);
    else for(let i=n;i>=0;--i){
      const a=start+(stop-start)*i/n;shape.lineTo(ri*Math.cos(a),ri*Math.sin(a));
    }
    put(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),mat,0,y,z-depth/2);
  }
  function halfRound(mat,y,z,r,t,n=32){
    put(new THREE.TorusGeometry(r,t,8,n,P),mat,0,y,z);
  }
  // Oak lower casing, plinth, brass kick rail and three raised panels.
  block(oak,0,.463,-.012,1.243,.84,.455,.014);
  block(greenDark,0,.044,-.012,1.345,.088,.528,.009);
  block(green,0,.106,-.012,1.318,.058,.51,.011);
  block(brass,0,.136,-.012,1.314,.012,.502,.004);
  block(shade,0,.852,0,1.302,.111,.505,.008);
  for(let i=-1;i<=1;i++){
    const x=i*.342;
    block(shade,x,.474,.218,.309,.596,.026,.01);
    block(oakLight,x,.473,.237,.277,.565,.022,.01);
    block(oak,x,.473,.249,.243,.529,.026,.012);
    block(oakLight,x,.473,.258,.225,.513,.02,.009);
  }
  for(const s of [-1,1]){
    block(green,s*.572,.479,.206,.131,.681,.115,.012);
    block(edge,s*.572,.482,.257,.093,.615,.026,.01);
    block(greenDark,s*.572,.482,.268,.067,.566,.015,.007);
    block(brass,s*.572,.482,.278,.012,.481,.008,.003);
    block(shade,s*.62,.474,-.028,.024,.609,.323,.009);
    block(oakLight,s*.633,.474,-.028,.021,.566,.281,.01);
    block(oak,s*.643,.474,-.028,.013,.522,.246,.005);
    shaft(bronze,s*.531,.186,.278,.021,.122,'z');
    shaft(gold,s*.531,.186,.335,.026,.033,'x',16);
  }
  shaft(brass,0,.186,.335,.017,1.15,'x',16);
  block(green,0,.86,-.012,1.338,.077,.553,.013);
  block(edge,0,.902,-.012,1.369,.025,.586,.009);
  block(oak,0,.936,0,1.413,.055,.685,.012);
  block(brass,0,.963,0,1.428,.018,.697,.006);
  block(cream,0,.992,0,1.447,.049,.711,.015);
  // Clerk's lockable drawer and the pigeonholes for Edmondson ticket stock.
  for(const s of [-1,1]){
    block(shade,s*.297,.324,-.241,.563,.306,.037,.01);
    block(oakLight,s*.297,.324,-.264,.531,.282,.034,.009);
    block(oak,s*.297,.324,-.28,.495,.237,.021,.008);
    for(const dx of [-.079,.079])shaft(bronze,s*.297+dx,.35,-.306,.016,.046,'z');
    shaft(brass,s*.297,.35,-.329,.013,.192,'x');
    shaft(brass,s*.297,.258,-.294,.022,.014,'z');
    shaft(carbon,s*.297,.258,-.302,.007,.004,'z');
  }
  block(shade,0,.645,-.251,1.143,.298,.048);
  for(let i=0;i<9;i++){
    block(oakLight,(i-4)*.142,.645,-.296,.014,.303,.092);
  }
  for(let j=0;j<5;j++)block(oak,0,.496+.074*j,-.296,1.161,.013,.095);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    if((i*3+5*j)%11===0)continue;
    const height=.018+((3*i+j*5)%7)*.0053;
    block([paper,blue,rose,paper][(i*3+j)%4],(i-3.5)*.142,.503+.074*j+height/2,-.303,.103,height,.066);
    for(let k=.008;k<height-.002;k+=.009)
      block(oak,(i-3.5)*.142,.503+.074*j+k,-.336,.102,.0012,.001);
  }
  // Framing and fluted jambs.
  for(const s of [-1,1]){
    const x=s*.567;
    block(green,x,1.42,0,.133,.81,.179,.01);
    for(const d of [-1,1]){
      block(greenDark,x,1.414,d*.088,.104,.621,.023,.009);
      for(let j=-1;j<=1;j++)
        shaft(j===0?brass:edge,x+j*.032,1.414,d*.099,j===0?.009:.012,.578);
    }
    for(const [y,h,w,depth,mat] of [[1.044,.062,.181,.225,greenDark],
      [1.085,.036,.158,.206,edge],[1.109,.014,.152,.201,brass],
      [1.718,.021,.149,.198,brass],[1.749,.046,.167,.225,edge],[1.79,.038,.188,.249,greenDark]]){
      block(mat,x,y,0,w,h,depth,.006);
    }
  }
  // Brass bars terminate in a low arched opening above the change dish.
  for(let i=-5;i<=5;i++){
    const x=.085*i;
    const low=Math.abs(i)>2?1.026:1.053+Math.sqrt(.202**2-x*x);
    shaft(brass,x,(1.808+low)/2,0,.009,1.808-low,'y',10);
    for(const y of [low+.016,1.777])shaft(gold,x,y,0,.014,.035,'y',10);
  }
  for(const x of [-.202,.202])shaft(bronze,x,1.037,0,.022,.061);
  sector(bronze,1.054,0,.184,.219,.046,0,P,24);
  halfRound(gold,1.054,.023,.204,.009,24);
  halfRound(brass,1.054,-.023,.204,.009,24);
  for(const y of [1.346,1.679])shaft(bronze,0,y,-.004,.009,1.02,'x');
  shaft(greenDark,0,1.512,0,.121,.071,'z',32);
  for(const d of [-1,1]){
    rim(brass,.116,.012,1.512,.035*d);
    rim(gold,.098,.005,1.512,.039*d);
    put(new THREE.CircleGeometry(.095,40),grille,0,1.512,.042*d).rotation.y=d===1?0:P;
  }
  const bowl=put(new THREE.LatheGeometry([[0,0],[.167,0],[.18,.012],[.18,.021],[.171,.024],
    [.144,.009],[0,.008]].map(p=>new THREE.Vector2(...p)),32),brass,0,1.0165,.092);
  bowl.scale.z=1.13;
  // Stained fanlight, with the lead cames carried around the back.
  const spring=1.834;
  block(green,0,1.817,0,1.322,.058,.24,.008);
  block(brass,0,1.843,0,1.337,.013,.251,.004);
  for(let i=0;i<12;i++){
    const a=i*P/12;
    sector([ivory,jade,amber,jade,ivory,amber][Math.min(i,11-i)],spring,0,.29,.521,.026,a,a+P/12,4);
    block(greenDark,Math.cos(a)*.404,spring+Math.sin(a)*.404,0,.266,.017,.045,.004).rotation.z=a;
  }
  sector(greenDark,spring,0,0,.305,.084);
  halfRound(brass,spring,.044,.295,.014);
  halfRound(brass,spring,-.044,.295,.014);
  sector(green,spring,0,.505,.642,.184,0,P,48);
  sector(greenDark,spring,0,.622,.656,.213,0,P,96);
  for(const d of [-1,1]){
    halfRound(edge,spring,.094*d,.607,.021,40);
    halfRound(brass,spring,.095*d,.523,.014,40);
    halfRound(gold,spring,.108*d,.637,.008,40);
    halfRound(greenDark,spring,.092*d,.56,.011,40);
  }
  // Punched ticket silhouette cast into both sides of the central transom.
  const ticket=new THREE.Shape();
  ticket.moveTo(-.171,-.076);ticket.lineTo(.171,-.076);ticket.lineTo(.171,-.029);
  ticket.absarc(.171,0,.029,-P/2,-P*1.5,true);ticket.lineTo(.171,.076);
  ticket.lineTo(-.171,.076);ticket.lineTo(-.171,.029);
  ticket.absarc(-.171,0,.029,P/2,-P/2,true);ticket.closePath();
  for(const d of [-1,1]){
    put(new THREE.ExtrudeGeometry(ticket,{depth:.009,bevelSize:.003,bevelThickness:.003,
      bevelSegments:1,curveSegments:6}),gold,0,1.973,d*.054-.0045);
    for(const s of [-1,1]){
      block(bronze,0,1.973+s*.055,.063*d,.258,.006,.004);
      for(let i=-2;i<=2;i++)shaft(greenDark,s*.106,1.973+i*.021,.063*d,.006,.004,'z',8);
    }
    shaft(red,0,1.973,.064*d,.041,.007,'z',24);
    rim(brass,.028,.004,1.973,.069*d,0,16);
    for(let i=0;i<4;i++)block(gold,0,1.973,.07*d,.052,.005,.004).rotation.z=i*P/4;
    shaft(gold,0,1.973,.074*d,.009,.009,'z');
  }
  return root;
}
