import * as T from 'three';
import { box, cylinder, group } from '../kit.js';

// Dimensions in model space. Split leaves travel in real slots through the
// lateral plinths; their front and back markings share the same geometry.
const CENTRE = 2.708;
const PYLON_WIDTH = .96;
const TRACK = .388;
const TRAVEL = 1.682;
const BEARING = 1.222;
const TAU = Math.PI*2;
const ease = (p,a,b) => {
  const u = T.MathUtils.clamp((p-a)/(b-a),0,1);
  return u*u*(3-2*u);
};

// A chamfered section viewed from above, winding towards positive Y.
function profile(rx,rz,c,x=0,z=0) {
  return [[-rx+c,rz],[rx-c,rz],[rx,rz-c],[rx,c-rz],
    [rx-c,-rz],[c-rx,-rz],[-rx,c-rz],[-rx,rz-c]]
    .map(([u,v])=>[u+x,v+z]);
}

function slot(rx,rz,c,side) {
  const points=profile(rx,rz,c,0,-.10);
  // The pocket is open only on the side facing the vehicle passage.
  points.splice(7,0,[-rx,.228],[.834,.228],[.834,.549],[-rx,.549]);
  if(side<0) return points.map(([x,z])=>[-x,z]).reverse();
  return points;
}

export default function create(m) {
  const root=new T.Group();
  root.name='Gate';
  root.userData.clearOpening={width:3.35,height:3.20};
  const sides=[], batches=new Map();

  // Accumulate planar surfaces by material on each moving part. Both caps
  // of the notched column sections require a true concave triangulation.
  function facet(parent,material,points) {
    if(!batches.has(parent)) batches.set(parent,new Map());
    const batch=batches.get(parent);
    if(!batch.has(material)) batch.set(material,[]);
    const data=batch.get(material);
    for(let i=1;i<points.length-1;i++) data.push(...points[0],...points[i],...points[i+1]);
  }
  function loft(parent,material,layers) {
    const rings=layers.map(([y,p])=>p.map(([x,z])=>[x,y,z]));
    for(const i of [0,rings.length-1]) {
      const contour=layers[i][1].map(([x,z])=>new T.Vector2(x,z));
      const tris=T.ShapeUtils.triangulateShape(contour,[]);
      for(const ids of tris) {
        if(i) ids.reverse();
        facet(parent,material,ids.map(index=>rings[i][index]));
      }
    }
    for(let i=1;i<rings.length;i++) {
      const a=rings[i-1], b=rings[i];
      for(let j=0;j<a.length;j++) {
        const k=(j+1)%a.length;
        facet(parent,material,[a[j],a[k],b[k],b[j]]);
      }
    }
  }
  function slab(parent,material,y0,y1,rx,rz,cut,bevel,x=0,z=0) {
    const lower=profile(rx,rz,cut,x,z);
    const upper=profile(rx-bevel,rz-bevel,Math.max(.007,cut-.57*bevel),x,z);
    loft(parent,material,[[y0,lower],[y1-bevel,lower],[y1,upper]]);
  }

  for(const side of [-1,1]) {
    const id=side<0?'West':'East';
    const base=group(root,id+'Tower',side*CENTRE);
    base.scale.x=PYLON_WIDTH;
    const column=group(base,id+'PylonLift');
    const armour=group(column,id+'SlopedArmour',0,1.458,0);
    const windows=group(armour,id+'ControlWindows',0,1.78,-.107);
    const beacon=group(windows,id+'BeaconMount',0,.999,0);
    const guide=group(column,id+'DoorReceiver');
    const nose=group(column,id+'FrontBrace');
    const frame=group(column,id+'TrussHinge',-side*(CENTRE-BEARING)/PYLON_WIDTH,3.624,-.246);
    frame.scale.x=1/PYLON_WIDTH;
    const arm=group(frame,id+'FoldingBeam');
    const door=group(root,id+'SlidingGate',0,0,TRACK);

    // Heavy footing. The sill stays below the bottom edge of the sliding leaf.
    slab(base,m.dark,0,.091,1.046,1.044,.261,.024,0,-.10);
    loft(column,m.navy,[
      [.043,slot(1.062,1.066,.256,side)],[.396,slot(1.036,1.038,.249,side)],
      [.51,slot(.964,.979,.211,side)]
    ]);
    loft(column,m.ivory,[
      [.494,slot(.941,.954,.229,side)],[1.374,slot(.941,.954,.229,side)],
      [1.535,slot(.87,.874,.166,side)]
    ]);
    loft(armour,m.teamDark,[
      [0,slot(.874,.902,.162,side)],[.128,slot(.904,.929,.171,side)]
    ]);
    loft(armour,m.team,[
      [.111,slot(.904,.929,.171,side)],[.36,slot(.873,.911,.169,side)]
    ]);
    loft(armour,m.team,[
      [.356,profile(.873,.911,.169,0,-.10)],[1.463,profile(.661,.665,.164,0,-.10)],
      [1.553,profile(.612,.634,.143,0,-.10)]
    ]);
    // Two ivory stripes follow the rake of the sloping blue armour.
    for(const face of [-1,1]) {
      for(const offset of [-.175,.175]) {
        const x=offset-.068*side;
        const pos=(u,y)=>[x+u,y,face*(.92-(y-.356)*.2222)-.10];
        const p=[pos(-.281,.62),pos(-.043,.62),pos(.263,1.278),pos(.025,1.278)];
        if(face<0) p.reverse();
        facet(armour,m.white,p);
      }
    }

    // Recessed lateral cooling slots and a low rear maintenance hatch.
    box(column,m.dark,.065,.609,.936,.939*side,.947,-.184,.03);
    for(let j=0;j<3;j++) {
      box(column,m.steel,.073,.083,.804,.982*side,.746+j*.186,-.184,.019);
    }
    box(column,m.navy,1.01,.687,.083,0,.937,-1.047,.038);
    box(column,m.dark,.889,.57,.052,0,.937,-1.093,.023);
    for(const x of [-.238,.238]) box(column,m.glass,.327,.128,.047,x,.947,-1.129,.017);

    // Forward guards and the narrow amber receiver housings flank the slot.
    slab(nose,m.navy,0,.503,.424,.381,.064,.067,-.177*side,1.029);
    loft(nose,m.ivory,[
      [.483,profile(.349,.353,.055,-.18*side,.969)],
      [1.678,profile(.297,.305,.046,-.18*side,.969)],
      [1.862,profile(.273,.215,.034,-.18*side,.863)]
    ]);
    box(nose,m.navy,.322,.814,.127,-.18*side,1.057,1.302,.043);
    box(nose,m.glass,.211,.704,.057,-.18*side,1.057,1.384,.027);
    slab(guide,m.navy,0,.364,.222,.371,.045,.047,-.818*side,.92);
    loft(guide,m.navy,[
      [.312,profile(.171,.269,.033,-.811*side,.845)],
      [1.806,profile(.171,.269,.033,-.811*side,.845)],
      [2.002,profile(.158,.174,.033,-.811*side,.757)]
    ]);
    box(guide,m.dark,.175,.89,.075,-.811*side,1.081,1.118,.019);
    box(guide,m.glass,.097,.736,.059,-.811*side,1.081,1.166,.015);
    box(guide,m.steel,.116,.246,.08,-.811*side,1.704,1.108,.012);
    box(column,m.navy,.19,1.89,.655,-.838*side,2.32,-.27,.065);

    // Ivory side buttresses, attached to the shoulder under the glass booth.
    for(const rib of [-1,1]) {
      loft(armour,m.ivory,[
        [.772,profile(.119,.571,.041,.686*rib,-.099)],
        [1.523,profile(.131,.512,.055,.608*rib,-.099)],
        [1.648,profile(.117,.435,.059,.605*rib,-.099)]
      ]);
    }
    slab(armour,m.ivory,1.465,1.789,.742,.751,.186,.053,0,-.101);
    slab(windows,m.dark,-.054,.104,.716,.702,.153,.026);
    const lower=profile(.703,.688,.141), upper=profile(.79,.787,.172);
    loft(windows,m.glass,[[.085,lower],[.522,upper]]);
    // Tapered mullions stand slightly proud of the wraparound glass.
    for(let j=0;j<lower.length;j++) {
      const [x,z]=lower[j], [u,v]=upper[j];
      loft(windows,m.navy,[
        [.052,profile(.038,.038,.013,x,z)],[.546,profile(.046,.046,.015,u,v)]
      ]);
    }
    for(const f of [-1,1]) {
      loft(windows,m.navy,[
        [.064,profile(.041,.041,.01,0,.688*f)],[.56,profile(.05,.05,.012,0,.787*f)]
      ]);
      loft(windows,m.navy,[
        [.064,profile(.038,.038,.01,.703*f,0)],[.56,profile(.043,.043,.012,.79*f,0)]
      ]);
    }
    slab(windows,m.dark,.49,.591,.827,.82,.172,.034);
    loft(windows,m.ivory,[
      [.576,profile(.892,.899,.186)],[.657,profile(.892,.899,.186)],
      [.958,profile(.73,.735,.176)],[1.013,profile(.654,.658,.149)]
    ]);
    slab(beacon,m.navy,0,.238,.438,.43,.098,.049);
    slab(beacon,m.dark,.205,.287,.32,.311,.067,.021);
    const lens=group(beacon,id+'RotatingBeacon',0,.274,0);
    loft(lens,m.gold,[
      [0,profile(.268,.265,.057)],[.343,profile(.213,.21,.048)],
      [.391,profile(.164,.16,.042)]
    ]);
    const gleam=group(lens,id+'SignalFlash',0,.168,0);
    for(let i=0;i<4;i++) {
      const face=group(gleam,id+'Diffuser'+i);
      face.rotation.y=i*Math.PI/2;
      box(face,m.light,.252,.22,.061,0,0,.242,.029).rotation.x=-.158;
    }
    // Beam coupler and pivot plates. The two bridge halves rotate inward
    // after each tower has risen, then a separate centre lock covers the seam.
    const collar=group(frame,id+'BridgeSocket');
    box(collar,m.dark,.742,.707,.652,side*.362,0,0,.071);
    box(collar,m.ivory,.44,.876,.908,side*.694,.027,0,.086);
    for(const f of [-1,1]) {
      cylinder(collar,m.navy,.179,.179,.102,side*.013,0,f*.354,10).rotation.x=Math.PI/2;
      cylinder(collar,m.steel,.083,.083,.049,side*.013,0,f*.424,10).rotation.x=Math.PI/2;
    }
    box(arm,m.navy,1.176,.274,.696,-side*.499,-.242,0,.034);
    box(arm,m.ivory,1.17,.523,.771,-side*.511,.089,0,.05);
    box(arm,m.navy,1.199,.093,.257,-side*.515,.369,0,.027);
    for(const f of [-1,1]) {
      box(arm,m.dark,.502,.281,.061,-side*.573,.078,.395*f,.025);
      box(arm,m.glass,.419,.176,.047,-side*.573,.078,.441*f,.012);
    }

    // Sliding barrier leaf. Gold bands are clipped geometrically against the
    // edges of the inset navy slab, keeping the ends neat at every angle.
    const W=1.803, cx=side*(.007+W/2);
    box(door,m.navy,W,1.489,.165,cx,.928,0,.032);
    box(door,m.dark,W-.017,.131,.188,cx,.195,0,.022);
    box(door,m.ivory,W,.211,.232,cx,.347,0,.02);
    box(door,m.ivory,W,.207,.225,cx,1.564,0,.021);
    box(door,m.steel,.057,1.115,.189,side*.04,.945,0,.014);
    const trimLine=(polygon,b,keepGreater)=>{
      const out=[];
      for(let i=0;i<polygon.length;i++) {
        const a=polygon[i], d=polygon[(i+1)%polygon.length];
        const inside=keepGreater ? a[0]>=b : a[0]<=b;
        if(inside) out.push(a);
        if(inside !== (keepGreater ? d[0]>=b : d[0]<=b)) {
          out.push([b,a[1]+(d[1]-a[1])*(b-a[0])/(d[0]-a[0])]);
        }
      }
      return out;
    };
    for(let n=-3;n<3;n++) {
      const x=.695*n-.025;
      const raw=[[x,.451],[x+.344,.451],[x+1.096,1.462],[x+.752,1.462]];
      const stripe=trimLine(trimLine(raw,cx-W/2+.029,true),cx+W/2-.029,false);
      if(stripe.length<3) continue;
      for(const f of [-1,1]) {
        const polygon=stripe.map(([px,y])=>[px,y,.087*f]);
        facet(door,m.gold,f>0?polygon:polygon.reverse());
      }
    }
    sides.push({side,column,armour,windows,beacon,lens,gleam,nose,guide,arm,door});
  }

  // The latch travels with the west arm while stowed, then slides across
  // the gap once the other arm has finished its quarter-turn.
  const lock=group(sides[0].arm,'BridgeLatch',.944,0,0);
  box(lock,m.navy,.394,.303,.753,0,-.231,0,.031);
  box(lock,m.ivory,.368,.54,.801,0,.09,0,.033);
  box(lock,m.navy,.364,.112,.285,0,.374,0,.026);

  for(const [part,batch] of batches) {
    for(const [mat,vertices] of batch) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.computeVertexNormals();
      const mesh=new T.Mesh(g,mat);
      mesh.name=part.name+'_'+mat.name;
      mesh.castShadow=mesh.receiveShadow=true;
      part.add(mesh);
    }
  }

  // Optional fourth argument drives a game-controlled opening (0–1).
  // With no override, the opening / hold / closing sequence loops in 6s.
  function update(t,build=1,motion=1,opening) {
    const cycle=((t+.71)%6+6)%6;
    const phase=t*TAU/6;
    const auto=motion*(ease(cycle,.375,1.687)-ease(cycle,3.973,5.285));
    const desired=T.MathUtils.clamp(opening??auto,0,1);
    const passage=1-ease(build,.781,.97)*(1-desired);
    const lift=ease(build,.081,.435);
    const latch=ease(build,.659,.747);
    const height=.066+.934*lift;
    for(const {side,column,armour,windows,beacon,lens,gleam,nose,guide,arm,door} of sides) {
      const delay=side>0?.042:0;
      const unfold=ease(build,.382+delay,.617+delay);
      column.scale.y=height;
      armour.scale.y=.114+.886*ease(build,.208+delay,.484+delay);
      windows.scale.y=.024+.976*ease(build,.527+delay,.746+delay);
      beacon.scale.y=.013+.987*ease(build,.71+delay,.885+delay);
      nose.position.z=-.254*(1-ease(build,.01,.247));
      guide.position.z=-.256*(1-ease(build,.095,.302));
      arm.rotation.z=side*(1-unfold)*Math.PI/2;
      door.position.x=side*TRAVEL*passage;
      door.scale.y=height;
      const power=motion*ease(build,.809,.988);
      lens.rotation.y=side*power*.49*Math.sin(phase*3);
      gleam.scale.y=1-power*(.405+.389*Math.cos(phase*8+side*Math.PI/2));
    }
    lock.position.x=.944+(BEARING-.944)*latch;
    lock.scale.x=.55+.45*latch;
  }
  update(0,1,1);
  return {root,update};
}
