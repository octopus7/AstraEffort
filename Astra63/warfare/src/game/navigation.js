// Simulation-only, in metres. A grid vertex is a possible centre for an
// agent, never a replacement for continuous collision testing.
const STEP = .5, BIN = 4, EPS = 1e-7;
const SHORTCUT_PERIOD = .28;
const {abs, floor, ceil, sqrt, min, max, round} = Math;
const clamp = (v,lo,hi) => min(hi,max(lo,v));
const sq = n => n*n;
const walkable = t => t===0 || t===1 || t===2 || t===6;
const HALF=STEP/2;
const shiftX=[0,HALF,0,HALF,-HALF,HALF,-HALF];
const shiftZ=[0,0,HALF,HALF,HALF,-HALF,-HALF];
const nodeX = (k,cols,offset) => (k%cols)*STEP+shiftX[offset[k]];
const nodeZ = (k,cols,offset) => floor(k/cols)*STEP+shiftZ[offset[k]];

function rect(x0,z0,x1,z1) {
  return {x0,z0,x1,z1,r:0,stamp:0};
}
function circle(x,z,r) {
  return {x0:x,z0:z,x1:x,z1:z,r,stamp:0};
}
function dist2(o,x,z) {
  const dx=max(o.x0-x,0,x-o.x1), dz=max(o.z0-z,0,z-o.z1);
  return dx*dx+dz*dz;
}

// Coalesce blocks of tiles. The open area and even the one-tile indentations
// in a coastline stay identical to the source map.
function terrainShapes({w,h,tiles}) {
  const out=[];
  let above=new Map();
  for(let z=0;z<h;z++) {
    const row=new Map();
    for(let x=0;x<w;) {
      if (walkable(tiles[z*w+x])) {x++;continue;}
      const start=x;
      while(x<w && !walkable(tiles[z*w+x])) x++;
      const key=start*(w+1)+x;
      let box=above.get(key);
      if (box) box.z1++;
      else {box=rect(start,z,x,z+1);out.push(box);}
      row.set(key,box);
    }
    above=row;
  }
  return out;
}

function pointToSegment2(px,pz,x,z,dx,dz,inv) {
  const u=px-x, v=pz-z, t=clamp((u*dx+v*dz)*inv,0,1);
  return sq(u-t*dx)+sq(v-t*dz);
}

// Exact test of a swept circle against a circle or rectangle. For a disjoint
// segment and rectangle, one of the two closest features must be a vertex.
function intersects(o,x,z,X,Z,dx,dz,inv,r) {
  const d=r+o.r;
  if(max(x,X)<=o.x0-d || min(x,X)>=o.x1+d ||
     max(z,Z)<=o.z0-d || min(z,Z)>=o.z1+d) return false;
  const limit=d*d;
  if(o.r>0) return pointToSegment2(o.x0,o.z0,x,z,dx,dz,inv)<limit;
  if(dist2(o,x,z)<limit || dist2(o,X,Z)<limit) return true;
  const axis=abs((o.x0+o.x1-2*x)*dz-(o.z0+o.z1-2*z)*dx);
  const span=(o.x1-o.x0)*abs(dz)+(o.z1-o.z0)*abs(dx);
  if(axis<=span && max(x,X)>=o.x0 && min(x,X)<=o.x1 &&
      max(z,Z)>=o.z0 && min(z,Z)<=o.z1) return true;
  return pointToSegment2(o.x0,o.z0,x,z,dx,dz,inv)<limit ||
    pointToSegment2(o.x0,o.z1,x,z,dx,dz,inv)<limit ||
    pointToSegment2(o.x1,o.z0,x,z,dx,dz,inv)<limit ||
    pointToSegment2(o.x1,o.z1,x,z,dx,dz,inv)<limit;
}

// Indexed heap with one entry per open node. All buffers are reused between
// searches, so multiple orders in a single simulation step don't churn GC.
class Frontier {
  constructor(n) {
    this.nodes=new Int32Array(n);
    this.index=new Int32Array(n);
    this.key=new Float64Array(n);
    this.g=new Float64Array(n);
    this.prev=new Int32Array(n);
    this.seen=new Uint32Array(n);
    this.epoch=0;
  }
  start() {
    if (++this.epoch>0xffffffff) {this.seen.fill(0);this.epoch=1;}
    this.size=0;
  }
  offer(node,parent,cost,priority) {
    const {index,nodes,key,seen,epoch}=this;
    let i=seen[node]===epoch ? index[node] : this.size++;
    seen[node]=epoch;
    this.prev[node]=parent;
    this.g[node]=cost;
    key[node]=priority;
    while(i>0) {
      const p=(i-1)>>1, above=nodes[p];
      if(key[above]<=priority) break;
      nodes[i]=above;
      index[above]=i;
      i=p;
    }
    nodes[i]=node;
    index[node]=i;
  }
  take() {
    const {nodes,index,key}=this;
    const first=nodes[0], last=nodes[--this.size];
    index[first]=-1;
    if(this.size) {
      let i=0;
      while(2*i+1<this.size) {
        let k=2*i+1;
        if(k+1<this.size && key[nodes[k+1]]<key[nodes[k]]) k++;
        const child=nodes[k];
        if(key[last]<=key[child]) break;
        nodes[i]=child;
        index[child]=i;
        i=k;
      }
      nodes[i]=last;
      index[last]=i;
    }
    return first;
  }
}

