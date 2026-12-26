import * as THREE from 'three';

// 등나무 꽃송이 • Pendant Japanese wisteria. Attach the cut end of the spur
// at (0,0,0). The entire spray grows downward, with the longest raceme in front.
export const view = [.295, .12, 1];

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const C = c => new THREE.Color(c);
const {sin,cos,PI,abs} = Math;
const lerp = THREE.MathUtils.lerp;
const mix = (a,b,f) => a.clone().lerp(b,f);
const curve = points => new THREE.CatmullRomCurve3(points);
const add = (p,dir,k) => p.clone().addScaledVector(dir,k);

// Soft streaks radiate out of a small two-lobed nectar guide. Only the broad
// standard petal carries this pigment. The wings and buds are vertex painted.
function guide() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const p=canvas.getContext('2d');
  const wash=p.createRadialGradient(128,215,0,128,191,193);
  wash.addColorStop(0,'#ffe6ef');
  wash.addColorStop(.39,'#d6b2fa');
  wash.addColorStop(.72,'#e4d6ff');
  wash.addColorStop(1,'#fff8f1');
  p.fillStyle=wash;
  p.fillRect(0,0,256,256);
  for(let j=-21;j<=21;j++) {
    const x=128+j*10;
    const y=31*cos(j*17)-11;
    p.beginPath();
    p.moveTo(128+j*.3,232);
    p.quadraticCurveTo(130+j*1.9,129,x,y);
    p.quadraticCurveTo(137+j*2.1,157,128+j*.3,232);
    p.fillStyle=j%3===0?'#76409f25':'#ffe6f65a';
    p.fill();
  }
  for(const s of [1,-1]) {
    p.fillStyle='#fff3ef';
    p.beginPath();
    p.moveTo(127,246);
    p.bezierCurveTo(128+54*s,187,128+44*s,115,128,159);
    p.lineTo(127,246);
    p.fill();
  }
  const eye=p.createRadialGradient(128,177,3,128,177,37);
  eye.addColorStop(0,'#f6b547');
  eye.addColorStop(.69,'#ffda75');
  eye.addColorStop(1,'#fff5dc');
  p.fillStyle=eye;
  p.beginPath();
  p.ellipse(128,182,16,26,.09,0,PI*2);
  p.fill();
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

