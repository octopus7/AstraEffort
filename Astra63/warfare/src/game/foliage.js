import * as T from 'three';
import { missions, rules } from './rules.js';

// The different parts of a canopy have their own colours. From above this
// preserves the individual whorls and the outline of adjacent tree crowns.
const BIOMES = {
  coast: {
    pine: [0x104839,0x176446,0x278647,0x62ad3a,0xbadc43],
    leaf: [0x396622,0x649d20,0xa2ca28,0xd8e944],
    warm: [0x357847,0x6ba338,0x99d236,0xc4e95b],
    brush:[0x255d37,0x55972c,0x91c72b,0xcfe946],
    tufts:[0x6f9f25,0xa5c92a,0xd0df33,0xe7ec54],
    stone:[0x676376,0xa39490,0xd7c6ac],
    flowers:[0xfff9e5,0xfff9e5,0xffd031,0xff8051], pineFraction:.62
  },
  grove: {
    pine: [0x0c403c,0x145c47,0x247d4e,0x4fa044,0x9bc947],
    leaf: [0x265c35,0x438030,0x77b336,0xbbd944],
    warm: [0x9a452a,0xcb6826,0xf19a25,0xffcb38],
    brush:[0x224d3a,0x427a38,0x77b53b,0xbfd648],
    tufts:[0x4f862f,0x84bc32,0xb3d738,0xe4da46],
    stone:[0x515b72,0x878989,0xbab19c],
    flowers:[0xfff8dc,0xffd03e,0xffab2c,0xff7950], pineFraction:.71
  },
  mesa: {
    leaf: [0x695234,0x7d7937,0xa6a335,0xced05e],
    warm: [0x843d2b,0xb35429,0xe87732,0xfbb348],
    brush:[0x315850,0x52815d,0x86a758,0xbac66b],
    tufts:[0xa35727,0xd68728,0xeeb144,0xffd881],
    stone:[0x625467,0x8b7778,0xbb9e86],
    flowers:[0xffe4b5,0xffcb41,0xff8053,0xe95636], pineFraction:0
  },
  highland: {
    pine: [0x174051,0x1d5560,0x287877,0x56a48a,0x9bcc9e],
    leaf: [0x2f6557,0x49905f,0x80bb6c,0xb9dc81],
    warm: [0x376b67,0x579779,0x95c992,0xc7e9af],
    brush:[0x275759,0x448366,0x74ac7a,0xb7d68a],
    tufts:[0x4d8976,0x7bb97d,0xb0d476,0xe4e798],
    stone:[0x566581,0x8998aa,0xd0d8d7],
    flowers:[0xfffafa,0xfffbda,0xbeb0fa,0xffcc46], pineFraction:.84
  }
};

const TAU = 2*Math.PI;
const bark = [0x71432b,0x985b36,0xb87d47];
const snow = [0x9fbed5,0xc7dfea,0xecf6ff];
const linear = new Map();

// Do not advance the simulation PRNG, even when a map is rebuilt for replay.
function randomStream(seed) {
  let state = seed | 0;
  return () => {
    let n = state += 0x6d2b79f5;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

// Bake the small facets into cells. Only the final compact buffers reach
// WebGL. A tree, a petal and a grass blade never need their own draw calls.
class Cell {
  constructor(casts) {
    this.casts=casts;
    this.xyz=[];
    this.rgb=[];
    this.bend=[];
  }
  face(a,b,c,tint,gain=1) {
    let color=linear.get(tint);
    if (!color) {
      color=new T.Color(tint).multiplyScalar(255).toArray();
      linear.set(tint,color);
    }
    const r=Math.min(255,Math.round(color[0]*gain));
    const g=Math.min(255,Math.round(color[1]*gain));
    const v=Math.min(255,Math.round(color[2]*gain));
    // Optional vertex gains soften the edge between two tiers while keeping
    // planar normals. The lower fringe of each branch is in its own shade.
    if(a[4]!==undefined || b[4]!==undefined || c[4]!==undefined) {
      for(const p of [a,b,c]) {
        const f=p[4]??1;
        this.rgb.push(Math.min(255,r*f),Math.min(255,g*f),Math.min(255,v*f));
      }
    } else this.rgb.push(r,g,v,r,g,v,r,g,v);
    this.xyz.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    this.bend.push(a[3]||0,b[3]||0,c[3]||0);
  }
  geometry() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Uint8BufferAttribute(this.rgb,3,true));
    g.setAttribute('bend',new T.Uint8BufferAttribute(this.bend,1,true));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    g.boundingSphere.radius+=.15;
    return g;
  }
}

