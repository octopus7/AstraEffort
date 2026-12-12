import {canvas,rng} from './geometry.js'

// The outermost bright edge stays inside the gameplay radius. All the
// detail beneath it shares the original ground marker and depth test.
export function warningSkin(forest){
  return canvas(384,384,c=>{
    const r=rng(forest?873:611),tau=2*Math.PI
    c.translate(192,192)
    const color=c.createRadialGradient(0,0,0,0,0,192)
    for(const [k,ink] of [[0,'#ff4a1eb5'],[.26,'#660a22a9'],[.66,'#960d329b'],
      [.81,'#ff3511c6'],[.89,'#500927ec'],[.94,'#240e20'],[1,'#ff7222']])color.addColorStop(k,ink)
    c.fillStyle=color;c.beginPath();c.arc(0,0,192,0,tau);c.fill()
    function line(w,ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
    function band(radius,w,ink){c.beginPath();c.arc(0,0,radius,0,tau);line(w,ink)}
    c.lineCap=c.lineJoin='round'
    const n=forest?11:16
    const step=tau/n
    for(let j=0;j<n;j++){
      c.rotate(step)
      // Serrated veins in a leaf on Viridia, paired branching fibres in
      // the stretched sac beneath the teeth of the Hiveworld trap.
      const len=forest?49+34*r():32+43*r(),sign=j%2?-1:1
      c.beginPath();c.moveTo(0,-153)
      c.bezierCurveTo(-39,-131,-9,-len-41,sign*9,-len)
      c.bezierCurveTo(forest?28:9,-len-39,forest?39:33,-119,0,-153)
      const tissue=c.createLinearGradient(-24,-112,21,-112)
      tissue.addColorStop(0,forest?'#772219cc':'#601339ba')
      tissue.addColorStop(.46,forest?'#ff790e98':'#ff31588f')
      tissue.addColorStop(.53,forest?'#ba4022c9':'#c41b4e7d')
      tissue.addColorStop(1,'#430b29b7')
      c.fillStyle=tissue;c.fill()
      line(3,'#310d28b6')
      c.save();c.clip()
      for(let k=0;k<12;k++){
        const x=(k-6)*5
        c.beginPath();c.moveTo(x,-149)
        c.bezierCurveTo(x*1.4,-121,x+sign*10,-len-31,sign*9,-len)
        line(.93,k%3?'#ffeaaa40':'#3f0a16ad')
      }
      c.restore()
      c.beginPath();c.moveTo(0,-158)
      c.bezierCurveTo(7*sign,-122,-7*sign,-len-18,9*sign,-len)
      for(let b=0;b<5;b++){
        const y=143-b*(118-len)*.24,x=b%2?1:-1
        c.moveTo(0,-y)
        if(forest)c.quadraticCurveTo(9*x,-y+7,x*18,-y+13)
        else c.bezierCurveTo(-3*x,12-y,x*17,8-y,x*(6+r()*21),33-y+r()*18)
      }
      line(4,'#60061b88');line(1.9,forest?'#ffbc6abd':'#ff7f9fda')
      c.beginPath();c.moveTo(-15,-134);c.lineTo(0,-154);c.lineTo(15,-134)
      line(13,'#380e1b');line(6.5,'#ffdb64')
    }
    band(174,15,'#2c0c21');band(187,8,'#ffedad')
    band(182,3,'#ff701b')
    for(let i=0;i<n*3;i++){
      c.rotate(step/3)
      c.fillStyle=i%3?'#f95c24':'#ffdc68'
      c.fillRect(-2.5,-179,5,i%3?5:10)
    }
    if(forest){
      c.rotate(.39)
      for(const x of [-18,0,18]){
        c.beginPath();c.moveTo(x,-30);c.quadraticCurveTo(x-21,4,x,35)
        c.quadraticCurveTo(x-3,4,x,-30);c.fillStyle='#ffd26d';c.fill()
      }
    }else{
      c.rotate(.24);c.scale(1.45,1)
      const eye=c.createRadialGradient(0,0,1,0,0,36)
      for(const [t,col] of [[0,'#fffac0'],[.27,'#ffd154'],[.73,'#f34a25'],[1,'#67071f']])eye.addColorStop(t,col)
      c.beginPath();c.arc(0,0,36,0,tau);c.fillStyle=eye;c.fill()
      line(5,'#39081a')
      c.beginPath();c.moveTo(0,-33);c.quadraticCurveTo(15,1,0,33);c.quadraticCurveTo(-15,1,0,-33)
      c.fillStyle='#36082c';c.fill();line(2,'#fff69b')
      c.beginPath();c.arc(-5,-12,4,0,tau);c.fillStyle='#fff';c.fill()
    }
  })
}

// Keep the spines in their current mesh batches. Local coordinates let
// bark ridges and membrane spot patterns follow the emerging teeth.
export function barbSkin(scene,root,forest){
  const [base,glow]=scene.userData.palette,coat=base.clone()
  root.userData.palette=[coat,glow]
  coat.customProgramCacheKey=()=>forest?'thorns':'mandibles'
  coat.onBeforeCompile=s=>{
    s.uniforms.grainMap=scene.userData.lighting.uniforms.grainMap
    const varying='varying vec3 lodPt;\n'
    s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lodPt=position;')
    s.fragmentShader=varying+'uniform sampler2D grainMap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 coord=vec2(lodPt.x+.74*lodPt.z,lodPt.y+lodPt.z*.22);
      float cut=texture2D(grainMap,coord*vec2(${forest?'.29,.063':'.8,.37'})).r;
      float rough=texture2D(grainMap,coord*${forest?'.61':'1.63'}+cut*.016).r;
      vec3 V=normalize(vViewPosition);
      float gleam=pow(max(0.,dot(reflect(-V,normal),normalize(vec3(.4,.74,.7)))),11.);
      float rim=pow(max(0.,1.-dot(V,normal)),2.);
      outgoingLight*=.29+.79*cut+.27*rough;
      outgoingLight+=vec3(1.,.31,.095)*(gleam+.28*rim)*(.19+.81*rough);
      #include <opaque_fragment>
    `)
  }
}
