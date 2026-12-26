import * as THREE from 'three';

export const view = [.53, .29, 1];

// 4.40 m split-rim engine wheel. Centre bore and gib key seat run through the wheel.
export function createProp() {
  const wheel = new THREE.Group();
  wheel.name = "Six-arm mill engine flywheel";
  const tau = Math.PI * 2, {sin,cos} = Math;
  const paint = (name, color, metalness, roughness) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const lacquer = paint('Vermilion coach enamel',0xb53e29,.35,.34);
  const shaded = paint('Oxide red cast recesses',0x74251c,.31,.47);
  const highlight = paint('Worn raised edges',0xca5838,.46,.36);
  const piping = paint('Hand laid ochre lining',0xffcc72,.4,.3);
  const iron = paint('Gunblue flange iron',0x394951,.69,.36);
  const steel = paint('Turned carbon steel',0x91a1a4,.79,.29);
  const wear = paint('Burnished contact band',0xb3bcb9,.77,.27);
  const brass = paint('Oil polished gunmetal bronze',0xd29848,.68,.33);
  const dark = paint('Graphite and grease',0x24292c,.48,.51);
  const add = (g,m,x=0,y=0,z=0,rz=0) => {
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y+2.2004,z); o.rotation.z=rz; wheel.add(o); return o;
  };
  // The radius/axial sections deliberately keep hard edges at each lathe cut.
  function turn(m,profile,n=104) {
    const p=[],v=[],idx=[], tint=[];
    for(let j=0;j<profile.length;j++){
      const [r,z]=profile[j], [s,w]=profile[(j+1)%profile.length];
      const h=Math.hypot(w-z,s-r), start=p.length/3;
      for(let i=0;i<=n;i++){
        const a=tau*i/n, c=cos(a),d=sin(a);
        const shade=.955+.028*sin(5*a+z*4)+.036*cos(13*a+r)+.027*sin(27*a+2*r);
        p.push(c*r,d*r,z,c*s,d*s,w);
        for(let k=0;k<2;k++){
          v.push(c*(w-z)/h,d*(w-z)/h,(r-s)/h);
          tint.push(shade,shade*.995,shade*.983);
        }
        if(i<n){const b=start+2*i;idx.push(b,b+2,b+1,b+1,b+2,b+3);}
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,a] of [['position',p],['normal',v],['color',tint]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));
    g.setIndex(idx);
    const mat=m.clone();mat.vertexColors=true;add(g,mat);
  }
  function ring(m,r,s,z,w,n=104) {turn(m,[[r,z],[s,z],[s,w],[r,w]],n);}
  function flat(m,r,s,z,n=104) {
    const g=new THREE.RingGeometry(r,s,n);
    for(const k of [-1,1]) add(g,m,0,0,z*k).rotation.y=k<0?Math.PI:0;
  }
  function die(shape,depth,b,curveSegments=5) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments});
    return g.translate(0,0,b-depth/2);
  }
  function cut(list,d,b) {
    const s=new THREE.Shape(list.map(([x,y])=>new THREE.Vector2(x,y)));
    s.closePath();return die(s,d,b);
  }
  function bolt(x,y,z,r,k) {
    const h=r*.66;
    add(new THREE.CylinderGeometry(r*1.22,r*1.22,h*.42,12),dark,x,y,k*(z+h*.15)).rotation.x=k*Math.PI/2;
    add(new THREE.CylinderGeometry(r*.93,r,h,6),wear,x,y,k*(z+h*.78)).rotation.x=k*Math.PI/2;
    add(new THREE.CylinderGeometry(r*.43,r*.43,h*.34,8),iron,x,y,k*(z+h*1.38)).rotation.x=k*Math.PI/2;
  }
  // Wide machined tyre over a much thicker painted casting.
  turn(steel,[[2.064,-.31],[2.165,-.31],[2.195,-.284],[2.2,-.24],[2.2,.24],
    [2.195,.284],[2.165,.31],[2.064,.31]]);
  ring(wear,2.198,2.2002,-.159,.135);
  for(const z of [-.19,.178]) ring(iron,2.198,2.2004,z,z+.008);
  flat(wear,2.13,2.15,.311);
  turn(shaded,[[1.756,-.226],[1.8,-.275],[2.084,-.275],[2.084,.275],
    [1.8,.275],[1.756,.226]]);
  for(const k of [-1,1]) {
    const section=[[1.767,.22],[2.087,.22],[2.087,.285],[2.066,.306],[1.811,.306],[1.767,.268]];
    const pts=section.map(([r,z])=>[r,z*k]);
    turn(lacquer,k>0?pts:pts.reverse());
  }
  flat(piping,1.844,1.866,.307);flat(piping,2.002,2.013,.307);
  flat(highlight,1.815,1.829,.307);
  flat(iron,2.079,2.103,.312);
  // Short irregular patches polished back to metal at the rim and a few nicks
  // in the ochre lining. Both faces are made in one batch.
  const nicks=[];
  for(const k of [1,-1])for(let i=0;i<44;i++){
    const a=2.391*i+k*.18;
    const r=i%4===0 ? 2.01 : i%2===0 ? 1.814 : 2.064;
    const len=.012+.01*sin(i*27), depth=.005+.003*cos(i*11), z=.308*k;
    const point=(a,r)=>[cos(a)*r,sin(a)*r,z];
    nicks.push(...point(a,r),...point(a+len*k,r),...point(a+.31*len*k,r-depth));
  }
  const patina=new THREE.BufferGeometry();
  patina.setAttribute('position',new THREE.Float32BufferAttribute(nicks,3));
  patina.computeVertexNormals();
  const flecks=steel.clone();flecks.side=THREE.DoubleSide;add(patina,flecks);

  // Swept arm with flared feet. Successive shallow castings create a proud bead
  // and a hollow-looking relief with a tapered, hand painted line down the web.
  const arm = new THREE.Shape();
  arm.moveTo(.365,-.253);
  arm.bezierCurveTo(.72,-.181,1.04,-.053,1.404,-.029);
  arm.bezierCurveTo(1.64,-.013,1.7,-.093,1.817,-.157);
  arm.lineTo(1.78,.377);
  arm.bezierCurveTo(1.64,.208,1.535,.214,1.366,.191);
  arm.bezierCurveTo(.98,.159,.729,.09,.377,.244);arm.closePath();
  const rib = new THREE.Shape();
  rib.moveTo(.55,-.13);
  rib.bezierCurveTo(.862,-.068,1.235,.06,1.665,.036);
  rib.lineTo(1.694,.154);
  rib.bezierCurveTo(1.24,.156,.853,.052,.55,.124);rib.closePath();
  const line = new THREE.Shape();
  line.moveTo(.635,-.027);line.bezierCurveTo(1,.037,1.251,.091,1.633,.098);
  line.bezierCurveTo(1.18,.123,.925,.042,.635,.021);line.closePath();
  const cast=die(arm,.292,.038,10), bead=die(rib,.039,.014,8),
    stripe=die(line,.006,0);
  const phase = -.148;
  for(let i=0;i<6;i++){
    const a=phase+tau*i/6;
    add(cast,lacquer,0,0,0,a);
    for(const k of [-1,1]){
      add(bead,shaded,0,0,k*.157,a);
      add(stripe,piping,0,0,k*.178,a);
    }
  }

  // Bell boss, bolted cheek plates and open bronze bush.
  turn(lacquer,[[.292,-.365],[.466,-.365],[.535,-.328],[.572,-.22],[.615,-.153],
    [.615,.153],[.572,.22],[.535,.328],[.466,.365],[.292,.365]],64);
  flat(piping,.494,.51,.349,64);
  ring(iron,.292,.47,-.385,.385,64);
  flat(brass,.443,.461,.386,64);
  turn(steel,[[.215,-.505],[.275,-.505],[.301,-.47],[.301,-.425],[.338,-.387],
    [.338,.387],[.301,.425],[.301,.47],[.275,.505],[.215,.505]],64);
  flat(iron,.264,.277,.506,64);
  const sleeve=new THREE.Shape();sleeve.absarc(0,0,.239,0,tau);
  const slot=new THREE.Path(), ang=Math.asin(.036/.154);
  slot.absarc(0,0,.154,Math.PI/2-ang,Math.PI/2+ang,true);
  slot.lineTo(-.036,.189);slot.lineTo(.036,.189);slot.closePath();
  sleeve.holes.push(slot);
  const bush=die(sleeve,1.045,.006,24), pos=bush.attributes.position;
  const colors=[];
  for(let i=0;i<pos.count;i++){
    const inside=Math.abs(pos.getZ(i))<.52 && Math.hypot(pos.getX(i),pos.getY(i))<.205;
    const tone=inside?.22:1;
    colors.push(tone,tone,tone);
  }
  bush.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const oily=brass.clone();oily.vertexColors=true;add(bush,oily,0,0,0,.25);
  for(let i=0;i<8;i++){
    const a=tau*i/8+.25;
    for(const k of [-1,1])bolt(.391*cos(a),.391*sin(a),.387,.044,k);
  }

  // Two diametrically opposite scarf joints, each strapped on both faces.
  const strap=cut([[1.83,-.185],[1.872,-.234],[2.007,-.234],[2.046,-.185],
    [2.024,0],[2.046,.185],[2.007,.234],[1.872,.234],[1.83,.185],[1.85,0]],.059,.012);
  const bridge=cut([[1.662,-.11],[1.7,-.15],[1.79,-.21],[1.79,.21],
    [1.7,.15],[1.662,.11]],.49,.022);
  for(let i=0;i<2;i++){
    const a=phase+Math.PI*(i+.5), c=cos(a),s=sin(a);
    add(bridge,shaded,0,0,0,a);
    add(new THREE.BoxGeometry(.51,.009,.614),dark,1.924*c,1.924*s,0,a);
    for(const k of [-1,1]){
      add(strap,iron,0,0,.332*k,a);
      for(const r of [1.889,1.99])for(const q of [-.132,.132])
        bolt(c*r-s*q,s*r+c*q,.362,.038,k);
    }
  }
  return wheel;
}
