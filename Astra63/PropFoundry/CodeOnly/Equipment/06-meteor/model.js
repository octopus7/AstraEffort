import * as THREE from 'three';

// Fallen star. The point and poll are forged around one piece of sky-iron.
export const view = [0.56, 0.058, 1];

export function createProp() {
  const hammer = new THREE.Group();
  hammer.name = 'Fallen Star | forge hammer';
  const {sin, cos, PI, abs, max, min} = Math;
  const TAU = PI * 2;
  let seed = 605913;
  const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const rand = (a,b) => a + (b-a) * random();
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const color = c => c.isColor ? c.clone() : new THREE.Color(c);
  const tone = (c,s) => color(c).multiplyScalar(s);
  const blend = (c,d,s) => color(c).lerp(color(d),s);
  const clamp = a => min(max(a,0),1);
  const material = (name,m,r,opts={}) => new THREE.MeshStandardMaterial({
    name, vertexColors:true, metalness:m, roughness:r, ...opts
  });
  const iron = material('Storm blue | tempered iron',.61,.37);
  const steel = material('Honed edges | bright steel',.67,.32);
  const gold = material('Fire gilt | hammered brass',.60,.34);
  const leather = material('Wound oxhide | plum saddle leather',0,.72);
  const silk = material('Comet pennant | vermilion silk',.03,.69,{side:THREE.DoubleSide});
  const thread = material('Goldwork | woven edging',.21,.53,{side:THREE.DoubleSide});
  const glow = material('Furnace | orange heat',.15,.4,{emissive:0xff3505,emissiveIntensity:.83});
  const flame = material('Living star | molten citrine',.1,.26,{emissive:0xff6408,emissiveIntensity:1.12});
  const hot = material('Star heart | white heat',.05,.24,{emissive:0xffd04a,emissiveIntensity:1.44});

  // The metal profiles use flat faces, with the polish carried by the bevels.
  const ink=0x211c30, coal=0x32293c, shadow=0x26304a, blue=0x445475,
    azure=0x637797, mid=0x8facca, light=0xc4d6de, shine=0xf2efe0,
    bark=0x5d2b29, copper=0xa54d25, amber=0xd28035, brass=0xe6a450,
    gild=0xffce72, ivory=0xffe4a2;
  const group = (parent,name,x=0,y=0,z=0) => {
    const g=new THREE.Group(); g.name=name; parent.add(g); g.position.set(x,y,z); return g;
  };
  function surface(parent,name,mat) {
    const p=[], c=[], uv=[];
    function vertex(a) {
      p.push(a[0].x,a[0].y,a[0].z);
      const col = a[1].isColor ? a[1] : new THREE.Color(a[1]);
      c.push(col.r,col.g,col.b);
      uv.push(a[2],a[3]);
    }
    function tri(a,b,d) {
      if (a[0].distanceToSquared(b[0])<1e-15 || a[0].distanceToSquared(d[0])<1e-15 ||
          b[0].distanceToSquared(d[0])<1e-15) return;
      vertex(a); vertex(b); vertex(d);
    }
    function quad(a,b,d,e) {tri(a,b,d);tri(a,d,e);}
    function finish() {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,mat); mesh.name=name; parent.add(mesh); return mesh;
    }
    return {tri,quad,finish};
  }
  function regular(n,offset=0) {
    return Array.from({length:n},(_,i)=>[cos(TAU*i/n+offset),sin(TAU*i/n+offset)]);
  }
  const oct = [[1,.545],[.572,1],[-.572,1],[-1,.545],[-1,-.545],[-.572,-1],[.572,-1],[1,-.545]];
  const octXZ = oct.map(([x,y])=>[x,y*.893]);
  const fb=(x,y,z) => vec(x,y,z), along=(x,y,z) => vec(z,x,y), up=(x,y,z) => vec(y,z,x);
  function lathe(parent,name,mat,map,profile,shape=16,phase=0) {
    const outline=Array.isArray(shape)? shape : regular(shape,phase);
    const n=outline.length, mesh=surface(parent,name,mat);
    const patina=outline.map(()=>rand(.925,1.08));
    const rings=profile.map(([d,r,c],j)=>Array.from({length:n+1},(_,i)=>{
      const [a,b]=outline[i%n];
      return [map(a*r,b*r,d),tone(c,patina[i%n]*rand(.97,1.03)),i/n,j/(profile.length-1)];
    }));
    for(let k=1;k<rings.length;k++) {
      const a=rings[k-1], b=rings[k];
      for(let i=0;i<n;i++) mesh.quad(a[i],a[i+1],b[i+1],b[i]);
    }
    return mesh.finish();
  }
  const shaft=(parent,name,mat,profile,n=12)=>lathe(parent,name,mat,up,profile,n,PI/n);
  const band=(name,mat,profile)=>lathe(hammer,name,mat,along,profile,octXZ);
  const disk=(parent,name,mat,profile,n=24)=>lathe(parent,name,mat,fb,profile,n);

  function bolt(parent,x,y,z,r,metal=gold,n=8) {
    const tint=metal===gold?[bark,amber,ivory,gild,brass]:[ink,azure,shine,light,mid];
    const stud=disk(parent,'Peened rivet',metal,[
      [-.21*r,.97*r,ink],[0,1.04*r,tint[0]],[.12*r,r,tint[1]],[.29*r,.83*r,tint[2]],
      [.38*r,.73*r,tint[3]],[.42*r,0,tint[4]]
    ],n);
    stud.position.set(x,y,z); stud.rotation.z=PI/n; return stud;
  }
  function rose(n,radii,offset=0) {
    return Array.from({length:n},(_,i)=>{
      const a=TAU*i/n+offset, r=radii[i%radii.length];
      return [cos(a)*r,sin(a)*r];
    });
  }
  function emblem(parent,name,mat,shape,levels,x=0,y=0,z=0) {
    const e=disk(parent,name,mat,levels,shape); e.position.set(x,y,z); return e;
  }

  // A cylindrical atlas for the meteor. Both the soot and the glowing fissures
  // follow the same hand-cut faults across the rock's non-planar facets.
  function forgeTexture() {
    if(typeof document==='undefined') return {};
    const scale=640, W=960, H=1344;
    function sheet(fill) {
      const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
      const ctx=cv.getContext('2d');
      ctx.fillStyle=fill;ctx.fillRect(0,0,W,H);
      ctx.scale(scale,scale);ctx.translate(.96,0);ctx.lineJoin='bevel';ctx.lineCap='round';
      return ctx;
    }
    const stone=sheet('#dad8dc'), lava=sheet('#000000');
    function stroke(ctx,points,w,c) {
      ctx.beginPath();
      points.forEach(([x,y],i)=>{ if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y); });
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
    }
    for(let i=0;i<1400;i++) {
      const x=rand(-.96,.54),y=rand(0,2.1),r=rand(.005,.105);
      stroke(stone,[[x,y],[x+r,y-r*.62]],rand(.001,.035),
        random()>.5?'rgba(61,32,60,.035)':'rgba(255,235,210,.057)');
    }
    function crack(path,width) {
      const knots=[];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1], [u,v]=path[i];
        const len=Math.hypot(u-x,v-y), n=Math.ceil(len/rand(.029,.06));
        for(let j=0;j<n;j++) {
          const t=j/n, skew=j?rand(-.17,.17)*width/len:0;
          const w=(i===1&&j===0?.02:rand(.39,1.37))*width;
          knots.push([x+(u-x)*t-(v-y)*skew,y+(v-y)*t+(u-x)*skew,w]);
        }
      }
      knots.push([...path[path.length-1],0]);
      function vein(ctx,s,c) {
        const upper=[], lower=[];
        for(let j=0;j<knots.length;j++) {
          const [x,y,w]=knots[j], [ax,ay]=knots[max(j-1,0)], [bx,by]=knots[min(j+1,knots.length-1)];
          const f=.5*w*s/Math.hypot(bx-ax,by-ay),dx=(by-ay)*f,dy=(ax-bx)*f;
          upper.push([x+dx,y+dy]);lower.unshift([x-dx,y-dy]);
        }
        ctx.beginPath();
        upper.concat(lower).forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.fillStyle=c;ctx.closePath();ctx.fill();
      }
      for(const [s,c] of [[2.8,'rgba(140,42,34,.24)'],[1.66,'#351627'],[1.08,'#120e19']])
        vein(stone,s,c);
      for(const [s,c] of [[5.2,'rgba(196,29,8,.13)'],[3.1,'rgba(225,35,4,.18)']])
        stroke(lava,path,s*width,c);
      for(const [s,c] of [[1.1,'#e82200'],[.72,'#ff5600'],[.34,'#ffb212'],[.14,'#ffdd4b']])
        vein(lava,s,c);
    }
    function fault(path,w) {
      const p=path.map(([x,t])=>[x,t*.175]);
      for(let d=-2.1;d<=2.1;d+=2.1) {
        const row=p.map(([x,y])=>[x,y+d]);
        const ys=row.map(p=>p[1]);
        if(max(...ys)<-.04 || min(...ys)>2.14) continue;
        crack(row,w);
      }
    }
    fault([[-.07,3.38],[-.158,3.8],[-.161,4.14],[-.264,4.49],[-.208,5.13],[-.262,5.4],[-.27,5.83],[-.36,6.24]],.027);
    fault([[-.207,5.13],[-.081,5.38],[-.054,6.03],[.022,6.27],[.062,6.95],[.22,7.36],[.253,7.88],[.12,8.72]],.022);
    fault([[-.29,4.43],[-.238,4.42],[-.101,4.53],[-.072,4.73],[-.002,4.86]],.008);
    fault([[.238,3.96],[.176,4.28],[.186,4.57],[.09,4.89],[.044,4.9]],.007);
    fault([[-.063,5.84],[-.156,6.2],[-.149,6.71],[-.288,7.36],[-.321,8.3]],.006);
    fault([[.028,3.6],[.127,4.26],[.192,4.1],[.211,4.71],[.323,5.2]],.027);
    fault([[.21,4.7],[.116,5.43],[.145,5.74],[.061,6.94]],.008);
    fault([[.118,2.75],[.215,2.2],[.251,2.23],[.259,1.68],[.331,1.23]],.026);
    fault([[.25,2.23],[.359,2.62]],.008);
    fault([[-.106,2.64],[-.168,2.15],[-.254,2.19],[-.3,1.73],[-.218,1.17],[-.281,.59],[-.32,-.24]],.012);
    fault([[-.09,8.8],[-.162,8.11],[-.245,8.02],[-.297,7.51],[-.376,7.33]],.028);
    fault([[-.164,9.52],[-.224,10.03],[-.284,9.87],[-.383,10.46]],.023);
    fault([[.12,9.56],[.203,9.92],[.227,10.63],[.309,11.12]],.009);
    fault([[-.84,4.6],[-.74,4.3],[-.688,3.84],[-.599,3.96],[-.546,3.37],[-.453,3.09]],.035);
    fault([[-.841,2.8],[-.757,3.01],[-.711,3.45],[-.686,3.86],[-.611,4.25]],.011);
    fault([[-.61,3.96],[-.566,4.53],[-.495,4.8],[-.408,5.65]],.009);
    fault([[-.727,1.68],[-.665,2.12],[-.611,2.01],[-.534,2.57],[-.466,2.97]],.011);
    fault([[-.864,6.5],[-.715,6.12],[-.66,6.64],[-.59,6.19],[-.479,6.23]],.014);
    fault([[-.83,8.39],[-.665,8.16],[-.619,8.75],[-.542,8.7],[-.446,9.65]],.031);
    fault([[-.65,10.89],[-.583,10.64],[-.551,11.01],[-.436,10.44]],.013);
    function tex(ctx) {
      const t=new THREE.CanvasTexture(ctx.canvas);
      t.flipY=false; t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
      return t;
    }
    return {map:tex(stone),emissiveMap:tex(lava),emissive:0xffffff,emissiveIntensity:1.48};
  }
  const meteor = material('Sky-iron | fractured basalt and lava',.29,.61,forgeTexture());
  {
    const rock=surface(hammer,'Meteor | broken crystalline body',meteor);
    const contour=[[-1,0],[-.96,.59],[-.52,1],[0,1.035],[.57,.98],[.99,.58],
      [1.075,0],[1,-.48],[.54,-.974],[0,-1.025],[-.56,-.98],[-.99,-.56]];
    const planes=[
      [-.882,.026,.026,.113],[-.771,.108,.098,.071],[-.667,.197,.162,.019],
      [-.54,.265,.225,0],[-.415,.284,.253,0],[-.298,.307,.263,0],
      [-.185,.338,.285,0],[-.032,.348,.291,0],[.118,.334,.288,0],
      [.241,.312,.264,0],[.366,.287,.251,0],[.48,.283,.253,0]];
    const baseColors=[0x3a3249,0x454461,0x4b4964,0x333656,0x4f5271,0x697591,0x596881,
      0x6b7591,0x4f5776,0x474364,0x34334e,0x42344c];
    const rings=planes.map(([x0,ry,rz,cy],k)=>{
      const points=contour.map(([y,z],i)=>{
        const size=clamp(ry/.2);
        const x=x0+rand(-.045,.045)*size;
        const s=rand(.945,1.068);
        const p=vec(x,cy+ry*s*(y+rand(-.091,.091)),rz*s*(z+rand(-.082,.082)));
        const col=tone(baseColors[i],rand(.68,1.32)*(k<2?1.36:k===4||k===10?.71:1));
        return [p,col,(x+.96)/1.5,i/12];
      });
      points.push([points[0][0],points[0][1],points[0][2],1]); return points;
    });
    function chip(a,b,c) {
      const shade=rand(.74,1.18);
      const vary=([p,c,u,v])=>[p,tone(c,shade),u,v];
      rock.tri(vary(a),vary(b),vary(c));
    }
    for(let k=1;k<rings.length;k++) {
      const a=rings[k-1],b=rings[k];
      for(let i=0;i<12;i++) {
        if(random()<.5){chip(a[i],b[i],b[i+1]);chip(a[i],b[i+1],a[i+1]);}
        else{chip(a[i],b[i],a[i+1]);chip(a[i+1],b[i],b[i+1]);}
      }
    }
    for(let i=0;i<12;i++) {
      chip([vec(-.906,.13,0),mid,.04,.5],rings[0][i],rings[0][i+1]);
    }
    rock.finish();
  }

  // Subdivide only the broad forged planes. Narrow, slanting depressions
  // break the silhouette at the striking edge and expose bright steel.
  function forgedBand(name,mat,profile,impact) {
    const mesh=surface(hammer,name,mat);
    const cuts=[
      [[.34,.049,.013],[.47,.026,.006]],
      [[.155,.024,.012],[.447,.039,.017],[.537,.014,.006],[.876,.017,.007]],
      [[.41,.036,.008]],[[.323,.026,.007],[.712,.04,.011]],
      [[.684,.04,.009]],[[.16,.033,.009],[.61,.022,.011]],
      [[.433,.056,.012]],[[.26,.028,.01],[.753,.023,.006]]
    ];
    for(let i=0;i<8;i++){
      const [ay,az]=octXZ[i], [by,bz]=octXZ[(i+1)%8];
      const stops=[[0,0,0,0]];
      const slashes=impact?cuts[i]:[];
      for(const [s,w,d] of slashes) {
        stops.push([s-w*1.17,0,.04,0],[s-w,0,.25,0],[s-w*.22,d,-.23,0],
          [s+.16*w,d*.77,-.08,0],[s+w*.7,0,.47,0],[s+w,0,.05,0]);
      }
      for(let j=1;j<36;j++) {
        const s=j/36;
        if(!slashes.some(([a,w])=>abs(a-s)<w*1.25))stops.push([s,0,0,0]);
      }
      stops.push([1,0,0,0]);stops.sort((a,b)=>a[0]-b[0]);
      let last;
      for(const [t,dent,mark] of stops) {
        const col=profile.map(([x,r,c],k)=>{
          const a=k/(profile.length-1);
          const s=t+sin(t*PI)*(.114*(a-.5)+.017*sin(i*19+k*.52));
          const strength=impact?[0,0,0,0,0,.06,.51,1,.72,.08,0,0,0,0][k]:0;
          const depth=dent*strength;
          const ll=.88+.093*sin(7.2*t+i*1.8)+.06*cos(17*t+i)-.12*cos(6.28*t)
            +.05*sin(t*46+i*131)+.034*sin(t*63+i*17);
          const fade=.25*Math.pow(abs(2*t-1),13);
          const cast=impact?0:.41*Math.exp(-((s-.5)**2)*105);
          const tint=tone(c,(ll+fade-cast+mark*strength)*(impact?1.04:1.13));
          const p=vec(x-depth*.8,(ay+(by-ay)*s)*(r-depth),(az+(bz-az)*s)*(r-depth));
          return [p,tint,(i+s)/8,a];
        });
        if(last)for(let j=1;j<col.length;j++) mesh.quad(last[j-1],col[j-1],col[j],last[j]);
        last=col;
      }
    }
    mesh.finish();
  }

  // One wrought clamp on each side. The flanges run continuously around
  // the eight planes, while each individual rivet is normal to its own plate.
  for(const x of [-.402,.392]) {
    const p=([d,r,c])=>[x+d,r,c];
    forgedBand('Forged iron | swaged band',iron,[
      [-.092,.211,ink],[-.092,.325,ink],[-.081,.351,shadow],[-.07,.356,mid],
      [-.059,.357,azure],[-.056,.354,blue],[.057,.354,blue],[.062,.358,azure],
      [.073,.357,mid],[.085,.349,azure],[.092,.328,ink],[.092,.211,ink]
    ].map(p));
    for(const d of [-.07,.07]) {
      band('Inlaid brass | raised band edge',gold,[
        [d-.012,.347,bark],[d-.012,.358,copper],[d-.006,.363,gild],
        [d+.005,.363,brass],[d+.011,.358,amber],[d+.011,.345,bark]
      ].map(p));
    }
    for(let i=0;i<8;i++) {
      const [ay,az]=octXZ[i], [by,bz]=octXZ[(i+1)%8];
      const face=group(hammer,'Iron band | face stud',x,(ay+by)*.177,(az+bz)*.177);
      face.rotation.x=Math.atan2(az-bz,ay-by);
      if(i%2===1) {
        emblem(face,'Raised diamond boss',iron,[[0,.1],[-.054,0],[0,-.1],[.054,0]],
          [[-.006,1,ink],[.004,1,ink],[.016,.83,mid],[.019,0,blue]]);
        bolt(face,0,0,.016,.034,gold,8);
        for (const edge of [-1,1]) bolt(face,0,edge*.137,0,.014,steel,6);
      } else bolt(face,0,0,0,.029,gold,6);
    }
  }

  // Recessed hot seam behind a large, chamfered steel striking face.
  band('Poll | expansion joint',iron,[[.46,.235,ink],[.46,.309,ink],[.475,.315,coal],
      [.524,.313,shadow],[.54,.326,ink],[.544,.199,ink]]);
  band('Ember gap',glow,[[.491,.306,0x9b1b02],[.495,.317,0xff6610],[.506,.317,0xff8f13],
      [.518,.312,0xea2703],[.523,.305,0x7a1504]]);
  band('Poll | forge weld',gold,[[.512,.298,bark],[.512,.327,copper],[.52,.336,gild],
      [.531,.337,brass],[.539,.326,copper],[.541,.31,bark]]);
  band('Poll | flared throat',iron,[[.533,.264,ink],[.533,.323,shadow],[.552,.337,blue],
    [.59,.374,azure],[.606,.377,blue],[.609,.269,ink]]);
  forgedBand('Poll | hardened striking steel',steel,[[.579,.315,shadow],[.579,.361,shadow],[.587,.383,light],
    [.602,.395,mid],[.618,.393,azure],[.672,.393,azure],[.695,.388,light],[.744,.34,light],
    [.75,.324,mid],[.75,.303,azure],[.744,.296,shadow],[.74,.295,ink],[.74,.244,blue]],true);
  band('Poll | brushed striking face',steel,[[.738,.282,ink],[.75,.28,mid],[.756,.267,light],
    [.757,.235,mid],[.757,.19,azure],[.757,0,mid]]);
  {
    const face=group(hammer,'Poll | struck maker’s mark',.757,0,0);
    face.rotation.y=PI/2;
    const mark=rose(16,[.224,.07,.136,.07]);
    disk(face,'Sunken arc | steel',steel,[
      [-.004,.177,azure],[.002,.177,light],[.003,.172,mid],[.001,.17,blue],
      [.001,.158,blue],[.004,.156,light],[.002,.151,mid],[-.001,.15,mid]
    ],32);
    emblem(face,'Stamp | engraved star',steel,mark,[
      [.001,1.07,mid],[.006,1.03,light],[.007,.98,mid],[.005,.91,shadow],[.005,.55,blue],[.005,0,azure]]);
    emblem(face,'Stamp | inner relief',steel,rose(8,[.126,.031]),[
      [.004,1,blue],[.011,.97,mid],[.012,.91,light],[.01,0,mid]]);
    const scuffs=surface(face,'Hammer strokes | strike scars',steel);
    function scar(x,y,dx,dy,w,z,base) {
      const l=Math.hypot(dx,dy), nx=-dy*w/l,ny=dx*w/l;
      const a=[vec(x,y,z),base,0,0],b=[vec(x+dx*.36+nx,y+dy*.36+ny,z),blue,0,1],
        c=[vec(x+dx,y+dy,z),base,1,0],d=[vec(x+dx*.36-nx,y+dy*.36-ny,z),light,1,1];
      scuffs.tri(a,c,b);scuffs.tri(a,d,c);
    }
    for(const [x,y,a,l] of [[-.105,.202,-.8,.071],[.073,.234,-.74,.033],[.197,.114,2.68,.025],
      [.201,-.118,2.72,.045],[-.133,-.164,2.73,.035],[-.187,.046,-.83,.046]]) {
      for(let i=0;i<3;i++) {
        const d=l*rand(.36,1.03);
        scar(x+i*.005,y+i*.006,cos(a)*d,sin(a)*d,rand(.0009,.003),.0012+.0001*i,azure);
      }
    }
    scuffs.finish();
  }

  // Cast sunbursts on front and reverse cradle a faceted piece of molten rock.
  for(const side of [1,-1]) {
    const sideMount=group(hammer,'Celestial clasp');
    if(side<0)sideMount.rotation.y=PI;
    const star=rose(16,[.297,.164,.227,.164]);
    emblem(sideMount,'Stellate mount | blued iron',iron,star,[
      [.237,.954,ink],[.305,1.03,ink],[.318,1.025,shadow],[.331,.973,mid],[.334,0,ink]]);
    emblem(sideMount,'Stellate mount | chased gold',gold,star,[
      [.329,.958,bark],[.336,.958,copper],[.346,.908,ivory],[.366,.697,brass],[.37,0,copper]]);
    disk(sideMount,'Orb | inner blackened bezel',iron,[
      [.33,.141,ink],[.351,.17,ink],[.366,.166,blue],[.374,.157,shadow],[.381,.131,ink],
      [.381,.112,coal],[.366,.105,ink]
    ],32);
    disk(sideMount,'Orb | bright fillet',gold,[
      [.375,.142,bark],[.381,.147,amber],[.39,.144,gild],[.394,.134,brass],
      [.387,.127,copper],[.379,.122,bark]
    ],32);
    disk(sideMount,'Core | ember rind',glow,[
      [.356,.125,0x821b04],[.39,.126,0xc02d00],[.408,.114,0xff5200],
      [.428,.084,0xff8003],[.438,.043,0xffad0b],[.442,0,0xffcc35]
    ],16);
    const spark=rose(16,[.12,.041,.062,.041]);
    emblem(sideMount,'Core | star',flame,spark,[
      [.391,1.02,0xff7c08],[.412,.97,0xff8b04],[.449,.76,0xffc314],[.458,0,ivory]]);
    emblem(sideMount,'Core | incandescent heart',hot,rose(8,[.094,.023]),[
      [.442,1,0xffd232],[.46,.70,0xffeb71],[.461,0,0xfffeca]]);
    for(let i=0;i<8;i++) {
      const a=TAU*(i+.5)/8;
      bolt(sideMount,cos(a)*.157,sin(a)*.157,.372,.0093,gold,6);
    }
  }
  // The through-tenon is visible at the crown of the head.
  shaft(hammer,'Crown | iron wedge',iron,[
    [.289,.122,ink],[.352,.157,shadow],[.374,.16,mid],[.393,.144,azure],
    [.398,.12,ink],[.407,.113,shadow],[.422,.101,light],[.424,0,blue]
  ],8);
  shaft(hammer,'Crown | brass seal',gold,[
    [.373,.148,copper],[.38,.158,gild],[.395,.152,brass],[.404,.135,amber],
    [.404,.109,bark],[.39,.09,copper]
  ],8);
  shaft(hammer,'Crown | inlaid star',gold,[
    [.417,1,copper],[.425,1,brass],[.429,.81,gild],[.43,0,amber]
  ],rose(8,[.094,.032]));

  // Tapered socket. An amber point is set into each face, under a stepped
  // escutcheon whose shoulders follow the taper of the haft.
  shaft(hammer,'Socket | fluted steel',iron,[
    [-.724,.054,ink],[-.664,.08,ink],[-.627,.085,azure],[-.589,.087,blue],
    [-.506,.108,azure],[-.462,.132,mid],[-.421,.147,blue],[-.408,.15,ink],
    [-.403,.169,shadow],[-.389,.18,light],[-.371,.184,azure],
    [-.354,.172,shadow],[-.314,.167,ink],[-.272,.117,ink]
  ],10);
  shaft(hammer,'Socket | gold collar',gold,[
    [-.445,.132,bark],[-.44,.151,copper],[-.43,.162,gild],[-.419,.165,brass],
    [-.412,.156,amber],[-.409,.14,bark]
  ],10);
  shaft(hammer,'Socket | lower ferrule',gold,[
    [-.685,.067,bark],[-.681,.087,amber],[-.674,.092,ivory],[-.655,.093,brass],
    [-.643,.088,copper],[-.631,.081,bark],[-.626,.086,amber],[-.615,.092,gild],
    [-.607,.09,copper],[-.602,.078,bark]
  ]);
  for(const side of [1,-1]) {
    const seat=group(hammer,'Socket | shield',0,-.512,side*.111);
    seat.rotation.y=side===1?0:PI;
    const shield=group(seat,'Taper');
    shield.rotation.x=.313;
    const contour=[[0,.103],[-.097,.095],[-.085,.023],[0,-.123],[.085,.023],[.097,.095]];
    emblem(shield,'Guard | arrowhead',gold,contour,[
      [-.022,1,bark],[.012,.988,copper],[.026,.893,gild],[.02,.714,amber],
      [.015,.676,bark],[.015,0,ink]]);
    emblem(shield,'Guard | recessed field',iron,contour,[
      [.013,.684,ink],[.021,.649,blue],[.022,0,shadow]]);
    const rhombus=[[0,.071],[-.032,.02],[0,-.057],[.032,.02]];
    emblem(shield,'Guard | tear setting',gold,rhombus,[
      [.019,1.17,copper],[.026,1.1,gild],[.03,.82,brass],[.025,.62,bark]]);
    emblem(shield,'Guard | fire opal',glow,rhombus,[
      [.02,.78,0x9c190b],[.032,.735,0xf04705],[.046,0,0xffbc28]]);
  }

  shaft(hammer,'Haft | blackened hardwood',leather,[
    [-1.915,.044,ink],[-1.827,.068,coal],[-1.74,.061,ink],[-1.394,.055,ink],
    [-1.289,.057,coal],[-1.17,.055,ink],[-.847,.059,ink],[-.74,.066,ink],
    [-.647,.068,coal]
  ],16);
  function bind(y0,y1,turns,phase) {
    const wrap=surface(hammer,'Grip | continuous beveled winding',leather);
    const profile=[[0,.914,0x29182b],[.045,1.005,0x5b2531],[.105,1.052,0xb2563a],
      [.21,1.034,0x903332],[.67,1.005,0x74323a],[.91,.986,0x5f2937],
      [.969,.973,0x693038],[1,.922,0x31192a]];
    const count=28;
    let last;
    for(let i=-count;i<=turns*count;i++) {
      const theta=i/count*TAU+phase;
      const row=profile.map(([t,m,col])=>{
        const f=clamp((i/count+t)/turns), y=y0+(y1-y0)*f;
        const r=(.0615+.003*(2*f-1)**2+.00075*sin(3*theta+f*TAU)
          +.0012*sin(i/count*1.93))*m;
        return [vec(sin(theta)*r,y,cos(theta)*r),tone(col,rand(.912,1.08)*
          (.86+.16*sin(1.51*theta+f*4)+.09*sin(theta*4))),t,(i/count+1)/(turns+1)];
      });
      if(last)for(let j=1;j<row.length;j++){
        if(row[j][0].y<=y0||last[j-1][0].y>=y1) continue;
        wrap.quad(last[j-1],row[j-1],row[j],last[j]);
      }
      last=row;
    }
    wrap.finish();
  }
  bind(-1.786,-1.309,6,.52);
  bind(-1.236,-.796,5,1.52);
  function cuff(y) {
    const at=([d,r,c])=>[y+d,r,c];
    shaft(hammer,'Haft | steel grip stop',iron,[
      [-.056,.055,ink],[-.056,.069,ink],[-.048,.077,azure],[-.036,.072,shadow],
      [-.022,.078,mid],[0,.08,blue],[.023,.078,mid],[.032,.074,blue],
      [.048,.077,azure],[.056,.069,ink],[.056,.055,ink]
    ].map(at));
    for(const sign of [-1,1]) shaft(hammer,'Haft | binding wire',gold,[
      [-.012,.067,bark],[-.01,.078,amber],[-.004,.081,gild],[.005,.081,brass],
      [.011,.078,amber],[.013,.068,bark]
    ].map(([d,r,c])=>[y+sign*.034+d,r,c]));
    for(let j=0;j<4;j++) {
      const face=group(hammer,'Grip | brass pin',0,y,0); face.rotation.y=j*PI/2;
      bolt(face,0,0,.076,.014,gold,6);
    }
  }
  cuff(-1.274); cuff(-.766);
  shaft(hammer,'Pommel | counterweight',iron,[
    [-2.048,0,shadow],[-2.025,.041,blue],[-1.997,.056,mid],[-1.972,.096,azure],
    [-1.956,.109,mid],[-1.928,.111,blue],[-1.879,.104,azure],[-1.85,.09,blue],
    [-1.836,.084,ink],[-1.819,.087,blue],[-1.796,.081,shadow],[-1.775,.078,mid],
    [-1.759,.07,shadow],[-1.756,.055,ink]
  ],8);
  shaft(hammer,'Pommel | gilded chape',gold,[
    [-2.057,0,amber],[-2.03,.046,gild],[-2.014,.05,brass],[-2.009,.046,copper],
    [-1.99,.059,bark],[-1.986,.086,copper],[-1.974,.104,brass],[-1.961,.112,gild],
    [-1.953,.109,amber],[-1.952,.094,bark]
  ],8);
  shaft(hammer,'Pommel | crown',gold,[
    [-1.87,.085,bark],[-1.861,.103,amber],[-1.843,.105,gild],[-1.829,.095,brass],
    [-1.823,.08,copper],[-1.795,.079,bark],[-1.789,.085,amber],[-1.776,.086,gild],
    [-1.769,.082,copper],[-1.766,.065,bark]
  ],8);
  for(let i=0;i<4;i++) {
    const seat=group(hammer,'Pommel | star pin',0,-1.907,0);
    seat.rotation.y=i*PI/2;
    emblem(seat,'Pommel | gold star',gold,rose(8,[.052,.022]),[
      [.089,1,bark],[.105,1,copper],[.111,.81,gild],[.116,0,brass]]);
    emblem(seat,'Pommel | warm garnet',glow,rose(8,[.027,.012]),[
      [.109,1,0xd73904],[.118,.75,0xff5402],[.122,0,0xffb020]]);
  }

  // A scarf tied just below the socket. The two hems follow the folds all
  // the way to a notched end, so the reverse carries the same woven detail.
  function pennant(points,w,darker) {
    const cloth=surface(hammer,'Silk | folded comet tail',silk);
    const goldwork=surface(hammer,'Silk | woven trails',thread);
    const path=new THREE.CatmullRomCurve3(points.map(p=>vec(...p)));
    const tv=[0,.041,.083,.17,.28,.4,.53,.66,.78,.866,.908,.952,1];
    const rows=[];
    for(let i=0;i<=40;i++) {
      const f=i/40;
      const row=tv.map(v=>{
        const cut=1-.108*(1-abs(2*v-1))-.042*(1-v);
        const t=f*cut, mid=path.getPointAt(t), tan=path.getTangentAt(t);
        const width=w*(.45+.53*clamp(4*t)+.1*sin(11*t));
        const cross=vec(-tan.y,tan.x,0).normalize().applyAxisAngle(tan,.54*sin(t*8+.5));
        const normal=vec(0,0,1).crossVectors(tan,cross);
        const fold=.084*sin(v*TAU*1.15+t*4)+.044*cos(v*TAU*2.6-t*3.5);
        const p=mid.addScaledVector(cross,(v-.5)*width).addScaledVector(normal,fold*width);
        const tint=blend(0x711431,0xe63124,clamp(.45+.47*sin(8*t-1.05)+.3*sin(5*v+t*4)));
        const col=tone(tint,(darker?.58:1)*(.96+fold*2.2)*rand(.966,1.035));
        return [p,col,v,f];
      });
      rows.push(row);
    }
    for(let i=1;i<rows.length;i++)for(let j=1;j<tv.length;j++) {
      const a=rows[i-1],b=rows[i];
      const edge=j===2||j===tv.length-2,bar=i===34||i===37||i===38;
      const corners=[a[j-1],b[j-1],b[j],a[j]];
      if(edge||bar) {
        goldwork.quad(...corners.map(([p,c,u,v])=>
          [p,tone(bar?gild:brass,(darker?.62:1)*(.7+.52*c.r)),u,v]));
      } else cloth.quad(...corners);
    }
    cloth.finish(); goldwork.finish();
  }
  pennant([[.048,-.7,-.015],[.13,-.847,-.075],[.235,-1.047,.036],
    [.201,-1.213,.065],[.303,-1.42,.084]],.09,true);
  pennant([[.051,-.694,.025],[.24,-.759,-.018],[.336,-.884,.003],
    [.366,-1.114,.044],[.495,-1.29,.034],[.504,-1.496,-.026]],.14,false);
  for(let i=0;i<3;i++) {
    const knot=shaft(hammer,'Silk | wrapped knot',silk,[
      [-.02,.062,0x651126],[-.02,.086,0x8d1727],[-.005,.1,0xe03429],
      [.012,.097,0xc01c28],[.021,.085,0x901020],[.021,.067,0x75102b]
    ],14);
    knot.position.y=-.722+i*.024;knot.rotation.x=.102-i*.063;knot.rotation.z=.14-.14*i;
  }
  const knot=group(hammer,'Silk | knot',.081,-.693,.027);
  knot.rotation.z=-.295;
  shaft(knot,'Silk | padded fold',silk,[[-.058,.023,0x5e1128],[-.044,.052,0x9b1135],
    [-.017,.062,0xea3822],[.013,.057,0xa21730],[.035,.054,0xed3327],
    [.05,.039,0xb71731],[.053,.016,0x811226]],8);
  hammer.rotation.z=-.644;
  return hammer;
}
