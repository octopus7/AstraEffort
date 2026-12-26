import * as THREE from 'three'

// The two sacred fangs. Dimensions in centimetres in each cutler's local frame.
const { sin, cos, PI, pow, abs, min, max, sqrt } = Math
const tau = PI * 2
const clamp = x => min(1, max(0, x))
const mix = (a, b, t) => a + (b - a) * t
const step = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const rgb = hex => new THREE.Color(hex)
const blend = (a, b, t) => a.clone().lerp(b, clamp(t))
const tint = (c, t) => c.clone().multiplyScalar(t)
const V = (x,y,z) => new THREE.Vector3(x,y,z)
const vtx = (x,y,z,c) => [x,y,z,c]

// Non-uniform cubic interpolation for the bevels, curved horns and forged profiles.
function curve(knots, x) {
  let i = 0
  while (i + 2 < knots.length && knots[i+1][0] < x) ++i
  const a = knots[max(0, i-1)], b = knots[i], c = knots[i+1]
  const d = knots[min(knots.length-1, i+2)]
  const h = c[0]-b[0], t = clamp((x-b[0])/h)
  const vals = []
  for (let j=1; j<b.length; j++) {
    const l = (c[j]-a[j])*h/(c[0]-a[0])
    const r = (d[j]-b[j])*h/(d[0]-b[0])
    vals.push(mix(b[j], c[j], t*t*(3-2*t)) + t*(1-t)*((1-t)*l - t*r))
  }
  return vals
}