// A vertex is [x,y,z,wind weight]. Using the same vertex at ring seams
// keeps the tiers joined while the foliage sways.
function ring(x,y,z,rx,rz,n,phase,bend) {
  const points=[];
  for (let i=0;i<n;i++) {
    const a=phase+TAU*i/n;
    points.push([x+rx*Math.sin(a),y,z+rz*Math.cos(a),bend]);
  }
  return points;
}

function join(cell,lower,upper,tint,rnd,gain=1) {
  for(let i=0;i<lower.length;i++) {
    const j=(i+1)%lower.length;
    const light=gain*(.86+rnd()*.25);
    cell.face(lower[i],lower[j],upper[j],tint,light);
    cell.face(lower[i],upper[j],upper[i],tint,light*(1+rnd()*.1));
  }
}

function fan(cell,base,tip,tint,rnd,gain=1,reverse=false) {
  for(let i=0;i<base.length;i++) {
    const j=(i+1)%base.length;
    cell.face(base[reverse?j:i],base[reverse?i:j],tip,tint,gain*(.9+rnd()*.19));
  }
}

function trunk(cell,rnd,x,y,z,r,h,phase) {
  const foot=ring(x,y-.023,z,r*.235,r*.212,6,phase,0);
  const neck=ring(x,y+.28*h,z,r*.148,r*.133,6,phase+.092,9);
  const fork=ring(x+.06*r,y+.598*h,z-.052*r,r*.07,r*.078,6,phase+.185,42);
  join(cell,foot,neck,bark[1],rnd);
  join(cell,neck,fork,bark[0],rnd);
  for(let i=0;i<6;i+=2) {
    const a=phase+TAU*(i+.48)/6, spread=r*(.34+rnd()*.15);
    const toe=[x+spread*Math.sin(a),y-.009,z+spread*Math.cos(a)];
    const knee=[x+.16*r*Math.sin(a),y+.179*h,z+.16*r*Math.cos(a),5];
    cell.face(foot[i],toe,knee,bark[1]);
    cell.face(toe,foot[i+1],knee,bark[2],.87);
  }
}

function fir(cell,rnd,x,y,z,r,h,palette,frost) {
  const phase=rnd()*TAU, lean=r*(rnd()-.5)*.29;
  trunk(cell,rnd,x,y,z,r,h,phase);
  const n=12;
  for(let k=0;k<3;k++) {
    const base=[.302,.478,.664][k], height=[.367,.334,.336][k];
    const radius=r*[1,.805,.557][k], angle=phase+k*.706;
    const low=ring(x+lean*base,y+h*base,z,radius,radius*.968,n,angle,255*base*base);
    const mid=ring(x+lean*(base+.19),y+h*(base+height*.413),z,radius*.596,
      radius*.61,n,angle+.074,255*(base+.16)**2);
    for(let i=0;i<n;i++) {
      // Staggered low tips, with shallow valleys between them.
      const reach=(i%2?.868:1)*(.931+.119*rnd());
      low[i][0]=x+(low[i][0]-x)*reach;
      low[i][2]=z+(low[i][2]-z)*reach;
      low[i][1]+=height*h*((i%2?.098:-.053)+.067*(rnd()-.5));
      mid[i][1]+=height*h*.1*(rnd()-.5);
      low[i][4]=i%2?.712:.968;
      mid[i][4]=.915;
    }
    const tip=[x+lean*(base+height),y+h*(base+height),z,255*(base+height)**2,1.185];
    fan(cell,low,[x,y+h*(base+.071),z,255*base*base],palette[k],rnd,.72,true);
    join(cell,low,mid,frost&&k===2?snow[1]:palette[k+1],rnd);
    fan(cell,mid,tip,frost&&k>0?snow[2]:palette[k+2],rnd,1.045);
  }
}

