import * as T from 'three'

// Structured strips for the body panels. Tangents either side of a point are
// normalized first so closely spaced support lines don't skew the highlights.
export function patch(cols,rows,at,back=false){
  const p=[],uv=[],ix=[],normal=[],n=cols.length
  for(const v of rows)for(let j=0;j<n;j++){
    const [x,y,z,u,t]=at(cols[j],v),i=p.length
    p.push(new T.Vector3(x,y,z))
    if(u!=null)uv.push(u,t)
    if(i>=n&&j)ix.push(i-n-1,i-1,i,i,i-n,i-n-1)
  }
  const a=new T.Vector3(),b=a.clone(),c=a.clone()
  function tangent(out,i,k,left,right){
    out.subVectors(p[i],p[i-(left?k:0)]).normalize()
    return out.add(c.subVectors(p[i+(right?k:0)],p[i]).normalize())
  }
  for(let i=0;i<p.length;i++){
    tangent(a,i,1,i%n,i%n<n-1)
    tangent(b,i,n,i>=n,i+n<p.length)
    b.cross(a).normalize()
    if(back)b.negate()
    normal.push(b.x,b.y,b.z)
  }
  const g=new T.BufferGeometry().setFromPoints(p)
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setIndex(back?ix.reverse():ix)
  return g
}

// Project the edge loops of each face onto a rounded rectangular solid.
// Copied edge vertices get the same analytic normal on adjoining faces.
export function fillet(w,h,l,r){
  r=Math.min(r,.489*Math.min(w,h,l))
  const g=new T.BoxGeometry(w,h,l,3,3,3)
  const {position:p,normal:n}=g.attributes
  const d=new T.Vector3(),a=new T.Vector3()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    d.set(Math.abs(x)>.34*w?Math.sign(x):0,Math.abs(y)>.34*h?Math.sign(y):0,Math.abs(z)>.34*l?Math.sign(z):0).normalize()
    a.set(Math.sign(x)*(w/2-r),Math.sign(y)*(h/2-r),Math.sign(z)*(l/2-r)).addScaledVector(d,r)
    p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,d.x,d.y,d.z)
  }
  return g
}
const curve=t=>4*t*(1-t)
const blend=(a,b,t)=>a+(b-a)*t

