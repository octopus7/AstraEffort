import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide,Sphere,Vector3,Vector4} from 'three'
import {TAU,sound,wire,rod,oval,flush} from './mesh.js'
import {gust} from './weather.js'

// The mouth stays taut against its bridle. Wind travels through the cloth to the open fork.
const hoops=[[-1.46,7.564,6.943,2.094],[.191,6.798,6.817,1.725],[-1.397,6.692,6.866,1.203]]
export function carp(scene,lit,clock){
  const points=[],index=[],sides=24,rows=32
  const breeze=new Float32Array(3)
  wire([-3.6,10.074,5.01],[3.6,10.074,5.01],.47,.015,0x201629)
  for(const [i,[x,y,z,len]] of hoops.entries()){
    const u=x-.312,h=u-.33,anchor=[u,y+.034,z],r=len*.133
    rod([h,9.604+.47*(h/3.6)**2,5.01],anchor,.008,0xf4a966,.32)
    for(const sign of [-1,1])rod(anchor,[x,y+sign*r,z],.009,0xffc17e,.46)
    oval(...anchor,.041,.048,.041,0xff9e48,.94,8,4)
    if(i!==2)sound('silk',x+.342*len,y,z,8.48,i)
    for(let j=0;j<=rows;j++)for(let k=0;k<sides;k++){
      const p=points.length/3,b=k===sides-1?p+1-sides:p+1
      points.push(j/rows,TAU*k/sides,i)
      if(j)index.push(p-sides,b-sides,p,p,b-sides,b)
    }
  }
  flush(scene,lit)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setIndex(index)
  g.boundingSphere=new Sphere(new Vector3(0,7.37,6.62),2.6)
  const flags=new Mesh(g,new ShaderMaterial({side:DoubleSide,
    uniforms:{clock,breeze:{value:breeze},hoops:{value:hoops.map(v=>new Vector4(...v))}},
    vertexShader:`
    uniform vec4 hoops[3];
    uniform float breeze[3],clock;
    varying vec4 cloth;
    varying vec2 tint;
    void main(){
      int i=int(position.z);
      vec4 ring=hoops[i];
      float u=position.x,v=position.y,id=position.z,f=breeze[i];
      float wave=4.22*clock-8.2*u-id*2.1;
      float tail=smoothstep(.71,1.,u);
      float rad=.133+.026*sin(5.83*u)-.049*smoothstep(.29,.815,u)+.083*tail;
      float bend=sin(wave)*(.033+.039*f)+sin(2.14*wave)*.009;
      float a=v+u*.223*cos(wave);
      float lift=u*(.069*f-.032+bend*.85);
      float sway=u*(.062+.073*f)*cos(.71*wave+id);
      vec3 p=ring.xyz+ring.w*vec3(u*(.969+.023*f)-tail*.137*(1.-abs(cos(v))),
        lift+rad*cos(a),sway+rad*sin(a)*(1.-.704*tail));
      // Two printed faces, both tipped toward a pedestrian underneath.
      float side=3.141593-abs(v-3.141593)-.5236;
      cloth=vec4(u,cos(side),id,sin(side));
      tint=vec2(.87+.12*sin(wave+v*2.)+.083*f,smoothstep(7.,37.,distance(cameraPosition,p)));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    varying vec4 cloth;
    varying vec2 tint;
    float band(float x,float w){
      float a=fwidth(x)*.56+.001;
      return 1.-smoothstep(w-a,w+a,abs(x));
    }
    void main(){
      float u=cloth.x,y=cloth.y,id=cloth.z;
      vec3 ink=id<.5?vec3(1.,.096,.192):id<1.5?vec3(.046,.696,.881):vec3(1.,.566,.087);
      vec3 paper=vec3(1.,.922,.728),gold=vec3(1.,.694,.238),dark=vec3(.039,.046,.158);
      vec3 c=mix(ink,ink*.51+dark*.37,smoothstep(.08,1.,y));
      c=mix(c,paper,.78*smoothstep(.595,1.,-y));
      float gill=u+.057*y*y;
      if(gill>.307&&u<.791){
        vec2 q=vec2((u-.311)*10.98,y*1.92);
        float s=fract(q.y+.5*mod(floor(q.x),2.))-.5;
        float arc=fract(q.x)-.703+1.826*s*s;
        c=mix(c,ink*.34,.79*band(arc-.066,.164));
        c=mix(c,paper,.939*band(arc,.078));
        c=mix(c,gold,.68*band(arc+.234,.039));
      }
      if(u>.775)c=mix(ink*.78,paper,.829*band(sin(y*10.5+2.2*u),.26));
      c=mix(c,paper,band(u-.041,.016)+band(u-.773,.014)+band(gill-.288,.011));
      c=mix(c,gold,max(band(u-.014,.014),band(gill-.317,.009)));
      vec2 fin=vec2((u-.37)*11.,y+.334+(u-.37)*2.61);
      float edge=length(vec2(fin.x,fin.y*2.13));
      c=mix(c,gold,band(edge,.84));
      c=mix(c,ink*.61,band(edge,.662));
      c=mix(c,paper,.93*band(edge,.45)*band(fin.y,.057));
      vec2 eye=vec2((u-.166)*6.51,y-.142);
      float d=length(eye);
      c=mix(c,dark,band(d,.621));
      c=mix(c,paper,band(d,.536));
      c=mix(c,gold,band(d,.409));
      c=mix(c,dark,band(length(eye+vec2(.053,0.)),.319));
      c=mix(c,paper,band(length(eye-vec2(.058,.121)),.118));
      c*=tint.x*(.62+.495*abs(cloth.w));
      gl_FragColor=vec4(mix(c,vec3(.114,.106,.214),tint.y),1.);
    }`}))
  scene.add(flags)
  return t=>{for(let i=0;i<3;i++)breeze[i]=gust(t,i)}
}
