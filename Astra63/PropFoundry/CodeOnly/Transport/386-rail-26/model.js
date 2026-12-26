import * as THREE from 'three';

// Group the metalwork, panels and trim by finish, keeping the individual parts
// in local metre coordinates while building the model.
function workshop() {
  const batches = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const finish = (name,color,roughness=.63,metalness=0) => {
    const m = new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
    batches.set(m,{position:[],normal:[],tone:[]});
    return m;
  };
  const rot = (x,y,z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function place(m,g,x,y,z,q=null,k=1) {
    if(q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if(pose) g.applyMatrix4(pose);
    const batch=batches.get(m), {position,normal}=g.attributes;
    for(let i=0;i<(g.index?.count ?? position.count);i++) {
      const j=g.index ? g.index.getX(i) : i;
      batch.position.push(position.getX(j),position.getY(j),position.getZ(j));
      batch.normal.push(normal.getX(j),normal.getY(j),normal.getZ(j));
      batch.tone.push(k,k,k);
    }
    g.dispose();
  }
  // Flat broad faces with a single small plane catching light along each edge.
  function bevel(w,h,d,r) {
    if(!r) return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2], p=[];
    r=Math.min(r,...a.map(x=>x*.92));
    function corner(s,i) {return s.map((v,j)=>v*(a[j]-(j===i?0:r)))}
    function face(s,...points) {
      const [a,b,c,d]=points;
      const n=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a)));
      if(n.dot(V(...s))<0) p.push(...c,...b,...a,...(d?[...a,...d,...c]:[]));
      else p.push(...a,...b,...c,...(d?[...c,...d,...a]:[]));
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3, l=(i+2)%3;
      for(const t of [-1,1]) {
        const s=[0,0,0]; s[i]=t;
        face(s,...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
          const e=s.slice(); e[j]=u; e[l]=v; return corner(e,i);
        }));
        for(const v of [-1,1]) {
          s[j]=v;
          const e=s.slice(), f=s.slice(); e[l]=1; f[l]=-1;
          face(s,corner(e,i),corner(f,i),corner(f,j),corner(e,j));
        }
      }
    }
    for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]) {
      const s=[x,y,z]; face(s,corner(s,0),corner(s,1),corner(s,2));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=0,k=1,q=null) {
    place(m,bevel(w,h,d,r),x,y,z,q,k);
  }
  function stick(m,a,b,w,d,r=0) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    box(m,...mid.toArray(),w,dir.length(),d,r,1,q);
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    place(m,new THREE.CylinderGeometry(r2,r,dir.length(),n),...mid.toArray(),q);
  }
  function disk(m,x,y,z,r,h,axis='y',n=14,r2=r) {
    const offset={x:[h/2,0,0],y:[0,h/2,0],z:[0,0,h/2]}[axis];
    rod(m, [x,y,z].map((v,i)=>v-offset[i]),[x,y,z].map((v,i)=>v+offset[i]),r,n,r2);
  }
  function prism(m,x,y,z,points,depth,q=null,k=1) {
    const path=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false});
    g.translate(0,0,-depth/2);
    place(m,g,x,y,z,q,k);
  }
  function ring(m,x,y,z,section,n=32) {
    const profile=section.map(([r,z])=>new THREE.Vector2(r,z));
    const g=new THREE.LatheGeometry(profile,n);
    place(m,g,x,y,z,rot(Math.PI/2,0,0));
  }
  // Each case is assembled in its own local coordinate frame.
  let pose=null;
  function suitcase(x,y,z,angle,construct) {
    pose=new THREE.Matrix4().makeRotationY(angle).setPosition(x,y,z);
    construct();
    pose=null;
  }
  function assemble(name) {
    const group=new THREE.Group();
    group.name=name;
    for(const [material,b] of batches) {
      if(!b.position.length) continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values] of [['position',b.position],['normal',b.normal],['color',b.tone]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
      const mesh=new THREE.Mesh(g,material);
      mesh.name=material.name;
      group.add(mesh);
    }
    return group;
  }
  return {finish,rot,box,stick,rod,disk,prism,ring,suitcase,assemble};
}

// Station baggage barrow. 2.20 x 1.02 m oak deck, pivoting front axle and folding drawbar.
export const view=[.76,.482,1];

