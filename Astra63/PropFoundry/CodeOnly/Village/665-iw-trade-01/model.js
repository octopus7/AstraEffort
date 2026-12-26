import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.39,.235,1];

// Centreline lettering for a signwriter's hand. The slash separates shillings and pence.
const letters={
  A:'09 30 69;17 57', B:'09 00 40 61 63 44 04;44 65 68 59 09',
  C:'61 50 20 01 08 19 49 68', D:'09 00 30 51 62 67 58 39 09',
  E:'60 00 09 69;04 54', F:'60 00 09;04 54', G:'61 50 10 01 08 19 59 68 65 35',
  H:'00 09;60 69;04 64', I:'10 50;30 39;19 59', J:'10 60 68 59 19 07',
  K:'00 09;60 05;24 69', L:'00 09 69', M:'09 00 35 60 69', N:'09 00 69 60',
  O:'10 50 61 68 59 19 08 01 10', P:'09 00 50 61 63 54 04',
  Q:'10 50 61 68 59 19 08 01 10;36 69', R:'09 00 50 61 63 54 04;34 69',
  S:'61 50 10 01 03 14 54 65 68 59 19 08', T:'00 60;30 39', U:'00 08 19 59 68 60',
  V:'00 39 60', W:'00 19 35 59 60', X:'00 69;60 09',Y:'00 34 60;34 39',
  Z:'00 60 09 69', '0':'20 40 61 68 49 19 08 01 20', '1':'12 30 39;19 59',
  '2':'01 20 50 61 63 08 09 69','3':'00 60 34 54 65 68 59 19 08',
  '4':'58 50 06 66','5':'60 00 04 54 65 68 59 19 08',
  '6':'61 50 20 02 08 19 59 68 65 54 14 05', '7':'00 60 29;24 54',
  '8':'10 50 61 63 54 14 03 01 10;14 05 08 19 59 68 65 54',
  '9':'68 59 19 08;68 61 50 10 01 04 15 55 64', '/':'09 60'
};
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function canvasMap(c){
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function prices(reverse){
  const c=document.createElement('canvas'); c.width=c.height=1536;
  const ctx=c.getContext('2d'),rnd=random(reverse?165:665);
  ctx.scale(1.28,1.28);
  const field=ctx.createRadialGradient(640,485,140,580,620,830);
  field.addColorStop(0,reverse?'#313e47':'#213c38');field.addColorStop(1,reverse?'#1a242d':'#112624');
  ctx.fillStyle=field;ctx.fillRect(0,0,1200,1200);
  // Eraser swipes and residual chalk ground into the slate.
  for(let i=0;i<500;i++){
    const x=1200*rnd()-150,y=1200*rnd();
    ctx.fillStyle=i%2?'#adc2ab':'#081d1a';ctx.globalAlpha=.01+.021*rnd();
    ctx.save();ctx.translate(x,y);ctx.rotate((rnd()-.5)*.42);
    ctx.fillRect(0,0,25+355*rnd(),3+33*rnd());ctx.restore();
  }
  ctx.lineJoin='round';ctx.lineCap='round';
  function chalk(points,w,color,alpha=1){
    for(let pass=0;pass<4;pass++){
      ctx.strokeStyle=color;ctx.globalAlpha=(pass===0?.59:.325)*alpha;
      ctx.lineWidth=w*(pass===0?1.12:.5+.43*rnd());
      const ox=(rnd()-.5)*w*.33,oy=(rnd()-.5)*w*.37;
      ctx.beginPath();
      points.forEach(([x,y],j)=>{
        const u=x+ox+(rnd()-.5)*w*.19,v=y+oy+(rnd()-.5)*w*.19;
        if(j===0)ctx.moveTo(u,v);else ctx.lineTo(u,v);
      });
      ctx.stroke();
    }
  }
  function word(str,x,y,w,h,m,stroke,shadow=false){
    const unit=w/(str.length*8.8-2.8);
    for(let j=0;j<str.length;j++){
      const key=str[j];if(!letters[key])continue;
      const xx=x+j*8.8*unit,yy=y+(rnd()-.5)*h*.068,angle=(rnd()-.5)*.043;
      const lines=letters[key].split(';').map(path=>path.split(' ').map(v=>{
        const row=+v[1],col=+v[0];
        return [xx+col*unit+(9-row)*unit*.065+angle*h*(row/9-.5), yy+row*h/9+angle*col*unit];
      }));
      if(shadow)for(const line of lines)chalk(line.map(([a,b])=>[a+5,b+7]),stroke+2,'#a76837',.88);
      for(const line of lines)chalk(line,stroke,m);
    }
  }
  const bone='#fff6d7',honey='#ffd577',blue='#94d9d2',rose='#fc9176';
  function rule(x,y,endX,endY,weight=3,color=bone,opacity=.6){
    chalk([[x,y],[(x+endX)/2+(rnd()-.5)*4,(y+endY)/2+(rnd()-.5)*4],[endX,endY]],weight,color,opacity);
  }
  // Header flanked by paired ears of wheat.
  word('WHOLESALE',139,65,916,119,honey,16,true);
  for(const k of [-1,1]){
    const x=k===1?1094:106;
    rule(x,189,x+k*35,69,4,honey,1);
    for(let i=0;i<5;i++){
      const xx=x+k*(i*5+6),yy=166-i*18;
      rule(xx,yy,xx-k*13,yy-24,6,honey,.91);
      rule(xx,yy,xx+k*24,yy-14,6,honey,.91);
    }
  }
  rule(45,224,1152,223,4,honey,.96);rule(48,237,1150,237,2,honey,.62);
  word(reverse?'GOODS':'GRAIN',82,271,294,55,blue,8.5);
  word('BID',532,270,151,55,blue,8.5);word('ASK',826,270,152,55,blue,8.5);
  rule(47,349,1152,350,4,bone,.8);
  for(const x of [440,764,1043])rule(x,249,x+2,1073,3,bone,.63);
  const goods=reverse?
    [['FLOUR','9/3','9/6',1],['SALT','1/8','1/9',0],['SUGAR','14/6','15/0',-1],['RICE','8/3','8/6',1],['BEANS','7/0','7/3',1],['SEED','11/3','11/9',-1]]:
    [['WHEAT','6/9','7/3',1],['OATS','4/3','4/6',-1],['BARLEY','5/6','5/9',1],['RYE','5/0','5/3',0],['MAIZE','4/6','4/9',-1],['MALT','9/0','9/6',1]];
  for(let i=0;i<goods.length;i++){
    const [title,bid,ask,change]=goods[i],y=383+119*i;
    word(title,80,y,Math.min(319,title.length*54),63,bone,9.1);
    for(const [v,x] of [[bid,597],[ask,902]]){
      const width=v.length*55;
      word(v,x-width*.5,y-1,width,66,i%2===0?honey:bone,9.7);
    }
    const x=1099,cy=y+31;
    if(change){
      const hue=change>0?'#9bdfba':rose;
      rule(x,cy+change*27,x,cy-change*29,9,hue,1);
      chalk([[x-23,cy-change*5],[x,cy-change*29],[x+23,cy-change*5]],9,hue);
    }else rule(x-23,cy,x+22,cy,9,bone,1);
    rule(49,y+86,1151,y+86,2.5,bone,i===5?.86:.42);
  }
  rule(52,1128,345,1128,3,honey,.7);rule(855,1128,1147,1128,3,honey,.7);
  word('PER CWT',389,1104,420,52,honey,8);
  for(let i=0;i<59000;i++){
    const x=1200*rnd(),y=1200*rnd();
    ctx.fillStyle=i%4?'#152422':'#eeefd2';ctx.globalAlpha=(i%4?.37:.16)*rnd();
    const w=.45+2.55*rnd();ctx.fillRect(x,y,w,1.4*w*rnd());
  }
  return canvasMap(c);
}
function oakGrain(){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const g=c.getContext('2d'),rnd=random(912);
  g.fillStyle='#f7e9ce';g.fillRect(0,0,1024,256);
  for(let i=0;i<700;i++){
    const y=275*rnd()-8,x=1300*rnd()-320,l=30+580*rnd();
    g.strokeStyle=i%3?'#733922':'#fff4ca';g.globalAlpha=.04+.18*rnd();g.lineWidth=.4+rnd()*2.3;
    g.beginPath();
    for(let k=0;k<l;k+=9){
      const u=x+k,v=y+3*Math.sin(.023*u+.065*y)+5*Math.cos(.007*u-.054*y);
      if(!k)g.moveTo(u,v);else g.lineTo(u,v);
    }
    g.stroke();
  }
  const t=canvasMap(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}

// Both faces belong to the same vertical spindle. A half turn exposes the second price list.
export function setState(root,active){
  root.getObjectByName('Revolving price slate').rotation.y=active?Math.PI:0;
}
export function createProp(){
  const root=new THREE.Group();root.name='Wholesale exchange chalkboard';
  const stand=new THREE.Group();stand.name='Fixed cast iron stand';root.add(stand);
  const panel=new THREE.Group();panel.name='Revolving price slate';panel.position.y=1.005;root.add(panel);
  const grain=oakGrain(),PI=Math.PI;
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const slate=[mat('Grain prices in chalk',0xfffdfa,.94,0,prices(false)),mat('Goods prices in chalk',0xfffdfa,.94,0,prices(true))];
  const bed=mat('Slate edges',0x243634,.81);
  const oak=mat('Linseed oiled oak',0xc37c43,.47,0,grain);
  const walnut=mat('Oxidised walnut mouldings',0x7f412a,.49,0,grain);
  const rim=mat('Worn golden oak bead',0xe7a35f,.45,0,grain);
  const paint=mat('Deep marine green enamel',0x235651,.44,.32);
  const rubbed=mat('Rubbed green casting edges',0x387069,.48,.31);
  const dark=mat('Blackened cast iron',0x364144,.44,.51);
  const brass=mat('Weathered brass',0xb68040,.38,.69);
  const gold=mat('Polished brass',0xe5b365,.31,.73);
  const chalk=mat('White writing chalk',0xf5eed5,.95);
  const yellow=mat('Ochre chalk',0xf3c36b,.92);
  const felt=mat('Dusty wool felt',0x777c70,.92);
  function put(parent,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  let woodOffset=0;
  function box(parent,m,x,y,z,w,h,d,r=.003){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map===grain){
      const {position:p,uv,normal:n}=g.attributes;woodOffset+=.092;
      for(let k=0;k<p.count;k++){
        const a=w>h?p.getX(k):p.getY(k);
        const b=Math.abs(n.getZ(k))>.6?(w>h?p.getY(k):p.getX(k)):p.getZ(k);
        uv.setXY(k,a+woodOffset,4*b+woodOffset);
      }
    }
    return put(parent,g,m,x,y,z);
  }
  function pin(parent,m,x,y,z,r,h,axis='y',n=16){
    const o=put(parent,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')o.rotation.z=PI/2;
    if(axis==='z')o.rotation.x=PI/2;return o;
  }
  function turn(m,x,y,profile,n=24){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n);
    return put(stand,g,m,x,y,0);
  }
  function pipe(m,pts,r){
    const path=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));
    put(stand,new THREE.TubeGeometry(path,3*pts.length,r,8),m);
  }
  // Double-faced slate, miter beads, and L-shaped brass guards.
  box(panel,bed,0,0,0,.943,.943,.031,.005);
  for(const side of [-1,1]){
    box(panel,oak,.497*side,0,0,.064,1.058,.063,.006);
    box(panel,oak,0,.497*side,0,.94,.064,.063,.006);
    const face=put(panel,new THREE.PlaneGeometry(.93,.93),slate[side===1?0:1],0,0,.016*side);
    if(side===-1)face.rotation.y=PI;
    for(const a of [-1,1]){
      box(panel,walnut,.468*a,0,.025*side,.019,.948,.018,.0035);
      box(panel,walnut,0,.468*a,.025*side,.936,.019,.018,.0035);
      box(panel,rim,.462*a,0,.03*side,.006,.924,.009,.0025);
      box(panel,rim,0,.462*a,.03*side,.917,.006,.009,.0025);
      for(const b of [-1,1]){
        box(panel,brass,.513*a,.472*b,.032*side,.022,.104,.005,.0018);
        box(panel,brass,.464*a,.513*b,.032*side,.08,.022,.005,.0018);
        for(const [u,v] of [[.513,.433],[.513,.511],[.438,.513]])pin(panel,gold,u*a,v*b,.035*side,.0055,.004,'z',10);
      }
    }
    pin(panel,dark,0,.536*side,0,.022,.025);
    pin(panel,brass,0,.534*side,0,.039,.011);
  }
  // Flared trestle feet are pierced castings, with turned standards and finials.
  const foot=new THREE.Shape();
  foot.moveTo(-.267,.028);foot.lineTo(-.267,.047);
  foot.bezierCurveTo(-.18,.065,-.095,.127,-.049,.202);
  foot.lineTo(.049,.202);foot.bezierCurveTo(.095,.127,.18,.065,.267,.047);
  foot.lineTo(.267,.028);foot.lineTo(.173,.028);
  foot.bezierCurveTo(.095,.118,-.095,.118,-.173,.028);foot.closePath();
  for(const a of [-1,1]){
    const x=.592*a;
    const f=new THREE.ExtrudeGeometry(foot,{depth:.043,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:10});
    f.rotateY(-PI/2);put(stand,f,paint,x+.0215);
    for(const b of [-1,1]){
      box(stand,dark,x,.012,b*.231,.102,.024,.114,.007);
      box(stand,paint,x,.033,b*.231,.092,.026,.104,.008);
      pin(stand,brass,x,.049,b*.268,.009,.012,'y',6);
      pipe(rubbed,[[x+.027*a,.054,.214*b],[x+.027*a,.093,.135*b],[x+.027*a,.119,.091*b],[x+.027*a,.177,.029*b]],.0065);
    }
    turn(paint,x,0,[[.144,0],[.144,.04],[.17,.049],[.193,.049],[.219,.043],[.242,.035],[.309,.035],[.327,.041],[.373,.041],[.398,.035],[.424,.035],[.442,.029],[.457,.029],[.48,.024],[1.457,.024],[1.479,.03],[1.527,.032],[1.556,.041],[1.598,.041],[1.623,.033],[1.632,.029],[1.632,0]]);
    for(const y of [.19,.322,.449,1.477,1.618]){
      const r=y<.2?.051:y===.322?.043:y>1.6?.039:.032;
      pin(stand,brass,x,y,0,r,.013);
      pin(stand,gold,x,y+.005,0,r+.0015,.0035);
    }
    for(let j=0;j<8;j++){
      const t=PI*j/4;
      pin(stand,rubbed,x+.023*Math.sin(t),.966,.023*Math.cos(t),.0033,.962,'y',7);
    }
    turn(brass,x,1.625,[[0,0],[0,.029],[.009,.028],[.018,.018],[.027,.024],[.043,.031],[.059,.031],[.074,.022],[.085,.007],[.087,0]]);
    box(stand,paint,x,1.576,0,.079,.068,.081,.008);
    for(const b of [-1,1]){
      pin(stand,dark,x,1.576,.041*b,.019,.01,'z');
      pin(stand,gold,x,1.576,.049*b,.013,.009,'z',6);
      pin(stand,brass,x,.354,.044*b,.011,.008,'z',6);
    }
    pipe(paint,[[x,.249,0],[.562*a,.285,0],[.529*a,.318,0],[.455*a,.348,0]],.015);
    // Clamp screws on the fixed sleeves stay clear of the rotating panel.
    pin(stand,brass,x,1.01,0,.029,.044);
    pin(stand,dark,x+.03*a,1.01,0,.018,.028,'x');
    pin(stand,gold,x+.049*a,1.01,0,.014,.018,'x',8);
  }
  // Crossheads and two spindle journals. The chalk shelf is below the sweep of the frame.
  box(stand,paint,0,1.576,0,1.17,.058,.062,.008);
  box(stand,rubbed,0,1.605,0,1.138,.01,.071,.004);
  box(stand,paint,0,.353,0,1.194,.062,.08,.009);
  box(stand,rubbed,0,.335,.04,1.137,.009,.009,.004);
  for(const y of [.45,1.553]){
    pin(stand,dark,0,y,0,.033,.027);
    pin(stand,gold,0,y,0,.036,.008);
  }
  pin(stand,paint,0,.418,0,.042,.049);
  pin(stand,brass,0,1.609,0,.042,.013);
  pin(stand,dark,0,1.622,0,.023,.016,'y',8);
  box(stand,oak,0,.394,.052,1.087,.027,.192,.005);
  box(stand,walnut,0,.409,.144,1.087,.018,.014,.004);
  box(stand,rim,0,.418,.144,1.087,.006,.015,.002);
  for(const a of [-1,1])box(stand,oak,.536*a,.414,.05,.018,.033,.183,.004);
  // A few sticks left on the ledge and a wooden felt rubber.
  for(const [x,z,m,yaw,len] of [[-.34,.086,chalk,.15,.096],[-.223,.074,yellow,-.24,.073],[.113,.093,chalk,.19,.075]]){
    const o=pin(stand,m,x,.417,z,.0095,len,'x',10);o.rotation.y=yaw;
  }
  box(stand,felt,.327,.416,.078,.152,.018,.063,.005);
  box(stand,walnut,.327,.43,.078,.154,.014,.066,.003);
  box(stand,oak,.327,.44,.078,.137,.011,.052,.004);
  // Keep the pivot and one mesh per finish on either side of it.
  for(const group of [stand,panel]){
    const bins=new Map();
    for(const o of group.children){
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      g.applyMatrix4(o.matrix);
      if(!bins.has(o.material))bins.set(o.material,[]);
      bins.get(o.material).push(g);
    }
    group.clear();
    for(const [m,parts] of bins){
      const o=put(group,mergeGeometries(parts,false),m);o.name=m.name;
    }
  }
  return root;
}
