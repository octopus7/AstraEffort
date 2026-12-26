import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.67,.43,1];

// A British double-walled hive. The rear barrel of the inspection lid is its hinge.
export function setState(root,active){
  root.getObjectByName('Hinged inspection roof').rotation.x=active?-1.79:0;
  root.updateMatrixWorld(true);
}

function brushedPine(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;
  const c=canvas.getContext('2d');
  c.fillStyle='#f6f2e9';c.fillRect(0,0,768,384);
  let seed=14956;
  const rand=()=> (seed=seed*48271%2147483647)/2147483647;
  for(let i=0;i<1240;i++){
    const x=-100+rand()*870,y=rand()*384,l=5+rand()**2*225;
    c.lineWidth=.4+rand()**3*2.5;c.strokeStyle=rand()<.54?'#ab83553d':'#fffefd9d';
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x+l*.35,y-2,x+l*.68,y+2,x+l,y+.8*Math.cos(x));c.stroke();
  }
  for(let i=0;i<290;i++){
    const x=rand()*768,y=rand()*384;
    c.fillStyle=rand()<.53?'#9d714151':'#ffffffbd';
    c.fillRect(x,y,1+rand()**3*14,.6+rand()*1.8);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.MirroredRepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),roof=new THREE.Group(),grain=brushedPine();
  const pi=Math.PI,hingeY=.811,hingeZ=-.296,bodyParts=new Map(),roofParts=new Map();
  root.name='Double wall apiary hive';roof.name='Hinged inspection roof';
  roof.position.set(0,hingeY,hingeZ);root.add(roof);
  let target=bodyParts,partIndex=0;
  const mat=(name,color,rough=.5,metal=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness:rough,metalness:metal,map});
  const paint=(name,color)=>mat(name,color,.61,0,grain);
  const cream=paint('Aged ivory linseed paint',0xf0dfba),cream2=paint('Warm chalk white',0xe7d1a4),
    lip=paint('Sun bleached lift lip',0xf9ebca),teal=paint('Pine green paint',0x33605a),
    green=paint('Worn green edge',0x537d68),ochre=paint('Marigold paint',0xe8a942),
    wood=paint('Oiled yellow pine',0xc1823f),cut=paint('Exposed sawn edge',0x9c632e),
    dark=mat('Hive cavity',0x372b20,.92),brass=mat('Old brass hardware',0xcb8935,.35,.57),
    iron=mat('Tinned screws',0x585951,.42,.58),zinc=mat('Patinated zinc',0x457474,.46,.31),
    ridge=mat('Worn seams',0x79a49b,.4,.36),drip=mat('Folded flashing',0x294f51,.48,.36),
    wax=mat('Raw beeswax',0xe7ad46,.75),honey=mat('Amber comb',0xa66122,.61),
    wing=mat('Pale wing inlay',0xb5d3c2,.42,.21),black=mat('Burnt umber inlay',0x3b3327,.55);
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,axis=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    if(m.map||!g.attributes.uv){
      const {position:p,normal:n}=g.attributes,uv=[],off=partIndex++*.227;
      for(let j=0;j<p.count;j++){
        const v=[p.getX(j),p.getY(j),p.getZ(j)],a=[Math.abs(n.getX(j)),Math.abs(n.getY(j)),Math.abs(n.getZ(j))];
        const side=a.indexOf(Math.max(...a)),L=side===axis?(axis+1)%3:axis;
        uv.push(v[L]*1.62+off,v[3-side-L]*3.24+.63*off);
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }
    g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
    if(target===roofParts)g.translate(0,-hingeY,-hingeZ);
    if(!target.has(m))target.set(m,[]);target.get(m).push(g);
  }
  function board(m,x,y,z,w,h,d,r=.003,rx=0,ry=0,rz=0){
    const size=[w,h,d];
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz,size.indexOf(Math.max(...size)));
  }
  function pin(m,x,y,z,r,l,axis='z',n=10){
    add(m,new THREE.CylinderGeometry(r,r,l,n),x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function oval(m,x,y,z,rx,ry,rz,angle=0){
    add(m,new THREE.SphereGeometry(1,10,6).scale(rx,ry,rz),x,y,z,0,0,angle);
  }
  function bent(m,pts,r,steps=14){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    add(m,new THREE.TubeGeometry(path,steps,r,7),0,0,0);
  }
  // Chamfered rectangular rings for battered posts and hollow, sloping weather boards.
  function ring(x,y,z,r,b){
    return [[r-b,r],[-r+b,r],[-r,r-b],[-r,-r+b],[-r+b,-r],[r-b,-r],[r,-r+b],[r,r-b]].map(([a,c])=>[x+a,y,z+c]);
  }
  function shell(m,rings,axis=0){
    const a=[];
    for(let j=1;j<rings.length;j++){
      const p=rings[j-1],q=rings[j];
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        a.push(...p[i],...q[i],...p[k],...q[i],...q[k],...p[k]);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();
    add(m,g,0,0,0,0,0,0,axis);
  }
  // Splayed stand, mortised rails and a detachable landing board.
  for(const s of [-1,1])for(const t of [-1,1]){
    function post(y,r){const v=.274-y*.224;return ring(s*v,y,t*v,r,.005)}
    shell(teal,[post(.007,.033),post(.212,.036),post(.227,.031)],1);
    shell(green,[post(0,.031),post(.005,.036),post(.034,.036),post(.038,.033)],1);
    board(cut,s*.274,.003,t*.274,.06,.006,.06,.002);
    board(teal,s*.226,.222,t*.226,.068,.016,.068,.003);
    pin(brass,s*.234,.181,t*.273,.007,.01);
    pin(brass,s*.274,.181,t*.234,.007,.011,'x');
  }
  for(const s of [-1,1]){
    board(teal,0,.184,.237*s,.512,.073,.042,.004);
    board(teal,.237*s,.184,0,.042,.073,.512,.004);
    board(green,s*.249,.119,0,.038,.035,.492,.004);
    for(const t of [-1,1])pin(iron,s*.269,.119,t*.183,.006,.008,'x');
    board(wood,s*.172,.195,.343,.037,.042,.213,.004,.315);
  }
  board(green,0,.227,0,.595,.035,.595,.006);
  board(teal,0,.245,0,.599,.019,.6,.004);
  board(ochre,0,.22,.376,.457,.025,.205,.004,.194);
  board(wood,0,.199,.475,.457,.014,.013,.002);
  for(let i=-1;i<=1;i++)board(cut,.113*i,.233,.379,.0015,.001,.197,0,.194);
  board(dark,0,.277,0,.549,.052,.535,.003);
  for(const s of [-1,1]){
    board(wood,s*.211,.278,.274,.144,.045,.047,.004);
    board(ochre,s*.216,.278,.296,.145,.039,.009,.003);
    board(wood,.276*s,.277,0,.023,.05,.552,.003);
    pin(iron,s*.226,.278,.301,.006,.006);
  }
  board(wood,0,.276,-.277,.574,.052,.031);
  board(cut,0,.285,.288,.282,.018,.016,.003);
  // Lift off supers overlap like clapboard. Each lower lip stands proud of the next.
  for(let j=0;j<3;j++){
    const y=.293+.167*j;
    const row=(h,r)=>ring(0,y+h,0,r,.008);
    shell(j===1?cream2:cream,[row(0,.288),row(.007,.294),row(.017,.294),row(.158,.259),row(.169,.254),row(.169,.229),row(.002,.229),row(0,.288)]);
    shell(lip,[row(.004,.294),row(.007,.296),row(.015,.296),row(.02,.293)]);
    shell(j===1?wood:ochre,[row(.022,.2935),row(.029,.292)]);
    for(const s of [-1,1]){
      // Grab irons lie along the sloped sides of each lift.
      for(const t of [-1,1]){
        board(cut,.274*s,y+.099,.075*t,.014,.051,.043,.003,0,0,.235*s);
        pin(brass,.286*s,y+.099,t*.075,.011,.012,'x');
        pin(iron,.289*s,y+.056,t*.256,.004,.008,'x');
        pin(iron,t*.251,y+.058,s*.285,.004,.008);
        pin(iron,t*.232,y+.142,s*.264,.004,.008);
      }
      bent(iron,[[.283*s,y+.099,-.075],[.304*s,y+.089,-.074],[.313*s,y+.083,-.053],[.313*s,y+.083,.053],[.304*s,y+.089,.074],[.283*s,y+.099,.075]],.006);
      pin(brass,.313*s,y+.083,0,.009,.107,'z');
    }
  }
  // Inspection rim and eleven removable top bars. Slivers of wax show in the gaps.
  board(dark,0,.687,0,.456,.041,.456,0);
  for(const s of [-1,1]){
    board(wood,.238*s,.791,0,.03,.031,.496,.003);
    board(wood,0,.791,.238*s,.457,.031,.03,.003);
  }
  for(let i=-5;i<=5;i++){
    const x=.04*i;
    board(i%3?wax:honey,x,.742,0,.024,.072,.425,0);
    board(i%2?ochre:wood,x,.785,0,.033,.022,.442,.003);
    for(let j=0;j<3;j++){
      const z=-.147+j*.144+.021*Math.sin(i*2+j*1.3);
      board(wax,x+.016,.775,z,.009,.012,.063,.002);
    }
    for(const t of [-1,1])pin(iron,x,.797,.198*t,.0026,.002,'y',6);
  }
  // Small inlaid bee on the upper lift. All parts follow the rake of the front face.
  function bee(m,x,y,z,w,h,d,a=0){
    oval(m,x,.721+y,.278-y*.246+z,w,h,d,a);
  }
  for(const s of [-1,1]){
    bee(black,.036*s,.006,-.002,.033,.016,.007,.39*s);
    bee(wing,.036*s,.006,.001,.029,.013,.006,.39*s);
    bee(black,.026*s,-.016,-.001,.023,.01,.006,-.44*s);
    bee(wing,.026*s,-.016,.001,.019,.007,.005,-.44*s);
    bent(black,[[s*.004,.749,.275],[s*.012,.759,.27],[s*.02,.76,.27]],.0018,5);
  }
  bee(black,0,-.011,.003,.018,.033,.01);
  bee(black,0,.019,.003,.013,.013,.01);
  bee(ochre,0,-.009,.009,.017,.005,.006);
  bee(ochre,0,-.024,.009,.015,.004,.006);
  // Fixed hinge lugs at the rear. The barrels are concentric with the animated pivot.
  for(const s of [-1,1]){
    board(iron,s*.166,.754,-.27,.044,.087,.008,.002,-.235);
    for(const t of [-1,1])pin(brass,s*.166+t*.022,hingeY,hingeZ,.011,.018,'x');
    board(iron,s*.166,.793,-.28,.044,.011,.035);
    pin(iron,s*.166,hingeY,hingeZ,.004,.082,'x');
  }
  target=roofParts;
  for(const s of [-1,1]){
    board(iron,s*.166,.841,-.294,.032,.061,.009,.002);
    pin(iron,s*.166,hingeY,hingeZ,.011,.026,'x');
    board(ochre,s*.278,.842,0,.032,.076,.545,.005);
    board(wood,0,.816,s*.274,.591,.032,.031,.004);
  }
  // Mitred front and rear gables with screened round vents and raised surrounds.
  for(const s of [-1,1]){
    const outline=new THREE.Shape();
    outline.moveTo(-.295,.828);outline.lineTo(.295,.828);outline.lineTo(.295,.881);
    outline.lineTo(0,1.026);outline.lineTo(-.295,.881);outline.closePath();
    const vent=new THREE.Path();vent.absarc(0,.914,.052,0,2*pi,true);outline.holes.push(vent);
    add(ochre,new THREE.ExtrudeGeometry(outline,{depth:.026,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:12}),0,0,.275*s-.013);
    pin(dark,0,.914,.266*s,.056,.009,'z',24);
    add(wood,new THREE.TorusGeometry(.057,.011,8,24),0,.914,.289*s);
    add(lip,new THREE.TorusGeometry(.055,.004,6,24),0,.914,.298*s);
    for(let i=-2;i<=2;i++){
      const y=.914+i*.017,w=2*Math.sqrt(.051**2-(i*.017)**2);
      board(teal,0,y,s*.286,w,.009,.016,.002,.14*s);
    }
    board(teal,0,.813,s*.288,.609,.027,.026,.004);
    board(green,.289*s,.815,0,.024,.032,.55,.003);
    board(wood,0,.856,s*.252,.533,.024,.027,.003);
    for(const t of [-1,1])pin(brass,t*.239,.814,s*.303,.006,.006);
  }
  // Zinc weather cover with a standing seam over each board joint.
  const pitch=Math.atan(.489);
  for(const s of [-1,1]){
    const a=-s*pitch;
    board(wood,s*.157,.948,0,.362,.02,.627,.003,0,0,a);
    board(zinc,s*.167,.964,0,.385,.024,.676,.006,0,0,a);
    for(const t of [-1,1]){
      board(drip,s*.166,.963,t*.335,.381,.031,.013,.003,0,0,a);
      board(ridge,s*.165,.971,t*.34,.386,.012,.008,.003,0,0,a);
      board(teal,s*.155,.938,t*.304,.368,.026,.021,.004,0,0,a);
    }
    for(const z of [-.208,0,.208]){
      board(ridge,s*.173,.978,z,.376,.014,.013,.004,0,0,a);
    }
    board(drip,s*.339,.868,0,.017,.033,.682,.004);
    pin(ridge,s*.347,.859,0,.007,.682,'z');
  }
  pin(drip,0,1.049,0,.023,.699,'z',16);
  pin(ridge,0,1.056,0,.019,.7,'z',16);
  for(const t of [-1,1])pin(brass,0,1.055,.35*t,.011,.006);
  for(const [group,batch] of [[root,bodyParts],[roof,roofParts]]){
    for(const [m,gs] of batch){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;group.add(mesh);
    }
  }
  return root;
}
