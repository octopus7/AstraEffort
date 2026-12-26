import * as THREE from 'three';

// 삼단 찬장 • freestanding, centred between the four feet at Y = 0.
// A closed lower press and two open tiers with a shallow plate stop.
export const view = [.397,.202,1];

export function createProp() {
  const cupboard=new THREE.Group();
  cupboard.name='삼단 찬장';
  const {cos,sin,PI}=Math;
  const tau=2*PI, vec=(...a)=>new THREE.Vector3(...a), rgb=v=>new THREE.Color(v);
  let seed=388042;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+rnd()*(b-a);
  const finish=[];
  function surface(name,roughness,metalness=0,map=null) {
    const material = new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    const b={p:[],uv:[],color:[],index:[],material};
    finish.push(b);
    return b;
  }
  // Long, broken brush strokes with wide arcs of latewood. The boards
  // share this neutral grain, each sampled from a different area.
  function grain() {
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=1024;
    const c=canvas.getContext('2d');
    c.fillStyle='#fffdf5';c.fillRect(0,0,512,1024);
    for(let n=0;n<450;n++){
      const start=range(-420,1010),x=range(-24,533);
      const w=n<70?range(5.5,22):range(.7,3.1);
      const len=range(36,770);
      c.beginPath();
      for(const side of [1,-1])for(let j=0;j<=22;j++){
        const t=side===1?j/22:1-j/22,y=start+len*t;
        const u=x+5*sin(.011*y+.06*x)+2.3*sin(.021*y+.009*x)+1.5*cos(.057*y+.083*x);
        c.lineTo(u+side*.5*w*sin(PI*t)*range(.68,1.21),y);
      }
      c.closePath();
      c.fillStyle=n<70?'#a59886':rnd()<.7?'#755949':'#b09974';
      c.globalAlpha=n<70?range(.09,.18):range(.08,.32);
      c.fill();
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Dragged brush wood grain';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4;
    return tex;
  }
  const wood=surface('Worn dairy blue paint and honey oak',.7,0,grain());
  const ceramic=surface('Tin-glazed cream stoneware with blue slip',.32);
  const clay=surface('Iron red glazed earthenware',.39);
  const metal=surface('Burnished brass and dark hinge iron',.36,.61);
  const teal=0x2c6c70, light=0x438989, shade=0x21565d, recess=0x14323a;
  const oak=0xb16a34,honey=0xd18b47, walnut=0x77422a;
  const brass=0xd99a44, dark=0x66402b;
  function vert(g,x,y,z,tone,l,u,v) {
    g.p.push(x,y,z);
    const c=rgb(tone);
    g.color.push(c.r*l,c.g*l,c.b*l);
    g.uv.push(u,v);
  }
  function quad(b,a,c,d,e){b.index.push(a,c,d,a,d,e);}
  function place(x,y,z,a,b,c,axis) {
    if(axis==='side')return [x+c,y+b,z-a];
    if(axis==='top') return [x+a,y+c,z-b];
    return [x+a,y+b,z+c];
  }
  // A small chamfer on all twelve arrises, with a well-worn bright edge.
  function board(x,y,z,w,h,d,tone,rad=.005,axis='front',batch=wood) {
    let a=w*.5,b=h*.5,c=d*.5;
    if(axis==='side') [a,c]=[c,a];
    if(axis==='top') [b,c]=[c,b];
    const r=Math.min(rad,.74*a,.74*b,.75*c),cut=r*1.45;
    const offset=rnd(), start=rnd();
    function corner(i,inset) {
      const dx=a-inset,dy=b-inset,k=Math.min(dx*.65,dy*.65,cut-inset*.51);
      return [[-dx+k,-dy],[dx-k,-dy],[dx,-dy+k],[dx,dy-k],
        [dx-k,dy],[-dx+k,dy],[-dx,dy-k],[-dx,-dy+k]][i%8];
    }
    const write=(u,v,q,l)=>{
      const grainU=a>b?v:u,grainV=a>b?u:v;
      vert(batch,...place(x,y,z,u,v,q,axis),tone,l*(.95+.06*v/b),
        offset+grainU*2.6+q*.94,start+grainV*.72+q*.83);
    };
    for(const f of [-1,1]){
      const base=batch.p.length/3;
      write(0,0,c*f,1.04);
      for(let j=0;j<8;j++){
        write(...corner(j,r),c*f,.87+.085*rnd());
        const first=base+1+j,next=base+1+(j+1)%8;
        batch.index.push(base,f===1?first:next,f===1?next:first);
      }
    }
    for(let j=0;j<8;j++) {
      const values=[[-c,r,1.05],[-c+r,0,.80],[c-r,0,.89],[c,r,1.24]];
      for(let k=0;k<4;k++){
        const [q,i,l]=values[k],u=batch.p.length/3;
        write(...corner(j,i),q,l);write(...corner(j+1,i),q,l);
        if(k)quad(batch,u-2,u-1,u+1,u);
      }
    }
  }
  function carved(points,x,y,z,d,tone,axis='front',bevel=.0035) {
    const shape=new THREE.Shape();
    shape.moveTo(...points[0]);
    for(const pt of points.slice(1)){
      if(pt.length===2)shape.lineTo(...pt);
      else shape.bezierCurveTo(...pt);
    }
    shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{
      depth:d-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:5
    });
    const p=geo.attributes.position,n=geo.attributes.normal;
    const offset=rnd();
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),h=p.getZ(i)-d*.5+bevel;
      const l=Math.abs(n.getZ(i))>.93?1:.84+n.getY(i)*.21+Math.abs(n.getZ(i))*.35;
      wood.index.push(wood.p.length/3);
      vert(wood,...place(x,y,z,a,b,h,axis),tone,l,offset+b*2.2+h,a*.83+h*.54);
    }
    geo.dispose();
  }
  // Turned sections travel from the foot, over the lip and back to the
  // bottom of the basin. Tilt rotates the local vertical into the front.
  function turned(batch,x,y,z,profile,n,tilt=0,spout=false) {
    const k=batch.p.length/3;
    for(let j=0;j<profile.length;j++) {
      const [rad,h,c,extension=0]=profile[j];
      for(let i=0;i<=n;i++){
        const angle=tau*i/n,delta=spout?Math.max(0,-cos(angle))**10:0;
        const r=rad+extension*delta, t=h+delta*extension*.4,localZ=-r*sin(angle);
        const a=r*cos(angle),b=t*cos(tilt)-localZ*sin(tilt),q=t*sin(tilt)+localZ*cos(tilt);
        vert(batch,x+a,y+b,z+q,c,1+.052*cos(angle*3+h*19),i/n,j/(profile.length-1));
        if(i&&j){
          const d=k+j*(n+1)+i;
          quad(batch,d-n-2,d-n-1,d,d-1);
        }
      }
    }
  }
  function loop(batch,pts,r,tone,closed=false) {
    const path=new THREE.CatmullRomCurve3(pts.map(p=>vec(...p)),closed);
    const geom=new THREE.TubeGeometry(path,closed?22:14,r,7,closed);
    const pos=geom.attributes.position,uv=geom.attributes.uv,k=batch.p.length/3;
    for(let j=0;j<pos.count;j++){
      vert(batch,pos.getX(j),pos.getY(j),pos.getZ(j),tone,1+.14*sin(uv.getX(j)*tau),uv.getX(j),uv.getY(j));
    }
    for(const idx of geom.index.array)batch.index.push(k+idx);
    geom.dispose();
  }

  // Bracket feet and arched apron, with a stepped base moulding.
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      board(.544*s,.052,.182*f,.119,.104,.093,shade,.009);
      board(.544*s,.023,.182*f,.132,.041,.108,teal,.006);
    }
    carved([[-.587,.031],[-.496,.031],[-.454,.031,-.459,.076,-.413,.076],
      [-.31,.076],[.31,.076],[.413,.076],[.459,.076,.454,.031,.496,.031],
      [.587,.031],[.587,.118],[-.587,.118]],0,0,.205*s,.037,teal);
  }
  board(0,.12,0,1.282,.054,.512,teal,.009,'top');
  board(0,.152,0,1.249,.019,.488,light,.004,'top');
  board(0,.406,-.024,1.16,.493,.405,recess,.008);

  // Rail-and-stile cupboard doors, proud raised panels and drop rings.
  for(const sign of [-1,1]){
    const x=sign*.281;
    board(sign*.59,.406,.004,.067,.496,.461,teal,.006,'side');
    board(sign*.624,.404,-.009,.014,.373,.339,shade,.005,'side');
    board(sign*.633,.404,-.009,.018,.336,.303,light,.007,'side');
    board(sign*.632,.405,.195,.018,.468,.052,teal,.003,'side');
    board(sign*.632,.405,-.204,.018,.468,.052,teal,.003,'side');
    board(x,.405,.207,.534,.469,.043,shade,.006);
    board(x,.405,.229,.418,.368,.021,light,.005);
    board(x,.405,.242,.397,.342,.016,shade,.005);
    board(x,.405,.25,.359,.309,.02,teal,.007);
    for(const s of [-1,1]){
      board(x+s*.235,.405,.237,.067,.472,.042,teal,.004);
      board(x,.405+s*.204,.237,.401,.064,.042,teal,.004);
      const y=.405+s*.142;
      board(sign*.551,y,.261,.092,.027,.009,dark,.003,'front',metal);
      turned(metal,sign*.555,y-.026,.265,
        [[.001,0,dark],[.011,.002,brass],[.009,.006,dark],[.009,.044,brass],
         [.011,.048,brass],[.001,.052,dark]],9);
      for(const p of [-1,1])turned(metal,sign*.55+p*.028,y,.264,
        [[.005,0,dark],[.006,.003,brass],[.0004,.005,brass]],8,PI*.5);
    }
    const px=sign*.077;
    turned(metal,px,.449,.257,[[.028,0,dark],[.028,.004,brass],[.025,.008,brass],
      [.017,.009,dark],[.014,.013,brass],[.008,.026,dark],[.013,.032,brass],
      [.01,.039,brass],[.001,.041,0xffde88]],16,PI*.5);
    const points=[];
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      points.push([px+.031*sin(a),.414+.034*cos(a),.2835-.005*cos(a)]);
    }
    loop(metal,points,.0058,brass,true);
  }

  // Recessed back boards, side standards and two separate shelf ledges.
  board(0,.659,0,1.265,.041,.493,shade,.005,'top');
  board(0,.686,.009,1.313,.034,.542,walnut,.005,'top');
  board(0,.706,.009,1.342,.039,.567,oak,.008,'top');
  board(0,.705,.293,1.298,.013,.008,honey,.002);
  board(0,.404,-.231,1.156,.493,.024,shade,.004);
  for(let i=0;i<9;i++){
    const tint=[0x693724,0x71402b,0x713c23,0x794332][i%4];
    board((i-4)*.129,.405,-.244,.128,.484,.008,tint,.002);
    board((i-4)*.129,1.149,-.212,.128,.857,.038,tint,.004);
  }
  for(const sign of [-1,1]){
    const x=.588*sign;
    board(x,1.142,-.052,.061,.84,.37,teal,.007,'side');
    board(x,1.143,.133,.069,.835,.049,light,.006);
    board(x,1.143,-.219,.076,.83,.046,teal,.005);
    board(sign*.618,1.141,-.046,.013,.712,.266,shade,.004,'side');
    board(sign*.626,1.141,-.046,.016,.682,.237,teal,.005,'side');
    carved([[-.234,.731],[-.234,.76],[-.234,.825,-.162,.81,-.15,.951],
      [-.103,.951],[-.098,.731]],x,0,0,.061,teal,'side');
    for(const y of [.75,1.491]){
      board(x,y,.132,.082,.044,.061,teal,.004);
      board(x,y+.026,.132,.076,.013,.058,honey,.002);
    }
  }
  board(0,1.114,-.018,1.133,.04,.36,walnut,.004,'top');
  board(0,1.136,-.009,1.145,.035,.391,oak,.006,'top');
  board(0,1.135,.186,1.141,.012,.011,honey,.003);
  // Cut in one piece with a shallow double curve at either end.
  carved([[-.554,1.416],[-.519,1.416],[-.498,1.461,-.483,1.487,-.404,1.487],
    [-.29,1.487],[-.192,1.487,-.205,1.513,0,1.513],
    [.205,1.513,.192,1.487,.29,1.487],[.404,1.487],
    [.483,1.487,.498,1.461,.519,1.416],[.554,1.416],[.554,1.554],[-.554,1.554]],
    0,0,.122,.038,teal);
  board(0,1.557,-.033,1.268,.045,.424,shade,.007,'top');
  board(0,1.587,-.033,1.306,.031,.465,oak,.006,'top');
  board(0,1.61,-.033,1.342,.036,.494,honey,.007,'top');
  board(0,1.561,.185,1.262,.012,.014,light,.002);

  const cream=0xdec590,milk=0xeadcb1,slip=0x21436a,blue=0x397c97,base=0xaa7945;
  function dish(x,y,z,r,a=0) {
    const scale=r/.143;
    turned(ceramic,x,y,z,[
      [.0003,.006,base],[.052,.006,cream],[.054,.001,base],[.059,.001,base],
      [.063,.007,cream],[.093,.012,cream],[.132,.03,cream],[.143,.033,slip],
      [.143,.037,blue],[.139,.04,milk],[.134,.04,cream],[.131,.039,slip],
      [.121,.037,slip],[.118,.035,milk],[.1,.026,cream],[.09,.021,milk],
      [.086,.02,blue],[.084,.019,blue],[.08,.018,cream],[.068,.017,milk],[.0002,.017,cream]
    ].map(([w,h,c])=>[w*scale,h*scale,c]),30,a);
    // Eight small brush dabs on the display plates, on the flat well.
    if(a>0) {
      for(let i=0;i<8;i++) {
        const angle=i*PI/4+.06*sin(i),w=.012*scale;
        const k=ceramic.p.length/3;
        const pts=[[.013,0],[.029,-.67],[.043,-1],[.057,0],[.042,.87],[.031,.65]];
        for(const [u,v] of pts) {
          const dx=u*scale*cos(angle)-w*v*sin(angle),dv=u*scale*sin(angle)+w*v*cos(angle);
          const h=.0173*scale;
          vert(ceramic,x+dx,y+h*cos(a)+dv*sin(a),z+h*sin(a)-dv*cos(a),
            i%2?blue:slip,.92+.2*v,.5+dx*5,.5+dv*5);
        }
        for(let j=1;j<5;j++)ceramic.index.push(k,k+j,k+j+1);
      }
      turned(ceramic,x,y,z,[[.010*scale,.0172*scale,slip],
        [.009*scale,.0174*scale,blue],[.0002,.0174*scale,slip]],12,a);
    }
  }
  // Three plates lean against the tongue-and-groove back.
  for(const i of [-1,0,1]){
    const r=i===0?.154:.135, t=1.36;
    dish(.325*i,1.1535+r*(sin(t)-.23*cos(t)),-.179,r,t);
    board(.325*i,1.163,-.1,.125,.018,.032,walnut,.003);
  }
  board(0,1.193,-.065,1.128,.026,.032,oak,.004);
  for(const i of [-1,1])board(i*.19,1.179,-.065,.033,.051,.044,honey,.004);

  // Nested shallow bowls over a pair of matching side plates.
  for(let j=0;j<2;j++)dish(-.355+.003*j,.7255+j*.022,.021,.129);
  for(let i=0;i<3;i++){
    const r=.101-i*.004,h=.079;
    turned(ceramic,-.348+.002*i,.77+i*.036,.022,[
      [.001,0,base],[.43*r,0,cream],[.46*r,.008,cream],[.66*r,.015,cream],
      [.83*r,.03,milk],[.93*r,.049,cream],[.972*r,.062,slip],[.994*r,.069,blue],
      [r,h-.004,cream],[r,h,milk],[r-.007,h,milk],[r-.01,h-.007,slip],
      [r-.017,.046,cream],[r-.03,.03,cream],[.036,.016,milk],[.0002,.016,cream]
    ],24);
  }
  // A wheel-thrown pitcher with an integral lip and pulled strap handle.
  const sienna=0x9f4124, rust=0xbc542b, glow=0xd9773b;
  const pitcherX=.285, shelf=.7255;
  turned(clay,pitcherX,shelf,.0,[
    [.0002,.001,walnut],[.07,.001,walnut],[.077,.007,sienna],[.075,.019,sienna],
    [.1,.045,rust],[.118,.085,rust],[.121,.126,rust],[.115,.156,glow],
    [.113,.165,cream],[.109,.173,cream],[.107,.18,rust],[.104,.186,cream],
    [.098,.195,cream],[.092,.2,rust],[.076,.216,sienna],[.064,.235,sienna],
    [.062,.257,rust],[.067,.275,rust,.008],[.078,.286,glow,.017],
    [.077,.297,glow,.028],[.068,.301,cream,.027],[.062,.294,walnut,.022],
    [.056,.267,walnut],[.051,.231,0x552827],[.0002,.213,0x412329]
  ],32,0,true);
  loop(clay,[[pitcherX+.053,.981,.0],[pitcherX+.134,.983,.0],[pitcherX+.174,.936,.0],
    [pitcherX+.164,.878,.0],[pitcherX+.112,.825,.0]],.0156,rust);
  for(const [x,z,turn] of [[.046,-.064,-1],[-.05,.088,1]]) {
    turned(ceramic,x,shelf,z,[
      [.0003,0,base],[.038,0,base],[.043,.008,slip],[.047,.015,blue],
      [.052,.035,milk],[.053,.085,cream],[.054,.093,slip],[.055,.1,blue],
      [.055,.109,milk],[.05,.11,milk],[.048,.102,cream],[.043,.039,cream],
      [.031,.016,cream],[.0002,.016,base]
    ],20);
    loop(ceramic,[[x+.047*turn,.815,z],[x+.081*turn,.811,z],
      [x+.082*turn,.775,z],[x+.046*turn,.753,z]],.0074,cream);
  }
  for(const b of finish) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setIndex(b.index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    cupboard.add(mesh);
  }
  return cupboard;
}
