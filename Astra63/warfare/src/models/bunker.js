import * as T from 'three';
import { group, box } from '../kit.js';

// Section parameters: elevation, half-width, half-depth, corner clip, centre X/Z.
function corners([y,a,b,c,x=0,z=0]) {
  return [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
    .map(([dx,dz]) => new T.Vector3(x+dx,y,z+dz));
}

function hull(parent,m,name,sections) {
  const rings=sections.map(corners), vertices=[];
  const triangle=(a,b,c)=>vertices.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
  for(let i=1;i<rings.length;i++){
    const lower=rings[i-1], upper=rings[i];
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      triangle(lower[j],lower[k],upper[k]);
      triangle(lower[j],upper[k],upper[j]);
    }
  }
  const bottom=rings[0], top=rings.at(-1);
  for(let i=1;i<7;i++) {
    triangle(bottom[0],bottom[i+1],bottom[i]);
    triangle(top[0],top[i],top[i+1]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,m);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function plaque(parent,m,name,points,z,d,bevel=0) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shape,{
    depth:d-bevel*2,bevelEnabled:bevel>0,bevelThickness:bevel,
    bevelSize:bevel,bevelSegments:1,steps:1
  });
  geo.translate(0,0,z+bevel);
  const mesh=new T.Mesh(geo,m);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

// Place a local XY mounting plate on a slanted octagonal facet. The glass,
// cooling louvers and shutters all follow the slope of their actual casing.
function mount(parent,name,a,b,index,offset=0) {
  const j=(index+1)%8, low=corners(a), high=corners(b);
  const bottom=low[index].clone().lerp(low[j],.5);
  const top=high[index].clone().lerp(high[j],.5);
  const along=low[j].clone().sub(low[index]).normalize();
  const up=top.clone().sub(bottom).normalize(), normal=along.clone().cross(up);
  const frame=group(parent,name);
  frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(along,up,normal));
  frame.position.copy(bottom).addScaledVector(normal,offset);
  return {frame, height:top.distanceTo(bottom), base:low[j].distanceTo(low[index]), tip:high[j].distanceTo(high[index])};
}

