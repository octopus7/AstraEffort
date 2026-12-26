import * as THREE from 'three';

// 번개 자국을 품은 뇌목 — A storm-struck old ginkgo. All dimensions in
// metres. The foot and the spreading buttresses meet the soil at y = 0.
export const view=[.288,.154,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='번개 자국을 품은 뇌목';
  const {PI,cos,sin,min,max,abs,exp}=Math, TAU=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const sat=x=>max(0,min(1,x));
  let seed=109905;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>lerp(a,b,rand());
  function surface(name,roughness,side=THREE.FrontSide,glow) {
    return {name,roughness,side,glow,p:[],uv:[],w:[],c:[],i:[]};
  }
  const bark=surface('Furrowed bark, smoke violet and red cedar',.91);
  const split=surface('Silvered wood and burnt edges',.81,THREE.DoubleSide);
  const arc=surface('Lightning held inside the sapwood',.44,THREE.DoubleSide,'#16c5fc');
  const cambium=surface('Blue radiance under the bark',.61,THREE.DoubleSide,'#055cc4');
  const foliage=surface('Ginkgo fans in autumn gold',.76,THREE.DoubleSide);
  const shoot=surface('Golden leaf ribs and petioles',.72,THREE.DoubleSide);
  function put(b,p,c,w,u,v) {
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);b.w.push(sat(w));
    return b.w.length-1;
  }
  function quad(b,a,d,e,f) { b.i.push(a,d,e,a,e,f); }
  function connect(b,previous,row,flip=false) {
    if(!previous)return;
    for(let j=1;j<row.length;j++) {
      if(flip)quad(b,previous[j],previous[j-1],row[j-1],row[j]);
      else quad(b,previous[j-1],previous[j],row[j],row[j-1]);
    }
  }
  function finish(b){
    const g=new THREE.BufferGeometry();
    for(const [key,src,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.w,1]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(src,n));
    }
    g.setIndex(b.i);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,side:b.side,vertexColors:true});
    if(b.glow){m.emissive.set(b.glow);m.emissiveIntensity=b===arc?1.54:.64;}
    const mesh=new THREE.Mesh(g,m);mesh.name=b.name;root.add(mesh);
    return mesh;
  }
  function lookup(table,t){
    for(let i=1;i<table.length;i++){
      const a=table[i-1],b=table[i];
      if(t<=b[0])return a.slice(1).map((x,j)=>lerp(x,b[j+1],sat((t-a[0])/(b[0]-a[0]))));
    }
    return table[table.length-1].slice(1);
  }
  // The bole and the stroke have separate centre lines. A real channel
  // follows the jagged stroke, with proud lips, a charred bevel and a
  // recessed blue core. All are lofted together, including the torn crown.
  const trunk=[
    [0,0,0,.726],[.23,-.03,.013,.65],[.59,-.102,.017,.565],[.94,-.185,.013,.51],
    [1.34,-.196,.004,.478],[1.68,-.083,-.022,.45],[2.01,.085,-.047,.434],
    [2.27,.213,-.071,.411],[2.57,.292,-.083,.389],[2.84,.246,-.045,.368],
    [3.12,.124,-.012,.343],[3.38,-.048,.036,.321],[3.69,-.204,.026,.303],
    [3.96,-.276,-.002,.271],[4.24,-.258,-.011,.249],[4.49,-.21,-.039,.218],
    [4.75,-.155,-.064,.198]
  ];
  // Height, angle of impact, half-width of exposed heartwood
  const trail=[
    [0,.136,.009],[.153,.245,.019],[.31,.115,.034],[.565,.48,.041],
    [.708,.387,.051],[.916,.73,.059],[1.022,.392,.061],[1.29,.056,.067],
    [1.44,.153,.066],[1.633,-.142,.072],[1.763,.314,.071],[1.97,.112,.079],
    [2.16,.382,.092],[2.29,.344,.072],[2.521,.738,.082],[2.66,.326,.078],
    [2.92,.073,.09],[3.109,-.232,.095],[3.232,.268,.076],[3.435,.055,.079],
    [3.533,.184,.084],[3.72,.597,.092],[3.811,.356,.088],[3.968,.547,.104],
    [4.02,.064,.094],[4.188,-.126,.104],[4.316,.212,.12],[4.412,.159,.115],
    [4.528,.352,.123],[4.66,.334,.114]
  ];
  const stiffness=y=>.085*(y/4.76)**2;
  function torn(t) {
    const peak=(x,w)=>exp((cos(t-x)-1)/(w*w));
    return -.119+.61*peak(-.98,.215)+.26*peak(1.23,.22)+.36*peak(2.38,.19)
      +.18*peak(-2.12,.21)+.065*sin(t*8.12);
  }
  function timber(y,t,dr=0){
    const [x,z,r]=lookup(trunk,y);
    const k=cos(7*t-y*1.71+.2*sin(2*y));
    const R=r*(1+k*(.062+.163*exp(-y*2.9))+.044*cos(4*t+y*1.3)+.025*cos(15*t-1.2*y));
    const h=y+sat((y-4.18)/.48)**2*torn(t);
    return V(x+(R+dr)*sin(t),h,z+(R+dr)*cos(t));
  }
  function grain(y,t){
    const k=.5+.5*cos(7*t-1.71*y+.2*sin(2*y));
    const q=.5+.5*cos(t*16-2.2*y+.9*sin(2*y));
    const cool=C('#3c3142').lerp(C('#855141'),k*.87+.13*q);
    return cool.multiplyScalar((.73+.24*sat(y/.72)+.13*cos(t*4+y))*(.7+.43*q));
  }
  const halves=[[],[]], crown=[];
  let middle;
  for(const [y,angle,half] of trail){
    const r=lookup(trunk,y)[2],w=stiffness(y),q=half/r;
    const notch=min(.024,.304*half);
    const seam=(v,h)=>timber(y,angle+v*q,h*notch);
    for(const direction of [-1,1]){
      const side=direction===1?1:0, row=[];
      const low=angle+q*direction*1.24,high=direction*1.69;
      const edge=[[-.08,'#8d5742'],[.42,'#b07148'],[.06,'#583b3c']];
      for(let i=0;i<=32;i++){
        let t,p,c;
        if(i<3){
          t=angle+q*direction*[.86,1.035,1.24][i];
          p=timber(y,t,edge[i][0]*notch);
          c=C(edge[i][1]).lerp(C('#47425a'),.46*sat(1.3-half*14));
        }else{
          t=i<=13?lerp(low,high,(i-2)/11):lerp(high,PI*direction,(i-13)/19);
          p=timber(y,t);c=grain(y,t);
        }
        row.push(put(bark,p,c,w,.5+t/TAU,y/4.8));
        if(y===4.66&&i!==32)crown.push({p,t});
      }
      connect(bark,halves[side].at(-1),row,direction<0);
      halves[side].push(row);
    }
    const strips=[
      [split,-.86,-.602,-.08,-.63,'#322735','#181c36'],
      [cambium,-.602,-.274,-.63,-.87,'#124699','#2bd3ef'],
      [arc,-.274,.274,-.87,-.87,'#b4fbff','#98f9ff'],
      [cambium,.274,.602,-.87,-.63,'#26c3ef','#184298'],
      [split,.602,.86,-.63,-.08,'#171c37','#392636']
    ];
    const active=[];
    strips.forEach(([b,x,X,h,H,c,d],i)=>{
      const row=[put(b,seam(x,h),C(c),w,0,y/4.8),put(b,seam(X,H),C(d),w,1,y/4.8)];
      connect(b,middle?.[i],row);active.push(row);
      if(y===4.66)crown.push({p:seam(x,h),t:angle+x*q});
    });
    middle=active;
  }
  const base=put(bark,V(0,0,0),C('#311e21'),0,.5,.5);
  for(let s=0;s<2;s++){
    const ring=halves[s][0];
    for(let j=1;j<ring.length;j++){
      if(s)bark.i.push(base,ring[j],ring[j-1]);
      else bark.i.push(base,ring[j-1],ring[j]);
    }
  }
  bark.i.push(base,halves[1][0][0],halves[0][0][0]);
  // Recess the broken end grain to leave long, sharp splinters.
  crown.sort((a,b)=>a.t-b.t);
  const heart=V(-.15,4.546,-.063);
  const cap=put(split,heart,C('#6c422e'),.08,.5,.5);
  const crownRows=[];
  for(const f of [1,.76,.5,.38]){
    const row=crown.map(({p,t})=>{
      const a=heart.clone().lerp(p,f);
      a.y=lerp(heart.y,p.y,f*f);
      const c=C(f===1?'#814734':f===.76?'#d98c58':f===.5?'#7a432d':'#ad6f47');
      return put(split,a,c.multiplyScalar(.76+.22*cos(8*t)),.084,.5+f*sin(t)*.48,.5+f*cos(t)*.48);
    });
    crownRows.push(row);
  }
  for(let i=0;i<crown.length;i++){
    const j=(i+1)%crown.length;
    for(let k=1;k<crownRows.length;k++){
      const a=crownRows[k-1],b=crownRows[k];
      quad(split,a[i],a[j],b[j],b[i]);
    }
    split.i.push(cap,crownRows[3][i],crownRows[3][j]);
  }
  // Eight distinct, rolling root flares. Their tips flatten into the soil.
  function rootlet(theta,length,width,twist,start=.27) {
    let prev;
    const count=width>.22?10:7;
    const sections=[[0,1,.92],[.12,.93,.75],[.28,.76,.505],[.47,.59,.333],
      [.59,.445,.29],[.73,.369,.182],[.85,.219,.109],[.96,.112,.049],[1,.025,.009]];
    for(const [f,w,h] of sections){
      const t=theta+twist*(.74*sin(4*f)-.29*cos(9*f)+.56*sin(8.23*f+.54)), D=lerp(start,length,f);
      const W=w*width,H=h*width*3.09,row=[];
      for(let j=0;j<=count;j++){
        const a=PI*j/count,dx=cos(a)*W;
        const ridge=.78+.24*cos(a*6-1.8*f)+.16*cos(a*3+1.1*f);
        const p=V(D*sin(t)+dx*cos(t),max(0,H*sin(a)**.83*(.91+.147*ridge)),D*cos(t)-dx*sin(t));
        const c=C('#342839').lerp(C('#87533b'),sat(ridge*1.53-.69)).multiplyScalar(.53+.49*sin(a));
        row.push(put(bark,p,c,0,j/count,f));
      }
      connect(bark,prev,row);
      if(prev)quad(bark,prev[count],prev[0],row[0],row[count]);
      if(f===0||f===1){
        for(let j=2;j<=count;j++){
          if(f===0)bark.i.push(row[0],row[j],row[j-1]);
          else bark.i.push(row[0],row[j-1],row[j]);
        }
      }
      prev=row;
    }
  }
  for(const [t,l,w,k] of [
    [-.325,1.76,.335,-.139],[.921,1.58,.319,.147],[1.72,1.95,.357,-.075],
    [2.47,1.37,.296,.15],[3.10,1.74,.364,.087],[-2.42,1.63,.29,-.161],
    [-1.61,1.9,.351,-.137],[-.95,1.46,.286,.123]
  ]){
    rootlet(t,l,w,k);
    rootlet(t+.113,l*.92,w*.418,k+.213,.438);
  }
  // Parallel transported sections preserve the grain through bent joints.
  // Path records are [x,y,z,radius]. Wood wind weights are inherited by twigs.
  function limb(path,base,end,order=1,dead=false){
    const points=path.map(a=>V(a[0],a[1],a[2]));
    const curve=new THREE.CatmullRomCurve3(points);
    const N=order===0?12:order===1?8:5;
    const steps=(path.length-1)*(order<2?2:1);
    let prev,normal;
    const phase=rand()*6;
    const last=points.at(-1),sections=[];
    for(let i=0;i<=steps;i++){
      const f=i/steps,p=curve.getPoint(f),t=curve.getTangent(f);
      if(!normal)normal=abs(t.z)>.87?V(1,0,0):V(0,0,1);
      normal.addScaledVector(t,-t.dot(normal)).normalize();
      const u=t.clone().cross(normal).normalize();
      const j=min(path.length-2,Math.floor(f*(path.length-1)));
      const radius=lerp(path[j][3],path[j+1][3],f*(path.length-1)-j);
      const weight=lerp(base,end,f);
      const row=[], contour=[];
      for(let h=0;h<=N;h++){
        const a=TAU*h/N,grain=.5+.37*cos(4*a+3*f+phase)+.13*sin(a*7+phase*3);
        const outward=normal.clone().multiplyScalar(cos(a)).addScaledVector(u,sin(a));
        const xyz=p.clone().addScaledVector(outward,radius*(.918+.131*grain+.043*cos(a*3+f)));
        if(dead&&i===steps)xyz.addScaledVector(t,radius*(.69*sin(a*3+phase)+.45*cos(a*2)));
        const color=C('#392940').lerp(C('#94543c'),.92*grain).multiplyScalar(.85+.23*outward.y+.08*cos(a*7));
        if(order===2&&!dead)color.lerp(C('#bd7641'),f*.65);
        if(dead)color.lerp(C('#49354a'),.53*f);
        row.push(put(bark,xyz,color,weight,h/N,f));
        contour.push(xyz);
      }
      sections.push({p,contour,weight,radius});
      connect(bark,prev,row);
      prev=row;
    }
    const tip=put(bark,last,C(dead?'#e3a267':'#a35c32'),end,.5,1);
    for(let i=1;i<=N;i++)bark.i.push(tip,prev[i-1],prev[i]);
    // A few long, tapered bark plates curl with each principal bough.
    if(order===0) for(let j=0;j<5;j++){
      const start=1+(j*3)%5,stop=min(steps-1,start+4+(j*5)%5);
      let previous;
      for(let i=start;i<=stop;i++){
        const {contour,p,weight}=sections[i];
        const f=(i-start)/(stop-start);
        const u=(j*2+1.43+.36*sin(6*f+j*17)+f*.61)%N;
        const k=.048+.257*sin(f*PI),row=[];
        for(const [h,c] of [[-1,'#3d2632'],[0,'#563139'],[.28,'#a66340'],[1,'#794635']]){
          const t=(u+h*k+N)%N,n=Math.floor(t);
          const a=contour[n].clone().lerp(contour[n+1],t-n);
          a.lerp(p,-(h===.28?.061:.025));
          row.push(put(split,a,C(c),weight,h*.5+.5,f));
        }
        connect(split,previous,row);previous=row;
      }
    }
    return last;
  }
  // Living scaffolds surround the torn leader, with the left-hand branch
  // reaching low and the highest, wind-combed spray growing on the right.
  limb([[-.09,1.48,-.082,.31],[-.57,1.911,-.02,.256],[-1.093,2.074,-.095,.196],
    [-1.491,2.405,-.082,.162],[-1.929,2.526,.033,.129],[-2.422,2.702,.117,.102],
    [-2.676,3.01,.107,.073],[-2.684,3.252,.088,.036]],.009,.255,0);
  limb([[.124,2.239,-.154,.295],[.697,2.677,-.112,.215],[1.308,2.843,.154,.173],
    [1.71,3.146,.201,.141],[1.908,3.65,.129,.111],[2.322,3.984,.089,.076],
    [2.478,4.246,.017,.038]],.02,.249,0);
  limb([[.045,3.096,-.08,.223],[.417,3.606,-.425,.175],[.973,3.984,-.537,.141],
    [1.153,4.541,-.69,.105],[1.471,4.911,-.62,.078],[1.726,5.21,-.545,.037]],.045,.299,0);
  limb([[.11,2.458,-.222,.223],[-.538,3.05,-.762,.174],[-1.16,3.313,-1.02,.123],
    [-1.484,3.904,-1.04,.083],[-1.907,4.15,-1.06,.062],[-2.241,4.424,-1.07,.032]],.03,.261,0);
  limb([[-.128,3.692,.038,.173],[-.487,4.138,.042,.122],[-.949,4.431,-.042,.077],
    [-1.097,4.787,-.215,.035],[-1.151,4.899,-.181,.024]],.052,.164,1,true);
  limb([[-.839,4.375,-.041,.063],[-1.165,4.389,.118,.036],[-1.38,4.591,.149,.012]],.112,.218,2,true);
  limb([[-.953,4.454,-.045,.049],[-.91,4.778,.031,.026],[-.795,4.946,.071,.008]],.144,.218,2,true);
  limb([[.18,2.664,-.014,.161],[.51,3.132,.113,.108],[.762,3.265,.28,.076],
    [.881,3.625,.413,.047],[1.046,3.74,.383,.027]],.023,.172,1,true);
  limb([[.76,3.255,.28,.061],[1.068,3.259,.431,.035],[1.209,3.393,.483,.013]],.126,.218,2,true);
  limb([[-.126,1.31,-.194,.19],[.033,1.549,-.689,.128],[-.125,1.793,-.963,.076],
    [-.108,2.149,-1.232,.046],[.075,2.416,-1.275,.015]],.01,.173,1,true);

  const clusters=[];
  function twig(path,w,size,shade=0){
    const end=range(.29,.394);
    const tip=limb(path,w,end,path[0][3]>.075?1:2);
    clusters.push([tip,end,size,shade]);
    const node=path.at(-2);
    clusters.push([V(...node),lerp(w,end,(path.length-2)/(path.length-1)),size*.756,shade-.71,true]);
  }
  function tuft(x,y,z,w,size,shade=0){clusters.push([V(x,y,z),w,size,shade]);}
  tuft(-2.684,3.252,.088,.255,1.09);
  twig([[-2.386,2.681,.106,.079],[-2.781,2.766,.291,.052],[-3.014,2.975,.281,.027]],.198,.94);
  twig([[-2.623,2.954,.108,.052],[-2.375,3.22,-.222,.031],[-2.214,3.499,-.34,.019]],.204,.96);
  twig([[-1.061,2.056,-.11,.148],[-1.258,2.558,-.268,.124],[-1.598,2.986,-.493,.091],
    [-1.494,3.425,-.564,.046],[-1.648,3.669,-.601,.03]],.078,.94);
  twig([[-1.585,2.96,-.487,.074],[-1.961,3.048,-.315,.049],[-2.064,3.242,-.302,.018]],.216,.864);
  twig([[-1.475,3.355,-.561,.051],[-1.208,3.484,-.507,.027],[-1.019,3.665,-.42,.013]],.265,.753);
  twig([[-1.793,2.509,-.02,.11],[-1.951,2.886,.276,.075],[-2.207,3.083,.571,.039],[-2.248,3.279,.661,.018]],.13,.83,-1);
  twig([[-1.121,2.104,-.069,.105],[-1.29,2.341,.389,.079],[-1.252,2.461,.849,.05],
    [-1.57,2.623,1.125,.025]],.107,.91,-1);
  twig([[-1.24,2.441,.75,.046],[-1.076,2.518,1.098,.025],[-1.118,2.782,1.192,.013]],.22,.748,-1);
  tuft(2.478,4.246,.017,.249,1.08);
  twig([[1.88,3.612,.152,.075],[1.774,3.997,.231,.046],[1.891,4.261,.359,.027]],.192,.9);
  twig([[2.316,3.994,.083,.054],[2.599,4.041,.336,.041],[2.877,4.249,.442,.026]],.211,.92,1);
  twig([[1.514,2.99,.184,.122],[2.099,3.064,.466,.084],[2.583,3.235,.589,.06],
    [2.909,3.539,.611,.023]],.132,1.03,-1);
  twig([[2.528,3.21,.582,.058],[2.875,3.183,.773,.044],[3.12,3.32,.86,.021]],.229,.88,-1);
  twig([[2.068,3.056,.439,.074],[2.242,3.384,.604,.051],[2.147,3.68,.72,.026]],.202,.89,-1);
  twig([[1.309,2.84,.166,.087],[1.476,2.83,.697,.062],[1.571,3.012,1.059,.033],[1.456,3.211,1.281,.014]],.127,.78,-1);
  tuft(1.726,5.21,-.545,.299,1.07,1);
  twig([[1.458,4.908,-.62,.061],[1.312,5.165,-.596,.04],[1.006,5.336,-.547,.022]],.214,.897,1);
  twig([[1.119,4.449,-.68,.075],[1.584,4.586,-.73,.051],[2.072,4.74,-.86,.036],[2.294,4.97,-.99,.02]],.189,.934);
  twig([[2.016,4.722,-.843,.041],[2.293,4.67,-.711,.024],[2.704,4.766,-.652,.014]],.27,.84);
  twig([[.964,3.986,-.537,.104],[.655,4.354,-.848,.077],[.666,4.743,-1.133,.05],[.404,4.986,-1.219,.025]],.103,.843,1);
  tuft(-2.241,4.424,-1.07,.261,.89);
  twig([[-1.48,3.917,-1.033,.061],[-1.395,4.237,-1.17,.039],[-1.475,4.583,-1.114,.016]],.203,.828,1);
  twig([[-1.878,4.123,-1.059,.05],[-2.201,4.106,-1.477,.041],[-2.577,4.169,-1.62,.021]],.207,.886);
  twig([[-1.116,3.261,-1.004,.09],[-.894,3.662,-1.438,.059],[-.56,3.847,-1.686,.031],[-.448,4.116,-1.797,.017]],.15,.842,-1);

  // Fan-shaped leaves are folded around the ribs and swept upwards at the
  // scalloped tips. Each rosette shares a short woody spur at its attachment.
  function leaf(origin,dir,length,normal,weight,hue){
    const side=dir.clone().cross(normal).normalize();
    const up=side.clone().cross(dir).normalize();
    const width=length*range(.354,.558);
    const rise=range(.04,.159)*length;
    const kink=range(-.108,.133)*length;
    const p=(u,t,d)=>origin.clone().addScaledVector(dir,t*length)
      .addScaledVector(side,u*width+t*t*kink).addScaledVector(up,d*length+t*t*rise);
    const dark=C('#833021').lerp(C('#836425'),hue);
    const mid=C('#b04212').lerp(C('#da8420'),hue);
    const sun=C('#e66517').lerp(C('#fed553'),hue);
    const o=put(foliage,p(0,.073,-.02),dark,weight+.039,.5,.07);
    const a=[],b=[];
    const teeth=[.764,.883,1,.919,1.02,.895,.781];
    for(let i=0;i<7;i++){
      const u=(i-3)/3;
      const crease=(i%2?-.026:.033)+u*u*.093;
      const tint=mid.clone().multiplyScalar(i%2?.842:1.052);
      a.push(put(foliage,p(u*.48,.576-u*u*.034,crease*.61),tint,lerp(weight,1,.55),i/6,.54));
      b.push(put(foliage,p(u,teeth[i]+range(-.019,.02),crease+.03*cos(u*4+length*31)),
        sun.clone().multiplyScalar(i%2?.874:1.023),.975+.025*(1-abs(u)),i/6,1));
      if(i){
        foliage.i.push(o,a[i],a[i-1]);
        quad(foliage,a[i-1],a[i],b[i],b[i-1]);
      }
    }
    const start=put(shoot,p(-.036,0,0),dark,weight,0,0);
    put(shoot,p(.036,0,0),dark,weight,1,0);
    put(shoot,p(0,.197,-.002),mid,weight+.09,.5,1);
    shoot.i.push(start,start+1,start+2);
  }
  for(const [p,weight,size,value,bud] of clusters){
    const n=(bud?5:10)+Math.floor(rand()*3);
    const phase=rand()*TAU;
    for(let j=0;j<n;j++){
      const a=j*2.39996+phase,high=j/n;
      const d=V(cos(a)+.28,high*1.56-.475+range(-.22,.23),sin(a)).normalize();
      const normal=V(range(-.46,.49),.71,range(-.16,.745)).normalize();
      leaf(p,d,size*range(.285,.528),normal,weight,sat(.31+.32*value+.46*high+range(-.22,.19)));
    }
  }
  // Let secondary forks of the stroke crawl across the lofted ridges. The
  // ray travels just a few centimetres along the local radial direction,
  // so a distant bough can never acquire a stray mark.
  const wood=finish(bark);
  const ray=new THREE.Raycaster();
  ray.far=.134;
  function contact(t,y,h){
    const n=V(sin(t),0,cos(t));
    const p=timber(y,t);
    ray.set(p.clone().addScaledVector(n,.076),n.clone().negate());
    const hits=ray.intersectObject(wood,false);
    return (hits[0]?.point??p).addScaledVector(n,h);
  }
  function trace(points,girth,charged=true) {
    const samples=[];
    for(let i=1;i<points.length;i++){
      const [y,t]=points[i-1],[Y,T]=points[i],r=lookup(trunk,y)[2];
      const n=max(1,Math.ceil(Math.hypot(Y-y,(T-t)*r)/.048));
      for(let j=0;j<n;j++)samples.push([lerp(y,Y,j/n),lerp(t,T,j/n)]);
    }
    samples.push(points.at(-1));
    const lines=charged?[
      [split,-1,-.63,'#36232c','#170e25'],[cambium,-.63,.63,'#2371d1','#0b4cbb'],
      [arc,-.252,.252,'#53d9f7','#8bf7ff'],[split,.63,1,'#271b29','#985031']
    ]:[[split,-1,0,'#372336','#452436'],[split,0,1,'#955a43','#72433c']];
    let prev;
    for(let i=0;i<samples.length;i++){
      const [y,t]=samples[i],k=i/(samples.length-1);
      const r=lookup(trunk,y)[2],w=stiffness(y);
      const [b,a]=samples[max(i-1,0)],[d,c]=samples[min(i+1,samples.length-1)];
      const ds=(c-a)*r,dy=d-b,len=Math.hypot(dy,ds);
      const width=girth*(charged?.047+.953*(1-k)**.79:.057+.943*sin(PI*k));
      const offset=(u,h)=>contact(t+u*width*dy/(r*len),y-u*width*ds/len,h);
      const current=[];
      lines.forEach(([m,l,r,lc,rc],j)=>{
        const h=m===arc?.009:m===cambium?.006:.004;
        const row=[put(m,offset(l,h),C(lc),w,0,k),put(m,offset(r,h),C(rc),w,1,k)];
        connect(m,prev?.[j],row);current.push(row);
      });
      prev=current;
    }
  }
  trace([[.708,.388],[.669,.623],[.538,.741],[.511,.916],[.35,1.147],[.239,1.177]],.028);
  trace([[1.29,.057],[1.24,-.203],[1.258,-.374],[1.084,-.627],[1.017,-.883],[.887,-1.048]],.034);
  trace([[1.258,-.375],[1.37,-.625],[1.401,-.897]],.013);
  trace([[1.97,.113],[1.91,.424],[1.81,.506],[1.812,.764],[1.633,1.023],[1.585,1.274],[1.482,1.329]],.032);
  trace([[1.811,.761],[1.737,.734],[1.652,.645]],.013);
  trace([[2.29,.348],[2.376,.044],[2.34,-.134],[2.547,-.353],[2.565,-.578],[2.72,-.746],[2.79,-1.138]],.042);
  trace([[2.547,-.354],[2.702,-.355],[2.82,-.204]],.016);
  trace([[3.109,-.231],[3.037,.179],[3.073,.429],[2.97,.77],[2.996,1.036],[2.858,1.371]],.031);
  trace([[3.72,.599],[3.625,.846],[3.663,1.109],[3.503,1.415],[3.549,1.792],[3.515,2.13]],.035);
  trace([[4.187,-.124],[4.084,-.662],[3.986,-.883],[4.026,-1.136],[3.83,-1.415]],.035);
  // Long, unlit scars on the sheltered face interrupt the winding grain.
  for(let j=0;j<19;j++){
    const y=.161+(j*.831)%3.42,t=.88+(j*.703)%4.18;
    trace([[y,t],[y+.183,t+.086],[y+.253,t+.037],[y+.448,t+.188],
      [y+.555,t+.194],[y+.688,t+.369]],.014+.011*(.5+.5*sin(j*8)),false);
  }
  finish(split);finish(arc);finish(cambium);finish(foliage);finish(shoot);
  return root;
}
