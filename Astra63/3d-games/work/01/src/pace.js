import {length} from './physics.js'

const key='orbit-rally.ember-pass.1',line=key+'.pace',step=2
export const millis=t=>Math.round(t*1000)
export const direction=ms=>ms<0?'ahead':ms>0?'behind':'even'
export function gapText(ms,digits=3){
  const sign=ms<0?'−':ms>0?'+':''
  return sign+(Math.abs(ms)/1000).toFixed(digits)+'s'
}

// Keep the original numeric PB for existing players. Only compare against a
// complete trace that ends at that exact PB. Storage may be disabled or full.
export function paceRecorder(storage){
  let best=null,reference=null
  try{
    const t=Number(storage.getItem(key))
    if(Number.isFinite(t)&&t>0)best=t
    const data=JSON.parse(storage.getItem(line))
    if(best&&Array.isArray(data)&&data.length===length/step+1&&data[0]===0&&
      data.at(-1)===millis(best)&&data.every((ms,i)=>Number.isSafeInteger(ms)&&(!i||ms>data[i-1])))reference=data
  }catch{}
  let times,lastS,lastT
  function reset(){times=[0];lastS=lastT=0}
  reset()
  function sample(c){
    // Interpolate within the fixed physics step for a crossing in either lane.
    while(times.length*step<=c.s){
      const fraction=(times.length*step-lastS)/(c.s-lastS)
      times.push(millis(lastT+(c.t-lastT)*fraction))
    }
    lastS=c.s;lastT=c.t
  }
  function live(){
    if(!reference||lastS<10)return null
    const i=times.length-1
    // Compare exact crossings. Once stationary, time keeps ticking even if
    // the driver never reaches the next two-metre sample.
    return Math.max(times[i]-reference[i],millis(lastT)-(reference[i+1]??reference[i]))
  }
  function delta(s){
    if(reference)return times[s/step]-reference[s/step]
    // A legacy record has a valid finish even without intermediate splits.
    return s===length&&best?times[s/step]-millis(best):null
  }
  function save(t,missingGhost=false){
    const win=!best||millis(t)<millis(best)
    if(win||((!reference||missingGhost)&&millis(t)===millis(best))){
      if(win)best=t
      reference=times
      try{
        storage.setItem(key,String(best))
        storage.setItem(line,JSON.stringify(reference))
      }catch{}
    }
    return win
  }
  return {reset,sample,live,delta,save,get best(){return best}}
}