export default function create(m) {
  const root=new T.Group();
  root.name='Bunker';
  const body=group(root,'Outpost',0,0,-.083);
  const footing=group(body,'Foundation');
  hull(footing,m.navy,'Pad',[
    [0,2.072,1.922,.988],[.295,2.036,1.888,.959],[.421,1.954,1.815,.907]
  ]);
  hull(footing,m.dark,'Stowage',[[.414,1.855,1.708,.85],[.448,1.826,1.677,.832]]);
  for(const s of [-1,1]) {
    box(footing,m.steel,.047,.012,2.78,.122*s,.45,0,.003);
    box(footing,m.gold,.079,.017,1.346,1.452*s,.451,0,.006);
  }

  const pads=[], ribs=[], flaps=[], louvers=[], shutters=[], lids=[];
  const housing=group(body,'CasemateLift');
  const shellStart=[0,1.941,1.799,.891], shellEnd=[.81,1.582,1.422,.713];
  hull(housing,m.ivory,'MainShell',[shellStart,shellEnd,[.871,1.527,1.367,.683]]);
  for (const i of [1,2,3,5,6,7]) {
    const {frame,height}=mount(housing,'Cooler'+i,shellStart,shellEnd,i);
    const w=i%2?.551:.676;
    const setback=i%2 ? (i%4===1?.071:-.071) : 0;
    const vent=group(frame,'LouverFrame'+i,setback,height*.528,0);
    box(vent,m.sand,w+.072,.496,.056,0,0,.005,.025,'VentRim');
    box(vent,m.dark,w,.444,.047,0,0,.023,.02,'VentSlot');
    for(let k=0;k<2;k++){
      const blade=group(vent,'Fin'+i+'_'+k,0,k?.072:-.072,.039);
      box(blade,m.steel,w-.014,.045,.059,0,0,.008,.009,'Louver');
      louvers.push(blade);
    }
  }

  for(const f of [-1,1]) {
    const side=f>0?'Front':'Rear';
    const bearing=group(body,side+'Plate');
    bearing.rotation.y=f>0?0:Math.PI;
    const flap=group(bearing,side+'Hinge');
    plaque(flap,m.team,'TeamPlate',[[-.794,-.934],[.794,-.934],[.749,-.08],[.687,0],
      [-.687,0],[-.749,-.08]],-.077,.137,.019);
    for(const center of [-.159,.159]){
      const x=center-.109;
      plaque(flap,m.white,side+'Mark',[[x-.101,-.754],[x+.097,-.754],[x+.316,-.175],[x+.118,-.175]],.057,.011);
    }
    flaps.push({bearing,flap,f});
    for(const s of [-1,1]) {
      const prefix=side+(s>0?'East':'West');
      const pad=group(body,prefix+'Stabilizer');
      hull(pad,m.navy,'Shoe',[[0,.368,.39,.067],[.297,.345,.36,.061],[.442,.306,.315,.047]]);
      pads.push({pad,f,s});
      const rib=group(body,prefix+'Brace');
      hull(rib,m.ivory,'Buttress',[
        [0,.259,.274,.034,1.039*s,1.798*f],
        [.226,.243,.264,.034,1.017*s,1.773*f],
        [.834,.196,.195,.029,.902*s,1.401*f],
        [.894,.168,.161,.025,.897*s,1.363*f]
      ]);
      ribs.push({rib,f,s});
    }
  }

  // A continuous clerestory retracts into the wider lower shell. In each
  // of its eight windows a separate metallic shutter unfolds from the brow.
  const visor=group(body,'LookoutLift');
  const paneLow=[.095,1.46,1.304,.592], paneHigh=[.445,1.332,1.176,.52];
  hull(visor,m.navy,'WindowBelt',[
    [0,1.524,1.368,.629],[.052,1.515,1.359,.626],paneLow,paneHigh,[.551,1.341,1.185,.53]
  ]);
  for(let i=0;i<8;i++) {
    const {frame,height:h,base,tip}=mount(visor,'View'+i,paneLow,paneHigh,i,.004);
    const count=i%2?1:2;
    for(let j=0;j<count;j++){
      const x=j/count-.5;
      const p=x*base+.034, q=(x+1/count)*base-.034;
      const u=x*tip+.034, v=(x+1/count)*tip-.034;
      plaque(frame,m.glass,'AmberPane',[[p,.013],[q,.013],[v,h-.014],[u,h-.014]],-.007,.032,.005);
      plaque(frame,m.gold,'Tint',[[p+.009,.042],[(p+q)*.5,.042],[v-.045,h-.02],[u+.007,h-.02]],.027,.002);
    }
    const roll=group(frame,'Shutter'+i,0,h,.037);
    plaque(roll,m.navy,'Seal',[[-base/2,-h],[base/2,-h],[tip/2,0],[-tip/2,0]],-.003,.008);
    const half=tip/2-.016;
    for(let j=0;j<3;j++){
      const d=(j+.5)*h/3;
      const span=half+(base-tip)*(j+.5)/6;
      box(roll,m.navy,2*span,h/3+.013,.036,0,-d,.012,.007,'Slat');
      box(roll,m.steel,2*span-.049,.025,.021,0,-d-.031,.033,.004,'Lip');
    }
    shutters.push(roll);
  }

  const crown=group(body,'CapLift');
  hull(crown,m.ivory,'UpperShell',[
    [0,1.384,1.223,.526],[.035,1.396,1.235,.531],
    [.325,1.196,1.054,.439],[.358,1.147,1.005,.422]
  ]);
  // The two leaves expose a recessed service bay with amber edge lighting.
  hull(crown,m.navy,'HatchLip',[[.35,.831,.83,.129],[.386,.784,.786,.09]]);
  box(crown,m.dark,1.313,.027,1.244,0,.387,0,.009,'HatchWell');
  for(const s of [-1,1]) {
    box(crown,m.gold,.047,.023,.629,s*.564,.404,0,.007,'Guide');
    box(crown,m.steel,.166,.042,.512,s*.329,.401,0,.013,'Slide');
  }
  for (let i=0;i<3;i++) box(crown,m.glass,.321,.015,.048,0,.414,(i-1)*.129,.004,'BayLamp');
  for(const f of [-1,1]) {
    const lid=group(crown,f>0?'HatchFront':'HatchBack');
    // Keep the middle edges straight so the hatch closes against a seam.
    hull(lid,m.navy,'Hatch',[
      [0,.761,.396,.076,0,.397*f],[.127,.738,.382,.079,0,.388*f],
      [.239,.651,.345,.069,0,.354*f]
    ]);
    if (f>0) {
      for(const s of [-1,1]) {
        box(lid,m.dark,.192,.028,.389,s*.412,.244,.379,.013,'Grip');
        box(lid,m.steel,.117,.034,.256,s*.412,.249,.373,.014,'Latch');
      }
    }
    lids.push({lid,f});
  }

  function update(t,build=1,motion=1) {
    const step=(a,b)=>T.MathUtils.smootherstep(build,a,b);
    const phase=t*Math.PI/3;
    const expand=step(0,.213);
    footing.scale.set(.711+.289*expand,.431+.569*expand,.739+.261*expand);
    const ground=.399*footing.scale.y;
    for(const {pad,s,f} of pads) {
      const push=step(f>0?.051:.104,f>0?.254:.312);
      pad.position.set(s*(.729+.313*push),0,f*(.829+.941*push));
      pad.scale.y=footing.scale.y;
    }
    const rise=step(.189,.515);
    housing.position.y=ground;
    housing.scale.set(footing.scale.x,.003+.997*rise,footing.scale.z);
    const shoulder=ground+.871*housing.scale.y;
    // Slide both folded plates to the rim. While the body rises the lower
    // pins stay on the rim rails and the upper pivots follow the shoulder.
    const slide=step(.067,.274);
    const dz=.586-.15*slide, dy=.821*rise;
    for(const {bearing,flap,f} of flaps) {
      bearing.position.set(0,shoulder-.013+.049*(1-rise),f*(.536+.845*slide));
      flap.rotation.x=-Math.atan2(dz,dy);
      flap.scale.y=Math.hypot(dz,dy)/.934;
    }
    for(const {rib,f,s} of ribs) {
      const brace=step(s<0?.287:.331,s<0?.568:.612);
      rib.position.set(-s*.289*(1-brace),ground-.065+.089*brace,f*-.791*(1-brace));
      rib.scale.y=.003+.997*brace;
    }
    const lift=step(.527,.795);
    const housed=step(.265,.511);
    visor.position.y=shoulder-.575*housed*(1-lift)-.055*(1-housed);
    visor.scale.set(footing.scale.x,.002+.998*housed,footing.scale.z);
    crown.position.y=shoulder+.527*lift-.099*(1-step(.337,.484));
    crown.scale.set(footing.scale.x,.002+.998*step(.343,.656),footing.scale.z);

    const activity=step(.892,1)*motion;
    const close=T.MathUtils.smootherstep(-Math.cos(phase),.087,.646)*activity;
    for(let i=0;i<shutters.length;i++){
      const lag=.018*Math.min(i,8-i);
      const uncover=step(.757+lag,.923+lag)*(1-close);
      const slat=shutters[i];
      slat.scale.y=1-.971*uncover;
      slat.position.z=.037-.028*uncover;
    }
    const open=1-step(.656,.91)+activity*T.MathUtils.smootherstep(-Math.cos(phase),.393,.865);
    for (const {lid,f} of lids){
      lid.position.set(0,.385+.033*open,f*.351*open);
      lid.rotation.x=f*.058*open;
    }
    for(let i=0;i<louvers.length;i++){
      louvers[i].rotation.x=-.305+activity*(.238*Math.cos(phase*3-.57*i)-.124*close);
    }
  }
  update(0,1,1);
  return {root,update};
}
