import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.61,.72,1];

// Straight grain with wandering growth bands and broken oak pores.
function timber(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const ctx=c.getContext('2d'), buf=ctx.createImageData(768,256);
  let seed=305;
  function random(){seed=(16807*seed)%2147483647;return seed/2147483647}
  for(let j=0;j<256;j++){
    let pore=0;
    for(let i=0;i<768;i++){
      const k=4*(j*768+i);
      const u=i/768,v=j+.8*Math.sin(j*.031+u*9)+3*Math.sin(j*.067+u*5)+.1*Math.sin(u*50+j);
      pore=random()<.1?random()**5*35:pore*.9;
      const l=229+9*Math.sin(v*.61)+5*Math.sin(v*2.11)-pore+8*random();
      buf.data.set([l,l*.996,l*.977,255],k);
    }
  }
  ctx.putImageData(buf,0,0);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}

// A type case is a sunken field of loose sorts, separated by raised wooden rules.
// Each cell receives a different metal face and a varying fill level.
function typeSurface(cells,w,h,number){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=1536;c.height=768;
  const g=c.getContext('2d');g.scale(1536/w,768/h);g.translate(w/2,h);
  let seed=321+number;
  function random(){seed=(16807*seed)%2147483647;return seed/2147483647}
  g.fillStyle='#563324';g.fillRect(-w/2,-h,w,h);
  for(const {x,z,a,b,load,id} of cells){
    g.save();g.translate(x-a/2,z-b/2);
    g.beginPath();g.rect(0,0,a,b);g.clip();
    g.fillStyle=load<.22?'#70412c':'#3c3430';g.fillRect(0,0,a,b);
    const letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ&?!0123456789'[id%39];
    const size=.016+random()*.009;
    for(let j=0;j<b/size;j++){
      for(let i=0;i<a/size;i++){
        if(random()>.14+load-.18*j*size/b)continue;
        g.save();g.translate((i+.47+random()*.45)*size,(j+.36+random()*.42)*size);
        g.rotate(random()*1.2-.6+(random()<.22?Math.PI/2:0));g.scale(-size,size);
        g.fillStyle='#272828';g.fillRect(-.49,-.47,1.05,1.14);
        g.fillStyle=['#a6a79b','#7c8789','#59656b','#bfb499','#748184'][Math.floor(random()*5)];
        g.fillRect(-.43,-.43,.86,.88);
        g.fillStyle='#323637';g.font='bold 80px Georgia';g.scale(.01,.01);
        g.textAlign='center';g.fillText(letter,0,29);g.restore();
      }
    }
    g.fillStyle='#22141055';g.fillRect(0,0,a,.007);g.fillRect(0,0,.004,b);
    g.restore();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;return t;
}
function manuscript(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=480;c.height=640;
  const g=c.getContext('2d');g.fillStyle='#fff4d7';g.fillRect(0,0,480,640);
  const ink='#453629';
  g.fillStyle=ink;g.fillRect(52,125,369,2);g.fillRect(52,131,369,1);
  let seed=76;
  function random(){seed=(48271*seed)%2147483647;return seed/2147483647}
  function row(x,y,w,col,fs){
    g.strokeStyle=col;g.lineWidth=fs*.204;g.beginPath();g.moveTo(x,y);
    for(let j=0;j<w;j+=fs*.4){
      if(random()<.13){g.moveTo(x+j+fs*.4,y);j+=fs*.4;continue}
      g.bezierCurveTo(x+j+fs*random(),y-fs*(.46+random()),x+j-fs*.24,y+fs*random()*.52,x+j+fs*.4,y);
    }
    g.stroke();
  }
  row(130,104,196,ink,26);
  for(let i=0;i<15;i++)row(i%5===0?87:48,174+i*24,(i%5===4?185:i%5===0?300:343)+random()*34,ink,14);
  row(288,568,114,ink,23);
  g.fillStyle='#932d20';g.fillRect(145,251,151,4);g.fillRect(211,371,173,4);
  for(let i=0;i<3;i++)row(392,247+14*i,59,'#932d20',10);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

export function createProp(){
  const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
  const prop=new THREE.Group(), batches=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.1,roughness=.52,options={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  let local;
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(local)g.applyMatrix4(local);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Bake transforms and share draw calls across pieces with the same finish.
  function finish(){
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; prop.add(mesh);
    }
    return prop;
  }
  function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  }
  function cyl(m,x,y,z,r,l,ax='y',n=24,r2=r){
    put(new THREE.CylinderGeometry(r,r2,l,n),m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }
  function ball(m,x,y,z,r,sy=1,sz=1,n=12){
    put(new THREE.SphereGeometry(r,n,8).scale(1,sy,sz),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r){
    const A=V(...a), B=V(...b), D=B.clone().sub(A), C=A.clone().lerp(B,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.clone().normalize());
    put(new THREE.CylinderGeometry(r2,r,D.length(),n).applyQuaternion(q),m,C.x,C.y,C.z);
  }
  function tube(m,pts,r,n=12,k=6){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k,false),m);
  }

  const grain=timber();
  const oak=mat('Oiled oak boards',0xb16a3c,.01,.55,{map:grain});
  const heart=mat('Quartersawn chestnut',0x854124,.015,.51,{map:grain});
  const amber=mat('Shellac and honey oak',0xca844c,.01,.48,{map:grain});
  const walnut=mat('Dark walnut edge moulding',0x65351f,.02,.5,{map:grain});
  const gold=mat('Aged brass hardware',0xcd9046,.69,.33);
  const shine=mat('Hand polished brass rims',0xf1be64,.62,.29);
  const bronze=mat('Patinated bronze recesses',0x85502b,.63,.42);
  const iron=mat('Japanned iron fittings',0x294448,.48,.42);
  const steel=mat('Brushed steel composing stick',0xb3b6ad,.69,.34);
  const slate=mat('Lead galley and letter blocks',0x59636a,.49,.46);
  const buff=mat('Ivory index card edges',0xe4cea0,.02,.61);
  const hide=mat('Bottle green leather inlay',0x176057,.05,.57);
  const red=mat('Sealing red lacquer',0xb54325,.13,.38);
  const copy=mat('Ink corrected copy on rag paper',0xe7dbc3,0,.73,{map:manuscript()});
  const pin=(x,y,z)=>cyl(shine,x,y,z,.006,.004,'z',7);
  function pull(x,y,z){
    box(bronze,x,y,z,.108,.028,.011);
    for(const s of [1,-1])pin(x+s*.045,y,z+.006);
    const hood=new THREE.SphereGeometry(.043,12,4,0,PI,0,PI/2).scale(1,.66,.84);
    put(hood,gold,x,y-.009,z+.004);
    tube(shine,[[x-.044,y-.009,z+.004],[x-.033,y-.009,z+.029],[x,y-.009,z+.041],[x+.033,y-.009,z+.029],[x+.044,y-.009,z+.004]],.003,7,5);
  }
  function post(x,z){
    box(heart,x,.45,z,.078,.777,.081,.007);
    box(walnut,x,.027,z,.103,.054,.106,.01);
    box(oak,x,.079,z,.092,.063,.092,.009);
    box(amber,x,.112,z,.092,.012,.092);
    box(walnut,x,.765,z,.094,.036,.094);
    box(oak,x,.804,z,.097,.057,.098,.006);
    if(z>0){
      box(amber,x,.433,z+.042,.038,.542,.008,.004);
      box(heart,x,.433,z+.046,.021,.519,.005);
      for(const y of [.144,.715])pin(x,y,z+.043);
    }
  }
  const center=-.318;
  for(const z of [-.329,.329])for(const x of [-.703,.067,.703])post(x,z);
  for(const x of [-.703,.067]){
    box(heart,x,.465,0,.055,.712,.634,.007);
    for(const s of [-1,1]){
      box(oak,x+s*.029,.471,0,.014,.591,.515,.005);
      for(const z of [-.261,.261])box(walnut,x+s*.036,.467,z,.012,.601,.019,.005);
      for(const y of [.166,.771])box(amber,x+s*.036,y,0,.012,.017,.538,.004);
    }
  }
  box(walnut,center,.455,-.34,.709,.733,.038,.006);
  for(const y of [.152,.457,.759])box(oak,center,y,-.369,.714,.034,.03,.005);
  box(walnut,center,.115,0,.785,.047,.727,.006);
  box(oak,center,.136,0,.724,.019,.741,.005);
  box(heart,.392,.728,-.338,.589,.202,.039,.005);
  for(const z of [-.32,.32])box(oak,.385,.753,z,.605,.133,.043,.006);
  for(const y of [.223,.717]){
    box(heart,.702,y,0,.061,.093,.646,.005);
    box(amber,.731,y,0,.011,.021,.608,.003);
  }
  // Steel tread and wooden knee rail.
  box(heart,.383,.225,-.329,.584,.095,.061,.006);
  cyl(gold,.385,.201,.18,.027,.658,'x',14);
  cyl(iron,.385,.201,.18,.029,.406,'x',14);
  for(const x of [.115,.65])cyl(bronze,x,.201,.18,.045,.033,'x',14);
  box(oak,.391,.778,.36,.529,.077,.035,.004);
  pull(.391,.778,.382);
  // Eight sliding drawers. One is part-way open, exposing rows of spare spacing stock.
  for(let i=0;i<8;i++){
    const y=.19+i*.0845, z=i===6?.548:i===2?.38:.366;
    box(walnut,center,y,.286,.692,.082,.063);
    box(i%3===0?amber:oak,center,y,z,.685,.079,.039,.005);
    box(i%2?heart:walnut,center,y,z+.02,.626,.057,.006);
    box(i%3===2?amber:oak,center,y,z+.024,.615,.05,.005);
    for(const s of [-1,1])pull(center+s*.193,y,z+.031);
    box(gold,center,y,z+.03,.118,.041,.007);
    box(bronze,center,y,z+.034,.103,.032,.003);
    box(buff,center,y,z+.036,.096,.024,.002);
    for(const s of [-1,1])pin(center+s*.054,y,z+.034);
    if(i===6){
      box(heart,center,y-.023,z-.239,.659,.015,.46,.003);
      for(let j=0;j<=7;j++)box(amber,center+(j-3.5)*.093,y,z-.221,.012,.065,.427);
      for(let j=0;j<7;j++)for(let k=0;k<6;k++){
        const x=center+(j-3)*.093;
        box((j+k)%3?slate:steel,x,y-.004,z-.039-.024*k,.066,.037+.01*cos(j+k),.02);
      }
    }
  }
  box(heart,0,.833,0,1.532,.04,.844,.008);
  box(walnut,0,.858,0,1.616,.031,.918,.009);
  box(amber,0,.887,0,1.644,.051,.945,.011);
  box(oak,0,.921,0,1.632,.023,.937,.007);
  box(hide,.526,.935,.033,.41,.008,.758,.004);
  for(const s of [-1,1]){
    box(gold,.526+s*.194,.939,.033,.002,.001,.729);
    box(gold,.526,.939,.033+s*.365,.39,.001,.002);
  }
  // Braces, including the rear parallel struts of the upper rack.
  for(const x of [-.684,.238]){
    box(iron,x,1.003,-.284,.043,.144,.095,.007);
    rod(iron,[x,.946,-.436],[x,1.488,-.463],.018);
    rod(gold,[x,.975,-.415],[x,1.248,-.338],.012);
    for(const y of [.957,1.483])cyl(gold,x,y,y<1?-.438:-.462,.029,.061,'x',10);
  }
  box(heart,-.221,1.46,-.457,1.1,.05,.053,.008);
  box(walnut,-.221,1.069,-.276,1.122,.04,.094,.007);
  for(const x of [-.695,.24])box(oak,x,.967,-.13,.044,.069,.355,.008,.205);
  function mount(x,y,z,a){
    local=new THREE.Matrix4().makeRotationX(a).setPosition(x,y,z);
  }

  function rack(upper){
    const w=1.081,h=.522,cells=[];
    mount(-.221,upper?1.054:.941,upper?-.252:.26,upper?1.146:.208);
    box(heart,0,.005,-h/2,w,.027,h,.005);
    for(const s of [-1,1]){
      box(oak,s*(w/2-.014),.028,-h/2,.028,.075,h,.005);
      box(amber,0,.031,-h/2+s*(h/2-.015),w,.072,.03,.004);
      for(const z of [-.015,-h+.015]){
        box(gold,s*(w/2-.033),.069,z,.066,.006,.023,.002);
        for(const d of [-1,1])cyl(bronze,s*(w/2-.033)+d*.02,.073,z,.004,.002,'y',7);
      }
    }
    const group=(w-.056)/3, span=h-.06;
    for(let i=0;i<3;i++){
      const cols=upper?5:i===1?3:4;
      const originX=(i-1.5)*group;
      if(i)box(amber,originX,.036,-h/2,.015,.052,span);
      for(let j=0;j<cols;j++){
        const x=originX+group*(j+.5)/cols;
        if(j)box(oak,x-group/cols*.5,.033,-h/2,.008,.037,span);
        const rows=upper?5:([4,6,3,5][(i+j)%4]);
        for(let k=0;k<rows;k++){
          const z=-.03-span*(k+.5)/rows;
          if(k)box(amber,x,.033,z+span/rows*.5,group/cols,.036,.007);
          const id=cells.length+(upper?0:26);
          const load=.48+.42*cos(id*2.35);
          cells.push({x,z,a:group/cols,b:span/rows,load,id});
          if(load>.3){
            const count=load>.66?4:2;
            for(let n=0;n<count;n++){
              const r=sin((n+2)*(id+3));
              box(n%3?slate:steel,x+.017*r,.03,z+.025*cos(n*1.35+id),.012,.013+r*.006,.013,0,0,r*.7,0);
            }
          }
        }
      }
    }
    const sorts=mat(upper?'Upper case metal type':'Lower case metal type',0xf8f7f0,.18,.59,{map:typeSurface(cells,w,h,upper?1:0)});
    put(new THREE.PlaneGeometry(w-.001,h-.001),sorts,0,.025,-h/2,-PI/2);
    for(const x of [-.468,0,.468])box(walnut,x,-.016,-h/2,.037,.023,h,.003);
    local=null;
  }
  rack(true);rack(false);

  // Adjustable copy holder, thumb clamp and movable line guide.
  cyl(iron,.538,.956,-.33,.098,.047,'y',20);
  cyl(gold,.538,.985,-.33,.053,.033,'y',18);
  cyl(iron,.538,1.311,-.33,.017,.682,'y',14);
  for(const y of [1.221,1.494,1.632]){
    cyl(gold,.538,y,-.33,.03,.041,'y',14);
    if(y<1.62)rod(bronze,[.538,y,-.33],[.538,y,y>1.45?-.235:-.14],.014);
  }
  ball(shine,.538,1.66,-.33,.025);
  mount(.535,1.043,-.068,1.198);
  box(walnut,0,0,-.265,.404,.03,.536,.012);
  box(oak,0,.014,-.265,.384,.018,.513,.006);
  box(buff,-.008,.026,-.272,.33,.004,.45,0,0,.025);
  put(new THREE.PlaneGeometry(.327,.453),copy,.004,.031,-.267,-PI/2);
  box(heart,0,.038,-.018,.412,.064,.028,.005);
  box(iron,0,.042,-.503,.146,.027,.057,.008);
  cyl(shine,0,.058,-.48,.013,.153,'x',14);
  for(const x of [-.057,.057])cyl(gold,x,.058,-.507,.01,.01,'y',8);
  box(gold,0,.038,-.215,.401,.01,.009,.002);
  for(const x of [-.202,.202])box(bronze,x,.022,-.215,.017,.055,.04,.005);
  local=null;
  // Composing stick with its sliding knee on the front ledge.
  box(iron,-.208,.94,.365,.548,.012,.108,.003);
  box(steel,-.208,.959,.412,.541,.036,.012,.003);
  box(steel,-.471,.958,.364,.013,.035,.095,.002);
  box(gold,-.119,.953,.361,.027,.032,.103,.004);
  cyl(bronze,-.119,.975,.362,.018,.017,'y',12);
  for(let j=0;j<3;j++)for(let i=0;i<15;i++)
    box(i%4?slate:steel,-.452+.021*i,.954,.337+j*.023,.018,.016,.02);
  for(let j=0;j<24;j++)box(bronze,-.457+j*.022,.9775,.414,.002,.001,j%4?.004:.01);
  // Galley of locked-up lines, with a red proofreading pencil alongside.
  box(iron,.484,.948,.194,.226,.018,.32,.004);
  for(const s of [-1,1])box(steel,.484+.108*s,.96,.194,.011,.024,.32,.002);
  for(let j=0;j<13;j++){
    const l=j%5===4?.125:.179;
    box(slate,.387+l/2,.968,.062+j*.022,l,.022,.018);
    for(let i=0;i<Math.floor(l/.017);i++)box(steel,.395+.017*i,.981,.062+j*.022,.012,.004,.011);
  }
  box(gold,.484,.967,.345,.211,.018,.012,.003);
  for(const s of [-1,1]){
    box(iron,.742,.71,.306*s,.01,.064,.137,.003);
    box(iron,.742,.668,.338*s,.01,.069,.066,.003);
    for(const [y,z] of [[.71,.265],[.656,.339]])cyl(gold,.749,y,s*z,.012,.009,'x',8);
  }
  rod(red,[.697,.948,.318],[.643,.948,.088],.009,8);
  rod(amber,[.643,.948,.088],[.637,.948,.061],.009,8,.001);
  rod(slate,[.637,.948,.061],[.635,.948,.055],.002,6,.0004);
  return finish();
}