function crown(cell,rnd,x,y,z,r,h,palette,light,bend) {
  const n=6, angle=rnd()*TAU;
  const low=ring(x,y-h*.51,z,r*.762,r*.79,n,angle,bend*.71);
  const wide=ring(x,y+.024*h,z,r,r*.965,n,angle+.408,bend);
  const high=ring(x,y+h*.638,z,r*.67,r*.633,n,angle+.81,bend*1.1);
  for(const p of wide) {
    p[1]+=h*.317*(rnd()-.5);
    p[4]=.825;
  }
  for(const p of high) {
    p[1]+=h*.198*(rnd()-.5);
    p[4]=1.108;
  }
  fan(cell,low,[x,y-h*.93,z,bend*.61],palette[0],rnd,light,true);
  join(cell,low,wide,palette[1],rnd,light);
  join(cell,wide,high,palette[2],rnd,light);
  fan(cell,high,[x+.089*r,y+h,z-.067*r,bend*1.18],palette[3],rnd,light);
}

function broadleaf(cell,rnd,x,y,z,r,h,palette,arid) {
  const phase=rnd()*TAU;
  trunk(cell,rnd,x,y,z,r,h,phase);
  // Visible forks beneath a crown composed of overlapping, offset lobes.
  for(let i=0;i<4;i++) {
    const a=phase+i*TAU/4, dx=r*Math.sin(a), dz=r*Math.cos(a);
    const forkY=.574+rnd()*.137;
    const start=ring(x,y+h*.277,z,r*.109,r*.108,5,a,9);
    const end=ring(x+dx*.505,y+h*forkY,z+dz*.505,r*.062,r*.062,5,a,77);
    join(cell,start,end,bark[1],rnd,.925);
    crown(cell,rnd,x+dx*.532,y+h*forkY,z+dz*.532,r*(.534+rnd()*.139),
      h*(arid?.228:.246),palette,.806+.214*rnd(),117);
  }
  crown(cell,rnd,x+.036*r,y+h*(arid?.75:.71),z-.064*r,r*.745,
    h*(arid?.25:.29),palette,1.098,187);
}

// Split each leaf along its central fold. Ground leaves and flowers are
// deliberately wider than blades of grass so they read at the RTS camera.
function leaf(cell,x,y,z,a,len,w,h,tint,gain,bend,curl) {
  const s=Math.sin(a), c=Math.cos(a);
  const root=[x,y,z], tip=[x+s*len,y+h,z+c*len,bend];
  const dx=x+s*len*.526, dz=z+c*len*.526, dy=y+h*.59+curl;
  const left=[dx-c*w,dy,dz+s*w,bend*.43];
  const right=[dx+c*w,dy,dz-s*w,bend*.43];
  const rib=[dx,dy+w*.38,dz,bend*.562];
  cell.face(root,left,rib,tint,gain);
  cell.face(rib,left,tip,tint,gain*1.076);
  cell.face(root,rib,right,tint,gain*.798);
  cell.face(rib,tip,right,tint,gain*.916);
}

