import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.285,.225,1];

export function createProp() {
  const mast = new THREE.Group();
  mast.name = 'Harbour signal mast';
  const V=(...p)=>new THREE.Vector3(...p);
  const tau=Math.PI*2;
  const batches=new Map();
  function finish(name,color,metalness=.1,roughness=.62,extra={}) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  }
  const iron=finish('Blue green cast iron','#21484a',.46,.44);
  const green=finish('Coach enamel','#32716c',.32,.43);
  const seal=finish('Tarred seizings','#323635',.19,.68);
  const brass=finish('Marine brass','#cd863c',.73,.37);
  const worn=finish('Bright brass edges','#eab154',.68,.29);
  const spar=finish('Weathered spar varnish','#bc793c',.04,.59);
  const cream=finish('Lead white paint','#eee0bf',.19,.57);
  const block=finish('Oiled elm cheeks','#9a5229',.06,.63);
  const cord=finish('Flax halyards','#c79962',.02,.87);
  const stay=finish('Tarred standing rigging','#544233',.04,.7);
  const tape=finish('Linen bolt rope','#f4dea8',.02,.85);
  let state=429;
  const dice=()=> (state=state*48271%2147483647)/2147483647;
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=512;c.height=1024;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#bf7a38';ctx.fillRect(0,0,512,1024);
    for(let i=0;i<3500;i++){
      const x=dice()*512,y=dice()*1024;
      ctx.strokeStyle=dice()<.44?'rgba(94,50,21,.16)':'rgba(246,200,125,.17)';
      ctx.lineWidth=dice()*2;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+dice()*5,y+21,x-2,y+58,x+dice()*3,y+60+dice()*160);
      ctx.stroke();
    }
    for(let i=0;i<10;i++){
      const x=dice()*512,y=dice()*1024;
      ctx.strokeStyle='rgba(85,41,17,.3)';
      for(let j=1;j<5;j++){
        ctx.beginPath();ctx.ellipse(x,y,2*j,8*j,0,0,tau);ctx.stroke();
      }
    }
    spar.color.set(0xffffff);spar.map=new THREE.CanvasTexture(c);spar.map.colorSpace=THREE.SRGBColorSpace;
  }
  function put(material,g,p=V(0,0,0),q){
    if(q)g.applyQuaternion(q);
    g.translate(...p.toArray());
    if(!batches.has(material))batches.set(material,[]);
    batches.get(material).push(g.index?g.toNonIndexed():g);
  }
  const polar=(a,r,y)=>V(r*Math.sin(a),y,r*Math.cos(a));
  function lathe(m,...p){put(m,new THREE.LatheGeometry(p.map(v=>new THREE.Vector2(...v)),32));}
  function peg(m,p,r,n=10){put(m,new THREE.SphereGeometry(r,n,6),p);}
  function bar(m,p,q,r,r2=r,n=10){
    const d=q.clone().sub(p);
    const geometry=new THREE.CylinderGeometry(r2,r,d.length(),n);
    put(m,geometry,p.clone().lerp(q,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function ring(m,r,y,d,n=28){
    put(m,new THREE.TorusGeometry(r,d,6,n).rotateX(Math.PI/2),V(0,y,0));
  }
  function board(m,p,w,h,d){
    put(m,new THREE.BoxGeometry(w,h,d),p);
  }
  function cylinder(m,r,y,h,n=24){
    put(m,new THREE.CylinderGeometry(r,r,h,n),V(0,y,0));
  }
  function line(m,curve,r,n=18,sides=6,closed=false){
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve,closed),n,r,sides,closed));
  }

  // Socket with webs cast into a single flange and exposed foundation studs.
  lathe(iron,[0,0],[.448,0],[.493,.025],[.493,.076],[.48,.097],[.345,.1],[.32,.151],[.286,.238],[.274,.592],[.248,.654],[.227,.676],[0,.676]);
  ring(green,.477,.085,.013);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    const web=new THREE.Shape();
    web.moveTo(.29,.099);web.lineTo(.438,.099);web.lineTo(.438,.14);
    web.quadraticCurveTo(.311,.205,.288,.451);
    web.lineTo(.253,.451);web.lineTo(.253,.132);web.closePath();
    const g=new THREE.ExtrudeGeometry(web,{depth:.038,bevelSegments:1,bevelThickness:.006,bevelSize:.006,curveSegments:4});
    g.translate(0,0,-.019).rotateY(a-Math.PI/2);
    put(green,g);
    const angle=a+tau/16;
    bar(brass,polar(angle,.406,.097),polar(angle,.406,.133),.041,.041,6);
    bar(seal,polar(angle,.406,.13),polar(angle,.406,.151),.024,.024,8);
  }
  lathe(green,[.24,.548],[.29,.562],[.301,.597],[.301,.641],[.276,.666],[.238,.681],[.238,.859],[.263,.88],[.263,.922],[.245,.94],[0,.94]);
  ring(brass,.297,.624,.015);
  ring(worn,.244,.913,.017);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    bar(iron,polar(a,.232,.772),polar(a,.254,.772),.036,.036,8);
    bar(brass,polar(a,.25,.772),polar(a,.272,.772),.023,.023,6);
  }
  // Tapered lower mast and painted topmast, joined just below the yard.
  bar(spar,V(0,.929,0),V(0,5.63,0),.189,.125,28);
  bar(cream,V(0,5.615,0),V(0,7.785,0),.129,.075,24);
  for(const [h,r,w] of [[1.04,.19,.085],[1.318,.195,.19],[2.17,.179,.062],[4.776,.152,.118],[5.397,.153,.128],[5.777,.145,.089],[6.989,.116,.129],[7.63,.103,.08]]){
    cylinder(iron,r,h,w);
    ring(brass,r,h+w*.36,.008,22);
  }
  lathe(iron,[0,7.688],[.09,7.688],[.119,7.709],[.129,7.74],[.125,7.779],[.086,7.796],[.067,7.864],[0,7.864]);
  ring(worn,.118,7.763,.015,22);
  peg(worn,V(0,7.952,0),.136,20);

  // Belaying rack and bronze pins. Each loose tail hangs in an oval coil.
  board(block,V(0,1.326,.138),1.365,.101,.185);
  board(spar,V(0,1.368,.138),1.398,.049,.199);
  board(green,V(0,1.324,.236),1.378,.036,.01);
  for(const j of [-1,1]){
    board(iron,V(j*.646,1.337,.138),.065,.125,.206);
    board(iron,V(j*.221,1.337,.138),.059,.126,.206);
    bar(iron,V(j*.164,1.045,.068),V(j*.59,1.292,.146),.031);
    for(const i of [.34,.54]){
      bar(brass,V(j*i,1.164,.148),V(j*i,1.529,.148),.016,.025);
      peg(worn,V(j*i,1.521,.148),.039,8);
    }
    for(let i=0;i<3;i++){
      const p=[];
      for(let k=0;k<16;k++){
        const t=k*tau/16;
        p.push(V(j*(.527+.096*Math.cos(t)+.009*Math.sin(2*t+i)),1.094+(.335-i*.018)*Math.sin(t),.26+i*.019-.101*Math.max(0,Math.sin(t))**8));
      }
      line(cord,p,.012,24,6,true);
    }
    line(cord,[V(j*.548,1.39,.137),V(j*.588,1.404,.209),V(j*.5,1.36,.294),V(j*.457,1.323,.281),V(j*.513,1.27,.305),V(j*.633,1.028,.28)],.013,14);
  }

  // Iron jaws, tapered yard, topping lifts, sheaves and paired halyards.
  const yardY=5.608, top=5.354, bottom=1.42;
  board(iron,V(0,5.61,-.119),.402,.266,.18);
  for(const j of [-1,1]){
    bar(cream,V(0,yardY,-.146),V(j*2.331,yardY,-.146),.113,.07,20);
    bar(green,V(j*.184,4.812,-.076),V(j*.92,5.577,-.141),.048,.043,8);
    bar(iron,V(j*.112,4.78,-.076),V(j*.251,4.884,-.086),.063,.063,8);
    for(const [x,r,w] of [[.208,.126,.11],[.91,.11,.1],[2.056,.089,.106],[2.29,.082,.102]]){
      bar(iron,V(j*(x-w/2),yardY,-.146),V(j*(x+w/2),yardY,-.146),r,r,16);
    }
    bar(worn,V(j*2.333,yardY,-.146),V(j*2.381,yardY,-.146),.074,.051,16);
    bar(brass,V(j*.202,yardY,-.07),V(j*.202,yardY,.004),.036,.036,6);
    line(stay,[V(j*.079,7.013,-.047),V(j*.541,6.664,-.103),V(j*1.174,6.212,-.145),V(j*2.054,5.684,-.145)],.019,14);
    bar(iron,V(j*2.056,5.63,-.145),V(j*2.056,5.378,.016),.027);
    // Cheeks of the block straddle a dark bronze roller.
    bar(brass,V(j*2.056,5.395,-.166),V(j*2.056,5.395,.031),.08,.08,14);
    for(const z of [-.177,.047]){
      const g=new THREE.SphereGeometry(.095,10,6);
      g.scale(1,1.26,.29);
      put(block,g,V(j*2.056,5.403,z));
      bar(worn,V(j*2.056,5.393,z-.038),V(j*2.056,5.393,z+.038),.024,.024,8);
    }
    bar(stay,V(j*1.998,top,-.091),V(j*.343,bottom,.149),.012,.012,7);
    bar(cord,V(j*2.112,top,.036),V(j*.541,bottom,.161),.016,.016,7);
  }
  bar(brass,V(.047,7.735,0),V(.169,7.735,.134),.022);
  bar(cord,V(.169,7.735,.134),V(.227,1.394,.205),.013,.013,7);
  peg(brass,V(.169,7.735,.134),.037,8);

  // Double-sided sewn bunting. Each flag has its own wind phase. The shape
  // of the fly follows the folds, while its hoist stays on the running line.
  const canvasColors = {ruby:'#ce3526',blue:'#155995',ivory:'#fff1ce',yellow:'#efaa22'};
  const cloth={};
  for(const [name,color] of Object.entries(canvasColors)) {
    cloth[name]=finish('Dyed canvas '+name,color,0,.91,{side:THREE.DoubleSide,vertexColors:true});
  }
  function signal(code,side,height,width,drop,phase){
    const nx=code==='O'?20:24,ny=code==='O'?20:16;
    function hoist(v){
      const y=height-drop*v;
      if(side===0){
        const t=(7.735-y)/(7.735-1.394);
        return V(.169+.058*t,y,.134+t*.071);
      }
      const t=(top-y)/(top-bottom);
      return V(side*(2.112-1.571*t),y,.036+.125*t);
    }
    function clothPoint(u,v){
      const start=hoist(v);
      const fly=code==='B'?1-.315*(1-Math.abs(v*2-1)):1;
      const f=u*fly;
      const wave=f*6.95+v*1.24+phase;
      const w1=Math.sin(wave),w2=Math.sin(wave*1.76-v*2.8);
      start.x+=.027+width*f*(.932+.024*Math.sin(wave+.7));
      start.y+=width*f*(-.067-.069*Math.sin(tau*u+.88*phase)+.036*Math.cos(2*wave));
      start.z+=width*(.164*f+.126*w1*Math.sin(f*2.48)+.041*w2*f+.038*Math.sin(v*8+.72*phase)*f);
      return start;
    }
    function pattern(u,v) {
      if(code==='B')return 'ruby';
      if(code==='P')return u>.25&&u<.75&&v>.25&&v<.75?'ivory':'blue';
      if(code==='O')return u>v?'ruby':'yellow';
      if(code==='K')return u<.5?'yellow':'blue';
      return (u<.5)===(v<.5)?'ruby':'ivory';
    }
    const vertices=[], faces=[];
    for(let j=0;j<=ny;j++){
      for(let i=0;i<=nx;i++){
        const p=clothPoint(i/nx,j/ny);
        vertices.push(...p.toArray());
      }
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const k=j*(nx+1)+i;
      faces.push(k,k+nx+1,k+nx+2,k,k+nx+2,k+1);
    }
    const sheet=new THREE.BufferGeometry();
    sheet.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    sheet.setIndex(faces);
    sheet.computeVertexNormals();
    const pieces={};
    for(let k=0;k<faces.length;k+=3) {
      const indices=faces.slice(k,k+3);
      const uv=indices.map(i=>[(i%(nx+1))/nx,Math.floor(i/(nx+1))/ny]);
      const name=pattern(uv.reduce((s,p)=>s+p[0]/3,0),uv.reduce((s,p)=>s+p[1]/3,0));
      if(!pieces[name])pieces[name]={position:[],normal:[],uv:[],color:[]};
      const dst=pieces[name];
      for(let j=0;j<3;j++){
        const i=indices[j],[u,v]=uv[j];
        const shade=(.954+.028*Math.sin(10*u+v*5.3+phase)+.023*Math.sin(14*v+phase)-.135*Math.pow(1-u,7))*(u===1||v===0||v===1?.855:1);
        dst.position.push(vertices[i*3],vertices[i*3+1],vertices[i*3+2]);
        dst.normal.push(...V().fromBufferAttribute(sheet.attributes.normal,i).toArray());
        dst.uv.push(u,1-v);
        dst.color.push(shade,shade,shade*.99);
      }
    }
    for(const [name,data] of Object.entries(pieces)){
      const g=new THREE.BufferGeometry();
      for(const [key,values] of Object.entries(data))g.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
      put(cloth[name],g);
    }
    bar(tape,clothPoint(0,0),clothPoint(0,1),.021,.021,7);
    for(const v of [0,1]){
      bar(brass,hoist(v),clothPoint(0,v).add(V(.033,0,0)),.023,.023,7);
      peg(worn,hoist(v),.03,7);
    }
  }
  signal('B',0,7.596,2.104,1.207,.12);
  signal('P',-1,5.194,1.284,.977,1.12);
  signal('O',-1,3.948,1.064,.914,2.24);
  signal('K',1,5.077,1.243,.99,2.71);
  signal('U',1,3.805,1.151,.888,.6);
  for(const [mat,parts] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    mast.add(mesh);
  }
  return mast;
}
