import * as T from 'three';
import { rules } from './rules.js';
import { defaultTeam } from '../materials.js';

const TAU = 2 * Math.PI;
const sat = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - (1 - x) ** 3;
const smooth = (a,b,x) => {
  const t = sat((x - a) / (b - a));
  return t*t*(3 - 2*t);
};
const mix = (a,b,t) => a + (b-a)*t;
const color = hex => new T.Color(hex);
const white = color(0xfffbe3), sun = color(0xffbe22), lemon = color(0xffdf45);
const aqua = color(0x24f6de), mint = color(0x49f390), sky = color(0x53dfff);
const orange = color(0xff7819), clay = color(0xe8ba7b), sand = color(0xffe8bb);
const ash = color(0x817379), smoke = color(0xbdaaa4), navy = color(0x34344a);
const crimson = color(0xdf3347), coral = color(0xff5c39);
const noRaycast = () => {};

// A 4 x 4 sheet of analytic masks. R, G and B encode premultiplied weights
// for the particle colour, bright enamel and dark trim. Generating the sheet
// once keeps the fragment shader cheap even in a large burst of smoke.
const GLOW=0, STAR=1, TRAIL=2, BEAM=3, CLOUD=4, RING=5, MOVE=6, SIGNAL=7;
const DIAMOND=8, PLUS=9, RISE=10, FLASH=11, CORNERS=12, DUST=13, SHAFT=14, CHECK=15;
function atlas() {
  const size=128, width=4*size;
  const pixels = new Uint8Array(width*width*4);
  let offset;
  function paint(tile,r,g,b,a) {
    if (a <= 0) return;
    const p=offset + 4*size*((tile&3) + (tile>>2)*width);
    const alpha = 255 * sat(a);
    pixels[p] = Math.round(alpha*sat(r));
    pixels[p+1] = Math.round(alpha*sat(g));
    pixels[p+2] = Math.round(alpha*sat(b));
    pixels[p+3] = Math.round(alpha);
  }
  function emblem(tile,d,shine=0,edge=.042) {
    const inside = smooth(.011,-.011,d);
    paint(tile,inside,inside*shine,1-inside,smooth(edge+.01,edge-.01,d));
  }
  for (let j=0;j<size;j++) for (let i=0;i<size;i++) {
    offset = 4*(j*width+i);
    const x=(2*i+1)/size-1, y=(2*j+1)/size-1;
    const ax=Math.abs(x), ay=Math.abs(y), a=Math.max(ax,ay), b=Math.min(ax,ay);
    const r=Math.hypot(x,y), angle=Math.atan2(y,x);
    const bevel = sat(.46 + .42*y - .26*x);
    const oct = Math.max(a,(ax+ay)*.72);
    paint(GLOW,1,0,0,sat(1-r*r)**4);

    const star = b * (1+12*a) + a*.17 - .152;
    paint(STAR,1,smooth(.68,.035,r),0,smooth(.023,-.006,star));
    const tooth = .52+.21*Math.cos(angle*7+.9)+.124*Math.cos(angle*3);
    paint(FLASH,1,smooth(.53,.11,r),0,smooth(tooth+.018,tooth-.008,r));
    const f = .5+x*.5;
    const taper = (.158+.547*f)*smooth(.997,.832,f);
    paint(TRAIL,1,smooth(.64,.16,ay/Math.max(.001,taper)),0,
      smooth(0,.42,f)*smooth(taper+.04,taper-.04,ay)*smooth(1,.98,f));
    const tube = Math.hypot(Math.max(0,ax-.851)*3,ay);
    paint(BEAM,1,smooth(.29,.12,tube),0,smooth(.401,.290,tube));
    const puff = oct + .041*Math.sin(5*angle+.7) + .027*Math.sin(3*angle);
    paint(CLOUD,.50+.49*bevel,.16*smooth(.13,.52,y-.25*x),0,
      smooth(.88,.76,puff)*(.81+.19*bevel));
    paint(DUST,.9,.036,0,smooth(.95,.19,puff));

    paint(RING,1,.085,0,smooth(.036,.015,Math.abs(r-.792)));
    const inward = Math.max(Math.abs(a-.387-.87*b)-.085,b-.288);
    emblem(MOVE,Math.min(inward,ax+ay-.111),.18*bevel);
    emblem(SIGNAL,Math.max(Math.abs(r-.767)-.033,.099-b),.18*bevel,.024);
    emblem(DIAMOND,Math.min(Math.abs(ax+ay-.637)-.138,ax+ay-.102),.36*bevel);
    emblem(PLUS,Math.max(a-.756,b-.234,a+b-.927),.19*bevel);
    const arrows = Math.max(ax-.585,Math.abs(Math.abs(y+.73*ax-.213)-.241)-.133);
    emblem(RISE,arrows,.26*bevel);
    const marks = Math.min(Math.max(Math.abs(a-.784)-.038,.473-b),
                           Math.max(Math.abs(a-.784)-.018,Math.abs(b-.19)-.104));
    paint(CORNERS,1,.109,0,smooth(.013,-.009,marks));
    paint(SHAFT,1,0,0,smooth(.95,.04,ax)**2 * smooth(-.98,-.82,y)*smooth(.99,-.49,y));
    const check = Math.max(Math.abs(y-Math.abs(x+.146)+.396)-.141,ax-.609);
    emblem(CHECK,check,.33*bevel);
  }
  const texture = new T.DataTexture(pixels,width,width);
  texture.name = 'FX enamel masks';
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// All glyphs share a quad. Mode 0 is camera-facing, 1 lies on the playing
// surface and 2 connects world-space endpoints with a constant visual width.
const vertexShader = `
  attribute vec3 origin;
  attribute vec4 layoutData;
  attribute vec4 ink;
  attribute vec2 glyph;
  varying vec2 vSheet;
  varying vec4 vInk;
  void main() {
    vec2 tile = vec2(mod(glyph.x,4.0),floor(glyph.x*.25));
    vSheet = (tile + position.xy*.5 + .5)*.25;
    vInk = ink;
    vec4 p = modelViewMatrix * vec4(origin,1.0);
    if (glyph.y > 1.5) {
      vec4 q = modelViewMatrix * vec4(layoutData.xyz,1.0);
      vec2 d = q.xy - p.xy;
      p = mix(p,q,position.x*.5+.5);
      p.xy += vec2(-d.y,d.x)*(position.y*layoutData.w/max(.0001,length(d)));
    } else {
      vec2 cs = layoutData.zw;
      vec2 d = mat2(cs.x,cs.y,-cs.y,cs.x) * (position.xy*layoutData.xy);
      if (glyph.y < .5) p.xy += d;
      else p += modelViewMatrix * vec4(d.x,0.0,-d.y,0.0);
    }
    gl_Position = projectionMatrix*p;
  }
`;
const fragmentShader = `
  uniform sampler2D sheet;
  varying vec2 vSheet;
  varying vec4 vInk;
  void main() {
    vec4 mask = texture2D(sheet,vSheet);
    float opacity = vInk.a*mask.a;
    if (opacity < .003) discard;
    vec3 col = mask.r*vInk.rgb + vec3(mask.g) + mask.b*vec3(.009,.021,.055);
    gl_FragColor = vec4(col/max(mask.a,.003),opacity);
    #include <colorspace_fragment>
  }
`;

function layer(parent,sheet,capacity,overlay) {
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3));
  geometry.setIndex([0,1,2,0,2,3]);
  const data = new Float32Array(capacity*13);
  const stream = new T.InstancedInterleavedBuffer(data,13).setUsage(T.DynamicDrawUsage);
  const attr = (name,size,offset) => geometry.setAttribute(name,new T.InterleavedBufferAttribute(stream,size,offset));
  attr('origin',3,0);
  attr('layoutData',4,3);
  attr('ink',4,7);
  attr('glyph',2,11);
  const material = new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{sheet:{value:sheet}},
    transparent:true,depthTest:!overlay,depthWrite:false,toneMapped:false});
  const mesh = new T.Mesh(geometry,material);
  mesh.name = overlay ? 'Order markers' : 'World effects';
  mesh.frustumCulled = false;
  mesh.renderOrder = overlay ? 81 : 32;
  mesh.raycast=noRaycast;
  mesh.visible=false;
  geometry.instanceCount=0;
  parent.add(mesh);
  let n=0;
  function put(tile,mode,x,y,z,a,b,c,d,tint,alpha) {
    if (alpha<.008 || n>=capacity) return;
    let k=13*n++;
    data[k++]=x; data[k++]=y; data[k++]=z;
    data[k++]=a; data[k++]=b; data[k++]=c; data[k++]=d;
    data[k++]=tint.r; data[k++]=tint.g; data[k++]=tint.b;
    data[k++]=sat(alpha); data[k++]=tile; data[k]=mode;
  }
  return {
    sprite(tile,x,y,z,r,tint,alpha,h=r,spin=0) {
      put(tile,0,x,y,z,r,h,Math.cos(spin),Math.sin(spin),tint,alpha);
    },
    ground(tile,x,z,r,tint,alpha,spin=0,depth=r,y=.063) {
      put(tile,1,x,y,z,r,depth,Math.cos(spin),Math.sin(spin),tint,alpha);
    },
    line(tile,x,y,z,tx,ty,tz,width,tint,alpha) {
      put(tile,2,x,y,z,tx,ty,tz,width,tint,alpha);
    },
    flush() {
      geometry.instanceCount=n;
      mesh.visible=n>0;
      if (n) {
        stream.clearUpdateRanges();
        stream.addUpdateRange(0,13*n);
        stream.needsUpdate=true;
      }
      n=0;
    },
    dispose() { geometry.dispose(); material.dispose(); }
  };
}

