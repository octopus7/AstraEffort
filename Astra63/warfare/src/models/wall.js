import * as T from 'three';
import { box, cylinder, group } from '../kit.js';

// The complete segment spans exactly 5m. Share its square end posts when
// extending a run: place the next segment at +PITCH with omitLeft set.
const POST = 1.887;
const PITCH = 2*POST;
const TAU = 2*Math.PI;
const smooth = (p,a,b) => {
  const k = T.MathUtils.clamp((p-a)/(b-a),0,1);
  return k*k*(3-2*k);
};

function rect(w,d,cut) {
  return [[cut-w,d],[w-cut,d],[w,d-cut],[w,cut-d],
    [w-cut,-d],[cut-w,-d],[-w,cut-d],[-w,d-cut]];
}

export default function create(m,{omitLeft=false,omitRight=false}={}) {
  const root=new T.Group();
  root.name='Wall';
  root.userData.segmentPitch=PITCH;
  root.userData.postAnchors=[[-POST,0,0],[POST,0,0]];
  const beams=[], posts=[], wings=[], ribs=[];
  const buffers=new Map();

  // Combine the architectural bevels of each rigid assembly by palette slot.
  function polygon(parent,material,points) {
    if(!buffers.has(parent)) buffers.set(parent,new Map());
    const batch=buffers.get(parent);
    if(!batch.has(material)) batch.set(material,[]);
    const vertices=batch.get(material);
    for(let i=1;i<points.length-1;i++) vertices.push(...points[0],...points[i],...points[i+1]);
  }

  function profile(parent,material,levels,x=0,z=0) {
    const rings=levels.map(([y,w,d,cut,dz=0])=>rect(w,d,cut).map(([u,v])=>[x+u,y,z+v+dz]));
    polygon(parent,material,rings[0].slice().reverse());
    for(let i=1;i<rings.length;i++) {
      const low=rings[i-1], high=rings[i];
      for(let j=0;j<8;j++) {
        const k=(j+1)%8;
        polygon(parent,material,[low[j],low[k],high[k],high[j]]);
      }
    }
    polygon(parent,material,rings.at(-1));
  }

  for(const side of [-1,1]) {
    if(side<0 ? omitLeft : omitRight) continue;
    const id=side<0?'West':'East';
    const post=group(root,id+'Post',side*POST,0,0);
    const socket=group(post,id+'Footing');
    profile(socket,m.navy,[[0,.613,.613,.094],[.354,.574,.574,.087],[.466,.526,.526,.074]]);
    profile(socket,m.ivory,[[.456,.51,.51,.069],[.691,.51,.51,.069],[.765,.465,.465,.062]]);
    // A narrower shaft travels inside the larger upper cobalt sleeve.
    const shaft=group(post,id+'LiftShaft');
    const sleeve=group(post,id+'BlueSleeve');
    const signals=group(post,id+'LowerSignals');
    profile(shaft,m.teamDark,[[0,.457,.457,.059],[.136,.457,.457,.059]]);
    profile(shaft,m.team,[[.115,.459,.459,.056],[.775,.459,.459,.056]]);
    profile(sleeve,m.team,[[0,.467,.467,.059],[.048,.475,.475,.061],[1.064,.475,.475,.061]]);
    profile(sleeve,m.teamDark,[[1.047,.477,.477,.064],[1.11,.477,.477,.064]]);

    // Two-sided identification makes the same module usable on either
    // perimeter. All team surfaces use the caller's material objects.
    for(const f of [-1,1]) {
      for(const dx of [-.124,.124]) {
        const stripe=[[dx-.221,.294],[dx-.055,.294],[dx+.221,.744],[dx+.055,.744]];
        const points=stripe.map(([x,y])=>[x,y,.481*f]);
        polygon(sleeve,m.white,f===1?points:points.reverse());
      }
      box(signals,m.navy,.419,.676,.129,0,.338,.532*f,.043);
      box(signals,m.dark,.257,.522,.05,0,.338,.601*f,.019);
      box(signals,m.glass,.187,.447,.035,0,.338,.632*f,.012);
    }

    const cap=group(post,id+'IvoryCrown');
    profile(cap,m.ivory,[[0,.5,.5,.071],[.058,.561,.561,.09],
      [.28,.561,.561,.09],[.443,.454,.454,.084],[.479,.416,.416,.074]]);
    for(const f of [-1,1]) {
      box(cap,m.sand,.32,.092,.034,0,.187,.551*f,.009);
      box(cap,m.ivory,.255,.045,.022,0,.18,.568*f,.007);
    }
    const mount=group(cap,id+'BeaconElevator',0,.466,0);
    profile(mount,m.navy,[[0,.307,.307,.051],[.156,.291,.291,.051],[.203,.245,.245,.036]]);
    profile(mount,m.amber,[[.185,.228,.228,.034],[.24,.224,.224,.029]]);
    const rotor=group(mount,id+'SignalLamp',0,.219,0);
    profile(rotor,m.gold,[[0,.212,.212,.034],[.328,.161,.161,.031],[.369,.128,.128,.024]]);
    const pulse=group(rotor,id+'Pulse',0,.161,0);
    for(let j=0;j<4;j++) {
      const plate=group(pulse,id+'Lens'+j);
      plate.rotation.y=j*Math.PI/2;
      box(plate,m.light,.197,.215,.048,0,0,.185,.021).rotation.x=-.153;
    }
    posts.push({side,socket,shaft,sleeve,signals,cap,mount,rotor,pulse});
  }

  // Three independent sill cassettes lock into a continuous blue band.
  for(let i=-1;i<=1;i++) {
    const id=['Left','Centre','Right'][i+1];
    const centre=i===0;
    const half=centre ? .355 : .455;
    const bed=group(root,id+'Plinth',i*.818,0,0);
    const rail=group(root,id+'TieBeam',i*.9,0,0);
    const halfRail=centre ? .355 : .537;
    const depth=centre ? .466 : .437;
    profile(bed,m.navy,[[0,half,depth,.027],[.411,half-.01,depth-.034,.026],
      [.476,half-.028,depth-.084,.018]]);
    profile(rail,m.teamDark,[[0,halfRail,.348,.014],[.068,halfRail,.348,.014]]);
    profile(rail,m.team,[[.055,halfRail,.351,.018],[.337,halfRail,.351,.018]]);
    profile(rail,m.ivory,[[.332,halfRail,.391,.019],[.558,halfRail,.391,.019],
      [.61,halfRail-.007,.347,.017]]);
    beams.push({bed,rail,centre});
  }

  // Each pair of half-shells lifts from its front and back hinge. In the
  // open state the faces form a thick wall with a shallow inset joint.
  for(const side of [-1,1]) {
    const id=side<0?'Left':'Right';
    for(const f of [-1,1]) {
      const key=id+(f>0?'Outer':'Inner');
      const pivot=group(root,key+'Hinge',side*.713,1.037,.014*f);
      const plate=group(pivot,key+'Panel',0,0,.143*f);
      // The top slides inside the lower plate during the swing. This keeps
      // the construction envelope clear of an adjacent 90-degree segment.
      const upper=group(plate,key+'Cap');
      profile(plate,m.ivory,[[.012,.392,.154,.017],[.667,.392,.154,.017],
        [.683,.383,.139,.014]]);
      profile(upper,m.sand,[[-.075,.377,.13,.013],[.013,.377,.13,.013]]);
      profile(upper,m.ivory,[[0,.379,.145,.017],[.263,.379,.145,.017],
        [.445,.367,.072,.013,-.082*f]]);
      // Short inset hinge pins sit at the panel roots.
      const pin=cylinder(pivot,m.steel,.044,.044,.634,0,.035,.063*f,8,key+'Pin');
      pin.rotation.z=Math.PI/2;
      wings.push({side,f,pivot,upper});
    }
  }

  // Locks slide vertically over the edges of the hinged plates. The centre
  // rib covers both plate joins, and end ribs terminate in the post sleeves.
  for(let i=-1;i<=1;i++) {
    const id=['West','Centre','East'][i+1];
    const rib=group(root,id+'PanelLock',i*1.269,1.022,0);
    const size=i===0 ? .339 : .205;
    const depth=i===0 ? .402 : .375;
    profile(rib,m.ivory,[[0,size,depth,.027],[1.055,size,depth,.027],
      [1.244,size-.016,depth-.173,.024],[1.276,size-.041,depth-.223,.022]]);
    ribs.push({rib,i});
  }

  for(const [part,batch] of buffers) {
    for(const [mat,positions] of batch) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,mat);
      mesh.name=part.name+'_'+mat.name;
      mesh.castShadow=mesh.receiveShadow=true;
      part.add(mesh);
    }
  }

  function update(t,build=1,motion=1) {
    const foundation=.138+.862*smooth(build,0,.21);
    const beamLift=.041+.959*smooth(build,.136,.341);
    const phase=TAU*t/6;
    for(const {bed,rail,centre} of beams) {
      bed.scale.y=foundation;
      rail.position.y=.451*foundation;
      rail.scale.y=beamLift;
      if(centre) rail.scale.y*=.889+.111*smooth(build,.571,.772);
    }
    for(const {side,socket,shaft,sleeve,signals,cap,mount,rotor,pulse} of posts) {
      const lag=side>0 ? .04 : 0;
      const first=smooth(build,.127+lag,.346+lag);
      const second=smooth(build,.238+lag,.488+lag);
      socket.scale.y=foundation;
      signals.position.y=.446*foundation;
      signals.scale.y=.05+.95*smooth(build,.224+lag,.429+lag);
      shaft.position.y=.68*foundation;
      shaft.scale.y=.061+.939*first;
      sleeve.position.y=shaft.position.y+.554*shaft.scale.y;
      sleeve.scale.y=.049+.951*second;
      cap.position.y=sleeve.position.y+1.081*sleeve.scale.y;
      cap.scale.y=.065+.935*smooth(build,.327+lag,.614+lag);
      mount.scale.y=.03+.97*smooth(build,.775+lag,.946+lag);
      const power=motion*smooth(build,.855,1);
      rotor.rotation.y=.364*power*Math.sin(phase*3+side*1.21);
      const flash=.5+.5*Math.cos(phase*6+side*Math.PI/2);
      pulse.scale.y=1-.827*power*(1-flash*flash);
    }
    for(const {side,f,pivot,upper} of wings) {
      const lag=(side===1 ? .057 : 0)+(f<0 ? .028 : 0);
      const rise=smooth(build,.342+lag,.656+lag);
      const angle=(1-rise)*Math.PI/2;
      const thickness=.14+.86*smooth(build,.187,.33);
      pivot.rotation.x=f*angle;
      pivot.scale.z=thickness;
      pivot.position.y=.45*foundation+.583*beamLift+.301*thickness*Math.sin(angle);
      upper.position.y=.206+.50*smooth(build,.609+lag,.792+lag);
    }
    for(const {rib,i} of ribs) {
      const centre=i===0;
      rib.position.y=.447*foundation+.555*beamLift;
      rib.scale.y=.013+.987*(centre?smooth(build,.719,.934):smooth(build,.59,.819));
    }
  }
  update(0,1,1);
  return {root,update};
}
