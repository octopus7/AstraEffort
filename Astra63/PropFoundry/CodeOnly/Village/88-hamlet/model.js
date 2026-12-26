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
// 마을 종루 · free standing square belfry, 2.12 m masonry foot, +Z gable entrance.
export const view=[.354,.237,1];
export function createProp(){
  const {group,range,pick,C,surface,face,loft,beam,box,turn,rod,cord,finish}=studio(884);
  group.name='마을 종루';
  const limestone=surface('Rubble lime and dressed sandstone',.91), oak=surface('Adzed chestnut oak',.82);
  const metal=surface('Blackened ironwork',.47,.62),brass=surface('Hammered bell bronze',.35,.58);
  const tile=surface('Glazed blue green shingles',.63), fibre=surface('Waxed bell rope',.88);
  const cu=surface('Verdigris roof flashing',.49,.32),paint=surface('Vermilion wind vane',.58,.15);
  const woodColors=['#975133','#87432c','#9d542f','#995332','#8c4930'],timber=()=>pick(woodColors);
  const iron='#394347',edge='#ac663b',gold='#e4a94b',brz='#aa5823';
  const basis=i=>{
    const a=i*Math.PI/2, w=V(Math.sin(a),0,Math.cos(a)),u=V(w.z,0,-w.x);
    const P=(x,y,z)=>u.clone().multiplyScalar(x).addScaledVector(Y,y).addScaledVector(w,z);
    return {w,u,P};
  };
  // Hand-cut faces with shallow tapered marks and split checks.
  function plank(a,b,w,d,col=timber(),ref=Z,taper=1,marks=3){
    const {P,L}=beam(oak,a,b,w,d,col,.016,ref,taper);
    for(const k of [1,-1])for(let j=0;j<marks;j++){
      const h0=range(.05,.75)*L,h1=Math.min(.965*L,h0+range(.08,.48)*L);
      const x=range(-.3,.3)*w,t=range(.012,.052)*w;
      const p=(s,h)=>P(s,h,k*(d*.5*(1+(taper-1)*h/L)+.0015));
      const mark=[p(x,h0),p(x+t,h0*.56+h1*.44),p(x-t*.44,h1),p(x-t*.35,h0*.34+h1*.66)];
      face(oak,k>0?mark:mark.reverse(),C(col,range(0,1)<.58?.66:1.28));
    }
  }
  function nail(a,axis,r=.025){
    turn(metal,a,[[r,0],[r,.014],[r*.65,.026],[0,.026]],6,'#74716a',axis,false);
  }
  const stones=['#9f9181','#ad9b80','#b3a592','#958b7d','#aca08d','#958a76','#a7937a'];
  // Joints offset through the corners. Inset, irregular arrises keep the base weighty.
  box(limestone,0,.322,0,1.956,.628,1.956,'#564a40',.025);
  for(let h=0;h<3;h++){
    const span=1.057-h*.024,depth=h===2?.36:.321;
    for(let side=0;side<4;side++){
      const {P}=basis(side);
      const count=(h+side)%2===0?4:3;
      const start=-span+(h===1?depth:0),end=span-(h===1?0:depth);
      let lo=start;
      for(let i=0;i<count;i++){
        const hi=i===count-1?end:start+(end-start)*(i+1)/count+range(-.07,.07);
        const front=span+range(-.012,.012),back=span-depth,e=range(.031,.06),c=pick(stones);
        const y=h*.228, top=y+range(.21,.224);
        const corners=[[lo+e,back],[hi-e,back],[hi-.01,back+e],[hi-.01,front-e],[hi-e,front],[lo+e,front],[lo+.01,front-e],[lo+.01,back+e]];
        const row=(height,cut)=>corners.map(([x,z])=>P(x+(x<(lo+hi)/2?cut:-cut)+range(-.008,.008),height,z+(z>front-.08?-cut:cut)+range(-.008,.008)));
        loft(limestone,[row(y,.023),row(y+.041,0),row(top-.039,0),row(top,.026)],(s,j)=>{
          const tone=C(c,(j%2?.92:1)*range(.938,1.065));
          return s===1?[C(tone,.79),tone,tone,C(tone,.81)]:C(tone,s===0?.66:s===2?1.09:.91);
        });
        lo=hi;
      }
    }
  }
  box(limestone,0,.62,0,1.47,.112,1.47,'#92836f',.02);
  const leg=y=>.82-(y-.66)*.035;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const at=y=>V(leg(y)*sx,y,leg(y)*sz);
    const postColor=timber();
    plank(at(.65),at(4.165),.23,.23,postColor,Z,.85,9);
    // Long drying checks on the exposed outside of the posts.
    const split=(h,d)=>at(h).add(V(sx*(.117-.00492*(h-.65)),0,d));
    for(let k=0;k<7;k++){
      const h=range(.89,3.31),z=range(-.059,.054);
      const mark=[split(h,z),split(h+.164,z+.012),split(h+.53,z+.004),split(h+.229,z-.003)];
      face(oak,sx===1?mark:mark.reverse(),C(postColor,k%3===0?1.27:.61));
    }
    box(oak,.817*sx,.742,.817*sz,.305,.159,.305,'#6b3525',.024);
    box(metal,.816*sx,.847,.816*sz,.243,.089,.243,iron,.011);
    box(metal,.772*sx,1.877,.772*sz,.23,.074,.23,iron,.008);
    box(metal,.718*sx,3.73,.718*sz,.216,.082,.216,iron,.008);
  }
  // Through tenons, four lintels, braced sill and a central bell bay.
  for(let side=0;side<4;side++){
    const {w,P}=basis(side);
    for(const [h,thick,span] of [[.965,.155,1.008],[2.043,.178,.966],[3.947,.226,.982]]){
      const z=leg(h)+.045;
      plank(P(-span,h,z),P(span,h,z),thick,.167,h<1?'#743923':timber(),w,1,5);
      for(const s of [-1,1]){
        nail(P(s*leg(h),h,z+.08),w,.035);
        if(h>1)box(oak,...P(s*(span-.087),h+thick/2+.016,z).toArray(),.063,.065,.063,'#c47e46',.008);
      }
    }
    for(const s of [-1,1]){
      plank(P(s*.706,3.332,.727),P(s*.265,3.873,.708),.131,.136,edge,w);
      nail(P(.57*s,3.503,.791),w,.021);
      const z=.776+s*.038;
      plank(P(s*.741,1.032,z),P(-s*.689,1.97,z),.12,.077,timber(),w,1,3);
      nail(P(s*.443,1.227,z+.038),w,.021);
    }
    nail(P(0,1.501,.852),w,.029);
    for(const s of [-1,1]){
      for(const h of [.849,1.877,3.734])nail(P(s*leg(h),h,leg(h)+(h<1?.12:h<2?.114:.107)),w,.019);
    }
  }
  // Bell on its oak headstock. Above the lip the waist continues through to
  // the shadowed return and thick soundbow, so it also reads from below.
  const profile=[[.622,2.391],[.646,2.406],[.655,2.433],[.649,2.449],[.599,2.477],[.566,2.534],
    [.551,2.543],[.546,2.574],[.539,2.582],[.509,2.653],[.466,2.803],[.413,3.088],
    [.399,3.192],[.41,3.201],[.41,3.221],[.393,3.234],[.391,3.264],[.398,3.275],
    [.397,3.295],[.376,3.309],[.357,3.36],[.305,3.413],[.19,3.451],[.122,3.457],[0,3.457],
    [0,3.386],[.199,3.375],[.298,3.302],[.327,3.18],[.408,2.736],[.493,2.503],[.531,2.403],[.557,2.386],[.622,2.391]];
  const glaze=['#aa5726','#f4ba57','#f9c269','#da903f','#a45620','#f9c150','#ce832f','#f6b451','#ac6124','#c58332','#c58a37','#ba752a','#f8bf58','#d79433','#773e1c','#985020','#f1ab42','#eca23a','#8e441c','#bd7123','#c5862e','#edb759','#b16b22','#64311d'];
  turn(brass,V(),profile,40,(i,j)=>C(glaze[i]|| (i>30?'#8e4c23':'#61301c'),1+.03*Math.sin(j*11)+.025*Math.cos(j*23+i)));
  rod(metal,V(0,2.227,0),V(0,3.408,0),.036,iron,9);
  turn(brass,V(),[[0,2.158],[.061,2.174],[.099,2.223],[.105,2.275],[.082,2.321],[.029,2.356],[0,2.357]],14,brz);
  for(let j=0;j<15;j++){
    const d=V(Math.cos(j*TAU/15),0,Math.sin(j*TAU/15));
    const p=d.clone().multiplyScalar(.45).add(V(0,2.86,0));
    turn(brass,p,[[.033,0],[.027,.015],[0,.024]],7,'#efaf4d',d);
  }
  for(const s of [-1,1]){
    box(metal,s*.109,3.509,0,.073,.187,.105,iron,.014);
    box(metal,s*.286,3.641,0,.069,.24,.227,iron,.008);
    nail(V(s*.286,3.641,.112),Z,.027);
  }
  rod(metal,V(-.91,3.642,0),V(.91,3.642,0),.064,iron,10);
  plank(V(-.535,3.641,0),V(.535,3.641,0),.21,.21,'#8f4827');
  for(const s of [-1,1]){
    box(oak,s*.708,3.642,0,.188,.235,1.441,'#693326',.018);
    turn(brass,V(s*.81,3.642,0),[[.104,0],[.104,.034],[.082,.051],[.029,.051],[0,.07]],10,gold,X.clone().multiplyScalar(s),false);
  }
  plank(V(-.471,3.657,-.174),V(-.471,3.515,.695),.096,.098,edge,X);
  cord(fibre,[V(-.47,3.59,.58),V(-.473,3.367,.592),V(-.458,2.91,.641),V(-.447,2.523,.684),V(-.446,2.055,.944),V(-.437,1.546,.961),V(-.409,1.405,.969),V(-.327,1.375,.981),V(-.271,1.428,.985),V(-.303,1.516,.98),V(-.435,1.61,.969)],.021,'#d9a259',42,7);
  for(const h of [1.553,1.589,1.625])rod(fibre,V(-.405,h-.021,.966),V(-.405,h+.019,.966),.052,'#b07a3e',9);
  for(let j=0;j<3;j++)rod(fibre,V(-.47,3.53,.544+j*.036),V(-.47,3.526,.581+j*.036),.072,'#d4a15b',9);

  // Springing eaves and overlapping chamfered tiles seated on curved rafters.
  const slope=x=>5.382-1.333*x+.299*x*x;
  for(const s of [-1,1]){
    const r=(x,z,off=0)=>V(s*x,slope(x)+off,z);
    for(const z of [-1.066,-.69,0,.69,1.066]){
      for(let i=0;i<3;i++){
        const x0=i*.451,x1=x0+.46;
        const end=Math.abs(z)>1;
        plank(r(x0,z,-.055),r(x1,z,-.055),end?.168:.14,end?.14:.125,end?'#af6134':'#713b25',Z,1,end?3:0);
      }
      if(Math.abs(z)>1){
        for(const x of [.24,.91,1.221])nail(r(x,z+.069*Math.sign(z),-.055),V(0,0,Math.sign(z)));
      }
    }
    for(let i=0;i<6;i++){
      const x=i*.222;
      beam(oak,r(x,0,.027),r(x+.232,0,.027),.052,2.32,'#643324',.008);
    }
    plank(r(1.266,-1.192,-.083),r(1.266,1.192,-.083),.15,.151,edge,X,1,7);
    for(let j=0;j<6;j++){
      const start=1.404-.222*j;
      let lo=-1.232;
      const n=j%2?9:8;
      for(let k=0;k<n;k++){
        const hi=k===n-1?1.232:lo+(j%2&&k===0?.154:.308);
        const mid=(lo+hi)/2,d=(hi-lo)/2-.004, e=Math.min(.052,d*.52);
        const strand=range(-.016,.016),base=.094+range(-.004,.004);
        const color=pick(['#35646d','#336471','#37737c','#336f77','#407e7e','#3d7276','#497e81','#376b73']);
        const plan=[[-d+e,0],[d-e,0],[d,.041],[d,.315],[-d,.315],[-d,.061]];
        const ring=(h,shrink)=>plan.map(([u,v])=>{
          const t=v+(v<.3?shrink:-shrink), x=Math.max(.007,start+strand-t);
          return r(x,mid+s*(u-Math.sign(u)*shrink),base+h-.212*t);
        });
        const a=ring(0,0),b=ring(.052,0),t=ring(.065,.01);
        loft(tile,[a,b,t],(i,k)=>C(color,i===1?1.32:i===2?1:i===0&&k===0?.78:.55),false);
        face(tile,a,C(color,.46));
        const colors=t.map((_,i)=>C(color,i===3||i===4?.62:i===2||i===5?1.02:1.16));
        const center=r(start-.15,mid,base+.039);
        for(let i=0;i<t.length;i++){
          const j2=(i+1)%t.length;
          face(tile,[t[j2],t[i],center],[colors[j2],colors[i],C(color,.93)]);
        }
        lo=hi;
      }
    }
    // Sawn boards inside the gables and an exposed central king post.
    for(let j=-5;j<=5;j++){
      const x=j*.183;
      plank(V(x,4.033,s*.856),V(x,slope(Math.abs(x))-.038,s*.856),.187,.084,j%2?'#864425':'#793d24',Z,1,4);
    }
    plank(V(0,4.036,s*.946),V(0,5.357,s*.946),.146,.144,'#b96839',Z,1,4);
    for(const j of [-1,1])plank(V(.627*j,4.032,s*.943),V(.049*j,4.638,s*.943),.113,.12,'#aa592f',Z,1,2);
    plank(V(-1.14,4.036,s*.96),V(1.14,4.036,s*.96),.126,.138,'#c2753e',Z,1,7);
    for(const y of [4.039,4.636,5.03])nail(V(0,y,s*(y>4.06?1.014:1.025)),V(0,0,s),.037);
  }
  for(let i=0;i<8;i++){
    const z=-1.288+i*.321;
    const p=[[0,0],[.107,0],[.132,.026],[.132,.058],[.117,.072],[.113,.321],[0,.321]];
    turn(cu,V(0,5.395,z),p,12,(j)=>j===2?'#659596':i%2?'#3d7275':'#437c7a',Z,false);
  }
  for(const s of [-1,1]){
    turn(brass,V(0,5.395,s*1.27),[[.103,0],[.1,.027],[.072,.058],[.035,.069],[0,.073]],12,gold,V(0,0,s),false);
  }
  // Folded sheet-metal swallowtail on the weathercock spindle.
  turn(metal,V(),[[.113,5.457],[.103,5.552],[.06,5.58],[.045,5.661],[.021,5.691],[.021,6.035],[0,6.104]],10,iron);
  turn(brass,V(),[[0,5.576],[.051,5.601],[.066,5.642],[.055,5.686],[0,5.714]],12,gold);
  rod(metal,V(-.455,5.862,0),V(.612,5.862,0),.015,iron,7);
  const flag=[[.016,5.751],[.214,5.765],[.594,5.713],[.47,5.868],[.624,6.011],[.189,5.964],[.016,5.977]];
  function vane(poly,cl){
    const mesh=z=>poly.map(([x,y])=>V(x,y,z));
    face(paint,mesh(.018),cl);
    face(paint,mesh(-.018).reverse(),cl);
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length,a=mesh(.018),b=mesh(-.018);
      face(metal,[a[i],b[i],b[j],a[j]],'#a15332');
    }
  }
  vane([flag[0],flag[1],flag[5],flag[6]],'#c84421');
  vane([flag[1],flag[2],flag[3],flag[5]],'#ca4824'); vane([flag[5],flag[3],flag[4]],'#d95a2c');
  vane([[-.51,5.862],[-.282,5.762],[-.282,5.962]],'#df943c');
  return finish();
}
