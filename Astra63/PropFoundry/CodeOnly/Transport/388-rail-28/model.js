import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.347, .217, 1];

export function createProp() {
  const root = new THREE.Group();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const up = V(0, 1, 0), tau = Math.PI * 2;
  const metal = (name, color, metalness = .56, roughness = .45) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  function group(parent, x=0, y=0, z=0, angle=0) {
    const g = new THREE.Group();
    g.position.set(x,y,z); g.rotation.y = angle; parent.add(g); return g;
  }
  function mesh(parent, geo, mat, x=0, y=0, z=0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x,y,z); parent.add(m); return m;
  }
  // Each face keeps its own normal. The 12 bevel strips blend between faces.
  function block(g, mat, w,h,d, x,y,z, radius=.012) {
    const r = Math.min(w*.48,h*.48,d*.48,radius);
    if (!r) return mesh(g, new THREE.BoxGeometry(w,h,d), mat, x,y,z);
    const verts=[], normals=[], idx=[], half=[w*.5,h*.5,d*.5];
    for (let corner=0;corner<8;corner++) for(let axis=0;axis<3;axis++)
      for(let k=0;k<3;k++) {
        const s = corner & (1<<k) ? 1 : -1;
        verts.push(s*(half[k]-(k===axis?0:r))); normals.push(k===axis?s:0);
      }
    const pos=i=>V().fromArray(verts,i*3);
    function face(a,b,c,d) {
      const p=pos(a), flip=pos(b).sub(p).cross(pos(c).sub(p)).dot(p)<0;
      if(flip) idx.push(c,b,a); else idx.push(a,b,c);
      if(d!==undefined) { if(flip) idx.push(d,c,a); else idx.push(a,c,d); }
    }
    for(let i=0;i<8;i++) {
      const n=i*3; face(n,n+1,n+2);
      for(let a=0;a<3;a++){
        const b=(a+1)%3,c=(a+2)%3;
        if(!(i&(1<<a))) {
          const t=3*(i|(1<<a)); face(n+b,n+c,t+c,t+b);
        }
        if(!(i&(1<<b)) && !(i&(1<<c)))
          face(n+a,n+a+3*(1<<b),n+a+3*((1<<b)|(1<<c)),n+a+3*(1<<c));
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3)); geo.setIndex(idx);
    return mesh(g,geo,mat,x,y,z);
  }
  function span(g,m,a,b,w,d,r=.012) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=block(g,m,w,u.distanceTo(v),d,...c.toArray(),r);
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function rod(g,m,a,b,r,n=12,end=r) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=mesh(g,new THREE.CylinderGeometry(end,r,u.distanceTo(v),n),m,...c.toArray());
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function pipe(g,m,points,r,n=10,steps=16) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return mesh(g,new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  function finish() {
    // Batch fixed hardware by finish to keep draw calls independent of bolt count.
    const bins=new Map(), out=new THREE.Group(); root.updateMatrixWorld(true);
    root.traverse(obj=>{
      if(!obj.isMesh) return;
      const geo=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
      geo.deleteAttribute('uv'); geo.applyMatrix4(obj.matrixWorld);
      if(!bins.has(obj.material)) bins.set(obj.material,[]);
      bins.get(obj.material).push(geo);
    });
    for(const [mat,geos] of bins) {
      const m=mesh(out,mergeGeometries(geos),mat); m.name=mat.name;
    }
    return out;
  }
  // A solid plate cut from a convex pattern in the local plane.
  function plate(g,mat,corners,offset) {
    const n=corners.length, pts=corners.map(p=>V(...p)), step=V(...offset);
    const normal=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
    if(normal.dot(step)<0) pts.reverse();
    const q=pts.map(p=>p.clone().add(step)),data=[];
    function tri(a,b,c){ data.push(...a.toArray(),...b.toArray(),...c.toArray()); }
    for(let i=1;i<n-1;i++){
      tri(pts[0],pts[i+1],pts[i]); tri(q[0],q[i],q[i+1]);
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      tri(pts[i],pts[j],q[j]); tri(pts[i],q[j],q[i]);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3)); geo.computeVertexNormals();
    return mesh(g,geo,mat);
  }

  // Engine shed door set. Opening 4.32 m across, clear to y=4.43 at the
  // spring line and y=5.18 at the crown. Centre standard-gauge rails on x=0.
  // The leaves swing towards +Z with 30 mm clearance above y=.20 rail heads.
  const stones=[0xb5583a,0xa7543c,0x9b4931,0xb46445,0x974730,0xb95d40].map(
    (c,i)=>metal('Fired red brick '+(i+1),c,0,.87));
  const mortar=metal('Aged warm lime mortar',0x9c8e7c,0,.95);
  const stone=metal('Buff ashlar',0xd0b58c,.01,.81);
  const sole=metal('Weathered plinth stone',0xa69275,0,.89);
  const paint=metal('Bottle green structural timber',0x205053,.16,.56);
  const rubbed=metal('Worn painted edges',0x437470,.2,.57);
  const panels=[0x336767,0x32605f,0x396b67,0x345f5e,0x315958].map(
    (c,i)=>metal('Oil painted deal '+(i+1),c,.035,.72));
  const shade=metal('Deep green rebates',0x193537,.11,.73);
  const exposed=metal('Rubbed through oak grain',0x8b7654,.08,.69);
  const oak=metal('Oak ledgers',0x955731,.04,.74);
  const cream=metal('Cream painted sash',0xe6d2a6,.15,.49);
  const iron=metal('Blued iron straps',0x303e44,.54,.5);
  const edge=metal('Worn hinge steel',0x657375,.63,.4);
  const dark=metal('Recessed lock hardware',0x1f2c31,.45,.55);
  const copper=metal('Weathered copper flashing',0x577a70,.46,.51);
  const brass=metal('Bronze door furniture',0xd49a4b,.68,.34);
  const glass=[0x385567,0x34535e,0x426270,0x445d6b].map(
    (c,i)=>metal('Wavy drawn glass '+(i+1),c,.38,.237));
  const reflection=metal('Reflected skylight',0x65808a,.37,.31);
  const sides=[-1,1];
  function pin(x,y,z,r=.033,s=1,m=brass) {
    rod(root,m,[x,y,z],[x,y,z+.026*s],r,6,r*.81);
  }
  const half=2.16, spring=4.43, rise=.75, radius=(half*half+rise*rise)/(2*rise);
  const cy=spring+rise-radius, sweep=Math.asin(half/radius);
  const archY=(x,r=radius)=>cy+Math.sqrt(r*r-x*x);
  function wedge(m,a,b,inner,outer,z,d) {
    const corner=(t,r)=>[Math.sin(t)*r,cy+Math.cos(t)*r,z];
    plate(root,m,[corner(a,inner),corner(b,inner),corner(b,outer),corner(a,outer)],[0,0,d]);
  }
  // Two narrow masonry reveals, bonded in alternate courses.
  for(const s of sides){
    const x=s*2.394;
    block(root,sole,.603,.159,.641,x,.0795,0,.023);
    block(root,stone,.524,.382,.548,x,.349,0,.021);
    block(root,sole,.554,.103,.577,x,.569,0,.015);
    block(root,mortar,.444,3.559,.453,x,2.383,0,.003);
    for(let i=0;i<26;i++){
      const y=.617+(i+.5)*.136;
      if(i%2===0) {
        for(const sign of sides) {
          const m=stones[(i*2+sign+s+11)%6];
          block(root,m,.468,.128,.229,x,y,sign*.119,.007);
        }
      } else {
        for(const sign of sides) {
          const m=stones[(i+sign*2+s+10)%6];
          block(root,m,.229,.128,.468,x+.119*sign,y,0,.007);
        }
      }
    }
    block(root,sole,.515,.098,.516,x,4.167,0);
    block(root,stone,.563,.155,.573,x,4.279,0,.019);
    block(root,sole,.602,.079,.604,x,4.391,0,.012);
    const xo=(radius+.477)*Math.sin(sweep),yo=cy+(radius+.477)*Math.cos(sweep);
    plate(root,stone,[[s*half,spring,-.256],[s*xo,yo,-.256],[s*2.638,yo,-.256],[s*2.638,spring,-.256]], [0,0,.512]);
    // Upright hinge jambs and rear stop fillets.
    block(root,paint,.132,4.235,.384,s*2.13,2.301,.004,.017);
    block(root,shade,.103,4.217,.079,s*2.05,2.313,-.138);
    for(const face of sides){
      block(root,rubbed,.043,4.181,.039,s*2.172,2.312,face*.193,.008);
    }
  }
  // Radial voussoirs, dressed extrados and broad projecting central key.
  for(let i=0;i<29;i++){
    const a=(i/29*2-1)*sweep,b=((i+1)/29*2-1)*sweep;
    wedge(mortar,a,b,radius-.017,radius+.441,-.214,.428);
    if(i===14) {
      wedge(stone,a-.008,b+.008,radius-.082,radius+.537,-.301,.602);
      wedge(sole,a-.009,b+.009,radius+.376,radius+.439,-.318,.636);
    } else {
      wedge(stones[(i*13+Math.floor(i/3))%6],a+.0014,b-.0014,radius-.021,radius+.352,-.25,.50);
      wedge(stone,a+.0008,b-.0008,radius+.35,radius+.444,-.282,.564);
      wedge(sole,a,b,radius+.445,radius+.477,-.262,.524);
    }
    wedge(copper,a,b,radius-.046,radius-.013,-.202,.406);
  }

  // Narrow glazing bars continue through the segmental head of each leaf.
  const arcStrip=(m,x0,x1,r0,r1,z,d)=>{
    plate(root,m,[[x0,archY(x0,r0),z],[x1,archY(x1,r0),z],
      [x1,archY(x1,r1),z],[x0,archY(x0,r1),z]],[0,0,d]);
  };
  for(const s of sides) {
    const c=s*1.038;
    block(root,shade,2.042,2.774,.137,c,1.617,0,.009);
    // Individual chamfered boards. Grain loss gathers at their lower ends.
    for(let j=0;j<12;j++){
      const x=s*(.182+(j+.5)*.145);
      block(root,panels[(j*7+6+s+Math.floor(j/3))%5],.143,2.402,.172,x,1.652,0,.007);
      for(let k=0;k<5;k++) {
        const a=j*1.717+k*3.793+s*2.94,xx=x+.05*Math.sin(a);
        const y=k<2?.539:.574+1.723*Math.sin(a*1.416)**2;
        const w=.0026+.008*Math.sin(a*1.42)**2,h=.063+.378*Math.cos(a*1.242)**2;
        const m=k===0?exposed:k===1?shade:k%2===0?rubbed:panels[4];
        plate(root,m,[[xx-w,y,.0862],[xx+w,y,.0862],[xx+.009,y+h,.0862]],[0,0,.0008]);
      }
    }
    // Mortised perimeter frame.
    for(const x of [.108,1.969]){
      const top=archY(x,radius-.065);
      block(root,paint,.182,top-.23,.243,x*s,(top+.23)/2,0,.015);
      for(const face of sides) block(root,rubbed,.033,top-.361,.034,(x+(x>1?-.069:.069))*s,(top+.307)/2,.124*face,.006);
    }
    for(const [y,h] of [[.382,.304],[2.918,.226]]) {
      block(root,paint,2.034,h,.251,c,y,0,.016);
      block(root,rubbed,1.687,.043,.272,c,y+(y>2?-.092:.133),0,.009);
    }
    // Diagonal compression brace runs from the heel up towards the meeting stile.
    for(const face of sides) {
      span(root,face===1?paint:oak,[1.837*s,.574,.116*face],[.247*s,2.762,.116*face],.2,.097,.012);
      span(root,face===1?rubbed:exposed,[1.886*s,.548,.165*face],[.256*s,2.79,.165*face],.028,.026,.006);
      for(const [x,y] of [[1.774,.658],[1.037,1.671],[.309,2.674]]){
        pin(x*s,y,.161*face,.042,face,iron);
        pin(x*s,y,.18*face,.025,face,brass);
      }
    }
    // The oak head follows the inside of the masonry arch.
    for(let j=0;j<16;j++){
      const x0=(.017+j*2.04/16)*s,x1=(.017+(j+1)*2.04/16)*s;
      arcStrip(paint,x0,x1,radius-.25,radius-.054,-.123,.246);
      arcStrip(rubbed,x0,x1,radius-.251,radius-.218,-.136,.272);
      arcStrip(cream,x0,x1,radius-.286,radius-.246,-.088,.176);
    }
    // Twelve separate lights, complete on both faces.
    const pitch=.428, inner=.181;
    for(let i=0;i<4;i++){
      const l=inner+i*pitch,r=l+pitch,x0=s*l,x1=s*r;
      for(let j=0;j<3;j++){
        const yl=3.013+j*.525;
        const top=x=>j===2?archY(x,radius-.282):yl+.525;
        const mat=glass[(i*3+j*2+s+5)%4];
        plate(root,mat,[[x0,yl,-.022],[x1,yl,-.022],[x1,top(x1),-.022],[x0,top(x0),-.022]],[0,0,.044]);
        if((i+j*2+s+5)%4===1){
          for(const face of sides) {
            const x=Math.min(x0,x1);
            plate(root,reflection,[[x+.061,yl+.026,.0221*face],[x+.092,yl+.026,.0221*face],
              [x+.361,yl+.414,.0221*face],[x+.323,yl+.41,.0221*face]],[0,0,.0007*face]);
          }
        }
      }
    }
    for(let i=0;i<=4;i++){
      const x=s*(inner+i*pitch),top=archY(x,radius-.266);
      block(root,cream,i===0||i===4?.081:.049,top-3.011,.146,x,(top+3.011)/2,0,.008);
    }
    for(let i=0;i<=2;i++) block(root,cream,1.778,i===0?.091:.049,.157,c,3.013+i*.525,0,.007);
    block(root,paint,.119,.778,.228,1.962*s,4.006,0);
    block(root,iron,1.972,.155,.047,c,.314,.145,.009);
    block(root,edge,1.98,.038,.051,c,.252,.147,.006);
    for(let i=0;i<9;i++) pin(s*(.12+i*.226),.313,.162,.026,1,edge);
  }

  // Forged strap hinges. Each strap tapers into a widened spear end.
  for(const s of sides) {
    for(const [y,len] of [[.464,1.147],[2.893,1.308],[4.067,.288]]) {
      const x=2.103*s;
      block(root,iron,.318,.243,.043,s*2.314,y,.259);
      block(root,iron,.245,.131,.065,s*2.179,y,.252);
      for(const k of sides) pin(2.392*s,y+k*.071,.276,.027);
      const tip=2.10-len;
      const end=y>4?1.823:tip+.127;
      plate(root,iron,[[x,y-.098,.147],[s*end,y-.04,.147],[s*end,y+.04,.147],[x,y+.098,.147]], [0,0,.047]);
      block(root,iron,.15,.186,.108,s*1.987,y,.168);
      if(y<4) {
        plate(root,iron,[[s*(tip+.191),y-.021,.152],[s*(tip+.104),y-.082,.152],
          [s*tip,y,.152],[s*(tip+.104),y+.082,.152],[s*(tip+.191),y+.021,.152]], [0,0,.045]);
        for(const offset of [.104,.427,.841])pin((tip+offset)*s,y,.193,.029);
        block(root,iron,.087,.212,.032,s*1.715,y,.206);
        pin(1.715*s,y,.217,.027,1,edge);
        block(root,iron,1.235,.116,.052,s*1.407,y,-.151,.012);
        for(const k of [.91,1.349,1.827]) pin(k*s,y,-.171,.026,-1,edge);
      }
      for(const k of sides) {
        rod(root,iron,[x,y+.011*k,.237],[x,y+.164*k,.237],.071,14);
        rod(root,brass,[x,y+.127*k,.237],[x,y+.158*k,.237],.076,14);
        rod(root,edge,[x,y+.169*k,.237],[x,y+.19*k,.237],.057,10,.042);
      }
      rod(root,edge,[x,y-.032,.237],[x,y+.032,.237],.075,14);
      pin(1.983*s,y,.219,.028);
    }
    // Cast pull handles with moulded bronze feet.
    for(const k of sides) {
      const x=s*.109,z=.171*k;
      block(root,iron,.133,.631,.061,x,1.22,.143*k,.022);
      for(const y of [.956,1.481]) pin(x,y,.168*k,.026,k);
      pipe(root,brass,[[x,1.022,z],[x,1.033,z+.083*k],[x,1.092,z+.114*k],
        [x,1.334,z+.114*k],[x,1.397,z+.083*k],[x,1.408,z]],.026,10,12);
      for(const y of [1.022,1.408]) rod(root,brass,[x,y,z-.011*k],[x,y,z+.035*k],.044,10);
    }
  }
  // Slide bolt with a forged keeper, clasp and captive drop pin.
  block(root,paint,.384,.318,.076,-.208,1.801,.129,.024);
  block(root,paint,.458,.318,.076,.245,1.801,.129,.024);
  block(root,iron,.278,.299,.051,-.22,1.801,.191);
  block(root,iron,.429,.299,.051,.23,1.801,.191);
  rod(root,edge,[-.387,1.811,.241],[.481,1.811,.241],.046,12);
  for(const x of [-.193,.098,.371]){
    block(root,dark,.079,.22,.121,x,1.811,.249,.016);
    for(const s of sides) pin(x,1.811+s*.075,.302,.022);
  }
  rod(root,brass,[.233,1.811,.241],[.233,1.811,.362],.035,10);
  rod(root,brass,[.233,1.811,.362],[.233,1.657,.362],.038,10,.024);
  mesh(root,new THREE.SphereGeometry(.048,10,6),brass,.233,1.651,.362);
  // Paired internal ground and head bolts secure the passive leaf.
  for(const [a,b] of [[.234,1.842],[2.344,5.069]]){
    rod(root,edge,[-.197,a,-.211],[-.197,b,-.211],.032,10);
    for(const h of [a+.158,(a+b)/2,b-.158]) {
      if(h>1&&h<1.5) continue;
      block(root,iron,.121,.11,.125,-.197,h,-.179,.018);
      for(const s of sides) pin(-.197+s*.041,h,-.238,.018,-1);
    }
  }
  rod(root,brass,[-.197,2.39,-.211],[-.423,2.39,-.211],.029,8);
  rod(root,brass,[-.197,1.82,-.211],[-.423,1.82,-.211],.029,8);
  return finish();
}

