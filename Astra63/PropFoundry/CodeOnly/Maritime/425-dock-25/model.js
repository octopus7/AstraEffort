import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.39,.23,1];

export function createProp(){
  const stand=new THREE.Group();
  stand.name='Quayside cork life ring and heaving line';
  const {sin,cos,PI,abs,max}=Math,TAU=2*PI;
  const V=(...p)=>new THREE.Vector3(...p),up=V(0,1,0);
  const batches=new Map();
  function pigment(name,color,roughness=.68,metalness=.02){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const red=pigment('Vermilion painted cork canvas',0xd94628,.79),ivory=pigment('Sailcloth bindings',0xffeac1,.86),
    seam=pigment('Red canvas piping',0xa72d20),flax=pigment('Flax stitching',0xc08b55),
    jade=pigment('Cast seawall green',0x205454,.54,.42),light=pigment('Worn green enamel',0x34736e,.5,.35),
    shade=pigment('Recessed castings',0x143738,.65,.36),iron=pigment('Wrought bracket',0x33454b,.55,.58),
    bronze=pigment('Dark gunmetal',0x94613d,.49,.56),brass=pigment('Burnished brass edges',0xe3a553,.39,.69),
    oak=pigment('Oiled oak tenon',0x9a512e,.61),brown=pigment('Waxed leather',0x793a22,.67),
    leather=pigment('Harness leather piping',0xb56632,.57),hemp=pigment('Manila line',0xc48a4f,.84),
    straw=pigment('Twisted sisal',0xe4b774,.83),buff=pigment('Bleached line fibres',0xffd690,.8);
  function add(m,g,p=[0,0,0],q=null){
    if(q instanceof THREE.Quaternion)g.applyQuaternion(q);
    else if(q)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p);
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,p,size,r=0,q=null){
    add(m,r?new RoundedBoxGeometry(...size,1,r):new THREE.BoxGeometry(...size),p,q);
  }
  function rod(m,a,b,r,R=r,n=10){
    const d=V(...b).sub(V(...a));
    add(m,new THREE.CylinderGeometry(R,r,d.length(),n),d.clone().multiplyScalar(.5).add(V(...a)).toArray(),
      new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function loop(m,p,r,d,n=[0,0,1],N=14){
    add(m,new THREE.TorusGeometry(r,d,6,N),p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...n).normalize()));
  }
  function cord(m,points,r,res=16,sides=7,closed=false){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed);
    add(m,new THREE.TubeGeometry(path,res,r,sides,closed));
  }
  function sheet(m,rows,wrap=false){
    const n=rows[0].length,I=[],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-(wrap?0:1);i++){
      const a=j*n+i,b=j*n+(i+1)%n;I.push(a,b,b+n,a,b+n,a+n);
    }
    g.setIndex(I);g.computeVertexNormals();add(m,g);
  }
  // The cork core is covered with sewn gores. A slight irregularity remains along the stuffing.
  const Y=1.287,Z=.078,R=.365,r=.092,arc=PI/4;
  function point(t,k,b=0){
    const size=r+b+.00094*cos(16*t+1.7*k)+.00071*sin(9*k+7*t),
      d=R+size*cos(k);
    return [d*cos(t),Y+d*sin(t),Z+size*.878*sin(k)];
  }
  const cross=(t,b=0)=>Array.from({length:20},(_,j)=>point(t,-j*TAU/20,b));
  function rib(m,t,b,w){
    cord(m,Array.from({length:20},(_,j)=>point(t,j*TAU/20,b)),w,20,5,true);
  }
  // Circumferentially spaced running stitches with broad gaps for the thicker piping.
  function stitches(t){
    for(let j=0;j<24;j++){
      const k=TAU*j/24;
      sheet(flax,[[point(t-.005,k,.0048),point(t-.005,k+.132,.0048)],
        [point(t+.005,k,.0048),point(t+.005,k+.132,.0048)]].reverse());
    }
  }
  function along(t,d,z=Z,offset=0){
    return [d*cos(t)-offset*sin(t),Y+d*sin(t)+offset*cos(t),z];
  }
  for(let j=0;j<4;j++){
    const a=arc+j*2*arc,b=.293;
    const panel=Array.from({length:23},(_,i)=>cross(a+b+(2*arc-2*b)*i/22));
    sheet(red,panel,true);
    sheet(ivory,[cross(a-b,-.0005),...Array.from({length:13},(_,i)=>cross(a-b+2*b*i/12,.0038-.0013*cos(2*PI*i/12))),cross(a+b,-.0005)],true);
    for(const s of [-1,1]){
      rib(seam,a+s*(b+.004),.0016,.0038);
      rib(ivory,a+s*(b-.011),.0041,.0029);
      stitches(a+s*(b-.033));
    }
    // Folded grab-line keepers with a riveted tab over both faces of the belt.
    const tangent=[-sin(a),cos(a),0];
    loop(leather,along(a,.476),.021,.0086,tangent,14);
    for(const s of [-1,1]){
      const P=(d,z,o)=>along(a,d,Z+s*z,o);
      const path=[[.401,.081],[.428,.066],[.451,.042],[.474,.026]];
      const panel=path.map(([d,z])=>[P(d,z,.026*s),P(d,z,-.026*s)]);
      sheet(leather,panel);
      for(const m of [-1,1])cord(brown,path.map(([d,z])=>P(d,z,.026*m)),.0038,6,5);
      rod(bronze,P(.412,.072,0),P(.414,.081,0),.016,.015,10);
      rod(brass,P(.414,.081,0),P(.415,.085,0),.009,.008,8);
    }
    // Three continuous laid strands, each following the actual bight through its ferrules.
    for(let k=0;k<3;k++){
      const p=Array.from({length:65},(_,i)=>{
        const u=i/64,t=a+u*2*arc,w=sin(PI*u),twist=u*TAU*13+k*TAU/3;
        const sag=.476+w*(.057-.024*sin(t));
        return along(t,sag+.0064*cos(twist),Z+.0064*sin(twist)+.008*w);
      });
      cord([straw,hemp,buff][k],p,.0081,64,5);
    }
  }
  // Tapered pedestal, bead moulding and sockets cast as a single iron foot.
  const postZ=-.094;
  function base(m,list,N=12){
    sheet(m,list.map(([y,w,h])=>Array.from({length:N},(_,j)=>{
      const a=(j+.5)*TAU/N;return [w*sin(a),y,postZ+h*cos(a)];
    })),true);
  }
  base(shade,[[0,.001,.001],[0,.232,.207],[.011,.249,.222],[.037,.249,.222],[.044,.24,.214]]);
  base(light,[[.044,.24,.214],[.051,.232,.206],[.054,.187,.17]]);
  base(jade,[[.054,.187,.17],[.065,.162,.144],[.081,.144,.127],[.112,.117,.111],[.139,.108,.101],[.155,.108,.101]]);
  base(brass,[[.155,.108,.101],[.159,.115,.108],[.178,.115,.108],[.183,.108,.101]]);
  base(light,[[.183,.108,.101],[.202,.102,.096],[.231,.094,.09],[.243,.082,.08],[.243,.001,.001]]);
  for(let j=0;j<6;j++){
    const t=j*PI/3,x=.201*sin(t),z=postZ+.179*cos(t);
    rod(iron,[x,.05,z],[x,.063,z],.024,.023,12);
    rod(brass,[x,.062,z],[x,.084,z],.016,.015,6);
  }
  block(jade,[0,.909,postZ],[.122,1.382,.119],.015);
  for(const s of [-1,1]){
    block(shade,[s*.061,.464,postZ],[.005,.389,.068],.002);
    block(light,[s*.065,.465,postZ],[.007,.359,.047],.003);
    block(oak,[0,1.231,postZ+s*.059],[.077,.669,.008],.003);
    for(const y of [1.092,1.424]){
      rod(bronze,[0,y,postZ+s*.056],[0,y,postZ+s*.066],.018,.018,12);
      rod(brass,[0,y,postZ+s*.066],[0,y,postZ+s*.073],.012,.011,6);
    }
    for(let j=0;j<6;j++){
      const row=Array.from({length:10},(_,k)=>{
        const y=1.027+.051*j+.017*k,x=.009*(j-2.5)+.0029*cos(y*39+2.5*j);
        const d=.0001+.00141*sin(k*PI/9);
        return [[x-s*d,y,postZ+s*.0635],[x+s*d,y,postZ+s*.0635]];
      });
      sheet(j%3===0?leather:brown,row);
    }
    for(const z of [-.042,.042]){
      rod(light,[s*.049,.246,postZ+z],[s*.049,1.565,postZ+z],.013,.013,8);
    }
  }
  for(const y of [.245,.687,.804,1.495,1.578]){
    block(light,[0,y,postZ],[.159,.058,.15],.012);
    block(brass,[0,y+.009,postZ],[.164,.012,.156],.005);
  }
  // Outrigger stays and rolled brass cradles hold the buoy clear of the post.
  for(const s of [-1,1]){
    const angle=-PI/2+s*.480, anchor=along(angle,.467,-.064);
    const A=[s*.044,.752,postZ],B=[s*.138,.804,postZ],C=[anchor[0],anchor[1],postZ];
    cord(jade,[A,B,C],.033,9,8);
    cord(light,[[s*.044,.802,postZ],[s*.143,.849,postZ],[C[0],C[1],postZ]],.017,9,7);
    rod(iron,[C[0],C[1],postZ-.012],anchor,.035,.032,10);
    rod(bronze,[C[0],C[1],-.128],[C[0],C[1],-.104],.025,.025,10);
    const cradle=[anchor,along(angle,.479,-.012),along(angle,.479,.084),along(angle,.474,.147),along(angle,.438,.199),along(angle,.389,.198)];
    cord(brass,cradle,.019,15,8);
    cord(brown,cradle.slice(2,5),.0201,7,8);
    const [x,y,z]=cradle[5];
    rod(bronze,[x,y,z-.012],[x,y,z+.009],.025,.026,12);
    rod(brass,[x,y,z+.009],[x,y,z+.016],.016,.012,8);
  }
  // Releasable leather upper retaining strap with a single brass stud.
  const profile=[[1.541,-.09],[1.678,-.088],[1.736,-.044],[1.763,.039],[1.757,.11],[1.719,.158],[1.66,.176],[1.60,.174]];
  const strap=profile.map(([y,z])=>[[.035,y,z],[-.035,y,z]]);
  sheet(brown,strap);
  sheet(brown,strap.map(path=>path.map(([x,y,z])=>[-x,y-.008,z-.002])));
  for(const s of [-1,1])cord(leather,profile.map(([y,z])=>[s*.034,y,z]),.0058,16,6);
  rod(bronze,[0,1.64,.168],[0,1.64,.181],.024,.023,16);
  rod(brass,[0,1.64,.181],[0,1.64,.189],.016,.014,10);
  rod(iron,[0,1.594,postZ-.075],[0,1.594,postZ+.043],.033,.033,14);
  rod(brass,[0,1.594,postZ-.086],[0,1.594,postZ-.071],.022,.023,6);
  // Cleat and heaving-line hank below the float. Turns pass round the horn and are seized together.
  block(iron,[0,.677,.005],[.091,.122,.141],.017);
  cord(brass,[[-.154,.715,.09],[-.081,.678,.09],[0,.677,.09],[.081,.678,.09],[.154,.715,.09]],.021,14,8);
  for(const s of [-1,1])rod(bronze,[.144*s,.706,.09],[.162*s,.715,.09],.025,.022,10);
  for(let j=0;j<6;j++){
    const w=.081+.011*cos(j*1.817),h=.431+.015*j,Zc=.038+j*.017;
    const turn=[[0,.719,Zc],[w*.79,.704,Zc],[.064,.634,Zc+.014],[.049,.557,Zc+.009],
      [w,.452,Zc+.019],[w+.013,.789-h,Zc+.016],[w*.72,.731-h,Zc+.009],[0,.714-h,Zc],
      [-w*.75,.732-h,Zc-.016],[-w-.015,.792-h,Zc-.017],[-w,.455,Zc-.014],[-.049,.56,Zc],[-.069,.648,Zc],[-w*.89,.699,Zc]];
    cord(j%2?hemp:straw,turn,.0119,36,6,true);
  }
  for(let j=0;j<4;j++){
    const y=.544+j*.022;
    cord(j%2?hemp:straw,Array.from({length:14},(_,i)=>[.069*cos(i*TAU/14),y+.007*cos(i*TAU/14),.088+.063*sin(i*TAU/14)]),.0112,16,6,true);
  }
  cord(straw,[[.037,.571,.151],[.106,.55,.144],[.167,.56,.114],[.237,.694,.105],[.315,.809,.117],[.341,.952,.073]],.0126,28,7);
  for(const [m,gs] of batches){
    const part=new THREE.Mesh(mergeGeometries(gs).translate(0,0,-postZ),m);part.name=m.name;stand.add(part);
  }
  return stand;
}
