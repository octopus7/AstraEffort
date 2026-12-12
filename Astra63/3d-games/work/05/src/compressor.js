// Air reserve is a cue for the engine's auxiliary motion only. The pump has
// its own steam supply so the mechanism can recharge while the train stands.
export function compressor(slider){
  const home=slider.position.y
  let charge=.5,previous=0,phase=0,running=false
  slider.castShadow=false
  slider.position.y=home-.053
  return {
    slider,hit:0,
    step(dt,speed){
      this.hit=0
      if(!slider.parent.visible){
        charge=.5;previous=phase=0;running=false
        slider.position.y=home-.053
        return
      }
      if(!dt)return
      charge=Math.max(0,charge-.01*dt-.026*Math.max(0,previous-speed))
      previous=speed
      if(charge<.68)running=true
      if(!running)return
      // The fittings clock is capped at .25s. One half-stroke takes .44s.
      const before=phase
      phase+=1.13*dt
      if(before<.5&&phase>=.5||phase>=1){
        this.hit=phase>=1?2:1
        charge=Math.min(1,charge+.054)
        if(phase>=1){
          phase--
          if(charge>=.955){running=false;phase=0}
        }
      }
      slider.position.y=home-.053*Math.cos(2*Math.PI*phase)
    }
  }
}
