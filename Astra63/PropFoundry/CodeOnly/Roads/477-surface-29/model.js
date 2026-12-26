import * as THREE from 'three';

// 4 x 4 m bridge approach. Carriageway is 3 m between the kerbs.
// Entry x = -2, y = 0. Exit x = 2, y = 0.5. Grade 1 in 8.
// Repeat at (+4, +0.5, 0) over rising ground. Shoulders stand 80 mm proud.
export const view=[-.57,.415,1];

export function createProp() {
  const model = new THREE.Group();
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 4771896;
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
    let n = 4771896;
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

  model.name='Stone bridge approach • chevron setts';
  const worn=finish('Worn granite paving and wheel runners',.77), base=finish('Salt-stained rubble and lime bedding',.95);
  const wall=finish('Pitch-faced sandstone',.93), caps=finish('Dressed limestone copings',.79);
  const metal=finish('Green oil paint on wrought iron',.44,.37,null), brass=finish('Hammered brass hardware',.41,.65,null);
  const grate=finish('Blackened cast iron grating',.78,.18,null);
  const pave=['#777d7b','#828786','#878d8c','#8c8c87','#808585','#878684'];
  const grey=['#69716e','#747975','#707b77','#707573'];
  const track=['#aaa89b','#aaa596','#aaa495','#a9a797'];
  const sandstone=['#bc9e78','#ba9d75','#b69871','#bba17f','#b99870'];
  const cream=['#ceaf86','#dbc099','#d3b995','#d7b993'];
  const dark=tint('#565953'), buff=tint('#c3a27a'), light=tint('#d8c09b'), recess=tint('#856b50');
  const iron=tint('#234847'), ridge=tint('#366962'), accent=tint('#d0984f'), gutter=tint('#29332f');
  const grade=x=>(x+2)/8;
  const bank=(x,y,z)=>[x,grade(x)+y,z];
  const inclined=(x,y,z)=>[x,grade(x)+z,-y];
  // Below grade the setting bed tapers into the stone threshold at the toe.
  const paving=(x,y,z)=>[x,grade(x)+z*(z<0?Math.min(1,(x+2)*1.24):1),-y];
  function sett(m,c,x,z,w,d,h=.061,b=.008,y=0) {
    solid(m,c,rect(x,-z,w,d),y-h,y,b,paving);
  }
  function slope(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,-z,w,d),y-h/2,y+h/2,b,inclined);
  }
  solid(base,dark,[[-2,0],[1.978,0],[1.978,.474]],-1.982,1.982);
  // Stretcher beds beneath the approach. The leading stone of every row
  // is triangular, hand cut to meet the grade.
  for(const side of [-1,1]) {
    const ext=(a,b)=>side===1?[a,b]:[-b,-a];
    for(let i=0;i<3;i++) {
      const y=i*.154, start=-2+8*y, end=start+1.232;
      const z0=1.947,z1=2.005;
      solid(base,choose(grey),[[start+.016,y],[end+.035,y],[end+.035,y+.154]],...ext(z0,z1),.006);
      const n=Math.max(1,Math.ceil((2-end)/.59)), w=(2-end-.035)/n;
      for(let k=0;k<n;k++) {
        block(base,choose(grey),end+.035+w*(k+.5),y+.077,side*1.976,w-.003,.152,.058,.01);
      }
    }
  }
  for(let i=0;i<7;i++)
    for(let j=0;j<3;j++) {
      const w=3.892/7;
      solid(base,choose(grey),rect(-1.946+w*(i+.5),.078+j*.154,w-.004,.152),1.957,2,.008,(u,v,t)=>[t,v,-u]);
    }

  // A cast slotted cross-drain intercepts runoff before the first row of setts.
  for(let i=0;i<6;i++) {
    const z=-1.25+i*.5;
    sett(grate,gutter,-1.888,z,.218,.497,.032,.006,-.002);
    for(const dz of [-.225,.225]) sett(grate,iron,-1.89,z+dz,.208,.035,.021,.004,.001);
    for(const dx of [-.089,.089]) sett(grate,iron,-1.89+dx,z,.028,.489,.019,.003,.001);
    for(let j=0;j<7;j++)
      sett(grate,ridge,-1.89,z-.18+j*.06,.156,.025,.019,.003,.001);
  }
  // Chevron paving gives a transverse bite. A contrasting, smoother pair
  // of granite runners picks up the polished trails of wagon wheels.
  function crop(poly,x,greater) {
    const out=[];
    const pass=p=>greater?p[0]>=x:p[0]<=x;
    for(let i=0;i<poly.length;i++) {
      const a=poly[i], b=poly[(i+1)%poly.length];
      if(pass(a)) out.push(a);
      if(pass(a)!==pass(b)) out.push([x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])]);
    }
    return out;
  }
  for(const side of [-1,1]) {
    const rows=[[0,.334],[.334,.667],[.909,1.143],[1.143,1.374]];
    for(const [a,b] of rows) {
      for(let j=-3;j<19;j++) {
        const x=-1.777+.21*j;
        const p=(u,z)=>[x+u+z*.401,-z*side];
        let poly=[p(.002,a+.002),p(.208,a+.002),p(.208,b-.002),p(.002,b-.002)];
        poly=crop(crop(poly,-1.777,true),2,false);
        if(poly.length<3) continue;
        const shortest=Math.min(...poly.map(([x,y],i)=>{
          const p=poly[(i+1)%poly.length];
          return Math.hypot(p[0]-x,p[1]-y);
        }));
        solid(worn,choose(pave),poly,-.06,0,Math.min(.008,shortest*.15),paving);
      }
    }
    for(let i=0;i<7;i++)
      sett(worn,choose(track),-1.779+(i+.5)*3.779/7,.788*side,3.779/7-.004,.238,.059,.01);
    for(let i=0;i<12;i++)
      sett(worn,choose(grey),-1.779+(i+.5)*3.779/12,1.437*side,3.779/12-.003,.123,.048,.007,-.006);
    // Wide pale kerbstones, inner footway and a battered outer stringcourse.
    for(let j=0;j<8;j++) {
      const x=-1.75+.5*j;
      sett(caps,choose(cream),x,1.572*side,.495,.144,.115,.012,.08);
      sett(wall,choose(sandstone),x,1.82*side,.497,.349,.126,.011,.079);
      slope(wall,choose(sandstone),x,.143,1.86*side,.497,.141,.217,.009);
    }
    for(let j=0;j<7;j++) {
      slope(caps,choose(cream),-2+4*(j+.5)/7,.249,1.86*side,4/7-.003,.081,.266,.013);
    }
  }

  for(const side of [-1,1]) {
    const z=side*1.862;
    // The newels are plumb, bedded on a raking shoe and capped level.
    for(const sign of [-1,1]) {
      const x=1.816*sign, h=grade(x);
      slope(wall,buff,x,.201,z,.364,.248,.346,.012);
      tile(caps,light,x,h+.343,z,.333,.079,.321,.01);
      tile(wall,choose(sandstone),x,h+.548,z,.277,.361,.273,.013);
      for(const dz of [-1,1]) {
        const s=z+.138*dz;
        block(wall,recess,x,h+.55,s,.169,.23,.019,.007);
        block(caps,light,x,h+.55,s+dz*.008,.145,.207,.022,.005);
        const diamond=[[x-.048,h+.55],[x,h+.478],[x+.048,h+.55],[x,h+.622]];
        solid(metal,iron,diamond,s+dz*.024-.009,s+dz*.024+.009,.004);
        round(brass,accent,x,h+.55,.022,s+dz*.03-.007,s+dz*.03+.007,8,.003);
      }
      tile(caps,light,x,h+.738,z,.317,.05,.311,.01);
      tile(wall,buff,x,h+.796,z,.294,.076,.287,.009);
      tile(caps,light,x,h+.856,z,.363,.08,.344,.013);
      const r=(w,y)=>rect(x,-z,w,w-.013).map(([u,v])=>up(u,v,h+y));
      const a=r(.318,.894),b=r(.202,.955);
      join(caps,light,a,b); face(caps,light,b); face(caps,light,a.slice().reverse());
    }
    // Twin flats cross between each pair of upright stanchions, one on
    // either side of a bolted boss. The cap is a sloping half-round rail.
    slope(metal,iron,0,.344,z,3.36,.066,.079,.009);
    slope(metal,iron,0,.75,z,3.38,.066,.081,.008);
    slope(metal,ridge,0,.795,z,3.38,.049,.109,.013);
    for(let i=0;i<=5;i++) {
      const x=-1.67+i*.668;
      slope(metal,iron,x,.537,z,.064,.502,.069,.007);
      slope(metal,ridge,x,.33,z,.118,.094,.126,.009);
      slope(metal,ridge,x,.697,z,.107,.068,.111,.009);
      slope(brass,accent,x,.675,z,.104,.022,.115,.004);
      if(i===5) break;
      const mid=x+.334;
      for(const d of [-1,1]) {
        const l=.54-d*.185, r=.54+d*.185;
        solid(metal,ridge,[[x+.024,l-.019],[x+.644,r-.019],[x+.644,r+.019],[x+.024,l+.019]],
          z+d*.013-.012,z+d*.013+.012,.003,bank);
      }
      round(metal,iron,mid,.54,.068,z-.049,z+.049,12,.006,bank);
      round(brass,accent,mid,.54,.036,z-.058,z+.058,8,.004,bank);
    }
  }
  return assemble();
}
