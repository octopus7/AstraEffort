import * as THREE from 'three';

// 임시 참호 직선 • 4 m long on X, 3.92 m across Z.
// Place on grade (Y = 0) every 4 m. The cut ends, earth banks, plank liners,
// mud bed and the two bearers under the duckboards have matching interfaces.
// Rear (-Z) is the high, sandbagged parapet. +Z is the low spoil bank.
export const view = [1.14,1.10,.63];

const {sin,cos,abs,PI,pow} = Math;
const TAU=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=col=>new THREE.Color(col);
const clamp=x=>Math.max(0,Math.min(1,x));
const blend=(a,b,t)=>C(a).lerp(C(b),clamp(t));
const add=(base,a,f,b,g)=>base.clone().addScaledVector(a,f).addScaledVector(b,g);
const axisY=V(0,1,0);

class Batch {
  positions=[]; colors=[]; uv=[]; faces=[];
  point(p,color,u=p.x,v=p.z) {
    this.colors.push(color.r,color.g,color.b);
    this.uv.push(u,v);
    return this.positions.push(p.x,p.y,p.z)/3-1;
  }
  panel(a,b,c,d,reverse=false) {
    if(reverse) this.faces.push(a,c,b,b,c,d);
    else this.faces.push(a,b,c,b,d,c);
  }
  grid(nx,ny,point,reverse=false) {
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const [p,c]=point(i/nx,j/ny,i,j);
      const k=this.point(p,c,i/nx,j/ny);
      if(i&&j) this.panel(k-nx-2,k-nx-1,k-1,k,reverse);
    }
  }
  publish(group,name,roughness=.85,metalness=0,double=false) {
    const geom=new THREE.BufferGeometry();
    for(const [key,values,n] of [['position',this.positions,3],['color',this.colors,3],['uv',this.uv,2]])
      geom.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
    geom.setIndex(this.faces);
    geom.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,
      side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geom,material);
    mesh.name=name;
    group.add(mesh);
  }
}

