import * as THREE from 'three';

// 옷걸이 기둥 | steam-bent hall tree. Place the four ferrules on y = 0.
export const view = [.412,.287,1];
export function createProp(){
  const rack=new THREE.Group();
  rack.name='옷걸이 기둥';
  const {PI,sin,cos,max,min,abs,pow}=Math, tau=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0),origin=V(0,0,0);
  const radial=a=>V(sin(a),0,cos(a));
  const tangent=a=>V(cos(a),0,-sin(a));
  const loc=(a,r,y)=>V(r*sin(a),y,r*cos(a));
  const color=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const mix=(a,b,t)=>color(a).lerp(color(b),t);
  let seed=8321;
  const random=(a,b)=>a+(b-a)*(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const dark=0x462024,shadow=0x59251e,walnut=0x813a24,cherry=0x9c4524,
    russet=0xae5329,amber=0xc46933,light=0xe5934f,spice=0x8c3920,
    tarnish=0x67412d,brass=0xc48c46,gilt=0xeebf74,bright=0xffdfa0;

  // Narrow fibres follow each bent arm, including the insides of the hooks.
  function grain(){
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');cv.width=256;cv.height=512;
    const g=cv.getContext('2d');g.fillStyle='#f3ebe1';g.fillRect(0,0,256,512);
    for(let j=0;j<109;j++){
      const x=random(-3,258),a=random(0,tau),k=random(.5,3.55);
      const w=random(.42,2.3);
      g.beginPath();
      for(let i=0;i<=64;i++){
        const y=i*8;
        const u=x+3.91*sin(i*.0982+x*.038)+k*sin(i*.197+a)+1.075*sin(i*.49+a);
        if(i===0)g.moveTo(u,y);else g.lineTo(u,y);
      }
      g.lineWidth=w;g.strokeStyle=j%3===0?'rgba(124,73,35,.135)':'rgba(144,82,38,.069)';
      g.stroke();
    }
    const t=new THREE.CanvasTexture(cv);t.name='Steam-bent oak | long fibres';
    t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  function batch(name,metalness,roughness,map=null){
    const p=[],c=[],uv=[],normal=[],faces=[];
    function vertex(q,n,col,u,t) {
      p.push(q.x,q.y,q.z);normal.push(n.x,n.y,n.z);
      c.push(col.r,col.g,col.b);uv.push(u,t);
    }
    function emit(rows,segmentScale=1,offset=0){
      const n=rows[0].length, count=rows.length, start=p.length/3;
      const index=(i,j)=>start+i*(n+1)+j;
      for(let i=0;i<count;i++) {
        const current=rows[i], lower=rows[max(0,i-1)],upper=rows[min(i+1,count-1)];
        for(let j=0;j<=n;j++) {
          const k=j%n, a=(k+n-1)%n,b=(k+1)%n;
          const [q,col]=current[k];
          const around=current[b][0].clone().sub(current[a][0]);
          if(around.lengthSq()<1e-15){
            const near=i===0?upper:lower;
            around.subVectors(near[b][0],near[a][0]);
          }
          const along=upper[k][0].clone().sub(q).normalize()
            .add(q.clone().sub(lower[k][0]).normalize());
          const N=around.cross(along).normalize();
          vertex(q,N,col,j/n+offset,i*segmentScale/(count-1));
          if(i&&j) {
            if(lower[a][0].distanceToSquared(lower[k][0])>1e-16)
              faces.push(index(i-1,j-1),index(i-1,j),index(i,j));
            if(current[a][0].distanceToSquared(current[k][0])>1e-16)
              faces.push(index(i-1,j-1),index(i,j),index(i,j-1));
          }
        }
      }
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [sym,arr,n]of [['position',p,3],['normal',normal,3],['color',c,3],['uv',uv,2]])
        geo.setAttribute(sym,new THREE.Float32BufferAttribute(arr,n));
      geo.setIndex(faces);
      const mat=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true,map});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;rack.add(mesh);
    }
    return {emit,finish};
  }
  const wood=batch('Bentwood | French-polished cherry oak',.045,.35,grain());
  const metal=batch('Brass | hand-burnished ferrules and fittings',.685,.283);
  const steel=batch('Fasteners | oxidised iron and slot recesses',.48,.43);
  function turn(bucket,P,T,profile,n=24){
    const U=(abs(T.x)>.95?V(0,0,1):V(1,0,0)).clone();
    U.addScaledVector(T,-U.dot(T)).normalize();
    const W=U.clone().cross(T);
    const phase=random(0,tau);
    const rows=profile.map(([d,r,col,flute=0],i)=>
      Array.from({length:n},(_,j)=>{
        const a=j*tau/n,g=cos(a*8);
        const radius=r*(1+flute*g);
        const q=P.clone().addScaledVector(T,d).addScaledVector(U,sin(a)*radius)
          .addScaledVector(W,cos(a)*radius);
        const tint=1+flute*1.78*g+(bucket===wood?.075:.028)*sin(a*5+phase+.224*i);
        return [q,color(col,tint)];
      }));
    bucket.emit(rows,1,random(0,1));
  }
  const stem=(bucket,profile,n=24)=>turn(bucket,origin,up,profile,n);
  // Turned spindle, from the drop below the stretcher to the top finial.
  stem(wood,[
    [.151,0,walnut],[.155,.014,amber],[.164,.0217,russet],[.176,.025,walnut],
    [.188,.024,shadow],[.2,.019,walnut],[.219,.017,shadow],[.227,.025,walnut],
    [.229,.032,amber],[.235,.036,cherry],[.244,.037,walnut],[.25,.032,shadow],
    [.259,.031,shadow],[.284,.034,cherry],[.331,.039,russet],[.392,.046,walnut],
    [.431,.05,spice],[.451,.05,shadow],[.466,.047,shadow],[.494,.047,cherry],
    [.546,.047,walnut],[.562,.046,shadow],[.576,.044,walnut],
    [.579,.047,amber],[.586,.05,russet],[.594,.049,walnut],[.601,.041,shadow],
    [.605,.037,walnut],[.617,.04,amber],[.638,.038,russet],[.658,.0315,walnut],
    [.69,.0295,walnut],[.731,.031,russet,.042],[.792,.033,cherry,.053],
    [.933,.034,russet,.053],[1.083,.032,cherry,.053],[1.236,.031,amber,.053],
    [1.351,.031,russet,.042],[1.4,.03,walnut],[1.43,.031,shadow],
    [1.443,.034,cherry],[1.459,.041,russet],[1.467,.043,cherry],
    [1.473,.038,shadow],[1.486,.038,shadow],[1.494,.045,amber],
    [1.504,.047,walnut],[1.619,.047,walnut],[1.649,.053,cherry],
    [1.656,.053,russet],[1.663,.047,walnut],[1.675,.047,shadow],
    [1.689,.05,russet],[1.703,.048,cherry],[1.721,.038,walnut],
    [1.74,.031,walnut],[1.752,.03,shadow],[1.757,.036,cherry],
    [1.764,.038,amber],[1.772,.033,walnut],[1.779,.025,shadow],
    [1.788,.025,walnut],[1.795,.029,cherry],[1.801,.04,cherry],
    [1.815,.047,russet],[1.833,.049,russet],[1.848,.046,amber],
    [1.862,.037,cherry],[1.872,.025,russet],[1.876,.014,light],[1.878,0,amber]
  ],32);
  function band(y,R,h){
    stem(metal,[[-.57,.883,tarnish],[-.55,.963,tarnish],[-.433,1,gilt],
      [-.34,1,brass],[-.278,.965,tarnish],[-.223,.967,brass],
      [.23,.967,brass],[.296,.972,gilt],[.336,.998,bright],[.443,1,gilt],
      [.544,.953,brass],[.563,.87,tarnish]].map(([t,s,c])=>[y+t*h,R*s,c]),24);
  }
  band(.252,.036,.017); band(.452,.055,.027);band(.567,.052,.025);
  band(.691,.034,.014);band(1.421,.034,.014);band(1.48,.044,.017);
  band(1.666,.056,.022);band(1.784,.031,.014);
  // A bentwood ring braces the curved legs. Its thin brass binding sits in
  // a shallow recess in the outer edge of the wood.
  const hoopR=.192;
  stem(wood,[
    [.284,hoopR-.009,shadow],[.284,hoopR+.007,spice],[.286,hoopR+.011,russet],
    [.289,hoopR+.012,cherry],[.304,hoopR+.012,walnut],[.31,hoopR+.01,cherry],
    [.312,hoopR+.007,light],[.312,hoopR-.007,amber],[.31,hoopR-.011,russet],
    [.308,hoopR-.012,walnut],[.29,hoopR-.012,shadow],[.286,hoopR-.011,walnut],
    [.284,hoopR-.009,shadow]
  ],52);
  stem(metal,[[.29,.203,tarnish],[.291,.205,gilt],[.295,.205,brass],[.296,.203,tarnish]],52);

  function screw(angle,d,y,R){
    const P=loc(angle,d,y),N=radial(angle);
    turn(metal,P,N,[
      [-.49,1,tarnish],[-.21,1.04,tarnish],[.012,1,gilt],[.13,.77,bright],
      [.136,.6,brass],[.07,.454,tarnish],[.07,.04,tarnish]
    ].map(([x,r,c])=>[x*R,r*R,c]),12);
    turn(steel,P,N,[[0,.54,0x3d2524],[.16,.52,0x614d3d],[.32,.37,0xa98e6d],
      [.39,0,0x705038]].map(([x,r,c])=>[x*R,r*R,c]),8);
  }
  // Planar steam bends, with a softly rectangular cross section. The local
  // frame is analytic so the fibres run unbroken around the tightest return.
  function bend(angle,control,resolution,leg) {
    const curve=new THREE.CatmullRomCurve3(control.map(([d,y,r])=>V(d,y,r)),false,'catmullrom',.48);
    const U=tangent(angle),side=radial(angle);
    const section=Array.from({length:14},(_,i)=>{
      const a=i*tau/14;
      const shape=x=>Math.sign(x)*pow(abs(x),leg?.74:.841);
      return [shape(sin(a)),shape(cos(a))];
    });
    const direction=t=>{
      const q=curve.getTangent(t);
      return side.clone().multiplyScalar(q.x).addScaledVector(up,q.y).normalize();
    };
    const rows=[];
    for(let i=0;i<=resolution;i++) {
      const t=i/resolution, q=curve.getPoint(t);
      const center=loc(angle,q.x,q.y);
      const W=U.clone().cross(direction(t));
      const base=mix(cherry,amber,.5+.34*sin(20*t+angle)+.153*cos(31*t));
      const row=section.map(([a,b],j)=>{
        const p=center.clone().addScaledVector(U,q.z*a).addScaledVector(W,q.z*b*(leg?1.18:.998));
        const f=(.891+.12*b+.065*cos(11*t+2*j)+.039*sin(43*t+angle))*
          (.758+.23*min(1,(q.x-.046)*22));
        return [p,color(base,f)];
      });
      rows.push(row);
    }
    wood.emit(rows,leg?1.05:1.448,random(0,1));
    if(!leg)for(const t of [0,1]) {
      const q=curve.getPoint(t),C=loc(angle,q.x,q.y);
      const T=direction(t).multiplyScalar(t===0?-1:1);
      const scale=t===0?.846:1;
      const makeProfile=a=>a.map(([d,r,c])=>[d*scale,r*scale,c]);
      turn(metal,C,T,makeProfile([
        [-.019,.011,tarnish],[-.017,.018,brass],[-.014,.019,gilt],
        [-.011,.017,brass],[.001,.016,brass],[.006,.019,gilt],[.008,.017,tarnish],
        [.01,0,tarnish]
      ]),14);
      turn(wood,C,T,makeProfile([
        [.004,.012,shadow],[.007,.018,spice],[.016,.022,cherry],[.028,.024,russet],
        [.036,.022,amber],[.044,.017,amber],[.049,.011,russet],[.051,0,cherry]
      ]),14);
    }
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2-.056;
    bend(a,[
      [.362,.032,.021],[.36,.063,.0215],[.337,.1,.022],
      [.286,.14,.021],[.24,.199,.021],[.225,.26,.02],
      [.224,.316,.02],[.216,.363,.021],[.186,.406,.021],
      [.141,.429,.023],[.092,.454,.022],[.061,.481,.0215],
      [.053,.517,.022],[.053,.543,.021],[.041,.555,.012]
    ],37,true);
    const foot=loc(a,.362,0);
    turn(metal,foot,up,[
      [0,0,tarnish],[0,.022,tarnish],[.003,.026,brass],[.007,.027,gilt],
      [.012,.026,brass],[.014,.025,tarnish],[.035,.025,brass],
      [.038,.027,bright],[.041,.027,gilt],[.044,.025,brass],[.045,.019,tarnish],
      [.045,0,tarnish]
    ],16);
    screw(a,.075,.522,.0135);
    screw(a,.248,.303,.0103);
    const arm=a+.122;
    bend(arm,[
      [.186,1.491,.0128],[.181,1.456,.0136],[.155,1.427,.015],
      [.119,1.421,.016],[.085,1.438,.0165],[.066,1.474,.017],
      [.058,1.531,.0188],[.058,1.611,.019],[.073,1.658,.0188],
      [.106,1.689,.0183],[.171,1.716,.0176],[.222,1.748,.0169],
      [.249,1.799,.0162],[.251,1.855,.0158],[.239,1.906,.0155],
      [.216,1.938,.0154]
    ],44,false);
    screw(arm,.077,1.534,.0111);
    screw(arm,.077,1.596,.0111);
  }
  wood.finish();metal.finish();steel.finish();
  return rack;
}
