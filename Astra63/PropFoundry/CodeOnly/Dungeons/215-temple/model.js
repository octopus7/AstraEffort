import * as THREE from 'three';

// 신전 석조 난간. One 4 m bay along X. Butt the end caps at +/-2 m.
// Bottom face at Y=0, 0.48 m masonry depth (0.537 with ivy), 1.18 m grip, 1.413 m terminal stones.
export const view=[.63,.343,1];
const { PI, sin, cos, abs, pow }=Math;
const tau=PI*2;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const blend=(a,b,u)=>a+(b-a)*u;

export function createProp(){
  const root=new THREE.Group();
  root.name='신전 석조 난간';
  const materials=[];
  function batch(name,roughness,metalness=0){
    const a={name,roughness,metalness,p:[],c:[],uv:[],idx:[]};
    materials.push(a);return a;
  }
  const marble=batch('Ivory travertine with honey veins',.82);
  const aged=batch('Rain darkened stone and chisel cuts',.92);
  const bronze=batch('Oxidized copper fillets',.53,.43);
  const moss=batch('Lime and olive stonecrop',.97);
  function tone(col,p,f=1) {
    const {x,y,z}=p;
    const band=sin(19*y+5*x+3*sin(2.9*x+4*z)+.61*sin(29*x+17*z));
    const shadow=Math.min(1,.79+.48*y);
    const c=new THREE.Color(col).multiplyScalar(f*shadow*(.844+.035*band+.048*sin(7*x+8*z+3*y)));
    if(band<-.62)c.lerp(new THREE.Color('#ad916c'),.22*(-.62-band));
    return c;
  }
  function patch(b,w,h,fn,paint) {
    const start=b.p.length/3;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const u=i/w,v=j/h,p=fn(u,v);
      const c=typeof paint==='function'?paint(p,u,v):tone(paint,p);
      b.p.push(p.x,p.y,p.z); b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
      if(i*j) {
        const k=start+j*(w+1)+i;b.idx.push(k-w-2,k-w-1,k,k-w-2,k,k-1);
      }
    }
  }
  // Each course is a list of elevations, widths, depths and the facing above it.
  function course(x,rows,b=marble,chips=[]) {
    function point(j,l,u){
      const [y,w,d]=rows[j],ch=Math.min(.032,w*.086,d*.084);
      const a=w/2,t=d/2;
      const ring=[[-a+ch,t],[a-ch,t],[a,t-ch],[a,-t+ch],[a-ch,-t],[-a+ch,-t],[-a,-t+ch],[-a,t-ch]];
      const [X,Z]=ring[l],[xx,zz]=ring[(l+1)%8],q=vec(x+blend(X,xx,u),y,blend(Z,zz,u));
      if(l===0||l===4)for(const [cx,sz,dy] of chips){
        const f=Math.max(0,1-abs(q.x-cx)/sz)*Math.max(0,1-(rows[rows.length-1][0]-y)/.054);
        q.y-=f*dy;
        q.z-=(l===4?-1:1)*f*.018;
      }
      return q;
    }
    for(let i=0;i<8;i++){
      const w=i%4===0?Math.max(1,Math.ceil(rows[0][1]*(chips.length?23:5))):1;
      for(let j=0;j<rows.length-1;j++) {
        const col=rows[j][3];
        patch(b,w,1,(u,v)=>point(j+v,i,u),col);
      }
    }
    for(const j of [0,rows.length-1]){
      const [y,W,D,col]=rows[j],w=Math.max(1,Math.ceil(rows[0][1]*(chips.length?23:5)));
      patch(b,w,1,(u,v)=>v?point(j,0,u):point(j,4,1-u),col);
      for(const side of [2,6])patch(b,1,1,(u,v)=>v?point(j,side,u):point(j,side+2*u-1,u),col);
    }
  }
  // Quarried plinths jointed below the third and fifth balusters.
  for(let i=0;i<3;i++) {
    const w=3.125/3-.005,x=(i-1)*3.125/3;
    course(x,[
      [0,w-.016,.369,'#8e8474'],[.019,w,.394,'#a59c89'],[.087,w,.394,'#d2c3a3'],
      [.105,w-.008,.36,'#867a68'],[.112,w-.009,.313,'#baa789'],[.15,w-.01,.313,'#b19e83'],
      [.171,w,.357,'#dbcaac'],[.198,w,.357,'#ecdebc'],[.223,w-.007,.305,'#dfd1b5']
    ],marble,[[x-.31,.074,.027],[x+.26,.06,.011]]);
  }
  course(0,[
    [.974,3.128,.263,'#9f8b6f'],[.994,3.128,.309,'#d0ba94'],[1.022,3.128,.309,'#866d51'],
    [1.03,3.128,.281,'#baa480'],[1.067,3.128,.307,'#876e50'],[1.08,3.128,.369,'#d6c4a3'],
    [1.146,3.128,.369,'#efdfbc'],[1.174,3.128,.321,'#e5d2af'],[1.18,3.128,.26,'#e2d3b4']
  ],marble,[[-1.36,.122,.017],[-1.09,.055,.02],[-.876,.122,.039],[.231,.063,.017],[.9,.095,.022],[1.039,.061,.015]]);
  course(0,[[1.022,3.128,.303,'#36655f'],[1.058,3.128,.309,'#e5aa58'],[1.067,3.128,.308,'#e8be68']],bronze);
  // Turned urns. The carved lobes rise continuously through the bead moulding.
  function lathe(x,rings,phase,shade) {
    const sides=40;
    for(let j=0;j<rings.length-1;) {
      const h=j===4?7:j===15?3:1;
      patch(marble,sides,h,(u,v)=>{
        const [y,r,f]=rings[j+Math.round(h*v)];
        const a=tau*u;
        const R=r-f*pow(.5+.5*cos(10*a+phase),2)+.0015*cos(a*3+phase);
        return vec(x+R*cos(a),y,R*sin(a));
      },(p,u,v)=>{
        const row=rings[j+Math.round(h*v)];
        return tone(row[3],p,shade*(1-.23*(row[2]/.018)*pow(.5+.5*cos(10*tau*u+phase),2)));
      });
      j+=h;
    }
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.443;
    course(x,[
      [.217,.287,.28,'#b6a382'],[.239,.31,.307,'#d4c6a7'],[.277,.31,.307,'#ecd9b6'],[.299,.275,.265,'#e3cfad']
    ]);
    lathe(x,[
      [.292,.099,0,'#baa888'],[.308,.128,0,'#d8c5a2'],[.33,.124,0,'#e6d5ae'],
      [.346,.099,0,'#a59072'],[.362,.085,0,'#b29d7b'],[.398,.115,.009,'#bfad8d'],
      [.449,.144,.014,'#cbb990'],[.509,.149,.018,'#d9c6a4'],[.564,.135,.016,'#d8c5a4'],
      [.64,.101,.013,'#d5c5a6'],[.719,.076,.009,'#cfba98'],[.78,.072,0,'#b69c74'],
      [.792,.091,0,'#dfc598'],[.814,.09,0,'#ecd6af'],[.823,.072,0,'#ad9676'],
      [.851,.077,.003,'#c6b08b'],[.882,.108,.006,'#d5c19a'],[.903,.13,.004,'#d6bf97'],[.925,.131,0,'#ba9d79']
    ],i*.37,.98+.037*sin(41*i));
    course(x,[[.91,.26,.265,'#baa781'],[.93,.298,.3,'#d7c29a'],[.965,.298,.3,'#c6b28f'],[.983,.282,.277,'#ad9772']]);
  }
  function plaque(x,side) {
    const panel=(sx,sy,d)=>vec(x+sx,.711+sy,side*(.179+d));
    // A recessed tablet bordered in stone, with a carved six-petal roundel.
    function edge(a,size,half,d){
      const points=[[-size,-half+.054],[-size+.046,-half],[size-.046,-half],[size,-half+.054],[size,half-.054],[size-.046,half],[-size+.046,half],[-size,half-.054]];
      return panel(...points[a%8],d);
    }
    const frames=[[.143,.363,.001,'#d7c299'],[.134,.353,.015,'#dfcda9'],[.117,.337,.015,'#856d50'],[.102,.322,.002,'#b9a684']];
    for(let i=0;i<8;i++){
      for(let j=0;j<frames.length-1;j++){
        patch(marble,1,1,(u,v)=>edge(i+u,...frames[j+v]),frames[j][3]);
      }
      patch(aged,1,1,(u,v)=>v?panel(0,0,.002):edge(i+u,...frames[3]),'#ae9a77');
    }
    for(let i=0;i<6;i++) {
      const a=tau*i/6;
      patch(marble,4,6,(u,v)=>{
        const h=.018+.084*v,w=.036*sin(v*PI)*(2*u-1);
        return panel(h*sin(a)+w*cos(a),1.165*(h*cos(a)-w*sin(a)),.003+.031*sin(v*PI)**.6*sin(u*PI));
      },(p,u,v)=>tone('#edd8aa',p,.85+.15*sin(u*PI)));
    }
    patch(bronze,12,4,(u,v)=>panel(.023*cos(tau*u)*cos(PI*v*.5),.023*sin(tau*u)*cos(PI*v*.5),.003+.023*sin(PI*v*.5)),'#b18a4e');
    for(const sign of [-1,1]){
      patch(marble,4,4,(u,v)=>panel(.038*(u*2-1)*sin(PI*v),sign*(.143+.144*v),.003+.017*sin(u*PI)*sin(v*PI)),'#dac7a0');
    }
  }
  for(const side of [-1,1]) {
    const x=1.76*side;
    course(x,[
      [0,.45,.451,'#9b8d73'],[.029,.48,.48,'#b1a087'],[.126,.48,.48,'#e4ceab'],
      [.154,.419,.418,'#8d7b64'],[.184,.404,.403,'#d6c397'],[.204,.456,.451,'#c6b48d'],
      [.241,.456,.451,'#ddc69b'],[.269,.395,.396,'#ad9b7b'],[.301,.361,.358,'#c6b396'],
      [.7,.361,.358,'#c6b396'],[1.082,.361,.358,'#a8997f'],[1.107,.403,.397,'#ecd6a8'],
      [1.139,.43,.428,'#cfb78f'],[1.171,.43,.428,'#826c4f'],[1.21,.403,.401,'#cdb990'],
      [1.226,.439,.432,'#bbab90'],[1.25,.48,.48,'#dac7a2'],[1.315,.48,.48,'#e6d2aa'],
      [1.338,.444,.444,'#c3ad88'],[1.35,.357,.357,'#decca9'],[1.406,.169,.169,'#ecdfbf'],[1.413,.134,.134,'#ebd8b5']
    ]);
    course(x,[[1.177,.415,.415,'#568881'],[1.201,.424,.424,'#bb8d4d'],[1.211,.414,.414,'#a77a46']],bronze);
    plaque(x,1);plaque(x,-1);
  }
  // Fine branching fractures cut into the facing, with pale edges.
  function crack(x,y,z,sign,points) {
    for(let i=1;i<points.length;i++) {
      for(const edge of [-1,1])patch(aged,1,1,(u,v)=>{
        const [dx,dy]=points[i-1+v];
        const w=.007*(1-(i-1+v)/(points.length-1));
        return vec(x+sign*dx+edge*w*u,y+dy,z+.001*Math.sign(z));
      },edge>0?'#8d785d':'#e4d4b4');
    }
  }
  for(const side of [-1,1]){
    crack(-1.772,.295,side*.18,1,[[0,0],[.018,.034],[.007,.061],[.031,.083],[.04,.116]]);
    crack(1.724,1.08,side*.18,-1,[[0,0],[.026,-.049],[.015,-.068],[.067,-.139],[.061,-.172]]);
    crack(-.854,1.146,side*.184,1,[[0,0],[.042,-.026],[.034,-.046],[.07,-.063]]);
  }
  // Sparse growth where water gathers on horizontal ledges.
  const colonies=[[-1.592,.223,.093,.177],[-1.21,.223,.105,.079],[1.514,.223,.116,.119],[1.77,1.34,-.16,.13],[-.98,1.178,.106,.084],[1.347,1.18,-.106,.115],[-1.483,.222,-.104,.142]];
  colonies.forEach(([x,y,z,r],j)=>{
    for(let i=0;i<14;i++){
      const a=2.4*i,dist=Math.sqrt(i/14),f=.056*(1.02-.61*dist)*(.93+.28*sin(i*7+j));
      const cx=x+cos(a)*dist*r,cz=z+sin(a)*dist*.047;
      patch(moss,7,3,(u,v)=>{
        const q=cos(PI*v/2);
        return vec(cx+f*cos(tau*u)*q,y-.009+.61*f*sin(PI*v/2),cz+.68*f*sin(tau*u)*q);
      },(p,u,v)=>tone(['#89914e','#818949','#737e47','#a7ae5f'][i%4],p,.76+.32*v));
    }
  });
  // Ivy drapes over the rain lip and grows out of the coping joints.
  function ivy(pts,leaves,scale,side) {
    const line=new THREE.CatmullRomCurve3(pts.map(([x,y,z])=>vec(x,y,z*side)));
    patch(moss,5,leaves*2,(u,v)=>line.getPoint(v).add(vec(.005*cos(tau*u),.004*cos(tau*u),.005*sin(tau*u))),'#6e6135');
    for(let i=1;i<=leaves;i++) {
      const t=i/leaves,base=line.getPoint(t);
      const ang=(i%2?1:-1)*(.86+.41*sin(7*i));
      const size=scale*(1.1-.4*t+.14*sin(4*i));
      const rim=[[0,0],[.34,-.21],[.51,.13],[.34,.31],[.51,.48],[.24,.53],[0,1],[-.24,.53],[-.51,.48],[-.34,.31],[-.51,.13],[-.34,-.21],[0,0]];
      patch(moss,12,1,(u,v)=>{
        const [x,y]=v?[0,.39]:rim[Math.round(u*12)];
        return base.clone().add(vec((x*cos(ang)+y*sin(ang))*size,(x*sin(ang)-y*cos(ang))*size,
          side*(v?.02:.007+y*.004)));
      },(p,u,v)=>tone(['#689151','#819a43','#95aa57','#5b854a'][i%4],p,.82+.3*v+.15*cos(u*PI)));
    }
  }
  ivy([[1.83,1.336,.171],[1.756,1.345,.228],[1.71,1.294,.25],[1.651,1.207,.229],[1.626,1.103,.217],[1.66,1.006,.196],[1.635,.939,.19]],13,.095,1);
  ivy([[1.705,1.289,.245],[1.582,1.196,.232],[1.483,1.164,.194],[1.448,1.116,.182]],7,.076,1);
  ivy([[-1.654,.212,.217],[-1.553,.289,.217],[-1.47,.266,.198],[-1.378,.23,.17],[-1.27,.191,.189],[-1.154,.15,.199],[-1.1,.075,.214]],14,.102,1);
  ivy([[-1.625,.217,.218],[-1.576,.339,.202],[-1.65,.426,.198],[-1.652,.525,.196]],7,.074,1);
  ivy([[-1.88,1.336,.178],[-1.835,1.244,.248],[-1.86,1.118,.222],[-1.858,.987,.20]],9,.08,-1);
  for(const b of materials) {
    const geo=new THREE.BufferGeometry();
    for(const [name,ar,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(ar,n));
    geo.setIndex(b.idx);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=b.name;root.add(mesh);
  }
  return root;
}
