"use strict";

// Renderer for the self-contained, unlit, identity-transform GLBs in this folder.
function readScene(buffer) {
  const data = new DataView(buffer);
  const headerLength = data.getUint32(12, true);
  if (data.getUint32(0, true) !== 0x46546c67 || data.getUint32(4, true) !== 2 ||
      data.getUint32(8, true) !== buffer.byteLength) throw Error("GLB 형식이 올바르지 않습니다.");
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
uniform vec4 camera;
uniform vec2 turn;
uniform vec2 shift;
uniform vec3 icon;
uniform vec3 light;
uniform vec3 ribbon;
out vec3 tint;
out vec2 point;
void main() {
  vec3 p = vec3(pos.x*turn.x-pos.z*turn.y, pos.y, pos.x*turn.y+pos.z*turn.x);
  float d = camera.z-p.z;
  const float near = 0.15, far = 100.0;
  gl_Position = vec4(p.x*camera.x, (p.y-camera.w)*camera.y,
                     ((far+near)*d-2.*far*near)/(far-near), d);
  gl_Position.xy += shift*d;
  if (icon.z>0.) gl_Position=vec4((pos.x-icon.x)*icon.z,(pos.y-icon.y)*icon.z,-pos.z,1.);
  point = uv;
  tint = color.rgb * light;
  if (ribbon.r>0.) tint = vec3(color.r)+max(0.,color.g-color.r)*ribbon;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 tint;
in vec2 point;
uniform sampler2D paint;
out vec4 outColor;
void main() {
  vec3 c = texture(paint,point).rgb*tint;
  vec3 srgb = mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
  outColor = vec4(srgb,1.);
}`;

function renderer(canvas) {
  const gl = canvas.getContext("webgl2", {antialias:true, alpha:true});
  if (!gl) throw Error("WebGL 2를 지원하는 환경이 필요합니다.");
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
  gl.vertexAttrib4f(1,1,1,1,1);
  const camera = gl.getUniformLocation(program,"camera");
  const rotation = gl.getUniformLocation(program,"turn");
  const shift = gl.getUniformLocation(program,"shift");
  const icon = gl.getUniformLocation(program,"icon");
  const illumination = gl.getUniformLocation(program,"light");
  const satin = gl.getUniformLocation(program,"ribbon");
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
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,bytes(a.bufferView),gl.STATIC_DRAW);
      return a;
    }
    return doc.meshes.flatMap(mesh => mesh.primitives.map(part => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      ["POSITION","COLOR_0","TEXCOORD_0"].forEach((key,slot) => {
        const id = part.attributes[key];
        if (id === undefined) return;
        const a = bind(gl.ARRAY_BUFFER,id);
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot,[3,4,2][slot],a.componentType,!!a.normalized,0,a.byteOffset || 0);
      });
      const indices = bind(gl.ELEMENT_ARRAY_BUFFER,part.indices);
      const map = doc.materials[part.material].pbrMetallicRoughness.baseColorTexture;
      const {min,max} = doc.accessors[part.attributes.POSITION];
      return {name:mesh.name,min,max,vao,indices,texture:map ? images[doc.textures[map.index].source] : white};
    }));
  }

  function paint(parts,ribbon) {
    for (const {name,vao,indices,texture} of parts) {
      const recolor=ribbon && name.startsWith("10 ");
      if (recolor) gl.uniform3fv(satin,ribbon);
      gl.bindVertexArray(vao);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.drawElements(gl.TRIANGLES,indices.count,indices.componentType,indices.byteOffset || 0);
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

  function draw({background,light,actor,dress,ribbon,angle,full,zoom,layout}) {
    const w=canvas.width, h=canvas.height;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const {focal,distance,height,left,top} = projection(w,h,full,zoom,layout);
    gl.uniform2f(rotation,1,0);
    gl.uniform2f(shift,0,0);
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
      gl.uniform4f(camera,2*layout.f*h/w,2*layout.f,2.55,.745);
      gl.uniform2f(shift,left,top);
    }
    if (actor) {
      paint(actor,ribbon);
      paint(dress);
    }
  }
  return {upload,draw,thumbnail};
}

function projection(w,h,full,zoom,layout) {
  return {focal:Math.min(h/765,w/430)*(full ? 823 : 1050)*zoom,
          distance:full ? 2.6 : 1.72, height:full ? .86 : 1.055,
          left:layout ? 2*layout.cx-1 : 0,top:layout ? 1-2*layout.cy : 0};
}

function separateClothes(parts) {
  const base=[], aqua=[];
  for (const p of parts) (/^(17|18|19) /.test(p.name) ? aqua : base).push(p);
  if (!base.length || !aqua.length) throw Error("전신 모델에서 기본 의상을 찾지 못했습니다.");
  const winterBase=base.filter(p=>!/^(15|16) /.test(p.name));
  return {base,winterBase,aqua};
}

if (typeof module !== "undefined") module.exports = {readScene,separateClothes,projection,vertex,fragment};