function shrub(cell,rnd,x,y,z,r,palette,arid) {
  const phase=rnd()*TAU;
  const n=arid?10:12;
  for(let i=0;i<n;i++) {
    const t=i/n;
    const len=r*(1.035-.6*t)*(.853+rnd()*.202);
    const h=r*(.231+t*(arid?1.2:.685))*(.916+rnd()*.151);
    const tone=palette[Math.min(3,Math.floor(t*3.5+rnd()*.621))];
    leaf(cell,x,y+.012,z,phase+i*2.4,len,r*(arid?.169:.293)*(1-.328*t),h,
      tone,.944+rnd()*.145,39,arid?0:r*.123);
  }
}

function tuft(cell,rnd,x,y,z,r,palette) {
  const n=3+Math.floor(rnd()*3), phase=TAU*rnd();
  for(let i=0;i<n;i++) {
    const a=phase+i*2.401, c=Math.cos(a), s=Math.sin(a);
    const len=r*(.528+rnd()*.5), width=r*(.274+rnd()*.144);
    const tip=[x+s*len,y+Math.min(.174,r*(.425+rnd()*.481)),z+c*len,45,1.235];
    const base=[x+s*r*.246,y+r*.272,z+c*r*.246,9];
    const l=[x-c*width,y+.003,z+s*width,0,.701], q=[x+c*width,y+.003,z-s*width,0,.701];
    const tint=palette[(i+Math.floor(rnd()*3))%4];
    cell.face(base,l,tip,tint,1.17);
    cell.face(base,tip,q,tint,.82);
  }
}

function bloom(cell,rnd,x,y,z,r,tint) {
  const phase=rnd()*TAU;
  const h=y+r*.591;
  const base=[x,h,z,22], top=[x,h+r*.323,z,26];
  const core=ring(x,h+r*.194,z,.347*r,.347*r,5,phase,22);
  fan(cell,core,top,0xffbf18,rnd,1);
  for(let i=0;i<5;i++) {
    const a=phase+i*TAU/5, s=Math.sin(a), c=Math.cos(a);
    const xx=x+s*r*.691, zz=z+c*r*.691, yy=h+.205*r;
    const left=[xx-.377*r*c,yy,zz+.377*r*s,28];
    const right=[xx+.377*r*c,yy,zz-.377*r*s,28];
    const tip=[x+s*r,h+.263*r,z+c*r,32];
    cell.face(base,left,tip,tint);
    cell.face(base,tip,right,tint,.951);
    cell.face([x,y,z],core[(i+1)%5],core[i],0x598b32);
  }
}

// Tiny mounds of folded leaves break up the field borders. The near-flat
// growth on passable cells stays below the skirts of a placed building.
function groundcover(cell,rnd,x,y,z,r,palette) {
  const phase=rnd()*TAU;
  for(let i=0;i<8;i++) {
    const length=r*(i<5?.846:.539)*(.91+.172*rnd());
    const h=i<5?.052:.123;
    leaf(cell,x,y+.009,z,phase+2.4*i,length,r*(i<5?.284:.255),h,
      palette[i<5?i%2:2+i%2],1,23,.02);
  }
}

function pebble(cell,rnd,x,y,z,r,colors) {
  const a=rnd()*TAU, h=r*(.46+rnd()*.46);
  const base=ring(x,y-.012,z,r,r*.8,5,a,0);
  const bevel=ring(x+r*.07,y+h*.748,z-r*.117,r*.706,r*.551,5,a+.282,0);
  for(const p of bevel) p[1]+=h*.196*(rnd()-.5);
  join(cell,base,bevel,colors[1],rnd,.877);
  fan(cell,bevel,[x-r*.1,y+h,z-r*.016],colors[2],rnd);
}

