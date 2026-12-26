import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.51,.22,1];

// One 4 m civic storey. Snap the rear diameter to the facade at z=0, +Z street.
// Shaft diameter .79 m at the foot, cap 1.27 m wide, .635 m projection.
export function createProp(){
  const root=new THREE.Group(), pi=Math.PI, parts=new Map();
  root.name='Ionic engaged column';
  const V=(...v)=>new THREE.Vector3(...v);
  function stone(name,hex,roughness=.86) {
    const m=new THREE.MeshStandardMaterial({name,color:hex,roughness,vertexColors:true});
    parts.set(m,[]);return m;
  }
  const granite=stone('Warm granite plinth',0x998f80);
  const bed=stone('Weathered sandstone bedding',0xa89376);
  const ochre=stone('Recessed honey limestone',0xc0a279);
  const shaft=stone('Buff Portland stone shaft',0xd4bf9a);
  const pale=stone('Fresh-cut limestone fillets',0xe1caa3,.76);
  const relief=stone('Carved ivory limestone',0xe7d3af,.77);
  const glint=stone('Polished calcite bosses',0xd1ac70,.57);
  function pack(g,m,tone=1){
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.color) {
      const a=new Float32Array(g.attributes.position.count*3);
      a.fill(tone);g.setAttribute('color',new THREE.BufferAttribute(a,3));
    }
    parts.get(m).push(g);
  }
  function sheet(m,p,uv,c,idx) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(idx);g.computeVertexNormals();pack(g,m);
  }
  const quad=(a,b,c,d)=>[a,b,c,a,c,d];
  // Projected texture coordinates on the solid's cut faces.
  function face(points,indices,m,k=1,flat=false) {
    sheet(m,points.flat(),points.flatMap(([x,y,z])=>[x+.7,flat?z:y]),Array(points.length*3).fill(k),indices);
  }
  function step(profile,m,k=1) {
    // Three exposed sides around the projecting square abacus or stylobate.
    const rows=profile.map(([w,d,y,b])=>
      [[w,y,0],[w,y,d-b],[w-b,y,d],[-w+b,y,d],[-w,y,d-b],[-w,y,0]]);
    for(let i=0;i<rows.length-1;i++) {
      const a=rows[i],b=rows[i+1];
      for(let j=0;j<6;j++) {
        const n=(j+1)%6,l=V(...a[j]).distanceTo(V(...a[n]));
        const h=V(...a[j]).distanceTo(V(...b[j]));
        const c=k*(j===5?.77:1);
        sheet(m,[...a[j],...b[j],...b[n],...a[n]],[0,0,0,h,l,h,l,0],Array(12).fill(c),quad(0,1,2,3));
      }
    }
    face(rows[0],[0,1,2,0,2,3,0,3,4,0,4,5],m,k*.78,true);
    face(rows.at(-1),[2,1,0,3,2,0,4,3,0,5,4,0],m,k,true);
  }
  // Sweep a semicircular section with a closed plane at the rear. Independent
  // mouldings keep the sharp lines separating the torus, scotia and astragal.
  function sweep(profile,m,n=36,flutes=false) {
    const pos=[],tex=[],color=[],idx=[],rows=[];
    let distance=0;
    for(let j=0;j<profile.length;j++){
      const [r,y,k=1,cut=0]=profile[j],row=[];
      if(j)distance+=Math.hypot(r-profile[j-1][0],y-profile[j-1][1]);
      for(let i=0;i<=n;i++){
        const t=i/n,a=(t-.5)*pi;
        const u=((i%12)-6)/5, groove=flutes&&Math.abs(u)<1?Math.sqrt(1-u*u):0;
        const radius=r-.029*cut*groove;
        const x=radius*Math.sin(a),z=(i===0||i===n)?0:radius*Math.cos(a);
        const v=1+.015*Math.cos(17*a+y*.89)+.018*Math.sin(a*3-3*y);
        const h=k*v*(1-.185*cut*groove);
        pos.push(x,y,z);row.push([x,y,z]);
        tex.push(t*pi*profile[0][0],distance);
        color.push(h,h*(1-.018*groove),h*(1-.048*groove));
        if(i<n&&j<profile.length-1) {
          const b=j*(n+1)+i;idx.push(...quad(b,b+1,b+n+2,b+n+1));
        }
      }
      rows.push(row);
    }
    sheet(m,pos,tex,color,idx);
    for(let i=0;i<rows.length-1;i++){
      const a=rows[i],b=rows[i+1];
      face([a[0],b[0],b[n],a[n]],quad(0,1,2,3),m,.85);
    }
    for(const top of [false,true]){
      const row=rows[top?rows.length-1:0],center=[0,row[0][1],0],f=[];
      for(let i=0;i<n;i++)f.push(...(top?[n+1,i,i+1]:[n+1,i+1,i]));
      face([...row,center],f,m,top?1:.7,true);
    }
  }
  function sphere(x,y,z,a,b,c,m,n=10,h=6,turn=0) {
    pack(new THREE.SphereGeometry(1,n,h).scale(a,b,c).rotateY(turn).translate(x,y,z),m);
  }
  function roundel(x,y,z0,z1,r0,r1,m,n=36) {
    const geo=new THREE.CylinderGeometry(r1,r0,z1-z0,n).rotateX(pi/2);
    pack(geo.translate(x,y,(z0+z1)/2),m);
  }
  function band(x,y,w,h,z0,z1,m,cut=.008){
    const p=new THREE.Shape();
    p.moveTo(-w/2+cut,-h/2);p.lineTo(w/2-cut,-h/2);
    p.lineTo(w/2,-h/2+cut);p.lineTo(w/2,h/2-cut);
    p.lineTo(w/2-cut,h/2);p.lineTo(-w/2+cut,h/2);
    p.lineTo(-w/2,h/2-cut);p.lineTo(-w/2,-h/2+cut);p.closePath();
    pack(new THREE.ExtrudeGeometry(p,{depth:z1-z0-2*cut,bevelThickness:cut,bevelSize:cut*.6,bevelSegments:1}).translate(x,y,z0+cut),m);
  }

  step([[.556,.556,0,.021],[.561,.561,.018,.021],[.561,.561,.149,.021],[.546,.546,.171,.019]],granite);
  step([[.539,.539,.171,.02],[.539,.539,.222,.02],[.518,.518,.24,.018]],bed);
  sweep([[.498,.238,.81],[.518,.252],[.528,.271],[.529,.298],[.518,.321],[.49,.339],[.46,.344]],shaft);
  sweep([[.456,.342,.82],[.455,.36,.87],[.424,.37,.8],[.401,.39,.72],[.402,.404,.78],[.426,.426],[.449,.433]],ochre);
  sweep([[.453,.429],[.462,.439],[.462,.455],[.458,.461],[.439,.462]],pale);
  sweep([[.431,.458,.78],[.455,.47],[.464,.492],[.454,.515],[.428,.527]],shaft);
  sweep([[.427,.525],[.43,.53],[.43,.554],[.407,.565]],pale);

  // Ten concave flutes with a slight entasis, rounded runouts and two
  // fine bedding joints between the three drums of the shaft.
  const station=(y,k,cut,dr=0)=>{
    const t=(y-.56)/2.622,r=.395-.059*t+.012*Math.sin(t*pi)+dr;
    return [r,y,k,cut];
  };
  const profile=[[.411,.563,.78,0],[.404,.573,.89,0]];
  for(const [h,k,d] of [[.594,.92,0],[.626,.97,0],[.634,.94,.35],[.65,.94,.76],[.674,.97,1],[.76,1,1],[1.03,1,1]])profile.push(station(h,k,d));
  for(const h of [1.461,2.323]){
    profile.push(station(h-.011,1,1),station(h-.003,.85,1,-.002),station(h,.67,1,-.005),station(h+.005,.95,1),station(h+.25,1,1));
  }
  for(const [h,k,d] of [[2.88,1,1],[3.06,1,1],[3.097,1,1],[3.12,.96,.78],[3.134,.98,.32],[3.141,1,0],[3.173,.98,0]])profile.push(station(h,k,d));
  profile.push([.351,3.195,.94,0],[.364,3.2,.89,0]);
  sweep(profile,shaft,120,true);
  sweep([[.357,3.194],[.373,3.206],[.373,3.224],[.367,3.23]],pale);
  sweep([[.348,3.226,.8],[.351,3.283,.82],[.369,3.3,.85]],ochre);
  for(let i=0;i<20;i++){
    const a=(i+.5)*pi/20-pi/2;
    sphere(.348*Math.sin(a),3.259,.348*Math.cos(a),.024,.026,.024,relief,8,6,a);
  }
  sweep([[.364,3.284],[.388,3.3],[.39,3.314],[.38,3.324]],pale);
  sweep([[.36,3.321,.76],[.382,3.368,.82],[.398,3.41,.95],[.407,3.513]],ochre);
  // Projecting egg-and-dart course on the echinus.
  for(let i=0;i<9;i++){
    const a=(i+.5)*pi/9-pi/2;
    sphere(.387*Math.sin(a),3.407,.387*Math.cos(a),.052,.078,.04,relief,12,8,a);
    if(i<8){
      const t=a+pi/18;
      const dart=new THREE.OctahedronGeometry(1).scale(.023,.061,.027).rotateY(t);
      pack(dart.translate(.394*Math.sin(t),3.407,.394*Math.cos(t)),pale);
    }
  }
  // Pulvini run back to the wall. The raised spiral is tapered continuously
  // so each eye and channel remain legible in profile and at a distance.
  const eye=3.531;
  for(const s of [-1,1]) {
    const x=s*.403;
    roundel(x,eye,0,.378,.173,.187,shaft);
    roundel(x,eye,.359,.389,.192,.192,pale);
    roundel(x,eye,.388,.402,.187,.18,ochre);
    roundel(x,eye,.402,.407,.162,.161,bed);
    for(const z of [.044,.114,.259,.317]) {
      const r=.18+.012*z/.32;
      roundel(x,eye,z-.018,z,r-.008,r,pale);
      roundel(x,eye,z,z+.018,r,r-.007,pale);
    }
    const a=[],uv=[],c=[],idx=[];
    for(let i=0;i<=104;i++){
      const t=i/104,u=t*pi*3.94,r=.174-.15*t,b=.024-.014*t;
      const X=x+s*r*Math.sin(u),Y=eye+r*Math.cos(u);
      for(let j=0;j<=8;j++){
        const v=j*pi/4,w=b*Math.cos(v);
        a.push(X+s*w*Math.sin(u),Y+w*Math.cos(u),.414+b*Math.sin(v));
        uv.push(t,j/8);
        const h=.94+.05*Math.cos(v);c.push(h,h,h);
        if(i<104&&j<8){
          const l=i*9+j;
          idx.push(...(s===1?quad(l,l+1,l+10,l+9):quad(l,l+9,l+10,l+1)));
        }
      }
    }
    sheet(relief,a,uv,c,idx);
    roundel(x,eye,.401,.441,.034,.027,glint,24);
    sphere(x,eye,.441,.019,.019,.01,relief);
  }
  band(0,3.585,.802,.173,0,.407,shaft,.013);
  band(0,3.705,.81,.043,0,.437,relief);
  band(0,3.656,.542,.029,.391,.422,ochre,.004);
  band(0,3.5,.553,.034,.374,.431,pale,.006);
  // Three carved fan leaves repeat the fluted rhythm at the central join.
  for(let i=-2;i<=2;i++){
    const a=-i*.365;
    const g=new THREE.SphereGeometry(1,10,6).scale(.014,.052,.016).translate(0,.054,0).rotateZ(a);
    pack(g.translate(0,3.525,.411),relief);
  }
  sphere(0,3.526,.427,.027,.023,.018,glint);
  step([[.527,.446,3.719,.02],[.541,.46,3.748,.021],[.559,.49,3.771,.022]],ochre);
  step([[.554,.49,3.771,.021],[.579,.512,3.797,.023],[.584,.526,3.823,.022]],shaft);
  step([[.571,.523,3.823,.016],[.575,.528,3.85,.017]],bed);
  step([[.592,.561,3.85,.019],[.63,.63,3.891,.023],[.635,.635,3.905,.02],[.635,.635,3.987,.022],[.622,.622,4,.021]],pale);

  for(const [m,batch] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(batch),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
