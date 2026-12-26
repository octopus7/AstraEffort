import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.435,.226,1];

// Wall plane Z=0. Place the lower ends of the cleats about 1.1 m above
// the finished floor. The glass pivots on the two horizontal brass trunnions.
export function setState(root,active){
  root.getObjectByName('Tilting looking glass').rotation.x = active ? .194 : 0;
}

export function createProp(){
  const root=new THREE.Group(), swing=new THREE.Group();
  root.name='Lodging house | wall-mounted washstand mirror';
  swing.name='Tilting looking glass';swing.position.set(0,.452,.107);root.add(swing);
  let seed=739;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function texture(w,h,draw){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const grain=texture(384,768,(p,w,h)=>{
    p.fillStyle='#f8ebd9';p.fillRect(0,0,w,h);
    for(let i=0;i<580;i++){
      const x=random()*w,y=random()*h-200,len=50+random()*480;
      p.beginPath();p.lineWidth=i<68?6+random()*10:.4+random()*2.2;
      p.strokeStyle=i%3===2?'#ffffffbb':i<68?'#995e4215':'#693c2131';
      for(let t=y;t<y+len;t+=7)p.lineTo(x+Math.sin(t*.019+x*.035)*3+Math.cos(t*.008+x*.02)*7+Math.cos(t*.075+x),t);
      p.stroke();
    }
  });
  if(grain)grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  // A fixed, hand-painted daylight reflection on old silvering. Thin hazy
  // patches and small islands of foxing collect mainly at the cut edge.
  const reflection=texture(512,768,(p,w,h)=>{
    const g=p.createLinearGradient(0,0,w*.4,h);
    for(const [t,c] of [[0,'#93afa9'],[.13,'#cce0dd'],[.43,'#abc3cc'],[.63,'#809fab'],[.78,'#95aeb0'],[1,'#c6d1c6']])g.addColorStop(t,c);
    p.fillStyle=g;p.fillRect(0,0,w,h);
    const wash=p.createLinearGradient(0,0,w,h*.262);
    for(const [t,c] of [[0,0],[.17,.05],[.21,.09],[.213,.42],[.334,.37],[.336,.06],[.36,.08],[.363,.34],[.39,.32],[.392,.06],[.63,.01],[.7,.16],[.86,.32],[.894,.29],[.9,.07],[1,.05]])wash.addColorStop(t,'rgba(255,255,248,'+c+')');
    p.fillStyle=wash;p.fillRect(0,0,w,h);
    const shade=p.createRadialGradient(w*.5,h*.46,140,w*.5,h*.46,438);
    shade.addColorStop(0,'#32546c00');shade.addColorStop(.75,'#51676c06');shade.addColorStop(1,'#233e4c86');
    p.fillStyle=shade;p.fillRect(0,0,w,h);
    for(let j=0;j<240;j++){
      const x=w*random(),y=h*random();
      p.strokeStyle=j%2?'#e9faf53d':'#3f555415';p.lineWidth=.45+random()*.8;
      p.beginPath();p.moveTo(x,y);p.lineTo(x+random()*8,y-random()*28);p.stroke();
    }
    for(let j=0;j<155;j++){
      const x=j%3===1?random()*w:(j%2?w:0)+(j%2?-1:1)*(22+random()**3*42);
      const y=j%3===1?h-24-random()**3*36:h*random();
      for(let i=0;i<6;i++){
        p.fillStyle=i%3?'#694d3573':'#b993696f';
        p.beginPath();p.arc(x+random()*10,y+random()*13,.4+random()**3*2,0,Math.PI*2);p.fill();
      }
    }
  });
  const mat=(name,m,r,tex=null)=>new THREE.MeshStandardMaterial({name,vertexColors:true,metalness:m,roughness:r,map:tex});
  const wood=mat('Polished golden oak',.06,.43,grain);
  const brass=mat('Burnished brass fittings',.72,.31);
  const green=mat('Bottle green lacquer inlay',.29,.34);
  const steel=mat('Oil-blackened steel fastenings',.65,.44);
  const glass=mat('Aged silver mirror plate',.42,.18,reflection);
  const bevel=mat('Polished glass bevel',.52,.19);
  const warm=0xb86d36,shade=0x7b4022,pale=0xe2a65a,deep=0x5a301d,teal=0x235150,metal=0xbe843d,gilt=0xe8b45e;
  const batches=new Map([[root,new Map()],[swing,new Map()]]);
  function part(geo,m,c,parent=root,along=false){
    const batch=batches.get(parent);
    if(!batch.has(m))batch.set(m,[]);
    const g=geo.index?geo.toNonIndexed():geo;
    const {position,uv}=g.attributes;
    const colors=new Float32Array(position.count*3),color=new THREE.Color(c);
    for(let i=0;i<position.count;i++){
      color.toArray(colors,3*i);
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      if(m===wood)uv.setXY(i,(along?y:x)*6+z*3,(along?x:y)*1.63+z*.67);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));batch.get(m).push(g);
  }
  function block(x,y,z,w,h,d,r,m,c,parent=root){
    const g=new RoundedBoxGeometry(w,h,d,1,r);g.translate(x,y,z);
    part(g,m,c,parent,w>h);
  }
  function turn(x,y,z,p,m,c,axis='y',n=24,parent=root){
    const g=new THREE.LatheGeometry(p.map(pt=>new THREE.Vector2(...pt)),n);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='-z')g.rotateX(-Math.PI/2);
    if(axis==='x')g.rotateZ(-Math.PI/2);
    if(axis==='-x')g.rotateZ(Math.PI/2);
    g.translate(x,y,z);part(g,m,c,parent,axis.endsWith('x'));
  }
  function screw(x,y,z,r,side,parent=root){
    turn(x,y,z,[[r,0],[r,.001],[r*.75,.0019],[0,.002]],brass,metal,side===1?'z':'-z',12,parent);
    const g=new THREE.BoxGeometry(r*1.26,.00085,.00056);
    g.rotateZ((x+y)*16);g.translate(x,y,z+side*.002);part(g,steel,0x514536,parent);
  }
  // Arched section, collinear spring points on each nested profile.
  function contour(inset,z){
    const a=.211-inset,b=-.245+inset,r=.029-inset*.38,pts=[];
    const corner=(cx,cy,start,end)=>{for(let j=0;j<=6;j++){
      const angle=start+j*(end-start)/6;pts.push([cx+r*Math.cos(angle),cy+r*Math.sin(angle),z]);
    }};
    corner(a-r,b+r,-Math.PI/2,0);
    for(let j=0;j<=48;j++){
      const t=j*Math.PI/48;
      pts.push([a*Math.cos(t),.169+(.112-inset)*Math.sin(t),z]);
    }
    corner(-a+r,b+r,Math.PI,Math.PI*1.5);
    return pts;
  }
  function patch(vertices,m,c,flip=false){
    const pos=[],uv=[];
    for(const [x,y,z] of flip?vertices.reverse():vertices){
      pos.push(x,y,z);uv.push(.5+x/.35,(y+.211)/.457);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();part(g,m,c,swing);
  }
  function surround(profile,m,flip=false){
    for(let j=1;j<profile.length;j++){
      const a=contour(...profile[j-1]),b=contour(...profile[j]),pts=[];
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;pts.push(a[i],a[k],b[k],a[i],b[k],b[i]);
      }
      patch(pts,m,profile[j][2],flip);
    }
  }
  function sheet(inset,z,m,c,back=false){
    const a=contour(inset,z),pts=[];
    for(let i=0;i<a.length;i++)pts.push([0,0,z],a[i],a[(i+1)%a.length]);
    patch(pts,m,c,back);
  }
  surround([[.004,-.021],[0,-.017,shade],[0,.012,warm],[.002,.016,pale],[.005,.019,0xc98244],[.009,.019,warm],[.012,.016,shade],[.014,.014,deep],[.026,.014,warm],[.028,.017,pale],[.031,.017,0xc98544],[.034,.014,shade],[.036,.01,deep]],wood);
  surround([[.014,.014],[.015,.0146,0x336660],[.024,.0146,teal],[.026,.014,0x142e30]],green);
  surround([[.018,.0147],[.0198,.0148,gilt]],brass);
  surround([[.034,.0142],[.035,.015,gilt],[.037,.014,metal],[.0385,.009,0x88562d]],brass);
  surround([[.038,.009],[.04,.01,0x9eb5b8],[.048,.013,0xdbefee],[.049,.0132,0xb6d6da]],bevel);
  sheet(.049,.0132,glass,reflection?0xffffff:0xaac6d0);
  surround([[.004,-.021],[.029,-.021,warm],[.035,-.018,shade],[.037,-.014,deep]],wood,true);
  sheet(.036,-.014,wood,0x875131,true);
  for(const s of [-1,1]){
    for(const y of [-.177,-.076,.087,.152]){
      block(.173*s,y,-.022,.032,.013,.003,.0014,brass,metal,swing);
      screw(.182*s,y,-.0235,.003,-1,swing);
    }
    const x=.245*s,axis=s>0?'x':'-x';
    // Flat-backed wall cleats with inset keyhole plates on the rear.
    block(x,.247,.012,.053,.494,.024,.005,wood,warm);
    for(const y of [.057,.454]){
      block(x,y,.001,.026,.054,.004,.0018,brass,metal);
      turn(x,y-.006,-.001,[[.006,0],[.006,.0004],[0,.0004]],steel,0x322f2e,'-z',18);
      block(x,y+.003,-.0014,.006,.017,.0006,.0002,steel,0x322f2e);
      screw(x,y+.021,-.001,.0025,-1);screw(x,y-.021,-.001,.0025,-1);
    }
    block(x,.452,.063,.04,.051,.096,.005,wood,shade);
    block(x,.453,.031,.05,.073,.02,.004,wood,warm);
    turn(x,0,.107,[[.022,.165],[.025,.17],[.025,.184],[.022,.188],[.02,.192],
      [.021,.199],[.017,.211],[.015,.263],[.016,.367],[.018,.40],[.02,.412],[.02,.417],
      [.023,.422],[.023,.481],[.02,.486],[.018,.493],[.016,.509],[.02,.521],
      [.02,.528],[.017,.532],[.01,.536],[.009,.544],[0,.545]],wood,warm,'y',28);
    for(const y of [.19,.418,.486,.53])turn(x,y,.107,[[.017,-.003],[.022,-.002],[.022,.002],[.019,.003]],brass,gilt);
    turn(x,.544,.107,[[.009,0],[.016,.005],[.019,.012],[.018,.02],[.013,.027],[.006,.03],[0,.031]],wood,shade);
    turn(x,.573,.107,[[.006,0],[.006,.002],[0,.004]],brass,gilt);
    // The pivot axis is shared by the sleeve in the frame and the thumb nut.
    turn(0,.452,.107,[[.017,.21],[.018,.216],[.012,.218],[.01,.23],[.01,.274],[0,.274]],brass,metal,axis,20);
    turn(0,.452,.107,[[.018,.263],[.022,.267],[.022,.271],[.018,.274],[.012,.275]],brass,metal,axis,24);
    turn(0,.452,.107,[[.009,.274],[.012,.277],[.012,.286],[.009,.289],[0,.289]],brass,gilt,axis,8);
    // Curved shelf brackets, notched against the cleats.
    const brace=new THREE.Shape();
    brace.moveTo(.023,.017);brace.lineTo(.023,.143);brace.lineTo(.166,.143);brace.lineTo(.166,.12);
    brace.bezierCurveTo(.085,.12,.049,.081,.049,.026);brace.lineTo(.023,.017);
    const g=new THREE.ExtrudeGeometry(brace,{depth:.028,bevelThickness:.0025,bevelSize:.0025,bevelSegments:2,curveSegments:14});
    g.translate(0,0,-.014);g.rotateY(-Math.PI/2);g.translate(x,0,0);part(g,wood,warm);
    screw(x,.231,.024,.005,1);
  }
  // Rounded return on both front corners of the integral wash shelf.
  function ledge(w,d,y,h,r,m,c){
    const a=w/2,b=.034,shape=new THREE.Shape();
    shape.moveTo(-a,.0);shape.lineTo(a,0);shape.lineTo(a,-d+b);
    shape.quadraticCurveTo(a,-d,a-b,-d);shape.lineTo(-a+b,-d);
    shape.quadraticCurveTo(-a,-d,-a,-d+b);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*r,bevelSegments:2,bevelThickness:r,bevelSize:r,curveSegments:8});
    g.rotateX(-Math.PI/2);g.translate(0,y+r,.025+r);part(g,m,c,root,true);
  }
  ledge(.545,.162,.122,.014,.002,wood,shade);
  ledge(.555,.167,.135,.01,.001,green,teal);
  ledge(.565,.173,.145,.021,.0035,wood,0xc48143);
  block(0,.151,.205,.49,.0028,.0018,.0005,brass,gilt);
  block(0,.176,.036,.447,.026,.02,.005,wood,warm);
  // Fixed brass hand-towel rail beneath the ledge.
  turn(0,.055,.166,[[.007,-.211],[.007,.211]],brass,gilt,'x',20);
  for(const s of [-1,1]){
    turn(.207*s,.055,.166,[[0,-.012],[.007,-.011],[.011,-.006],[.011,.006],[.007,.013],
      [.006,.024],[.006,.054],[.008,.061],[.015,.063],[.016,.065],[.016,.069]],brass,metal,'y',18);
    turn(.207*s,.055,.166,[[.01,0],[.01,.01],[.007,.013],[0,.014]],brass,gilt,s>0?'x':'-x',16);
  }
  for(const [parent,table] of batches)for(const [m,parts] of table){
    const obj=new THREE.Mesh(mergeGeometries(parts,false),m);
    obj.name=m.name;parent.add(obj);
    for(const g of parts)g.dispose();
  }
  // Seat the furthest projecting rear screw heads directly against the wall.
  for(const part of root.children)part.position.z+=.00328;
  return root;
}
