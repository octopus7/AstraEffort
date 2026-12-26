import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 빵집 간판 — double-sided, hangs from an oak shoe mounted against the -X wall.
// The lowest point is the rim of the sign. The ironwork is centred in Z.
export const view = [.37,.19,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='빵집 간판';
  const P=(...v)=>new THREE.Vector3(...v),C=c=>new THREE.Color(c), PI=Math.PI;
  const X=.083,Y=.386;
  const wood='Oil rubbed walnut',iron='Forged blue-black iron',gold='Aged honey brass';
  const bake='Carved wheaten loaf',field='Brush painted teal',wheat='Gilded wheat and silk ribbon';
  const store=new Map();
  const brass='#d49843',bronze='#a46229',steel='#35414a';
  function part(g,m,c,both=false,shade){
    if(g.index)g=g.toNonIndexed();
    const pos=g.attributes.position;
    if(c){
      const cols=[],base=C(c);
      for(let i=0;i<pos.count;i++){
        const k=shade?shade(pos.getX(i),pos.getY(i),pos.getZ(i)):1;
        cols.push(base.r*k,base.g*k,base.b*k);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    }
    if(!store.has(m))store.set(m,[]);
    store.get(m).push(g);
    if(both)store.get(m).push(g.clone().translate(-X,0,0).rotateY(PI).translate(X,0,0));
  }
  function net(nx,ny,fn,flip=false,join=false){
    const g=new THREE.BufferGeometry(),pos=[],uv=[],colors=[],idx=[];
    const pitch=nx+(join?0:1);
    for(let j=0;j<=ny;j++)for(let i=0;i<pitch;i++){
      const [p,c]=fn(i,j);
      pos.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);
      uv.push(i/nx,j/ny);
      if(i<nx&&j<ny){
        const a=j*pitch+i,b=j*pitch+(i+1)%pitch;
        if(flip)idx.push(a,a+pitch,b,b,a+pitch,b+pitch);
        else idx.push(a,b,a+pitch,b,b+pitch,a+pitch);
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  function rod(path,r,c,m=iron,n=20,both=false) {
    const curve=new THREE.CatmullRomCurve3(path.map(a=>P(...a)),false,'catmullrom',.5);
    part(new THREE.TubeGeometry(curve,n,r,8,false),m,c,both);
  }
  function bead(x,y,z,a,b,d,m,c,both=false){
    part(new THREE.SphereGeometry(1,10,6).scale(a,b,d).translate(x,y,z),m,c,both);
  }
  function plate(x,y,z,w,h,d,b,m,c,both=false){
    part(new RoundedBoxGeometry(w,h,d,1,b).translate(x,y,z),m,c,both,
      m===wood?(x,y,z)=>.95+.1*Math.sin(117*z+6*y+12*x):undefined);
  }
  function band(x,y,r,h,m,c,axis='X'){
    const g=new THREE.CylinderGeometry(r,r,h,12,1,false);
    if(axis==='X')g.rotateZ(PI/2);
    part(g.translate(x,y,0),m,c);
  }
  function link(x,y,r,rx,ry,angle,c){
    part(new THREE.TorusGeometry(1,r,7,18).scale(rx,ry,rx).rotateY(angle).translate(x,y,0),iron,c);
  }

  // Pegged wall shoe, curved forged brace and rolled terminal.
  plate(-.711,.855,0,.112,.616,.156,.019,wood,'#743c22');
  for(const y of [.593,.752,1.033,1.124]){
    plate(-.708,y,0,.125,.043,.17,.008,iron,steel);
    for(const side of [-1,1])bead(-.708,y,.086*side,.012,.012,.006,gold,brass);
    bead(-.645,y,0,.01,.016,.016,gold,bronze);
  }
  plate(-.66,.854,0,.042,.426,.098,.01,iron,'#293239');
  band(.006,1.028,.024,1.352,iron,steel);
  for(const x of [-.599,-.559,.55,.588])band(x,1.028,.031,.019,gold,brass);
  rod([[-.656,.708,0],[-.57,.736,0],[-.447,.84,0],[-.274,.978,0],[-.105,1.011,0],[.013,1.06,0],[.032,1.135,0],[-.01,1.177,0],[-.063,1.171,0],[-.077,1.14,0],[-.063,1.124,0]],.015,steel,iron,40);
  bead(-.063,1.124,0,.021,.021,.021,gold,bronze);
  rod([[-.64,.867,0],[-.575,.896,0],[-.53,.978,0],[-.461,1.027,0],[-.41,1.09,0],[-.436,1.143,0],[-.482,1.142,0],[-.497,1.115,0],[-.483,1.098,0]],.011,steel,iron,30);
  bead(-.483,1.098,0,.017,.017,.017,gold,brass);
  rod([[.628,1.028,0],[.703,1.026,0],[.748,1.065,0],[.752,1.137,0],[.708,1.176,0],[.661,1.169,0],[.641,1.134,0],[.656,1.105,0],[.68,1.104,0]],.021,steel,iron,32);
  bead(.68,1.104,0,.029,.029,.029,gold,brass);
  for(const side of [-1,1]){
    const x=X+.294*side;
    band(x,1.028,.034,.052,iron,'#293239');
    band(x,1.028,.035,.018,gold,brass);
    link(x,.979,.26,.032,.041,0,steel);
    link(x,.894,.248,.032,.066,PI*.5-.12,steel);
    link(x,.812,.26,.032,.04,0,steel);
    link(x,.752,.255,.031,.045,PI*.5+.12,steel);
    band(x,.707,.023,.069,iron,steel,'Y');
    band(x,.727,.028,.019,gold,brass,'Y');
  }
  // A turned walnut moulding fitted over a gently squared oval panel.
  const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),.91);
  const oval=(a,w,h,z)=>P(X+w*pow(Math.cos(a)),Y+h*pow(Math.sin(a)),z);
  function mould(profile,mat,both=true) {
    part(net(72,profile.length-1,(i,j)=>{
      const a=2*PI*i/72,[w,h,z,color]=profile[j];
      return [oval(a,w,h,z),C(color).multiplyScalar(.92+.08*Math.sin(a*11)+.042*Math.cos(a*23))];
    },false,true),mat,null,both);
  }
  mould([[.606,.386,0,'#552b1d'],[.606,.386,.033,'#754025'],[.602,.382,.046,'#925333'],
    [.591,.371,.056,'#b36c3a'],[.582,.362,.058,'#8b4828'],[.572,.352,.06,'#7f4127'],
    [.563,.343,.066,'#b46b35'],[.553,.333,.061,'#7c3f23'],[.548,.328,.05,'#583221'],[.545,.325,.04,'#43271e']],wood);
  mould([[.59,.37,.056,bronze],[.586,.366,.061,brass],[.579,.359,.061,'#edae58'],[.575,.355,.056,bronze]],gold);
  mould([[.553,.333,.062,bronze],[.548,.328,.066,'#e9ac57'],[.544,.324,.065,brass],[.539,.319,.044,bronze]],gold);
  mould([[.549,.329,.045,'#10302e'],[.526,.306,.046,'#123636'],[.481,.265,.046,'#174845'],
    [.361,.201,.046,'#21534b'],[.24,.132,.046,'#265853'],[.001,.001,.046,'#265853']],field);
  plate(X,Y,0,.105,.105,.091,.003,field,'#265853');
  for(const side of [-1,1]){
    for(const angle of [.23,1.055]){
      const a=side<0?PI-angle:angle;
      const p=oval(a,.564,.344,.065);
      bead(...p.toArray(),.012,.012,.006,gold,'#ecbe64',true);
    }
  }

  // A half-round loaf in relief. Each diagonal cut runs along a changing
  // cross section, with a raised crust, toasted edges and recessed pale crumb.
  const seg=27;
  const rows=[[-.999,0],[-.979,0],[-.94,0],[-.887,0],[-.81,0],[-.741,0]];
  for(const u of [-.535,-.176,.177,.535]){
    for(const k of [-1.35,-1.12,-.89,-.68,-.27,.19,.63,.86,1.02,1.29])
      rows.push([u+.095*k,k,u]);
  }
  rows.push([.75,0],[.81,0],[.89,0],[.94,0],[.979,0],[.999,0]);
  function loaf(raw,q,k=2,u){
    const f=Math.pow(Math.max(0,Math.sin((q+.30)*PI/2.14)),.8);
    const tx=u===undefined?raw:u+(raw-u)*(.08+.87*f);
    const shift=.205*Math.sin(q*1.63-1.23)*(1-tx*tx);
    const t=tx+shift;
    const r=Math.pow(1-Math.pow(Math.abs(t),2.46),.55)*(1+.024*Math.sin(t*7+q));
    const cut=u===undefined?2:Math.abs(k);
    const split=cut<.91?f*(1-cut*.63):0;
    const lip=Math.exp(-Math.pow((cut-.93)*4.1,2))*f;
    const rr=r*(1-.155*split+.068*lip);
    const x=.328*t,z=.0458+.099*rr*Math.sin(q);
    const h=Math.cos(q);
    const y=.149*rr*(h>0?1.07:.84)*h+.077*x+.0038*Math.sin(t*5);
    const col=C('#93441e').lerp(C('#e88b2e'),.39+.34*h+.16*Math.sin(q)+.07*Math.sin(17*t+q*2));
    if(cut<.76)col.lerp(C(cut<.45?'#ffd583':'#ffc260'),Math.min(1,1.34*f));
    else col.multiplyScalar(1-lip*.52);
    return [P(X+x,Y+.006+y,z),col];
  }
  part(net(rows.length-1,seg,(i,j)=>{
    const [raw,k,u]=rows[i];
    return loaf(raw,j*PI/seg,k,u);
  },true),bake,null,true);
  // Seeds lie on the crust in the four spaces between the cuts.
  for(const [u,q,t] of [[-.77,1.17,.5],[-.74,1.44,-.3],[-.69,1.72,.6],[-.42,.69,.7],
                      [-.349,.93,-.8],[-.37,1.65,-.6],[-.31,1.87,1.2],[.01,1.1,-.2],
                      [-.015,1.37,.6],[.04,1.94,-1.2],[.357,.72,1],[.37,1.04,-.4],[.371,1.69,.3],
                      [.73,.95,-.8],[.79,1.25,.9],[.725,1.51,1.4]]){
    const p=loaf(u,q)[0],U=loaf(u+.001,q)[0].sub(p).normalize(),D=loaf(u,q+.001)[0].sub(p).normalize();
    const N=D.clone().cross(U).normalize();
    const tangent=U.multiplyScalar(Math.cos(t)).addScaledVector(D,Math.sin(t)).normalize();
    const basis=new THREE.Matrix4().makeBasis(tangent,N.clone().cross(tangent),N);
    part(new THREE.SphereGeometry(1,7,4).scale(.009,.0033,.0026).applyMatrix4(basis).translate(...p.toArray()),bake,'#ffcc76',true);
  }

  // Paired wheatears. Each kernel is a little pointed carving with a
  // separate central ridge and an amber shadow at its root.
  function kernel(a,b,r,color) {
    const v=b.clone().sub(a).normalize(),d=P(-v.y,v.x,0);
    part(net(6,4,(i,j)=>{
      const t=j/4,A=i*PI/3,s=[.07,.81,1,.59,.027][j];
      const p=a.clone().lerp(b,t).addScaledVector(d,r*Math.cos(A)*s);
      p.z+=r*Math.sin(A)*s*.73;
      return [p,C(color).multiplyScalar([.59,.84,1.05,1.21,.97][j])];
    },false,true),wheat,null,true);
  }
  for(const side of [-1,1]){
    const arc=new THREE.CatmullRomCurve3([
      P(X-.046*side,Y-.277,.062),P(X+.124*side,Y-.24,.062),P(X+.30*side,Y-.177,.062),
      P(X+.406*side,Y-.061,.062),P(X+.416*side,Y+.047,.062),P(X+.368*side,Y+.161,.062)]);
    part(new THREE.TubeGeometry(arc,24,.0068,6,false),wheat,'#d69a40',true);
    for(let i=0;i<7;i++){
      for(const flank of [-1,1]){
        const t=.45+i*.079+(flank>0?.016:0);
        const a=arc.getPoint(t),v=arc.getTangent(t);
        const d=P(v.y,-v.x,0).multiplyScalar(side*flank);
        const tip=a.clone().addScaledVector(v,.063).addScaledVector(d,.035-.001*i);
        kernel(a,tip,.017,i%2===0?'#eeb449':'#d88f31');
      }
    }
    kernel(arc.getPoint(.936),P(X+side*.325,Y+.206,.065),.017,'#f8bc50');
    kernel(P(X+.042*side,Y-.254,.066),P(X+.229*side,Y-.195,.064),.016,'#c78a39');
    // The tails of the small madder-red binding.
    const shape = new THREE.Shape([[.006,-.24],[.093,-.269],[.077,-.238],[.098,-.216],[.012,-.224]].map(([x,y])=>new THREE.Vector2(X+side*x,Y+y)));
    part(new THREE.ExtrudeGeometry(shape,{depth:.021,bevelSegments:1,bevelThickness:.004,bevelSize:.004}).translate(0,0,.072),wheat,'#ac3524',true);
  }
  plate(X,Y-.239,.093,.045,.047,.027,.009,wheat,'#d7482c',true);
  for(const [name,parts] of store) {
    const hard=name===iron||name===gold;
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,metalness:hard?.59:0,roughness:hard?.38:name===bake?.76:.58});
    const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
    mesh.name=name;root.add(mesh);
  }
  return root;
}
