import {ShaderMaterial,Mesh,AdditiveBlending,DoubleSide,BufferGeometry,Float32BufferAttribute,Vector3} from 'three'

// Short, separated phrases across the far bank. One clock for the view, the water and the sound.
const show=[
  [7.74,-9.1,12.6,0],[8.99,-4.7,10.1,1],[10.31,10.39,12.28,2],[11.06,15.26,10.4,0],
  [23.91,16.28,11.86,1],[25.37,8.44,10.41,0],[26.28,-7.36,11.6,2]
]
const bank=-46
const since=(t,start)=>(t+36-start)%36
export function skyFlowers(scene){
  // All the blooms share one spherical set of tapered trails, including the reflected pass.
  const g=new BufferGeometry(),dirs=[],st=[],idx=[]
  for(let i=0;i<104;i++){
    const y=1-(i+.5)/52,a=i*2.399963,r=Math.sqrt(1-y*y)
    const k=i%3?3.68+.34*Math.sin(72*i):2.31
    for(let j=0;j<=14;j++){
      const n=dirs.length/3
      for(let s of [-1,1]){
        dirs.push(k*r*Math.cos(a),k*y,k*r*Math.sin(a))
        st.push(j/14,s)
      }
      if(j)idx.push(n-2,n,n-1,n-1,n,n+1)
    }
  }
  g.setAttribute('position',new Float32BufferAttribute(dirs,3))
  g.setAttribute('uv',new Float32BufferAttribute(st,2))
  g.setIndex(idx)
  const result=show.map(([start,x,y,c])=>{
    const age={value:0}
    const flower=new Mesh(g,new ShaderMaterial({transparent:true,blending:AdditiveBlending,depthWrite:false,side:DoubleSide,
      uniforms:{age,accent:{value:new Vector3(...[[1.32,.156,.369],[.109,1.17,1.23],[1.36,.707,.169]][c])}},
      vertexShader:`
      uniform float age;
      uniform vec3 accent;
      varying vec3 light;
      varying float edge;
      void main(){
        float seed=sin(position.x*57.+position.y*102.);
        float t=max(0.,age-uv.x*(.44+.14*seed));
        float a=exp(-2.87*t);
        vec3 p=position*(1.-a);
        p.y-=1.22*t*t;
        p.x+=t*t*.22;
        vec3 speed=position*(2.87*a)+vec3(.44*t,-2.44*t,0.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        vec2 d=(mat3(modelViewMatrix)*speed).xy;
        float tip=exp(-uv.x*14.);
        float fade=smoothstep(.013,.118,t)*(1.-smoothstep(.78,1.69+.25*seed,age));
        float width=(.053+.101*tip)*(.52+.48*fade);
        v.xy+=uv.y*normalize(vec2(-d.y,d.x)+.00001)*width;
        vec3 hue=mix(accent,vec3(1.31,.913,.589),length(position)<3.?.89:.073);
        float spark=.68+.32*sin(39.*age+seed*44.);
        light=fade*(1.-uv.x)*(1.06+.61*spark)*mix(hue,vec3(1.5,1.29,.919),tip*.53);
        light*=1.-smoothstep(24.,48.,length(v.xyz));
        edge=uv.y;
        gl_Position=projectionMatrix*v;
      }`,
      fragmentShader:`
      varying vec3 light;
      varying float edge;
      void main(){gl_FragColor=vec4(light*(1.-abs(edge)),1.);}
      `}))
    flower.material.forceSinglePass=true
    scene.add(flower);flower.position.set(x,y,bank)
    return t=>{const u=since(t,start);flower.visible=u<1.96;age.value=u}
  })
  return t=>{for(const draw of result)draw(t)}
}

export function echoes(mix){
  return show.map(([start,x,y])=>{
    let until=-1,pan
    return (px,pz,co,si,time,t)=>{

      const dx=x-px,dz=bank-pz,d=Math.hypot(dx,dz,y)
      const lag=since(time,start)-d/343
      if(lag<0||lag>2.6||d>38)return
      if(lag<.12&&t>until){
        const v=(1-(d-18)/20)**2
        pan??=mix.pan(mix.locals,0)
        mix.burst(pan,t,157,.472*v,1.51,.76)
        mix.burst(pan,t+.091,674,.226*v,1.08)
        mix.tone(pan,113,t,.063*v,1.54,.49)
        for(let j=0;j<19;j++)mix.burst(pan,t+.36+.058*j,1650+1617*Math.random(),.073*v,.162)
        until=t+3
      }
      if(pan)pan.pan.setTargetAtTime((dx*co-dz*si)*.96/d,t,.039)
    }
  })
}
