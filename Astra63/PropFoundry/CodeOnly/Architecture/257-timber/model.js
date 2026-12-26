import * as THREE from 'three';

// 목골 회벽 • a straight 4.00 x 3.00 x 0.20 m module. Butt the two
// half-posts against those of the next bay at x = +/-2. Floor line y = 0.
export const view = [.39,.225,1];

export function createProp() {
  const wall=new THREE.Group();
  wall.name='목골 회벽';
  const {sin,cos,PI,abs,pow,min,max,floor}=Math;
  const TAU=2*PI;
  const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t*t*t;
  let state=3297926;
  function rnd() { state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; }
  const range=(lo,hi)=>mix(lo,hi,rnd());
  function noise(nx,ny) {
    const field=Float32Array.from({length:nx*ny},rnd);
    return (u,v)=>{
      const x=(u+3)*nx,y=(v+3)*ny;
      const i=floor(x),j=floor(y),a=x-i,b=y-j;
      const x0=i%nx,x1=(i+1)%nx,y0=j%ny*nx,y1=(j+1)%ny*nx;
      const t=a*a*(3-2*a);
      return mix(mix(field[x0+y0],field[x1+y0],t),
        mix(field[x0+y1],field[x1+y1],t),b*b*(3-2*b));
    };
  }
  function texture(name,data,w,h,wrap=false) {
    const tex=new THREE.DataTexture(data,w,h,THREE.RGBAFormat);
    tex.name=name; tex.colorSpace=THREE.SRGBColorSpace;
    tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;
    if(wrap) tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.needsUpdate=true;
    return tex;
  }
  // The bands turn around small oval knots. The chipped lips to the dark
  // medullary lines make the old timber read from across a courtyard.
  function oak() {
    const w=640,h=192,data=new Uint8ClampedArray(4*w*h);
    const wobble=noise(7,6),grain=noise(7,41),patina=noise(11,18),fibre=noise(29,79);
    const knots=[[.146,.33,.036,.071],[.632,.59,.026,.043],[.833,.855,.041,.058],[.427,.142,.041,.047]];
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const u=i/w,v=j/h;
      let y=v+.071*wobble(u,v)+.012*patina(u,v);
      let swirl=0;
      for(const [x0,y0,rx,ry] of knots) {
        const x=(u-x0)/rx,b=(v-y0)/ry;
        const d=x*x+b*b;
        if(d>7) continue;
        y+=.75*ry*b*(1-d/7)**3;
        if(d<2.6) swirl+=(1-d/2.6)*(.31*cos(10*d)-.28);
      }
      const line=grain(u,y),fleck=fibre(u,y),patch=patina(u,y);
      const contour=sin(y*TAU*25+1.3*line+1.7*patch);
      const crack=pow(sat(contour),14)*sat(2.4*patch-.45);
      const t=.75+.29*line+.13*patch+.10*fleck-.26*crack+.042*contour+swirl;
      const k=(j*w+i)*4;
      data[k]=91*t+9*patch;data[k+1]=51*t+8*patch;data[k+2]=31*t+7*patch;data[k+3]=255;
    }
    return texture('Old oak • split grain and pin knots',new Uint8Array(data.buffer),w,h,true);
  }

  const sill=.219,rail=.949,railTop=1.104,lintel=2.770,post=.110,jamb=1.872;
  const lo=t=>[cubic(.372,.699,1.28,jamb,t),cubic(railTop,1.551,2.083,2.480,t)];
  const hi=t=>[cubic(.127,.511,1.146,jamb,t),cubic(railTop,1.745,2.328,2.716,t)];
  function brace(t,s) {
    const l=lo(t),r=hi(t);
    return [mix(l[0],r[0],s),mix(l[1],r[1],s)];
  }
  function edgeAtY(y,edge) {
    let a=0,b=1;
    for(let i=0;i<11;i++) {
      const t=(a+b)*.5;
      if(edge(t)[1]<y) a=t; else b=t;
    }
    return edge((a+b)*.5)[0];
  }
  function limewash() {
    const w=768,h=576,paint=new Uint8ClampedArray(w*h*4);
    const mortar=noise(8,6),trowel=noise(29,34),sand=noise(102,93),wash=noise(16,12);
    for(let j=0;j<h;j++) {
      const y=j/h*3;
      const a=edgeAtY(y,hi),b=edgeAtY(y,lo);
      for(let i=0;i<w;i++) {
        const u=i/w,v=j/h,x=abs(u*4-2);
        const lime=mortar(u,v),p=trowel(u,v),q=sand(u,v),r=wash(u,v);
        const s=sat((q-.6)*3)*.027;
        const front=y>railTop;
        let gap=min(x-post,jamb-x,front?min(lintel-y,y-railTop):min(y-sill,rail-y));
        if(front&&y<=2.717) gap=min(gap,.67*max(a-x,x-b));
        if(!front) gap=min(gap,abs(x-.987)-.07);
        const d=max(0,gap-.004);
        const dust=pow(sat(1-d/.146),2)*(.29+.23*r+.09*p);
        const soot=pow(sat(1-d/.039),2)*.35;
        const age=sat(1-y/.82)*(.13+.45*lime+.22*p);
        const spot=sat((dust+soot+age)*(.84+.32*q)+.076*(.64-r));
        const mottled=(lime-.5)*14+(p-.5)*8+(q-.5)*5-s*80+(rnd()-.5)*3;
        const k=(j*w+i)*4;
        paint[k]=221-63*spot+mottled;
        paint[k+1]=204-75*spot+mottled;
        paint[k+2]=170-71*spot+mottled;
        paint[k+3]=255;
      }
    }
    // Small worn pockets in the outer lime coat, with an exposed ochre
    // undercoat and a sliver of pale material along the fractured edge.
    function chip(x,y,rx,ry) {
      const phase=TAU*rnd();
      for(let j=floor((y-ry*1.4)*192);j<(y+ry*1.4)*192;j++) {
        for(let i=floor((2+x-rx*1.4)*192);i<(2+x+rx*1.4)*192;i++) {
          const px=(i/192-2-x)/rx,py=(j/192-y)/ry,a=Math.atan2(py,px);
          const d=Math.hypot(px,py)+.11*sin(5*a+phase)+.065*sin(11*a)+.035*sin(17*a+phase);
          if(d>1.03) continue;
          const f=d>.867?(py>0?-26:24):range(-6,6);
          const k=(j*w+i)*4;
          paint[k]=162+f; paint[k+1]=123+f; paint[k+2]=87+f;
        }
      }
    }
    chip(-1.622,.234,.126,.065);chip(-1.514,.258,.043,.025);
    chip(.131,1.848,.039,.097);chip(.156,1.897,.024,.034);
    chip(1.786,1.109,.076,.043);chip(.433,2.767,.068,.045);
    function stroke(path,thick) {
      for(let a=1;a<path.length;a++) {
        const [x1,y1]=path[a-1],[x2,y2]=path[a];
        const n=Math.ceil(Math.hypot(x2-x1,y2-y1)*275);
        for(let j=0;j<=n;j++) {
          const fx=(mix(x1,x2,j/n)+2)*192,fy=mix(y1,y2,j/n)*192;
          const r=thick*(1-(a-1+j/n)/path.length);
          for(let y=floor(fy)-2;y<=fy+2;y++) for(let x=floor(fx)-2;x<=fx+2;x++) {
            const k=(w*y+x)*4,d=Math.hypot(x-fx,y-fy);
            const f=sat(r+.65-d);
            for(let t=0;t<3;t++) paint[k+t]=mix(paint[k+t],[101,73,47][t],f*.78);
          }
        }
      }
    }
    stroke([[-1.628,.24],[-1.594,.320],[-1.558,.342],[-1.536,.396],[-1.491,.416],[-1.492,.440],[-1.441,.485]],1.27);
    stroke([[-1.540,.39],[-1.59,.398],[-1.632,.435]],.74);
    stroke([[.139,1.862],[.205,1.898],[.246,1.877],[.289,1.889],[.314,1.863]],1.08);
    stroke([[.432,2.769],[.452,2.698],[.485,2.675],[.477,2.636],[.514,2.612],[.539,2.553]],1.03);
    stroke([[1.864,1.76],[1.808,1.731],[1.79,1.698],[1.736,1.692]],.9);
    return texture('Warm limewash • rubbed corners and daub',new Uint8Array(paint.buffer),w,h);
  }

  const batches=[];
  function surface(name,roughness,map=null) {
    const material=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true});
    const b={material,p:[],c:[],uv:[],idx:[]};batches.push(b);return b;
  }
  const oakMap=oak();
  const wood=surface('Hewn dark oak beams',.79,oakMap);
  const walls=surface('Pale lime plaster',.96,limewash());
  const pegs=surface('Driven oak pegs and end grain',.83);
  const point=(b,x,y,z,u,v,c)=>{
    b.p.push(x,y,z);b.uv.push(u,v);
    if(typeof c==='number') b.c.push(c,c,c); else b.c.push(c.r,c.g,c.b);
    return b.p.length/3-1;
  };
  function quad(b,a,c,d,e,flip) {
    if(flip) b.idx.push(a,d,c,c,d,e); else b.idx.push(a,c,d,c,e,d);
  }
  for(const sign of [-1,1]) {
    const nx=47,ny=36;
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const x=mix(-1.917,1.917,i/nx),y=mix(.138,2.825,j/ny);
      const z=.0605+.0024*cos(5*x+4*y)+.002*sin(7*y+3*x)+range(-.0019,.0019);
      const k=point(walls,x,y,z*sign,x*sign/4+.5,y/3,1);
      if(i&&j) quad(walls,k-nx-2,k-nx-1,k-1,k,sign<0);
    }
  }

  // A piece of squared oak, including the sawn ends, a worn arris on all
  // four long edges, and a slight variation in the angle of the axe cuts.
  function beam(fn,w,d,len,value,reverse=false,straight=false) {
    const n=Math.ceil(len/.125);
    const a=range(0,1),b=range(0,1),seed=range(0,TAU);
    const ts=[0,.008/len];
    for(let i=1;i<n;i++) ts.push(i/n);
    ts.push(1-.008/len,1);
    const rings=ts.map((t,i)=>{
      const end=i===0||i===ts.length-1;
      const bevel=.012+.003*sin(t*16+seed)+range(-.002,.002);
      const inner=end?.004:0;
      const rim=bevel/w;
      const wave=straight?0:.003*sin(13*t+seed)*sin(t*PI);
      const W=1-inner/w,other=1-W,D=d-inner;
      const profile=[
        [W,-D+bevel,.64],[W,D-bevel,.76],[W-rim,D,1.29],[other+rim,D,1.04],
        [other,D-bevel,.79],[other,-D+bevel,.56],[other+rim,-D,1.17],[W-rim,-D,1.06]
      ];
      return profile.map(([s,z,k])=>{
        const [x,y]=fn(t,s+wave/w);
        const shade=(end?.70:1)*value*(.972+.063*sin(t*19+seed)+range(-.025,.025))*k;
        return [x,y,z,a+t*len/2.64,b+(w*s+.44*z)/.627,shade];
      });
    });
    for(let k=0;k<8;k++) {
      const l=(k+1)%8;
      for(let i=0;i<ts.length;i++) {
        const p=rings[i][k],q=rings[i][l];
        const cur=point(wood,...p);
        point(wood,...q);
        if(i) quad(wood,cur-2,cur-1,cur,cur+1,reverse);
      }
    }
    for(const [ring,first] of [[rings[0],true],[rings[rings.length-1],false]]) {
      const off=wood.p.length/3;
      for(const [x,y,z] of ring) point(wood,x,y,z,a+x+y,b+z,.66*value);
      for(let i=1;i<7;i++) {
        if(first!==reverse) wood.idx.push(off,off+i+1,off+i);
        else wood.idx.push(off,off+i,off+i+1);
      }
    }
  }
  function beamX(x0,x1,y0,y1,d,k) {
    beam((t,s)=>[mix(x0,x1,t),mix(y0,y1,s)],y1-y0,d,x1-x0,k,false,true);
  }
  function beamY(x0,x1,y0,y1,d,k,straight=true) {
    beam((t,s)=>[mix(x1,x0,s),mix(y0,y1,t)],x1-x0,d,y1-y0,k,false,straight);
  }
  beamX(-2,2,0,sill,.096,.76); beamX(-2,2,lintel,3,.096,.95);
  beamY(-post,post,sill,lintel,.096,1.01,false);
  for(const sign of [-1,1]) {
    beamY(sign<0?-2:jamb,sign<0?-jamb:2,sill,lintel,.096,.87);
    beamX(sign<0?-jamb:post,sign<0?-post:jamb,rail,railTop,.091,.958);
    beamY(sign*.987-.07,sign*.987+.07,sill,rail,.089,.89,false);
    beam((t,s)=>{
      const [x,y]=brace(t,s); return [x*sign,y];
    },.191,.085,2.182,sign===1?1.12:1.008,sign<0);
  }

  // Shallow end-grain pins sit just proud of the timbers. Their dark sockets
  // remain legible when the module is used on the upper storey of a house.
  function pin(x,y,z,r) {
    const n=10,a0=rnd()*PI,k=range(.83,1.04);
    for(const side of [-1,1]) {
      let prev;
      for(const [s,h,hex] of [[1.21,.0004,0x351d18],[.979,.001,0x472919],
          [.883,.0034,0xcc9558],[.758,.004,0xa4703e],[.585,.004,0x8b5330]]) {
        const first=pegs.p.length/3;
        for(let i=0;i<n;i++) {
          const a=a0+TAU*i/n,c=new THREE.Color(hex).multiplyScalar(k*(1+.095*sin(a*3)));
          point(pegs,x+r*s*cos(a),y+r*s*sin(a),side*(z+h),.5+s*.4*cos(a),.5+s*.4*sin(a),c);
          if(prev!==undefined) {
            const j=(i+1)%n;
            quad(pegs,prev+i,prev+j,first+i,first+j,side<0);
          }
        }
        prev=first;
      }
      const center=point(pegs,x,y,side*(z+.004),.5,.5,new THREE.Color(0xab7042));
      for(let j=0;j<n;j++) {
        if(side===1) pegs.idx.push(prev+j,prev+(j+1)%n,center);
        else pegs.idx.push(prev+(j+1)%n,prev+j,center);
      }
    }
  }
  for(const sign of [-1,1]) {
    for(const y of [.119,2.878]) {
      pin(sign*1.922,y,.096,.021);pin(sign*.054,y,.096,.021);
    }
    pin(sign*1.937,1.031,.096,.0205);
    pin(sign*.987,1.019,.091,.021);
    pin(sign*.986,.136,.096,.0187);
    pin(sign*.054,1.035,.096,.0195);
    for(const t of [.054,.948]) {
      const [x,y]=brace(t,.52); pin(sign*x,y,.085,.021);
    }
  }
  for(const batch of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(batch.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    g.setIndex(batch.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,batch.material);mesh.name=batch.material.name;wall.add(mesh);
  }
  return wall;
}
