// Han Jin-sub, Pangyo SK Chemicals, 2010.
// Five interlocked bodies open at the front and converge behind.
// The relief, stance and plinth are an interpretation of that description.
const stone=rgb=>[rgb,'stone']
const ash=stone(0x999b99),light=stone(0xa7a8a5),shade=stone(0x868986)
const tones=[0x9a9c99,0xa0a29f,0x9c9e9b,0x999b99,0x9ea09e].map(stone)
const tau=2*Math.PI,step=tau/5,cy=1.59

export function unity({box,ellipsoid,facet,rod}){
 // Narrow ashlar footing with a shallow rebate below the carved block.
 box(stone(0x606561),0,.047,0,1.73,.094,1.01)
 box(stone(0x858984),0,.13,0,1.65,.075,.94)
 box(ash,0,.24,0,1.36,.16,.71)

 // A continuous cross-section encloses a genuine opening all the way
 // through the block. The five ridges sweep inwards on the concave back.
 const profile=[[.332,.016],[.362,.152],[.483,.237],[.703,.267],
  [.98,.232],[1.169,.166],[1.313,.082],[1.35,-.036],[1.264,-.203],
  [1.104,-.267],[.849,-.24],[.597,-.184],[.452,-.166],[.365,-.106]]
 const n=80
 const surface=Array.from({length:n},(_,i)=>{
  const a=i*tau/n
  return profile.map(([r,d])=>{
   const wave=Math.cos(5*a+(1-r)*(d<0?2.4:-1.2))
   const edge=r>1.1?(r-1.1)*.17:.014
   const rr=r+edge*wave+.004*Math.sin(21*a+16*d)
   const z=d+(d<0?-.037:.025)*wave
   return [Math.sin(a)*rr,cy+Math.cos(a)*rr,z]
  })
 })
 for(let i=0;i<n;i++){
  const a=surface[i],b=surface[(i+1)%n]
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   const tint=j===0||k===0?shade:tones[(7*i+13*j)%5]
   facet(tint,a[j],b[j],b[k])
   facet(tint,a[j],b[k],a[k])
  }
 }

 for(let i=0;i<5;i++){
  const a=step*i,c=Math.cos(a),s=Math.sin(a)
  // Local x follows the circumference, y points out from the centre.
  const point=(x,y,z)=>[c*x+s*y,cy+c*y-s*x,z]
  const oval=(tint,x,y,z,w,h,d,angle=0)=>{
   ellipsoid(tint,...point(x,y,z),w,h,d,0,0,angle-a)
  }
  // Sweep a flattened section along each limb. The ends merge into
  // neighbouring bodies and the broad stone web behind the figures.
  function sweep(rows){
   let previous
   for(let j=0;j<rows.length;j++){
    const [x,y,z,w,d]=rows[j]
    const before=rows[Math.max(0,j-1)],after=rows[Math.min(rows.length-1,j+1)]
    const angle=Math.atan2(after[1]-before[1],after[0]-before[0])
    const ring=Array.from({length:10},(_,k)=>{
     const t=k*tau/10,q=w*Math.cos(t)
     return point(x+q*Math.sin(angle),y-q*Math.cos(angle),z+d*Math.sin(t))
    })
    if(previous)for(let k=0;k<ring.length;k++){
     const next=(k+1)%ring.length
     const tint=tones[(j*3+k+i)%5]
     facet(tint,previous[k],ring[k],ring[next])
     facet(tint,previous[k],ring[next],previous[next])
    }
    previous=ring
   }
  }
  oval(ash,-.045,.828,.207,.581,.697,.477,-.21)
  oval(light,.008,1.192,.219,.399,.422,.379,-.09)
  oval(ash,.013,1.179,.396,.073,.111,.06)
  for(const sign of [-1,1]){
   rod(shade,point(.1*sign,1.221,.375),point(.045*sign,1.212,.402),.014)
   sweep([[sign*.11,.68,.243,.112,.097],[sign*.132,.527,.247,.116,.123],
    [sign*.185,.44,.23,.091,.09],[sign*.25,.408,.169,.077,.072],
    [sign*.319,.403,.125,.04,.035]])
   // Arms from consecutive figures meet exactly halfway around each arc.
   const end=step/2
   sweep([[sign*.098,.913,.2,.092,.065],[sign*.234,.967,.245,.149,.137],
    [sign*.337,1.074,.228,.126,.113],[sign*.474,1.157,.203,.116,.113],
    [sign*.584,1.139,.166,.111,.101],[sign*.706,1.048,.103,.087,.084],
    [sign*1.2*Math.sin(end),1.2*Math.cos(end),.042,.077,.061]])
  }
  // The reverse turns the same five masses towards the aperture.
  sweep([[.522,1.036,-.155,.117,.063],[.344,.958,-.237,.176,.107],
   [.143,.849,-.227,.2,.119],[-.028,.682,-.186,.173,.125],
   [-.092,.545,-.167,.118,.105],[-.057,.412,-.087,.077,.057]])
 }
}