export function createProp() {
  const group=new THREE.Group();
  group.name='임시 참호 직선';
  let seed=163473;
  function rand() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const between=(a,b)=>a+(b-a)*rand();
  const ground=new Batch(), stone=new Batch(), grass=new Batch(), timbers=new Batch();
  const marks=new Batch(), steel=new Batch(), sacks=new Batch(), cord=new Batch();

  // Turn a sequence of painted rings into a continuous shell.
  function join(batch,prev,next) {
    for(let i=0;i<prev.length;i++) {
      const k=(i+1)%prev.length;
      batch.panel(prev[i],prev[k],next[i],next[k]);
    }
  }
  function close(batch,row,at,color,back=false) {
    const m=batch.point(at,color);
    for(let i=0;i<row.length;i++) {
      const k=(i+1)%row.length;
      if(back) batch.faces.push(m,row[k],row[i]);
      else batch.faces.push(m,row[i],row[k]);
    }
  }
  function frame(axis) {
    const t=V().crossVectors(abs(axis.y)>.91?V(0,0,1):axisY,axis).normalize();
    return [t,V().crossVectors(axis,t).normalize()];
  }
  function knotStone(pos,normal,r) {
    const [u,v]=frame(normal);
    const shade=rand()<.4?blend('#695b50','#b59c7e',rand()):blend('#70432c','#a5673e',rand());
    const n=5,low=[],high=[],s=between(.54,1);
    pos=pos.clone().addScaledVector(normal,-.103*r);
    for(let i=0;i<n;i++) {
      const a=(i+between(-.13,.13))*TAU/n, x=cos(a)*r, y=sin(a)*s*r;
      low.push(stone.point(add(pos,u,x,v,y).addScaledVector(normal,-.32*r),shade.clone().multiplyScalar(.54)));
      high.push(stone.point(add(pos,u,x*.7,v,y*.72).addScaledVector(normal,r*between(.17,.46)),shade.clone().multiplyScalar(between(.86,1.14))));
    }
    join(stone,low,high);
    close(stone,high,pos.clone().addScaledVector(normal,r*.54),shade.clone().multiplyScalar(1.08));
    close(stone,low,pos.clone().addScaledVector(normal,-.38*r),shade,true);
  }
  function tuft(p) {
    const hue=blend('#516438','#a6a63d',rand());
    for(let i=0;i<5;i++) {
      const a=2.41*i+rand(), h=between(.055,.176), r=between(.024,.108), w=between(.008,.022);
      const pt=(l,y,b)=>p.clone().add(V(l*cos(a)+b*sin(a),y,l*sin(a)-b*cos(a)));
      const low=C('#534d2a'), upper=hue.clone().multiplyScalar(between(.98,1.42));
      const a0=grass.point(pt(.025,-.016,-w),low),a1=grass.point(pt(.025,-.016,w),low);
      const b0=grass.point(pt(.025+r*.29,h*.62,-w*.69),hue),b1=grass.point(pt(.025+r*.29,h*.62,w*.69),hue);
      const tip=grass.point(pt(r+.025,h,.003),upper);
      grass.panel(a0,a1,b0,b1);
      grass.faces.push(b0,b1,tip);
    }
  }

  // The earth profile is exactly periodic at both connections. The profile
  // samples are also used to seat small stones, clods and clumps of grass.
  const shape=[
    [.664,.00,'#4c3426'],[.693,.26,'#4f372a'],[.745,.72,'#573b2b'],[.784,.925,'#64412e'],
    [.83,.989,'#835335'],[.916,1.00,'#916141'],[1.035,1.006,'#a2734c'],[1.165,.99,'#966744'],
    [1.272,.951,'#8c6240'],[1.344,.889,'#845434'],[1.427,.768,'#8c5b3b'],[1.491,.695,'#795035'],
    [1.552,.659,'#906442'],[1.618,.55,'#795234'],[1.689,.39,'#94623d'],[1.772,.264,'#755133'],
    [1.84,.166,'#8b5b39'],[1.915,.072,'#865f41'],[1.96,0,'#705139']
  ];
  const count=30,last=shape.length-1;
  const crest=(x,s)=>(s<0?1.205:.933)+.026*sin(PI*x*1.5+s)+.013*cos(PI*x*3.5);
  for(const side of [-1,1]) {
    const rows=[];
    for(let j=0;j<=last;j++) {
      const [z,h,tone]=shape[j];
      const row=[];
      for(let i=0;i<=count;i++) {
        const edge=i===0||i===count;
        const x=4*i/count-2+(edge?0:between(-.029,.029));
        const bank=clamp((j-6)/3);
        const swell=sin(x*PI*2.5+side+j*.57)*.021+cos(x*PI*4+j*.91)*.013;
        const dz=(j===last||j===0)?0:(.012*sin(x*PI*2+side)+bank*swell*.62);
        const bump=(edge?0:between(-.014,.015))+bank*(swell+(edge?0:between(-.019,.016)));
        const p=V(x,h===0?0:crest(x,side)*h+bump,(z+dz)*side);
        const turf=clamp((.31+.43*cos(x*PI*1.5+j*.44)+.25*sin(x*PI*3.5+j*.28))*clamp((j-4)/2));
        const tint=blend(tone,'#5a6b31',turf).multiplyScalar(edge?.82:between(.69,.95));
        row.push({p,tint});
      }
      rows.push(row);
    }
    ground.grid(count,last,(u,v,i,j)=>[rows[j][i].p,rows[j][i].tint],side>0);
    ground.grid(1,1,(u,v,i,j)=>[rows[j*last][i*count].p,C('#4c362b')],side<0);
    // Slivers of changing soil colour in each end cut. Outer contour exactly
    // follows the rounded bank without any protruding stones at the join.
    for(const end of [0,count]) {
      const levels=[0,.24,.43,.53,.72,.91,1];
      const colors=['#573828','#734832','#805435','#6b4935','#855c40','#755033','#946442'];
      ground.grid(last,levels.length-1,(u,v,i,j)=>{
        const p=rows[i][end].p.clone();
        p.y*=levels[j]+(j===0||j===6?0:.03*sin(i*.91+j));
        return [p,C(colors[j]).multiplyScalar(.96+.06*cos(i*2.03+j))];
      },(end===count)===(side>0));
    }
    for(let k=0;k<137;k++) {
      const i=Math.floor(between(1,count-2)),j=Math.floor(between(4,last-2));
      const a=rows[j][i].p, b=rows[j][i+1].p,d=rows[j+1][i].p;
      const u=between(.02,.92),v=between(.03,1-u);
      const p=a.clone().multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(d,v);
      const normal=V().crossVectors(b.clone().sub(a),d.clone().sub(a)).normalize().multiplyScalar(-side);
      if(k<47) {
        if(side<0&&j<8) continue;
        tuft(p);
      } else {
        const size=between(.026,.105)*(j>14?.74:1);
        knotStone(p,normal,size);
      }
    }
  }
  ground.grid(24,4,(u,v,i,j)=>[V(4*u-2,.015+.008*sin(PI*8*u)*sin(9*v),1.39*(v-.5)),
    blend('#493328','#694831',.45+.22*sin(i*2.3+j))],true);
  for(const s of [-1,1]) {
    ground.grid(1,1,(u,v)=>[V(2*s,.015*v,1.39*(u-.5)),C('#493328')],s>0);
    ground.grid(1,1,(u,v)=>[V(4*u-2,.015*v,.695*s),C('#493328')],s<0);
  }
  ground.grid(1,1,(u,v)=>[V(4*u-2,0,1.39*(v-.5)),C('#493328')]);

  function nail(center,n,r) {
    const [u,v]=frame(n);
    const low=[],high=[];
    for(let i=0;i<7;i++) {
      const a=i*TAU/7,x=cos(a)*r,y=sin(a)*r;
      low.push(steel.point(add(center,u,x,v,y).addScaledVector(n,-.003),C('#342e25')));
      high.push(steel.point(add(center,u,x*.77,v,y*.77).addScaledVector(n,.005),C('#6f6d5f')));
    }
    join(steel,low,high);
    close(steel,high,center.clone().addScaledVector(n,.0064),C('#848579'));
  }
  // Hewn boards, with quirked corners and grain following each board's bow.
  function board(start,end,normal,w,th,kind) {
    const axis=end.clone().sub(start).normalize();
    const b=V().crossVectors(normal,axis).normalize(), n=V().crossVectors(axis,b);
    const base=kind==='tread'?blend('#704931','#aa784c',rand()):blend('#62412d','#885431',rand());
    const bow=between(-.006,.006), bow2=between(-.008,.008);
    const pt=(t,x,y)=>add(start.clone().lerp(end,t),b,x*w*.5+bow*t*(1-t)*4,n,y*th*.5+bow2*t*(1-t)*4);
    const bevel=.011;
    const bx=1-bevel*2/w, by=1-bevel*2/th;
    const contour=[[1,-by],[1,by],[bx,1],[-bx,1],[-1,by],[-1,-by],[-bx,-1],[bx,-1]];
    const rings=[];
    for(let j=0;j<=4;j++) {
      const row=[];
      for(const [i,[x,y]] of contour.entries()) {
        const inner=j!==0 && j!==4;
        const lum=[.62,.85,1.12,1.1,.82,.53,.56,.58][i];
        const value=(kind==='tread'&&!inner)?.74:1;
        row.push(timbers.point(pt(j/4,x+(inner?between(-.032,.032):0),y),
          base.clone().multiplyScalar(lum*value*between(.9,1.06)),i/8,j/4));
      }
      if(j) join(timbers,rings[j-1],row);
      rings.push(row);
    }
    for(const t of [0,1]) {
      const row=contour.map(([x,y])=>timbers.point(pt(t,x,y),base.clone().multiplyScalar(.83)));
      close(timbers,row,pt(t,0,0),base.clone().multiplyScalar(.68),t===0);
    }
    if(kind!=='runner') {
      for(let k=0;k<4;k++) {
        const x=between(-.66,.66),length=between(.14,.51),t0=between(.046,.96-length);
        const ink=base.clone().multiplyScalar(k%3===0?1.38:.58);
        marks.grid(1,4,(u,v)=>{
          const d=(u-.5)*(.004+.055*sin(v*PI))+.019*cos(5*v+k);
          return [pt(t0+length*v,x+d,1).addScaledVector(n,.001),ink];
        });
      }
      if(rand()<.42) {
        const t0=between(.16,.84),x=between(-.33,.33);
        marks.grid(10,1,(u,v)=>[pt(t0+.045*(1+v*.16)*cos(TAU*u),x+(.11+.06*v)*sin(TAU*u),1)
          .addScaledVector(n,.0011),base.clone().multiplyScalar(.45)]);
      }
    }
    return {pt,n};
  }
  for(const sign of [-1,1]) {
    board(V(-2,.032,sign*.322),V(2,.032,sign*.322),axisY,.115,.064,'runner');
  }
  const slats=19;
  for(let k=0;k<slats;k++) {
    const x=(k+.5)*4/slats-2;
    const bias=between(-.004,.004),h=between(.087,.092);
    const {pt,n}=board(V(x+bias,h,between(-.508,-.486)),V(x-bias,h,between(.488,.509)),
      axisY,between(.178,.192),.057,'tread');
    for(const t of [.175,.825]) nail(pt(t,between(-.19,.19),1),n,.012);
  }

  function stake(x,side,top,wide) {
    const base=V(x,.012,.586*side);
    const tip=V(x+between(-.036,.036),top,.706*side);
    const axis=tip.clone().sub(base).normalize();
    const [u,v]=frame(axis);
    const n=10,angle=rand(),rows=[];
    const profile=[[0,1.06],[.08,1.04],[.46,1],[.80,.95],[.974,.934],[1,.80]];
    const lengths=Array.from({length:n},()=>between(.92,1.08));
    for(const [j,[t,r]] of profile.entries()) {
      const row=[];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n+angle;
        const radius=wide*r*lengths[i];
        const pt=add(base.clone().lerp(tip,t),u,radius*cos(a),v,radius*sin(a));
        if(j>3) pt.y+=.007*sin(a*3+angle);
        const tint=blend('#4f2c19','#895132',.5+.32*sin(i*3+angle)+rand()*.12)
          .multiplyScalar(.72+.47*t);
        if(j===5) tint.lerp(C('#d49b59'),.88);
        row.push(timbers.point(pt,tint,i/n,t));
      }
      if(j) join(timbers,rows[j-1],row);
      rows.push(row);
    }
    close(timbers,rows[0],base,C('#523225'),true);
    let last=rows[5];
    for(const r of [.59,.51,.3,.24]) {
      const row=[];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n+angle,d=r*lengths[i]*wide;
        row.push(timbers.point(add(tip,u,d*cos(a),v,d*sin(a)),C(r===.51||r===.24?'#915032':'#c79150')));
      }
      join(timbers,last,row);
      last=row;
    }
    close(timbers,last,tip,C('#72462d'));
    for(const t of [.15,.52,.81]) {
      const dir=V(0,.11,-side).normalize();
      nail(base.clone().lerp(tip,t).addScaledVector(dir,wide*(1-.11*t)),dir,.021);
    }
    // A couple of turns of twisted hemp at the scarf joints.
    if(abs(x)<1) {
      const radius=.98*wide;
      cord.grid(6,32,(u0,t)=>{
        const a=t*TAU*2.24;
        const off=radius+.008*cos(u0*TAU);
        const h=t*.049+.009*sin(u0*TAU);
        const p=add(base.clone().lerp(tip,.855).addScaledVector(axis,h),u,off*cos(a),v,off*sin(a));
        return [p,blend('#82512b','#cd9b54',.46+.25*cos(u0*TAU)+.18*sin(t*32))];
      });
    }
  }
  for(const side of [-1,1]) {
    const boards=side<0?6:5, height=side<0?.193:.18;
    const posts=[-1.71,-.56,.59,1.71];
    for(let i=0;i<boards;i++) {
      const joint=posts[1+i%2], y=.01+height*(i+.5);
      for(const [a,b] of [[-2,joint-.008],[joint+.008,2]]) {
        const p=x=>V(x,y,(.666+y*.101)*side);
        board(p(a),p(b),V(0,.101,-side),height-.006,.071,'liner');
      }
    }
    for(const x of posts) stake(x,side,height*boards+between(.085,.22),between(.071,.087));
  }

  // Weathered canvas bags. The woven ridge and gathered mouth are constructed
  // along each bag's own distorted cross section rather than floating decals.
  const soft=(a,p=.64)=>Math.sign(a)*pow(abs(a),p);
  function sack(x,y,z,len,angle,hue) {
    const a=V(cos(angle),0,sin(angle)),b=V(-sin(angle),0,cos(angle));
    const mid=V(x,y,z),n=14;
    const sections=[[-.50,.32],[-.484,.66],[-.446,.87],[-.37,1],[-.26,.99],[-.09,1.035],
      [.102,1.045],[.27,.98],[.38,.91],[.443,.76],[.471,.44],[.493,.25],[.50,.26]];
    const rings=[];
    const point=(t,r,theta)=>{
      const p=mid.clone().addScaledVector(a,len*t);
      const fold=.023*cos(theta*5+sin(14*t))*(.18+pow(abs(t*2),3));
      p.y+=soft(cos(theta))*(.136*r+fold)+.028*pow(t*2,2)-.011*cos(t*5);
      p.addScaledVector(b,soft(sin(theta))*(.224*r+fold)+.014*sin(t*5));
      return p;
    };
    for(const [j,[t,r]] of sections.entries()) {
      const row=[];
      for(let i=0;i<n;i++) {
        const theta=i*TAU/n;
        const dye= i===2 || i===n-2 ? .84 : 1;
        const tint=hue.clone().multiplyScalar(dye*(.74+.215*cos(theta))*(.64+.36*r)*between(.952,1.04));
        row.push(sacks.point(point(t,r,theta),tint,i/n,j/12));
      }
      if(j) join(sacks,rings[j-1],row);
      rings.push(row);
    }
    close(sacks,rings[0],point(-.50,0,0),hue.clone().multiplyScalar(.69),true);
    close(sacks,rings[12],point(.50,0,0),hue.clone().multiplyScalar(.59));
    for(const side of [-1,1]) {
      cord.grid(2,12,(u,t,i,j)=>{
        const [s,k]=sections[j];
        const p=point(s,k,side*(TAU*2/n+(u-.5)*.19));
        p.addScaledVector(b,side*(i===1?.006:.002));
        p.y+=i===1?.006:.002;
        return [p,hue.clone().multiplyScalar(i===1?1.03:.44)];
      });
      for(let k=0;k<19;k++) {
        const u0=-.429+.046*k;
        let i=1;
        while(sections[i][0]<u0) i++;
        const [s1,r1]=sections[i-1], [s2,r2]=sections[i];
        cord.grid(1,3,(u,v)=>{
          const t=u0+(u-.5)*.008+(v-.5)*.008;
          const r=r1+(r2-r1)*(t-s1)/(s2-s1);
          const p=point(t,r,side*(TAU*2/n+(v-.5)*.27));
          p.addScaledVector(b,side*(.004+.006*sin(v*PI)));
          p.y+=.004+.006*sin(v*PI);
          return [p,C('#dfb779').multiplyScalar(.58+sin(v*PI)*.56)];
        });
      }
    }
    cord.grid(2,n,(u,t)=>[point(.485+u*.014,.408-.124*u,TAU*t),C('#89603c')]);
  }
  for(const [x,y,z,len,a,hue] of [
    [-1.464,.095,-1.04,.851,-.081,'#937543'],[-.547,.093,-1.056,.949,.085,'#857b54'],
    [.385,.094,-1.016,.871,-.105,'#82643c'],[1.311,.094,-1.08,.96,.116,'#97825b'],
    [-.959,.312,-1.042,.887,.047,'#957546'],[-.025,.321,-1.039,.946,.038,'#9e945d']
  ]) sack(x,crest(x,-1)+y,z,len,a,C(hue));

  ground.publish(group,'Exposed layers of clay and trodden soil');
  stone.publish(group,'Spoil • dry clods and river cobbles');
  grass.publish(group,'Hardy grass on the spoil bank',.84,0,true);
  timbers.publish(group,'Hewn oak • boards, stakes and bearers');
  marks.publish(group,'Saw marks and knots',.81,0,true);
  steel.publish(group,'Hand forged square nails',.56,.48);
  sacks.publish(group,'Faded hemp sandbags');
  cord.publish(group,'Hemp ties and stitched welts',.91,0,true);
  return group;
}
