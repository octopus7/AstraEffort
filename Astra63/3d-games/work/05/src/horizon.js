import * as T from 'three'
import {Craft,tint} from './craft.js'
import {seed} from './line.js'

export function westernSky(scene){
  const time={value:0},dusk={value:0},night={value:0}
  const sky=new T.Mesh(new T.SphereGeometry(680,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{time,dusk,night},
    vertexShader:`
      varying vec3 dir;
      void main() {
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,fragmentShader:`
      varying vec3 dir;
      uniform float time,dusk,night;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float haze(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(dir);
        float alt=clamp(d.y,0.,1.);
        vec3 color=mix(vec3(1.,.843,.616),vec3(.329,.715,.963),smoothstep(-.044,.166,alt));
        color=mix(color,vec3(.074,.31,.713),smoothstep(.092,.49,alt));
        vec3 amber=mix(vec3(1.,.40,.114),vec3(.70,.135,.21),smoothstep(.017,.16,alt));
        amber=mix(amber,vec3(.11,.056,.266),smoothstep(.058,.35,alt));
        vec3 cobalt=mix(vec3(.085,.07,.21),vec3(.006,.013,.065),smoothstep(.016,.34,alt));
        color=mix(mix(color,amber,dusk),cobalt,night);
        vec2 grid=vec2(atan(d.z,d.x),alt)*85.;
        float luck=hash(floor(grid));
        float stars=1.-smoothstep(.03,.151,length(fract(grid)-.5));
        color+=stars*step(.952,luck)*smoothstep(.08,.2,alt)*night;
        vec2 p=1.29*d.xz/(alt+.033)+vec2(time*.021,0.);
        float cloud=.59*haze(p)+.26*haze(2.1*p+13.)+.15*haze(p*4.4+2.);
        float cover=smoothstep(.533,.568,cloud)*smoothstep(.05,.149,alt);
        vec3 vapor=mix(vec3(.832,.818,.77),vec3(1.,.983,.90),smoothstep(.56,.685,cloud));
        vapor=mix(vapor,mix(vec3(.98,.33,.075),vec3(.39,.078,.169),smoothstep(.553,.617,cloud)),dusk);
        color=mix(color,mix(vapor,vec3(.033,.036,.107),night),cover);
        float sun=max(dot(d,normalize(vec3(.868,.22-.094*dusk,-.49))),0.);
        float moon=max(dot(d,normalize(vec3(-.545,.143,-.838))),0.);
        color+=(vec3(.98,.48,.14)*pow(sun,32.)*.47+smoothstep(.99931,.99943,sun)*vec3(1.,1.,.72))*(1.-night);
        color+=night*(pow(moon,129.)*.18+smoothstep(.99952,.9996,moon))*vec3(.75,.89,1.);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  scene.add(sky)
  return (pos,t,s,n)=>{sky.position.copy(pos);time.value=t;dusk.value=s;night.value=n}
}
export function mesas(scene){
  const b=new Craft(),r=seed(1976803)
  const colors=[0xbd663a,0xb05131,0xae5737,0xbc693d]
  for(let i=0;i<92;i++){
    const a=i*2.4,d=332+r()*97,x=Math.cos(a)*d,z=-116+Math.sin(a)*d*.91
    const c=colors[i%4],h=22+r()**2*57,radius=8+r()*15,yaw=r()*3
    // Eroded talus, a sandstone shelf and a narrow sunlit cap.
    b.tube(x,3,z,radius+26,radius+57,20,0xaa6443,8,0,0,yaw)
    b.tube(x,h*.24+2,z,radius+4,radius+36,h*.48,tint(c,.84),8,0,0,yaw)
    b.tube(x,h*.58,z,radius+1,radius+5,h*.27,c,8,0,0,yaw)
    b.tube(x,h*.734,z,radius+.7,radius+1.4,h*.055,0xe48a49,8,0,0,yaw)
    b.tube(x,h*.85,z,radius,radius+1,h*.2,c,8,0,0,yaw)
    b.tube(x,h*.959,z,radius*.91,radius+1.02,h*.047,0xf2af6e,8,0,0,yaw)
    if(i%3===0){
      const dx=x+radius+7
      b.tube(dx,h*.32,z,6,13,h*.9,0xa85238,7)
      b.tube(dx,h*.795,z,5.55,6.2,h*.076,0xef985a,7)
    }
  }
  b.finish(scene,false,false)
}
