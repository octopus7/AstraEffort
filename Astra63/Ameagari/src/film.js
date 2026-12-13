import * as THREE from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

function pass(uniforms,shader) {
  return new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms, depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st; void main(){st=uv; gl_Position=vec4(position,1.);}',
    fragmentShader:'varying vec2 st;\n'+shader
  }))
}
const target=(width,height,opts={})=>new THREE.WebGLRenderTarget(width,height,{
  type:THREE.HalfFloatType,depthBuffer:false,...opts
})

export function film(renderer,camera) {
  const hdr=target(1,1,{depthBuffer:true,depthTexture:new THREE.DepthTexture(1,1),samples:4})
  const glow=target(1,1,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})
  const history=[target(1,1),target(1,1)]
  const params={
    frame:{value:hdr.texture}, zMap:{value:hdr.depthTexture}, bloomMap:{value:glow.texture},
    pixel:{value:new THREE.Vector2()}, fov:{value:new THREE.Vector2()},
    planes:{value:new THREE.Vector2(camera.near,camera.far)},
    previous:{value:history[0].texture}, elapsed:{value:0}, gain:{value:history[1].texture}, seed:{value:0}
  }
  // Linear highlights are filtered before tone mapping. The alpha channel
  // contains log luminance, averaged by the mip chain for exposure metering.
  const extract=pass(params,`
    uniform sampler2D frame;
    uniform vec2 pixel;
    void main() {
      vec2 r=pixel*.5;
      vec3 c=(texture2D(frame,st+vec2(r.x,r.y)).rgb+texture2D(frame,st-r).rgb
             +texture2D(frame,st+vec2(-r.x,r.y)).rgb+texture2D(frame,st+vec2(r.x,-r.y)).rgb)*.25;
      float l=dot(c,vec3(.2126,.7152,.0722));
      float f=smoothstep(.27,1.35,max(max(c.r,c.g),c.b));
      gl_FragColor=vec4(min(c,vec3(18.))*f,log(max(.007,l)));
    }`)
  const meter=pass(params,`
    uniform sampler2D previous,bloomMap;
    uniform float elapsed;
    void main(){
      float lum=0., total=0.;
      for(int i=0;i<12;i++)for(int j=0;j<8;j++){
        vec2 uv=(vec2(i,j)+.5)/vec2(12.,8.);
        float weight=1.45-1.9*dot(uv-.5,uv-.5);
        lum+=weight*textureLod(bloomMap,uv,4.).a;
        total+=weight;
      }
      float next=clamp(.96*pow(.068/exp(lum/total),.46),.54,1.86);
      float last=texture2D(previous,vec2(.5)).r;
      float a=elapsed<0.?1.:1.-exp(-elapsed*(last>next?2.5:1.21));
      gl_FragColor=vec4(mix(last,next,a),0.,0.,1.);
    }`)
  const lens=pass(params,`
    uniform sampler2D frame,zMap,bloomMap,gain;
    uniform vec2 pixel,planes,fov;
    uniform float seed;
    float hash(vec2 p){return fract(52.982*.999141*fract(dot(p,vec2(.06711056,.00583715))));}
    vec3 positionAt(vec2 p){
      float depth=textureLod(zMap,p,0.).r;
      float z=planes.x*planes.y/(planes.y-depth*(planes.y-planes.x));
      return vec3((p*2.-1.)*fov,-1.)*z;
    }
    vec3 shortest(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
    float ambient(vec2 p,float xi) {
      vec3 v=positionAt(p);
      if(v.z< -26.)return 1.;
      vec3 dx=shortest(positionAt(p+vec2(pixel.x,0.))-v,v-positionAt(p-vec2(pixel.x,0.)));
      vec3 dy=shortest(positionAt(p+vec2(0.,pixel.y))-v,v-positionAt(p-vec2(0.,pixel.y)));
      vec3 n=normalize(cross(dx,dy));
      float ao=0.;
      vec2 r=min(vec2(.09),.24/(-v.z*fov));
      float a=xi*6.28318;
      vec2 dir=vec2(cos(a),sin(a));
      for(int i=0;i<16;i++){
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        float x=(float(i)+xi+.5)/16.;
        vec3 d=positionAt(p+dir*(r*x*x+pixel*1.7))-v;
        float d2=dot(d,d);
        ao+=max(dot(n,d)*inversesqrt(.00001+d2)-.105,0.)/(1.+d2*10.);
      }
      return max(.34,1.-ao*.111);
    }
    vec3 glow(vec2 p,float mip){
      vec2 d=pixel*exp2(mip)*.95;
      return .25*(textureLod(bloomMap,p+d,mip).rgb+textureLod(bloomMap,p-d,mip).rgb
        +textureLod(bloomMap,p+vec2(d.x,-d.y),mip).rgb+textureLod(bloomMap,p+vec2(-d.x,d.y),mip).rgb);
    }
    vec3 response(vec3 x){
      x=max(vec3(0.),x);
      vec3 t=x*(2.21*x+.215)/(x*(2.21*x+1.095)+.174);
      return pow(t,vec3(.454545));
    }
    void main(){
      vec2 q=st-.5;
      float r=dot(q,q);
      vec2 p=.5+q*(.969+.063*r);
      vec2 aberration=q*r*.0022;
      vec3 c=vec3(texture2D(frame,p+aberration).r,texture2D(frame,p).g,texture2D(frame,p-aberration).b);
      c*=ambient(p,hash(gl_FragCoord.xy));
      vec3 halos=glow(p,1.)*.13+glow(p,2.)*.14+glow(p,3.)*.135+glow(p,4.)*.105+glow(p,5.)*.092;
      c+=halos*vec3(1.13,.84,.63)*.67;
      c*=texture2D(gain,vec2(.5)).r*(1.-r*.74);
      c=response(c*vec3(.97,1.017,1.065));
      float y=dot(c,vec3(.22,.69,.09));
      c=mix(vec3(y),c,1.095);
      c.r*=.88+.12*smoothstep(.105,.48,y);
      c.g+=.014*(1.-y);
      c*=.91+.14*smoothstep(.09,.42,y);
      c+=vec3(.003,.012,.023)*(1.-smoothstep(.015,.25,y));
      float grain=hash(gl_FragCoord.xy+mod(seed,113.74)*vec2(7.015,2.17))-.5;
      c+=grain*(.019+.019*smoothstep(0.,.2,y)*(1.-y));
      // Roll the display shoulder off gently before individual channels clip.
      vec3 upper=max(vec3(.0),c-.83);
      c=min(c,vec3(.83))+.161*(1.-exp(-upper*7.9));
      gl_FragColor=vec4(c,1.);
    }`)
  let flip=0,first=true
  function run(quad,dest) { renderer.setRenderTarget(dest); quad.render(renderer) }
  return {
    resize(w,h) {
      hdr.setSize(w,h)
      glow.setSize(Math.ceil(w/2),Math.ceil(h/2))
      params.pixel.value.set(1/w,1/h)
      const k=Math.tan(camera.fov*Math.PI/360)
      params.fov.value.set(k*camera.aspect,k)
    },
    draw(scene,t,dt) {
      renderer.setRenderTarget(hdr)
      renderer.render(scene,camera)
      params.seed.value=t
      params.elapsed.value=first?-1:dt
      first=false
      params.previous.value=history[flip].texture
      flip=1-flip
      params.gain.value=history[flip].texture
      run(extract,glow)
      run(meter,history[flip])
      run(lens,null)
    }
  }
}