// Exclude the starting footprints and interactive props. Small, walkable
// accents elsewhere stay below ankle height and never enter the simulation.
function clearings(map) {
  const boxes=[];
  function exclude(at,w,d) {
    if(at) boxes.push({x:at.x,z:at.z,rx:w/2,rz:d/2});
  }
  function footprint(at,kind) {
    const info=rules[kind];
    exclude(at,info?.w??2,info?.d??2);
  }
  footprint(map.home,'hq');
  footprint(map.suggested,missions[map.id]?.facility);
  for(const obj of map.spawns??[]) footprint(obj,obj.kind);
  for(const v of map.veins??[]) exclude(v,(v.r??1.65)*2,(v.r??1.65)*2);
  for(const site of map.sites??[]) {
    const size=site.kind==='wreck'?3.65:site.kind==='relay'?2.75:1.88;
    exclude(site,size,size);
  }
  for(const bridge of map.bridges??[]) exclude(bridge,bridge.w+.56,bridge.d+.56);
  return (x,z,pad)=>{
    for(const b of boxes) {
      if(Math.abs(x-b.x)<b.rx+pad && Math.abs(z-b.z)<b.rz+pad) return false;
    }
    return true;
  };
}

// Distances are measured to tile edges, rather than tile centres. They
// leave the rounded shoreline, road shoulders and cliff lips unobstructed.
function margins(map,x,z) {
  const xx=Math.floor(x),zz=Math.floor(z);
  let grove=9, outside=9, road=9, hard=9, plateau=9;
  let nearest=9, along=0;
  for(let j=zz-2;j<=zz+2;j++) for(let i=xx-2;i<=xx+2;i++) {
    const tile=i<0||j<0||i>=map.w||j>=map.h?3:map.tiles[j*map.w+i];
    const dx=Math.max(i-x,x-i-1,0), dz=Math.max(j-z,z-j-1,0);
    const d=dx*dx+dz*dz;
    if(tile===5) grove=Math.min(grove,d);
    else outside=Math.min(outside,d);
    if(tile===1) road=Math.min(road,d);
    if(tile===3||tile===4||tile===6) hard=Math.min(hard,d);
    if(tile!==4) plateau=Math.min(plateau,d);
    if(tile!==0 && tile!==2 && d<nearest) {
      nearest=d;
      along=Math.atan2(Math.min(Math.max(x,i),i+1)-x,z-Math.min(Math.max(z,j),j+1));
    }
  }
  return {grove:Math.sqrt(grove),edge:Math.sqrt(outside),road:Math.sqrt(road),
    hard:Math.sqrt(hard),plateau:Math.sqrt(plateau),along};
}

function contactPatches() {
  const positions=[], rgba=[], indices=[];
  function add(x,y,z,r,strength) {
    const first=positions.length/3;
    positions.push(x,y+.013,z);
    rgba.push(9,17,12,Math.round(strength*255));
    for(let i=0;i<8;i++) {
      const a=TAU*i/8;
      positions.push(x+r*Math.sin(a),y+.013,z+r*.873*Math.cos(a));
      rgba.push(9,17,12,0);
      indices.push(first,first+i+1,first+(i+1)%8+1);
    }
  }
  function build() {
    if(!indices.length) return null;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Uint8BufferAttribute(rgba,4,true));
    g.setIndex(indices);
    const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const mesh=new T.Mesh(g,mat);
    mesh.name='Plant contacts';
    return mesh;
  }
  return {add,build};
}

