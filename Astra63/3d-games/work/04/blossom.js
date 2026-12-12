import { CanvasTexture, BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, DoubleSide } from 'three'
import { setSeed, random, range, pick, TAU, rod, box, cyl, lamp, solid, flush, rgb } from './mesh.js'

const bark=0x452938
// Four hand-shaped flower sprays. Pack them into a browser-local atlas once at startup.
function flowers(){
  const canvas=document.createElement('canvas')
  const size=256
  canvas.width=canvas.height=2*size
  const c=canvas.getContext('2d')
  function oval(x,y,rx,ry,a,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()
  }
  for(let style=0;style<4;style++){
    c.save()
    c.translate(style%2*size+128,Math.floor(style/2)*size+128)
    let bouquets=[]
    for(let i=0;i<26;i++){
      const a=i*2.402,s=range(.64,1.1)*Math.sqrt(i/26)
      bouquets.push([Math.cos(a)*s*81,Math.sin(a)*s*(style%2?63:94)])
    }
    for(let [x,y] of bouquets){
      c.beginPath();c.strokeStyle='#713b5d';c.lineWidth=1.65;c.moveTo(0,42);c.lineTo(x,y);c.stroke()
      for(let i=0;i<5;i++)oval(x+range(-15,15),y+range(-14,14),range(5,12),range(3,6),range(-2,2),pick(['#a04475','#873c60','#613251','#ac476d']))
    }
    for(let [x,y] of bouquets.sort((a,b)=>b[1]-a[1])){
      for(let j=0;j<(style<2?9:6);j++){
        const u=x+range(-21,21),v=y+range(-15,16),r=range(3.6,9.5),a=range(0,TAU)
        const col=pick(v>6?['#ec8caa','#dd7da8','#c05384','#ffbfd7']:['#fff0ef','#ffbfd4','#f883a7','#ffd3dc'])
        if(Math.abs(u)+r*1.5>124||Math.abs(v)+r*1.5>124)continue
        for(let i=0;i<5;i++){
          const k=a+i*TAU/5
          oval(u+Math.cos(k)*r*.57,v+Math.sin(k)*r*.55,r*.71,r*.445,k,col)
        }
        oval(u,v,r*.27,r*.24,0,pick(['#d94b7b','#f79cab','#ffdfa1']))
      }
    }
    c.restore()
  }
  return new CanvasTexture(canvas)
}
const blossomVert=`
  varying vec2 tc;
  varying vec3 col,wp;
  attribute vec3 shade;
  uniform float clock;
  void main(){
    tc=uv; col=shade; wp=position;
    float sway=sin(wp.z*1.26+wp.x*.4+clock*1.3)+.43*sin(clock*2.18+wp.y+wp.z);
    wp.x+=.033*sway;
    wp.y+=.019*sin(5.*position.x+clock*1.49);
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }
`
const blossomFrag=`
  varying vec2 tc;
  varying vec3 col,wp;
  uniform sampler2D blossoms;
  uniform highp sampler3D lightmap;
  void main(){
    vec4 f=texture2D(blossoms,tc);
    if(f.a<.41)discard;
    vec3 light=texture(lightmap,(wp+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb*2.8;
    vec3 flower=f.rgb*col*(vec3(.82,.81,1.)+light*.495);
    float d=distance(cameraPosition,wp);
    gl_FragColor=vec4(mix(flower,vec3(.202,.194,.382),1.-exp(-d*.012-d*d*.00052)),1.);
  }
`
function makeCrown(scene,material,sprays){
  const xyz=[],uv=[],shades=[],index=[]
  for(const [x,y,z,r,bright] of sprays){
    const twist=range(.0,TAU)
    for(let i=0;i<4;i++){
      const theta=twist+i*1.464,tilt=range(-.48,1.42),side=range(.68,1.19)*r
      const right=[Math.cos(theta)*side,0,Math.sin(theta)*side]
      const up=[Math.sin(theta)*Math.sin(tilt)*r,Math.cos(tilt)*r,-Math.cos(theta)*Math.sin(tilt)*r]
      const ox=x+range(-.39,.39)*r,oy=y+range(-.24,.24)*r,oz=z+range(-.39,.39)*r
      const start=xyz.length/3,u=random()<.5?0:.5,v=random()<.5?0:.5
      const light=bright*range(.78,1.084)
      const tint=rgb(pick([0xffc8e9,0xffe5ef,0xffc4e7,0xffd4ff]))
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        xyz.push(ox+right[0]*a+up[0]*b,oy+right[1]*a+up[1]*b,oz+right[2]*a+up[2]*b)
        uv.push(u+.25+a*.245,v+.25+b*.245)
        shades.push(...tint.map(x=>x*light*(1+b*.18)))
      }
      index.push(start,start+1,start+2,start+2,start+3,start)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('shade',new Float32BufferAttribute(shades,3))
  g.setIndex(index)
  const leaves=new Mesh(g,material)
  leaves.renderOrder=3;scene.add(leaves)
}
function tree(x,z,h,width,small=false){
  const sprays=[],s=small?.66:1
  if(!small){
    solid(x,z,1.08,1.07)
    box(x,.135,z,1.085,.278,1.08,0x515166,.12,3)
    box(x,.288,z,.921,.038,.921,0x261e2b,.07)
    for(let side of [-1,1]){
      box(x+side*.504,.298,z,.084,.116,1.076,0x837586,.14)
      box(x,.298,z+side*.503,.937,.116,.083,0x837586,.14)
    }
    for(let a=0;a<17;a++){
      const u=x+range(-.385,.385),v=z+range(-.392,.392)
      const shade=pick([0x557f61,0x60aa74,0x2d766d])
      rod([u,.305,v],[u+range(-.144,.144),range(.398,.678),v+range(-.182,.182)],.048,shade,.2,.004,4)
    }
    lamp(x,.52,z,0xff82ac,.68,2.69)
  }else{
    solid(x,z,.475,.475)
    cyl(x,.312,z,.208,.628,0x644050,.11,.29,11)
    cyl(x,.59,z,.306,.071,0x8e5350,.16,.306,11)
  }
  const curve=range(-.22,.22),bend=range(-.25,.25)
  const p0=[x,0,z],p1=[x+curve*.39,h*.316,z+bend*.49],p2=[x+curve,h*.52,z+bend]
  rod(p0,p1,.218*s,bark,.12,.145*s,9,5)
  rod(p1,p2,.151*s,bark,.15,.119*s,9,5)
  for(let i=0;i<7;i++){
    const a=i*2.4+curve,dx=Math.cos(a)*width,dz=Math.sin(a)*width*(small?.57:.84)
    const rise=i===6?.813:range(.565,.714)
    const joint=[x+curve+dx*.36,h*rise,z+bend+dz*.35]
    const stem=i%3?p2:p1
    const prev=stem.map((v,k)=>v*.61+joint[k]*.39)
    prev[0]-=.105*s*Math.sin(a)
    prev[2]+=.114*s*Math.cos(a)
    rod(stem,prev,s*range(.065,.105),bark,.15,.078*s,7,5)
    rod(prev,joint,.079*s,bark,.16,.052*s,7,5)
    const ext=i===6?.41:range(.59,.88)
    const end=[x+curve+dx*ext,h*(rise+.145),z+bend+dz*ext]
    const elbow=[.52*joint[0]+.48*end[0],.6*joint[1]+.4*end[1],.42*joint[2]+.58*end[2]]
    elbow[0]+=.098*s*Math.sin(a*3)
    rod(joint,elbow,.055*s,bark,.16,.048*s,6,5)
    rod(elbow,end,.048*s,bark,.15,.036*s,6,5)
    for(let j=0;j<5;j++){
      const k=a+(j-2)*.916,q=range(.157,.34)*width
      const tip=[end[0]+q*Math.cos(k),end[1]+range(-.069,.114)*h,end[2]+q*Math.sin(k)]
      rod(end,tip,.028*s,bark,.17,.006*s,5,5)
      sprays.push([...tip,range(.229,.383)*width,.39+Math.max(0,tip[1]/h-.61)*.95])
    }
  }
  lamp(x,h*.65,z,0xff719c,small?1.2:.65,3.7)
  return sprays
}


function petals(scene,uniforms,trees){
  const xyz=[],params=[],st=[]
  for(const [x,z,h,w,small] of trees){
    for(let i=0;i<(small?46:155);i++){
      // One third rest on paving, the others drift and slowly roll around their long axis.
      const phase=random(),rate=i%3===0?0:range(.107,.238),size=range(.013,.027)
      const a=range(0,TAU),r=w*range(.27,1.26)
      const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
      for(const [j,k] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
        xyz.push(u,h*.81,v);params.push(phase,rate,size);st.push(j,k)
      }
    }
  }
  const geo=new BufferGeometry()
  for(const [attr,a,n] of [['position',xyz,3],['seed',params,3],['uv',st,2]])geo.setAttribute(attr,new Float32BufferAttribute(a,n))
  const petals=new Mesh(geo,new ShaderMaterial({uniforms,side:DoubleSide,vertexShader:`
    attribute vec3 seed;
    varying vec2 coord;
    varying float tone;
    uniform float clock;
    void main(){
      float cycle=fract(seed.x+clock*seed.y);
      float turn=seed.x*72.384+clock*seed.y*11.;
      vec2 offset=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*uv;
      vec3 pos=position;
      tone=seed.x*.28+.54;
      coord=uv;
      if(seed.y==0.){
        pos.y=.006;
        pos.xz+=offset*seed.z;
        tone*=.53;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }else{
        pos.y*=1.-cycle;
        pos.x+=.37*sin(turn*1.52)+cycle*.74;
        pos.z+=.34*cos(turn*1.18);
        vec4 view=viewMatrix*vec4(pos,1.);
        view.xy+=offset*vec2(.83,.61+.37*cos(turn*2.19))*seed.z;
        tone*=.82+.18*sin(turn);
        gl_Position=projectionMatrix*view;
      }
    }`,fragmentShader:`
    varying vec2 coord;
    varying float tone;
    void main(){
      if(length(coord*vec2(1.25,1.))>.92)discard;
      gl_FragColor=vec4(vec3(1.,.541,.782)*tone,1.);
    }`}))
  petals.frustumCulled=false
  scene.add(petals)
}
export function orchard(scene,barkMaterial,uniforms){
  setSeed(682314)
  const mat=new ShaderMaterial({uniforms:{...uniforms,blossoms:{value:flowers()}},vertexShader:blossomVert,fragmentShader:blossomFrag,side:DoubleSide})
  const trees=[
    [-3.79,-27.64,5.16,1.929],[3.855,-27.64,5.19,1.936],
    [-11.07,-23.74,5.19,1.97],[11.07,-23.74,5.26,2.05],
    [-18.58,-27.61,5.32,2.18],[18.58,-27.61,5.14,1.98],
    [-2.946,13.566,4.179,.933,true],
    [7.872,28.283,5.187,2.18],[12.488,28.413,5.542,2.613],
    [16.971,28.328,4.896,2.214],[21.557,28.391,5.169,2.622]
  ]
  for(const def of trees){
    const sprays=tree(...def)
    flush(scene,barkMaterial);makeCrown(scene,mat,sprays)
  }
  petals(scene,uniforms,trees)
}
