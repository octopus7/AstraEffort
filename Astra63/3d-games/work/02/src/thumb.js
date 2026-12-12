import {dashTime,pulseTime} from './combat.js'

// Use one contact for steering and one for auto fire. A skill can only be
// armed again by returning to the firing pad, never by holding over a skill.
export function fireGesture(fire,dash,pulse,press){
  let owner=null,armed=false
  function release(id=owner){
    if(owner!==id)return
    owner=null;armed=false
    fire.parentElement.classList.remove('firing','returning')
  }
  function start(id){
    if(owner!==null)return
    owner=id;armed=true
    fire.setPointerCapture(id)
    fire.parentElement.classList.add('firing')
    press('KeyF')
  }
  function slide(id,over){
    if(owner!==id||owner===null)return
    if(!armed&&over===fire){
      armed=true
      fire.parentElement.classList.remove('returning')
    }
    else if(armed&&(over===dash||over===pulse)){
      armed=false
      fire.parentElement.classList.add('returning')
      press(over===dash?'Space':'KeyE')
    }
  }
  return {start,slide,release,active:()=>owner!==null}
}

// Match each ring to its simulated cooldown. Pausing freezes both the arc
// and the remaining seconds, including on slower devices.
function timer(el,t,full){
  if(t<=0){
    if(el.dataset.time!==undefined){
      delete el.dataset.time
      el.style.removeProperty('--charge')
    }
    return
  }
  const tenths=Math.ceil(t*10)
  const text=(tenths/10).toFixed(1)+'s'
  if(el.dataset.time!==text)el.dataset.time=text
  const progress=Math.round(100*(1-t/full))+'%'
  if(el.style.getPropertyValue('--charge')!==progress)el.style.setProperty('--charge',progress)
}
export function cooldowns(dash,pulse,p){
  timer(dash,p.dash,dashTime)
  timer(pulse,p.pulse,pulseTime)
}
