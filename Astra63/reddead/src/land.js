export const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
export const mix=(a,b,k)=>a+(b-a)*k
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0; return n/4294967296}}
const {sin,cos,abs,min,max,hypot}=Math
export const river=x=>2.3*sin(x*.092)+sin(x*.171)
export const ford=[-36,river(-36)]
export const ways=[
 [[0,185],[0,96],[3,78],[20,56],[30,27],[30,-31],[17,-72],[5,-103],[-6,-145],[-5,-176]],
 [[0,96],[-20,66],[-36,21],ford,[-35,-25],[-20,-62],[5,-103]],
 [[0,96],[-7,64],[0,9],[-1,-12],[-9,-32],[-20,-62]],
 [[-36,12],[0,9],[30,28]],
 [[-20,-62],[-24,-90],[-15,-124],[-6,-145]],
 [[-35,119],[24,119]], [[-42,146],[24,146]]
]
const lines=[]
for(const way of ways) for(let j=1;j<way.length;j++){
 const [x,z]=way[j-1],[u,v]=way[j], dx=u-x,dz=v-z
 lines.push([x,z,dx,dz,1/(dx*dx+dz*dz)])
}
export function road(x,z){
 let best=1e5
 for(let i=0;i<lines.length;i++){
   const a=lines[i],p=x-a[0],q=z-a[1],t=clamp((p*a[2]+q*a[3])*a[4])
   best=min(best,(p-t*a[2])**2+(q-t*a[3])**2)
 }
 return Math.sqrt(best)
}
export const clear=(x,z)=> (z>=89&&z<=180&&abs(x)<55)||(z<-157&&z>-206&&x>-29&&x<17)||abs(x-30)<4.65||hypot(x,z-8)<4
export function ground(x,z){
 const bank=abs(z-river(x)), track=abs(x-30),az=abs(z)
 let m=2.3+1.4*sin(.07*x+.027*z)+.91*cos(.12*z-.03*x)+.23*cos(.21*x+.14*z)+.085*sin(.52*x+.3*z)+.04*cos(.72*z-.89*x)
 m+=smooth(59,230,max(abs(x),az-95))*(23+10*sin(x*.058+z*.014)+6*cos(.097*z-.04*x)+1.6*sin(.29*x+.134*z))
 const town=max(abs(x)-55,89-z,z-181),mill=max(-29-x,x-17,z+158,-206-z)
 m=mix(2,m,smooth(0,19,min(town,mill)))
 const rise=mix(1.65,3.1,1-smooth(0,9,track))
 m=mix(rise,m,smooth(10,32,bank))
 m=mix(m,3-smooth(28,88,az),1-smooth(1.95,7,track))
 const w=4.1+.49*sin(x*.61)+.62*cos(x*.31)
 const bottom=-.49+.09*cos(x*1.56+z*.6)+.18*(1-smooth(0,7,abs(x+36)))
 return mix(bottom,m,smooth(w-2.25,w+6.2,bank))
}
export const onBridge=(x,z)=>abs(x-30)<3.5&&abs(z)<=25
export function floorY(x,z){
 if(onBridge(x,z))return 3.06
 const h=ground(x,z)
 return h+(.06+.10*(1-smooth(.7,1.2,abs(x-30))))*(1-smooth(1.2,1.8,abs(x-30)))*smooth(22,26,abs(z))
}