export class Navigation {
  constructor(map) {
    this.w=map.w;
    this.h=map.h;
    this.tiles=map.tiles;
    this.cols=map.w/STEP+1;
    this.rows=map.h/STEP+1;
    const n=this.cols*this.rows;
    this.gap=new Float64Array(n);
    this.ground=new Float64Array(n);
    this.queue=new Int32Array(n);
    this.search=new Frontier(n);
    const c=this.cols;
    this.delta=[1,-1,c,-c,c+1,-c-1,c-1,-c+1];
    this.land=terrainShapes(map);
    this.solids=[];
    this.layers=new Map();
    this.routes=new WeakMap();
    this.revision=0;
    this.tick=1;
    this.detours=0;
    this.sweepId=0;
    this.cap=3;
    this.binW=ceil(map.w/BIN)+1;
    const bins=this.binW*(ceil(map.h/BIN)+1);
    this.bins=Array.from({length:bins},()=>[]);
    this.crowd=Array.from({length:bins},()=>[]);
    this.occupied=[];
    this._bakeTerrain();
    this._rebuild();
  }

  // Only a changed footprint invalidates the graph. A changing build
  // percentage or hit point total never invalidates a route.
  sync(buildings=[],obstacles=[]) {
    let changed=this.solids.length!==buildings.length+obstacles.length;
    for(let i=0;!changed && i<buildings.length;i++) {
      const a=buildings[i], b=this.solids[i];
      changed=b.r!==0 || b.x0!==a.x-a.w/2 || b.z0!==a.z-a.d/2 ||
        b.x1!==a.x+a.w/2 || b.z1!==a.z+a.d/2;
    }
    for(let i=0;!changed && i<obstacles.length;i++) {
      const a=obstacles[i], b=this.solids[i+buildings.length];
      changed=b.r!==a.r || b.x0!==a.x || b.z0!==a.z;
    }
    if(!changed) return;
    this.solids.length=0;
    for(const {x,z,w,d} of buildings) this.solids.push(rect(x-w/2,z-d/2,x+w/2,z+d/2));
    for(const {x,z,r} of obstacles) this.solids.push(circle(x,z,r));
    this._rebuild();
  }

  _carve(field,o) {
    const reach=this.cap+o.r;
    const loX=max(0,ceil((o.x0-reach)/STEP)), hiX=min(this.cols-1,floor((o.x1+reach)/STEP));
    const loZ=max(0,ceil((o.z0-reach)/STEP)), hiZ=min(this.rows-1,floor((o.z1+reach)/STEP));
    for(let j=loZ;j<=hiZ;j++) {
      const dz=max(o.z0-j*STEP,0,j*STEP-o.z1);
      for(let i=loX,k=j*this.cols+i;i<=hiX;i++,k++) {
        const dx=max(o.x0-i*STEP,0,i*STEP-o.x1);
        field[k]=min(field[k],sqrt(dx*dx+dz*dz)-o.r);
      }
    }
  }
  _bakeTerrain() {
    for(let j=0,k=0;j<this.rows;j++) {
      const side=min(j*STEP,this.h-j*STEP,this.cap);
      for(let i=0;i<this.cols;i++) this.ground[k++]=min(side,i*STEP,this.w-i*STEP);
    }
    for(const o of this.land) this._carve(this.ground,o);
  }
  _rebuild() {
    this.gap.set(this.ground);
    for(const o of this.solids) this._carve(this.gap,o);
    this.shapes=this.land.concat(this.solids);
    this.layers.clear();
    this.revision++;
    for(const bin of this.bins) bin.length=0;
    for(const o of this.shapes) {
      // A midpoint sample represents a segment of length <= BIN.
      const margin=this.cap+BIN/2+o.r;
      const loX=max(0,floor((o.x0-margin)/BIN)), hiX=min(this.binW-1,floor((o.x1+margin)/BIN));
      const loZ=max(0,floor((o.z0-margin)/BIN)), hiZ=min(ceil(this.h/BIN),floor((o.z1+margin)/BIN));
      for(let j=loZ;j<=hiZ;j++)
        for(let i=loX;i<=hiX;i++) this.bins[j*this.binW+i].push(o);
    }
  }

  free(x,z,r=0,air=false) {
    if(!Number.isFinite(x+z+r) || r<0 || x<r-EPS || z<r-EPS ||
       x>this.w-r+EPS || z>this.h-r+EPS || x>=this.w || z>=this.h || x<0 || z<0) return false;
    if(air) return true;
    const shapes=r>this.cap ? this.shapes : this.bins[floor(z/BIN)*this.binW+floor(x/BIN)];
    for(const o of shapes) {
      if(r===0 && !o.r) {
        if(x>=o.x0 && z>=o.z0 && x<o.x1 && z<o.z1) return false;
      } else if(dist2(o,x,z)<sq(max(EPS,r+o.r-EPS))) return false;
    }
    return true;
  }

