import * as THREE from 'three';

// 기동식 방패벽. Push from the rear (-Z). Leave 2.52 m between axle centers
// when lining up several mantlets. The slits are open through the boards.
export const view=[.725,.355,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='기동식 방패벽';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),X=V(1),Y=V(0,1),Z=V(0,0,1);
  const {sin,cos,PI}=Math;
  const C=(c,s=1)=>new THREE.Color(c).multiplyScalar(s);
  let seed=47906;
  const rand=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=pool=>pool[Math.floor(rand()*pool.length)];
  function mat(name,roughness,metalness=0) {
    return {m:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide}),
      p:[],c:[],u:[],i:[]};
  }
  const pine=mat('Honey pine | hand-split planking',.81);
  const frame=mat('Oiled elm | carriage, spokes and braces',.8);
  const paint=mat('Weathered vermilion and chalk paint',.9);
  const iron=mat('Hammered blue-black steel | bright worn edges',.49,.61);
  const bronze=mat('Patinated brass | axle pins and roves',.48,.69);
  const hide=mat('Leather-bound pushbar',.76);
  const g1='#39434e',g2='#516375',g3='#7b8b94',g4='#a0aeb2',rim='#667886';
  const b1='#895332',b2='#c5873c',b3='#eeb965';
  function grid(m,nu,nv,point){
    const first=m.p.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const [p,c]=point(i/nu,j/nv,i,j),k=first+j*(nu+1)+i;
      m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);m.u.push(i/nu,j/nv);
      if(i<nu&&j<nv)m.i.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1);
    }
  }
  function face(m,a,b,c,col,bc=col,cc=col){
    const k=m.p.length/3;
    for(const p of [a,b,c])m.p.push(p.x,p.y,p.z);
    for(const t of [col,bc,cc])m.c.push(t.r,t.g,t.b);
    m.u.push(0,0,1,0,0,1);m.i.push(k,k+1,k+2);
  }
  function quad(m,a,b,c,d,col,bc=col,cc=col,dc=col){
    face(m,a,b,d,col,bc,dc);face(m,b,c,d,bc,cc,dc);
  }
  // Chamfered rectangular section, defined between the two cut ends.
  function beam(m,a,b,w,d,f,col,forward=Z,weather=0){
    const axis=b.clone().sub(a).normalize(), l=a.distanceTo(b);
    const ex=axis.clone().cross(forward).normalize(),ez=ex.clone().cross(axis).normalize();
    const hw=w/2,hd=d/2;
    f=Math.min(f,l*.26,hw*.68,hd*.68);
    const point=(x,y,z)=>a.clone().addScaledVector(ex,x).addScaledVector(axis,y).addScaledVector(ez,z);
    const shape=[[-hw,-hd+f],[-hw+f,-hd],[hw-f,-hd],[hw,-hd+f],[hw,hd-f],[hw-f,hd],[-hw+f,hd],[-hw,hd-f]];
    const verts=shape.map(([x,z])=>[0,f,l-f,l].map((t,i)=>point(x*(i%3?1:1-f/hw),t,z*(i%3?1:1-f/hd))));
    for(let i=0;i<8;i++){
      const p=verts[i],q=verts[(i+1)%8];
      for(let j=0;j<3;j++){
        const bright=(i%2?.94:1.3)*(j===1?.98:1.26);
        const hue=C(col,bright);
        quad(m,p[j],p[j+1],q[j+1],q[j],C(hue,.93),hue,hue,C(hue,.93));
      }
      for(const j of [0,3])face(m,point(0,j?l:0,0),p[j],q[j],C(col,1.01));
    }
    for(let i=0;i<weather;i++){
      const x=rand(-hw+f,hw-f),mid=rand(.21,.79)*l,k=rand(.045,.189)*l;
      const tone=C(col,rand()>.48?.62:1.54);
      const z=rand(-hd+f,hd-f);
      for(const s of [-1,1]){
        const a=(hd+.0008)*s,b=(hw+.0008)*s;
        face(m,point(x,mid-k,a),point(x+.006,mid,a),point(x+.002,mid+k,a),tone);
        if(weather>2)face(m,point(b,mid-k,z),point(b,mid,z+.005),point(b,mid+k,z),tone);
      }
    }
    return point;
  }
  // A profile can turn back through itself to describe a tyre with an open hub.
  function turn(m,o,n,profile,segments,cap=true) {
    const axis=n.clone().normalize();
    const e=axis.clone().cross(Math.abs(axis.y)>.98?X:Y).normalize();
    const f=axis.clone().cross(e).normalize();
    const p=(u,j)=>{
      const [z,r]=profile[j];
      return o.clone().addScaledVector(axis,z).addScaledVector(e,r*cos(u*2*PI)).addScaledVector(f,r*sin(u*2*PI));
    };
    grid(m,segments,profile.length-1,(u,v,i,j)=>[p(u,j),C(profile[j][2],1+.046*sin(8*PI*u))]);
    if(cap)for(const j of [0,profile.length-1]){
      const center=o.clone().addScaledVector(axis,profile[j][0]);
      for(let i=0;i<segments;i++)face(m,center,p(i/segments,j),p((i+1)/segments,j),C(profile[j][2]));
    }
  }
  function pin(o,n,r=.019,brass=false){
    const [low,mid,high]=brass?[b1,b2,b3]:[g1,g3,g4];
    turn(brass?bronze:iron,o,n,[[-.006,r,low],[.002,r,mid],[r*.46,r*.74,high],[r*.61,r*.42,mid]],7);
  }
  const wheelR=.288;
  // Two low wheelsets straddle the inclined screen. Felloes are left
  // visible inside each iron tyre, with splayed elm spokes on a steel nave.
  for(const z of [-.461,.461]) {
    turn(iron,V(0,wheelR,z),X,[[-1.158,.066,g1],[1.158,.066,g2]],12);
    for(const sign of [-1,1]){
      const axis=V(sign),o=V(1.111*sign,wheelR,z);
      turn(iron,o,axis,[[-.072,.264,g1],[-.072,.28,g3],[-.064,wheelR,g2],[.062,wheelR,g2],
        [.072,.28,g4],[.072,.264,g1],[-.072,.264,g1]],24,false);
      turn(frame,o,axis,[[-.061,.264,'#733918'],[-.066,.255,'#ad672e'],[-.066,.211,'#b67640'],
        [-.056,.201,'#88421d'],[.056,.201,'#703920'],[.066,.211,'#cf904a'],
        [.066,.257,'#985327'],[.057,.268,'#8c4c23'],[-.061,.264,'#733918']],24,false);
      const point=(r,a,b=0)=>o.clone().add(V(b*sign,r*cos(a),r*sin(a)));
      for(let i=0;i<6;i++) {
        const a=i*PI/3+.2+.78*z;
        beam(frame,point(.034,a),point(.216,a+.056),.049,.064,.008,'#965326',axis);
        pin(point(.236,a+.055,.067),axis,.012);
        for(const side of [1,-1]){
          const p=a+.535;
          face(frame,point(.21,p,.0666*side),point(.26,p+.023,.0666*side),point(.256,p-.015,.0666*side),C('#63341c'));
        }
      }
      turn(frame,o,axis,[[-.101,.061,'#603520'],[-.088,.089,'#a26232'],
        [.08,.092,'#a96639'],[.106,.068,'#70371c']],12);
      turn(iron,o,axis,[[.056,.091,g1],[.064,.097,g3],[.088,.095,g2],[.109,.075,g4],[.114,.064,g1]],12);
      turn(bronze,o,axis,[[.108,.048,b1],[.118,.05,b2],[.13,.036,b3]],8);
      pin(point(0,0,.129),axis,.022);
    }
  }
  for(const sign of [-1,1]){
    const x=.81*sign;
    beam(frame,V(x,.352,-.674),V(x,.352,.639),.146,.141,.015,'#7e401f',X,10);
    for(const z of [-.461,.461]){
      beam(iron,V(x,.366,z-.077),V(x,.366,z+.077),.182,.157,.012,g2,X,2);
      pin(V(x+.08*sign,.383,z),V(sign),.023,true);
    }
    beam(frame,V(x,.378,-.515),V(x,1.542,.139),.111,.106,.014,'#a15e2e',X,16);
    for(const t of [.042,.871]){
      const p=v=>V(x,.378+v*1.164,-.515+v*.654);
      beam(iron,p(t),p(t+.081),.125,.126,.009,g2,X);
      pin(p(t+.041).add(V(sign*.066)),V(sign),.022);
    }
  }
  // Sight plane leans toward the infantry. Build metalwork, plank,
  // abrasions and paint in this coordinate system to keep the slits clear.
  const incline=-.163;
  const screen=(x,y,z)=>V(x,y,z).applyAxisAngle(X,incline).add(V(0,.193,.459));
  const N=Z.clone().applyAxisAngle(X,incline),back=N.clone().negate();
  const top=x=>1.862-Math.max(0,Math.abs(x)-.5)*.322;
  const width=.17;
  const boards=['#99522b','#af6d3b','#874525','#ac703e','#a76331','#8f4925','#995b30'];
  const reds=['#98352b','#a73928','#962e22','#a43724','#af3e28'];
  const chalk=['#dcb879','#e6c98b','#d6b47a'];
  for(let i=-6;i<6;i++){
    const x=(i+.5)*width,left=x-width/2+.008,right=x+width/2-.008;
    const h=top(x),base=pick(boards),red=pick(reds),white=pick(chalk);
    const open=Math.abs(x)>.17&&Math.abs(x)<.68;
    const intervals=open?[[0,1.235],[1.375,h]]:[[0,h]];
    for(const [a,b] of intervals){
      const bottom=a===0?a+rand(-.01,.019):a;
      beam(pine,screen(x,bottom,0),screen(x,b,0),width-.006,.096,.011,base,N,5);
      const length=b-a;
      for(let j=0;j<14;j++){
        const px=rand(left+.006,right-.006),mid=rand(.195,.805)*length+a;
        const len=rand(.029,.181)*length,split=rand(.003,.013);
        const p=(u,v)=>screen(u,v,.0492);
        const c=C(base,pick([.41,.58,.69,1.22,1.45,1.51]));
        quad(pine,p(px-split*.5,mid-len),p(px+split*.56,mid-len*.14),p(px-split*.19,mid+len),
          p(px-split,mid+len*.21),c,c,C(c,.81),c);
      }
      if(a===0) {
        const q=rand(left+.023,right-.023),l=rand(.083,.29);
        const p=(u,v)=>screen(u,v,.0497);
        face(pine,p(q-.014,.023),p(q+.009,.024),p(q+.003,l*.68),C('#4e2517'));
        face(pine,p(q,.088),p(q+.006,l*.63),p(q+.017,l),C('#603318'));
      }
    }
    // A battered, two-colour recognition mark painted across the lower boards.
    const rise=x=>.485*Math.abs(x);
    for(const [y0,y1,c] of [[.262,.361,red],[.361,.476,white],[.476,.711,red]]){
      const p=(a,b)=>screen(a,b+rise(a),.0502);
      quad(paint,p(left,y0),p(right,y0),p(right,y1),p(left,y1),
        C(c,.78),C(c,.91),C(c,1.11),C(c,1.04));
      for(let j=0;j<5;j++){
        const a=rand(left+.004,right-.011),b=rand(y0+.014,y1-.018);
        const w=rand(.001,.008),l=rand(.013,.074);
        const scratch=rand()<.56?base:pick(['#5b2e20','#c08242']);
        face(paint,screen(a,b+rise(a)-l,.0509),screen(a+w,b+rise(a),.0509),screen(a-.001,b+rise(a)+l,.0509),C(scratch));
      }
    }
    if(i%3!==0){
      const cx=rand(left+.033,right-.033),cy=rand()<.5?rand(.918,1.127):rand(1.537,1.607);
      const col=C('#733819'), scale=rand(.61,1.13);
      const p=(x,y,z=0)=>screen(cx+x*scale,cy+y*scale,.0511+z);
      const knot=[[.002,-.033],[.013,-.019],[.012,.014],[.004,.036],[-.011,.029],[-.016,-.006],[-.012,-.021]];
      for(let k=0;k<knot.length;k++){
        const [x,y]=knot[k],[a,b]=knot[(k+1)%knot.length];
        face(pine,p(x,y),p(a,b),p(.003,.001),C(col,.85),C(col,1.27),C(col,.64));
        quad(pine,p(x*1.36,y*1.43),p(a*1.36,b*1.43),p(a*1.58,b*1.66),p(x*1.58,y*1.66),C(base,.62));
      }
      face(pine,p(-.019,-.016),p(-.021,.026),p(.001,.111),C('#d89958'));
      face(pine,p(.022,-.014),p(.026,.009),p(.002,-.091),C('#67351c'));
    }
  }
  const panelBeam=(m,x1,y1,x2,y2,z,w,d,col,weather=0)=>
    beam(m,screen(x1,y1,z),screen(x2,y2,z),w,d,.008,col,N,weather);
  // Battens and handle stanchions behind the screen.
  for(const y of [.222,.875,1.468]) {
    panelBeam(frame,-1.018,y,1.018,y,-.093,.113,.092,'#79431e',13);
    for(const x of [-.94,-.52,-.094,.094,.52,.94])pin(screen(x,y,-.14),back,.021);
  }
  for(const s of [-1,1]) {
    panelBeam(frame,.81*s,.184,.81*s,1.55,-.182,.102,.096,'#98532e',12);
    beam(frame,V(s*.809,1.107,.07),V(s*.809,1.115,-.538),.089,.1,.012,'#864420',X,7);
    pin(V(s*.863,1.11,-.475),V(s),.019,true);
  }
  turn(frame,V(0,1.113,-.511),X,[[-.896,.038,'#a86233'],[-.885,.044,'#bd7d43'],
    [.885,.044,'#a36634'],[.896,.038,'#855026']],12);
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const x=sign*(.382+i*.04);
      turn(hide,V(x,1.113,-.511),X,[[-.022,.046,'#3e2520'],[-.014,.05,'#75432e'],
          [.015,.05,'#613525'],[.021,.046,'#371e19']],9,false);
    }
  }
  // Forged straps folded around outside arrises, plus bright lips on the slits.
  panelBeam(iron,-1.043,.1,1.043,.1,.067,.12,.041,g2,12);
  panelBeam(iron,-1.049,.024,1.049,.024,0,.053,.151,g1);
  for(let i=-5;i<=5;i++)pin(screen(i*.17,.101,.09),N,.019);
  for(const s of [-1,1]){
    const edge=1.011*s;
    // Capped beam ends project through the lower skirt.
    beam(iron,V(.81*s,.352,.533),V(.81*s,.352,.654),.155,.15,.011,g2,X,3);
    pin(V(.81*s,.352,.654),Z,.032,true);
    panelBeam(iron,edge,.019,edge,1.734,.005,.062,.135,g2,9);
    panelBeam(iron,.883*s,.043,.883*s,1.724,.063,.091,.034,g2,13);
    for(const y of [.203,.448,.82,1.12,1.482,1.652]){
      pin(screen(.883*s,y,.081),N,.023);
    }
    for(const y of [1.216,1.394]){
      panelBeam(iron,s*.132,y,s*.717,y,.06,.051,.034,g2,6);
      for(const x of [.166,.424,.679])pin(screen(x*s,y,.078),N,.013);
    }
    for(const x of [.15,.7])panelBeam(iron,s*x,1.234,s*x,1.382,.059,.045,.032,g1);
    panelBeam(iron,s*.133,1.414,s*.717,1.414,.089,.027,.097,rim,2);
    panelBeam(iron,s*.496,1.844,s*1.046,1.666,.009,.107,.145,g2,5);
    panelBeam(iron,s*.496,1.883,s*1.048,1.705,.013,.041,.15,g3);
    for(const x of [.571,.777,.968])pin(screen(s*x,top(x)-.024,.084),N,.018);
    for(const high of [false,true]){
      const y=high?1.534:.116,dy=high?.16:.222;
      panelBeam(iron,s*.712,y,s*.817,y+dy*.298,.063,.067,.038,rim);
      panelBeam(iron,s*.931,y+dy*.7,s*.999,y+dy*.932,.064,.082,.033,g2);
      panelBeam(iron,s*.733,y,s*1.011,y+dy,.091,.071,.026,g1,2);
      pin(screen(s*.968,y+dy*.84,.106),N,.021,true);
      pin(screen(s*.762,y+dy*.094,.106),N,.021);
    }
    // Staggered scars left by impacts on the shoulder straps.
    for(let k=0;k<6;k++){
      const a=.884*s,h=rand(.29,1.58);
      face(iron,screen(a-.041,h+.023,.081),screen(a+.04,h-.02,.081),screen(a+.029,h-.021,.081),C(g4));
    }
  }
  panelBeam(iron,-.534,1.843,.534,1.843,.009,.111,.145,g2,11);
  panelBeam(iron,-.527,1.887,.527,1.887,.013,.04,.15,g3);
  for(let i=-2;i<=2;i++)pin(screen(i*.205,1.842,.083),N,.018);
  // Central riveted boss protects the middle seam and ties into the cross rail.
  const center=screen(0,.798,.049);
  turn(iron,center,N,[[0,.263,g1],[.015,.273,g3],[.03,.268,g2],[.035,.208,g2],
      [.045,.196,g4],[.065,.185,g1],[.093,.181,g2],[.138,.159,g2],[.177,.119,g3],
      [.195,.072,g3],[.199,.034,g2]],20);
  turn(bronze,center,N,[[.027,.21,b1],[.04,.211,b2],[.046,.204,b3],[.043,.192,b2]],20,false);
  for(let i=0;i<10;i++){
    const a=i*.2*PI;
    pin(screen(.237*cos(a),.798+.237*sin(a),.083),N,.018,true);
  }
  for(const s of [pine,frame,paint,iron,bronze,hide]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(s.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(s.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(s.u,2));
    g.setIndex(s.i);g.computeVertexNormals();
    group.add(new THREE.Mesh(g,s.m));
  }
  return group;
}
