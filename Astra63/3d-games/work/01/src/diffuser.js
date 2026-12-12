import {finish} from './reflections'
import {motor} from './boost'

// The manifold is already batched in chassis space. Approximate each hot
// slot by its nearest emitting segment. The line and its short falloff are
// local to the alloy, so they add no work to the road or clearcoat shaders.
function exhaustAlloy(){
  const m=finish(0x99929a,.332,.75),prepare=m.onBeforeCompile
  m.defines.NOZZLE=''
  m.onBeforeCompile=shader=>{
    prepare(shader)
    shader.uniforms.motor={value:motor}
    const vars='uniform vec4 motor; varying vec3 toPort;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float s=sign(position.x);
      vec3 emitter=vec3(s*clamp(abs(position.x),.625,.835),.455,2.317+.093*motor.y+.047*motor.z);
      toPort=mat3(modelViewMatrix)*(emitter-position);`)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      float d2=max(.000001,dot(toPort,toPort));
      float ready=step(1.,motor.z);
      vec3 jetColor=mix(vec3(.012,.67,1.),mix(vec3(1.,.37,.024),vec3(.6,1.,.014),ready),step(.001,motor.z));
      float watts=.004+.079*motor.y+motor.z*(.025+.029*ready);
      directLight.direction=toPort*inversesqrt(d2);
      directLight.color=jetColor*watts*(1.-smoothstep(.021,.11,d2))/(.0036+d2);
      directLight.visible=true;
      RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
      #include <lights_fragment_end>`)
  }
  return m
}

export function diffuser(surface,rounded,body,ink,carbon,metal,blue,core){
  const alloy=exhaustAlloy()
  const width=[-1.095,-1.076,-1.03,-.986,-.925,-.846,-.735,-.62,-.516,-.445,-.28,0,.28,.445,.516,.62,.735,.846,.925,.986,1.03,1.076,1.095]
  const sweep=(x,[y,z])=>[x,y+.045*x**6,z-.027*x*x-.092*x**10]
  // Roll the bumper around the quarters and turn the floor up into
  // a recessed ramp. Raised end shoulders protect the two tailpipes.
  rounded(ink,0,.449,2.057,2.202,.308,.276,.102)
  surface(carbon,width,[[.543,2.159],[.566,2.229],[.586,2.267],[.602,2.275],
    [.62,2.271],[.638,2.251],[.646,2.196],[.636,2.131]],sweep,true)
  surface(carbon,width,[[.246,2.033],[.244,2.25],[.251,2.321],[.264,2.342],
    [.279,2.344],[.294,2.329],[.309,2.268],[.329,2.159]],sweep,true)
  surface(ink,[-.54,-.46,-.25,0,.25,.46,.54],[[.277,2.265],[.305,2.26],
    [.341,2.239],[.399,2.215],[.486,2.208],[.527,2.218],[.551,2.238],[.564,2.264]],sweep,true)
  // Splayed strakes with a radiused leading lip and a tapered upper root.
  // The long side faces dive into the ramp to keep the dark channels open.
  const edge=[[-1,.175],[-1,.031],[-.94,.009],[-.63,.002],[0,0],[.63,.002],[.94,.009],[1,.031],[1,.175]]
  const chord=[[.223,2.351,.007],[.229,2.376,.014],[.246,2.389,.017],
    [.279,2.388,.017],[.359,2.364,.016],[.483,2.308,.015],[.533,2.286,.015],[.563,2.252,.022]]
  for(let i=-2;i<=2;i++){
    const point=([x,d],[y,z,r])=>[i*(.193+.102*(z-2.25-d))+x*r,
      y+.007*i*i,z-d-.009*i*i]
    surface(carbon,edge,chord,point,true)
    surface(metal,[[-.42,-.001],[.42,-.001]],chord.slice(1,-1),point,true)
  }
  // Rolled metal lips, recessed throats and four guide vanes per outlet.
  // Round the four corners separately to leave long straight light slots.
  const loop=[]
  for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
    const a=(i+j/5)*Math.PI/2
    loop.push([i===0||i===3?1:-1,i<2?1:-1,Math.cos(a),Math.sin(a)])
  }
  loop.push(loop[0])
  for(const s of [-1,1]){
    const port=([dx,dy,a,b],[z,r])=>{
      const v=dy*.03+b*r,u=dx*.126+a*r+.115*v
      return [s*(.733+u),.452+v+.035*u,z-.102*u-.051*v]
    }
    surface(ink,loop,[[2.129,.12],[2.241,.119],[2.285,.112],[2.297,.099],[2.286,.084]],port,s>0)
    surface(alloy,loop,[[2.238,.094],[2.298,.091],[2.331,.083],[2.351,.07],[2.357,.06],
      [2.354,.052],[2.343,.047],[2.292,.042],[2.239,.041]],port,s>0)
    surface(metal,loop,[[2.348,.074],[2.354,.068],[2.357,.064]],port,s>0)
    rounded(ink,s*.733,.452,2.216,.364,.161,.06,.026)
    rounded(blue,s*.733,.452,2.276,.312,.119,.025,.012)
    rounded(core,s*.733,.434,2.292,.292,.031,.011,.005)
    for(const offset of [-.092,-.031,.031,.092]){
      surface(alloy,[[-.008,-.062],[-.008,-.01],[-.005,-.002],[0,0],[.005,-.002],[.008,-.01],[.008,-.062]],[-.073,.073],
        ([x,z],y)=>[s*(.733+offset+x+.156*y),.452+y,2.326+z-.102*offset],s>0)
    }
    surface(body,[[.959,2.183],[.978,2.244],[.997,2.262],[1.037,2.254],[1.078,2.222],
      [1.102,2.173],[1.113,2.103],[1.106,2.009]],[[.322,-.035],[.343,.002],[.387,.013],
      [.477,.012],[.558,-.008],[.601,-.026],[.621,-.064]],
      ([x,z],[y,d])=>[s*(x+.045*(y-.46)),y,z+d],s>0)
  }
}
