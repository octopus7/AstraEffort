import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync,renameSync,statSync} from 'node:fs';
import {join} from 'node:path';
const get=path=>JSON.parse(readFileSync(path,'utf8'));
const actions=['like','unlike','uv','glb'];
function check(ok,label){if(!ok)throw Error('Invalid statistics: '+label)}
function date(s){
 check(/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s).toISOString().slice(0,10)===s,'YYYY-MM-DD');
 return s;
}
function value(n){
 check(Number.isSafeInteger(n)&&n>=0,'expected nonnegative whole number');
 return n;
}
// One UTC day of path totals. Never store unrelated URLs, query strings or user data.
export function parseDay(text,codes){
 const day={};
 for(const [i,line] of text.replace(/^\uFEFF/,'').split(/\r?\n/).entries()){
  if(!line.trim())continue;
  const [raw,...rest]=line.trim().split(/[,;\t]/);
  const path=raw.trim().replaceAll('"','').split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/i,'');
  if(!/^\/(like|unlike|glb|uv)\//i.test(path))continue;
  const parts=path.match(/^\/(like|unlike|glb|uv)\/([FIM]\d{3})\/?$/i);
  check(parts&&codes.has(parts[2].toUpperCase()),'path on row '+(i+1));
  const action=parts[1].toLowerCase(),code=parts[2].toUpperCase();
  const number=rest.join(',').trim().replaceAll('"','');
  check(/^(\d+|\d{1,3}(,\d{3})+)$/.test(number),'count on row '+(i+1));
  const row=day[code]??={};
  check(!(action in row),'duplicate path on row '+(i+1));
  row[action]=value(Number(number.replaceAll(',','')));
 }
 check(Object.keys(day).length,'no action paths');
 return day;
}
export function summary(root,codes,update){
 const base=get(join(root,'base.json')),counts={};
 let asOf=base.asOf===null?null:date(base.asOf);
 let processed=asOf?Date.parse(base.processedAt??statSync(join(root,'base.json')).mtime.toISOString()):0;
 const now=new Date().toISOString();
 for(const [code,row] of Object.entries(base.counts)){
  check(asOf&&codes.has(code)&&Object.keys(row).every(k=>['likes','uv','glb'].includes(k)),code);
  counts[code]={likes:value(row.likes??0),uv:value(row.uv??0),glb:value(row.glb??0)};
 }
 const dir=join(root,'daily');
 const days=new Set(existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>date(f.slice(0,-5))):[]);
 if(update){
  const d=date(update.date);
  check(!asOf||d>asOf,'date already covered by base snapshot');
  days.add(d);
 }
 for(const day of [...days].sort()){
  if(base.asOf&&day<=base.asOf)continue;
  const entry=day===update?.date?{records:update.records,processedAt:now}:get(join(dir,day+'.json'));
  const records=entry.records;
  processed=Math.max(processed,Date.parse(entry.processedAt));
  for(const [code,r] of Object.entries(records)){
   check(codes.has(code)&&Object.keys(r).every(k=>actions.includes(k)),code);
   const row=counts[code]??={likes:0,uv:0,glb:0};
   row.likes+=value(r.like??0)-value(r.unlike??0);
   row.glb=value(row.glb+value(r.glb??0));row.uv=value(row.uv+value(r.uv??0));
  }
  asOf=day;
 }
 for(const row of Object.values(counts))row.likes=value(Math.max(0,row.likes));
 if(update){
  mkdirSync(dir,{recursive:true});
  const path=join(dir,update.date+'.json');
  writeFileSync(path+'.tmp',JSON.stringify({processedAt:now,records:update.records},null,2)+'\n');renameSync(path+'.tmp',path);
 }
 const through=asOf?new Date(asOf===base.asOf&&base.through?base.through:asOf+'T23:59:59.999Z').toISOString():null;
 return {asOf,through,processedAt:asOf?new Date(processed).toISOString():null,counts};
}
