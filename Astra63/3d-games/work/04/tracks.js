import {BufferGeometry,Float32BufferAttribute,Vector4,ShaderMaterial,Mesh,DoubleSide} from 'three'

// A short circular buffer of step events. The floor parent omits it from the reflected pass.
// Each event uses one quad for the impression and a fan of beads in world space.
export function tracks(floor,common){
  const shape=[],pos=[],index=[]
  const sole=[],stride=[]
  for(let i=0;i<12;i++){
    sole.push(new Vector4(0,0,-100,0));stride.push(new Vector4())
    for(let k=0;k<=32;k++){
      const j=pos.length/3
      for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        pos.push(x,y,i)
        shape.push(k,((k*37+i*5)%57)/57,((k*11+i*9)%41)/41)
      }
      index.push(j,j+1,j+2,j+2,j+3,j)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('seed',new Float32BufferAttribute(shape,3))
  geo.setIndex(index)
  const mesh=new Mesh(geo,new ShaderMaterial({
    uniforms:{...common,sole:{value:sole},stride:{value:stride}},
    transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`
      uniform vec4 sole[12],stride[12];
      uniform float clock;
      uniform highp sampler3D lightmap;
      varying vec2 q,site;
      varying vec4 tint;
      attribute vec3 seed;
      void main(){
        int i=int(position.z);
        vec4 shoe=sole[i],dir=stride[i];
        float age=clock-shoe.z;
        gl_Position=vec4(2.,2.,2.,1.);
        if(age<0.||age>7.8)return;
        float spray=length(dir.zw);
        vec2 p=shoe.xy;
        q=position.xy;
        if(seed.x<.5){
          if(shoe.w==0.)return;
          // Toe and heel stay where they landed, even as the player turns.
          site=p+vec2(dir.y,-dir.x)*q.x*.087+dir.xy*q.y*.182;
          q.x*=sign(shoe.w);
          float fade=1.-smoothstep(.63,7.8,age);
          tint=vec4(0.,0.,0.,-abs(shoe.w)*fade);
          gl_Position=projectionMatrix*viewMatrix*vec4(site.x,.002,site.y,1.);
          return;
        }
        if(age>.66||seed.z>spray+.073)return;
        float t=age-.092*seed.y;
        if(t<0.)return;
        float a=seed.x*2.4+shoe.z;
        vec2 ray=vec2(cos(a),sin(a));
        float lift=(.81+seed.z*1.26)*(.35+.65*spray);
        float hit=lift/4.905;
        float flight=min(t,hit);
        site=p+ray*vec2(.039,.049)-dir.xy*(.16*seed.y-.052)
          +flight*(dir.zw*.52+ray*(.44+.72*seed.y)*(.28+.72*spray));
        vec3 light=texture(lightmap,(vec3(site.x,.29,site.y)+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb;
        float radius=(.0033+.006*seed.y)*(.6+.4*spray);
        vec3 col=vec3(.449,.571,.817)+light*1.53;
        if(t>hit){
          float settle=t-hit;
          if(settle>.127||seed.y<.44)return;
          site+=q*(.009+settle*.261);
          tint=vec4(col,1.+.54*(1.-settle/.127));
          gl_Position=projectionMatrix*viewMatrix*vec4(site.x,.003,site.y,1.);
        }else{
          vec4 view=viewMatrix*vec4(site.x,radius+t*(lift-4.905*t),site.y,1.);
          view.xy+=q*radius*vec2(.74,1.+abs(lift-9.81*t)*.62);
          tint=vec4(col,.93-.39*seed.y);
          gl_Position=projectionMatrix*view;
        }
      }
    `,fragmentShader:`
      uniform sampler2D grit,mirrored;
      uniform vec2 pixelSize;
      varying vec4 tint;
      varying vec2 q,site;
      void main(){
        if(tint.a>0.){
          float r=length(q);
          float a=tint.a>1.?(tint.a-1.)*(1.-smoothstep(.04,.261,abs(r-.69))):tint.a*(1.-smoothstep(.42,.99,r));
          gl_FragColor=vec4(tint.rgb,a);
          return;
        }
        vec3 g=texture2D(grit,site*.734).rgb;
        float arch=smoothstep(-.284,.179,q.y);
        vec2 toe=vec2(q.x-.175*q.y-.217*arch,q.y+.382);
        vec2 heel=vec2(q.x-.073,q.y-.504);
        vec2 pad=max(abs(toe)-vec2(.11,.177),0.);
        vec2 grip=max(abs(heel)-vec2(.132,.128),0.);
        float d=min(length(pad*vec2(1.844+.52*arch,3.09)),length(grip*vec2(2.88,4.74)));
        d=min(d,length(vec2((q.x-.315)*5.88,(q.y-.126)*4.127)));
        d+=(g.g-.5)*.149;
        if(d>=1.16)discard;
        float edge=1.-smoothstep(.911,1.083,d);
        float bands=abs(fract(q.y*7.77+.71*abs(q.x)+.21*q.x)-.5);
        float tread=smoothstep(.049,.197,bands)*smoothstep(.008,.047,abs(abs(q.x)-.214));
        tread=mix(tread,.737,smoothstep(.78,.95,d));
        float rim=(1.-smoothstep(.0,.136,abs(d-.905)))*smoothstep(.28,.722,g.g);
        vec2 uv=gl_FragCoord.xy*pixelSize;
        vec3 refl=texture2D(mirrored,vec2(uv.x,1.-uv.y)+.011*(g.rg-.5)).rgb;
        vec3 water=vec3(.024,.031,.069)+refl*.677;
        water+=(vec3(.209,.242,.3)+refl*.29)*(.58*tread+.57*rim)*(.31+1.36*g.g);
        float opacity=.25+.66*tread+.284*rim;
        gl_FragColor=vec4(water,edge*opacity*sqrt(-tint.a)*(.554+.682*g.r));
      }
    `
  }))
  mesh.material.forceSinglePass=true
  mesh.frustumCulled=false;mesh.renderOrder=110;floor.add(mesh)
  let next=0
  return (x,z,t,audio,yaw,side,vx,vz)=>{
    if(!audio.spray)return
    const i=next++%sole.length
    const angle=yaw-side*.954
    sole[i].set(x,z,t,Math.sign(side)*audio.film)
    stride[i].set(Math.sin(angle),Math.cos(angle),vx*audio.spray,vz*audio.spray)
  }
}
