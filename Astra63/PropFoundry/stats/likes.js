// Keep the last state included in the published counts plus all later
// transitions. A newer snapshot can cut between any two offline clicks.
export function readLikes(raw){
 if(raw==='1')return [[0,true]]; // earlier release had no timestamps
 if(!raw)return [];
 try{
  const rows=JSON.parse(raw);
  if(Array.isArray(rows)&&rows.every((r,i)=>Array.isArray(r)&&r.length===2&&
    Number.isSafeInteger(r[0])&&r[0]>=0&&typeof r[1]==='boolean'&&(!i||rows[i-1][0]<=r[0])))return rows;
 }catch{}
 return [];
}
export function compact(rows,through){
 const last=rows.findLastIndex(([at])=>at<=through);
 return rows.slice(Math.max(last,0));
}
export function adjusted(total,rows,through){
 const before=rows.findLast(([at])=>at<=through)?.[1]??false;
 const current=rows.at(-1)?.[1]??false;
 return Math.max(0,total+Number(current)-Number(before));
}
