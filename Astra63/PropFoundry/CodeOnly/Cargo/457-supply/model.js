import * as THREE from 'three';

// 두 바퀴 짐수레 · parked handcart with a folding prop under the front.
// The wheel treads and both iron feet meet y=0. The handles point along +Z.
// The clear load floor is about 1.09 x 1.45 m and sits 0.665 m above ground.
export const view=[.986,.61,1.14];
const vec=(...a)=>new THREE.Vector3(...a);
const C=c=>new THREE.Color(c);
const scale=(c,k)=>C(c).multiplyScalar(k);
const mix=(a,b,k)=>C(a).lerp(C(b),k);
const X=vec(1,0,0),Y=vec(0,1,0),Z=vec(0,0,1);
const {sin,cos,PI}=Math, tau=PI*2;

function materialBatch(){
  const p=[],colors=[],uv=[],tri=[];
  function face(ps,cs){
    const at=p.length/3;
    const A=ps[1].clone().sub(ps[0]).normalize();
    const B=ps[ps.length-1].clone().sub(ps[0]);
    B.addScaledVector(A,-B.dot(A)).normalize();
    ps.forEach((pt,i)=>{
      const c=Array.isArray(cs)?C(cs[i]):C(cs);
      p.push(pt.x,pt.y,pt.z);colors.push(c.r,c.g,c.b);
      const d=pt.clone().sub(ps[0]);
      uv.push(d.dot(A),d.dot(B));
      if(i>1)tri.push(at,at+i-1,at+i);
    });
  }
  function build(group,name,metalness,roughness){
    const g=new THREE.BufferGeometry();
    for(const [key,q,n] of [['position',p,3],['color',colors,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(q,n));
    g.setIndex(tri);g.computeVertexNormals();
    g.translate(0,0,-.59);
    const m=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true});
    const mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh);
  }
  return {face,build};
}

