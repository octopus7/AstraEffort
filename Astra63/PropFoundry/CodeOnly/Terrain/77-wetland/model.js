// 개울 자갈밭 · an open-edged gravel bar, approximately 2.55 x 1.7 m.
// Scatter at the stream bed elevation. The stones have no common backing.
import * as THREE from 'three';

export const view = [.37, .91, 1];

export function createProp() {
  const out = new THREE.Group();
  out.name = 'Stream bed | water-worn gravel';
  let seed = 81522;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const between = (a,b) => a+(b-a)*rand();
  const {PI, sin, cos, sqrt, abs, pow, hypot} = Math;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = c => new THREE.Color(c);
  const signedPow = (v,e) => Math.sign(v)*pow(abs(v), e);
  const rocks = [];
  // Closely pack projected elliptical footprints. Small stones can tuck under
  // the curved shoulders of larger ones, including the edges of the patch.
  function place(x,z,a,b,h,theta,rock,vein=0) {
    const u = cos(theta), v = sin(theta);
    const footprint = (p,q,ra,rb,tx,tz) => hypot((p*tx+q*tz)*ra,(q*tx-p*tz)*rb);
    outer: for(const r of rocks){
      const dx=x-r.x, dz=z-r.z;
      if(dx*dx+dz*dz > (a+r.a)**2) continue;
      const arc = Math.atan2(dz,dx);
      const tuck = (.767+.163*Math.min(a/r.a,r.a/a))*(a < .048 ? .93:1);
      for(const offset of [0, .28, -.28, .58, -.58, .9, -.9]){
        const p=cos(arc+offset), q=sin(arc+offset);
        if(dx*p+dz*q > tuck*(footprint(p,q,a,b,u,v)+footprint(p,q,r.a,r.b,r.u,r.v)))
          continue outer;
      }
      return false;
    }
    rocks.push({x,z,a,b,h,u,v,rock,vein});
    return true;
  }
  // Current-sorted clusters: dark slate, greywacke, gneiss, ochre jasper,
  // blue schist, quartz and olive serpentine.
  const tones = [
    ['#3b505c','#667e86','#97a7a4'],
    ['#625b50','#988572','#c8b39b'],
    ['#59656a','#929690','#cccbba'],
    ['#8d5031','#bd8052','#e6b17b'],
    ['#394152','#667286','#959ba9'],
    ['#9f8e75','#ceba98','#ecdfbe'],
    ['#455950','#768775','#a1ae8a'],
    ['#453f45','#725f59','#a28070']
  ].map(triplet => triplet.map(C));
  for (const anchor of [
    [-.48,-.228,.326,.224,.258,-.24,0,2],
    [.017,-.36,.208,.157,.178,.21,2],
    [-.086,.032,.227,.168,.162,-.53,1,1],
    [.42,.035,.278,.193,.231,.16,4,1],
    [.725,-.27,.179,.121,.116,-.65,3],
    [.736,.235,.132,.10,.10,.42,5],
    [-.52,.209,.177,.138,.128,-.18,6],
    [-.84,.138,.165,.096,.123,.44,1],
    [.175,.38,.16,.12,.112,.54,0],
    [-.274,.482,.131,.084,.105,-.45,3]
  ]) place(...anchor);
  const mixture = [0,0,0,1,1,2,2,2,2,3,4,4,5,5,6,7];
  for(const [maxA,minA,count] of [[.171,.123,10],[.123,.08,41],[.08,.048,76],[.048,.029,121],[.029,.014,137]]) {
    let needed=count;
    for(let trial=0; trial<count*64 && needed>0; ++trial) {
      const a=between(minA,maxA), b=a*between(.56,.91);
      const x=between(-1.245,1.245), z=between(-.874,.874);
      const rr=hypot(x/1.18,(z-.098*x-.069*sin(5*x))/.772);
      if (rr+a*.8 > .965 + .064*sin(x*7+z*4)+.074*cos(z*13-x*3)+between(-.07,.115)) continue;
      if (a>.12 && rr>.81) continue;
      const theta = between(-.93,.92)+.39*sin(x*3+z*2);
      const index = mixture[Math.floor(rand()*mixture.length)];
      if(place(x,z,a,b,b*between(.78,1.46),theta,index,a>.067 && rand()<.135?1:0)) needed--;
    }
  }

  const positions=[], normals=[], colors=[], uv=[], indices=[];
  for (const {x,z,a,b,h,u,v,rock,vein} of rocks) {
    const sections = a>.173 ? 16 : a>.105?12 : a>.062?10 : a>.037?8:6;
    const rowCount = a>.173?9 : a>.105?7 : a>.062?6 : 4;
    const phase = between(0,2*PI), exp = between(.59,.98), widthExp=between(.74,1.05);
    const lean = between(-.23,.23), endTilt = between(-.155,.155), bend = between(-.135,.135);
    const shear = between(-.126,.126), cloud=between(.84,1.13);
    const [low,main,hi] = tones[rock];
    const sweep = between(-.51,.43), veinColor=C(rock === 1?'#e1c297':'#ccd2be');
    const rows=[[-1,0],[1,0]];
    for(let j=1;j<=rowCount;j++) rows.push([signedPow(-cos(PI*j/(rowCount+1)),exp),0]);
    if (vein) {
      for (let k=0;k<vein;k++) {
        const center = sweep + k*.147, w = k?.016:between(.033,.055);
        for (let j=rows.length-1;j>=0;--j) if(abs(rows[j][0]-center)<w*1.9) rows.splice(j,1);
        rows.push([center-1.65*w,0],[center-.65*w,k?.41:.71],[center+.58*w,k?.52:.89],[center+1.56*w,0]);
      }
    }
    rows.sort((r,s)=>r[0]-s[0]);
    const verts=[], faces=[], coords=[];
    let bottom=Infinity;
    for (const [t,band] of rows){
      const radius = pow(Math.max(0,1-pow(abs(t),2/exp)),exp*.5);
      const ring = [];
      for(let j=0;j<(radius?sections:1);j++){
        const q = 2*PI*j/sections;
        const jitter=1+.064*cos(3*q+phase+t*.85)+.03*sin(5*q-phase-t*1.2)+.019*cos(7*q+phase+t*3);
        const r = radius*jitter*(1+lean*t);
        const ly = r*signedPow(sin(q),widthExp);
        const lz = r*signedPow(cos(q),widthExp);
        const warp = ((.195+.13*sin(phase))*cos(q+phase) + .04*sin(3*q+phase) + .022*sin(5*q))*(1-t*t);
        const lx = t + warp;
        const px = a*(lx+shear*ly);
        const pz = b*(lz+bend*(1-t*t)+.05*ly);
        const py = h*.5*((ly<-.67?-.67+.55*(ly+.67):ly) + endTilt*t + .075*lz + .045*sin(phase+t*3+q)*r);
        const pos = V(x+u*px-v*pz,py,z+v*px+u*pz);
        bottom = Math.min(bottom,py);
        const tone = THREE.MathUtils.clamp(ly*.82-.12+.38*cos(phase+lx*2+lz)+.18*sin(lz*4-phase+t)+.12*sin(phase+lx*8-lz*4),-1,1);
        const color = main.clone().lerp(tone>0?hi:low,Math.abs(tone)*.87)
          .lerp(veinColor,band*(.77+.17*sin(phase+q*2))).multiplyScalar(cloud*(.39+.105*ly)*(a<.065?.82:1));
        // Broken streaks of dark mineral aggregate, with brighter upper facets.
        const streak=sin(phase+lx*19-lz*9+ly*4+sin(phase+lz*5));
        color.multiplyScalar(.958+.08*cos(phase+t*7+q*3)+streak*.073);
        if (rock===6 || rock===0)
          color.lerp(C('#79814b'),Math.max(0,ly-.2)*Math.max(0,cos(phase+lx*3+lz*2))*.42);
        const vertex = {pos, normal:V(0,0,0), color, s:(t+1)/2, seam:new Map()};
        ring.push(vertex);
        verts.push(vertex);
      }
      coords.push(ring);
    }
    function face(a,b,c,va,vb,vc){
      const n=b.pos.clone().sub(a.pos).cross(c.pos.clone().sub(a.pos));
      a.normal.add(n); b.normal.add(n); c.normal.add(n);
      faces.push([a,b,c,va,vb,vc]);
    }
    for(let i=1;i<coords.length;i++){
      const l=coords[i-1], r=coords[i];
      for(let j=0;j<sections;j++){
        const j2=(j+1)%sections, va=j/sections,vb=(j+1)/sections;
        if(r.length>1)face(l[j%l.length],r[j],r[j2],l.length===1?(va+vb)/2:va,va,vb);
        if(l.length>1)face(l[j],r[j2%r.length],l[j2],va,r.length===1?(va+vb)/2:vb,vb);
      }
    }
    for(const p of verts){ p.pos.y-=bottom; p.normal.normalize(); }
    for(const f of faces) for(let k=0;k<3;k++) {
      const p=f[k], tv=f[k+3];
      if(!p.seam.has(tv)) {
        p.seam.set(tv,positions.length/3);
        positions.push(...p.pos); normals.push(...p.normal);
        colors.push(p.color.r,p.color.g,p.color.b); uv.push(p.s,tv);
      }
      indices.push(p.seam.get(tv));
    }
  }
  const geo = new THREE.BufferGeometry();
  for (const [key,data,n] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  geo.setIndex(indices);
  const mat = new THREE.MeshStandardMaterial({name:'Stream-polished slate, jasper and milky quartz',roughness:.345,metalness:.025,vertexColors:true});
  const gravel = new THREE.Mesh(geo,mat);
  gravel.name='Interlocking rounded creek stones';
  out.add(gravel);
  return out;
}
