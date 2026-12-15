import * as T from 'three';
import {dress} from './fibers.js';
import {addGroom} from './groom.js';
import {mountCloveHead} from './clove.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const { sin, cos, abs, min, max, PI, hypot, atan2, acos } = Math;
const tau = PI * 2, { lerp, clamp, smoothstep } = T.MathUtils;
let horsePromise, base, cloveHead, count = 0;
const coats = [];

export function loadHorse(){
  if(horsePromise)return horsePromise;
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return horsePromise=Promise.all([
    loader.loadAsync('./models/horse.glb'),loader.loadAsync('./models/clove-head.glb')
  ]).then(([{scene},portrait]) => {
    cloveHead=portrait.scene.getObjectByName('CloveHead');
    base = scene;
    const mesh = scene.getObjectByName('Clove');
    const model = mesh.geometry;
    // Explicit animated bounds avoid expensive CPU skinning for culling.
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.15, 0), 2.7);
    mesh.castShadow = mesh.receiveShadow = true;
    coats[0] = model;
    for(let variant=1; variant<=2; variant++){
      const color = model.attributes.color.clone();
      const g = new T.BufferGeometry();
      for(const [name, attr] of Object.entries(model.attributes)) g.setAttribute(name, attr);
      g.setAttribute('color', color);
      g.index = model.index;
      for(let i=0;i<color.count;i++){
        const r=color.getX(i);
        // The tack and mane keep their own colors.
        if (model.attributes.uv.getX(i)===1/16 && r<.71) {
          const tones = variant===1 ? [.48,.17,.072] : [.097,.087,.082];
          color.setXYZ(i, r*tones[0],r*tones[1],r*tones[2]);
        }
      }
      coats[variant] = g;
    }
  });
}

function legSolver(nodes, front, left){
  const prefix=(front?'F':'H')+(left?'L':'R');
  const [upper,mid,lower,pastern] = [0,1,2,3].map(i=>nodes[prefix+i]);
  const rest = [mid,lower,pastern].map(b=>atan2(-b.position.z,-b.position.y));
  const [a,b,c] = [mid,lower,pastern].map(b=>b.position.length());
  const reach = upper.position.z+mid.position.z+lower.position.z+pastern.position.z;
  const bend = front?1:-1;
  const hipWorld = new T.Vector3(), local = new T.Quaternion();
  const coxa = new T.Vector3(), alongX = new T.Vector3(1,0,0);
  const centerX = upper.position.x;
  const baseZ = upper.position.z;
  const baseY = upper.position.y;
  let corr=0, previous=0;
  return (dt,stride,speed,dir,energy,cadence,body,ground,gradient)=>{
    const trot=smoothstep(speed,2.25,3.6);
    const canter=smoothstep(speed,4.8,6.45);
    const gallop=smoothstep(speed,7.5,10);
    const walkBeat=front ? (left?0:.5) : (left?.75:.25);
    const trotBeat=front ? (left?0:.5) : (left?.5:0);
    const gallopBeat=front ? (left?.24:.36) : (left?0:.12);
    const canterBeat=front ? (left?.2:.40) : (left?0:.20);
    const cue=lerp(lerp(walkBeat,trotBeat,trot),lerp(canterBeat,gallopBeat,gallop),canter);
    const cycle = stride-cue;
    const t = cycle - Math.floor(cycle);
    const stance = lerp(lerp(.65,.40,trot),lerp(.31,.22,gallop),canter);
    const swing = clamp((t-stance)/(1-stance),0,1);
    const lift = sin(PI*swing) ** (1+canter*.34);
    const strideLength = speed*stance/max(.01,cadence);
    const toeRoll=sin(tau*swing)*.035;
    const foreAft = (t<stance ? t/stance-.5 : .5*cos(PI*swing)+toeRoll)*strideLength*dir;
    const touch=reach + foreAft*energy-.08 - sin(gradient)*.58;
    const near = ground ? ground(centerX,touch-.06) : 0;
    const far = ground ? ground(centerX,touch+.06) : 0;
    const altitude=clamp(.5*(near+far),-.53,.52);
    const incline=clamp(atan2(near-far,.12),-.44,.44);
    previous=lerp(previous,incline,1-Math.exp(-42*dt));
    corr=lerp(corr,altitude,1-Math.exp(-dt*44));
    // Pitch about the sole, rather than pivoting the hoof into the ground.
    const toe = -.61*lift*energy*max(0,1.2-swing)+previous*(1-lift);
    const z = touch+.178*sin(toe)+.08*cos(toe);
    const y = .18*cos(toe)-.08*sin(toe)+lerp(altitude,corr,lift)+lift*energy*(.115 + .057*trot + .045*canter);
    // The scapula translates over the rib cage. Let the pelvis follow at half amplitude.
    local.copy(body.quaternion).invert();
    hipWorld.set(centerX,baseY,baseZ+foreAft*energy*(front?.19:.095))
      .applyQuaternion(body.quaternion).add(body.position);
    hipWorld.x=centerX;
    // Let load transfer through the shoulder on uneven footing. The shoulder
    // is mobile, so it can absorb a long stride without lengthening the shin.
    coxa.set(0,hipWorld.y-y,hipWorld.z-z);
    const reachError=coxa.length()-(a+b+c-.01);
    if(reachError>0)hipWorld.addScaledVector(coxa.normalize(),-min(.147,reachError));
    upper.position.copy(hipWorld).sub(body.position).applyQuaternion(local);
    const dz=hipWorld.z-z, dy=hipWorld.y-y;
    // One controlled shoulder/stifle angle, analytical knee and hock IK.
    const pitch=atan2(dz,dy);
    const legLength=max(.16,hypot(dz,dy));
    const shoulderLimit=acos(clamp((legLength*legLength+a*a-(b+c)**2)/(2*a*legLength),-1,1));
    const upperX=clamp(
      lerp(rest[0], pitch-bend*(.41+.50*lift)*(.93-.36*canter), energy),
      pitch-shoulderLimit, pitch+shoulderLimit
    );
    const z2=dz-a*sin(upperX), y2=dy-a*cos(upperX);
    const dist=clamp(hypot(y2,z2),abs(b-c)+.00001,b+c-.000001);
    const midX=atan2(z2,y2) + bend*acos(clamp((b*b+dist*dist-c*c)/(2*b*dist),-1,1));
    const lowerX=atan2(z2,y2)-bend*acos(clamp((c*c+dist*dist-b*b)/(2*c*dist),-1,1));
    upper.quaternion.setFromAxisAngle(alongX,upperX-rest[0]).premultiply(local);
    mid.rotation.x=midX-rest[1]-upperX+rest[0];
    lower.rotation.x=lowerX-rest[2]-midX+rest[1];
    pastern.rotation.x=toe-lowerX+rest[2];
  };
}

