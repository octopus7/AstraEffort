import * as T from 'three';

// Optional high-quality pass. In an orthographic view depth differences
// already have a constant world scale, so the shader needs no position buffer.
const vertexShader=`
  varying vec2 screen;
  void main(){
    screen=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`;
const fragmentShader=`
  uniform sampler2D pixels,depth;
  uniform vec2 bufferSize;
  uniform float distanceRange,viewHeight;
  varying vec2 screen;
  float heightAt(vec2 uv) {return texture2D(depth,uv).x*distanceRange;}
  void main(){
    vec3 c=texture2D(pixels,screen).rgb;
    vec2 px=1./bufferSize;
    float z=heightAt(screen);
    float span=viewHeight*px.y;
    float l=z-heightAt(screen-vec2(px.x,0.)),r=heightAt(screen+vec2(px.x,0.))-z;
    float d=z-heightAt(screen-vec2(0.,px.y)),u=heightAt(screen+vec2(0.,px.y))-z;
    vec2 slope=vec2(abs(l)<abs(r)?l:r,abs(d)<abs(u)?d:u);
    vec3 normal=normalize(vec3(slope,span));
    float shade=0.;
    // Radius in world units keeps bevels, foliage and tyres readable at
    // both tactical and overview zooms. Sharp depth jumps are discarded.
    vec2 dir=vec2(.8660254,.5);
    float radius=clamp(.95/span,7.,42.);
    for(int i=0;i<18;i++){
      float f=(float(i)+.55)/18.;
      vec2 offset=dir*(1.2+radius*f*f);
      vec2 sampleUv=screen+px*offset;
      float dz=z-heightAt(sampleUv);
      if(any(greaterThan(abs(sampleUv-.5),vec2(.5))))dz=-dot(offset,slope);
      vec3 vectorToSample=vec3(offset*span,dz);
      float distanceToSample=length(vectorToSample);
      float attenuation=1.-smoothstep(.16,1.7,distanceToSample);
      shade+=max(0.,dot(normal,vectorToSample)/distanceToSample-.065)*attenuation;
      dir=mat2(-.7373688,.6754903,-.6754903,-.7373688)*dir;
    }
    float ao=clamp(shade*.128,0.,.51);
    c*=1.-ao*vec3(1.,.963,.862);
    // Soft shoulder and cool ambient fill keep the ivory and navy materials
    // distinct without lifting the contrast of the fog.
    vec2 v=(screen-.5)*2.;
    c*=1.-.083*smoothstep(.38,1.85,dot(v,v));
    c+=vec3(.0004,.001,.0025)*(1.-c.b);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }
`;
export class DetailLighting {
  constructor() {
    this.rt=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
    this.uniforms={pixels:{value:this.rt.texture},depth:{value:this.rt.depthTexture},bufferSize:{value:new T.Vector2(1,1)},
      distanceRange:{value:200},viewHeight:{value:28}};
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.scene=new T.Scene();
    this.pass=new T.Mesh(new T.PlaneGeometry(2,2),
      new T.ShaderMaterial({uniforms:this.uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false}));
    this.pass.frustumCulled=false;
    this.scene.add(this.pass);
  }
  draw(renderer,scene,camera) {
    const size=renderer.getDrawingBufferSize(this.uniforms.bufferSize.value);
    this.rt.setSize(size.x,size.y);
    this.uniforms.distanceRange.value=camera.far-camera.near;
    this.uniforms.viewHeight.value=camera.top-camera.bottom;
    renderer.setRenderTarget(this.rt);
    renderer.render(scene,camera);
    this.calls=renderer.info.render.calls;this.triangles=renderer.info.render.triangles;
    renderer.setRenderTarget(null);
    renderer.render(this.scene,this.camera);
  }
  dispose() {
    this.rt.dispose();this.pass.material.dispose();this.pass.geometry.dispose();this.scene.clear();
  }
}
