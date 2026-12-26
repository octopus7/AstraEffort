import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.61,.59,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Three step greengrocer stand';
  const V=THREE.Vector3,Y=new V(0,1,0),pi=Math.PI;
  let seed=721;
  function rnd(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const noise=r=>(rnd()-.5)*2*r;
  const shade=(color,k=1)=>new THREE.Color(color).multiplyScalar(k);
  const finish=(name,roughness=.72,metalness=0,side=THREE.FrontSide)=>
    new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side});
  const wood=finish('Honey oak tray boards');
  const varnish=finish('Weathered green oil paint',.53,.1);
  const grain=finish('Late wood grain and knots',.8,0,THREE.DoubleSide);
  const iron=finish('Blackened iron corner straps',.53,.53);
  const metal=finish('Brass screw heads',.38,.57);
  const tomato=finish('Ripe tomato skin',.39);
  const onion=finish('Papery yellow onions',.62);
  const purple=finish('Aubergine skins',.35);
  const carrot=finish('Field washed carrot roots',.68);
  const pumpkin=finish('Ribbed autumn squash',.58);
  const greens=finish('Leafy greens and calyces',.71,0,THREE.DoubleSide);
  const oak=0xbc7439, honey=0xde9c53, end=0x98572f;
  const teal=0x26635c, worn=0x3a796c, strap=0x315050, gold=0xd7a259;
  const groups=[];
  let target;
  function group(name,y=0,z=0,tilt=0){
    const g=new THREE.Group();
    g.name=name;g.position.set(0,y,z);g.rotation.x=tilt;
    root.add(g);groups.push(g);target=g;
  }
  function add(g,m,c,x=0,y=0,z=0,rot=null){
    if(!g.attributes.color){
      const count=g.attributes.position.count,colors=[];
      const rgb=shade(c).toArray();
      for(let i=0;i<count;i++)colors.push(...rgb);
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    const o=new THREE.Mesh(g,m);
    o.position.set(x,y,z);
    if(rot?.isQuaternion)o.quaternion.copy(rot);
    else if(rot)o.rotation.set(...rot);
    target.add(o);
    return o;
  }
  function geometry(pos,uv,colors=null){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    return g;
  }
  // Small mitres at all eight corners join the bevel rails to flat plank faces.
  function board(m,c,x,y,z,w,h,d,b=.004,rot=null){
    const half=[w/2,h/2,d/2],pos=[],uv=[];
    const edge=Math.min(b,w*.27,h*.27,d*.27);
    const vertex=(signs,k)=>signs.map((v,i)=>v*(half[i]-(i===k?0:edge)));
    function face(list){
      const a=new V(...list[0]),p=new V(...list[1]),q=new V(...list[2]);
      if(p.sub(a).cross(q.sub(a)).dot(a)<0)list.reverse();
      for(let i=1;i<list.length-1;i++){
        pos.push(...list[0],...list[i],...list[i+1]);
        uv.push(0,0,1,i===1?0:1,i===1?1:0,1);
      }
    }
    for(let k=0;k<3;k++){
      const i=(k+1)%3,j=(k+2)%3;
      for(const a of [-1,1]){
        const s=[1,1,1];s[k]=a;
        face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>{s[i]=p;s[j]=q;return vertex(s,k);}));
        for(const p of [-1,1]){
          s[i]=p;s[j]=1;
          const v=[vertex(s,i),vertex(s,k)];
          s[j]=-1;v.push(vertex(s,k),vertex(s,i));face(v);
        }
      }
    }
    for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
      const s=[i,j,k];face([vertex(s,0),vertex(s,1),vertex(s,2)]);
    }
    return add(geometry(pos,uv),m,c,x,y,z,rot);
  }
  function beam(c,a,b,w,d,m=varnish){
    const p=new V(...a),q=new V(...b),v=q.clone().sub(p);
    return board(m,c,...p.lerp(q,.5).toArray(),w,v.length(),d,.006,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }
  function peg(m,c,a,b,r,R=r,n=8){
    const p=new V(...a),q=new V(...b),v=q.clone().sub(p);
    return add(new THREE.CylinderGeometry(R,r,v.length(),n),m,c,...p.lerp(q,.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }
  function screw(p,axis,sign,r=.008){
    const q=p.slice();q[axis]+=.005*sign;
    return peg(metal,gold,p,q,r,r*.85,6);
  }
  function ink(x,y,z,w,h,c){
    add(geometry([x-w,y,z,x-.36*w,y-h,z,x+w,y+.001,z,
      x-w,y,z,x+w,y+.001,z,x+.15*w,y+.57*h,z],
      [0,.5,.35,0,1,.5,0,.5,1,.5,.55,1]),grain,c);
  }
  const step=.36, tilt=.087, level=i=>.25+i*.294;
  group('Painted and braced oak trestles');
  for(const s of [-1,1]){
    const x=.652*s;
    for(const [z,h] of [[-.486,.837],[.462,.206]]){
      board(varnish,teal,x,h/2,z,.079,h,.077,.006);
      board(iron,strap,x,.035,z,.088,.07,.086,.005);
      screw([x+s*.044,.048,z],0,s,.011);
    }
    beam(worn,[x,.045,.403],[x,.708,-.477],.069,.089);
    beam(teal,[x,.105,-.476],[x,.429,.065],.052,.055);
    // The risers carry each tread above the raking rail, keeping its upper
    // edge below the trays even at the backs of the lower two steps.
    board(varnish,worn,x,.399,.064,.071,.219,.069);
    board(varnish,teal,x,.678,-.29,.071,.231,.069);
    for(const [y,z] of [[.188,.454],[.789,-.48],[.134,-.45],[.439,.051],[.588,-.29]]){
      peg(iron,strap,[x+s*.032,y,z],[x+s*.046,y,z],.023,.022,10);
      screw([x+s*.046,y,z],0,s,.014);
    }
    for(let i=0;i<3;i++){
      const y=level(i),z=step*(1-i);
      board(varnish,teal,x,y-.032,z,.078,.069,.349,.006,[tilt,0,0]);
      for(const dz of [-.116,.116])screw([x+s*.039,y-.038-dz*.087,z+dz],0,s,.011);
    }
  }
  for(const y of [.147,.744]){
    board(varnish,worn,0,y,-.487,1.298,.077,.056);
    for(const s of [-1,1])screw([s*.651,y,-.525],2,-1,.012);
  }
  for(const s of [-1,1]){
    beam(s===1?oak:end,[-.668*s,.104,-.525],[.668*s,.766,-.525],.059,.025,wood).position.z+=s*.014;
    for(const t of [-1,1])screw([.62*s*t,.435+.306*t,-.537+s*.014],2,-1,.012);
  }
  screw([0,.435,-.552],2,-1,.016);
  for(let i=0;i<3;i++){
    const y=level(i),z=step*(1-i);
    board(varnish,i===1?worn:teal,0,y-.054,z+.108,1.302,.077,.067,.004);
    board(varnish,worn,0,y-.085,z+.144,1.238,.009,.009,.002);
    for(const s of [-1,1]){
      peg(iron,strap,[s*.653,y-.047,z+.169],[s*.653,y-.047,z+.176],.018,.018,9);
      screw([s*.653,y-.047,z+.176],2,1,.011);
    }
  }

  function makeTray(i){
    group(['Low double tray','Middle double tray','High double tray'][i],level(i),step*(1-i),tilt);
    for(let k=0;k<4;k++)
      board(wood,k%2?end:oak,0,.012,(k-1.5)*.078,1.474,.024,.076,.003);
    // Front retainers, tall back rails, a central divider, and hand slots.
    for(const s of [-1,1]){
      const front=s===1,h=front?.047:.069,z=s*.158;
      for(let j=0;j<2;j++){
        const y=.012+h*(j+.5)+.005*j;
        board(wood,shade(j?honey:oak,.95+noise(.09)),0,y,z,1.548,h,.02,.003);
        for(let t=0;t<9;t++) {
          const x=noise(.592),w=.04+rnd()*.097;
          ink(x,y+noise(h*.32),z+s*.0103,w,.0008+rnd()*.0019,t%3===0?0xf1b86d:0x99512e);
        }
        if(j===0){
          const x=(i%2?-.34:.39)+noise(.09);
          ink(x,y,z+s*.0104,.043,.008,0x975330);
          ink(x,y,z+s*.0106,.023,.004,0x7f4327);
        }
      }
      board(wood,honey,0,.017+2*h,z,1.552,.014,.026,.003);
      board(wood,oak,.757*s,.053,0,.027,.097,.297);
      board(wood,honey,.757*s,.151,0,.027,.028,.297,.005);
      for(const side of [-1,1])board(wood,oak,.757*s,.119,side*.108,.027,.046,.083);
      board(wood,end,.735*s,.064,0,.019,.099,.279);
      for(const q of [-1,1]){
        const high=q===1?.119:.16;
        board(iron,strap,.747*s,high*.5,q*.17,.047,high,.008,.002);
        board(iron,strap,.774*s,high*.5,q*.141,.009,high,.06,.002);
        for(const y of [.026,high-.03]){
          screw([.747*s,y,q*.174],2,q);
          screw([.778*s,y,q*.136],0,s);
        }
      }
    }
    board(wood,honey,0,.082,0,.025,.134,.299,.004);
    board(iron,strap,0,.063,.171,.031,.108,.008,.002);
    for(const y of [.035,.087])screw([0,y,.175],2,1);
  }
  // Lobed profiles use a local vertical axis so shoulders and stalks can
  // share the same rotation when the vegetables are laid across a tray.
  function fruit(material,p,rotation,profile,n,base,scale=1,ribs=0,ripple=.04,bend=0){
    const g=new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r*scale,y*scale)),n);
    const v=g.attributes.position,colors=[];
    const tiltHue=1+noise(.09);
    for(let i=0;i<v.count;i++){
      const j=i%profile.length,t=j/(profile.length-1);
      const a=pi*2*Math.floor(i/profile.length)/n;
      const rib=ribs?Math.cos(a*ribs):0,variation=1+ripple*rib;
      v.setXYZ(i,v.getX(i)*variation+bend*t*t*scale,v.getY(i),v.getZ(i)*variation);
      const col=shade(base,tiltHue*profile[j][2]*(1+.055*Math.cos(a+.4)+ripple*1.7*rib));
      colors.push(...col.toArray());
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    // Match shade across the lathe's shared seam.
    for(let j=0;j<profile.length;j++){
      const end=n*profile.length+j,normal=g.attributes.normal;
      const avg=new V().fromBufferAttribute(normal,j).add(new V().fromBufferAttribute(normal,end)).normalize();
      normal.setXYZ(end,...avg.toArray());normal.setXYZ(j,...avg.toArray());
    }
    add(g,material,base,...p,rotation);
  }
  function local(p,rotation,scale) {
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation));
    return (x,y,z)=>new V(x,y,z).multiplyScalar(scale).applyQuaternion(q).add(new V(...p)).toArray();
  }
  function sprig(c,origin,mid,end,width,axis){
    const a=new V(...mid),d=new V(...axis).multiplyScalar(width);
    const l=a.clone().sub(d).toArray(),r=a.clone().add(d).toArray();
    const center=a.add(new V(0,.003,0)).toArray();
    add(geometry([...origin,...l,...center,...l,...end,...center,...center,...end,...r,...origin,...center,...r],
      [.5,0,0,.52,.5,.5,0,.52,.5,1,.5,.5,.5,.5,.5,1,1,.52,.5,0,.5,.5,1,.52]),greens,c);
  }
  function tomatoes(x,y,z,s,i){
    const rot=[noise(.49),noise(1.4),noise(.4)];
    const rel=local([x,y,z],rot,s);
    fruit(tomato,[x,y,z],rot,[[-.046,0,.56],[-.04,.032,.68],[-.023,.051,.85],[.007,.057,1],
      [.032,.047,1.08],[.044,.026,1.04],[.037,0,.83]],10,i%3===0?0xdb3b1d:0xbd271d,s,5,.026);
    for(let k=0;k<5;k++){
      const a=pi*2*k/5;
      sprig(0x47742b,rel(0,.043,0),rel(.015*Math.sin(a),.047,.015*Math.cos(a)),
        rel(.039*Math.sin(a),.041,.039*Math.cos(a)),.006,[Math.cos(a),0,-Math.sin(a)]);
    }
    peg(greens,0x5e7b30,rel(0,.038,0),rel(.005,.058,.003),.004,.003,5);
  }
  function onions(x,y,z,s,i){
    const rot=[noise(.48),noise(.8),noise(.39)];
    const rel=local([x,y,z],rot,s);
    fruit(onion,[x,y,z],rot,[[-.051,0,.63],[-.044,.028,.66],[-.018,.049,.87],[.008,.052,1],
      [.031,.043,1.13],[.053,.018,1.19],[.066,.008,.76],[.069,0,.7]],10,i%3===0?0xd78b34:0xe8ba69,s,5,.034);
    peg(onion,0xb28242,rel(0,.06,0),rel(.006,.082,-.005),.009,.003,5);
  }
  function produceHeap(offset,kind){
    for(let j=0;j<4;j++)for(let i=0;i<(j<2?6:5);i++){
      const n=j<2?6:5;
      kind(offset+(i-(n-1)*.5)*.115+noise(.008),j<2?.069:.136+noise(.009),
        (j%2?-.059:.059)+noise(.009),.97+noise(.083),i+j);
    }
    for(const i of [-1,0,1])
      kind(offset+i*.127+noise(.013),.202+noise(.011),noise(.009),.9+noise(.07),i);
  }
  makeTray(0);
  produceHeap(-.372,tomatoes);
  produceHeap(.372,onions);
  makeTray(1);
  for(let layer=0;layer<2;layer++)for(let i=0;i<6-layer;i++){
    const p=[-.372+(i-2.5+layer*.5)*.113+noise(.008),.1+layer*.082+noise(.008),noise(.019)];
    const rot=[-1.1+noise(.18),.12+noise(.14),noise(.21)],s=.96+noise(.08),rel=local(p,rot,s);
    fruit(purple,p,rot,[[-.12,0,.6],[-.112,.034,.67],[-.087,.053,.81],[-.043,.057,.98],
      [.001,.05,1.09],[.062,.032,1.16],[.081,.025,.9],[.09,0,.75]],10,i%3?0x5d3766:0x453461,s,0,0,.02);
    peg(greens,0x52783e,rel(.016,.064,0),rel(.022,.094,0),.032,.012,7);
    peg(greens,0x66844b,rel(.021,.086,0),rel(.031,.126,.007),.012,.006,6);
    for(let k=0;k<4;k++){
      const a=k*pi/2;
      sprig(0x568046,rel(.022,.091,0),rel(.018+.027*Math.sin(a),.076,.027*Math.cos(a)),
        rel(.013+.04*Math.sin(a),.046,.04*Math.cos(a)),.013,[Math.cos(a),0,-Math.sin(a)]);
    }
  }
  for(let layer=0;layer<2;layer++)for(let i=0;i<8-layer;i++){
    const p=[.372+(i-3.5+layer*.5)*.083+noise(.006),.098+.059*layer+noise(.008),noise(.016)];
    const rot=[-1.05+noise(.135),-.08+noise(.15),noise(.16)],s=1+noise(.106),rel=local(p,rot,s);
    fruit(carrot,p,rot,[[-.134,0,.8],[-.106,.011,.86],[-.052,.021,.91],[.039,.036,1],
      [.071,.039,1.08],[.09,.03,1.13],[.094,0,.85]],8,i%2?0xe25017:0xf0781d,s,0,0,.006);
    // Fine shoulders where the carrot roots branched.
    for(const h of [-.028,.001,.028]){
      const u=h+noise(.009),t=(u+.052)/.091,r=.021+t*.015;
      const d=(4+5*t)*.006/36;
      const line=(v,dy)=>rel(d+r*v,u+dy,r*(1-.4142*Math.abs(v))+.0006);
      const a=line(-.28+noise(.14),0),b=line(0,-.0016),c=line(.46+noise(.16),0),e=line(0,.0017);
      add(geometry([...a,...b,...e,...e,...b,...c],[0,.5,.5,0,.5,1,.5,1,.5,0,1,.5]),grain,0xb14920);
    }
    for(let k=0;k<4;k++){
      const a=k*pi/2+noise(.22);
      const px=Math.sin(a),pz=Math.cos(a);
      sprig(k%2?0x4a8534:0x749d41,rel(.005,.084,0),rel(.029*px,.132,.029*pz),
        rel(.05*px,.17+noise(.023),.05*pz),.015,[pz,.2,-px]);
    }
  }
  makeTray(2);
  function squash(x,y,z,s){
    const p=[x,y,z],rot=[noise(.28),noise(.88),noise(.23)],rel=local(p,rot,s);
    fruit(pumpkin,p,rot,[[-.086,0,.46],[-.085,.055,.62],[-.064,.089,.84],[-.027,.105,1],
      [.025,.106,1.03],[.067,.088,1.17],[.082,.048,1.13],[.07,0,.88]],24,0xd67821,s,8,.095);
    peg(greens,0x826834,rel(0,.061,0),rel(.014,.105,0),.022*s,.013*s,7);
    peg(greens,0x75823c,rel(.014,.099,0),rel(.007,.128,.011),.013*s,.01*s,7);
  }
  for(let i=0;i<3;i++)squash(-.603+i*.227,.112,-.022,.985+noise(.036));
  for(let i=0;i<2;i++)squash(-.493+i*.228+noise(.01),.203,.054,.78+noise(.032));
  function cabbage(x,y,z,s){
    const p=[x,y,z];
    fruit(greens,p,[0,0,0],[[-.09,0,.57],[-.078,.046,.71],[-.044,.079,.89],[.006,.086,1.02],
      [.045,.073,1.17],[.071,.05,1.23],[.082,0,1.33]],12,0x9bb759,s,6,.028);
    for(let i=0;i<8;i++){
      const a=i*2.4+noise(.16),inner=i<3;
      const radius=(inner?.089:.112)*s,h=(inner?.18:.148)*s;
      const center=shade(inner?0x93b349:0x538247,1+noise(.14));
      const verts=[],c=[],uv=[],indices=[];
      for(let j=0;j<=5;j++)for(let k=0;k<=6;k++){
        const t=j/5,u=k/3-1,angle=a+u*(.47+.5*Math.sin(pi*t));
        const r=radius*(.45+.53*Math.sin(t*pi*.74)+(inner?-.6:-.095)*t*t+.051*Math.sin(u*6+i)*t*t);
        verts.push(x+Math.sin(angle)*r,y-.08*s+h*t-.012*s*u*u+.005*Math.cos(9*u+i)*t,z+Math.cos(angle)*r);
        uv.push(k/6,t);
        const col=center.clone().multiplyScalar(.49+.58*t).lerp(new THREE.Color(0xc8d97a),k===3?.41:.02);
        c.push(...col.toArray());
        if(j<5&&k<6){
          const m=j*7+k;
          indices.push(m,m+1,m+7,m+1,m+8,m+7);
        }
      }
      const leaf=new THREE.BufferGeometry();
      leaf.setIndex(indices);
      leaf.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      leaf.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      leaf.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      leaf.computeVertexNormals();
      add(leaf,greens,0xffffff);
    }
  }
  for(let i=0;i<3;i++)cabbage(.146+i*.231,.115,-.029,1.04);
  for(let i=0;i<2;i++)cabbage(.256+i*.236,.219,.033,.9);
  // Each loaded tray remains a lift-out group. Batch by material inside it so
  // the feet, grain, fixings and loose produce do not each consume a draw call.
  for(const g of groups){
    g.position.z+=.004765;
    const parts=new Map();
    for(const m of g.children){
      m.updateMatrix();
      const src=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
      src.applyMatrix4(m.matrix);
      if(!parts.has(m.material))parts.set(m.material,[]);
      parts.get(m.material).push(src);
    }
    g.clear();
    for(const [mat,list] of parts){
      const m=new THREE.Mesh(mergeGeometries(list,false),mat);
      m.name=mat.name;
      g.add(m);
    }
  }
  return root;
}
