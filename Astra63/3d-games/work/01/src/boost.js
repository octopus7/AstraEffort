import * as T from 'three'

// Both exhausts, the hot cores and the sparks share a single draw. The third
// coordinate encodes the port side and the local particle number.
export const motor=new T.Vector4()
export function exhaust(){
  const pos=[],ix=[]
  for(const side of [-1,1])for(let id=1;id<=15;id++){
    const i=pos.length/3
    for(let j=0;j<4;j++)pos.push(j%2*2-1,j>>1,side*id)
    ix.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(ix)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{motor:{value:motor}},
    vertexShader:`
      uniform vec4 motor;
      varying vec4 uvp;
      void main(){
        float side=sign(position.z),id=abs(position.z)-1.;
        float t=motor.x,boost=motor.y,charge=motor.z;
        float a=position.x,b=position.y;
        float scale=.13*charge+.22*step(1.,charge)+boost*1.78;
        float phase=t*37.+side*1.4;
        float x=.43*a,y=0.,z=b*scale*(.95+.055*sin(phase));
        float alpha=1.;
        if(id>0.){
          float seed=id+side*.27;
          float age=fract(seed*.618+t*(4.+fract(seed*.32)*4.));
          float speed=boost+.43*charge;
          z=(age+b*.139)*(.65+fract(seed*.78)*1.66)*speed;
          x=(.105+age*(.33+speed*.33))*sin(seed*8.3)+a*(.009+.014*(1.-age));
          y=age*(.14+.34*cos(seed*2.7));
          alpha=sin(age*3.14)*speed;
        }
        vec3 p=vec3(side*.73+x+z*(motor.w*.42+side*.052),.457+y-z*.034,2.369+z-.102*x*side);
        uvp=vec4(a,b,id,alpha);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec4 motor;
      varying vec4 uvp;
      void main(){
        float t=motor.x,charge=motor.z;
        float x=uvp.x,b=uvp.y;
        vec3 hot=mix(vec3(1.,.47,.045),vec3(.7,1.,.035),step(1.,charge));
        if(uvp.z>.5){
          gl_FragColor=vec4(charge>0.?hot:vec3(.32,.97,1.),uvp.w*(1.-abs(x))*(1.-abs(b-.5)*2.));
          return;
        }
        float wave=sin(b*24.-t*41.);
        float d=abs(x+.079*b*sin(19.*b-t*29.));
        float r=(.44+.082*wave+.062*sin(b*41.-t*54.+x*6.))*(1.-.81*b);
        float core=1.-smoothstep(.12,.78,d/r+.68*b);
        float shell=1.-smoothstep(.48,1.15,d/r);
        float aura=1.-smoothstep(.05,.94,d);
        vec3 c=mix(vec3(.02,.79,1.),vec3(.28,.12,1.),b);
        if(charge>0.)c=hot;
        float power=motor.y+charge*(.44+.56*step(1.,charge));
        gl_FragColor=vec4(c*(1.03*shell+.45*aura*aura)+vec3(.85,1.,.96)*core,power*(1.-b*b));
      }`
  })
  material.forceSinglePass=true
  const jets=new T.Mesh(geo,material)
  jets.frustumCulled=false
  return jets
}
