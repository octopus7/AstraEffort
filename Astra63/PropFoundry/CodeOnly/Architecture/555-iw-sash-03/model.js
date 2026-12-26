import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Ø1.60 m oculus, sill-centre origin. Socket Ø1.54 m through a .35 m wall.
// Centre at (0,.80,0), exterior towards +Z. The mouldings lap the wall faces.
export const view=[.36,.213,1];
export function createProp(){
  const P=Math.PI,T=2*P, v=a=>new THREE.Vector3(...a);
  const root=new THREE.Group();
  const parts=new Map();
  const metal=(name,color,roughness=.53,metalness=.36)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  function add(m,g,p=[0,0,0],rot=[0,0,0],group=root){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    g.applyQuaternion(Array.isArray(rot)?new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)):rot);
    g.translate(...p);
    if(!parts.has(group))parts.set(group,new Map());
    const bin=parts.get(group);
    if(!bin.has(m))bin.set(m,[]);
    bin.get(m).push(g);
  }
  function rod(m,a,b,r,q=r,n=12,group=root){
    const d=v(b).sub(v(a));
    add(m,new THREE.CylinderGeometry(q,r,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(v([0,1,0]),d.normalize()),group);
  }
  function block(m,p,w,h,d,b=.003,r=[0,0,0],group=root){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),p,r,group);
  }
  function finish(){
    for(const [group,bin] of parts){
      for(const [material,list] of bin){
        const mesh=new THREE.Mesh(mergeGeometries(list,false),material);
        mesh.name=material.name;
        group.add(mesh);
      }
    }
    return root;
  }

  root.name='Round iron gable window';
  const fan=new THREE.Group();
  fan.name='Pivoting centre light';
  fan.position.set(0,.8,.096);
  root.add(fan);

  const casing=metal('Deep teal cast jamb',0x255052,.53,.33);
  const shadow=metal('Paint in recessed coves',0x142e34,.61,.27);
  const edge=metal('Rubbed green moulding',0x427675,.45,.33);
  const putty=metal('Bone white glazing putty',0xe9cc95,.7,.04);
  const ivory=metal('Cream enamel bevels',0xf4dbad,.41,.16);
  const lead=metal('Patinated lead cames',0x35474e,.58,.38);
  const bronze=metal('Dark bronze hinges',0x915e32,.46,.61);
  const brass=metal('Buffed brass screw heads',0xe1ac55,.33,.68);
  const cool=metal('Wavy blue cylinder glass',0x6b9eaf,.232,.18);
  const amber=metal('Golden amber border glass',0xe9a04c,.26,.16);
  const light=metal('Pale blue pivot glazing',0x9abfc7,.228,.14);
  for(const m of [cool,amber,light]){
    m.side=THREE.DoubleSide;m.transparent=true;m.opacity=.865;
    m.depthWrite=false;m.vertexColors=true;
  }

  // Panes cut from rolled sheet. Broken diagonal reflections continue across
  // the lights, while each pane varies a little in value and edge colour.
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=512;
    const c=sheet.getContext('2d');
    const grad=c.createLinearGradient(110,0,282,496);
    grad.addColorStop(0,'#ffffff');grad.addColorStop(.27,'#eefaff');
    grad.addColorStop(.57,'#aeccd4');grad.addColorStop(1,'#718e9d');
    c.fillStyle=grad;c.fillRect(0,0,512,512);
    for(const [x,w,alpha] of [[-156,14,.23],[-127,46,.16],[-54,5,.25],[103,55,.18],[165,12,.26],[266,3,.24],[318,39,.2]]){
      c.fillStyle='rgba(250,251,230,'+alpha+')';
      c.beginPath();c.moveTo(x,512);c.lineTo(x+w,512);
      c.lineTo(x+w+287,0);c.lineTo(x+287,0);c.closePath();c.fill();
    }
    let seed=1849;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<220;i++){
      const x=rnd()*512,y=rnd()*512;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y+40,x-1,y+89);
      c.lineWidth=.4+rnd()*2.47;c.strokeStyle='rgba(243,252,242,'+(.01+rnd()*.081)+')';c.stroke();
    }
    const tex=new THREE.CanvasTexture(sheet);tex.colorSpace=THREE.SRGBColorSpace;
    for(const m of [cool,light])m.map=tex;
  }
  const axes=[-1,1];
  const loc=(a,r,z,group=root)=>[r*Math.cos(a),(group===root ? .8 : 0)+r*Math.sin(a),z];
  function turn(m,profile,group=root,n=60){
    const g=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),n);
    add(m,g,[0,group===root ? .8 : 0,0],[P/2,0,0],group);
  }
  function bead(m,r,z,t,group=root,n=60){
    add(m,new THREE.TorusGeometry(r,t,5,n),[0,group===root ? .8 : 0,z],[0,0,0],group);
  }
  // A deep sleeve with stops front and back and a stepped exterior cornice.
  turn(casing,[[.658,-.178],[.768,-.178],[.77,-.174],[.77,.177],[.785,.184],[.788,.201],[.679,.202],[.663,.183],[.649,.158],[.649,.058],[.658,-.012],[.658,-.178]]);
  turn(shadow,[[.766,-.176],[.786,-.176],[.794,-.18],[.794,-.194],[.773,-.207],[.68,-.207],[.655,-.182],[.643,-.16],[.643,.076],[.647,.083],[.66,.081]].reverse());
  turn(edge,[[.657,-.174],[.68,-.199],[.687,-.212],[.71,-.216],[.714,-.212],[.737,-.212],[.743,-.208],[.779,-.208],[.788,-.201],[.788,-.175]]);
  bead(bronze,.752,-.207,.006);
  bead(putty,.69,-.209,.006);
  turn(casing,[[.756,.177],[.794,.177],[.8,.183],[.8,.203],[.791,.211],[.777,.214],[.774,.223],[.767,.227],[.708,.227],[.699,.218],[.695,.201],[.658,.199]]);
  turn(edge,[[.797,.201],[.796,.212],[.789,.219],[.781,.221],[.773,.215]]);
  turn(ivory,[[.713,.224],[.711,.24],[.701,.246],[.69,.245],[.681,.229],[.671,.222],[.661,.221],[.657,.215],[.657,.19],[.675,.182]]);
  bead(bronze,.71,.236,.0048);
  bead(putty,.775,.225,.005);
  turn(shadow,[[.684,.204],[.657,.211],[.643,.195],[.629,.155],[.631,.121],[.645,.092],[.659,.114]]);
  turn(edge,[[.655,.201],[.643,.189],[.638,.17],[.639,.161]]);
  bead(brass,.643,.176,.0055);
  turn(putty,[[.637,.123],[.628,.122],[.622,.103],[.625,.082],[.64,.075]]);
  // Glass beds occupy the centre behind the profiled iron T bars.
  function glass(m,r0,r1,start,span,z,tone,n,group=root){
    const p=[],uv=[],color=[],indices=[];
    const rows=[r0,r0+.006,r1-.006,r1];
    const a0=start+.002,a1=start+span-.002;
    for(let i=0;i<=n;i++){
      const a=a0+(a1-a0)*i/n;
      for(let j=0;j<4;j++){
        const r=rows[j],x=r*Math.cos(a),y=r*Math.sin(a);
        const f=tone*(j===0||j===3 ? .62 : 1)*(1+.04*Math.sin(6*a));
        const frost=m===amber ? .901+.16*y : 1;
        color.push(f*frost,f*frost,f*(m===amber ? .85 : frost));
        p.push(x,y,z-(j===0||j===3?.003:0));uv.push(.5+x/1.32,.5+y/1.32);
        if(i<n&&j<3){const k=i*4+j;indices.push(k,k+1,k+4,k+4,k+1,k+5)}
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    g.setIndex(indices);g.computeVertexNormals();
    add(m,g,[0,group===root ? .8 : 0,0],[0,0,0],group);
  }
  const spoke=(m,a,r0,r1,z,w,d,b=0,group=root)=>
    block(m,loc(a,(r0+r1)/2,z,group),r1-r0,w,d,b,[0,0,a],group);
  for(let i=0;i<12;i++){
    const a=T*i/12;
    glass(amber,.546,.631,a,P/6,.097,.83+.16*(i%3)/2,6);
    glass(cool,.262,.539,a,P/6,.096,.82+.16*((i*7)%12)/11,6);
    spoke(casing,a,.253,.63,.1,.025,.064,.003);
    spoke(edge,a,.266,.626,.13,.035,.018,.004);
    spoke(putty,a,.276,.527,.14,.008,.004);
    spoke(bronze,a,.527,.555,.146,.043,.016,.003);
    spoke(lead,a,.264,.624,.064,.028,.013);
    // Cast feet seat the radial tees in the outside rebate.
    spoke(casing,a,.604,.638,.143,.061,.032,.006);
    rod(brass,loc(a,.618,.158),loc(a,.618,.166),.009,.007,9);
    const angle=a+P/12;
    for(const s of axes){
      const z=s===1?.226:-.209;
      const at=off=>loc(angle,.744,z+s*off);
      rod(shadow,at(-.002),at(.005),.019,.017,12);
      rod(brass,at(.005),at(.011),.014,.011,10);
      block(bronze,at(.011),.016,.0026,.0018,0,[0,0,angle+.43]);
    }
  }
  turn(casing,[[.529,.058],[.551,.058],[.557,.071],[.557,.129],[.552,.14],[.531,.14],[.526,.129],[.526,.067],[.529,.058]]);
  bead(edge,.544,.139,.007);
  bead(putty,.536,.059,.005);
  // Pivot bushings hold the complete inner sash clear of its continuous stop.
  turn(casing,[[.233,.045],[.259,.045],[.271,.053],[.271,.141],[.266,.153],[.244,.154],[.238,.146],[.233,.103],[.233,.045]]);
  bead(putty,.256,.153,.008);
  bead(bronze,.244,.05,.006);
  turn(casing,[[.193,-.04],[.223,-.04],[.229,-.034],[.229,.031],[.221,.04],[.202,.04],[.195,.032],[.193,-.04]],fan,48);
  bead(brass,.213,.04,.006,fan,48);
  bead(edge,.206,-.038,.007,fan,48);
  for(let i=0;i<4;i++){
    const a=i*P/2;
    glass(light,.012,.201,a,P/2,0,.99-.061*(i%2),12,fan);
    spoke(casing,a,0,.198,0,.024,.049,.003,fan);
    spoke(edge,a,.02,.201,.026,.037,.011,.002,fan);
    spoke(putty,a,.021,.194,.033,.008,.005,0,fan);
  }
  for(const s of axes){
    rod(bronze,[s*.221,.8,.096],[s*.263,.8,.096],.017,.017,12);
    block(bronze,[s*.244,.8,.157],.07,.048,.019,.006);
    rod(brass,[s*.253,.8,.16],[s*.253,.8,.177],.013,.01,8);
    rod(lead,[0,0,s*.023],[0,0,s*.038],.038,.033,24,fan);
    rod(brass,[0,0,s*.036],[0,0,s*.05],.026,.017,16,fan);
  }
  // Pull ring and thumb latch on the inside face.
  block(bronze,[0,-.216,-.05],.078,.045,.019,.006,[0,0,0],fan);
  rod(brass,[0,-.209,-.057],[0,-.209,-.083],.011,.013,10,fan);
  add(brass,new THREE.TorusGeometry(.032,.006,6,18),[0,-.237,-.082],[0,0,0],fan);
  return finish();
}
