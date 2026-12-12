// The centre of the avenue stays open all the way from the market to the pier.
const end=23.18,r=.814,arc=Math.PI*r,lap=4*end+2*arc
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function route(s){
  const q=s%lap
  if(q<2*end)return [-end+q,r,Math.PI/2]
  if(q<2*end+arc){
    const u=(q-2*end)/r
    return [end+r*Math.sin(u),r*Math.cos(u),Math.PI/2+u]
  }
  if(q<4*end+arc)return [3*end+arc-q,-r,-Math.PI/2]
  const u=(q-4*end-arc)/r
  return [-end-r*Math.sin(u),-r*Math.cos(u),u-Math.PI/2]
}
export function crossing(){
  let s=end-7.71,x=-7.71,z=r,yaw=Math.PI/2,speed=0,d=0,weight=0,shift=0,side=0
  const stops=[end+13.94,3*end+arc+13.73]
  let stop=0,base=0,pause=0,clock=0,lastX,lastZ,waiting=0
  return (dt,px,pz)=>{
    clock+=dt
    pz+=4
    const vx=dt&&lastX!=null?clamp((px-lastX)/dt,-2.02,2.02):0
    const vz=dt&&lastZ!=null?clamp((pz-lastZ)/dt,-2.02,2.02):0
    const initial=lastX==null
    lastX=px;lastZ=pz
    // Yield to a crossing before committing to a passing side.
    const crossing=Math.abs(vz)>.83&&Math.abs(pz-z+.68*vz)<1.89&&Math.abs(px-x+.68*vx)<2.09
    const gap=stops[stop]+base-s
    pause=Math.max(0,pause-dt)
    const lag=Math.abs(x-route(s)[0])
    speed+=clamp((pause||crossing||lag>.63?0:Math.min(1.088,Math.sqrt(gap*3.78)))-speed,-dt*2.48,dt*2.22)
    const step=Math.min(gap,speed*dt)
    s+=step
    if(step===gap){
      pause=3.83
      if(stop)base+=lap
      stop=1-stop
    }
    const [cx,cz,heading]=route(s)
    // Pick one side on approach. Keep it until the umbrella has gone past the walker.
    const dx=px-cx,dz=pz-cz,near=Math.abs(dx)
    if(near>3.48||Math.abs(dz)>2.61)side=0
    else if(!crossing&&!side&&Math.abs(dz)<1.25)side=pz>.09?-1:pz<-.09?1:Math.sign(cz)||1
    const u=clamp((3.48-near)/2.51,0,1)
    const bias=side*clamp(1.28+dz*side,0,2.17)*u*u*(3-2*u)
    shift+=clamp(bias-shift,-1.62*dt,1.62*dt)
    // If a crossing has already reached the same x, step along the lane, not into a shop.
    if(!crossing)waiting=0
    else if(!waiting)waiting=Math.sign(x-px-.37*vx)||1
    const goalX=waiting?clamp(px+waiting*Math.max(1.23,(cx-px)*waiting),-24.72,24.72):cx
    const goal=clamp(cz+shift,-1.29,1.29)
    const k=initial?1:Math.min(1,dt*1.91/Math.max(.000001,Math.hypot(goalX-x,goal-z)))
    let nx=x+k*(goalX-x),nz=z+k*(goal-z)
    // Also cover a player cutting across the route, a resumed save or a sudden reversal.
    const ax=nx-px,az=nz-pz,dist=Math.hypot(ax,az)
    if(dist<1.09){
      const angle=Math.atan2(az,ax)
      nz=clamp(pz+1.09*Math.sin(angle),-1.29,1.29)
      const needed=Math.sqrt(Math.max(0,1.09**2-(nz-pz)**2))
      nx=px+(Math.sign(ax)||1)*needed
      if(Math.abs(nx)>24.93)nx=px-Math.sign(nx)*needed
    }
    const advance=Math.hypot(nx-x,nz-z)
    const look=Math.atan2(nx-x,nz-z)
    const diff=(advance>dt*.15?look:heading)-yaw
    yaw+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-dt*3.91,dt*3.91)
    if(dt>0)d+=Math.min(advance,dt*2.52)
    weight+=clamp(Math.min(1,advance/Math.max(.0001,dt*.85))-weight,-dt*4,dt*4)
    x=nx;z=nz
    return {x,z:z-4,yaw,d,weight,clock,pause}
  }
}
