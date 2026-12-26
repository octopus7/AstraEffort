import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.44,.38,1];

// 4 m rowhouse frontage, footplates flush at x = +/-2. Street side is +Z.
// Bolt the landing at y=0. From x=-0.124 the stairs descend 1.5 m in 2 m (+X).
export function createProp(){
  const group=new THREE.Group();
  group.name='Area stair balustrade with descending run and landing guard';
  const PI=Math.PI, Y=new THREE.Vector3(0,1,0), Z=new THREE.Vector3(0,0,1);
  const V=(...args)=>new THREE.Vector3(...args), batches=new Map();
  const finish=(name,color,roughness=.46,metalness=.48)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const green=finish('Bottle green enamel',0x245452,.37,.31);
  const iron=finish('Weathered blue iron',0x435765,.53,.62);
  const dark=finish('Oxidised cast iron',0x293d47,.54,.52);
  const edge=finish('Rubbed green paint',0x487e76,.46,.37);
  const bronze=finish('Oil rubbed bronze',0xa76b37,.43,.71);
  const brass=finish('Polished brass edges',0xe4a656,.33,.78);
  const warm=finish('Russet copper petals',0xc66842,.41,.66);
  const zinc=finish('Zinc plated fasteners',0x9ca6a7,.4,.7);
  function put(g,m,x=0,y=0,z=0,q){
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=.008){
    put(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function turned(m,x,y,points,n=12){
    put(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n),m,x,y,0);
  }
  function cyl(m,x,y,z,r,h,n=12,rb=r){
    put(new THREE.CylinderGeometry(r,rb,h,n),m,x,y,z);
  }
  function axis(m,a,b,r,n=10){
    const p=V(...a),v=V(...b),mid=p.clone().lerp(v,.5);
    put(new THREE.CylinderGeometry(r,r,p.distanceTo(v),n),m,...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(Y,v.sub(p).normalize()));
  }
  function band(m,a,b,h,d,r=.006){
    const p=V(...a),v=V(...b),mid=p.clone().lerp(v,.5);
    put(new RoundedBoxGeometry(p.distanceTo(v),h,d,1,r),m,...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(1,0,0),v.sub(p).normalize()));
  }
  function curl(m,points,t){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),18,t,7),m);
  }
  function rosette(x,y){
    put(new THREE.TorusGeometry(.145,.018,8,28),green,x,y);
    for(const z of [-.014,.014])
      put(new THREE.TorusGeometry(.146,.006,6,24),bronze,x,y,z);
    // Four cast petals meet the iron ring, with a peened centre on both faces.
    for(let i=0;i<4;i++){
      const a=PI*.5*i, dx=Math.cos(a),dy=Math.sin(a);
      put(new THREE.SphereGeometry(1,10,6).scale(.064,.032,.021),
          i%2?bronze:warm,x+.078*dx,y+.078*dy,0,new THREE.Quaternion().setFromAxisAngle(Z,a));
    }
    axis(dark,[x,y,-.032],[x,y,.032],.045,12);
    for(const d of [-1,1]){
      axis(brass,[x,y,.03*d],[x,y,.053*d],.029,8);
    }
  }

  const anchors=[[-1.876,0],[-1,0],[-.124,0],[.876,-.75],[1.876,-1.5]];
  for(let i=0;i<anchors.length;i++){
    const [x,y]=anchors[i], primary=i%2===0;
    // Feet seat horizontally on individual steps even on the raking part.
    box(dark,x,y+.020,0,.248,.04,.238,.008);
    box(green,x,y+.049,0,.227,.028,.217,.008);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      cyl(bronze,x+sx*.086,y+.064,sz*.081,.021,.009,10);
      cyl(zinc,x+sx*.086,y+.075,sz*.081,.014,.016,6);
    }
    turned(green,x,y,[[.085,.059],[.091,.069],[.091,.093],[.076,.108],
      [.071,.179],[.071,.243],[.064,.273],[.054,.285],[.044,.348],
      [.04,.736],[.052,.797],[.063,.814],[.065,.855],[.06,.868],
      [.061,1.022],[.08,1.043],[.08,1.066],[.025,1.079]],12);
    cyl(bronze,x,y+.112,0,.08,.019);
    cyl(iron,x,y+.18,0,.077,.066);
    cyl(iron,x,y+.94,0,.072,.126);
    for(const [v,r] of [[.278,.068],[.815,.071],[1.043,.084]]){
      cyl(bronze,x,y+v,0,r,.021);
      cyl(brass,x,y+v+.011,0,r+.001,.006);
    }
    // Fluted neck and a separate acorn finial.
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      cyl(edge,x+Math.sin(a)*.041,y+.552,Math.cos(a)*.041,.0055,.36,6);
    }
    for(const d of [-1,1]){
      for(const h of [.18,.94]){
        axis(bronze,[x,y+h,d*.064],[x,y+h,d*.079],.032,12);
        axis(brass,[x,y+h,d*.075],[x,y+h,d*.087],.019,6);
      }
    }
    if(primary){
      turned(bronze,x,y,[[.046,1.064],[.048,1.089],[.037,1.109],[.067,1.134],
        [.078,1.157],[.078,1.177],[.071,1.18],[.056,1.213],[.026,1.24],
        [.012,1.245],[.001,1.264]],16);
      turned(brass,x,y,[[.072,1.17],[.079,1.179],[.065,1.212],
        [.037,1.241],[.011,1.252],[.001,1.265]],16);
      cyl(dark,x,y+1.168,0,.08,.017,16);
    } else {
      turned(bronze,x,y,[[.05,1.064],[.055,1.08],[.034,1.105],[.001,1.115]]);
    }
  }
  for(let i=0;i<4;i++){
    const [x0,y0]=anchors[i], [x1,y1]=anchors[i+1];
    const middle=(x0+x1)*.5, y=(y0+y1)*.5, run=x1-x0;
    // The tenons enter the sockets on the vertical posts. Back and front match.
    const rail=(m,v,z,h,d,r)=>band(m,[x0,y0+v,z],[x1,y1+v,z],h,d,r);
    rail(dark,.183,0,.083,.079,.009);
    rail(green,.218,0,.031,.092,.009);
    rail(green,.918,0,.083,.09,.012);
    rail(dark,.965,0,.04,.12,.013);
    rail(bronze,.993,0,.037,.105,.015);
    for(const z of [-.052,.052]){
      rail(brass,.983,z,.009,.008,.003);
      rail(edge,.897,z*.856,.012,.011,.004);
    }
    const slope=(y1-y0)/run, rise=(x)=>y+(x-middle)*slope;
    for(const d of [-1,1]){
      const near=.16, far=run*.356;
      for(const radius of [near,far]){
        const x=middle+d*radius,b=rise(x);
        cyl(iron,x,b+.553,0,.022,.675,8);
        // Forged knuckles on the flanking bars.
        if(radius===far) {
          turned(green,x,b,[[.021,.443],[.035,.496],[.041,.524],
            [.042,.578],[.032,.607],[.021,.659]],8);
          cyl(bronze,x,b+.551,0,.044,.026,8);
        }
        for(const v of [.278,.821])cyl(edge,x,b+v,0,.028,.032,8);
      }
      // Raked C scrolls tie the outside pickets into the upper and lower rails.
      for(const flip of [-1,1]){
        const path=[[0,.002],[.41,.008],[.83,.039],[.98,.107],
          [.83,.177],[.48,.182],[.36,.139],[.52,.119],[.62,.137]];
        const pts=path.map(([u,v])=>{
          const x=middle+d*(near+(far-near)*u);
          return [x,rise(x)+(flip>0?.232:.879)+flip*v,0];
        });
        curl(green,pts,.0135);
        put(new THREE.SphereGeometry(.017,8,5),bronze,...pts[pts.length-1]);
      }
    }
    for(const d of [-1,1]){
      cyl(iron,middle,y+.554+d*.235,0,.021,.195,8);
      cyl(bronze,middle,y+.554+d*.19,0,.029,.035,8);
    }
    rosette(middle,y+.554);
  }
  for(const [mat,geos] of batches){
    const obj=new THREE.Mesh(mergeGeometries(geos),mat);
    obj.name=mat.name;
    group.add(obj);
  }
  return group;
}
