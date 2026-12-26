import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.58,.77,1];

export function createProp(){
  const root=new THREE.Group(),pi=Math.PI,V=THREE.Vector3;
  let key=190168;
  const random=()=>(key=(Math.imul(1664525,key)+1013904223)>>>0)/4294967296;
  function texture(w,h,paint){
    const cn=document.createElement('canvas');cn.width=w;cn.height=h;
    paint(cn.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(cn);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const oak=texture(768,512,(c,w,h)=>{
    c.fillStyle='#d9b996';c.fillRect(0,0,w,h);
    for(let j=0;j<900;j++){
      const y=random()*h,k=random()*4,p=random()*pi*2;
      c.strokeStyle=random()>.52?'#8e6245':'#fff4c7';
      c.globalAlpha=.04+random()*.28;c.lineWidth=random()**3*6+.5;c.beginPath();
      for(let l=0;l<=96;l++){
        const x=l*8;
        c.lineTo(x,y+Math.sin(.03*y+x*pi/384)*8+Math.sin(.096*y+x*pi/96)*1.2+Math.cos(x*pi/192+p)*k);
      }
      c.stroke();
    }
    c.globalAlpha=.2;c.fillStyle='#71402a';
    for(let i=0;i<3500;i++)c.fillRect(w*random(),random()*h,random()*18,random()*1.2);
  });
  const beige='#dfcfab',darkInk='#393431',blue='#597f7a',red='#a13b2a';
  function border(c,w,h){
    c.save();c.strokeStyle=darkInk;c.fillStyle=darkInk;
    c.lineWidth=5;c.strokeRect(37,37,w-74,h-74);
    c.lineWidth=2;c.strokeRect(47,47,w-94,h-94);c.strokeRect(64,64,w-128,h-128);
    for(const x of [49,w-61])for(let y=65;y<h-69;y+=34)c.fillRect(x,y,12,17);
    for(const y of [49,h-61])for(let x=65;x<w-69;x+=34)c.fillRect(x,y,17,12);
    for(let j=0;j<27000;j++){
      c.fillStyle=random()>.45?'#8543221f':'#fff8db3d';c.fillRect(w*random(),h*random(),2+random()*2,2);
    }
    c.restore();
  }
  const seaChart=texture(1536,1152,(c,w,h)=>{
    c.fillStyle=beige;c.fillRect(0,0,w,h);
    const stroke=(pts,col,width)=>{
      c.beginPath();for(const v of pts)c.lineTo(...v);c.lineWidth=width;c.strokeStyle=col;c.stroke();
    };
    c.save();c.beginPath();c.rect(64,64,w-128,h-128);c.clip();
    c.fillStyle='#87b5b0';c.fillRect(64,64,w-128,h-128);
    for(let j=0;j<80;j++){
      const x=random()*w,y=random()*h,k=random()*120+50;
      const g=c.createRadialGradient(x,y,0,x,y,k);
      g.addColorStop(0,random()>.5?'#c1dbc370':'#44828d6f');g.addColorStop(1,'#afdab900');
      c.fillStyle=g;c.fillRect(x-k,y-k,2*k,2*k);
    }
    // Successive coast outlines imitate an engraved hydrographic plate.
    function land(points){
      const coast=new Path2D();
      function kink(a,b,n){
        if(n===0){coast.lineTo(...b);return}
        const [ax,ay]=a,[bx,by]=b,r=(random()-.5)*.47;
        const m=[(ax+bx)*.5+(by-ay)*r,(ay+by)*.5-(bx-ax)*r];
        kink(a,m,n-1);kink(m,b,n-1);
      }
      coast.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)kink(points[i-1],points[i],5);
      coast.closePath();c.lineJoin='round';
      for(const [size,col] of [[96,'#628c8b'],[90,'#9fc0b4'],[62,'#6c9794'],[59,'#accbc1'],[27,'#587c80'],[24,'#bad5bf'],[7,darkInk]]){
        c.strokeStyle=col;c.lineWidth=size;c.stroke(coast);
      }
      c.fillStyle='#ded09c';c.fill(coast);
      c.save();c.clip(coast);
      for(let j=0;j<170;j++){
        const x=random()*w,y=random()*h;
        c.fillStyle=['#92a47067','#fff7c54f','#b6a27770'][j%3];
        c.beginPath();c.ellipse(x,y,18+random()*82,8+random()*22,random()*3,0,2*pi);c.fill();
      }
      for(let j=0;j<31;j++){
        let x=random()*w,y=random()*h;
        for(let i=0;i<19;i++){
          const b=10+random()*16;
          stroke([[x-b*.7,y+8],[x,y-b],[x+b*.8,y+9]],'#7c6b52',2);
          for(let k=0;k<4;k++)stroke([[x-.1*b*k,y-b+5*k],[x+b*.48-.09*k*b,y+6]],'#6f674f',1.5);
          x+=random()*44-12;y+=random()*21;
        }
      }
      c.restore();return coast;
    }
    land([[0,0],[947,-200],[881,115],[964,192],[791,247],[664,198],[584,327],[751,394],[830,518],[734,540],[650,466],[545,530],[608,671],[506,750],[395,692],[350,830],[262,930],[303,1200],[-150,1240],[-150,0]]);
    land([[827,1200],[883,1026],[888,895],[1044,857],[1007,731],[1140,692],[1230,834],[1408,860],[1344,1027],[1590,1040],[1640,1300]]);
    land([[851,684],[870,631],[954,610],[997,688],[924,738],[851,684]]);
    land([[1147,508],[1177,430],[1261,413],[1248,486],[1147,508]]);
    for (const p of [
      [[0,120],[165,153],[242,228],[302,225],[352,329],[511,380],[606,454],[685,457]],
      [[70,574],[177,569],[291,511],[333,580],[410,561],[442,607],[568,614]]
    ]){
      stroke(p,'#4b7369',10);stroke(p,'#94c1ae',5);
    }
    for (let x=156;x<w;x+=162)stroke([[x,0],[x,h]],'#39472d70',1.6);
    for (let y=143;y<h;y+=154)stroke([[0,y],[w,y]],'#39472d70',1.6);
    const route=[[188,318],[370,261],[477,325],[501,483],[347,581],[222,671],[293,783]];
    stroke(route,red,5);
    for(const [x,y] of route){
      c.fillStyle=red;c.beginPath();c.arc(x,y,9,0,pi*2);c.fill();
      c.fillStyle=beige;c.fillRect(x-3,y-3,6,6);
      c.fillStyle=darkInk;for(let i=0;i<6;i++)c.fillRect(x+18+i*7,y-6-random()*9,5,7+random()*10);
    }
    c.setLineDash([23,10,5,10]);stroke([[532,744],[795,825],[814,604],[1044,421],[1121,581],[1512,649]],red,4);
    c.setLineDash([]);
    for(let i=0;i<400;i++){
      const x=random()*w,y=random()*h;
      c.fillStyle='#455f57b0';c.beginPath();c.arc(x,y,1.85,0,2*pi);c.fill();
    }
    c.save();c.translate(1206,251);
    for(let i=0;i<16;i++){
      c.rotate(pi/8);stroke([[100,0],[1700,0]],'#465c5377',1.7);
    }
    for (const [r,s] of [[127,4],[114,2],[79,3],[63,3]]){
      c.beginPath();c.arc(0,0,r,0,pi*2);c.strokeStyle=darkInk;c.lineWidth=s;c.stroke();
    }
    for(let n=0;n<64;n++){
      c.rotate(pi/32);stroke([[116,0],[126,0]],darkInk,n%4?1:5);
    }
    for(let j=0;j<16;j++){
      c.rotate(pi/8);const len=j%2===0?69:j%4===3?161:101;
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(0,0);c.lineTo(20,s*18);c.lineTo(len,0);c.closePath();
        c.fillStyle=s===1?'#f1d79d':len>110?red:darkInk;c.fill();c.lineWidth=2;c.stroke();
      }
    }
    c.restore();c.restore();border(c,w,h);
  });
  const townPlan=texture(1024,768,(c,w,h)=>{
    c.fillStyle='#e0c391';c.fillRect(0,0,w,h);
    c.save();c.beginPath();c.rect(64,64,w-128,h-128);c.clip();
    for(let y=0;y<14;y++)for(let x=0;x<15;x++){
      c.fillStyle=([red,'#bc795b','#dec090','#b58267','#869370'])[(random()*5)|0];
      c.fillRect(x*80,y*61,69,50);c.strokeStyle=darkInk;c.strokeRect(x*80,y*61,69,50);
      c.fillStyle='#e6cea0';c.fillRect(x*80+15,y*61+10,39,30);
    }
    c.beginPath();c.moveTo(0,740);c.bezierCurveTo(480,439,466,841,1080,290);
    for(const [size,col] of [[121,darkInk],[114,'#eddbac'],[99,blue],[93,'#7ba8aa']]){
      c.strokeStyle=col;c.lineWidth=size;c.stroke();
    }
    for(const [x,y] of [[221,637],[404,606],[762,529]]){
      c.save();c.translate(x,y);c.rotate(-.31);c.fillStyle=darkInk;c.fillRect(-14,-69,28,138);
      c.fillStyle=beige;c.fillRect(-10,-69,20,138);c.restore();
    }
    c.restore();border(c,w,h);
  });
  const material=(name,color,roughness=.5,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,map,roughness,metalness});
  const side=material('Figured oak',0x9f582d,.48,0,oak),
    rail=material('Satin dark mahogany',0x774225,.49,0,oak),
    amber=material('Waxed golden oak',0xcb874b,.45,0,oak),
    maple=material('Drawer linings',0xdca163,.49,0,oak),
    brass=material('Burnished drawer hardware',0xcf8c3c,.34,.72),
    trim=material('Satin gilt edges',0xefbc67,.28,.68),
    old=material('Antiqued bronze',0x77512e,.5,.62),
    ink=material('Recess shadows',0x37261f,.8),
    felt=material('Bottle green skiver',0x1e4c43,.79),
    redTape=material('Cotton plan tape',0x963728,.77),
    sheet=material('Drawing vellum',0xdbc79d,.86),
    lining=material('Inner chart roll',0xaf9060,.92),
    water=material('Hand coloured navigation chart',0xd5d6c9,.85,0,seaChart),
    town=material('Quayside survey',0xd9d6c8,.86,0,townPlan);
  sheet.side=lining.side=water.side=THREE.DoubleSide;
  function add(g,m,x=0,y=0,z=0,p=root){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
  }
  function board(x,y,z,w,h,d,m,r=.003,p=root){
    const geo=r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.48,h*.48,d*.48)):new THREE.BoxGeometry(w,h,d);
    if(m.map===oak){
      const a=geo.attributes.position,uv=geo.attributes.uv,off=random(),phase=random();
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getY(i),s=a.getZ(i),H=h>Math.max(w,d);
        const alongDepth=d>Math.max(h,w);
        uv.setXY(i,off+1.04*(H?v:u+s),phase+2.9*(H?u+s:alongDepth?v+u:v-.49*s));
      }
    }
    return add(geo,m,x,y,z,p);
  }
  function stud(x,y,z,r,m,p=root){
    const o=add(new THREE.CylinderGeometry(r,r*1.16,.005,10),m,x,y,z,p);o.rotation.x=pi/2;return o;
  }
  function pipe(points,r,m,p=root,n=18){
    return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(q=>new V(...q))),n,r,r<.002?5:8),m,0,0,0,p);
  }
  function panel(parent,nu,nv,fn,m){
    const pos=[],uv=[],ix=[];
    for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
      const u=j/nu,v=i/nv,k=i*(nu+1)+j,t=k+nu+1;
      pos.push(...fn(u,v));uv.push(u,1-v);
      if(j<nu&&i<nv)ix.push(k,t,k+1,k+1,t,t+1);
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(ix);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();add(geo,m,0,0,0,parent);
  }

  // Two stacked banks of wide, shallow drawers on hardwood bun feet.
  for(const s of [-1,1])for(const t of [-1,1]){
    const profile=[[.001,0],[.068,0],[.074,.013],[.072,.021],[.056,.029],[.07,.038],[.083,.062],[.081,.082],[.07,.09],[.064,.097],[.077,.108]];
    add(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),16),rail,s*.581,0,t*.354);
    add(new THREE.CylinderGeometry(.071,.071,.009,16),brass,s*.581,.094,t*.354);
  }
  board(0,.126,0,1.403,.052,.937,side,.012);
  board(0,.155,0,1.421,.017,.952,amber,.005);
  board(0,.175,0,1.379,.028,.917,rail,.005);
  board(0,.532,-.415,1.33,.694,.049,rail);
  for(let i=-5;i<=5;i++)board(.114*i,.534,-.444,.111,.646,.014,i%2?rail:side,.003);
  for(const y of [.222,.534,.846])board(0,y,-.451,1.301,.052,.024,side);
  for (const s of [-1,1]){
    board(s*.655,.535,0,.055,.705,.894,rail,.008);
    for(const y of [.359,.711]){
      board(s*.68,y,0,.021,.31,.757,side,.005);
      board(s*.691,y,0,.012,.272,.719,rail,.005);
      board(s*.697,y,0,.012,.246,.69,amber,.005);
      for(const t of [-1,1])board(s*.698,y,t*.39,.019,.316,.021,amber,.003);
    }
    for(const t of [-1,1]){
      board(s*.663,.533,t*.424,.088,.699,.069,side,.006);
      board(s*.659,.534,t*.456,.046,.694,.012,amber,.003);
      board(s*.664,.533,t*.463,.009,.679,.004,rail,.0015);
    }
    for (const y of [.208,.859]){
      board(s*.658,y,.466,.089,.052,.008,brass,.003);
      for(const t of [-1,1])stud(s*.658+t*.031,y,.472,.005,trim);
    }
    // Recessed iron bails on the sides of the upper section.
    const g=new THREE.Group();root.add(g);g.position.set(s*.702,.731,0);g.rotation.y=s*pi/2;
    board(0,0,0,.218,.076,.009,old,.004,g);
    board(0,0,.005,.198,.058,.008,brass,.003,g);
    for(const t of [-1,1]){
      stud(t*.076,0,.012,.017,old,g);stud(t*.076,0,.019,.009,trim,g);
    }
    pipe([[-.076,0,.016],[-.081,-.038,.043],[-.066,-.062,.05],[.066,-.062,.05],[.081,-.038,.043],[.076,0,.016]],.009,brass,g);
    board(0,-.066,.051,.11,.026,.026,rail,.011,g);
  }
  board(0,.533,0,1.413,.026,.935,rail,.004);
  board(0,.534,.466,1.404,.006,.006,brass,.001);
  board(0,.483,-.038,1.239,.573,.733,ink,0);
  function pull(x,y,z){
    board(x,y,z,.182,.065,.009,old,.004);
    board(x,y,z+.005,.167,.059,.009,brass,.004);
    board(x,y-.009,z+.01,.115,.03,.004,ink,.002);
    for(const s of [-1,1])stud(x+s*.073,y,z+.011,.005,trim);
    // Pressed shell pull, with a curved brass lip and dark underside.
    const hood=(u,v)=>{
      const ang=(u-.5)*pi/2;
      return [x+.063*Math.sin(ang),y-.018+.042*Math.cos(ang)*Math.cos(v*pi/2),z+.009+.041*Math.cos(ang)*Math.sin(v*pi/2)];
    };
    panel(root,14,5,hood,brass);
    pipe(Array.from({length:15},(_,i)=>hood(i/14,1)),.003,trim,root,14);
  }
  for(let i=0;i<6;i++){
    const y=.243+i*.111+(i>=3?.028:0),z=i===5?.749:.444;
    if(i!==5)board(0,y,.395,1.249,.113,.042,ink,0);
    board(0,y,z,1.233,.104,.044,side,.005);
    board(0,y,z+.02,1.205,.084,.016,i%2?amber:maple,.005);
    board(0,y-.041,z+.029,1.181,.005,.003,rail,0);
    for(const s of [-1,1])pull(s*.388,y,z+.033);
    board(0,y,z+.032,.162,.062,.012,old,.005);
    board(0,y,z+.039,.151,.056,.006,brass,.003);
    board(0,y,z+.043,.119,.041,.003,ink,0);
    board(0,y,z+.045,.11,.032,.002,sheet,0);
    for(const t of [-1,1])stud(t*.068,y,z+.044,.004,trim);
    if(i===5){
      board(0,y-.039,z-.413,1.206,.018,.792,maple);
      for(const s of [-1,1])board(.582*s,y-.004,z-.407,.028,.081,.772,amber,.005);
      for(let j=0;j<5;j++){
        const d=board(-.008+j*.004,y-.024+j*.008,z-.413,1.062,.006,.687,j%2?lining:sheet,.002);
        d.rotation.y=.026*Math.sin(j*1.6);
      }
      const paper=add(new THREE.PlaneGeometry(1.026,.674),town,-.005,y+.012,z-.405);paper.rotation.x=-pi/2;
    }
  }
  board(0,.895,0,1.396,.032,.924,rail,.006);
  board(0,.916,0,1.43,.015,.952,brass,.004);
  board(0,.944,0,1.47,.048,.992,side,.012);
  board(0,.967,0,1.428,.013,.952,amber,.005);
  board(0,.973,0,1.352,.008,.874,rail,.004);
  board(0,.977,0,1.332,.005,.848,felt,.002);
  for(const s of [-1,1]){
    board(.647*s,.9797,0,.003,.001,.81,trim,0);board(0,.9797,.405*s,1.297,.001,.003,trim,0);
  }

  // The chart is still curling around its left-hand roll.
  const g=new THREE.Group();root.add(g);g.position.set(.061,.981,.009);g.rotation.y=-.122;
  const x0=-.475;
  panel(g,40,16,(u,v)=>[x0+.956*u,.025*u**19+.003*(Math.sin(u*3*pi))**2+.004*(2*v-1)**6*u**3,(v-.5)*.709],water);
  function spiral(p,x,z,r,len,turns,m){
    const f=(u,v)=>{
      const a=(u-1)*turns*2*pi,d=r-(1-u)*.0115;
      return [x+Math.sin(a)*d,r-Math.cos(a)*d,z+(v-.5)*len];
    };
    panel(p,84,1,f,m);
    for(const t of [0,1])pipe(Array.from({length:85},(_,i)=>f(i/84,t)),.0013,lining,p,75);
    const inside=add(new THREE.CylinderGeometry(r-.013,r-.013,len-.05,28,1,true),lining,x,r,z,p);
    inside.rotation.x=pi/2;
  }
  spiral(g,x0,0,.046,.709,1.94,sheet);
  const other=new THREE.Group();root.add(other);other.position.set(-.578,.981,.031);other.rotation.y=.043;
  spiral(other,0,0,.049,.771,2.25,sheet);
  for(const s of [-1,1]){
    const strap=add(new THREE.CylinderGeometry(.051,.051,.037,28,1,true),redTape,0,.049,.213*s,other);strap.rotation.x=pi/2;
    for(const t of [-1,1]){
      const ring=add(new THREE.CylinderGeometry(.0514,.0514,.002,28,1,true),trim,0,.049,.213*s+.014*t,other);ring.rotation.x=pi/2;
    }
  }
  return root;
}
