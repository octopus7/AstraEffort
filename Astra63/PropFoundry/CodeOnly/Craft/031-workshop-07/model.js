import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [0.76, 0.345, 1];

// Tilt-top drawing stand with a sheet of workshop drawings for a horizontal engine.
export function createProp() {
  const root = new THREE.Group(), pi = Math.PI, V = THREE.Vector3;
  const paint = (name, color, metalness = .06, roughness = .5) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  const green = paint('Bottle green enameled iron', 0x22524f,.42,.35);
  const light = paint('Worn green raised casting',0x39726a,.42,.36);
  const black = paint('Oil blackened iron',0x283536,.6,.34);
  const brass = paint('Polished yellow brass',0xe6ab56,.74,.29);
  const old = paint('Aged brass',0x9d612b,.62,.41);
  const steel = paint('Honed steel',0xa2afaa,.73,.28);
  const oak = paint('Waxed quarter sawn oak',0xb86b36,.02,.4);
  const walnut = paint('Chestnut edging',0x75391d,.02,.44);
  const honey = paint('Maple rule',0xdda05a,.04,.39);
  const ebony = paint('Ebonized pear wood',0x39251e,.01,.38);
  const red = paint('Carmine pencil lacquer',0xb63423,.1,.37);
  const cedar = paint('Cut cedar',0xe0ad73);
  const sheet = paint('Warm rag paper edge',0xf3dda8,0,.88);
  const mesh = (g,m,x=0,y=0,z=0,p=root) => {
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z); p.add(o); return o;
  };
  const box = (m,x,y,z,w,h,d,r=.004,p=root) => mesh(
    r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const rod = (m,a,b,r,s=r,n=16,p=root) => {
    const v = new V(...a), u = new V(...b).sub(v), c = v.addScaledVector(u,.5);
    const o = mesh(new THREE.CylinderGeometry(s,r,u.length(),n),m,c.x,c.y,c.z,p);
    o.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize()); return o;
  };
  const axle = (m,x,y,z,r,l,n=24) => rod(m,[x-l/2,y,z],[x+l/2,y,z],r,r,n);
  const ring = (m,x,y,z,r,t) => {
    const o=mesh(new THREE.TorusGeometry(r,t,8,36),m,x,y,z); o.rotation.y=pi/2; return o;
  };
  const cast = (shape,m,x,w,r=.006) => {
    const o=mesh(new THREE.ExtrudeGeometry(shape,{depth:w-2*r,bevelThickness:r,
      bevelSize:r,bevelSegments:2,curveSegments:6}),m,x+w/2-r,0,0);
    o.rotation.y=-pi/2; return o;
  };
  const hole = (shape,x,y,r) => {
    const h=new THREE.Path(); h.absarc(x,y,r,0,2*pi,true); shape.holes.push(h);
  };
  // Hollow standards cast in a single piece. Local X on the pattern is bench depth.
  for(const side of [-1,1]){
    const x=side*.547;
    const f=new THREE.Shape();
    f.moveTo(-.445,.059); f.lineTo(-.428,.104);
    f.bezierCurveTo(-.339,.129,-.343,.129,-.291,.264);
    f.quadraticCurveTo(-.154,.654,-.164,.942);
    f.lineTo(-.026,.942);
    f.bezierCurveTo(-.034,.75,.206,.157,.412,.105);
    f.lineTo(.44,.058); f.lineTo(.268,.058);
    f.bezierCurveTo(.186,.141,-.208,.141,-.296,.059); f.closePath();
    const void1 = new THREE.Path();
    void1.moveTo(-.217,.206);
    void1.quadraticCurveTo(-.122,.458,-.108,.6);
    void1.quadraticCurveTo(-.091,.674,-.066,.591);
    void1.quadraticCurveTo(-.012,.388,.135,.204);
    void1.quadraticCurveTo(.157,.17,.102,.17);
    void1.lineTo(-.188,.17); void1.quadraticCurveTo(-.228,.17,-.217,.206);
    f.holes.push(void1); hole(f,-.085,.754,.042);
    cast(f,green,x,.081,.009);
    for(const z of [-.36,.36]){
      box(black,x,.014,z,.14,.028,.211,.011);
      box(green,x,.046,z,.137,.05,.2,.014);
      box(light,x,.071,z,.109,.017,.159,.008);
      for(const v of [-1,1]) rod(old,[x+v*.046,.06,z],[x+v*.046,.083,z],.011,.011,6);
    }
    const trimX=x+side*.043;
    ring(light,trimX,.754,-.085,.055,.009);
    // Rear stretcher socket and front foot rail.
    for(const [y,z,r] of [[.278,-.257,.051],[.196,.241,.04]]){
      axle(green,x,y,z,r,.112); axle(black,x+side*.059,y,z,r*.78,.016);
      axle(brass,x+side*.073,y,z,r*.51,.017,6);
    }
    // Pivot bearing, thrust faces and lock.
    const y=.994, z=-.094;
    axle(green,x,y,z,.098,.107,32);
    axle(light,x+side*.055,y,z,.084,.015,32);
    axle(old,x+side*.071,y,z,.065,.021);
    axle(black,x+side*.095,y,z,.048,.034);
    ring(brass,x+side*.078,y,z,.059,.004);
    axle(brass,x+side*.121,y,z,.033,.039,8);
    if(side===1){
      const xx=x+.145;
      ring(black,xx,y,z,.116,.013);
      for(let i=0;i<5;i++){
        const a=i*pi*2/5;
        rod(green,[xx-.016,y,z],[xx,y+Math.cos(a)*.116,z+Math.sin(a)*.116],.016,.009,10);
      }
      axle(green,xx,y,z,.04,.045); axle(brass,xx+.025,y,z,.023,.016,8);
      axle(old,xx+.029,y+.116,z,.012,.055);
      axle(ebony,xx+.071,y+.116,z,.016,.074);
      axle(brass,xx+.109,y+.116,z,.011,.007);
    }
    const sector=new THREE.Shape();
    sector.absarc(z,y,.303,-1.67,-.46,false);
    sector.absarc(z,y,.253,-.46,-1.67,true); sector.closePath();
    for(let i=0;i<10;i++){
      const a=-1.57+i*.113;
      hole(sector,z+.278*Math.cos(a),y+.278*Math.sin(a),.008);
    }
    cast(sector,old,x-side*.064,.017,.002);
    rod(green,[x-side*.064,y,z],[x-side*.064,.866,.154],.025,.026);
    axle(brass,x-side*.064,.862,.15,.025,.043,8);
    axle(steel,x,.725,-.031,.013,.186);
    axle(old,x+side*.096,.725,-.031,.021,.027,8);
  }
  axle(green,0,.278,-.257,.036,1.09);
  axle(black,0,.196,.241,.027,1.1);
  axle(old,0,.196,.241,.029,.879);
  axle(black,0,.994,-.094,.048,1.12);
  for(const s of [-1,1]){
    for (const [y,z] of [[.278,-.257],[.196,.241]]){
      axle(light,s*.472,y,z,.043,.054); axle(brass,s*.44,y,z,.041,.012);
    }
  }

  function printed(name,w,h,draw){
    const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
    draw(canvas.getContext('2d'));
    const m=paint(name,0xffffff,0,.8);
    m.map=new THREE.CanvasTexture(canvas); m.map.colorSpace=THREE.SRGBColorSpace;
    m.map.anisotropy=8; return m;
  }
  let seed=3167;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const grain=printed('Honey oak heartwood grain',1024,768,c=>{
    for(let i=0;i<8;i++){
      const y=i*96;
      c.fillStyle=['#b5703e','#c17d45','#b06a35','#b87540'][i%4]; c.fillRect(0,y,1024,97);
      for(let k=0;k<85;k++){
        const u=rand()*1180-150,v=y+rand()*96,d=30+rand()*570;
        c.strokeStyle=rand()>.3?'rgba(100,42,12,.15)':'rgba(255,211,118,.24)';
        c.lineWidth=rand()*2; c.beginPath(); c.moveTo(u,v);
        c.bezierCurveTo(u+d*.21,v-6*rand(),u+d*.68,v+rand()*7,u+d,v-1); c.stroke();
      }
      c.fillStyle='#864522'; c.fillRect(0,y,1024,1.3);
    }
  });
  const drawing=printed('Indigo engine drawings on linen paper',1536,1024,c=>{
    c.fillStyle='#f1dfb6'; c.fillRect(0,0,1536,1024);
    for(let i=0;i<28000;i++){
      c.fillStyle='rgba(127,79,36,.07)'; c.fillRect(1536*rand(),1024*rand(),rand()*3,rand()*2);
    }
    const ink='#1a3442',thin='#64554e', sienna='#9a4e3a';
    c.lineJoin='round'; c.strokeStyle=ink;
    const rect=(x,y,w,h,l=4)=>{c.lineWidth=l*1.45;c.strokeRect(x,y,w,h);};
    const line=(a,b,d,e,l=2)=>{c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineWidth=l*1.6; c.stroke();};
    const circle=(x,y,r,l=4)=>{c.beginPath();c.arc(x,y,r,0,2*pi); c.lineWidth=l*1.4; c.stroke();};
    const dim=(x,y,w,h)=>{
      c.strokeStyle=thin;
      line(x,y,x+w,y); line(x,y-10,x,y+h); line(x+w,y-10,x+w,y+h);
      for(const s of [-1,1]){line(x,y,x+14,y+s*5); line(x+w,y,x+w-14,y+s*5);}
      c.strokeStyle=ink;
    };
    rect(38,38,1460,948,4);rect(48,48,1440,928,1.7);
    // Flywheel and rim in elevation.
    const wheel=(x,y,r,n)=>{
      c.save(); c.translate(x,y); c.scale(r/200,r/200);
      for(const R of [200,192,172,165,44,35,16])circle(0,0,R,R===200?7:4);
      for(let i=0;i<n;i++){
        c.rotate(2*pi/n);line(40,-16,165,-9,4);line(40,16,165,9,4);
        circle(182,0,5,2); line(55,0,149,0,1.7);
      } c.restore();
    };
    c.fillStyle='#b4b6a6';c.fillRect(121,599,1234,41);c.fillRect(884,266,430,212);
    c.fillRect(958,206,278,60);c.fillRect(663,322,136,93);
    c.fillStyle='#e5d4af';c.fillRect(916,282,364,180);
    wheel(380,368,225,8);
    rect(121,599,1234,41,6); rect(95,640,1285,20);
    for(const x of [170,382,765,1187,1310]){rect(x,610,22,18,3);line(x+11,600,x+11,643);}
    for(const x of [763,1155,1290]){rect(x,483,36,114);rect(x-16,574,68,24);}
    rect(884,266,430,212,6); rect(916,282,364,180,4);
    rect(958,206,278,60); rect(996,176,208,30);
    rect(1070,154,46,22);rect(1060,131,66,22);
    for(const x of [868,903,1286,1314]){
      rect(x,245,16,252); for(let i=0;i<6;i++)circle(x+8,265+i*43,4,2);
    }
    for(let i=0;i<15;i++){ line(943+22*i,287,930+22*i,306,2);line(943+22*i,434,930+22*i,455,2); }
    rect(1076,282,35,180); rect(709,353,366,31);
    rect(663,322,136,93,6); rect(637,299,186,20);rect(637,419,186,20);
    circle(709,368,24);circle(709,368,12);
    line(692,346,332,268,7);line(688,389,319,315,7);
    circle(309,285,38,6);circle(309,285,16);
    dim(155,99,450,265);dim(883,99,449,137);dim(122,718,1232,-49);
    c.strokeStyle=sienna; c.setLineDash([28,8,5,8]);
    line(90,368,1420,368,3);line(380,109,380,678,3);line(1093,110,1093,679,3);
    c.setLineDash([]); c.strokeStyle=ink;
    for(const x of [210,415,620])wheel(x,854,80,6);
    for(let i=0;i<4;i++){
      rect(777+i*134,794,91,119,3);rect(787+i*134,808,70,86,3);
      circle(822+i*134,853,27,3); circle(822+i*134,853,12,2);
    }
  });
  drawing.color.setHex(0xc5c7c9); sheet.color.setHex(0xcab991);
  grain.color.setHex(0xe1dfde);
  const board = new THREE.Group();
  board.rotation.x=-.84; board.position.set(0,1.099,-.0005); root.add(board);
  const B=(m,x,y,z,w,h,d,r)=>box(m,x,y,z,w,h,d,r,board);
  const pin=(x,y,z,r,m=brass)=>rod(m,[x,y,z],[x,y,z+.007],r,r,12,board);
  B(grain,0,0,0,1.53,1.04,.062,.012);
  for(const s of [-1,1]){
    B(walnut,s*.756,0,0,.05,1.05,.076,.008);
    B(oak,s*.742,0,.039,.012,1.037,.003,.001);
    B(walnut,0,s*.508,0,1.465,.026,.067,.006);
    B(walnut,s*.385,0,-.064,.1,.94,.066,.008);
    B(green,s*.385,0,-.105,.117,.39,.031,.009);
    rod(light,[s*.385,0,-.131],[s*.385,0,-.045],.068,.054,20,board);
    for(const t of [-1,1]){
      B(old,s*.75,t*.483,.001,.065,.083,.08,.005);
      pin(s*.75,t*.483,.041,.009);
      pin(s*.385,t*.157,-.126,.017);
      pin(s*.385,t*.4,-.103,.013,old);
    }
  }
  B(sheet,.019,.022,.033,1.217,.812,.004,.001);
  mesh(new THREE.PlaneGeometry(1.216,.811),drawing,.019,.022,.0353,board);
  for(const x of [-.474,.503]){
    B(old,x,.456,.044,.098,.099,.017,.005);
    B(brass,x,.43,.055,.115,.056,.011,.005);
    rod(black,[x-.063,.463,.062],[x+.063,.463,.062],.011,.011,12,board);
    pin(x,.478,.052,.013);
    pin(x,-.36,.035,.014);
  }
  // Sliding T-square, boxwood triangular square and the pencil gutter.
  B(ebony,-.739,-.185,.057,.088,.579,.025,.006);
  B(brass,-.763,-.185,.069,.01,.561,.006,.002);
  B(honey,-.06,-.235,.052,1.344,.071,.017,.004);
  for(let i=0;i<99;i++){
    const length= i%10===0 ? .031 : i%5===0 ? .021 : .012;
    B(ebony,-.591+.012*i,-.202-length/2,.061,.0022,length,.001,0);
  }
  B(ebony,-.061,-.265,.06,1.338,.011,.008,.001);
  B(brass,-.696,-.235,.07,.107,.071,.008,.002);
  for(const y of [-.429,-.235,.06])pin(-.738,y,.072,.011);
  pin(-.66,-.235,.074,.009);
  const tri = new THREE.Shape();
  tri.moveTo(.242,-.198);tri.lineTo(.594,-.198);tri.lineTo(.594,.267);tri.closePath();
  const cut=new THREE.Path();
  cut.moveTo(.325,-.158); cut.lineTo(.556,.147);cut.lineTo(.556,-.158);cut.closePath();
  tri.holes.push(cut);
  mesh(new THREE.ExtrudeGeometry(tri,{depth:.009,bevelThickness:.002,bevelSize:.002,
    bevelSegments:1}),honey,0,0,.04,board);
  rod(old,[.255,-.188,.05],[.589,.252,.05],.004,.004,8,board);
  B(walnut,0,-.472,.063,1.312,.035,.072,.006);
  B(brass,0,-.462,.093,1.316,.026,.014,.005);
  for(const x of [-.586,.586])pin(x,-.463,.098,.008,old);
  for(const [x,m] of [[-.401,red],[.115,green]]){
    const seg=(mat,a,b,r,s,n)=>rod(mat,[x+a,-.436,.079],[x+b,-.436,.079],r,s,n,board);
    seg(m,0,.304,.012,.012,6); seg(cedar,.304,.343,.012,.003,6);
    seg(black,.343,.353,.003,.0004,6); seg(brass,0,.026,.0125,.0125,10);
  }
  return root;
}
