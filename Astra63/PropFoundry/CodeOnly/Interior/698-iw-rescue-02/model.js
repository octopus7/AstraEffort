import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const {PI, sin, cos} = Math;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);

function finish(name,color,roughness=.67,metalness=0){
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
}

function subassembly(name){
  const parts=new Map();
  const group=new THREE.Group();
  group.name=name;
  function add(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.005,rz=0,rx=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    g.rotateX(rx);g.rotateZ(rz);add(m,g,x,y,z);
  }
  function rod(m,a,b,r,n=8){
    const dir=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    add(m,g,mid.x,mid.y,mid.z);
  }
  function build(){
    for(const [m,batch] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(batch),m);
      mesh.name=name+' / '+m.name;
      group.add(mesh);
    }
    return group;
  }
  return {add,box,rod,build};
}

export const view=[.59,.955,1];
const spindle=.294,trestle=.144,width=.276;

function canvasMap(oak=false){
  if(typeof document==='undefined')return null;
  let state=oak?632:56973;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const el=document.createElement('canvas');
  const W=el.width=oak?192:1536,H=el.height=oak?512:496;
  const c=el.getContext('2d');
  const grad=c.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,oak?'#ae6434':'#aa8757');
  grad.addColorStop(.22,oak?'#d18745':'#dbc393');
  grad.addColorStop(.65,oak?'#e19e57':'#f5e0b1');
  grad.addColorStop(1,oak?'#aa6132':'#b2945e');
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  if(oak){
    for(let i=0;i<142;i++){
      const x=W*rand(),y=H*rand();
      c.strokeStyle=rand()<.53?'#75451c40':'#ffe3b338';
      c.lineWidth=rand()*2+.35;
      c.beginPath();c.moveTo(x,y-380);c.quadraticCurveTo(x+rand()*18-9,y,x,y+23+rand()*370);c.stroke();
    }
  }else{
    for(let i=0;i<200;i++){
      const x=rand()*W,y=rand()*H,r=rand()*88+6;
      const blot=c.createRadialGradient(x,y,0,x,y,r);
      blot.addColorStop(0,rand()<.65?'#86613816':'#fff7cf34');blot.addColorStop(1,'#85774700');
      c.fillStyle=blot;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(const a of [0,1]){
      c.save();c.translate(0,a*H);if(a)c.scale(1,-1);
      c.fillStyle='#994533';c.fillRect(0,31,W,11);c.fillRect(0,46,W,3);
      c.fillStyle='#fff6c7';c.fillRect(0,44,W,1);
      c.fillStyle='#dab786';c.fillRect(0,1,W,10);
      for(let x=0;x<W;x+=13){
        c.fillStyle='#816449';c.fillRect(x,8,9,2);
        c.fillStyle='#f8dbb0';c.fillRect(x,7,8,1.4);
      }
      c.restore();
    }
    // Water-stained hems, stitched patches and compressed cloth around the straps.
    for(const u of [.016,.182,.5,.818,.984]){
      const x=W*u,w=u===.5?45:63;
      const shade=c.createLinearGradient(x-w,0,x+w,0);
      shade.addColorStop(0,'#412e2300');shade.addColorStop(.48,'#6946349e');
      shade.addColorStop(1,'#412e2300');
      c.fillStyle=shade;c.fillRect(x-w,0,2*w,H);
    }
    for(const side of [-1,1]){
      c.save();c.translate(W*.5,side>0?0:H);c.scale(1,side);
      for(let k=0;k<21;k++){
        const x=(rand()-.5)*W,L=36+rand()*88;
        const water=c.createLinearGradient(x,0,x,L);
        water.addColorStop(0,'#6a492b47');water.addColorStop(1,'#694b3000');
        c.fillStyle=water;c.beginPath();c.moveTo(x-19,0);
        c.lineTo(x+7,L);c.lineTo(x+18,0);c.fill();
      }
      for(let x=-W*.5;x<W*.5;x+=13){
        c.fillStyle='#85613f';c.fillRect(x,57,9,2.3);
        c.fillStyle='#f5e7c4';c.fillRect(x,56.6,7,1.9);
      }
      c.restore();
    }
    // A faded white first-aid emblem on a field of oxide red.
    c.save();c.translate(W*.34,H*.5);
    c.fillStyle='#a04432';c.beginPath();c.arc(0,0,115,0,2*PI);c.fill();
    c.strokeStyle='#eec88d';c.lineWidth=4;c.beginPath();c.arc(0,0,103,0,2*PI);c.stroke();
    c.fillStyle='#fff1c9';c.fillRect(-24,-75,48,150);c.fillRect(-75,-24,150,48);c.restore();
    for(let i=0;i<36000;i++){
      c.fillStyle=rand()<.51?'#62452d29':'#fff3c637';
      c.fillRect(rand()*W,rand()*H,rand()*3+1,rand()*1.35+.3);
    }
    c.fillStyle='#5a423720';
    for(let x=0;x<W;x+=3)c.fillRect(x,0,1,H);
    c.fillStyle='#fff6d74a';
    for(let y=0;y<H;y+=3)c.fillRect(0,y,W,.85);
  }
  const map=new THREE.CanvasTexture(el);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  return map;
}

