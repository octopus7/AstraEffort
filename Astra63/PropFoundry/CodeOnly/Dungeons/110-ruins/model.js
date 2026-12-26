import * as THREE from 'three';

// 깨진 석판 바닥 • Tile on a 4 m XZ grid. Walking plane Y = 0, bed extends 26 cm down.
// The flat cut through the bed is shared at all four edges, including rotated copies.
export const view = [.50, 1.26, 1];

export function createProp() {
  const floor = new THREE.Group();
  floor.name = '깨진 석판 바닥';
  let seed = 531497;
  const rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const rand = (a,b) => a+(b-a)*rnd();
  const pick = a => a[Math.floor(rnd()*a.length)];
  const xy = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  const at = (p,y) => [p[0],y,p[1]];
  const tint = (c,v) => c.clone().multiplyScalar(v);
  const tone = v => new THREE.Color(v);

  // Flat tooling planes on the stone. Each batch uses a shared material.
  const batch = () => ({xyz:[],rgb:[],uv:[]});
  const stone=batch(), green=batch();
  function tri(group,a,b,c,ca,cb=ca,cc=ca) {
    const normal = new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a))
      .cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c),new THREE.Vector3(...a)));
    if(normal.lengthSq()<1e-18) return;
    const y=Math.abs(normal.y), x=Math.abs(normal.x), z=Math.abs(normal.z);
    group.xyz.push(...a,...b,...c);
    for(const col of [ca,cb,cc]) group.rgb.push(col.r,col.g,col.b);
    for(const p of [a,b,c]) group.uv.push((x>z && x>y ? p[2]:p[0])*.25+.5, (y>=x && y>=z ? p[2]:p[1])*.25+.5);
  }
  function finalize(data,name,roughness) {
    const geo=new THREE.BufferGeometry();
    for(const [a,src,d] of [['position',data.xyz,3],['color',data.rgb,3],['uv',data.uv,2]])
      geo.setAttribute(a,new THREE.Float32BufferAttribute(src,d));
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness});
    if(data===stone)material.map=limestoneWash();
    floor.add(new THREE.Mesh(geo,material));
  }
  // Tileable pigment wash. Fine bedding bands follow the broader mineral clouds.
  function limestoneWash() {
    const n=256, data=new Uint8Array(n*n*4);
    const field=Float32Array.from({length:n*n},()=>rnd()-.5);
    const noise=(u,v,w,h)=>{
      const x=Math.floor(u*w),y=Math.floor(v*h),a=u*w-x,b=v*h-y;
      const p=(i,j)=>field[(i&(w-1))+((j&(h-1))<<8)];
      const f=a*a*(3-2*a),g=b*b*(3-2*b);
      return (1-g)*((1-f)*p(x,y)+f*p(x+1,y))+g*((1-f)*p(x,y+1)+f*p(x+1,y+1));
    };
    for(let i=0;i<n*n;i++){
      const u=(i%n)/n,v=Math.floor(i/n)/n;
      const grain=noise(u,v,8,8),z=v+.045*grain+.008*Math.sin(u*Math.PI*4);
      const band=noise(u,z,16,64);
      const val=209+grain*48+Math.round(noise(u,v,32,32)*5)*5+Math.round(band*5)*4+field[i]*8;
      data.set([Math.min(255,val+10*grain),Math.min(255,val),Math.min(255,val-18*grain),255],i*4);
    }
    const tex=new THREE.DataTexture(data,n,n,THREE.RGBAFormat);
    tex.generateMipmaps=true;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.magFilter=THREE.LinearFilter;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  // The rings follow the outline counter-clockwise on the plan, from sole to crown.
  function mantle(group,rings) {
    for(let k=1;k<rings.length;k++) {
      const [low,lc]=rings[k-1], [high,hc]=rings[k];
      low.forEach((a,i)=>{
        const j=(i+1)%low.length;
        tri(group,a,high[i],high[j],lc[i],hc[i],hc[j]);
        tri(group,a,high[j],low[j],lc[i],hc[j],lc[j]);
      });
    }
  }
  const bed=[[-2,-2],[2,-2],[2,2],[-2,2]];
  const earth=tone('#504843');
  const bottom=bed.map(p=>at(p,-.26)), top=bed.map(p=>at(p,-.151));
  mantle(stone,[[bottom,bed.map(()=>tint(earth,.55))],[top,bed.map(()=>earth)]]);
  for(let i=1;i<=2;i++){
    tri(stone,top[0],top[i+1],top[i],earth);
    tri(stone,bottom[0],bottom[i],bottom[i+1],tint(earth,.5));
  }

  // Blunted corners and irregularly flaked bevel widths, with a different cut at each tier.
  const inward=(a,b)=>[(a[1]-b[1])/dist(a,b),(b[0]-a[0])/dist(a,b)];
  const offset=(a,n,t)=>[a[0]+n[0]*t,a[1]+n[1]*t];
  const normalAt=(poly,i)=>{
    const a=poly[(i+poly.length-1)%poly.length], b=poly[i], c=poly[(i+1)%poly.length];
    const m=inward(a,b), n=inward(b,c);
    const d=Math.max(.44,1+m[0]*n[0]+m[1]*n[1]);
    return [(m[0]+n[0])/d,(m[1]+n[1])/d];
  };
  function wornOutline(points,scale) {
    const corners=points.map((p,i)=>{
      const a=points[(i+points.length-1)%points.length], b=points[(i+1)%points.length];
      const bend=(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]);
      if(bend<0) return [p];
      const cut=rand(.029,.096)*scale;
      return [xy(p,a,Math.min(.25,cut*rand(.65,1.3)/dist(p,a))),xy(p,b,Math.min(.27,cut*rand(.5,1.1)/dist(p,b)))];
    });
    const poly=[];
    corners.forEach((k,i)=>{
      poly.push(...k);
      const a=k[k.length-1], b=corners[(i+1)%corners.length][0];
      if(dist(a,b)<.18*scale) return;
      const n=inward(a,b), count=Math.floor(dist(a,b)/(.105*scale));
      for(let j=1;j<=count;j++){
        const pt=xy(a,b,(j+rand(-.23,.23))/(count+1));
        poly.push(offset(pt,n,rand(-.002,.008)*scale));
      }
    });
    return poly;
  }
  const palette=['#9f9780','#808177','#a0a691','#848781','#a49a7d','#828571','#ab9c7e','#939788','#81867f'];
  function slab(outline,c,h,scale=1) {
    const P=wornOutline(outline,scale), len=P.length;
    const sole=[], middle=[], shoulder=[], lip=[], crown=[];
    const shadow=[], fracture=[], edge=[], polish=[], face=[];
    const dx=h===0?0:rand(-.013,.013), dz=h===0?0:rand(-.013,.013);
    const height=p=>h-.5*(p[0]*dx+p[1]*dz)-.036;
    const peak=Math.max(...P.map(height));
    const surface=p=>height(p)-peak+h-.00028;
    for(let i=0;i<len;i++) {
      const a=P[i], n=normalAt(P,i);
      const l=Math.min(dist(a,P[(i+1)%len]),dist(a,P[(i+len-1)%len]));
      const chip=rnd()<.18;
      const width=Math.min((chip?rand(.034,.063):rand(.014,.030))*scale,l*.58+.005*scale);
      const t=surface(a), deep=(chip?rand(.028,.054):rand(.018,.029))*scale;
      sole.push(at(offset(a,n,.014*scale),-.166));
      middle.push(at(offset(a,n,.004*scale),t-.079*scale));
      shoulder.push(at(a,t-deep));
      lip.push(at(offset(a,n,width*.67),t-.005*scale));
      const b=offset(a,n,width);
      crown.push(at(b,surface(b)));
      shadow.push(tint(c,rand(.14,.23)));
      fracture.push(tint(c,rand(.41,.64)));
      edge.push(tint(c,rand(.65,.88)));
      polish.push(tint(c,rand(1.02,1.21)));
      face.push(tint(c,rand(.88,1.035)+.046*Math.cos(5*a[0]+2.5*a[1])));
    }
    mantle(stone,[[sole,shadow],[middle,fracture],[shoulder,edge],[lip,polish],[crown,face]]);
    const cap=crown.map(p=>new THREE.Vector2(p[0],p[2]));
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(cap,[])) {
      tri(stone,crown[k],crown[j],crown[i],face[k],face[j],face[i]);
    }
    // Pale lenticular limestone inclusions and fine incipient cracks, confined to each face.
    const inside=(p)=>{
      let yes=false;
      for(let i=0,j=cap.length-1;i<cap.length;j=i++){
        const a=cap[i], b=cap[j];
        if((a.y>p[1])!==(b.y>p[1]) && p[0]<(b.x-a.x)*(p[1]-a.y)/(b.y-a.y)+a.x)yes=!yes;
      }
      return yes;
    };
    const A=p=>at(p,surface(p)+.00028);
    const min=[Math.min(...cap.map(v=>v.x)),Math.min(...cap.map(v=>v.y))];
    const max=[Math.max(...cap.map(v=>v.x)),Math.max(...cap.map(v=>v.y))];
    for(let i=0;i<26*scale;i++) {
      const a=[rand(min[0],max[0]),rand(min[1],max[1])], d=rand(.013,.094)*scale;
      const b=[a[0]+d,a[1]+d*rand(.04,.24)], n=inward(a,b);
      const q=xy(a,b,rand(.28,.69)),w=rand(.002,.011)*scale;
      const u=offset(q,n,w),v=offset(q,n,-w*.59);
      if(![a,b,u,v].every(inside)) continue;
      const col=tint(c,pick([.80,.84,.87,1.08,1.10,1.18]));
      tri(stone,A(a),A(u),A(b),col);tri(stone,A(a),A(b),A(v),col);
    }
    for(let i=0;i<scale*1.4;i++) {
      const k=Math.floor(rnd()*len), p=cap[k],n=normalAt(P,k);
      let a=[p.x,p.y], s=rand(-.76,.76),w=rand(.005,.012)*scale;
      for(let t=0;t<5;t++) {
        const d=rand(.032,.085)*scale;
        const b=[a[0]+d*(n[0]-s*n[1]),a[1]+d*(n[1]+s*n[0])];
        if(!inside(b))break;
        const l=inward(a,b), v=offset(a,l,w), u=offset(b,l,w*.64);
        const col=tint(c,.35+t*.082);
        tri(stone,A(a),A(v),A(u),col);tri(stone,A(a),A(u),A(b),col);
        a=b;w*=.7;s=rand(-.73,.73);
      }
    }
  }

  // The major split meanders through successive courses. A dislodged wedge
  // and two dropped shards leave room for exposed aggregate in its wider reaches.
  const block=[[[0,0],[1,0],[1,1],[0,1]]];
  const corner=[[[0,0],[1,0],[1,.61],[.87,.69],[.85,.77],[.72,.86],[.63,1],[0,1]],
    [[.663,1],[.75,.88],[.878,.792],[.903,.711],[1,.648],[1,1]]];
  const split=[[[0,0],[.39,0],[.50,.22],[.46,.34],[.6,.56],[.566,.72],[.70,1],[0,1]],
    [[.43,0],[1,0],[1,1],[.746,1],[.61,.713],[.65,.542],[.5,.33],[.541,.215]]];
  const wreck=[[[0,0],[.49,0],[.422,.19],[.31,.263],[.337,.355],[.215,.59],[0,.72]],
    [[0,.773],[.248,.639],[.385,.389],[.473,.618],[.408,.823],[.49,1],[0,1]],
    [[.54,0],[1,0],[1,.374],[.762,.327],[.646,.405],[.49,.217]],
    [[.604,1],[.54,.71],[.654,.49],[.782,.394],[1,.46],[1,1]]];
  const set=(x0,x1,z0,z1,type,turn,idx)=>{
    const base=tone(palette[idx]), h=x0===-2&&z0===-2?0:-rand(.0005,.008);
    type.forEach((coords,j)=>{
      const points=coords.map(([u,v])=>{
        if(type===split&&z0>0)u+=.118*Math.sin(Math.PI*u)*Math.sin(5.2*v+.89);
        for(let k=0;k<turn;k++) [u,v]=[1-v,u];
        return [x0+.011+(x1-x0-.022)*u,z0+.011+(z1-z0-.022)*v];
      });
      const drop=type===wreck?[.013,.04,.022,.013][j]:type===corner&&j?rand(.025,.058):type===split&&j?.015:0;
      slab(points,tint(base,j===0?1:rand(.78,1.03)),h-drop, type===corner&&j?.64:type===wreck?.79:1);
    });
  };
  const course=(z0,z1,tiles)=>{
    let x=-2;
    for(const [end,shape,turn,c] of tiles) {set(x,end,z0,z1,shape,turn,c);x=end;}
  };
  course(-2,-1.20,[[-1.23,block,0,0],[-.14,corner,0,3],[1.18,block,0,1],[2,split,1,2]]);
  course(-1.20,-.42,[[-.78,split,3,4],[.46,split,0,6],[1.35,block,0,7],[2,corner,1,1]]);
  course(-.42,.54,[[-1.22,block,0,7],[-.46,corner,2,1],[.92,wreck,0,4],[2,block,0,5]]);
  course(.54,1.24,[[-.89,corner,3,4],[-.17,block,0,3],[.83,split,0,2],[2,corner,2,6]]);
  course(1.24,2,[[-1.36,block,0,5],[-.25,block,0,6],[1.08,corner,2,3],[2,block,0,1]]);

  // Loose aggregate, moss cushions and a few narrow leaves inside the recessed joints.
  function lump(g,x,z,r,d,y,h,col) {
    const n=5+Math.floor(3*rnd()), base=[],belt=[],crown=[],shade=[],mid=[],tip=[];
    for(let i=0;i<n;i++) {
      const a=6.283185*i/n+rand(-.13,.13), s=rand(.83,1.13);
      const vx=Math.cos(a)*r*s,vz=Math.sin(a)*d*s;
      base.push([x+vx*.87,y-h*.7,z+vz*.87]);belt.push([x+vx,y-h*.35,z+vz]);
      crown.push([x+vx*.62,y-h*rand(.08,.28),z+vz*.62]);
      shade.push(tint(col,.44));mid.push(tint(col,rand(.72,.9)));tip.push(tint(col,rand(.93,1.03)));
    }
    mantle(g,[[base,shade],[belt,mid],[crown,tip]]);
    for(let i=0;i<n;i++)tri(g,[x,y,z],crown[(i+1)%n],crown[i],tint(col,1.1),tip[(i+1)%n],tip[i]);
  }
  for(let i=0;i<34;i++){
    const u=rnd(),x=.24+Math.sin(u*5)*.075+rand(-.08,.08),z=-.17+u*.67,r=rand(.015,.066);
    lump(stone,x,z,r,r*rand(.47,1.38),-rand(.048,.125),.114,tone(pick(palette)));
  }
  const moss=['#81864a','#666d3b','#7b8039','#969342','#8b904c'];
  function patch(x,z,length,angle) {
    const co=Math.cos(angle),si=Math.sin(angle);
    for(let i=0;i<15;i++) {
      const a=rand(-.5,.5)*length,b=rand(-.025,.025),w=rand(.025,.079);
      lump(green,x+a*co-b*si,z+a*si+b*co,w,w*.83,rand(-.013,-.00045),.12,tone(pick(moss)));
    }
    for(let i=0;i<10;i++){
      const a=rand(-.33,.33)*length, root=[x+a*co,-.03,z+a*si];
      const dir=angle+rand(-1.5,1.5)+(i%2)*Math.PI,d=rand(.026,.08);
      const vx=Math.cos(dir),vz=Math.sin(dir);
      const tip=[root[0]+vx*d,-.00065,root[2]+vz*d];
      const l=[root[0]+vx*d*.48-vz*.011,-.011,root[2]+vz*d*.48+vx*.011];
      const r=[root[0]+vx*d*.48+vz*.011,-.012,root[2]+vz*d*.48-vx*.011];
      const c=tone('#b6b752'),shadow=tone('#47562e');
      tri(green,root,l,tip,shadow,tone('#7c912f'),c);tri(green,root,tip,r,shadow,c,tone('#aeb945'));
    }
  }
  patch(-1.22,-.39,.34,1.57);patch(-1.01,-.42,.43,0);patch(.28,.17,.28,1.48);
  patch(1.34,-1.22,.45,.11);patch(-.215,1.24,.48,-.09);patch(.854,.669,.3,1.58);
  patch(-.13,-1.37,.24,1.6);patch(1.10,1.43,.36,1.57);patch(-1.72,.535,.25,.02);
  patch(.12,-.117,.32,2.1);patch(.4,-.025,.38,.09);patch(-.34,1.41,.26,1.78);
  patch(1.03,1.26,.40,0);patch(-.37,-1.21,.42,0);
  finalize(stone,'Fractured shell limestone and packed joints',.89);
  finalize(green,'Cushion moss and stonecrop',.86);
  return floor;
}
