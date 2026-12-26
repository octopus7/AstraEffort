import * as THREE from 'three';

// Factory infill. X = [-0.5,0.5], Z = [-0.175,0.175], Y = [0,4] metres.
// Street face +Z. Butt cut ends on the metre grid. Bond is 250 by 125 mm.
export const view=[.54,.235,1];

function firedClay() {
  if(typeof document==='undefined') return null;
  const size=512, canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'), data=ctx.createImageData(size,size);
  let seed=530103;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const field=new Float32Array(size*size);
  // Wrapped layers: kiln clouds, coarse sand and short extrusion ripples.
  for(const [w,h,amp] of [[4,4,14],[9,9,24],[18,25,20],[50,94,18],[42,223,12],[150,171,14]]){
    const tex=Float32Array.from({length:w*h},()=>random()-.5);
    for(let y=0;y<size;y++){
      const sy=y*h/size, row=Math.floor(sy), a=row*w,b=(row+1)%h*w;
      const t=sy-row, v=t*t*(3-2*t);
      for(let x=0;x<size;x++){
        const sx=x*w/size, l=Math.floor(sx),r=(l+1)%w, s=sx-l,u=s*s*(3-2*s);
        field[y*size+x]+=amp*((1-v)*((1-u)*tex[a+l]+u*tex[a+r])+v*((1-u)*tex[b+l]+u*tex[b+r]));
      }
    }
  }
  for(let p=0;p<size*size;p++) {
    const grit=random(), val=222+field[p]+30*(random()-.5)+(grit<.009?-67:grit>.994?48:0);
    data.data.set([val,val+field[p]*.14,val+field[p]*.24,255],p*4);
  }
  ctx.putImageData(data,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='One metre fired brick factory wall';
  const map=firedClay();
  const brick=new THREE.MeshStandardMaterial({
    name:'Weathered red clay brick',color:0xa7543c,vertexColors:true,map,
    roughness:.91,bumpMap:map,bumpScale:.0018
  });
  const lime=new THREE.MeshStandardMaterial({
    name:'Recessed warm lime pointing',color:0xe1cdb0,roughness:.99,map,
    bumpMap:map,bumpScale:.001
  });
  // One solid mortar bed closes the cut ends and both horizontal joints.
  const bed=new THREE.BoxGeometry(.989,4,.337).translate(0,2,0);
  const bedUV=bed.attributes.uv;
  for(let i=0;i<bedUV.count;i++) {
    const p=bed.attributes.position;
    bedUV.setXY(i,(i<8?p.getZ(i):p.getX(i))/.57,
                   (i>=8&&i<16?p.getZ(i):p.getY(i))/.57);
  }
  const mortar=new THREE.Mesh(bed,lime);
  mortar.name='Mortar bed';
  root.add(mortar);

  let seed=2235267;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pos=[],uv=[],col=[],idx=[],vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  // Each corner has three related vertices. Moving the chamfer independently
  // gives chipped arrises while retaining flat, flush module ends.
  function lay(x0,x1,y0,y1,z0,z1,tone,cut) {
    const origin=vec((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5);
    const half=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2];
    const coords=[], texX=rnd(),texY=rnd();
    for(let c=0;c<8;c++) {
      const s=[c&1?1:-1,c&2?1:-1,c&4?1:-1];
      const edge=(s[0]===-1?x0===-.5:x1===.5);
      const wear=.003+.0028*rnd()+(rnd()<.102?.008*rnd():0);
      const corner=half.map((n,i)=>n-((i===0&&edge)?0:.0016*rnd()));
      coords.push([0,1,2].map(f=>{
        const v=corner.map((n,i)=>s[i]*(n-(f===i?0:i===0&&edge&&cut?.0015:wear)));
        return vec(...v).add(origin);
      }));
    }
    function patch(points,light,centerFace=false){
      const start=pos.length/3, count=points.length;
      const first=points[0], n=points[1].clone().sub(first).cross(points[2].clone().sub(first)).normalize();
      if(n.dot(first.clone().sub(origin))<0){points.reverse();n.negate()}
      const axis=Math.abs(n.y)>.7?1:Math.abs(n.x)>.7?0:2;
      // Orthogonal world-scale mapping on the six faces. Bevel strips are
      // mapped along their own edges, keeping even the little chips bakeable.
      const U=axis===0?vec(0,0,1):vec(1,0,0);
      U.addScaledVector(n,-U.dot(n)).normalize();
      const V=n.clone().cross(U);
      function point(p,t){
        pos.push(...p.toArray());
        uv.push(p.dot(U)/.545+texX,p.dot(V)/.545+texY);
        for(const value of tone) col.push(value*t);
      }
      for(const p of points) point(p,light);
      if(centerFace) {
        const mid=points.reduce((sum,p)=>sum.add(p),new THREE.Vector3()).multiplyScalar(.25);
        point(mid.addScaledVector(n,-.0004*rnd()),1.06+.075*rnd());
        for(let k=0;k<4;k++)idx.push(start+k,start+(k+1)%4,start+4);
      } else {
        idx.push(start,start+1,start+2);
        if(count===4)idx.push(start,start+2,start+3);
      }
    }
    for(let i=0;i<3;i++){
      const a=(i+1)%3,b=(i+2)%3;
      for(let side=0;side<2;side++){
        const c=side<<i;
        patch([c,c|1<<a,c|1<<a|1<<b,c|1<<b].map(j=>coords[j][i]),.931,true);
      }
      for(let j=0;j<4;j++) {
        const c=((j&1)<<a)|((j>>1)<<b),d=c|1<<i;
        patch([coords[c][a],coords[c][b],coords[d][b],coords[d][a]],.945);
      }
    }
    for(const corner of coords)patch(corner,.81+.24*rnd());
  }
  for(let row=0;row<32;row++) {
    const y=row*.125, offset=(row%2)*.125;
    // Alternate the deep return across the wall thickness. A full and a
    // half-depth end alternate on each face of the exposed bonded section.
    const seam=row%2?.058:-.058, gap=.005+(.001*rnd());
    for(const side of [-1,1]) {
      const z0=side<0?-.175:seam+.005, z1=side<0?seam-.005:.175;
      for(let i=0;i<4+row%2;i++){
        const left=i*.25-.5-offset, right=left+.25;
        const x0=left<=-.5?-.5:left+gap;
        const x1=right>=.5?.5:right-gap;
        const cut=right>.5||left<-.5;
        const heat=rnd(),shade=.93+.285*rnd()-(row<4?.16*(1-row/4):0);
        const tone=[1.21+heat*.235,.946+heat*.805,.961+heat*.757].map(t=>t*shade);
        if(rnd()<.1){tone[0]*=.87;tone[1]*=.78;tone[2]*=.84}
        lay(x0,x1,y+.005,y+.12,z0,z1,tone,cut);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['color',col,3],['uv',uv,2]]){
    g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  }
  g.setIndex(idx);
  g.computeVertexNormals();
  const work=new THREE.Mesh(g,brick);
  work.name='Thirty-two bonded courses';
  root.add(work);
  return root;
}

