import * as THREE from 'three';

// The Revenant's ransom
export const view = [0.49, 0.382, 1];
const PI = Math.PI, TAU = PI * 2, H = PI / 2;
const { sin, cos, atan2, sqrt, abs, min, max, pow } = Math;
const vec = (x,y,z) => new THREE.Vector3(x,y,z);
const compose = (base,x=0,y=0,z=0,rx=0,ry=0,rz=0) =>
  new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'))
    .setPosition(x,y,z).premultiply(base);
const point = (base,x,y,z) => vec(x,y,z).applyMatrix4(base);
const polygon = (w,h,k=0) => k ? [
  [-w/2+k,-h/2],[w/2-k,-h/2],[w/2,-h/2+k],[w/2,h/2-k],
  [w/2-k,h/2],[-w/2+k,h/2],[-w/2,h/2-k],[-w/2,-h/2+k]
] : [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
const oval = (w,h,n=16,off=0) => Array.from({length:n}, (_,i) => {
  const a = TAU*i/n + off;
  return [w*cos(a),h*sin(a)];
});
const move2 = (poly,x,y,sx=1,sy=sx) => poly.map(([a,b])=>[a*sx+x,b*sy+y]);
const between = (p,q) => {
  const v = q.clone().sub(p).normalize();
  const u = vec(0,1,0);
  if (abs(v.y)>.93) u.set(1,0,0);
  const x = u.cross(v).normalize(), y = v.clone().cross(x);
  return new THREE.Matrix4().makeBasis(x,y,v).setPosition(p);
};
const seeded = initial => {
  let a = initial;
  return () => ((a = (Math.imul(a,1664525) + 1013904223) >>> 0) / 4294967296);
};

// Broad brushed heartwood, with the fibres bending around the knots.
function heartwood() {
  const rng = seeded(662104), W=1536, B=128, rows=12;
  const canvas=document.createElement('canvas');
  canvas.width=W;
  canvas.height=rows*B;
  const ctx=canvas.getContext('2d');
  for (let j=0; j<rows; j++) {
    ctx.save();
    ctx.translate(0,j*B);
    ctx.beginPath();
    ctx.rect(0,0,W,B);
    ctx.clip();
    const grad=ctx.createLinearGradient(0,0,0,B);
    const mid=['#ad4e25','#b9612a','#ae5022','#bd602b','#b65522'][j%5];
    for (const [t,col] of [[0,'#532732'],[.056,'#dc7d3d'],[.22,'#c4652e'],[.58,mid],[.86,'#913d26'],[.95,'#a44825'],[1,'#502331']]) {
      grad.addColorStop(t,col);
    }
    ctx.fillStyle=grad; ctx.fillRect(0,0,W,B);
    const knots = [[(j%3===0?.34:j%3===1?.68:.19)*W,47+rng()*41,52+rng()*40,11+rng()*10],
                   [(.77+rng()*.17)*W,32+rng()*52,34+rng()*24,8+rng()*5]];
    const grain=(x,y)=>{
      const py=y+5.1*sin(.0092*x+j*2+y*.021)+3.6*sin(.025*x+.012*y+j*.6)+1.3*sin(.052*x+j);
      let dy=0;
      for (const [cx,cy,rx,ry] of knots) {
        const d=(x-cx)/rx;
        dy+=Math.sign(y-cy)*ry*1.26*Math.exp(-.71*d*d-abs(y-cy)/24);
      }
      return py+dy*sin(PI*y/B);
    };
    function stroke(x,y,w,h,slope,col) {
      ctx.beginPath();
      for (let i=0;i<=44;i++) {
        const t=(i<=22 ? i : 44-i)/22;
        const u=x+w*t, v=grain(u,y+slope*(t-.5))+(i<22?1:-1)*h*sin(t*PI)*(.67+.33*sin(16*t+x));
        ctx.lineTo(u,v);
      }
      ctx.closePath(); ctx.fillStyle=col; ctx.fill();
    }
    for(let i=0;i<94;i++){
      const x=rng()*(W+420)-420, y=rng()*B, w=48+pow(rng(),1.6)*740, h=1.1+rng()*11;
      stroke(x,y,w,h,17*rng()-8, i%2 ? '#ffb45825':'#5a172327');
    }
    for(let i=0;i<37;i++) {
      const y=B*rng(), x=rng()*W-190,w=95+rng()*475,h=.7+rng()*2,d=10*rng()-5;
      stroke(x,y+3,w,h*.63,d,'#ffb05c70');
      stroke(x,y,w,h,d,'#50152099');
    }
    for(const [x,y,rx,ry] of knots) {
      const cy=grain(x,y);
      ctx.save(); ctx.translate(x,cy); ctx.rotate((rng()-.5)*.2);
      for(const [r,col,l] of [[1.27,'#7620209c',2.7],[1.12,'#ffab5670',3],[.83,'#6c2324b0',3.4],[.65,'#eb763c91',2.2],[.43,'#6d1b1b95',3]]) {
        ctx.beginPath();
        ctx.ellipse(0,0,rx*r,ry*r,0,.3-r,TAU-.09*r);
        ctx.lineWidth=l; ctx.strokeStyle=col; ctx.stroke();
      }
      ctx.beginPath();ctx.ellipse(-6,0,.36*rx,.36*ry,0,0,TAU);
      ctx.fillStyle='#571a229c';ctx.fill();
      ctx.restore();
    }
    for (const p of [0,1]) {
      const edge=ctx.createLinearGradient(0,p*B,0,p*B+(p?-24:19));
      edge.addColorStop(0,'#501621c0');edge.addColorStop(1,'#65222000');
      ctx.fillStyle=edge; ctx.fillRect(0,p*B,W,p?-24:19);
      for(let i=0;i<15;i++){
        const x=rng()*W;
        ctx.fillStyle=p?'#eca15c80':'#ffd172ad';ctx.beginPath();
        ctx.moveTo(x,p?B-6:5);ctx.lineTo(x+50+rng()*174,p?B-5:5);
        ctx.lineTo(x+32,p?B-10:11);ctx.closePath();ctx.fill();
      }
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  map.name='Flame-grained teak • twelve hand-brushed boards';
  return map;
}

export function createProp() {
  const chest = new THREE.Group(), I=new THREE.Matrix4(), random=seeded(81237);
  chest.name="The Revenant's ransom";
  const batch = new Map();
  function surface(name,metalness,roughness,extra={}) {
    const mat=new THREE.MeshStandardMaterial({ name,vertexColors:true,metalness,roughness,...extra });
    const buf={ mat,p:[],n:[],c:[],uv:[] };
    batch.set(name,buf);
    return buf;
  }
  const wood=surface('Honey teak | cut heartwood',.04,.68,{map:heartwood()});
  const shade=surface('Blackened mahogany endgrain',.04,.76);
  const gold=surface('High points | polished crown gold',.58,.31);
  const bronze=surface('Sand-cast bronze | old gilding',.5,.44);
  const iron=surface('Blued steel | hammered bands',.48,.43);
  const velvet=surface('Wine velvet | diamond tufting',.01,.81);
  const bone=surface('Scrimshaw | warm walrus ivory',.11,.44);
  const pearls=surface('South Sea pearls | satin nacre',.23,.27);
  const coinMetal=surface('Royal doubloons | warm gold',.49,.34);
  const gems=surface('Lagoon beryl | facet reflections',.24,.20,{emissive:0x02302d,emissiveIntensity:.72});
  const rubies=surface('Cabochon and cut spinel | wine red',.22,.22,{emissive:0x510316,emissiveIntensity:.48});
  const cache=new Map(), tint=(hex,mul=1)=>{
    if(!cache.has(hex)) cache.set(hex,new THREE.Color(hex));
    return cache.get(hex).clone().multiplyScalar(mul);
  };
  const gilt=tint(0xf8b344), pale=tint(0xffda7d), brass=tint(0xc27630), darkGold=tint(0x72341d),
    navy=tint(0x294562), black=tint(0x101429), azure=tint(0x477086), ochre=tint(0x61242a);
  function vertex(buf,v,n,c,u,t) {
    let lum=1;
    if (buf===bronze || buf===iron || buf===gold) {
      lum=(.88+.10*Math.min(1,v.y*2.2)+.074*sin(v.x*16+v.y*21+v.z*10))
         *(1+.063*sin(29*v.y-6*v.x)+.036*cos(25*v.z+47*v.x));
      if(v.y<.12)lum*=.78+v.y*1.6;
    } else if(buf===pearls) {
      lum=.78+.15*n.y;
    }
    buf.p.push(v.x,v.y,v.z); buf.n.push(n.x,n.y,n.z);
    buf.c.push(c.r*lum,c.g*lum,c.b*(buf===pearls?.92:lum)); buf.uv.push(u,t);
  }
  const nx=vec(),ny=vec();
  function tri(buf,col,a,b,c,uv=null,ns=null) {
    const n = nx.subVectors(b,a).cross(ny.subVectors(c,a)).normalize();
    if (n.lengthSq()<.1) return;
    const i=abs(n.x)>.72?'z':'x', j=abs(n.y)>.72?'z':'y';
    vertex(buf,a,ns?ns[0]:n,Array.isArray(col)?col[0]:col,uv?uv[0][0]:a[i],uv?uv[0][1]:a[j]);
    vertex(buf,b,ns?ns[1]:n,Array.isArray(col)?col[1]:col,uv?uv[1][0]:b[i],uv?uv[1][1]:b[j]);
    vertex(buf,c,ns?ns[2]:n,Array.isArray(col)?col[2]:col,uv?uv[2][0]:c[i],uv?uv[2][1]:c[j]);
  }
  function quad(buf,col,a,b,c,d,uv=null) {
    tri(buf,Array.isArray(col)?[col[0],col[1],col[2]]:col,a,b,c,uv?[uv[0],uv[1],uv[2]]:null);
    tri(buf,Array.isArray(col)?[col[0],col[2],col[3]]:col,a,c,d,uv?[uv[0],uv[2],uv[3]]:null);
  }
  const ring=(f,poly,z)=>poly.map(([x,y])=>point(f,x,y,z));
  function bridge(buf,col,a,b) {
    a.forEach((p,i)=>{
      const j=(i+1)%a.length;
      quad(buf,col,p,a[j],b[j],b[i]);
    });
  }
  function inset(poly,d) {
    return poly.map(([x,y],i)=>{
      const p=poly[(i+poly.length-1)%poly.length], q=poly[(i+1)%poly.length];
      const u=new THREE.Vector2(p[0]-x,p[1]-y).normalize(),v=new THREE.Vector2(q[0]-x,q[1]-y).normalize();
      const m=d/max(.18,1-u.dot(v));
      return [x+m*(u.y-v.y),y+m*(v.x-u.x)];
    });
  }
  // A forged plate has a dark cut edge, a brushed bevel and a brighter face.
  function plate(f,poly,thick,b,buf,col,edge=col.clone().multiplyScalar(1.27),back=true) {
    const path=poly.map(([x,y])=>new THREE.Vector2(x,y));
    if (THREE.ShapeUtils.isClockWise(path)) {
      path.reverse(); poly=[...poly].reverse();
    }
    const base=ring(f,poly,-thick/2), shoulder=ring(f,poly,thick/2-b);
    const upper=b?ring(f,inset(poly,b),thick/2):shoulder;
    bridge(buf,col.clone().multiplyScalar(.64),base,shoulder);
    if(b) bridge(buf,edge,shoulder,upper);
    const faces=THREE.ShapeUtils.triangulateShape(path,[]);
    const baseCol=col.clone().multiplyScalar(.58);
    for(const [i,j,k] of faces) {
      tri(buf,col,upper[i],upper[j],upper[k]);
      if(back)tri(buf,baseCol,base[k],base[j],base[i]);
    }
  }
  function box(f,x,y,z,w,h,t,k,b,buf,col,edge) {
    plate(compose(f,x,y,z),polygon(w,h,k),t,b,buf,col,edge);
  }
  function disc(f,x,y,z,r,t,buf,col,n=12,b=.002,edge) {
    plate(compose(f,x,y,z),oval(r,r,n,PI/n),t,b,buf,col,edge);
  }
  function nail(f,x,y,z,r=.011) {
    const p=compose(f,x,y,z), a=ring(p,oval(r*1.19,r*1.19,8,PI/8),0),
      b=ring(p,oval(r,r,8,PI/8),r*.24),
      c=ring(p,oval(r*.63,r*.63,8,PI/8),r*.64);
    bridge(bronze,darkGold,a,b);bridge(gold,pale,b,c);
    for(let i=1;i<7;i++)tri(gold,gilt,c[0],c[i],c[i+1]);
  }
  function cylinder(p,q,r,buf,col,n=10,caps=true) {
    const f=between(p,q),poly=oval(r,r,n),h=p.distanceTo(q),
      a=ring(f,poly,0),b=ring(f,poly,h);
    bridge(buf,col,a,b);
    if(caps)for(let i=1;i<n-1;i++){
      tri(buf,col,a[0],a[i+1],a[i]);
      tri(buf,col,b[0],b[i],b[i+1]);
    }
  }
  function loop(f,x,y,z,rx,ry,r,buf,color,n=24,m=7) {
    let last;
    for(let i=0;i<=n;i++) {
      const a=TAU*i/n;
      const hoop=Array.from({length:m},(_,j)=>{
        const b=TAU*j/m;
        return point(f,x+cos(a)*(rx+r*cos(b)),y+sin(a)*(ry+r*cos(b)),z+r*sin(b));
      });
      if(last)bridge(buf,color,hoop,last);
      last=hoop;
    }
  }
  function sphere(f,x,y,z,rx,ry,rz,buf,color,n=12,m=8) {
    let prev,old;
    for(let j=0;j<=m;j++){
      const a=PI*(j/m-.5), row=[],norm=[];
      for(let i=0;i<n;i++) {
        const b=i*TAU/n,u=cos(b)*cos(a),v=sin(a),w=sin(b)*cos(a);
        row.push(point(f,x+rx*u,y+ry*v,z+rz*w));
        norm.push(vec(u/rx,v/ry,w/rz).transformDirection(f));
      }
      if(j)for(let i=0;i<n;i++) {
        const k=(i+1)%n;
        if(j>1) tri(buf,color,prev[i],row[i],prev[k],null,[old[i],norm[i],old[k]]);
        if(j<m) tri(buf,color,prev[k],row[i],row[k],null,[old[k],norm[i],norm[k]]);
      }
      prev=row; old=norm;
    }
  }
  function plank(f,w,h,t,j,brightness=1,span=1,u0=0,side=-1) {
    const a=polygon(w,h,.004),rear=ring(f,a,-t),edge=ring(f,a,-.004),b=inset(a,.004),front=ring(f,b,0);
    bridge(shade,tint(0x622028),rear,edge);
    bridge(shade,tint(0xc16839,brightness),edge,front);
    const darken=(d,w)=>1-.51*max(0,min(1,1-d/w));
    const fibre=(x,y)=>{
      const p=point(f,x,y,0),ax=abs(x);
      let value=brightness*(1.11-.34*pow(abs(x*2/w),3)+.10*y/h);
      if(w>1) value*=darken(abs(ax-.371)-.051,.037);
      if(side===0) value*=darken(Math.hypot(x,p.y-.27)-.105,.053);
      if(side===1||side===3) value*=darken(Math.hypot(x,p.y-.33)-.08,.051);
      if(side!==-1)value*=darken(min(p.y-.116,.436-p.y),.04);
      return [p,tint(0xffffff,value),[u0+(.5+x/w)*span,1-(j+.5-y/h)/12]];
    };
    const patch=(a,b,c,d)=>quad(wood,[a[1],b[1],c[1],d[1]],a[0],b[0],c[0],d[0],[a[2],b[2],c[2],d[2]]);
    const steps=w>1?44:24;
    let last;
    for(let k=0;k<=steps;k++){
      const x=b[1][0]*(2*k/steps-1),next=[];
      for(let l=0;l<=4;l++){
        next.push(fibre(x,b[4][1]*(l/2-1)));
        if(k&&l)patch(last[l-1],next[l-1],next[l],last[l]);
      }
      last=next;
    }
    for(const start of [1,5])patch(...Array.from({length:4},(_,i)=>fibre(...b[(start+i)%8])));
    for(let i=1;i<7;i++)tri(shade,ochre,rear[0],rear[i+1],rear[i]);
  }

  // Casework and the continuous folded edges of the two girdles.
  const up=compose(I,0,0,0,-H);
  function girdle(y,w,d,h,cut,open) {
    const sections=[
      [0,0],[.011,.006],[.011,.014],[.005,.018],[.005,h-.020],
      [.012,h-.016],[.012,h-.008],[.004,h],[-.037,h],[-.042,h-.005],[-.042,0],[0,0]
    ];
    const finishes=[
      [bronze,brass],[gold,gilt],[gold,pale],[iron,navy],[bronze,brass],
      [gold,gilt],[gold,pale],[bronze,gilt],[gold,pale],[iron,black],[iron,black]
    ];
    let prev;
    sections.forEach(([r,z],i)=>{
      const current=ring(up,polygon(w+r*2,d+r*2,cut+r*.38),y+z);
      if(i)bridge(...finishes[i-1],prev,current);
      prev=current;
    });
    if(!open)box(up,0,0,y+h*.5,w-.046,d-.046,h-.001,.025,.005,shade,ochre);
  }
  girdle(.058,1.043,.62,.065,.036,false);
  girdle(.424,1.096,.662,.059,.036,true);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const f=compose(up,sx*.397,sz*.246,0);
    box(f,0,0,.015,.166,.126,.030,.024,.005,iron,navy,azure);
    box(f,0,0,.032,.171,.134,.018,.022,.005,gold,gilt,pale);
    box(f,0,0,.050,.151,.118,.033,.021,.005,bronze,brass);
    box(f,0,0,.061,.182,.145,.014,.019,.004,gold,gilt);
  }
  // Recessed underside boards and the runners under the chest.
  const down=compose(I,0,.058,0,H);
  for(let j=0;j<4;j++)plank(compose(down,0,(j-1.5)*.139,0),.993,.138,.021,j+7,.64);
  for(const s of [-1,1]) {
    box(down,.397*s,0,0,.097,.53,.019,.012,.005,iron,navy);
    for(const t of [-1,1]) nail(down,.397*s,t*.143,.009,.013);
  }
  const faces=[];
  const slope=.100;
  const strap=[[-.078,.160],[-.078,.121],[-.055,.097],[-.055,-.093],[-.073,-.12],[-.073,-.156],
               [.073,-.156],[.073,-.12],[.055,-.093],[.055,.097],[.078,.121],[.078,.16]];
  for(let side=0;side<4;side++) {
    const end=side%2===1;
    const f=compose(I,0,0,0,0,side*H);
    const panel=compose(f,0,.275,end?.522:.303,slope);
    faces.push(panel);
    for(let j=0;j<3;j++){
      const row=side*3+j;
      plank(compose(panel,0,(j-1)*.108,0),end?.606:1.044,.106,.040,row,1.03,end?.62:1,end?.22:0,side);
    }
    for(const s of [-1,1]){
      const post=compose(panel,s*(end?.278:.496),0,.008);
      box(post,0,0,0,.071,.323,.023,.009,.005,iron,navy,azure);
      box(post,s*.021,0,.010,.024,.32,.016,.005,.004,gold,gilt,pale);
      box(post,-s*.03,0,.009,.009,.32,.009,.003,.002,bronze,brass);
      for(const t of [-1,1]){
        const mitre=compose(post,-s*.019,.121*t,.015,0,0,t>0 ? 0:PI);
        const flip=s*t;
        const tip=end?-.082:-.032;
        plate(mitre,move2([[.05,.035],[tip,.035],[tip,.014],[-.028,-.005],[-.013,-.035],[.05,-.035]],0,0,flip,1),.015,.004,bronze,gilt,pale);
        nail(mitre,-.009*flip,0,.008,.013);
      }
      if(!end) {
        const band=compose(panel,.371*s,0,.010);
        plate(band,strap,.026,.005,bronze,gilt,pale);
        plate(compose(band,0,0,.014),move2(strap,0,0,.826,1),.012,.004,iron,navy,azure);
        for (const t of [-1,1]) {
          nail(band,0,t*.116,.020,.015);
          nail(band,0,t*.057,.020,.008);
          box(band,0,t*.0845,.020,.086,.008,.005,.002,.0015,bronze,brass,gilt);
        }
        box(compose(band,0,0,.023,0,0,PI/4),0,0,0,.047,.047,.009,.005,.002,bronze,brass,gilt);
        nail(band,0,0,.028,.015);
      }
    }
    if (end) {
      // A heavy swinging ring on a through-bolted escutcheon.
      const hub=compose(panel,0,.061,.009);
      const rosette=Array.from({length:16},(_,i)=>{
        const r=i%2?.077:.097;
        return [cos(i*PI/8)*r*1.18,sin(i*PI/8)*r];
      });
      plate(hub,rosette,.022,.005,bronze,gilt,pale);
      plate(compose(hub,0,0,.013),move2(rosette,0,0,.84),.014,.004,iron,navy,azure);
      for(const s of [-1,1])nail(hub,s*.071,0,.019,.012);
      disc(hub,0,0,.027,.052,.022,gold,gilt,16,.006,pale);
      disc(hub,0,0,.041,.043,.021,bronze,darkGold,16,.004,brass);
      loop(hub,0,-.087,.070,.099,.096,.017,bronze,gilt,28,9);
      for(const s of [-1,1]) {
        const ferrule=compose(hub,s*.094,-.115,.070,0,0,.32*s);
        cylinder(point(ferrule,0,-.012,0),point(ferrule,0,.012,0),.021,bronze,brass,12);
        for(const t of [-1,1]) cylinder(point(ferrule,0,.009*t,0),point(ferrule,0,.014*t,0),.022,gold,pale,12);
      }
      box(hub,0,.004,.065,.053,.061,.072,.012,.009,bronze,gilt,pale);
      nail(hub,0,.004,.100,.012);
    }
  }
  // Royal lock. The deep keyway is outlined by a worn inner arris.
  {
    const f=compose(faces[0],0,-.003,.005);
    const escutcheon=[[-.083,.120],[-.083,.085],[-.115,.059],[-.115,-.022],[-.083,-.078],
      [-.046,-.084],[0,-.121],[.046,-.084],[.083,-.078],[.115,-.022],[.115,.059],[.083,.085],[.083,.120]];
    plate(f,escutcheon,.019,.005,bronze,darkGold,brass);
    plate(compose(f,0,0,.012),move2(escutcheon,0,0,.94,.95),.014,.004,gold,gilt,pale);
    plate(compose(f,0,0,.022),move2(escutcheon,0,0,.79,.88),.014,.004,iron,navy,azure);
    const body=compose(f,0,.003,.041);
    disc(body,0,0,0,.083,.030,bronze,brass,12,.005,gilt);
    disc(body,0,0,.017,.074,.017,gold,gilt,12,.004,pale);
    disc(body,0,0,.025,.061,.003,bronze,brass,24,.001);
    disc(body,0,0,.027,.058,.003,gold,gilt,24,.001,pale);
    const keyway=Array.from({length:16},(_,j)=>{
      const a=-1.08+j*(PI+2.16)/15;
      return [.025*cos(a),.017+.025*sin(a)];
    });
    keyway.push([-.023,-.040],[.023,-.040]);
    plate(compose(body,0,0,.030),move2(keyway,0,0,1.15),.005,.001,bronze,brass,pale);
    plate(compose(body,0,0,.033),keyway,.002,.0007,iron,black,black);
    for(const s of [-1,1])for(const t of [-1,1])nail(f,.089*s,.013+.042*t,.019,.008);
    nail(f,0,-.09,.030,.007);
    box(f,0,.119,.030,.102,.094,.033,.013,.005,iron,navy,azure);
    box(f,0,.132,.050,.069,.078,.018,.012,.005,bronze,gilt,pale);
    box(f,0,.133,.060,.043,.025,.007,.006,.002,iron,black);
    cylinder(point(f,-.048,.092,.055),point(f,.048,.092,.055),.014,bronze,brass,12);
    for(const s of [-1,1])cylinder(point(f,s*.030,.092,.055),point(f,s*.051,.092,.055),.017,gold,gilt,12);
  }

  // The coopered lid pivots about the pair of knuckles at the back.
  const depth=.668, archR=.417, maxA=Math.asin(depth*.5/archR), arcY=.073-archR*cos(maxA);
  const lid=compose(I,0,.498,-.334,-1.14);
  const inside=compose(lid,0,0,depth*.5,H);
  const arc=(a,r=archR,x=0)=>compose(lid,x,arcY+r*cos(a),depth*.5+r*sin(a),a-H);
  const lidPlanks=8, stride=2*maxA/lidPlanks;
  for(let j=0;j<lidPlanks;j++) {
    const a=-maxA+(j+.5)*stride;
    plank(arc(a,archR*cos(.5*stride)),1.06,2*archR*sin(stride*.5)-.001,.029,j+2,1.02);
  }
  function archBand(x,w,r,buf,c,segments=18) {
    const shape=polygon(w,.030,.004);
    let prev;
    for(let i=0;i<=segments;i++) {
      const a=-maxA+i*2*maxA/segments;
      const next=shape.map(([u,v])=>point(lid,x+u,arcY+(r+v)*cos(a),depth*.5+(r+v)*sin(a)));
      if(prev)bridge(buf,c,prev,next);
      if(i===0||i===segments)for(let k=1;k<7;k++) {
        if(i===0)tri(buf,c,next[0],next[k+1],next[k]);
        else tri(buf,c,next[0],next[k],next[k+1]);
      }
      prev=next;
    }
  }
  for(const s of [-1,1]) {
    const x=.371*s;
    archBand(x,.115,.420,iron,navy);
    for(const t of [-1,1])archBand(x+t*.052,.012,.425,gold,gilt);
    archBand(.510*s,.070,.418,iron,navy);
    archBand(.486*s,.012,.422,bronze,gilt);
    for(let i=-3;i<=3;i++){
      const a=stride*i;
      if(i%2) {
        const f=arc(a,.433,x);
        box(compose(f,0,0,.001,0,0,PI/4),0,0,0,.046,.046,.009,.005,.002,bronze,brass,gilt);
        nail(f,0,0,.005,.013);
      }else nail(arc(a,.434,x),0,0,0,.012);
      if(!(i%2))nail(arc(a,.433,.516*s),0,0,0,.011);
    }
    const end=compose(lid,.527*s,0,depth/2,0,s*H);
    const segment=(radius,bottom,count=20)=>{
      const points=[[-depth*.5,bottom],[depth*.5,bottom]];
      for(let i=0;i<=count;i++){
        const a=maxA-i*2*maxA/count;
        points.push([radius*sin(a),arcY+radius*cos(a)]);
      }
      return points;
    };
    plate(end,segment(.413,.010),.040,.005,iron,navy);
    plate(compose(end,0,0,.020),segment(.397,.014),.013,.004,bronze,gilt,pale);
    plate(compose(end,0,0,.026),segment(.386,.026),.008,.002,iron,navy);
    const med=compose(end,0,.109,.034);
    disc(med,0,0,0,.071,.011,bronze,gilt,24,.003,pale);
    disc(med,0,0,.006,.061,.008,iron,black,24,.002,azure);
    // A compass rose at either end of the barrel.
    for(let k=0;k<8;k++){
      const long=k%2===0;
      const f=compose(med,0,0,.011,0,0,PI*k/4);
      const len=long?(k%4===0?.139:.083):.053;
      const tip=point(f,len,0,0),top=point(f,0,0,.022);
      for(const s of [-1,1]) {
        const v=point(f,long?.019:.014,.017*s,0);
        if(s===1)tri(gold,pale,top,tip,v);
        else tri(bronze,brass,top,v,tip);
      }
    }
    disc(med,0,0,.025,.027,.014,gold,gilt,8,.004,pale);
    sphere(med,0,0,.032,.017,.017,.010,gems,tint(0x12dbcc),10,5);
    for(const sign of [-1,1])nail(end,sign*.221,.088,.031,.010);
    const rear=compose(I,-x,.477,-.334,0,PI);
    box(rear,0,-.045,.008,.103,.092,.023,.011,.005,bronze,brass,gilt);
    cylinder(point(rear,-.072,0,.009),point(rear,.072,0,.009),.023,iron,navy,12);
    for(const sign of [-1,1]){
      cylinder(point(rear,sign*.034,0,.009),point(rear,sign*.061,0,.009),.029,gold,gilt,12);
      nail(rear,sign*.029,-.049,.019,.010);
    }
    box(compose(lid,x,.043,-.003),0,0,0,.113,.093,.036,.009,.005,bronze,brass,gilt);
  }
  for(const t of [-1,1]) {
    const rim=compose(lid,0,.039,.334+.334*t,0,t===1?0:PI);
    box(rim,0,0,0,1.099,.081,.043,.012,.006,iron,navy,azure);
    for(const s of [-1,1]) {
      box(rim,0,.033*s,.017,1.10,.014,.018,.005,.004,gold,gilt,pale);
      box(rim,s*.371,0,.019,.118,.074,.021,.008,.005,bronze,gilt,pale);
      box(rim,s*.371,0,.030,.092,.062,.010,.007,.004,iron,navy);
      for(const u of [-1,1])nail(rim,.371*s+.024*u,0,.035,.009);
      for(const u of [.15,.263,.511])nail(rim,s*u,0,.022,.010);
    }
    if(t>0) {
      const latch=compose(rim,0,0,.034);
      box(latch,0,.011,0,.119,.095,.041,.015,.006,bronze,gilt,pale);
      box(latch,0,.008,.021,.093,.073,.019,.015,.004,iron,navy,azure);
      box(latch,0,.003,.035,.067,.043,.014,.010,.004,bronze,brass,gilt);
      box(latch,0,.003,.043,.044,.019,.005,.004,.001,iron,black);
      cylinder(point(latch,-.058,.042,.036),point(latch,.058,.042,.036),.013,gold,gilt,12);
    }
  }
  // The front face of the coffer lid houses a recessed velvet cushion.
  box(inside,0,0,-.081,1.066,.650,.041,.020,.005,shade,ochre);
  for(const s of [-1,1]){
    box(inside,s*.517,0,-.033,.067,.657,.079,.010,.005,iron,navy,azure);
    box(inside,0,s*.321,-.034,1.091,.062,.080,.012,.005,iron,navy,azure);
    for(const t of [-1,1]) {
      box(inside,0,s*(.322+t*.022),.006,1.081,.012,.012,.004,.0025,gold,t<0?gilt:brass,pale);
      box(inside,s*(.517+t*.023),0,.006,.012,.627,.012,.004,.0025,gold,t<0?gilt:brass,pale);
    }
    box(inside,s*.487,0,-.017,.014,.593,.046,.004,.004,bronze,gilt,pale);
    box(inside,0,s*.289,-.018,.963,.015,.045,.004,.004,bronze,gilt,pale);
    for(const t of [-1,1]){
      nail(inside,s*.517,t*.314,.010,.013);
      nail(inside,s*.517,t*.119,.007,.010);
      box(inside,s*.371,t*.322,.009,.105,.048,.013,.008,.003,bronze,brass,gilt);
      for(const u of [-1,1])nail(inside,s*.371+.034*u,t*.322,.014,.009);
      const corner=compose(inside,.484*s,.288*t,.001);
      const cornerShape=[[.008,.007],[-.09,.007],[-.09,-.010],[-.049,-.017],[-.016,-.052],[-.010,-.092],[.008,-.092]];
      plate(corner,move2(cornerShape,0,0,s,t),.012,.003,bronze,gilt,pale);
      nail(corner,-.017*s,-.017*t,.006,.009);
    }
    for(const x of [-.245,-.116,.116,.245])nail(inside,x,.322*s,.007,.009);
  }
  {
    const n=72,m=36;
    function tuft(x,y){
      return pow(abs(sin((6*x+3*y)*PI)*sin((6*x-3*y)*PI)),.66);
    }
    const ex=1/n,ey=1/m;
    let previous;
    for(let j=0;j<=m;j++) {
      const current=[];
      for(let i=0;i<=n;i++) {
        const x=i/n-.5,y=j/m-.5;
        const d=tuft(x,y);
        const q=point(inside,x*.984,y*.593,-.058+.017*d);
        const norm=vec(.017*(tuft(x-ex,y)-tuft(x+ex,y))/(2*ex*.984),
          .017*(tuft(x,y-ey)-tuft(x,y+ey))/(2*ey*.593),1).transformDirection(inside);
        const c=tint(0xa52242,(.52+.57*d)*(1-1.64*y*y+.19*y-.70*x*x));
        current.push({q,c,norm,d});
        if(i && j) {
          const a=previous[i-1],b=previous[i],e=current[i-1];
          if(a.d+d<b.d+e.d) {
            tri(velvet,[a.c,b.c,c],a.q,b.q,q,null,[a.norm,b.norm,norm]);
            tri(velvet,[a.c,c,e.c],a.q,q,e.q,null,[a.norm,norm,e.norm]);
          }else{
            tri(velvet,[a.c,b.c,e.c],a.q,b.q,e.q,null,[a.norm,b.norm,e.norm]);
            tri(velvet,[b.c,c,e.c],b.q,q,e.q,null,[b.norm,norm,e.norm]);
          }
        }
      }
      previous=current;
    }
    for(let u=-5;u<=5;u++)for(let v=-2;v<=2;v++){
      if(!((u+v)%2) && (abs(u)>1||v<0))nail(inside,.082*u,.593*v/6,-.057,.008);
    }
  }

  // Crowned death's-head, carved in relief over a pair of crossed bones.
  {
    const f=compose(inside,0,.044,-.015,-.142);
    const ivory=tint(0xffe6b7), shadeIvory=tint(0xba7644), cream=tint(0xfff5d7);
    for(const s of [-1,1]){
      const boneAxis=compose(inside,0,.044,-.015+s*.004,0,0,.537*s);
      cylinder(point(boneAxis,-.254,0,0),point(boneAxis,.254,0,0),.016,bone,ivory,12);
      for(const t of [-1,1]) {
        for(const d of [-1,1])sphere(boneAxis,.256*t,.018*d,0,.024,.022,.021,bone,ivory,10,6);
        cylinder(point(boneAxis,.210*t,0,0),point(boneAxis,.228*t,0,0),.019,bronze,brass,10);
        cylinder(point(boneAxis,.216*t,0,0),point(boneAxis,.224*t,0,0),.021,gold,gilt,10);
      }
    }
    const profile=[[0,.117],[.058,.110],[.094,.092],[.117,.060],[.124,.020],[.115,-.018],
      [.103,-.031],[.108,-.057],[.094,-.074],[.066,-.077],[.061,-.096],[0,-.098]];
    const skull=[...profile,...profile.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
    plate(compose(f,0,0,.002),move2(skull,0,0,1.06),.051,.007,bronze,darkGold,brass);
    plate(compose(f,0,0,.035),skull,.046,.016,bone,ivory,tint(0xe9ba80));
    for(const s of [-1,1]){
      const eye=[[-.034,.010],[-.009,.022],[.026,.040],[.038,.030],[.040,.004],[.029,-.019],
        [.002,-.029],[-.019,-.026],[-.034,-.014]];
      const socket=compose(f,s*.055,-.007,.057);
      plate(socket,move2(eye,0,0,1.11*s,1.14),.006,.002,bone,shadeIvory);
      plate(compose(socket,0,0,.004),move2(eye,0,0,s,1),.005,.0018,iron,black,tint(0x482834));
      const brow=[[-.003,.017],[.048,.032],[.086,.055],[.077,.064],[.010,.041]];
      plate(compose(f,0,0,.061),move2(brow,0,0,s,1),.013,.004,bone,cream,ivory);
      for(let i=0;i<2;i++){
        const tooth=compose(f,s*(.014+i*.027),-.102+i*.004,.043-i*.003,0,0,.032*s);
        box(tooth,0,0,0,.024,.042-i*.003,.037,.006,.005,bone,ivory,cream);
      }
    }
    plate(compose(f,0,-.052,.060),[[-.018,-.012],[-.006,.016],[.006,.016],[.018,-.012],
      [.013,-.020],[0,-.015],[-.013,-.020]],.006,.0018,iron,black,tint(0x773d2c));
    const crown=compose(f,-.007,.094,.060,0,0,-.062);
    const coronet=[[-.091,-.014],[-.108,.060],[-.059,.030],[-.046,.039],[0,.098],
      [.046,.039],[.059,.030],[.108,.060],[.091,-.014],[0,-.028]];
    plate(crown,coronet,.033,.006,bronze,brass,gilt);
    plate(compose(crown,0,0,.017),move2(coronet,0,.004,.91,.84),.010,.003,gold,gilt,pale);
    for(const s of [-1,1]){
      box(compose(crown,s*.046,-.015,.023,0,0,.14*s),0,0,0,.098,.017,.015,.005,.003,gold,pale);
      nail(crown,.068*s,.013,.024,.009);
      sphere(crown,s*.107,.062,.009,.012,.012,.012,gold,pale,8,5);
    }
    const jewel=compose(crown,0,.027,.029,0,0,PI/4);
    box(jewel,0,0,0,.048,.048,.017,.005,.003,bronze,brass,pale);
    box(jewel,0,0,.011,.037,.037,.018,.003,.007,gems,tint(0x39efd7),tint(0x0cb2b3));
    sphere(crown,0,.096,.009,.013,.013,.013,gold,pale,8,5);
  }
  // Short linked stays at the sides hang with a small amount of slack.
  for(const s of [-1,1]){
    const p=point(inside,.502*s,.080,.021),q=vec(.514*s,.491,.130);
    disc(inside,.502*s,.080,.012,.023,.014,bronze,brass,10,.003);
    sphere(inside,.502*s,.080,.021,.014,.014,.014,gold,pale,8,5);
    disc(up,.514*s,-.130,.490,.024,.017,bronze,gilt,10,.003);
    const pos=t=>p.clone().lerp(q,t).add(vec(.017*s,-.026,0).multiplyScalar(sin(t*PI)));
    const count=12;
    for(let i=0;i<count;i++) {
      const a=pos(i/count),b=pos((i+1)/count),len=a.distanceTo(b);
      const link=compose(between(a,b),0,0,len/2,0,0,(i%2)*H-.55);
      loop(compose(link,0,0,0,H),0,0,0,.013,len*.5+.0045,.0047,gold,i%2?gilt:pale,12,5);
    }
  }

  // Hundreds of individually struck coins follow the slope of the hoard.
  const height=(x,z)=>.475+.134*(1-(x/.55)**2)*(1-(z/.305)**2)
    +.010*cos(x*17+1)*sin(18*z)+.009*cos(12*x+5*z);
  const land=(x,z)=>vec(x,height(x,z)-.015,z);
  for(let i=0;i<22;i++)for(let j=0;j<12;j++){
    const x=-.506+.046*i,z=-.30+.05*j;
    quad(bronze,tint(0x904319,.68+random()*.45),land(x,z),land(x,z+.05),land(x+.046,z+.05),land(x+.046,z));
  }
  box(up,0,0,.414,1.031,.60,.028,.02,.003,velvet,tint(0x74183a));
  const sun=tint(0xffe798);
  function coin(f,r,stamp=true,covered=false) {
    const n=12, a=oval(r,r,n,random()*.47), c=tint([0xffb62f,0xf7a52b,0xffcd4c,0xffc238,0xeb961a][Math.floor(random()*5)],.87+.21*random());
    const under=ring(f,a,-.0041), side=ring(f,a,.0021), lip=ring(f,move2(a,0,0,.925),.0040);
    bridge(coinMetal,c.clone().multiplyScalar(.64),under,side);
    bridge(coinMetal,sun,side,lip);
    if(covered)return;
    const field=ring(f,move2(a,0,0,.79),.0031);
    bridge(coinMetal,c,lip,field);
    for(let i=1;i<n-1;i++){
      tri(coinMetal,c,field[0],field[i],field[i+1]);
      tri(coinMetal,brass,under[0],under[i+1],under[i]);
    }
    if(stamp){
      const die=Array.from({length:8},(_,i)=>{
        const radius=i%2?.27*r:.65*r;
        return point(f,radius*cos(i*PI/4),radius*sin(i*PI/4),.0030);
      });
      const raised=point(f,0,0,.0055);
      for(let j=0;j<8;j++)tri(coinMetal,j%2?sun:brass,die[j],die[(j+1)%8],raised);
    }
  }
  function stack(x,y,z,n,r=.032,angle=0){
    const axis=compose(I,x,y,z,-H,angle,0);
    for(let i=0;i<n;i++)coin(compose(axis,.003*(random()-.5),.003*(random()-.5),.0041+i*.0081),
                           r*(.96+.062*random()),true,i!==n-1);
  }
  const scatter=seeded(3308);
  for(let j=0;j<=10;j++)for(let i=0;i<18;i++){
    const x=(i-8.5)*.055+(j%2-.5)*.017,z=(j-5)*.054+.007;
    const y=height(x,z)-.006+scatter()*.004;
    const dx=(height(x+.005,z)-height(x-.005,z))/.010,dz=(height(x,z+.005)-height(x,z-.005))/.010;
    const p=vec(x,y,z),f=between(p,vec(x-dx,y+1,z-dz));
    const shape=oval(.034,.034,10,scatter());
    const base=ring(f,shape,-.0045),lip=ring(f,shape,.001),top=ring(f,move2(shape,0,0,.89),.0035);
    const col=tint(0xffa531,.52+scatter()*.44);
    bridge(coinMetal,brass,base,lip);bridge(coinMetal,gilt,lip,top);
    for(let k=1;k<9;k++)tri(coinMetal,col,top[0],top[k],top[k+1]);
  }
  for(let j=0;j<11;j++)for(let i=0;i<17;i++) {
    const x=(i-8)*.055+(j%2-.5)*.025+.012*(random()-.5),z=(j-5)*.049+.008+.012*(random()-.5);
    const y=height(x,z)+random()*.012;
    const dx=(height(x+.005,z)-height(x-.005,z))/.010,dz=(height(x,z+.005)-height(x,z-.005))/.010;
    const n=vec(-dx+.67*(random()-.5),1,-dz+.72*(random()-.5)).normalize();
    const p=vec(x,y,z);
    coin(compose(between(p,p.clone().add(n)),0,0,0,0,0,random()*1.5),.026+.010*random(),j>=5 || random()>.57);
  }
  for(let i=0;i<32;i++) {
    const x=.873*(random()-.5),z=.022+.423*(random()-.5);
    coin(compose(I,x,height(x,z)+.019,z,-1.23+.80*(random()-.5),.95*(random()-.5),random()),.028+random()*.007);
  }
  for(const [x,z,n,r] of [[-.392,.11,6,.032],[-.326,.171,4,.033],[-.116,.204,4,.031],
    [.268,.177,6,.032],[.334,.147,3,.031],[.405,-.04,5,.032],[.027,-.08,3,.031]])
    stack(x,height(x,z)-.006,z,n,r,random()*3);
  for(const [x,z,n] of [[-.28,.283,3],[-.342,.307,1],[-.411,.305,2],[.078,.297,2],[-.033,.292,1],[.439,.30,1],
    [-.213,.300,1],[-.146,.295,2],[-.091,.279,1],[.256,.294,1],[.322,.292,2],[.490,.256,1],
    [.485,.194,2],[.483,.061,1],[.489,-.057,2],[-.484,.247,2],[-.480,.178,1]])
    stack(x,.483,z,n,.030);
  for(const [x,y,z,ry] of [[-.373,.512,.260,-.4],[-.309,.519,.261,.39],[-.234,.509,.286,.20],
    [-.130,.520,.258,.42],[.245,.515,.246,.15],[.397,.505,.262,.70],[.447,.505,.228,-.2]])
    coin(compose(I,x,y,z,-.84,ry,.53),.032);
  for(const [x,z,n] of [[-.487,.385,6],[-.55,.368,3],[-.5,.45,1],[-.418,.40,3],[-.357,.371,1],
    [-.297,.404,1],[-.559,.437,1],[-.441,.491,1],[-.37,.501,1],[-.523,.525,1],[-.208,.447,1],
    [.389,.404,3],[.324,.434,1],[.306,.370,1],[.455,.363,1],[.524,.401,1],[.588,.323,4],
    [.551,.469,1],[.396,.512,1],[.640,.279,1],[.593,.214,1]]) stack(x,0,z,n,.032,random()*2);
  coin(compose(I,-.474,.027,.437,-.72,-.49,.72),.032);
  coin(compose(I,.565,.019,.373,-1.052,-.82,.13),.033);

  // Facets use individually graded colours for the reflected bands of light.
  function stone(f,w,h,t,red=false,shape=0) {
    const buf=red?rubies:gems;
    const colors=(red?
      [0x5b102a,0x921935,0xd01842,0xf3324b,0xff615f,0xff9f90,0xffede7]:
      [0x093761,0x086381,0x059cac,0x10d2c8,0x4af9dc,0xa6ffea,0xf3ffff]).map(c=>tint(c));
    let cut;
    if(shape===1)cut=[[-.97,.31],[-.74,-.18],[0,-1],[.74,-.18],[.97,.31],[.74,.78],[.34,1],[-.34,1],[-.74,.78]];
    else if(shape===2)cut=oval(1,1,8,PI/8);
    else cut=polygon(2,2,.45);
    const poly=move2(cut,0,0,w*.5,h*.5), n=poly.length, base=ring(f,poly,0),
      bezel=ring(f,move2(poly,0,0,.94),t*.115),
      face=ring(f,move2(poly,0,h*.065,.58,.62),t*.47),
      table=point(f,0,.03*h,.471*t), back=point(f,0,.06*h,-.53*t);
    for(let i=0;i<n;i++) {
      const j=(i+1)%n, front=poly[i][1]>0;
      const a=front?[4,2,5,3]:[1,3,0,2];
      quad(buf,colors[i%3===1?5:2],base[i],base[j],bezel[j],bezel[i]);
      tri(buf,colors[a[i%4]],bezel[i],bezel[j],face[i]);
      tri(buf,colors[front?(i%2===0?5:1):(i%2===0?4:2)],bezel[j],face[j],face[i]);
      tri(buf,[colors[front?2:4],colors[front?1:3],colors[3]],face[i],face[j],table);
      tri(buf,colors[1+i%4],base[j],base[i],back);
    }
    const glint=point(f,-.17*w,.27*h,.48*t);
    tri(buf,colors[5],glint,point(f,-.14*w,.33*h,.48*t),point(f,.064*w,.33*h,.48*t));
  }
  stone(compose(I,-.207,.627,.101,-.29,.43,.43),.122,.176,.091,false,0);
  stone(compose(I,.176,.627,.104,-.19,.20,-.36),.137,.146,.098,true,1);
  stone(compose(I,.408,.578,.151,-.49,.23,.46),.097,.121,.078,false,2);
  stone(compose(I,-.424,.560,.198,-.23,.24,.26),.078,.113,.077,true,2);
  stone(compose(I,-.039,.572,.241,-.60,.65,-.25),.084,.097,.054,false,1);
  stone(compose(I,-.337,.555,-.078,-.23,.20,-.56),.081,.099,.063,true,2);
  stone(compose(I,.098,.544,.228,-.63,.54,.40),.062,.071,.050,true,0);
  stone(compose(I,.462,.039,.449,-.89,.63,-.47),.077,.094,.066,false,1);
  stone(compose(I,-.348,.038,.440,-.65,.09,.40),.071,.078,.062,true,2);

  // A single pearl strand falls over the moulding and carries the captain's pendant.
  const strand=new THREE.CatmullRomCurve3([
    vec(.335,.586,.105),vec(.379,.560,.202),vec(.382,.513,.308),vec(.360,.497,.351),
    vec(.346,.397,.364),vec(.300,.291,.365),vec(.226,.264,.361),vec(.168,.318,.358),
    vec(.136,.458,.364),vec(.149,.502,.330),vec(.169,.526,.274),vec(.218,.584,.187)]);
  const count=Math.ceil(strand.getLength()/.026);
  let prev;
  for(let i=0;i<=count;i++) {
    const p=strand.getPointAt(i/count);
    const r=.0125+.0015*sin(i/count*PI);
    if(prev)cylinder(prev,p,.004,gold,gilt,6,false);
    sphere(I,p.x,p.y,p.z,r,r,r,pearls,tint(i%3===0?0xffeacd:0xfff2da,.97+random()*.14),9,6);
    prev=p;
  }
  const drop=compose(I,.232,.193,.360,.066,.08,-.08);
  loop(drop,0,.052,0,.011,.016,.004,gold,gilt,12,5);
  const setting=[[0,-.051],[.029,-.028],[.033,-.001],[0,.043],[-.033,-.001],[-.029,-.028]];
  plate(drop,setting,.017,.004,bronze,gilt,pale);
  stone(compose(drop,0,-.007,.013,0,0,PI),.052,.071,.019,false,1);

  for(const {mat,p,n,c,uv} of batch.values()){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.scale(.83,.83,.83);
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    chest.add(mesh);
  }
  return chest;
}
