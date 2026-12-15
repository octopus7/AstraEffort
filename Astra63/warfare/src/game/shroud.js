import * as T from 'three';

const HEIGHT = 8;
const APRON = 16;
const REVEAL = .12;
const RECEDE = .24;

// The low nine bits hold "ever scouted", the next nine hold "visible now".
// A separable 1 4 6 4 1 kernel has total weight 256, so the fields never
// carry into one another. Two passes smooth both contours without extra taps
// on the full-resolution framebuffer.
const COVER = [0, 1, 513];

function filterGrid(fog, rows, rgba, width, height, fade, snap) {
  for (let z=0; z<height; z++) {
    const first=z*width, end=first+width-1;
    let a=COVER[fog[first]], b=a, c=a, d=COVER[fog[Math.min(first+1,end)]];
    for (let i=first; i<=end; i++) {
      const e=COVER[fog[Math.min(i+2,end)]];
      rows[i]=a+4*b+6*c+4*d+e;
      a=b; b=c; c=d; d=e;
    }
  }
  for (let z=0; z<height; z++) {
    const a=Math.max(z-2,0)*width, b=Math.max(z-1,0)*width, c=z*width;
    const d=Math.min(z+1,height-1)*width, e=Math.min(z+2,height-1)*width;
    for (let x=0; x<width; x++) {
      const packed=rows[a+x]+4*rows[b+x]+6*rows[c+x]+4*rows[d+x]+rows[e+x];
      const explored=((packed & 511)*255+128)>>8;
      const visible=((packed >> 9)*255+128)>>8;
      const i=(c+x)*4;
      // Freeze the last interpolated value before replacing a target. A
      // continuously moving scout can change the mask at every sim tick.
      if (snap) {
        rgba[i]=explored;
        rgba[i+1]=visible;
      } else {
        for (let k=i; k<=i+1; k++) {
          const delta=rgba[k+2]-rgba[k];
          rgba[k]=Math.round(rgba[k]+delta*(delta>0 ? fade.x : fade.y));
        }
      }
      rgba[i+2]=explored;
      rgba[i+3]=visible;
    }
  }
}

function dataTexture(name, data, w, h, format) {
  const tex=new T.DataTexture(data,w,h,format,T.UnsignedByteType);
  tex.name=name;
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.generateMipmaps=false;
  tex.flipY=false;
  tex.needsUpdate=true;
  return tex;
}

function makeClouds(seed) {
  const data=new Uint8Array(32*32*2);
  let state=(seed ?? 77)>>>0;
  for (let i=0; i<data.length; i++) {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    data[i]=state>>>24;
  }
  const clouds=dataTexture('Shroud drift',data,32,32,T.RGFormat);
  clouds.wrapS=clouds.wrapT=T.RepeatWrapping;
  return clouds;
}

const vertexShader=/* glsl */`
  uniform vec2 extent;
  varying vec2 ground;
  void main() {
    // Local -Z corresponds to the north edge of row zero.
    ground=position.xz+extent*0.5;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
    gl_Position.z=0.0;
  }
`;

const fragmentShader=/* glsl */`
  varying vec2 ground;
  uniform vec2 extent;
  uniform sampler2D visibilityMap;
  uniform sampler2D driftMap;
  uniform float drift;
  uniform vec2 fade;
  uniform vec3 night;
  uniform vec3 dusk;

  void main() {
    // Slow, world-anchored wisps. Perturbation stays below a quarter tile
    // per axis, so a receding edge still tracks the simulation closely.
    vec2 air=texture2D(driftMap,ground*vec2(0.004,0.006)+vec2(drift,-drift)).rg-0.5;
    vec2 detail=texture2D(driftMap,mat2(0.8,-0.6,0.6,0.8)*ground*0.014
      +vec2(-2.0,3.0)*drift).rg-0.5;
    vec2 warp=air*0.34+detail*0.10;
    vec4 masks=texture2D(visibilityMap,(ground+warp)/extent);
    vec2 delta=masks.ba-masks.rg;
    vec2 state=masks.rg+delta*mix(fade.yy,fade.xx,step(vec2(0.0),delta));
    vec2 covered=1.0-smoothstep(vec2(0.055),vec2(0.915),state);
    float shade=dot(covered,vec2(0.376,0.328));
    if (shade<0.001) discard;

    // Ease the coast into open water instead of showing a hard rectangle.
    float mist=dot(air,vec2(0.63,0.21))+detail.y*0.16;
    vec2 sea=max(max(-ground,ground-extent),vec2(0.0));
    float coast=1.0-smoothstep(1.25,14.0,length(sea)+mist*2.4);
    float fringe=4.0*covered.y*(1.0-covered.y);
    vec3 tint=mix(dusk,night,covered.x)*(1.0+mist*0.22);
    tint+=vec3(0.007,0.019,0.031)*fringe;
    gl_FragColor=vec4(tint,shade*(1.0+mist*0.074)*coast);
    #include <colorspace_fragment>
  }
`;

