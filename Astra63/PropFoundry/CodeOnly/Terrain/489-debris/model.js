import * as THREE from 'three'

// 깨진 기와 무더기. Local floor y=0. Mixture of broken pan, cover
// and stamped circular eave tiles, with the best surviving face towards +Z.
export const view=[.36,.72,1]

export function createProp(){
  const root=new THREE.Group()
  root.name='깨진 기와 무더기'
  let seed=67127
  const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=xs=>xs[Math.floor(rnd(0,xs.length))]
  const tau=Math.PI*2,V=(...p)=>new THREE.Vector3(...p)
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const materials=[]
  function mat(name,roughness){
    const batch={pos:[],col:[],uv:[],mat:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:THREE.DoubleSide})}
    materials.push(batch)
    return batch
  }
  const glaze=mat('Burnished blue-black roof tile',.52)
  const fired=mat('Ochre clay exposed along the fractures',.895)
  const dull=mat('Sooty unglazed underside and fine cracks',.85)
  const relief=mat('Raised floral stamp on a chipped round eave',.583)
  const palette=['#4a5767','#364253','#42586b','#657587','#394958','#677b8d','#556577']
  const height=new Map()
  const grid=.004

  // Drop each piece onto the existing pile along the gravity axis. A small
  // height field records both sides of each curved fragment before placement.
  function piece(x,z,yaw,pitch,roll,build){
    const e=new THREE.Euler(pitch,yaw,roll,'YXZ')
    const at=(a,b,c)=>V(a,b,c).applyEuler(e).add(V(x,0,z))
    const tris=[],local=new Map()
    let floor=Infinity
    function tri(m,a,b,c,p,q=p,w=p){
      const n=b.clone().sub(a).cross(c.clone().sub(a))
      if(n.lengthSq()<1e-18)return
      const axes=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z))?['x','z']:Math.abs(n.x)>Math.abs(n.z)?['z','y']:['x','y']
      tris.push([m,[a,b,c],[p,q,w],axes])
    }
    function raster(a,b,c){
      const n=b.clone().sub(a).cross(c.clone().sub(a))
      floor=Math.min(floor,a.y,b.y,c.y)
      if(Math.abs(n.y)<1e-11)return
      const i0=Math.ceil(Math.min(a.x,b.x,c.x)/grid),i1=Math.floor(Math.max(a.x,b.x,c.x)/grid)
      const j0=Math.ceil(Math.min(a.z,b.z,c.z)/grid),j1=Math.floor(Math.max(a.z,b.z,c.z)/grid)
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const u=i*grid-a.x,v=j*grid-a.z
        const b1=(v*(c.x-a.x)-u*(c.z-a.z))/n.y,b2=(u*(b.z-a.z)-v*(b.x-a.x))/n.y
        if(b1<0||b2<0||b1+b2>1)continue
        const y=a.y+b1*(b.y-a.y)+b2*(c.y-a.y),key=i*1000+j
        const l=local.get(key)
        if(l){l[0]=Math.min(l[0],y);l[1]=Math.max(l[1],y)}
        else local.set(key,[y,y])
      }
    }
    const quad=(m,a,b,c,d,l,k=l,p=k,q=l)=>{
      tri(m,a,b,c,l,k,p);tri(m,a,c,d,l,p,q)
    }
    build(at,tri,quad)
    let dy
    // A contact near just one corner can leave a shard teetering. Choose
    // the lower of nearby resting angles, then rasterize the rotated solid.
    for(const step of [.25,.19,.13,0]){
      local.clear()
      floor=Infinity
      for(const [,points] of tris)raster(...points)
      dy=-floor
      for(const [key,[low]] of local)dy=Math.max(dy,(height.get(key)??0)-low-.0023)
      if(!step||dy+floor<.006||local.size<90||tris.length>680)break
      const support=[]
      for(const [key,[low]] of local){
        const i=Math.round(key/1000)
        support.push([i*grid-x,(key-1000*i)*grid-z,(height.get(key)??0)-low-.0023])
      }
      let best=dy-.001,rx=0,rz=0
      for(const a of [-step,0,step])for(const b of [-step,0,step]){
        if(!a&&!b)continue
        let d=-Infinity
        for(const [u,v,w] of support){
          d=Math.max(d,w-u*b+v*a)
          if(d>=best)break
        }
        if(d<best){best=d;rx=a;rz=b}
      }
      if(!rx&&!rz)continue
      const pivot=V(x,0,z),e=new THREE.Euler(rx,0,rz)
      const points=new Set()
      for(const [,ps] of tris) for(const p of ps)points.add(p)
      for(const p of points)p.sub(pivot).applyEuler(e).add(pivot)
    }
    for(const [key,[,top]] of local)height.set(key,Math.max(height.get(key)??0,top+dy))
    for(const [m,points,colors,[u,v]] of tris) for(let k=0;k<3;k++){
      const p=points[k],c=colors[k]
      m.pos.push(p.x,p.y+dy,p.z);m.col.push(c.r,c.g,c.b);m.uv.push(p[u],p[v])
    }
  }
  function tile(x,z,yaw,pitch,roll,R,span,L,state='split',hue=pick(palette)){
    piece(x,z,yaw,pitch,roll,(at,tri,quad)=>{
      const count=Math.max(5,Math.ceil(span*7))
      const base=C(hue),sub=C('#534846'),clay=C(pick(['#bc7854','#b57450','#bf8358','#c18b64']))
      const half=R*span*.5
      const t=Math.min(.018,L*.21,half*.25)
      const small=L<.095
      const tip=rnd(-.23,.23),notch=rnd(.1,.87),breakAtFront=state!=='rim'
      const warp=rnd(0,tau)
      const rows=[]
      // Thick curved section, staggered break, rounded slip-glazed factory edge.
      for(let i=0;i<=count;i++){
        const u=i/count,a=(u-.5)*span
        const front=breakAtFront?L*(.51+tip*(u-.5)+rnd(-.068,.054)-.23*Math.max(0,1-Math.abs(u-notch)*7)) : L*.5+.0008*Math.sin(15*u)
        const back=L*(-.5+rnd(-.08,.063)+.22*Math.max(0,1-Math.abs(u+notch-1)*4))
        const bevel=Math.min(.0032,t*.16)
        const Z=[back,back+bevel,back+bevel*2.4,(back+front)*.5,front-3*bevel,front-bevel,front]
        const curve=(r,z)=>at(Math.sin(a)*r,Math.cos(a)*r-R*.78,z)
        const top=[],inside=[]
        const edge=i===0||i===count
        for(let j=0;j<Z.length;j++){
          const v=Z[j]/L
          const worn=j===0||j===6
          const rim=!breakAtFront&&j===4?.0042:0
          const wave=Math.cos(16*u+warp)*.00064+.00043*Math.sin(7*v+warp)
          const d=wave-(edge||worn?bevel:0)+rim
          const brightness=(.99+.1*Math.sin(9*u+warp)+.083*Math.cos(5*u+v*4))*(.92+.15*u+.1*v)
          const c=C(base,brightness*(edge?1.35:worn?1.33:1))
          const foot=C(sub,(.74+.25*u)*(1+.2*v))
          top.push([curve(R+d,Z[j]),c])
          inside.push([curve(R-t+wave+(worn||edge?bevel*.75:0),Z[j]),foot])
        }
        rows.push({a,front,back,top,inside})
        if(i){
          const prev=rows[i-1]
          for(let j=1;j<Z.length;j++){
            const draw=(m,p,q)=>{
              const [a,b,c,d]=[p[j-1],p[j],q[j],q[j-1]]
              quad(m,a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1])
            }
            draw(glaze,prev.top,top);draw(dull,inside,prev.inside)
          }
          for(const j of [0,6]){
            const a=prev.top[j][0],b=top[j][0],c=inside[j][0],d=prev.inside[j][0]
            const exposed=j===0||breakAtFront
            const m=exposed?fired:glaze
            const color=exposed?C(clay,rnd(.82,1.19)):C(base,1.18)
            const k=a.clone().lerp(b,.52).lerp(d,.44)
            k.z+=rnd(-.0017,.0017)
            tri(m,a,b,k,color,C(color,1.16),color)
            tri(m,b,c,k,color,C(color,.56),color)
            tri(m,c,d,k,C(color,.56),C(color,.73),C(color,.85))
            tri(m,d,a,k,C(color,.73),color,color)
          }
        }
        if(edge)for(let j=1;j<Z.length;j++){
          const m=state==='shard'?fired:dull
          const c=m===fired?clay:C(base,.84)
          quad(m,top[j-1][0],inside[j-1][0],inside[j][0],top[j][0],c,C(c,.68),C(c,.72),c)
        }
      }
      if(small||state==='shard')return
      // Follow the facets of the glaze closely with branching hairline cracks.
      const surf=(u,v)=>{
        const a=Math.min(count-1,Math.floor(count*u)),alpha=count*u-a
        const evalRow=row=>{
          const k=Math.min(5,Math.floor(v)),s=v-k
          return row.top[k][0].clone().lerp(row.top[k+1][0],s)
        }
        const p=evalRow(rows[a]).lerp(evalRow(rows[a+1]),alpha)
        return p.add(at(Math.sin((u-.5)*span)*.00062,Math.cos((u-.5)*span)*.00062,0).sub(at(0,0,0)))
      }
      const start=rnd(.27,.62),dir=rnd()<.5?1:-1
      const crack=[[0,6],[.032,5.24],[-.009,4.13],[.038,3.91],[.065,3.33],[.052,3.21],[.128,2.97],[.188,2.48]]
      const fissure=(path,width)=>{
        let prev
        path.forEach(([x,v],i)=>{
          const u=start+dir*x,dx=width*(1-i/path.length)
          const pair=[surf(u-dx,v),surf(u+dx,v)]
          if(prev)quad(dull,prev[0],pair[0],pair[1],prev[1],C('#29272a'))
          prev=pair
        })
      }
      fissure(crack,.0016/half*.5)
      fissure([[.065,3.33],[.107,3.54],[.202,3.57],[.23,3.86]],.00088/half*.5)
      for(let i=0;i<9;i++){
        const u=rnd(.094,.915),v=rnd(1.72,4.3)
        const tone=C(base,rnd()<.48?.66:1.32)
        tri(glaze,surf(u,v),surf(u+.017,v+.025),surf(u+.006,v+rnd(.034,.38)),tone)
      }
    })
  }
  // Broad concave and convex pans, then the narrower barrel covers.
  tile(-.244,-.035,-.38,.035,-.076,.19,1.46,.358,'split')
  tile(.011,-.078,.14,-.026,Math.PI+.047,.184,1.38,.345,'rim')
  tile(.265,-.044,.688,.038,.12,.111,2.533,.307,'rim','#43546a')
  tile(-.069,-.283,-.792,.07,.23,.162,1.076,.152,'shard')
  tile(-.345,-.188,-1.11,.078,-.28,.123,1.15,.167,'shard')
  tile(.289,.192,-.56,.068,Math.PI+.31,.178,1.295,.207,'split','#5d6e77')
  tile(-.299,.172,-.723,.021,-.05,.095,2.678,.175,'split','#5e6e7f')
  tile(-.015,.098,1.17,.147,-.309,.172,1.495,.25,'split')
  tile(-.215,-.037,-.64,.159,-.19,.098,2.92,.285,'rim','#43596e')
  tile(.143,-.144,.151,-.106,.18,.189,1.176,.229,'shard')
  tile(.161,.063,.197,.294,.44,.113,2.371,.206,'split','#49596c')
  tile(-.029,-.072,.31,.082,-.18,.106,2.951,.293,'split','#4c6077')

  // A chipped stamped eave end. Trim away a sector rather than drawing
  // a painted emblem on a disk. The clay core is exposed on the broken edge.
  piece(-.062,.308,.127,-.569,-.224,(at,tri,quad)=>{
    const base=C('#4b6477'),edge=C('#91a1a4'),terr=C('#b97750')
    const polar=(a,r,z)=>at(Math.cos(a)*r,Math.sin(a)*r,z)
    const start=-.366*Math.PI,stop=1.287*Math.PI
    const num=34
    const profile=[[.013,.0],[.072,.0],[.078,.004],[.082,.004],[.086,.0],[.095,.001],[.099,.009],[.106,.009],[.112,.002],[.112,-.023],[.107,-.028],[.013,-.028]]
    const colors=[.91,.77,1.06,1.39,.76,1,1.22,1.54,1.05,.69,.53,.47]
    const sections=[]
    for(let i=0;i<=num;i++){
      const t=i/num,a=THREE.MathUtils.lerp(start,stop,t)
      const row=profile.map(([r,z],k)=>{
        const chip=(i===0||i===num)?[0,.029,-.063,-.047,.038,.007,-.052,-.022,.016,.011,.019,0][k]:0
        const nick=(i===21||i===22||i===4)&&r>.095?(i===21?.008:.004):0
        return polar(a+chip,r*(1+.008*Math.sin(a*9))-nick,z)
      })
      sections.push(row)
      if(!i)continue
      const prev=sections[i-1]
      for(let j=1;j<profile.length;j++){
        const a=C(base,colors[j-1]),b=C(base,colors[j])
        quad(glaze,prev[j-1],prev[j],row[j],row[j-1],a,b,b,a)
      }
      tri(glaze,at(0,0,0),prev[0],row[0],base)
      tri(dull,at(0,0,-.028),prev.at(-1),row.at(-1),C(base,.58))
    }
    for(const i of [0,num]){
      const row=sections[i]
      const mid=at(0,0,-.014)
      for(let j=1;j<row.length;j++){
        tri(fired,mid,row[j-1],row[j],C(terr,.81),C(terr,rnd(.9,1.12)),terr)
      }
      tri(fired,mid,row[0],at(0,0,0),terr)
      tri(fired,mid,at(0,0,-.028),row.at(-1),terr)
    }
    // A restrained wheel of pressed leaves and ring of stamp impressions.
    for(let i=0;i<8;i++){
      const a=start+(stop-start)*(i+.5)/8
      const petal=[[.018,0],[.039,-.010],[.057,-.011],[.069,0],[.057,.011],[.039,.01]]
      const mid=polar(a,.045,.01)
      const outline=petal.map(([x,y])=>at(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),-.0004))
      for(let j=0;j<6;j++)tri(relief,outline[j],outline[(j+1)%6],mid,C(base,.93),C(base,1.11),edge)
    }
    for(let k=0;k<20;k++){
      const a=start+(stop-start)*(k+.5)/20
      const point=(i,scale,z)=>at(.09*Math.cos(a)+Math.sin(i*tau/6)*scale,.09*Math.sin(a)+Math.cos(i*tau/6)*scale,z)
      for(let i=0;i<6;i++){
        tri(relief,point(i,.0032,-.0002),point(i+1,.0032,-.0002),polar(a,.09,.0043),C(base,1.1),C(base,1.19),edge)
      }
    }
    for(let i=0;i<14;i++){
      const a=start+(stop-start)*i/14,b=start+(stop-start)*(i+1)/14
      tri(relief,polar(a,.017,-.0003),polar(b,.017,-.0003),at(0,0,.008),base,base,edge)
    }
    const fissure=[[.072,.019],[.052,.022],[.041,.017],[.039,.011],[.029,.009],[.025,-.001],[.009,-.003]]
    for(let i=1;i<fissure.length;i++){
      const [x,y]=fissure[i-1],[u,v]=fissure[i]
      quad(dull,at(x,y,.002),at(x,y+.0018,.002),at(u,v+.001,.002),at(u,v,.002),C('#2b3541'))
    }
  })
  // Outlying shards and flakes are much less curved than the intact crowns.
  for(const [x,z,w,l,angle] of [[-.446,.066,.107,.153,.6],[-.43,-.118,.093,.109,-.64],[.437,.066,.091,.129,-.21],[.343,-.224,.116,.118,.711],[-.236,.31,.096,.109,.24],[.19,.332,.104,.107,.27],[-.27,-.277,.137,.116,-.32],[.21,-.288,.101,.117,-.1]]){
    tile(x,z,angle,rnd(-.12,.16),rnd(-.44,.34),.128,w/.128,l,'shard')
  }
  for(let i=0;i<25;i++){
    const a=tau*i/25+rnd(-.063,.063),R=rnd(.393,.469)
    const x=Math.cos(a)*R*1.14,z=Math.sin(a)*R*.854
    const size=rnd(.012,.03)
    const hue=C(pick(palette))
    piece(x,z,rnd(0,tau),rnd(-.4,.41),rnd(-.7,.7),(at,tri,quad)=>{
      const clay=C('#b77653',rnd(.69,1.1))
      const poly=[[-.72,-.18],[-.233,-.493],[1,-.36],[.58,.08],[-.33,.65]]
      const low=poly.map(([x,z])=>at(x*size,0,z*size))
      const high=poly.map(([x,z])=>at(x*size*.87,size*rnd(.28,.58),z*size*.87))
      const mid=at(0,size*.56,0)
      for(let k=0;k<5;k++){
        const j=(k+1)%5
        quad(fired,low[k],low[j],high[j],high[k],C(clay,.75),C(clay,.75),clay,C(clay,1.18))
        tri(glaze,high[k],high[j],mid,hue,C(hue,1.27),hue)
        tri(dull,low[j],low[k],at(0,0,0),C(clay,.68))
      }
    })
  }
  for(const {mat,pos,col,uv} of materials){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,mat)
    mesh.name=mat.name
    root.add(mesh)
  }
  return root
}
