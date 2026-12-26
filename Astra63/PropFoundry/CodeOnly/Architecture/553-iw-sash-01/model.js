import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 1.6 x 1.6 m rough opening. Pivot on the centre line of the sill, wall centre Z=0.
// Insert into a .35 m factory wall with +Z facing the street. Allow .71 m outside for ventilation.
export const view=[.65,.32,1];
const V=(...p)=>new THREE.Vector3(...p);
const armAnchor=s=>V(s*.462,.998,.149);
const rodAnchor=s=>V(s*.462,-.729,-.033);
const axis=V(0,1,0);

export function setState(root,active){
  const sash=root.getObjectByName('Top hung ventilator');
  sash.rotation.x=active?0:-Math.PI*.225;
  for(const s of [-1,1]){
    const a=armAnchor(s),b=rodAnchor(s).applyQuaternion(sash.quaternion).add(sash.position);
    const outer=root.getObjectByName('Stay socket '+s),rod=root.getObjectByName('Sliding arm '+s);
    outer.position.copy(a);rod.position.copy(b);
    outer.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize());
    rod.quaternion.setFromUnitVectors(axis,a.clone().sub(b).normalize());
  }
  root.userData.open=!active;
}

// One atlas of hand-limed rolled glass. The reflected light bands continue across the mullions.
function glazing(){
  const mat=new THREE.MeshStandardMaterial({name:'Sea blue rolled glass',color:0x618891,roughness:.31,metalness:.21,
    transparent:true,opacity:.855,depthWrite:false,side:THREE.DoubleSide});
  if(typeof document==='undefined')return mat;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  let state=32791;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const X=i*256,Y=j*256;
    ctx.save();ctx.translate(X,Y);ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
    const grad=ctx.createLinearGradient(0,-6,45,265);
    const hue=190+Math.floor(rand()*14),value=rand()*8-j*2;
    grad.addColorStop(0,'hsl('+hue+',25%,'+(39+value)+'%)');
    grad.addColorStop(.32,'hsl('+hue+',25%,'+(53+value)+'%)');
    grad.addColorStop(.84,'hsl('+hue+',28%,'+(42+value)+'%)');
    grad.addColorStop(1,'hsl('+(hue-9)+',18%,'+(34+value)+'%)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
    const offset=-X-.43*Y+rand()*17;
    for(const [p,w,a] of [[210,106,.145],[328,17,.12],[804,28,.16],[850,105,.125],[1230,52,.15]]){
      ctx.fillStyle='rgba(205,237,237,'+a+')';
      const u=p+offset;
      ctx.beginPath();ctx.moveTo(u,0);ctx.lineTo(u+w,0);ctx.lineTo(u+w-110,256);ctx.lineTo(u-110,256);ctx.fill();
    }
    // Fine irregular vertical ripples and the dust trapped along putty lines.
    for(let k=0;k<106;k++){
      const x=rand()*256,y=rand()*256;
      ctx.fillStyle=rand()<.52?'rgba(224,237,232,.058)':'rgba(29,55,55,.044)';
      ctx.fillRect(x,y,.4+rand()*2,5+rand()*87);
    }
    for(let k=0;k<920;k++){
      const x=rand()*256,y=(rand()**3)*42;
      ctx.fillStyle=rand()<.5?'rgba(61,47,25,.21)':'rgba(234,219,173,.16)';
      ctx.fillRect(x,rand()<.38?y:255-y,rand()*3+.5,rand()*1.65+.3);
    }
    ctx.lineWidth=2;
    for(let k=8;k>0;k--){
      ctx.strokeStyle='rgba(26,35,30,'+(.009*(9-k))+')';
      ctx.strokeRect(k,k,256-2*k,256-2*k);
    }
    ctx.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Factory glass daylight atlas';texture.colorSpace=THREE.SRGBColorSpace;
  mat.map=texture;mat.color.setHex(0xffffff);
  return mat;
}

export function createProp(){
  const root=new THREE.Group();root.name='Projecting factory casement';
  function sub(parent,name){
    const g=new THREE.Group();g.name=name;parent.add(g);return g;
  }
  const fixed=sub(root,'Rebated steel frame'),sash=sub(root,'Top hung ventilator');
  sash.position.set(0,1.245,.173);
  function paint(name,color,roughness=.53,metalness=.31){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const teal=paint('Factory teal enamel',0x255052),edge=paint('Scuffed blue green rails',0x38736e,.49),
    shade=paint('Rebate shadow',0x18373a),black=paint('Blackened hinge iron',0x293638,.51,.56),
    putty=paint('Grey green glazing putty',0x84937f,.72,.05),lime=paint('Faded sill paint',0x527f73),
    bronze=paint('Oil darkened bronze',0x946037,.49,.65),gold=paint('Brushed brass',0xe2a753,.37,.68),
    steel=paint('Exposed steel',0x9cafa8,.44,.67),rust=paint('Oxide scars',0x97553a,.84,.12),
    grip=paint('Varnished oak pull',0xa35c2e,.5,.06),glass=glazing();
  const all=new Map();
  function add(parent,m,g,p=[0,0,0],rot=null){
    if(rot instanceof THREE.Quaternion)g.applyQuaternion(rot);
    else if(rot)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(!all.has(parent))all.set(parent,new Map());
    const batches=all.get(parent);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const bar=(p,m,c,d,r=0,e=null)=>add(p,m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),c,e);
  function rod(p,m,a,b,r,R=r,n=12){
    const delta=V(...b).sub(V(...a));
    add(p,m,new THREE.CylinderGeometry(R,r,delta.length(),n),delta.clone().multiplyScalar(.5).add(V(...a)).toArray(),
      new THREE.Quaternion().setFromUnitVectors(axis,delta.normalize()));
  }
  function tubing(p,m,points,r,n=15){
    add(p,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>V(...v))),n,r,8,false));
  }
  function rim(p,m,y,z,w,h,b,d,bevel){
    for(const s of [-1,1]){
      bar(p,m,[s*(w-b)/2,y,z],[b,h-2*b,d],bevel);
      bar(p,m,[0,y+s*(h-b)/2,z],[w,b,d],bevel);
    }
  }
  function bolt(p,x,y,z,s,r=.013,m=bronze){
    rod(p,black,[x,y,z],[x,y,z+s*.004],r*1.26,r*1.27,12);
    rod(p,m,[x,y,z+s*.003],[x,y,z+s*.012],r,r*.90,6);
  }
  function lite(p,x,y,z,w,h,i,j){
    const sheet=new THREE.PlaneGeometry(w,h);
    const uv=sheet.getAttribute('uv');
    for(let k=0;k<uv.count;k++)uv.setXY(k,(i+.01+uv.getX(k)*.98)/4,(j+.01+uv.getY(k)*.98)/4);
    add(p,glass,sheet,[x,y,z]);
    // The two beads retain the pane against the stationary T-section.
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        bar(p,s===1?putty:edge,[x+t*(w/2-.004),y,z+s*.004],[.013,h,.013],0,[0,.42*s*t,0]);
        bar(p,s===1?putty:edge,[x,y+t*(h/2-.004),z+s*.004],[w,.013,.013],0,[-.42*s*t,0,0]);
      }
    }
  }
  // Fixed twelve lights: four over four, with two full-height T-section jambs.
  rim(fixed,shade,.8,-.016,1.6,1.6,.063,.235,.006);
  rim(fixed,teal,.8,.084,1.598,1.598,.077,.067,.008);
  rim(fixed,edge,.8,.116,1.582,1.582,.016,.017,.005);
  rim(fixed,teal,.8,-.134,1.598,1.598,.078,.026,.007);
  rim(fixed,edge,.8,-.146,1.574,1.574,.014,.013,.004);
  rim(fixed,shade,.802,.033,.861,.86,.041,.087,.005);
  rim(fixed,edge,.802,.074,.861,.86,.012,.013,.003);
  for(const s of [-1,1]){
    for(const x of [-.408,0,.408]){
      const cy=.8+s*.568;
      bar(fixed,teal,[x,cy,.014],[.035,.332,.121],.004);
      bar(fixed,edge,[x,cy,.078],[.041,.332,.013],.004);
    }
    for(const y of [.393,.802,1.21]){
      bar(fixed,teal,[s*.576,y,.012],[.319,.038,.116],.005);
      bar(fixed,edge,[s*.576,y,.074],[.319,.046,.014],.004);
    }
    for(const x of [-.409,.409])bar(fixed,teal,[x,.802,-.021],[.041,.85,.069],.005);
    bar(fixed,teal,[0,.802+s*.408,-.021],[.79,.041,.069],.005);
    for(const x of [-.552,0,.552])for(const k of [-1,1]){
      bolt(fixed,x,.8+s*.752,k>0?.117:-.147,k,.012,k>0?bronze:steel);
    }
    for(const y of [.172,.796,1.416])for(const k of [-1,1]){
      bolt(fixed,s*.754,y,k>0?.117:-.147,k,.012,k>0?bronze:steel);
    }
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const a=i-1.5,b=j-1.5;
    if(Math.abs(a)<1&&Math.abs(b)<1)continue;
    const x=Math.sign(a)*(Math.abs(a)>1?.576:.204);
    const y=[.219,.598,1.006,1.38][j];
    lite(fixed,x,y,.025,Math.abs(a)>1?.307:.375,Math.abs(b)>1?.318:.376,i,j);
  }
  // Low shed above the head and a returned sill with a drip kerf.
  bar(fixed,teal,[0,1.575,.138],[1.6,.038,.124],.006,[.083,0,0]);
  bar(fixed,lime,[0,1.557,.197],[1.6,.032,.012],.004);
  bar(fixed,edge,[0,.038,.147],[1.6,.041,.153],.006,[.14,0,0]);
  bar(fixed,teal,[0,.021,.222],[1.6,.04,.018],.005);
  bar(fixed,shade,[0,.011,.192],[1.56,.012,.016],.003);
  for(let j=0;j<18;j++){
    const x=.746*Math.sin(j*2.644+.627);
    bar(fixed,j%4===1?rust:lime,[x,.028+.005*Math.cos(j*3),.2313],[.013+.029*(.5+.5*Math.cos(2*j)),.0028,.001],0,[0,0,.031*Math.sin(j)]);
  }
  // Four lights in the outward-opening ventilator.
  rim(sash,teal,-.44,-.04,.854,.82,.05,.071,.007);
  rim(sash,edge,-.44,-.001,.854,.82,.019,.015,.004);
  rim(sash,shade,-.44,-.076,.841,.804,.022,.011,.003);
  bar(sash,teal,[0,-.44,-.043],[.032,.738,.058],.004);
  bar(sash,teal,[0,-.44,-.043],[.774,.032,.058],.004);
  bar(sash,edge,[0,-.44,-.01],[.039,.731,.014],.004);
  bar(sash,edge,[0,-.44,-.009],[.761,.039,.016],.004);
  for(const s of [-1,1])for(const t of [-1,1]){
    lite(sash,s*.197,-.44+t*.188,-.041,.366,.352,(s+3)/2,(t+3)/2);
    bolt(sash,s*.396,-.44+t*.381,-.004,1,.01,gold);
    bolt(sash,s*.396,-.44+t*.381,-.075,-1,.01,steel);
  }
  bar(sash,teal,[0,-.842,-.008],[.871,.024,.091],.006,[.09,0,0]);
  bar(sash,lime,[0,-.851,.033],[.869,.021,.014],.004);
  // Hinges are concentric with the top rail pivot. Separate knuckles and pin ends.
  for(const s of [-1,1]){
    const x=s*.302;
    bar(fixed,black,[x,1.225,.109],[.169,.051,.066],.009);
    for(const k of [-1,1]){
      const xx=x+k*.061;
      bar(fixed,bronze,[xx,1.229,.144],[.044,.052,.055],.007);
      rod(fixed,bronze,[xx-.021,1.245,.173],[xx+.021,1.245,.173],.025,.025,16);
      rod(fixed,gold,[x+k*.08,1.245,.173],[x+k*.092,1.245,.173],.019,.018);
    }
    rod(sash,gold,[x-.036,0,0],[x+.036,0,0],.025,.025,16);
    bar(sash,bronze,[x,-.033,.004],[.068,.079,.016],.006);
    bolt(sash,x,-.051,.011,1,.011,gold);
    // A brass-lined telescoping stay on each jamb.
    const a=armAnchor(s),b=rodAnchor(s);
    bar(fixed,teal,[s*.441,a.y,.106],[.089,.121,.061],.009);
    rod(fixed,bronze,[s*.417,a.y,a.z],[s*.47,a.y,a.z],.03,.03,12);
    bar(sash,teal,[s*.433,b.y,b.z],[.057,.093,.055],.009);
    const socket=sub(root,'Stay socket '+s),slider=sub(root,'Sliding arm '+s);
    for(const [part,t] of [[socket,.285],[slider,.347]]){
      rod(part,black,[-.019,0,0],[.019,0,0],.029,.029,14);
      rod(part,gold,[s*.018,0,0],[s*.029,0,0],.02,.019,12);
      rod(part,black,[s*.028,0,0],[s*.038,0,0],.012,.011,6);
      const r=part===socket?.016:.010;
      rod(part,part===socket?bronze:steel,[0,.02,0],[0,t,0],r,r,12);
    }
    for(const y of [.041,.255])rod(socket,gold,[0,y,0],[0,y+.028,0],.021,.021,14);
    rod(socket,bronze,[0,.258,0],[.027*s,.258,0],.008,.008);
    rod(socket,gold,[.022*s,.258,0],[.036*s,.258,0],.016,.016,8);
  }
  // Interior cam, wooden handle and keeper. The outer escutcheon hides the spindle.
  bar(fixed,bronze,[0,.392,-.056],[.16,.042,.059],.006);
  bar(sash,bronze,[0,-.81,-.088],[.15,.068,.029],.007);
  for(const s of [-1,1])bolt(sash,s*.056,-.81,-.102,-1,.009,gold);
  rod(sash,gold,[0,-.811,-.145],[0,-.811,.014],.022,.022,16);
  rod(sash,bronze,[0,-.811,.011],[0,-.811,.021],.033,.029,16);
  rod(sash,gold,[0,-.811,.021],[0,-.811,.03],.02,.016,8);
  tubing(sash,gold,[[0,-.811,-.111],[0,-.811,-.155],[.014,-.799,-.171],[.07,-.782,-.171]],.013);
  rod(sash,grip,[.052,-.787,-.171],[.178,-.749,-.171],.016,.023,16);
  rod(sash,gold,[.177,-.75,-.171],[.192,-.745,-.171],.024,.018,16);
  for(const [parent,batches] of all)for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;parent.add(mesh);
  }
  setState(root,false);
  return root;
}
