import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.46,1.57,1];

// Four-quarter violin, pernambuco bow and a brass-bound travelling case.
// Long axis is X. The scroll and the tip of the bow both point right.
export function createProp(){
  const prop=new THREE.Group(),lid=new THREE.Group();
  const pi=Math.PI,tau=2*pi,vec=p=>new THREE.Vector3(...p);
  const X=vec([1,0,0]),Y=vec([0,1,0]),Z=vec([0,0,1]);
  const mat=(name,color,m=0,r=.5,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r,...extra});
  const leather=mat('Cordovan leather',0x582e29,.035,.53);
  const trim=mat('Saddle leather binding',0x965233,.05,.4);
  const edge=mat('Black leather welt',0x322224,.04,.56);
  const gilt=mat('Polished brass catches',0xe8b45e,.72,.26);
  const brass=mat('Aged brass corners',0xb27539,.58,.38);
  const silver=mat('Nickel silver',0xd1d7ce,.75,.26);
  const felt=mat('Peacock velvet lining',0x15515a,.025,.88);
  const plush=mat('Teal velvet cushions',0x207074,.02,.85);
  const piping=mat('Silk braid',0x579b95,.14,.58);
  const dark=mat('Velvet shadow',0x10313c,0,.95);
  const ivory=mat('Bone and mother of pearl',0xffe6ad,.17,.3);
  const hair=mat('Unbleached horsehair',0xf2dfa7,.04,.56);
  const wood=mat('Orange shellac maple',0xc2551f,.03,.34);
  const varnish=mat('Burnt sienna varnish',0x932f12,.03,.33);
  const spruce=mat('Varnished spruce table',0xe47923,.04,.39,{vertexColors:true});
  const silk=mat('Quilted peacock silk',0xffffff,.075,.76,{vertexColors:true});
  const willow=mat('Golden maple',0xeaa04c,.02,.42);
  const ebony=mat('Madagascar ebony',0x221b20,.05,.36);
  const jet=mat('Sound hole shadow',0x180e0b,0,.9,{side:THREE.DoubleSide});
  const bow=mat('Pernambuco bow stick',0x9a3d22,.04,.36);
  const wire=mat('Silver wound strings',0xe5d2b2,.58,.26);

  // Grain on the top runs along the strings, including a darker varnished edge.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=768;c.height=512;
    const ctx=c.getContext('2d'),im=ctx.createImageData(768,512);
    let seed=12467;
    for(let y=0;y<512;y++)for(let x=0;x<768;x++){
      const v=y-256;
      seed=seed*16807%2147483647;
      const f=Math.abs(v)+1.46*Math.sin(x*.009+v*.021)+.86*Math.cos(x*.021)-x*.008;
      const t=6*Math.sin(f*2.05)+6*Math.sin(f*.47)+7*Math.sin(f*.175)+3*Math.sin(x*.126+f*.039);
      const k=4*Math.sin(x*.017+v*.026)+9*seed/2147483647+7*Math.sin(x*.057+v*.005);
      const h=(.5-Math.abs(x/768-.5))*30;
      im.data.set([184+t+k+h,75+t*.8+k+h,16+t*.37+k*.65+h*.78,255],4*(x+y*768));
    }
    ctx.putImageData(im,0,0);
    spruce.map=new THREE.CanvasTexture(c);spruce.map.colorSpace=THREE.SRGBColorSpace;spruce.color.set(0xffffff);
  }

  let holder=prop;
  function make(g,m,p=[0,0,0]){
    const o=new THREE.Mesh(g,m);holder.add(o);o.position.set(...p);return o;
  }
  function box(m,x,y,z,w,h,d,b=0){
    return make(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,[x,y,z]);
  }
  function oval(m,x,y,z,w,h,d,n=14){
    const a=make(new THREE.SphereGeometry(1,n,8),m,[x,y,z]);a.scale.set(w,h,d);return a;
  }
  function cyl(m,x,y,z,r,h,a=Y,n=16){
    const o=make(new THREE.CylinderGeometry(r,r,h,n),m,[x,y,z]);
    o.quaternion.setFromUnitVectors(Y,a);return o;
  }
  function rod(m,p,q,r,n=8){
    const d=vec(q).sub(vec(p)),k=vec(p).addScaledVector(d,.5);
    return cyl(m,...k.toArray(),r,d.length(),d.normalize(),n);
  }
  function tube(m,p,r,n=14,k=6,loop=false){
    const curve=new THREE.CatmullRomCurve3(p.map(vec),loop);
    return make(new THREE.TubeGeometry(curve,n,r,k,loop),m);
  }
  // Ruled surfaces preserve the sharp edges on the instrument and the case.
  function grid(m,rows,closed=true,reverse=false,uvForPoint=null){
    const pos=[],idx=[],uv=[],n=rows[0].length;
    rows.forEach((row,i)=>row.forEach((p,j)=>{
      pos.push(...p);if(uvForPoint)uv.push(...uvForPoint(...p));
      if(i&&(closed||j<n-1)){
        const a=n*(i-1)+j,b=n*(i-1)+(j+1)%n;
        if(reverse)idx.push(a,b,a+n,b,b+n,a+n);
        else idx.push(a,a+n,b,b,a+n,b+n);
      }
    }));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    if(uvForPoint)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return make(g,m);
  }
  function cap(m,p,flip=false){
    const contour=p.map(([x,,z])=>new THREE.Vector2(x,z));
    const tris=THREE.ShapeUtils.triangulateShape(contour,[]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));
    g.setIndex(tris.flatMap(([a,b,c])=>flip?[a,b,c]:[a,c,b]));g.computeVertexNormals();return make(g,m);
  }

  function contour(y,inset){
    const r=.054-inset,p=[];
    for(let i=0;i<4;i++){
      const x=i===0||i===3?.336:-.336,z=i<2?.081:-.081;
      for(let j=0;j<=8;j++){
        const a=(i+j/8)*pi/2;
        p.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);
      }
    }
    return p;
  }
  // Each half has a pressed leather edge, a turned-over seam, and a velvet well.
  function shell(h,lo){
    const C=contour;
    cap(edge,C(lo,.008),true);
    grid(leather,[C(lo,.008),C(lo+.003,.002),C(lo+.007,0),C(h-.009,0),C(h-.004,.002)]);
    grid(trim,[C(lo+.005,.0007),C(lo+.006,-.001),C(lo+.01,-.001),C(lo+.011,0)]);
    grid(edge,[C(h-.013,0),C(h-.012,-.0015),C(h-.008,-.0015),C(h-.006,0)]);
    grid(brass,[C(h-.008,-.0001),C(h-.006,-.0007),C(h-.004,-.0005)]);
    grid(trim,[C(h-.004,-.0004),C(h-.001,.001),C(h,.004),C(h,.009)]);
    grid(felt,[C(h,.009),C(h-.001,.012),C(h-.005,.015),C(lo+.023,.016),C(lo+.016,.019)]);
    grid(piping,[C(h-.003,.014),C(h-.005,.016),C(h-.007,.015)]);
    cap(dark,C(lo+.016,.019));
    for(const s of [-1,1])for(const t of [-1,1]){
      const patch=[];
      for(const y of [lo+.007,lo+.01,lo+.023,lo+.026]){
        const r=y===lo+.007||y===lo+.026?.0549:.056;
        patch.push(Array.from({length:11},(_,i)=>{
          const a=i*pi/20;
          return [s*(.336+r*Math.sin(a)),y,t*(.081+r*Math.cos(a))];
        }));
      }
      grid(brass,patch,false,s*t>0);
      for(const a of [.19,1.38]){
        const dir=vec([s*Math.sin(a),0,t*Math.cos(a)]);
        cyl(gilt,s*.336+dir.x*.056,lo+.016,t*.081+dir.z*.056,.0027,.0015,dir,8);
      }
    }
  }
  shell(.078,.006);
  for(const s of [-1,1])for(const t of [-1,1]){
    cyl(edge,s*.338,.003,t*.092,.012,.006,Y,12);
    cyl(brass,s*.338,.006,t*.092,.013,.004,Y,12);
  }
  grid(felt,[contour(.022,.018),contour(.027,.023),contour(.029,.03)]);
  cap(felt,contour(.029,.03));
  oval(plush,-.144,.028,0,.164,.009,.075,24);
  // Cushioned blocks support the heel and neck. A lidded rosin pocket at the end.
  for(const s of [-1,1]){
    box(plush,-.126,.041,s*.093,.064,.037,.053,.015);
    box(plush,.127,.04,s*.081,.149,.031,.074,.012);
    box(felt,.127,.055,s*.081,.139,.009,.061,.004);
    box(plush,-.288,.04,s*.089,.086,.025,.048,.012).rotation.y=-s*.55;
  }
  box(plush,.11,.044,0,.044,.036,.103,.015);
  box(plush,.248,.045,0,.04,.036,.088,.013);
  box(felt,.325,.043,0,.066,.038,.211,.012);
  box(plush,.328,.061,0,.066,.011,.204,.005);
  box(trim,.306,.066,0,.028,.002,.019,.001);
  cyl(gilt,.314,.068,0,.004,.003,Y,12);

  for(const s of [-1,1]){
    // Escutcheons, carry grip posts and the two piano hinges.
    const x=.264*s;
    box(brass,x,.058,.136,.045,.039,.004,.002);
    box(gilt,x,.061,.139,.028,.029,.003,.001);
    box(leather,x,.066,.141,.015,.011,.002);
    cyl(gilt,x,.052,.142,.005,.004,Z,12);
    for(const t of [-1,1])cyl(gilt,x+.017*t,.048,.139,.0028,.003,Z,10);
    box(brass,s*.077,.047,.136,.032,.032,.004,.002);
    cyl(gilt,s*.077,.047,.142,.008,.011,Z);
    box(brass,x,.06,-.136,.051,.031,.003);
    cyl(gilt,x,.079,-.134,.005,.059,X);
  }
  for(const s of [-1,1]){
    tube(brass,[[.077*s,.046,.145],[.078*s,.043,.157],[.069*s,.042,.165],[.06*s,.043,.158],[.064*s,.046,.146]],.0029,12,6);
  }
  tube(leather,[[-.067,.043,.157],[-.058,.045,.175],[-.036,.047,.184],[.036,.047,.184],[.058,.045,.175],[.067,.043,.157]],.0093,21,9);
  for(const s of [-1,1])rod(gilt,[s*.043,.046,.182],[s*.047,.046,.18],.01,12);
  box(brass,0,.064,.136,.044,.028,.003,.001);
  box(gilt,0,.066,.14,.033,.02,.005,.002);
  cyl(edge,0,.068,.143,.003,.002,Z,10);
  box(edge,0,.064,.143,.003,.005,.002);

  // Open lid, lining and the bow, held securely in two leather loops.
  prop.add(lid);lid.position.set(0,.078,-.134);lid.rotation.x=1.25;
  holder=new THREE.Group();holder.position.z=-.134;lid.add(holder);
  shell(0,-.059);
  grid(leather,[contour(-.059,.014),contour(-.061,.017),contour(-.061,.026),contour(-.059,.029)],true,true);
  grid(trim,[contour(-.061,.018),contour(-.0615,.019),contour(-.061,.02)],true,true);
  for(const s of [-1,1]){
    box(leather,.271*s,-.061,0,.033,.006,.244,.003);
    for(const t of [-1,1]){
      box(trim,.271*s+t*.012,-.064,0,.0015,.001,.232);
      cyl(brass,.271*s,-.065,.105*t,.004,.002,Y,10);
    }
  }
  grid(plush,[contour(-.043,.02),contour(-.036,.022),contour(-.03,.031),contour(-.029,.039)]);
  cap(felt,contour(-.029,.039));
  grid(piping,[contour(-.03,.031),contour(-.028,.033),contour(-.029,.035)]);
  const quilt=[],colors=[];
  for(let i=0;i<=20;i++){
    const row=[],z=.096*(1-i/10);
    for(let j=0;j<=72;j++){
      const x=(.349-.006*(z/.096)**10)*(j/36-1);
      const dh=Math.abs(Math.sin(pi*(x/.132+z/.069))*Math.sin(pi*(x/.132-z/.069)));
      const puff=dh**.4;
      colors.push(...new THREE.Color(0x19555c).multiplyScalar(.58+.47*puff).toArray());
      row.push([x,-.0287+puff*.004,z]);
    }
    quilt.push(row);
  }
  const silkPanel=grid(silk,quilt,false,true);
  silkPanel.geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  for(const s of [-1,1]){
    box(brass,s*.264,-.016,-.136,.045,.028,.004,.002);
    box(gilt,s*.264,.006,-.129,.022,.021,.003,.001);
    box(brass,s*.264,-.019,.136,.051,.033,.003);
    for(let i=-2;i<=2;i++){
      const x=i*.132;
      oval(plush,x,-.027,s*.069,.011,.004,.011,10);
      cyl(piping,x,-.023,s*.069,.004,.002,Y,9);
    }
  }
  tube(bow,[[-.354,-.012,-.016],[-.272,-.012,-.015],[-.15,-.012,-.009],[.04,-.012,-.003],[.26,-.012,-.011],[.343,-.012,-.018],[.359,-.012,-.018]],.0044,38,9);
  box(hair,.023,-.012,.008,.663,.009,.0025,.0008);
  box(ebony,-.31,-.012,-.003,.056,.012,.021,.003);
  box(silver,-.286,-.012,.003,.01,.013,.013,.0014);
  cyl(silver,-.313,-.004,-.003,.005,.003,Y,16);
  cyl(ivory,-.313,-.002,-.003,.003,.001,Y,14);
  rod(silver,[-.356,-.012,-.016],[-.341,-.012,-.016],.006,12);
  rod(ebony,[-.284,-.012,-.015],[-.25,-.012,-.014],.006,12);
  rod(silver,[-.25,-.012,-.014],[-.196,-.012,-.011],.0052,12);
  box(bow,.351,-.012,-.005,.015,.011,.027,.003).rotation.y=-.28;
  box(ivory,.35,-.012,.008,.018,.011,.004,.001);
  for(const s of [-1,1]){
    const x=s*.228;
    box(dark,x,-.024,0,.027,.011,.058,.004);
    box(trim,x,-.002,0,.016,.003,.046,.001);
    for(const t of [-1,1])box(trim,x,-.014,t*.022,.016,.024,.003,.001);
    cyl(gilt,x,0,.016,.004,.002,Y,12);
  }
  holder=prop;
  // Woven stays limit the travel of the lid.
  const ribbon=mat('Oxide red woven stays',0x73372a,.03,.67,{side:THREE.DoubleSide});
  for(const s of [-1,1]){
    const x=.371*s;
    grid(ribbon,[[[x-.006,.074,-.053],[x+.006,.074,-.053]],[[x-.006,.122,-.11],[x+.006,.122,-.11]],[[x-.006,.202,-.183],[x+.006,.202,-.183]]],false,true);
    rod(brass,[x-.009,.074,-.053],[x+.009,.074,-.053],.0027);
    rod(brass,[x-.009,.202,-.183],[x+.009,.202,-.183],.0027);
  }

  // Rib garland and the arched plates. Each contour is drawn from the tail block
  // to the neck, with separate pointed corners either side of the C bouts.
  const half=[[-.306,0]];
  function cubic(b,c,d,n=7){
    const a=half[half.length-1];
    for(let i=1;i<=n;i++){
      const t=i/n,s=1-t;
      half.push(a.map((v,k)=>s*s*s*v+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]));
    }
  }
  cubic([-.304,.067],[-.266,.104],[-.225,.104],10);
  cubic([-.188,.104],[-.19,.08],[-.166,.079]);
  cubic([-.176,.068],[-.153,.054],[-.126,.054]);
  cubic([-.102,.054],[-.087,.061],[-.093,.075]);
  cubic([-.072,.069],[-.065,.084],[-.03,.084]);
  cubic([.022,.084],[.048,.046],[.05,0],11);
  const outline=half.map(([x,z])=>[x,-z]).concat(half.slice(1,-1).reverse());
  const ring=(height,sx,sz)=>outline.map(([x,z])=>[-.128+(x+.128)*sx,height,z*sz]);
  cap(wood,ring(.032,.975,.967),true);
  grid(wood,[ring(.032,.975,.967),ring(.034,.998,1),ring(.038,1,1),ring(.039,.988,.98)]);
  grid(varnish,[ring(.038,.984,.967),ring(.042,.982,.96),ring(.068,.982,.96),ring(.071,.984,.969)]);
  grid(willow,[ring(.07,.983,.97),ring(.071,1,1),ring(.073,1,1),ring(.074,.994,.99)]);
  grid(wood,[ring(.074,.994,.99),ring(.075,.988,.98)]);
  grid(ebony,[ring(.075,.988,.98),ring(.075,.981,.966)]);
  grid(willow,[ring(.075,.981,.966),ring(.075,.978,.957)]);
  grid(varnish,[ring(.075,.978,.957),ring(.075,.972,.95)]);
  const crown=(x,f)=>.075+.015*Math.max(0,1-((x+.128)/.173016)**2)*Math.max(0,1-f*f)**1.45;
  const table=[],tint=[];
  for(let i=0;i<=20;i++){
    const f=1-i/10;
    table.push(half.map(([a,z])=>{
      const fade=Math.max(Math.abs(f),Math.abs((a+.128)/.178))**5;
      tint.push(1-.33*fade,.98-.58*fade,1-.68*fade);
      const x=-.128+(a+.128)*.972;
      return [x,crown(x,f),z*f*.95];
    }));
  }
  const belly=grid(spruce,table,false,true,(x,y,z)=>[(x+.306)/.356,.5+z/.215]);
  belly.geometry.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));

  // Sound holes are curved dark insets with two eyes and the tiny bridge nicks.
  function top(x,z){
    let width=.054;
    for(let i=1;i<half.length;i++){
      const a=half[i-1],b=half[i];
      if(x<a[0]||x>b[0])continue;
      width=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);break;
    }
    return crown(x,z/(width*.95))+.0015;
  }
  for(const s of [-1,1]){
    const points=[[-.09,.023,.004],[-.087,.029,.002],[-.091,.034,.0015],[-.102,.035,.0019],[-.115,.033,.0021],[-.13,.032,.0032],[-.14,.033,.0027],[-.145,.034,.0056],[-.146,.034,.0028],[-.162,.039,.0026],[-.172,.047,.002],[-.171,.054,.0025],[-.165,.056,.0047]];
    const face=points.map(([x,z,r])=>[-1,1].map(t=>[x,top(x,z+t*r),s*(z+t*r)]));
    grid(jet,face,false);
    for(const [x,z,r] of [points[0],points[points.length-1]]){
      const o=cyl(jet,x,top(x,z),s*z,r,.0012,Y,14);
      o.rotation.x=-s*.2;
    }
  }

  // Fitted ebony chin rest, clamp posts, saddle, tail gut and boxwood endpin.
  for(const z of [.028,.051]){
    const x=z===.028?-.302:-.296;
    rod(silver,[x,.036,z],[x,.083,z],.0026,8);
    rod(ebony,[x,.084,z],[x+.019,.087,z],.0038,8);
  }
  const chin=oval(ebony,-.264,.089,.042,.038,.0075,.029,22);
  chin.rotation.y=-.35;chin.rotation.x=-.145;
  cyl(ebony,-.31,.056,0,.006,.017,X);
  cyl(ivory,-.319,.056,0,.0025,.001,X,10);
  for(const s of [-1,1]){
    tube(ebony,[[-.313,.056,.003*s],[-.308,.075,.008*s],[-.298,.086,.007*s],[-.283,.091,.006*s]],.0017,9,6);
  }
  const courses=(m,sections)=>{
    const rows=sections.map(([x,y,w,h,curve])=>{
      const row=[];
      for(let j=0;j<=8;j++){
        const t=j/4-1;row.push([x,y-t*t*curve,w*t]);
      }
      row.push([x,y-h,w],[x,y-h,-w]);return row;
    });
    grid(m,rows,true,true);
    for(const [i,flip] of [[0,false],[rows.length-1,true]]){
      const p=rows[i];
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));
      const t=[];
      for(let j=0;j<9;j++)t.push(...(flip?[10,j+1,j]:[10,j,j+1]));
      g.setIndex(t);g.computeVertexNormals();make(g,m);
    }
  };
  courses(ebony,[[-.293,.095,.01,.009,.002],[-.266,.099,.008,.009,.002],[-.221,.104,.014,.011,.002],[-.194,.108,.02,.012,.0028],[-.187,.108,.02,.012,.0028]]);
  rod(willow,[-.193,.106,-.019],[-.193,.106,.019],.0012);
  // The maple neck tilts back at the nut. The fingerboard floats above the table.
  courses(willow,[[.029,.088,.017,.035,.002],[.047,.089,.016,.043,.002],[.058,.089,.015,.022,.002],[.083,.086,.014,.016,.002],[.18,.078,.011,.016,.001]]);
  courses(ebony,[[-.089,.11,.021,.01,.004],[.043,.097,.016,.009,.003],[.183,.083,.012,.009,.002]]);
  box(ebony,.183,.083,0,.006,.005,.025,.001);
  courses(wood,[[.18,.078,.012,.017,.001],[.195,.079,.013,.021,.002],[.229,.07,.012,.025,.002],[.254,.071,.011,.025,.001],[.273,.083,.011,.022,.001]]);
  box(varnish,.221,.072,0,.06,.004,.015,.001).rotation.z=-.12;
  // Double scroll and the dark spiral cut on each side of the volute.
  cyl(wood,.271,.078,0,.018,.027,Z,24);
  for(const s of [-1,1]){
    cyl(willow,.271,.078,s*.014,.013,.004,Z,24);
    const p=Array.from({length:30},(_,i)=>{
      const a=i*.32,r=.0145-.00042*i;
      return [.271+r*Math.cos(a),.078+r*Math.sin(a),s*.0162];
    });
    tube(varnish,p,.0016,30,6);
    cyl(wood,.271,.078,s*.017,.005,.004,Z,16);
    cyl(ivory,.271,.078,s*.019,.0018,.001,Z,10);
  }
  for(let i=0;i<4;i++){
    const s=i%2?1:-1,x=.198+i*.016,y=.069-i*.0024;
    cyl(ebony,x,y,s*.007,.0037,.044,Z,12);
    cyl(willow,x,y,s*.023,.0049,.003,Z,12);
    const key=oval(ebony,x,y,.034*s,.011,.0057,.009,12);key.rotation.z=s*.56;
    cyl(ivory,x,y,s*.043,.002,.0015,Z,9);
  }
  // Bridge feet and a scalloped arch. Strings clear the fingerboard and fan out.
  for(const s of [-1,1]){
    box(willow,-.145,.089,s*.016,.006,.004,.012,.001);
    rod(willow,[-.145,.089,s*.016],[-.145,.108,s*.009],.0038);
    rod(willow,[-.145,.107,s*.009],[-.145,.119,s*.019],.0034);
  }
  box(willow,-.145,.108,0,.005,.006,.024,.001);
  for(let i=0;i<8;i++){
    const z=(i-3.5)*.0055,h=.123-z*z*13;
    box(willow,-.145,(h+.109)/2,z,.004,h-.109,.0056);
  }
  for(let i=0;i<4;i++){
    const t=i-1.5,z=t*.011,y=.1235-z*z*13;
    cyl(silver,-.204,.109,t*.009,.0023,.004,Y,10);
    const pts=[[-.205,.111,t*.009],[-.145,y,z],[.183,.086-t*t*.00065,t*.0056],[.198+i*.016,.076-i*.0019,t*.0037]];
    for(let j=0;j<3;j++)rod(wire,pts[j],pts[j+1],.00065-.000075*i,6);
  }
  return prop;
}
