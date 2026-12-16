export const skies={
 clear:{name:'맑음',rain:0,mist:4,day:1,cloud:.06,wet:0},
 sunset:{name:'노을',rain:0,mist:14,day:0,cloud:.36,wet:.82},
 cloudy:{name:'흐림',rain:0,mist:32,day:.7,cloud:1,wet:.14},
 rain:{name:'비',rain:80,mist:22,day:.02,cloud:.92,wet:0}
}
export const defaults={sky:'sunset',rain:0,mist:14,quality:'auto',volume:0,sensitivity:100,exposure:100}
export const storage='pangyo.tour.1'
export function preferences(value){
 const prefs={...defaults}
 if(Object.hasOwn(skies,value?.sky))prefs.sky=value.sky
 if(['auto','low','high','ultra'].includes(value?.quality))prefs.quality=value.quality
 for(const [key,min,max] of [['volume',0,100],['rain',0,100],['mist',0,100],['sensitivity',25,200],['exposure',60,150]]){
  if(Number.isFinite(value?.[key]))prefs[key]=Math.max(min,Math.min(max,value[key]))
 }
 return prefs
}
export function climate({sky,rain,mist}){
 const preset=skies[sky],amount=rain/100,haze=mist/100
 const cloud=preset.cloud+(1-preset.cloud)*amount
 const day=preset.day*(1-.57*amount)
 return {day,cloud,rain:amount,wet:Math.max(preset.wet,Math.sqrt(amount)),mist:haze,
  density:.0024+.012*haze,light:(1-cloud*.89)*(1-.47*haze)}
}
