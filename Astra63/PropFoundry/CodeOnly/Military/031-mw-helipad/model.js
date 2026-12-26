import * as T from 'three';

// Portable landing field. All of the deck markings are cut at the panel joints.
export const view = [.51, 1.13, 1];

const lighting = {
  'Inset lamp glass': [[0x168d85, 0x20ffd0, .94], [0x164442, 0x000000, 0]],
  'Inset lamp filament': [[0xc7fff1, 0x81ffe1, 1.7], [0x417571, 0x000000, 0]],
  'Mast obstruction lamp': [[0xff4a2a, 0xff290f, 1.65], [0x712a28, 0x000000, 0]],
};

export function setState(root, active) {
  root.traverse(o => {
    if (!o.isMesh || !lighting[o.material.name]) return;
    const [color, light, power] = lighting[o.material.name][active ? 1 : 0];
    o.material.color.setHex(color);
    o.material.emissive.setHex(light);
    o.material.emissiveIntensity = power;
  });
}

export function createProp() {
  const field = new T.Group();
  field.name = 'Expeditionary helipad';
  const mat = (name, color, roughness = .75, metalness = .14) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const steel = mat('Weathered steel', 0x536061, .59, .52);
  const tin = mat('Bright edges', 0x9ca59e, .45, .62);
  const dark = mat('Blackened steel', 0x2c383d, .66, .42);
  const well = mat('Rubber and recesses', 0x192326, .94, .07);
  const rim = mat('Rim armour', 0x616b59);
  const khaki = mat('Field hardware', 0x838763);
  const olive = mat('Olive casing', 0x485240);
  const sand = mat('Faded safety gold', 0xf1b644, .84, .04);
  const ivory = mat('Warm white paint', 0xeee5cb, .88, 0);
  const oxide = mat('Signal orange', 0xe75b29);
  const tiles = [0x484f4a, 0x495452, 0x50594f, 0x4e5956, 0x47514c].map(
    (c, i) => mat('Antiskid finish ' + (i+1), c, .91, .08));
  const glass = mat('Inset lamp glass', 0, .29, .31);
  const core = mat('Inset lamp filament', 0, .32, .18);
  const red = mat('Mast obstruction lamp', 0, .3, .12);
  const fabric = mat('Vermilion ripstop', 0xf45b29, .93, 0);
  const lining = mat('Sleeve lining', 0x9b301d, .98, 0);
  const canvas = mat('Unbleached ripstop', 0xfff2d5, .95, 0);
  const inside = mat('Sleeve interior', 0xb49574, .95, 0);
  const seam = mat('Hem binding', 0xff8b40, .92, 0);

  // Flat faces batched by assembly and finish. Project UVs along the major
  // normal axis of each face so inclined flanges and fabric folds have area.
  let assembly;
  const batches = new Map();
  function part(name) {
    assembly = new T.Group();
    assembly.name = name;
    field.add(assembly);
    batches.set(assembly, new Map());
  }
  function tri(m, a,b,c) {
    const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
    const ex=c[0]-a[0], ey=c[1]-a[1], ez=c[2]-a[2];
    const x=Math.abs(dy*ez-dz*ey), y=Math.abs(dz*ex-dx*ez), z=Math.abs(dx*ey-dy*ex);
    if (Math.max(x,y,z) < 1e-9) return;
    const group=batches.get(assembly);
    if (!group.has(m)) group.set(m, {pos:[], uv:[]});
    const {pos,uv}=group.get(m);
    const u=x>y && x>z ? 2 : 0, v=y>=x && y>=z ? 2 : 1;
    for (const p of [a,b,c]) {
      pos.push(...p);
      uv.push(.5+p[u]/18, .5+p[v]/18);
    }
  }
  function quad(m,a,b,c,d) {
    tri(m,a,b,c);
    tri(m,a,c,d);
  }
  const tau = Math.PI * 2;
  const {sin, cos, sqrt, hypot} = Math;
  const v3=(x,y,z)=>new T.Vector3(x,y,z);
  const rect=(x,z,w,d,c=0)=>{
    const l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2;
    return c ? [[l+c,f],[r-c,f],[r,f+c],[r,b-c],[r-c,b],[l+c,b],[l,b-c],[l,f+c]]
             : [[l,f],[r,f],[r,b],[l,b]];
  };
  const circle=(x,z,r,n=8)=>Array.from({length:n},(_,i)=>[x+cos(tau*i/n)*r,z+sin(tau*i/n)*r]);
  const xyz=([x,z],y)=>[x,y,z];
  function plate(m,p,y,up=true) {
    for (let i=2;i<p.length;i++) {
      tri(m,xyz(p[0],y),xyz(p[up ? i : i-1],y),xyz(p[up ? i-1 : i],y));
    }
  }
  function inset(p,s) {
    const n=p.map(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],len=hypot(u-x,v-z);
      return [(z-v)/len,(u-x)/len];
    });
    return p.map(([x,z],i)=>{
      const [a,b]=n[(i+p.length-1)%p.length],[c,d]=n[i], k=s/(1+a*c+b*d);
      return [x+(a+c)*k,z+(b+d)*k];
    });
  }
  function wall(m,lo,y0,hi,y1) {
    for(let i=0;i<lo.length;i++){
      const j=(i+1)%lo.length;
      quad(m,xyz(lo[i],y0),xyz(hi[i],y1),xyz(hi[j],y1),xyz(lo[j],y0));
    }
  }
  function solid(m,p,a,b,bevel=0,edge=m) {
    plate(m,p,a,false);
    wall(m,p,a,p,b-bevel);
    const top=bevel ? inset(p,bevel) : p;
    if(bevel) wall(edge,p,b-bevel,top,b);
    plate(m,top,b);
    return top;
  }
  function tube(m,start,end,r,s=r,n=10) {
    const dir=v3(...end).sub(v3(...start)).normalize();
    const u=(Math.abs(dir.y)<.9?v3(0,1,0):v3(1,0,0)).cross(dir).normalize();
    const v=u.clone().cross(dir);
    const ring=(p,size)=>Array.from({length:n},(_,i)=>v3(...p)
      .addScaledVector(u,size*cos(i*tau/n)).addScaledVector(v,size*sin(i*tau/n)).toArray());
    const a=ring(start,r),b=ring(end,s);
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      quad(m,a[i],b[i],b[j],a[j]);
      if(i>0&&i<n-1) {
        tri(m,a[0],a[i],a[j]);
        tri(m,b[0],b[j],b[i]);
      }
    }
  }
  // Convex clipping in the XZ plane.
  function cut(p,clip) {
    for (let i=0;i<clip.length&&p.length;i++) {
      const [x,z]=clip[i],[u,v]=clip[(i+1)%clip.length];
      const side=([a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
      const next=[];
      for(let j=0;j<p.length;j++) {
        const a=p[j],b=p[(j+1)%p.length],da=side(a),db=side(b);
        if(da>=0) next.push(a);
        if((da>0&&db<0)||(db>0&&da<0)) {
          const t=da/(da-db);
          next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
        }
      }
      p=next;
    }
    return p;
  }
  let seed=476;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const shape=rect(0,0,15.9,15.9,3.5);
  const deckY=.56;
  part('Octagonal underframe');
  solid(well,inset(shape,.29),0,.19,.048);
  solid(steel,inset(shape,.125),.145,.267,.029);
  solid(dark,inset(shape,.058),.25,.425,.022);
  solid(well,inset(shape,.052),.413,.48,.012);

  part('Replaceable landing mats');
  const deck=inset(shape,1.012),panels=[];
  const step=13.9/7;
  for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++) {
    const x=i*step,z=j*step;
    const raw=cut(rect(x,z,step,step),deck);
    if(raw.length<3)continue;
    const m=tiles[Math.floor(rnd()*tiles.length)];
    const face=solid(m,inset(raw,.009),.47,deckY,.013,steel);
    panels.push({face,m});
    for(const [u,v] of inset(face,.126)) {
      plate(dark,circle(u,v,.045,6),deckY+.002);
      plate(steel,circle(u,v,.026,6),deckY+.004);
    }
    for(let k=0;k<3;k++) {
      const u=x+(rnd()-.5)*1.83,v=z+(rnd()-.5)*1.83;
      const l=.03+rnd()*.18;
      plate(k===1?steel:tiles[2],cut([[u,v],[u+l,v-.017],[u+l*.67,v+.008]],face),deckY+.002);
    }
  }
  part('Painted touchdown and approach markings');
  const paint=(m,p,dy=.008)=>{
    for (const {face} of panels) plate(m,cut(p,face),deckY+dy);
  };
  function arc(m,inner,outer,start,end,n) {
    const pt=(r,t)=>[cos(t)*r,sin(t)*r];
    for(let k=0;k<n;k++) {
      const a=start+(end-start)*k/n,b=start+(end-start)*(k+1)/n;
      paint(m,[pt(inner,a),pt(outer,a),pt(outer,b),pt(inner,b)]);
    }
  }
  arc(ivory,4.58,5.04,0,tau,112);
  for(const s of [-1,1]) paint(ivory,rect(1.57*s,0,.99,5.26,.085));
  paint(ivory,rect(0,0,2.15,.94));
  for(let i=0;i<4;i++) {
    const a=i*tau/4;
    const turn=p=>p.map(([x,z])=>[x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)]);
    arc(sand,5.28,5.39,a+.34,a+1.23,19);
    for(const s of [-1,1]) {
      paint(sand,turn(rect(s*.68,5.48,.15,.58)));
      paint(ivory,turn(rect(s*2.52,6.54,1.56,.095)));
      paint(ivory,turn(rect(s*4.58,5.89,1.04,.095).map(([x,z])=>[x,z-s*(x-s*4.58)])));
    }
    paint(sand,turn(rect(0,5.69,.38,1.02,.035)));
    paint(sand,turn(rect(0,6.47,.38,.23,.028)));
    paint(sand,turn(rect(0,6.77,.38,.12,.024)));
  }
  // Chipped ring and skid rubs, each confined to its own deck panel.
  for(let j=0;j<115;j++) {
    const a=rnd()*tau, r=4.59+rnd()*.47;
    const x=j<79?cos(a)*r:(j%2?1:-1)*(.99+rnd()*1.12);
    const z=j<79?sin(a)*r:(rnd()-.5)*5.32;
    const w=.028+rnd()*.16, h=.011+rnd()*.038;
    const p=[[x,z],[x+w,z-h*.32],[x+w*.59,z+h],[x+.015,z+h*.65]];
    for(const {m,face} of panels) plate(m,cut(p,face),deckY+.012);
  }

  part('Flush tie-down sockets');
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8, x=cos(a)*6.36,z=sin(a)*6.36;
    solid(steel,circle(x,z,.211),deckY,deckY+.025,.016,tin);
    plate(well,circle(x,z,.146),deckY+.027);
    tube(tin,[x-.153,deckY+.036,z],[x+.153,deckY+.036,z],.033,.033,6);
  }

  // The light modules sit below the surrounding guard lips. Each corner has
  // its own diagonal caution plate and each straight run has cooling slots.
  for(let i=0;i<8;i++) {
    const diag=i%2===1, a=i*tau/8, nx=sin(a),nz=cos(a);
    const R=diag?12.4/sqrt(2):7.95, L=diag?3.5/sqrt(2):4.45;
    const rotate=p=>p.map(([x,z])=>[nz*x+nx*(z+R),-nx*x+nz*(z+R)]);
    const place=(x,y,z)=>xyz(rotate([[x,z]])[0],y);
    const block=(m,x,z,w,d,lo,hi,b=0,c=0,edge=m)=>
      solid(m,rotate(rect(x,z,w,d,c)),lo,hi,b,edge);
    const flat=(m,x,z,w,d,y,c=0)=>plate(m,rotate(rect(x,z,w,d,c)),y);
    const band=(m,f,b,y,h,bv,finish=m)=>{
      const near=L+f*(sqrt(2)-1)-.014,far=L+b*(sqrt(2)-1)-.014;
      solid(m,rotate([[-far,b],[far,b],[near,f],[-near,f]]),y,h,bv,finish);
    };
    part((diag?'Corner guard ':'Straight edge ')+(i+1));
    band(rim,0,-.173,.371,.588,.028,steel);
    band(steel,-.819,-.993,.45,.576,.022,tin);
    const d=diag?1.482:2.29, hw=.628;
    const fill=L-.36-d-hw;
    // Wedge-shaped end caps bridge the two rail lips.
    for(const side of [-1,1]){
      const p=[[d+hw,-.812],[L-.356,-.812],[L-.096,-.18],[d+hw,-.18]];
      if(side<0)p.reverse();
      if(fill>0) solid(olive,rotate(p.map(([x,z])=>[side*x,z])),.465,.559,.016,rim);
      if(!diag) {
        const u=side*3.47;
        block(rim,u,-.5,1.012,.466,.551,.583,.013,.07,khaki);
        for(let k=-2;k<=2;k++) flat(dark,u+k*.165,-.5,.066,.307,.585,.022);
      }
      const x=d*side;
      block(dark,x,-.496,1.227,.626,.464,.54,.025,.105,steel);
      block(well,x,-.496,1.108,.478,.521,.546,.012,.105);
      block(glass,x,-.496,.962,.374,.54,.561,.015,.089);
      flat(core,x,-.496,.743,.109,.565,.037);
      for(const s of [-1,1]) {
        flat(tin,x+.559*s,-.496,.048,.15,.543,.018);
        block(steel,x+.651*s,-.048,.138,.215,.16,.601,.019,.032,tin);
      }
      // Sidewall repeater in a steel bezel, clear of the armour latches.
      const lx=diag?side*1.779:x;
      block(dark,lx,-.005,.616,.077,.166,.356,.012,.017,steel);
      quad(glass,place(lx-.262,.206,.035),place(lx+.262,.206,.035),
                 place(lx+.262,.304,.035),place(lx-.262,.304,.035));
    }
    const w=2*(d-hw)-.034;
    block(diag?dark:rim,0,-.496,w,.633,.459,.565,.022,.042,steel);
    if(diag) {
      const span=rect(0,-.496,w-.092,.522,.045);
      for(let k=-3;k<=3;k++) {
        const x=k*.372;
        const stripe=[[x-.246,-.77],[x-.041,-.77],[x+.241,-.22],[x+.036,-.22]];
        plate(sand,rotate(cut(stripe,span)),.568);
      }
    } else {
      flat(well,0,-.496,2.82,.428,.567,.055);
      for(let k=-9;k<=9;k++) block(steel,k*.145,-.496,.082,.404,.566,.588,.009);
    }
    const qty=diag?2:4;
    for(let k=0;k<qty;k++) {
      const x=(2*k+1-qty)*(L-.12)/qty;
      block(olive,x,-.141,2*(L-.12)/qty-.075,.28,.088,.39,.032,.053,rim);
      block(steel,x,-.055,.52,.195,.066,.429,.032,.039,tin);
      block(dark,x,.031,.371,.064,.139,.342,.014,.02);
      block(diag?sand:khaki,x,.058,.251,.041,.204,.285,.008);
    }
  }

  part('Wind indicator pedestal');
  const mx=-3.75,mz=-6.52;
  const at=(x,y,z)=>[mx+x,y,mz+z];
  const pole=(m,bot,top,r,s=r)=>tube(m,at(0,bot,0),at(0,top,0),r,s,12);
  solid(dark,rect(mx,mz,1.152,1.027,.19),.545,.662,.047,steel);
  solid(khaki,rect(mx,mz,.923,.833,.145),.646,.731,.027);
  pole(olive,.71,1.24,.317,.229);
  pole(dark,1.22,1.329,.254);
  pole(steel,1.3,1.91,.169,.143);
  for(const s of [-1,1])for(const t of [-1,1]) {
    const x=.354*s,z=.286*t;
    tube(tin,at(x,.71,z),at(x,.789,z),.055,.055,6);
    tube(rim,at(x,.747,z),at(.1*s,1.33,.078*t),.055,.044,6);
  }
  solid(olive,rect(mx+.587,mz+.055,.475,.559,.059),.56,1.186,.039,khaki);
  solid(khaki,rect(mx+.587,mz+.055,.528,.606,.047),1.168,1.255,.018);
  solid(dark,rect(mx+.587,mz+.337,.337,.046),.692,1.077,.012);
  for(let i=0;i<4;i++) solid(steel,rect(mx+.587,mz+.367,.266,.038),.752+i*.074,.789+i*.074);
  tube(well,at(.52,1.23,0),at(.52,1.439,0),.037);
  tube(well,at(.52,1.433,0),at(.06,1.581,0),.037);
  for(let j=0;j<5;j++) pole(j%2?ivory:oxide,1.8+j*.478,2.278+j*.478,.124-j*.007,.117-j*.007);
  pole(tin,1.77,1.887,.167);
  pole(dark,1.855,1.928,.168);
  pole(steel,4.17,4.94,.081);
  pole(dark,4.193,4.306,.135);
  pole(tin,4.287,4.61,.124);
  pole(dark,4.61,4.706,.135);
  pole(steel,4.86,4.993,.184,.157);
  pole(red,4.99,5.2,.141,.126);
  pole(red,5.2,5.256,.126,.073);
  pole(dark,4.969,5.012,.162);

  part('Striped wind cone and swivel');
  // A hollow, billowed tube with slack along its lower seam, open at both ends.
  const N=16;
  function loop(t,delta=0) {
    const r=.544-.336*t+delta;
    const cx=-.68-3.03*t, cy=4.46+.14*t-.77*t*t, cz=-.068-.449*t+.172*sin(t*4.25);
    return Array.from({length:N},(_,j)=>{
      const a=tau*j/N;
      const size=r*(1+sin(5*a+8*t)*.045*sin(Math.PI*t)+.023*sin(3*a+t*12));
      const y=size*cos(a)*(1-t*.1);
      const z=size*sin(a);
      return at(cx+.134*z+t*y*.39,cy+y,cz+z);
    });
  }
  for(let k=0;k<15;k++) {
    const u=k/15,v=(k+1)/15;
    const warm=Math.floor(k/3)%2===0;
    const a=loop(u),b=loop(v),c=loop(u,-.018),d=loop(v,-.018);
    for(let i=0;i<N;i++) {
      const j=(i+1)%N;
      quad(warm?fabric:canvas,a[i],b[i],b[j],a[j]);
      quad(warm?lining:inside,c[i],c[j],d[j],d[i]);
      if(k===0)quad(seam,a[i],a[j],c[j],c[i]);
      if(k===14)quad(seam,b[i],d[i],d[j],b[j]);
    }
  }
  for(const t of [0,1]) {
    const hoop=loop(t);
    for(let j=0;j<N;j++) {
      tube(t?seam:tin,hoop[j],hoop[(j+1)%N],t?.018:.032,t?.018:.032,6);
      if(!t&&j%4===0) tube(dark,at(-.075,4.46,0),hoop[j],.026,.023,6);
    }
  }
  for(const [group,materials] of batches)for(const [m,{pos,uv}] of materials) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,m);
    mesh.name=group.name+' / '+m.name;
    group.add(mesh);
  }
  setState(field,false);
  return field;
}