  _line(x,z,X,Z,r) {
    if(X<r-EPS || Z<r-EPS || X>this.w-r+EPS || Z>this.h-r+EPS ||
       X<0 || Z<0 || X>=this.w || Z>=this.h) return false;
    const dx=X-x, dz=Z-z, len2=dx*dx+dz*dz;
    if(len2<EPS*EPS) return this.free(X,Z,r);
    const inv=1/len2, radius=max(EPS,r-EPS);
    if(r>this.cap) {
      for(const o of this.shapes) if(intersects(o,x,z,X,Z,dx,dz,inv,radius)) return false;
      return true;
    }
    const n=ceil(sqrt(len2)/BIN), stamp=++this.sweepId;
    for(let j=0;j<n;j++) {
      const q=(j+.5)/n;
      const cell=floor((z+dz*q)/BIN)*this.binW+floor((x+dx*q)/BIN);
      const bin=this.bins[cell];
      if(!bin) return false;
      for(const o of bin) {
        if(o.stamp===stamp) continue;
        o.stamp=stamp;
        if(intersects(o,x,z,X,Z,dx,dz,inv,radius)) return false;
      }
    }
    return true;
  }

  nearest(x,z,r=0,air=false) {
    if(!Number.isFinite(x+z+r) || r<0 || 2*r>min(this.w,this.h)) return null;
    const radius=max(r,2*EPS);
    x=clamp(x,radius,this.w-radius);
    z=clamp(z,radius,this.h-radius);
    if(this.free(x,z,r,air)) return {x,z};
    // An isolated wall or round obstacle has an exact nearest projection.
    let best=Infinity,bx,bz;
    const check=(X,Z)=>{
      const d=sq(X-x)+sq(Z-z);
      if(d<best && this.free(X,Z,r)) {best=d;bx=X;bz=Z;}
    };
    const shapes=r>this.cap ? this.shapes : this.bins[floor(z/BIN)*this.binW+floor(x/BIN)];
    for(const o of shapes) {
      const reach=radius+o.r, u=clamp(x,o.x0,o.x1), v=clamp(z,o.z0,o.z1);
      const dist=sqrt(sq(x-u)+sq(z-v));
      if(dist>=reach) continue;
      if(dist>EPS) {
        check(u+(x-u)*reach/dist,v+(z-v)*reach/dist);
        if(best<=sq(reach-dist)+EPS) return {x:bx,z:bz};
      } else {
        check(o.x0-reach,z); check(o.x1+reach,z);
        check(x,o.z0-reach); check(x,o.z1+reach);
      }
    }
    // Intersecting obstacles: expand in rings, then refine the boundary
    // without snapping a unit's final location to the navigation lattice.
    const cx=round(x/STEP),cz=round(z/STEP);
    const candidate=(i,j)=>{
      if(i>=0 && i<this.cols && j>=0 && j<this.rows &&
          this.gap[j*this.cols+i]>=min(this.cap,radius-EPS)) check(i*STEP,j*STEP);
    };
    for(let k=0;k<max(this.cols,this.rows) && sq(max(0,k-.5)*STEP)<=best;k++) {
      for(let i=cx-k;i<=cx+k;i++) {candidate(i,cz-k);if(k) candidate(i,cz+k);}
      for(let j=cz-k+1;j<cz+k;j++) {candidate(cx-k,j);candidate(cx+k,j);}
    }
    if(!Number.isFinite(best)) return null;
    for(let i=0;i<3;i++) {
      const ax=bx, az=bz;
      let l=0,h=1;
      for(let k=0;k<14;k++) {
        const f=(l+h)*.5;
        if(this.free(x+(ax-x)*f,z+(az-z)*f,r)) h=f;
        else l=f;
      }
      check(x+(ax-x)*h,z+(az-z)*h);
      check(x,bz);check(bx,z);
    }
    return {x:bx,z:bz};
  }

