import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.69, .55, 1];

const { sin, cos, abs, min, max, PI } = Math;
const lerp = T.MathUtils.lerp;
const v = (x,y,z) => new T.Vector3(x,y,z);

// Cropped plate corners with a narrow mitred edge, extruded on local Z.
function plate(width, height, depth, cut) {
  const x = width/2, y = height/2, z = depth/2;
  const bevel = min(cut*.46, z*.5, .012);
  const positions = [], uvs = [];
  function ring(d, z) {
    const a=x-d, b=y-d, c=cut-.58*d;
    return [[a-c,b],[c-a,b],[-a,b-c],[-a,c-b],[c-a,-b],[a-c,-b],[a,c-b],[a,b-c]]
      .map(([x,y]) => [x,y,z]);
  }
  const layers = [ring(bevel,-z),ring(0,bevel-z),ring(0,z-bevel),ring(bevel,z)];
  for (const side of [0,3]) {
    for (let i=1;i<7;i++) for (const n of (side ? [0,i,i+1] : [0,i+1,i])) {
      const p=layers[side][n];
      positions.push(...p);
      uvs.push(p[0]/width+.5, p[1]/height+.5);
    }
  }
  for (let l=0;l<3;l++) for (let i=0;i<8;i++) {
    for (const [k,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      positions.push(...layers[l+j][(i+k)%8]);
      uvs.push((i+k)/8,(l+j)/3);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.computeVertexNormals();
  return g;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Landed parachute supply drop';
  const surface = (name,color,roughness=.75,metalness=.03,cloth=false) =>
    new T.MeshStandardMaterial({name,color,roughness,metalness,side:cloth?T.DoubleSide:T.FrontSide});
  const olive = surface('Field olive','#667251');
  const light = surface('Sage enamel','#84916b');
  const deep = surface('Deep olive','#3e4a39');
  const rubber = surface('Rubber buffers','#24292c',.89,0);
  const steel = surface('Gunmetal','#354149',.51,.46);
  const zinc = surface('Worn zinc','#919d9b',.4,.71);
  const wood = surface('Ash boards','#9c7953',.83,0);
  const woodLight = surface('Raw ash edges','#c39d69',.84,0);
  const paint = surface('Ivory paint','#efe4c3',.69,0);
  const amber = surface('Amber reflectors','#fdaa33',.38,.18);
  const web = surface('Webbing','#b69960',.96,0);
  const webDark = surface('Selvedge','#715737',.96,0);
  const thread = surface('Woven cord','#f8e8bb',.89,0);
  const blaze = surface('Safety orange','#fa5717',.65,0,true);
  const red = surface('Flame orange','#e53e0e',.67,0,true);
  const apricot = surface('Sunlit orange','#ff7822',.69,0,true);
  const seam = surface('Taped joins','#aa3418',.75,0,true);
  const trim = surface('Cream nylon','#fff1ce',.7,0,true);
  const liner = surface('Underside lining','#78271a',.8,0,true);

  // Keep related parts together, with one static mesh per finish in each group.
  let part, buckets, yaw=0;
  function section(name) {
    if (part) for (const [material,list] of buckets) {
      const mesh = new T.Mesh(mergeGeometries(list),material);
      mesh.name = part.name+' / '+material.name;
      part.add(mesh);
    }
    yaw=0;
    if (!name) return;
    part=new T.Group();
    part.name=name;
    root.add(part);
    buckets=new Map();
  }
  function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    if (g.index) g=g.toNonIndexed();
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z).rotateY(yaw);
    if (!buckets.has(m)) buckets.set(m,[]);
    buckets.get(m).push(g);
  }
  function block(m,x,y,z,w,h,d,c=0,angle=0) {
    add(c ? plate(w,h,d,c) : new T.BoxGeometry(w,h,d),m,x,y,z,0,0,angle);
  }
  function deck(m,y,w,d,h,c) {
    add(plate(w,d,h,c),m,0,y,0,-PI/2);
  }
  function bolt(x,y,z,r=.014,m=zinc) {
    add(new T.CylinderGeometry(r,r,.012,6),m,x,y,z,PI/2);
  }
  function rope(points,m,r=.009,n=8) {
    const curve=new T.CatmullRomCurve3(points);
    add(new T.TubeGeometry(curve,n,r,5,false),m);
  }
  const signs=[-1,1];
  section('Shock pallet and fork runners');
  for (const x of [-.815,0,.815]) {
    const w=x ? .325 : .27;
    block(wood,x,.023,0,w,.046,1.486,.012);
    for(const z of [-.58,0,.58]) block(wood,x,.095,z,w-.02,.104,.29,.016);
    for(const s of signs) {
      block(steel,x,.084,s*.735,w,.162,.036,.022);
      for (const dx of signs) bolt(x+.102*dx,.084,s*.754);
      block(amber,x,.085,s*.755,.11,.039,.007);
    }
  }
  for(let i=0;i<7;i++) block(i%3 ? wood : woodLight,(i-3)*.281,.176,0,.274,.067,1.5,.009);
  deck(rubber,.223,1.863,1.39,.04,.042);
  for(const s of signs) {
    block(woodLight,0,.177,s*.747,1.958,.061,.026,.011);
    block(steel,s*.984,.176,0,.03,.073,1.5,.01);
    for(const a of signs) {
      block(steel,s*.98,.086,a*.575,.032,.171,.347,.012);
      block(amber,s*.997,.088,a*.57,.008,.039,.106);
    }
  }

  section('Reinforced transport case');
  deck(olive,.821,1.766,1.286,1.169,.076);
  deck(deep,.285,1.802,1.322,.096,.072);
  deck(light,.332,1.804,1.324,.024,.075);
  deck(deep,1.05,1.811,1.331,.068,.073);
  deck(rubber,1.091,1.81,1.33,.025,.072);
  deck(olive,1.163,1.818,1.338,.121,.073);
  deck(light,1.117,1.823,1.343,.026,.073);
  deck(deep,1.361,1.793,1.313,.096,.063);
  for(const sx of signs) for (const sz of signs) {
    block(deep,sx*.826,.675,sz*.586,.144,.694,.144,.031);
    block(steel,sx*.83,.318,sz*.59,.149,.153,.149,.021);
  }
  for(let face=0;face<4;face++) {
    yaw=face*PI/2;
    const side=face%2;
    const z=side?.883:.643, w=side?.515:.755;
    // Inset pressed faces with a raised rolled rim.
    block(deep,0,.68,z,w*2,.613,.019,.053);
    block(olive,0,.68,z+.01,w*2-.045,.566,.022,.05);
    for(const s of signs) {
      block(light,s*(w-.064),.682,z+.026,.055,.485,.025,.018);
      block(deep,s*(w+.066),.682,z+.023,.087,.684,.034,.012);
      for(const h of [.39,.965]) bolt(s*(w+.066),h,z+.04);
      for(const h of [.452,.91]) {
        const length=side?.37:.605;
        block(deep,0,h,z+.018,length,.056,.017,.022);
        block(light,0,h-.022,z+.021,length-.039,.012,.018);
      }
    }
    if(!side) {
      block(deep,0,.682,z+.026,.482,.342,.026,.048);
      block(olive,0,.681,z+.039,.446,.304,.014,.039);
      // Pair of inset painted cargo chevrons.
      for(const h of [.594,.7]) for(const s of signs)
        block(paint,s*.071,h+.04,z+.047+s*.0004,.189,.05,.003,0,-s*.49);
      for(const s of signs) {
        block(deep,s*.306,.674,z+.025,.082,.381,.029,.025);
        block(light,s*.306,.667,z+.041,.06,.333,.018,.017);
        block(steel,s*.655,1.046,z+.034,.119,.248,.04,.019);
        block(zinc,s*.655,1.019,z+.062,.077,.137,.027,.014);
        block(rubber,s*.655,1.027,z+.076,.052,.056,.012,.011);
        block(amber,s*.655,1.07,z+.077,.054,.012,.01);
      }
    } else {
      block(deep,0,.699,z+.025,.452,.299,.021,.036);
      block(rubber,0,.7,z+.037,.387,.209,.019,.031);
      for(const s of signs) {
        block(steel,s*.14,.731,z+.061,.052,.1,.067,.013);
        bolt(s*.14,.741,z+.097,.015);
      }
      rope([v(-.14,.726,z+.085),v(-.117,.641,z+.106),
        v(.117,.641,z+.106),v(.14,.726,z+.085)],zinc,.017,12);
      block(steel,0,.628,z+.108,.2,.052,.048,.015);
    }
  }

  section('Tension straps and rigging eyes');
  for(let face=0;face<4;face++) {
    yaw=face*PI/2;
    const side=face%2;
    const z=side?.935:.695, reach=side?.355:.504;
    for(const s of signs) {
      const x=s*reach;
      block(webDark,x,.78,z-.012,.124,1.232,.041,.012);
      block(web,x,.79,z+.009,.106,1.208,.012);
      for (const k of signs) block(woodLight,x+k*.038,.782,z+.015,.004,1.19,.003);
      block(rubber,x,.652,z+.022,.156,.182,.037,.019);
      block(zinc,x,.657,z+.047,.137,.155,.028,.013);
      block(steel,x,.657,z+.062,.109,.118,.009,.009);
      block(web,x,.627,z+.072,.087,.1,.016,.009);
      block(zinc,x,.679,z+.08,.121,.028,.019,.006);
      block(webDark,x,.49,z+.02,.126,.046,.014,.009);
      block(web,x,.492,z+.03,.113,.023,.007);
      const eye=z+.082;
      block(steel,x,.21,z+.032,.154,.122,.118,.014);
      block(zinc,x,.22,eye+.007,.111,.045,.017,.009);
      add(new T.TorusGeometry(.048,.012,6,12),zinc,x,.276,eye);
      block(webDark,x,.344,eye,.043,.077,.042,.012);
      block(amber,x,.36,eye,.048,.015,.049);
    }
  }

  section('Slumped vented canopy');
  // Each entry is the hanging height of a shroud tab. Long gores spill
  // around the port corner and short gores leave the tie-downs exposed.
  const heights=[1.212,1.155,1.325,1.234,1.064,.961,.911,1.143,1.286,
    1.231,.991,.876,.984,1.21,1.153,.724,.227,.072,.046,.065,.201,.68,.974,1.16];
  const N=heights.length;
  const tab=(i)=>heights[(i+N)%N];
  const steps=[0,.045,.171,.366,.565,.808,.955,1];
  const profile=[0,.035,.08,.14,.2,.28,.36,.44,.5,.56,.61,.655,.71,.76,.805,.85,.891,.917,.944,.962,.981,1];
  function silk(u,t) {
    const i=Math.floor(u), f=u-i;
    const a=(u+.5)*2*PI/N;
    const roll=sin(f*PI);
    const fullness=roll**.76*(.86+.14*sin(3*i));
    const base=lerp(tab(i),tab(i+1),f*f*(3-2*f));
    const fall=max(0,1-base);
    const angle=a+.049*sin(3*a+.4)+.027*cos(6*a-8*t)+.062*sin(6*t+2*a)*(1-t);
    const dx=sin(angle), dz=cos(angle);
    const radius=1/Math.pow(dx**8+dz**8,1/8);
    const end=base-min(.115,base*.57)*fullness*(.86+.21*cos(5*a));
    const lipX=-.277+.151*sin(a), lipZ=-.083+.095*cos(a)+.025*sin(a);
    const r=Math.min(1,Math.max(0,(t-.035)/.62));
    const radial=r*(1.12-.12*r);
    const h=max(0,(t-.655)/.345);
    const fan=fall**2*h**3;
    const curl=sin(PI*r), flutter=sin(h*PI);
    const ripple=.035*sin(4*a+11*t)+.028*sin(7*a-9*t)+.015*sin(13*a+6*t);
    const belly=.125*fullness+.042*sin(4*a-.8)+ripple;
    const puff=fullness*.071+.037*cos(5*a+8*t)+.015*sin(11*a-14*t);
    const spread=.003+.066*max(0,(r-.83)/.17)+puff*(r**4)+
      flutter*(.065+.065*fall+.022*sin(15*h+5*a))+
      fan*(.285+.102*sin(9*a)+.16*fullness);
    const x=lerp(lipX,dx*radius*.983,radial)+dx*spread;
    const z=lerp(lipZ,dz*radius*.745,radial)+dz*spread;
    const shoulder=1.447+.021*cos(a*3)+.059*fullness;
    const loft=1.56+.055*sin(2*a)+.039*sin(4*a);
    const top=max(1.41,lerp(loft,shoulder,r)+curl*(.138-.125*sin(a)+belly)
      +min(0,(t-.035)*4.4));
    const y=t<.655?top:lerp(shoulder,end,h)+flutter*(.032*sin(8*a+12*h)-.018*fall);
    return v(x,y,z);
  }

  const columns=N*(steps.length-1), stride=columns+1;
  const pos=[], uv=[], indices=[], fabrics=[];
  for(let j=0;j<profile.length;j++) {
    for(let c=0;c<=columns;c++) {
      const k=c%(steps.length-1), i=(c-k)/(steps.length-1);
      const u=i+steps[k];
      pos.push(...silk(u,profile[j]).toArray());
      uv.push(u/N,1-profile[j]);
      if(c===columns || j===profile.length-1) continue;
      const a=j*stride+c, b=a+stride;
      indices.push(a,b,a+1,a+1,b,b+1);
      const gore=[blaze,apricot,blaze,red,blaze,blaze,red,apricot][i%8];
      const stitch=k===0 || k===steps.length-2;
      const t=profile[j];
      fabrics.push(t<.035 ? liner : t<.08 || t>=.981 ? seam :
        t>=.917 && t<.962 ? trim : stitch ? red : gore);
    }
  }
  const grid=new T.BufferGeometry();
  grid.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  grid.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  grid.setIndex(indices);
  grid.computeVertexNormals();
  const norm=grid.attributes.normal;
  for(let j=0;j<profile.length;j++) {
    const start=j*stride;
    const avg=v().fromBufferAttribute(norm,start).add(v().fromBufferAttribute(norm,start+columns)).normalize();
    for(const k of [start,start+columns]) norm.setXYZ(k,avg.x,avg.y,avg.z);
  }
  for (const m of new Set(fabrics)) {
    const piece=new T.BufferGeometry();
    piece.setAttribute('position',grid.attributes.position);
    piece.setAttribute('normal',norm);
    piece.setAttribute('uv',grid.attributes.uv);
    piece.setIndex(indices.filter((_,i)=>fabrics[Math.floor(i/6)]===m));
    add(piece,m);
  }
  section('Suspension lines');
  const up=v(0,1,0);
  for(let i=0;i<N;i++) {
    const a=(i+.5)*2*PI/N;
    const side=Math.round(a/(PI/2));
    const yaw=side*PI/2, short=side%2;
    const across=a>yaw?1:-1;
    const normal=v(sin(yaw),0,cos(yaw));
    const axis=v(cos(yaw),0,-sin(yaw));
    const bind=v((short?.355:.504)*across,.358,short?1.017:.777).applyAxisAngle(up,yaw);
    const p=silk(i,1);
    const slack=.052+.019*cos(i*6.7);
    const bend = (f,w) => p.clone().lerp(bind,f).addScaledVector(normal,slack*w)
      .addScaledVector(axis,.041*sin(i*4)*w).addScaledVector(up,-.063*w);
    const mid=bend(.44,1), lower=bend(.8,.48);
    rope([p,mid,lower,bind],thread,.009,9);
    const head=p.clone().lerp(mid,.106);
    rope([p,head],webDark,.016,2);
  }
  section();
  const center=new T.Box3().setFromObject(root,true).getCenter(v());
  for (const group of root.children) group.position.set(-center.x,0,-center.z);
  return root;
}
