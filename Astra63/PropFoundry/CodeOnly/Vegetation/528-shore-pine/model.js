import * as THREE from 'three';

// 바람에 휘어진 해송 | Pinus thunbergii. Prevailing wind from -X.
// Metres. The root collar is at the origin. Crown spread is intentionally
// offset from it, so instances can be planted right at a cliff edge.
export const view = [.245,.262,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const {sin,cos,PI}=Math, TAU=2*PI;
const sat=x=>Math.max(0,Math.min(x,1));
const lerp=(x,y,t)=>x+(y-x)*t;
const colour=x=>new THREE.Color(x);
const tint=(a,b,t)=>colour(a).lerp(colour(b),sat(t));

function canvas(name,width,height,draw) {
  if(typeof document==='undefined') return null;
  const image=document.createElement('canvas');
  image.width=width; image.height=height;
  draw(image.getContext('2d'));
  const tex=new THREE.CanvasTexture(image);
  tex.name=name;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

// Thick angular bark plates, with reddish brown revealed along a few edges.
function barkTexture(rand) {
  return canvas('Sea pine • fissured plates',512,512,c=>{
    c.fillStyle='#887781'; c.fillRect(0,0,512,512);
    c.lineJoin='round'; c.lineCap='round';
    function panel(x,y,w,h) {
      const q=rand()*.21;
      const vertices=[[.24+q,0],[.99,.064],[.93,.39],[1.09,.59],[.8,.93],
        [.52,1],[.021,.92],[.135,.54],[-.024,.38]];
      for(let pass=0;pass<3;pass++){
        c.beginPath();
        for(const [a,b] of vertices)c.lineTo(x+w*a,y+h*b+pass*1.88);
        c.closePath();
        c.fillStyle=pass===0?'#664c50':pass===1?'#e18c5c':rand()>.49?'#dfc4ac':'#c6afab';
        c.fill();
      }
      for(let i=0;i<7;i++){
        const t=rand()*.74+.14,v=rand()*.54+.12;
        c.beginPath();c.moveTo(x+w*t,y+h*v);
        c.lineTo(x+w*(t+.043),y+h*(v+.126));
        c.lineTo(x+w*(t-.04),y+h*(v+.278));
        c.strokeStyle=i%3?'#937670':'#fff0cf'; c.lineWidth=1+rand()*3;
        c.globalAlpha=.32; c.stroke(); c.globalAlpha=1;
      }
    }
    for(let i=-1;i<12;i++){
      let y=-105*rand();
      while(y<512){
        const h=40+66*rand();
        panel(i*43+rand()*8-3,y,36+rand()*6,h);
        y+=h;
      }
    }
  });
}

// Four hand-shaped fan silhouettes. All the needles grow in pairs from
// short, slightly recurved twigs, with older needles retained at the heel.
function needleTexture(rand) {
  return canvas('Pine needle fans • four ages',1024,1024,c=>{
    for(let k=0;k<4;k++){
      c.save();
      c.translate(512*(k%2),512*Math.floor(k/2));
      c.beginPath(); c.rect(6,6,500,500); c.clip();
      const stroke=(a,b,d,width,col)=>{
        c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b,...d);
        c.lineWidth=width; c.strokeStyle=col; c.stroke();
      };
      const blades=[];
      for(let i=0;i<9;i++) {
        const t=(i-4)/4, stem=[251+rand()*24,495-rand()*15];
        const end=[252+151*t+(!k?21:0),161+123*t*t+rand()*42];
        const middle=[lerp(stem[0],end[0],.59),lerp(stem[1],end[1],.42)];
        stroke(stem,middle,end,14,'#8c7972');
        for(let j=0;j<20;j++){
          const s=.097+rand()*.903,curvature=rand()*.24-.14;
          const ax=lerp(stem[0],end[0],s)+5*sin(s*4);
          const ay=lerp(stem[1],end[1],s)+9*sin(s*PI);
          const rad=.8*t+(rand()-.49)*(1.65-.82*s)+.14*(k-1.5);
          const len=(69+rand()*105)*(.87+.12*s);
          const age=s+.28*rand()-.16;
          for(let pair=0;pair<2;pair++){
            const angle=rad+pair*.128;
            const dx=len*sin(angle),dy=-len*cos(angle);
            const ease=Math.min(1,(ax-13)/Math.max(1,-dx),(495-ax)/Math.max(1,dx),(ay-14)/Math.max(1,-dy));
            blades.push({ax,ay,dx:dx*ease,dy:dy*ease,curvature,age,width:5.4+rand()*8.1});
          }
        }
      }
      blades.sort((a,b)=>a.age-b.age);
      for(const {ax,ay,dx,dy,curvature,age,width} of blades) {
        const dx1=ax+dx*.52-dy*curvature,dy1=ay+dy*.52+dx*curvature;
        const shade=Math.floor(lerp(113,247,sat(age*.83+rand()*.34)));
        c.fillStyle='rgb('+shade+','+Math.min(255,shade+6)+','+Math.min(255,shade+14)+')';
        c.beginPath(); c.moveTo(ax,ay);
        c.quadraticCurveTo(dx1-width,dy1,ax+dx,ay+dy);
        c.quadraticCurveTo(dx1+width,dy1,ax+width*.8,ay); c.closePath(); c.fill();
      }
      c.restore();
    }
  });
}

export function createProp() {
  const group=new THREE.Group(); group.name='바람에 휘어진 해송';
  let seed=345901;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bins=[];
  function bin(name,roughness,map=null,alphaTest=0){
    const material=new THREE.MeshStandardMaterial({name,roughness,map,alphaTest,
      side:THREE.DoubleSide,vertexColors:true});
    const data={material,p:[],uv:[],c:[],wind:[],index:[]};
    bins.push(data);return data;
  }
  const bark=bin('Salt-weathered pine bark',.95,barkTexture(rand));
  const sapwood=bin('Exposed heartwood and resin',.84);
  const heart=bin('Older needles • blue green',.87);
  const pine=bin('Long paired needles • jade and olive',.79,needleTexture(rand),.368);
  const buds=bin('Silver winter buds and russet scales',.75);
  function vert(b,p,c,w,u=0,v=0) {
    const i=b.p.length/3, col=c.isColor?c:colour(c);
    b.p.push(p.x,p.y,p.z);b.c.push(col.r,col.g,col.b);
    b.wind.push(sat(w));b.uv.push(u,v);
    return i;
  }
  function step(b,lo,hi,n) {
    for(let i=0;i<n;i++){
      const a=lo+i,c=hi+i;
      b.index.push(a,a+1,c+1,a,c+1,c);
    }
  }
  function stem(nodes,w0,w1,n=7,steps=nodes.length*2,dead=false,root=false) {
    const spline=new THREE.CatmullRomCurve3(nodes.map(([x,y,z])=>V(x,y,z)));
    const phase=rand()*TAU,grain=rand(),l=spline.getLength();
    const bin=dead?sapwood:bark;
    const radius=t=>{
      const x=t*(nodes.length-1),k=Math.min(Math.floor(x),nodes.length-2);
      return lerp(nodes[k][3],nodes[k+1][3],x-k);
    };
    let e=V(1,0,0),last;
    for(let j=0;j<=steps;j++) {
      const t=j/steps,P=spline.getPoint(t),d=spline.getTangent(t);
      if(Math.abs(e.dot(d))>.95)e=V(0,0,1);
      e.addScaledVector(d,-e.dot(d)).normalize();
      const f=e.clone().cross(d);
      const next=bin.p.length/3;
      for(let i=0;i<=n;i++){
        const u=i/n,a=u*TAU+t*(l*.455)+phase*.13;
        const wriggle=1+.068*sin(4*a+7*t+phase)+.053*cos(7*a-4*t);
        const normal=e.clone().multiplyScalar(cos(a)).addScaledVector(f,sin(a));
        const p=P.clone().addScaledVector(normal,radius(t)*wriggle);
        if(!j && !P.y)p.y=0;
        else if(p.y<0)p.y=0;
        const facet=.49+.28*normal.y+.19*sin(3*a+4*t)+.13*sin(a*7+t*9+phase);
        const c=dead?tint(0x724533,0xe5bd82,facet+.2*t):tint(0x483337,0xb5714e,facet);
        c.multiplyScalar((root?.83:1)*(.73+.27*sat(p.y*3.1)));
        vert(bin,p,c,lerp(w0,w1,t),u,grain+t*l/1.45);
      }
      if(!j && !P.y){
        const foot=vert(bin,P,0x30201f,0,.5,.5);
        for(let i=0;i<n;i++)bin.index.push(foot,next+i+1,next+i);
      }
      if(j)step(bin,last,next,n);
      last=next;
    }
    if(dead || root || radius(1)>.029) {
      const end=spline.getPoint(1),center=vert(bin,end,dead?0xdcb990:0x493027,w1,.5,.5);
      for(let i=0;i<n;i++)bin.index.push(last+i,last+i+1,center);
    }
    return spline;
  }
  // A braced heel with buttress roots disappearing into the rock cracks.
  const trunk=[
    [0,0,0,.454],[-.021,.244,.018,.366],[.163,.637,.044,.297],
    [.54,1.015,.105,.267],[.999,1.391,.119,.236],[1.318,1.874,.05,.222],
    [1.412,2.317,-.042,.205],[1.251,2.775,-.081,.187],[1.277,3.138,-.089,.168],
    [1.596,3.514,.006,.149],[2.03,3.755,.059,.127],[2.42,4.02,.062,.101],
    [2.697,4.327,.013,.062],[3.081,4.537,.083,.025]
  ];
  stem(trunk,0,.38,14,38);
  for(let i=0;i<9;i++){
    const a=i*TAU/9+.16, reach=.61+rand()*.53+(sin(a)<-.2?.33:0);
    const dir=(t,offset,y,r)=>[reach*t*sin(a+offset),y,reach*t*cos(a+offset),r];
    stem([dir(.09,0,.441,.212),dir(.31,.051,.195,.184),dir(.58,-.055,.094,.12),
      dir(.78,-.193,.064,.079),dir(1,.014,.012,.022)],0,0,7,8,false,true);
    if(i%2===0) stem([dir(.57,-.065,.084,.079),dir(.76,.125,.044,.045),dir(.946,.204,.011,.012)],0,0,5,4,false,true);
  }

  // Boughs on the seaward side are shorter and hooked back towards the lee.
  const limbs=[
    [[1.249,1.794,.063,.166],[1.66,1.744,.171,.146],[2.024,1.564,.285,.125],
      [2.54,1.475,.349,.108],[2.957,1.581,.358,.091],[3.375,1.797,.298,.072],
      [3.965,1.856,.156,.048],[4.594,1.979,.199,.024]],
    [[1.372,2.18,-.028,.149],[.966,2.206,-.054,.121],[.608,2.323,-.11,.104],
      [.124,2.31,-.164,.078],[-.284,2.528,-.201,.056],[-.48,2.749,-.21,.024]],
    [[1.289,2.682,-.084,.147],[1.91,2.555,-.418,.119],[2.476,2.613,-.541,.106],
      [2.89,2.81,-.652,.092],[3.346,2.94,-.546,.077],[3.977,3.038,-.397,.048],
      [4.599,3.012,-.24,.024]],
    [[1.307,2.566,-.014,.107],[1.674,2.54,.492,.094],[2.049,2.49,.807,.063],
      [2.394,2.668,1.014,.042],[2.869,2.79,1.106,.024]],
    [[1.62,3.524,.012,.115],[1.16,3.539,.105,.093],[.711,3.654,.138,.071],
      [.419,3.861,.169,.047],[.178,3.917,.239,.023]],
    [[2.273,3.91,.054,.085],[2.708,3.859,.058,.076],[3.115,3.881,.068,.059],
      [3.569,4.026,-.097,.044],[4.143,4.023,-.224,.023]]
  ];
  const weights=[.136,.166,.202,.194,.262,.317];
  limbs.forEach((limb,i)=>stem(limb,weights[i],.545,8,limb.length*2+1));
  const snags=[
    [[.786,1.202,.147,.122],[.464,1.467,.243,.085],[.11,1.636,.291,.059],[-.04,1.873,.292,.029]],
    [[.548,1.398,.225,.048],[.317,1.571,.462,.031],[.179,1.567,.556,.016]],
    [[1.298,2.895,-.047,.086],[.968,3.044,.12,.069],[.786,3.245,.263,.028]],
    [[3.558,1.805,.246,.052],[3.709,1.675,.444,.034],[3.932,1.714,.557,.014]],
    [[.167,2.343,-.152,.042],[-.171,2.376,.014,.026],[-.37,2.491,.034,.01]],
    [[2.712,2.721,-.62,.047],[2.962,2.638,-.899,.04],[3.104,2.671,-1.051,.018]]
  ];
  snags.forEach((s,i)=>{
    const w=s[0][1]*.074;
    stem(s,w,w+.046,6,5);
    const [x,y,z,r]=s[s.length-1];
    stem([[x,y-.015,z,r*1.01],[x+(i%2?.124:-.063),y+.118,z+.024,.005]],w+.046,w+.067,5,3,true);
  });

  // Each pad starts on a specified fork, rather than at a floating centre.
  // Fork, target, horizontal reach, depth, shoot height.
  const fans=[
    [limbs[0][3],[2.915,1.646,.899],.68,.49,.88],
    [limbs[0][3],[2.81,1.962,-.081],.52,.43,.76],
    [limbs[0][5],[3.68,1.974,.291],.86,.56,1.04],
    [limbs[0][6],[4.625,1.928,.259],.792,.488,.82],
    [limbs[1][3],[-.462,2.591,-.254],.786,.55,1.035],
    [limbs[1][3],[.208,2.636,.187],.581,.445,.82],
    [limbs[2][2],[2.524,2.785,-.817],.644,.616,.854],
    [limbs[2][3],[3.304,3.064,-.888],.79,.601,.87],
    [limbs[2][4],[4.088,3.122,-.57],.816,.596,.973],
    [limbs[2][5],[4.883,2.981,-.174],.746,.516,.716],
    [limbs[3][2],[2.209,2.738,1.159],.73,.677,.796],
    [limbs[3][3],[2.959,2.804,1.252],.582,.456,.662],
    [limbs[4][2],[.233,3.887,.197],.851,.641,.871],
    [limbs[4][1],[1.024,3.953,-.311],.745,.552,1.041],
    [limbs[4][2],[.928,3.685,.762],.629,.51,.814],
    [limbs[5][1],[3.422,4.063,.217],.919,.651,.849],
    [limbs[5][3],[4.143,3.991,-.27],.641,.482,.745],
    [trunk[10],[2.062,4.052,.55],.666,.529,.896],
    [trunk[11],[2.479,4.437,-.241],.954,.739,1.164],
    [trunk[12],[3.184,4.429,-.318],.768,.625,.921]
  ];

  function candle(base,w,r,h,lean) {
    const start=buds.p.length/3;
    const widths=[.58,1,.87,.12],y=[0,.57,.828,1];
    const colours=[0x845023,0xb99658,0xf1d897,0xffedaf];
    for(let j=0;j<4;j++){
      for(let i=0;i<=5;i++){
        const a=TAU*i/5;
        const p=base.clone().add(V(y[j]*lean+sin(a)*r*widths[j],h*y[j],cos(a)*r*widths[j]));
        vert(buds,p,colours[j],lerp(w,1,y[j]),i/5,y[j]);
      }
      if(j)step(buds,start+6*(j-1),start+6*j,5);
    }
  }
  // Old cones hang below the current season's bright shoots.
  function cone(base,dx,weight){
    const start=buds.p.length/3;
    for(let j=0;j<4;j++) {
      const radius=[.012,.047,.035,.005][j];
      for(let i=0;i<=5;i++) {
        const a=i*TAU/5+.54*j;
        const P=base.clone().add(V(sin(a)*radius+j*dx/3,-[0,.044,.091,.14][j],cos(a)*radius));
        const c=tint(0x69331c,0xcb8344,(i%2?1:.37)*sin(PI*j/3));
        vert(buds,P,c,weight+j*.045,i/5,j/3);
      }
      if(j)step(buds,start+6*(j-1),start+6*j,5);
    }
  }
  cone(V(2.391,2.67,1.024),.046,.46);
  cone(V(2.349,2.654,1.012),-.051,.44);
  cone(V(3.377,1.802,.33),.045,.43);
  cone(V(.414,3.86,.194),-.036,.47);
  function spray(P,size,fresh,w,central) {
    const phi=rand()*TAU;
    const root=tint(0x08352d,0x185536,fresh);
    const middle=tint(0x126243,0x698f33,fresh);
    const highlights=tint(0x49bd79,0xe1df52,fresh);
    const h=(.342+.076*rand())*size;
    const r=(.288+.104*rand())*size;
    const first=heart.p.length/3;
    const low=vert(heart,P.clone().add(V(0,-.024,0)),root,w,.5,0);
    for(let i=0;i<6;i++){
      const a=i*TAU/6+phi;
      const rr=(.437+.215*rand())*r;
      const p=P.clone().add(V(rr*sin(a)+.051,h*(.197+.12*rand()),rr*.775*cos(a)));
      vert(heart,p,root.clone().lerp(middle,.13+rand()*.31),w+.1,i/6,.5);
    }
    const top=vert(heart,P.clone().add(V(.103*size,h*.41,.019)),root.clone().lerp(middle,.56),w+.125,.5,1);
    for(let i=0;i<6;i++){
      const a=first+1+i,b=first+1+(i+1)%6;
      heart.index.push(low,b,a,a,b,top);
    }
    // Small cupped sprays curl upward and fan out from the tip of the twig.
    const leaves=central?7:5;
    for(let k=0;k<leaves;k++) {
      const a=phi+k*TAU/leaves+.18*rand(),id=Math.floor(4*rand());
      const direction=V(sin(a),0,cos(a)),cross=V(cos(a),0,-sin(a));
      const width=r*(.662+.37*rand()),rad=r*(.82+.5*rand());
      const lift=h*(.74+.58*rand())*(central?1.06:1);
      const shine=highlights.clone().multiplyScalar(.83+.33*rand());
      const start=pine.p.length/3;
      for(let j=0;j<=2;j++)for(let i=0;i<=2;i++){
        const u=i/2,v=j/2,l=u*2-1;
        const p=P.clone().addScaledVector(direction,rad*(.091+.94*v-.113*l*l+.197*sin(v*PI)))
          .addScaledVector(cross,width*l*(.817+.32*v))
          .add(V((.024+.173*v)*size,lift*(v*1.13-.113-.147*l*l),0));
        const col=j===0?root:j===1?middle:shine;
        vert(pine,p,col,lerp(w,.96+.04*central,v),(id%2+.02+u*.96)/2,
          1-(Math.floor(id/2)+.02+.96*(1-v))/2);
      }
      step(pine,start,start+3,2);step(pine,start+3,start+6,2);
    }
    if(central && rand()<.68) {
      const base=P.clone().add(V(.102*size,h*.483,.016));
      candle(base,w+.13,.018*size,.308*size,.076*size);
      candle(base,w+.13,.014*size,.223*size,-.037*size);
    }
  }
  for(const [fork,end,rx,rz,scale] of fans){
    const A=V(...fork),target=V(...end);
    const mid=A.clone().lerp(target,.54).add(V(.029,-.057,.027));
    const parent=limbs.findIndex(branch=>branch.includes(fork));
    const w0=parent===-1?.38*trunk.indexOf(fork)/(trunk.length-1)
      :lerp(weights[parent],.545,limbs[parent].indexOf(fork)/(limbs[parent].length-1));
    stem([[...A.toArray(),.051],[...mid.toArray(),.037],[...end,.021]],w0,.56,6,4);
    const count=rx>.72?6:5,phi=rand()*TAU;
    const fresh=.11+rand()*.61;
    for(let i=0;i<=count;i++){
      const angle=phi+TAU*i/count;
      const center=i===count;
      const P=target.clone().add(center?V(.026,.193*scale,-.014):
        V(sin(angle)*rx*(.51+rand()*.16),scale*(.067+.076*rand()+.051*sin(angle)),
          cos(angle)*rz*(.59+.157*rand())));
      const bent=target.clone().lerp(P,.65).add(V(0,-.041,.014));
      stem([[...end,.023],[...bent.toArray(),.018],[...P.toArray(),.009]],.56,.681,3,2);
      spray(P,scale*(.927+.259*rand()),sat(fresh+(center?.251:rand()*.25-.14)),.681,center);
    }
  }
  for(const b of bins) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    g.setIndex(b.index); g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    group.add(mesh);
  }
  return group;
}
