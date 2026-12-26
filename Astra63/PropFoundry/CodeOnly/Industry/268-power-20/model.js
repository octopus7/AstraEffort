import * as THREE from 'three';

export const view = [.51,.55,1];

// Open flat belt transmission. A stave-built wooden pulley and its smaller
// cast countershaft pulley share a single continuous, laced leather belt.
export function createProp(){
  const unit=new THREE.Group();unit.name='Hide belt and split mill pulleys';
  const {cos,sin,PI}=Math,tau=2*PI;
  const finish=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness
  });
  const green=finish('Petrol blue spider enamel',0x236263,.38,.34);
  const edge=finish('Paint polished at the arrises',0x3e8079,.35,.32);
  const shade=finish('Recessed green cast iron',0x194144,.37,.43);
  const gold=finish('Buff coach stripe',0xf4c672,.3,.38);
  const blue=finish('Blued iron rings',0x3c4a51,.64,.34);
  const steel=finish('Machined steel',0x99a8a8,.75,.27);
  const brass=finish('Oil rubbed brass',0xcc9348,.68,.3);
  const dark=finish('Oxidized steel',0x292c2f,.57,.41);
  const cherry=finish('Oil stained maple felloes',0xb67336,.03,.53);
  const ash=finish('Golden ash outer course',0xd6994f,.04,.49);
  const wood=finish('Quarter sawn maple',0xc78947,.03,.5);
  const side=finish('Burnished oxhide edges',0x8c4124,.05,.55);
  const under=finish('Dark suede contact surface',0x63301e,.04,.76);
  const cut=finish('Raw hide core',0xd58949,.05,.64);
  const leather=finish('Russet vegetable tanned hide',0xb35c33,.05,.57);
  const lace=finish('Waxed rawhide lacing',0xefba75,.06,.53);
  const copper=finish('Peened copper belt fasteners',0xcb784a,.62,.33);

  function mesh(geometry,m,x,y,z=0){
    const obj=new THREE.Mesh(geometry,m);obj.position.set(x,y,z);unit.add(obj);return obj;
  }
  function make(p,n,i,c,uv){
    const g=new THREE.BufferGeometry();
    for(const [name,a,dim] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]]){
      if(a)g.setAttribute(name,new THREE.Float32BufferAttribute(a,dim));
    }
    g.setIndex(i);return g;
  }
  function die(shape,depth,b,segs=5){
    return new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelThickness:b,
      bevelSize:b,bevelSegments:1,bevelEnabled:b>0,curveSegments:segs})
      .translate(0,0,b-depth/2);
  }
  function cylinder(m,x,y,z,r,h,n=12,rt=r){
    const obj=mesh(new THREE.CylinderGeometry(rt,r,h,n),m,x,y,z);
    obj.rotation.x=PI/2;return obj;
  }
  function head(x,y,z,r,k) {
    cylinder(dark,x,y,z*k,r*1.24,r*.28);
    cylinder(brass,x,y,(z+r*.45)*k,r,r*.79,6);
    cylinder(blue,x,y,(z+r*.89)*k,r*.47,r*.37,8);
  }
  // Bearing centres, and the two common outer tangents of the belt.
  const A={x:.335,y:.52,r:.495},B={x:-.605,y:1.27,r:.225};
  const length=Math.hypot(A.x-B.x,A.y-B.y);
  const a=Math.atan2(B.y-A.y,B.x-A.x), delta=Math.acos((A.r-B.r)/length);
  const hi=a-delta,lo=a+delta;
  function turned(o,m,profile,seg=56,layer=0){
    const pos=[],norm=[],ind=[],color=[];
    for(let j=0;j<profile.length;j++){
      const [r,z]=profile[j], [R,Z]=profile[(j+1)%profile.length];
      const l=Math.hypot(R-r,Z-z);
      for(let i=0;i<seg;i++){
        const b=pos.length/3;
        const course=Math.floor(i*12/seg+layer*.5);
        const fac=layer ? .944+.108*sin(course*8.6+layer*3.39) : .985;
        for(const t of [i,i+1]){
          const q=t*tau/seg,c=cos(q),s=sin(q);
          pos.push(r*c,r*s,z,R*c,R*s,Z);
          for(let k=0;k<2;k++){
            norm.push((Z-z)*c/l,(Z-z)*s/l,(r-R)/l);
            const grain=layer?.043*sin(18*q+layer+1.7*k)+.037*sin(q*31-2*layer):.03*sin(7*q);
            color.push(fac+grain,fac+grain,fac+.84*grain);
          }
        }
        ind.push(b,b+2,b+1,b+1,b+2,b+3);
      }
    }
    const mat=m.clone();mat.vertexColors=true;
    mesh(make(pos,norm,ind,color),mat,o.x,o.y);
  }
  function ring(o,m,r,R,d,seg=48,layer=0){
    turned(o,m,[[r,-d],[R,-d],[R,d],[r,d]],seg,layer);
  }
  // Three staggered layers with staggered scarf joints on the visible faces.
  ring(A,cherry,.39,.419,.139,96,1);
  ring(A,wood,.419,.469,.139,96,2);
  turned(A,ash,[[.469,-.139],[.487,-.139],[.495,-.13],[.495,.13],
    [.487,.139],[.469,.139]],96,3);
  ring(A,cherry,.446,.448,.1395,96,1);
  for(let l=0;l<3;l++){
    const [ri,ro]=[[.39,.419],[.419,.469],[.469,.487]][l];
    for(let i=0;i<12;i++){
      const q=tau*(i+(1-l%2)*.5)/12;
      const g=new THREE.BoxGeometry(ro-ri,.002,.279);
      mesh(g,under,A.x+(ri+ro)/2*cos(q),A.y+(ri+ro)/2*sin(q)).rotation.z=q;
    }
  }
  turned(A,green,[[.353,-.084],[.368,-.106],[.396,-.106],[.396,.106],
    [.368,.106],[.353,.084]]);
  ring(A,gold,.375,.383,.107);
  // Paired straight arms are flared at their feet and drawn in at the waist.
  const arm=new THREE.Shape();
  arm.moveTo(.091,-.079);arm.quadraticCurveTo(.225,-.016,.326,-.045);
  arm.quadraticCurveTo(.35,-.052,.362,-.087);arm.lineTo(.363,.087);
  arm.quadraticCurveTo(.35,.052,.326,.045);
  arm.quadraticCurveTo(.225,.016,.091,.079);arm.closePath();
  const plate=die(arm,.108,.012,9);
  const inset=new THREE.Shape([new THREE.Vector2(.139,-.033),new THREE.Vector2(.323,-.013),
    new THREE.Vector2(.323,.013),new THREE.Vector2(.139,.033)]);
  const relief=die(inset,.01,.003);
  for(let i=0;i<4;i++){
    const q=i*PI/2+.41;
    mesh(plate,green,A.x,A.y).rotation.z=q;
    for(const k of [-1,1]){
      mesh(relief,shade,A.x,A.y,.057*k).rotation.z=q;
      const x=A.x+.336*cos(q),y=A.y+.336*sin(q);
      cylinder(edge,x,y,.066*k,.037,.046,20);
      head(x,y,.089,.021,k);
      const strip=new THREE.BoxGeometry(.126,.006,.003);
      mesh(strip,gold,A.x+.227*cos(q),A.y+.227*sin(q),.063*k).rotation.z=q;
    }
  }
  turned(A,green,[[.087,-.135],[.116,-.135],[.135,-.104],[.146,-.065],[.146,.065],
    [.135,.104],[.116,.135],[.087,.135]]);
  ring(A,edge,.122,.143,.1);
  ring(A,blue,.071,.111,.152);
  ring(A,brass,.054,.089,.164);
  ring(A,steel,.048,.066,.17);
  for(const v of [-1,1]){
    const q=.41+PI/4,x=A.x+v*.115*cos(q),y=A.y+v*.115*sin(q);
    const tab=new THREE.BoxGeometry(.052,.077,.225);
    mesh(tab,green,x,y).rotation.z=q;
    for(const k of [-1,1])head(x,y,.125,.022,k);
  }
  for(let i=0;i<12;i++){
    const q=i*tau/12+.207,x=A.x+.433*cos(q),y=A.y+.433*sin(q);
    for(const k of [-1,1]){
      cylinder(under,x,y,.139*k,.007,.0014,10);
      cylinder(brass,x,y,.14*k,.0048,.0015,10);
    }
  }
  // Smaller perforated, one-piece cast pulley.
  const disc=new THREE.Shape();disc.absarc(0,0,.193,0,tau);
  for(let i=0;i<6;i++){
    const q=tau*i/6+.16,h=new THREE.Path();
    h.absarc(.133*cos(q),.133*sin(q),.033,0,tau,true);
    disc.holes.push(h);
  }
  mesh(die(disc,.063,.006,8),green,B.x,B.y);
  turned(B,steel,[[.185,-.122],[.218,-.122],[.225,-.115],[.225,.115],
    [.218,.122],[.185,.122]]);
  ring(B,blue,.174,.201,.124);
  ring(B,brass,.184,.19,.125);
  turned(B,edge,[[.057,-.102],[.074,-.102],[.093,-.055],[.093,.055],
    [.074,.102],[.057,.102]]);
  ring(B,blue,.039,.068,.132);
  ring(B,brass,.029,.053,.142);

  // A deterministic hide grain and two rows of punctures. Belt coordinates
  // run continuously around the pitch line, including both tangent spans.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=112;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(2048,112);
    let seed=8101;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let y=0;y<112;y++)for(let x=0;x<2048;x++){
      const i=(y*2048+x)*4,d=Math.min(y,111-y);
      const value=214+10*sin(x*.022+y*.14)+6*cos(y*.76+sin(x*.08))+
        9*sin(x*.009+sin(y*.1))+rand()*27-(d<4?38:0);
      img.data[i]=value;img.data[i+1]=value;img.data[i+2]=value;img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);
    for(let i=0;i<630;i++){
      const x=rand()*2048,y=rand()*112;
      ctx.strokeStyle=i%3?'#3618092a':'#ffdda33b';ctx.lineWidth=.25+rand()*.8;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*22,y+rand()*3);ctx.stroke();
    }
    for(const y of [9,102]){
      ctx.fillStyle='#824f30';ctx.fillRect(0,y-1.2,2048,3);
      for(let x=0;x<2048;x+=16){
        ctx.fillStyle='#442518';ctx.fillRect(x-1,y-1.5,4,4);
        ctx.fillStyle='#fff3b6';ctx.fillRect(x+2,y-.8,12,2.4);
      }
    }
    const texture=new THREE.CanvasTexture(canvas);texture.anisotropy=4;
    texture.colorSpace=THREE.SRGBColorSpace;
    leather.map=texture;leather.color.set(0xc46d42);
    for(let y=0;y<112;y++)for(let x=0;x<2048;x++){
      const j=(y*2048+x)*4;
      const v=163+rand()*56+13*sin(y*.38+.22*cos(.04*x))+
        23*sin(y*.03)+8*cos(x*.04)-(y<6||y>105?70:0);
      img.data[j]=v;img.data[j+1]=v;img.data[j+2]=v;
    }
    const inner=document.createElement('canvas');inner.width=2048;inner.height=112;
    inner.getContext('2d').putImageData(img,0,0);
    under.map=new THREE.CanvasTexture(inner);under.map.colorSpace=THREE.SRGBColorSpace;
  }
  const path=[];
  function arc(o,from,to,n){
    for(let i=0;i<=n;i++){
      const q=from+(to-from)*i/n,c=cos(q),s=sin(q);
      const x=o.x+o.r*c,y=o.y+o.r*s,last=path.at(-1);
      const dist=last?last.dist+Math.hypot(x-last.x,y-last.y):0;
      path.push({x,y,c,s,dist});
    }
  }
  arc(A,lo,PI*1.5,12);path.pop();
  arc(A,PI*1.5,hi+tau,44);arc(B,hi,lo,32);
  const last=path.at(-1),first=path[0];
  const full=last.dist+Math.hypot(first.x-last.x,first.y-last.y);
  path.push({...first,dist:full});
  function band(m,r,z,R,Z){
    const p=[],v=[],n=[],uv=[],len=Math.hypot(Z-z,R-r);
    for(const {x,y,c,s,dist} of path){
      const j=p.length/3;
      p.push(x+r*c,y+r*s,z,x+R*c,y+R*s,Z);
      for(let i=0;i<2;i++){
        n.push(c*(Z-z)/len,s*(Z-z)/len,(r-R)/len);
        uv.push(dist/full,i);
      }
      if(j>0)v.push(j-2,j,j-1,j-1,j,j+1);
    }
    mesh(make(p,n,v,null,uv),m,0,0);
  }
  band(under,0,.105,0,-.105);
  band(side,0,-.105,.011,-.105);
  band(cut,.011,-.105,.015,-.105);
  band(side,.015,-.105,.021,-.105);
  band(side,.021,-.105,.025,-.1);
  band(leather,.025,-.1,.025,.1);
  band(side,.025,.1,.021,.105);
  band(side,.021,.105,.015,.105);
  band(cut,.015,.105,.011,.105);
  band(side,.011,.105,0,.105);

  // Saddle lacing over a butt joint on the upper run.
  const c=cos(hi),s=sin(hi),baseX=.54*A.x+.46*B.x+c*(.54*A.r+.46*B.r+.025),
    baseY=.54*A.y+.46*B.y+s*(.54*A.r+.46*B.r+.025);
  const point=(u,h,z)=>new THREE.Vector3(baseX-u*s+c*h,baseY+u*c+s*h,z);
  function patch(m,width,height,depth,u,h,z){
    const p=point(u,h,z);
    mesh(new THREE.BoxGeometry(width,height,depth),m,p.x,p.y,p.z).rotation.z=hi-PI/2;
  }
  patch(side,.122,.004,.207,0,.001,0);
  patch(under,.007,.006,.211,0,.002,0);
  patch(side,.102,.003,.208,0,-.026,0);
  patch(under,.006,.004,.21,0,-.027,0);
  for(let i=0;i<8;i++){
    const z=i*.025-.0875;
    for(const k of [-1,1]){
      const p=point(.041*k,.005,z);
      const stud=mesh(new THREE.CylinderGeometry(.006,.008,.005,10),copper,p.x,p.y,p.z);
      stud.rotation.z=hi-PI/2;
    }
    const p=point(-.024,.007,z-.005),q=point(.024,.007,z+.005);
    const mid=p.clone().lerp(q,.5),axis=q.clone().sub(p);
    const stitch=mesh(new THREE.CylinderGeometry(.004,.004,axis.length(),8),lace,mid.x,mid.y,mid.z);
    stitch.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
  }
  return unit;
}