// Small three-dimensional shards catch the same light as the ore deposits.
function fragments(parent,capacity) {
  const geometry=new T.OctahedronGeometry(1);
  const material=new T.MeshLambertMaterial({flatShading:true});
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.name='Ore and debris';
  mesh.raycast=noRaycast;
  mesh.visible=false;
  mesh.frustumCulled=false;
  mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0,sun);
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  parent.add(mesh);
  const piece=new T.Object3D();
  let n=0;
  return {
    add(x,y,z,r,stretch,rotation,tint) {
      if(r<.009 || n>=capacity) return;
      piece.position.set(x,y,z);
      piece.rotation.set(.42*rotation,rotation,.68*rotation);
      piece.scale.set(r,r*stretch,r*.813);
      piece.updateMatrix();
      mesh.setMatrixAt(n,piece.matrix);
      mesh.setColorAt(n++,tint);
    },
    flush() {
      mesh.visible=n>0;
      mesh.count=n;
      if (n) {
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0,16*n);
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceColor.addUpdateRange(0,3*n);
        mesh.instanceColor.needsUpdate=true;
      }
      n=0;
    },
    dispose() {mesh.dispose(); geometry.dispose(); material.dispose();}
  };
}

// Lifetimes in seconds and priority under load. Orders and objective signals
// can pre-empt dust or incidental sparks, but never the other way around.
const timing = {
  dust:[.55,0], gather:[.64,1], heal:[.82,1], hit:[.37,1], shot:[.18,2],
  destroy:[1.42,3], start:[.89,3], complete:[1.14,4], deposit:[1.05,4],
  capture:[1.44,4], move:[.63,5], ping:[1.53,5]
};
// Display heights in metres, including the fleet's airborne offsets. Effects
// stay independent of mesh loading, active clips and the current LOD.
const heights = {
  scout:1.73, engineer:1.74, shield:1.94, medic:1.74, bike:1.91, tank:3.05,
  heavy:3.37, walker:2.85, harvester:3.03, buggy:2.38, apc:2.99, pod:4.83,
  rig:5.23, mech:3.48, drone:1.74, jet:4.7, jetpack:2.29, vtol:3.69, dropship:5.23,
  factory:4.99, hq:5.16, barracks:4.24, refinery:4.5, radar:4.95, power:2.94,
  tower:5.97, wall:3.37, turret:2.55, bunker:2.45, relay:3.05, cache:1.75, wreck:1.6,
  airfield:4.85, ambulance:2.6, clinic:5.11, dozer:3.09, gate:4.9, helipad:5.05,
  hive:3.87, lab:3.34, orb:3.29, pylon:3.73, repair:5.16, silo:4.41, solar:4
};
const anchors = {
  tank:2.03, heavy:2.11, pod:4.20, mech:2.12, jet:3.63, vtol:2.58, jetpack:1.57,
  drone:1.14, dropship:3.16, turret:1.92, tower:4.1, bunker:1.73
};
const finite=Number.isFinite;
const keyOr = (table,key,fallback) => Object.hasOwn(table,key) ? table[key] : fallback;
const noise=(seed,i)=>{
  let x=(seed+Math.imul(i,0x9e3779b9))|0;
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0) / 4294967296;
};

