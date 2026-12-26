import {readFileSync} from 'node:fs';
import {parseDay,summary} from './summary.mjs';
const [date,file]=process.argv.slice(2);
if(!file)throw Error('npm run stats -- YYYY-MM-DD path-to-daily.csv');
const codes=new Set(JSON.parse(readFileSync('catalog.json')).map(p=>p.code));
const records=parseDay(readFileSync(file,'utf8'),codes);
const snapshot=summary('stats',codes,{date,records});
console.log(date,Object.keys(records).length,'props updated. Snapshot through',snapshot.asOf);
await import('../pack.mjs');
