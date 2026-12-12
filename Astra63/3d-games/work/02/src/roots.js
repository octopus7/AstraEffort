import {rng,v} from './geometry.js'
import {Color} from 'three'

// Paint in world metres so smaller roots can join the wide buttresses at
// either edge. All strokes become part of the shadow-receiving ground map.
export function forestBed(c,paths){
  const r=rng(74296)
  c.save();c.translate(896,1372);c.scale(28,28)
  function oval(x,y,a,b,angle,ink){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,a,b,angle,0,6.284);c.fill()
  }
  // Moist humus exposed at the worn edges of the path.
  for(let i=0;i<160;i++){
    const z=r()*48-36,x=1.4*Math.sin(z*.6)+(i%2?-1:1)*(.8+r()*9.5)
    const radius=.6+r()*1.95
    const g=c.createRadialGradient(x,z,0,x,z,radius)
    g.addColorStop(0,i%4?'#604137b8':'#241d25c5');g.addColorStop(1,'#44283300')
    c.fillStyle=g;c.fillRect(x-radius,z-radius,2*radius,2*radius)
    for(let j=0;j<32;j++){
      const a=x+(r()-.5)*radius*1.6,b=z+(r()-.5)*radius*1.6
      const s=.018+.081*r()**2
      oval(a,b,s*1.4,s,r()*3,j%4?'#281c1c43':'#caa1755f')
    }
  }
  c.lineCap=c.lineJoin='round'
  // A strip follows the changing tangent, with tapering, raised grain and
  // a contact shadow below the outermost edge. Forks share the parent width.
  function root(x,z,dx,dz,radius,branches){
    const phase=r()*6.28,n=36,L=Math.hypot(dx,dz),points=[]
    for(let i=0;i<=n;i++){
      const t=i/n,l=t*10+phase
      const bend=L*Math.sin(t*Math.PI)*(.061*Math.cos(l*.7)+.028*Math.sin(l*1.39)+.008*Math.sin(l*3))
      points.push({x:x+dx*t-dz/L*bend,z:z+dz*t+dx/L*bend,
        w:radius*(1.02-.99*t)*(.94+.15*Math.sin(l*1.32)+.08*Math.cos(l*3.2))})
    }
    if(branches)paths.push(points)
    for(let i=0;i<=n;i++){
      const a=points[Math.max(0,i-1)],b=points[Math.min(n,i+1)],q=points[i]
      const len=Math.hypot(b.x-a.x,b.z-a.z)
      q.nx=(a.z-b.z)/len;q.nz=(b.x-a.x)/len
      if(q.nz<0){q.nx=-q.nx;q.nz=-q.nz}
    }
    function band(bias,w,ink,jitter=0,first=0,last=n){
      c.beginPath()
      for(const k of [-1,1])for(let j=first;j<=last;j++){
        const i=k<0?j:last+first-j,q=points[i]
        const d=q.w*(bias+k*w+jitter*Math.sin(i*.57+phase+bias*7))
        c.lineTo(q.x+q.nx*d,q.z+q.nz*d)
      }
      c.closePath();c.fillStyle=ink;c.fill()
    }
    band(.2,1.46,'#081c1b83')
    band(.085,1.19,'#171d1bd6')
    if(branches)for(const k of [-1,1]){
      const p=points[k<0?15:21]
      root(p.x,p.z,dx*.37-dz*k*.215,dz*.36+dx*k*.215,p.w*.66,0)
    }
    band(0,1,'#38251e')
    band(-.17,.75,'#624331')
    band(-.24,.5,'#86583b')
    band(-.36,.21,'#996b48')
    for(let i=-5;i<=5;i++)band(i*.16,.017+r()*.05,i%3?'#3424209f':'#d4a772a3',.086)
    for(let j=0;j<6;j++){
      const a=Math.floor(r()*30)
      band(-.34+r()*.33,.024+r()*.04,'#ffeaba97',.12,a,a+3)
    }
    for(let j=0;j<23;j++){
      const a=points[Math.floor(r()*n)],d=(.75+r()*.6)*a.w*(j%2?1:-1)
      const x=a.x+a.nx*d,y=a.z+a.nz*d
      for(let t=0;t<4;t++)oval(x+(r()-.5)*.26,y+(r()-.5)*.26,.038+r()*.105,.038+r()*.08,r()*3,
        ['#162b1adc','#415c23c9','#647b2ead','#a3af4aab'][t])
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<10;j++){
      const z=8-j*4.72+k
      root(k*12.3,z,-k*(6+r()*4),(r()-.5)*11,.47+r()*.44,1)
    }
  }
  root(12.6,-5.1,-10.5,5.85,.97,1)
  root(-12,-5.5,10.4,4.7,.82,1)
  // Two-toned litter with a midrib and pairs of secondary veins.
  const colors=[['#a18934','#c7ac44'],['#795022','#c57828'],['#416c2b','#739e39'],['#275645','#458551']]
  for(let i=0;i<420;i++){
    const x=(r()-.5)*22,z=r()*44-34
    if(Math.abs(x)<2&&r()<.72)continue
    c.save()
    const len=.21+r()**2*.76
    c.translate(x,z);c.rotate(r()*6.28);c.scale(len,len*(.62+r()*.7))
    c.translate(-.45,0)
    oval(.45,.055,.54,.181,.02,'#17201893')
    const pair=colors[i%4]
    for(const k of [-1,1]){
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.27,k*.29,.68,k*.21,1,0)
      c.fillStyle=pair[k<0?0:1];c.fill()
      c.strokeStyle='#eae59a9b';c.lineWidth=.015
      for(let j=1;j<5;j++){
        const a=j*.143
        c.beginPath();c.moveTo(a,0);c.lineTo(a+.16,k*(.151-j*.012));c.stroke()
      }
    }
    c.lineWidth=.025;c.strokeStyle='#ebd991c1';c.beginPath();c.moveTo(-.09,0);c.lineTo(.93,0);c.stroke()
    c.restore()
  }
  c.restore()
}