function surface(x,z){
  const k=z/width;
  const crease=(sin(x*29+k*2.23)+sin(16*x-3*k)+sin(x*58+k*6)*.51)*.0046;
  const pull=Math.exp(-Math.pow((Math.abs(x)-.541)/.095,2));
  return .181+.061*k*k+(crease+.004*cos(5*x)-.008*pull)*(1-k*k);
}

// Closed flexible strips with separate face, back and edge normals.
function textile(part,mat,lining,x0,x1,z0,z1,n,m,height,thick,printed=false){
  const point=(i,j,b)=>{
    const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*j/m;
    return [x,height(x,z)-b*thick,z];
  };
  function patch(a,b,pos,flip,finish,full=false){
    const xyz=[],uv=[],ind=[];
    for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){
      const p=pos(i,j);
      xyz.push(...p);
      if(full)uv.push((p[0]+.85)/1.7,.5-p[2]/(2*width));
      else uv.push(i/a,j/b);
      if(i<a&&j<b){
        const k=i*(b+1)+j,u=k+b+1;
        if(flip)ind.push(k,u,k+1,k+1,u,u+1);
        else ind.push(k,k+1,u,k+1,u+1,u);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ind);g.computeVertexNormals();part.add(finish,g);
  }
  patch(n,m,(i,j)=>point(i,j,0),false,mat,printed);
  patch(n,m,(i,j)=>point(i,j,1),true,lining);
  patch(n,1,(i,j)=>point(i,0,j),true,lining);
  patch(n,1,(i,j)=>point(i,m,j),false,lining);
  patch(m,1,(i,j)=>point(0,i,j),false,lining);
  patch(m,1,(i,j)=>point(n,i,j),true,lining);
}

function turned(part,mat,side,z,profile,n=16){
  const g=new THREE.LatheGeometry(profile.map(([x,r])=>new THREE.Vector2(r,x)),n);
  g.rotateZ(-side*PI/2);
  part.add(mat,g,0,.22,z);
}

