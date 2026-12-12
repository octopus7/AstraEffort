"use strict";

// Renderer for the self-contained, unlit, identity-transform GLBs in this folder.
const sceneMessages=typeof module==="undefined"?playText:require("./ui.js").ko;
const sceneCatalog=typeof module==="undefined"?salonCatalog:require("./catalog.js");
const sceneEyes=sceneCatalog.eyeStyles;
function readScene(buffer) {
  const data = new DataView(buffer);
  const headerLength = data.getUint32(12, true);
  if (data.getUint32(0, true) !== 0x46546c67 || data.getUint32(4, true) !== 2 ||
      data.getUint32(8, true) !== buffer.byteLength) throw Error(sceneMessages.badModel);
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, headerLength)));
  function bytes(id) {
    const v = doc.bufferViews[id];
    return new Uint8Array(buffer, 28 + headerLength + (v.byteOffset || 0), v.byteLength);
  }
  return {doc, bytes};
}

const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 shape0;
layout(location=4) in vec3 shape1;
layout(location=5) in vec3 shape2;
layout(location=6) in vec2 lidUV;
uniform vec2 spread;
uniform float fist;
uniform vec4 lids;
uniform vec4 mouth;
uniform float blush;
uniform vec2 gaze;
uniform vec2 brows;
uniform bool customBrows;
uniform highp int eyeStyle;
uniform vec4 camera;
uniform vec2 turn;
uniform vec2 shift;
uniform vec3 icon;
uniform vec3 light;
uniform vec3 ribbon;
uniform int joint;
uniform vec4 joints[8];
out vec3 tint;
out vec2 point;
// Use the same rotation field on the body, cloth, trim and their outlines.
vec3 bend(vec3 p, vec3 pivot, vec4 rotation, float weight) {
  vec4 q = normalize(mix(vec4(0.,0.,0.,1.), rotation.w<0. ? -rotation : rotation, weight));
  vec3 d = p-pivot;
  return p+2.*cross(q.xyz,cross(q.xyz,d)+q.w*d);
}
vec3 posed(vec3 p) {
  if (joint==0) return p;
  float torso = smoothstep(.78,1.05,p.y);
  if (joint==2 || joint>=5) {
    p = bend(p,vec3(0.,1.225,-.012),joints[1],smoothstep(1.025,1.23,p.y));
    torso = 1.;
  } else if (joint==3 || joint==4) {
    float side = p.x<0. ? -1. : 1.;
    int arm = p.x<0. ? 2 : 5;
    p.x *= side;
    float y = p.y;
    float shoulder = 1.-smoothstep(1.122,1.213,y);
    if (joint==3) {
      vec3 wrist = side<0. ? vec3(.198,.785,.069) : vec3(.200,.785,.033);
      p = bend(p,wrist,joints[arm+2],1.-smoothstep(.757,.808,y));
      p = bend(p,vec3(.139,.959,-.010),joints[arm+1],1.-smoothstep(.912,1.006,y));
    } else {
      shoulder *= smoothstep(.073,.18,p.x);
    }
    p = bend(p,vec3(.116,1.164,-.005),joints[arm],shoulder);
    p.x *= side;
    torso = 1.;
  }
  return bend(p,vec3(0.,.953,0.),joints[0],torso);
}
void main() {
  point = uv;
  tint = color.rgb * light;
  vec3 a = pos;
  if (joint==3) {
    a += shape0*(pos.x<0. ? spread.x : spread.y) + shape1*fist;
  } else if (joint==10) {
    if (customBrows) {
      a+=shape2;
      tint*=.72;
    } else {
      a+=shape0*(pos.x<0. ? lids.x : lids.y)+shape1*(pos.x<0. ? lids.z : lids.w);
      a.y+=brows.x+brows.y*clamp((abs(pos.x+.01)-.049)/.026,-1.,1.);
    }
  } else if (joint==5 || joint==6) {
    if (eyeStyle>=${sceneEyes.heart}) {
      gl_Position=vec4(0.,0.,2.,1.);
      return;
    }
    vec2 weights = pos.x<0. ? lids.xz : lids.yw;
    a += shape0*weights.x + shape1*weights.y;
    if (joint==5) {
      point.y += dot(lidUV,weights);
      point += vec2(pos.x<0. ? -gaze.x : gaze.x,gaze.y);
    }
  } else if (joint==7) {
    a += shape0*dot(mouth.xyz,vec3(1.)) + shape1*mouth.w;
  } else if (joint==9) {
    // Only the selected patch moves from inside the head to the skin.
    a += shape0*mouth.x + shape1*mouth.y + shape2*mouth.z;
  } else if (joint==8 && blush>0.) {
    vec2 delta = (vec2(abs(uv.x-.5),uv.y)-vec2(.110,.755))/vec2(.052,.066);
    tint *= mix(vec3(1.),vec3(1.,.51,.57),blush*exp(-dot(delta,delta)));
  }
  a = posed(a);
  vec3 p = vec3(a.x*turn.x-a.z*turn.y, a.y, a.x*turn.y+a.z*turn.x);
  float d = camera.z-p.z;
  const float near = 0.15, far = 100.0;
  gl_Position = vec4(p.x*camera.x, (p.y-camera.w)*camera.y,
                     ((far+near)*d-2.*far*near)/(far-near), d);
  gl_Position.xy += shift*d;
  if (icon.z>0.) gl_Position=vec4((pos.x-icon.x)*icon.z,(pos.y-icon.y)*icon.z,-pos.z,1.);
  if (ribbon.r>0.) tint = vec3(color.r)+max(0.,color.g-color.r)*ribbon;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 tint;
in vec2 point;
uniform sampler2D paint;
uniform highp int joint;
uniform float ink;
uniform highp int eyeStyle;
uniform float spin;
out vec4 outColor;
// Distances are measured in local eye radii. Use the projected pixel width
// to keep the edge clean in a small pose card as well as in a close-up.
float edge(float d,float aa) {
  return 1.-smoothstep(-aa,aa,d);
}
float pixel(vec2 p) {
  return max(.001,.58*max(length(dFdx(p)),length(dFdy(p))));
}
vec3 heart(vec3 base,vec2 p,float side,bool pupil) {
  float aa=pixel(p);
  vec2 q=vec2(abs(p.x)-.493,.86*p.y+.365);
  float slope=(q.x+q.y)*.707107-.507;
  float d=length(q)-.507;
  // The inner corner is the nearest edge between the two circular lobes.
  if (q.x<0. && q.y>q.x*.24) d=max(slope,-length(vec2(p.x,q.y+.1183)));
  else if (q.x>=0. && q.y>q.x) d=slope;
  p.x*=side;
  vec3 ruby=mix(vec3(.83,.085,.32),vec3(1.,.47,.64),smoothstep(-.65,.77,p.y));
  ruby+=vec3(.12,.08,.035)*(1.-smoothstep(-.9,-.05,p.y));
  float gleam=length((p-vec2(-.57,-.54))*vec2(.79,1.24))-.136;
  vec2 star=abs(p-vec2(.50,-.24));
  float sparkle=sqrt(star.x)+sqrt(star.y);
  ruby=mix(ruby,vec3(1.,.98,.91),max(edge(gleam,aa),edge(sparkle-.47,aa)));
  vec3 rim=pupil ? vec3(1.,.93,.98) : vec3(.63,.09,.26);
  vec3 c=mix(base,rim,edge(d-.06,aa));
  return mix(c,ruby,edge(d+.037,aa));
}
vec3 spiral(vec3 base,vec2 p) {
  float aa=pixel(p);
  float r=length(p);
  // The eyes wind in opposite directions. Cap both ends of the coil.
  const float tau=6.2831853, pitch=.385, turns=2.22;
  float angle=(atan(p.y,p.x+.00001)-spin)/tau;
  float turn=angle+floor(r/pitch-angle+.5);
  if (turn>turns) turn-=1.;
  float dist=abs(r-pitch*turn);
  float tip=turns*tau+spin;
  dist=min(dist,min(r,length(p-turns*pitch*vec2(cos(tip),sin(tip)))));
  vec3 paper=mix(vec3(.93,.88,.97),vec3(1.),smoothstep(-1.,.4,p.y));
  vec3 c=mix(base,paper,edge(r-1.,aa));
  return mix(c,vec3(.235,.15,.245),edge(dist-.087,aa));
}
vec3 cartoonEyes(vec3 base) {
  // Reverse the head UV mapping from portrait.py. Only the front of the
  // face is painted, leaving the ears, hair and eyebrows in front of it.
  float y=point.y*513.5-326.;
  float x=sin((point.x-.5)*6.2831853)*(178.-.22*y-.0013*y*y);
  vec2 p=vec2(abs(x)-92.,y+1.)/vec2(42.,39.);
  if (abs(point.x-.5)>.23 || abs(y)>85.) return base;
  if (eyeStyle==${sceneEyes.heart}) return heart(base,p,sign(x),false);
  if (eyeStyle==${sceneEyes.spiral}) return spiral(base,p);
  float aa=pixel(p);
  // Mirror one tapered brushstroke to draw both halves of each squeezed eye.
  vec2 a=vec2(p.x+.78,abs(p.y));
  vec2 b=vec2(1.68,.63);
  float t=clamp(dot(a,b)/dot(b,b),0.,1.);
  float d=length(a-b*t)-mix(.16,.083,t*t);
  return mix(base,vec3(.235,.13,.165),edge(d,aa));
}
void main() {
  vec4 texel = texture(paint,point);
  // Thin, closed mouth strokes need extra coverage in small pose cards.
  if (joint==9) texel.a=min(1.,texel.a*ink);
  vec3 c = texel.rgb*tint;
  vec3 srgb = mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
  if (joint==5 && eyeStyle==${sceneEyes.pupil}) {
    // The eye paint spans x=44..151, y=-44..44, with the iris at (88.8,-.7).
    vec2 p=(point*vec2(107.,88.)-vec2(44.8,43.3))/vec2(18.3,19.);
    srgb=heart(srgb,p,sign(dFdx(point.x)),true);
  }
  if (joint==8 && eyeStyle>=${sceneEyes.heart}) srgb=cartoonEyes(srgb);
  outColor = vec4(srgb,joint==9 ? texel.a : 1.);
}`;

function renderer(canvas) {
  const gl = canvas.getContext("webgl2", {antialias:true, alpha:true});
  if (!gl) throw Error(sceneMessages.webgl);
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.vertexAttrib4f(1,1,1,1,1);
  for (let slot=3;slot<=6;slot++) gl.vertexAttrib3f(slot,0,0,0);
  const camera = gl.getUniformLocation(program,"camera");
  const rotation = gl.getUniformLocation(program,"turn");
  const shift = gl.getUniformLocation(program,"shift");
  const icon = gl.getUniformLocation(program,"icon");
  const illumination = gl.getUniformLocation(program,"light");
  const satin = gl.getUniformLocation(program,"ribbon");
  const joint = gl.getUniformLocation(program,"joint");
  const joints = gl.getUniformLocation(program,"joints[0]");
  const spread = gl.getUniformLocation(program,"spread");
  const fist = gl.getUniformLocation(program,"fist");
  const ink = gl.getUniformLocation(program,"ink");
  const lids = gl.getUniformLocation(program,"lids");
  const mouth = gl.getUniformLocation(program,"mouth");
  const blush = gl.getUniformLocation(program,"blush");
  const gaze = gl.getUniformLocation(program,"gaze");
  const brows = gl.getUniformLocation(program,"brows");
  const customBrows = gl.getUniformLocation(program,"customBrows");
  const eyeStyle = gl.getUniformLocation(program,"eyeStyle");
  const spin = gl.getUniformLocation(program,"spin");
  gl.uniform3f(illumination,1,1,1);
  const white = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,white);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));

  async function upload(buffer) {
    const {doc,bytes} = readScene(buffer);
    const images = await Promise.all((doc.images || []).map(async image => {
      const bitmap = await createImageBitmap(new Blob([bytes(image.bufferView)],{type:image.mimeType}));
      const map = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,map);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
      bitmap.close();
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return map;
    }));
    function bind(target,id) {
      const a = doc.accessors[id];
      const buffer=gl.createBuffer();
      gl.bindBuffer(target,buffer);
      gl.bufferData(target,bytes(a.bufferView),gl.STATIC_DRAW);
      return {...a,buffer};
    }
    return doc.meshes.flatMap(mesh => mesh.primitives.map(part => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const attr=part.attributes;
      const jointId=poseRig.joint(mesh.name);
      const targets=part.targets||[];
      // Brows share their rest, blink and joy geometry. Bind only the selected
      // manual morph to slot 5, regardless of how many choices are in the GLB.
      const browTargets=jointId===10?targets.slice(2).map(t=>bind(gl.ARRAY_BUFFER,t.POSITION)):null;
      [attr.POSITION,attr.COLOR_0,attr.TEXCOORD_0,targets[0]?.POSITION,targets[1]?.POSITION,
       browTargets?undefined:targets[2]?.POSITION,attr.TEXCOORD_1].forEach((id,slot) => {
        if (id === undefined) return;
        const a = bind(gl.ARRAY_BUFFER,id);
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot,[3,4,2,3,3,3,2][slot],a.componentType,!!a.normalized,0,a.byteOffset || 0);
      });
      const indices = bind(gl.ELEMENT_ARRAY_BUFFER,part.indices);
      const map = doc.materials[part.material].pbrMetallicRoughness.baseColorTexture;
      const {min,max} = doc.accessors[part.attributes.POSITION];
      return {name:mesh.name,jointId,browTargets,min,max,vao,indices,texture:map ? images[doc.textures[map.index].source] : white};
    }));
  }

  function paint(parts,ribbon,pose,browStyle=0) {
    for (const {name,jointId,vao,indices,texture,browTargets} of parts) {
      if (jointId===9 && pose?.decal!==name) continue;
      if (pose) gl.uniform1i(joint,jointId);
      if (jointId===9) {gl.enable(gl.BLEND);gl.depthMask(false);}
      const recolor=ribbon && name.startsWith("10 ");
      if (recolor) gl.uniform3fv(satin,ribbon);
      gl.bindVertexArray(vao);
      if (browTargets && browStyle) {
        const morph=browTargets[browStyle-1];
        gl.bindBuffer(gl.ARRAY_BUFFER,morph.buffer);
        gl.enableVertexAttribArray(5);
        gl.vertexAttribPointer(5,3,morph.componentType,false,0,morph.byteOffset||0);
      }
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.drawElements(gl.TRIANGLES,indices.count,indices.componentType,indices.byteOffset || 0);
      if (jointId===9) {gl.depthMask(true);gl.disable(gl.BLEND);}
      if (recolor) gl.uniform3f(satin,0,0,0);
    }
  }

  // Render the front of the actual garment once. Icons live only in memory.
  function thumbnail(dress) {
    const parts=dress.filter(p=>!p.name.includes("| Footwear") && !p.name.includes("| Accessory"));
    const target = document.createElement("canvas");
    target.width = target.height = canvas.width = canvas.height = 384;
    const range = [0,1].map(i => [
      Math.min(...parts.map(p=>p.min[i])), Math.max(...parts.map(p=>p.max[i]))]);
    const [x,y]=range;
    gl.viewport(0,0,384,384);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(icon,(x[0]+x[1])/2,(y[0]+y[1])/2,1.9/Math.max(x[1]-x[0],y[1]-y[0]));
    paint(parts);
    target.getContext("2d").drawImage(canvas,0,0);
    gl.uniform3f(icon,0,0,0);
    return target;
  }

  // Render only the currently worn outfit. No separate pose assets to load.
  function portraits(actor,dress,ribbon,first,count,eyes,mouthStyle,browStyle) {
    canvas.width=canvas.height=232;
    return poseRig.poses.slice(first,first+count).map((pose,slot)=>{
      const i=first+slot;
      const card=document.createElement("canvas");
      card.width=card.height=canvas.width;
      const layout={cx:.5,cy:.5,f:i===4?1.32:i===11?1.68:1.76,distance:1.72,height:i===11?1.21:1.15};
      draw({background:[],light:[1,1,1],actor,dress,ribbon,angle:0,zoom:1,layout,eyes,browStyle,
            pose:poseRig.withMouth(pose,mouthStyle)});
      card.getContext("2d").drawImage(canvas,0,0);
      return card;
    });
  }

  // Render each picker once against neutral features, without hair across the brows.
  function faceCards(actor,tab) {
    const isBrow=tab==="brows";
    const joints=isBrow?[5,6,8,10]:[7,8,9];
    const face=actor.filter(p=>joints.includes(p.jointId));
    const layout=isBrow?{cx:.5,cy:.5,f:19.2,distance:1.72,height:1.347}:
                        {cx:.547,cy:.5,f:52,distance:1.72,height:1.2715};
    canvas.width=216;
    canvas.height=isBrow?112:92;
    const neutral=poseRig.poses[0];
    const level={...neutral,joints:neutral.joints.slice()};
    // Undo the head tilt baked in figure.py for side-by-side comparisons.
    level.joints.set([0,0,Math.sin(-.04),Math.cos(-.04)],4);
    const styles=isBrow?sceneCatalog.browStyles:poseRig.mouths;
    return styles.map((_,i)=>{
      if (!i) return null;
      const card=document.createElement("canvas");
      card.width=canvas.width;
      card.height=canvas.height;
      draw({background:[],light:[1,1,1],actor:face,dress:[],angle:0,zoom:1,layout,
            pose:isBrow?level:poseRig.withMouth(neutral,i),browStyle:isBrow?i:0});
      card.getContext("2d").drawImage(canvas,0,0);
      return card;
    });
  }

  function draw({background,light,actor,dress,ribbon,angle,full,zoom,layout,pose,offset,wide,
                 blink=0,eyes=sceneEyes.natural,phase=0,browStyle=0}) {
    const w=canvas.width, h=canvas.height;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const {focal,distance,height,left,top} = projection(w,h,full,zoom,layout,wide);
    gl.uniform2f(rotation,1,0);
    gl.uniform2f(shift,offset?.x||0,offset?.y||0);
    gl.uniform4f(camera,2*focal/w,2*focal/h,distance,height);
    gl.uniform3fv(illumination,light);
    if (background[0]) paint(background[0]);
    if (background[1]) paint(background[1]);
    gl.uniform3f(illumination,1,1,1);
    if (background[2]) paint(background[2]);
    gl.uniform2f(rotation,Math.cos(angle),Math.sin(angle));
    if (layout) {
      // The fitting view has a separate camera. Room depths do not apply to it.
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(camera,2*layout.f*h/w,2*layout.f,layout.distance,layout.height);
      gl.uniform2f(shift,left,top);
    }
    if (actor) {
      gl.uniform1i(eyeStyle,eyes);
      gl.uniform1i(customBrows,browStyle?1:0);
      if (eyes===sceneEyes.spiral) gl.uniform1f(spin,phase);
      if (pose) {
        gl.uniform4fv(joints,pose.joints);
        gl.uniform4fv(lids,poseRig.eyelids(pose,blink,eyes===sceneEyes.pupil));
        gl.uniform4fv(mouth,pose.mouth);
        gl.uniform1f(ink,pose.ink);
        gl.uniform1f(blush,pose.blush);
        gl.uniform2fv(gaze,pose.gaze);
        gl.uniform2fv(brows,pose.brows);
        // The padded mittens enclose the curled hand.
        if (!dress.some(p=>p.name.endsWith("| Accessory mittens"))) {
          gl.uniform2fv(spread,pose.spread);
          gl.uniform1f(fist,pose.fist);
        }
      }
      paint(actor,ribbon,pose,browStyle);
      paint(dress,null,pose);
      gl.uniform1i(joint,0);
      gl.uniform2f(spread,0,0);
      gl.uniform1f(fist,0);
    }
  }
  return {upload,draw,thumbnail,portraits,faceCards};
}

function projection(w,h,full,zoom,layout,wide=false) {
  // On a narrow main view the open arms need more width. Center the
  // resulting full figure lower, without changing the room behind the menus.
  const open=wide && !layout;
  const frame=open?(full?450:780):430;
  const portrait=open && w/h<.73;
  return {focal:Math.min(h/765,w/frame)*(full ? 823 : 1050)*zoom,
          distance:full ? 2.6 : 1.72, height:full||portrait ? .86 : 1.055,
          left:layout ? 2*layout.cx-1 : 0,top:layout ? 1-2*layout.cy : 0};
}

function separateClothes(parts) {
  const base=[], aqua=[];
  for (const p of parts) (/^(17|18|19) /.test(p.name) ? aqua : base).push(p);
  if (!base.length || !aqua.length) throw Error(sceneMessages.missingDress);
  const winterBase=base.filter(p=>!/^(15|16) /.test(p.name));
  return {base,winterBase,aqua};
}

if (typeof module !== "undefined") module.exports = {readScene,separateClothes,projection,vertex,fragment};