export function createProp(){
  const cart=new THREE.Group();cart.name='두 바퀴 짐수레';
  const oak=materialBatch(),iron=materialBatch(),brass=materialBatch(),hide=materialBatch();
  const dark='#764125', honey='#bc7234', endwood='#ce9151', redwood='#98502a';
  const steel='#434b55', lip='#86949b', black='#2b3037', patina='#754627', bronze='#be8341';
  const teal='#256769';
  let seed=457;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const signs=[-1,1];

  function basis(W,U){
    const w=W.clone().normalize();
    const u=(U|| (Math.abs(w.x)>.84?Y:X)).clone();
    u.addScaledVector(w,-u.dot(w)).normalize();
    return [w,u,w.clone().cross(u)];
  }
  function stitch(mat,loops,paint,edge=1,closed=true){
    const n=loops[0].length;
    for(let j=1;j<loops.length;j++){
      const a=loops[j-1],b=loops[j];
      for(let k=0;k<n;k++){
        const i=(k+1)%n,f=k%2?edge:1;
        const c=scale(paint[j-1],f),d=scale(paint[j],f);
        mat.face([a[k],a[i],b[i],b[k]],[c,c,d,d]);
      }
    }
    if(closed){
      mat.face(loops[0].slice().reverse(),paint[0]);
      mat.face(loops.at(-1),paint.at(-1));
    }
  }
  function boxSection(p,u,v,a,b,r){
    return [[a,r-b],[a,b-r],[a-r,b],[r-a,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b]]
      .map(([x,y])=>p.clone().addScaledVector(u,x).addScaledVector(v,y));
  }
  function turned(mat,P,W,rows,n=10,closed=true,angle=0){
    const [w,u,v]=basis(W);
    const loops=rows.map(([d,r])=>Array.from({length:n},(_,i)=>{
      const a=angle+tau*i/n;
      return P.clone().addScaledVector(w,d).addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a));
    }));
    stitch(mat,loops,rows.map(r=>r[2]),1,closed);
  }
  function pin(P,W,r=.019,washer=false){
    const w=W.clone().normalize();
    if(washer)turned(iron,P,w,[[-.002,1.48*r,black],[.004,1.48*r,steel],[.008,1.3*r,lip]],8,false);
    const d=washer?.007:0;
    turned(brass,P,w,[[d-.002,r,patina],[d+.006,r,bronze],[d+.012,r*.66,'#ecc17a']],7);
  }

  // Broad tapered grain marks are shaped to each plank. Long paired lines
  // sweep around an occasional knot.
  function grain(P,w,u,v,L,A,B,c,tealPaint,amount){
    for(const s of signs){
      const knot=amount>2&&rand()<.66;
      const U=(rand()-.5)*A*.59, T=(rand()-.5)*L*.51;
      const point=(l,t)=>P.clone().addScaledVector(w,l).addScaledVector(u,t).addScaledVector(v,s*(B+.0008));
      const shadow=mix(c,'#512913',.58),light=mix(c,tealPaint?'#ebb267':'#ffd483',.42);
      const radius=A*(.17+rand()*.1);
      for(let j=0;j<amount;j++){
        const len=(.109+.254*rand())*L;
        const h=tealPaint&&j<2?A*(j===0?.7:-.72):A*(rand()-.5)*1.48;
        const x=(rand()-.5)*(L-2.1*len);
        const weight=A*(.022+rand()*.059);
        let prev;
        for(let i=0;i<=4;i++){
          const l=x+len*(i/2-1);
          let t=h+sin(i*.76+j)*A*.031;
          if(knot)t+=Math.sign(h-U)*Math.exp(-(((l-T)/(4*radius))**2))*radius*.37;
          const q=weight*(i===0||i===4?.048:.8+.14*rand());
          const a=point(l,t-q),b=point(l,t+q);
          const ink=j%3===0||tealPaint&&j===1?light:shadow;
          const col=mix(c,ink,i===0||i===4?.34:.94);
          if(prev){
            const pts=[prev.a,a,b,prev.b],cs=[prev.col,col,col,prev.col];
            if(s<0){pts.reverse();cs.reverse();}
            oak.face(pts,cs);
          }
          prev={a,b,col};
        }
      }
      if(knot){
        let prev;
        for(const [r,shade] of [[1.16,light],[.98,shadow],[.69,mix(c,light,.38)],[.39,shadow]]){
          const row=[];
          for(let i=0;i<9;i++){
            const a=s*tau*i/9;
            row.push(point(T+cos(a)*radius*r*2.56,U+sin(a)*radius*r));
          }
          if(prev)for(let i=0;i<9;i++){
            const j=(i+1)%9;
            oak.face([prev[i],prev[j],row[j],row[i]],shade);
          }
          prev=row;
        }
        oak.face(prev,shadow);
      }
    }
  }
  function beam(mat,p,q,U,A,B,c,bevel=.009,detail=0){
    const delta=q.clone().sub(p),L=delta.length();
    const [w,u,v]=basis(delta,U);
    const r=Math.min(bevel,A*.45,B*.45,L*.2);
    const plan=detail?[[0,.8,.85],[r,0,1.17],[L*.23,0,.89],[L*.68,0,1.04],[L-r,0,.98],[L,.8,1.12]]:
      [[0,.73,.81],[r,0,1.08],[L-r,0,.93],[L,.73,1.16]];
    const loops=plan.map(([t,k])=>boxSection(p.clone().addScaledVector(w,t),u,v,A-k*r,B-k*r,r*.98));
    const shades=plan.map(([t,k,f])=>scale(c,f));
    if(mat===oak&&detail>2&&A>.05){
      // Slightly darker at the bottom of the inside face and at the tenons.
      const inner=v.dot(p)<0?1:-1;
      const n=loops[0].length;
      for(let j=1;j<loops.length;j++){
        for(let k=0;k<n;k++){
          const h=(k+1)%n;
          const inside=k===(inner===1?2:6);
          const f=k%2?1.27:(inside?.92:1);
          const low=inside&&inner>0?.68:1,high=inside&&inner<0?.68:1;
          const shadow=i=>i===1||i===loops.length-2?.76:1;
          const a=scale(shades[j-1],f*shadow(j-1)),b=scale(shades[j],f*shadow(j));
          mat.face([loops[j-1][k],loops[j-1][h],loops[j][h],loops[j][k]],
            [scale(a,high),scale(a,low),scale(b,low),scale(b,high)]);
        }
      }
      mat.face(loops[0].slice().reverse(),shades[0]);
      mat.face(loops.at(-1),shades.at(-1));
    }else stitch(mat,loops,shades,mat===oak?1.27:1.37);
    if(detail)grain(p.clone().lerp(q,.5),w,u,v,L-2*r,A-r,B,c,c===teal,detail);
  }

  // Lower bed, axle housing and six removable deck boards.
  const wheelZ=-.089, hubY=.55, track=.86;
  turned(iron,vec(0,hubY,wheelZ),X,[[-1.01,.052,black],[-.753,.061,steel],[.753,.061,steel],[1.01,.052,black]],12);
  for(const z of [-.666,wheelZ,.642]){
    beam(oak,vec(-.638,.546,z),vec(.638,.546,z),Y,.055,.061,dark,.012);
    for(const s of signs)pin(vec(s*.638,.546,z),vec(s,0,0),.021,true);
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.193;
    beam(oak,vec(x,.633,-.791),vec(x,.633,.791),X,.094,.032,scale(honey,.77+rand()*.3),.007,4);
    for(const s of signs)pin(vec(x,.665,.67*s),Y,.011);
  }

  // Three courses flare slightly at the gunwale. Both inside and outside
  // faces are finished so an empty cart also works as a close-up prop.
  const sideX=y=>.573+(y-.65)*.192;
  const endZ=y=>.768+(y-.65)*.136;
  for(const s of signs){
    const sideUp=vec(s*.192,1,0),endUp=vec(0,1,s*.136);
    for(let j=0;j<3;j++){
      const y=.742+j*.159,x=sideX(y),z=endZ(y);
      const c=scale(j===0?'#ae6030':j===1?'#c58242':'#b46b34',.96+rand()*.085);
      beam(oak,vec(x*s,y,-z-.029),vec(x*s,y,z+.029),sideUp,.077,.03,c,.009,6);
      beam(oak,vec(-x+.028,y,z*s),vec(x-.028,y,z*s),endUp,.076,.03,c,.009,5);
    }
    const y=1.172,x=sideX(y),z=endZ(y);
    beam(oak,vec(s*x,y,-z-.047),vec(s*x,y,z+.047),sideUp,.035,.046,teal,.009,5);
    beam(oak,vec(-x+.043,y,z*s),vec(x-.043,y,z*s),endUp,.036,.046,teal,.009,4);
    // Rub-through on the gunwale from dragging crates across the edge.
    for(const [u,w,P] of [[sideUp.normalize(),Z,vec(s*x,y,0)],[endUp.normalize(),X,vec(0,y,s*z)]]){
      const v=w.clone().cross(u);
      for(const [t,len,edge] of [[-.401,.072,1],[-.334,.017,1],[.062,.04,-1],[.248,.092,1],[.332,.019,1]]){
        const d=w===Z?.0358:.0368;
        const pt=(a,b)=>P.clone().addScaledVector(u,d).addScaledVector(v,b*edge).addScaledVector(w,t*s+a*len);
        const paint=[teal,'#9e7a49','#c6945a','#bb9157',teal];
        const ps=[pt(-1,.036),pt(-.412,.03),pt(-.115,.032),pt(.44,.029),pt(1,.036)];
        if(edge>0){ps.reverse();paint.reverse();}
        oak.face(ps,paint);
      }
    }
    for(const t of signs){
      const post=y=>vec((sideX(y)+.067)*s,y,t*(endZ(y)-.063));
      beam(oak,post(.561),post(1.267),Z,.058,.043,redwood,.01,2);
      for(const y of [.653,1.167]){
        beam(iron,post(y-.046),post(y+.046),Z,.064,.05,steel,.006);
        pin(post(y).add(vec(s*.051,0,0)),vec(s,-.192,0),.018);
        pin(post(y).add(vec(0,0,t*.065)),vec(0,-.136,t),.017);
      }
      for(const y of [.744,.911,1.061])
        pin(post(y).add(vec(s*.043,0,0)),vec(s,-.192,0),.013);
      // Front and rear gate straps turn over the top edge and hang on a
      // forged pin at the bottom. A bow handle sits between them.
      const strap=y=>vec(t*.446,y,s*(endZ(y)+.042));
      beam(iron,strap(.593),strap(1.201),X,.035,.015,steel,.005);
      for(const y of [.743,1.061,1.172])
        pin(strap(y).add(vec(0,0,s*.016)),vec(0,-.136,s),.016);
      const knee=strap(.64);
      turned(iron,knee,X,[[-.071,.03,black],[-.063,.034,lip],[.063,.034,steel],[.071,.03,black]],10);
      for(const d of signs)pin(knee.clone().add(vec(.071*d,0,0)),vec(d,0,0),.015);
      beam(iron,vec(t*.446,1.208,s*.887),vec(t*.446,1.208,s*.79),X,.035,.009,steel,.003);
    }
    const brace=y=>vec(s*(sideX(y)+.041),y,-.065);
    beam(iron,brace(.631),brace(1.201),Z,.031,.014,steel,.005);
    for(const y of [.742,.9,1.061,1.17])pin(brace(y).add(vec(s*.014,0,0)),vec(s,-.192,0),.015);
    for(const t of signs){
      const p=vec(t*.152,1.036,s*(endZ(1.036)+.031));
      beam(iron,p,p.clone().add(vec(0,-.024,s*.102)),Y,.021,.022,steel,.005);
      turned(iron,p,vec(0,0,s),[[-.012,.044,black],[.007,.044,steel],[.015,.036,lip]],10);
    }
    turned(iron,vec(0,1.012,s*(endZ(1.036)+.13)),X,[[-.166,.021,black],[-.137,.025,steel],[.137,.025,steel],[.166,.021,black]],9);
  }

  // Wheel profile revolved about X. Each wooden felloe has its own end
  // faces. A blue-black tyre grips the oak under the outer shoulders.
  function wheel(s){
    const O=vec(s*track,hubY,wheelZ);
    const radial=a=>vec(0,cos(a),sin(a));
    const at=(a,r,x=0)=>O.clone().addScaledVector(radial(a),r).addScaledVector(X,x);
    function rim(mat,profile,start,finish,steps,cap){
      let prev;
      for(let k=0;k<=steps;k++){
        const a=start+(finish-start)*k/steps;
        const pts=profile.map(([r,x])=>at(a,r,x));
        if(prev){
          for(let i=0;i<pts.length;i++){
            const j=(i+1)%pts.length;
            mat.face([prev[i],pts[i],pts[j],prev[j]],profile[i][2]);
          }
        }
        if(cap&&k===0)mat.face(pts,profile[2][2]);
        if(cap&&k===steps)mat.face(pts.slice().reverse(),profile[2][2]);
        prev=pts;
      }
    }
    rim(iron,[[.55,-.056,'#475261'],[.55,.056,'#808893'],[.539,.068,'#56616b'],[.513,.068,'#343942'],
      [.51,.064,black],[.51,-.064,'#343942'],[.513,-.068,'#56616b'],[.539,-.068,'#86929e']],0,tau,40,false);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const c=scale('#bc743c',.86+.26*rand());
      const e=tau/20;
      rim(oak,[[.516,-.05,dark],[.516,.05,endwood],[.502,.06,c],[.441,.06,scale(c,1.3)],
        [.432,.051,dark],[.432,-.051,scale(c,1.26)],[.441,-.06,c],[.502,-.06,endwood]],
        a-e+.003,a+e-.003,4,true);
      const u=radial(a+PI/2);
      const rows=[[.09,.042,.038,dark],[.141,.043,.039,'#aa582a'],[.19,.033,.032,'#cb8340'],
        [.313,.025,.026,'#b97034'],[.417,.031,.031,'#9b5226'],[.457,.029,.031,dark]];
      const loops=rows.map(([r,h,b])=>boxSection(at(a,r),u,X,h,b,.009));
      stitch(oak,loops,rows.map(r=>r[3]),1.31);
      // The plates cover the joint rather than the broad center of a segment.
      const p=at(a+e,.473,s*.061);
      beam(iron,p.clone().addScaledVector(radial(a+e),-.044),p.clone().addScaledVector(radial(a+e),.046),
        radial(a+e+PI/2),.025,.007,steel,.003);
      pin(p.clone().addScaledVector(X,.007*s),vec(s,0,0),.014);
    }
    const w=vec(s,0,0);
    turned(oak,O,w,[[-.127,.094,dark],[-.088,.128,honey],[.055,.132,'#b26930'],[.113,.102,endwood]],16);
    for(const d of [-.082,.062]){
      turned(iron,O,w,[[d-.023,.129,black],[d-.018,.136,lip],[d+.014,.136,steel],[d+.021,.126,black]],16);
    }
    turned(iron,O,w,[[.096,.108,black],[.115,.115,steel],[.142,.109,lip],[.15,.094,'#555d66']],12);
    turned(brass,O,w,[[.147,.07,patina],[.16,.071,bronze],[.168,.062,'#d89b4f']],10);
    turned(iron,O,w,[[.16,.043,black],[.192,.042,steel],[.202,.032,lip]],6,true,PI/6);
  }
  wheel(-1);wheel(1);

  // Continuous shaped ash shafts under the load floor taper to wrapped
  // grips. The iron sockets and stand hinge on the low crosspiece.
  for(const s of signs){
    const rows=[[-.814,.521,.402,.055,dark],[-.754,.521,.402,.061,redwood],
      [.272,.521,.402,.061,'#9c552b'],[.765,.521,.402,.061,dark],[.856,.542,.401,.056,'#af672e'],
      [1.147,.618,.396,.049,honey],[1.406,.69,.373,.045,'#bb7338'],[1.647,.748,.355,.038,honey],
      [1.763,.77,.349,.038,endwood]];
    const loops=rows.map(([z,y,x,r])=>boxSection(vec(x*s,y,z),X,Y,r,r,.012));
    stitch(oak,loops,rows.map(row=>row[4]),1.34);
    for(const z of [.698,.84]){
      const y=z>.8?.54:.521;
      beam(iron,vec(.402*s,y-.003,z-.026),vec(.402*s,y+.003,z+.026),X,.064,.063,steel,.005);
      pin(vec(.47*s,y,z),vec(s,0,0),.014);
    }
    const p=vec(.35*s,.764,1.721),w=vec(-s*.044,.149,1).normalize();
    turned(oak,p,w,[[0,.043,honey],[.275,.043,dark],[.332,.046,endwood]],10);
    turned(iron,p,w,[[-.026,.046,lip],[-.02,.053,steel],[.021,.053,steel],[.027,.046,lip]],10);
    for(let i=0;i<7;i++){
      const d=.021+i*.039;
      const c=mix('#673622','#9d4d28',rand());
      turned(hide,p,w,[[d,.043,'#563122'],[d+.006,.047,c],[d+.036,.047,scale(c,1.24)],[d+.041,.044,'#4a2b19']],10,false);
    }
    turned(brass,p,w,[[.294,.045,patina],[.299,.053,'#c2873c'],[.319,.053,bronze],[.325,.047,'#eabf67']],10);
    turned(oak,p,w,[[.325,.047,dark],[.336,.046,honey],[.341,.038,endwood]],10);

    const foot=vec(.297*s,.024,.783),pivot=vec(.307*s,.493,.62);
    beam(oak,foot,pivot,X,.035,.039,dark,.009,1);
    beam(iron,vec(.297*s,.011,.783),vec(.297*s,.072,.765),X,.043,.045,steel,.005);
    beam(iron,vec(.297*s,.011,.729),vec(.297*s,.011,.836),X,.05,.011,steel,.004);
    beam(iron,pivot.clone().lerp(foot,.174),pivot.clone().add(vec(0,.04,0)),X,.041,.044,steel,.004);
    pin(vec(s*.352,.483,.622),vec(s,0,0),.022,true);
    beam(iron,vec(s*.342,.196,.72),vec(s*.391,.489,.278),X,.011,.022,steel,.004);
    pin(vec(s*.354,.196,.72),vec(s,0,0),.013);
  }
  beam(oak,vec(-.308,.147,.74),vec(.308,.147,.74),Y,.031,.033,redwood,.006,2);

  oak.build(cart,'Ash and oak • honey planks, redwood frame and painted gunwale',0,.76);
  iron.build(cart,'Forged steel • straps, axle and burnished tyres',.61,.47);
  brass.build(cart,'Weathered brass • pins, washers and handle caps',.54,.415);
  hide.build(cart,'Saddle leather • overlapped handle wraps',0,.69);
  return cart;
}
