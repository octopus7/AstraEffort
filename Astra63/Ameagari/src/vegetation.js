import * as THREE from 'three';
import { lots, lotGroup, mat, rand } from './core.js';

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const offset = (p,x,y,z) => V(p.x+x,p.y+y,p.z+z);
const { PI, cos, sin } = Math;
const tau = PI * 2;
const colors = {
  blackPine: new THREE.Color(0x8ca9ad), youngPine: new THREE.Color(0xbac9b2),
  laurel: new THREE.Color(0xb2ccbd), zelkova: new THREE.Color(0xd0d9b7),
  azalea: new THREE.Color(0x90c29c), ivy: new THREE.Color(0x6fa77d),
  grass: new THREE.Color(0xafcc86), autumn: new THREE.Color(0xc48757),
  maple: new THREE.Color(0x9c462e), momiji: new THREE.Color(0xc77937),
};

// Each yard is generated directly into two indexed meshes. Leaves have
// independent normals, a darkened base and variation in age and orientation.
function buffer() {
  const position = [], normal = [], uv = [], index = [], color = [];
  return {
    position, normal, uv, index, color,
    attach(group,material) {
      if(!index.length) return;
      const geo = new THREE.BufferGeometry();
      for(const [key, attribute, size] of [
        ['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3],
      ]) if(attribute.length) geo.setAttribute(key,new THREE.Float32BufferAttribute(attribute,size));
      geo.setIndex(index);
      const mesh = new THREE.Mesh(geo,material);
      mesh.name = material.name;
      group.add(mesh);
    },
  };
}

function bark({wood,r}, path, radius, end, sides=6) {
  const u0 = r(), v0 = r()*2;
  if(radius>.03 && path.length>2) {
    path = new THREE.CatmullRomCurve3(path).getPoints(3*(path.length-1));
  }
  const axis = V(1,0,0), last = path.length-1;
  let length = 0;
  for(let k=0;k<=last;k++) {
    const p = path[k];
    if(k>0) length += p.distanceTo(path[k-1]);
    const tangent = path[Math.min(last,k+1)].clone().sub(path[Math.max(k-1,0)]).normalize();
    if(Math.abs(axis.dot(tangent))>.995) axis.set(0,0,1);
    const bitangent = V().crossVectors(tangent,axis).normalize();
    axis.crossVectors(bitangent,tangent);
    const radiusHere = THREE.MathUtils.lerp(radius,end,k/last);
    for(let j=0;j<=sides;j++) {
      const phi = tau*j/sides;
      const d = V().addScaledVector(axis,cos(phi)).addScaledVector(bitangent,sin(phi));
      const rr = radiusHere * (1 + .065*sin(phi*3 + .3*k) + .052*cos(5*phi-.52*k));
      const n = wood.position.length/3;
      wood.position.push(p.x+d.x*rr,p.y+d.y*rr,p.z+d.z*rr);
      wood.normal.push(d.x,d.y,d.z);
      wood.uv.push(u0+tau*j*radius/sides,v0+length);
      if(j && k) {
        const a = n-sides-2;
        wood.index.push(a,a+1,n, a,n,n-1);
      }
    }
  }
  return path;
}

// A textured branchlet is a fan of individual leaf pairs on a stem. The
// orientation is fixed in tree space, including when viewed in reflections.
function frond({leaf}, base, dir, width, twist, id, tint, gain, alongWall=false) {
  const tangent = dir.clone().normalize();
  const axis = alongWall ? V(0,0,1) : Math.abs(tangent.y)>.92 ? V(1) : V(0,1);
  const half = V().crossVectors(tangent,axis).normalize();
  half.applyAxisAngle(tangent,twist);
  const n = V().crossVectors(half,tangent);
  const i = leaf.position.length/3;
  const u = (id%4)*.25, v = .75 - Math.floor(id/4)*.25;
  for(let j=0;j<4;j++) {
    const top = j>1, sign = j%2 ? 1 : -1;
    const p = base.clone().addScaledVector(half,sign*width*.5);
    if(top) p.add(dir);
    leaf.position.push(p.x,p.y,p.z);
    const normal = n.clone().addScaledVector(half,sign*.33).addScaledVector(tangent,top ? .27 : -.25).normalize();
    leaf.normal.push(normal.x,normal.y,normal.z);
    const exposure = (top ? 1.12 : .42)*gain;
    leaf.color.push(tint.r*exposure,tint.g*exposure,tint.b*exposure);
    leaf.uv.push(u+(sign>0 ? .249 : .001), v+(top ? .249 : .001));
  }
  leaf.index.push(i,i+1,i+2,i+2,i+1,i+3);
}

// Alternate broad-leaf sprays and the small leaves of Japanese maple.
function crown(ctx, center, radius, palette, maple=false) {
  const {r} = ctx, twigs = 8;
  const light = .72 + r()*.38;
  for(let j=0;j<twigs;j++) {
    const a = j*2.4 + r()*.5;
    const distance = Math.sqrt((j+.5)/twigs);
    const stem = offset(center,
      cos(a)*distance*radius,
      .73*radius*(.88-distance+r()-.44),
      sin(a)*distance*radius);
    const elbow = center.clone().lerp(stem,.53);
    elbow.y -= .045 + r()*.07;
    bark(ctx,[center,elbow,stem],.011,.0038,4);
    const shoots = maple ? 7 : 5;
    for(let k=0;k<shoots;k++) {
      const phi = a + k*2.4 + r()*.6;
      const length = (maple ? .16 : .27) + r()*.16;
      const dir = V(cos(phi),r()*1.72-.53,sin(phi)).setLength(length);
      const exposure = light*(.56+r()*.53) * (.74+.36*distance);
      if(maple) {
        const end = stem.clone().add(dir);
        bark(ctx,[stem,end],.004,.0017,3);
        for(let k=0;k<5;k++) {
          const dir2 = V(cos(k*2.4+phi),r()*.8-.52,sin(k*2.4+phi)).setLength(.088+r()*.062);
          frond(ctx,stem.clone().lerp(end,.28+k*.18),dir2,.14,r()*.9-.44,11,
            r()<.18 ? colors.momiji : palette,exposure);
        }
      } else {
        frond(ctx,stem,dir,length*1.12,r()*PI,4+Math.floor(r()*4),palette,exposure);
      }
    }
  }
}

// Each pine branch forks at staggered nodes, sending out lateral twigs,
// upright new growth and a few bare tips. There is no central radial hub.
function pineFan(ctx, start, end, size) {
  const {r} = ctx;
  const heading = Math.atan2(end.z-start.z,end.x-start.x);
  const reach = size*(.38+r()*.36);
  const lean = r()*.35-.22;
  const brightness = .69+r()*.37;
  const axis = V(cos(heading),lean,sin(heading));
  const leader = end.clone().addScaledVector(axis,reach);
  const bend = end.clone().lerp(leader,.55).add(V(.095*r(),-.05,.05*r()));
  bark(ctx,[end,bend,leader],.015,.005,5);

  function needles(p, angle, scale, count) {
    for(let n=0;n<count;n++) {
      const a = angle+(r()-.5)*2.67;
      const height = (.18+.19*r())*scale;
      const dir = V(cos(a),.29+1.21*r(),sin(a)).setLength(height);
      const tint = r()<.17 ? colors.youngPine : colors.blackPine;
      frond(ctx,p,dir,height*(.82+r()*.47),r()*PI,Math.floor(r()*4),
        tint,brightness*(.66+r()*.55));
    }
  }
  const nodes = [start,end,bend,leader];
  for(let k=0;k<7;k++) {
    const along = .57+k*.335+r()*.24;
    const i = Math.floor(along);
    const root = nodes[i].clone().lerp(nodes[i+1],along-i);
    const a = heading + (k%2 ? -1 : 1)*(.75+.97*r());
    const span = reach*(.44+r()*.48)*(1.14-.078*k);
    const tip = offset(root,cos(a)*span,.01+r()*.098,sin(a)*span);
    const joint = root.clone().lerp(tip,.58).addScaledVector(axis,r()*.14-.05);
    joint.y -= .04+r()*.065;
    bark(ctx,[root,joint,tip],.0105,.0034,4);
    const turn = a+(r()-.5)*2.9;
    const fork = offset(joint,cos(turn)*.154,.07+r()*.14,sin(turn)*.154);
    bark(ctx,[joint,fork],.0054,.0022,3);
    needles(tip,a,.77+r()*.45,4);
    needles(fork,turn,.61+r()*.48,3);
    if(r()<.52) {
      const spur = offset(tip,cos(a)*.13,.034+.144*r(),sin(a)*.13);
      bark(ctx,[tip,spur],.0043,.0015,3);
      if(r()>.28) needles(spur,a,.72,2);
    }
  }
  needles(leader,heading,1.1,5);
  needles(bend,heading,.94,4);
}

// Shaped black pine. The long, low arm carries the eye diagonally out into
// the street, with progressively shorter tiered laterals above.
function pine(ctx, x, height, hand) {
  const {r} = ctx;
  const path = [[0,-.013,0],[-.08,.09,.04],[.05,.24,.14],[.28,.37,.24],
    [.41,.45,.37],[.18,.57,.32],[-.14,.64,.46],[-.17,.71,.68],[.06,.84,.82],
    [.23,.92,.86],[.11,.98,.93]].map(([dx,dy,dz])=>
      V(x+hand*dx,dy*height,-.83+dz+.06*r()));
  bark(ctx,path,.21,.043,12);
  const tiers = [
    [3,-1.66,.32,1.25], [4,.94,.04,1.30], [5,.47,.12,-.52],
    [5,-.74,.36,1.94], [6,1.43,.61,.29], [7,-1.04,.15,.06],
    [7,.91,-.12,1.1], [8,-.18,.07,1.26], [9,-.96,.02,.32],
    [9,.43,.14,-.58], [10,.03,.13,.14],
  ];
  for(const [tier,dx,dy,dz] of tiers) {
    const p = path[tier];
    const size = height/6.5;
    const delta = V(dx*hand,dy,dz*(dz>0 ? .64 : .75)).multiplyScalar(size);
    const q = p.clone().add(delta);
    const a = p.clone().lerp(q,.34), b = p.clone().lerp(q,.76);
    a.y -= .11; a.z += .17*r(); b.y -= .18;
    const limb = bark(ctx,[p,a,b,q],.085-.004*tier,.018,8);
    const lateral = V(-delta.z,0,delta.x).normalize();
    for(let j=-1;j<=1;j++) {
      const root = j===0 ? q : j<0 ? b : limb[4];
      const end = root.clone().addScaledVector(lateral,j*(.21+r()*.27));
      end.addScaledVector(delta,.045+r()*.105);
      end.y += .086+r()*.18;
      const shoulder = root.clone().lerp(end,.49).add(V(.037,-.079,0));
      bark(ctx,[root,shoulder,end],.029,.014);
      pineFan(ctx,shoulder,end,j ? size*.82 : size);
    }
  }
}

function broadleaf(ctx,x,height,maple=false) {
  const {r} = ctx, spread = Math.min(1.12,height/6);
  const tint = maple ? colors.maple : r()>.5 ? colors.laurel : colors.zelkova;
  const path = Array.from({length:7},(_,i)=>V(
    x+(.42*sin(i*1.15)+.14*r())*spread,
    height*i*.155-.04,
    -.88 + .16*i + .12*r()));
  bark(ctx,path,height*.023,.031,10);
  crown(ctx,path[6],.58*spread,tint,maple);
  for(let k=0;k<(maple?6:11);k++) {
    const start = path[1+Math.floor(k*.39)];
    const phi = k*2.4 + r()*.8;
    const dx = cos(phi)*(1.4+r())*spread;
    const dz = (.31+sin(phi)*.78)*spread;
    const q = offset(start,dx,.25*height+r()*.092*height,dz);
    q.z = THREE.MathUtils.clamp(q.z,-.85,.6);
    const a = start.clone().lerp(q,.32).add(V(r()*.49-.21,.27,r()*.33-.13));
    const b = start.clone().lerp(q,.77).add(V(-.17,.15,r()*.38-.18));
    bark(ctx,[start,a,b,q],.072*spread,.018,7);
    for(let j=0;j<4;j++) {
      const p = j<2 ? b : q;
      const angle = phi+j*2.45;
      const end = offset(p,.8*spread*cos(angle),(.44+.91*r())*spread,.52*spread*sin(angle));
      end.z = THREE.MathUtils.clamp(end.z,-.84,.78);
      bark(ctx,[p,offset(p.clone().lerp(end,.5),.08,-.15,.12),end],.023*spread,.007,5);
      crown(ctx,end,(.46+r()*.28)*spread,tint,maple);
    }
  }
}

function shrubs(ctx, lot) {
  const {r} = ctx;
  const sign = -Math.sign(lot.gate);
  const first = r()*.81 - .48;
  const count = r()>.35 ? 3 : 1;
  for(let j=0;j<count;j++) {
    const x = sign*(first+j*1.24);
    if(Math.abs(x-lot.gate)<1.51) continue;
    const base = V(x,-.02,-.68-r()*.22);
    const top = offset(base,r()*.4-.23,1.36+r()*.89,.16+r()*.14);
    const start = base.clone().lerp(top,.59);
    bark(ctx,[base,start,top],.036,.011,6);
    const tint = r()>.7 ? colors.azalea : colors.laurel;
    for(let k=0;k<7;k++) {
      const phi = k*2.4;
      const center = offset(top,.46*cos(phi),-.32+r()*.56,.29*sin(phi));
      bark(ctx,[start,center],.014,.006,4);
      crown(ctx,center,.27+r()*.13,tint);
    }
  }
}

// Only the older block walls carry vines. The stems wrap the capstone,
// then follow the vertical face, with new leaf pairs at the tips.
const vines = {
  2:[3.61,1.265], 4:[-1.22,1.465], 7:[-2.05,1.465],
  11:[2.81,1.465], 13:[-3.47,.865], 14:[-.85,1.265], 17:[1.77,1.465],
};
function climber(ctx, x, top) {
  const {r} = ctx;
  for(let k=-4;k<=4;k++) {
    const start = x+k*.097, sway = r()*.7-.35;
    const path = [V(x,top-.74,-.24),V(start,top+.051,-.18),V(start,top+.035,.044)];
    const count = Math.ceil((.42+r()*.58)*top*14);
    for(let j=1;j<count;j++) {
      const p = V(start+j*.064*sway+.031*sin(j*.97+k),top-j*.057,.056+r()*.018);
      path.push(p);
      for(const sign of [-1,1]) {
        const size = .076+.055*r();
        const stem = V(sign*(.44+r()*.69),-.12-r()*.89,.47*r()).setLength(size);
        frond(ctx,p,stem,size*(.89+r()*.29),r()*.85-.41,r()>.34 ? 11 : 10,
          r()>.83 ? colors.grass : colors.ivy,.68+r()*.54,true);
      }
    }
    bark(ctx,path,.0052,.0019,4);
  }
}

// Grass is concentrated along the joint at the foot of the wall and in
// damp clusters. Small detached leaves lie flush on the verge.
function verge(ctx,lot) {
  const {r} = ctx;
  for(let i=0;i<12;i++) {
    const x = (r()-.5)*lot.width;
    if(Math.abs(x-lot.gate)<1.17) continue;
    const n = 3 + r()*11, h = .021+r()*.133;
    for(let j=0;j<n;j++) {
      const base = V(x+(r()-.5)*.31,.004,.021+r()*.05);
      const stem = V(r()-.5,1,.24+r()*.51).setLength(h*(.43+r()));
      frond(ctx,base,stem,.84*stem.length(),r()*PI,12+Math.floor(r()*4),colors.grass,.51+r()*.7);
    }
    for(let j=0;j<4;j++) {
      const phi = tau*r();
      const p = V(x+(r()-.5)*.47,.0075+r()*.002,.074+r()*.19);
      const stem = V(cos(phi),.024,sin(phi)).setLength(.042+.049*r());
      frond(ctx,p,stem,.86*stem.length(),.04,8+Math.floor(r()*3),r()>.61?colors.grass:colors.autumn,.55+r()*.7);
    }
  }
}

// A few leaves have blown clear of the wet gutter. They sit on the
// straight section, with a slight fold at the midrib and curled tips.
function fallenLeaves(scene,material) {
  const r = rand(19384);
  const geometry = buffer();
  const tints = [0x925227,0xf09238,0x8c832a,0xc24d27,0xd9a636,0xa48041].map(v=>new THREE.Color(v));
  const groups = [
    [-1.91,-1.57,4], [-2.17,.52,3], [1.84,1.09,3], [-1.65,1.82,2],
    [-2.09,3.93,4], [-1.82,4.48,4], [2.15,4.9,2], [-1.43,5.26,2],
    [1.87,6.19,4], [-1.86,7.2,7], [-2.15,7.94,2], [-1.12,8.29,3],
    [-.65,6.48,1], [-.74,2.65,1], [1.97,8.61,4],
  ];
  for(const [cx,s,count] of groups) {
    for(let k=0;k<count;k++) {
      const x = cx+(r()-.5)*.31, z = -s+(r()-.5)*.74;
      const y = (Math.abs(x)>1.937 ? .012 : .007) + r()*.0017;
      const angle = r()*tau, a = sin(angle), b = cos(angle);
      const id = r()>.72 ? 11 : 8+Math.floor(r()*3);
      const tint = tints[Math.floor(r()*tints.length)];
      const length = .052+r()*.068, width = length*(id===11 ? 1 : .65+r()*.31);
      const curl = .002+.005*r();
      const first = geometry.position.length/3;
      for(let j=0;j<3;j++) for(let i=0;i<3;i++) {
        const u = (i-1)*width*.5, v = (j-1)*length*.5;
        const h = curl*((j===2 ? .71 : 0)+Math.abs(i-1)*.44);
        geometry.position.push(x-a*u+b*v,y+h,z+b*u+a*v);
        const n = V(a*(i-1)*.11-b*(j-1)*.071,1,-b*(i-1)*.11-a*(j-1)*.071).normalize();
        geometry.normal.push(n.x,n.y,n.z);
        const brightness = .67+.27*j-.13*i;
        geometry.color.push(tint.r*brightness,tint.g*brightness,tint.b*brightness);
        geometry.uv.push((id%4)*.25+.001+.124*i,.251+.124*j);
        if(i && j) {
          const p = first+j*3+i;
          geometry.index.push(p-4,p-3,p,p-4,p,p-1);
        }
      }
    }
  }
  geometry.attach(scene,material);
}

// Distinct silhouettes placed individually along the lane. Entries use local
// frontage coordinates to avoid gates, the pole arms and the central skylight.
const planting = {
  left: {
    0:['pine',-2.7,6.9], 1:['broad',-.91,6.5], 2:['maple',2.95,3.7],
    3:['pine',1.21,6.55], 4:['broad',-.57,5.78], 5:['broad',2.2,7.73],
    7:['pine',-1.9,6.4], 8:['broad',.86,8.45],
  },
  right: {
    0:['broad',-.62,7.8], 1:['pine',2.03,6.11], 2:['broad',.48,5.65],
    3:['broad',-3.2,7.53], 4:['maple',-2.1,4.05], 5:['pine',-.87,6.25],
    6:['broad',-2.13,7.1], 8:['pine',-1.6,6.5], 9:['broad',-.14,7.82],
  },
};

export function buildVegetation(scene) {
  const map = new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL ?? './'}surfaces/branchlets.png`);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  const leaves = new THREE.MeshStandardMaterial({
    name:'Garden leaves', map, vertexColors:true, alphaTest:.36,
    side:THREE.DoubleSide, roughness:.755, metalness:0, envMapIntensity:.68,
  });
  const trunks = mat('bark',0x674d39,.91);
  for(const lot of lots) {
    const g = lotGroup(scene,lot);
    const ctx = {r:rand(1753+lot.side*517+lot.index*89),wood:buffer(),leaf:buffer()};
    const tree = planting[lot.side<0?'left':'right'][lot.index];
    if(tree) {
      const [species,x,h] = tree;
      if(species==='pine') pine(ctx,x,h,-lot.side);
      else broadleaf(ctx,x,h,species==='maple');
    }
    shrubs(ctx,lot);
    // Keep the low canopy behind the solid part of each boundary wall.
    for(const {position} of [ctx.wood,ctx.leaf]) {
      for(let i=0;i<position.length;i+=3) {
        const t = THREE.MathUtils.smoothstep(position[i+1],1.4,2.12);
        if(position[i+2]>-.23) position[i+2] = -.23 + (position[i+2]+.23)*(.12+.88*t);
      }
    }
    verge(ctx,lot);
    const vine = vines[lot.index+(lot.side>0 ? 10 : 0)];
    if(vine) climber(ctx,...vine);
    ctx.wood.attach(g,trunks);
    ctx.leaf.attach(g,leaves);
  }
  fallenLeaves(scene,leaves);
}
