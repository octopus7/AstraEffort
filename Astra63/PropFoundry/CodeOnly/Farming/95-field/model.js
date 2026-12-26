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
  function rod(m,c,a,b,r,s=r,n=10){
    const d=V(...b).sub(V(...a)), len=d.length();
    emit(m,c,new T.CylinderGeometry(s,r,len,n),V(...a).lerp(V(...b),.5),new T.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function line(m,c,points,r,segments=12,n=6,closed=false){
    const spine = new T.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    emit(m,c,new T.TubeGeometry(spine,segments,r,n,closed));
  }
  // Individually hewn timber, with faceted arrises, planing marks and darker end grain.
  function timber(a,b,w,d,c,detail=2,front=Z,bevel=Math.min(w,d)*.125,m=wood){
    const p=V(...a), axis=V(...b).sub(p), L=axis.length();
    axis.normalize();
    const u=axis.clone().cross(Math.abs(axis.dot(front))>.97?Y:front).normalize(), f=u.clone().cross(axis);
    const at = (x,y,z) => p.clone().addScaledVector(u,x).addScaledVector(axis,y).addScaledVector(f,z);
    const h=w*.5, k=d*.5, e=Math.min(bevel,L*.15);
    const ring = (y,l) => [[h-e,-k+l],[h-l,-k+e],[h-l,k-e],[h-e,k-l],[-h+e,k-l],[-h+l,k-e],[-h+l,-k+e],[-h+e,-k+l]].map(([x,z])=>at(x,y,z));
    const rows = [ring(0,e*.55),ring(e*.65,0),ring(L-e*.65,0),ring(L,e*.55)];
    const value = [.91,.93,1.13,1,1.12,.88,.98,.94];
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      for(let t=0;t<3;t++) face(m,tint(c,value[i]*(t===1?1:1.08)),rows[t][i],rows[t+1][i],rows[t+1][j],rows[t][j]);
    }
    face(m,tint(c,.82),...rows[0]); face(m,tint(c,.9),...rows[3].reverse());
    if(!detail) return;
    for(const sign of [-1,1]){
      const mark=(col,pts)=>face(m,col,...pts.map(([x,y])=>at(x*sign,y,(k+.0007)*sign)));
      const x0=(rnd()-.5)*w*.35, y0=L*(.28+.44*rnd());
      for(let j=0;j<detail;j++){
        const x=w*((j+.65-.3*rnd())/detail-.5)*.76;
        const y=L*(.04+rnd()*.44), l=L*(.18+rnd()*.31);
        const r=w*(.009+.019*rnd());
        const col=tint(c,rnd()<.62?.73:1.18);
        const drift=(rnd()-.5)*w*.062;
        mark(col,[[x,y],[x+r,y+l*.46],[x+drift,y+l],[x-r*.35,y+l*.53]]);
      }
      if(detail>3){
        const r=w*.062, l=Math.min(.055,L*.13);
        for(const [scale,col] of [[1,1.18],[.76,.63],[.4,.43]]){
          const pts=Array.from({length:8},(_,i)=>[x0+scale*r*Math.cos(i*Math.PI/4),y0+scale*l*Math.sin(i*Math.PI/4)]);
          face(m,tint(c,col),...pts.map(([x,y])=>at(x*sign,y,(k+.0016-scale*.0006)*sign)));
        }
      }
    }
  }
  function turn(m,c,x,y,z,profile,n=12){
    emit(m,c,new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),n),[x,y,z]);
  }
  root.name = '농기구 걸이';
  const wood=material('Adzed chestnut and pale ash',.75);
  const iron=material('Burnished blue iron',.42,.57);
  const brass=material('Rivets and ferrules • aged brass',.4,.58);
  const wrap=material('Dyed leather bindings',.8);
  const steel=0x536173, edge=0xb0c3c4, dark=0x343c49, gold=0xdb9b52;
  const red=0xae4831, green=0x2e7872, tan=0xd69a53;
  const stud=(x,y,z,r=.021)=>rod(brass,gold,[x,y,z-.004],[x,y,z+.013],r,r*.82,8);

  // Trestles, pegged rails and a pair of dark iron saddle straps.
  for(const s of [-1,1]){
    const x=.92*s;
    timber([x,.007,-.37],[x,.007,.37],.176,.136,0x814730,0);
    timber([x,-.04,-.05],[x,1.56,-.05],.155,.175,0x88482e,4);
    for(const t of [-1,1]){
      timber([x,.054,t*.292],[x,.45,-.05+t*.065],.094,.09,0xac6539,2,V(1,0,0));
      const p=[x,.007,t*.3], q=[x,.007,t*.36];
      timber(p,q,.18,.147,dark,0,Y,.008,iron);
    }
    timber([x,1.5,-.05],[x,1.586,-.05],.18,.196,0xa05a31,0);
    timber([x,.101,-.05],[x,.177,-.05],.169,.188,dark,0,Z,.008,iron);
    timber([x,.39,.087],[x,.545,.087],.075,.022,steel,0,Z,.005,iron);
    timber([x,1.125,.094],[x,1.484,.094],.086,.028,dark,0,Z,.006,iron);
    for(const y of [.465,1.17,1.411]) stud(x,y,y<.6?.099:.109);
    for(const y of [.475,1.19,1.404]) rod(iron,steel,[x-.084,y,-.05],[x+.084,y,-.05],.022,.022,8);
  }
  timber([-1.012,.47,.036],[1.012,.47,.036],.157,.1,0x9b5330,5);
  timber([-1.04,1.225,.036],[1.04,1.225,.036],.186,.113,0xae6138,5);
  timber([-1.06,1.407,.036],[1.06,1.407,.036],.174,.114,0xc27b40,5);
  timber([-1.076,1.513,.025],[1.076,1.513,.025],.057,.16,0x723d29,2);
  // The skids sit on their iron toes.
  for(const gs of parts.values()) for(const g of gs) g.translate(0,.0665,0);
  for(const fs of facets.values()) for(let j=1;j<fs.p.length;j+=3) fs.p[j]+=.0665;

  const z=.2, fork=-.675, shovel=-.271, rake=.197, sickle=.68;
  for(const x of [fork,shovel,rake,sickle]){
    for(const t of (x===sickle?[0]:[-1,1])){
      const xx=x+t*(x===rake?.092:.061);
      rod(iron,dark,[xx,1.419,.09],[xx,1.419,.123],.035,.029);
      rod(iron,steel,[xx,1.419,.119],[xx,1.435,.286],.0165,.016);
      rod(brass,gold,[xx,1.434,.274],[xx,1.436,.295],.025,.022);
    }
  }
  // Turned tool hafts, dark green grips, and a narrow brass collar.
  for(const [x,y,top,c] of [[fork,.185,1.375,0xbb753e],[shovel,.415,1.374,tan],[rake,.255,1.453,0xdc9e56]]){
    turn(wood,c,x,0,z,[[y,0],[y,.025],[y+.017,.033],[y+.055,.029],[y+.193,.025],[y+.226,.029],[top-.36,.023],[top-.155,.027],[top,.031],[top,0]]);
    if(x!==shovel){
      turn(wrap,green,x,y,z,[[.038,.028],[.043,.032],[.175,.03],[.18,.024]]);
      for(const a of [.035,.167]) rod(brass,gold,[x,y+a,z],[x,y+a+.014,z],.035,.035,12);
      for(let i=0;i<4;i++) rod(wrap,0x3f8880,[x,y+.064+i*.024,z],[x,y+.068+i*.024,z],.033,.033,12);
    }
    const h=x===rake?1.384:1.355;
    turn(iron,steel,x,h,z,[[-.128,.026],[-.123,.034],[-.109,.034],[-.098,.03],[.03,.039],[.067,.049],[.09,.028]]);
    rod(brass,gold,[x,h-.104,z],[x,h-.084,z],.033,.033);
    stud(x,h-.045,z+.031,.011);
  }
  // Forged four-pronged fork. Tines rake back at the ends.
  line(iron,steel,[[-.14,1.535],[-.116,1.474],[0,1.45],[.116,1.474],[.14,1.535]].map(([x,y])=>[fork+x,y,z]),.024,16,8);
  for(let i=0;i<4;i++){
    const dx=(i-1.5)*.092, x=fork+dx, yy=i===0||i===3?1.534:1.453;
    line(iron,steel,[[x,yy-.009,z],[x+dx*.02,1.59,z-.005],[x+dx*.07,1.76,z+.02]],.016,10,8);
    rod(iron,edge,[x+dx*.07,1.753,z+.018],[x+dx*.12,1.893-Math.abs(dx)*.14,z+.049],.0165,.003,8);
  }
  // Rolled spade with a shallow dished blade and polished cutting land.
  const span=(x,y,zz)=>[shovel+x,y,z+zz];
  const sections=[[1.416,.153,.005],[1.474,.165,.001],[1.652,.15,-.018],[1.706,.13,-.014],[1.776,.045,.004],[1.79,.009,.01]];
  const bank=sections.map(([y,w,h])=>[-1,-.77,0,.77,1].map(f=>span(f*w,y,h+f*f*.035)));
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const a=bank[j][i],b=bank[j][i+1],p=bank[j+1][i+1],q=bank[j+1][i];
    face(iron,j===4?edge:[0x8594a1,0x607588,0x72879a,0x91a4ad][i],a,b,p,q);
    const back=([x,y,z])=>[x,y,z-.012];
    face(iron,steel,...[q,p,b,a].map(back));
    if(i===0) face(iron,edge,a,q,back(q),back(a));
    if(i===3) face(iron,edge,b,back(b),back(p),p);
    if(j===0) face(iron,dark,a,back(a),back(b),b);
    if(j===4) face(iron,edge,q,p,back(p),back(q));
  }
  for(const s of [-1,1]){
    rod(iron,steel,span(.025*s,1.431,.008),span(.149*s,1.431,.041),.022,.022);
    line(iron,steel,[span(.019*s,.437,0),span(.076*s,.337,0),span(.079*s,.255,0)],.021,10);
  }
  rod(iron,steel,span(0,1.4,.016),span(0,1.647,-.009),.039,.003);
  rod(wood,0xb36c38,span(-.096,.256,0),span(.096,.256,0),.029,.029);
  rod(wrap,red,span(-.059,.256,0),span(.059,.256,0),.03,.03);
  rod(brass,gold,span(0,.412,0),span(0,.459,0),.036,.033);

  // Hardwood hay rake with ten individually sharpened teeth.
  timber([rake-.238,1.48,z],[rake+.238,1.48,z],.082,.076,0xbc6a35,3);
  for(let i=0;i<10;i++){
    const x=rake+(i-4.5)*.047;
    rod(wood,i%3?tan:0xc48648,[x,1.508,z],[x,1.677+rnd()*.012,z+.053],.015,.008,8);
  }
  timber([rake,1.433,z],[rake,1.525,z],.08,.083,green,0,Z,.005,wrap);
  stud(rake,1.479,z+.042,.016);

  // A hooked sickle hangs by its back. A contrasting steel strip follows the grind.
  const rim=[];
  for(let i=0;i<=24;i++){
    const t=i/24, a=-1.73+5.31*t, width=.088*Math.pow(1-t,.62);
    const p=(r,off)=>[sickle+.02+r*Math.cos(a),1.251+1.045*r*Math.sin(a),z+off];
    const r=.225+.029*Math.sin(t*3.3);
    rim.push([p(r,.005),p(r-width*.77,.01),p(r-width,0),p(r-width*.77,-.01),p(r,-.005)]);
  }
  for(let j=0;j<24;j++) for(let i=0;i<5;i++){
    const k=(i+1)%5;
    face(iron,[steel,edge,edge,steel,dark][i],rim[j][i],rim[j+1][i],rim[j+1][k],rim[j][k]);
  }
  const sx=sickle-.023;
  turn(wood,0x95522a,sx,.609,z,[[0,0],[0,.031],[.024,.047],[.063,.044],[.105,.034],[.314,.037],[.351,.043],[.365,0]]);
  turn(wrap,red,sx,.609,z,[[.064,.042],[.075,.045],[.285,.041],[.29,.036]]);
  for(let i=0;i<6;i++) rod(wrap,0xca633b,[sx,.691+i*.032,z],[sx,.697+i*.032,z],.046-.00045*i,.046-.00045*i,12);
  turn(iron,steel,sx,.924,z,[[0,.044],[.026,.045],[.048,.027],[.128,.027],[.166,.018],[.173,0]]);
  for(const a of [.645,.914]) rod(brass,gold,[sx,a,z],[sx,a+.022,z],.049,.048,12);
  return finish();
}

export const view = [.39,.29,1];
