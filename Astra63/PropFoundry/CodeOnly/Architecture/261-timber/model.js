import * as THREE from 'three';

// 목골 모서리 기둥 • exterior corner for 3 m timber walls, 200 mm thick.
// Floor origin is the intersection of the two wall axes. Run the walls along
// -X and -Z. Both knee braces sit outside the wall faces, along +Z and +X.
export const view=[.93,.41,1.24];

function oakGrain(end=false) {
  // Longitudinal curls run in V. The darker elliptical grain deflects around
  // old knots, with a pale hand-planed band on one side of each growth line.
  const w=192,h=end?192:512, pixels=new Uint8Array(4*w*h);
  const {sin,cos,exp,hypot,PI}=Math;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const u=i/w,v=j/h, a=u*PI*2, b=v*PI*2;
    let q;
    if(end){
      const r=hypot((u-.39)*.89,v-.62);
      const n=sin(113*r+.86*sin(9*a+sin(b*4))*.16+sin(a*2+b*2));
      q=.83+.05*n+.043*sin(23*r)-.19*Math.max(0,n)**7;
    }else{
      const dx=u-.38,dy=v-.43;
      const r=dx*dx*50+dy*dy*240;
      const k=exp(-r);
      const sweep=a+.06*sin(2*a+b)+.058*sin(a-2*b)+.039*sin(3*a+sin(3*b))-.89*dx*k;
      const wave=18*sweep+1.08*sin(4*sweep+b)+.84*sin(9*sweep)+.09*sin(14*b+a*5);
      const hair=sin(sweep*51+sin(wave*.5)+sin(b*3));
      const line=sin(wave);
      q=.832+.058*sin(sweep*5+.6*sin(b*2))+.043*sin(2*sweep-b)
        +.032*hair+.028*sin(87*sweep+sin(4*b))-.12*(Math.max(0,line)**8)
        +.075*(Math.max(0,cos(wave))**5)-.15*k;
      const knot=hypot(dx*12,dy*24);
      q-=.24*exp(-knot*knot*4)+.18*exp(-((knot-.75)**2)*82);
    }
    const p=4*(i+j*w);
    pixels[p]=Math.min(255,Math.round(248*q+7));
    pixels[p+1]=Math.min(255,Math.round(265*q-10));
    pixels[p+2]=Math.min(255,Math.round(269*q-15));
    pixels[p+3]=255;
  }
  const tex=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat);
  tex.name=end?'Quarter sawn oak end rings':'Weathered oak grain and knots';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.needsUpdate=true;
  return tex;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='목골 모서리 기둥';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const tau=2*Math.PI;
  let seed=7143;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const surfaces=[];
  function surface(name,roughness,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness,metalness,side:THREE.DoubleSide});
    const group={vertices:[],uv:[],colors:[],mat};
    surfaces.push(group);
    return group;
  }
  const wood=surface('Hand-hewn brown oak',.74,0,oakGrain());
  const cut=surface('Peg and beam end grain',.77,0,oakGrain(true));
  const stone=surface('Weathered warm limestone',.89);
  const iron=surface('Hammered slate iron',.51,.64);
  const rust=surface('Oxidized edges and wedge lines',.67,.28);
  function face(m,p,q,r,a,b,c,ua=[0,0],ub=[1,0],uc=[0,1]){
    m.vertices.push(...p.toArray(),...q.toArray(),...r.toArray());
    m.colors.push(...a.toArray(),...b.toArray(),...c.toArray());
    m.uv.push(...ua,...ub,...uc);
  }
  const tint=(color,s)=>C(color).multiplyScalar(s);

  // Sweep stopped chamfers across planed sections. A and B are the axes of
  // the cross section, wx and wz the half extents; the grain follows the curve.
  function beam(m,color,course,chips=0,phase=0){
    const endMat=m===wood?cut:m;
    const rings=[],heights=[0],uv0=[rnd()*.22,.2*rnd()+phase];
    const factors=[1.1,1,1.08,.94,1.05,1,1.08,.94].map(x=>x*(.945+rnd()*.11));
    for(let i=0;i<course.length;i++){
      const [origin,A,B,wx,wz,b,lum=1]=course[i];
      if(i>0) heights.push(heights.at(-1)+course[i-1][0].distanceTo(origin));
      const section=[[-wx+b,-wz],[wx-b,-wz],[wx,-wz+b],[wx,wz-b],
        [wx-b,wz],[-wx+b,wz],[-wx,wz-b],[-wx,-wz+b]];
      const ring=section.map(([a,b],j)=>{
        const d=i>0&&i<course.length-1?chips:0;
        return {
          p:origin.clone().addScaledVector(A,a+(rnd()-.5)*d).addScaledVector(B,b+(rnd()-.5)*d),
          u:[.5+a/(2*wx),.5+b/(2*wz)],
          col:tint(color,lum*(1+chips*(rnd()-.5)*7))
        };
      });
      if(i>0) for(let j=0;j<8;j++){
        const k=(j+1)%8;
        const [a,b,c,d]=[rings.at(-1)[j],rings.at(-1)[k],ring[k],ring[j]];
        const width=a.p.distanceTo(b.p);
        const u0=uv0[0]+.23*j,u1=u0+width/.33;
        const v0=uv0[1]+heights[i-1]/1.28, v1=uv0[1]+heights[i]/1.28;
        const f=factors[(j+1)%8];
        const [ca,cb,cc,cd]=[a,b,c,d].map(x=>tint(x.col,f));
        face(m,a.p,b.p,c.p,ca,cb,cc,[u0,v0],[u1,v0],[u1,v1]);
        face(m,a.p,c.p,d.p,ca,cc,cd,[u0,v0],[u1,v1],[u0,v1]);
      }
      rings.push(ring);
    }
    for(const i of [0,rings.length-1]) for(let j=0;j<8;j++){
      const k=(j+1)%8,r=rings[i];
      const a=r[i?j:k],b=r[i?k:j];
      const c=tint(color,course[i][6]??1);
      face(endMat,course[i][0],a.p,b.p,c,c,c,[.5,.5],a.u,b.u);
    }
  }
  function stacked(m,color,levels,chips=0){
    beam(m,color,levels.map(([y,r,b,t])=>[V(0,y,0),X,Z,r,r,b,t]),chips);
  }
  function dowel(m,origin,axis,radius,len,color,n=8){
    const a=axis.clone().cross(Y).normalize(),b=a.clone().cross(axis);
    const rows=[[0,.92,.55],[.19,1,.87],[.77,.97,1],[1,.76,1.23]];
    let old=[];
    for(const [height,w,s] of rows){
      const center=origin.clone().addScaledVector(axis,len*height);
      const ring=Array.from({length:n},(_,i)=>{
        const u=Math.cos(i*tau/n+.2)*w,v=Math.sin(i*tau/n+.2)*w;
        return {p:center.clone().addScaledVector(a,u*radius).addScaledVector(b,v*radius),uv:[u*.5+.5,v*.5+.5]};
      });
      for(let j=0;j<n;j++){
        const k=(j+1)%n,tone=tint(color,s*(.81+.25*rnd()));
        if(old.length){
          face(m,old[j].p,ring[j].p,ring[k].p,tone,tone,tone);
          face(m,old[j].p,ring[k].p,old[k].p,tone,tone,tone);
        }
        if(height===1){
          face(m,center,ring[j].p,ring[k].p,tone,tone,tone,[.5,.5],ring[j].uv,ring[k].uv);
        }
      }
      old=ring;
    }
  }
  // Dressed stone shoe. The two pieces have slightly mismatched bevels.
  stacked(stone,0x9e9786,[[0,.219,.036,.7],[.018,.228,.036,.9],[.116,.228,.034,1],
    [.151,.207,.027,1.09],[.157,.193,.022,.64]],.009);
  stacked(stone,0xb4a990,[[.152,.189,.021,.71],[.168,.201,.028,1],
    [.271,.195,.032,.95],[.312,.17,.026,1.08]],.015);
  stacked(rust,0x5a4031,[[.304,.156,.017,.62],[.322,.161,.017,.8],[.342,.159,.016,1]]);

  stacked(wood,0x8f5434,[
    [.32,.147,.012,.58],[.346,.158,.015,.91],[.406,.159,.015,.9],
    [.56,.145,.012,.7],[.624,.145,.014,1],[.677,.145,.034,1.11],
    [.81,.145,.034,1],[1.04,.144,.036,1.04],[1.34,.145,.032,.96],
    [1.6,.145,.033,1.09],[1.83,.146,.034,1.01],[1.91,.144,.033,1.04],
    [1.96,.146,.01,1.03],[2.025,.146,.011,.68],[2.128,.15,.014,1],
    [2.46,.15,.013,1],[2.621,.156,.018,.82],[2.71,.166,.017,.79],
    [2.947,.166,.013,.81],[2.979,.158,.016,.8]],.005);
  // Wide bands, turned lips and clenched square bolts.
  for(const [y,r,width] of [[.414,.164,.107],[1.984,.152,.091],[2.588,.159,.083]]){
    stacked(iron,0x50505a,[[y,r,.017,.58],[y+.009,r+.008,.021,.92],
      [y+.019,r+.008,.022,1.29],[y+.024,r+.004,.018,1],
      [y+width-.017,r+.004,.018,.92],[y+width-.012,r+.007,.02,1.21],
      [y+width-.005,r+.007,.02,1.35],[y+width,r,.016,.7]],.0018);
    for(const d of [X,Z,V(-1,0,0),V(0,0,-1)]){
      const side=d.clone().cross(Y);
      for(const sign of [-1,1]){
        const p=d.clone().multiplyScalar(r+.002).addScaledVector(Y,y+width*.52).addScaledVector(side,sign*.08);
        dowel(rust,p,d,.023,.008,0x563f34);
        dowel(iron,p,d,.017,.016,0xa19b88,6);
      }
    }
  }
  // Projecting head and eased transition to the upper wall plate.
  stacked(wood,0xa7683a,[[2.66,.162,.016,.65],[2.684,.178,.017,1.16],
    [2.719,.179,.016,1.06],[2.742,.168,.016,.69]],.003);
  stacked(wood,0x925331,[[2.738,.167,.012,.74],[2.866,.171,.013,1.1],
    [2.929,.187,.016,.87],[2.941,.186,.019,.62]]);
  stacked(wood,0xb77543,[[2.935,.184,.02,.71],[2.954,.196,.022,1.08],
    [2.993,.196,.023,1.13],[3,.185,.02,1]],.003);

  // Curved oak knees with exposed securing pegs on both outer faces.
  for(const normal of [Z,X]){
    const lateral=normal===Z?X:Z;
    const at=(x,y,z)=>V(0,y,0).addScaledVector(lateral,x).addScaledVector(normal,z);
    const outer=.187;
    const collar=(a)=>a.map(([x,y,h,w,b,l])=>[at(x,y,outer),Y,normal,h,w,b,l]);
    beam(wood,0x965331,collar([
      [.122,2.823,.077,.066,.013,.69],[.101,2.825,.091,.078,.015,1],
      [-.07,2.825,.091,.078,.013,.86],[-.21,2.825,.09,.077,.014,1],
      [-.515,2.826,.088,.076,.014,1],[-.87,2.823,.089,.077,.015,.93],
      [-.93,2.823,.089,.075,.014,1.09],[-.945,2.827,.079,.064,.013,.83]
    ]),.002,normal===Z?.27:0);
    const arch=[
      [-.048,2.081,.092,.071,.013,.59],[-.05,2.113,.106,.076,.013,.9],
      [-.073,2.202,.102,.079,.014,1.04],[-.111,2.307,.094,.073,.012,1.07],
      [-.174,2.418,.082,.072,.016,1.02],[-.257,2.513,.079,.071,.019,1.01],
      [-.361,2.599,.078,.072,.02,1],[-.475,2.666,.084,.071,.018,1.13],
      [-.621,2.716,.092,.072,.015,1],[-.769,2.754,.102,.073,.014,.78]
    ];
    const points=arch.map(([x,y])=>at(x,y,outer-.012));
    const bends=arch.map(([,y,r,w,ch,light],i)=>{
      const d=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const axis=Y.clone().multiplyScalar(-d.dot(lateral)).addScaledVector(lateral,d.y);
      return [points[i],axis,normal,r,w,ch,light];
    });
    beam(wood,0xa36439,bends,.0037,normal===X?.25:.03);
    // House carpenters drive pegs in from the outer face. The dark compression
    // rim and exposed end grain show which way each joint was assembled.
    const peg=(x,y,z,r=.026)=>{
      dowel(rust,at(x,y,z-.009),normal,r*1.26,.013,0x54301e,10);
      dowel(cut,at(x,y,z-.005),normal,r,.024,0xc49053,10);
    };
    peg(-.071,2.221,.254,.0275);
    peg(-.132,2.324,.249,.023);
    peg(-.683,2.827,.264,.028);
    peg(-.028,2.824,.264,.031);
    peg(-.865,2.82,.264,.018);
    // The square tabled joint and through peg fill the visible gap below each knee.
    beam(wood,0x7a4729,collar([
      [.082,2.111,.046,.071,.01,.83],[.058,2.111,.061,.085,.012,1],
      [-.163,2.111,.061,.085,.012,.91],[-.181,2.111,.047,.069,.01,.8]
    ]));
    // Small scarf cut and worn vertical checks stop on the grain.
    for(const [x,base,len,w] of [[-.088,.55,.39,.007],[.071,1.94,-.31,.005],
      [.035,1.404,.16,.003],[-.061,1.075,.12,.004]]){
      const p=at(x,base,.148),a=at(x+w,base,.148),b=at(x+w*.34,base+len*.42,.148);
      const c=at(x-w*.62,base+len*.35,.148),d=at(x-.009,base+len,.148);
      const color=C(0x502c21),faded=C(0x69412b);
      face(rust,p,a,b,color,color,color);face(rust,p,b,c,color,color,color);face(rust,c,b,d,color,color,faded);
    }
  }
  for(const {mat,vertices,uv,colors} of surfaces){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name; root.add(mesh);
  }
  return root;
}