export function makeHorse(variant=0){
  if(!base) throw Error('Call loadHorse() before creating the herd');
  const root=clone(base), nodes={};
  root.traverse(o=>{if(o.isBone) nodes[o.name]=o});
  const {body,neck,head,tail,tuft,swing,ends,earL,earR,tag,gripL,gripR,lidL,lidR,noseL,noseR}=nodes;
  const mesh=root.getObjectByName('Clove');
  const crest=Array.from({length:6},(_,i)=>nodes['crest'+i]);
  mesh.geometry=coats[variant] || coats[0];
  mesh.material=dress(mesh.material,true);
  if(!variant)mountCloveHead(mesh,cloveHead);
  const flyaways=variant?null:addGroom(mesh);
  const legs=['FL','FR','HL','HR'].map(k=>legSolver(nodes,k[0]==='F',k[1]==='L'));
  const seat=new T.Object3D();
  seat.name='Saddle';
  seat.position.set(0,.465,0);
  body.add(seat);
  const offset=count++*4.813;
  const muzzle=new T.Vector3();
  function reachMouth(bend,neckBase,headBase){
    neck.rotation.x=neckBase-1.68*bend;
    head.rotation.x=headBase+1.195*bend;
    return muzzle.set(0,-.502,-.391)
      .applyQuaternion(head.quaternion).add(head.position)
      .applyQuaternion(neck.quaternion).add(neck.position)
      .applyQuaternion(body.quaternion).add(body.position);
  }
  let stride=offset%1, lowered=0, energy=0, swivel=0, leaning=0, speedOld=0, stop=0;
  let gradient=0, rise=0, swish=0, follow=0;
  function update(dt,{speed=0,turn=0,time=0,drink=false,ear=false,wet=0,stamina=1,tag:tagOn=false,mounted=true,ground}={}){
    const t=time+offset, v=abs(speed), dir=speed<0?-1:1;
    const cadence=min(v*.94,.75+.14*v,2.4);
    const fast=smoothstep(v,4.8,6.45);
    const gallop=smoothstep(v,7.5,11);
    stride+=dt*cadence;
    root.userData.stride=stride;
    const phase=tau*stride;
    const relax=1-Math.exp(-dt*6);
    energy=lerp(energy,smoothstep(v,0,.95),relax);
    leaning=lerp(leaning,clamp(turn,-1,1),relax);
    swivel=lerp(swivel,ear?1:0,relax);
    lowered=lerp(lowered,drink&&v<.35?1:0,1-Math.exp(-dt*2.3));
    const rest=sin(t*(2.4+2.5*(1-stamina)));
    const hop=lerp(-sin(2*phase-.8)*.028,-cos(phase-1.55)*(.054+.017*gallop),fast);
    stop=lerp(stop,clamp((v-speedOld)/max(.012,dt),-12,8),relax);
    speedOld=v;
    const front=ground?clamp(ground(0,-.69),-.4,.38):0;
    const back=ground?clamp(ground(0,.59),-.4,.38):0;
    gradient=lerp(gradient,clamp(atan2(front-back,1.28),-.37,.37),1-Math.exp(-dt*23));
    rise=lerp(rise,.5*(front+back)-.09*abs(gradient),1-Math.exp(-dt*32));
    body.position.y=1.2+rise+energy*(hop-.033-.04*gallop)+rest*.002-.047*lowered;
    body.rotation.set(
      gradient+energy*lerp(.022*sin(phase*2),-.061*cos(phase+.62),fast)+stop*.004-.066*lowered,
      .018*energy*sin(phase),
      .026*sin(phase)*energy-leaning*.13*energy);
    for (const solve of legs) solve(dt,stride,v,dir,energy,cadence,body,ground,gradient);
    const neckBase=.024*rest+energy*lerp(-.059*cos(phase*2),-.11*sin(phase),fast);
    const headBase=.034*sin(t*1.82)+energy*.062*sin(phase);
    neck.rotation.set(neckBase,-.185*leaning+.038*sin(t*.79),.018*cos(t*1.61));
    head.rotation.set(headBase,-.17*leaning,.026*sin(t*.58));
    let bend=lowered;
    if(ground&&lowered>.001){
      // Solve lip height after hoof placement and body pitch. The water is
      // level across the creek, while the near bank can slope either way.
      const water=-root.position.y-.014+.01*sin(t*5.7);
      let lo=0,hi=1.219;
      for(let i=0;i<10;i++){
        const factor=(lo+hi)*.5;
        const tip=reachMouth(factor,neckBase,headBase);
        if(tip.y>max(water,ground(tip.x,tip.z)+.017))lo=factor;
        else hi=factor;
      }
      bend=lowered*(lo+hi)*.5;
    }
    reachMouth(bend,neckBase,headBase);
    muzzle.applyQuaternion(root.quaternion).add(root.position);
    gripR.position.x=lerp(gripR.position.x,mounted?.10:.027,relax);
    gripL.position.x=-gripR.position.x;
    const slack=lowered*.079, pull=leaning*.057;
    gripL.position.y=gripR.position.y=lerp(gripR.position.y,mounted?.775-slack+.039*energy*sin(phase):.596,relax);
    gripL.position.z=lerp(gripL.position.z,mounted?-.40-slack-pull:-.248,relax);
    gripR.position.z=lerp(gripR.position.z,mounted?-.40-slack+pull:-.248,relax);
    lidL.scale.y=lidR.scale.y=1-.95*Math.pow(max(0,cos(t*1.14+.7*sin(t*.93))),338);
    noseL.scale.y=noseR.scale.y=1+.092*rest+.09*energy;
    for(let k=0;k<crest.length;k++){
      const lock = crest[k];
      lock.rotation.x=1.26*bend-.17*energy*(1-wet*.77)*sin(phase-k*.54)-.16*gallop;
      lock.scale.x=1-.105*wet;
    }
    earL.rotation.y=-swivel*(variant?1.5:.83)+.19*sin(t*4);
    earR.rotation.y=swivel*(variant?1.16:.71)+.15*cos(t*3);
    earL.rotation.x=.11*rest+.25*swivel;
    earR.rotation.x=.08*cos(t*1.61)-.26*swivel;
    // Four pivots carry motion down the tail with delayed drag and a smaller fly-swat.
    const twitch=sin(t*6)*Math.pow(max(0,sin(t*1.654)),12);
    const fan=.035*sin(t*1.4)+.064*sin(phase)*energy+twitch*.28+.12*leaning;
    swish=lerp(swish,fan,1-Math.exp(-dt*12));
    follow=lerp(follow,swish,1-Math.exp(-dt*9));
    tail.rotation.set(-.021-.32*gallop-.145*energy+.032*sin(t*3.3)-gradient*.67,.18*fan,fan);
    tuft.rotation.set(.065*sin(phase-.68)*energy+.044*sin(t*2.38)-.08*energy,.24*swish,swish+.045*cos(t*1.37));
    swing.rotation.set(.04*sin(t*2.12)+.088*energy*cos(phase-.6),.27*follow,.76*follow+.102*sin(t*1.41));
    ends.rotation.set(.068*energy*sin(phase-2.22)+.058*sin(t*1.94),.28*follow,1.4*follow+.073*sin(t*1.41-1.71));
    tag.scale.setScalar(tagOn?1:.0001);
    tag.position.x=tagOn?-.39:0;
    tag.rotation.z=.082*sin(t*2.4)+energy*.19*sin(phase);
    mesh.material.userData.rainOnCoat.value=wet;
    flyaways?.material.userData.breeze.value.set(t,clamp(v/12,0,1),turn);
  }
  update(0);
  return {root,seat,update,muzzle};
}
