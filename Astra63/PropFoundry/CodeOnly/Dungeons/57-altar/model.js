import * as THREE from 'three';

// Keeper of the First Orchard
export const view = [.316, .327, 1];

export function createProp() {
  const shrine = new THREE.Group();
  shrine.name = 'Keeper of the First Orchard';
  const PI = Math.PI, TAU = 2 * PI, {sin, cos, abs, max, min, sqrt} = Math;
  let seed = 57112;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
  const range = (lo, hi) => lo + random() * (hi - lo);
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,d) => [a[0]*d,a[1]*d,a[2]*d];
  const lerp = (a,b,t) => add(a,mul(sub(b,a),t));
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a,1/(sqrt(dot(a,a)) || 1));
  const X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
  const shade = (p,k) => {p[3] = k; return p};

  // Soft mineral washes and short flecks are shared between the different stones.
  function mineral() {
    const n=256, data=new Uint8Array(n*n*4);
    function octave(s) {
      const vals = Float32Array.from({length:s*s}, () => random()-.5);
      const at=(i,j)=>vals[i%s+(j%s)*s];
      return (u,v)=>{
        let a=u*s,b=v*s, i=Math.floor(a),j=Math.floor(b);
        a-=i; b-=j;
        a=a*a*(3-2*a); b=b*b*(3-2*b);
        return ((1-a)*at(i,j)+a*at(i+1,j))*(1-b)+((1-a)*at(i,j+1)+a*at(i+1,j+1))*b;
      };
    }
    const broad=octave(5), middle=octave(13), brush=octave(35), grain=octave(87);
    for(let i=0;i<n*n;i++){
      const u=i%n/n,v=(i/n|0)/n;
      const wash=broad(u,v), m=middle(u,v), b=brush(u,v);
      let value=226+35*wash+19*m+10*b+9*grain(u,v)+range(-2,2);
      if(m*.64+b*.36<-.305) value-=8;
      data[4*i]=min(255,value+12*wash);
      data[4*i+1]=min(255,value+5*wash);
      data[4*i+2]=min(255,value-12*wash);
      data[4*i+3]=255;
    }
    const tex=new THREE.DataTexture(data,n,n,THREE.RGBAFormat);
    tex.name='Mineral washes';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.generateMipmaps=true;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.magFilter=THREE.LinearFilter;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.needsUpdate=true;
    return tex;
  }
  const batches=[];
  function surface(name,roughness,metalness=0,props={}) {
    const mat=new THREE.MeshStandardMaterial({vertexColors:true, roughness,metalness,...props});
    mat.name=name;
    const b={mat,p:[],n:[],c:[],uv:[]};
    batches.push(b);
    return b;
  }
  const stone=surface('Waterworn blue-green schist',.88,.035,{map:mineral()});
  const bronze=surface('Aged bronze with traces of malachite',.49,.58);
  const gold=surface('Warm rubbed brass edges',.36,.66);
  const recess=surface('Deep chiseled recesses',.96);
  const gem=surface('Awakened turquoise inlay',.22,.14,{emissive:0x1afee7,emissiveIntensity:.74});
  const moss=surface('Sunlit cushions of moss',.95,0,{map:stone.mat.map});
  const foliage=surface('Polished orchard and ivy leaves',.56,.02,{side:THREE.DoubleSide});
  const bark=surface('Old clinging roots',.94);
  const fruit=surface('Ripe cinnabar fruit',.37,.025);
  const wax=surface('Hand dipped honey wax',.66,0,{emissive:0xffae47,emissiveIntensity:.037});
  const fire=surface('Amber flame',.92,0,{emissive:0xff6305,emissiveIntensity:1.27});
  const heart=surface('Incandescent flame centre',.9,0,{emissive:0xffdc66,emissiveIntensity:2.1});
  const palette=new Map();
  let origin=[0,0,0], right=X, up=Y, front=Z, flip=false;
  const rot=p=>[right[0]*p[0]+up[0]*p[1]+front[0]*p[2],right[1]*p[0]+up[1]*p[1]+front[1]*p[2],right[2]*p[0]+up[2]*p[1]+front[2]*p[2]];
  const pos=p=>add(origin,rot(p));
  function frame(center,x,y,z,callback) {
    const old=[origin,right,up,front,flip];
    [origin,right,up,front,flip]=[pos(center),rot(x),rot(y),rot(z),flip!==(dot(cross(x,y),z)<0)];
    callback();
    [origin,right,up,front,flip]=old;
  }
  const turn=(center,a,f)=>frame(center,[cos(a),0,-sin(a)],Y,[sin(a),0,cos(a)],f);
  function both(f) {
    for(const sign of [-1,1]) frame([0,0,0],[sign,0,0],Y,Z,()=>f(sign));
  }
  function triangle(m,col,a,b,c) {
    const normal=cross(sub(b,a),sub(c,a));
    if(dot(normal,normal)<1e-20) return;
    const d=rot(unit(normal));
    if(!palette.has(col)) palette.set(col,new THREE.Color(col));
    const tint=palette.get(col);
    const u=abs(d[0])>.72?2:0, v=abs(d[1])>.67?2:1;
    function emit(p) {
      const q=pos(p), n=p.n?rot(p.n):d, k=p[3]??1;
      m.p.push(q[0],q[1],q[2]);
      m.n.push(n[0],n[1],n[2]);
      m.uv.push(q[u]*2.45+q[1]*.2, q[v]*2.45+q[0]*.17);
      m.c.push(tint.r*k,tint.g*k,tint.b*k);
    }
    emit(a); emit(flip?c:b); emit(flip?b:c);
  }
  function quad(m,col,a,b,c,d) {
    triangle(m,col,a,b,c); triangle(m,col,c,d,a);
  }
  function band(m,col,a,b) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      quad(m,col,a[i],a[j],b[j],b[i]);
    }
  }
  function cap(m,col,ring,center,reverse=false) {
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      triangle(m,col,center,reverse?b:a,reverse?a:b);
    }
  }
  function list(n,fn){return Array.from({length:n},(_,i)=>fn(TAU*i/n,i))}
  // Each cut has a dark foot, a broad plane, and a narrow polished bevel.
  function cut(m,col,outline,z0,z1,bevel,relief=()=>0) {
    const poly=outline.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(poly)) poly.reverse();
    const tris=THREE.ShapeUtils.triangulateShape(poly,[]);
    const inset=poly.map((p,i)=>{
      const before=poly[(i+poly.length-1)%poly.length],after=poly[(i+1)%poly.length];
      const l=p.clone().sub(before).normalize(),r=after.clone().sub(p).normalize();
      const inv=1/max(.57,1+l.dot(r));
      return [-(l.y+r.y)*inv,(l.x+r.x)*inv];
    });
    const dz=min(bevel,(z1-z0)*.4);
    const face=(z,w,k)=>poly.map((p,i)=>{
      const x=p.x+inset[i][0]*w,y=p.y+inset[i][1]*w;
      return [x,y,z+relief(x,y),k];
    });
    const back=face(z0,bevel*.65,.65), foot=face(z0+dz,0,.74);
    const edge=face(z1-dz,0,.91), top=face(z1,bevel,1.04);
    band(m,col,back,foot); band(m,col,foot,edge); band(m,col,edge,top);
    for(const [a,b,c] of tris) {
      triangle(m,col,top[a],top[b],top[c]);
      triangle(m,col,back[a],back[c],back[b]);
    }
  }
  function slab(m,col,outline,lo,hi,w) {
    frame([0,0,0],X,[0,0,-1],Y,()=>cut(m,col,outline.map(([x,z])=>[x,-z]),lo,hi,w));
  }
  function lathe(m,col,x,y,z,profile,n=24,warp=null,closed=false) {
    const rings=profile.map(([r,h,k=1],j)=>list(n,(a,i)=>{
      const [rr,yy,shadeK]=warp?warp(r,h,k,a,j,i):[r,h,k];
      return [x+sin(a)*rr,y+yy,z+cos(a)*rr,shadeK];
    }));
    for(let j=1;j<rings.length;j++) band(m,col,rings[j-1],rings[j]);
    if(closed) band(m,col,rings.at(-1),rings[0]);
    else {
      cap(m,col,rings[0],[x,y+profile[0][1],z,profile[0][2]??.75],true);
      cap(m,col,rings.at(-1),[x,y+profile.at(-1)[1],z,profile.at(-1)[2]??1]);
    }
  }
  function sweep(m,col,path,segments=9,ref=Z,smooth=false) {
    const rings=[];
    let forward=ref;
    for(let i=0;i<path.length;i++) {
      const p=path[i], t=unit(sub(path[min(i+1,path.length-1)],path[max(i-1,0)]));
      if(abs(dot(t,forward))>.98) forward=abs(t[0])<.9?X:Y;
      const side=unit(cross(t,forward));
      forward=unit(cross(side,t));
      const ring=list(segments,a=>{
        const n=add(mul(side,sin(a)),mul(forward,cos(a)));
        const pt=shade(add(p,add(mul(side,p[3]*sin(a)),mul(forward,(p[4]??p[3])*cos(a)))),p[5]??1);
        if(smooth) pt.n=n;
        return pt;
      });
      if(i)band(m,col,rings.at(-1),ring);
      rings.push(ring);
    }
    cap(m,col,rings[0],path[0].slice(0,3),true);
    cap(m,col,rings.at(-1),path.at(-1).slice(0,3));
    return rings;
  }
  function oval(m,col,p,rx,ry,rz,n=10,h=6,smooth=true,light=1) {
    let last;
    for(let i=0;i<=h;i++) {
      const e=PI*(i/h-.5);
      const ring=list(n,a=>{
        const x=cos(e)*sin(a),y=sin(e),z=cos(e)*cos(a);
        const q=[p[0]+x*rx,p[1]+y*ry,p[2]+z*rz,light*(.87+.26*y)];
        if(smooth) q.n=unit([x/rx,y/ry,z/rz]);
        return q;
      });
      if(i) band(m,col,last,ring);
      last=ring;
    }
  }
  const ink=0x1e3339, deep=0x3e585c, slate=0x5b777a, teal=0x6c9090, mist=0x92b0a5;
  const pale=0xb7c6ad, bone=0xd3d3b6, tarnish=0x457c73, copper=0x85502f;
  const brass=0xdba451, sun=0xffda7b, glow=0x63ffdf;
  const diamond=(x,y,w,h)=>[[x-w,y],[x,y+h],[x+w,y],[x,y-h]];
  const oct=(x,z,w,d,c)=>[[x-w+c,z-d],[x+w-c,z-d],[x+w,z-d+c],[x+w,z+d-c],
    [x+w-c,z+d],[x-w+c,z+d],[x-w,z+d-c],[x-w,z-d+c]];

  // Foundation, exposed bedding courses and apron stones.
  slab(stone,deep,oct(0,.045,.889,.729,.212),0,.095,.024);
  slab(stone,slate,[[-.93,-.459],[-.686,-.729],[-.241,-.729],[-.213,-.713],[-.19,-.73],
    [.67,-.73],[.944,-.492],[.944,.522],[.694,.793],[.55,.806],[.512,.778],[.477,.805],
    [-.674,.805],[-.933,.557]],.065,.184,.035);
  slab(stone,deep,oct(0,.045,.877,.721,.245),.163,.225,.014);
  slab(bronze,tarnish,oct(0,.045,.884,.729,.24),.187,.207,.006);
  slab(stone,teal,oct(0,.046,.938,.764,.24),.213,.302,.021);
  slab(stone,slate,oct(0,-.257,.797,.412,.21),.274,.435,.042);
  slab(stone,deep,oct(0,-.24,.746,.39,.19),.412,.496,.017);
  both(s=>{
    slab(stone,s===1?teal:slate,oct(.635,.393,.219,.26,.102),.296,.371,.021);
    turn([.811,.14,.688],.766,()=>{
      cut(stone,deep,diamond(0,.047,.095,.091),-.041,.017,.011);
      cut(bronze,brass,diamond(0,.047,.056,.056),.012,.028,.009);
      cut(bronze,tarnish,diamond(0,.047,.031,.034),.026,.034,.004);
    });
    // Weathered broken lines in the horizontal beds.
    sweep(recess,deep,[[.541,.232,.808,.007],[.525,.261,.811,.005],[.536,.272,.811,.004],
      [.506,.303,.79,.005],[.475,.303,.738,.001]],5,Y);
    sweep(recess,deep,[[.364,.303,.64,.001],[.405,.303,.693,.004],[.394,.303,.73,.006],
      [.418,.303,.771,.001]],5,Y);
  });
  slab(stone,mist,oct(0,.501,.362,.325,.132),.287,.337,.013);
  // A low relief on the step echoes the visor and the seal on the reverse.
  cut(stone,deep,diamond(0,.169,.161,.127),.77,.836,.015);
  cut(bronze,brass,diamond(0,.169,.122,.093),.819,.855,.01);
  cut(bronze,tarnish,diamond(0,.169,.087,.063),.853,.865,.006);
  cut(gem,glow,diamond(0,.169,.045,.037),.858,.873,.006);
  both(()=>{
    cut(stone,mist,[[.112,.168],[.214,.189],[.406,.187],[.323,.132],[.196,.127]],
      .777,.83,.009);
    cut(bronze,brass,[[.148,.165],[.223,.171],[.341,.17],[.293,.151],[.217,.151]],
      .829,.841,.004);
    cut(stone,teal,[[.364,.125],[.437,.178],[.493,.163],[.451,.133]],
      .785,.822,.008);
  });

  // A single hewn block behind the mask. Its silhouette widens into the temples.
  const backShape=[[-.456,.408],[-.585,.565],[-.62,.907],[-.597,1.258],[-.426,1.442],
    [-.15,1.513],[.032,1.532],[.412,1.445],[.592,1.231],[.616,.895],[.564,.549],[.427,.408]];
  cut(stone,slate,backShape,-.607,.008,.084);
  cut(stone,deep,[[-.408,.475],[-.49,.661],[-.532,1.088],[-.4,1.311],[0,1.41],
    [.401,1.313],[.522,1.056],[.468,.629],[.394,.475]],-.633,-.566,.035);
  // Reverse seal, a sun rising from two branches.
  turn([0,.94,-.616],PI,()=>{
    frame([0,0,0],X,Z,[0,-1,0],()=>{
      lathe(stone,teal,0,0,0,[[.328,-.006],[.361,.035],[.347,.068],[.324,.081],[.301,.051],[.301,.005]],32,null,true);
      lathe(bronze,brass,0,0,0,[[.268,.022],[.273,.031],[.269,.042],[.257,.041],[.253,.021]],32,null,true);
    });
    cut(stone,mist,[[0,-.266],[-.052,-.213],[-.017,-.104],[-.018,.055],[0,.09],[.018,.055],[.017,-.104],[.052,-.213]],.011,.071,.009);
    both(()=>{
      cut(stone,teal,[[0,-.151],[.136,-.087],[.211,.038],[.203,-.057],[.151,-.117],[0,-.194]],.019,.058,.01);
      cut(stone,mist,[[.018,-.083],[.043,.015],[.137,.091],[.124,-.009]],.018,.073,.014);
      cut(bronze,brass,diamond(.144,.134,.015,.025),.015,.04,.004);
    });
    cut(bronze,brass,diamond(0,.154,.074,.095),.014,.06,.009);
    cut(bronze,tarnish,diamond(0,.154,.043,.058),.054,.068,.005);
  });

  // Downturned owl mask and its layered stone pinions.
  const dome=(x,y)=>-.265*x*x-.055*(y-1.09)**2;
  cut(stone,deep,[[-.559,1.339],[-.412,1.434],[0,1.521],[.412,1.434],[.559,1.339],
    [.519,.95],[.406,.77],[0,.537],[-.409,.757],[-.534,.935]],-.212,.126,.036,dome);
  cut(stone,teal,[[-.475,1.345],[-.302,1.457],[0,1.569],[.302,1.457],[.475,1.345],
    [.419,1.209],[0,1.086],[-.419,1.209]],-.137,.179,.031,dome);
  both(sign=>{
    // Shoulder stone, a folded wing buttressing either cheek.
    cut(stone,slate,[[.396,.443],[.372,.949],[.544,1.026],[.721,.867],[.751,.602],[.647,.424]],-.46,.061,.058);
    cut(stone,deep,[[.518,.79],[.585,.876],[.681,.803],[.674,.696],[.59,.544],[.513,.668]],
      .015,.071,.014);
    cut(stone,teal,[[.531,.782],[.585,.843],[.657,.794],[.651,.696],[.59,.58],[.527,.684]],
      .066,.093,.013);
    cut(stone,mist,[[.569,.774],[.586,.803],[.623,.777],[.591,.662]],
      .088,.11,.006);
    turn([.612,.715,-.244],1.32,()=>{
      cut(stone,teal,[[-.215,.139],[-.135,.321],[.139,.333],[.215,.197],[.197,-.117],
        [.089,-.243],[-.144,-.201]],-.067,.097,.04);
      for(let i=0;i<3;i++) {
        const dx=i*.102-.067;
        const y=.188-i*.062;
        cut(stone,i===0?mist:slate,[[dx-.06,y],[dx,y+.066],[dx+.044,y+.025],
          [dx+.041,y-.123],[dx-.067,y-.221],[dx-.038,y-.09]],.064,.118+i*.006,.015);
      }
    });
    // Incised ear disks.
    turn([.548,1.11,-.104],.864,()=>{
      frame([0,0,0],X,Z,[0,-1,0],()=>{
        lathe(stone,deep,0,0,0,[[.191,-.13],[.213,.031],[.187,.106],[.171,.135]],16);
        lathe(stone,mist,0,0,0,[[.168,.11],[.177,.129],[.164,.16],[.13,.158],[.12,.135],[.12,.11]],16,null,true);
        lathe(bronze,brass,0,0,0,[[.151,.15],[.155,.16],[.145,.17],[.135,.165],[.134,.145]],16,null,true);
      });
      const spiral=[];
      for(let i=0;i<23;i++){
        const t=i/22,a=t*TAU*1.35,r=.016+.094*t;
        spiral.push([sin(a)*r,cos(a)*r,.143,.012+t*.009]);
      }
      sweep(stone,teal,spiral,6);
    });
    // Lower jaw feathers.
    cut(stone,teal,[[.347,1.005],[.55,1.11],[.514,.885],[.429,.733],[.363,.777]],
      -.037,.156,.022,dome);
    cut(stone,mist,[[.246,.977],[.429,1],[.398,.85],[.31,.674],[.206,.761]],
      .037,.181,.024,dome);
    cut(stone,pale,[[.085,1.013],[.318,.965],[.292,.819],[.16,.606],[.075,.714]],
      .059,.202,.029,dome);
    cut(stone,teal,[[.012,.951],[.203,.888],[.161,.749],[.034,.607],[.001,.634]],
      .077,.213,.017,dome);
    // Deep orbital cut and glowing almond-shaped eyes.
    cut(recess,ink,[[.041,1.12],[.213,1.254],[.475,1.258],[.462,1.078],[.354,.966],
      [.209,.925],[.077,.975]],.077,.192,.017,dome);
    cut(stone,mist,[[.089,1.016],[.217,.972],[.331,1.004],[.484,1.153],[.484,1.071],
      [.381,.955],[.218,.889],[.102,.942]],.136,.227,.016,dome);
    cut(bronze,tarnish,[[.107,1.085],[.249,1.122],[.409,1.198],[.369,1.078],[.301,1.023],
      [.199,1.006],[.121,1.037]],.171,.216,.012,dome);
    cut(gem,glow,[[.127,1.078],[.247,1.104],[.376,1.161],[.337,1.087],[.285,1.051],
      [.207,1.036],[.157,1.048]],.201,.23,.008,dome);
    // Brows are thick wide wedges with a second course at the temple.
    cut(stone,teal,[[.015,1.164],[.156,1.346],[.46,1.412],[.582,1.51],[.562,1.318],
      [.403,1.234],[.181,1.163],[.066,1.115]],-.036,.225,.026,dome);
    cut(stone,pale,[[.019,1.116],[.135,1.258],[.344,1.313],[.561,1.417],[.521,1.27],
      [.391,1.186],[.206,1.121],[.094,1.055]],.142,.281,.027,dome);
    cut(bronze,brass,[[.083,1.139],[.147,1.212],[.334,1.273],[.46,1.316],
      [.332,1.249],[.158,1.19]],.275,.29,.004,dome);
    cut(bronze,brass,diamond(.217,.824,.031,.069),.189,.218,.008,dome);

    // Curved, weathered antler-stone with bands worked around the root.
    const horn=[[.412,1.249,-.209,.165,.16,.52],[.522,1.338,-.195,.169,.165,.66],
      [.63,1.431,-.186,.154,.15,.78],[.705,1.542,-.168,.13,.131,.9],
      [.741,1.651,-.155,.112,.111,.99],[.736,1.752,-.129,.089,.092,1.08],
      [.701,1.851,-.092,.066,.063,1.14],[.643,1.949,-.044,.037,.039,1.21],
      [.588,2.017,.009,.005,.009,1.24]];
    const rings=sweep(stone,bone,horn,12);
    const ringAt=(t,r,k)=>{
      const i=Math.floor(t);
      return rings[i].map((q,j)=>{
        const p=lerp(q,rings[i+1][j],t-i),center=lerp(horn[i],horn[i+1],t-i);
        return shade(lerp(center,p,r),k);
      });
    };
    function cuff(m,col,a,b,r) {
      const path=[ringAt(a,.963,.59),ringAt(a+.04,r*.97,.83),ringAt(a+.09,r,.95),
        ringAt(b-.05,r,1),ringAt(b,r*.963,1.12),ringAt(b,.983,.78)];
      for(let i=1;i<path.length;i++)band(m,col,path[i-1],path[i]);
    }
    cuff(bronze,tarnish,.71,2.34,1.09);
    cuff(gold,brass,.77,1.06,1.153);
    cuff(gold,brass,2.058,2.362,1.126);
    cuff(bronze,brass,1.659,1.817,1.112);
    cuff(gold,brass,4.2,4.435,1.066);
    for(const i of [0,2,5,9]){
      const path=[];
      for(const t of [2.285,3,4,5,6,7])path.push([...ringAt(t,1.004,1)[i].slice(0,3),.0082*(7.55-t)/5]);
      sweep(stone,slate,path,5);
    }
  });
  // The beak has a broad bridge and a sharply projecting hooked tip.
  sweep(stone,pale,[[0,1.201,.188,.063,.072,.89],[0,1.118,.239,.098,.075,1.11],
    [0,1.012,.272,.108,.086,1.14],[0,.94,.296,.085,.083,1.06],
    [0,.844,.303,.05,.056,.87],[0,.776,.27,.009,.013,.72]],8,Z);
  both(()=>{
    sweep(recess,deep,[[.072,1.033,.309,.002],[.058,.991,.336,.009],[.054,.969,.347,.004]],6);
  });
  // Crown lock. Hammered bezel, tiny vaulted facets and a turquoise keystone.
  cut(stone,deep,diamond(0,1.362,.166,.226),.108,.245,.023);
  cut(bronze,brass,diamond(0,1.362,.144,.205),.211,.279,.014);
  cut(bronze,tarnish,diamond(0,1.362,.115,.164),.273,.29,.008);
  cut(gold,sun,diamond(0,1.362,.082,.126),.286,.305,.007);
  const crystal=[[0,1.467,.304,1.2],[-.066,1.362,.304,.82],[0,1.257,.304,.62],[.066,1.362,.304,.9]];
  cap(gem,glow,crystal,[0,1.367,.353,1.18]);

  // Folded leaf with a lighter raised vein and a long, curling tip.
  const greens=[0x4c9a4c,0x77b442,0x9bbf3d,0x76ac39,0x489760,0x2d8051];
  function leaf(base,vec,w,normal,col,bend=w*.7,heartShape=false) {
    const dir=unit(vec);
    const side=unit(cross(dir,normal)), n=unit(cross(side,dir));
    const rows=[];
    const twist=range(-.34,.34);
    const profile=heartShape?[[0,.01],[.09,.68],[.26,1],[.48,.89],[.7,.58],[1,.012]]:
      [[0,.012],[.22,.61],[.46,1],[.68,.82],[.86,.39],[1,.008]];
    for(const [t,width] of profile) {
      const center=add(add(base,mul(vec,t)),add(mul(n,sin(PI*t)*bend),mul(side,w*twist*t*t)));
      const loft=w*width;
      const k=.56+.74*t;
      const row=[-1,-.06,0,.06,1].map(s=>{
        let p=add(center,add(mul(n,loft*((1-abs(s))*.32+twist*s)),mul(side,s*loft)));
        if(heartShape && t===.09) p=add(p,mul(dir,-abs(s)*w*.35));
        return shade(p,k*(s===0?1.42:s<0?1.06:.9));
      });
      if(rows.length) for(let j=0;j<4;j++){
        const prev=rows.at(-1);
        quad(foliage,col,prev[j],prev[j+1],row[j+1],row[j]);
      }
      rows.push(row);
    }
  }

  // Turned bronze tazza with a hammered fluted calyx.
  const bz=.548;
  lathe(bronze,0x365954,0,0,bz,[[.221,.337,.65],[.243,.347],[.236,.371],[.207,.38],
    [.171,.39],[.141,.406],[.134,.419],[.166,.427]],32);
  lathe(gold,brass,0,0,bz,[[.236,.347],[.247,.353],[.246,.361],[.232,.367]],32,null,true);
  frame([0,-.036,0],X,Y,Z,()=>{
  lathe(gold,brass,0,0,bz,[[.137,.416],[.158,.419],[.158,.432],[.135,.436]],32,null,true);
  lathe(bronze,tarnish,0,0,bz,[[.128,.436,.65],[.216,.457,.79],[.284,.493,.91],
    [.338,.544,1.04],[.369,.603],[.385,.617],[.383,.643],[.348,.652],
    [.337,.6,.72],[.294,.549,.59],[.239,.51,.5],[.157,.493,.41]],48);
  lathe(gold,brass,0,0,bz,[[.357,.598],[.372,.591],[.38,.599],[.38,.608],[.363,.612]],48,null,true);
  lathe(gold,brass,0,0,bz,[[.371,.628],[.392,.628,.82],[.399,.639],[.398,.659,1.1],
    [.39,.667,1.2],[.348,.667,1.08],[.34,.658],[.343,.637,.71]],48,null,true);
  for(let i=0;i<16;i++) turn([0,0,bz],i*TAU/16,()=>{
    sweep(bronze,i%2?0xbf8341:brass,[[0,.447,.204,.017,.014],[0,.466,.255,.036,.017],
      [0,.497,.295,.049,.018],[0,.536,.338,.038,.017],[0,.576,.36,.009,.011]],6,Y);
    cut(bronze,tarnish,diamond(0,.646,.021,.02),.392,.406,.004);
  });
  // First fruits. A pale ochre blush brightens the shoulders of the red fruit.
  function apple(x,y,z,r,col,sign) {
    lathe(fruit,col,x,y,z,[[r*.28,-r*.78,.42],[r*.63,-r*.7,.55],[r*.86,-r*.4,.68],
      [r,0,.88],[r*.97,r*.44,1.13],[r*.75,r*.75,1.42],[r*.42,r*.84,1.32],[r*.16,r*.71,.81]],18,
      (rad,h,k,a)=>[rad*(1+.036*cos(5*a)),h*(1+.06*cos(5*a)),k]);
    sweep(bark,0x6e432b,[[x,y+.63*r,z,.011],[x+.11*r*sign,y+r,z,.009],[x+.29*r*sign,y+r*1.15,z,.006]],6);
    leaf([x+.13*r*sign,y+r*.98,z],[r*.96*sign,r*.1,r*.32],r*.36,[0,1,.38],0xa9be36,r*.25);
  }
  for(let i=0;i<8;i++) {
    const a=i*TAU/8+.15;
    leaf([0,.513,bz],[sin(a)*.34,.174+range(-.026,.023),cos(a)*.34],.079,Y,greens[i%6],.031);
  }
  apple(-.166,.627,.546,.115,0xde5812,-1);
  apple(.009,.626,.433,.129,0xe8a628,1);
  apple(.157,.613,.61,.113,0xdc4013,1);
  apple(-.053,.628,.697,.123,0xc52120,-1);
  apple(-.024,.721,.573,.098,0xd3371a,1);
  });

  function candle(x,z,r,h,c) {
    const y=.371;
    const phase=random()*TAU;
    const rim=a=>.005*sin(a*3+phase)+.003*cos(a*5);
    lathe(wax,c,x,y,z,[[r*1.15,.001,.62],[r*1.24,.005,.8],[r*1.14,.013,.94],[r,.015,1]],16,
      (rad,v,k,a)=>[rad*(1+.054*sin(a*5+phase)),v,k]);
    lathe(wax,c,x,y,z,[[r*.98,.005,.7],[r,h*.3,.83],[r*.99,h*.74,1],[r*.985,h-.021,1.1],
      [r*1.05,h-.01,1.19],[r*1.03,h,1.27],[r*.91,h+.005,1.34],[r*.68,h,1.35],[r*.5,h-.017,1.1]],20,
      (rad,v,k,a,j)=>[rad,v+(j>=3?rim(a):0),k]);
    for(let j=0;j<6;j++) {
      const a=phase+j*TAU/6, len=range(.24,.84)*min(r*2,h*.91),w=r*range(.105,.178);
      const path=[[.98,-.006,w*1.26],[1,-len*.4,w],[1.01,-len*.84,w*.74],[1.02,-len,w]];
      sweep(wax,c,path.map(([rr,hh,ww])=>[x+sin(a)*r*rr,y+h+hh,z+cos(a)*r*rr,ww]),7);
      oval(wax,c,[x+sin(a)*r*1.02,y+h-len,z+cos(a)*r*1.02],w,w*1.2,w,7,4);
    }
    const tip=y+h;
    sweep(recess,0x5c3422,[[x,tip-.022,z,.005],[x,tip+.014,z,.004],[x+.006,tip+.024,z,.003]],6);
    const s=r/.069,l=range(-.021,.021)*s;
    sweep(fire,0xff9319,[[x,tip+.012,z,.012*s],[x,tip+.034*s+.006,z,.029*s],
      [x+l*.25,tip+.066*s,z,.025*s],[x+l*.96,tip+.098*s,z,.012*s],
      [x+l*.7+.01,tip+.131*s,z,.001]]);
    sweep(heart,0xffdf76,[[x+.006,tip+.016,z+.012*s,.006*s],[x+.006,tip+.038*s,z+.021*s,.018*s],
      [x+l*.3+.006,tip+.061*s,z+.019*s,.012*s],[x+l*.7+.006,tip+.092*s,z+.011*s,.001]]);
  }
  candle(-.615,.286,.086,.385,0xefcb82);
  candle(-.721,.453,.074,.255,0xe9ad52);
  candle(-.536,.522,.061,.158,0xf5d597);
  candle(.606,.26,.081,.332,0xf1cf8a);
  candle(.756,.415,.076,.212,0xedb660);
  candle(.549,.503,.063,.142,0xe7a750);

  // The soft lichen grows over arrises and falls in little lobes.
  const grass=[0x4c852f,0x7c9e37,0x539230,0x66952f,0x82a435];
  function cushion(p,rx,ry,rz,count=8) {
    const col=grass[Math.floor(random()*grass.length)];
    const phase=TAU*random();
    let prev;
    for(const [height,radius,k] of [[-.87,.02,.41],[-.72,.64,.53],[-.27,.94,.7],[.12,1,.92],
      [.53,.86,1.04],[.87,.57,1.16],[1,.03,1.21]]) {
      const ring=list(16,a=>{
        const rad=radius*(1+.09*sin(3*a+phase)+.078*cos(5*a));
        return [p[0]+rx*rad*sin(a),p[1]+ry*(height+.13*rad*sin(a*4+phase)),p[2]+rz*rad*cos(a),k];
      });
      if(prev)band(moss,col,prev,ring);
      else cap(moss,col,ring,[p[0],p[1]-.88*ry,p[2],.4],true);
      prev=ring;
    }
    cap(moss,col,prev,[p[0],p[1]+ry,p[2],1.21]);
    for(let i=0;i<count;i++){
      const a=i*TAU/count+phase, s=range(.24,.58)*min(rx,rz);
      const l=range(-.34,.32), t=range(.39,.9);
      oval(moss,grass[(i+1)%5],[p[0]+rx*.79*sin(a),p[1]+ry*l,p[2]+rz*.83*cos(a)],
        s,min(ry*.86,s)*t*1.3,s,7,4,true,.9+.3*l);
    }
  }
  function spray(p,n,s,a=0,berries=false) {
    for(let i=0;i<n;i++){
      const b=a+2.52*i, h=range(.35,1.2), length=s*range(.71,1.28);
      const dir=mul(unit([sin(b),h,cos(b)]),length);
      leaf(p,dir,s*range(.125,.263),[sin(b)*-.34,1,cos(b)*-.34],greens[i%6],s*range(.1,.28));
    }
    if(berries)for(let i=0;i<3;i++) {
      const b=a+2.09*i;
      const end=add(p,mul([.264*sin(b),range(.51,.77),.264*cos(b)],s));
      sweep(bark,0x7d6426,[[...p,.006],[...end,.003]],5,X);
      oval(fruit,i===1?0xff9140:0xe64422,end,.113*s,.136*s,.113*s,9,5);
    }
  }
  function ivy(path,s,normal) {
    sweep(bark,0x6b6628,path.map((p,i)=>[...p,s*(.074-.037*i/path.length)]),7);
    for(let i=0;i<path.length-1;i++) {
      const a=path[i],b=path[i+1];
      const dir=unit(sub(b,a));
      const side=unit(cross(dir,normal));
      const r=i%2===0?1:-1,l=s*range(.83,1.25)*(1-.28*i/path.length);
      const vec=mul(add(add(mul(dir,.68),mul(side,r*.72)),mul(normal,.23)),l);
      leaf(lerp(a,b,.31),vec,l*.398,normal,greens[(i+2)%6],l*.114,true);
    }
  }
  cushion([-.12,1.513,-.211],.327,.093,.349,11);
  cushion([.201,1.474,-.283],.244,.092,.331,11);
  cushion([-.31,1.438,.014],.175,.065,.175);
  cushion([.273,1.451,.008],.13,.061,.172);
  spray([-.171,1.564,-.105],9,.216,.2,true);
  spray([.108,1.534,-.189],7,.14,-.3);
  spray([-.36,1.446,.057],6,.13,1.4);
  both(sign=>{
    cushion([.621,.905,-.273],.145,.096,.26);
    cushion([.687,.451,-.355],.144,.087,.246);
    cushion([.729,.31,-.463],.163,.061,.161);
    cushion([.822,.294,-.192],.143,.089,.236);
    cushion([.855,.288,.066],.105,.069,.204);
    cushion([.721,.28,.613],.133,.077,.117);
    cushion([.542,.297,.712],.148,.069,.139);
    cushion([.393,.286,.758],.104,.044,.078);
    cushion([.612,.204,-.631],.149,.057,.119);
    spray([.76,.343,-.326],8,.267,1.6,true);
    spray([.83,.302,.012],7,.221,.3);
    spray([.692,.34,.602],6,.174,1.2,sign===1);
    spray([.486,.323,.71],7,.146,.1,sign<0);
    spray([.388,.379,.174],8,.171,-.39);
    ivy([[.606,1.044,-.339],[.708,.987,-.312],[.743,.898,-.225],[.746,.791,-.211],
      [.752,.681,-.248],[.761,.576,-.286],[.767,.516,-.241],[.811,.412,-.247]],.134,X);
    ivy([[.685,.355,.587],[.726,.305,.712],[.771,.225,.765],[.722,.17,.807],
      [.639,.117,.841],[.587,.063,.837]],.098,[.45,.08,.91]);
  });
  ivy([[-.315,1.503,.097],[-.403,1.457,.144],[-.501,1.413,.189],[-.568,1.328,.161],
    [-.573,1.229,.114],[-.61,1.119,.089],[-.577,1.033,.099],[-.53,.957,.102]],.106,Z);
  turn([0,0,-.004],PI,()=>{
    cushion([-.234,1.411,.518],.228,.079,.119);
    ivy([[-.294,1.442,.543],[-.332,1.356,.591],[-.389,1.271,.628],[-.415,1.167,.634],
      [-.402,1.041,.633],[-.463,.915,.623],[-.441,.832,.61]],.128,Z);
    for(let i=-2;i<=2;i++){
      cushion([i*.201,.402,.628],.173,.059,.091);
      if(i!==0)spray([i*.204,.439,.64],6,.153,.34,i===2);
    }
  });
  for(const b of batches){
    if(!b.p.length) continue;
    const g=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    }
    g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    mesh.castShadow=mesh.receiveShadow=true;
    shrine.add(mesh);
  }
  return shrine;
}