export function setState(root,active){
  const body=root.getObjectByName('Litter chassis');
  body.getObjectByName('Foot end hinge').rotation.z=active?PI:0;
  body.getObjectByName('Head trestle').rotation.z=active?PI/2:0;
  body.getObjectByName('Foot trestle').rotation.z=active?-PI/2:0;
  body.position.y=active?-(trestle-.038):0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Folding canvas rescue stretcher';
  const body=new THREE.Group();
  body.name='Litter chassis';root.add(body);
  const oak=finish('Turned ash carrying poles',0xd18b4d,.56);
  const cloth=finish('Sailcloth with first aid stencil',0xf1deb5,.91);
  if(typeof document!=='undefined'){
    oak.map=canvasMap(true);oak.color.set(0xcbbcb7);
    cloth.map=canvasMap();cloth.color.set(0xc3c5c9);
  }
  const underside=finish('Waxed canvas lining',0xb49262,.93);
  const border=finish('Reinforced linen webbing',0xd2ae75,.81);
  const cushion=finish('Cream sailcloth bolster',0xd8bd92,.86);
  const thread=finish('Flax thread',0xf5dea9,.79);
  const leather=finish('Russet bridle leather',0x88432d,.57);
  const strap=finish('Oxblood leather bindings',0x743525,.61);
  const edge=finish('Leather cut edge',0xbc7148,.59);
  const iron=finish('Deep green folding ironwork',0x254949,.45,.43);
  const green=finish('Worn teal edges',0x437365,.47,.42);
  const steel=finish('Blue grey steel pivot',0x607376,.36,.52);
  const brass=finish('Polished brass buckles',0xe8ad56,.32,.64);
  const pin=finish('Aged brass tacks',0xc48846,.4,.53);
  const rubber=finish('Dark vulcanized foot pads',0x383737,.85);
  const end=finish('Oiled ash end grain',0x9c542e,.72);

  for(const s of [-1,1]){
    const head=s<0;
    const name=head?'Head':'Foot';
    const leaf=new THREE.Group();
    leaf.name=name+' end hinge';leaf.position.y=spindle;body.add(leaf);
    const part=subassembly(name+' stretcher leaf');
    const {box,rod,add}=part;
    const pivot=new THREE.Group();
    pivot.name=name+' trestle';
    pivot.position.set(s*.738,trestle-spindle,0);leaf.add(pivot);
    const stand=subassembly(name+' folding stand');
    stand.rod(iron,[0,-.12,-.285],[0,-.12,.285],.014,10);
    stand.rod(green,[0,-.014,-.286],[0,-.014,.286],.012,10);

    // Continuous hem, slight sag across the poles, separate wear patches.
    const l=head?-.85:.002,r=head?-.002:.85;
    textile(part,cloth,underside,l,r,-width,width,24,16,surface,.0065,true);
    const bound=(x,z)=>surface(x,z)+.003;
    textile(part,border,underside,head?-.85:.818,head?-.818:.85,-width,width,1,16,bound,.009);
    textile(part,border,underside,head?-.026:.001,head?-.001:.026,-width,width,1,16,bound,.008);
    for(const side of [-1,1]){
      for(let j=0;j<13;j++){
        const z=side*(.013+j*.019);
        const x=.018*s;
        rod(thread,[x,bound(x,z),z],[x,bound(x,z+.009),z+.009],.0013,5);
      }
    }
    for(const d of [-1,1]){
      const z=.293*d,a=[s*.738,trestle,d*.311];
      // The end grain, handstop, ferrule and tapered grip are all distinct turns.
      turned(part,oak,s,z,[[.025,.031],[.853,.031],[.886,.033],[.941,.031],[.952,.025],[.979,.0215],[1.087,.021],[1.104,.023],[1.108,.026],[1.12,.026],[1.127,.02]],18);
      rod(end,[s*1.126,.22,z],[s*1.129,.22,z],.02,18);
      for(const x of [.973,1.093]){
        turned(part,end,s,z,[[x-.002,.021],[x,.023],[x+.002,.022]],16);
      }
      turned(part,iron,s,z,[[.861,.031],[.865,.038],[.921,.038],[.927,.031]]);
      for(const x of [.868,.915])turned(part,brass,s,z,[[x-.004,.037],[x-.002,.039],[x+.003,.039],[x+.004,.038]]);
      rod(pin,[s*.89,.22,d*.325],[s*.89,.22,d*.339],.009,8);
      // Three sewn retaining collars and rivets per rail.
      for(const x of [.158,.346,.824]){
        turned(part,x===.346?border:leather,s,z,[[x-.023,.03],[x-.022,.035],[x+.022,.035],[x+.023,.03]],12);
        box(x===.346?border:leather,s*x,.245,d*.265,.043,.009,.045,.003,0,-d*.35);
        rod(brass,[s*x,.22,d*.324],[s*x,.22,d*.333],.008,8);
      }
      rod(border,[l,.242,d*.274],[r,.242,d*.274],.0055,8);
      // Wide plate and offset ears allow the two leaves to fold face to face.
      box(iron,s*.069,.221,z,.123,.079,.078,.009);
      box(steel,s*.069,.221,d*.333,.093,.043,.014,.003);
      box(green,s*.115,.221,z,.021,.088,.082,.005);
      const ear=new THREE.Shape([[.012,.195],[.096,.195],[.096,.252],[.067,.259],[.019,.314],[-.017,.314],[-.028,.294],[-.022,.276],[.012,.248]].map(([x,y])=>new THREE.Vector2(s*x,y)));
      const plate=new THREE.ExtrudeGeometry(ear,{depth:.013,bevelSize:.002,bevelThickness:.002,bevelSegments:1});
      add(green,plate,0,0,d*(head?.355:.337)-.0065);
      for(const x of [.034,.081])rod(pin,[s*x,.221,d*.322],[s*x,.221,d*(head?.37:.353)],.009,6);
      if(head){
        rod(iron,[0,spindle,d*.292],[0,spindle,d*.364],.028,16);
        rod(brass,[0,spindle,d*.361],[0,spindle,d*.372],.0215,14);
        rod(steel,[0,spindle,d*.369],[0,spindle,d*.381],.0115,6);
      }
      // Pivoting wrought trestle with a stretcher bar and a pair of shoes.
      turned(part,iron,s,z,[[.69,.031],[.695,.0355],[.781,.0355],[.787,.031]],14);
      box(green,s*.738,.183,z,.077,.087,.068,.006);
      rod(iron,[a[0],a[1],d*.264],[a[0],a[1],d*.328],.03,14);
      rod(brass,[a[0],a[1],d*.325],[a[0],a[1],d*.339],.015,8);
      stand.box(iron,0,-.059,z,.043,.128,.036,.006);
      stand.rod(steel,[0,-.019,d*.283],[0,-.117,d*.165],.011,8);
      stand.box(green,0,-.115,z,.071,.03,.055,.006);
      stand.box(rubber,0,-.132,z,.076,.024,.063,.005);
      stand.rod(pin,[0,-.095,d*.304],[0,-.095,d*.315],.008,6);
    }
    pivot.add(stand.build());

    // Leather patient straps, doubled tongues and buckles with working pin detail.
    const x=s*.541;
    const yBand=(p,z)=>surface(p,z)+.014;
    textile(part,leather,strap,x-.026,x+.026,-width,width,2,20,yBand,.008);
    for(const d of [-1,1]){
      turned(part,strap,s,d*.293,[[.514,.031],[.515,.036],[.567,.036],[.568,.031]],14);
      rod(brass,[x,.22,.323*d],[x,.22,.336*d],.01,8);
      const h=(p,z)=>surface(p,z)+.0147;
      textile(part,edge,edge,x+.02*d-.0013,x+.02*d+.0013,-width,width,1,15,h,.002);
    }
    const zB=.044;
    const yB=surface(x,zB)+.032;
    for(const d of [-1,1]){
      box(brass,x+d*.031,yB,zB,.008,.01,.071,.003);
      box(brass,x,yB,zB+d*.033,.069,.01,.008,.003);
    }
    textile(part,strap,leather,x-.022,x+.022,zB-.034,.176,2,8,(p,z)=>surface(p,z)+.024,.007);
    for(let j=0;j<3;j++){
      const z=.094+j*.031,y=surface(x,z)+.024;
      rod(rubber,[x,y-.001,z],[x,y+.002,z],.0048,8);
    }
    rod(brass,[x,yB+.002,zB-.033],[x,yB-.006,zB+.008],.0042,7);
    box(pin,x,surface(x,.133)+.027,.133,.056,.008,.011,.003,0,-.194);

    if(head){
      // Rolled canvas head bolster, held by two leather ties.
      const px=-.732,py=.244;
      const g=new THREE.CylinderGeometry(.061,.061,.402,20);
      add(cushion,g.rotateX(PI/2),px,py,0);
      for(const d of [-1,1]){
        rod(border,[px,py,d*.199],[px,py,d*.205],.058,22);
        const spiral=[];
        for(let j=0;j<=34;j++){
          const a=j*.408,r=.005+.00142*j;
          spiral.push(V(px+cos(a)*r,py+sin(a)*r,d*.206));
        }
        add(thread,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral),42,.0026,5,false));
        const z=d*.129;
        rod(leather,[px,py,z-.015],[px,py,z+.015],.065,20);
        box(strap,px,.234,z,.143,.012,.028,.004);
        box(brass,px,.308,z,.038,.009,.034,.004);
        box(leather,px,.31,z,.021,.008,.019,.002);
      }
    }
    const fixed=part.build();fixed.position.y=-spindle;leaf.add(fixed);
  }
  setState(root,false);
  return root;
}