/**
 * One transient-effects pool per scene. Pass only visible events, then call
 * update(elapsedSeconds, deltaSeconds) once per frame. A zero delta pauses
 * the pool. Events are copied on arrival, so simulation buffers can be reused.
 */
export function createEffects(scene) {
  const root=new T.Group();
  root.name='Warfare effects';
  const sheet=atlas();
  const world=layer(root,sheet,2048,false);
  const overlay=layer(root,sheet,640,true);
  const chips=fragments(root,512);
  scene.add(root);
  const player=color(defaultTeam), accent=sky.clone(), opponent=crimson.clone(), enemySignal=coral.clone();
  const plume=new T.Color();
  const pool=Array.from({length:192},()=>({}));
  let count=0, serial=0, lastTime, disposed=false;

  function setTeamColor(value,enemy='#df3347') {
    if (disposed || value==null) return;
    player.set(value);
    opponent.set(enemy);
    if(opponent.getHex()===0xdf3347)enemySignal.copy(coral);
    else enemySignal.copy(opponent).lerp(white,.15);
    if (player.getHex()===0x2354de) accent.copy(sky);
    else accent.copy(player).lerp(white,.18);
  }

  function emit(event) {
    if(disposed || !event || !Object.hasOwn(timing,event.type)) return false;
    const {type,kind,team}=event;
    const x=finite(event.x)?event.x:event.toX;
    const z=finite(event.z)?event.z:event.toZ;
    if (!finite(x)||!finite(z)) return false;
    const [lifetime,priority]=timing[type];
    let f;
    if(count<pool.length) f=pool[count++];
    else {
      f=pool[0];
      for(let i=1;i<count;i++) {
        const old=pool[i];
        if(old.priority<f.priority || (old.priority===f.priority && old.id<f.id)) f=old;
      }
      if(priority<f.priority) return false;
    }
    const spec=keyOr(rules,kind,null);
    const building=!!spec?.building;
    const top=keyOr(heights,kind,building?4.6:event.air?3.5:2.45);
    f.type=type; f.kind=kind; f.priority=priority; f.building=building;
    // Choose density once. A later burst must not pop existing particles in
    // and out of view as the event count crosses the threshold.
    f.detail=count<70;
    f.x=x; f.z=z; f.id=++serial; f.age=0;
    f.sx=finite(event.fromX)?event.fromX:x;
    f.sz=finite(event.fromZ)?event.fromZ:z;
    f.tx=finite(event.toX)?event.toX:x;
    f.tz=finite(event.toZ)?event.toZ:z;
    f.top=top;
    f.sy=keyOr(anchors,kind,top*.55);
    f.ty=event.targetAir ? 2.82 : 1.13;
    f.y=event.air || event.targetAir ? (event.air ? top*.78 : 2.82) : Math.min(2.51,top*.70);
    f.r=finite(event.size)?Math.max(.34,Math.min(3.5,event.size)):building?2:1;
    f.halfW=building ? spec.w/2 : f.r;
    f.halfD=building ? spec.d/2 : f.r;
    f.shield=!!event.shield;
    f.yaw=finite(event.yaw)?event.yaw:0;
    f.duration=finite(event.duration) && event.duration>0 ? event.duration : lifetime;
    f.team=team===1?opponent:player;
    f.signal=team===1?enemySignal:team===0?accent:aqua;
    f.seed=Math.imul(f.id,714025) ^ Math.floor(x*107) ^ Math.floor(z*4919);
    return true;
  }

  // Wake puffs trail the two tracks, while a new foundation throws up a
  // line of dust along its actual rectangular perimeter.
  function dust(f,t,n,foundation=false) {
    for(let i=0;i<n;i++) {
      const a=(i+noise(f.seed,i)*.66)/n*TAU, b=noise(f.seed,37+i);
      const u=sat((t-.12*b)/(.88-.12*b));
      if(u===0 || u===1) continue;
      let dx,dz;
      if (foundation) {
        const sx=Math.sin(a), sz=Math.cos(a);
        const d=(.93+.23*ease(u)+.05*b)/Math.max(Math.abs(sx),Math.abs(sz));
        dx=f.halfW*d*sx;
        dz=f.halfD*d*sz;
      } else {
        const side=(i%2?1:-1)*f.r*(.76+.56*ease(u)+.23*b);
        const rear=f.r*(.32+.84*u);
        dx=side*Math.cos(f.yaw)-rear*Math.sin(f.yaw);
        dz=-side*Math.sin(f.yaw)-rear*Math.cos(f.yaw);
      }
      const radius=(foundation ? .92 : f.r)*(.37+.28*b)*(.53+.96*u);
      world.sprite(DUST,f.x+dx,.123+u*(.41+.26*b),f.z+dz,
                   radius,i%2?sand:clay,.73*Math.sin(Math.PI*u),radius*.80,a*.25);
    }
  }

  function shot(f,t) {
    const dx=f.tx-f.sx,dz=f.tz-f.sz, length=Math.hypot(dx,dz);
    const heavy=f.kind==='heavy', arc=f.kind==='pod';
    const radius=(.69+f.r*.38)*(heavy||arc?1.31:1);
    const bow=arc?Math.min(1.88,length*.195):Math.min(.29,length*.036);
    const start=Math.min(.34,(f.top>2.65?1.34:.60)/Math.max(.01,length));
    const head=mix(start,1,sat(1.19*t)), tail=Math.max(start,head-(.38+radius*.08)*(1-smooth(.74,1,t)));
    const a=1-smooth(.765,1,t), pieces=arc?4:1;
    for(let lane=heavy?-1:0; lane<=1; lane+=2) {
      const gap=lane*.224/Math.max(length,.01);
      const sx=f.sx+dz*gap, sz=f.sz-dx*gap;
      let x=sx+tail*dx,z=sz+tail*dz,y=mix(f.sy,f.ty,tail)+bow*4*tail*(1-tail);
      for(let j=1;j<=pieces;j++) {
        const u=mix(tail,head,j/pieces);
        const tx=sx+u*dx,tz=sz+u*dz,ty=mix(f.sy,f.ty,u)+bow*4*u*(1-u);
        world.line(arc?BEAM:TRAIL,x,y,z,tx,ty,tz,.192*radius,f.signal,a*(.22+.78*j/pieces));
        x=tx; y=ty; z=tz;
      }
      const flash=1-smooth(0,.52,t);
      if(flash>.02) world.sprite(FLASH,sx+dx*start,f.sy,sz+dz*start,.51*radius,f.signal,flash);
      world.sprite(GLOW,x,y,z,.426*radius,f.signal,.78*a);
      world.sprite(STAR,x,y,z,.267*radius,white,a);
    }
  }

  function impact(f,t,broken,detail) {
    const {x,y,z,seed}=f;
    const r=(.52+.52*f.r)*(broken?1.64:.79);
    const hot=1-smooth(.04,broken ? .48 : .65,t);
    const flare=f.shield?aqua:orange;
    const smokeCount=broken?(detail?8:4):detail?2:0;
    if(broken) {
      world.ground(GLOW,x,z,r*(1+ease(t)),navy,.39*(1-smooth(.15,.93,t)));
      world.ground(RING,x,z,r*(.5+1.35*ease(t)),orange,.85*(1-smooth(0,.51,t)));
    }
    for(let i=0;i<smokeCount;i++) {
      const a=TAU*i/smokeCount+noise(seed,4), k=noise(seed,18+i);
      const u=sat((t-k*.16)/(.76+.07*k));
      if(u===0 || u===1) continue;
      const d=(.148+.60*ease(u))*r*(.42+k*.51);
      const w=r*(.266+.21*k)*Math.sin(Math.PI*u)**.48;
      const end=i%3===0?ash:smoke;
      const tint=broken ? plume.copy(i%2?sun:orange).lerp(end,smooth(.075,.49,u)) : end;
      world.sprite(CLOUD,x+d*Math.sin(a)+u*u*.45,y+u*(.75+.72*k)*r,z+d*Math.cos(a),
                   w,tint,.87*(1-u*u),w*.91,a+u*.71);
    }
    // A surviving unit still fills its centre tile, so draw the brief spark
    // on its visible surface. The actual plumes and fragments retain depth.
    const flash=broken ? world : overlay;
    if(f.shield) overlay.sprite(SIGNAL,x,y,z,f.r*(.84+.54*ease(t)),aqua,.88*(1-t),f.r,.61*t);
    flash.sprite(GLOW,x,y,z,r*1.42,flare,.67*hot);
    flash.sprite(FLASH,x,y,z,r*(.44+.55*ease(t)),f.shield?sky:sun,hot,r*.83,noise(seed,7)*TAU+.4*t);
    flash.sprite(STAR,x,y,z,r*.83,white,hot);
    const n=broken?(detail?12:6):detail?5:3;
    for(let i=0;i<n;i++) {
      const a=TAU*(i/n+noise(seed,1))+.29*noise(seed,i+5);
      const k=noise(seed,33+i);
      const rise=.27+.89*noise(seed,i+77);
      const u=sat(t/(.50+.28*k)), h=ease(u);
      const vx=r*(.73+.63*k)*Math.cos(a), vz=r*(.73+.63*k)*Math.sin(a);
      if (u<1) {
        const g=h-.34*(1-u);
        world.line(TRAIL,x+vx*g,y+g*rise*r,z+vz*g,x+vx*h,y+h*rise*r,z+vz*h,
                   .093*r,f.shield?sky:i%2?lemon:orange,1-u);
      }
      if(broken) {
        const v=sat(t/(.61+k*.33)), sink=1-smooth(.72,1,v);
        const size=r*(.043+.082*k)*sink;
        const b=y*(1-v)+4*v*(1-v)*r*(.41+rise*.44);
        chips.add(x+vx*v,b+size,z+vz*v,size,1.42,7*v+a,
                  i%4===0?f.team:i%3===0?sun:navy);
      }
    }
  }

  function construction(f,t,complete,detail) {
    const {x,z}=f;
    const r=f.building?Math.max(f.halfW,f.halfD):Math.max(.84,f.r);
    const fade=1-smooth(.56,1,t);
    if (complete) {
      world.ground(RING,x,z,r*(1+1.14*ease(t)),f.signal,.86*fade);
      const rise=f.top+.55+f.halfD*.38+.85*ease(t);
      overlay.sprite(CHECK,x,rise,z,.65+.17*ease(t),mint,fade);
    } else {
      const scale=1.62-.27*ease(t);
      world.ground(CORNERS,x,z,f.halfW*scale,f.signal,.97*fade,0,f.halfD*scale);
      dust(f,t,detail?12:6,true);
    }
    for(let i=0;i<(detail?10:5);i++) {
      const a=i*2.4+noise(f.seed,16)*TAU, w=noise(f.seed,i);
      const u=sat((t-.3*w)/.69), d=r*(.86+noise(f.seed,i+51)*.47);
      const px=x+d*Math.sin(a), pz=z+d*Math.cos(a);
      const y=.39+(complete?f.top*.89:1.83)*ease(u);
      world.sprite(STAR,px,y,pz,.226+.327*w,complete?lemon:aqua,Math.sin(Math.PI*u));
    }
  }

  function harvest(f,t,deposit,detail) {
    const different=Math.hypot(f.sx-f.tx,f.sz-f.tz)>.05;
    const peak=deposit?Math.max(2.51,f.top):1.93;
    const n=deposit?6:3;
    for(let i=0;i<n;i++) {
      const a=TAU*noise(f.seed,i);
      const u=sat((t-.27*i/n)/.766);
      const pop=Math.sin(Math.PI*u);
      const d=(different ? .25 : .93)*(1-u)+.17;
      const x=mix(f.sx,f.tx,u)+d*Math.cos(a), z=mix(f.sz,f.tz,u)+d*Math.sin(a);
      const y=different ? 2.01+.31*u+pop*1.49 : .49+u*peak+pop*.83;
      chips.add(x,y,z,pop*(deposit ? .214 : .147),1.33,a+u*5,i%2?sun:lemon);
      if(detail) {
        world.sprite(GLOW,x,y,z,.382,sun,.36*pop);
        world.sprite(STAR,x+.118,y+.159,z,.287,lemon,pop);
      }
    }
    if(deposit) {
      const u=smooth(.13,.48,t)*(1-smooth(.66,1,t));
      overlay.sprite(RISE,f.tx,peak+1.85+.80*ease(t),f.tz,.827,sun,u);
      world.ground(RING,f.tx,f.tz,(1+ease(t))*f.r,sun,.78*(1-t));
    }
  }

  function mark(f,t) {
    const {x,z,type}=f;
    const k=ease(t), fade=1-smooth(.54,1,t);
    if(type==='move') {
      const tint=f.kind==='attack'||f.kind==='attackMove'?coral:
        f.kind==='repair'?mint:f.kind==='harvest'||f.kind==='return'?sun:f.signal;
      overlay.ground(RING,x,z,.54+k*1.38,tint,.78*(1-t));
      overlay.ground(MOVE,x,z,1.64-.814*k,tint,fade);
    } else if(type==='heal') {
      for(let i=0;i<3;i++) {
        const u=sat((t-i*.147)/.692);
        const h=f.top+.41+f.halfD*.31+u*1.05;
        overlay.sprite(PLUS,x+(i===0?0:i===1?-.444:.444),h,z,i ? .265 : .476,mint,Math.sin(Math.PI*u));
      }
    } else {
      const won=type==='capture';
      const tint=won?aqua:f.signal;
      const h=won?f.top+.89+.47*k:1.58+.39*Math.sin(t*TAU*2);
      for(let i=0;i<2;i++) {
        const u=sat((t-i*.27)/.72);
        overlay.ground(SIGNAL,x,z,.77+ease(u)*(won?3.28:2.2),tint,Math.sin(Math.PI*u),u*.54);
      }
      world.sprite(SHAFT,x,h*.49,z,.69,tint,.54*fade,h*.614);
      overlay.sprite(DIAMOND,x,h,z,.657+.119*k,tint,fade);
      if(won) {
        for(let i=0;i<(f.detail?7:3);i++) {
          const u=sat((t-.12*noise(f.seed,i))/.817);
          const a=TAU*(i/7+u*.32), r=.48+.85*Math.sin(Math.PI*u);
          world.sprite(STAR,x+r*Math.cos(a),.32+u*h,z+r*Math.sin(a),
                       .42,lemon,Math.sin(Math.PI*u),.65);
        }
        overlay.sprite(STAR,x+.34,h+.37,z,.54,white,Math.sin(Math.PI*t));
      }
    }
  }

  function update(seconds,dt) {
    if(disposed) return;
    const step=finite(dt)?Math.max(0,dt):finite(lastTime)&&finite(seconds)?Math.max(0,seconds-lastTime):0;
    lastTime=seconds;
    let live=0;
    for(let i=0;i<count;i++) {
      const f=pool[i];
      f.age+=step;
      if(f.age>=f.duration) continue;
      const t=f.age/f.duration, detail=f.detail;
      switch(f.type) {
        case 'shot': shot(f,t); break;
        case 'hit': case 'destroy': impact(f,t,f.type==='destroy',detail); break;
        case 'start': case 'complete': construction(f,t,f.type==='complete',detail); break;
        case 'gather': case 'deposit': harvest(f,t,f.type==='deposit',detail); break;
        case 'dust': dust(f,t,detail?4:2); break;
        default: mark(f,t);
      }
      pool[i]=pool[live];
      pool[live++]=f;
    }
    count=live;
    world.flush();
    overlay.flush();
    chips.flush();
  }

  function dispose() {
    if(disposed) return;
    disposed=true;
    count=pool.length=0;
    root.removeFromParent();
    world.dispose(); overlay.dispose(); chips.dispose();
    sheet.dispose();
    root.clear();
  }
  return {emit,update,dispose,setTeamColor};
}
