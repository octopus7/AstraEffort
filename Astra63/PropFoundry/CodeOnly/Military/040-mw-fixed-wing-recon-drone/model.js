import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1.42, 1.06, 1];
const V = (x,y,z) => new T.Vector3(x,y,z);
const PI = Math.PI;
const axisY = V(0,1,0);

export function createProp(){
  const root = new T.Group();
  root.name = 'Kestrel | twin boom survey aircraft';
  function material(name,color,metalness=.16,roughness=.60,glow=0){
    return new T.MeshStandardMaterial({name,color,metalness,roughness,emissive:glow});
  }
  const shell = material('Lichen enamel',0x889078),
        sage = material('Weathered sage paint',0xa1a790),
        moss = material('Olive composite',0x596654),
        deep = material('Shadow olive',0x39463e),
        ivory = material('Bone ceramic',0xdcd9bf,.07),
        belly = material('Ash belly panels',0xb6baa9),
        ochre = material('Amber safety lacquer',0xed7b2a,.15,.39),
        seal = material('Gap seals',0x1b2629,.09,.77),
        rubber = material('Graphite tires',0x23282b,.01,.93),
        metal = material('Gunmetal',0x3a474d,.52,.46),
        steel = material('Machined aluminum',0x99a6a5,.66,.37),
        charcoal = material('Woven carbon',0x303a3e,.31,.47),
        glass = material('Coated optical glass',0x124255,.49,.17,0x001422),
        sky = material('Turquoise lens reflections',0x58bdd3,.34,.15,0x144d62),
        red = material('Port beacon',0xc64228,.17,.26,0x721104),
        green = material('Starboard beacon',0x25ba9c,.19,.29,0x005442);

  function group(parent,name,x=0,y=0,z=0){
    const g = new T.Group();
    g.name=name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function part(g,name,geom,mat,x=0,y=0,z=0){
    const obj = new T.Mesh(geom,mat);
    obj.name=name;
    obj.position.set(x,y,z);
    g.add(obj);
    return obj;
  }
  function box(g,n,m,p,sz,r=0){
    const shape=r ? new RoundedBoxGeometry(...sz,1,r) : new T.BoxGeometry(...sz);
    return part(g,n,shape,m,...p);
  }
  function rod(g,n,m,a,b,r,end=r,segments=12){
    const va=V(...a), vb=V(...b), d=vb.clone().sub(va);
    const o=part(g,n,new T.CylinderGeometry(end,r,d.length(),segments),m);
    o.position.lerpVectors(va,vb,.5);
    o.quaternion.setFromUnitVectors(axisY,d.normalize());
    return o;
  }
  function oval(g,n,m,p,r,seg=16,rings=10){
    const geom = new T.SphereGeometry(1,seg,rings);
    geom.scale(...r);
    return part(g,n,geom,m,...p);
  }

  // Sweep arbitrary convex airframe sections. The two ends have separate UV islands.
  function loft(g,name,paint,sections){
    const rings=sections.map(r=>r.map(p=>V(...p)));
    const sideCount=rings[0].length, last=rings.length-1;
    const average = r=>r.reduce((s,p)=>s.add(p),V(0,0,0)).divideScalar(r.length);
    const c0=average(rings[0]), c1=average(rings[last]);
    const a=rings[0][0].clone().sub(c0), b=rings[0][1].clone().sub(c0);
    const reverse=a.cross(b).dot(c1.clone().sub(c0)) < 0;
    const subsets=new Map();
    function face(mat,points,uvs,flip){
      if(!subsets.has(mat))subsets.set(mat,{p:[],n:[],u:[]});
      const out=subsets.get(mat);
      const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
      if(flip)normal.negate();
      const order=points.length===4 ? (flip?[0,2,1,2,0,3]:[0,1,2,2,3,0]) : (flip?[0,2,1]:[0,1,2]);
      for(const k of order){
        out.p.push(...points[k].toArray());
        out.n.push(...normal.toArray());
        out.u.push(...uvs[k]);
      }
    }
    const getMat=typeof paint==='function'?paint:()=>paint;
    for(let j=0;j<last;j++){
      const r=rings[j], s=rings[j+1], v=.62*j/last, w=.62*(j+1)/last;
      for(let i=0;i<sideCount;i++){
        const k=(i+1)%sideCount, x=i/sideCount, y=(i+1)/sideCount;
        face(getMat(j,i),[r[i],r[k],s[k],s[i]],[[x,v],[y,v],[y,w],[x,w]],reverse);
      }
    }
    for(const end of [0,last]){
      const ring=rings[end], mid=end?c1:c0, x=end?.75:.25;
      const tangent=ring[0].clone().sub(mid).normalize();
      const bitangent=ring[1].clone().sub(mid).cross(tangent).cross(tangent).normalize();
      const scale=.174/Math.max(...ring.map(p=>p.distanceTo(mid)));
      const map=p=>[x+tangent.dot(p.clone().sub(mid))*scale,.81+bitangent.dot(p.clone().sub(mid))*scale];
      for(let i=0;i<sideCount;i++){
        const p=ring[i], q=ring[(i+1)%sideCount];
        face(getMat(end?last-1:0,-1),[mid,p,q],[[x,.81],map(p),map(q)],end?reverse:!reverse);
      }
    }
    for(const [mat,buf] of subsets){
      const geom = new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
      geom.setAttribute('normal',new T.Float32BufferAttribute(buf.n,3));
      geom.setAttribute('uv',new T.Float32BufferAttribute(buf.u,2));
      part(g,name,geom,mat);
    }
  }

  const body=group(root,'Fuselage');
  const profile=[[1,-.16],[1,.35],[.87,.69],[.61,.92],[.36,1],[-.36,1],[-.61,.92],[-.87,.69],[-1,.35],[-1,-.16],[-.90,-.52],[-.66,-.83],[-.36,-1],[.36,-1],[.66,-.83],[.9,-.52]];
  function hull(sections){
    return sections.map(([z,w,y,h,x=0])=>profile.map(([u,v])=>[x+u*w,y+v*h,z]));
  }
  loft(body,'Pressure shell',(j,i)=>{
    if(j===0 || j===8) return deep;
    if(j===1 || j===7) return seal;
    if(j===9 || j===10) return i>=10 ? belly : moss;
    if(i>=10 && i<=14) return belly;
    if(i===9 || i===15) return moss;
    if(i===4) return sage;
    return j===2 ? moss : shell;
  },hull([
    [-.33,.154,.724,.159],[-.235,.201,.724,.196],[-.223,.205,.724,.2],
    [.01,.26,.72,.236],[.4,.31,.712,.267],[.89,.345,.708,.294],
    [1.36,.345,.706,.301],[1.512,.333,.70,.284],[1.528,.331,.70,.281],
    [1.553,.326,.699,.274],[1.752,.252,.68,.206],[1.856,.117,.659,.117]
  ]));
  const spine=group(root,'Dorsal avionics');
  loft(spine,'Service lid gasket',deep,hull([[.564,.111,.965,.035],[.71,.156,.972,.05],[1.278,.157,.976,.052],[1.439,.087,.974,.039]]));
  loft(spine,'Ceramic receiver blister',belly,hull([[.578,.1,.984,.032],[.739,.136,1.004,.065],[1.221,.142,1.016,.075],[1.342,.122,1.013,.06],[1.426,.077,.994,.027]]));
  box(spine,'Aerial socket',metal,[0,1.003,.422],[.098,.054,.211],.016);
  loft(spine,'Swept dorsal aerial',moss,[
    [[-.028,1.018,.336],[.028,1.018,.336],[.026,1.018,.509],[-.026,1.018,.509]],
    [[-.012,1.197,.228],[.012,1.197,.228],[.012,1.197,.302],[-.012,1.197,.302]]
  ]);
  box(spine,'Cooling grille well',seal,[0,.954,.092],[.191,.027,.392],.011).rotation.x=-.074;
  for(let i=0;i<7;i++){
    box(spine,'Engine cowl louvre',metal,[0,.962+i*.0038,-.060+i*.051],[.173,.024,.03]).rotation.x=-.29;
  }
  for(const s of [-1,1]){
    const flank=group(body,s>0?'Port service panel':'Starboard service panel',s*.345,.727,1.235);
    box(flank,'Inset vents',deep,[0,.003,0],[.014,.124,.262],.006);
    for(let i=0;i<5;i++)
      box(flank,'Fuselage slats',sage,[s*.008,.002,-.09+.045*i],[.018,.104,.018]).rotation.x=.28;
    box(flank,'Latch keeper',ochre,[s*.004,-.015,.199],[.018,.049,.079],.007);
    for(const dz of [-.11,.11])rod(flank,'Flush rivet',steel,[0,.046,dz],[s*.011,.046,dz],.008,.008,8);
    rod(body,'Engine outlet',metal,[s*.205,.754,-.117],[s*.265,.755,-.222],.057,.051);
    rod(body,'Dark engine recess',seal,[s*.257,.755,-.213],[s*.269,.755,-.229],.042,.041);
  }

  // A continuous shoulder, washed-out tapered tips and separate trailing surfaces.
  const length = t=>.918-.092*t-.132*Math.max(0,t-1.1);
  const thickness = t=>.096-.0165*t;
  const hinge=.081;
  const trailing = t=>-.211+.037*t;
  for(const s of [-1,1]){
    const side=s===1?'Port':'Starboard';
    const wing=group(root,side+' wing',0,.799,0);
    wing.rotation.z=s*.035;
    function airfoil(t){
      const l=length(t), h=thickness(t);
      return [[-.46,0],[.52,0],[.92,.26],[1.035,.73],[.84,.89],[.5,.978],[-.09,1],[-.57,.958],[-.76,.792],[-.75,.43]]
        .map(([y,z])=>[s*t,y*h,hinge+z*l]);
    }
    const paint=[[.17,moss],[.48,deep],[.493,sage],[.755,shell],[1.056,deep],[1.070,shell],[1.10,shell],[1.767,moss],[1.779,shell],[2.28,ivory],[2.372,moss],[2.411,ochre],[2.556,moss],[2.575,sage],[2.824,deep],[2.835,charcoal],[2.93]];
    loft(wing,'Tapered structural wing',(j,i)=>{
      const stripe=paint[j][1];
      if(stripe===shell || stripe===sage || stripe===moss){
        if(i>=7)return belly;
        if(i===5 || i===6)return j>7?deep:moss;
        if(i===0)return deep;
      }
      return stripe;
    },paint.map(([t])=>airfoil(t)));
    // Twin sweep markings sit on the upper skin of the outer panel.
    function skin(t,u,lift){
      return [s*t,thickness(t)*(.92+.115*u)+lift,hinge+length(t)*(.26+.47*u)];
    }
    for(let k=0;k<2;k++){
      const x=1.97+k*.124;
      const shape=[[x,.865],[x+.056,.865],[x+.123,.145],[x+.067,.145]];
      loft(wing,'Sweep marking',ivory,[.0015,.005].map(h=>shape.map(([t,u])=>skin(t,u,h))));
    }
    for(const t of [.632,1.242]){
      const [x,y,z]=skin(t,.41,0);
      const cap=group(wing,'Inspection port',x,y,z);
      cap.rotation.x=-.025;cap.rotation.z=-s*.015;
      rod(cap,'Seal',deep,[0,-.006,0],[0,.004,0],.076,.074,16);
      rod(cap,'Access cap',sage,[0,.003,0],[0,.011,0],.061,.053,16);
      box(cap,'Latch',metal,[0,.012,0],[.063,.008,.013]);
    }

    function flap(name,spans,tones,moving=true){
      const surface=group(wing,name,0,0,hinge-.003);
      loft(surface,'Beveled composite skin',(j,i)=>{
        if(i===0)return deep;
        return tones[j];
      },spans.map(t=>{
        const depth=trailing(t)-hinge+.003, h=thickness(t);
        return [[-.395,-.009],[.445,-.009],[.513,depth*.13],[.125,depth],[ -.14,depth],[-.469,depth*.31]]
          .map(([y,z])=>[s*t,y*h,z]);
      }));
      if(moving){
        const min=spans[0], max=spans.at(-1);
        for(const t of [min+.059,max-.059]){
          rod(wing,'Sealed hinge',metal,[s*(t-.046),0,hinge],[s*(t+.046),0,hinge],.027,.027,8);
          box(wing,'Control hinge cover',moss,[s*t,-.027,hinge+.047],[.074,.035,.124],.009);
        }
      }
    }
    flap(side+' root fillet',[.179,.32],[moss],false);
    flap(side+' inner flap',[.332,.756],[moss]);
    flap(side+' boom fairing',[.766,1.032],[sage],false);
    flap(side+' airbrake',[1.046,1.753],[moss]);
    flap(side+' aileron',[1.769,2.28,2.372,2.411,2.556,2.816],[moss,ivory,moss,ochre,moss]);
    flap(side+' tip fillet',[2.827,2.927],[charcoal],false);
    const tipSections = [[2.866,.001,.003,.493,.047],[2.923,.063,-.022,.436,.04],[2.955,.16,-.065,.298,.028],[2.961,.187,-.076,.262,.024],[2.976,.247,-.096,.182,.015]];
    loft(wing,'Swept tip fence',(j)=>[charcoal,charcoal,ivory,ochre][j],
      tipSections.map(([x,y,z,f,w])=>[[1,.07],[.42,1],[-.39,1],[-1,.07],[-.45,0],[.49,0]].map(([u,v])=>[s*(x+w*u),y,z+(f-z)*v])));
    oval(wing,'Navigation lamp bezel',metal,[s*2.914,.002,.439],[.047,.051,.087],10,6);
    oval(wing,'Navigation lamp',s===1?red:green,[s*2.935,.012,.459],[.045,.041,.057],10,6);
  }

  const tail=group(root,'Empennage');
  for(const s of [-1,1]){
    const side=s===1?'Port':'Starboard', x=s*.9;
    const boom=group(tail,side+' tail boom',x,0,0);
    loft(boom,'Reinforced tapered longeron',(j,i)=>{
      const mat=[moss,deep,moss,deep,sage,shell,metal,deep,moss,shell,shell,deep,moss][j];
      if([sage,shell,moss].includes(mat)){
        if(i>=10&&i<=14)return belly;
        if(i===0||i===8)return moss;
      }
      return mat;
    },hull([[-1.937,.044,.722,.046],[-1.84,.076,.722,.079],[-1.568,.073,.723,.08],
      [-1.541,.072,.723,.079],[-1.515,.072,.723,.079],[-.723,.081,.72,.093],
      [-.7,.082,.72,.094],[-.67,.084,.72,.095],[-.638,.086,.72,.096],
      [-.226,.116,.717,.127],[.442,.144,.722,.148],[.777,.132,.725,.137],
      [.799,.129,.725,.133],[.98,.067,.728,.068]]));
    rod(boom,'Aft tail fairing',charcoal,[0,.723,-1.918],[0,.723,-1.986],.058,.029);
    oval(boom,'Boom end cap',metal,[0,.727,.975],[.068,.069,.028],12,6);
    const fin=group(boom,side+' vertical stabilizer',0,.71,-1.843);
    const spans=[[0,.614,.066],[.112,.499,.057],[.479,.249,.037],[.51,.229,.034],[.568,.189,.031],[.633,.137,.021]];
    loft(fin,'Swept fin',(j,i)=>{
      if(j>1) return [ivory,ochre,charcoal][j-2];
      return i===3?moss:shell;
    },spans.map(([h,ch,w])=>[[-.57,0],[.57,0],[1,.52],[.66,.935],[0,1],[-.66,.935],[-1,.52]].map(([u,v])=>[u*w,h,v*ch])));
    const rudder=group(boom,side+' rudder',0,.811,-1.851);
    loft(rudder,'Rudder',(j)=>[moss,ivory,ochre,charcoal][j],
      [[0,.183,.037],[.378,.147,.025],[.409,.139,.024],[.467,.13,.022],[.532,.109,.015]]
      .map(([h,ch,w])=>[[-1,0],[1,0],[1,-.12],[.28,-1],[-.28,-1],[-1,-.12]].map(([u,v])=>[u*w,h,v*ch])));
    for(const h of [.163,.412])rod(fin,'Rudder pivot',metal,[0,h,-.005],[0,h+.047,-.005],.026,.026,8);
    const brace=group(boom,'Belly landing guard');
    loft(brace,'Fin fillet',moss,[[.688,-1.84,-1.36,.039],[.548,-1.885,-1.704,.016]]
      .map(([y,back,front,w])=>[[-w,y,back],[w,y,back],[w,y,front],[-w,y,front]]));
    for(const z of [-.607,-1.495]){
      rod(boom,'Tail boom fastener',steel,[s*.06,.733,z],[s*(z< -1?.076:.092),.733,z],.012,.011,8);
    }
  }
  const tailX=[-1.137,-1.075,-.85,-.783,.783,.85,1.075,1.137];
  loft(tail,'Horizontal stabilizer',(j,i)=>i===0?deep:[charcoal,moss,deep,sage,deep,moss,charcoal][j],
    tailX.map(x=>{
      const chord=.462-.084*Math.abs(x), h=.051-.013*Math.abs(x);
      return [[-.46,0],[.52,0],[1,.55],[.79,.868],[0,1],[-.62,.896],[-.73,.36]].map(([u,v])=>[x,.742+u*h,-1.841+v*chord]);
    }));
  const elevator=group(tail,'Pitch elevator',0,.742,-1.85);
  loft(elevator,'Trailing stabilizer',moss,[-.764,.764].map(x=>[
    [x,-.022,0],[x,.024,0],[x,.026,-.042],[x,.007,-.183],[x,-.007,-.183],[x,-.023,-.056]
  ]));
  for(const x of [-.69,0,.69]){
    rod(tail,'Elevator hinge',metal,[x-.043,.742,-1.848],[x+.043,.742,-1.848],.021,.021,8);
    box(tail,'Reinforcing plate',moss,[x,.766,-1.795],[.064,.018,.113]);
  }

  const optics=group(root,'Nose turret mount',0,.371,1.72);
  rod(optics,'Gimbal adapter',moss,[0,.137,0],[0,.216,0],.221,.192,16);
  rod(optics,'Traverse bearing',metal,[0,.089,0],[0,.145,0],.217,.224,16);
  rod(optics,'Gimbal crown',ivory,[0,.112,0],[0,.13,0],.223,.225,16);
  const turret=group(optics,'Optical turret');
  for(const s of [-1,1]){
    box(turret,'Gimbal fork',belly,[s*.191,.048,0],[.056,.159,.111],.023);
    rod(turret,'Tilt axle',metal,[s*.187,0,0],[s*.234,0,0],.064,.06);
    rod(turret,'Tilt bearing',steel,[s*.232,0,0],[s*.242,0,0],.043,.036);
    rod(turret,'Axle center',deep,[s*.241,0,0],[s*.246,0,0],.019,.019,6);
  }
  const ball=group(turret,'Camera tilt');
  oval(ball,'Stabilized camera pod',belly,[0,0,0],[.211,.212,.214],20,14);
  function lens(name,x,y,r,depth,m){
    const port=group(ball,name,x,y,0);
    function disk(n,mat,z0,z1,k0,k1=k0){
      rod(port,n,mat,[0,0,depth+z0*r],[0,0,depth+z1*r],r*k0,r*k1,18);
    }
    disk('Optical hood',charcoal,-.86,.09,1.075);
    disk('Machined countersink',steel,.085,.184,1.04,.98);
    disk('Lens rim',seal,.178,.298,.912,.878);
    disk('Lens mount',metal,.291,.326,.753,.746);
    oval(port,'Convex crystal',m,[0,0,depth+.319*r],[.705*r,.705*r,.206*r],16,8);
    if(r>.065){
      disk('Coated lens',sky,.504,.529,.362,.333);
      disk('Aperture',glass,.527,.542,.218);
      oval(port,'Catch light',ivory,[-.254*r,.345*r,depth+.483*r],[.122*r,.086*r,.034*r],8,6);
    }
  }
  lens('Telephoto',.048,-.014,.115,.219,glass);
  lens('Rangefinder',-.101,.047,.049,.19,sky);
  lens('Auxiliary optics',-.092,-.073,.041,.179,glass);

  const motor=group(root,'Pusher drive',0,.724,-.351);
  rod(motor,'Cowling collar',charcoal,[0,0,.048],[0,0,-.026],.159,.153,16);
  for(let j=0;j<4;j++){
    const z=-.029-.023*j;
    rod(motor,'Cooling fin',j%2?metal:steel,[0,0,z+.007],[0,0,z-.008],.146-j*.009,.14-j*.009,16);
  }
  rod(motor,'Drive housing',metal,[0,0,.018],[0,0,-.147],.105,.092,16);
  rod(motor,'Collar',ochre,[0,0,-.113],[0,0,-.141],.101,.093,16);
  const prop=group(motor,'Pusher propeller',0,0,-.194);
  for(const s of [-1,1]){
    const stations=[[.057,.039,.013,0],[.152,.055,.02,-.013],[.34,.061,.017,-.037],
      [.493,.049,.013,-.032],[.527,.046,.012,-.026],[.593,.037,.01,-.009],[.627,.016,.009,.003]];
    loft(prop,'Swept propeller blade',(j)=>[metal,charcoal,charcoal,ivory,ochre,charcoal][j],
      stations.map(([x,w,h,d])=>[[1,0],[.6,1],[-.48,.82],[-1,0],[-.42,-.73],[.53,-1]]
      .map(([u,v])=>[s*x,s*(w*u+d),v*h+u*(.033-.03*x)])));
  }
  rod(prop,'Propeller hub',steel,[0,0,.068],[0,0,-.056],.079,.089,16);
  rod(prop,'Spinner',moss,[0,0,-.055],[0,0,-.157],.091,.041,16);
  rod(prop,'Spinner tip',ochre,[0,0,-.154],[0,0,-.185],.042,.013,16);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    const x=.058*Math.cos(a),y=.058*Math.sin(a);
    rod(prop,'Propeller bolt',metal,[x,y,.063],[x,y,.079],.01,.01,6);
  }

  // The shoulder tread, wheel rim and axle share the same centerline.
  function wheel(parent,x,y,z,r,w){
    const tire=group(parent,'Wheel',x,y,z);
    const shape=[[-1,.65],[-.95,.824],[-.72,.962],[-.49,.994],[-.258,1],[-.21,.968],[-.122,1],
      [.123,1],[.21,.968],[.258,1],[.49,.994],[.72,.962],[.95,.824],[1,.65]];
    loft(tire,'Tire casing',(j)=>j===5||j===7?seal:rubber,shape.map(([u,k])=>
      Array.from({length:20},(_,i)=>[u*w,k*r*Math.cos(i*PI/10),k*r*Math.sin(i*PI/10)])));
    for(const s of [-1,1]){
      const ring=(name,mat,a,b,ri,ro,n=12)=>rod(tire,name,mat,[s*w*a,0,0],[s*w*b,0,0],r*ri,r*ro,n);
      ring('Rim flange',steel,.95,1.044,.588,.53,16);
      ring('Rim recess',metal,1.035,1.094,.415,.401);
      ring('Brake hub',moss,1.08,1.205,.308,.266);
      ring('Axle nut',steel,1.2,1.36,.146,.14,6);
    }
  }
  for(const s of [-1,1]){
    const gear=group(root,s===1?'Port main gear':'Starboard main gear',s*.9,0,0);
    const shoe=[s*.083,.128,.006],joint=[s*.05,.317,.136],shoulder=[0,.644,.30];
    box(gear,'Strut socket',moss,[0,.585,.281],[.144,.074,.263],.032);
    rod(gear,'Main oleo',metal,shoulder,joint,.056,.043);
    rod(gear,'Hydraulic ram',steel,joint,shoe,.028,.023);
    rod(gear,'Drag truss',metal,[0,.596,-.046],joint,.027,.026,10);
    rod(gear,'Lower arm',moss,[s*.079,.143,.206],shoe,.033,.031);
    rod(gear,'Trailing stay',metal,[s*.079,.143,.206],joint,.022,.018,10);
    rod(gear,'Ram collar',steel,[s*.042,.356,.156],joint,.048,.049);
    rod(gear,'Axle',metal,[s*.07,.128,.006],[s*.206,.128,.006],.031,.031);
    wheel(gear,s*.156,.128,.006,.128,.053);
  }
  const front=group(root,'Nose gear',0,0,1.135);
  box(front,'Gear door',moss,[0,.413,-.012],[.19,.061,.329],.026);
  rod(front,'Shock strut',metal,[0,.418,-.018],[0,.26,.065],.042,.036);
  rod(front,'Shock collar',steel,[0,.267,.058],[0,.231,.079],.041,.038);
  rod(front,'Drag strut',steel,[0,.399,-.208],[0,.25,.064],.019,.019,10);
  rod(front,'Fork crown',metal,[-.054,.236,.079],[.054,.236,.079],.024,.024,10);
  for(const s of [-1,1]){
    rod(front,'Cast nose fork',moss,[s*.052,.236,.079],[s*.052,.1,.018],.023,.018,10);
  }
  wheel(front,0,.1,.018,.1,.039);

  // Batch duplicate materials within each subassembly, keeping the pivot hierarchy.
  root.traverse(g=>{
    if(!g.isGroup)return;
    const sets=new Map();
    for(const m of g.children){
      if(!m.isMesh)continue;
      if(!sets.has(m.material))sets.set(m.material,[]);
      sets.get(m.material).push(m);
    }
    for(const [mat,parts] of sets){
      if(parts.length<2)continue;
      const pieces=parts.map(obj=>{
        obj.updateMatrix();
        const geo=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
        return geo.applyMatrix4(obj.matrix);
      });
      const combined=mergeGeometries(pieces,false);
      g.remove(...parts);
      part(g,g.name+' | '+mat.name,combined,mat);
    }
  });
  setState(root,false);
  // Recenter the complete parked airframe about the ground pivot.
  const bounds=new T.Box3().setFromObject(root,true);
  const origin=bounds.getCenter(new T.Vector3());
  origin.y=bounds.min.y;
  for(const section of root.children)section.position.sub(origin);
  root.updateMatrixWorld(true);
  return root;
}

export function setState(root,active){
  const rotate=(name,axis,rest,check)=>{
    root.getObjectByName(name).rotation[axis]=active?check:rest;
  };
  rotate('Pusher propeller','z',-.81,.93);
  rotate('Optical turret','y',.405,-.83);
  rotate('Camera tilt','x',-.084,.56);
  rotate('Pitch elevator','x',0,.48);
  for(const side of ['Port','Starboard']){
    rotate(side+' inner flap','x',0,-.72);
    rotate(side+' airbrake','x',0,-.78);
    rotate(side+' aileron','x',0,side==='Port'?.65:-.58);
    rotate(side+' rudder','y',0,-.42);
  }
}
