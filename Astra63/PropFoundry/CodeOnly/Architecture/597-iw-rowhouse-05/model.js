import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Over-door light for a 1.20 m doorway in a 0.25 m row-house wall.
// Sill centre at (0,0,0), place at y=2.30 m with the street facing +Z.
// 1.28 m semicircular rough opening above the 42 mm transom. Height under 0.70 m.
export const view=[.34,.22,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Row house leaded fanlight';
  const pi=Math.PI, datum=.042, mats=new Map();
  const material=(name,color,metalness=.13,roughness=.47)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  const teal=material('Deep teal painted oak',0x255052);
  const trim=material('Light caught on teal mouldings',0x42736c);
  const shadow=material('Bottle green glazing rebate',0x183a40);
  const ivory=material('Old ivory exterior joinery',0xe6d2a8,.11,.49);
  const gold=material('Burnished brass fillets',0xd29a53,.7,.34);
  const brass=material('Weathered bronze fittings',0x956337,.61,.44);
  const lead=material('Dark lead came',0x394445,.65,.48);
  function glass(name,color,opacity){
    const m=material(name,color,.12,.21);
    m.transparent=true;m.opacity=opacity;m.side=THREE.DoubleSide;m.depthWrite=false;
    m.emissive=new THREE.Color(color).multiplyScalar(.135);
    return m;
  }
  const panes=[
    glass('Pale sea glass',0xb0e1d9,.73),glass('Blue crown glass',0x93cfd4,.76),
    glass('Aquamarine flashed glass',0x3caaa7,.85),glass('Bottle glass border',0x217477,.9),
    glass('Honey amber diamonds',0xffb33f,.9),glass('Saffron cathedral glass',0xee8435,.91),
    glass('Pearl opalescent petals',0xffedbc,.86)
  ];
  function place(g,mat,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(g.index)g=g.toNonIndexed();
    const c=[],p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),z=p.getZ(i);
      let light=.96+.025*Math.sin(u*53+v*39)+.023*Math.cos(z*41+v*19)+.05*v;
      if(mat.transparent){
        const d=Math.hypot(u,v-datum);
        light=.82+.2*Math.sin((d-.10)*7)+.08*Math.cos(u*38-v*29)+.07*Math.sin(v*71+u*24);
      }
      c.push(light,light,light*(1.015-.03*v));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    if(!mats.has(mat))mats.set(mat,[]);
    mats.get(mat).push(g);
  }
  function box(x,y,z,w,h,d,m,r=.003,angle=0){
    const g=new RoundedBoxGeometry(w,h,d,1,r);g.rotateZ(angle);place(g,m,x,y,z);
  }
  const point=(r,a)=>new THREE.Vector2(r*Math.cos(a),datum+r*Math.sin(a));
  function arc(r,a,b,n){
    return Array.from({length:n+1},(_,i)=>point(r,a+(b-a)*i/n));
  }
  // Sweep a closed joiner's profile around the arch. Repeated profile stations
  // keep the small flats between the ovolo and the recessed beads.
  function arch(profile,mat,n=54,begin=0,end=pi){
    const pts=[],idx=[],uv=[],v=[0],count=profile.length;
    for(let j=1;j<count;j++)v.push(v[j-1]+Math.hypot(profile[j][0]-profile[j-1][0],profile[j][1]-profile[j-1][1]));
    for(let i=0;i<=n;i++){
      const a=begin+(end-begin)*i/n;
      for(let j=0;j<count;j++){
        const [r,z]=profile[j],p=point(r,a);
        pts.push(p.x,p.y,z);uv.push(i/n,v[j]/v[count-1]);
        if(i<n&&j<count-1){
          const k=i*count+j;
          idx.push(k,k+count,k+1,k+1,k+count,k+count+1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();place(g,mat);
    if(begin>0){
      for(const angle of [begin,end]){
        const cap=new THREE.ShapeGeometry(new THREE.Shape(profile.slice(0,-1).map(([r,z])=>new THREE.Vector2(r,z))));
        const p=cap.attributes.position;
        for(let i=0;i<p.count;i++){
          const a=point(p.getX(i),angle);
          p.setXYZ(i,a.x,a.y,p.getY(i));
        }
        if(angle===end)cap.index.array.reverse();
        cap.computeVertexNormals();place(cap,mat);
      }
    }
  }
  function bead(r,z,t,m,n=52){
    const curve=new THREE.TorusGeometry(r,t,8,n,pi);
    place(curve,m,0,datum,z);
  }
  function came(points,t=.0055,mat=lead){
    const path=new THREE.CurvePath();
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      path.add(new THREE.LineCurve3(new THREE.Vector3(a.x,a.y,0),new THREE.Vector3(b.x,b.y,0)));
    }
    place(new THREE.TubeGeometry(path,Math.max(3,(points.length-1)*2),t,7,false),mat);
  }
  // Mitred borders hold the coloured lozenges even at the acute tips.
  function bezel(points){
    const center=points[0].clone().lerp(points[2],.5);
    const loop=(amount)=>points.map(p=>p.clone().addScaledVector(p.clone().sub(center).normalize(),amount));
    const shape=new THREE.Shape(loop(.0045));
    shape.holes.push(new THREE.Path(loop(-.0045).reverse()));
    const g=new THREE.ExtrudeGeometry(shape,{depth:.007,bevelEnabled:true,bevelSegments:1,bevelSize:.001,bevelThickness:.001});
    place(g,lead,0,0,-.0035);
  }
  function pane(points,m){
    const shape=new THREE.Shape(points);
    const g=new THREE.ShapeGeometry(shape);
    const pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/1.12,(pos.getY(i)-datum)/.56);
    place(g,m);
  }
  // The through-frame is 250 mm deep. Projecting architraves stand clear of the wall.
  arch([[.56,-.125],[.635,-.125],[.64,-.12],[.64,.119],[.635,.125],[.56,.125],
     [.555,.118],[.555,-.119],[.56,-.125]],teal);
  arch([[.61,.103],[.643,.103],[.648,.109],[.648,.138],[.643,.146],[.635,.15],
    [.628,.148],[.624,.14],[.613,.139],[.609,.131],[.61,.103]],ivory);
  arch([[.56,.111],[.591,.111],[.596,.126],[.594,.134],[.582,.137],[.575,.13],
    [.565,.13],[.559,.125],[.56,.111]],trim);
  bead(.604,.125,.0045,gold);bead(.567,.126,.005,ivory);
  bead(.612,-.123,.011,trim);bead(.568,-.122,.008,ivory);
  arch([[.542,-.02],[.564,-.02],[.564,.026],[.546,.026],[.542,.02],[.542,-.02]],shadow);
  bead(.545,.021,.006,trim);bead(.545,-.019,.005,trim);
  // The painted transom and its projecting drip are flat on the bottom datum.
  box(0,.021,0,1.28,.042,.25,teal,.004);
  box(0,.016,.124,1.327,.032,.064,ivory,.005);
  box(0,.037,.134,1.305,.012,.039,trim,.003);
  box(0,.025,-.123,1.287,.027,.026,trim);
  box(0,.045,0,1.13,.018,.048,shadow);
  for(const s of [-1,1]){
    box(s*.603,.067,.127,.101,.079,.057,ivory,.007);
    box(s*.603,.065,.155,.073,.044,.008,teal,.003);
    place(new THREE.SphereGeometry(1,12,6).scale(.011,.011,.005),gold,s*.603,.065,.161);
  }
  // A little projecting key terminates the concentric bands at the crown.
  arch([[.567,.12],[.647,.12],[.652,.132],[.652,.159],[.644,.166],[.571,.166],
    [.564,.16],[.564,.135],[.567,.12]],ivory,6,pi/2-.09,pi/2+.09);
  box(0,.65,.165,.064,.057,.01,teal,.005);
  place(new THREE.SphereGeometry(1,14,7).scale(.017,.017,.008),gold,0,.65,.172);
  // Nine scalloped lights; each cut piece is a separate pane with shared lead edges.
  const n=9,step=pi/n;
  for(let k=0;k<n;k++){
    const a0=k*step,a1=(k+1)*step,mid=(a0+a1)*.5;
    const left=point(.292,a0),right=point(.292,a1);
    const tip=point(.469,mid),foot=point(.122,mid);
    const crown=arc(.469,a0,a1,8);
    const curve=(a,b,sign)=>new THREE.CubicBezierCurve(a,point(.367,mid+sign*.105),point(.417,mid+sign*.123),b).getPoints(9);
    const l=curve(left,tip,-1),r=curve(right,tip,1);
    pane([...l,...crown.slice(0,4).reverse()],panes[2]);
    pane([...r,...crown.slice(5)],panes[2]);
    const gemL=point(.226,mid-.087),gemR=point(.226,mid+.087),gemTop=point(.322,mid);
    pane([foot,gemL,gemTop,gemR],panes[k%2?4:6]);
    pane([foot,gemL,gemTop,tip,...l.slice(0,-1).reverse(),...arc(.122,a0,mid,4).slice(0,-1)],panes[k%2?1:0]);
    pane([foot,gemR,gemTop,tip,...r.slice(0,-1).reverse(),...arc(.122,a1,mid,4).slice(0,-1)],panes[k%2?0:1]);
    came(l);came(r);bezel([foot,gemL,gemTop,gemR]);
    came([gemTop,tip],.0038);
    const outer=arc(.546,a0,a1,8),p=point(.508,mid-.091),q=point(.508,mid+.091);
    pane([tip,p,outer[4],q],panes[k%2?5:4]);
    pane([...crown.slice(0,5),p,...outer.slice(0,5).reverse()],panes[3]);
    pane([...crown.slice(4),...outer.slice(4).reverse(),q],panes[3]);
    bezel([tip,p,outer[4],q]);
    if(k>0){
      const center=point(.332,a0);
      box(center.x,center.y,0,.443,.021,.042,shadow,.003,a0);
      box(center.x,center.y,.021,.439,.012,.008,trim,.003,a0);
      const hub=point(.469,a0);
      place(new THREE.SphereGeometry(1,10,5).scale(.014,.014,.009),gold,hub.x,hub.y,.023);
    }
  }
  bead(.469,0,.01,lead,72);bead(.469,.007,.0045,brass,72);
  // Gold half sun held between the short muntins at the centre of the sill.
  pane([point(0,0),...arc(.122,0,pi,36)],panes[4]);
  bead(.122,0,.014,shadow,36);bead(.122,.011,.006,gold,36);
  for(let i=1;i<7;i++)came([point(.04,pi*i/7),point(.122,pi*i/7)],.0042,brass);
  place(new THREE.CylinderGeometry(.05,.05,.045,24,1,false,-pi/2,pi).rotateX(pi/2).rotateZ(pi),brass,0,datum,0);
  bead(.048,.024,.005,gold,24);
  box(0,.048,.018,.134,.016,.038,brass,.004);
  for(const [mat,batch] of mats){
    const mesh=new THREE.Mesh(mergeGeometries(batch),mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
