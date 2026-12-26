import * as THREE from 'three';

// The Starcatcher, an old village well.
export const view = [0.559, 0.356, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Starcatcher • village wishing well';
  let seed = 551092;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (a,b) => a + (b-a)*random();
  const choose = arr => arr[Math.floor(random()*arr.length)];
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
  const add = (a,b,s=1) => a.clone().addScaledVector(b,s);
  const sub = (a,b) => a.clone().sub(b);
  const mul = (a,b) => a.clone().multiplyScalar(b);
  const mix = (a,b,t) => a.clone().lerp(b,t);
  const unit = a => a.clone().normalize();
  const {sin,cos,PI,pow,sqrt,abs} = Math, tau = 2*PI;
  const polar = (a,r,y=0) => V(sin(a)*r,y,cos(a)*r);
  const tint = (color,n=1) => new THREE.Color(color).multiplyScalar(n);
  const surfaces=[];
  function finish(name,roughness,metalness=0,extra={}) {
    const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,...extra});
    const batch = {mat,p:[],c:[],uv:[]};
    surfaces.push(batch);
    return batch;
  }
  const stone = finish('River fieldstone • dove, flint and sandstone',.89);
  const mortar = finish('Deep umber lime mortar',.99);
  const wood = finish('Hewn cedar • amber heartwood',.68);
  const oak = finish('Bucket • oiled golden oak',.55);
  const grain = finish('Cedar grain and carved flutes',.78);
  const roof = finish('Rain-washed kingfisher glazed shingles',.44,.065);
  const iron = finish('Blue-black forged iron',.43,.51);
  const brass = finish('Burnished old brass and copper',.35,.60);
  const gilt = finish('Polished sun-gold edges',.28,.54);
  const hemp = finish('Twisted flax rope',.91);
  const water = finish('Well water • turquoise spring',.23,.17,{emissive:0x043940, emissiveIntensity:.40});
  const opal = finish('Star opal • faceted aqua',.19,.27,{emissive:0x00c5be,emissiveIntensity:.34});
  const moss = finish('Cushion moss • grass and lichen',.96);
  const leaf = finish('Trailing ivy and flowering wood sorrel',.74);
  const bronze=0xc77d35, gold=0xf5b94e, lightGold=0xffdb75, copper=0x9a542c;
  const darkIron=0x263649, blueIron=0x40556a;

  // Vertices are split at facet boundaries for an intentionally carved finish.
  function tri(m,a,b,c,color,out) {
    const n = sub(b,a).cross(sub(c,a));
    if(n.lengthSq()<1e-20) return;
    let shade = Array.isArray(color)? color:[color,color,color];
    if(out && n.dot(out)<0) {
      [b,c]=[c,b];
      shade = [shade[0],shade[2],shade[1]];
    }
    const axis=abs(n.y)>abs(n.x)&&abs(n.y)>abs(n.z)?1:abs(n.z)>abs(n.x)?2:0;
    let i=0;
    for(const p of [a,b,c]) {
      const col=shade[i++];
      const k=col.isColor ? col:tint(col);
      m.p.push(p.x,p.y,p.z);
      m.c.push(k.r,k.g,k.b);
      m.uv.push(axis===0?p.z:p.x,axis===1?p.z:p.y);
    }
  }
  function quad(m,a,b,c,d,color,out) {
    const s=Array.isArray(color)?color:[color,color,color,color];
    tri(m,a,b,c,[s[0],s[1],s[2]],out);
    tri(m,a,c,d,[s[0],s[2],s[3]],out);
  }
  function cap(m,r,mid,n,col) {
    for(let i=0;i<r.length;i++) tri(m,mid,r[i],r[(i+1)%r.length],col,n);
  }
  function span(m,a,b,center,colors) {
    for(let j=0;j<a.length;j++) {
      const k=(j+1)%a.length;
      quad(m,a[j],a[k],b[k],b[j],typeof colors==='function'?colors(j):colors, sub(mix(a[j],a[k],.5),center));
    }
  }
  function basis(u) {
    const a=unit((abs(u.y)>.91?Z:Y).clone().cross(u));
    return [a,u.clone().cross(a)];
  }
  // Turned profiles: successive [distance along axis, radius, color to next ring].
  function turn(m,o,axis,profile,col,n=16,closed=false) {
    const u=unit(axis), [a,b]=basis(u);
    const rings=profile.map(([t,r])=>Array.from({length:n},(_,i)=>{
      const f=tau*i/n;
      return add(add(add(o,u,t),a,r*cos(f)),b,r*sin(f));
    }));
    for(let i=0;i<rings.length-(closed?0:1);i++) {
      const [t,r,color=col]=profile[i], k=(i+1)%rings.length, [t2,r2]=profile[k];
      for(let j=0;j<n;j++) {
        const l=(j+1)%n;
        const axisNormal=add(mul(unit(sub(mix(rings[i][j],rings[i][l],.5),add(o,u,t))),t2-t),u,r-r2);
        quad(m,rings[i][j],rings[i][l],rings[k][l],rings[k][j],color,axisNormal);
      }
    }
    if(!closed) {
      cap(m,rings[0],add(o,u,profile[0][0]),mul(u,-1),profile[0][2]??col);
      cap(m,rings.at(-1),add(o,u,profile.at(-1)[0]),u,profile.at(-1)[2]??col);
    }
  }
  function cylinder(m,a,b,r,col,n=12,bev=.004) {
    const len=a.distanceTo(b), h=Math.min(bev,len*.32,r*.43);
    turn(m,a,sub(b,a),[[0,r-h],[h,r],[len-h,r],[len,r-h]],col,n);
  }
  function stud(o,axis,r,col=gold,m=brass,n=8) {
    turn(m,o,axis,[[-r*.22,r*.75],[0,r],[r*.35,r*.93],[r*.64,r*.55,tint(col,1.18)]],col,n);
  }
  function path(points,steps) {
    return new THREE.CatmullRomCurve3(points).getPoints(steps);
  }
  function rope(m,pts,r,col,n=7,ends=true) {
    let prev,side;
    for(let i=0;i<pts.length;i++) {
      const u=unit(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)]));
      if(!side) side=basis(u)[0];
      side=unit(add(side,u,-side.dot(u)));
      const v=u.clone().cross(side);
      const t=i/(pts.length-1);
      const rad=typeof r==='function'?r(t):r;
      const ring=Array.from({length:n},(_,j)=>add(add(pts[i],side,rad*cos(tau*j/n)),v,rad*sin(tau*j/n)));
      const c=typeof col==='function'?col(t):col;
      if(i>0) span(m,prev,ring,pts[i-1],c);
      if(ends && !i) cap(m,ring,pts[i],mul(u,-1),c);
      if(ends && i===pts.length-1) cap(m,ring,pts[i],u,c);
      prev=ring;
    }
  }
  // Swept rectangular joinery. The last coordinate in each section is its bevel.
  function section(o,u,v,w,h,b) {
    w*=.5; h*=.5; b=Math.min(b,w*.82,h*.82);
    return [[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b],[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b]]
      .map(([x,y])=>add(add(o,u,x),v,y));
  }
  function timber(m,pts,side,w,h,b,col) {
    let past;
    for(let i=0;i<pts.length;i++) {
      const t=i/(pts.length-1);
      const dir=unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));
      const v=unit(dir.clone().cross(side)),u=v.clone().cross(dir);
      const ring=section(pts[i],u,v,typeof w==='function'?w(t):w,typeof h==='function'?h(t):h,b);
      const c=typeof col==='function'?col(t):col;
      if(i) span(m,past,ring,pts[i-1],j=>tint(c,j%2?1.14:1));
      if(!i) cap(m,ring,pts[i],mul(dir,-1),tint(c,.86));
      if(i===pts.length-1) cap(m,ring,pts[i],dir,tint(c,1.02));
      past=ring;
    }
  }
  function beam(m,a,b,side,w,h,bev,color) {
    timber(m,[a,b],side,w,h,bev,color);
  }
  // Courses have hand-set joints and deliberately mismatched chamfer depths.
  const courses=[
    [0,.235,.966,12,.11], [.228,.448,.922,12,.365],
    [.441,.665,.91,12,.09], [.656,.891,1.015,14,.234]
  ];
  turn(mortar,V(0,0,0),Y,[[.012,.89],[.226,.885],[.232,.86],[.65,.854],[.682,.924],[.839,.924],[.839,.633],[.012,.633]],0x625857,40,true);
  function masonry(a,b,y,h,inside,outside,col,top,origin=V(0,0,0),m=stone) {
    const angular=(b-a), center=add(origin,polar((a+b)/2,(inside+outside)/2,y+h*.5));
    const ch = top===2?.0075:between(.023,.039);
    const profile = top===2?[[0,.85,.64],[.98,.04,.83],[h/ch-1,0,1],[h/ch,1,1.12]]:
      [[0,1.1,.54],[.84,.16,.69],[h/ch-1.36,0,.97],[h/ch-.36,.52,1.04],[h/ch,1.25,1.08]];
    const rockNoise=Array.from({length:12},()=>between(-1,1));
    let last,mid;
    for(let k=0;k<profile.length;k++) {
      const [up,clip,lum]=profile[k];
      const d=clip*ch, t=up*ch/h;
      const r=outside-d+(top===2?.055*t:0), ri=inside+d+(top===2?.055*t:0);
      const A=a+d/outside,B=b-d/outside;
      const c=top===2?.005:.037;
      const pts=[[A,r-c],[A+c/r,r],[A+(B-A)*.34,r],[B-(B-A)*.34,r],[B-c/r,r],[B,r-c],
        [B,ri+c],[B-c/ri,ri],[B-(B-A)*.34,ri],[A+(B-A)*.34,ri],[A+c/ri,ri],[A,ri+c]];
      const ring=pts.map(([theta,radius],j)=>{
        const q=rockNoise[j],shift=top===2?0:1;
        const nick=shift&&j>0&&j<5&&q<-.62 ? (1+q)*2.4 : 0;
        const cut=nick*Math.max(0,t-.6)*2.5;
        return add(origin,polar(theta+shift*.006*(t-.5),radius+shift*q*.012-.026*cut,y+up*ch+shift*q*(top?.004:.009)-.013*cut));
      });
      const color=tint(col,lum);
      mid=add(origin,polar(a+angular*.5,(ri+r)/2,y+up*ch));
      if(!k) cap(m,ring,mid,mul(Y,-1),color);
      if(k) {
        const lower=tint(col,profile[k-1][2]);
        span(m,last,ring,center,j=>{
          const fac=j===5||j===11?.72:j>6&&j<10?.81:1;
          const f1=fac*(1+.047*rockNoise[j]),f2=fac*(1+.047*rockNoise[(j+1)%12]);
          return [tint(lower,f1),tint(lower,f2),tint(color,f2),tint(color,f1)];
        });
      }
      if(k===profile.length-1) cap(m,ring,mid,Y,color);
      last=ring;
    }
  }
  for(let row=0;row<4;row++) {
    const [base,end,r,n,start]=courses[row], angles=[];
    for(let i=0;i<n;i++) angles.push(start+tau*i/n+between(-.031,.031));
    angles.push(angles[0]+tau);
    for(let i=0;i<n;i++) {
      const col= row===3?choose([0xcbbaa1,0xb7b5ac,0xddcaad,0xc4b8ae,0xbcaa97,0xc5c3b7]):
        choose([0x92898b,0x8b9298,0xaa9b91,0xa89f97,0x788492,0x9a99a3,0x858b9b,0xb19c87]);
      const h=end-base+between(-.006,.008);
      masonry(angles[i]+.005,angles[i+1]-.005,base,h,row===3?.574:.596,r+between(-.013,.012),tint(col,between(.93,1.07)*(row===3?.87:1)),row===3);
    }
  }
  function spring(o,r) {
    const point=(a,s)=>add(o,polar(a,r*s,0));
    for(let j=0;j<3;j++) for(let i=0;i<42;i++) {
      const a=tau*i/42,b=tau*(i+1)/42, lo=[0,.52,.84][j],hi=[.52,.84,1][j];
      const colors=[0x136878,0x168e92,0x118487,0x073e52];
      const c=colors[j],d=colors[j+1];
      quad(water,point(a,lo),point(b,lo),point(b,hi),point(a,hi),[c,c,d,d],Y);
    }
    for(const [start,length,rad] of [[.4,1.5,.65],[1.97,.52,.72],[3.26,1.18,.58],[4.7,.88,.61],[2.3,.91,.28]]) {
      const pts=Array.from({length:14},(_,i)=>add(point(start+length*i/13,rad),Y,.002));
      rope(water,pts,t=>r*(.001+.008*sin(PI*t)),0x7ee8d4,5);
    }
  }
  spring(V(0,.715,0),.629);

  const cedar=0xa85a31, chestnut=0x7e3e26, honey=0xc07a41;
  const rise=(x,z)=>3.015-1.17*abs(x)+.36*x*x+.083*z*z;
  const postX=y=>.822+.045*(y-.89);
  const axisH=1.695;
  // Tapered brush strokes cut into the large flat faces of the timbers.
  function streak(pts,width,across,col,m=grain) {
    let left,right;
    for(let j=0;j<pts.length;j++) {
      const t=j/(pts.length-1),r=width*pow(sin(PI*t),.72);
      const v=typeof across==='function'?across(t):across;
      const a=add(pts[j],v,r),b=add(pts[j],v,-r);
      if(j) {
        const n=sub(pts[j],pts[j-1]).cross(v);
        quad(m,left,right,b,a,col,n);
        quad(m,left,right,b,a,col,mul(n,-1));
      }
      left=a; right=b;
    }
  }
  function postCollar(side,y,w,d,h,col,m=iron) {
    const x=side*postX(y);
    beam(m,V(x,y-h/2,0),V(x,y+h/2,0),X,w,d,.021,col);
  }
  for(const s of [-1,1]) {
    const pos=y=>V(s*postX(y),y,0);
    timber(wood,[pos(.874),pos(1.135),pos(1.65),pos(2.106)],X,
      t=>.232-.03*sin(t*PI),.274,.023,cedar);
    postCollar(s,.935,.298,.347,.099,darkIron);
    postCollar(s,1.019,.268,.313,.078,blueIron);
    postCollar(s,.98,.304,.351,.019,bronze,brass);
    postCollar(s,1.064,.276,.322,.023,gold,brass);
    postCollar(s,1.572,.245,.297,.066,blueIron);
    postCollar(s,1.546,.25,.305,.017,bronze,brass);
    postCollar(s,1.918,.268,.316,.088,blueIron);
    postCollar(s,1.957,.276,.327,.021,gold,brass);
    for(const z of [-1,1]) {
      for(const [y,d] of [[.935,.174],[1.573,.149],[1.915,.159]]) stud(add(pos(y),Z,z*d),mul(Z,z),.022);
      for(let j=0;j<6;j++) {
        const offset=(j-2.5)*.027;
        const a=between(1.044,1.23),b=between(1.45,1.612),phase=between(0,tau);
        const pts=Array.from({length:13},(_,i)=>{
          const y=a+(b-a)*i/12;
          return V(s*postX(y)+offset+.007*sin(12*y+phase)+.004*sin(27*y+phase),y,.1382*z);
        });
        streak(pts,between(.002,.005),X,j%3===0?0xcf8144:0x784026);
      }
      // Curved knee braces, mortised below the front and rear rafters.
      const brace=path([V(s*.866,1.787,.096*z),V(s*.869,1.9,.257*z),V(s*.881,1.996,.47*z),V(s*.883,2.065,.711*z)],8);
      timber(wood,brace,X,.128,t=>.14-.052*sin(PI*t),.015,honey);
      for(const q of [-1,1]) {
        const pts=brace.map(p=>add(p,X,q*.065));
        streak(pts,.007,Y,0x864125);
      }
      stud(V(s*.886,2.09,z*.94),mul(Z,z),.049,bronze);
    }
    for(const face of [-1,1]) {
      const dye=[0xd98a49,0x713520,0x7c3b25,0xd28c50];
      for(let j=0;j<6;j++) {
        const pts=Array.from({length:13},(_,i)=>{
          const y=1.034+.046*i;
          const edge=.116-.014*(y-.874)/.261;
          return V(postX(y)*s+face*Math.max(.104,edge),y,(j-2.5)*.032+.005*sin(i+j*.6));
        });
        streak(pts,.0035,Z,dye[j%4]);
      }
    }
    beam(wood,V(s*.886,2.086,-.942),V(s*.886,2.086,.942),X,.205,.2,.024,chestnut);
    for(const z of [-.76,.76]) {
      beam(iron,V(s*.886,2.086,z-.043),V(s*.886,2.086,z+.043),X,.22,.212,.022,blueIron);
      stud(V(s*.994,2.082,z),mul(X,s),.022,gold);
    }
  }
  // The underside is built up of broad curved planks with shadowed seams.
  const sweep=(s,z,y=0,start=0,end=1.346,n=14)=>Array.from({length:n+1},(_,i)=>{
    const x=s*(start+(end-start)*i/n);
    return V(x,rise(x,z)+y,z);
  });
  for(const s of [-1,1]) {
    for(let j=0;j<8;j++) {
      const z=-.886+(j+.5)*.2215;
      timber(wood,sweep(s,z,-.032),Z,.221,.072,.008,j%3===0?0x743825:0x8e4828);
    }
    // Front, rear, and middle rafters with a lighter carved edge.
    for(const z of [-.899,0,.899]) {
      const pts=sweep(s,z,-.114,.004,1.366);
      timber(wood,pts,Z,.144,t=>.174+.061*t*t,.021,z===0?chestnut:cedar);
      if(!z) continue;
      const face=Math.sign(z);
      for(let j=0;j<4;j++) {
        const line=pts.map((p,i)=>add(add(p,Z,.0733*face),Y,-.045+j*.031+.006*sin(i*.83+j*2)));
        streak(line,j===3?.005:.003,Y,j%2?0xd88d49:0x874025);
      }
      const scroll=sweep(s,z+.075*face,-.186,.12,1.32,22);
      rope(brass,scroll,t=>.006+.007*sin(t*PI),gold,6);
      for(const x of [.58,1.07,1.275]) {
        const p=V(x*s,rise(x,z)-.108,z+.073*face);
        stud(p,mul(Z,face),x>1.2?.039:.024,gold);
      }
      timber(iron,sweep(s,z,-.11,1.177,1.274,2),Z,.155,.244,.022,blueIron);
    }
    // Exposed eave with a hand-hewn rising tip.
    const eave=Array.from({length:15},(_,i)=>{
      const z=-.973+1.946*i/14;
      return V(1.311*s,rise(1.311,z)-.108,z);
    });
    timber(wood,eave,X,.102,.193,.018,honey);
    timber(wood,eave.map(p=>add(add(p,Y,.138),X,-.026*s)),X,.142,.124,.014,0x623420);
    timber(roof,eave.map(p=>add(add(p,Y,.168),X,.011*s)),X,.102,.049,.011,0x1c525c);
    for(let i=0;i<5;i++) {
      const pts=eave.map((p,j)=>add(add(p,X,s*.052),Y,(i-2)*.028+.007*sin(.7*j+i)));
      streak(pts,i===3?.006:.004,Y,i%2?0x92522e:0xe8a65c);
    }
    for(const z of [-.859,-.046,.859]) {
      const e=V(s*1.312,rise(1.312,z)-.11,z);
      beam(iron,add(e,Z,-.039),add(e,Z,.039),X,.124,.209,.018,blueIron);
      stud(add(e,X,s*.062),mul(X,s),.027);
    }
  }

  // Fish-scale shingles. Each lip is raised clear of the next course.
  const tiles=[0x168e91,0x167c84,0x298e91,0x218893,0x217c8a,0x2b9192,0x358f94,0x33828c];
  function shingle(s,x,z,w,col) {
    const len=between(.325,.345);
    const outline=[[.025,-.408],[.04,-.5],[.754,-.5],[.869,-.418],[.971,-.23],[1,.01],
      [.968,.232],[.893,.408],[.745,.5],[.046,.5],[.022,.42],[.01,0]];
    const tilt=between(-.015,.015);
    function pt(d,k,h) {
      const xx=(x+len*d)*s,zz=z+k*w;
      return V(xx,rise(xx,zz)+.009+.085*d+tilt*k+h,zz);
    }
    const bottom=outline.map(([d,k])=>pt(d,k,0));
    const shoulder=outline.map(([d,k])=>pt(d,k,.043));
    const top=outline.map(([d,k])=>pt((d-.5)*.932+.5,k*.927,.059));
    const center=pt(.5,0,.057),mid=pt(.5,0,.031);
    span(roof,bottom,shoulder,mid,tint(col,.47));
    span(roof,shoulder,top,mid,j=>tint(col,j>=2&&j<=7?1.31:1.06));
    cap(roof,bottom,pt(.5,0,0),mul(Y,-1),tint(col,.38));
    const v=i=>tint(col,.51+.65*outline[i][0]);
    for(let j=0;j<top.length;j++) {
      const k=(j+1)%top.length;
      tri(roof,center,top[j],top[k],[tint(col,.92),v(j),v(k)],Y);
    }
    // A painted glaze stroke picks up light just inside the scalloped edge.
    const arc=(i,sign)=>add(mix(top[i],center,.135+sign*.036*sin(PI*(i-2)/6)),Y,.0015);
    if(w>.2) for(let j=2;j<8;j++) {
      quad(roof,arc(j,1),arc(j+1,1),arc(j+1,-1),arc(j,-1),tint(col,1.435),Y);
    }
    if(x>1&&w>.2) {
      const n=unit(V(s*(1.17-.72*1.28-.085/len),1,-.166*z));
      const origin=add(mix(center,top[5],.48),Y,.0016);
      const u=unit(sub(top[5],center));
      const v=unit(n.clone().cross(u));
      for(const q of [-1,1]) {
        tri(roof,add(origin,v,.021*q),add(origin,u,-.045),add(origin,u,.045),0x145769,n);
      }
      stud(origin,n,.0125,gold,gilt,6);
    }
  }
  for(const s of [-1,1]) for(let row=0;row<6;row++) {
    const count=row%2?7:8;
    const edges=Array.from({length:count+1},(_,i)=>{
      if(!i) return -1.017;
      if(i===count) return 1.017;
      return -1.017+2.034*(i-(row%2?0:.5))/7 +between(-.012,.012);
    });
    for(let i=0;i<count;i++) {
      const z=(edges[i]+edges[i+1])/2;
      shingle(s,row*.211-.021+between(-.008,.009),z,edges[i+1]-edges[i]-.005,
        tint(choose(tiles),between(.87,1.12)*(1.065-.022*row)));
    }
  }
  // Arched rolled ridge and warm metal seams.
  function ridge(z) { return V(0,rise(0,z)+.068,z); }
  for(let j=0;j<7;j++) {
    const a=-1.028+j*.294,b=a+.294;
    const p=ridge(a),q=ridge(b);
    cylinder(roof,p,q,.128,j%2?0x286c78:0x297a81,12,.01);
    cylinder(brass,ridge(a-.011),ridge(a+.011),.137,bronze,12,.004);
  }
  cylinder(brass,ridge(1.014),ridge(1.04),.137,bronze,12,.004);
  function star(o,n,r,detail=true) {
    const [u,v]=basis(n);
    const center=add(o,n,.31*r);
    for(let i=0;i<8;i++) {
      const theta=tau*i/8;
      const point=(a,t,h=0)=>add(add(add(o,u,r*cos(a)*t),v,r*sin(a)*t),n,r*h);
      const mid=point(theta,i%2?.57:1,.045);
      const a=point(theta-PI/8,.365),b=point(theta+PI/8,.365);
      tri(gilt,center,a,mid,[lightGold,gold,0xffe69d],n);
      tri(gilt,center,b,mid,[gold,bronze,0xeeb240],n);
      for(const p of [a,b]) quad(brass,p,mid,add(mid,n,-.102*r),add(p,n,-.102*r),bronze,sub(p,o));
    }
    if(detail) {
      const c=add(o,n,.29*r);
      cylinder(brass,add(c,n,-.064*r),add(c,n,.042*r),.278*r,bronze,8,.002);
      stud(add(c,n,.042*r),n,.22*r,0x57eadd,opal,8);
    }
  }
  for(const f of [-1,1]) {
    const n=mul(Z,f);
    const end=ridge(f*1.036);
    cylinder(iron,end,add(end,n,.024),.11,blueIron,12,.005);
    stud(add(end,n,.019),n,.075,gold,brass,12);
    stud(add(end,n,.059),n,.032,0x68ebd6,opal,8);
    const peak=V(0,rise(0,.847)+.145,.847*f);
    turn(brass,peak,Y,[[-.045,.052],[.035,.075],[.058,.061],[.069,.039],[.118,.039],[.131,.02]],gold,8);
    turn(gilt,peak,Y,[[.102,.014],[.159,.055],[.256,.002]],lightGold,6);
    // Curving collar tie frames an inset star, open to light from below.
    const tie=Array.from({length:21},(_,i)=>{
      const x=(i-10)*.094;
      return V(x,2.405-.302*x*x,.849*f);
    });
    timber(wood,tie,Z,.131,t=>.162-.044*sin(t*2*PI)**2,.016,0xb66b39);
    for(let i=0;i<2;i++) {
      const pts=tie.map(p=>add(add(p,n,.067),Y,i?.036:-.044));
      streak(pts,.006,Y,i?0x7d3f26:0xe29b4d);
    }
    for(let i=-3;i<=3;i++) {
      const x=i*.115;
      beam(wood,V(x,2.412-.308*x*x,f*.841),V(x,rise(x,.841)-.092,f*.841),X,.114,.111,.007,i%2?0x753b25:0x89462a);
    }
    for(const s of [-1,1]) {
      const pts=path([V(.176*s,2.566,.981*f),V(.265*s,2.487,.986*f),V(.422*s,2.443,.984*f),V(.53*s,2.441,.98*f)],8);
      rope(brass,pts,t=>.014-.008*t,gold,7);
      const p=V(.627*s,2.292,.924*f);
      stud(p,n,.054,bronze,brass,8);
      stud(add(p,n,.032),n,.026,lightGold,gilt,6);
    }
    const center=V(0,2.658,.906*f);
    turn(brass,center,n,[[-.047,.183],[.008,.238,copper],[.059,.245],[.082,.231,gold],[.10,.207]],bronze,24);
    turn(iron,center,n,[[.093,.20],[.106,.195],[.116,.182]],0x17455b,24);
    star(add(center,n,.128),n,.232);
    const drop=V(0,2.335,f*.936);
    turn(brass,drop,Y,[[-.025,.022],[.033,.025],[.05,.048],[.095,.047]],gold,8);
    turn(opal,drop,Y,[[-.169,.001],[-.077,.061],[-.012,.017]],0x28d5cc,6);
    turn(brass,drop,Y,[[-.034,.038],[-.019,.034],[.001,.016]],lightGold,8);
  }
  // Windlass and the outboard spoked pulley with its offset handle.
  const hub=V(0,axisH,0);
  const shaft=x=>add(hub,X,x);
  turn(wood,hub,X,[[-1.034,.066],[-1.016,.088],[-.638,.088],[-.617,.106],[.613,.106],[.634,.088],[1.094,.088],[1.12,.064]],honey,16);
  for(const s of [-1,1]) {
    const n=mul(X,s);
    for(const f of [.699,.982]) {
      turn(iron,shaft(s*f),n,[[-.036,.127],[-.026,.141],[.014,.141],[.029,.119],[.03,.082]],blueIron,12);
      turn(brass,shaft(s*f),n,[[.018,.111],[.03,.111],[.04,.102]],gold,12);
    }
    turn(iron,shaft(s*.39),n,[[-.031,.15],[-.023,.178],[.015,.178],[.032,.154],[.04,.109]],darkIron,16);
    turn(brass,shaft(s*.39),n,[[-.014,.175],[-.008,.184],[.016,.184],[.029,.164],[.036,.152],[.033,.136]],gold,16);
    for(const x of [.458,.509]) cylinder(wood,shaft(s*x),shaft(s*(x+.01)),.109,0x814320,16,.003);
    cylinder(brass,shaft(s*.55),shaft(s*.61),.117,bronze,16,.006);
    for(let j=0;j<12;j++) {
      const theta=tau*(j+.48)/12;
      const pts=Array.from({length:6},(_,i)=>{
        const p=shaft(s*(.404+i*.032)),q=theta+.038*sin(i*2+j);
        return add(p,V(0,cos(q),sin(q)),.108);
      });
      streak(pts,.003,V(0,-sin(theta),cos(theta)),j%2?0x934726:0xeca556);
    }
  }
  stud(shaft(-1.037),mul(X,-1),.074,gold,brass,10);
  const pulley=shaft(1.103);
  turn(wood,pulley,X,[[-.044,.191],[-.036,.237],[.036,.237],[.044,.227],[.044,.188],[.031,.176],[-.031,.176]],honey,24,true);
  for(const s of [-1,1]) {
    const n=mul(X,s);
    turn(brass,pulley,n,[[.019,.226],[.021,.246],[.045,.246],[.054,.231,gold],[.054,.206],[.038,.203]],bronze,24,true);
    for(let j=0;j<8;j++) {
      const p=add(pulley,V(.054*s,.221*cos(j*PI/4),.221*sin(j*PI/4)));
      stud(p,n,.013,lightGold,gilt,6);
    }
  }
  for(let j=0;j<6;j++) {
    const t=j*tau/6;
    const p=add(pulley,V(0,.199*sin(t),.199*cos(t)));
    beam(wood,pulley,p,X,.053,.052,.008,cedar);
  }
  turn(iron,pulley,X,[[-.098,.069],[-.058,.105],[.053,.105],[.091,.082]],blueIron,12);
  turn(brass,pulley,X,[[.057,.095],[.065,.104],[.088,.098],[.095,.069]],gold,12);
  const crank=add(pulley,V(.112,-.316,.196));
  const crankTop=add(pulley,X,.112);
  timber(iron,[crankTop,mix(crankTop,crank,.51),crank],X,.058,t=>.094-.038*sin(PI*t),.011,blueIron);
  for(const p of [crankTop,crank]) {
    cylinder(brass,add(p,X,-.039),add(p,X,.041),.065,bronze,10,.008);
    stud(add(p,X,.04),X,.037,gold,brass,8);
  }
  turn(wood,crank,X,[[.023,.033],[.071,.035],[.096,.05],[.197,.055],[.239,.047],[.253,.021]],honey,12);
  cylinder(brass,add(crank,X,.063),add(crank,X,.094),.053,gold,12,.004);
  cylinder(brass,add(crank,X,.217),add(crank,X,.242),.052,bronze,12,.004);
  stud(add(crank,X,.245),X,.026,gold);

  function winding(x1,x2,r,turns,col) {
    const steps=18*turns;
    const pts=Array.from({length:steps+1},(_,i)=>{
      const a=tau*turns*i/steps+.14;
      return V(x1+(x2-x1)*i/steps,axisH-r*sin(a),r*cos(a));
    });
    rope(hemp,pts,.022,t=>tint(col,.95+.045*sin(t*turns*8)),8);
    return pts;
  }
  winding(.351,-.35,.127,16,0xad743b);
  const endRope=winding(-.345,.048,.164,9,0xc59354).at(-1);

  // Bucket: individually tapered staves, two riveted bands and a hinged bail.
  const bucket=V(.043,.889,.79);
  const bucketFront=polar(.31,1),bucketSide=polar(.31+PI/2,1);
  const local=(x,y,z)=>add(add(add(bucket,bucketSide,x),Y,y),bucketFront,z);
  const staves=13;
  cylinder(oak,local(0,.006,0),local(0,.031,0),.177,cedar,16,.005);
  for(let j=0;j<staves;j++) {
    const a=.31+tau*(j-.5)/staves,b=.31+tau*(j+.5)/staves;
    const c=choose([0xe39849,0xcd7236,0xd48a43,0xc07133,0xd48838]);
    masonry(a+.006,b-.006,.001,between(.352,.364),.159,.19,c,2,bucket,oak);
    const t=(a+b)/2;
    for(const off of [-.08,.089]) {
      const pts=Array.from({length:9},(_,i)=>add(bucket,polar(t+off+.016*sin(i+.2*j),.191+.0069*i,.005+i*.0438)));
      streak(pts,.0028,polar(t+PI/2,1),off<0?0xf1b360:0xa3622b);
    }
  }
  for(const y of [.056,.291]) {
    const r=.195+.155*y;
    turn(iron,bucket,Y,[[y-.032,r-.013],[y-.028,r],[y+.021,r+.007],[y+.03,r+.002],[y+.024,r-.013]],blueIron,26,true);
    turn(brass,bucket,Y,[[y+.01,r+.003],[y+.014,r+.009],[y+.024,r+.01],[y+.026,r]],gold,26,true);
    for(let j=0;j<staves;j++) {
      const a=.31+tau*j/staves;
      stud(add(bucket,polar(a,r+.004,y-.008)),polar(a,1),.012,gold,brass,7);
    }
  }
  spring(local(0,.311,0),.218);
  turn(oak,bucket,Y,[[.309,.206],[.31,.224],[.339,.224],[.339,.208]],0x955032,26,true);
  const jewel=local(0,.178,.22);
  cylinder(brass,add(jewel,bucketFront,-.013),add(jewel,bucketFront,.017),.078,gold,12,.003);
  cylinder(iron,add(jewel,bucketFront,.016),add(jewel,bucketFront,.023),.064,0x245265,12,.002);
  star(add(jewel,bucketFront,.027),bucketFront,.061,false);
  for(const s of [-1,1]) {
    const n=mul(bucketSide,s);
    cylinder(iron,local(.228*s,.294,0),local(.269*s,.294,0),.032,darkIron,10,.004);
    stud(local(.267*s,.294,0),n,.019,gold);
  }
  const bail=Array.from({length:23},(_,i)=>local(.253*cos(PI*i/22),.294+.222*sin(PI*i/22),-.117*sin(PI*i/22)));
  rope(iron,bail,.011,blueIron,8);
  const grip=local(0,.514,-.116);
  cylinder(oak,add(grip,bucketSide,-.087),add(grip,bucketSide,.087),.022,honey,10,.004);
  const hanging=path([endRope, V(.043,1.556,.203),V(.031,1.446,.328),V(.019,1.388,.523),add(grip,V(0,.004,-.031))],44);
  rope(hemp,hanging,.021,0xc68d4b,9);
  // Contrasting twisted strand, carried into the hitch around the handle.
  const twist=hanging.map((p,i)=>{
    const a=i*1.21, tangent=unit(sub(hanging[Math.min(i+1,44)],hanging[Math.max(i-1,0)]));
    return add(add(p,X,.02*cos(a)),tangent.cross(X),.02*sin(a));
  });
  rope(hemp,twist,.0032,0x8b5129,5);
  const knot=Array.from({length:36},(_,i)=>{
    const t=i/35,a=t*5*PI;
    return add(add(add(grip,bucketSide,-.03+.06*t),Y,.034*sin(a)),bucketFront,-.035*cos(a));
  });
  rope(hemp,knot,.014,0xd5a050,7);
  rope(hemp,path([knot.at(-1),local(.023,.488,-.066),local(.046,.456,-.075),local(.054,.423,-.056)],7),t=>.011+t*.005,0xe1ab59,6);

  // Moss follows the stone lip and runs into the joints. Each patch has
  // a different silhouette on its flat and vertical faces.
  function cushion(angle,width,r,y,sz,base) {
    const count=Math.ceil(width*35)+6;
    let prev,prevShade;
    for(let i=0;i<=count;i++) {
      const t=i/count, theta=angle+(t-.5)*width;
      const h=pow(sin(t*PI),.46);
      const f=sz*h*(.85+.26*sin(t*6*PI)+.07*cos(t*13*PI));
      const g=sz*h*(.91+.23*cos(t*9*PI)+.14*sin(t*4*PI));
      const k=h*sz*(.85+.09*sin(23*t)+.07*cos(41*t));
      const shape=[
        [-.166*f,-.022,-.14,.56],[-.151*f,.001,.022,.89],[-.099*f,.004,.055,1.18],
        [-.027*k,.003,.062,1.08],[.026*k,.001,.048,1.02],[.051*k,-.024,.011,.81],
        [.036*k,-.025,-.076*g/(k+.001),.62],[.012*k,-.018,-.128*g/(k+.002),.47],[-.026,-.022,-.126*g/(k+.001),.41]
      ];
      const row=shape.map(([d,b,up])=>polar(theta,r+d,y+b+up*k));
      const shades=shape.map(([,,,lum])=>tint(base,lum*(1+.12*sin(theta*26)+.055*cos(64*theta))));
      if(prev) for(let j=1;j<shape.length;j++) {
        const out=unit(add(Y,polar(theta,1),j<4?.27:8));
        quad(moss,prev[j-1],row[j-1],row[j],prev[j],[prevShade[j-1],shades[j-1],shades[j],prevShade[j]],out);
      }
      prev=row; prevShade=shades;
    }
  }
  const patches=[
    [.94,.74,1.016,.892,1.24,0x87b737],[-.699,.599,1.012,.892,1.16,0x8eb53b],
    [-1.948,.584,1.015,.888,.97,0x92b542],[2.53,.806,1.006,.887,1.27,0x84ad3c],
    [-2.835,.425,1.008,.878,.89,0x8ead48],[1.651,.412,.934,.453,.68,0x779f3c],
    [.382,.351,.929,.449,.55,0x789e3c],[-.768,.328,.939,.23,.65,0x62923a],
    [2.74,.462,.935,.443,.65,0x6b9137],[-1.828,.353,.937,.236,.65,0x7ba349],
    [.89,.57,.959,.237,.72,0x7aa63a],[-.155,.305,.965,.232,.49,0x849f38]
  ];
  for(const args of patches) cushion(...args);
  function ivy(p,axis,normal,w,col) {
    const v=unit(axis), u=unit(v.clone().cross(normal));
    const n=unit(u.clone().cross(v));
    const pt=(x,y,z)=>add(add(add(p,v,w*y),u,w*x),n,w*z);
    const ring=[[0,0,.02],[.47,-.108,.04],[.666,.125,.175],[.52,.536,.031],[.258,.673,.046],[0,1.04,-.09],
      [-.258,.673,.046],[-.52,.536,.031],[-.666,.125,.175],[-.47,-.108,.04]].map(q=>pt(...q));
    const mid=pt(0,.365,.221);
    for(let j=0;j<ring.length;j++) {
      const a=ring[j],b=ring[(j+1)%ring.length];
      const c=tint(col,j<5?1.12:.88);
      tri(leaf,a,b,mid,[c,c,tint(col,1.26)],n);
      tri(leaf,a,b,mid,tint(col,.63),mul(n,-1));
    }
    const ridge=add(mid,n,.001);
    const left=add(ridge,u,-w*.033),right=add(ridge,u,w*.033);
    tri(leaf,left,right,add(p,n,.002),tint(col,1.53),n);
    tri(leaf,left,right,add(ring[5],n,.001),tint(col,1.46),n);
  }
  const greenery=[0x62a442,0x57973e,0x83b535,0x8ebe35,0x64a53d,0x378456];
  function vine(theta,length,spread,curve,count) {
    const at=t=>{
      const y=.921-length*t;
      const angle=theta+spread*t+curve*sin(t*tau*1.09);
      const r=y>.875?1.043:y>.661?1.056:y>.528?1.054-.085*(.661-y)/.133:y>.233?.96:.995;
      return [polar(angle,r,y),angle];
    };
    rope(leaf,Array.from({length:24},(_,i)=>at(i/23)[0]),t=>.013-.009*t,0x526d21,6);
    for(let i=0;i<count;i++) {
      const t=(i+.33)/count,[p,a]=at(t),s=i%2?1:-1;
      const n=polar(a,1,.18);
      const u=polar(a+PI/2,s,-between(.45,1.55));
      const q=add(p,u,.021);
      rope(leaf,[p,q],.0045,0x669439,5);
      ivy(q,add(u,n,.32),n,(.126-.059*t)*between(.83,1.1),choose(greenery));
    }
  }
  vine(.756,.72,.16,.094,11);
  vine(1.055,.423,.122,.068,6);
  vine(-.609,.491,-.122,-.079,7);
  vine(2.456,.6,.096,-.093,9);
  vine(-1.971,.368,-.083,.065,5);
  function flower(p,n,r) {
    const [u,v]=basis(n);
    for(let i=0;i<5;i++) {
      const a=tau*i/5+.27;
      const delta=add(mul(u,r*cos(a)),v,r*sin(a));
      const side=mul(n.clone().cross(delta),.328);
      const b=add(add(p,delta,.686),n,r*.22);
      const tip=add(add(p,delta,1.02),n,r*.3);
      const l=add(b,side),q=sub(b,side);
      quad(leaf,p,l,tip,q,[0xf3ba47,0xfff5c5,0xfff9db,0xffe6a8],n);
      quad(leaf,p,l,tip,q,0xedd085,mul(n,-1));
    }
    stud(add(p,n,r*.055),n,r*.341,0xffac13,leaf,6);
  }
  for(const [a,r,f] of [[.739,.943,3],[1.093,.965,1],[-.607,.95,2],[-2.097,.934,1],[2.61,.94,3],[.871,.918,0],[-.833,.913,0]]) {
    const anchor=polar(a,r,.934);
    for(let i=0;i<6;i++) {
      const d=a+(i/6)*tau;
      ivy(anchor,polar(d,1,between(.41,1.9)),polar(d,-.58,1),between(.07,.133),choose(greenery));
    }
    for(let i=0;i<f;i++) {
      const p=polar(a-.049+i*.062,r+.044+(i%2)*.04,1.031+between(-.012,.012)-i*.018);
      rope(leaf,[anchor,p],.0041,0x609139,5);
      flower(p,unit(polar(a,1,between(.73,1.42))),between(.032,.05));
    }
  }
  function onCap(p) {
    const data=stone.p,ray=new THREE.Ray(add(p,Y,1),mul(Y,-1));
    const hit=V(0,0,0),a=V(0,0,0),b=a.clone(),c=a.clone();
    for(let i=0;i<data.length;i+=9) {
      if(data[i+1]<.86||data[i+4]<.86||data[i+7]<.86) continue;
      if(ray.intersectTriangle(a.fromArray(data,i),b.fromArray(data,i+3),c.fromArray(data,i+6),false,hit)) {
        p.y=Math.max(p.y,hit.y);
      }
    }
    return p;
  }
  for(const a of [.397,.473,.31,-.349,2.925,2.821]) {
    const p=onCap(polar(a,between(.752,.86),.877));
    cylinder(gilt,p,add(p,Y,.009),.034,lightGold,10,.002);
    stud(add(p,Y,.009),Y,.018,gold,brass,6);
  }
  // Rounded clumps break up the moss silhouette above the angular fieldstone.
  function mossPillow(a,r,y,w,d,h,color) {
    const p=polar(a,r,y),u=polar(a+PI/2,w),v=polar(a,d);
    let past;
    const phase=between(0,1);
    for(const [elev,rad,k] of [[-.69,.67,.49],[0,1,.83],[.62,.89,1.11],[.91,.54,1.32]]) {
      const ring=Array.from({length:7},(_,i)=>{
        const t=tau*i/7+phase;
        return add(add(add(p,u,rad*cos(t)),v,rad*sin(t)),Y,elev*h);
      });
      if(past) span(moss,past,ring,p,tint(color,k));
      else cap(moss,ring,add(p,Y,-h),mul(Y,-1),tint(color,.48));
      past=ring;
    }
    cap(moss,past,add(p,Y,h),Y,tint(color,1.38));
  }
  for(const [angle,width,r,y,sz] of patches) {
    const count=Math.ceil(18*width);
    for(let i=0;i<count;i++) {
      const t=(i+.35)/count,a=angle+width*(t-.5);
      const scale=(.44+.56*sin(t*PI))*sz;
      const rad=between(.047,.085)*scale;
      const isTop=y>.8;
      const depth=isTop?.013:.022;
      const p=polar(a,r+depth,y);
      const c=choose([0x518339,0x588837,0x739f33,0x829f39,0x4a803e]);
      mossPillow(a,r+depth,y-.016*scale,rad,rad*.84,rad*between(.7,1.32),c);
      if(i%3===0) {
        mossPillow(a+.011,r+.02,y-.078*scale,rad*.71,rad*.64,rad*1.04,tint(c,.82));
      }
      if(i%4===1) {
        const from=add(p,Y,rad*.25);
        for(let j=-1;j<=1;j++) {
          const n=polar(a,1,.2);
          const dir=add(polar(a+PI/2,.86*j,1),n,.59);
          ivy(from,dir,n,between(.048,.093)*scale,choose(greenery));
        }
        if(!isTop && i===1) {
          const pos=add(add(from,polar(a,1),.049),Y,.047);
          rope(leaf,[from,pos],.004,0x6d942a,5);
          flower(pos,unit(polar(a,1,.64)),.024);
        }
      }
    }
  }
  for(const {mat,p,c,uv} of surfaces) {
    if(!p.length) continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
