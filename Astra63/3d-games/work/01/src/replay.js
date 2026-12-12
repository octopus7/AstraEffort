import {carState,drive,length,smooth} from './physics.js'
import {millis} from './pace.js'

const key='orbit-rally.ember-pass.1.ghost1',limit=8192
// One integer per input change: fixed tick in the upper bits, five controls
// in the low bits. Replay runs its own car through the same 120 Hz integrator.
export function recorder(storage,best){
  let source=null,enabled=true
  try{
    const [ms,events]=JSON.parse(storage.getItem(key))
    if(best&&ms===millis(best)&&Array.isArray(events)&&events.length&&events.length<=limit&&
      events.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<ms*4+32&&
        (i?Math.floor(n/32)>Math.floor(events[i-1]/32):n<32)))source=events
  }catch{}
  try{enabled=storage.getItem(key+'.hide')!=='1'}catch{}
  let current,tick,previous,pos,other,controls
  function reset(){
    current=[];tick=pos=0;previous=-1
    other=source?carState():null
    controls={}
  }
  reset()
  function step(keys,dt){
    const mask=keys.up|keys.down<<1|keys.left<<2|keys.right<<3|keys.hand<<4
    if(mask!==previous&&current.length<=limit)current.push(tick*32+mask)
    previous=mask
    if(other&&other.s<length){
      const entry=source[pos]
      if(Math.floor(entry/32)===tick){
        controls.up=entry&1;controls.down=entry>>1&1
        controls.left=entry>>2&1;controls.right=entry>>3&1;controls.hand=entry>>4&1
        pos++
      }
      drive(other,controls,dt)
    }
    tick++
  }
  function save(t,win,best){
    if(!win&&(source||millis(t)!==millis(best)))return
    source=current.length<=limit?current:null
    try{
      if(source)storage.setItem(key,JSON.stringify([millis(t),source]))
      else storage.removeItem(key)
    }catch{}
  }
  function toggle(){
    enabled=!enabled
    try{storage.setItem(key+'.hide',enabled?'0':'1')}catch{}
  }
  return {reset,step,save,toggle,get enabled(){return enabled},get available(){return !!source},
    get car(){return enabled&&other&&other.s<length?other:null}}
}
export function ghostVisibility(player,ghost){
  const ahead=ghost.s-player.s
  const spread=Math.max(ahead,1.7*Math.abs(ghost.x-player.x))
  return smooth((spread-2.5)/3)*smooth((ahead+.75)/2)*(1-smooth((ahead-65)/33))
}
