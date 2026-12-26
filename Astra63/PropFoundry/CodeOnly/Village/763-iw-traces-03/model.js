import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.63,.625,1];
const lidName='Hinged dust cover';
const opened=-1.958;

// The resting state displays the ash. The deep pressed dome clears the heap when shut.
export function setState(root,active){
  root.getObjectByName(lidName).rotation.x=active?0:opened;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Boiler ash and soot collection bin';
  const group=(name,x,y,z)=>{
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);root.add(g);return g;
  };
  const lid=group(lidName,0,.727,-.349);
  const left=group('Left swinging iron handle',-.329,.56,0);
  const right=group('Right swinging iron handle',.329,.56,0);
  let seed=76341984;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=x=>new THREE.Color(x);
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;

  // Hand-wiped paint loss at the hoops, rain streaks and smoke on the underside.
  function paint(kind){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const w=kind==='side'?1024:512,h=512;
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=kind==='side'?'#31615b':kind==='cover'?'#b0a79a':'#eeeeee';
    ctx.fillRect(0,0,w,h);
    function spot(x,y,rx,ry,tint,opacity){
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const gradient=ctx.createRadialGradient(0,0,.06,0,0,1);
      gradient.addColorStop(0,tint);gradient.addColorStop(1,tint+'00');
      ctx.fillStyle=gradient;ctx.globalAlpha=opacity;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    if(kind==='side'){
      for(let i=0;i<170;i++){
        spot(rand()*w,rand()*h,range(3,60),range(16,126),i%2?'#133e36':'#78a988',.119);
      }
      const grd=ctx.createLinearGradient(0,0,0,h);
      grd.addColorStop(0,'#1c2423');grd.addColorStop(.186,'#27252680');grd.addColorStop(.328,'#213e3100');
      grd.addColorStop(.71,'#30272100');grd.addColorStop(.988,'#5a2d1daa');
      ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);
      for(let i=0;i<132;i++){
        const x=range(0,w),l=range(50,194);
        spot(x,12,range(3,34),l,'#201f1d',range(.11,.42));
        spot(x+3,30,range(1,6),l*1.2,'#171b18',range(.1,.45));
      }
      for(let i=0;i<360;i++){
        const x=rand()*w,y=pick([54,93,411,456,481])+range(-5,5);
        spot(x,y,range(4,18),range(2,8),'#733c28',range(.16,.52));
        ctx.fillStyle=pick(['#915639','#663927','#bb9973']);ctx.globalAlpha=range(.32,.77);
        ctx.fillRect(x,y,range(.7,8.1),range(.6,2.1));
      }
      for(let i=0;i<300;i++){
        const x=range(0,w),y=range(44,485);
        ctx.fillStyle=i%2?'#d9bf8d':'#181b18';ctx.globalAlpha=range(.14,.49);
        ctx.save();ctx.translate(x,y);ctx.rotate(range(-1.7,1.7));ctx.fillRect(0,0,range(1,12),range(.36,1.44));ctx.restore();
      }
    }else if(kind==='cover'){
      for(let i=0;i<110;i++){
        const a=tau*rand(),r=range(22,271);
        spot(w/2+sin(a)*r,h/2+cos(a)*r,range(29,126),range(32,95),'#252422',range(.084,.43));
      }
      spot(w/2,h/2,214,221,'#302923',.67);
      for(let i=0;i<98;i++){
        const a=rand()*tau,r=range(0,202);
        spot(w/2+sin(a)*r,h/2+cos(a)*r,range(9,75),range(8,49),'#282623',range(.09,.23));
      }
      for(let i=0;i<48;i++){
        const a=tau*rand();
        spot(w/2+sin(a)*225,h/2+cos(a)*225,range(4,24),range(4,20),'#844329',range(.16,.55));
      }
    }
    for(let i=0;i<(kind==='ash'?41400:17000);i++){
      const x=rand()*w,y=rand()*h;
      ctx.globalAlpha=range(.052,kind==='ash'?.56:.28);
      ctx.fillStyle=pick(['#483c36','#1d1d1c','#fff2d1','#c0b39b']);
      ctx.fillRect(x,y,range(.41,2.43),range(.41,1.91));
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=kind==='ash'?'Powder and cinders':kind==='side'?'Scuffed teal paint':'Smoke on galvanized sheet';
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;return map;
  }
  const originalSeed=seed;
  const sideMap=paint('side'),coverMap=paint('cover'),ashMap=paint('ash');
  seed=originalSeed;

  function mat(name,color,roughness=.72,metalness=.25,map=null,vertexColors=false){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors});
  }
  const enamel=mat('Smoke stained teal enamel',sideMap?0xffffff:0x2e5854,.72,.21,sideMap);
  const teal=mat('Bottle green painted lid',0x29554f,.61,.32,ashMap);
  const green=mat('Riveted enamel reinforcements',0x36635e,.68,.29);
  const metal=mat('Galvanized iron rolled rims',0x87857b,.45,.72);
  const dark=mat('Blackened forged iron',0x3c403e,.51,.61);
  const joint=mat('Dark iron seams',0x262a29,.79,.28);
  const oxidized=mat('Burnt umber oxidation',0x884023,.79,.27);
  const brass=mat('Aged yellow brass rivets',0xae7b3f,.44,.66);
  const oak=mat('Worn honey oak handle',0x96572d,.73,.02);
  const ash=mat('Pale grey wood ash',0xffffff,.99,0,ashMap,true);
  const chunks=mat('Charred wood and coal clinker',0xffffff,.94,0,null,true);
  const sooty=mat('Soot inside the cover',coverMap?0xffffff:0x706963,.82,.25,coverMap);
  const deposits=mat('Powder caught in the lip',0x9c9589,.98,0,ashMap);

  const batches=new Map();
  function add(parent,m,g){
    if(!batches.has(parent))batches.set(parent,new Map());
    const batch=batches.get(parent);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(){
    for(const [parent,sets] of batches)for(const [m,gs] of sets){
      const mesh=new THREE.Mesh(gs.length===1?gs[0]:mergeGeometries(gs),m);
      mesh.name=m.name;parent.add(mesh);
    }
  }
  function block(parent,m,x,y,z,w,h,d,r=.002,az=0,ay=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    g.rotateZ(az);g.rotateY(ay);g.translate(x,y,z);add(parent,m,g);
  }
  function rod(parent,m,a,b,r,n=12,rb=r){
    const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(rb,r,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
    g.translate(...mid);add(parent,m,g);
  }
  function bead(parent,m,x,y,z,rx,ry,rz){
    const g=new THREE.SphereGeometry(1,8,5);
    g.scale(rx,ry,rz);g.translate(x,y,z);add(parent,m,g);
  }
  function bent(parent,m,path,r){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    add(parent,m,new THREE.TubeGeometry(curve,path.length*2,r,8,false));
  }
  function hoop(parent,m,r,y,thickness,z=0,n=64){
    const g=new THREE.TorusGeometry(r,thickness,7,n);
    g.rotateX(pi/2);g.translate(0,y,z);add(parent,m,g);
  }
  function geom(p,u,f,c=null){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
    if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(f);g.computeVertexNormals();return g;
  }
  // Revolved sheet profiles. The depth of each pressed flute fades before the bands.
  function sheet(parent,m,rows,n=64,z=0,planar=false){
    const p=[],uv=[],f=[];
    for(let i=0;i<rows.length;i++){
      const [base,y,flute=0]=rows[i];
      for(let j=0;j<=n;j++){
        const a=tau*(j/n-.5);
        const r=base+flute*Math.pow(.5+.5*cos(16*a),1.6);
        const x=sin(a)*r,l=cos(a)*r;
        p.push(x,y,l+z);
        if(planar)uv.push(.5+x/.7,.5+l/.7);
        else uv.push(j/n,y/.715);
        if(i&&j){
          const k=i*(n+1)+j,h=k-n-1;
          f.push(h-1,h,k-1,h,k,k-1);
        }
      }
    }
    const g=geom(p,uv,f),a=g.attributes.normal;
    for(let i=0;i<rows.length;i++){
      const k=i*(n+1),p=V().fromBufferAttribute(a,k).add(V().fromBufferAttribute(a,k+n)).normalize();
      a.setXYZ(k,...p);a.setXYZ(k+n,...p);
    }
    add(parent,m,g);
  }

  // Folded foot, recessed underside, and a tapered sixteen-flute shell.
  rod(root,dark,V(0,.013,0),V(0,.026,0),.243,48);
  sheet(root,metal,[[.224,.014],[.23,.009],[.237,.001],[.253,0],[.261,.006],[.262,.023],[.258,.039],[.253,.041]],48);
  sheet(root,enamel,[[.249,.031],[.258,.073],[.259,.108],[.257,.126,.007],[.255,.149,.019],
    [.254,.176,.025],[.276,.464,.025],[.28,.491,.02],[.284,.512,.009],[.293,.534],[.305,.635],
    [.313,.685],[.315,.704],[.311,.709],[.301,.701],[.297,.661]],96);
  sheet(root,dark,[[.257,.061],[.263,.063],[.266,.067],[.268,.091],[.264,.096],[.257,.096]]);
  hoop(root,metal,.264,.089,.0032,0,56);
  sheet(root,dark,[[.292,.524],[.3,.526],[.303,.531],[.306,.553],[.304,.56],[.295,.563]]);
  hoop(root,metal,.302,.554,.0035,0,56);
  sheet(root,oxidized,[[.305,.649],[.313,.653],[.316,.661],[.316,.671],[.312,.673]]);
  hoop(root,dark,.314,.671,.006);
  hoop(root,metal,.3125,.703,.0131);
  hoop(root,joint,.301,.69,.0048,0,48);
  for(let j=0;j<12;j++){
    const a=tau*(j+.5)/12;
    for(const [r,y] of [[.265,.079],[.304,.542]]){
      bead(root,j%3?dark:brass,sin(a)*r,y,cos(a)*r,.007,.007,.007);
    }
  }

  // Cast side ears and hanging handles, each turning on its own transverse pin.
  for(const sign of [-1,1]){
    const moving=sign===1?right:left;
    block(root,green,sign*.302,.576,0,.023,.115,.174,.008);
    for(const side of [-1,1]){
      block(root,dark,sign*.315,.56,.065*side,.051,.042,.027,.005);
      rod(root,metal,V(sign*.329,.56,.038*side),V(sign*.329,.56,.091*side),.011,10);
      rod(root,brass,V(sign*.329,.56,.088*side),V(sign*.329,.56,.094*side),.014,8);
      bead(root,brass,sign*.315,.609,.064*side,.006,.009,.009);
    }
    bent(moving,dark,[[0,0,-.051],[.014*sign,-.012,-.071],[.031*sign,-.091,-.099],
      [.033*sign,-.113,-.087],[.033*sign,-.115,-.04],[.033*sign,-.115,.04],
      [.033*sign,-.113,.087],[.031*sign,-.091,.099],[.014*sign,-.012,.071],[0,0,.051]],.009);
    rod(moving,oak,V(.033*sign,-.115,-.064),V(.033*sign,-.115,.064),.016);
    for(const q of [-1,1])rod(moving,metal,V(.033*sign,-.115,.057*q),V(.033*sign,-.115,.069*q),.0165,10);
    moving.rotation.z=.34*sign;
  }

  // Paired strap hinges share the pin axis at the rear of the rolled rim.
  for(const s of [-1,1]){
    const x=s*.104;
    block(root,dark,x,.649,-.294,.058,.115,.019,.006,0,-s*.335);
    block(root,dark,x,.684,-.325,.051,.074,.059,.006);
    rod(root,dark,V(x-.043,.727,-.349),V(x+.043,.727,-.349),.019);
    for(const q of [-1,1]){
      rod(root,brass,V(x+q*.043,.727,-.349),V(x+q*.048,.727,-.349),.013,10);
      bead(root,metal,x+.014*q,.614,-.305,.006,.006,.006);
    }
    block(lid,dark,x,.008,.051,.037,.022,.114,.004);
    rod(lid,metal,V(x-.019,0,0),V(x+.019,0,0),.021);
  }

  // The underside is dished, with concentric pressed stiffeners and sooted seams.
  const z=.349;
  sheet(lid,teal,[[.335,-.031],[.34,-.023],[.34,.002],[.334,.014],[.316,.023],
    [.296,.031],[.254,.049],[.226,.061],[.216,.069],[.19,.079],[.14,.093],
    [.094,.101],[.058,.105],[.001,.105]],64,z,true);
  sheet(lid,sooty,[[.001,.096],[.063,.095],[.104,.09],[.14,.081],[.163,.075],
    [.18,.066],[.184,.056],[.192,.051],[.202,.05],[.21,.053],[.217,.058],
    [.228,.054],[.273,.032],[.302,.018],[.316,.011],[.328,.003],[.331,-.029]],64,z,true);
  rod(lid,dark,V(0,.095,z),V(0,.105,z),.003,8);
  hoop(lid,metal,.336,-.026,.0068,z);
  hoop(lid,dark,.326,-.004,.004,z,56);
  hoop(lid,metal,.31,.023,.0042,z,56);
  for(const s of [-1,1]){
    const x=s*.092;
    block(lid,dark,x,.106,z,.053,.017,.049,.005);
    block(lid,dark,x,.138,z,.016,.063,.029,.004);
    rod(lid,metal,V(s*.09,.17,z),V(s*.106,.17,z),.016);
    for(const q of [-1,1]){
      const zz=z+.016*q;
      bead(lid,dark,x,.087,zz,.009,.006,.009);
      bead(lid,brass,x,.114,zz,.006,.004,.006);
    }
  }
  rod(lid,oak,V(-.083,.17,z),V(.083,.17,z),.02,16);
  for(const s of [-1,1])rod(lid,brass,V(.078*s,.17,z),V(.096*s,.17,z),.021);

  // A folded lifting tab and a reinforcing plate on the front of the cover.
  block(lid,dark,0,.004,.677,.112,.022,.047,.005);
  block(lid,metal,0,.007,.711,.125,.012,.047,.005);
  for(const x of [-.04,.04])bead(lid,brass,x,.015,.676,.008,.005,.008);
  block(root,green,0,.596,.305,.15,.081,.015,.007);
  for(const s of [-1,1])for(const q of [-1,1])bead(root,brass,s*.058,.596+q*.022,.312,.008,.008,.005);
  bent(root,dark,[[-.035,.607,.31],[-.035,.614,.335],[-.028,.612,.354],
    [0,.612,.355],[.028,.612,.354],[.035,.614,.335],[.035,.607,.31]],.0075);

  // Loose ash forms a shallow, uneven cone. Pale flakes and coal fragments are embedded into it.
  function level(x,z){
    const t=Math.min(1,Math.hypot(x,z)/.301);
    return .682+.076*(1-t*t)+.008*sin(x*29+z*17)*cos(z*25)+.004*sin(x*72-z*63);
  }
  {
    const p=[],c=[],uv=[],f=[];
    const n=56,bands=13;
    for(let i=0;i<=bands;i++){
      const rad=.303*(1-i/bands);
      for(let j=0;j<n;j++){
        const a=tau*(j+.31*(i%2))/n,x=sin(a)*rad,z=cos(a)*rad;
        const y=level(x,z)+(i===bands?0:range(-.003,.003));
        const light=i<2?.63:.95;
        const col=C(0xb0aaa0).lerp(C(0x635e58),.4+.25*sin(x*22-z*14)+.19*cos(x*35))
          .multiplyScalar(range(.83,1.12)*light);
        p.push(x,y,z);uv.push(.5+x/.61,.5+z/.61);c.push(...col);
        if(i){
          const h=(i-1)*n+j,k=(i-1)*n+(j+1)%n;
          f.push(h,k,h+n);
          if(i<bands)f.push(k,k+n,h+n);
        }
      }
    }
    add(root,ash,geom(p,uv,f,c));
  }
  function coal(x,z,rx,rz,ry,tone){
    const g=new THREE.IcosahedronGeometry(1,0);
    const p=g.getAttribute('position'),c=[];
    const a=range(-pi,pi),h=level(x,z);
    let color;
    for(let j=0;j<p.count;j++){
      if(j%3===0)color=C(tone).multiplyScalar(range(.62,1.35));
      const ox=p.getX(j),oy=p.getY(j),oz=p.getZ(j);
      const u=(ox+.23*oy)*rx,v=(oz+.12*ox)*rz;
      p.setXYZ(j,x+cos(a)*u-sin(a)*v,h+ry*oy,z+sin(a)*u+cos(a)*v);
      c.push(...color);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();add(root,chunks,g);
  }
  for(let i=0;i<132;i++){
    const a=tau*rand(),d=Math.sqrt(rand())*.277;
    const r=i<18?range(.012,.028):range(.003,.013);
    coal(sin(a)*d,cos(a)*d,r,r*range(.49,1.16),r*range(.35,.86),
      pick([0x343332,0x474440,0x262625,0x6d6459,0xbeb6a2,0x736b62,0x48443d,0x63402d]));
  }
  for(const [x,q,s] of [[-.095,.064,.05],[.073,-.087,.043],[.17,.066,.037],[-.047,-.134,.035],[.017,.172,.041]]){
    coal(x,q,s,.023,.022,0x302f2d);
  }
  // Partially burned splinters with light ash on their split edges.
  const char=mat('Scorched firewood',0x34302d,.97,0,ashMap);
  for(const [x,z,a,size] of [[.035,.008,.61,.122],[-.126,.09,-.65,.089],[.124,.118,.76,.071],
      [-.124,-.089,-.26,.107],[.119,-.126,1.035,.065]]){
    const m=V(x,level(x,z)+.005,z);
    const along=V(cos(a),.02,-sin(a)),across=V(sin(a),0,cos(a));
    for(let i=-1;i<=1;i++){
      const p=m.clone().addScaledVector(across,i*.011).addScaledVector(along,range(-.008,.008));
      const y=p.y+range(-.003,.006);
      const length=size*range(.74,1.12);
      const pitch=range(-.072,.072);
      block(root,char,p.x,y,p.z,length,.018,.010,0,pitch,a);
      const q=p.clone().addScaledVector(along,-.39*length);
      block(root,deposits,q.x,y+.009-.39*length*sin(pitch),q.z,.19*length,.0025,.008,0,pitch,a);
    }
  }
  for(let j=0;j<11;j++){
    const a=rand()*tau;
    bead(root,deposits,.303*sin(a),range(.697,.704),.303*cos(a),.009,.004,.01);
  }
  for(const a of [-.45,.838,1.734,3.92]){
    for(let j=0;j<7;j++){
      const b=a+range(-.107,.093),r=range(.305,.317);
      bead(root,deposits,sin(b)*r,.714,cos(b)*r,range(.006,.015),.004,range(.006,.013));
    }
  }
  finish();setState(root,false);
  return root;
}