  // A graph is only needed if direct travel fails. All units of like size
  // share its edges and connected components. This makes unreachable orders
  // a local query, not an A* flood over the entire reachable map.
  _layer(r) {
    let layer=this.layers.get(r);
    if(layer) return layer;
    if(r+.5>this.cap) {
      this.cap=r+1;
      this._bakeTerrain();
      this._rebuild();
    }
    const {cols,rows,gap,delta,queue}=this, n=gap.length;
    const edges=new Uint8Array(n), cluster=new Int32Array(n), weight=new Float32Array(n);
    const offset=new Uint8Array(n);
    const limit=max(EPS,r-EPS);
    const straight=sqrt(r*r+STEP*STEP*.25), diagonal=sqrt(r*r+STEP*STEP*.5);
    // A vehicle may fit between two walls or a round deposit and a corner
    // even when both surrounding samples are blocked. Shift individual
    // nodes by a quarter metre at those peaks in the clearance field.
    for(let j=1;j<rows-1;j++) {
      for(let i=1,k=j*cols+1;i<cols-1;i++,k++) {
        if(gap[k]>=limit || gap[k]+STEP*Math.SQRT1_2<limit) continue;
        // Skip the nearly constant slope beside a single wall.
        const a=gap[k+cols+1]-gap[k], b=gap[k+1]-gap[k+cols];
        if(a*a+b*b<=1.52*STEP*STEP) {
          // Prefer the axis that would otherwise lack a legal neighbour.
          for(let n=1;n<=3;n++) {
            const shift=n<3 && b>0 ? 3-n : n;
            const x=i*STEP+shiftX[shift],z=j*STEP+shiftZ[shift];
            if(this.free(x,z,r)) {offset[k]=shift;break;}
          }
        }
        // A diagonal slit may need the centre of a cell whose top-left
        // vertex is already in use. Borrow a spare corner of that cell.
        if(gap[k-cols-1]>=limit && gap[k-1]<limit && gap[k-cols]<limit &&
           this.free(i*STEP-HALF,j*STEP-HALF,r)) {
          if(!offset[k-cols]) offset[k-cols]=4;
          else if(!offset[k-1]) offset[k-1]=5;
          else if(!offset[k]) offset[k]=6;
        }
      }
    }
    for(let j=1;j<rows-1;j++) {
      for(let i=1,k=j*cols+1;i<cols-1;i++,k++) {
        if(gap[k]<limit && !offset[k]) continue;
        // Prefer wide approaches to single-file cracks, especially when a
        // slightly longer road can take a whole squad around the obstacle.
        const tile=this.tiles[floor(j*STEP)*this.w+floor(i*STEP)];
        weight[k]=1+1.08*sq(max(0,1.45+r-gap[k]))+(tile===1 || tile===6 ? 0 : .08);
        for(let d=0;d<8;d+=2) {
          const adjacent=k+delta[d];
          if(gap[adjacent]<limit && !offset[adjacent]) continue;
          // If a segment grazes a solid in its interior, at least one of
          // its ends must be within hypot(r, halfLength) of that solid.
          if(min(gap[k],gap[adjacent])<(d<4?straight:diagonal) &&
            !this._line(nodeX(k,cols,offset),nodeZ(k,cols,offset),
              nodeX(adjacent,cols,offset),nodeZ(adjacent,cols,offset),r)) continue;
          edges[k]|=1<<d;
          edges[adjacent]|=2<<d;
        }
      }
    }
    let id=0;
    for(let i=0;i<n;i++) {
      if(cluster[i] || !weight[i]) continue;
      cluster[i]=++id;
      queue[0]=i;
      for(let head=0,tail=1;head<tail;head++) {
        const a=queue[head],mask=edges[a];
        for(let d=0;d<8;d++) if(mask & (1<<d)) {
          const b=a+delta[d];
          if(!cluster[b]) {cluster[b]=id;queue[tail++]=b;}
        }
      }
    }
    layer={edges,cluster,weight,offset,paths:[]};
    if(this.layers.size>=16) this.layers.delete(this.layers.keys().next().value);
    this.layers.set(r,layer);
    return layer;
  }

  // Travel only as far as the order requires. The centre of the target can
  // be inside a building, ore deposit or other impassable shape.
  _finish(x,z,gx,gz,range,r,air=false) {
    const dx=gx-x,dz=gz-z,dist=sqrt(dx*dx+dz*dz);
    if(dist<=range+EPS) return {x,z};
    const u=1-range/dist;
    const X=x+dx*u,Z=z+dz*u;
    if(!air) return this._line(x,z,X,Z,r) ? {x:X,z:Z} : null;
    if(this.free(X,Z,r,true)) return {x:X,z:Z};
    // A goal on the map edge can still have a reachable approach disk even
    // when a straight arrival from the current position would be off map.
    const edge=this.nearest(gx,gz,r,true);
    return edge && sq(edge.x-gx)+sq(edge.z-gz)<=sq(range+EPS) ? edge : null;
  }

  _start(x,z,r,cluster,offset,want=0,skip=0) {
    const i=round(x/STEP),j=round(z/STEP);
    let near=Infinity,best=-1;
    for(let k=0;k<=6;k++) {
      for(let b=max(1,j-k);b<=min(this.rows-2,j+k);b++)
        for(let a=max(1,i-k);a<=min(this.cols-2,i+k);a++) {
          if(k && abs(a-i)!==k && abs(b-j)!==k) continue;
          const v=b*this.cols+a;
          if(!cluster[v] || cluster[v]===skip || (want && cluster[v]!==want)) continue;
          const X=nodeX(v,this.cols,offset), Z=nodeZ(v,this.cols,offset);
          const d=sq(X-x)+sq(Z-z);
          if(d<near && this._line(x,z,X,Z,r)) {
            near=d;best=v;
          }
        }
      if(best>=0 && k>=1) break;
    }
    return best;
  }

  // A unit pushed into the inside of a tight bend can be on valid ground
  // with no straight line to a lattice vertex. Try a short elbow to the
  // closest row/column, also useful for a destination in the same pocket.
  _join(x,z,r,cluster,offset,want=0,skip=0) {
    const k=this._start(x,z,r,cluster,offset,want,skip);
    if(k>=0) return {k,p:null};
    for(const step of [STEP,STEP/2,STEP/4,STEP/8]) {
      const X=round(x/step)*step,Z=round(z/step)*step;
      for(const p of [{x,z:Z},{x:X,z},{x:X,z:Z}]) {
        if((x===p.x && z===p.z) || !this._line(x,z,p.x,p.z,r)) continue;
        const k=this._start(p.x,p.z,r,cluster,offset,want,skip);
        if(k>=0) return {p,k};
      }
    }
    return null;
  }

