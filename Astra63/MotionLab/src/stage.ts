import * as THREE from 'three'
import type { Rig } from './rig'

// A single transparent draw for the whole dial, including its moving shadows.
// Stage instances share the geometry and compiled shader, never the pose data.
const floorGeometry = new THREE.CircleGeometry(2.9, 48).rotateX(-Math.PI / 2)
const wideFloor = new THREE.CircleGeometry(6,64).rotateX(-Math.PI/2)
const sampleCount = 16
interface Spot {node:THREE.Object3D;offset:THREE.Vector3;radius:number;strength:number}
const stages = new WeakMap<THREE.Group, {
  samples: THREE.Vector4[][], material: THREE.ShaderMaterial, spots: Spot[], contacts:THREE.Vector4[]
}>()
const sides = ['L', 'R'] as const

const vertexShader = /* glsl */ `
  varying vec2 floorPosition;
  void main() {
    floorPosition = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  varying vec2 floorPosition;
  uniform vec3 innerStone, outerStone, gold, silver;
  uniform bool modern, wasteland;
  uniform vec2 fade;
  uniform vec4 shadow[SHADOW_COUNT];

  // Filter in the direction across each mark. At the grazing camera angle
  // radial and tangential pixel footprints can differ by a factor of four.
  float stroke(float offset, float halfWidth, float pixel) {
    float w = max(halfWidth, 0.40 * pixel);
    float mask = 1.0 - smoothstep(w - 0.62*pixel, w + 0.62*pixel, abs(offset));
    return mask * min(1.0, 0.30 + 0.82 * halfWidth / pixel);
  }

  void main() {
    vec2 p = floorPosition;
    float r = length(p);
    vec2 n = p / max(0.0001, r);
    vec2 tangent = vec2(-n.y, n.x);
    vec2 dx = dFdx(p), dy = dFdy(p);
    float dr = max(0.0001, length(vec2(dot(dx,n), dot(dy,n))));
    float dt = max(0.0001, length(vec2(dot(dx,tangent), dot(dy,tangent))));

    vec3 color = mix(innerStone, outerStone, smoothstep(0.15, 1.95, r));
    if (wasteland) {
      // Broken amber lane markings on the concrete pad.
      float lane = abs(p.x) - .73;
      float worn = smoothstep(.29, .38, abs(fract(p.y * 2.0) - .5));
      float bars = stroke(lane, .022, dr) * (1.0 - worn);
      float line = stroke(lane - .065, .006, dr);
      float seam = stroke(abs(p.y) - .82, .003, dr);
      color = mix(color, gold, .32 * bars + .17 * line);
      color = mix(color, outerStone, .65 * seam);
    } else if (modern) {
      vec2 line = abs(fract(p*2.0+.5)-.5)*.5;
      vec2 px = max(abs(dx)+abs(dy),vec2(.0001));
      float grid=max(stroke(line.x,.002,px.x),stroke(line.y,.002,px.y));
      float center=max(stroke(p.x,.004,px.x),stroke(p.y,.004,px.y));
      float corners=max(abs(p.x),abs(p.y));
      float notch=smoothstep(.61,.64,min(abs(p.x),abs(p.y))) * stroke(corners-1.0,.012,dr);
      color=mix(color,silver,grid*.14+center*.09);
      color=mix(color,gold,notch*.56);
    } else if (r > 0.78 && r < 1.56) {
      // Fold into eight sectors. The two alternating tips are engraved as
      // hollow lozenges, with a narrow star at the four compass points.
      vec2 q = abs(p);
      q = vec2(max(q.x, q.y), min(q.x, q.y));
      float diagonal = (q.x - q.y) * 0.707107;
      float cardinal = step(q.y, diagonal);
      float axis = min(q.y, diagonal);
      float along = mix((q.x + q.y) * 0.707107, q.x, cardinal);
      float mid = abs(dot(q, vec2(0.382683, -0.923880)));
      float division = abs(dot(vec2(along,axis), vec2(0.195090, -0.980785)));
      float gap = 0.055 + 0.022 * cardinal;

      float mainArc = stroke(r - 1.25, 0.0065, dr)
                    * smoothstep(gap - dt, gap + dt, axis);
      float fineArc = stroke(r - 1.205, 0.0025, dr)
                    * smoothstep(gap + 0.03 - dt, gap + 0.03 + dt, axis);
      float edge = stroke(r - 1.315, 0.0035, dr)
                 * smoothstep(0.07 - dt, 0.07 + dt, min(axis, mid));
      float ticks = stroke(division, 0.004, dt) * stroke(r - 1.283, 0.016, dr);
      float pin = stroke(mid, 0.006, dt) * stroke(r - 1.314, 0.034, dr);
      float diamond = axis + 0.45 * abs(along - 1.25);
      float dd = length(vec2(dt, 0.45 * dr));
      float frame = stroke(diamond - mix(0.033, 0.049, cardinal), 0.005, dd);
      float jewel = 1.0 - smoothstep(0.019 - dd*0.55, 0.019 + dd*0.55, diamond);
      float marks = max(frame, jewel * (0.48 + 0.52 * cardinal));
      float arcs = mainArc + 0.45 * fineArc + 0.56 * edge;
      float gleam = 0.46 + 0.12 * dot(n, vec2(-0.6, -0.8));
      float engraving = max(arcs, 0.58*ticks + 0.85*pin);
      color = mix(color, gold, gleam * max(engraving, 1.35*marks));
      color = mix(color, silver, 0.24 * stroke(r - 0.985, 0.003, dr));
    }

    float density = 0.0;
    for (int i = 0; i < SHADOW_COUNT; ++i) {
      vec2 d = p - shadow[i].xy;
      density += shadow[i].w * exp2(-dot(d,d) * shadow[i].z);
    }
    color *= mix(vec3(0.028, 0.042, 0.070), vec3(1.0), exp2(-density));
    float alpha = 0.98 * (1.0 - smoothstep(fade.x, fade.y, r));
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

export function createStage(modern=false,paired=false,footprint?:{spots:Spot[],extent:number},wasteland=false): THREE.Group {
  const stage = new THREE.Group()
  stage.name = 'Celestial floor'
  const samples = Array.from({ length: paired?2:1 }, () =>
    Array.from({ length: sampleCount }, () => new THREE.Vector4(0, 0, 1, 0)))
  const {spots,extent}=footprint??{spots:[],extent:2.85}
  // Reuse a single additional shader variant for each cast size.
  const contacts=Array.from({length:spots.length?8:0},()=>new THREE.Vector4(0,0,1,0))
  const floor = new THREE.Mesh(extent>2.85?wideFloor:floorGeometry, new THREE.ShaderMaterial({
    name: 'Engraved brass on slate',
    defines: { SHADOW_COUNT: sampleCount*samples.length+contacts.length },
    uniforms: {
      modern: { value: modern }, wasteland: { value:wasteland },
      shadow: { value: [...samples.flat(),...contacts] },
      fade: { value: new THREE.Vector2(extent>2.85?extent*.55:1.08,extent) },
      innerStone: { value: new THREE.Color(wasteland?0x55463d:modern?0x3d4948:0x2d444f) },
      outerStone: { value: new THREE.Color(0x132431) },
      gold: { value: new THREE.Color(0xc3a06b) },
      silver: { value: new THREE.Color(0x6394a7) },
    },
    vertexShader, fragmentShader,
    transparent: true, depthWrite: false, toneMapped: false,
  }))
  floor.name = 'Astral dial'
  floor.renderOrder = -10
  stage.add(floor)
  stages.set(stage, { samples, material: floor.material, spots, contacts })

  // Slightly warm key, softer fill on the shield side, icy backlight.
  const key = new THREE.DirectionalLight(0xffe8cd, modern?2.84:2.30)
  const fill = new THREE.DirectionalLight(0xbadbff, 1.10)
  const rim = new THREE.DirectionalLight(modern?0xb9efff:0x91e8ff, modern?3.65:2.45)
  if(wasteland){
    key.intensity=2.65
    rim.color.setHex(0xffc488)
    rim.intensity=3.6
    fill.intensity=1.45
  }
  key.position.set(-3, 4.5, 4)
  fill.position.set(4, 1.8, 3)
  rim.position.set(1.5, 2.2, -4)
  stage.add(key, fill, rim, new THREE.HemisphereLight(0xd6e6ff, 0x8290bb, modern?2.05:1.45))
  return stage
}

const inverseStage = new THREE.Matrix4()
const point = new THREE.Vector3()

// Approximate a broad light source with overlapping soft projections. The
// penumbra grows and the occlusion decays as each joint leaves the floor.
function project(sample: THREE.Vector4, joint: THREE.Bone, radius: number,
                 strength: number, offsetZ = 0, sole = false, ambient = false) {
  point.set(0, sole ? -0.08 : 0, offsetZ)
    .applyMatrix4(joint.matrixWorld).applyMatrix4(inverseStage)
  const height = Math.max(0, point.y)
  const spread = radius + height * (sole ? 0.44 : 0.20)
  const weight = strength / (1 + height * (sole ? 24 + 160 * height : 1.9))
  const cast = ambient ? 0 : height * (sole ? 0.10 : 0.17)
  sample.set(point.x + 3 * cast, point.z - 4 * cast, 1 / (spread * spread), weight)
}

/** Call after rig.apply(). Uses the sampled pose only, so scrubbing is exact. */
export function updateStage(stage: THREE.Group, rig: Rig, partner?: Rig): void {
  const state = stages.get(stage)
  if (!state) return
  const { samples } = state
  stage.updateWorldMatrix(true, false)
  inverseStage.copy(stage.matrixWorld).invert()
  projectActor(samples[0],rig)
  if(partner) projectActor(samples[1],partner)
  for(let i=0;i<state.spots.length;i++){
    const {node,offset,radius,strength}=state.spots[i]
    point.copy(offset).applyMatrix4(node.matrixWorld).applyMatrix4(inverseStage)
    const h=Math.max(0,point.y)
    const spread=radius+.25*h
    state.contacts[i].set(point.x,point.z,1/(spread*spread),strength/(1+5*h))
  }
}

function projectActor(samples: THREE.Vector4[], rig:Rig) {
  const bones = rig.bones
  project(samples[0], bones.root, 0.29, 1.54, 0, false, true)
  project(samples[1], bones.root, 0.20, 0.64)
  project(samples[2], bones.chest, 0.24, 0.62)
  project(samples[3], bones.head, 0.14, 0.31)
  for (const side of sides) {
    const i = side === 'L' ? 4 : 10
    const foot = bones[`foot${side}`]
    // A rolling foot can balance on just its heel or toe. Sample the actual
    // 12.4 cm wide sole between z = -7.2 cm and the upturned toe at +15.6 cm.
    project(samples[i],   foot, 0.052, 1.9, -0.025, true)
    project(samples[i+1], foot, 0.050, 1.5,  0.045, true)
    project(samples[i+2], foot, 0.053, 1.9,  0.113, true)
    project(samples[i+3], foot, 0.122, 0.68, 0.042)
    project(samples[i+4], bones[`shin${side}`], 0.125, 0.62)
    project(samples[i+5], bones[`grip${side}`], 0.075, 0.53)
  }
}

/** Only release resources owned by this instance. The dial geometry is shared. */
export function disposeStage(stage: THREE.Group): void {
  const state = stages.get(stage)
  if (!state) return
  state.material.dispose()
  for (const child of stage.children) {
    if (child instanceof THREE.Light) child.dispose()
  }
  stages.delete(stage)
}