function easeOut(t) {
  const left=Math.max(0,1-t);
  return 1-left*left;
}

export function createShroud(scene,map) {
  const {w,h}=map;
  const count=w*h;
  const previous=new Uint8Array(count);
  const rows=new Uint16Array(count);
  const pixels=new Uint8Array(4*count);
  const texture=dataTexture('Shroud visibility',pixels,w,h,T.RGBAFormat);
  const clouds=makeClouds(map.seed);
  const fade=new T.Vector2(1,1);
  const uniforms={
    extent:{value:new T.Vector2(w,h)},
    visibilityMap:{value:texture},
    driftMap:{value:clouds},
    drift:{value:0},
    fade:{value:fade},
    night:{value:new T.Color(0x0d2048)},
    dusk:{value:new T.Color(0x1d385d)}
  };
  const geometry=new T.PlaneGeometry(w+2*APRON,h+2*APRON).rotateX(-Math.PI/2);
  const material=new T.ShaderMaterial({
    name:'Tactical shroud', vertexShader, fragmentShader, uniforms,
    transparent:true, depthWrite:false, depthTest:false, toneMapped:false
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Shroud';
  mesh.visible=false;
  mesh.renderOrder=8;
  mesh.frustumCulled=false;
  mesh.raycast=()=>{};
  scene.add(mesh);

  const direction=new T.Vector3();
  // Lift the sheet over foliage and roofs along camera rays. Ground samples
  // stay attached to the same pixels when rotating, panning or zooming.
  function align(camera) {
    let dx=0, dz=0, y=0, scale=1;
    if (camera?.isPerspectiveCamera) {
      camera.getWorldPosition(direction);
      y=Math.max(0,Math.min(HEIGHT,direction.y*.5));
      const amount=y/Math.max(direction.y,.001);
      scale=1-amount;
      dx=(direction.x-w*.5)*amount;
      dz=(direction.z-h*.5)*amount;
    } else if (camera?.getWorldDirection) {
      camera.getWorldDirection(direction);
      if (direction.y<-.001) {
        y=HEIGHT;
        dx=direction.x*y/direction.y;
        dz=direction.z*y/direction.y;
      }
    }
    mesh.position.set(w*.5+dx,y,h*.5+dz);
    mesh.scale.set(scale,1,scale);
  }

  let elapsed=0, ready=false, disposed=false, lastTime=0, allClear=false;
  function update(sim,seconds,dt,camera) {
    if (disposed) return;
    const fog=sim?.fog;
    if (!fog || fog.length!==count) {
      mesh.visible=false;
      ready=false;
      return;
    }
    const time=Number.isFinite(seconds) ? seconds : (sim.time ?? lastTime);
    const delta=Math.max(0,Number.isFinite(dt) ? dt : time-lastTime);
    const snap=!ready || time<lastTime;
    let changed=snap;
    for (let i=0; !changed && i<count; i++) changed=previous[i]!==fog[i];
    if (changed) {
      previous.set(fog);
      filterGrid(previous,rows,pixels,w,h,fade,snap);
      texture.needsUpdate=true;
      elapsed=snap ? RECEDE : 0;
      ready=true;
      allClear=!previous.includes(0) && !previous.includes(1);
    }
    lastTime=time;
    elapsed=Math.min(RECEDE,elapsed+delta);
    fade.set(easeOut(elapsed/REVEAL),easeOut(elapsed/RECEDE));
    uniforms.drift.value=(time%1536)/1536;
    mesh.visible=!allClear || elapsed<REVEAL;
    if (mesh.visible) align(camera);
  }

  function dispose() {
    if (disposed) return;
    disposed=true;
    mesh.removeFromParent();
    geometry.dispose();
    material.dispose();
    texture.dispose();
    clouds.dispose();
  }
  return {update,dispose};
}
