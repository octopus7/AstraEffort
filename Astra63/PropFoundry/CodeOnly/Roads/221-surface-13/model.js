import * as THREE from 'three';

// 4 m of riverside stone balustrade. Place the sole on the sidewalk with
// its centreline 0.25 m in from the bridge edge. Flush ends at x = +/-2.
export const view=[.65,.33,1];

export function createProp() {
  const model = new THREE.Group();
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 2211879;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Tileable mineral mottling, in stone space. Separate seed from the block layout.
  function mineral() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d'), im = ctx.createImageData(256,256);
    let n = 2211879;
    for (let y=0; y<256; ++y) for (let x=0; x<256; ++x) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const a=x*pi/128, b=y*pi/128, t=n/4294967296;
      const cloud = 4*sin(3*a+sin(6*b)+2*b) + 4*sin(8*b+3*cos(4*a))+3*cos(13*a+7*b+sin(9*b));
      const v = 235+cloud+22*(t-.5)-(t<.04?26:0), i=(y*256+x)*4;
      im.data[i]=v; im.data[i+1]=v; im.data[i+2]=v-.15*cloud; im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    const map = new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  const grain = mineral(), batches = [];
  function finish(name,roughness,metalness=0,map=grain) {
    const m = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map});
    const part = {m,p:[],uv:[],c:[]};
    batches.push(part);
    return part;
  }
  function tint(hex,lum=1) {
    return new THREE.Color(hex).multiplyScalar(lum);
  }
  const choose = (colors,variation=.12) => tint(colors[Math.floor(rand()*colors.length)],1+(rand()-.5)*variation);
  const front=(x,y,z)=>[x,y,z], up=(x,y,z)=>[x,z,-y];
  function face(m,c,p,scale=1) {
    const a=p[0], b=p[1], d=p[2];
    const i=b[0]-a[0], j=b[1]-a[1], k=b[2]-a[2], l=d[0]-a[0], n=d[1]-a[1], o=d[2]-a[2];
    const nx=Math.abs(j*o-k*n), ny=Math.abs(k*l-i*o), nz=Math.abs(i*n-j*l);
    const u=nx>ny && nx>nz?2:0, v=ny>=nx && ny>nz?2:1;
    function put(q) {
      m.p.push(...q);
      m.uv.push(q[u]*.81,q[v]*.81);
      m.c.push(c.r*scale,c.g*scale,c.b*scale);
    }
    for(let r=2;r<p.length;++r) {
      put(a); put(p[r-1]); put(p[r]);
    }
  }
  function join(m,c,a,b,lum=1) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(m,c,[a[i],a[j],b[j],b[i]],lum);
    }
  }
  // Offset the cap along the two meeting edge normals to preserve bevel width.
  function solid(m,c,points,z0,z1,bevel=0,frame=front) {
    const len=points.length;
    if (points.reduce((a,[x,y],i)=>a+x*points[(i+1)%len][1]-y*points[(i+1)%len][0],0)<0)
      points=points.slice().reverse();
    const ring = (z,inset)=>points.map(([x,y],i)=>{
      if(!inset) return frame(x,y,z);
      const [u,v]=points[(i+len-1)%len], [s,t]=points[(i+1)%len];
      const l=Math.hypot(x-u,y-v), r=Math.hypot(s-x,t-y);
      const a=(v-y)/l, b=(x-u)/l, d=(y-t)/r, e=(s-x)/r;
      const shift=inset/Math.max(.32,1+a*d+b*e);
      return frame(x+(a+d)*shift,y+(b+e)*shift,z);
    });
    const a=ring(z0,bevel), b=ring(z1,bevel);
    face(m,c,a.slice().reverse()); face(m,c,b);
    if(bevel>0) {
      const low=ring(z0+bevel,0), high=ring(z1-bevel,0);
      join(m,c,a,low,1.06); join(m,c,low,high); join(m,c,high,b,1.06);
    } else join(m,c,a,b);
  }
  function rect(x,y,w,h) {
    return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  }
  function block(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,y,w,h),z-d/2,z+d/2,b);
  }
  function tile(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,-z,w,d),y-h/2,y+h/2,b,up);
  }
  function round(m,c,x,y,r,lo,hi,sides=12,b=0,frame=front) {
    const pts=Array.from({length:sides},(_,i)=>{
      const a=2*pi*(i+.5)/sides;
      return [x+r*cos(a),y+r*sin(a)];
    });
    solid(m,c,pts,lo,hi,b,frame);
  }
  function assemble() {
    for(const {m,p,c,uv} of batches) if(p.length) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      model.add(mesh);
    }
    return model;
  }

  model.name='Customs quay • stone balustrade';
  const granite=finish('Moss-grey granite sill',.92);
  const dressed=finish('Aged buff sandstone',.9);
  const fine=finish('Turned limestone',.78);
  const metal=finish('Verdigris cast bronze',.45,.52,null);
  const brass=finish('Polished relief brass',.41,.65,null);
  const base=['#747d77','#758281','#727674','#838583'];
  const courses=['#b09777','#b7976c','#b2997c','#b39e84','#b1946c'];
  const carved=['#d8c29b','#d4b58b','#d7bc97','#c9b597','#d3b691'];
  const under=tint('#907656'), pale=tint('#d7bd93'), rim=tint('#c6aa80');
  const dark=tint('#254f4b'), teal=tint('#35736c'), gold=tint('#d79c4f'), brown=tint('#8e5932');

  // Turned vases, each with square abacus, torus foot, narrow fillets,
  // swelling bowl, long cove and rolled stone collar.
  function spindle(x) {
    const c=choose(carved,.085), d=c.clone().multiplyScalar(.9);
    tile(dressed,d,x,.269,0,.212,.065,.214,.01);
    tile(fine,c,x,.828,0,.199,.067,.203,.009);
    const profile=[
      [.297,.089],[.303,.097],[.316,.098],[.324,.089],[.329,.073],
      [.337,.071],[.351,.055],[.369,.054],[.383,.059],[.39,.071],[.402,.073],
      [.409,.068],[.422,.088],[.443,.101],[.466,.104],[.496,.096],
      [.531,.081],[.568,.063],[.608,.052],[.652,.046],[.681,.047],[.692,.05],
      [.696,.059],[.704,.061],[.713,.057],[.716,.05],[.736,.05],[.749,.057],
      [.763,.074],[.772,.088],[.789,.089],[.801,.072]
    ];
    let prev;
    for(const [y,r] of profile) {
      const ring=Array.from({length:16},(_,i)=>{
        const a=(i+.5)*pi/8;
        return [x+r*cos(a),y,-r*sin(a)];
      });
      if(prev) join(fine,(y>=.329&&y<.35)||(y>.713&&y<=.736)?d:c,prev,ring);
      prev=ring;
    }
  }
  // Raise and lower courses on alternate beds to break the stone joints.
  for(const side of [-1,1]) {
    const a=.218, b=1.692;
    function run(m,swatch,n,y,h,depth,bevel) {
      for(let i=0;i<n;i++) {
        const w=(b-a)/n;
        tile(m,choose(swatch),side*(a+(i+.5)*w),y,0,w-.002,h,depth,bevel);
      }
    }
    run(granite,base,3,.061,.122,.353,.012);
    run(dressed,courses,2,.149,.062,.307,.009);
    run(fine,carved,3,.208,.068,.345,.014);
    for(let j=0;j<5;j++) spindle(side*(.381+.286*j));
    run(dressed,courses,2,.874,.055,.235,.008);
    run(fine,carved,3,.922,.054,.263,.008);
    run(dressed,courses,2,.953,.028,.291,.006);
    run(fine,carved,3,1.01,.094,.339,.019);
    // Teal drip moulding let into the inner edge of the stone rail.
    tile(metal,dark,side*.952,.952,0,1.41,.016,.299,.004);
  }

  function pyramid(x,h,w,d,small,rise,c) {
    const ring=(ws,ds,y)=>rect(x,0,ws,ds).map(([u,v])=>up(u,v,y));
    const a=ring(w,d,h), b=ring(w-small,d-small,h+rise);
    join(fine,c,a,b); face(fine,c,b); face(fine,c,a.slice().reverse());
  }
  function pier(x,large) {
    const w=large?.52:.368, d=large?.476:.401, shoulder=large?1.081:1.017;
    function course(m,c,start,end,inset,b=.011) {
      tile(m,c,x,(start+end)/2,0,w-inset,end-start,d-inset,b);
    }
    course(granite,choose(base),0,.134,0,.013);
    course(granite,tint('#8c8c78'),.13,.177,.029);
    pyramid(x,.177,w-.042,d-.042,.048,.049,rim);
    course(fine,pale,.22,.273,.066);
    course(dressed,choose(courses),.269,shoulder-.053,.087);
    // Panel margins and the recessed, channel-cut face under each badge.
    for(const side of [-1,1]) {
      const frontZ=side*(d-.087)/2;
      const faceWidth=w-.134, h=shoulder-.409;
      const y=.5*(shoulder+.21);
      block(dressed,rim,x,y,frontZ,faceWidth,h,.025,.008);
      block(dressed,under,x,y,frontZ+side*.011,faceWidth-.047,h-.053,.016,.005);
      block(fine,large?pale:choose(carved),x,y,frontZ+side*.017,faceWidth-.066,h-.077,.013,.004);
      if(!large) {
        for(let i=-1;i<=1;i++) {
          const u=x+i*.041;
          block(dressed,rim,u,y,frontZ+side*.024,.019,h-.165,.014,.004);
        }
      }
    }
    course(dressed,under,shoulder-.059,shoulder-.021,.076,.006);
    course(fine,pale,shoulder-.023,shoulder+.01,.043,.007);
    course(dressed,rim,shoulder+.009,shoulder+.057,.071,.006);
    course(fine,pale,shoulder+.055,shoulder+.131,0,.012);
    pyramid(x,shoulder+.128,w-.033,d-.033,large?.154:.126,large?.075:.052,choose(carved));
    if(large) {
      course(metal,dark,shoulder+.20,shoulder+.226,.164,.007);
      course(metal,teal,shoulder+.224,shoulder+.247,.191,.006);
      pyramid(x,shoulder+.246,w-.21,d-.21,.135,.045,rim);
    }
  }
  pier(0,true);
  for(const sign of [-1,1]) pier(1.816*sign,false);
  // Raised anchor relief on matching roundels, facing the street and water.
  const cy=.645;
  function disk(m,c,x,y,r,z,b=0,sides=32) {
    for(const sign of [-1,1])
      round(m,c,x,y,r,sign===1?z-.021:-z,sign===1?z:-z+.021,sides,b);
  }
  disk(metal,dark,0,cy,.198,.235,.005);
  disk(brass,brown,0,cy,.183,.242,.004);
  disk(brass,gold,0,cy,.176,.247,.003);
  disk(metal,teal,0,cy,.166,.249,.004);
  disk(metal,dark,0,cy,.145,.251,.004);
  for(let k=0;k<12;k++) {
    const a=k*pi/6;
    disk(brass,gold,.155*cos(a),cy+.155*sin(a),.0064,.253,0,8);
  }
  for(const y of [.41,.88]) {
    disk(metal,teal,0,y,.019,.224,.003,8);
    disk(brass,gold,0,y,.011,.231,.002,6);
  }
  disk(brass,gold,0,cy+.097,.027,.264,.003,16);
  disk(metal,dark,0,cy+.097,.013,.266,.001,16);
  for(const faceZ of [-1,1]) {
    const stamp=(points,b=.0015)=>solid(brass,gold,points.map(([u,v])=>[u,v+cy]),faceZ===1?.249:-.262,faceZ===1?.262:-.249,b);
    stamp([[-.013,-.099],[.013,-.099],[.009,.077],[-.009,.077]]);
    stamp(rect(0,.051,.128,.019));
    for(const side of [-1,1]) {
      const arc=(k,r)=>[side*r*sin(k*.191),.014-r*cos(k*.191)];
      for(let j=0;j<5;j++) stamp([arc(j,.087),arc(j,.112),arc(j+1,.112),arc(j+1,.087)],0);
      stamp([[side*.056,-.039],[side*.111,-.008],[side*.095,-.077]],.002);
    }
  }
  return assemble();
}
