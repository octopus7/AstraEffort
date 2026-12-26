import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {summary,parseDay} from '../stats/summary.mjs';
import {adjusted,compact,readLikes} from '../stats/likes.js';

test('modern action paths use the same validation as the other themes',()=>{
 const codes=new Set(['M001']);
 assert.deepEqual(parseDay('/like/M001,2\n/uv/M001,1\n/glb/M001,1',codes),{M001:{like:2,uv:1,glb:1}});
 assert.throws(()=>parseDay('/like/M999,1',codes));
});

test('only changes after the snapshot cutoff affect the count',()=>{
 const clicks=[[20,true],[40,false],[60,true]];
 assert.equal(adjusted(8,clicks,10),9);
 assert.equal(adjusted(8,clicks,20),8);
 assert.equal(adjusted(8,clicks,50),9);
 assert.equal(adjusted(8,clicks,60),8);
 assert.equal(adjusted(8,clicks.slice(0,2),30),7);
 assert.equal(adjusted(8,clicks.slice(0,2),10),8);
 assert.equal(adjusted(0,clicks.slice(0,2),20),0);
 assert.equal(adjusted(8,readLikes('1'),30),8);
 assert.deepEqual(compact(clicks,50),clicks.slice(1));
 assert.deepEqual(readLikes(JSON.stringify(clicks)),clicks);
});

test('daily aggregates replace repeated days and respect the base date',()=>{
 mkdirSync('.local',{recursive:true});
 const root=mkdtempSync('.local/counts-'),codes=new Set(['F001','I002']);
 writeFileSync(root+'/base.json',JSON.stringify({asOf:'2026-01-01',counts:{F001:{likes:7,glb:3,uv:5}}}));
 const records=parseDay('Path,Views\n/like/F001,4\n/unlike/F001,1\n/uv/I002\t12\n/glb/F001,"1,000"\n/other,80',codes);
 const date='2026-01-02';
 const first=summary(root,codes,{date,records});
 assert.deepEqual(first.counts.F001,{likes:10,glb:1003,uv:5});
 assert.deepEqual(first.counts.I002,{likes:0,glb:0,uv:12});
 assert.deepEqual(summary(root,codes,{date,records}).counts,first.counts);
 assert.equal(first.through,'2026-01-02T23:59:59.999Z');
 assert(Number.isFinite(Date.parse(first.processedAt)));
 const corrected=summary(root,codes,{date,records:{F001:{unlike:10}}});
 assert.deepEqual(corrected.counts.F001,{likes:0,glb:3,uv:5});
 assert.deepEqual(summary(root,codes),corrected);
 assert.throws(()=>summary(root,codes,{date:'2026-01-01',records}));
 assert.throws(()=>parseDay('/like/F999,3',codes));
 assert.throws(()=>parseDay('/like/F001,4\n/like/F001,4',codes));
 assert.throws(()=>parseDay('/glb/F001,3k',codes));
});