const umber=new Color(0x76482f)
// Sweep a fluted, oval cross-section from inside the trunk into the soil.
// The second packed texture coordinate follows the grain around the bend.
// Each ring shares its vertices, except for the UV seam on the underside.
export function buttressRoot(parts,spine,thick=false){
  const b=parts.solid,uv=b.uv??=[],sides=spine[0][2]<-18?6:thick?11:8
  const nodes=spine.map(([x,y,z])=>v(x,y,z))
  const span=nodes.at(-1).clone().sub(nodes[0])
  let side=v(span.z,0,-span.x).normalize()
  while(uv.length<b.positions.length/3*2)uv.push(0,0)
  for(let i=0;i<nodes.length;i++){
    const node=nodes[i],radius=spine[i][3]
    const axis=nodes[Math.min(i+1,nodes.length-1)].clone().sub(nodes[Math.max(i-1,0)]).normalize()
    const up=axis.clone().cross(side).normalize()
    side=up.clone().cross(axis).normalize()
    const scale=.73+.17*Math.cos(i*.8)
    for(let j=0;j<=sides;j++){
      const a=j/sides*Math.PI*2-.73+.17*Math.sin(i*.8),x=Math.cos(a),y=Math.sin(a)
      const normal=side.clone().multiplyScalar(x).addScaledVector(up,y/scale).normalize()
      const r=radius*(.96+.092*Math.cos(a*4+i*.67)+.073*Math.sin(a*3-i*.51))
      const pos=node.clone().addScaledVector(side,x*r).addScaledVector(up,y*scale*r)
      // Keep the solid ridge outside the region used for enemy movement
      // and ground warnings. The painted continuation stays at ground level.
      const inset=10.47-Math.abs(pos.x)
      if(inset>0)pos.x=Math.sign(pos.x)*(10.27+.2/(1+inset*5))
      const point=b.positions.length/3
      b.positions.push(pos.x,pos.y,pos.z)
      b.normals.push(normal.x,normal.y,normal.z)
      const c=(.76+.17*normal.y+.12*Math.cos(a*4+i*.67))*(.58+.42*Math.min(1,Math.max(0,pos.y)*2.9))
      b.colors.push(umber.r*c,umber.g*c,umber.b*c)
      uv.push(0,1+Math.round(254*j/sides))
      if(i&&j){
        const p=point-sides-2
        b.indices.push(p,p+1,point,p,point,point-1)
      }
    }
  }
}

export function rootSeams(p,k,paths,trees){
  for(const path of paths){
    const first=path[0]
    if(first.x*k<0||first.z<-32)continue
    const [x,z,radius,start]=trees.reduce((a,b)=>Math.abs(a[1]-first.z)<Math.abs(b[1]-first.z)?a:b)
    const {x:a,z:b,w}=first,span=x-a,bend=Math.sin(b*4)*.6
    const spine=[
      [...start,radius*.24],
      [x-.8*k*radius,3.84,z+.88,radius*.44],
      [a+span*.46,2.56,z*.64+b*.36+bend,1.44*w],
      [a+span*.29,1.43,z*.4+b*.6+bend,1.21*w],
      [a+span*.13,.84,z*.18+b*.82,1.14*w]
    ]
    for(let i=0;i<=14;i+=2){
      const q=path[i],t=Math.min(1,Math.max(0,(Math.abs(q.x)-10.23)/2))
      spine.push([q.x,q.w*(t*1.44-.84),q.z,q.w*(.81+.15*t)])
      if(t===0)break
    }
    buttressRoot(p,spine,true)
  }
}
