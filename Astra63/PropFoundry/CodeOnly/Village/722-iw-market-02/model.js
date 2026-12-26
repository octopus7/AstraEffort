import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.416,.627,1];

export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  root.name='Fishmonger’s iced counter';
  let seed=722;
  const random=()=>{seed=seed*16807%2147483647; return seed/2147483647;};
  const mat=(name,color,metalness=.12,roughness=.48)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const oak=mat('Waxed golden oak',0xb76835);
  const honey=mat('Exposed honey coloured end grain',0xd18a49);
  const brown=mat('Chestnut fillets',0x804428);
  const green=mat('Bottle green painted trestle',0x1c5754,.23);
  const mint=mat('Worn paint edges',0x3b7770,.24);
  const iron=mat('Dark wrought iron',0x334249,.57);
  const tin=mat('Pale galvanised liner',0x9eada9,.6,.38);
  const brass=mat('Old brass fittings',0xe1a34f,.67,.33);
  const copper=mat('Copper drain fittings',0x995330,.6,.38);
  const bone=mat('Cream enamel',0xffe6b7,.18,.35);
  const red=mat('Oxblood enamel',0xa63729,.27,.36);
  const slush=mat('Blue ice in shade',0x81b8c4,.07,.34);
  const frost=mat('Freshly chipped ice',0xffffff,.13,.23);frost.vertexColors=true;
  const skin=mat('Pearly wet scales',0xffffff,.28,.38);skin.vertexColors=true;
  const navy=mat('Mackerel blue markings',0x14465c,.28,.29);
  const azure=mat('Blue grey fin rays',0x398599,.24,.38);
  const ruby=mat('Sea bream crimson fins',0xc13e31,.17,.37);
  const rose=mat('Salmon pink rays',0xff9770,.13,.36);
  const black=mat('Glossy fish pupils',0x111923,.12,.16);
  const cream=mat('Fish eye silver',0xfdf0c5,.29,.29);
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  function mesh(g,geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);
    o.position.set(x,y,z);g.add(o);return o;
  }
  function box(g,m,x,y,z,w,h,d,r=.004){
    return mesh(g,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(g,m,a,b,r,t=r,n=10){
    const p=new V(...a),q=new V(...b),c=p.clone().lerp(q,.5);
    const o=mesh(g,new THREE.CylinderGeometry(t,r,p.distanceTo(q),n),m,c.x,c.y,c.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());
    return o;
  }
  function tube(g,m,path,r,n=10,s=6){
    return mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p=>new V(...p))),n,r,s,false),m);
  }
  function dome(g,m,x,y,z,r){
    const o=mesh(g,new THREE.SphereGeometry(r,8,5),m,x,y,z);o.scale.z=.55;return o;
  }
  function geometry(points,idx,uv,rgb){
    const geo=new THREE.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(rgb)geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();return geo;
  }
  function combine(g) {
    const sets=new Map();
    for(const o of [...g.children]){
      if(!o.isMesh)continue;
      o.updateMatrix();
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      geo.applyMatrix4(o.matrix);
      if(!sets.has(o.material))sets.set(o.material,[]);
      sets.get(o.material).push(geo);
      g.remove(o);
    }
    for(const [m,parts] of sets) {
      const geo=parts.length===1?parts[0]:mergeGeometries(parts);
      const o=mesh(g,geo,m);
      o.name=m.name;
    }
  }
  // A raised slatted rack keeps the bottom stretchers off a wet market floor.
  const stand=group(root,'Pegged oak trestle');
  const slope=.279, center=.875;
  const heightAt=z=>center-z*Math.tan(slope)-.14;
  for(const k of [-1,1]) for(const j of [-1,1]){
    const x=.658*k,z=.307*j,h=heightAt(z);
    box(stand,green,x,h*.5+.035,z,.092,h+.07,.105,.009);
    box(stand,iron,x,.043,z,.103,.086,.116,.008);
    box(stand,mint,x,.091,z,.111,.022,.124,.004);
    box(stand,brown,x,h-.017,z,.12,.16,.133,.008);
    box(stand,honey,x,h-.087,z,.132,.029,.142);
    dome(stand,brass,x,.053,z+.057*j,.01);
    box(stand,mint,x+.037*k,.328,z+.044*j,.018,.394,.019,.004);
  }
  for(const k of [-1,1]){
    box(stand,green,0,.183,k*.306,1.301,.072,.074);
    box(stand,green,k*.658,.18,0,.075,.069,.615);
    box(stand,oak,0,heightAt(.303*k)-.037,k*.307,1.328,.13,.077);
    box(stand,green,k*.658,.667,0,.087,.152,.634).rotation.x=slope;
    const beam=box(stand,green,k*.658,.421,0,.067,.075,.672);
    beam.rotation.x=.663;
    for(const h of [.171,.575])dome(stand,brass,k*.658,h,.362,.012);
  }
  for(let i=0;i<5;i++)box(stand,i%2?oak:honey,0,.232,(i-2)*.11,1.235,.033,.102,.005);
  for(const k of [-1,1]){
    const cross=box(stand,green,0,.466,-.308+.025*k,1.359,.065,.048,.006);
    cross.rotation.z=k*.348;
  }
  dome(stand,brass,0,.466,-.256,.02);
  // Pegged knee braces facing the customer.
  for(const k of [-1,1]){
    box(stand,green,k*.498,.431,.302,.344,.068,.067,.006).rotation.z=-k*.76;
    box(stand,iron,.394*k,.544,.344,.089,.068,.011,.003);
    dome(stand,brass,.394*k,.545,.352,.014);
  }
  combine(stand);
  // The entire ice chest tilts towards the front drain. Brass swinging handles
  // are separate assemblies, with their local origin on the hinge pins.
  const tray=group(root,'Sloping zinc lined display chest',0,center,0);
  tray.rotation.x=slope;
  box(tray,brown,0,-.142,0,1.546,.047,.85,.008);
  box(tray,iron,0,-.122,0,1.59,.037,.886,.007);
  for(const sign of [-1,1]){
    const z=.432*sign;
    box(tray,oak,0,-.073,z,1.595,.102,.052,.006);
    box(tray,honey,0,.016,z,1.6,.075,.056,.007);
    box(tray,green,0,.062,z,1.648,.064,.073,.008);
    box(tray,mint,0,.092,z,1.645,.015,.075,.004);
    box(tray,tin,0,.099,.405*sign,1.561,.013,.024,.004);
    box(tray,oak,.776*sign,-.038,0,.054,.177,.875,.006);
    box(tray,green,.785*sign,.061,0,.074,.064,.876,.007);
    box(tray,mint,.785*sign,.091,0,.076,.017,.877,.004);
    box(tray,tin,.748*sign,.099,0,.026,.013,.806,.004);
    for(const j of [-1,1]){
      box(tray,iron,.745*j,-.032,.46*sign,.097,.214,.021);
      box(tray,iron,.805*sign,-.032,.383*j,.019,.213,.118);
      for(const y of [-.091,.018]){
        dome(tray,brass,.745*j,y,.471*sign,.0125);
        rod(tray,brass,[.813*sign,y,.382*j],[.822*sign,y,.382*j],.011);
      }
      for(let i=0;i<4;i++){
        const x=(.09+.126*i)*j;
        const h=-.049-.009*(i%3)+.008*random();
        box(tray,brown,x,h,sign*.458,.071+.058*random(),.002,.001,0);
      }
    }
    for(const x of [-.44,.44]){
      box(tray,green,x,-.037,sign*.461,.06,.19,.014);
      for(const y of [-.091,.015])dome(tray,brass,x,y,.469*sign,.0095);
    }
    const mount=group(tray,'Forged handle mount',.817*sign,.012,0);
    mount.rotation.y=sign*pi/2;
    for(const k of [-1,1]){
      box(mount,iron,.119*k,-.023,0,.055,.09,.025,.007);
      rod(mount,brass,[.097*k,0,.015],[.14*k,0,.015],.019);
      dome(mount,brass,k*.12,-.048,.014,.008);
    }
    const pull=group(mount,'Hinged side carrying handle',0,0,.017);
    tube(pull,iron,[[-.12,0,0],[-.124,-.045,.022],[-.09,-.097,.025],[0,-.102,.026],[.09,-.097,.025],[.124,-.045,.022],[.12,0,0]],.01,16);
    rod(pull,brass,[-.069,-.101,.026],[.069,-.101,.026],.016);
    combine(pull);combine(mount);
  }
  // A small enamel fish badge, riveted through the front boards.
  const badge=group(tray,'Enamelled fish trade mark',0,-.027,.462);
  for(const [m,z,s] of [[brass,.003,.215],[red,.014,.203]]){
    const plate=rod(badge,m,[0,0,z],[0,0,z+.014],s,s,32);plate.scale.z=.415;
  }
  const fishOutline=[[-.118,.042],[-.065,.017],[-.018,.042],[.047,.042],[.094,.021],[.126,0],[.1,-.018],[.036,-.043],[-.018,-.041],[-.062,-.017],[-.12,-.042],[-.103,0]];
  const outline=new THREE.Shape(fishOutline.map(p=>new THREE.Vector2(...p)));
  outline.closePath();
  mesh(badge,new THREE.ExtrudeGeometry(outline,{depth:.006,bevelSegments:1,bevelSize:.002,bevelThickness:.002}),bone,0,0,.028);
  dome(badge,red,.079,.009,.035,.008);
  for(const k of [-1,1])dome(badge,brass,.176*k,0,.03,.009);
  combine(badge);
  rod(tray,copper,[.588,-.063,.452],[.588,-.063,.497],.032);
  tube(tray,brass,[[.588,-.063,.49],[.588,-.069,.52],[.588,-.107,.536],[.588,-.165,.536]],.017,10,10);
  rod(tray,copper,[.588,-.145,.536],[.588,-.169,.536],.023);
  rod(tray,iron,[.588,-.17,.536],[.588,-.172,.536],.016);
  box(tray,tin,0,-.038,0,1.511,.163,.825,.01);
  box(tray,slush,0,.043,0,1.492,.067,.802,.011);
  combine(tray);

  // Faceted chips have darker submerged sides and near white freshly cut faces.
  const catchOfDay=[
    [-.615,-.032,.599,-.093,false,.107],[-.449,.031,.658,-.113,false,.059],
    [-.271,-.027,.613,-.156,false,.134],[-.087,.016,.636,-.071,false,.049],
    [.117,.032,.558,.065,true,-.056],[.349,-.034,.59,.148,true,-.094],
    [.582,.033,.564,.122,true,-.116]
  ];
  function contact(x,z){
    let value=1;
    for(const [fx,fz,len,angle,isRed,bend] of catchOfDay){
      const u=((x-fx)*Math.sin(angle)+(z-fz)*Math.cos(angle))/len;
      const v=((x-fx)*Math.cos(angle)-(z-fz)*Math.sin(angle))/len-bend*(u-.23)**2;
      const body=Math.hypot((u-.071)/.445,v/(isRed?.211:.155));
      const tail=Math.hypot((u+.417)/.178,v/(isRed?.218:.159));
      value=Math.min(value,.47+.53*THREE.MathUtils.smoothstep(Math.min(body,tail),.67,1.37));
    }
    return value;
  }
  const icePoints=[],iceIndices=[],iceUV=[],iceRGB=[];
  function chip(x,z,r,y){
    const n=5,offset=icePoints.length/3,angle=random()*6.28;
    const base=new THREE.Color().setHSL(.505+random()*.056,.3+.29*random(),.398+.264*random());
    const topColour=base.clone().lerp(new THREE.Color(0xe5faff),.21+random()*.63);
    const h=r*(.64+random()*.63),sx=.88+.33*random();
    for(const top of [false,true])for(let i=0;i<n;i++){
      const a=angle+i*2*pi/n,rad=r*(top?.64:1)*(.76+.36*random());
      const u=rad*Math.sin(a),v=rad*Math.cos(a)*sx;
      const shade=contact(x+u,z+v);
      const cap=.118+.05*THREE.MathUtils.smoothstep(shade,.82,1);
      icePoints.push(x+u,Math.min(cap,y+(top?h*(.72+.37*random()):-.012)),z+v);
      iceUV.push(x+u,z+v);
      const col=(top?topColour:base).clone().multiplyScalar((.84+.16*random())*shade);
      iceRGB.push(col.r,col.g,col.b);
    }
    for(let i=0;i<n;i++){
      const p=offset+i,q=offset+(i+1)%n;
      iceIndices.push(p,q,p+n,p+n,q,q+n);
      if(i>0&&i<n-1)iceIndices.push(offset+n,p+n,q+n,offset,q,p);
    }
  }
  for(let i=-12;i<=12;i++)for(let j=-6;j<=6;j++) {
    const x=i*.058+random()*.018-.009,z=j*.06+random()*.019-.01;
    chip(x,z,.034+.022*random(),.08);
  }
  for(let i=0;i<65;i++)chip((random()-.5)*1.39,(random()-.5)*.723,.017+.023*random(),.089);
  const iceGeo=geometry(icePoints,iceIndices,iceUV,iceRGB).toNonIndexed();
  iceGeo.computeVertexNormals();
  mesh(tray,iceGeo,frost).name='Bed of broken harbour ice';

  // The dorsal side faces local -X. Section radius and a small transverse bow
  // place the fins, eyes and gill covers on the actual surface of each fish.
  function fish(x,z,length,heading,isRed,curve){
    const animal=group(tray,isRed?'Vermilion sea bream':'Atlantic mackerel',x,.125,z);
    animal.rotation.y=heading;
    const w=isRed?.189:.119;
    const seam=isRed?ruby:navy,web=isRed?rose:azure;
    const rings=[[-.351,.11],[-.302,.161],[-.248,.315],[-.193,.53],[-.119,.76],[-.04,.93],[.073,1],[.164,.975],[.252,.874],[.32,.745],[.381,.588],[.435,.418],[.479,.183],[.497,.055]];
    const n=16,points=[],colours=[],idx=[],uv=[];
    function at(u){
      for(let i=1;i<rings.length;i++){
        const [z1,r1]=rings[i];
        if(z1>=u){
          const [z0,r0]=rings[i-1];
          return r0+(r1-r0)*(u-z0)/(z1-z0);
        }
      }
      return .045;
    }
    const bow=u=>curve*(u-.23)**2;
    const depth=isRed?.555:.73;
    function skinPoint(s,u,lift=0) {
      const r=w*at(u);
      return [length*(s*r+bow(u)),length*depth*r*Math.sqrt(Math.max(0,1-s*s))+lift,length*u];
    }
    const dark=new THREE.Color(isRed?0x95232a:0x122a49);
    const stripe=new THREE.Color(isRed?0xe03926:0x166178);
    const flank=new THREE.Color(isRed?0xf87044:0x73adb8);
    const belly=new THREE.Color(isRed?0xffcb9e:0xeae7cf);
    for(let i=0;i<rings.length;i++){
      const [u,r]=rings[i];
      for(let j=0;j<=n;j++){
        const a=2*pi*j/n,s=Math.cos(a);
        points.push((bow(u)+s*w*r)*length,w*depth*r*Math.sin(a)*length,u*length);
        const c=s<-.63?dark.clone().lerp(stripe,(s+1)/.37):s<0?stripe.clone().lerp(flank,(s+.63)/.63):flank.clone().lerp(belly,Math.sqrt(s));
        if(u>.32)c.lerp(isRed?stripe:dark,(u-.32)*1.32);
        c.multiplyScalar(1+.055*Math.sin(i*1.56+j*.8));
        colours.push(c.r,c.g,c.b);uv.push(j/n,u+.5);
        if(i>0&&j>0){
          const p=i*(n+1)+j;
          idx.push(p-n-2,p-n-1,p-1,p-n-1,p,p-1);
        }
      }
    }
    for(const k of [0,rings.length-1]){
      const a=k*(n+1);
      for(let j=1;j<n-1;j++)idx.push(a,a+j+(k?0:1),a+j+(k?1:0));
    }
    mesh(animal,geometry(points,idx,uv,colours),skin).name='Silvered flank';
    // Extruded paired tail lobes and the raked fins lie across the ice.
    function fin(m,shape,y=0){
      const outline=new THREE.Shape(shape.map(([a,b])=>new THREE.Vector2(length*(a*w+bow(b)),-b*length)));
      outline.closePath();
      mesh(animal,new THREE.ExtrudeGeometry(outline,{depth:.006,bevelEnabled:false}),m,0,y,0).rotation.x=-pi/2;
    }
    fin(seam,[[-.08,-.309],[-.74,-.444],[-.89,-.531],[-.58,-.489],[0,-.403],[.59,-.507],[.84,-.531],[.713,-.443],[.098,-.31]]);
    fin(web,[[-.69,-.173],[-1.13,-.256],[-1.12,-.161],[-1.32,-.058],[-1.24,-.013],[-1.38,.08],[-1.22,.127],[-1.21,.178],[-.91,.154]]);
    fin(web,[[.51,-.16],[.993,-.253],[.94,-.188],[.843,-.105],[.65,-.092]]);
    for(const k of [-1,1]){
      const p=[bow(-.33)*length,.007,-.33*length];
      const q=[(bow(-.498)+k*w*.714)*length,.007,-.498*length];
      rod(animal,web,p,q,.003,.001,5);
    }
    function mark(m,samples,thickness){
      const a=[],t=[],st=[];
      for(let j=0;j<samples.length;j++){
        const [s,u]=samples[j],r=thickness*(.32+.68*Math.sin(pi*j/(samples.length-1)));
        for(const k of [-1,1]){
          a.push(...skinPoint(s,u+k*r,.0011));st.push((k+1)/2,j/samples.length);
        }
        if(j){
          const p=2*j;
          t.push(p-2,p-1,p,p-1,p+1,p);
        }
      }
      mesh(animal,geometry(a,t,st),m);
    }
    for(let j=0;j<(isRed?5:9);j++){
      const u=-.211+j*(isRed?.094:.055);
      if(!isRed)mark(navy,[[-.972,u],[-.827,u-.018],[-.658,u+.005],[-.482,u+.018],[-.161+.1*Math.sin(j*3),u-.003]],.012);
      else mark(rose,[[-.944,u],[-.8,u-.012],[-.65,u-.017],[-.45,u]],.014);
    }
    for(let i=0;i<8;i++){
      const u=-.166+.046*i,s=.024+.055*Math.sin(i*2.17);
      mark(isRed?rose:azure,[[s-.061,u],[s,u-.011],[s+.061,u-.002]],.0058);
    }
    mark(seam,[[-.81,.256],[-.57,.235],[-.21,.225],[.19,.242],[.57,.267],[.88,.315]],.008);
    mark(seam,[[-.62,.466],[0,.452],[.49,.451],[.8,.433]],.005);
    const p1=skinPoint(.22,.218,.003),p2=skinPoint(.44,.174,.006),p3=skinPoint(.48,.058,.006),p4=skinPoint(.236,.132,.007);
    mesh(animal,geometry([...p1,...p2,...p3,...p4],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1]),web);
    const [xx,yy,zz]=skinPoint(-.315,.349,0),rEye=length*.033;
    rod(animal,seam,[xx,yy-.003,zz],[xx,yy+.004,zz],rEye*1.14,rEye*1.1,12);
    rod(animal,cream,[xx,yy+.004,zz],[xx,yy+.006,zz],rEye,rEye,12);
    rod(animal,black,[xx,yy+.006,zz],[xx,yy+.008,zz],rEye*.72,rEye*.72,12);
    rod(animal,cream,[xx-rEye*.24,yy+.008,zz+rEye*.21],[xx-rEye*.24,yy+.009,zz+rEye*.21],rEye*.214,rEye*.214,7);
    combine(animal);
  }
  for(const specimen of catchOfDay)fish(...specimen);
  root.traverse(o=>{
    if(!o.isMesh)return;
    for(const key of ['position','normal','uv']){
      if(!o.geometry.getAttribute(key)?.array.every(Number.isFinite))throw new Error('Invalid '+key+' on '+o.name);
    }
  });
  return root;
}
