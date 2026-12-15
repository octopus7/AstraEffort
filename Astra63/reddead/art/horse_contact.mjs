// Pose-only test of the runtime skeleton on synthetic planar grades.
// Run at the project root with node art/horse_contact.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeHorse, loadHorse } from '../src/horse.js';

const loader=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=function(url){
  const raw=readFileSync('public/'+url);
  // Node has no image decoder. Keep the real mesh, skin and compressed
  // buffers, dropping texture references only in this in-memory copy.
  const end=20+raw.readUInt32LE(12);
  const doc=JSON.parse(raw.toString('utf8',20,end));
  if(doc.images){
    delete doc.images;
    delete doc.textures;
    doc.materials=doc.materials.map(()=>({}));
    const json=JSON.stringify(doc);
    assert.ok(Buffer.byteLength(json)<=end-20);
    raw.fill(32,20,end);
    raw.write(json,20);
  }
  return this.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
};
try {
  await loadHorse();
} finally {
  GLTFLoader.prototype.loadAsync=loader;
}
const {root,update,muzzle}=makeHorse();
const head=root.getObjectByName('CloveHead');
assert.ok(head?.isSkinnedMesh);
for(const bone of head.skeleton.bones)assert.equal(root.getObjectByName(bone.name),bone);
const groom=root.getObjectByName('Clove guard hairs');
for(const name of ['lidL','lidR','noseL','noseR','earL','earR']){
  const inverse=mesh=>mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(root.getObjectByName(name))];
  assert.ok(inverse(head).equals(inverse(groom)));
}
for(const variant of [1,2]){
  const npc=makeHorse(variant).root;
  const original=npc.getObjectByName('Clove');
  assert.equal(npc.getObjectByName('CloveHead'),undefined);
  assert.ok(original.geometry.index.count>head.parent.geometry.index.count);
  assert.notEqual(original.skeleton.boneInverses,head.parent.skeleton.boneInverses);
  assert.ok(!npc.getObjectByName('earL').position.equals(root.getObjectByName('earL').position));
}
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

// Check the rendered lip against the interaction point while breathing.
root.position.y=.065;
let lipError=0,lowest=Infinity,highest=-Infinity;
const rest=head.geometry.attributes.position, vertex=new T.Vector3();
for(let frame=0;frame<660;frame++){
  update(1/120,{time:frame/120,drink:true,ground:()=>-.17});
  if(frame<360||frame%12)continue;
  root.updateMatrixWorld(true);
  let minY=Infinity;
  for(let i=0;i<rest.count;i++){
    vertex.fromBufferAttribute(rest,i);
    head.applyBoneTransform(i,vertex).applyMatrix4(head.matrixWorld);
    minY=Math.min(minY,vertex.y);
  }
  lowest=Math.min(minY,lowest);
  highest=Math.max(minY,highest);
  lipError=Math.max(lipError,Math.abs(minY-muzzle.y));
}
console.log({lowest,highest,lipError});
assert.ok(lipError<.012 && highest<.005 && lowest>-.045);