function forge(name, second) {
  const group = new THREE.Group()
  group.name = name
  const bins = new Map()
  function finish(label, metalness, roughness, glow = 0) {
    const mat = new THREE.MeshStandardMaterial({
      name: label, vertexColors: true, metalness, roughness, emissive: glow,
    })
    bins.set(mat, {pos:[], uv:[], col:[], idx:[]})
    return mat
  }
  const alloy = finish('Antique bronze | chased relief', .64, .34)
  const gilt = finish('Sun-gold burnished edges', .72, .26)
  const shadow = finish('Patinated bronze recesses', .49, .43)
  const green = finish('Dragon-scale turquoise enamel', .28, .285)
  const hide = finish('Indigo rayskin grip', .07, .57)
  const jade = finish(second ? 'Glacial jade blade' : 'Imperial green jade blade', .2, .265)
  const light = finish('Whetted nephrite edge', .25, .23, 0x062724)
  const poison = finish('Luminous venom inlay', .09, .21, 0x4f980b)
  const ivory = finish('Carved viper ivory', .07, .36)
  const amber = finish('Fire opal | eyes and pommel', .21, .19, 0x791302)
  const obsidian = finish('Polished black horn', .14, .3)
  const gold = rgb(second ? 0xe9a25a : 0xe7a24c)
  const honey = rgb(second ? 0xb65a32 : 0xb9662c)
  const rim = rgb(second ? 0xffdf96 : 0xffe596)
  const umber = rgb(0x733a25), dark = rgb(0x352127)
  const black = rgb(0x0b1523)
  const reef = rgb(second ? 0x167283 : 0x11625b)
  const mint = rgb(second ? 0x61e5ce : 0x73df94)
  const deep = rgb(second ? 0x152c46 : 0x112e39)
  const opal = rgb(0xff6413), flame = rgb(0xffce3d)

  // Each material is collected into a single indexed mesh. A half section is
  // mirrored during assembly so even the inside of the guard is carved on both faces.
  function vertex(bin, p, u, v) {
    bin.pos.push(p[0],p[1],p[2])
    bin.col.push(p[3].r,p[3].g,p[3].b)
    bin.uv.push(u,v)
  }
  function grid(mat, n, m, fn, flip = false) {
    const bin = bins.get(mat), start = bin.pos.length / 3
    for (let i=0; i<=n; i++) {
      for (let j=0; j<=m; j++) {
        vertex(bin,fn(i,j,i/n,j/m),j/m,i/n)
        if (i===n || j===m) continue
        const a = start+i*(m+1)+j, b = a+m+1
        if (flip) bin.idx.push(a,a+1,b,b,a+1,b+1)
        else bin.idx.push(a,b,a+1,b,b+1,a+1)
      }
    }
  }
  function collect() {
    for (const [mat, bin] of bins) {
      const {pos, col, idx, uv} = bin, count = pos.length/3
      if (!count) continue
      for (let i=0; i<count; i++) {
        pos.push(pos[i*3],pos[i*3+1],-pos[i*3+2])
        col.push(col[i*3],col[i*3+1],col[i*3+2])
        uv.push(1-uv[i*2],uv[i*2+1])
      }
      const n = idx.length
      for (let i=0; i<n; i+=3) idx.push(idx[i]+count,idx[i+2]+count,idx[i+1]+count)
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      const mesh = new THREE.Mesh(geo,mat)
      mesh.name = mat.name
      group.add(mesh)
    }
    return group
  }

  // Rounded stamped relief with a dark undercut, polished chamfer and a low crown.
  function plate(mat, outline, root, top, bevel, color, edge, bulge=0, round=.12) {
    const p = outline.map(([x,y]) => new THREE.Vector2(x,y))
    if (THREE.ShapeUtils.isClockWise(p)) p.reverse()
    const loop = [], center = new THREE.Vector2()
    for (let i=0;i<p.length;i++) {
      const b = p[i], a=p[(i-1+p.length)%p.length], c=p[(i+1)%p.length]
      center.add(b)
      if (!round) loop.push(b)
      else {
        const l=b.clone().lerp(a,round), r=b.clone().lerp(c,round)
        loop.push(l,l.clone().lerp(r,.5).lerp(b,.53),r)
      }
    }
    center.divideScalar(p.length)
    const ring = (i, inset) => loop[i%loop.length].clone().lerp(center,inset)
    const layers = [
      [root,0,tint(color,.4)], [mix(root,top,.58),0,tint(color,.77)],
      [mix(root,top,.88),bevel*.46,edge], [top,bevel,color],
    ]
    grid(mat,3,loop.length,(i,j)=>{
      const [z,offset,c]=layers[i], v=ring(j,offset)
      return vtx(v.x,v.y,z,tint(c,1+.15*(v.y-center.y)/max(1,abs(v.y-center.y))))
    },true)
    const topRing = loop.map((_,i)=>ring(i,bevel)), bin=bins.get(mat)
    const k=bin.pos.length/3
    for (const v of topRing) vertex(bin,vtx(v.x,v.y,top,tint(color,1+.13*(v.y-center.y))),v.x*.1,v.y*.1)
    if (bulge) {
      const tip=k+loop.length
      vertex(bin,vtx(center.x,center.y,top+bulge,tint(edge,.96)),center.x*.1,center.y*.1)
      for (let i=0;i<loop.length;i++) bin.idx.push(k+i,k+(i+1)%loop.length,tip)
    } else {
      for (const f of THREE.ShapeUtils.triangulateShape(topRing,[])) bin.idx.push(k+f[0],k+f[1],k+f[2])
    }
    if (root>0) {
      const bottom=bin.pos.length/3
      for (const v of loop) vertex(bin,vtx(v.x,v.y,root,tint(color,.47)),v.x*.1,v.y*.1)
      for (const [a,b,c] of THREE.ShapeUtils.triangulateShape(loop,[])) bin.idx.push(bottom+a,bottom+c,bottom+b)
    }
  }

  // Variable-section, hand-bent castings. Rod keys are [x, y, z, half width, depth].
  function sweep(mat, keys, colors, steps, sides=8, half=false) {
    const path = keys.map((k,i)=>[i/(keys.length-1),...k])
    const cols = colors.map(c=>typeof c==='number' ? rgb(c) : c)
    let data
    grid(mat,steps,sides,(i,j,u,v)=>{
      if (!j) {
        const [x,y,z,w,d] = curve(path,u)
        const a=curve(path,u-.001), b=curve(path,u+.001)
        const along=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
        const across=V(-along.y,along.x,0).normalize()
        const normal=along.clone().cross(across)
        const f=u*(cols.length-1), id=min(cols.length-2,Math.floor(f))
        data={x,y,z,w:max(.004,w),d:max(.004,d),across,normal,c:blend(cols[id],cols[id+1],f-id)}
      }
      const {x,y,z,w,d,across,normal,c}=data
      const t=(half?PI:tau)*v
      const q=V(x,y,z).addScaledVector(across,cos(t)*w).addScaledVector(normal,sin(t)*d)
      const hot=pow(abs(sin(2*t)),5)
      return vtx(q.x,q.y,q.z,tint(c,.73+.26*sin(t)+.19*hot))
    },true)
    const bin=bins.get(mat)
    const head=bin.pos.length/3-(steps+1)*(sides+1)
    for (const end of [0,1]) {
      const edgeStart=head+end*steps*(sides+1), k=bin.pos.length/3
      const [x,y,z]=end ? keys[keys.length-1] : keys[0]
      const c=tint(end ? cols[cols.length-1] : cols[0],.72)
      vertex(bin,vtx(x,y,z,c),.5,.5)
      for(let j=0;j<=sides;j++){
        const a=j/sides*(half?PI:tau), p=(edgeStart+j)*3
        vertex(bin,vtx(bin.pos[p],bin.pos[p+1],bin.pos[p+2],c),.5+.5*cos(a),.5+.5*sin(a))
        if(j) bin.idx.push(k,k+j+1-end,k+j+end)
      }
    }
  }
  function diamond(mat, x,y,z,w,h,c,e, height=.12) {
    plate(mat,[[x-w,y],[x,y-h],[x+w,y],[x,y+h]],z,z+height,.22,c,e,height*.72,0)
  }

  // The grind is laid out by arclength along the blade. A deep cut inside
  // the ridge holds a fine luminous trickle of venom, tapering before the tip.
  const profile = [
    [-1,-2.1,2.1,1.02],[1.8,-3.24,3.23,.96],[4.2,-4.17,2.96,.91],
    [7,-5.26,2.18,.8],[11,-6.53,1.54,.74],[15,-7.09,1.23,.666],
    [19,-6.8,1.57,.615],[24,-4.96,2.8,.54],[28,-2.08,4.43,.465],
    [31,1.3,6.00,.34],[33,4.59,7.38,.20],[34.65,8.66,8.68,.005],
  ]
  const belly=second ? rgb(0x0c8c9e) : rgb(0x089a6f)
  const crown=second ? rgb(0x153a53) : rgb(0x0a3939)
  const edge=second ? rgb(0x8cffe7) : rgb(0x9cffcf)
  const gleam=rgb(0xeaffed), bottle=rgb(0x07323b)
  const venom=second ? rgb(0xa5ff5d) : rgb(0xdeff48)
  const rows=[]
  for(let i=0;i<=96;i++) rows.push(mix(-1,34.65,i/96))
  for (const a of [7.72,10.15]) rows.push(a-.76,a-.29,a-.1,a,a+.14,a+.35,a+.68)
  rows.sort((a,b)=>a-b)
  function section(s) {
    const [l,r,h]=curve(profile,s)
    const ridge=.465+.068*sin(s*.104-1.1)+.16*(1-step(5,15,s))
    const band=.074*(1-step(11,30,s))+.002
    const notch=(p) => step(p-1.28,p,s)*(1-step(p+.04,p+1.1,s))
    const nick=.47*notch(7.72)+.29*notch(10.15)
    return {l,r,h,ridge,band,nick,s}
  }
  const sections=rows.map(section)
  // [cross fraction, fuller offset, section height, pigment]
  const stripes=[
    [0,0,0,gleam], [.039,0,.17,edge], [.177,0,.65,mint],
    [null,-1,1,crown],[null,-.7,.78,bottle],[null,-.42,.785,reef],
    [null,.42,.785,reef],[null,.7,.78,bottle],[null,1,1,belly],
    [.863,0,.61,reef],[.968,0,.14,edge],[1,0,0,gleam],
  ]
  function grind(k,n,mat,c0=null,c1=null) {
    const a=stripes[k],b=stripes[k+1]
    grid(mat,sections.length-1,n,(i,j,u,v)=>{
      const {s,l,r,h,ridge,band,nick}=sections[i]
      const t=mix(a[0]??ridge+band*a[1],b[0]??ridge+band*b[1],v)
      const x=mix(l,r,t)-nick*step(.835,1,t)
      const z=mix(a[2],b[2],v)*h
      let c=blend(c0||a[3],c1||b[3],v)
      const g=sin(.32*s+.53*x-1.32)
      const streak=pow(.5+.5*sin(s*1.48+x*.78+.22*sin(s*2)),6)
      const frost=step(21,34.8,s)
      if (mat===jade) {
        const silk=.52*sin(1.66*s+2*x+.7*sin(3*x-.7*s))+.3*sin(.8*s+1.6*x+.4*sin(x*1.2))+.18*sin(x*3-.47*s)
        const cloud=pow(clamp(.5+.48*sin(s*.76+x*.8+.86*silk)),3)
        c=blend(c,edge,.054*streak+.144*frost+.08*cloud)
        c=tint(c,.82+.15*g+.11*sin(.37*s-1.86)+.18*silk+.3*frost)
        if (k===1||k===9) c=tint(c,1.035+.13*cos(s*.71))
        if ((k===1 && j===n)||(k===9 && j===0)) c=blend(c,gleam,.29+.14*g)
        if ((k===2 && j===0)||(k===8 && j===n)) c=tint(c,.59)
      } else if (mat===light) {
        c=tint(blend(c,gleam,.4*frost),.94+.12*g+.12*streak)
      } else if (mat===poison) {
        c=tint(c,1+.2*g)
      }
      return vtx(x,-s,z,c)
    })
  }
  grind(0,1,light)
  grind(1,6,jade,edge,second?rgb(0x29bbb9):rgb(0x29d48f))
  grind(2,9,jade,belly,crown)
  grind(3,1,shadow,reef,bottle)
  grind(4,1,green,bottle,reef)
  grind(5,2,poison,mint,venom)
  grind(6,1,green,reef,bottle)
  grind(7,1,shadow,bottle,reef)
  grind(8,9,jade,second?rgb(0x20b9af):rgb(0x3bd48c),crown)
  grind(9,3,jade,belly,edge)
  grind(10,1,light)

  // The chased ribs follow the stone itself, rather than a flat plane.
  function carved(mat, points, width, pigment, n=12) {
    const path=points.map((p,i)=>[i/(points.length-1),...p])
    grid(mat,n,4,(i,j,u)=>{
      const v=clamp((j-1)/2)
      const [s,t,f]=curve(path,u)
      const {l,r,h,ridge,band}=section(s)
      const q=(t<0 ? mix(ridge-band,.177,-t) : mix(ridge+band,.863,t))+width*max(.015,f)*(2*v-1)/(r-l)
      const z=(q<ridge ? mix(.65,1,(q-.177)/(ridge-band-.177))
                        : mix(1,.61,(q-ridge-band)/(.863-ridge-band)))*h
      const lift=(j===0||j===4) ? -.025 : .016+.025*sin(PI*v)*f
      return vtx(mix(l,r,q),-s,z+lift,tint(pigment,.67+.5*sin(PI*v)+.17*cos(PI*u)))
    })
  }
  for (const side of [-1,1]) {
    carved(alloy,[[3.3,side*.9,.7],[6.8,side*.84,1],[9.7,side*.56,.65],[11.3,side*.04,.035]],.127,gold)
    for(let i=0;i<3;i++){
      const start=9.45+i*2.25, size=1-i*.185
      carved(green,[[start,side*.8,.005],[start+.97,side*.7,1],[start+2.46,side*.41,.59],[start+3.75,side*.056,.02]],
        .146*size,blend(mint,belly,.25+i*.2),10)
      carved(jade,[[start+.42,side*.8,.005],[start+1.34,side*.67,1],[start+2.84,side*.36,.57],[start+3.75,side*.079,.02]],
        .097*size,crown,10)
    }
  }
  // A slim gold spear divides the poison issuing from the mouth.
  sweep(gilt,[[0,-3.4,1.05,.21,.15],[-.29,-5.4,1.02,.34,.12],
    [-.78,-6.8,.95,.61,.15],[-1.34,-8.2,.87,.24,.11],[-2.02,-9.9,.75,.017,.019]],
    [honey,gold,rim,gold],15,6)
  sweep(green,[[-.45,-5.99,1.173,.02,.018],[-.78,-6.77,1.09,.31,.115],[-1.24,-7.84,1.012,.01,.018]],
    [deep,mint,reef],6,6)

  // Stacked leather scales around a waisted grip, with an oblique overlap on
  // each course. A small bend comfortably cradles the last two fingers.
  const gripLow=3.28, gripHigh=13.83
  const wrapColor=second?rgb(0x29476b):rgb(0x174951)
  const leather=second?rgb(0x162841):rgb(0x102b3a)
  const cord=second?rgb(0x547396):rgb(0x387673)
  const shift=y=>-.34*sin(PI*clamp((y-gripLow)/(gripHigh-gripLow)))
  function radius(y) {
    return curve([[2,1.74],[4.2,1.58],[7.5,1.77],[10.9,1.58],[12.4,1.57],[14.2,1.8]],y)[0]
  }
  function collar(mat,bands,facets=16,shape=.85) {
    grid(mat,bands.length-1,facets,(i,j,u,v)=>{
      const [y,r,c]=bands[i], a=PI*v
      return vtx(shift(y)+r*cos(a),y,shape*r*sin(a),tint(c,1+.085*cos(8*a)+.06*sin(3*a)))
    })
  }
  collar(hide,[[2.7,1.45,leather],[6.5,1.6,leather],[9,1.53,leather],[12,1.47,leather],[14,1.58,leather]])
  const seam=[[0,-.07,leather],[.075,.055,leather],[.22,.136,wrapColor],[.79,.174,wrapColor],
    [.89,.173,cord],[.965,.125,wrapColor],[1,.015,leather]]
  for (let k=0;k<7;k++) {
    grid(hide,seam.length-1,16,(i,j,u,v)=>{
      const a=v*PI, [t,dr,c]=seam[i]
      const p=(k+t)/7
      const y=mix(gripLow,gripHigh,p)+(.58-1.02*pow(sin(a),3))*min(1,7*p,7*(1-p))
      const r=radius(y)+dr, fade=.8+.16*sin(a*3.6+k*.64)+.16*sin(a)
      return vtx(shift(y)+r*cos(a),y,r*.87*sin(a),tint(c,fade))
    })
  }
  for(const k of [1,3,5]) {
    const y=mix(gripLow,gripHigh,(k+.57)/7)-.44
    const z=.87*(radius(y)+.1)
    diamond(shadow,shift(y),y,z-.12,.395,.585,deep,black)
    diamond(gilt,shift(y),y,z+.025,.235,.356,gold,rim,.093)
  }
  // Collar profiles are read from the grip outward, turned on a fourteen-sided mandrel.
  function fitting(base,dir) {
    const part=(mat,keys)=>collar(mat,keys.map(([dy,r,c])=>[base+dy*dir,r,c]).sort((a,b)=>a[0]-b[0]),14)
    part(alloy,[[-.16,1.69,umber],[-.09,1.9,gold],[.02,2.015,rim],[.20,2.03,gold],
      [.31,1.87,honey],[.41,1.82,umber],[1.1,1.88,honey],[1.32,2.09,gold],[1.49,2.1,rim],[1.61,1.91,umber],[1.62,.8,umber]])
    part(green,[[.32,1.86,deep],[.48,1.948,reef],[.87,1.962,reef],[1.05,1.88,deep]])
    part(gilt,[[.82,1.92,honey],[.91,2,gold],[.99,2,rim],[1.06,1.89,honey]])
    diamond(gilt,0,base+dir*.69,1.586,.63,.73,gold,rim,.15)
    diamond(green,0,base+dir*.69,1.824,.346,.42,reef,mint,.067)
  }
  fitting(gripLow,-1)
  fitting(gripHigh,1)

  // A single bronze tail curls around a fire opal. A sliver of open space
  // separates the hook and stone where it returns toward the heel of the hand.
  const turn=second?-1:1
  const tail=[
    [0,14.84,0,1.61,1.37],[-.81,15.8,0,1.59,1.32],[-2.11,17.07,0,1.22,1.14],
    [-2.39,18.98,0,1.14,1.05],[-1.18,20.74,0,1.02,.91],[.95,21.19,0,.87,.79],
    [2.66,20.17,0,.69,.66],[3.12,18.49,0,.49,.45],[2.36,16.73,0,.025,.024],
  ].map(([x,...k])=>[x*turn,...k])
  sweep(alloy,tail,[honey,gold,rim,honey,gold,rim],31,8,true)
  const crest=tail.slice(0,-1).map(([x,y,z,w,d],i)=>[x,y,d*.89,w*(i===0||i===7 ? .018 : .6),d*.19])
  sweep(green,crest,[deep,reef,mint,reef,deep],27,7)
  sweep(gilt,crest.slice(1,-1).map(([x,y,z,w,d],i)=>[x,y,z+d-.02,i===0||i===5 ? .012 : .112,.065]),
    [honey,rim,gold],16,6)
  function rosette(x,y,rx,ry,count=8) {
    return Array.from({length:count},(_,i)=>[x+rx*sin(tau*i/count),y+ry*cos(tau*i/count)])
  }
  const cx=turn*.12, cy=17.47
  plate(alloy,rosette(cx,cy,1.66,1.97),0,1.19,.147,honey,rim,.01,.06)
  plate(shadow,rosette(cx,cy,1.39,1.65),1.12,1.31,.095,dark,umber,.01,0)
  // Eight individually polished kite facets around an offset, amber table.
  const fire=rgb(0xf0310a), lava=rgb(0x99112b)
  function facet(a,b,c,col) {
    const bin=bins.get(amber), k=bin.pos.length/3
    for (const [x,y,z] of [a,b,c]) vertex(bin,vtx(x,y,z,tint(col,1+.19*(y-cy))),(x-cx)/3+.5,(y-cy)/3+.5)
    bin.idx.push(k,k+1,k+2)
  }
  const cut=(i,r,z,y=0)=>[cx-1.19*r*sin(PI*i/4),cy+1.403*r*cos(PI*i/4)+y,z]
  for(let i=0;i<8;i++) {
    const a=cut(i,1,1.285), b=cut(i+1,1,1.285)
    const c=cut(i+.49,.615,1.867,.08), d=cut(i+1.49,.615,1.867,.08)
    facet(a,b,c,[flame,opal,fire,lava,fire,fire,opal,opal][i])
    facet(c,b,d,[opal,fire,opal,flame,opal,lava,fire,flame][i])
    facet(c,d,[cx,cy,1.952],blend(opal,fire,.5+.31*cos(i*PI/4)))
  }
  diamond(amber,cx-.27,cy+.43,1.911,.19,.34,flame,gleam,.037)

  // Flared hood and recurved quillons, with a row of broad enamel scales set
  // into each wing. Their tips are rounded in plan as well as in section.
  for (const sign of [-1,1]) {
    const reflect=points=>points.map(([x,...rest])=>[sign*x,...rest])
    const wing=reflect([[.3,2.12],[2.43,2.54],[4.38,2.04],[6.38,.59],[7.34,-1.22],
      [7.75,-3.68],[6.17,-2.48],[4.73,-2.06],[2.49,-2.81],[.71,-2.26]])
    plate(alloy,wing,0,1.17,.119,honey,rim,0,.104)
    const inlay=reflect([[1.42,1.7],[2.91,1.99],[4.13,1.64],[5.93,.33],[6.86,-1.09],
      [7.16,-2.55],[6.04,-1.87],[4.62,-1.61],[2.56,-2.17],[1.67,-1.72]])
    plate(shadow,inlay,1.12,1.29,.07,dark,umber,0,.12)
    const scales=[
      [[2.46,1.8],[3.99,1.36],[4.28,.19],[4.03,-1.51],[2.66,-1.93]],
      [[4.19,1.31],[5.39,.44],[5.47,-.4],[4.92,-1.44],[4.27,-1.49],[4.57,.15]],
      [[5.64,.26],[6.66,-1.11],[6.92,-2.17],[6,-1.66],[5.18,-1.43],[5.76,-.59]],
    ]
    scales.forEach((scale,i)=>plate(green,reflect(scale),1.26,1.42,.148,reef,blend(reef,mint,.47),.136,.09))
    sweep(gilt,reflect([[1.4,1.87,1.12,.26,.13],[3.13,2.17,1.11,.25,.17],[4.95,1.34,1.12,.21,.154],
      [6.53,-.21,1.04,.146,.13],[7.47,-2.92,.86,.014,.012]]),[honey,rim,gold,rim],13,6)
    sweep(alloy,reflect([[2.14,-2.46,1.36,.33,.3],[3.6,-1.99,1.49,.28,.21],
      [5.1,-1.68,1.39,.12,.124],[6.42,-2,1.24,.011,.017]]),[honey,gold,rim],10,7)

    // Hollow-ground ivory teeth over the dark throat of the jade blade.
    const fang=reflect([[1.88,-2.88,1.5,.71,.615],[1.89,-4.02,1.57,.62,.54],
      [1.84,-5.41,1.4,.437,.39],[1.52,-6.58,1.235,.254,.237],[.88,-7.77,1.045,.014,.016]])
    for(let i=0;i<fang.length;i++) fang[i][0]-=[.0,.0,.18,.51,.97][i]
    sweep(ivory,fang,[0x915438,0xf3c180,0xffeabc,0xfff9e2],16,9)
    sweep(gilt,reflect([[1.96,-2.75,1.51,.68,.57],[1.92,-3.51,1.6,.791,.68],[1.85,-4.03,1.56,.632,.54]]),
      [umber,gold,rim],6,9)
  }
  const head=[[0,2.31],[2.15,1.94],[3.48,.84],[3.17,-1.24],[2.54,-2.43],
    [1.65,-3.89],[0,-4.48],[-1.65,-3.89],[-2.54,-2.43],[-3.17,-1.24],[-3.48,.84],[-2.15,1.94]]
  plate(alloy,head,0,1.765,.12,umber,gold,0,.19)
  plate(green,head.map(([x,y])=>[x*.87,y*.89+.09]),1.73,1.961,.097,reef,mint,.125,.14)
  for(const sign of [-1,1]) {
    const reflect=points=>points.map(([x,...rest])=>[x*sign,...rest])
    const eye=(mat,outline,z,d,bevel,col,edge,h=.04,round=.11)=>
      plate(mat,reflect(outline),z,z+d,bevel,col,edge,h,round)
    eye(shadow,[[.57,-.86],[1.33,-.17],[3.14,.49],[2.73,-1.31],[1.51,-2.33],[.63,-2.08]],
      1.87,.29,.12,black,umber)
    eye(amber,[[.865,-1.19],[1.42,-.81],[2.73,.021],[2.46,-1.04],[1.65,-1.75],[1.08,-1.713]],
      2.153,.219,.143,opal,flame,.162,.156)
    eye(obsidian,[[1.64,-.72],[1.93,-1.06],[1.8,-1.59],[1.55,-1.15]],
      2.415,.13,.107,black,deep,.024,.14)
    diamond(ivory,sign*1.508,-1.165,2.519,.099,.136,gleam,gleam,.017)
    // Raised eyebrows and layered cheek scutes.
    sweep(alloy,reflect([[.45,-1.48,2.16,.11,.123],[.92,-.76,2.31,.353,.256],[1.92,-.026,2.31,.468,.316],
      [3.06,.62,1.974,.36,.283],[3.65,1.47,1.51,.013,.018]]),[honey,gold,rim,gold],13,8)
    sweep(gilt,reflect([[1.05,-2.74,2.1,.17,.14],[2.054,-1.934,2.18,.239,.166],
      [2.82,-1.18,2.01,.184,.15],[3.16,-.29,1.66,.01,.01]]),[honey,gold,rim],9,7)
    eye(alloy,[[.85,.41],[1.26,1.87],[2.92,1.48],[2.21,.94]],
      1.864,.305,.23,honey,gold,.138)
  }
  // A high forehead shield and two recessed nostrils complete the triangular mask.
  plate(alloy,[[0,2.46],[1.42,1.22],[.56,-.81],[0,-2.13],[-.56,-.81],[-1.42,1.22]],
    1.682,2.345,.16,gold,rim,.125,.065)
  diamond(shadow,0,.91,2.323,.956,1.282,deep,honey,.123)
  diamond(green,0,.91,2.498,.746,1.054,reef,mint,.227)
  plate(shadow,[[0,-1.11],[1.61,-2.54],[1.71,-3.79],[.76,-4.43],[0,-4.65],[-.76,-4.43],
    [-1.71,-3.79],[-1.61,-2.54]],1.7,2.165,.074,dark,honey,.14,.19)
  plate(alloy,[[0,-1.26],[.91,-2.13],[1.59,-2.76],[1.51,-3.787],[0,-4.24],[-1.51,-3.787],
    [-1.59,-2.76],[-.91,-2.13]],2.14,2.47,.176,gold,rim,.274,.188)
  for(const sign of [-1,1]) {
    const holes=[[.674,-3.26],[1.084,-2.774],[1.055,-3.457],[.727,-3.681]]
    plate(shadow,holes.map(([x,y])=>[sign*x,y]),2.38,2.694,.21,black,umber,.046,.22)
  }

  return collect()
}

export const view = [.28,.31,1]

export function createProp() {
  const pair = new THREE.Group()
  pair.name = 'Twin Vipers'
  const summer=forge('Sun-viper',false), winter=forge('Moon-viper',true)
  summer.position.set(8.7,1.6,0)
  winter.position.set(-8.7,-1.6,0)
  pair.rotation.z=.70
  pair.scale.setScalar(.01)
  pair.add(summer,winter)
  return pair
}
