// Local measurement utility. Only extract timing and token counters from this experiment.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const parent='01a283e1-8ceb-7010-9e2b-75a265c07435';
const rootTurn='01a283e6-0900-7200-93e9-3ac5a92b4b32';
const referenceTurn='01a283e3-243f-7873-96f4-35763125d8ef';
const sessions=path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'sessions');
const records={};
const usageKeys=['input_tokens','cached_input_tokens','cache_write_input_tokens','output_tokens','reasoning_output_tokens','total_tokens'];
for(const day of ['2026/12/17','2026/12/18']){
 const dir=path.join(sessions,day);
 if(!fs.existsSync(dir)) continue;
 for(const name of fs.readdirSync(dir)){
  if(!name.endsWith('.jsonl')||name<'rollout-2026-12-17T21-02-07')continue;
  const file=path.join(dir,name);
  const fd=fs.openSync(file,'r'),prefix=Buffer.alloc(4096);
  fs.readSync(fd,prefix); fs.closeSync(fd);
  if(!prefix.toString().includes(parent))continue;
  const lines=fs.readFileSync(file,'utf8').trimEnd().split('\n');
  const meta=JSON.parse(lines[0]).payload;
  const self=meta.id===parent;
  if(!self&&meta.source?.subagent?.thread_spawn?.parent_thread_id!==parent)continue;
  const agent=meta.agent_path?.replace('/root/','')||'main';
  if(!self&&!/^(glb_|tex_)?(low|medium|high|xhigh|max|ultra)$/.test(agent))continue;
  const turns=new Map();
  let config;
  for(const line of lines){
   if(!/"type":"(turn_context|token_usage_record|event_msg)"/.test(line.slice(0,120)))continue;
   let e;try{e=JSON.parse(line)}catch{continue} // file may be mid-append
   const p=e.payload;
   if(e.type==='turn_context'){config=p;continue}
   if(self&&![rootTurn,referenceTurn].includes(p.turn_id))continue;
   if(p.type==='task_started'){
     turns.set(p.turn_id,{started_at_utc:e.timestamp,finished_at_utc:null,usage:null,responses:new Set(),sums:Object.fromEntries(usageKeys.map(k=>[k,0]))});
   }
   const t=turns.get(p.turn_id);
   if(!t)continue;
   if(e.type==='token_usage_record'){
     if(!self && p.root_turn_id!==rootTurn)continue;
     assert.equal(p.thread_id,meta.id);
     if(t.responses.has(p.response_id))continue;
     t.responses.add(p.response_id);
     t.model=p.model;t.effort=config?.effort;
     t.usage=p.turn_token_usage;
     for(const k of usageKeys)t.sums[k]+=p.usage[k]||0;
   }
   if(p.type==='task_complete')t.finished_at_utc=e.timestamp;
  }
  let index=0;
  for(const [id,t] of turns){
   const key=self?(id===rootTurn?'coordination':'reference'):(agent.startsWith('glb_')?agent.replace('_','/'):agent.startsWith('tex_')?agent.replace('tex_','textured/'):index===0?agent:'textured/'+agent);
   index++;
   if(!t.usage)continue;
   const {responses,sums,usage,...rest}=t;
   for(const k of usageKeys)assert.equal(usage[k]??0,sums[k],key+' '+k);
   const end=t.finished_at_utc||new Date().toISOString();
   const entry={...rest,elapsed_seconds:(Date.parse(end)-Date.parse(t.started_at_utc))/1000,response_count:responses.size,...usage,without_cache:usage.total_tokens-usage.cached_input_tokens};
   if(!t.finished_at_utc)entry.measured_through_utc=end;
   if(!self){assert.equal(t.effort,key.split('/').at(-1));assert.equal(t.model,'gpt-6.3-astra')}
   if(records[key])throw Error('Multiple entries for '+key);
   records[key]=entry;
  }
 }
}
assert(records.reference&&records.coordination);
console.table(Object.entries(records).map(([id,r])=>({id,done:!!r.finished_at_utc,seconds:r.elapsed_seconds,total:r.total_tokens,uncached:r.without_cache})));
const out=JSON.stringify(records,null,2)+'\n';
if(process.argv.includes('--freeze')){
 assert.equal(Object.keys(records).length,20);
 assert(Object.entries(records).every(([key,r])=>key==='coordination'||r.finished_at_utc));
 fs.writeFileSync('usage.json',out);
}else fs.writeFileSync('usage.live.json',out);
