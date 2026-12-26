import * as T from 'three';

export const view = [-.56, .46, 1];

export function setState(root, active) {
  root.getObjectByName('Filler cap hinge').rotation.z = active ? -1.91 : 0;
  root.getObjectByName('Locking lever pivot').rotation.z = active ? -.60 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Olive enamel field fuel can';
  const paint = (name, color, roughness=.56, metalness=.28) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const enamel = paint('Field olive',0x69734c);
  const pressed = paint('Polished enamel',0x747f54,.48,.34);
  const side = paint('Sidewall enamel',0x5f6948);
  const ridge = paint('Rubbed edge',0x869064,.45,.38);
  const weld = paint('Deep olive',0x424d36,.63,.35);
  const recess = paint('Seal shadows',0x293328,.75);
  const ivory = paint('Aged ivory paint',0xe8dbab,.72,.05);
  const amber = paint('Amber patch',0xd29a44,.60,.14);
  const steel = paint('Blued hardware',0x374044,.39,.68);
  const zinc = paint('Worn zinc',0xa2a289,.45,.72);
  const raw = paint('Weathered steel',0x72644e,.66,.52);
  const brass = paint('Safety pin',0xe5ac54,.42,.68);
  const rubber = paint('Gasket',0x222723,.78,.04);
  const voidMat = paint('Neck interior',0x101616,.98,0);
  const red = paint('Latch vermilion',0xb44428,.45,.34);
  const redTop = paint('Latch edge',0xe56b39,.47,.31);
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const group = (parent,name,x=0,y=0,z=0) => {
    const g=new T.Group();
    g.name=name;
    g.position.set(x*.001,y*.001,z*.001);
    parent.add(g);
    return g;
  };
  // Shape coordinates are millimetres. All exported transforms use metres.
  function mesh(parent,name,geo,mat,x=0,y=0,z=0) {
    const obj=new T.Mesh(geo.scale(.001,.001,.001),mat);
    obj.name=name;
    obj.position.set(x*.001,y*.001,z*.001);
    parent.add(obj);
    return obj;
  }
  // Parallel outlines of a rounded polygon, including the inner X fillets.
  function contour(corners,inset=0,steps=5) {
    const points=corners.map(([x,y])=>new T.Vector2(x,y)),out=[];
    const n=points.length;
    for(let i=0;i<n;i++) {
      const p=points[i],a=p.clone().sub(points[(i+n-1)%n]).normalize();
      const b=points[(i+1)%n].clone().sub(p).normalize();
      const turn=Math.atan2(a.cross(b),a.dot(b));
      const sign=Math.sign(turn), r=corners[i][2], angle=Math.atan2(-a.x*sign,a.y*sign);
      const center=p.clone().addScaledVector(a,-r*Math.tan(Math.abs(turn)/2));
      center.addScaledVector(new T.Vector2(-a.y,a.x),r*sign);
      for(let j=0;j<=steps;j++) {
        const t=angle+turn*j/steps;
        out.push([center.x+Math.cos(t)*(r-inset*sign),center.y+Math.sin(t)*(r-inset*sign)]);
      }
    }
    return out;
  }
  function rounded(cx,cy,w,h,r) {
    return [[cx-w/2,cy-h/2,r],[cx+w/2,cy-h/2,r],
            [cx+w/2,cy+h/2,r],[cx-w/2,cy+h/2,r]];
  }
  // Loft consecutive rings. The U coordinate follows the perimeter.
  function loft(parent,name,rings,mat) {
    const n=rings[0].length, pos=[],uv=[],idx=[];
    const arc=[0],dist=[0];
    for(let i=0;i<n;i++) arc.push(arc[i]+rings[0][i].distanceTo(rings[0][(i+1)%n]));
    for(let r=1;r<rings.length;r++) dist.push(dist[r-1]+rings[r-1][0].distanceTo(rings[r][0]));
    for(let r=0;r<rings.length;r++) {
      for(let i=0;i<=n;i++) {
        pos.push(...rings[r][i%n].toArray());
        uv.push(arc[i]/arc[n],dist[r]/dist[dist.length-1]);
        if(i<n && r<rings.length-1) {
          const a=r*(n+1)+i,b=a+n+1;
          idx.push(a,a+1,b+1,a,b+1,b);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // Match normals across the UV seam.
    const normal=geo.attributes.normal;
    for(let r=0;r<rings.length;r++) {
      const a=r*(n+1), b=a+n;
      const m=v().fromBufferAttribute(normal,a).add(v().fromBufferAttribute(normal,b)).normalize();
      normal.setXYZ(a,m.x,m.y,m.z);normal.setXYZ(b,m.x,m.y,m.z);
    }
    return mesh(parent,name,geo,mat);
  }
  function plate(parent,name,outline,z,mat,back=false) {
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ShapeGeometry(shape);
    const coords=geo.attributes.uv;
    geo.computeBoundingBox();
    const {min,max}=geo.boundingBox;
    for(let i=0;i<coords.count;i++) {
      coords.setXY(i,(coords.getX(i)-min.x)/(max.x-min.x),(coords.getY(i)-min.y)/(max.y-min.y));
    }
    if(back) geo.setIndex(Array.from(geo.index.array).reverse()).computeVertexNormals();
    return mesh(parent,name,geo,mat,0,0,z);
  }
  function rim(parent,name,shape,rows,mat,steps=5) {
    return loft(parent,name,rows.map(([offset,z]) =>
      contour(shape,offset,steps).map(([x,y])=>v(x,y,z))),mat);
  }
  function raised(parent,name,shape,rows,mat,steps=5) {
    rim(parent,name+' • edges',shape,rows,mat,steps);
    const [offset,z]=rows[rows.length-1];
    return plate(parent,name,contour(shape,offset,steps),z,mat);
  }
  function solid(parent,name,shape,half,bevel,mat,steps=3) {
    raised(parent,name,shape,[[bevel,-half],[0,-half+bevel],[0,half-bevel],[bevel,half]],mat,steps);
    plate(parent,name+' • inner',contour(shape,bevel,steps),-half,mat,true);
  }
  function turned(parent,name,profile,mat,n=32) {
    return loft(parent,name,profile.map(([r,y])=>Array.from({length:n},(_,i)=>{
      const t=i*2*Math.PI/n;
      return v(r*Math.cos(t),y,-r*Math.sin(t));
    })),mat);
  }
  function axle(parent,name,x,y,z,r,length,mat,segments=16,alongZ=true) {
    const p=mesh(parent,name,new T.CylinderGeometry(r,r,length,segments),mat,x,y,z);
    if(alongZ) p.rotation.x=Math.PI/2;
    return p;
  }

  const body=group(root,'Pressed tank');
  const profile=[[-173,2,26],[173,2,26],[173,398,44],[-44,398,46],[-173,339,32]];
  rim(body,'Formed side walls',profile,[[0,-59],[0,59]],side,7);
  rim(body,'Weld groove',profile,[[.1,-7],[-1,-6],[-1,6],[.1,7]],weld,7);
  rim(body,'Rolled joint',profile,[[-.8,-4.7],[-1.9,-3.9],[-2,-2.4],[-2,2.4],[-1.9,3.9],[-.8,4.7]],pressed,7);
  const arms=[];
  for(let q=0;q<4;q++) {
    for(let [x,y,r] of [[58,36,30],[133,111,14],[111,133,14],[36,58,30]]) {
      for(let i=0;i<q;i++) [x,y]=[-y,x];
      arms.push([x,186+y,r]);
    }
  }
  for(const sign of [1,-1]) {
    const face=group(body,sign>0?'Front pressing':'Rear pressing');
    if(sign<0) face.rotation.y=Math.PI;
    const faceProfile=profile.map(([x,y,r])=>[sign*x,y,r]);
    if(sign<0) faceProfile.reverse();
    const curve=Array.from({length:7},(_,i)=>{
      const t=Math.PI*i/12;
      return [21*(1-Math.cos(t)),59+21*Math.sin(t)];
    });
    raised(face,'Shoulder and face',faceProfile,curve,enamel,7);
    rim(face,'Cruciform draw',arms,[[-5,79.8],[-2,80.3],[1,81.7],[5.5,86.3],[8,87.65]],enamel);
    raised(face,'X reinforcement',arms,[[8,87.65],[10,88.2],[11.5,88.3]],pressed);
    const boss=rounded(0,186,85,85,16);
    rim(face,'Maker recess',boss,[[0,88.15],[2.3,89.4],[4,90],[6,89.35],[8.4,88.42]],enamel);
    plate(face,'Pressed centre',contour(boss,8.4),88.42,side);
    // Interrupted painted fuel drop pictogram.
    if(sign>0) {
      plate(face,'Fuel mark • left',[
        [-1.4,210],[-1.4,200],[-3.8,199],[-1.4,198],[-1.4,164],[-8,165.8],[-14,171],
        [-16.5,177],[-16.4,185],[-13,192],[-10,196],[-9.7,193],[-8.7,198]
      ],88.60,ivory);
      plate(face,'Fuel mark • right',[
        [1.5,210],[10,197],[15,189],[16.6,184],[16.3,177.5],[14,173.5],[11,173],
        [13.4,172],[8,166],[1.5,164],[1.5,169],[6,171],[10,176],[10.5,183],[9,183],
        [7,178],[4,175],[1.5,174]
      ],88.60,ivory);
    }
    const stripe=group(face,'Identification bars',sign*54,340,80.16);
    stripe.rotation.z=-.10;
    plate(stripe,'Amber bar',[[-35,-10],[-25,-10],[-13,11],[-23,11]],0,amber);
    plate(stripe,'Ivory bar',[[-20,-10],[26,-10],[29,-6],[25,-5],[30,-4],
      [38,11],[14,11],[11,9],[11,11],[-8,11]],0,ivory);
    plate(stripe,'Paint break',[[1,-4],[3,-3],[11,-2],[8,-4]],.08,enamel);
    // Rolled bumper press on the bottom edge.
    const toe=rounded(0,39,145,12,5.6);
    raised(face,'Heel rib',toe,[[0,79.85],[2,81.3],[4.7,82.25]],side);
    const foot=group(body,'Bottom runner',0,0,sign*47);
    solid(foot,'Contact foot',rounded(0,2.25,268,4.5,2.1),10,1.25,weld);
  }

  function scar(parent,x,y,z,width,h,angle=0) {
    const patch=group(parent,'Abrasion',x,y,z);
    patch.rotation.z=angle;
    const fleck=[[-.52,.23],[-.25,.4],[-.18,.19],[.03,.45],[.2,.28],[.26,.48],
                 [.55,-.02],[.19,-.16],[.02,-.4],[-.28,-.36]];
    plate(patch,'Exposed primer',fleck.map(([a,b])=>[a*width,b*h]),0,raw);
    plate(patch,'Polished scratch',fleck.map(([a,b])=>[(a*.77-.02)*width,(b*.44+.09)*h]),.07,zinc);
  }
  for(const sign of [1,-1]) {
    const wall=group(body,'End panel',173*sign,0,0);
    wall.rotation.y=sign*Math.PI/2;
    for(const half of [-1,1]) {
      const run=sign>0 ? 221 : 178;
      const bead=rounded(half*32,run*.5+73,24,run,11.6);
      raised(wall,'Side rib',bead,[[0,-.2],[2.3,.4],[6,3.35],[9.3,4.3]],side,4);
      scar(wall,half*32,half>0?124:219,4.45,21,2.7,Math.PI/2);
      scar(wall,half*49,half>0?66:74,.14,13,3.7,-.09);
      scar(wall,half*47,half>0?70:81,.14,5,2.4,.11);
    }
    const wallFace=body.getObjectByName(sign===1?'Front pressing':'Rear pressing');
    for(const [x,y,l,h,a] of [[-133,28,23,3.2,.07],[-124,31,7,1.8,-.07],
          [-141,55,9,2.7,-.20],[121,30,32,2.5,-.09],[139,34,9,2.8,.13],
          [-145,282,13,2.8,1.38],[147,251,18,3,1.5],[125,343,12,3.7,.31]]) {
      scar(wallFace,x*sign,y,80.15,l,h,a*sign);
    }
    scar(wallFace,-95,91,88.44,20,2.5,.785);
    scar(wallFace,-104,82,88.44,6,3.6,.785);
    scar(wallFace,112,298,88.44,11,2.7,.785);
  }
  const grip=group(root,'Three carrying handles');
  const leftPad=group(grip,'Front anchor',-33,396,0);
  solid(leftPad,'Shoulder saddle',rounded(0,0,39,14,5),66,3.25,weld);
  const rightPad=group(grip,'Rear anchor',145,392,0);
  rightPad.rotation.z=-.39;
  solid(rightPad,'Shoulder saddle',rounded(0,0,46,21,6),66,3.75,weld);
  for(const slot of [-1,0,1]) {
    const handle=group(grip,['Far grip','Middle grip','Near grip'][slot+1],0,0,slot*46);
    const pathA=new T.CubicBezierCurve3(v(-39,387,0),v(-27,440,0),v(-24,455,0),v(-2,455,0));
    const pathB=new T.CubicBezierCurve3(v(97,455,0),v(132,455,0),v(136,427,0),v(151.5,382,0));
    const cross=contour(rounded(0,0,21,28,8),0,3);
    const rings=[];
    for(const path of [pathA,pathB]) {
      for(let i=0;i<=7;i++) {
        const t=i/7, p=path.getPoint(t), f=path.getTangent(t);
        const flare=path===pathA?(1-t)**4:t**4;
        rings.push(cross.map(([s,d])=>v(p.x-f.y*s*(1+.43*flare),p.y+f.x*s*(1+.43*flare),d*(1+.26*flare))));
      }
    }
    loft(handle,'Folded grip rail',rings,pressed);
    const top=group(handle,'Crown of grip',0,465.5,0);
    top.rotation.x=-Math.PI/2;
    raised(top,'Grip crown bead',rounded(46,0,91,8,3.9),[[0,-.05],[1,.4],[3,1.15]],ridge,3);
    scar(top,43+slot*19,0,1.27,17,1.8,.01);
  }

  const spout=group(root,'Sloped filler',-113,339+60*59/129,0);
  spout.rotation.z=Math.atan2(59,129);
  turned(spout,'Stamped neck skirt',[[51,-3],[51,.9],[49.5,2.8],[46,3.4],
    [42,5.2],[39,9],[38,14],[35,15],[31,15]],pressed);
  turned(spout,'Neck undercut',[[38.5,9],[39,10],[39,13.5],[37,15],[34,15.3]],weld);
  turned(spout,'Filler rim',[[35.5,13],[36,16],[39.5,17.5],[39.5,20.5],
    [38,21.7],[32,21.7],[30,20.1],[30,16]],zinc);
  turned(spout,'Inner throat',[[30,16],[30,11],[29,8],[29,3.2]],steel);
  axle(spout,'Tank opening',0,3,0,29.1,.7,voidMat,32,false);
  const hingeX=48.5;
  for(const sign of [1,-1]) {
    const ear=group(spout,'Hinge mount',0,0,sign*20);
    solid(ear,'Knuckle bracket',[[33,3,2.5],[47,1,2.5],[54.5,30,5],[41.5,33,4]],5.2,1.3,weld);
    axle(ear,'Barrel',hingeX,28,0,7.2,11.2,steel);
    axle(ear,'Pin end',hingeX,28,sign*10,5.2,4.5,zinc,12);
  }
  axle(spout,'Hinge pin',hingeX,28,0,3.7,71,brass);
  mesh(spout,'Captive pull ring',new T.TorusGeometry(11.1,1.65,7,24),brass,hingeX,17.5,35.4);
  const catchBlock=group(spout,'Catch on collar',-42,12,0);
  solid(catchBlock,'Catch plate',rounded(0,0,10,17,3),13.8,1.75,steel);
  axle(spout,'Latch roller',-45,17,0,3.75,32,zinc);

  const hinge=group(spout,'Filler cap hinge',hingeX,28,0);
  const lid=group(hinge,'Sealing cover',-hingeX,-28,0);
  axle(lid,'Moving barrel',hingeX,28,0,7.1,27,pressed);
  const lug=group(lid,'Cap tongue',40,29,0);
  solid(lug,'Cap tongue web',rounded(0,0,19,10,3.5),13.5,1.55,pressed);
  turned(lid,'Rolled lid',[[29,23],[38,23],[41.4,25.7],[41.4,30.5],[39.8,32.2],
    [35,33.8],[32,37],[29,37.8],[26,37.8],[24.5,36.5]],pressed);
  turned(lid,'Dark rim trim',[[41.2,26],[42,26.65],[42,29.5],[41.2,30]],steel);
  axle(lid,'Cap centre',0,30,0,29.75,13.1,enamel,32,false);
  turned(lid,'Rubber gasket',[[28,23.5],[28,22.3],[29,21.65],[37.8,21.65],[38,23.2]],rubber);
  axle(lid,'Inner disk',0,22.8,0,27.5,2.6,zinc,24,false);
  axle(lid,'Vent boss',0,21.1,0,10,1.7,steel,18,false);
  axle(lid,'Vent inlay',0,20,0,5,1.4,brass,6,false);
  for(const sign of [1,-1]) {
    const lug=group(lid,'Lever mount',20,40.5,sign*14);
    solid(lug,'Lock support',rounded(0,0,17,16,5),3.8,1.35,weld);
    axle(lug,'Pivot spacer',2,3,0,5.15,9,steel);
    axle(lug,'Rivet',2,3,sign*5.7,3.6,2.7,zinc,10);
  }
  const lever=group(lid,'Locking lever pivot',22,43.5,0);
  axle(lever,'Latch spindle',0,0,0,3.1,35,zinc);
  solid(lever,'Lever arch',[[-76,-27,2.7],[-70.5,-28,2.4],[-66,-5,2.4],
    [-6,-2.1,2.5],[5,-3.7,3],[7,4.2,3],[-4,7,3],[-69,6,5],[-76,0,4]],9,1.7,red);
  const gripTop=group(lever,'Thumb plate',-43,6.4,0);
  gripTop.rotation.z=.015;
  gripTop.rotation.order='ZXY';
  gripTop.rotation.x=-Math.PI/2;
  raised(gripTop,'Raised latch pad',rounded(0,0,43,22,4),[[0,-1.7],[0,1.8],[1.3,3.2]],redTop,3);
  for(const x of [-14,-7,0,7,14]) {
    raised(gripTop,'Thumb ridge',rounded(x,0,2.8,15,1.35),[[0,3.1],[.85,4.25]],red,2);
  }
  scar(gripTop,-4,9,3.31,9,1.5,-.03);
  return root;
}
