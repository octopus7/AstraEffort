import * as T from 'three';

const radians = T.MathUtils.degToRad;
export const angles = (id) => {
  const character=['scout','engineer','medic','shield','mech','tower','jetpack'];
  const planes=['jet','vtol','drone','helipad','dropship'];
  const azimuth={hq:25, power:24, refinery:22,lab:32, radar:21, tank:29, medic:29, rig:34, apc:34, heavy:35, gate:22,orb:5,jetpack:23};
  return [radians(azimuth[id]??29),radians(character.includes(id)?18:planes.includes(id)?32:25)];
};
const vector = (a,e) => new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));

// Measure the actual projected silhouette, rather than eight corners of a bounding box.
export function measure(model,id) {
  const [az,el] = angles(id);
  const xAxis = new T.Vector3(Math.cos(az),0,-Math.sin(az));
  const yAxis = vector(az,el).cross(xAxis);
  const v=new T.Vector3(), screen=new T.Box2(), world=new T.Box3();
  let triangles=0;
  function sample(t,motion,first) {
    model.update(t,1,motion);
    model.root.updateMatrixWorld(true);
    model.root.traverseVisible(o=>{
      if(!o.isMesh) return;
      const p=o.geometry.attributes.position;
      if(first) triangles+=(o.geometry.index||p).count/3;
      for(let j=0;j<p.count;j++) {
        v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
        if(first) world.expandByPoint(v);
        const x=v.dot(xAxis), y=v.dot(yAxis);
        screen.min.x=Math.min(x,screen.min.x);screen.max.x=Math.max(x,screen.max.x);
        screen.min.y=Math.min(y,screen.min.y);screen.max.y=Math.max(y,screen.max.y);
      }
    });
  }
  sample(0,0,true);
  for(const t of (id==='rig'?[0,1,2,2.6,3,3.5,4,4.5,5]:[.08,1.6,3.2,4.8])) sample(t,1,false);
  const size=screen.getSize(new T.Vector2());
  const center=screen.getCenter(new T.Vector2());
  const target=xAxis.multiplyScalar(center.x).add(new T.Vector3(0,center.y/Math.cos(el),0));
  model.update(0,1,1);
  return {target,az,el,w:size.x,h:size.y,extent:world.getSize(new T.Vector3()),triangles};
}

// Soft ellipse augments the real shadow directly underneath a vehicle or a foundation.
function makeContact() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  const gradient=c.createRadialGradient(64,64,0,64,64,64);
  for(const [n,a] of [[0,1],[.46,.8],[.73,.32],[1,0]]) gradient.addColorStop(n,'rgba(26,22,40,'+a+')');
  c.fillStyle=gradient; c.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
}
const plane=new T.PlaneGeometry(1,1);
let contactMap;
export function contactShadow(w,d) {
  contactMap ??= makeContact();
  const obj = new T.Mesh(plane,new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.4}));
  obj.rotation.x=-Math.PI/2;
  obj.position.y=.009;
  obj.scale.set(w*1.53,d*1.53,1);
  return obj;
}

// Orthographic depth in view space is linear. Estimate local occlusion along
// the surface normal and reject distant silhouettes and grazing depth jumps.
const vertexShader=`
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const fragmentShader=`
  uniform sampler2D frame,depthMap;
  uniform vec2 screen;
  uniform float viewHeight,range,amount;
  varying vec2 vUv;
  float depthAt(vec2 uv){return texture2D(depthMap,uv).r * range;}
  void main(){
    vec4 base=texture2D(frame,vUv);
    vec2 px=1./screen;
    float z=depthAt(vUv), pix=viewHeight*px.y;
    float left=z-depthAt(vUv-vec2(px.x,0.)), right=depthAt(vUv+vec2(px.x,0.))-z;
    float down=z-depthAt(vUv-vec2(0.,px.y)), up=depthAt(vUv+vec2(0.,px.y))-z;
    vec2 grad=vec2(abs(left)<abs(right)?left:right,abs(down)<abs(up)?down:up);
    vec3 normal=normalize(vec3(grad,pix));
    float ao=0.;
    if(z<range*.99 && amount>0.){
      vec2 dir=vec2(.7071,.7071);
      float radius=clamp(screen.y*.039,7.,64.);
      for(int i=0;i<20;i++){
        float t=(float(i)+.55)/20.;
        float r=1.1+radius*t*t;
        vec2 offset=dir*r;
        vec2 sampleUV=vUv+px*offset;
        float dz=z-depthAt(sampleUV);
        if(any(greaterThan(abs(sampleUV-.5),vec2(.4999))))dz=-dot(grad,offset);
        vec3 d=vec3(offset*pix,dz);
        float nd=max(0.,dot(normal,normalize(d))-.08);
        ao+=nd*(1.-smoothstep(.01,.075,length(d)/viewHeight));
        dir=mat2(-.7373688,.6754903,-.6754903,-.7373688)*dir;
      }
    }
    base.rgb*=1.-min(.68,ao*(amount/20.));
    gl_FragColor=base;
    #include <colorspace_fragment>
  }