function populate(map,terrain,batch,contact) {
  const {w,h,tiles,biome}=map, land=BIOMES[biome]??BIOMES.coast;
  const arid=biome==='mesa';
  const rand=randomStream(map.seed^0x4fd6be2b);
  const art=randomStream(map.seed^0x61bf2139);
  const fringeLayout=randomStream(map.seed^0x142db7c1);
  const open=clearings(map);
  const trees=[], undergrowth=[], meadow=[];
  const occupied=new Array(w*h);
  const phase=rand()*TAU;
  const field=(x,z)=>Math.sin(x*.247+z*.159+phase)+Math.sin(z*.434-x*.186-phase);
  const stats={trees:0,conifers:0,groveTrees:0,plateauTrees:0,shrubs:0,blooms:0,tufts:0,stones:0,rosettes:0};

  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const tile=tiles[j*w+i];
    if(tile===1 || tile===3 || tile===6) continue;
    const x=i+.17+.66*rand(), z=j+.17+.66*rand();
    if(tile===4) {
      // Positive flat spots only, never on the lip or on alpine peaks.
      if(!terrain?.surfaceAt || rand()>.215) continue;
      const y=terrain.surfaceAt(x,z);
      if(!(y>0)) continue;
      const tree=rand()<(arid?.28:.473), r=tree?.56+.277*rand():.299+.17*rand();
      const test=r*.787;
      if([terrain.surfaceAt(x-test,z),terrain.surfaceAt(x+test,z),
        terrain.surfaceAt(x,z-test),terrain.surfaceAt(x,z+test)].some(v=>v!==y)) continue;
      // Also check the grid's diagonal corners. A rounded lip can have
      // enough flat room for the trunk but not for the edge of its shadow.
      const limit=Math.max(.05,margins(map,x,z).plateau-.076);
      if(tree) trees.push({x,y,z,r,score:rand()*.49,cliff:true,maxCrown:limit/1.246});
      else undergrowth.push({x,y,z,r:Math.min(r,limit/1.18)});
      continue;
    }
    if(tile===5) {
      const d=margins(map,x,z);
      const room=Math.min(d.hard-.37,d.road-.52,d.edge+.367);
      const r=Math.min(room,.807+rand()*.428);
      if(r>.533 && open(x,z,r+.18)) {
        trees.push({x,y:0,z,r,score:rand()+.245*d.edge,cliff:false,
          maxCrown:Math.min(d.hard-.28,d.road-.505,d.edge+.527)});
      }
      const radius=Math.min(.287+.35*rand(),d.hard-.372,d.road-.527,d.edge+.12);
      if(radius>.203) undergrowth.push({x,y:0,z,r:radius});
      continue;
    }
    if((tile!==0 && tile!==2) || rand()>.39) continue;
    const d=margins(map,x,z);
    const margin=Math.min(d.road-.561,d.hard-.368);
    if(margin<.23 || !open(x,z,.532)) continue;
    const near=Math.min(d.grove,d.hard,d.road);
    const fringe=near<2.124;
    const chance=(fringe?.324:.054)*(tile===2?.585:1)*(1+.216*field(x,z));
    if(rand()*.39<chance) meadow.push({x,z,tile,margin:Math.min(margin,.619),fringe,along:d.along});
  }

  // Select larger trees before edge saplings. The local grid bounds this
  // variable-radius spacing pass even on a nearly solid forest map.
  function nearest(x,y,z) {
    let best=9;
    const xi=Math.floor(x), zi=Math.floor(z);
    for(let j=Math.max(0,zi-3);j<=Math.min(h-1,zi+3);j++) {
      for(let i=Math.max(0,xi-3);i<=Math.min(w-1,xi+3);i++) {
        const t=occupied[j*w+i];
        if(t && Math.abs(y-t.y)<.75) best=Math.min(best,Math.hypot(t.x-x,t.z-z)-t.r);
      }
    }
    return best;
  }
  trees.sort((a,b)=>b.score-a.score);
  for(const tree of trees) {
    const {x,y,z,r,cliff}=tree;
    if(nearest(x,y,z)<r*(arid?1.08:.882)) continue;
    occupied[Math.floor(z)*w+Math.floor(x)]=tree;
    const cell=batch(x,z,true);
    const patch=field(x,z);
    const conifer=!arid && rand()<land.pineFraction+.199*patch+(cliff?.087:0);
    // Clumps share the same scale field, with smaller saplings on the
    // margins. Keep oversized crowns back from roads and occupied sites.
    const scale=1.117+.124*Math.sin(.367*x+.261*z+phase);
    const spread=Math.min(tree.maxCrown,cliff?r*1.081:r*scale*(conifer?1:1.12));
    if(conifer) {
      const height=Math.min(4.53,spread*(3.308+rand()*.626));
      fir(cell,art,x,y,z,spread,height,land.pine,biome==='highland' && rand()<.636);
      stats.conifers++;
    } else {
      const height=Math.min(4.195,spread*(arid?1.512+rand()*.655:2.446+rand()*.505));
      const autumn=biome==='grove'?patch<-.236:rand()<(arid?.426:.256);
      broadleaf(cell,art,x,y,z,spread,height,autumn?land.warm:land.leaf,arid);
    }
    contact(x,y,z,cliff?spread*.752:spread*1.139,.514);
    stats.trees++;
    if(cliff) stats.plateauTrees++;
    else stats.groveTrees++;
  }

  function posy(cell,x,y,z,r) {
    const tint=land.flowers[Math.floor(art()*land.flowers.length)];
    const phase=TAU*art();
    const count=art()>.43?3:2;
    groundcover(cell,art,x,y,z,r*2.13,land.brush);
    for(let i=0;i<count;i++) {
      const a=phase+i*2.2;
      const dx=x+Math.sin(a)*r*1.024, dz=z+Math.cos(a)*r*1.024;
      bloom(cell,art,dx,y+.019,dz,r*(.849+.245*art()),tint);
      stats.blooms++;
    }
    contact(x,y,z,2.31*r,.341);
  }
  for(const {x,y,z,r} of undergrowth) {
    const gap=nearest(x,y,z);
    if(gap<-.35 || (gap<.187&&rand()<.563) || !open(x,z,r+.118)) continue;
    const cell=batch(x,z,false);
    if(rand()<(arid?.289:.133)) {
      pebble(cell,art,x,y,z,r*.903,land.stone);
      stats.stones++;
    } else {
      const palette=rand()<.127?land.warm:land.brush;
      if(art()<.34 && !arid) {
        crown(cell,art,x,y+.357*r,z,r,.722*r,palette,.967,22);
        shrub(cell,art,x-.214*r,y+.241*r,z+.217*r,r*.791,palette,arid);
      } else shrub(cell,art,x,y,z,r,palette,arid);
      stats.shrubs++;
      if(rand()<.166 && !y) posy(cell,x+r*.38,y,z+r*.33,.168);
    }
    contact(x,y,z,r*1.147,.378);
  }

  // Let the clusters follow the tangent of the nearest road, forest or
  // cliff. Validate the satellites individually on bends and junctions.
  function satellite(x,z,r) {
    if(x<0 || z<0 || x>=w || z>=h || !open(x,z,r+.173)) return false;
    const tile=tiles[Math.floor(z)*w+Math.floor(x)];
    if(tile!==0 && tile!==2) return false;
    const d=margins(map,x,z);
    return d.hard>.37+r && d.road>.52+r;
  }
  function clump(cell,x,z,r) {
    groundcover(cell,art,x,0,z,r,land.brush);
    contact(x,0,z,r*1.136,.326);
    stats.rosettes++;
  }
  for(const {x,z,tile,margin,fringe,along} of meadow) {
    const cell=batch(x,z,false), roll=fringeLayout();
    const stoneChance=tile===2?.719:arid?.292:fringe?.131:.073;
    const angle=(fringe?along:TAU*fringeLayout())+Math.PI*(fringeLayout()<.5?0:1)
      +(fringeLayout()-.5)*1.234;
    const dx=Math.cos(angle),dz=Math.sin(angle);
    if(roll<stoneChance) {
      const size=.102+.113*art();
      pebble(cell,art,x,0,z,size,land.stone);
      if(margin>.351) {
        pebble(cell,art,x+size*1.205*dx,0,z+size*1.205*dz,.602*size,land.stone);
        stats.stones++;
      }
      contact(x,0,z,size*1.62,.37);
      stats.stones++;
    } else if(tile===0 && roll>(fringe?.805:.925)) {
      posy(cell,x,0,z,Math.min(margin*.427,.172+.048*art()));
    } else if(tile===0 && roll>(fringe?.593:.848)) {
      clump(cell,x,z,Math.min(margin,.322+.197*art()));
    } else {
      const size=Math.min(margin,.185+.122*art());
      tuft(cell,art,x,0,z,size,land.tufts);
      contact(x,0,z,size*1.158,.23);
      stats.tufts++;
    }
    const n=tile===2?0:fringe?2+Math.floor(fringeLayout()*3):1+Math.floor(fringeLayout()*2);
    for(let k=0;k<n;k++) {
      const d=(.399+.192*fringeLayout()+.46*(k>>1))*(k%2?-1:1);
      const shear=(fringeLayout()-.5)*.607;
      const xx=x+dx*d-dz*shear, zz=z+dz*d+dx*shear;
      if(fringe && !k && fringeLayout()<.342 && satellite(xx,zz,.299)) {
        clump(cell,xx,zz,.24+.059*art());
      } else if(satellite(xx,zz,.212)) {
        const size=.134+.091*art();
        tuft(cell,art,xx,0,zz,size,land.tufts);
        contact(xx,0,zz,size*1.113,.183);
        stats.tufts++;
      }
    }
  }
  return stats;
}

