import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.49,.36,1];

export function createProp(){
  const root = new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  let seed=25614011;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function texture(width,height,draw){
    const cn=document.createElement('canvas');cn.width=width;cn.height=height;
    draw(cn.getContext('2d'),width,height);
    const map=new THREE.CanvasTexture(cn);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  const grain=texture(768,512,(c,w,h)=>{
    c.fillStyle='#e2c7aa';c.fillRect(0,0,w,h);
    for(let j=0;j<850;j++){
      const y=h*rand(),f=rand()*1.6;
      c.strokeStyle=rand()>.45?'#aa7c64':'#fff7cf';
      c.globalAlpha=rand()*.4;c.lineWidth=.3+rand()**4*7;c.beginPath();
      for(let i=0;i<=96;i++)c.lineTo(i*8,y+6*Math.sin(i*pi/48+.014*y)+f*Math.sin(i*pi/12)+7*Math.cos(i*pi/24+.065*y));
      c.stroke();
    }
    c.globalAlpha=.15;
    for(let i=0;i<3100;i++){c.fillStyle=rand()>.4?'#743c24':'#ffe8a8';c.fillRect(rand()*w,rand()*h,rand()*48,.7)}
  });
  const paperEdge=texture(512,96,(c,w,h)=>{
    c.fillStyle='#f3dfbb';c.fillRect(0,0,w,h);
    for(let y=1;y<h;y+=3+rand()*10){
      c.fillStyle='#b29972';c.fillRect(0,y,w,1.4);
      c.fillStyle='#ffffee';c.fillRect(0,y+1.5,w,1.2);
      c.fillStyle='#cead8b';for(let i=0;i<15;i++)c.fillRect(rand()*w,y+3,rand()*60,.8);
    }
  });
  const mat=(name,color,roughness=.56,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const walnut=mat('French polished oak',0x995932,.44,0,grain),
    cap=mat('Honey oak nosing',0xc48146,.39,0,grain),
    dark=mat('Walnut end grain',0x713a22,.54,0,grain),
    green=mat('Bottle green japan lacquer',0x194a45,.4),
    greenEdge=mat('Satin enamel lip',0x2f655b,.47),
    shadow=mat('Shaded pigeonhole backing',0x322724),
    brass=mat('Cast brass',0xc78a3b,.36,.69),
    satin=mat('Buffed beading',0xf3bd5b,.33,.61),
    patina=mat('Tarnished bronze insets',0x73522d,.52,.58),
    cream=mat('Porcelain inserts',0xf4dcb2,.42),
    seals=mat('Vermilion sealing wax',0xa4291b,.36),
    strap=mat('Postal tape',0x9a382c,.77),
    edges=mat('Edges of sorted letters',0xd6c6ad,.93,0,paperEdge),
    kraft=mat('Recycled strawboard',0xbc8c59,.89),
    dusk=mat('Blue laid paper',0x90b6ba,.85);
  function envelope(sealed){
    const m=texture(512,320,(c,w,h)=>{
      c.fillStyle='#fffcf0';c.fillRect(0,0,w,h);
      for(let i=0;i<2900;i++){
        c.fillStyle=rand()>.5?'#ebdcc7':'#fffefa';c.fillRect(rand()*w,rand()*h,rand()*5,1.2);
      }
      if(sealed){
        c.lineWidth=3;c.strokeStyle='#967d5f';c.beginPath();c.moveTo(0,h);c.lineTo(235,108);c.lineTo(268,108);c.lineTo(w,h);c.stroke();
        c.beginPath();c.moveTo(0,0);c.lineTo(238,163);c.quadraticCurveTo(256,176,274,163);c.lineTo(w,0);
        c.fillStyle='#efe2ca';c.fill();c.stroke();
      }else{
        c.fillStyle='#ab4b37';c.fillRect(409,19,70,88);
        c.setLineDash([5,4]);c.strokeStyle='#fff0d4';c.lineWidth=4;c.strokeRect(411,21,66,84);
        c.setLineDash([]);c.strokeRect(419,28,50,69);
        c.beginPath();c.ellipse(444,59,14,21,0,0,2*pi);c.stroke();
        c.strokeStyle='#3c4040';c.lineWidth=3;
        c.beginPath();c.arc(395,77,41,0,2*pi);c.stroke();
        for(let y=59;y<100;y+=16){
          c.beginPath();c.moveTo(422,y);c.bezierCurveTo(455,y+18,459,y-14,496,y);c.stroke();
        }
        for(let j=0;j<3;j++){
          const y=137+j*56;
          for(let x=67+j*38;x<389-j*25;){
            let end=x+20+rand()*64;c.beginPath();c.moveTo(x,y);
            for(;x<end;x+=7)c.bezierCurveTo(x+7,y-5-rand()*25,x+19,y-37*rand(),x+7,y);
            c.stroke();x+=12;
          }
        }
      }
    });
    return ['#dfc69b','#7eadb5','#cc975f','#e5dbc3'].map((col,i)=>mat((sealed?'Folded flap':'Postmarked envelope')+' '+i,col,.83,0,m));
  }
  const flaps=envelope(true),addresses=envelope(false);
  function place(geom,m,x,y,z,p=root){
    if(m.map===grain){
      const pos=geom.attributes.position,uv=geom.attributes.uv;
      const t=rand(),s=rand(),vertical=geom.parameters.height>Math.max(geom.parameters.width,geom.parameters.depth);
      for(let i=0;i<pos.count;i++){
        const a=pos.getX(i),b=pos.getY(i),d=pos.getZ(i);
        uv.setXY(i,s+1.35*(vertical?b:a+d),t+2.8*(vertical?a+d:b+d*.71));
      }
    }
    const o=new THREE.Mesh(geom,m);o.position.set(x,y,z);p.add(o);return o;
  }
  function box(x,y,z,w,h,d,m,b=.003,p=root){
    const g=b?new RoundedBoxGeometry(w,h,d,1,Math.min(b,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d);
    if(b)Object.assign(g.parameters,{width:w,height:h,depth:d});
    return place(g,m,x,y,z,p);
  }
  function disc(x,y,z,r,d,m,p=root,n=12){
    const o=place(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,p);o.rotation.x=pi/2;return o;
  }
  function path(points,r,m,p=root,steps=24){
    const curve=new THREE.CatmullRomCurve3(points.map(a=>new V(...a)));
    return place(new THREE.TubeGeometry(curve,steps,r,8),m,0,0,0,p);
  }
  function ornament(shape,z,depth,m,b=.002){
    const geo=new THREE.ExtrudeGeometry(shape,{steps:1,curveSegments:12,depth,bevelSegments:1,bevelSize:b,bevelThickness:b});
    return place(geo,m,0,0,z);
  }
  function group(x,y,z,p=root){
    const g=new THREE.Group();p.add(g);g.position.set(x,y,z);return g;
  }
  // Low turned feet on a moulded, stepped plinth.
  for(const s of [-1,1])for(const t of [-1,1]){
    const contour=[[.001,0],[.041,0],[.047,.006],[.047,.017],[.043,.023],[.051,.034],[.05,.047],[.041,.057],[.052,.065]];
    place(new THREE.LatheGeometry(contour.map(q=>new THREE.Vector2(...q)),14),dark,s*.602,0,t*.136);
  }
  box(0,.072,0,1.416,.032,.445,dark,.007);
  box(0,.092,0,1.435,.018,.456,cap,.005);
  box(0,.117,0,1.392,.04,.423,walnut,.005);
  box(0,.131,.211,1.346,.004,.005,brass,.001);
  // Framed side panels and the mortises for the carrying bails.
  for(const s of [-1,1]){
    box(s*.666,.552,0,.048,.832,.393,walnut,.005);
    box(s*.69,.55,0,.01,.694,.29,dark,.004);
    box(s*.696,.55,0,.009,.651,.252,green,.004);
    box(s*.701,.55,0,.01,.611,.213,greenEdge,.004);
    for(const t of [-1,1]){
      box(.673*s,.55,t*.174,.059,.84,.05,cap,.006);
      box(.673*s,.55,t*.2,.038,.837,.007,walnut,.002);
      box(.673*s,.55,t*.205,.004,.818,.003,brass,0);
      box(.696*s,.55+t*.371,0,.02,.054,.305,walnut,.004);
    }
    const bail=group(.704*s,.621,0);bail.rotation.y=s*pi/2;
    box(0,0,0,.178,.054,.012,patina,.005,bail);
    for(const t of [-1,1]){
      disc(t*.064,0,.009,.02,.012,brass,bail);
      disc(t*.064,0,.019,.009,.012,satin,bail);
    }
    path([[-.064,0,.025],[-.073,-.023,.038],[-.06,-.053,.045],[0,-.063,.047],[.06,-.053,.045],[.073,-.023,.038],[.064,0,.025]],.008,brass,bail);
  }
  box(0,.542,-.18,1.31,.814,.029,shadow,0);
  for(let k=0;k<9;k++)box((k-4)*.143,.55,-.194,.142,.815,.016,k%2?walnut:dark,.002);
  for(const y of [.173,.911])box(0,y,-.207,1.301,.067,.022,walnut,.005);

  // Five pigeonholes across, three tiers over a row of open sorting pockets.
  const pitch=.257, sill=.39, step=.183;
  for(let j=0;j<3;j++){
    const y=sill+j*step;
    box(0,y,.005,1.286,.019,.352,green,.003);
    box(0,y,.178,1.286,.034,.021,greenEdge,.003);
    box(0,y+.014,.189,1.283,.003,.003,brass,0);
    for(let i=-2;i<=2;i++){
      const x=i*pitch;
      box(x,y,.19,.109,.031,.006,brass,.0025);
      box(x,y,.1933,.081,.021,.002,patina,0);
      box(x,y,.1945,.077,.017,.0015,cream,0);
      for(const s of [-1,1])disc(x+s*.047,y,.194,.003,.0025,satin,root,8);
    }
  }
  for(let i=-2;i<=1;i++){
    const x=(i+.5)*pitch;
    box(x,.665,0,.018,.548,.339,green,.0025);
    box(x,.665,.171,.022,.53,.009,greenEdge,.002);
    box(x,.253,0,.017,.235,.362,walnut,.004);
  }
  // Recessed hand scoops milled into the five bin fronts.
  for(let i=-2;i<=2;i++){
    const x=i*pitch;
    const outline=new THREE.Shape();
    outline.moveTo(x-.126,.136);outline.lineTo(x+.126,.136);outline.lineTo(x+.126,.26);
    outline.lineTo(x+.109,.26);outline.bezierCurveTo(x+.087,.26,x+.087,.201,x,.201);
    outline.bezierCurveTo(x-.087,.201,x-.087,.26,x-.109,.26);outline.lineTo(x-.126,.26);outline.closePath();
    ornament(outline,.168,.021,walnut);
    for(const s of [-1,1])disc(x+.111*s,.23,.192,.005,.002,brass);
  }
  function letter(parent,col,reverse){
    const w=.205,h=.129;
    box(0,0,0,w,h,.005,col===1?dusk:col===2?kraft:cream,.001,parent);
    place(new THREE.PlaneGeometry(w-.001,h-.001),reverse?flaps[col]:addresses[col],0,0,.00265,parent);
    if(reverse){
      disc(0,-.001,.0035,.013,.0035,seals,parent,16);
      disc(0,-.001,.0057,.008,.0015,strap,parent,12);
    }
  }
  for(const [i,col,reverse,j] of [[-2,0,true,2],[-1,1,false,1],[0,2,true,3],[1,0,false,1],[2,1,true,2]]){
    const x=i*pitch;
    const g=group(x,.252+(i%2)*.009,.125);g.rotation.x=-.41+rand()*.12;g.rotation.z=(rand()-.5)*.21;
    for(let k=1;k<=j;k++)box(0,.014*k,-.01*k,.215,.138,.007,[cream,dusk,kraft][(k+i+3)%3],.0015,g).rotation.z=(rand()-.5)*.25;
    letter(g,col,reverse);
  }

  // Packets extending past the shelf lip, with individual top envelopes.
  const contents=[
    [3,0,1,4,2],
    [1,2,0,1,3],
    [2,1,3,0,1]
  ];
  for(let j=0;j<3;j++)for(let col=0;col<5;col++){
    const count=contents[j][col],x=(col-2)*pitch;
    if(!count)continue;
    const g=group(x,sill+j*step+.018,.103+rand()*.05);
    g.rotation.y=rand()*.15-.075;
    if(count===1){
      g.position.z=.108;g.position.y+=.062;g.rotation.x=-.39;
      g.rotation.z=(rand()-.5)*.085;
      letter(g,(col+j)%3,(col+j)%2===1);continue;
    }
    const h=.024*count;
    box(0,h*.5,0,.213,h,.143,edges,.003,g);
    for(let k=1;k<count;k++){
      const flap=box(0,k*.024,.001,.215,.005,.144,[kraft,dusk,cream][(col+k+j)%3],.001,g);
      flap.rotation.y=(rand()-.5)*.11;
    }
    const head=group(0,h+.002,0,g);head.rotation.x=-pi/2;head.rotation.y=rand()*.13;
    letter(head,(j+col)%4,false);
    if((j+col)%2===0){
      box(-.016,h+.0057,0,.028,.002,.148,strap,0,g);
      box(-.016,h*.5,.073,.028,h+.011,.0025,strap,0,g);
    }
  }
  box(0,.941,0,1.385,.034,.408,dark,.005);
  box(0,.962,0,1.421,.015,.435,cap,.003);
  box(0,.974,0,1.418,.009,.433,brass,.002);
  box(0,.993,0,1.445,.033,.452,walnut,.007);

  // A shaped signboard crowned by the old post horn, with a flared bell.
  function board(inset,z,m){
    const shape=new THREE.Shape(),b=1.004,L=.667-inset;
    shape.moveTo(-L,b);shape.lineTo(-L,b+.056-inset);
    shape.bezierCurveTo(-.29,1.06-inset,-.26,1.213-inset,0,1.213-inset);
    shape.bezierCurveTo(.26,1.213-inset,.29,1.06-inset,L,b+.056-inset);
    shape.lineTo(L,b);shape.closePath();ornament(shape,z,inset?.008:.034,m,.004);
  }
  board(0,-.181,cap);board(.016,-.142,dark);board(.023,-.129,green);
  const horn=group(.013,1.106,-.093);
  path([[-.131,.041,0],[-.088,.034,0],[-.048,-.002,.002],[-.009,-.039,.006],[.038,-.033,.006],[.054,-.001,.006],[.038,.033,.008],[0,.044,.009],[-.043,.032,.011],[-.064,-.007,.011],[-.045,-.053,.011],[.009,-.063,.011],[.062,-.049,.011],[.104,-.01,.011]],.009,satin,horn,42);
  const bell=group(.101,-.014,.011,horn);bell.rotation.z=-.804;
  const profile=[[.009,0],[.012,.022],[.018,.043],[.035,.065],[.049,.073],[.049,.079],[.045,.079],[.032,.073],[.012,.049],[.007,.024]];
  place(new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),20),brass,0,0,0,bell);
  place(new THREE.CylinderGeometry(.013,.012,.009,14),satin,-.131,.041,0,horn).rotation.z=1.3;
  for(const s of [-1,1])disc(s*.244,1.062,-.114,.009,.005,brass);
  return root;
}