export function createProp() {
  const {finish,rot,box,stick,rod,disk,prism,ring,suitcase,assemble}=workshop();
  const green=finish('Bottle green carriage enamel',0x1b5851,.45,.16);
  const light=finish('Verde green edge paint',0x317968,.42,.14);
  const iron=finish('Blackened iron',0x30393c,.59,.44);
  const tire=finish('Rolled iron tyres',0x5b6464,.46,.59);
  const brass=finish('Burnished brass',0xd79b45,.32,.64);
  const bolt=finish('Polished bolt heads',0xeec063,.29,.62);
  const cream=finish('Coach yellow lining',0xf7c75e,.5,.15);
  const red=finish('Oxide red wheel enamel',0xaa3e25,.46,.13);
  const darkwood=finish('Oiled walnut',0x6c341e,.56);
  const oak=finish('Honey oak planking',0xbc7840,.61);
  const grain=finish('Oak grain highlights',0xdb9455,.65);
  const leather=finish('Saddle leather',0xa4532b,.48);
  const hide=finish('Espresso leather',0x542c20,.54);
  const piping=finish('Russet leather binding',0x823f24,.47);
  const canvas=finish('Flax steamer trunk canvas',0xd39750,.78);
  const caseRed=finish('Oxblood calfskin',0xa43128,.5);
  const caseGreen=finish('Teal luggage hide',0x276368,.5);
  const caseLight=finish('Oatmeal hatbox canvas',0xe6c794,.74);
  const wool=finish('Indigo travelling rug',0x475d76,.95);
  const weave=finish('Heather blue wool edging',0x87979e,.93);

  // Open, tapered spokes let the cast hubs and steering gear show through.
  function wheel(x,r,z,s,count) {
    const y=r;
    ring(tire,x,y,z,[[r-.023,-.036],[r-.005,-.036],[r,-.03],[r,.03],[r-.005,.036],[r-.023,.036],[r-.023,-.036]]);
    ring(red,x,y,z,[[r-.057,-.027],[r-.052,-.032],[r-.021,-.032],[r-.021,.032],[r-.052,.032],[r-.057,.027],[r-.057,-.027]]);
    for(let i=0;i<count;i++) {
      const t=i*Math.PI*2/count, a=Math.cos(t),b=Math.sin(t);
      rod(red,[x+.044*a,y+.044*b,z],[x+(r-.045)*a,y+(r-.045)*b,z],.022,7,.014);
      disk(brass,x+(r-.038)*a,y+(r-.038)*b,z+s*.033,.009,.008,'z',6);
    }
    disk(iron,x,y,z,.071,.123,'z',16);
    disk(red,x,y,z+s*.046,.085,.039,'z',16);
    disk(brass,x,y,z+s*.077,.061,.032,'z',12);
    disk(iron,x,y,z+s*.096,.039,.024,'z',6);
    disk(bolt,x,y,z+s*.112,.022,.013,'z',10);
  }
  disk(iron,-.695,.343,0,.046,1.202,'z',12);
  disk(iron,.693,.234,0,.038,.927,'z',12);
  box(green,-.695,.398,0,.193,.121,.944,.016);
  box(green,.693,.287,0,.149,.099,.745,.014);
  disk(iron,.693,.383,0,.129,.147,'y',16);
  disk(brass,.693,.422,0,.228,.041,'y',20);
  disk(iron,.693,.455,0,.24,.047,'y',20);
  box(iron,.693,.501,0,.236,.095,.827,.016);
  for(const s of [-1,1]){
    wheel(-.695,.343,.572*s,s,12);
    wheel(.693,.234,.414*s,s,10);
    box(green,-.693,.434,.326*s,.24,.174,.105,.012);
    box(green,.693,.265,.315*s,.136,.124,.11,.017);
    for(const j of [-1,1]) {
      stick(iron,[-.695+j*.021,.382,.328*s],[-.695+j*.291,.561,.328*s],.048,.066);
      stick(iron,[.693,.275,.294*s],[.693+j*.156,.426,.113*s],.036,.04);
    }
  }
  // Riveted stringers, slatted deck, and transverse bearer beams.
  for(const x of [-.992,-.696,.002,.695,.996]) box(darkwood,x,.544,0,.116,.078,.946,.007);
  for(const s of [-1,1]) {
    box(green,0,.57,s*.462,2.204,.14,.089,.012);
    box(light,0,.638,s*.464,2.201,.029,.095,.005);
    box(cream,0,.573,s*.51,2.123,.012,.008);
    for(const x of [-1.039,-.685,0,.685,1.039]) {
      box(iron,x,.573,s*.514,.081,.129,.023,.006);
      for(const y of [.541,.607]) disk(brass,x,y,s*.53,.015,.012,'z',7);
    }
    box(green,s*1.048,.571,0,.103,.136,.941,.011);
    box(cream,s*1.105,.571,0,.015,.013,.89);
  }
  for(let i=-4;i<=4;i++) {
    box(oak,0,.626,i*.103,2.178,.072,.1,.008,1+.088*Math.sin(32*i));
    for(const x of [-.98,.98]) disk(iron,x,.662,i*.103,.009,.004,'y',6);
  }

  // Pivoted towing yoke, hinged grip and wooden hand bar.
  for(const s of [-1,1]) {
    stick(green,[.693,.244,s*.222],[1.182,.353,s*.078],.066,.065,.009);
    disk(brass,1.183,.355,s*.123,.042,.038,'z',10);
    stick(light,[1.199,.356,s*.077],[1.371,.587,s*.023],.047,.044,.005);
    stick(green,[1.573,.877,0],[1.743,1.057,.285*s],.035,.037,.005);
    disk(iron,1.744,1.057,.287*s,.043,.058,'z',10);
    disk(brass,1.744,1.057,.245*s,.038,.026,'z',10);
  }
  disk(iron,1.183,.356,0,.052,.252,'z',12);
  stick(green,[1.183,.354,0],[1.62,.943,0],.081,.083,.012);
  rod(brass,[1.515,.801,0],[1.549,.848,0],.061,10);
  disk(darkwood,1.744,1.057,0,.032,.529,'z',14);

  // Stanchions, protective end gates and rear push handle.
  for(const e of [-1,1]) {
    const x=e*1.055,H=e<0?1.47:1.178;
    const rows=e<0?[.811,1.057,1.303]:[.808,1.019];
    for(const s of [-1,1]){
      const z=s*.426;
      box(green,x,(.562+H)*.5,z,.074,H-.562,.079,.009);
      box(iron,x,.695,z,.092,.177,.097,.009);
      for(const y of [.652,.744]) disk(brass,x+e*.054,y,z,.016,.018,'x',8);
      disk(brass,x,H,z,.052,.068,'y',10);
      rod(green,[x,H,z],[x,H+.08,z-s*.075],.029,10);
      for(const y of rows) disk(brass,x+e*.041,y,z,.022,.023,'x',8);
      stick(green,[x,.885,z],[x-.247*e,.642,z+s*.026],.034,.033,.005);
    }
    disk(green,x,H+.078,0,.03,.724,'z',12);
    disk(darkwood,x,H+.078,0,.036,.555,'z',12);
    for(const s of [-1,1]) disk(brass,x,H+.078,s*.274,.04,.022,'z',10);
    for(const y of rows) {
      box(oak,x-e*.051,y,0,.056,.126,.916,.012,.98+.076*Math.sin(y*11));
      for(let j=0;j<3;j++){
        const z=.147*Math.sin(56*y+j*1.86);
        prism(grain,x-e*.019,y-.035+j*.028,z,[[-.206,0],[.184,.006],[.193,.011],[-.173,.005]],.005,rot(0,Math.PI/2,0));
      }
    }
  }

  // Brass-bound luggage. The trunk has a wide lid and side handles. The
  // narrower valises open along a longitudinal seam and carry top handles.
  function luggage(w,h,d,body,strap,isTrunk) {
    const a=w/2,b=d/2, split=h*.72;
    box(body,0,h/2,0,w,h,d,.038);
    if(isTrunk) {
      box(hide,0,split,0,w+.006,.054,d+.007,.009);
      box(leather,0,split+.011,0,w+.014,.025,d+.015,.008);
    } else box(hide,0,h/2,0,w+.006,h+.006,.026,.01);
    for(const s of [-1,1]) {
      const x=s*.304*w;
      const z=b*s;
      // Leather straps wrap down both faces, with raised keeper loops.
      box(strap,x,h/2,0,.063,h+.017,d+.019,.024);
      for(const j of [-1,1]) {
        box(strap,x,h*.543,j*(b+.012),.068,.094,.014,.005);
        box(brass,x,h*.548,j*(b+.021),.075,.081,.014,.006);
        box(strap,x,h*.548,j*(b+.032),.048,.052,.012);
        disk(bolt,x,h*.548,j*(b+.042),.008,.013,'z',6);
        for(const y of [.041,h-.041]){
          box(strap,s*(a-.052),y,j*(b-.043),.122,.099,.101,.021);
          box(brass,s*(a-.041),y,j*(b-.034),.103,.071,.097,.017);
          disk(bolt,s*(a-.058),y,j*(b+.019),.012,.016,'z',8);
        }
      }
      if(isTrunk) {
        for(const e of [-1,1]) {
          box(piping,s*(a-.023),h/2,e*(b-.021),.058,h,.056,.011);
          box(brass,s*(a+.011),.25,.134*e,.025,.073,.069,.006);
          rod(hide,[s*(a+.018),.25,.134*e],[s*(a+.054),.221,.102*e],.019,8);
        }
        disk(hide,s*(a+.054),.221,0,.02,.207,'z',10);
        box(hide,0,split,z+s*.012,.154,.148,.035,.012);
        box(brass,0,split,z+s*.03,.115,.124,.023,.008);
        disk(iron,0,split,z+s*.043,.021,.017,'z',9);
        for(const y of [.03,h-.036]) box(piping,0,y,z+s*.005,w-.091,.044,.017,.005);
      } else {
        box(brass,s*w*.277,h+.01,0,.082,.024,.103,.009);
        box(hide,s*.098,h+.013,0,.079,.036,.063,.008);
        rod(strap,[s*.102,h+.021,0],[s*.078,h+.08,0],.018,8);
        box(brass,s*.103,h+.039,0,.047,.041,.044,.006);
      }
    }
    if(!isTrunk) disk(strap,0,h+.078,0,.021,.165,'x',10);
  }
  suitcase(-.411,.662,0,0,()=>luggage(1.016,.525,.788,canvas,hide,true));
  suitcase(-.432,1.196,.127,.084,()=>luggage(.748,.378,.415,caseRed,hide,false));
  suitcase(.562,.662,.215,-.035,()=>luggage(.703,.517,.317,caseGreen,leather,false));

  // Rolled rug, bound with two buckled belts, tucked behind the small red case.
  const rx=-.416,ry=1.339,rz=-.234;
  disk(wool,rx,ry,rz,.132,.81,'x',24);
  for(const e of [-1,1]) {
    for(const d of [.287,.347,.366]) disk(weave,rx+d*e,ry,rz,.135,.012,'x',24);
    disk(hide,rx+.211*e,ry,rz,.143,.058,'x',24);
    box(brass,rx+.211*e,ry+.139,rz,.068,.021,.084,.006);
    for(let j=0;j<5;j++) disk(j%2?weave:wool,rx+(.406+.002*j)*e,ry,rz,.12-.022*j,.007,'x',20);
  }

  // Round canvas hat case with leather binding and handle.
  const hx=.55,hz=-.208;
  disk(caseLight,hx,.865,hz,.219,.397,'y',32);
  disk(piping,hx,.682,hz,.223,.041,'y',32);
  disk(leather,hx,1.061,hz,.231,.076,'y',32);
  disk(caseLight,hx,1.099,hz,.212,.014,'y',32);
  disk(brass,hx,1.039,hz,.232,.011,'y',32);
  for(const e of [-1,1]){
    box(hide,hx,.896,hz+.222*e,.061,.428,.018,.007);
    box(brass,hx,1.024,hz+.237*e,.083,.069,.026,.011);
    box(hide,hx+e*.083,1.121,hz,.067,.048,.065,.011);
    rod(leather,[hx+e*.088,1.129,hz],[hx+e*.054,1.177,hz],.016,8);
  }
  box(hide,hx,1.109,hz,.057,.016,.454,.006);
  disk(leather,hx,1.178,hz,.019,.117,'x',10);

  const trolley=assemble('Station luggage trolley');
  const centre=new THREE.Box3().setFromObject(trolley,true).getCenter(new THREE.Vector3());
  for(const mesh of trolley.children) mesh.geometry.translate(-centre.x,0,-centre.z);
  return trolley;
}
