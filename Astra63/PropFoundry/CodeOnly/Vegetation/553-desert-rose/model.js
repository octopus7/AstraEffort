import * as THREE from 'three';

// 사막장미 • Adenium obesum. The origin is the soil line through the caudex.
// The fleshy roots and lower trunk are fixed; the petioles, corollas and
// unfurling buds inherit motion from their own branch tip.
export const view=[.33,.377,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='사막장미';
  const {PI,sin,cos,sqrt,abs,max,min,pow}=Math, TAU=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const move=(p,d,t)=>p.clone().addScaledVector(d,t);
  const sub=(p,q)=>p.clone().sub(q);
  const lerp=(p,q,t)=>p.clone().lerp(q,t);
  const sat=t=>min(1,max(0,t));
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const ray=a=>V(sin(a),0,cos(a));
  const tone=(v,k=1)=>(v.isColor?v.clone():new THREE.Color(v)).multiplyScalar(k);
  const tint=(a,b,t)=>tone(a).lerp(tone(b),sat(t));
  let seed=565352;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const batches=[];
  function finish(name,roughness){
    const b={name,roughness,points:[],colors:[],weights:[],uv:[],indices:[]};
    batches.push(b);return b;
  }
  const bark=finish('Caudex • silver cinnamon bark',.84);
  const leaf=finish('Desert rose • waxy green foliage',.49);
  const vein=finish('Pale midribs, flower stalks and calyces',.66);
  const blossom=finish('Rose pink corollas • ivory and saffron throats',.71);

  function vertex(b,p,c,w,u,v){
    const i=b.weights.length, rgb=c.isColor?c:tone(c);
    b.points.push(p.x,p.y,p.z);b.colors.push(rgb.r,rgb.g,rgb.b);
    b.weights.push(sat(w));b.uv.push(u,v);
    return i;
  }
  function strips(b,rows,wrap=false,reverse=false){
    const n=rows[0].length;
    for(let i=1;i<rows.length;i++)for(let j=0;j<(wrap?n:n-1);j++){
      const k=(j+1)%n,a=rows[i-1][j],d=rows[i-1][k],e=rows[i][k],f=rows[i][j];
      if(reverse)b.indices.push(a,e,d,a,f,e);
      else b.indices.push(a,d,e,a,e,f);
    }
  }
  function seal(b,ring,p,c,w,reverse=false){
    const centre=vertex(b,p,c,w,.5,.5);
    for(let i=0;i<ring.length;i++){
      const a=ring[i],d=ring[(i+1)%ring.length];
      if(reverse)b.indices.push(a,centre,d);
      else b.indices.push(a,d,centre);
    }
  }
  // Swept profiles use a transported frame so a kink doesn't rotate the bark.
  // Each station is [centre, radius, colour, flex].
  function sweep(b,stations,n,relief,base=true,top=true){
    const points=[],normals=[],rows=[];
    let u=Z;
    for(let i=0;i<stations.length;i++){
      const [p,r,c,w]=stations[i];
      const axis=sub(stations[min(i+1,stations.length-1)][0],stations[max(i-1,0)][0]).normalize();
      if(abs(axis.dot(u))>.96)u=X;
      const v=axis.clone().cross(u).normalize();
      u=v.clone().cross(axis).normalize();
      const path=[],dirs=[];
      const row=seq(n,j=>{
        const a=TAU*j/n, normal=move(u.clone().multiplyScalar(cos(a)),v,sin(a));
        const [rho,paint]=relief?relief(i,j,a,r,c):[r,c];
        const q=move(p,normal,rho);
        if(p.y===0)q.y=0;
        dirs.push(normal);path.push(q);
        return vertex(b,q,paint,w,j/n,i/(stations.length-1));
      });
      points.push(path);normals.push(dirs);rows.push(row);
    }
    strips(b,rows,true);
    if(base)seal(b,rows[0],stations[0][0],stations[0][2],stations[0][3],true);
    if(top)seal(b,rows.at(-1),stations.at(-1)[0],stations.at(-1)[2],stations.at(-1)[3]);
    return {points,normals,stations,n};
  }
  function spot(s,i,a,offset){
    const n=s.n,k=((a%TAU)+TAU)%TAU*n/TAU,j=Math.floor(k),l=(j+1)%n;
    const p=Math.floor(i),q=p+1,du=k-j,dv=i-p;
    const n0=lerp(s.normals[p][j],s.normals[p][l],du).normalize();
    const A=s.points[p][j],B=s.points[p][l],C=s.points[q][l],D=s.points[q][j];
    const pt=du>dv?move(move(A,sub(B,A),du-dv),sub(C,A),dv)
                  :move(move(A,sub(D,A),dv-du),sub(C,A),du);
    const w=s.stations[p][3]*(1-dv)+s.stations[q][3]*dv;
    return [move(pt,n0,offset),w];
  }
  function scar(s,h,a,spread,depth){
    const rows=seq(3,i=>seq(5,j=>{
      const t=j*.5-1, arc=1-t*t;
      const [p,w]=spot(s,h+depth*(.85*t*t+(i-1)*(.6*arc+.05)),a+spread*t,i===1?.0013:.00056);
      return vertex(bark,p,[0x816345,0xc69863,0x765735][i],w,j/4,i/2);
    }));
    strips(bark,rows);
  }

  // A single fluted caudex. Unequal lobes divide into fleshy, splayed toes
  // at the soil and merge smoothly back into the neck of the plant.
  const foot=[
    // centre x, y, z, core radius, root prominence, bark
    [0,0,0,.092,.116,0x74523c],
    [0,.018,.001,.096,.128,0x956d48],
    [0,.047,.002,.106,.131,0xac825b],
    [-.006,.082,.006,.118,.108,0xba976d],
    [-.012,.128,.009,.132,.074,0xc6a77d],
    [-.018,.177,.011,.141,.045,0xc9b287],
    [-.023,.226,.011,.135,.028,0xc9b991],
    [-.025,.271,.010,.119,.015,0xc6b48d],
    [-.018,.309,.006,.106,.009,0xc1ad85],
    [-.009,.344,-.002,.091,.006,0xb9a678],
    [.004,.374,-.010,.073,.004,0xb0a074],
    [.010,.407,-.016,.056,.003,0xaa986c],
    [.009,.431,-.022,.043,.002,0xb29e72],
    [.010,.453,-.034,.033,.001,0xae9f72]
  ];
  const trunk=sweep(bark,foot.map(([x,y,z,r,l,c])=>[V(x,y,z),r,c,.063*pow(y/.453,3.5)]),42,
    (i,j,a,r,c)=>{
      const z=a+.021*i+.074*sin(3*a+.37)+.029*cos(2*a-.064*i);
      const peak=pow(.5+.5*cos(6*z-.22),1.54);
      const size=.83+.14*cos(z*3+.72)+.14*sin(z*2-1.21);
      const radius=r+foot[i][4]*peak*size+.005*cos(3*z+.42)+.0015*sin(8*z);
      const shadow=(1-peak)*pow(1-i/14,1.68);
      const color=tint(c,0x533d30,.62*shadow);
      const k=.77+.079*cos(7*z)+.022*sin(j*31+i*.32)+.045*cos(z*2+i*.46);
      return [radius,tone(color,k)];
    });
  for(let i=0;i<15;i++)scar(trunk,6.8+rand()*5.52,i*2.4,.105+.05*rand(),.076+.068*rand());
  // Fine striations trace just a few of the hollows between the root lobes.
  for(let j=0;j<16;j++){
    const a=TAU*j/16+.23*rand(),h=1.2+rand()*3.7,l=1.4+rand()*2.6;
    if(j%4===1)continue;
    const rows=seq(5,k=>seq(2,d=>{
      const t=k/4, u=a-.098*t+(.001+.010*sin(t*PI))*(d*2-1);
      const [p,w]=spot(trunk,h+l*t,u,.00105);
      const c=tint(0x9b7e57,0xc3ac80,.25+.60*t);
      return vertex(bark,p,tone(c,j%3===1?.98:.76),w,d,t);
    }));
    strips(bark,rows);
  }

  // Open, crooked branches remain bare below the terminal leaf clusters.
  function arm(cps,anchor,tip,phase){
    const curve=cps.map(([x,y,z,r],i)=>{
      const t=i/(cps.length-1);
      const c=t<.5?tint(0x8b7859,0xa59766,t*2):tint(0xa59766,0x66813d,(t-.5)*2);
      return [V(x,y,z),r*(.92-.22*t),c,anchor+(tip-anchor)*t*t];
    });
    const s=sweep(bark,curve,10,(i,j,a,r,c)=>[
      r*(1+.051*sin(3*a+phase+i*.30)+.024*cos(5*a+i*.46)),
      tone(c,.95+.075*cos(3*a+phase+i*.24)+.038*sin(6*a))]);
    for(let k=2;k<curve.length-1;k++){
      const a=phase+k*2.4;
      scar(s,k-.19,a,.35+.064*rand(),.135);
      if(k>3)scar(s,k-.54,a+2.82,.34,.118);
    }
    return {end:curve.at(-1)[0],prev:curve.at(-2)[0],w:tip,phase};
  }
  const high=arm([
    [.008,.396,-.014,.051],[.006,.439,-.026,.046],[.017,.474,-.049,.044],
    [.054,.519,-.072,.040],[.087,.566,-.084,.035],[.091,.605,-.078,.033],
    [.075,.654,-.064,.030],[.065,.707,-.055,.025],[.068,.763,-.048,.022],[.080,.812,-.038,.015]
  ],.041,.39,.8);
  const left=arm([
    [-.021,.293,.009,.065],[-.089,.352,.016,.069],[-.137,.380,.025,.059],
    [-.185,.390,.026,.046],[-.226,.404,.035,.042],[-.258,.43,.043,.037],
    [-.276,.468,.049,.033],[-.283,.513,.05,.025],[-.291,.55,.049,.016]
  ],.02,.28,2.9);
  const right=arm([
    [.009,.316,-.005,.059],[.079,.393,-.025,.058],[.124,.431,-.060,.048],
    [.175,.452,-.08,.041],[.237,.461,-.091,.039],[.283,.486,-.098,.034],
    [.312,.53,-.096,.029],[.322,.572,-.083,.025],[.337,.615,-.068,.016]
  ],.027,.33,1.6);
  const back=arm([
    [-.062,.332,.003,.044],[-.117,.413,-.051,.045],[-.118,.46,-.092,.037],
    [-.107,.504,-.119,.033],[-.107,.557,-.140,.028],[-.122,.602,-.158,.025],
    [-.145,.643,-.167,.022],[-.156,.691,-.174,.014]
  ],.03,.34,3.4);
  const front=arm([
    [.003,.277,.016,.065],[.051,.319,.075,.061],[.098,.342,.128,.047],
    [.139,.367,.165,.038],[.162,.402,.186,.032],[.173,.447,.194,.024],
    [.181,.502,.198,.016]
  ],.021,.24,4.9);

  // The leathery leaves are obovate rather than lance-shaped. A gently
  // cupped lamina curls around its pale midrib and broadens near the tip.
  function foliage(head,count,scale){
    const lower=sub(head.end,head.prev).normalize();
    for(let j=0;j<count;j++){
      const k=j/(count-1),a=head.phase+j*2.39996+rand()*.16;
      const dir=ray(a),side=ray(a+PI*.5);
      const start=move(head.end,lower,-.078+.068*k);
      const length=scale*(.173-k*.049)*(.93+.20*rand());
      const width=length*(.266+rand()*.065);
      const tuck=head===high&&dir.z>.18 ? .53*k : 0;
      const elev=-.225+k*1.07+.31*(rand()-.5)-tuck;
      const arch=.156+.103*rand(),skew=(rand()-.5)*.28,bank=(rand()-.5)*1.36;
      const flick=.11*(rand()-.5);
      const mid=t=>{
        const p=move(move(start,dir,length*t*cos(elev)),side,length*skew*sin(t*PI));
        p.y+=length*(t*sin(elev)+arch*sin(t*PI*.92)+flick*pow(t,5));
        return p;
      };
      const stations=[0,.15,.39,.64,.80,.932,1];
      const shape=[.042,.18,.61,.936,1,.64,.052];
      const green=tint(0x0c4c3a,0x438531,.16+.65*k+.19*rand());
      const rim=tint(0x60903d,0xb0c14a,k);
      const weight=t=>head.w*(.72+.22*k)+(1-head.w*.86)*pow(t,1.32);
      const profiles=stations.map((t,i)=>{
        const p=mid(t),axis=sub(mid(t+.002),mid(t-.002)).normalize();
        const across=side.clone().applyAxisAngle(axis,bank*(.33+t*.72));
        const up=axis.clone().cross(across).normalize();
        const point=s=>{
          const span=width*shape[i];
          const q=move(p,across,span*s*(1+.077*s));
          return move(q,up,span*(.235*s*s+.055*s*sin(9*t+a)));
        };
        return {p,axis,across,up,point,t};
      });
      for(const top of [true,false]){
        const rows=profiles.map(({point,t},i)=>[-1,-.53,0,.53,1].map(s=>{
          const hue=tint(green,rim,.17*pow(abs(s),4)+.27*t*t);
          const light=[.44,.56,.75,.88,.95,.99,1.11][i]*(1+s*.094);
          const c=top?tone(hue,light):tone(tint(hue,0x356c60,.55),light*.84);
          return vertex(leaf,point(s),c,weight(t),s*.5+.5,t);
        }));
        strips(leaf,rows,false,top);
      }
      const rib=profiles.map(({p,t,up,across})=>[-1,1].map(s=>{
        const q=move(move(p,up,.00046),across,s*(.0017-.00153*t));
        return vertex(vein,q,tint(0xb4c358,green,t*t*.81),weight(t),s*.5+.5,t);
      }));
      strips(vein,rib,false,true);
      for(const s of [-1,1])for(let i=2;i<=4;i++){
        const a=profiles[i],b=profiles[i+1];
        const p=move(a.p,a.up,.00034),q=move(p,a.axis,.002);
        const r=move(b.point(s*.70),b.up,.00045);
        const c=tint(green,0xc3cc72,.29);
        const u=vertex(vein,p,c,weight(a.t),0,0),v=vertex(vein,q,c,weight(a.t),1,0);
        const w=vertex(vein,r,c,weight(b.t),.5,1);
        if(s===1)vein.indices.push(u,v,w);else vein.indices.push(u,w,v);
      }
    }
  }
  foliage(high,9,1.05);foliage(left,9,1.02);foliage(right,8,1.01);
  foliage(back,7,.94);foliage(front,8,.94);

  // Each cyme bears showy five-lobed flowers and a smaller number of
  // tightly rolled buds. The green calyx sits below the long corolla tube.
  function pedicel(head,dir,size,lift){
    const axis=dir.normalize();
    const root=move(head.end,Y,-.006);
    const p=move(move(head.end,Y,lift*size),axis,.023*size);
    const start=move(p,axis,-.012*size);
    sweep(vein,[
      [root,.0057*size,0x54763a,head.w],
      [move(lerp(root,start,.58),Y,.003),.0041*size,0x8ca337,head.w+.045],
      [start,.0044*size,0x9db74f,head.w+.08],
      [move(p,axis,-.006*size),.0075*size,0x71913a,head.w+.10],
      [p,.0063*size,0x587f39,head.w+.115]
    ],7,null,false,false);
    const u=(abs(axis.y)>.9?Z:Y).clone().cross(axis).normalize(),v=axis.clone().cross(u);
    const point=(d,r,a)=>move(move(move(p,axis,size*d),u,size*r*cos(a)),v,size*r*sin(a));
    return {point,p,axis};
  }
  function bud(head,dir,size,lift){
    const {point}=pedicel(head,dir,size,lift);
    const shape=[
      [0,.0059,0x8b9b35],[.012,.0072,0xc6ad48],[.035,.0098,0xe97d73],
      [.049,.0147,0xd44166],[.064,.0155,0xbe224e],[.079,.0107,0xe7355f],[.090,.0019,0xbc2041]
    ];
    const rows=shape.map(([d,r,c],i)=>seq(10,j=>{
      const t=i/6;
      const q=point(d,r*(j%2===0?1:.87),j*TAU/10+1.25*t);
      return vertex(blossom,q,tone(c,j%2===0?1.18:.72),head.w+.115+t*(.83-head.w),j/10,t);
    }));
    strips(blossom,rows,true);
    seal(blossom,rows.at(-1),point(.091,0,0),0xdf3766,.96);
  }
  function flower(head,dir,size,phase,lift=.038){
    const {point}=pedicel(head,dir,size,lift);
    const flex=t=>head.w+.115+(1-head.w-.115)*t;
    const tube=[[0,.0065,0xb8a34a],[.019,.0070,0xf29888],[.043,.0095,0xee8477],
      [.061,.0130,0xffb7a5],[.073,.0190,0xffd8bf]];
    const outer=tube.map(([d,r,c],i)=>seq(8,j=>{
      const a=phase+TAU*j/8;
      return vertex(blossom,point(d,r*(j%2===0?1:.95),a),tone(c,j%2===0?1.04:.86),flex(.53*i/4),j/8,i/4);
    }));
    strips(blossom,outer,true);
    const throat=seq(15,j=>vertex(blossom,point(.050,.0075,phase+TAU*j/15),
      j%3===0?0x933121:0xd38725,flex(.34),j/15,0));
    seal(blossom,throat,point(.048,0,0),0xb4591e,flex(.32));
    const blush=rand();
    for(let k=0;k<5;k++){
      const angle=phase+k*TAU/5, width=.98+.055*rand(),scale=.94+.10*rand(),curl=(rand()-.5)*.009;
      const rows=[
        // profile from inset throat to the folded rim
        [.050,.0074,.62832],[.068,.0145,.635],[.079,.024,.666],
        [.084,.039,.715],[.086,.054,.758],[.085,.064,.772],[.082,.072,.721]
      ];
      const samples=[-1,-.64,-.24,0,.24,.64,1];
      const patches=rows.map(([z,r,spread],i)=>samples.map(q=>{
        const t=i/6;
        const d=z+(.0057*q+curl+.0035*sin(6.5*q+angle))*t*t+.0021*sin(PI*t)*q*q;
        const a=angle+q*spread*(1+t*(width-1))+.175*t*t;
        const rho=r*(1+(scale-1)*t)*(1-.32*pow(t,2.2)*pow(abs(q),2.32));
        const hue0=[0xe0a52a,0xffcc63,0xffd4af,0xffbbc4,0xea5276,0xd82556,0xb3103d][i];
        const hue1=[0xc86826,0xf6b052,0xf1b192,0xec7990,0xd43169,0xb4174b,0x910c34][i];
        const color=tint(hue0,hue1,.64*abs(q)+.25*blush);
        const stripe=(i<3 && abs(q)<.01) ? [0x913c1c,0xc65830,0xf2a07e][i] : color;
        const front=tone(stripe,.96+.084*cos(5*q+angle)+.046*k/5);
        const back=tint(front,0xc12b4e,.31);
        const w=flex([.34,.495,.60,.72,.83,.93,1][i]);
        return {p:point(d,rho,a),front,back,w,q,t};
      }));
      for(const obverse of [true,false]){
        const ids=patches.map(row=>row.map(({p,front,back,w,q,t})=>
          vertex(blossom,p,obverse?front:back,w,.5+.5*q,t)));
        strips(blossom,ids,false,obverse);
      }
    }
  }
  flower(high,V(-.27,.29,1),1.05,.35,.038);
  flower(high,V(.73,.78,.18),.97,1.00,.045);
  bud(high,V(-.61,.92,-.18),.90,.052);
  flower(left,V(-.46,.45,.97),1.06,.14,.033);
  flower(left,V(.58,.78,.40),.90,1.27,.049);
  bud(left,V(-.83,.68,-.11),.93,.045);
  flower(right,V(.48,.53,.89),1.08,.82,.042);
  bud(right,V(.97,.56,-.26),1.04,.075);
  bud(right,V(-.37,.81,.19),.92,.063);
  flower(back,V(-.46,.67,.66),.95,1.95,.049);
  bud(back,V(.36,.82,-.57),.77,.041);
  flower(front,V(.27,.29,1),1.09,1.58,.033);
  bud(front,V(-.76,.72,.28),.85,.044);

  for(const b of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.weights,1));
    g.setIndex(b.indices);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true});
    const mesh=new THREE.Mesh(g,m);
    mesh.name=b.name;
    mesh.castShadow=mesh.receiveShadow=true;
    plant.add(mesh);
  }
  return plant;
}