`;
export class Studio {
  constructor(canvas,options={}) {
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!options.capture,powerPreference:'high-performance'});
    this.renderer=renderer;
    this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,160);
    this.scene=new T.Scene();
    this.target=new T.Vector3();
    this.subject=new T.Group();
    const hemi=new T.HemisphereLight(0xfff9f5,0xe1ceca,1.47);
    const key=new T.DirectionalLight(0xfff2e8,1.86);
    const rim=new T.DirectionalLight(0xe7efff,.82);
    const fill=new T.DirectionalLight(0xe3ebff,.45);
    key.position.set(-8,15,7);
    rim.position.set(2,7,-10);
    fill.position.set(10,3,6);
    this.scene.add(this.subject,hemi,key,key.target,rim,fill);
    this.key=key;
    key.castShadow=true;
    this.shadowRes=options.capture?1024:2048;
    key.shadow.mapSize.setScalar(this.shadowRes);
    key.shadow.bias=-.00029;
    key.shadow.radius=4.5;
    key.shadow.intensity=.82;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    const floor = new T.Mesh(new T.PlaneGeometry(440,440),
      new T.MeshStandardMaterial({color:0xc6ceda,roughness:1}));
    floor.rotation.x=-Math.PI/2;
    floor.position.y=-.008;
    floor.receiveShadow=true;
    this.scene.add(floor);
    this.floor=floor;
    this.scene.background=new T.Color(0xeeeeef);
    // World grid with stable screen-space line widths.
    this.grid=new T.Mesh(new T.PlaneGeometry(440,440), new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{cell:{value:1},opacity:{value:.065}},
      vertexShader:`varying vec2 p;
        void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform float cell,opacity;
        void main(){vec2 q=p/cell;
          vec2 a=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.0001));
          float line=1.-smoothstep(.2,1.,min(a.x,a.y));
          float point=1.-smoothstep(.6,2.,length(a));
          gl_FragColor=vec4(.07,.10,.17,opacity*(line+point*1.7));}`
    }));
    this.grid.rotation.x=-Math.PI/2;
    this.grid.position.y=-.003;
    this.grid.renderOrder=-2;
    this.scene.add(this.grid);
    const rt=new T.WebGLRenderTarget(32,32,{samples:4,depthTexture:new T.DepthTexture(32,32,T.UnsignedIntType)});
    this.rt=rt;
    this.post=new T.Scene();
    this.ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.u={frame:{value:rt.texture},depthMap:{value:rt.depthTexture},
      screen:{value:new T.Vector2(32,32)},viewHeight:{value:8},range:{value:159.9},amount:{value:2.4}};
    const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,vertexShader,fragmentShader,depthTest:false,depthWrite:false}));
    pass.frustumCulled=false;
    this.post.add(pass);
    this.az=.46;this.el=.45;this.height=9;this.zoom=1;
    this.capture=!!options.capture;
  }
  size(w,h,ratio=1) {
    this.aspect=w/h;
    const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
    this.u.screen.value.set(width,height);
    this.rt.setSize(width,height);
    this.renderer.setSize(width,height,false);
  }
  lights(radius,center=new T.Vector3()) {
    const light=this.key,sc=light.shadow.camera;
    light.target.position.copy(center);
    light.position.copy(center).addScaledVector(new T.Vector3(-8,15,7),radius*.155);
    Object.assign(sc,{left:-radius,right:radius,top:radius,bottom:-radius,near:.05,far:radius*6});
    sc.updateProjectionMatrix();
    light.shadow.normalBias=radius*.0019;
    this.grid.material.uniforms.cell.value=radius<2.2?.25:radius<4?.5:1;
  }
  draw() {
    const cam=this.camera, h=this.height/this.zoom, w=h*this.aspect;
    const dx=w*(this.offsetX||0), dy=h*(this.offsetY||0);
    Object.assign(cam,{left:-w/2+dx,right:w/2+dx,top:h/2+dy,bottom:-h/2+dy});
    cam.position.copy(this.target).addScaledVector(vector(this.az,this.el),74);
    cam.lookAt(this.target);
    cam.updateProjectionMatrix();
    const r=this.renderer;
    this.u.viewHeight.value=h;
    if(this.direct) {
      r.setRenderTarget(null); r.render(this.scene,cam); return;
    }
    r.setRenderTarget(this.rt);
    r.render(this.scene,cam);
    r.setRenderTarget(null);
    r.render(this.post,this.ortho);
  }
}