export function coachwork(mesh,paint,roof,ink,glass,door,lens=ink){
  const sheet=(mat,...args)=>mesh(patch(...args),mat,0,0,0)
  // Sections along the hood, belt line and rear quarters. The rear hatch
  // rolls over the valance. Its decal is sampled on the same crown.
  const body=[
    [-2.37,.788,.912],[-2.35,.857,.95],[-2.28,.914,.985],[-2.14,.965,1.015],
    [-1.79,1.064,1.071],[-1.5,1.105,1.105],[-1.27,1.113,1.084],[-1.05,1.111,1.045],
    [-.91,1.108,1.031],[-.805,1.104,1.024],[-.68,1.102,1.022],[-.41,1.1,1.018],
    [-.08,1.102,1.017],[.28,1.111,1.018],[.56,1.124,1.024],[.723,1.135,1.034],
    [.83,1.145,1.049],[1.013,1.164,1.082],[1.24,1.182,1.116],[1.46,1.191,1.128],
    [1.59,1.192,1.128,.492],[1.785,1.185,1.121,.355],[1.989,1.17,1.111,.207],
    [2.098,1.154,1.093,.14],[2.15,1.135,1.075,.099],[2.177,1.105,1.062,.065],
    [2.184,1.068,1.052,.032],[2.184,1.032,1.048,.006]
  ]
  const shoulder=[[0,0],[.34,.004],[.63,.012],[.795,.018],[.875,.022],[.921,.028],[.958,.042],[.984,.067],[.998,.1],[1.006,.15],[1.009,.24],[1.002,.39],[.988,.524],[.973,.58],[.943,.63],[.91,.651]]
  function shell(side,[a,b],[z,h,w]){
    const bend=curve(Math.min(1,Math.max(0,(z+2.4)/.8)))
    return [side*a*w,h-b*(h-.452)/.651,z-.048*a**4*Math.max(0,(z-1.59)/.6)**2+.055*a**4*bend]
  }
  for(const s of [-1,1]){
    sheet(paint,shoulder,body,(p,row)=>shell(s,p,row),s<0)
    const side=shoulder.slice(6,13)
    sheet(door,side,body.slice(9,16),(p,row)=>{
      const [x,y,z]=shell(s,p,row)
      return [x+.004*s,y+.002,z,.5-s*(z+.041)/1.528,.505+.49*(.524-p[1])/.482]
    },s<0)
    // Recessed shut lines and the little reveal under the chrome belt.
    for(const i of [9,15])sheet(ink,[0,1],side,(u,p)=>{
      const [x,y,z]=shell(s,p,body[i])
      return [x+s*.007,y+.004,z+(u-.5)*.014]
    },s<0)
    sheet(ink,[[.935,.029],[.957,.038]],body.slice(7,20),(p,row)=>shell(s,p,row),s<0)
  }
  const deck=shoulder.slice(0,5)
  sheet(door,[...deck.slice(1).reverse().map(([a,b])=>[-a,b]),...deck],body.slice(20),(p,row)=>{
    const [x,y,z]=shell(1,p,row)
    return [x,y+.003,z+.003,.5+x/2,row[3]]
  })
  // Both halves share one vertex at the crown. Ordinary quad strips would
  // collapse to zero area there. Keep these end normals off the outer skin.
  function close(mat,profile,point){
    const pos=[...point(1,profile[0])],ix=[0,1,2]
    for(const p of profile.slice(1)){
      const i=pos.length/3
      pos.push(...point(-1,p),...point(1,p))
      if(i>1)ix.push(i-2,i,i+1,i-2,i+1,i-1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(ix);g.computeVertexNormals()
    mesh(g,mat,0,0,0)
  }
  for(const row of [body[0],body.at(-1)])close(paint,shoulder,(s,p)=>shell(s,p,row))

  // The two screens and side glass meet at shared pillar paths. The DLO
  // tapers at both ends, with a lightly bowed sill and curved upper rail.
  const vertical=[0,.035,.085,.16,.32,.5,.66,.82,.92,.962,1]
  const along=[0,.045,.1,.19,.32,.5,.68,.81,.9,.955,1]
  function windowPoint(s,u,v){
    const bow=curve(v),front=-1.043+.747*v-.045*bow,rear=1.465-.735*v+.047*bow
    const low=1.058+.084*u**3,top=1.538+.034*curve(u)
    const x=blend(.993+.038*u**3,.754+.025*curve(u),v)+.016*bow
    return [x*s,blend(low,top,v),blend(front,rear,u)]
  }
  function screen(end,t,v){
    const [x,y,z]=windowPoint(1,end,v),d=end?1:-1
    return [x*t,y+.049*(1-t*t),z+d*(.124-.048*v)*(1-t*t)]
  }
  for(const end of [0,1]){
    const width=end?.857:.933
    const face=(u,v)=>screen(end,(u*2-1)*width,v)
    sheet(glass,along,vertical,face,!!end)
    sheet(ink,along,[.01,.071],(u,v)=>{
      const [x,y,z]=face(u,v)
      return [x,y+.006,z+(end?.006:-.006)]
    })
  }
  for(const s of [-1,1]){
    function limits(v){
      const corners=(1-curve(v))**5
      return [.035+.038*corners,.922-.061*corners]
    }
    function pane(u,v){
      const [a,b]=limits(v)
      return windowPoint(s,blend(a,b,u),v)
    }
    sheet(glass,along,vertical,pane,s<0)
    for(const edge of [[.015,.069],[.938,1]]){
      sheet(ink,along,edge,(u,v)=>{
        const [x,y,z]=pane(u,v)
        return [x+.006*s,y,z]
      })
    }
    sheet(ink,[0,.12,.88,1],vertical,(u,v)=>{
      const [x,y,z]=windowPoint(s,0,v),back=windowPoint(s,1,v)[2]
      const b=(.279-z+.028*v+(u-.5)*.089)/(back-z)
      const p=windowPoint(s,b,v)
      p[0]+=s*(.007+.012*curve(u));return p
    })
    for(const end of [0,1]){
      const pillar=(u,v)=>{
        const a=pane(end,v),b=windowPoint(s,end,v),d=screen(end,s*(end?.857:.933),v)
        return a.map((x,k)=>blend(blend(x,b[k],u),blend(b[k],d[k],u),u))
      }
      sheet(end?paint:roof,[0,.09,.24,.5,.72,.89,1],vertical,pillar,!!end!==(s<0))
      sheet(ink,[0,.014],vertical,(u,v)=>{
        const [x,y,z]=pane(end?1-u:u,v)
        return [x+s*.005,y,z]
      })
    }
  }
  // Stamped roof rail with an arched centre, a separate rain channel,
  // and a shallow inlet which runs out into the roof towards the rear.
  const lid=[[-.392,1.567,.735],[-.363,1.603,.761],[-.289,1.633,.785],[-.118,1.663,.797],[.123,1.678,.802],[.376,1.676,.801],[.589,1.658,.797],[.718,1.629,.785],[.792,1.598,.764],[.817,1.557,.741]]
  const cap=[[0,0],[.36,.005],[.63,.015],[.8,.025],[.906,.038],[.953,.052],[.987,.073],[1,.093],[.996,.112],[.966,.126],[.93,.132]]
  const both=r=>[...r.slice(1).reverse().map(([a,b])=>[-a,b]),...r]
  const crown=([a,b],[z,h,w])=>[a*w,h-b,z-.052*a*a*(z-.19)]
  sheet(roof,both(cap),lid,crown)
  for(const s of [-1,1]){
    sheet(ink,[[s*.869,.03],[s*.885,.032]],lid,crown)
  }
  for(const row of [lid[0],lid.at(-1)])close(roof,cap,(s,[a,b])=>crown([s*a,b],row))
  const inlet=[[-.235,1.739,.365],[-.208,1.77,.386],[-.13,1.784,.39],[.075,1.755,.357],[.26,1.714,.306],[.387,1.673,.265]]
  const edge=[[0,0],[.6,.003],[.82,.01],[.933,.024],[.986,.044],[1,.077],[1.02,.136]]
  sheet(paint,both(edge),inlet,crown)
  close(ink,edge,(s,[a,b])=>crown([s*a,b],inlet[0]))
  // Ceramic perimeter mask on the curved rear glass.
  for(const s of [-1,1])sheet(ink,[.828,.852,.864],vertical,(a,v)=>{
    const [x,y,z]=screen(1,s*a,v)
    return [x,y+.003,z+.003]
  })
  // The high stop lamp sits in the opaque upper edge of the backlight.
  function lamp(m,w,rows,d){
    sheet(m,along,rows,(u,v)=>{
      const [x,y,z]=screen(1,(2*u-1)*w,v)
      return [x,y+d,z+d]
    },true)
  }
  lamp(ink,.855,[.824,.88,.941,1],.006)
  lamp(lens,.375,[.863,.871,.899,.907],.011)
  for(let i=0;i<2;i++){
    const v=.132+.145*i
    sheet(ink,along,[[-.026,.006],[.006,.022],[.014,.022],[.021,.016],[.019,.009]],(u,[dv,d])=>{
      const [x,y,z]=screen(1,(2*u-1)*.88,v+dv)
      return [x,y+d,z+d]
    })
  }
}