// The visible material and shadow pass use precisely the same wind field.
// Root vertices have a zero weight. Updates touch one uniform per frame.
function breeze(material,time) {
  material.onBeforeCompile=shader=>{
    shader.uniforms.foliageTime=time;
    shader.vertexShader='uniform float foliageTime;\nattribute float bend;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float breeze = sin(foliageTime * 1.68 + dot(position.xz, vec2(.38, .27)));
        float gust = cos(foliageTime * .87 - dot(position.xz, vec2(.49, -.17)));
        transformed.xz += bend * vec2(.069 * breeze + .035 * gust, .046 * gust);
      `);
  };
  material.customProgramCacheKey=()=> 'warfare-foliage-wind-v1';
  return material;
}

export function createFoliage(scene,map,terrain) {
  const root=new T.Group();
  root.name='Foliage';
  const time={value:0};
  const cells=new Map(), contacts=contactPatches();
  const canopy=breeze(new T.MeshStandardMaterial({vertexColors:true,roughness:.963}),time);
  const small=breeze(new T.MeshStandardMaterial({vertexColors:true,roughness:.99,side:T.DoubleSide}),time);
  const depth=breeze(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),time);
  const materials=[canopy,small,depth];
  function batch(x,z,casts) {
    const size=casts?15:19;
    const key=(casts?'Canopy ':'Understory ')+Math.floor(x/size)+' '+Math.floor(z/size);
    if(!cells.has(key)) cells.set(key,new Cell(casts));
    return cells.get(key);
  }
  root.userData.counts=populate(map,terrain,batch,contacts.add);
  for(const [name,cell] of cells) {
    if(!cell.xyz.length) continue;
    const mesh=new T.Mesh(cell.geometry(),cell.casts?canopy:small);
    mesh.name=name;
    mesh.castShadow=cell.casts;
    mesh.receiveShadow=true;
    if(cell.casts) mesh.customDepthMaterial=depth;
    mesh.matrixAutoUpdate=false;
    root.add(mesh);
  }
  cells.clear();
  const shade=contacts.build();
  if(shade) {
    materials.push(shade.material);
    root.add(shade);
  }
  scene.add(root);
  let disposed=false;
  return {
    update(seconds) { time.value=Number.isFinite(seconds)?seconds:0; },
    dispose() {
      if(disposed) return;
      disposed=true;
      root.removeFromParent();
      for(const mesh of root.children) mesh.geometry.dispose();
      root.clear();
      for(const material of materials) material.dispose();
    }
  };
}
