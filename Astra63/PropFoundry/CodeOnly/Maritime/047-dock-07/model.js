import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Two-storey brick transit shed. The sling jib, doors and rain pipes face the quay.
export const view = [.69,.425,1];
export function createProp() {
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI, both = [-1,1];
  const group = new THREE.Group(), parts = new Map();
  let frame = new THREE.Matrix4();
  const paint = (name, color, roughness=.78, metalness=0, map=null) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness, map, vertexColors:true});
  function put(m,g,p,q,shade=1) {
    if(g.index) g = g.toNonIndexed();
    if(q) g.applyQuaternion(q.isQuaternion ? q : new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p).applyMatrix4(frame);
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n*3).fill(shade);
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,q=null,s=1) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,q,s);
  }
  function rod(m,a,b,r,n=10,r2=r,s=1) {
    const u=V(...a), v=V(...b), t=v.clone().sub(u);
    put(m,new THREE.CylinderGeometry(r2,r,t.length(),n),u.lerp(v,.5).toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t.normalize()),s);
  }
  function beam(m,a,b,w,d,bevel=0,s=1) {
    const u=V(...a), v=V(...b), t=v.clone().sub(u);
    box(m,u.lerp(v,.5).toArray(),t.length(),w,d,bevel,
        new THREE.Quaternion().setFromUnitVectors(V(1,0,0),t.normalize()),s);
  }
  function ring(m,p,r,t,q=null,n=20,k=6) {
    put(m,new THREE.TorusGeometry(r,t,k,n),p,q);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    return group;
  }
  group.name='Dockside transit warehouse';
  let seed=47007;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  // Stretcher bond, slightly irregular fired faces and lime joints.
  function bond() {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#b18b77';ctx.fillRect(0,0,1024,1024);
    for(let y=0;y<24;y++) for(let x=-1;x<12;x++) {
      const a=(x+(y%2)*.5)*1024/12, b=y*1024/24;
      const v=rand()*19-9;
      ctx.fillStyle='rgb('+(166+v)+','+(78+v*.7+rand()*7)+','+(54+rand()*8+v*.58)+')';
      ctx.fillRect(a+1.4,b+1.45,82.9,40.3);
      ctx.fillStyle='#542c2650';ctx.fillRect(a+1,b+39,83,3);
      ctx.fillStyle='#f6c49755';ctx.fillRect(a+2,b+1.3,82,2.2);
      for(let j=0;j<24;j++) {
        ctx.fillStyle=rand()>.45?'#74372a18':'#ffccaa16';
        ctx.fillRect(a+rand()*70,b+3+rand()*34,3+rand()*10,1.2+rand()*3);
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(1/3.84,1/3.84);
    tex.anisotropy=4;
    return tex;
  }
  const pattern=bond();
  const brick=paint('Salt-weathered red brick',pattern?0xffffff:0xa7543c,.93,0,pattern);
  const terra=paint('Fired clay arch bricks',0xbf6347);
  const stone=paint('Honed limestone',0xe9c995);
  const base=paint('Quarried granite',0x887e71);
  const steel=paint('Blackened wrought iron',0x374043,.52,.5);
  const roof=paint('Folded slate blue zinc',0x425667,.65,.22);
  const edge=paint('Patinated zinc capping',0x71828a,.49,.38);
  const trim=paint('Bottle green enamel',0x1c5251,.53,.11);
  const doors=paint('Painted pine shutters',0x347676,.72);
  const copper=paint('Verdigris on copper',0x4e8a7f,.58,.26);
  const oak=paint('Waxed oak loading beams',0x995331);
  const ochre=paint('Honey oak slats',0xc28245);
  const gold=paint('Worn brass',0xd49d51,.39,.65);
  const inset=paint('Shadow in recesses',0x252f32,.91);
  const glass=paint('Dusty blue window glass',0x638b9a,.29,.28);
  const flash=paint('Sky reflected in glass',0xa6c7c7,.36,.15);
  const w=9.6, d=11.64, top=6.68, crest=9.34;
  function masonry(g,p,s=1){
    const uv=g.attributes.uv,n=g.attributes.normal,pos=g.attributes.position;
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,Math.abs(n.getX(i))>.7?pos.getZ(i):pos.getX(i),pos.getY(i)+p[1]);
    put(brick,g,p,null,s);
  }
  function relief(m,pts,depth,z,s=1) {
    const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:4});
    put(m,g,[0,0,z],null,s);
  }
  masonry(new THREE.BoxGeometry(w,top,d),[0,top*.5,0]);
  const gable=new THREE.Shape();
  gable.moveTo(-w/2,top-.005); gable.lineTo(w/2,top-.005); gable.lineTo(0,crest);
  masonry(new THREE.ExtrudeGeometry(gable,{depth:d,bevelEnabled:false}),[0,0,-d/2]);
  function arch(cx,y,wd,rise,thickness,z,wedgeCount=7) {
    const point=(i,off)=>[cx+wd*(i-.5),y+4*i*(1-i)*rise+off];
    for(let j=0;j<wedgeCount;j++) {
      const a=j/wedgeCount+.002, b=(j+1)/wedgeCount-.002;
      const mid=j===Math.floor(wedgeCount/2);
      const bump=mid?.065:0;
      relief(mid?stone:terra,[point(a,-bump),point(b,-bump),point(b,thickness+bump),point(a,thickness+bump)],.135+bump,z,.85+rand()*.25);
    }
  }
  function panes(cx,y,wd,h,z,nx=3,ny=3) {
    box(trim,[cx,y+h/2,z],wd,h,.11);
    const cw=(wd-.11)/nx, ch=(h-.11)/ny;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++) {
      const x=cx+(i+.5-nx/2)*cw;
      const cy=y+.055+(j+.5)*ch;
      box(glass,[x,cy,z+.057],cw-.041,ch-.044,.017,0,null,.63+j*.19+rand()*.19);
      if(j===ny-1)box(flash,[x,cy+ch*.28,z+.068],cw-.084,ch*.16,.008);
    }
    box(trim,[cx,y+h*.64,z+.074],wd,.065,.05);
  }
  function windowBay(x,y,wd,h){
    box(inset,[x,y+h/2,.028],wd+.17,h+.12,.068);
    panes(x,y,wd,h,.106);
    box(stone,[x,y-.08,.145],wd+.41,.145,.355,.021);
    box(terra,[x,y-.2,.074],wd+.24,.097,.19);
    for(const a of both)box(stone,[x+a*wd*.5,y-.26,.12],.17,.16,.24);
    const yc=y+h;
    relief(trim,[[x-wd/2,yc-.015],[x+wd/2,yc-.015],[x+wd*.31,yc+.113],[x,yc+.17],[x-wd*.31,yc+.113]],.116,.044);
    arch(x,yc-.046,wd+.4,.193,.228,.063);
    for(const a of both)box(stone,[x+a*(wd/2+.11),yc-.069,.115],.23,.12,.23);
  }
  function loading(x,y,wd,h,upper) {
    const n=upper?12:16;
    box(inset,[x,y+h/2,.06],wd+.24,h+.11,.126);
    for(let i=0;i<n;i++)box(upper?ochre:doors,[x+((i+.5)/n-.5)*wd,y+h/2,.14],wd/n-.014,h,.111,0,null,.78+rand()*.33);
    for (const side of both) {
      const c=x+side*wd*.25,half=wd*.25-.063;
      for(const a of both) {
        box(upper?oak:trim,[c+a*half,y+h/2,.216],.119,h,.089);
        box(upper?oak:trim,[c,y+h/2+a*(h/2-.133),.213],wd*.5-.08,.185,.09);
      }
      beam(upper?oak:trim,[c-side*half,y+.224,.216],[c+side*half,y+h-.226,.216],.155,.077);
      if(!upper) {
        box(trim,[c,y+h*.642,.244],wd*.5-.095,.113,.063);
        panes(c,y+h*.68,wd/2-.28,h*.219,.226,4,1);
      }
      for(const off of [.17,.74]) {
        const bx=x+side*(wd/2-.17);
        box(steel,[bx,y+h*off,.268],.49,.094,.054);
        rod(gold,[bx,y+h*off,.285],[bx,y+h*off,.314],.039,8);
      }
      box(steel,[x+.162*side,y+.46*h,.271],.124,.274,.045);
      ring(gold,[x+.162*side,y+.45*h,.318],.079,.02,[.24,0,0],10,5);
      box(stone,[x+side*(wd/2+.17),y+h/2,.142],.214,h+.055,.282,.019);
      box(base,[x+side*(wd/2+.17),y+.18,.162],.308,.415,.354,.02);
    }
    box(stone,[x,y-.055,.154],wd+.59,.145,.42,.022);
    box(steel,[x,y+h+.087,.272],wd+.88,.105,.158);
    for(const side of both) for(const off of [.19,.81]) {
      const px=x+side*wd*.5*off;
      box(steel,[px,y+h-.026,.293],.08,.307,.068);
      rod(gold,[px,y+h+.085,.321],[px,y+h+.085,.388],.073,10);
    }
  }
  for(let f=0;f<4;f++) {
    const front=f===0, end=f%2===0, span=end?w:d, count=end?3:4;
    frame.makeRotationY(f*PI/2).multiply(new THREE.Matrix4().makeTranslation(0,0,(end?d:w)/2));
    // Granite footing, brick buttresses, sill and corbel courses wrap the whole shed.
    for(let i=0;i<12;i++)box(base,[-span*.5+(i+.5)*span/12,.286,.064],span/12-.012,.57,.168,0,null,.76+rand()*.32);
    box(stone,[0,.629,.084],span,.137,.203);
    box(terra,[0,3.424,.058],span,.298,.133,0,null,.75);
    box(stone,[0,3.55,.097],span,.103,.217);
    for(let i=0;i<=count;i++) {
      const x=span*(i/count-.5);
      const corner=i===0||i===count;
      const px=corner?x-Math.sign(x)*.127:x;
      if(!end||corner) {
        masonry(new THREE.BoxGeometry(corner?.54:.416,6.26,.32),[px,3.29,.062],.94);
        box(base,[px,.38,.103],corner?.61:.55,.76,.344,.023);
        box(stone,[px,.798,.106],corner?.65:.592,.144,.384);
        box(stone,[px,3.535,.106],.618,.155,.383);
        box(terra,[px,6.36,.086],.608,.339,.35);
        box(stone,[px,6.564,.11],.669,.123,.39);
        for(const y of [3.166,5.89]) {
          box(steel,[px,y,.251],.212,.212,.054,0,[0,0,.785]);
          rod(gold,[px,y,.269],[px,y,.31],.05,6);
        }
      }
    }
    if(end) {
      for(const a of both)for(const y of [1.02,4.047])windowBay(3.23*a,y,1.55,1.937);
      loading(0,.084,3.64,2.92,false);
      if(front) loading(0,3.966,2.56,2.37,true);
      else windowBay(0,4.01,2.42,1.98);
      const cy=7.936;
      rod(inset,[0,cy,.03],[0,cy,.15],.702,28);
      ring(stone,[0,cy,.125],.684,.105,null,32,7);
      ring(trim,[0,cy,.169],.558,.047,null,24);
      for(let i=-3;i<=3;i++)box(copper,[0,cy+i*.127,.19],2*Math.sqrt(.285-(i*.127)**2),.068,.118,0,[.39,0,0]);
      for(const a of both) {
        beam(stone,[a*4.72,6.504,.053],[a*.31,8.94,.053],.119,.166);
        beam(trim,[a*5.136,6.488,.174],[0,9.365,.174],.238,.388);
      }
      if(front) {
        // Copper lean-to over the loading apron with timber brackets.
        for(const a of both){
          const px=a*1.988;
          beam(oak,[px,3.676,.174],[px,3.391,1.262],.128,.148);
          beam(oak,[px,2.847,.232],[px,3.442,1.084],.137,.119);
        }
        box(copper,[0,3.616,.773],4.8,.112,1.417,.025,[.252,0,0]);
        for(let i=-4;i<=4;i++)box(trim,[i*.567,3.674,.789],.031,.04,1.426,0,[.252,0,0]);
        box(trim,[0,3.417,1.469],4.812,.135,.113,.024);
        // Through-beam hoist. Pulley cheeks straddle the line at the outer end.
        box(oak,[0,6.991,1.033],.295,.294,2.48,.032);
        for(const a of both) {
          beam(oak,[a*.96,6.442,.147],[a*.079,6.988,1.817],.145,.157);
          box(steel,[a*.167,6.834,2.073],.062,.475,.232,.025);
        }
        for(const zz of [.39,1.729,2.21])box(steel,[0,6.994,zz],.341,.341,.105);
        rod(gold,[-.235,6.709,2.073],[.235,6.709,2.073],.084,10);
        rod(steel,[-.105,6.709,2.073],[.105,6.709,2.073],.186,16);
        rod(oak,[0,6.74,2.22],[0,4.965,2.22],.028);
        rod(gold,[0,5.096,2.22],[0,4.894,2.22],.076,8,.052);
        const hook = new THREE.CatmullRomCurve3([[0,4.963,2.22],[0,4.81,2.22],[-.136,4.673,2.22],[-.064,4.539,2.22],[.099,4.537,2.22],[.162,4.678,2.22]].map(a=>V(...a)));
        put(steel,new THREE.TubeGeometry(hook,16,.044,7,false),[0,0,0]);
      }
    } else {
      for (let i=0;i<4;i++){
        const x=(i-1.5)*d/4;
        windowBay(x,4.029,1.792,1.91);
        if((f===1&&i===1)||(f===3&&i===3))loading(x,.092,1.725,2.82,true);
        else windowBay(x,.998,1.79,1.963);
      }
      box(steel,[0,6.546,.318],d+.636,.279,.356,.038);
      rod(copper,[-d/2-.329,6.604,.458],[d/2+.329,6.604,.458],.118,10);
      for(const a of both) {
        const x=a*(d/2-.597);
        rod(copper,[x,.461,.279],[x,6.191,.279],.081);
        rod(copper,[x,6.166,.276],[x,6.59,.458],.083);
        rod(steel,[x,.126,.469],[x,.498,.268],.103);
        for(const y of [.52,1.98,3.55,5.26,6.14]) {
          box(steel,[x,y,.15],.206,.092,.284);
          rod(gold,[x,y-.039,.279],[x,y+.039,.279],.107,10);
        }
      }
    }
  }
  frame.identity();
  // Standing seam roof with a glazed continuous ridge lantern.
  const pitch=.504;
  for (const a of both){
    const rot=[0,0,-a*pitch];
    box(roof,[a*2.55,8.021,0],5.869,.177,d+.757,.033,rot);
    for(let i=-9;i<=9;i++)box(edge,[a*2.592,8.113,i*.674],5.871,.065,.052,0,rot,.73);
    for(const b of both)box(edge,[a*2.561,8.036,b*(d/2+.38)],5.887,.213,.098,0,rot);
    box(trim,[a*1.049,9.255,0],.164,.964,8.243);
    for(let i=0;i<12;i++) {
      const z=(i-5.5)*.665;
      box(glass,[a*1.136,9.303,z],.038,.611,.597,0,null,.76+rand()*.313);
      box(flash,[a*1.159,9.491,z],.026,.068,.585);
    }
    box(copper,[a*1.105,8.925,0],.258,.13,8.337,.016);
    box(roof,[a*.63,9.934,0],1.391,.152,8.667,.024,[0,0,-a*.383]);
    for(let i=-5;i<=5;i++)box(edge,[a*.65,10.014,i*.834],1.378,.044,.051,0,[0,0,-a*.383]);
    box(edge,[a*1.258,9.682,0],.175,.142,8.693,.024);
  }
  for (const a of both) {
    box(trim,[0,9.27,4.12*a],2.18,.902,.175);
    for(let i=-3;i<=3;i++)box(doors,[i*.266,9.432,4.203*a],.242,1.327-Math.abs(i)*.197,.085);
    for(const b of both)beam(stone,[0,10.104,4.296*a],[b*1.263,9.593,4.296*a],.112,.143);
  }
  rod(edge,[0,10.178,-4.371],[0,10.178,4.371],.119,10);
  return finish();
}
