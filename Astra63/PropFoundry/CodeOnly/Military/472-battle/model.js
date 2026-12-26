import * as THREE from 'three';

const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const X=V(1), Y=V(0,1), Z=V(0,0,1), TAU=Math.PI*2;
function studio(seed){
  const group = new THREE.Group(), layers = [];
  const rnd = ()=> (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  const range = (a,b)=>a+(b-a)*rnd(), pick = palette=>palette[Math.floor(rnd()*palette.length)];
  const C = (c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  function surface(name, roughness=.8, metalness=0) {
    const layer = {positions:[], normals:[], colors:[], uv:[], material:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true})};
    layers.push(layer);
    return layer;
  }
  function face(layer,vertices,colors,normals,uv){
    const n=V().subVectors(vertices[1],vertices[0]).cross(V().subVectors(vertices[2],vertices[0])).normalize();
    if(!n.lengthSq())return;
    const u=V().subVectors(vertices[1],vertices[0]).normalize(), v=V().crossVectors(n,u);
    const t=typeof colors==='object' && Array.isArray(colors)? colors : vertices.map(()=>colors);
    for(let i=1;i<vertices.length-1;i++){
      for(const j of [0,i,i+1]){
        const p=vertices[j], normal=normals?normals[j]:n, c=t[j].isColor?t[j]:C(t[j]);
        layer.positions.push(p.x,p.y,p.z);
        layer.normals.push(normal.x,normal.y,normal.z);
        layer.colors.push(c.r,c.g,c.b);
        layer.uv.push(...(uv?uv[j]:[u.dot(p),v.dot(p)]));
      }
    }
  }
  function loft(layer,rows,col,cap=true){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        face(layer,[a[j],b[j],b[k],a[k]],typeof col==='function'?col(i-1,j):col);
      }
    }
    if(cap){
      face(layer,rows[0],typeof col==='function'?col(-1,0):col);
      face(layer,[...rows.at(-1)].reverse(),typeof col==='function'?col(rows.length-1,0):col);
    }
  }
  // A plank's local +Y follows the grain. Its local +Z is the broad face.
  function beam(layer,a,b,width,depth,color,cut=.012,ref=Z,taper=1) {
    const axis=b.clone().sub(a),L=axis.length(),y=axis.normalize();
    const x=V().crossVectors(y,Math.abs(ref.dot(y))>.999?X:ref).normalize(),z=V().crossVectors(x,y);
    const P=(u,h,v)=>a.clone().addScaledVector(x,u).addScaledVector(y,h).addScaledVector(z,v);
    let e=Math.min(cut,width*.23,depth*.23,L*.26);
    function row(h,inset){
      const t=1+(taper-1)*h/L,w=width*.5*t-inset,d=depth*.5*t-inset,r=e-inset*.52;
      return [[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]].map(q=>P(q[0],h,q[1]));
    }
    const rows=[row(0,e*.68),row(e,0),row(L-e,0),row(L,e*.68)];
    loft(layer,rows,(s,j)=>{
      const tone=C(color,range(.98,1.02)*(j%2?1.13:1));
      return s===1?[C(tone,.83),tone,tone,C(tone,.83)]:C(tone,s===2?1.15:s===0?.89:1);
    });
    return {P,L,x,y,z};
  }
  const box=(layer,x,y,z,w,h,d,c,e)=>beam(layer,V(x,y-h/2,z),V(x,y+h/2,z),w,d,c,e);
  // Revolve an ordered section, from lower outside towards upper inside.
  function turn(layer,origin,profile,n,col,up=Y,smooth=true){
    const axis=up.clone().normalize(), u=V().crossVectors(axis,Math.abs(axis.z)<.99?Z:X).normalize(),v=V().crossVectors(u,axis);
    const ray=k=>u.clone().multiplyScalar(Math.cos(TAU*k/n)).addScaledVector(v,Math.sin(TAU*k/n));
    const p=(j,k)=>origin.clone().addScaledVector(ray(k),profile[j][0]).addScaledVector(axis,profile[j][1]);
    for(let i=0;i<profile.length-1;i++){
      if(!profile[i][0]&&!profile[i+1][0])continue;
      const dr=profile[i+1][0]-profile[i][0],dy=profile[i+1][1]-profile[i][1];
      const normal=k=>ray(k).multiplyScalar(dy).addScaledVector(axis,-dr).normalize();
      for(let j=0;j<n;j++){
        let ids=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
        if(!profile[i][0])ids.pop();
        if(!profile[i+1][0])ids.splice(1,1);
        face(layer,ids.map(([h,k])=>p(h,k)),typeof col==='function'?col(i,j):col,
          smooth?ids.map(([,k])=>normal(k)):undefined,ids.map(([h,k])=>[k/n,h/(profile.length-1)]));
      }
    }
  }
  function rod(layer,a,b,r,color,n=8,r2=r){
    const d=b.clone().sub(a);
    turn(layer,a,[[0,0],[r,0],[r2,d.length()],[0,d.length()]],n,color,d,false);
  }
  function cord(layer,pts,r,c,steps=16,sides=6){
    const path=new THREE.CatmullRomCurve3(pts), frames=path.computeFrenetFrames(steps,false);
    const rows=Array.from({length:steps+1},(_,i)=>Array.from({length:sides},(_,j)=>path.getPointAt(i/steps)
      .addScaledVector(frames.normals[i],r*Math.cos(TAU*j/sides)).addScaledVector(frames.binormals[i],-r*Math.sin(TAU*j/sides))));
    loft(layer,rows,c);
  }
  function finish(){
    for(const {material,positions,normals,colors,uv} of layers){
      if(!positions.length)continue;
      const geom=new THREE.BufferGeometry();
      for(const [name,arr,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]]) geom.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
      const m=new THREE.Mesh(geom,material);m.name=material.name; group.add(m);
    }
    return group;
  }
  return {group,rnd,range,pick,C,surface,face,loft,beam,box,turn,rod,cord,finish};
}
// 땅에 꽂힌 부러진 검 · The lowest surviving tooth enters the soil at y=0.
// An arming sword with an asymmetrical snapped web and a torn grip binding.
export const view=[.315,.179,1];
export function createProp(){
  const {group,range,pick,C,surface,face,loft,beam,box,turn,rod,cord,finish}=studio(472);
  group.name='땅에 꽂힌 부러진 검';
  const steel=surface('Honed steel edge and blade flats',.32,.53);
  const dark=surface('Blued forged iron',.43,.56);
  const brass=surface('Rubbed yellow bronze',.41,.56);
  const leather=surface('Oxblood hide binding',.76);
  const patina=surface('Iron bloom and embedded soil',.89);
  const nickel='#d8e4e5',iron='#3d4853',gold='#c98b46',bronze='#87502d',latten='#e5b75f';
  const oxides=['#864126','#793a21','#9e5633','#623727','#a96a45'];
  // Blade section is a broad central fuller with a narrow raised land on
  // either side. All cuts at the edges deform the actual steel section.
  const fracture=[
    [-1,.115],[-.87,.109],[-.75,.112],[-.68,.098],[-.55,.099],[-.415,.078],
    [-.346,.091],[-.26,.063],[-.154,.054],[-.127,.037],[-.012,.056],[.066,.019],
    [.133,.029],[.188,.0],[.29,0],[.37,.011],[.425,.006],[.517,.052],[.58,.039],
    [.68,.081],[.785,.071],[.838,.077],[.94,.063],[1,.066]
  ];
  const profile=a=>a<.26?.0033:a<.415?.0033+(a-.26)/.155*.0038:a<.68?.0071-(a-.415)*.002:.00657-(a-.68)*.018;
  const snap=u=>{
    let i=1;
    while(fracture[i][0]<u&&i<fracture.length-1)i++;
    const [x0,h0]=fracture[i-1],[x1,h1]=fracture[i];
    return h0+(h1-h0)*(u-x0)/(x1-x0);
  };
  const cuts=[[-1,.145,.009,.114],[-1,.181,.018,.042],[-1,.188,.014,.076],[1,.092,.012,.136],[1,.168,.019,.055],[1,.218,.012,.111]];
  function blade(u,h,s,extra=0){
    let x=u;
    for(const [side,y,w,k] of cuts){
      const weight=Math.max(0,1-Math.abs(y-h)/w)*Math.max(0,Math.abs(u)-.68)/.32;
      if(side*u>0)x-=weight*side*k;
    }
    const w=.0417+.051*h;
    return V(x*w,h,s*(profile(Math.abs(u))*(.82+h*.7)+extra));
  }
  const n=fracture.length;
  const ht=[.131,.135,.145,.151,.166,.168,.181,.188,.198,.206,.218,.23,.25];
  function section(i,k,s){
    const [u,y]=fracture[i];
    const depth=.0027+.00095*Math.sin(7.3*i+s);
    const h=k===0?y:k===1?y+depth:k===2?y+.009:k===3?Math.max(.091,y+.013):ht[k-4];
    return blade(u,h,s,k===0?-profile(Math.abs(u))*.44:0);
  }
  const lamp=h=>h<.035?.37+h*10:h<.15?.72+(h-.035)*2.9:h<.207?1.1:1.1-(h-.207)*14;
  for(const s of [1,-1]){
    for(let i=0;i<n-1;i++){
      const u=.5*(fracture[i][0]+fracture[i+1][0]),a=Math.abs(u);
      const flat=a<.26?'#748898':a<.415?(s*u<0?'#b7cde0':'#536675'):
         a<.68?(s*u<0?'#9bafbc':'#afc0c7'):(s*u<0?'#e6f3ef':'#bdcfd8');
      for(let k=0;k<ht.length+3;k++){
        const pts=[section(i,k,s),section(i+1,k,s),section(i+1,k+1,s),section(i,k+1,s)];
        const col=k===0?pick(['#e0ebec','#bbc7c8','#eff2e5']):flat;
        const rgb=pts.map(p=>C(col,lamp(p.y)*(k===0?1.33:1)));
        if(s===-1){pts.reverse();rgb.reverse();}
        face(steel,[pts[0],pts[1],pts[2]],[rgb[0],rgb[1],rgb[2]]);
        face(steel,[pts[0],pts[2],pts[3]],[rgb[0],rgb[2],rgb[3]]);
      }
    }
  }
  for(let i=0;i<n-1;i++){
    const sectionFace=[section(i,0,-1),section(i+1,0,-1),section(i+1,0,1),section(i,0,1)];
    face(steel,sectionFace,pick(['#8a9796','#697e89','#838888']));
  }
  for(const i of [0,n-1])for(let k=0;k<ht.length+3;k++){
    const p=[section(i,k,1),section(i,k,-1),section(i,k+1,-1),section(i,k+1,1)];
    face(steel,i===0?p.reverse():p,nickel);
  }
  const mark=(layer,s,uv,col,lift=.00012)=>{
    let A=uv.map(([u,h])=>blade(u,h,s,lift));
    if(V().subVectors(A[1],A[0]).cross(V().subVectors(A[2],A[0])).z*s<0)A.reverse();
    face(layer,A,col);
  };
  // The final shock left a second split in the relieved portion of the blade.
  for(const s of [1,-1]){
    const path=[[-.009,.056],[-.078,.076],[.069,.089],[.022,.107],[.096,.116],[.148,.132],[.073,.144]];
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[a,b]=path[i],w=.029-.003*i;
      mark(dark,s,[[x-w,y],[x+w,y],[a+w*.8,b],[a-w*.8,b]],'#24333b',.00025);
      mark(steel,s,[[x+w,y],[x+2*w,y],[a+1.65*w,b],[a+w*.8,b]],nickel,.00027);
    }
    mark(dark,s,[[.053,.089],[.191,.091],[.076,.087]],'#24333b',.00026);
    mark(dark,s,[[.186,.091],[.212,.104],[.169,.091]],'#2c3a42',.00027);
    for(const t of [-1,1]){
      for(let i=0;i<14;i++){
        const u=t*range(.44,.666),h=range(Math.max(.122,snap(u)+.016),.217),l=range(.002,.021);
        mark(steel,s,[[u,h],[u-t*.026,h-.001],[u-t*.025,h+l]],i%3?'#c5d4d9':'#717b7d');
      }
      for(let i=0;i<7;i++){
        const u=t*range(.706,.82),h=range(.127,.206);
        mark(steel,s,[[u,h],[u+.106*t,h+.003],[u+.143*t,h+.006]],i%2?'#f1f5ed':'#8c9b9e');
      }
    }
    // Iron bloom collected at the break and near the guard.
    for(let i=0;i<82;i++){
      const u=range(-.92,.905),h=i<53?snap(u)+range(.004,.023):range(.205,.235),w=range(.009,.051),d=range(.0007,.0037);
      const v=u+(u>0?-w:w);
      if(h<snap(v)+.002)continue;
      mark(patina,s,[[u,h],[v,h+.2*d],[(v+u)*.5,h+d]],pick(oxides),.0002);
    }
    for(let i=11;i<16;i++){
      const [u,h]=fracture[i],[v,k]=fracture[i+1],q=i===12?.001:.014;
      if(Math.max(h,k)>.022)continue;
      mark(patina,s,[[u,h],[v,k],[v,k+q],[u,h+.001]],'#654632',.00024);
    }
  }

  // Forged cross, thinned through the neck of each quillon then flared out
  // into blunt bronze end caps. The rolls on the striking faces are geometric.
  function quillon(x,h,a,b,c=.0036){
    const r=Math.min(c,a*.44,b*.48);
    return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([u,z])=>V(x,h-u,z));
  }
  const center=[[0,.254,.019,.017],[.04,.254,.018,.015],[.057,.251,.015,.013],[.076,.246,.011,.011],
    [.096,.238,.0098,.0103],[.112,.23,.0116,.0112],[.122,.226,.0136,.012],[.128,.225,.0147,.013]];
  for(const s of [-1,1]){
    const perSide=(layer,coords,shades,high)=>{
      const rows=coords.map(([x,...q])=>quillon(s*x,...q));
      if(s<0)rows.reverse();
      loft(layer,rows,(i,j)=>{
        if(i<0||i>=rows.length-1)return C(shades[0],.84);
        const tone=C(shades[s>0?i:shades.length-1-i],j%2?1.4:j===2?.71:1);
        return [tone,C(tone,1.07),tone,C(tone,.925)];
      });
    };
    perSide(dark,center,['#293137','#43505c','#505863','#4e5b65','#53616b','#45555e','#303d44']);
    perSide(brass,[[.119,.227,.013,.012],[.121,.226,.016,.014],[.126,.225,.0167,.0145],[.128,.224,.0154,.013],
      [.131,.224,.0161,.014],[.138,.223,.018,.016],[.142,.223,.018,.016],[.146,.223,.014,.012]],
      [latten,gold,bronze,'#845a2d','#b37b42','#ce944b',latten]);
    perSide(brass,[[.044,.253,.017,.015],[.046,.253,.019,.016],[.052,.252,.018,.0155],[.054,.252,.015,.0135]],
      [bronze,latten,gold]);
    for(const t of [1,-1]){
      const axis=V(0,0,t);
      turn(brass,V(s*.071,.247,.0115*t),[[.0042,0],[.0036,.0016],[0,.0023]],8,gold,axis,false);
    }
  }
  // Shielded mouth, peened through with a pin on each face.
  function mount(shape,z0,z1,e,color,layer){
    const inset=k=>shape.map(([x,y])=>[x*(1-k),.25+(y-.25)*(1-k)]);
    const row=(z,k)=>inset(k).map(([x,y])=>V(x,y,z));
    const A=row(z0,e),B=row(z0+.0026,0),D=row(z1-.0027,0),E=row(z1,e);
    loft(layer,[A,B,D,E].map(r=>r.reverse()),(i,j)=>C(color,i===0||i===2?1.38:i===1?.79:1));
  }
  const mouth=[[-.022,.216],[0,.206],[.022,.216],[.038,.239],[.034,.266],[.019,.275],[-.019,.275],[-.034,.266],[-.038,.239]];
  mount(mouth,-.018,.018,.118,'#ae7137',brass);
  mount(mouth.map(([x,y])=>[x*.765,.248+(y-.248)*.768]),-.0205,.0205,.135,iron,dark);
  for(const t of [1,-1]){
    const axis=V(0,0,t);
    turn(brass,V(0,.247,.0203*t),[[.013,0],[.013,.0014],[.0105,.0035],[.0075,.0035],[.0064,.002],[0,.002]],10,
      i=>[bronze,latten,gold,bronze,bronze][i],axis,false);
    turn(dark,V(0,.247,.022*t),[[.0066,0],[.0058,.0027],[.0046,.004],[0,.004]],8,'#75818a',axis,false);
  }
  function collar(h,wide,narrow){
    const p=[[0,h],[wide-.002,h],[wide,h+.0025],[wide,h+.005],[wide-.002,h+.007],
       [narrow,h+.011],[narrow,h+.016],[narrow+.0015,h+.0178],[narrow+.0015,h+.02],[narrow-.0005,h+.022],[0,h+.022]];
    turn(brass,V(),p,16,i=>[bronze,latten,gold,bronze,gold,'#ad7338','#966333',latten,gold,bronze][i],Y,false);
  }
  collar(.268,.026,.021);
  collar(.412,.022,.019);
  // Single helical hide strip wrapping the waisted wooden grip. Compression
  // marks and raised lapped seams follow its pitch around the back.
  const start=.285,end=.418,total=9.4,pitch=(end-start)/total;
  const girth=y=>.0164+.0027*Math.sin((y-start)*Math.PI/.133)+.00045*Math.cos((y-start)*TAU/.133);
  const handlePts=Array.from({length:12},(_,i)=>[girth(start+i*.012)-.0016,start+i*.012]);
  turn(leather,V(),[[0,.28],...handlePts,[0,.419]],24,'#421d19');
  const pt=(a,h,r)=>V(Math.sin(a)*r,h,Math.cos(a)*r*.923);
  const band=(f,v,d)=>{
    const y=THREE.MathUtils.clamp(start+f*pitch+v,.287,.415);
    return pt(TAU*f+.2,y,girth(y)+d);
  };
  const cutsWrap=[[-.0081,-.0007],[-.0069,.0014],[-.0057,.0027],[.003,.0022],[.005,.0018],[.0062,.001],[.0074,-.0009]];
  for(let i=-10;i<=Math.ceil(total*24)+9;i++){
    const t=i/24,u=t+1/24;
    const color=pick(['#9b3524','#973020','#9e3524','#9d3528']);
    for(let j=0;j<cutsWrap.length-1;j++){
      const a=cutsWrap[j],b=cutsWrap[j+1],p=[band(t,...a),band(u,...a),band(u,...b),band(t,...b)];
      if(p[0].y===p[2].y)continue;
      const colors=['#4c251d','#c45c34',color,'#9a3628','#722417','#391b15'];
      face(leather,p,C(colors[j],.76+.20*Math.sin(Math.PI*p[0].y/.135)+.08*Math.sin(t*2.49)));
    }
  }
  for(let i=0;i<9;i++){
    const y=.2918+pitch*i;
    for(const t of [-1,1]){
      const pp=(a,h)=>pt(a+(t===1?0:Math.PI),h,girth(h)+.00241);
      const dh=t===1?0:pitch/2;
      cord(brass,[pp(.204,y+dh-.003),pp(.023,y+dh+.0007),pp(-.133,y+dh+.003)],.00077,'#c1844d',4,5);
    }
  }
  // Disc pommel with a rolled ferrule, inset faces and the end of the tang.
  const pivot=V(0,.461,0);
  turn(dark,pivot,[[0,-.014],[.031,-.014],[.036,-.01],[.037,.008],[.033,.014],[0,.014]],24,'#434e55',Z,false);
  for(const t of [1,-1]){
    const axis=V(0,0,t);
    const rings=[[.035,0],[.0376,.001],[.0376,.0075],[.035,.013],[.032,.0166],[.027,.0166],
      [.025,.0155],[.024,.0134],[.021,.0143],[.019,.0156],[0,.0156]];
    turn(brass,pivot,rings,24,i=>[bronze,gold,'#c28442',latten,'#cc904e','#956337','#6d4528',bronze,latten,'#ad733a'][i],axis,false);
    turn(dark,pivot,[[.0195,.0155],[.018,.0173],[.013,.0173],[.011,.018],[.009,.021],[0,.021]],16,
      i=>['#676d69','#3a4853','#252e34','#627480','#819095'][i],axis,false);
    for(let i=0;i<4;i++){
      const a=TAU*i/4;
      turn(dark,pivot.clone().add(V(Math.sin(a)*.029,.029*Math.cos(a),.0164*t)),[[.00195,0],[.00168,.00089],[0,.0013]],6,'#5d4735',axis,false);
    }
  }

  // Torn leather sword knot. Its underside rolls outward where the end curls.
  function ribbon(path,width,theta,hue){
    const arc=new THREE.CatmullRomCurve3(path),n=32;
    const cuts=[-1,-.826,-.22,.13,.4,.7,.85,1];
    const fray=[.003,-.002,.004,.012,.006,.001,.004,.003];
    const rows=[];
    for(let k=0;k<=n;k++){
      const t=k/n,center=arc.getPointAt(t),T=arc.getTangentAt(t);
      const W=V().crossVectors(Z,T).normalize().applyAxisAngle(T,theta(t));
      const N=V().crossVectors(T,W).normalize();
      const front=cuts.map((u,i)=>center.clone().addScaledVector(W,u*width*(1-.14*t))
        .addScaledVector(T,k>n-3?-fray[i]*(k-n+3)/3:0).addScaledVector(N,.0016-.002*u*u));
      const back=[...front].reverse().map(q=>q.clone().addScaledVector(N,-.001));
      rows.push([...front,...back]);
    }
    loft(leather,rows,(i,j)=>{
      const tone=j===0||j===6?1.38:j>6?.58:1;
      return C(hue,tone*(.68+.28*Math.sin(.04+i*Math.PI/32)+.11*Math.cos(j*1.74)));
    },false);
    const end=rows.at(-1);
    for(let i=0;i<7;i++){
      const j=end.length-1-i;
      face(leather,[end[i],end[i+1],end[j-1],end[j]],'#733120');
    }
  }
  for(let i=0;i<3;i++){
    const x=.086+i*.006;
    const roll=Array.from({length:13},(_,i)=>V(x,.241+.0133*Math.sin(TAU*i/12),.0132*Math.cos(TAU*i/12)));
    cord(leather,roll,.004,i===1?'#8e2819':'#a13a24',18,6);
  }
  ribbon([V(.096,.232,-.002),V(.106,.204,-.013),V(.135,.181,-.023),V(.136,.151,-.02)],
    .009,t=>.5+Math.sin(t*5),'#a63120');
  ribbon([V(.092,.236,.012),V(.1,.211,.018),V(.093,.179,.026),V(.104,.145,.023),
    V(.132,.123,.015),V(.157,.1,.002),V(.154,.073,-.008)],.012,t=>.21+1.45*Math.sin(t*7),'#bd3620');
  return finish();
}
