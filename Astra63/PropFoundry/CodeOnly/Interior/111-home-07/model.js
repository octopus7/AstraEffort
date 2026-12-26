import * as THREE from 'three';

export const view = [.31, .255, 1];

export function createProp() {
  // Workshop dimensions in mm. The threaded burner and chimney lift off as a unit.
  const lamp = new THREE.Group();
  lamp.name = 'Fluted brass parlour oil lamp';
  lamp.scale.setScalar(.001);
  const tau = Math.PI * 2;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const up = v(0,1,0);
  function finish(name, color, metalness, roughness, extra={}) {
    return new THREE.MeshStandardMaterial({name, color, metalness, roughness, ...extra});
  }
  const brass = finish('Honey brass, spun and wiped',0xd69a4f,.78,.32);
  const high = finish('Bright brass on worn edges',0xf5c36d,.81,.24);
  const shadow = finish('Brown patina in turned grooves',0x84512c,.68,.43);
  const dark = finish('Soot in burner vents',0x342726,.23,.76);
  const green = finish('Deep peacock stove enamel',0x185257,.45,.27);
  const glass = finish('Pale fire-polished chimney glass',0xc0e9f3,.24,.115,
    {transparent:true, opacity:.205, depthWrite:false, side:THREE.DoubleSide});
  const rim = finish('Thick rolled glass lip',0xc9e9f1,.24,.14,
    {transparent:true, opacity:.62, depthWrite:false});
  const glint = finish('Long reflection on wavy glass',0xf2fdff,.03,.11,
    {transparent:true, opacity:.54, depthWrite:false, emissive:0x334553});
  const wick = finish('Charred cotton tape',0x3d3031,.04,.96);
  function put(geometry, material, pos=[0,0,0], axis=up) {
    const obj=new THREE.Mesh(geometry,material);
    obj.position.set(...pos);
    obj.quaternion.setFromUnitVectors(up,axis);
    lamp.add(obj);
    return obj;
  }
  function turn(m, profile, n=40, pos, axis) {
    return put(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,pos,axis);
  }
  function tube(m, points, r, count=24, sides=8) {
    const curve = new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    return put(new THREE.TubeGeometry(curve,count,r,sides,false),m);
  }
  // Raised flutes die out before meeting the spun rims. Use the same vertex
  // twice at the meridian, then average normals for a continuous highlight.
  function repousse(m, profile, lobes, n, pos, axis) {
    const mesh = turn(m,profile,n,pos,axis);
    const g=mesh.geometry, p=g.attributes.position, rows=profile.length;
    for(let i=0;i<=n;i++) {
      const a=tau*i/n;
      const rise=Math.pow(.5+.5*Math.cos(lobes*a),.66);
      profile.forEach(([r,y,d=0],j)=>{
        const R=r+d*rise;
        p.setXYZ(i*rows+j,R*Math.sin(a),y,R*Math.cos(a));
      });
    }
    g.computeVertexNormals();
    const normal=g.attributes.normal;
    for(let j=0;j<rows;j++) {
      const k=n*rows+j;
      const avg = v().fromBufferAttribute(normal,j).add(v().fromBufferAttribute(normal,k)).normalize();
      normal.setXYZ(j,...avg.toArray());
      normal.setXYZ(k,...avg.toArray());
    }
    return mesh;
  }

  // Weighted foot with a lacquered bell and stepped, bright-cut stem.
  turn(shadow,[[0,0],[69,0],[73,1],[75,4],[75,7],[73,9],[0,9]]);
  turn(high,[[72,5],[75,6],[76,8],[75,10],[71,11],[69,14],[66,14]]);
  turn(green,[[70,11],[70,14],[68,17],[63,20],[58,21],[51,23],[44,26],[41,29],[39,35],[34,38],[0,38]]);
  turn(brass,[[52,22],[53,23],[52,25],[46,27],[42,31],[42,35],[40,37],[31,39],[29,43],[28,48],[30,54],[36,60],[47,64],[47,70],[0,70]]);
  turn(high,[[39,31],[42,32],[43,34],[42,36],[38,37]]);
  turn(shadow,[[30,40],[33,41],[33,44],[28,45]]);
  turn(high,[[32,54],[35,56],[36,59],[33,59]]);
  turn(green,[[36,60],[46,60],[49,62],[50,67],[48,70],[46,70]]);
  // A single pressed font with deep melon flutes below the enamel girdle.
  const aged=finish('Tarnish in pressed brass',0xe29d4c,.74,.34,{vertexColors:true});
  const bowl=repousse(aged,[[0,66],[44,66],[49,68,1],[56,71,2.6],[65,76,4.8],[72,83,5.5],
    [77,91,5.5],[80,99,4.7],[82.5,106,2.3],[84,110],[85,114],[0,114]],18,108);
  const tint=[], p=bowl.geometry.attributes.position;
  for(let i=0;i<p.count;i++) {
    const a=Math.atan2(p.getX(i),p.getZ(i)), h=p.getY(i);
    const stain=(.5-.5*Math.cos(18*a))**3*(.38+.07*Math.sin(5*a)+.09*Math.sin(11*a))
      +.28*Math.max(0,(82-h)/16)+.21*Math.max(0,(h-104)/10);
    tint.push(1-.93*stain,1-.8*stain,1-.47*stain);
  }
  bowl.geometry.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  turn(high,[[81,108],[85,109],[86,110.5],[86,113],[85,114],[83,114]],56);
  turn(green,[[82,112],[85,113],[85.3,116],[85.3,127],[84,130],[80,131]],64);
  turn(high,[[82,128],[85,128],[86,129],[86,132],[84,134],[81,134]],56);
  turn(brass,[[81,131],[84,133],[83,137],[80,142],[75,147],[68,151],[56,155],[42,158],[32,159],[0,159]],64);
  // Repeating hand-stamped lozenges on the horizontal belt.
  for(let i=0;i<18;i++) {
    const a=tau*i/18, s=Math.sin(a), c=Math.cos(a);
    const gem=put(new THREE.OctahedronGeometry(1),high,[85.3*s,121,85.3*c]);
    gem.rotation.y=a;
    gem.scale.set(7.5,4.5,1.7);
    const stud=put(new THREE.SphereGeometry(1.65,8,5),brass,[85.6*Math.sin(a+tau/36),121,85.6*Math.cos(a+tau/36)]);
    stud.scale.y=.93;
  }

  // Cast ear handle, two short stems soldered to the tank with rosette washers.
  const ear=(x,y,z=0)=>[-.983*x+.184*z,y,.184*x+.983*z];
  tube(brass,[[73,91],[94,86],[111,94],[125,114],[133,142],[131,164],
    [120,178],[104,180],[90,174],[79,162],[71,146]].map(p=>ear(...p)),6.1,38,10);
  tube(shadow,[[101,89],[115,99],[128,124],[133,147],[129,169],[115,180]].map(p=>ear(...p,4.4)),1.85,22,6);
  for(const [x,y,d] of [[73,92,-.32],[69,145,.76]]) {
    const axis=v(...ear(1,d)).normalize();
    turn(high,[[0,-7],[13,-7],[13,0],[12,3],[9,5],[8,10],[6,11],[0,11]],20,ear(x,y),axis);
  }

  // Off-axis kerosene filler, with a coin-grip screw plug.
  const origin = v(53,154,23), axis=v(.285,.944,.166).normalize();
  turn(shadow,[[0,-7],[16,-7],[16,0],[14,2],[13,7],[0,8]],28,origin.toArray(),axis);
  repousse(high,[[0,5],[14,5],[15,6,1],[15,12,1],[14,13],[11,14],[0,14]],20,60,origin.toArray(),axis);
  turn(brass,[[9,12],[11,14],[10,16],[8,17],[0,17]],24,origin.toArray(),axis);
  const slot=put(new THREE.BoxGeometry(15,.8,2),shadow,origin.clone().addScaledVector(axis,17).toArray(),axis);
  slot.rotateY(.72);

  // Wick raiser. Knurled wheel and square drive spindle below the gallery.
  turn(shadow,[[0,156],[35,156],[37,158],[37,161],[34,163],[24,165],[24,184],[0,184]]);
  turn(high,[[30,160],[35,160],[35,164],[33,165],[25,167],[25,170],[23,170]]);
  turn(brass,[[20,168],[24.5,169],[25,172],[25,182],[27,184],[31,186],[0,186]]);
  const dial=v(.53,0,.848).normalize(), spindle=[0,176,0];
  turn(shadow,[[0,18],[5,18],[5,29],[3,32],[3,56],[0,56]],14,spindle,dial);
  repousse(high,[[0,52],[11,52],[13,53,1.9],[13,57,1.9],[11,58],[0,58]],18,54,spindle,dial);
  turn(green,[[0,58],[10,58],[9,59],[0,59]],24,spindle,dial);
  turn(brass,[[0,58],[5,58],[5,60],[3,61],[0,61]],12,spindle,dial);
  turn(dark,[[0,183],[30,183],[36,190],[36,205],[0,205]]);
  turn(high,[[24,183],[31,183],[38,187],[39,190],[38,192],[34,192]]);
  for(let i=0;i<24;i++) {
    const a=tau*i/24;
    const bar=put(new THREE.BoxGeometry(4.5,12,2.6),brass,[36.6*Math.sin(a),197,36.6*Math.cos(a)]);
    bar.rotation.y=a;
    bar.rotateZ(.15);
  }
  turn(brass,[[35,201],[38,201],[39,203],[39,205],[41,207],[41,211],[40,213],[36,213],[35,210],[0,210]]);
  turn(high,[[39,207],[41,207],[42,209],[41,211],[39,211]]);
  // Chimney spring fingers and rounded brass flame spreader.
  for(let i=0;i<4;i++) {
    const a=tau*(i+.5)/4;
    const strip=tube(brass,[[38,205,0],[39,215,0],[38,224,0],[42,232,0],[45,233,0]],2.5,10,8);
    strip.scale.z=1.65;
    strip.rotation.y=a;
  }
  turn(shadow,[[0,209],[28,209],[29,214],[28,219],[26,222],[20,226],[16,228],[0,228]],32);
  turn(brass,[[28,212],[30,213],[30,216],[28,218],[27,218]],32);
  const tape=put(new THREE.CylinderGeometry(10,10,8,20),wick,[0,230,0]);
  tape.scale.z=.42;

  // A small bent luminous flame made of two concentric, tapered ribbons of fire.
  function flame(name, sections, glow, alpha) {
    const material=finish(name,0xffffff,0,.9,{vertexColors:true,emissive:glow,
      transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
    const object=turn(material,sections,22);
    const geo=object.geometry, p=geo.attributes.position, colors=[];
    for(let i=0;i<p.count;i++) {
      const [, ,x,color]=sections[i%sections.length];
      p.setXYZ(i,p.getX(i)+x,p.getY(i),p.getZ(i)*.72);
      colors.push(...new THREE.Color(color).toArray());
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    return object;
  }
  flame('Golden wick flame',[[1,233,0,0x375fde],[8,236,0,0xff7a23],[11,244,0,0xffca3b],
    [10,253,1,0xfff173],[7,263,1,0xffed8b],[4,271,0,0xffac25],[.15,282,-4,0xff7023]],0xff6c13,1);
  flame('Outer amber flame',[[1,233,0,0x3b5bc7],[10,236,0,0xff9225],[14,246,0,0xffb125],
    [12,255,1,0xffab17],[7,268,1,0xff7210],[4,277,-1,0xff6003],[.1,288,-6,0xff4c0f]],0xfd4903,.3).renderOrder=1;

  // Blown glass; form a broad combustion chamber, pinched neck and flared mouth.
  const shape=[[35,210],[35.7,219],[37,224],[41,231],[46,239],[50,249],[52,258],[52.3,267],
    [50.7,277],[47,287],[42,297],[36,307],[31,317],[28,327],[26.5,339],[26,353],
    [26,376],[26.5,389],[28,398],[31,405],[34,409],[34,410]];
  turn(glass,shape,56).renderOrder=2;
  turn(rim,[[33.5,408],[35,408],[36,409],[36,410],[35,411.4],[33,411.4],[32,410],[32,409],[33.5,408]],48).renderOrder=3;
  // Taper the end of each highlight so it follows the change in glass curvature.
  for(const [start,end,angle,width] of [[3,11,-.56,.097],[5,10,-.735,.029],[6,12,1.42,.04],[13,20,-.54,.065]]) {
    const p=[], index=[];
    for(let i=start;i<=end;i++) {
      const [r,y]=shape[i];
      const w=width*Math.max(.015,Math.sin(Math.PI*(i-start)/(end-start)))**.62;
      for(const a of [angle-w,angle+w]) p.push((r+.22)*Math.sin(a),y,(r+.22)*Math.cos(a));
      const q=2*(i-start);
      if(i>start) index.push(q-2,q-1,q,q,q-1,q+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(index);
    g.computeVertexNormals();
    put(g,glint).renderOrder=4;
  }
  return lamp;
}
