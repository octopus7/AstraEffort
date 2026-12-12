"use strict";

// Joint rotations are quaternions in the rest axes of Princess.glb.
// The arms use mirrored coordinates, so +X means outward on either side.
const poseRig = (() => {
  const identity=[0,0,0,1];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const unit=a=>{const d=Math.hypot(...a);return a.map(x=>x/d);};
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  function axis(v,degrees) {
    const a=degrees*Math.PI/360;
    return [...unit(v).map(k=>k*Math.sin(a)),Math.cos(a)];
  }
  function product(a,b) {
    return [...cross(a,b).map((k,i)=>k+a[i]*b[3]+b[i]*a[3]),2*a[3]*b[3]-dot(a,b)];
  }
  function euler([x,y,z]) {
    return product(axis([0,0,1],z),product(axis([0,1,0],y),axis([1,0,0],x)));
  }
  function aim(from,to) {
    const a=unit(from),b=unit(to);
    return unit([...cross(a,b),1+dot(a,b)]);
  }
  function local(q,v) {
    return product(product([-q[0],-q[1],-q[2],q[3]],[...v,0]),q).slice(0,3);
  }

  // Shoulder, elbow and wrist targets are directions, not joint positions.
  // Bending about fixed pivots keeps the same bone lengths across outfits.
  function arm(side,target) {
    if (!target) return [identity,identity,identity];
    const [upper,lower,hand,twist=0]=target;
    const restArm=[.023,-.205,-.005];
    const restForearm=side<0?[.059,-.174,.079]:[.061,-.174,.043];
    const restHand=side<0?[.032,-.051,.016]:[.037,-.056,.013];
    const u=aim(restArm,upper);
    const e=aim(restForearm,local(u,lower));
    const palm=hand?local(product(u,e),hand):restHand;
    const w=product(axis(palm,twist),aim(restHand,palm));
    return [u,e,w];
  }

  const loose=[[.26,-1,.08],[.38,-1,.46],[.27,-1,.24]];
  const welcome=[[.64,-1,.22],[1,.09,.44],[1,.32,.19],-54];
  const bow=[[.37,-1,.12],[.42,-.95,.02],[.31,-1,.04]];
  // Order matches the pose cards in catalog.js. Last pair opens the palms.
  const presets=[
    [[0,0,0],[0,0,0]],
    [[0,-6,2],[-2,10,7],loose,[[.65,-1,.47],[.25,.95,.51],[.1,1,.12],-45],[0,1]],
    [[2,5,-3],[4,-9,-6],[[.19,-1,.4],[-.65,.74,.65],[-.27,1,.35],-22],
      [[.17,-1,.38],[-.68,.69,.62],[-.24,1,.17],-27]],
    [[2,-8,-3],[-4,15,-8],loose,[[.13,-1,.37],[-.43,.9,.48],[-.36,1,-.05],-10]],
    [[0,0,0],[-4,3,4],welcome,welcome,[1,1]],
    [[14,0,0],[11,0,-2],bow,bow]
  ];
  const poses=presets.map(([torso,head,left,right,spread=[0,0]])=>({
    joints:new Float32Array([euler(torso),euler(head),...arm(-1,left),...arm(1,right)].flat()),
    spread
  }));

  function interpolate(a,b,t) {
    if(t<=0)return a;
    if(t>=1)return b;
    const joints=new Float32Array(a.joints.length);
    for(let i=0;i<joints.length;i+=4) {
      const start=a.joints.subarray(i,i+4),end=b.joints.subarray(i,i+4);
      const sign=dot(start,end)<0?-1:1;
      const q=unit(Array.from(start,(x,j)=>x*(1-t)+end[j]*sign*t));
      joints.set(q,i);
    }
    return {joints,spread:a.spread.map((x,i)=>x+(b.spread[i]-x)*t)};
  }

  function joint(name) {
    if (/^(0[1-9]|1[01]) |\| (Accessory (beret|beanie|earmuffs|ribbon|tiara)|Forest hood)$/.test(name)) return 2;
    if (/^1[34] |\| (Sleeves|Kidskin gloves|Riding gloves|Accessory mittens)$/.test(name)) return 3;
    if (/\| (Shoulder cape and clasp|Ermine capeline)$/.test(name)) return 4;
    return 1;
  }
  return {poses,interpolate,joint};
})();

if (typeof module!=="undefined") module.exports=poseRig;
