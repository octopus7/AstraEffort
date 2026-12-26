import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new T.Vector3(x,y,z);
const Y = V(0,1,0), Z = V(0,0,1);
const tint = (c,l) => new T.Color(c).multiplyScalar(l);

export function createProp(){
  const root = new T.Group(), parts = new Map(), facets = new Map();
  let seed = 147;
  const rnd = () => (seed = seed*16807 % 2147483647)/2147483647;
  function material(name,roughness,metalness=0){
    const m = new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    parts.set(m,[]);
    return m;
  }
  function emit(m,c,g,pos,rot){
    if(g.index) g = g.toNonIndexed();
    if(rot) g.applyQuaternion(rot);
    if(pos) g.translate(...pos);
    const p = g.attributes.position;
    const cc = new T.Color(c), rgb = new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const l = .98 + .04*Math.sin(3*p.getY(i)+p.getX(i)*.8);
      rgb.set([cc.r*l,cc.g*l,cc.b*l],i*3);
    }
    g.setAttribute('color', new T.BufferAttribute(rgb,3));
    parts.get(m).push(g);
  }
  function face(m,c,...v){
    if(!facets.has(m)) facets.set(m, {p:[],rgb:[],uv:[]});
    const {p,rgb,uv} = facets.get(m);
    const a = new T.Color(c);
    for(let n=2;n<v.length;n++){
      for(const k of [0,n-1,n]){
        p.push(...v[k]); rgb.push(a.r,a.g,a.b);
        uv.push(k===1||k===2?1:0,k>1?1:0);
      }
    }
  }
  function finish(){
    for(const [m,d] of facets){
      const g = new T.BufferGeometry();
      for(const [k,data,s] of [['position',d.p,3],['color',d.rgb,3],['uv',d.uv,2]])
        g.setAttribute(k,new T.Float32BufferAttribute(data,s));
      g.computeVertexNormals(); parts.get(m).push(g);
    }
    for(const [m,gg] of parts){
      if(!gg.length) continue;
      const mesh = new T.Mesh(mergeGeometries(gg),m);
      mesh.name = m.name; root.add(mesh);
    }
    return root;
  }
  function line(m,c,points,r,segments=12,n=6,closed=false){
    const spine = new T.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    emit(m,c,new T.TubeGeometry(spine,segments,r,n,closed));
  }
  root.name = '부러진 난간';
  // 3 m bay. Pivot at the centre of the sill. Floor y=0, posts at x=±1.28.
  const stone=material('Pitted warm limestone',.93), moss=material('Lichen and cushion moss',.97);
  const ivy=material('Climbing ivy',.73);
  ivy.side = T.DoubleSide;
  const pale=0xc6bda6, grey=0xaba596, shadow=0x857e6d, fresh=0xd4c6a9, deep=0x685f50;
  // Every course is cut as a series of horizontal eight-sided sections.
  // The four corners weather independently so the bevels need not line up.
  function block(x,z,w,d,rows,c,wear=.012){
    const chips=Array.from({length:4},()=>wear*(.55+1.15*rnd()));
    const pts=rows.map(([y,inset])=>{
      const u=w/2-inset,v=d/2-inset;
      const [a,b,h,k]=chips.map(n=>Math.min(n*(.55+rnd()),u*.61,v*.61));
      return [[u-a,-v],[u,-v+a],[u,v-b],[u-b,v],[-u+h,v],[-u,v-h],[-u,-v+k],[-u+k,-v]].map(([i,j])=>[x+i,y,z+j]);
    });
    for(let j=1;j<pts.length;j++){
      const l=rows[j][1]-rows[j-1][1];
      const q=l===0?.99:l<0?.79:1.08;
      for(let k=0;k<8;k++){
        const a=(k+1)%8;
        face(stone,tint(c,q*(.95+rnd()*.08)),pts[j-1][k],pts[j][k],pts[j][a],pts[j-1][a]);
      }
    }
    face(stone,tint(c,.73),...pts[0]); face(stone,tint(c,1.02),...pts.at(-1).reverse());
  }
  for(const [x,w,c] of [[-.814,.612,grey],[0,1.004,0xb6ad96],[.814,.612,0xa9a18e]]){
    block(x,0,w,.332,[[0,.014],[.014,0],[.071,0],[.084,.009],[.107,.025],[.124,.025],[.141,.009],[.162,.009],[.173,.024]],c,.023);
  }
  // Split courses, recessed panel moulding and projecting square caps.
  for(const s of [-1,1]){
    const x=s*1.28;
    block(x,0,.419,.424,[[0,.012],[.018,0],[.143,0],[.16,.014],[.198,.045],[.215,.045],[.227,.053]],grey,.026);
    block(x,0,.316,.316,[[.226,.012],[.238,0],[.85,0],[.864,.014]],s===1?0xada691:0xbbb198,.031);
    block(x,0,.36,.36,[[.846,.039],[.865,.02],[.872,0],[.906,0],[.912,.014],[.94,.014],[.956,.022]],shadow,.018);
    block(x,0,.394,.394,[[.946,.032],[.973,.032],[1.006,0],[1.061,0],[1.076,.011]],grey,.025);
    block(x,0,.44,.44,[[1.075,.024],[1.091,0],[1.154,0],[1.189,.037],[1.201,.066]],pale,.037);
    for(const f of [-1,1]){
      const z=.158*f;
      for(const t of [-1,1]) block(x+.087*t,z,.026,.02,[[.301,.004],[.316,0],[.766,0],[.779,.004]],pale,.006);
      for(const y of [.286,.769]) block(x,z,.204,.019,[[y,.005],[y+.009,0],[y+.022,0],[y+.03,.004]],pale,.004);
    }
  }
  // Turned balusters have separate broken crowns, cut at different heights.
  const profile=[[.239,.087],[.252,.094],[.268,.094],[.289,.068],[.317,.069],[.348,.091],
    [.389,.105],[.423,.103],[.46,.088],[.51,.063],[.572,.05],[.695,.047],[.728,.058],
    [.739,.073],[.765,.073],[.777,.064],[.789,.08],[.827,.094],[.847,.095]];
  const rotors=[-3,-2,-1,0,1,2,3];
  for(const i of rotors){
    const x=i*.315, c=[0xbdb39a,0xaba493,0xb8b098,0xafa693][Math.abs(i)];
    block(x,0,.213,.218,[[.173,.012],[.186,0],[.224,0],[.25,.013]],c,.014);
    const cut=i===-1?10:i===0?3:i===1?6:0;
    const sec=profile.slice(0,cut||profile.length), n=12;
    const circles=sec.map(([y,r],j)=>Array.from({length:n},(_,k)=>{
      const a=k*2*Math.PI/n, R=r*(.985+rnd()*.024);
      const broken=cut&&j===sec.length-1;
      return [x+Math.cos(a)*R, y+(broken?.005+.066*rnd()+.025*Math.cos(a):0),R*Math.sin(a)];
    }));
    for(let j=1;j<circles.length;j++){
      const shade=sec[j][1]>sec[j-1][1]?.84:1.03;
      for(let k=0;k<n;k++){
        const l=(k+1)%n;
        face(stone,tint(c,shade*(.95+.074*rnd())),circles[j-1][k],circles[j][k],circles[j][l],circles[j-1][l]);
      }
    }
    if(cut){
      for(let k=0;k<n;k++)face(stone,tint(fresh,.72+.26*rnd()),[x,sec.at(-1)[0]+.021,0],circles.at(-1)[(k+1)%n],circles.at(-1)[k]);
    }else{
      block(x,0,.206,.213,[[.834,.016],[.847,0],[.876,0],[.884,.007]],pale);
    }
  }
  // The section changes at the fracture, producing a sharp, irregular torn face.
  const section=[[.88,-.094],[.892,-.113],[.935,-.113],[.948,-.093],[.958,-.093],[.973,-.133],
    [.992,-.144],[1.047,-.144],[1.069,-.115],[1.069,.115],[1.047,.144],[.992,.144],[.973,.133],
    [.958,.093],[.948,.093],[.935,.113],[.892,.113],[.88,.094]];
  for(const s of [-1,1]){
    const broken=section.map(([y,z],j)=>[s*((s>0?.264:.393)+.045*Math.sin(j*1.14+s)+.044*rnd()+.16*z),y,z]);
    const end=section.map(([y,z])=>[s*1.151,y,z]);
    const center=[s*(s>0?.33:.41),.986,.016];
    for(let j=0;j<section.length;j++){
      const k=(j+1)%section.length;
      const pts=[broken[j],broken[k],end[k],end[j]], cap=[center,broken[k],broken[j]];
      face(stone,tint(0xb9af98,[1,2,3,4,12,13,14,15].includes(j)?.8:.96+.1*rnd()),...s===1?pts:pts.reverse());
      face(stone,tint(fresh,.62+rnd()*.33),...s===1?cap:cap.reverse());
    }
  }
  // Limestone checks and chips on both elevations.
  function crack(points,z,width){
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[x,y]=points[j], w=width*(1-(j-1)/points.length);
      const p=[[a-w,b,z],[x-w*.52,y,z],[x+w*.52,y,z],[a+w,b,z]];
      face(stone,deep,...z<0?p.reverse():p);
    }
  }
  for(const s of [-1,1]){
    crack([[1.31,.85],[1.296,.755],[1.215,.686],[1.234,.625],[1.184,.553]],.159*s,.008);
    crack([[1.215,.686],[1.274,.661],[1.302,.612]],.159*s,.004);
    crack([[-1.392,.397],[-1.348,.348],[-1.325,.278],[-1.354,.23]],.159*s,.006);
    crack([[-.576,1.048],[-.54,1.027],[-.56,1.014],[-.516,.992]],.1447*s,.007);
    crack([[.205,.07],[.22,.048],[.292,.014]],.1665*s,.006);
    crack([[1.222,1.154],[1.247,1.14],[1.244,1.115],[1.278,1.091]],.2208*s,.005);
  }
  function lump(m,c,x,y,z,w,h,d){
    const g=new T.IcosahedronGeometry(1,0);
    g.rotateY(rnd()*6).rotateX(rnd()*.35).scale(w,h,d);
    emit(m,c,g,[x,y,z]);
  }
  for(const [x,y,z,w] of [[-.18,.183,-.048,.075],[-.11,.18,.023,.044],[.118,.186,-.045,.054],[.82,1.08,.073,.033],[-.359,.18,.112,.026]])
    lump(stone,grey,x,y,z,w,w*.62,w*.76);
  // Soft low clusters sit in the mortar joints, never on a separate ground patch.
  for(const [x,y,z,w] of [[-1.29,1.201,.034,.142],[-1.034,1.069,.051,.15],[.87,1.069,-.072,.21],
    [.26,.173,.101,.14],[-.74,.173,-.082,.21],[1.36,.215,.126,.058],[-1.23,.206,.149,.078],[1.178,.195,.105,.045],[1.36,1.201,-.065,.082]]){
    for(let j=0;j<13;j++){
      const t=(j-6)/7, r=.021+rnd()*.06*(1-t*t);
      lump(moss,tint(0x7d8d42,.65+rnd()*.55),x+w*t,y+.003,z+rnd()*.046-.023,r,r*.41,r*.79);
    }
  }
  // A folded, heart-shaped leaf with a pale central rib.
  function leaf(x,y,z,r,t,f){
    const at=(a,b,h)=>[x+r*(a*Math.cos(t)-b*Math.sin(t)),y+r*(a*Math.sin(t)+b*Math.cos(t)),z+r*h*f];
    const c=[0x567839,0x748e39,0x91a447,0x4a6935][Math.floor(rnd()*4)];
    const mid=at(0,-.42,.27), rim=[[0,0,.05],[-.35,.16,0],[-.61,-.12,.13],[-.46,-.58,.11],[0,-1.05,.27],[.42,-.63,.08],[.62,-.07,.02],[.27,.12,0]];
    for(let j=0;j<8;j++)face(ivy,tint(c,j<4?.83:1.1),mid,at(...rim[j]),at(...rim[(j+1)%8]));
    face(ivy,0xb4b657,at(-.035,-.44,.277),at(0,-1.02,.28),at(.034,-.44,.28),at(0,0,.057));
  }
  for(const [f,pts,r] of [[1,[[-1.43,1.16,.19],[-1.32,1.126,.247],[-1.14,1.075,.238],[-1,.98,.171],[-.83,.968,.17],[-.739,1.072,.131]],.091],
    [1,[[-1.302,1.15,.235],[-1.185,.967,.244],[-1.222,.821,.199],[-1.142,.705,.196],[-1.18,.516,.19]],.112],
    [1,[[1.068,.165,.136],[1.18,.194,.196],[1.34,.235,.182],[1.437,.352,.169]],.073],
    [-1,[[1.41,1.142,-.199],[1.252,1.07,-.236],[1.055,1.032,-.178],[.946,.86,-.161],[.981,.643,-.111]],.091]]){
    const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
    line(ivy,0x62602d,pts,.009,21);
    for(let i=0;i<=9;i++){
      const p=curve.getPointAt(i/9);
      leaf(p.x,p.y,p.z+f*.009,r*(.66+.42*rnd()),(i%2?.85:-.82)+rnd()*.33,f);
    }
  }
  // Warm shelter in the mouldings, colder damp staining near the floor.
  const data=facets.get(stone);
  for(let k=0;k<data.p.length;k+=3){
    const [x,y,z]=data.p.slice(k,k+3);
    const stain=Math.min(1,y*2+.55);
    const tone=.77*stain*(.98+.048*Math.sin(x*8+y*11+z));
    data.rgb[k]*=tone*.92; data.rgb[k+1]*=tone*.96; data.rgb[k+2]*=tone;
  }
  return finish();
}

export const view = [.47,.34,1];
