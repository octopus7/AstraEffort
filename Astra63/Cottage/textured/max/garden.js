import {V,X,Y,Z,sin,cos,abs,mix,PI,seq,ramp,min,max,pow,noise,grain,clamp,herb,soil} from './form.js'
import {rock} from './masonry.js'

// A gently scalloped patch of turf. The organic boundary is the actual
// open edge of the ground, visible from every orbit angle.
const elevation=(x,z)=>-5+3.3*grain(4.2,x/104+z/223)+2.7*grain(6,z/120-x/143)
function terrain(g){
  const s=g.style(soil,0xc69762)
  const r=224
  g.grid(r,64,(u,v,i,j)=>{
    const t=u*PI*2
    const shape=pow(pow(abs(cos(t)),2.21)+pow(abs(sin(t)),2.21),-1/2.21)
    const amount=1+.032*grain(12,cos(t)*9)+.033*noise(sin(t)*13+11)+.017*noise(cos(t)*39+sin(t)*29+30)
    const radius=shape*mix(1,amount,v)*v
    const x=511*cos(t)*radius+32, z=863*sin(t)*radius+91
    const h=elevation(x,z)+3.8*sin(PI*v)+g.rand(-1,1)
    return g.point(s,V(x,h,z),x,z,1,g.rand(0,.12))
  },true,true)
}
export function garden(g){
  terrain(g)
  const greens=[0x82862b,0x929a22,0x8d9327,0x606d23,0x728024,0xb1a837,0xa7aa39]
  const tuft=(x,z,scale=1,n=10)=>{
    const base=elevation(x,z)-2
    for(let i=0;i<n;i++){
      const s=g.style(herb,g.pick(greens),g.rand(.91,1.08))
      const a=PI*2*(i/n+g.rand(-.05,.05))
      const dx=sin(a),dz=cos(a)
      const height=g.rand(23,70)*scale, reach=(80*scale-height)*.54+g.rand(10,37)*scale
      const spread=g.rand(3,20)*scale, width=g.rand(4.7,11.4)*scale
      const tilt=g.rand(-.6,.6)
      for(let f of [1,-1])g.grid(6,2,(t,j)=>{
        const b=a+tilt*t, r=reach*pow(t,1.73)+spread
        const v=2*j-1,w=width*(.59+sin(t*PI)*.52)*pow(1-t,.6)
        const p=V(x+dx*r+v*w*cos(b),base+height*(1.48*t-.48*t*t),z+dz*r-v*w*sin(b))
        p.y-=abs(v)*w*.36
        const k=(.46+.73*t)*(1-.17*v)
        return g.point(s,p,t,v,k)
      },f>0)
    }
  }
  for(const [x,z,size] of [[-408,353,1.22],[-337,407,.75],[111,431,.89],[364,462,1.21],[454,233,1.03],[421,-274,1.21],[-398,-332,1.14],[136,-483,.92],[-305,-509,.57],[-438,-47,.87],[-306,620,.47],[243,612,.39],[130,792,.31],[-77,869,.39]])tuft(x,z,size)
  for(let i=0;i<68;i++){
    let a=i%2?1:-1, b=i%3===0
    const x=b?g.rand(-355,368):a*g.rand(405,441)
    const z=b?(i%5?-1:1)*g.rand(370,421):g.rand(-325,342)
    if(!(z>0&&x<70&&x>-270))tuft(x,z,g.rand(.16,.48),5)
  }
  for(let i=0;i<25;i++){
    const a=g.rand(0,PI*2),x=445*cos(a),z=654*sin(a)+64
    const size=g.rand(13,39)
    if(z>0&&abs(x+120)<118)continue
    rock(g,V(x,elevation(x,z),z),size,size*.58,size*.83,g.pick([0x9c7e65,0xb19277,0xad8c72]),{round:.91,grid:3,rough:1.6})
  }
}
