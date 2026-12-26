import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 작은 개집. Ground pivot between the floor runners. Entry faces +Z.
// Hollow inside, 32 cm wide opening, approx. one metre across the eaves.
export const view=[.67,.37,1.14];

export function createProp(){
  const group=new THREE.Group();
  group.name='작은 개집';
  const V=(...v)=>new THREE.Vector3(...v);
  const PI=Math.PI;
  let seed=7855125;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const mix=(a,b)=>a+(b-a)*random();
  const pick=a=>a[Math.floor(random()*a.length)];
  function brushedWood(){
    const canvas=document.createElement('canvas');
    canvas.width=640; canvas.height=256;
    const c=canvas.getContext('2d');
    c.fillStyle='#f9f0df';c.fillRect(0,0,640,256);
    const knots=[[90,190],[372,48],[529,139]];
    function grain(x,y){
      let v=y+2.8*Math.sin(.038*y+.023*x)+1.8*Math.sin(.101*y-.044*x);
      for(const [a,b] of knots){
        const u=y-b;
        v+=17*Math.tanh(u/5)*Math.exp(-((x-a)**2)/3500-u*u/325);
      }
      return v;
    }
    for(let i=0;i<450;i++){
      const y=mix(-8,266),x=mix(-132,640),len=mix(16,301);
      const w=mix(.35,4);
      c.fillStyle=pick(['#ffd39042','#ffffff9b','#61351c24','#6c321418','#ffffff93']);
      c.beginPath();
      for(let j=0;j<=28;j++){
        const a=x+len*j/28;c.lineTo(a,grain(a,y));
      }
      for(let j=28;j>=0;j--){
        const a=x+len*j/28;c.lineTo(a,grain(a,y)+w*Math.sin(j*PI/28));
      }
      c.fill();
    }
    for(const [x,y] of knots){
      for(let i=1;i<=4;i++){
        c.beginPath();c.ellipse(x,y,5.8*i,2.13*i,-.05,0,2*PI);
        c.lineWidth=1.5;c.strokeStyle='#71341255';c.stroke();
        if(i===1){c.fillStyle='#91452166';c.fill();}
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Brushed pine grain and knot swirls';
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  }
  const pine=new THREE.MeshStandardMaterial({name:'Honey pine, walnut stain and limed trim',map:brushedWood(),vertexColors:true,roughness:.78});
  const slate=new THREE.MeshStandardMaterial({name:'Hand split, blue green slate',vertexColors:true,roughness:.74});
  const metal=new THREE.MeshStandardMaterial({name:'Blackened tack heads',vertexColors:true,roughness:.44,metalness:.53});
  const pieces=new Map();
  const M=new THREE.Matrix4();
  const trim='#f5cea0', walnut='#924526', dark='#60311e', pegs='#573934';
  const honey=['#dc8f42','#e7984d','#e8a354','#d7893c','#da843b','#ed9f54'];
  const blues=['#286775','#367b83','#397d8d','#226372','#277282','#43878f','#3a7786'];
  function emit(g,tint,mat=pine,x=0,y=0,z=0,rot=[0,0,0],shade=false){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    const p=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv;
    const colors=[], base=new THREE.Color(tint), c=base.clone();
    const light=new THREE.Color(mat===slate?'#81c3c4':'#ffcd81');
    const phase=random()*.22,u=random(),v=random();
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),d=p.getZ(i),nz=Math.abs(n.getZ(i));
      const wear=Math.min(1,nz*2.2,(1-nz)*3);
      uv.setXY(i,u+(Math.abs(n.getX(i))>.91?d:a)*.95,
        v+(Math.abs(n.getY(i))>.91?d:b)*2.45);
      c.copy(base).lerp(light,wear*(mat===slate?.115:.13));
      c.multiplyScalar(1+.036*Math.sin(a*24+b*32+phase*63));
      if(shade)c.multiplyScalar(1.11-2.1*b);
      colors.push(c.r,c.g,c.b);
    }
    g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);
    g.translate(x,y,z);g.applyMatrix4(M);
    if(mat===pine){
      // Stained darker toward the unlit inside of the kennel.
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const inward=(Math.abs(x)<.338 && Math.abs(z)<.399 &&
          (x*n.getX(i)+z*n.getZ(i)<-.17 || y<.09));
        const shade=inward?.14+.21*Math.max(0,z):1;
        for(let j=0;j<3;j++)colors[i*3+j]*=shade;
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!pieces.has(mat))pieces.set(mat,[]);
    pieces.get(mat).push(g);
  }
  function box(x,y,z,w,h,d,r,t,rot=[0,0,0],mat=pine){
    emit(new RoundedBoxGeometry(w,h,d,1,r),t,mat,x,y,z,rot);
  }
  function raised(path,z,depth,bevel,t,mat=pine,shade=false,tilt=0){
    const s=new THREE.Shape(path.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelSize:bevel,bevelThickness:bevel,
      bevelSegments:1,curveSegments:6});
    if(tilt){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-tilt*p.getY(i));
      g.computeVertexNormals();
    }
    emit(g,t,mat,0,0,z+bevel,undefined,shade);
  }
  function tack(x,y,z,r=.009){
    emit(new THREE.CylinderGeometry(r*.78,r,.006,9),pegs,metal,x,y,z,[PI/2,0,0]);
  }
  // Sleepers, deck boards and projecting threshold.
  for(const s of [-1,1]){
    box(s*.255,.024,0,.834,.048,.076,.008,dark,[0,PI/2,0]);
    box(s*.352,.062,0,.881,.06,.054,.007,walnut,[0,PI/2,0]);
    box(0,.056,s*.421,.717,.069,.048,.009,walnut);
  }
  for(let i=0;i<8;i++)box(0,.064,(i-3.5)*.099,.676,.039,.098,.005,'#ae6836');
  box(0,.082,.428,.37,.029,.081,.009,'#edb065');

  const height=.823,slope=.671;
  const dy=.0925;
  const center=.344,rad=.164;
  const front=.424;
  function edge(y){return Math.min(.346,(height-y)/slope);}
  function doorway(y){return y<center?rad:Math.sqrt(Math.max(0,rad*rad-(y-center)**2));}
  // Each gable board is cut to the opening and rake of the roof.
  for(const rear of [false,true]){
    M.makeRotationY(rear?PI:0);
    for(let i=0;i<8;i++){
      const lo=.084+dy*i+.0035,hi=Math.min(height-.004,lo+dy-.007);
      const tint=pick(honey);
      const cut=!rear && lo<center+rad;
      if(cut){
        for(const s of [-1,1]){
          const bottom=[s*edge(lo),lo];
          const path=[bottom,[s*edge(hi),hi]];
          if(hi>center+rad)path.push([0,hi]);
          const high=Math.min(hi,center+rad);
          if(high>center){
            const a=Math.asin(Math.max(0,(lo-center)/rad));
            const b=Math.asin(Math.min(1,(high-center)/rad));
            for(let k=0;k<=6;k++){
              const angle=b+(a-b)*k/6;
              path.push([s*Math.cos(angle)*rad,center+rad*Math.sin(angle)]);
            }
          }
          if(lo<center)path.push([s*doorway(lo),lo]);
          if(hi<=center)path.splice(2,0,[s*rad,hi]);
          raised(path,front-.045,.045,.0032,tint);
        }
      }else{
        const path=[[-edge(lo),lo],[edge(lo),lo],[edge(hi),hi],[-edge(hi),hi]];
        raised(path,front-.045,.045,.0032,tint);
      }
    }
    for(const s of [-1,1]){
      box(s*.335,.326,.41,.502,.063,.065,.008,walnut,[0,0,PI/2]);
      box(s*.335,.119,.41,.075,.075,.076,.006,'#713623');
      for(const y of [.12,.509])tack(s*.335,y,.449);
    }
  }
  M.identity();
  for(const sign of [-1,1]){
    M.makeRotationY(sign*PI/2);
    for(let i=0;i<6;i++){
      const h=i===5?.045:.092;
      const y=.084+dy*i+h*.5;
      box(0,y,.326,.796,h,.041,.005,pick(honey));
      if(i<5)for(const s of [-1,1])tack(.346*s,y,.348,.0056);
    }
  }
  M.identity();
  // A limed, segmented arch frames the actual open doorway.
  for(const s of [-1,1]){
    box(.19*s,.217,.435,.274,.076,.042,.006,dark,[0,0,PI/2]);
    box(.19*s,.217,.458,.268,.063,.042,.006,trim,[0,0,PI/2]);
    for(const y of [.128,.303])tack(.19*s,y,.481,.0075);
  }
  function arc(a,b,r1,r2,n){
    const path=[];
    for(let j=0;j<=n;j++){
      const t=a+(b-a)*j/n;
      path.push([r2*Math.cos(t),center+r2*Math.sin(t)]);
    }
    for(let j=n;j>=0;j--){
      const t=a+(b-a)*j/n;
      path.push([r1*Math.cos(t),center+r1*Math.sin(t)]);
    }
    return path;
  }
  raised(arc(0,PI,.151,.228,24),.416,.036,.0025,dark);
  for(let i=0;i<7;i++){
    const a=i*PI/7,b=(i+1)*PI/7;
    raised(arc(a+.02,b-.02,.159,i===3?.23:.218,4),.446,.035,.0036,i===3?'#ffd090':trim);
    if(i%2===1)tack(.19*Math.cos((a+b)*.5), center+.19*Math.sin((a+b)*.5),.483,.007);
  }
  // Short chisel scratches worn into the jambs at paw height.
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=(.17+mix(0,.014))*s,y=.173+i*.019+mix(-.008,.008),u=mix(.016,.038)*s;
    raised([[x,y],[x+u,y+.013],[x+.006*s,y+.004]],.4785,.001,.0001,'#c58a59');
  }
  // Small turned wooden bone plaque fixed above the doorway.
  const half=[[0,.018],[.063,.019],[.078,.037],[.095,.041],[.11,.034],
    [.116,.016],[.107,0],[.116,-.016],[.11,-.034],[.095,-.041],[.078,-.037],[.063,-.019],[0,-.018]];
  const bone=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  M.makeTranslation(0,.628,0);
  raised(bone,.422,.025,.007,'#934320');
  raised(bone,.445,.021,.0035,'#fff1cb');
  for(const s of [-1,1])tack(.076*s,0,.468,.0058);
  M.identity();
  // A pair of screened vents on the rear gable.
  M.makeRotationY(PI);
  for(const y of [.57,.613]){
    const width=y>.6?.195:.236;
    box(0,y,.424,width,.023,.008,.003,'#4a251c');
    box(0,y+.012,.433,width+.016,.013,.023,.005,walnut);
  }
  M.identity();
  const angle=Math.atan(slope),ca=Math.cos(angle),sa=Math.sin(angle);
  const span=.485/ca;
  for(const s of [-1,1]){
    // Local X runs along the ridge, Y up the incline, Z out of the slates.
    const B=new THREE.Matrix4().makeBasis(V(0,0,-s),V(-s*ca,sa,0),V(s*sa,ca,0));
    B.setPosition(.485*s,height-.485*slope,0);
    M.copy(B);
    box(0,span*.5,-.013,1.003,span+.017,.038,.005,dark);
    box(0,.012,-.023,1.041,.058,.063,.006,walnut);
    for(let row=0;row<5;row++){
      const step=.169, y=row*.116-.016;
      for(let i=0;i<6+(row%2);i++){
        const u=-.507+i*step-(row%2)*step*.5;
        const x1=Math.max(-.507,u)+.004,x2=Math.min(.507,u+step)-.004;
        const cx=(x1+x2)/2,w=(x2-x1)/2, length=row===4?.144:.185;
        const tip=mix(-.009,.005),t=.018;
        const profile=[[cx-w,length],[cx+w,length],[cx+w,t+.014],[cx+w*.82,t],
          [cx+w*.37,tip+.003],[cx-w*.07,tip]];
        if(random()<.43)profile.push([cx-w*.25,tip+.014],[cx-w*.31,tip+.006]);
        profile.push([cx-w*.56,tip+.006],[cx-w*.87,t+.003],[cx-w,t+.019]);
        M.copy(B).multiply(new THREE.Matrix4().makeTranslation(0,y,0));
        raised(profile,.033,.019,.0028,pick(blues),slate,true,.17);
      }
    }
    M.identity();
    for(const side of [-1,1]){
      const rot=[0,0,-s*angle];
      box(s*.24,height-.24*slope-.008,.507*side,span+.037,.08,.051,.009,walnut,rot);
      box(s*.246,height-.246*slope+.003,.531*side,span+.025,.054,.027,.006,trim,rot);
      for(const x of [.067,.433])tack(x*s,height-x*slope+.004,.546*side,.0075);
    }
  }
  // Overlapping half-round ridge caps. Each has a hollow underside.
  for(let i=0;i<6;i++){
    const path=[];
    const radius=.076+i*.001;
    for(const [r,step] of [[radius,1],[radius-.017,-1]]){
      for(let j=0;j<=12;j++){
        const t=.29+(PI-.58)*(step===1?j/12:1-j/12);
        path.push([r*Math.cos(t),height-.016+r*Math.sin(t)]);
      }
    }
    raised(path,-.547+i*.181,.18,.003,['#22566a','#286675','#275c68'][i%3],slate);
  }
  for(const face of [0,PI]){
    M.makeRotationY(face);
    raised([[-.051,.816],[0,.847],[.051,.816],[.044,.774],[0,.747],[-.044,.774]],
      .529,.023,.004,'#a34b27');
    tack(0,.795,.555,.011);
  }
  for(const [mat,geos] of pieces){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
