import * as T from 'three';
import {rules} from './rules.js';

const support=0x56f2ca,vision=0x66cfff,active=0xffcf60;
export function coverage(kind) {
  const d=rules[kind];
  if(!d)return null;
  if(kind==='orb')return {size:d.aura,label:'보호막',color:vision};
  if(d.heal&&d.aura)return {size:d.aura,label:'지원 범위',color:support};
  if(kind==='tower'||kind==='radar')return {size:d.vision,label:'관측 범위',color:vision};
  if(kind==='pylon')return {size:d.zone,label:'기지 확장',color:vision};
  if(d.building&&d.range)return {size:d.range,label:'방어 범위',color:active};
  return null;
}

// A depth-tested ground marking. Only the selected object or construction
// preview gets one. Edges remain crisp at any zoom level.
export function createCoverage(scene) {
  const geometry=new T.PlaneGeometry(2,2);
  geometry.rotateX(-Math.PI*.5);
  const uniforms={color:{value:new T.Color()},t:{value:0},size:{value:1},strength:{value:1}};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,uniforms,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=position.xz*1.05;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform vec3 color;
      uniform float t,size,strength;
      void main() {
        float d=length(coord),aa=max(.0001,fwidth(d));
        float edge=abs(d-1.);
        if(d>1.+aa*3.)discard;
        float a=atan(coord.y,coord.x)/6.2831853+.5;
        float dash=smoothstep(.08,.19,fract(a*floor(4.65*size)-t*.38));
        float border=1.-smoothstep(aa*.52,aa*1.52,edge);
        float fine=1.-smoothstep(aa*.4,aa*1.1,abs(d-.981));
        float tick=step(.91,fract(a*24.+.455))*smoothstep(.951,.96,d)*step(d,.998);
        float alpha=.027+pow(min(d,1.),12.)*.064+border*(.29+.51*dash)+fine*.18+tick*.48;
        gl_FragColor=vec4(color,mix(0.,alpha,strength));
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Facility coverage';mesh.visible=false;mesh.renderOrder=4;
  mesh.raycast=()=>{};
  scene.add(mesh);
  function update(sim,object,time) {
    const info=object&&coverage(object.kind);
    mesh.visible=!!info;
    if(!info)return;
    const operating=object.valid!==false&&!(sim.power.low&&rules[object.kind].power<0);
    const radius=object.kind==='radar'&&!operating?10:info.size;
    uniforms.color.value.setHex(operating?info.color:0xff8466);
    uniforms.strength.value=operating?1:.62;
    uniforms.t.value=time;uniforms.size.value=radius;
    mesh.position.set(object.x,.064,object.z);
    mesh.scale.setScalar(radius*1.05);
  }
  function dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}
  return {update,dispose};
}