  _approach(gx,gz,range,r,cluster,id,offset) {
    const span=range+1, reach=sq(span);
    const x0=max(1,ceil((gx-span)/STEP-.5)), x1=min(this.cols-2,floor((gx+span)/STEP+.5));
    const z0=max(1,ceil((gz-span)/STEP-.5)), z1=min(this.rows-2,floor((gz+span)/STEP+.5));
    let fringe=false;
    for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++) {
      const k=j*this.cols+i;
      if(cluster[k]!==id) continue;
      const x=nodeX(k,this.cols,offset),z=nodeZ(k,this.cols,offset);
      if(sq(x-gx)+sq(z-gz)>reach) continue;
      fringe=true;
      if(this._finish(x,z,gx,gz,range,r)) return {gx,gz,range};
    }
    // A disk tangent to a flat wall may have exactly one legal contact
    // between two samples. Route to the contact, not to a rounded centre.
    const candidates=[{x:gx,z:gz}];
    if(fringe && range>EPS) candidates.push(
      this.nearest(gx,gz,r),
      {x:gx-range,z:gz},{x:gx+range,z:gz},{x:gx,z:gz-range},{x:gx,z:gz+range}
    );
    for(const p of candidates) {
      if(!p || sq(gx-p.x)+sq(gz-p.z)>sq(range+EPS) || !this.free(p.x,p.z,r)) continue;
      const link=this._join(p.x,p.z,r,cluster,offset,id);
      if(!link) continue;
      const q=link.p??{x:nodeX(link.k,this.cols,offset),z:nodeZ(link.k,this.cols,offset)};
      return {gx:q.x,gz:q.z,range:0,contact:p};
    }
    return null;
  }

  // Production can compare several exits by connected region without
  // running a search, populating the route cache, or touching a unit.
  reachable(x,z,gx,gz,r,range=0) {
    if(!Number.isFinite(gx+gz+range) || !this.free(x,z,r)) return false;
    range=max(0,range);
    if(this._finish(x,z,gx,gz,range,r)) return true;
    const {cluster,offset}=this._layer(r);
    return !!this._connection(x,z,gx,gz,range,r,cluster,offset);
  }

  _connection(x,z,gx,gz,range,r,cluster,offset) {
    let source=this._join(x,z,r,cluster,offset);
    if(!source) return null;
    let approach=this._approach(gx,gz,range,r,cluster,cluster[source.k],offset);
    if(!approach) {
      // A swept disk can pass a narrow diagonal opening that lies between
      // graph samples. Look for a visible vertex in the adjoining region.
      source=this._join(x,z,r,cluster,offset,0,cluster[source.k]);
      if(!source) return null;
      approach=this._approach(gx,gz,range,r,cluster,cluster[source.k],offset);
      if(!approach) return null;
    }
    return {start:source.k,pivot:source.p,approach};
  }

  // A jammed convoy can reach the same destination by another lane. Paint
  // a soft penalty around nearby bodies using the previous contact pass.
  // The permanent graph stays unchanged, so an occupied bridge remains a
  // possible route when there are no alternatives.
  _detour(unit,gx,gz,range) {
    const {x,z,r}=unit,nearby=[],reach=r+4;
    const gap=this.trafficGap??=new Float32Array(this.gap.length);
    gap.fill(this.cap);
    const x0=max(0,floor((x-reach)/BIN)),x1=min(this.binW-1,floor((x+reach)/BIN));
    const z0=max(0,floor((z-reach)/BIN)),z1=min(ceil(this.h/BIN),floor((z+reach)/BIN));
    for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++) {
      for(const u of this.crowd[j*this.binW+i]) {
        if(u===unit || u.air || u.hp<=0 || sq(x-u.x)+sq(z-u.z)>sq(reach)) continue;
        const body=circle(u.x,u.z,u.r);
        nearby.push(body);
        this._carve(gap,body);
      }
    }
    return nearby.length ? this._plan(x,z,gx,gz,range,r,nearby) : null;
  }

  _avoids(x,z,X,Z,r,nearby) {
    const dx=X-x,dz=Z-z,inv=1/max(EPS,dx*dx+dz*dz);
    for(const c of nearby) {
      const limit=min(sq(r+c.r-.14),sq(x-c.x0)+sq(z-c.z0));
      if(pointToSegment2(c.x0,c.z0,x,z,dx,dz,inv)<limit-EPS) return false;
    }
    return true;
  }

  _plan(x,z,gx,gz,range,r,nearby=null) {
    const {edges,cluster,weight,paths,offset}=this._layer(r);
    // Nearby formation orders can share the middle of a recent route. Join
    // it and leave it only via legal sweeps from the actual order endpoints.
    if(!nearby && sq(x-gx)+sq(z-gz)>144) {
      for(const route of paths) {
        if(sq(x-route.x)+sq(z-route.z)>81 || sq(gx-route.gx)+sq(gz-route.gz)>81 ||
           abs(range-route.range)>1) continue;
        const p=route.points;
        let i=0;
        while(i<p.length-1 && !this._line(x,z,p[i].x,p[i].z,r)) i++;
        if(i===p.length-1) continue;
        while(i+1<p.length-1 && this._line(x,z,p[i+1].x,p[i+1].z,r)) i++;
        // Separation can hide a corner that a unit has already passed.
        // Reject a join requiring a U-turn (>135 degrees), which can
        // otherwise send it back along the same leg on each contact.
        const from=p[i],to=p[i+1];
        const ax=from.x-x,az=from.z-z,bx=to.x-from.x,bz=to.z-from.z;
        if(ax*bx+az*bz < -abs(ax*bz-az*bx)) continue;
        for(let j=i;j<p.length-1;j++) {
          const end=this._finish(p[j].x,p[j].z,gx,gz,range,r);
          if(end) return [...p.slice(i,j+1),end];
        }
      }
    }
    const link=this._connection(x,z,gx,gz,range,r,cluster,offset);
    if(!link) return null;
    const {start,pivot,approach}=link;
    ({gx,gz,range}=approach);
    const {search:q,cols,delta}=this;
    q.start();
    q.offer(start,-1,0,0);
    let visits=0;
    while(q.size) {
      if(nearby && ++visits>1800) return null;
      const at=q.take(),x0=nodeX(at,cols,offset),z0=nodeZ(at,cols,offset);
      if(sq(x0-gx)+sq(z0-gz)<=sq(range+1)) {
        const end=this._finish(x0,z0,gx,gz,range,r);
        if(end) {
          const points=this._smooth(pivot?.x??x,pivot?.z??z,at,end,r,offset,nearby);
          if(pivot) points.unshift(pivot);
          if(approach.contact) points.push(approach.contact);
          if(!nearby && points.length>=2 && !pivot && !approach.contact) {
            paths.unshift({x,z,gx,gz,range,points});
            if(paths.length>12) paths.pop();
          }
          return points;
        }
      }
      const mask=edges[at];
      for(let d=0;d<8;d++) {
        if(!(mask & (1<<d))) continue;
        const next=at+delta[d], X=nodeX(next,cols,offset), Z=nodeZ(next,cols,offset);
        const step=offset[next] || offset[at] ? sqrt(sq(x0-X)+sq(z0-Z)) : (d<4?STEP:STEP*Math.SQRT2);
        const traffic=nearby ? 14*clamp((r+.35-this.trafficGap[next])/max(1,r),0,1) : 0;
        const cost=q.g[at]+(weight[next]+traffic)*step;
        if(q.seen[next]===q.epoch && (q.index[next]<0 || q.g[next]<=cost+EPS)) continue;
        const dx=abs(X-gx), dz=abs(Z-gz);
        const h=max(dx,dz)+(Math.SQRT2-1)*min(dx,dz);
        q.offer(next,at,cost,cost+1.18*h);
      }
    }
    return null;
  }

  _smooth(x,z,at,end,r,offset,nearby) {
    const {prev}=this.search;
    const raw=[end], path=[];
    for(let k=at;k>=0;k=prev[k]) raw.push({x:nodeX(k,this.cols,offset),z:nodeZ(k,this.cols,offset)});
    // String-pull across open ground. Test every shortcut with the actual
    // swept radius, including the first and last off-grid positions.
    let i=raw.length-1;
    while(i>=0) {
      let far=i;
      for(let j=i-1;j>=0;j--) {
        if(!this._line(x,z,raw[j].x,raw[j].z,r) ||
          (nearby && !this._avoids(x,z,raw[j].x,raw[j].z,r,nearby))) break;
        far=j;
      }
      const point=raw[far];
      if(sq(x-point.x)+sq(z-point.z)>EPS*EPS) path.push(point);
      x=point.x;z=point.z;i=far-1;
    }
    return path;
  }

  clear(unit) {
    this.routes.delete(unit);
  }

  move(unit,gx,gz,range=0,dt=.05) {
    const {x,z,air,speed}=unit,r=unit.r;
    if(!Number.isFinite(gx+gz+range+dt+x+z+r+speed)) return 'blocked';
    range=max(0,range);
    const goalDistance=sqrt(sq(x-gx)+sq(z-gz));
    if(goalDistance<=range+EPS) {this.clear(unit);return true;}
    if(speed<=0 || !this.free(x,z,r,air)) return 'blocked';
    if(dt<=0) return false;
    let state=this.routes.get(unit);
    if(!state || state.revision!==this.revision || state.r!==r || state.air!==air ||
       abs(state.range-range)>EPS || sq(gx-state.gx)+sq(gz-state.gz)>sq(max(.5,range*.17))) {
      state={revision:this.revision,gx,gz,range,r,air,path:null,at:0,wait:0,progressX:x,progressZ:z,
        blocked:false,lastX:x,lastZ:z,check:0,retry:0,step:-1,vx:0,vz:0};
      this.routes.set(unit,state);
    }
    const displaced=sq(x-state.lastX)+sq(z-state.lastZ)>EPS*EPS;
    state.close=goalDistance<=range+r+.35;
    if(state.blocked && !displaced && state.gx===gx && state.gz===gz) return 'blocked';
    state.blocked=false;
    let point=state.path?.[state.at];
    const movingGoal=state.gx!==gx || state.gz!==gz;
    state.check-=dt;
    state.retry-=dt;
    // Limit speculative searches per tick. A short pause in an open field
    // usually clears by itself, without ever needing to build a graph.
    if(!air && this.detours<2 && state.wait>.72 && state.retry<=0 &&
       (this.layers.has(r) || state.wait>1.3 || state.close)) {
      this.detours++;
      state.retry=2.2;
      const path=this._detour(unit,gx,gz,range);
      if(path?.length) {
        state.path=path;state.at=0;point=path[0];
        state.gx=gx;state.gz=gz;
        state.check=1.5;
      }
    }
    // Separation can push a convoy past a corner without touching its
    // waypoint. Don't turn back into the queue if the next leg is clear.
    if(point && !air && (displaced || state.check<=0)) {
      while(state.check<=SHORTCUT_PERIOD && state.at+1<state.path.length) {
        const next=state.path[state.at+1];
        if(!this._line(x,z,next.x,next.z,r)) break;
        point=next;
        state.at++;
      }
      if(displaced && !this._line(x,z,point.x,point.z,r)) point=null;
    }
    if(!point || state.check<=0 || (movingGoal && state.at===state.path.length-1)) {
      const end=this._finish(x,z,gx,gz,range,r,air);
      state.check=SHORTCUT_PERIOD;
      if(end) {
        state.path=[end]; state.at=0; point=end;
        state.gx=gx;state.gz=gz;
      } else if(!point || (movingGoal && state.at===state.path.length-1)) {
        state.path=air ? null : this._plan(x,z,gx,gz,range,r);
        state.gx=gx;state.gz=gz; state.at=0;
        point=state.path?.[0];
        if(!point) {
          state.blocked=true;state.lastX=x;state.lastZ=z;
          return 'blocked';
        }
      }
    }
    let budget=speed*dt;
    while(point && budget>EPS) {
      const dx=point.x-unit.x,dz=point.z-unit.z,len=sqrt(dx*dx+dz*dz);
      const f=len>budget ? budget/len : 1;
      const X=unit.x+dx*f,Z=unit.z+dz*f;
      // The renderer interpolates one straight segment per tick, even if
      // this tick's budget would get us around more than one corner.
      if(!air && (x!==unit.x || z!==unit.z) && !this._line(x,z,X,Z,r)) break;
      unit.x=X;unit.z=Z;
      if(len>budget) break;
      budget-=len;
      point=state.path[++state.at];
    }
    const dx=unit.x-x,dz=unit.z-z;
    state.vx=dx/dt;state.vz=dz/dt;state.step=this.tick;
    state.lastX=unit.x;state.lastZ=unit.z;
    if(dx*dx+dz*dz>EPS*EPS) unit.yaw=Math.atan2(dx,dz);
    const arrived=sq(unit.x-gx)+sq(unit.z-gz)<=sq(range+EPS);
    if(arrived) {state.wait=0;return true;}
    // Track actual displacement across path changes, including a shortcut or
    // a moving target. Distances to different waypoints are not comparable.
    if(sq(unit.x-state.progressX)+sq(unit.z-state.progressZ)>sq(min(.62,speed*.24))) {
      state.progressX=unit.x;state.progressZ=unit.z;state.wait=0;
    } else state.wait+=dt;
    if(state.wait>3.5) {this.clear(unit);return 'blocked';}
    return false;
  }

  // Move only along a legal segment, returning the displacement achieved
  // along the contact normal. A wall may let just one neighbour yield.
  _push(u,nx,nz,amount) {
    if(amount<=EPS) return 0;
    const {x,z,r,air}=u,dx=nx*amount,dz=nz*amount;
    if(air) {
      u.x=clamp(x+dx,r,this.w-r);u.z=clamp(z+dz,r,this.h-r);
    } else if(this._line(x,z,x+dx,z+dz,r)) {
      u.x+=dx;u.z+=dz;
    } else if(abs(dx)>EPS && this._line(x,z,x+dx,z,r)) u.x+=dx;
    else if(abs(dz)>EPS && this._line(x,z,x,z+dz,r)) u.z+=dz;
    else if(amount>.004 && this._line(x,z,x+dx*.5,z+dz*.5,r)) {
      u.x+=dx*.5;u.z+=dz*.5;
    } else if(amount>.004) {
      // On the curved edge of a deposit or a rounded building corner,
      // sliding along either world axis can lead into the obstacle. Keep
      // only the component of the push tangent to its contact surface.
      const solids=this.bins[floor(z/BIN)*this.binW+floor(x/BIN)];
      for(const o of solids) {
        const ax=x-clamp(x,o.x0,o.x1),az=z-clamp(z,o.z0,o.z1);
        const d2=ax*ax+az*az;
        if(!ax || !az || d2>=sq(r+o.r+amount) || ax*nx+az*nz>=0) continue;
        const t=(dx*az-dz*ax)/d2;
        if(abs(t)>EPS && this._line(x,z,x+t*az,z-t*ax,r)) {
          u.x+=t*az;u.z-=t*ax;
          break;
        }
      }
    }
    return nx*(u.x-x)+nz*(u.z-z);
  }

  _separate(a,b,dt,predict) {
    if(!!a.air!==!!b.air) return 0;
    const dx=b.x-a.x,dz=b.z-a.z,r=a.r+b.r;
    const d2=dx*dx+dz*dz;
    if(d2>sq(r+(predict ? .7 : 0))) return 0;
    const ua=this.routes.get(a),ub=this.routes.get(b);
    const movingA=ua?.step===this.tick,movingB=ub?.step===this.tick;
    const d=sqrt(d2);
    let nx,nz;
    if(d>EPS) {nx=dx/d;nz=dz/d;}
    else {
      const angle=((a.id||0)*.754877666+(b.id||1)*.569840291)*6.283185307;
      nx=Math.cos(angle);nz=Math.sin(angle);
    }
    const finalApproach=movingA!==movingB && (movingA ? ua.close : ub.close);
    if(predict && !finalApproach && (movingA || movingB)) {
      const vx=(movingA?ua.vx:0)-(movingB?ub.vx:0);
      const vz=(movingA?ua.vz:0)-(movingB?ub.vz:0);
      const closing=vx*nx+vz*nz, tangent=vx*nz-vz*nx;
      // A shared passing side breaks symmetric head-on deadlocks. Continue
      // in the naturally diverging direction once agents are offset.
      if(closing>.3 && abs(tangent)<closing*1.45 && d-r<closing*.29) {
        const side=tangent<-.075 ? -1 : 1;
        if(movingA) this._push(a,nz*side,-nx*side,dt*min(1.65,a.speed*.55));
        if(movingB) this._push(b,-nz*side,nx*side,dt*min(1.65,b.speed*.55));
      }
    }
    const overlap=r-d;
    if(overlap<.001) return 0;
    let share=b.r/(a.r+b.r);
    if(movingA!==movingB && a.team===b.team) {
      const movingShare=finalApproach ? .06 : .31;
      share=movingA ? movingShare : 1-movingShare;
    }
    // If two columns fill the width of a bridge they cannot both sidestep.
    // After a short standstill one column gets the right of way. Keep that
    // decision until contact breaks, even when the yielding vehicle backs up.
    if(movingA && movingB && ua.vx*ub.vx+ua.vz*ub.vz<-.38*a.speed*b.speed &&
       (ua.wait>.48 || ub.wait>.48 || ua.priorityUntil>this.tick || ub.priorityUntil>this.tick)) {
      ua.priorityUntil=ub.priorityUntil=this.tick+10;
      share=a.id<b.id ? .15 : .85;
    }
    const first=this._push(a,-nx,-nz,overlap*share);
    const second=this._push(b,nx,nz,overlap-first);
    if(first+second<overlap-.001) {
      this._push(a,-nx,-nz,overlap-first-second);
      const u=b.x-a.x,v=b.z-a.z;
      if(u*u+v*v<sq(r-.006)) {
        // Two bodies pinned across a narrow deck can be unable to move
        // along their contact normal. Seed a slide down the deck instead.
        const side=(u*nz-v*nx<0 ? -1 : 1);
        const slide=min(.19*r,sqrt(max(0,r*r-u*u-v*v)));
        const moved=this._push(a,-nz*side,nx*side,slide*share);
        this._push(b,nz*side,-nx*side,slide-moved);
      }
    }
    return overlap;
  }

  resolve(units,dt=.05) {
    const {crowd,occupied,binW}=this;
    for(let pass=0;pass<32;pass++) {
      for(const index of occupied) crowd[index].length=0;
      occupied.length=0;
      let overlap=0, largest=0;
      for(const u of units) {
        if(u.building || u.hp<=0) continue;
        if(!pass && !this.free(u.x,u.z,u.r,u.air)) {
          const p=this.nearest(u.x,u.z,u.r,u.air);
          if(!p) continue;
          u.x=p.x;u.z=p.z;this.clear(u);
        }
        const x=floor(u.x/BIN), z=floor(u.z/BIN);
        const span=ceil((largest+u.r+(pass ? 0 : .7))/BIN);
        for(let j=max(0,z-span);j<=min(ceil(this.h/BIN),z+span);j++) {
          for(let i=max(0,x-span);i<=min(binW-1,x+span);i++) {
            for(const other of crowd[j*binW+i]) {
              overlap=max(overlap,this._separate(other,u,dt,pass===0));
            }
          }
        }
        const index=floor(u.z/BIN)*binW+floor(u.x/BIN);
        if(!crowd[index].length) occupied.push(index);
        crowd[index].push(u);
        largest=max(largest,u.r);
      }
      // Most ticks converge in one or two passes. Reserve extra iterations
      // for deep overlaps when large groups meet at a bottleneck.
      if(!overlap || (pass>=9 && overlap<=.11)) break;
    }
    this.detours=0;
    this.tick++;
  }
}
