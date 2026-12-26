import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Wall-mounted hand-wound barber pole. The drum and its glazed sleeve are
// separate solids. The helical bands are modelled at the winding key's rest pose.
export const view=[.91,.204,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Clockwork barber pole';
  const bins=new Map(),pi=Math.PI,tau=2*pi;
  function make(name,color,metalness,roughness,more={}){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,...more});
    m.name=name;return m;
  }
  const iron=make('Blued cast iron',0x233944,.45,.45),
    old=make('Oil blackened iron',0x1a2c32,.44,.49),
    edge=make('Polished iron edges',0x4b6871,.52,.37),
    casing=make('Midnight blue enamel',0x173e54,.32,.27),
    copper=make('Spun burnished copper',0xb8623b,.64,.34),
    brass=make('Lathe turned brass',0xe4a74c,.71,.296),
    gold=make('Gilt pinstriping',0xffcf70,.63,.31),
    aged=make('Aged brass fittings',0x966039,.61,.42),
    enamel=make('Opaline porcelain',0xffebbe,.11,.218),
    ivory=make('Warm white lacquer',0xfff3d8,.065,.295),
    red=make('Vermilion lacquer',0xcd2837,.085,.27),
    blue=make('Ultramarine lacquer',0x235ca4,.095,.25),
    sleeve=make('Cylinder glass',0xbdedef,.14,.129,{transparent:true,opacity:.081,depthWrite:false}),
    glint=make('Reflected daylight',0xf3ffff,.06,.17,{transparent:true,opacity:.309,depthWrite:false});
  const Z=.111;
  function add(g,m,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);
    g.translate(x,y,z);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  function spin(m,lo,profile,sides=40,x=0,z=Z,rx=0,rz=0){
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),sides);
    add(g,m,x,lo,z,rx,0,rz);
  }
  function boss(m,x,y,z,r,d,n=12,axis='z'){
    add(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function ball(m,x,y,z,a,b=a,c=a,n=14){
    add(new THREE.SphereGeometry(1,n,8).scale(a,b,c),m,x,y,z);
  }
  function flange(m,outline,x,y,z,d,b=.003,ry=0){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:1});
    add(g.translate(0,0,-d/2),m,x,y,z,0,ry);
  }
  // Scalloped mounting escutcheon, bevelled reveal and slotted fixings.
  const side=[[0,.564],[.024,.552],[.045,.521],[.044,.501],[.074,.478],[.078,.445],[.069,.411],
    [.045,.392],[.045,.346],[.035,.339],[.035,-.339],[.045,-.346],[.045,-.392],[.069,-.411],
    [.078,-.445],[.074,-.478],[.044,-.501],[.045,-.521],[.024,-.552],[0,-.564]];
  const shield=[...side,...side.slice(1,-1).reverse().map(([a,b])=>[-a,b])];
  for(const [m,z,d,k] of [[iron,-.252,.028,1],[edge,-.233,.012,.957],[old,-.223,.012,.832]]){
    flange(m,shield.map(([x,y])=>[k*x,k*y]),0,.593,z,d,.003);
  }
  for(const y of [.075,1.111]){
    boss(aged,0,y,-.219,.022,.027);
    boss(brass,0,y,-.202,.015,.014,6);
  }
  for(const s of [-1,1]){
    for(const y of [.15,1.036]){
      boss(edge,s*.05,y,-.215,.018,.027);
      boss(brass,s*.05,y,-.196,.012,.016,6);
    }
    boss(edge,.024*s,.593,-.216,.007,.664,8,'y');
  }
  function bracket(points,w,d,m){
    const curve=new THREE.CatmullRomCurve3(points.map(([z,y])=>new THREE.Vector3(-z,y,0)));
    const pts=[],n=points.length*3;
    for(let i=0;i<=n;i++){
      const p=curve.getPoint(i/n),t=curve.getTangent(i/n);
      pts.push([p.x+t.y*w/2,p.y-t.x*w/2]);
      pts.unshift([p.x-t.y*w/2,p.y+t.x*w/2]);
    }
    flange(m,pts,0,0,0,d,.002,pi/2);
  }
  // Two opposed swan-neck braces support the clock barrel and upper bearing.
  for(const s of [-1,1]){
    const y=.593+s*.422;
    spin(iron,y,[[.045,0],[.045,.024],[.031,.03],[.024,.044],[.022,.147],[.028,.16],[.029,.191],[0,.191]],16,0,-.229,pi/2);
    for(const z of [-.198,-.095,-.059])boss(aged,0,y,z,z===-.198?.04:.03,.01,18);
    bracket([[-.218,y-s*.252],[-.202,y-s*.218],[-.172,y-s*.147],[-.135,y-s*.085],
        [-.096,y-s*.042],[-.055,y-s*.018]],.025,.031,iron);
    bracket([[-.213,y-s*.191],[-.211,y-s*.116],[-.19,y-s*.061],[-.156,y-s*.032],[-.112,y-s*.026],
        [-.094,y-s*.05],[-.115,y-s*.07]],.014,.029,edge);
    boss(brass,0,y-s*.07,-.115,.014,.043,14,'x');
    boss(aged,0,y-s*.244,-.214,.033,.024,12);
  }
  // Spring barrel, winding arbor and acorn drop.
  spin(aged,0,[[0,0],[.012,.003],[.03,.017],[.034,.029],[.034,.039],[.025,.055],
    [.031,.066],[.047,.073],[.047,.081],[.032,.09],[0,.09]],24);
  spin(brass,0,[[.029,.041],[.038,.044],[.039,.05],[.027,.057]],24);
  spin(copper,0,[[.043,.078],[.074,.087],[.098,.099],[.122,.116],[.135,.132],[.144,.152],[0,.152]]);
  spin(casing,0,[[.136,.127],[.149,.131],[.151,.138],[.151,.202],[.141,.215],[.135,.231],[0,.231]]);
  spin(brass,0,[[.147,.127],[.154,.131],[.154,.14],[.15,.143]]);
  for(const y of [.151,.193])spin(gold,y,[[.149,0],[.152,.001],[.152,.004],[.149,.005]]);
  for(let i=0;i<12;i++){
    if(i===3)continue;
    const a=tau*i/12;
    ball(brass,.15*Math.sin(a),.172,Z+.15*Math.cos(a),.006,.006,.006,8);
  }
  spin(aged,.172,[[.022,0],[.022,.009],[.016,.013],[.016,.022],[.012,.027],[.012,.032],[0,.032]],
       18,.145,Z,0,-pi/2);
  spin(brass,.172,[[.008,0],[.008,.037],[.013,.04],[.013,.052],[.006,.058],[0,.058]],14,.171,Z,0,-pi/2);
  for(const s of [-1,1]){
    add(new THREE.TorusGeometry(.017,.0055,8,20).scale(1.26,1,1),brass,.237,.172+s*.018,Z);
  }
  // Turned retaining bands and felt seals at both ends of the rotating drum.
  for(const s of [-1,1]){
    const offset=s===1?.958:.228;
    function lip(m,P){
      const list=P.map(([r,v])=>[r,-s*v]);
      spin(m,offset,s===1?list.reverse():list);
    }
    lip(copper,[[.141,-.029],[.16,-.026],[.163,-.02],[.162,-.003],[.15,.004],[.137,.011],[.122,.011],[.122,-.028]]);
    lip(brass,[[.159,-.019],[.166,-.015],[.166,-.009],[.164,-.006],[.161,-.006]]);
    lip(old,[[.132,.003],[.135,.012],[.132,.019],[.105,.019],[.105,0]]);
    lip(gold,[[.131,.009],[.138,.01],[.138,.014],[.135,.017],[.131,.017]]);
  }
  // The ribbon geometry closes exactly around the cylinder, with continuous
  // radial normals across all four colour changes and square-cut ends.
  function stripe(m,u0,u1){
    const r=.112,nu=16,nv=76,positions=[],normals=[],indices=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const t=j/nv,a=tau*(u0+(u1-u0)*i/nu+2.348*t-.043);
      const c=Math.cos(a),s=Math.sin(a);
      positions.push(r*s,.232+.722*t,r*c);
      normals.push(s,0,c);
      const k=j*(nu+1)+i;
      if(i<nu&&j<nv)indices.push(k,k+1,k+nu+1,k+nu+1,k+1,k+nu+2);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setIndex(indices);
    add(g,m,0,0,Z);
  }
  stripe(red,0,.248);stripe(ivory,.248,.523);stripe(blue,.523,.745);stripe(ivory,.745,1);
  add(new THREE.CylinderGeometry(.125,.125,.715,56,1,true),sleeve,0,.593,Z);
  function reflection(a,b,y,h){
    const g=new THREE.CylinderGeometry(.126,.126,h,4,8,true,a,b);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const q=p.getY(i)/h+.5,f=Math.sin(q*pi);
      const t=a+b*(.5+((i%5)/4-.5)*(.11+.89*Math.sqrt(Math.max(0,f))))+.014*Math.sin(q*pi);
      p.setXYZ(i,Math.sin(t)*.126,p.getY(i),Math.cos(t)*.126);
    }
    add(g,glint,0,y,Z);
  }
  for(const a of [-1.49,.095,1.803,3.615]){
    reflection(a,.075,.632,.549);
    reflection(a+.099,.023,.711,.32);
  }
  for(const s of [-1,1]){
    boss(aged,s*.112,.593,Z-.082,.006,.749,10,'y');
    for(const y of [.256,.93])boss(brass,s*.112,y,Z-.082,.01,.049,10,'y');
  }
  // Spun hood, gasket, porcelain ball and trimmed finial.
  spin(casing,0,[[0,.973],[.148,.973],[.151,.982],[.151,1.018],[.144,1.029],[.125,1.052],[0,1.052]]);
  for(const h of [.991,1.01])spin(gold,h,[[.149,0],[.152,.002],[.152,.005],[.15,.006]]);
  spin(brass,0,[[.146,1.026],[.159,1.027],[.163,1.033],[.163,1.041],[.156,1.047],[.143,1.047]]);
  spin(copper,0,[[.155,1.041],[.151,1.055],[.136,1.07],[.11,1.087],[.073,1.102],[.054,1.106],[.047,1.113],[0,1.113]]);
  spin(aged,0,[[.05,1.101],[.063,1.105],[.063,1.119],[.042,1.131],[0,1.131]],24);
  spin(gold,0,[[.061,1.114],[.066,1.117],[.066,1.123],[.052,1.129]],24);
  ball(enamel,0,1.177,Z,.079,.079,.079,32);
  spin(brass,0,[[.021,1.248],[.027,1.254],[.027,1.26],[.015,1.264],[.013,1.277],[0,1.29]],20);
  for(const [m,pieces] of bins)root.add(new THREE.Mesh(mergeGeometries(pieces),m));
  return root;
}
