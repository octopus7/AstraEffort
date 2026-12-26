import * as THREE from 'three';

// The Vesper Watcher. A rain-spout carved from blue abbey stone.
export const view = [0.418, 0.255, 1];

const TAU = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
const vec = (a) => new THREE.Vector3(...a);
const mix = (a,b,t) => a+(b-a)*t;
const lerp = (a,b,t) => a.map((x,i) => mix(x,b[i],t));
const clamp = (x) => Math.max(0,Math.min(x,1));
const pow = (v,p) => Math.sign(v)*Math.abs(v)**p;

// Interpolate the spine and its chisel widths together.
function spline(rows,t) {
  const f = clamp(t)*(rows.length-1), i = Math.min(rows.length-2,Math.floor(f));
  const u=f-i, h=u*u, p=rows[Math.max(0,i-1)], a=rows[i], b=rows[i+1], q=rows[Math.min(i+2,rows.length-1)];
  return a.map((v,j) => v+(b[j]-v)*h*(3-2*u)+0.5*u*(1-u)*((1-u)*(b[j]-p[j])+u*(a[j]-q[j])));
}

// A single wash, laid across all parts of the carving in object space.
// Layers of dry stippled brushwork collect below the little mineral seams.
function limestoneWash() {
  if(typeof document==='undefined')return null;
  const tile=document.createElement('canvas');
  tile.width=tile.height=768;
  const c=tile.getContext('2d');
  let seed=59;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  c.fillStyle='#e9edee';
  c.fillRect(0,0,768,768);
  for(let i=0;i<4000;i++){
    const x=rand()*768,y=rand()*768,w=1+rand()**4*22,k=rand();
    c.fillStyle=k>.54?'rgba(255,255,247,.48)':k>.2?'rgba(96,106,123,.092)':'rgba(143,132,107,.077)';
    c.beginPath();
    c.moveTo(x-w,y+.78*w);
    c.lineTo(x-w*rand(),y-.04*w);
    c.lineTo(x+w*.88,y-w*.37);
    c.lineTo(x+.6*w,y+.14*w);
    c.lineTo(x+.16*w,y+w*.16);
    c.fill();
  }
  for(let j=0;j<155;j++){
    let x=rand()*768,y=rand()*768;
    const q=j%2?1:-1;
    for(let i=0;i<5;i++){
      const dx=2+rand()*8,dy=(rand()-.44)*13+q*4;
      c.strokeStyle='rgba(138,144,154,.19)';
      c.lineWidth=.6+rand();
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+dx,y+dy); c.stroke();
      x+=dx;y+=dy;
    }
  }
  const tex=new THREE.CanvasTexture(tile);
  tex.name='Dry brush on weathered limestone';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Vesper Watcher';
  const batches = [];
  function stone(name,base,rough=.83,metal=0,glow=0) {
    const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:rough,metalness:metal,
      emissive:glow,emissiveIntensity:1.15});
    const b = {mat,base:new THREE.Color(base),pos:[],idx:[],col:[],uv:[]};
    batches.push(b);
    return b;
  }
  const rock = stone('Blue abbey limestone',0x708799);
  const rim = stone('Silvered dressed edges',0x91a6ae);
  const dark = stone('Rain darkened carving',0x485f74);
  const black = stone('Deep cut recesses',0x233647);
  const hollow = stone('Hollow throat and nostrils',0x110f1f);
  const fang = stone('Honed alabaster teeth and claws',0xd4bf9a,.58);
  const horn = stone('Fluted slate horns',0x41506a,.74);
  const web = stone('Verdigris in the wing folds',0x27696d,.8);
  const band = stone('Weathered bronze leaf',0xc58c3f,.49,.58);
  const gild = stone('Burnished gold ridges',0xffca6b,.42,.56);
  const eye = stone('Ember amber',0xff880c,.27,.05,0xff5504);
  const fire = stone('Honey fire',0xffeb79,.22,.04,0xffb916);
  const ashlar = stone('Old masonry',0x535f74);
  const mineral=limestoneWash();
  if(mineral)for(const surface of [ashlar,rock,rim,dark,horn,web]){
    surface.mat.map=mineral;
    surface.mat.color.multiplyScalar(1.13);
  }
  const green = new THREE.Color(0x788c64);
  let pose = new THREE.Matrix4();
  let region='trunk';
  function glaze(x,y,z,local,m) {
    const ox=Math.abs(x);
    const pocket=(p,q,r,a,b,c)=>clamp(1-((ox-p)/a)**2-((y-q)/b)**2-((z-r)/c)**2);
    let light=1;
    if(region==='head') {
      const [u,h,w]=local;
      light=.57+.48*clamp((h+.41)*1.59)+.08*clamp((w+.16)*3);
      if(w<.25)light*=1-.45*clamp((.25-w)*3)*clamp((.348-h)*3);
      if(m===fang)light=1;
      if(Math.abs(u)>.33&&h<.15)light*=.81;
      if(m===horn)light*=.58+.65*clamp((h-.234)*2);
    }
    if(region==='trunk') {
      light=(.5+.51*clamp(y*2.7))*(.83+.17*clamp(z*4+.55));
      light*=1-.73*pocket(0,.918,.332,.585,.51,.56);
      light*=1-.55*pocket(.635,.41,.045,.34,.474,.288);
      light*=1-.53*pocket(0,.289,.101,.425,.399,.316);
      light*=1-.64*pocket(.482,.105,.265,.415,.271,.397);
      if(m===fang)light=.94;
    }
    if(region==='wing') {
      light=(.52+.56*clamp((y-.175)*.64))*(.79+.26*clamp((ox-.44)*2.45));
      light*=1-.47*pocket(.344,.679,-.417,.51,.687,.32);
    }
    if(region==='stone') {
      light=.55+.45*clamp((y+.93)*1.29);
      if(y>-.014)light*=1-.54*pocket(.44,.054,.535,.407,.24,.359);
    }
    return light;
  }

  // Each sculpted patch contributes to a single indexed batch per surface.
  function grid(m,N,M,fn,wrap=true,flip=false) {
    const stride=N+(wrap?0:1), start=m.pos.length/3;
    for(let j=0;j<=M;j++) {
      for(let i=0;i<stride;i++) {
        const a=fn(i/N,j/M,i,j), p=vec(a.slice(0,3)).applyMatrix4(pose);
        const {x,y,z}=p;
        const c=m.base;
        let l=a[3]??1, warm=0, stain=0;
        if(m!==eye&&m!==fire&&m!==hollow) {
          const brush=sin(13*x+8*y+6*z)*cos(14*z-7*y)+.46*sin(32*y-13*x)*cos(24*x+22*z);
          const wash=sin(4*x-5*z+3*y)*cos(6*z+5*y);
          l*=glaze(x,y,z,a,m)*(1+.139*brush+.12*wash+.042*cos(81*x+48*y+31*z));
          warm=.12*wash+.056*brush;
          if(m===ashlar||m===rock||m===dark||m===rim) {
            stain=clamp((brush+wash-.88)*.82)*(y<0?.75:.45);
          }
        }
        m.pos.push(x,y,z);
        m.col.push(l*mix(c.r*(1+warm),green.r,stain),l*mix(c.g,green.g,stain),l*mix(c.b*(1-warm),green.b,stain));
        if(m.mat.map)m.uv.push(.479*x-.09*y-.171*z+.48,.146*x+.409*y+.22*z+.286);
        else m.uv.push(i/N,j/M);
        if(j===M||i>=N)continue;
        const b=start+stride*j+i, d=start+stride*j+(i+1)%stride;
        if(flip)m.idx.push(b,b+stride,d,d,b+stride,d+stride);
        else m.idx.push(b,d,b+stride,d,d+stride,b+stride);
      }
    }
  }
  function oval(m,c,r,rot=[0,0,0],n=16,k=10,shape=1) {
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
    grid(m,n,k,(u,v) => {
      const a=u*TAU, b=(v-.5)*(Math.PI-.00001), f=cos(b);
      const p=new THREE.Vector3(r[0]*pow(sin(a)*f,shape),r[1]*pow(sin(b),shape),r[2]*pow(cos(a)*f,shape)).applyQuaternion(q);
      return [p.x+c[0],p.y+c[1],p.z+c[2],.43+.77*v+.09*cos(a)];
    });
  }
  // Lathe asymmetric horizontal sections, from bottom to top.
  function loft(m,rows,n=20,shape=.88) {
    grid(m,n,rows.length-1,(u,v,i,j) => {
      const [y,rx,rz,z,x=0,t=1]=rows[j];
      return [x+rx*pow(sin(u*TAU),shape),y,z+rz*pow(cos(u*TAU),shape),t];
    });
  }
  function rod(m,rows,n=10,steps=2,hint=[0,0,1],flute=0) {
    rows=rows.map(([x,y,z,w,d=w,t=1]) => [x,y,z,w,d,t]);
    const count=(rows.length-1)*steps;
    let X,Z,P;
    const start=m.pos.length/3;
    grid(m,n,count,(u,v,i) => {
      if(i===0) {
        P=spline(rows,v);
        const t=vec(spline(rows,v+.0001)).sub(vec(spline(rows,v-.0001))).normalize();
        if(!X) {
          X=new THREE.Vector3().crossVectors(t,vec(hint));
          if(X.lengthSq()<.00001)X.crossVectors(t,new THREE.Vector3(1,0,0));
        }
        Z=new THREE.Vector3().crossVectors(X,t).normalize();
        X=new THREE.Vector3().crossVectors(t,Z).normalize();
      }
      const a=TAU*u, ridge=1+flute*cos(4*a);
      const x=sin(a)*Math.max(.00001,P[3])*ridge, z=cos(a)*Math.max(.00001,P[4])*ridge;
      return [P[0]+X.x*x+Z.x*z,P[1]+X.y*x+Z.y*z,P[2]+X.z*x+Z.z*z,
        P[5]*(m===fang?.48+.84*v:1)*(.89+.11*cos(a)+.36*(X.y*sin(a)+Z.y*cos(a))+.95*flute*cos(4*a))];
    });
    for(let i=1;i<n-1;i++) {
      const b=start+n*count;
      m.idx.push(start,start+i+1,start+i,b,b+i,b+i+1);
    }
  }
  // Faceted low relief for the tracery, sockets and ears. Points follow
  // the silhouette. Intermediate courses may be recessed into the face.
  function emboss(m,outline,peak,normal,profile=[[1,0,.58],[.84,.008,1.12],[.001,0,1]]) {
    const axis=vec(normal).normalize(), origin=vec(peak), winding=new THREE.Vector3();
    outline.forEach((p,i) => winding.add(vec(p).sub(origin).cross(vec(outline[(i+1)%outline.length]).sub(origin))));
    grid(m,outline.length,profile.length-1,(u,v,i,j) => {
      const [f,depth,t]=profile[j];
      const p=origin.clone().lerp(vec(outline[i]),f).addScaledVector(axis,depth);
      return [p.x,p.y,p.z,t];
    },true,winding.dot(axis)<0);
  }
  const mirror=(s,rows)=>rows.map(([x,...rest])=>[s*x,...rest]);
  const sides=[-1,1];

  // A tucked lion's chest and two powerful bent haunches.
  loft(rock,[
    [.064,.01,.021,-.2,0,.44],[.11,.248,.252,-.211,0,.54],[.21,.368,.36,-.186,0,.68],
    [.411,.415,.401,-.12,0,.8],[.54,.4,.407,-.049,0,.9],[.693,.486,.425,-.012],
    [.864,.522,.422,.028],[1.013,.454,.37,.081],[1.143,.338,.306,.112],
    [1.27,.249,.234,.13],[1.321,.02,.035,.16]],28);
  for(const s of sides) {
    const limb=(m,a,...args)=>rod(m,mirror(s,a),...args);
    oval(rock,[s*.584,.442,-.131],[.358,.419,.371],[.32,s*.13,-s*.31],22,14,.92);
    oval(dark,[s*.636,.247,-.181],[.255,.184,.373],[.19,0,-s*.1],18,10);
    limb(rock,[[.458,.269,-.332,.043],[.676,.184,-.21,.165],[.734,.135,.052,.118],[.719,.121,.223,.141],[.69,.077,.28,.025]],12,3,[0,1,0]);
    limb(rim,[[.56,.8,-.223,.001],[.741,.762,-.075,.041],[.856,.647,.036,.051],[.883,.513,.117,.021],[.825,.44,.189,.001]],9);
    // Staggered hind toes on the outer arris.
    for(let k=0;k<3;k++){
      const x=.665+.087*k,z=.45-.079*k;
      limb(rock,[[x-.06,.096,z-.227,.029],[x-.034,.132,z-.12,.077],[x,.101,z-.035,.064],[x+.023,.064,z,.034]],10,2,[0,1,0]);
      limb(fang,[[x+.008,.086,z-.032,.041],[x+.031,.067,z+.018,.042],[x+.052,.036,z+.069,.019],[x+.061,.016,z+.084,.001]],8,2,[0,1,0]);
    }
    oval(rock,[s*.218,.752,.272],[.281,.23,.164],[.1,-s*.25,s*.28],18,10);
    limb(rock,[[.319,1.047,.005,.031],[.501,.93,.039,.228],[.545,.787,.082,.213],[.571,.644,.115,.19],[.607,.548,.134,.149],[.626,.488,.144,.012]],16,3);
    // A chamfered bony spur at the elbow.
    limb(dark,[[.56,.577,.113,.091],[.705,.581,.072,.108],[.797,.654,.024,.066],[.847,.73,-.015,.002]],10,2);
    const arm=[[.57,.699,.097,.018],[.611,.582,.165,.171],[.602,.49,.271,.186],[.562,.389,.387,.172],[.509,.255,.524,.119],[.477,.143,.598,.108],[.456,.091,.611,.03]];
    limb(rock,arm,16,3,[0,1,1],.036);
    limb(rim,[[.635,.708,.201,.002],[.647,.649,.319,.049,.029],[.602,.614,.41,.081,.042],[.564,.504,.508,.055,.03],[.541,.399,.58,.001]],10,3,[0,1,1],.059);
    for(const [a,b,m] of [[.598,.732,dark],[.619,.706,band]]){
      const cuff=[a,(a*4+b)/5,(a+b)/2,(a+4*b)/5,b].map((t,i)=>{
        const [x,y,z,r]=spline(arm,t),w=r*(m===band?1.168:1.107);
        return [x,y,z,i===0||i===4?w*.90:w,undefined,[.49,1.1,.95,1.31,.58][i]];
      });
      limb(m,cuff,16,1,[0,1,1]);
    }
    limb(rock,[[.424,.79,.128,.036],[.59,.881,.151,.138],[.689,.944,.132,.086],[.785,1.065,.079,.001]],11,3,[0,0,1],.077);
    // Four fingers bend over the lip of the projecting cornice.
    oval(rock,[s*.452,.123,.628],[.202,.114,.139],[.29,0,0],18,10,.84);
    for(let i=0;i<4;i++) {
      const x=.277+.12*i,z=.768-.022*Math.abs(i-1.4),a=.12+.017*sin(.22+i);
      const o=(i-1.5)*.016;
      limb(rock,[[x-o*3,.079,.55,.031],[x-o*2,.141,.637,.077,.067],[x-o,a,.706,.07,.076],[x,a-.025,z,.066,.062],[x+o*.13,.042,z+.032,.051,.059],[x,.018,z+.035,.031]],11,2,[0,1,1]);
      limb(dark,[[x,.08,z+.023,.047],[x,.052,z+.039,.063,.065],[x,.033,z+.052,.06,.057],[x,.021,z+.055,.051]],12,1);
      limb(fang,[[x,.052,z+.028,.041],[x,.028,z+.057,.055,.048],[x+o*.25,-.034,z+.073,.044,.038],[x+o*.36,-.099,z+.062,.021,.018],[x+o*.22,-.128-.024*sin(i),z+.035,.001]],12,2,[0,0,1],.043);
    }
  }
  // Cut ribs on the breastbone, leading down from the beard.
  for(let i=0;i<3;i++){
    const y=.369+i*.135,z=.293+i*.063;
    for(const s of sides)rod(i===2?rim:rock,mirror(s,[[.0,y-.09,z-.029,.003],[.107,y-.018,z,.058,.036],[.226,y+.038,z-.028,.063,.039],[.335,y+.15,z-.103,.002]]),10);
  }

  // The long-eared mask looks a little to the side of the rain-spout.
  region='head';
  pose.makeRotationFromEuler(new THREE.Euler(-.066,.21,-.044)).setPosition(0,1.247,.477);
  loft(rock,[
    [-.358,.038,.05,.04,0,.48],[-.3,.23,.243,.04,0,.6],[-.189,.345,.279,.023],
    [-.097,.401,.292,.003],[-.009,.411,.293,.01],[.093,.394,.304,.004],
    [.2,.362,.291,-.008],[.284,.301,.24,-.032],[.347,.181,.184,-.05],
    [.377,.058,.105,-.049],[.378,.001,.001,-.041]],30,.9);
  for(const s of sides) {
    const sym=rows=>mirror(s,rows);
    const detail=(m,r,...args)=>rod(m,sym(r),...args);
    // The inner auricle has a sunken cup and a raised rolled outer edge.
    const ear=sym([[.285,.122,.017],[.353,.194,-.011],[.538,.256,-.096],[.813,.382,-.176],
      [.725,.201,-.127],[.672,.057,-.11],[.598,-.02,-.067],[.472,-.054,.006],[.348,-.034,.084]]);
    emboss(dark,ear,[s*.536,.113,-.15],[s*.38,.08,1],[[1,0,.64],[.91,.048,.81],[.72,.027,.6],[.48,.008,.42],[.001,.01,.38]]);
    emboss(rock,ear,[s*.506,.115,-.214],[-s*.38,.01,-1],[[1,0,.74],[.85,.019,1],[.5,.016,1.03],[.001,0,.97]]);
    detail(rock,[[.327,.117,.051,.063],[.424,.183,.016,.052],[.582,.265,-.049,.035],[.698,.328,-.126,.022],[.813,.382,-.176,.001]],11);
    detail(rim,[[.314,-.012,.047,.022],[.456,-.028,.027,.059],[.591,.003,-.039,.052],[.679,.112,-.086,.029],[.721,.216,-.122,.014],[.813,.382,-.176,.001]],10);
    detail(rock,[[.41,.015,.02,.026],[.526,.077,-.038,.025],[.568,.158,-.061,.011],[.67,.27,-.103,.001]],9);
    // Sweeping blades of the jowl.
    for(let k=0;k<3;k++) {
      const h=.052-.112*k;
      detail(k===0?dark:rock,[[.286,h+.038,.097,.047],[.364,h,.068,.102,.128],[.464-.022*k,h-.024,.016,.081,.073],
        [.536-.025*k,h+.019-.06*k,-.047,.046],[.603-.03*k,h+.075-.077*k,-.105,.002]],10,2,[0,0,1],.081);
    }
    // The horns spiral toward the back and curl inwards at the tips.
    const contour=[[.218,.211,-.076,.131,.136],[.324,.302,-.078,.154,.151],[.434,.398,-.093,.12,.122],
      [.489,.51,-.097,.086,.092],[.487,.616,-.065,.057,.068],[.452,.707,-.012,.031,.032],[.391,.786,.054,.001,.001]];
    detail(horn,contour,16,4,[0,0,1],.06);
    for(const [i,t] of [.19,.25,.39,.54,.665,.784].entries()) {
      const gold=i<2, w=gold?.029:.015;
      const rows=[[-1,.98,.59],[-.48,1.078,.89],[.52,1.08,1.35],[1,.98,.73]].map(([a,e,v])=>{
        const [x,y,z,r,d]=spline(contour,t+w*a);
        return [x,y,z,r*e,d*e,v];
      });
      detail(gold?band:dark,rows,16,1,[0,0,1],gold?.006:.06);
    }
    detail(rock,[[.176,.167,.027,.077],[.288,.264,.02,.093],[.38,.314,.001,.059],[.437,.344,-.058,.001]],11);
    // Carved eye surrounds. The far point of each almond disappears
    // under the descending brow and turns into the temple.
    const lid=sym([[.033,.007,.319],[.077,.045,.333],[.195,.107,.314],[.316,.153,.258],
      [.361,.151,.216],[.331,.057,.241],[.278,-.017,.273],[.197,-.058,.322],[.124,-.058,.333],[.066,-.034,.341]]);
    const crest=[s*.183,.032,.36];
    const shrink=(fraction,offset)=>lid.map(p=>{const a=lerp(crest,p,fraction);a[2]+=offset;return a;});
    emboss(black,lid,crest,[s*.38,0,1],[[1,0,.79],[.93,.016,1],[.77,.009,.54],[.001,0,.35]]);
    emboss(hollow,shrink(.93,.015),[s*.191,.032,.381],[s*.38,0,1]);
    emboss(eye,shrink(.785,.033),[s*.183,.032,.396],[s*.38,0,1],[[1,0,.72],[.84,.006,1.03],[.001,0,1]]);
    emboss(fire,shrink(.583,.046),[s*.183,.032,.409],[s*.38,0,1]);
    detail(hollow,[[.191,.084,.381,.001],[.188,.042,.408,.016,.01],[.183,.021,.416,.016,.01],[.178,-.009,.379,.001]],8,2);
    detail(rim,[[.066,-.026,.316,.012],[.14,-.063,.336,.028,.03],[.207,-.06,.322,.025],[.292,-.015,.272,.032,.035],[.353,.067,.21,.03],[.388,.126,.142,.002]],10);
    detail(rock,[[.24,-.105,.222,.054],[.305,-.084,.248,.074,.071],[.38,-.026,.178,.064,.083],[.456,.038,.13,.031],[.509,.046,.053,.001]],11);
    detail(rock,[[.007,.102,.278,.006],[.055,.078,.327,.064,.061],[.13,.111,.342,.079,.073],[.262,.185,.273,.079,.096],
      [.365,.213,.188,.062,.064],[.455,.248,.075,.029],[.491,.286,.006,.001]],14,3,[0,0,1],.032);
    detail(rim,[[.045,.077,.381,.001],[.12,.117,.412,.018,.013],[.25,.197,.366,.024,.012],[.343,.216,.257,.018,.012],[.45,.25,.109,.002]],8,3);
    detail(dark,[[.016,.064,.329,.012],[.083,.185,.296,.022],[.196,.248,.208,.014],[.255,.285,.136,.001]],9);
    detail(rock,[[.035,.109,.338,.005],[.091,.202,.298,.037],[.179,.26,.225,.038],[.257,.33,.085,.001]],9);
  }

  // The throat follows the curve of the muzzle from one cheek to the other.
  const lip = (q,t) => {
    const u=Math.abs(q), top=-.172+.034*sin(1.81*Math.PI*u)+.048*u**5, bottom=-.326+.052*u*u+.124*u**4;
    return [.313*q,mix(bottom,top,t),.461-.205*u*u-.011*(1-t)-.022*sin(t*Math.PI)];
  };
  grid(hollow,34,6,(u,v)=>[...lip(2*u-1,v),.4+.48*v],false);
  loft(dark,[
    [-.458,.003,.023,.177,0,.48],[-.411,.14,.171,.196,0,.63],
    [-.38,.201,.207,.214],[-.326,.255,.224,.207],[-.265,.282,.18,.191,0,.69],
    [-.192,.274,.138,.136,0,.49],[-.16,.011,.011,.13]],22,.95);
  const gum=(top,thickness,dy,dz)=>Array.from({length:15},(_,i)=>{
    const q=(i-7)/7,[x,y,z]=lip(q,top);
    return [x,y+dy,z+dz,thickness*(1-.5*q*q),thickness];
  });
  rod(rock,gum(0,.044,-.024,-.012),11,2,[0,1,0]);
  rod(dark,gum(1,.027,.015,-.003),10,2,[0,1,0]);
  rod(rock,[[0,-.343,.36,.064,.073],[0,-.39,.393,.116,.074],[0,-.46,.388,.094,.059],[0,-.539,.328,.046,.034],[0,-.591,.286,.002]],11,2,[0,0,1],.076);
  for(const s of sides) {
    const detail=(m,r,...args)=>rod(m,mirror(s,r),...args);
    detail(rock,[[.242,-.215,.25,.064],[.248,-.324,.242,.085,.097],[.21,-.388,.277,.067],[.122,-.492,.246,.003]],10);
    detail(rim,[[.011,-.101,.401,.034],[.078,-.089,.414,.077,.091],[.151,-.068,.383,.079,.097],
      [.214,-.087,.342,.074,.086],[.283,-.116,.271,.046,.058],[.326,-.089,.181,.002]],14,2);
    detail(rock,[[.188,-.066,.361,.033],[.216,-.035,.321,.045],[.267,-.024,.257,.024],[.322,-.007,.226,.001]],9);
    // The canine on one side has been blunted by weathering.
    detail(fang,[[.141,-.099,.435,.027],[.15,-.142,.443,.047,.041],[.151,-.219,.468,.036,.034],
      [.143,-.276,.478,.019],[.129,s>0?-.322:-.301,.473,s>0?.001:.011]],11,2);
    detail(fang,[[.213,-.305,.341,.02],[.22,-.262,.359,.038,.036],[.224,-.211,.386,.027],[.216,-.155,.404,.001]],10);
    for(const [x,size,up] of [[.03,.068,0],[.085,.059,0],[.256,.06,0],[.031,.05,1],[.087,.041,1],[.156,.049,1]]) {
      const [,y,z]=lip(x/.313,1-up),d=up?1:-1;
      detail(fang,[[x,y-.019*d,z-.014,.021],[x,y,z+.002,.027,.023],[x,y+d*.53*size,z+.004,.02],[x*.99,y+d*size,z-.004,.001]],8,2);
    }
  }
  // Bridge, flattened bat nose and inset comma-shaped nostrils.
  loft(rock,[[-.091,.052,.047,.39],[-.032,.094,.085,.364],[.078,.052,.064,.333],[.176,.048,.034,.279],[.29,.006,.016,.223]],14,.76);
  loft(dark,[[-.142,.024,.039,.453,0,.63],[-.103,.096,.06,.462],[-.085,.129,.064,.466],[-.031,.125,.078,.436],
    [-.013,.077,.046,.435],[.004,.035,.019,.418]],16,.83);
  for(const s of sides) {
    oval(hollow,[s*.07,-.075,.518],[.042,.022,.012],[.17,s*.18,s*.51],12,7);
    rod(rock,mirror(s,[[.036,-.066,.518,.001],[.066,-.044,.526,.009],[.105,-.044,.511,.013],[.116,-.081,.499,.002]]),8);
  }
  // A single small gilt lozenge over the brow.
  const gem=[[0,.131,.341],[.069,.245,.278],[0,.363,.138],[-.069,.245,.278]];
  emboss(dark,gem,[0,.249,.304],[0,.55,1]);
  emboss(band,gem.map(p=>lerp([0,.26,.331],p,.71)),[0,.243,.339],[0,.55,1]);
  pose.identity();

  // Folded lancet wings. Each sheet sags between two carved fingers.
  region='wing';
  const wrist=[1.014,1.774,-.376];
  const spars=[
    [wrist,[.761,1.617,-.426],[.567,1.359,-.403],[.402,1.063,-.35],[.272,.766,-.248]],
    [wrist,[.846,1.502,-.519],[.659,1.16,-.614],[.545,.798,-.634],[.46,.362,-.61]],
    [wrist,[.997,1.513,-.559],[.899,1.152,-.705],[.842,.698,-.744],[.778,.272,-.674]],
    [wrist,[1.141,1.528,-.466],[1.177,1.19,-.553],[1.143,.731,-.582],[1.081,.302,-.556]],
    [wrist,[1.261,1.562,-.317],[1.345,1.283,-.274],[1.36,.941,-.241],[1.318,.537,-.195]]
  ];
  for(const s of sides) {
    const detail=(m,r,...args)=>rod(m,mirror(s,r),...args);
    for(let j=0;j<4;j++) {
      const membrane=(u,v,side=0)=>{
        const p=lerp(spline(spars[j],v),spline(spars[j+1],v),u);
        const fold=sin(u*Math.PI), scallop=fold*(v**4);
        p[0]+=fold*.022*v;
        p[1]+=.238*scallop+.022*fold*v;
        p[2]-=fold*(.075+.031*sin(Math.PI*v))*Math.sqrt(v)-.024*side;
        return [s*p[0],p[1],p[2],(.47+.55*fold+.18*scallop)*(.76+.32*v+.19*sin(Math.PI*v))];
      };
      for(const f of [1,-1])grid(web,10,17,(u,v)=>membrane(u,v,f),false,f===s);
      grid(dark,10,2,(u,v)=>membrane(u,1,1-2*v),false,s<0);
      const edge=Array.from({length:13},(_,i)=>[...membrane(i/12,1).slice(0,3),.026,.032]);
      rod(dark,edge,8,1);
      for(const f of [1,-1]){
        const ridge=Array.from({length:12},(_,i)=>{
          const u=(.3+.46*i/11),v=.34+.594*i/11;
          return [...membrane(u,v,f).slice(0,3),.012*sin(i/11*Math.PI)+.0002];
        });
        rod(web,ridge,7,1);
      }
    }
    for(let j=0;j<spars.length;j++) {
      const r=j===0?[.098,.101,.104,.123,.14]:j===4?[.104,.09,.066,.048,.009]:[.068,.062,.048,.036,.008];
      detail(j===0||j===4?rock:dark,spars[j].map((v,k)=>[...v,r[k],r[k]*1.12]),12,5,[0,0,1],.052);
      for(const f of [1,-1]){
        detail(j===0||j===4?rim:rock,spars[j].map(([x,y,z],k)=>[x,y,z+f*r[k]*1.058,r[k]*.325,r[k]*.207]),8,5);
      }
    }
    // Upturned thumb, small bronze anklets at the joint.
    detail(rock,[[.768,1.589,-.41,.067],[.923,1.727,-.383,.122],[1.049,1.759,-.373,.139],[1.171,1.689,-.32,.083],[1.252,1.542,-.286,.018]],14,3);
    detail(horn,[[1.084,1.68,-.375,.083],[1.052,1.799,-.366,.118],[1.025,1.919,-.323,.075],[1.018,2.017,-.269,.045],[1.046,2.105,-.199,.001]],12,3,[0,0,1],.06);
    detail(band,[[1.041,1.845,-.347,.098],[1.038,1.864,-.343,.12],[1.032,1.893,-.333,.106],[1.03,1.902,-.331,.085]],16,1);
    for(const f of [1,-1]) {
      const depth=-.363+f*.134;
      const peak=[s*1.046,1.763,depth+f*.032];
      const shape=mirror(s,[[1.045,1.856,depth-f*.029],[1.16,1.766,depth-f*.024],[1.046,1.612,depth-f*.03],[.94,1.77,depth-f*.021]]);
      emboss(rim,shape,peak,[0,0,f]);
      emboss(band,shape.map(p=>lerp(peak,p,.56)),[peak[0],peak[1],peak[2]+f*.015],[0,0,f]);
    }
    // Wing roots grow out of the shoulder blades.
    detail(dark,[[.222,.649,-.193,.065],[.304,.811,-.284,.149],[.449,1.102,-.34,.117],[.554,1.376,-.408,.063],[.683,1.527,-.406,.001]],13,3);
    detail(rock,[[.091,.474,-.448,.002],[.226,.662,-.407,.068],[.341,.864,-.41,.07],[.463,1.122,-.446,.014]],10);
  }
  for(let j=0;j<6;j++) {
    const y=.365+.155*j,z=-.539+.045*j;
    const verts=[[0,y-.125,z+.03],[.128,y-.02,z+.062],[.164,y+.094,z+.063],[0,y+.13,z+.064],[-.164,y+.094,z+.063],[-.128,y-.02,z+.062]];
    emboss(rock,verts,[0,y,z-.055],[0,0,-1],[[1,0,.46],[.83,.046,.83],[.68,.039,1.02],[.001,.03,.84]]);
    rod(horn,[[0,y-.058,z+.105,.024],[0,y,z-.012,.088],[0,y+.077,z-.065,.055],[0,y+.186,z-.128,.001]],12,2,[1,0,0],.078);
  }
  // A sinuous counterweight sweeps around the creature's right haunch.
  const tail=[[0,.373,-.331,.109],[.114,.283,-.522,.139],[.435,.173,-.681,.122],[.819,.137,-.664,.116],
    [1.062,.142,-.433,.1],[1.206,.151,-.131,.092],[1.284,.219,.141,.081],[1.311,.364,.292,.075],
    [1.235,.552,.389,.066],[1.158,.638,.398,.049]];
  rod(rock,tail,14,4,[0,1,0],.02);
  rod(dark,[[0,.383,-.506,.001],[.126,.355,-.636,.033],[.424,.251,-.771,.028],[.823,.181,-.765,.023],[1.142,.177,-.476,.019],[1.285,.151,-.131,.012],[1.347,.234,.141,.001]],8,4);
  rod(band,[[1.275,.465,.364,.067],[1.26,.495,.373,.087],[1.225,.564,.392,.084],[1.215,.571,.394,.051]],14,1);
  const spear=[[1.2,.503,.39],[1.212,.605,.396],[1.308,.686,.365],[1.172,.735,.355],[1.05,.86,.317],[1.062,.667,.405],[1.003,.548,.418],[1.14,.595,.409]];
  for(const f of [-1,1])emboss(horn,spear,[1.15,.662,.389+f*.096],[0,0,f],[[1,0,.92],[.89,.019,1.33],[.001,0,.99]]);
  rod(rim,[[1.224,.556,.442,.001],[1.15,.662,.481,.021],[1.052,.849,.329,.001]],8);

  // Chipped drip moulding, cut from an octagonal block. Damage is cut
  // into the courses themselves, so that the profile breaks in silhouette.
  region='stone';
  const block=[[-.701,.74],[.701,.74],[.933,.52],[.933,-.504],[.728,-.717],[-.728,-.717],[-.933,-.504],[-.933,.52]];
  function mould(m,rows,sub=4,bite=false) {
    const perimeter=[];
    block.forEach((p,j)=>{
      const n=sub*(j%2?1:3);
      for(let i=0;i<n;i++)perimeter.push(lerp(p,block[(j+1)%8],i/n));
    });
    grid(m,perimeter.length,rows.length-1,(u,v,i,j)=>{
      const [x,z]=perimeter[i], [y,k,t,d=0]=rows[j];
      let b=0;
      if(bite) {
        for(const [a,h,w,size] of [[-.699,-.027,.74,.139],[.163,-.16,.74,.103],[.933,-.045,.305,.116],[.902,-.165,.553,.151],[-.933,-.06,-.2,.106],[.701,-.011,-.72,.086],[-.14,-.01,.74,.034]]) {
          b+=Math.max(0,size-Math.hypot(x-a,y-h,z-w))*(.94+.18*sin(i*5.7+j*.9));
        }
      }
      return [x*(k-b),y-b*(y>-.11?.53:-.39),z*(k-b)+d,t*(1-2.1*b)];
    });
  }
  mould(ashlar,[[-.19,.001,.41],[-.19,.94,.51],[-.178,.976,.71],[-.155,1,1.02],[-.144,1,1.19],
    [-.132,1,.97],[-.094,1,.96],[-.066,1,1],[-.04,1,.98],[-.022,1,1.13],
    [-.003,.981,1.38],[.004,.97,1.17],[.004,.86,1],[.004,.55,.8],[.004,.001,.63]],9,true);
  mould(black,[[-.272,.822,.68],[-.228,.906,1.02],[-.185,.929,1],[-.167,.918,.86]]);
  mould(band,[[-.239,.891,.62],[-.226,.922,.95],[-.203,.939,1.1],[-.198,.927,1.22],[-.193,.908,.58]]);
  mould(rock,[[-.334,.707,.48,-.04],[-.31,.75,.65,-.022],[-.275,.832,.93,-.008],[-.257,.874,1.1],[-.238,.879,.88],[-.229,.846,.5]]);
  mould(ashlar,[[-.885,.001,.54,-.23],[-.885,.227,.71,-.23],[-.827,.307,.87,-.226],[-.734,.374,.78,-.207],[-.572,.493,.9,-.157],[-.441,.605,.95,-.093],[-.339,.735,.85,-.049],[-.3,.759,.59,-.03]]);
  mould(dark,[[-.947,.001,.43,-.23],[-.945,.183,.71,-.23],[-.903,.285,.86,-.23],[-.881,.316,1.03,-.231],[-.848,.326,1.4,-.224],[-.821,.304,.5,-.222]]);
  for(const s of sides){
    // Ribbed stone corbels with leaf tips on the front and returns.
    for(const [k,z] of [[0,.47],[1,.198],[2,-.179],[3,-.486]]){
      const r=mirror(s,[[.25,-.851,-.215+z*.35,.025],[.343,-.707,-.193+z*.458,.058],
        [.435,-.541,-.118+z*.599,.078],[.575,-.406,-.058+z*.778,.096],[.666,-.337,-.035+z*.893,.106],[.688,-.281,z*.91,.054]]);
      rod(k===0?rock:dark,r,10,2,[0,0,1],.09);
      rod(rock,r.map(([x,y,v,f])=>[x+s*f*.898,y-.032,v,f*.28]),8);
    }
    rod(rock,mirror(s,[[.045,-.839,.049,.003],[.209,-.749,.145,.053],[.287,-.581,.293,.075],
      [.391,-.456,.419,.078],[.491,-.369,.481,.079],[.51,-.297,.504,.027]]),11,2,[0,0,1],.065);
    rod(rim,mirror(s,[[.171,-.734,.216,.002],[.265,-.565,.376,.021],[.367,-.456,.502,.026],[.461,-.374,.566,.02],[.504,-.298,.528,.001]]),8);
    rod(dark,mirror(s,[[.08,-.697,-.521,.002],[.247,-.574,-.523,.046],[.384,-.417,-.571,.054],[.43,-.317,-.601,.006]]),10);
  }
  // Suspended keystone with a quatrefoil carved into its face.
  const shield=[[0,-.202,.712],[.244,-.235,.668],[.266,-.342,.622],[.203,-.54,.536],[.115,-.676,.451],
    [0,-.798,.353],[-.115,-.676,.451],[-.203,-.54,.536],[-.266,-.342,.622],[-.244,-.235,.668]];
  const mid=[0,-.443,.645];
  emboss(ashlar,shield,[0,-.48,-.021],[0,0,-1],[[1,0,.79],[.972,.12,.84],[.85,.04,.57],[.001,0,.43]]);
  emboss(rock,shield,mid,[0,-.32,1],[[1,0,.69],[.931,.033,1.32],[.842,.042,1.01],[.805,.006,.55],[.001,0,.71]]);
  emboss(black,shield.map(p=>lerp(mid,p,.764)),[0,-.444,.677],[0,-.32,1]);
  const lobes=Array.from({length:48},(_,i)=>{
    const a=i/48*TAU,r=.097+.045*Math.sqrt(Math.abs(cos(2*a)));
    return [r*sin(a),-.42+r*cos(a),.677+.045*cos(a)];
  });
  emboss(band,lobes,[0,-.429,.687],[0,-.32,1],[[1,0,.69],[.94,.013,1.13],[.834,.016,1.22],[.788,.004,.54],[.01,.003,.59]]);
  emboss(web,lobes.map(p=>lerp([0,-.42,.687],p,.79)),[0,-.424,.698],[0,-.32,1]);
  emboss(gild,[[0,-.339,.726],[.044,-.426,.699],[0,-.521,.674],[-.044,-.426,.699]],[0,-.431,.74],[0,-.32,1]);
  for(const [x,k] of [[-.169,-1],[.662,1]]){
    const path=[[x,-.016,.73,.001],[x-k*.017,-.052,.741,.01],[x+k*.021,-.083,.741,.008],[x-k*.012,-.134,.741,.005],[x+k*.007,-.164,.732,.001]];
    rod(black,path,6,1);
    rod(black,[path[2],[x+k*.055,-.098,.741,.004],[x+k*.081,-.084,.741,.001]],6,1);
  }
  rod(black,[[.927,-.019,.145,.001],[.934,-.049,.122,.007],[.934,-.092,.134,.006],[.934,-.113,.069,.004],[.931,-.161,.02,.001]],6,1);
  rod(black,[[.934,-.113,.069,.004],[.934,-.103,.028,.003],[.934,-.111,-.031,.001]],6,1);
  // Quarried maker's mark on the return of the bracket.
  const back=[[0,-.319,-.586],[.145,-.462,-.543],[0,-.664,-.486],[-.145,-.462,-.543]];
  emboss(dark,back,[0,-.463,-.582],[0,-.25,-1]);
  emboss(rock,back.map(p=>lerp([0,-.46,-.584],p,.7)),[0,-.469,-.61],[0,-.25,-1]);
  emboss(band,back.map(p=>lerp([0,-.462,-.618],p,.32)),[0,-.468,-.63],[0,-.25,-1]);

  for(const m of batches) {
    if(!m.idx.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.mat);
    mesh.name=m.mat.name;
    root.add(mesh);
  }
  return root;
}
