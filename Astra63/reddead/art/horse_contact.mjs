// Pose-only test of the runtime skeleton on synthetic planar grades.
// Run at the project root with node art/horse_contact.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeHorse, loadHorse } from '../src/horse.js';

const raw=readFileSync('public/models/horse.glb');
const loader=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=function(){
  return this.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
};
try {
  await loadHorse();
} finally {
  GLTFLoader.prototype.loadAsync=loader;
}
const {root,update}=makeHorse();
const feet=['FL3','FR3','HL3','HR3'].map(name=>root.getObjectByName(name));
const gaits=[
  {speed:0, cues:[0,0,0,0], duration:1},
  {speed:2.08, cues:[0,.5,.75,.25], duration:.65},
  {speed:4, cues:[0,.5,.5,0], duration:.40},
  {speed:6.45, cues:[.2,.4,0,.2], duration:.31},
  {speed:11, cues:[.24,.36,0,.12], duration:.22},
  {speed:12.4, cues:[.24,.36,0,.12], duration:.22},
];
const percentile=(errors,q)=>errors[Math.floor(q*(errors.length-1))];
let total=0, worstP95=0, worstSingle=0, worstSlip=0;
for(const gradient of [-.32,-.18,0,.18,.32]){
  for(const {speed,cues,duration} of gaits){
    const ground=(x,z)=>-gradient*z;
    const errors=[], drift=[];
    const lastContact=[null,null,null,null];
    for(let i=0;i<480;i++){
      update(1/120,{time:i/120,speed,tag:true,ground});
      root.updateMatrixWorld(true);
      if(i<120)continue;
      for(let n=0;n<4;n++){
        const phase=(root.userData.stride-cues[n]+1)%1;
        if(phase>duration){
          lastContact[n]=null;
          continue;
        }
        const pos=feet[n].localToWorld(new T.Vector3(0,-.178,-.08));
        const soleGap=pos.y-ground(pos.x,pos.z);
        assert.ok(Number.isFinite(soleGap));
        errors.push(Math.abs(soleGap));
        const z=pos.z-i/120*speed;
        if(lastContact[n]===null)lastContact[n]=z;
        drift.push(Math.abs(lastContact[n]-z));
      }
    }
    errors.sort((a,b)=>a-b);
    drift.sort((a,b)=>a-b);
    const p95=percentile(errors,.95), max=percentile(errors,1);
    const slip=percentile(drift,.95);
    total+=errors.length;
    worstP95=Math.max(worstP95,p95);
    worstSingle=Math.max(worstSingle,max);
    worstSlip=Math.max(worstSlip,slip);
    console.log('Grade',gradient,'speed',speed,'samples',errors.length,
      'gap p95 / max [mm]',(1000*p95).toFixed(1),(1000*max).toFixed(1),
      'slip p95 [mm]',(1000*slip).toFixed(1));
  }
}
console.log({total,worstP95,worstSingle,worstSlip});
assert.ok(worstP95<.01 && worstSingle<.08 && worstSlip<.01);

