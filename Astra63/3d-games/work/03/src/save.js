import {newRun,coins,gems,birds,pads,islands,trace,respawn,dist,cos,sin,ringCount,trackedRing,setCourse,nightReady} from './game.js'

// Compact, origin-local progress. Save a known arrival, never a midair
// position, motion state, mesh data or coordinates supplied by storage.
const base='astra-arcade.skybound.03.v1'
const bits=set=>[...set].reduce((mask,n)=>mask|(1<<n),0)
export function pack(s){
  const home=s.island===0&&dist(s.checkpoint,newRun().checkpoint)<.01
  const arrival=home?-1:pads.map((p,j)=>({j,d:p.to===s.island?dist(trace(p,1),s.checkpoint):Infinity}))
    .reduce((a,b)=>a.d<b.d?a:b).j
  const row=[8,arrival,bits(s.taken),bits(s.found),Math.round(s.elapsed*1000),
    s.falls,s.course??-1,Number(s.gateOpen===1),s.friends[0]?.bird.island??0,bits(s.rings),trackedRing(s)??-1,s.sights,s.blooms,s.stars,s.verse,Number(s.visit)]
  if(s.bells||s.shells){row[0]=9;row.push(s.bells)}
  if(s.shells){row[0]=10;row.push(s.shells)}
  return JSON.stringify(row)
}
export function unpack(raw){
  if(typeof raw!=='string'||raw.length>160)return null
  let row
  try{row=JSON.parse(raw)}catch{return null}
  if(!Array.isArray(row)||!row.every(Number.isSafeInteger))return null
  const [v,entry,taken,found,ms,falls,course,opened,first,rings=0,goal=-1,sights=0,blooms=0,stars=0,verse=0,visit=0]=row
  const bells=row[16]??0
  const shells=row[17]??0
  if(v<1||v>10||row.length!==v+8||shells<0||shells>4||bells<0||bells>15||bells&&!sights||visit<0||visit>1||visit&&(course<0||course===4&&!nightReady({sights,verse,blooms,stars}))||
    verse<0||verse>3||stars<0||stars>31||blooms<0||blooms>7||sights<0||sights>1||rings<0||rings>=2**ringCount||goal< -1||goal>=ringCount||goal>=0&&course>=0||
    entry< -1||entry>=pads.length||taken<0||taken>=2**coins.length||
    found<0||found>14||found%2||ms<0||ms>1e12||falls<0||course< -1||course>=islands.length||
    (opened!==0&&opened!==1)||![0,2,3].includes(first))return null
  const s=newRun()
  s.bells=bells
  s.shells=shells
  s.sights=sights
  s.blooms=blooms
  s.stars=stars
  s.verse=verse
  s.visit=!!visit
  if(entry!==-1){
    const p=pads[entry]
    s.island=p.to
    s.checkpoint={...trace(p,1),yaw:p.yaw}
  }
  s.elapsed=ms/1000;s.falls=falls;s.course=course<0?null:course
  for(const c of coins)if(taken&(1<<c.coin))s.taken.add(c.coin)
  for(const g of gems)if(found&(1<<g.island))s.found.add(g.island)
  for(let i=0;i<ringCount;i++)if(rings&(1<<i))s.rings.add(i)
  s.gateOpen=found===14?opened:0
  respawn(s)
  if(goal>=0)setCourse(s,null,goal)
  for(const b of birds)if(b.coins.every(c=>s.taken.has(c.coin))){
    const d=b.side*1.5
    const f={bird:b,x:s.x+d*cos(s.yaw),z:s.z+d*sin(s.yaw),y:s.y+1.73,yaw:s.yaw+.42*b.side,age:3}
    if(b.island===first)s.friends.unshift(f);else s.friends.push(f)
  }
  return s
}
export function journal(getStore=()=>localStorage,blue=false){
  // Red keeps the original key, including any earlier save format.
  const key=base+(blue?'.blue':'')
  function read(data){
    const file=unpack(data)
    if(file&&blue)file.blue=true
    return file
  }
  let current=null,local=true
  try{current=read(getStore().getItem(key))}catch{local=false}
  function write(s){
    const data=s&&(s.island||s.taken.size||s.found.size||s.rings.size||s.falls||s.course!=null||s.windRoute||s.sights||s.blooms||s.stars||s.verse||s.shells)?pack(s):null
    current=read(data)
    try{
      const db=getStore()
      if(data)db.setItem(key,data)
      else db.removeItem(key)
      local=true
    }catch{local=false}
    return local
  }
  return {write,blue,get local(){return local},get saved(){return current}}
}

export function journeys(getStore=()=>localStorage){
  const files=[journal(getStore),journal(getStore,true)],key=base+'.cape'
  let active=0
  try{if(getStore().getItem(key)==='1')active=1}catch{}
  function choose(i){
    if(!files[i])throw RangeError('Unknown traveler')
    active=i
    try{getStore().setItem(key,String(i))}catch{}
    return files[i]
  }
  return {files,choose,get current(){return files[active]}}
}