function venation() {
  const canvas=document.createElement('canvas');
  canvas.width=128; canvas.height=256;
  const p=canvas.getContext('2d');
  const gradient=p.createLinearGradient(0,0,128,0);
  for(const [t,c] of [[0,'#c0d0c8'],[.39,'#e0e9ce'],[.5,'#faffda'],[.6,'#c5e0b5'],[1,'#d2e1ce']])
    gradient.addColorStop(t,c);
  p.fillStyle=gradient;
  p.fillRect(0,0,128,256);
  p.fillStyle='#52694b69';
  p.beginPath();p.moveTo(60,256);p.lineTo(64,0);p.lineTo(69,256);p.fill();
  for(const s of [1,-1]) {
    for(let i=0;i<7;i++) {
      const y=254-33*i+(s===1?3:0);
      p.beginPath();
      p.moveTo(64,y);
      p.quadraticCurveTo(64+29*s,y-11,64+61*s,y-45);
      p.quadraticCurveTo(64+32*s,y-16,64,y-3);
      p.fill();
    }
  }
  p.fillStyle='#faffd4';
  p.beginPath();p.moveTo(61,256);p.lineTo(64,0);p.lineTo(65,256);p.fill();
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

function batch(root,name,roughness,map=null) {
  const position=[],color=[],wind=[],uv=[],index=[];
  function point(p,c,w,u,v) {
    position.push(p.x,p.y,p.z);
    color.push(c.r,c.g,c.b);
    wind.push(THREE.MathUtils.clamp(w,0,1));
    uv.push(u,v);
    return wind.length-1;
  }
  const quad=(a,b,c,d)=>index.push(a,b,d,b,c,d);
  function grid(n,m,make) {
    const rows=[];
    for(let i=0;i<=n;i++) {
      const row=[];
      for(let j=0;j<=m;j++) {
        row.push(make(i,j));
        if(i&&j)quad(rows[i-1][j-1],rows[i-1][j],row[j],row[j-1]);
      }
      rows.push(row);
    }
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',position,3],['color',color,3],['windWeight',wind,1],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(index);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,map,roughness});
    const obj=new THREE.Mesh(g,mat);
    obj.name=name;
    root.add(obj);
  }
  return {point,quad,index,grid,finish};
}

export function createProp() {
  const root=new THREE.Group();
  root.name='등나무 꽃송이';
  let seed=55226;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>lerp(a,b,rand());
  const stems=batch(root,'Twining spur, raceme stalks and calyces',.79);
  const leaves=batch(root,'Pinnate wisteria foliage',.73,venation());
  const petals=batch(root,'Violet wings, folded keel and unopened buds',.71);
  const flags=batch(root,'Silken lilac standards with yellow nectar guides',.72,guide());
  const wood=C('#78512c'), olive=C('#81903c'), sage=C('#74904b'), lime=C('#a0ba4d');
  const up=V(0,1,0);
  const forward=V(0,0,1);

  // Each profile is a list of center, radius, tint and flexibility.
  function sweep(out,profile,sides,fold=0,cap=false) {
    let right;
    const rows=[];
    for(let i=0;i<profile.length;i++) {
      const [p,r,c,w]=profile[i];
      const t=profile[Math.min(i+1,profile.length-1)][0].clone()
        .sub(profile[Math.max(i-1,0)][0]).normalize();
      if(!right)right=Math.abs(t.z)>.95?up.clone():forward.clone();
      right.addScaledVector(t,-right.dot(t)).normalize();
      const other=t.clone().cross(right);
      const row=[];
      for(let j=0;j<sides;j++) {
        const a=2*PI*j/sides;
        const k=r*(1+fold*cos(2*a));
        const q=add(p,right,k*cos(a)).addScaledVector(other,k*sin(a));
        const tint=c.clone().multiplyScalar(.95+.16*sin(a)+.085*cos(2*a));
        row.push(out.point(q,tint,w,j/sides,i/(profile.length-1)));
      }
      if(i) {
        const prev=rows[i-1];
        for(let j=0;j<sides;j++) {
          const k=(j+1)%sides;
          out.quad(prev[j],prev[k],row[k],row[j]);
        }
      }
      rows.push(row);
    }
    if(cap)for(let j=1;j<sides-1;j++) {
      const last=rows[rows.length-1];
      out.index.push(rows[0][0],rows[0][j+1],rows[0][j],last[0],last[j],last[j+1]);
    }
  }
  function vine(path,n,sides,ra,rb,ca,cb,wa,wb) {
    const lines=[];
    for(let i=0;i<=n;i++) {
      const t=i/n;
      lines.push([path.getPoint(t),lerp(ra,rb,t),mix(ca,cb,t),lerp(wa,wb,t)]);
    }
    sweep(stems,lines,sides,.048,true);
  }

  // The short gnarled spur divides into two younger lateral shoots.
  const knot=V(.003,-.021,.004);
  const a=V(-.079,-.063,-.046), b=V(.089,-.089,-.055);
  sweep(stems,[[V(0,0,0),.0082,wood,0],[V(0,-.009,0),.009,C('#92703d'),.009],
    [knot,.0095,wood,.022],[V(.002,-.031,.009),.0057,olive,.037]],8,.08,true);
  const lhs=curve([knot,V(-.03,-.035,-.003),V(-.062,-.034,-.011),V(-.076,-.046,-.028),a]);
  const rhs=curve([knot,V(.024,-.044,-.007),V(.051,-.057,-.01),V(.073,-.063,-.031),b]);
  vine(lhs,10,6,.0064,.0034,wood,sage,.022,.145);
  vine(rhs,10,6,.0066,.0036,wood,sage,.022,.145);

  // Alternating ranks of ovate leaflets, each folded along a light midrib.
  function leaflet(origin,direction,length,width,w,level) {
    const along=direction.clone().normalize();
    const side=along.clone().cross(V(range(-.18,.18),range(-.29,.78),1)).normalize();
    const normal=side.clone().cross(along).normalize();
    const flex=range(.06,.17), bend=range(-.23,.23), curl=range(-.25,.17);
    const base=mix(C('#14513d'),C('#41813b'),level);
    const edge=mix(C('#35843b'),C('#a4bd42'),level);
    const petiole=add(origin,along,.0062);
    sweep(stems,[[origin,.00112,sage,w],[petiole,.00073,lime,w+.025]],3);
    const rows=[[0,.06],[.19,.78],[.45,1],[.71,.74],[.91,.21],[1,.015]];
    leaves.grid(rows.length-1,2,(i,j)=>{
      const [t,wid]=rows[i],u=j-1;
      const p=add(petiole,along,t*length)
        .addScaledVector(side,u*wid*width+length*bend*t*t)
        .addScaledVector(normal,length*(flex*sin(t*PI)+curl*t**3)-abs(u)*width*wid*.29)
        .addScaledVector(up,-length*.21*t*t);
      const c=mix(base,edge,t).multiplyScalar((1-.2*u)*(j===1?1.18:.87));
      return leaves.point(p,c,w+.025+t*(.83-w),.5+.5*u,t);
    });
  }
  function spray(start,mid,end,count,phase,mature) {
    const line=curve([start,mid,end]);
    vine(line,10,5,.00275,.00095,sage,lime,.095,.64);
    for(let i=0;i<count;i++) {
      const t=.105+i*.72/(count-1);
      const dir=line.getTangent(t);
      const spread=dir.clone().cross(forward).normalize();
      const roll=phase+.43*sin(t*4);
      spread.applyAxisAngle(dir,roll);
      for(const s of [-1,1]) {
        const u=t+(s===1 ? .017 : 0);
        const d=add(dir,spread,s*range(1.07,1.65));
        d.y-=.29;
        d.z+=range(-.01,.47);
        const length=(.06+.02*sin(t*PI))*range(.88,1.1);
        leaflet(line.getPoint(u),d,length,length*range(.185,.246),.095+.545*u,
          Math.min(1,mature+.38*t+range(-.12,.12)));
      }
    }
    leaflet(end,line.getTangent(1),.075,.015,.64,mature+.32);
  }
  spray(lhs.getPoint(.61),V(-.139,-.064,.019),V(-.177,-.154,.032),5,.64,.18);
  spray(rhs.getPoint(.55),V(.143,-.073,.038),V(.206,-.116,.013),5,-.97,.44);
  spray(rhs.getPoint(.36),V(.067,-.071,.061),V(.077,-.121,.101),4,1.19,.13);
  spray(lhs.getPoint(.39),V(-.055,-.062,.047),V(-.085,-.084,.106),3,-.82,.35);

  function flower(p,az,span,angle,open,weight,theme) {
    const side=V(cos(az),0,-sin(az)), out=V(sin(az),0,cos(az));
    const tilt=range(-.29,.03)-.61*(1-open);
    const front=out.clone().multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt));
    const rise=up.clone().multiplyScalar(cos(tilt)).addScaledVector(out,-sin(tilt));
    side.applyAxisAngle(front,angle);
    rise.applyAxisAngle(front,angle);
    function local(x,y,z) {
      return add(p,side,x*span).addScaledVector(rise,y*span).addScaledVector(front,z*span);
    }
    const hue=rand();
    const soft=mix(theme[0],theme[1],.48*hue+.49*(1-open));
    const rich=mix(theme[2],theme[3],range(.02,.64));
    // Broad upright banner with a shallow notch, upcurled ears and central fold.
    const shape=[[.068,-.037,.01],[.343,.171,.043],[.5,.41,-.012],[.446,.641,-.099],[.263,.743,-.115]];
    const skew=range(-.058,.058);
    flags.grid(4,4,(i,j)=>{
      const [width,height,depth]=shape[i], u=j*.5-1;
      const x=u*width*(.39+.61*open);
      const y=height-.082*u*u-(i===4&&j===2 ? .097 : 0)+skew*u;
      const z=depth+.087*(1-u*u)-.045*(j===2)+.48*(1-open)*u*u;
      const tint=mix(soft,C('#fff4ef'),(i===1&&j===2) ? .94 : .058+abs(u)*.063);
      tint.multiplyScalar(.73+.225*i/4+.061*u);
      return flags.point(local(x,y,z),tint,weight+.074*i/4,.5+u*width,i/4);
    });
    // Two curved wing petals partially enclose the darker folded keel.
    for(const s of [-1,1]) {
      const rows=[[.04,.029,0,.033],[.16,.159,-.044,.213],
        [.158,.149,-.17,.365],[.052,.055,-.276,.435]];
      const kick=range(-.072,.065);
      petals.grid(3,2,(i,j)=>{
        const [cx,r,cy,z]=rows[i], u=j-1;
        const x=s*(cx+u*r)*(.56+.44*open);
        const y=cy+u*r*.76+kick*i/3;
        const point=local(x,y,z-(u*u)*.047+i*.022);
        const tint=mix(rich,soft,(u+1)*.108+.084*i/3);
        tint.multiplyScalar(j===1?1.05:.96);
        return petals.point(point,tint,weight+.078*i/3,.5+j*.25,i/3);
      });
    }
    petals.grid(2,2,(i,j)=>{
      const u=j-1;
      const p=local(u*[.044,.133,.025][i],[-.036,-.171,-.235][i]+abs(u)*.04,
        [.067,.358,.531][i]-.04*abs(u));
      const tint=mix(theme[2],theme[1],.11+i*.26);
      return petals.point(p,tint,weight+.041*i,u*.5+.5,i*.5);
    });
  }
  function raceme(path,count,wa,theme,phase,scale) {
    const colors=theme.map(C);
    vine(path,20,5,.0034,.00073,C('#79813d'),C('#af7985'),wa,.94);
    for(let j=0;j<count;j++) {
      const u=(j+rand()*.18)/count;
      const t=.098+.893*(1-(1-u)**1.19);
      const p=path.getPoint(t);
      const w=lerp(wa,.94,t);
      const az=phase+j*2.39996+range(-.169,.169);
      const outward=V(sin(az),0,cos(az));
      const side=V(cos(az),0,-sin(az));
      const mature=1-THREE.MathUtils.smoothstep(t,.49,.87);
      const spread=scale*(.007+.029*(1-t**2.5))*range(.81,1.08);
      const span=scale*(.032+.020*mature)*range(.897,1.135);
      const base=add(p,outward,spread).addScaledVector(up,-lerp(.022,.011,t)+range(-.003,.003));
      const mid=mix(p,base,.62).addScaledVector(up,.0036).addScaledVector(side,range(-.003,.003));
      const sep=mix(sage,C('#9f608d'),.47+t*.47);
      const wt=lerp(w,1,.19);
      const cup=mix(base,mid,.26);
      sweep(stems,[[p,.00091,sage,w],[mid,.00106,olive,lerp(w,wt,.52)],
        [cup,.00254,sep,lerp(w,wt,.83)],[base,span*.094,sep,wt]],3);
      if (t<.81) {
        flower(base,az,span,range(-.39,.39),mature,wt,colors);
      } else {
        const k=(1-t)/.19;
        const length=scale*(.011+.016*k)*range(.81,1.16);
        const dir=add(outward.clone().multiplyScalar(.18+.37*k),up,-1).normalize();
        const c=mix(colors[2],colors[1],.45*k);
        sweep(petals,[[base,.0023,sep,wt],[add(base,dir,.31*length),length*.303,c,wt+.012],
          [add(base,dir,.72*length),length*.251,mix(colors[3],colors[1],.53),wt+.025],
          [add(base,dir,length),.0006,colors[0],wt+.042]],5,.16,true);
      }
    }
  }
  raceme(curve([a,V(-.108,-.122,-.048),V(-.126,-.192,-.035),V(-.137,-.272,-.009),V(-.128,-.346,-.007)]),
    41,.145,['#bab8ff','#9386ee','#453492','#6b4bb4'],.62,.92);
  raceme(curve([b,V(.107,-.17,-.039),V(.117,-.268,-.022),V(.105,-.367,-.008),V(.129,-.447,.01)]),
    52,.145,['#e1adff','#ab62da','#592a92','#8457b8'],1.65,.99);
  raceme(curve([knot,V(-.004,-.153,.039),V(.013,-.279,.058),V(-.012,-.403,.064),V(.006,-.551,.068)]),
    70,.022,['#d9baff','#995ede','#522da2','#7851c9'],.19,1.1);
  for(const layer of [stems,petals,flags,leaves])layer.finish();
  return root;
}
