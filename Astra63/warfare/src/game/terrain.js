import * as T from 'three';

// Top-down albedos. Sea has surf, lagoon, shelf, outer sea; stone has a
// shaded foot, lower bed, upper bed and a sunlit cut. All literals are sRGB.
const themes = {
  coast: {
    lawn:0x93c74d, sunny:0xc1d94e, path:0xeabe7b, sand:0xf7d18d, grove:0x72ab42,
    sea:[0xa7ecd2,0x33cebf,0x0594ac,0x075d8c],
    stone:[0x7f7573,0xb4865a,0xdba864,0xf3cb8d], crown:0xafd44a, height:1
  },
  grove: {
    lawn:0x70b354, sunny:0xb3cd57, path:0xd2a367, sand:0xe0c28b, grove:0x4a9347,
    sea:[0xa7e2b9,0x4ab89e,0x198b95,0x175678],
    stone:[0x625d68,0x867671,0xab9877,0xd8c48b], crown:0x93c052, height:1.14
  },
  mesa: {
    lawn:0xd89f5c, sunny:0xf0bd6f, path:0xf6d598, sand:0xedc17b, grove:0xb08050,
    sea:[0xbfe7c8,0x49beb1,0x208aab,0x104b74],
    stone:[0x844e46,0xb4613c,0xd98348,0xf9b664], crown:0xe6a059, height:1.08
  },
  highland: {
    lawn:0x7fb6a2, sunny:0xb7d78c, path:0xdbbb89, sand:0xcfd5c1, grove:0x629887,
    sea:[0xc2eee8,0x57c6cb,0x268ebd,0x164880],
    stone:[0x545a73,0x75859d,0xa2b0be,0xd0d8de], crown:0x95c6a5, height:1.23
  }
};

export function terrainColor(biome,tile) {
  const c=themes[biome] || themes.coast;
  switch(tile) {
    case 1: return c.path;
    case 2: return c.sand;
    case 3: return c.sea[2];
    case 4: return c.stone[2];
    case 5: return c.grove;
    case 6: return 0xb79067;
    default: return c.lawn;
  }
}

const WATER=-.25;
const MARGIN=9; // Width of the distance field beyond the playable rectangle.
const SCALE=4;  // samples per metre
const WHITE=224; // Leave room for the sunlit facets above 1.0 in linear colour.
const TAU=Math.PI*2;
const {lerp,smoothstep}=T.MathUtils;
const tint=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
const saturate=n=>Math.max(0,Math.min(1,n));
const noise=(x,z,seed)=>{
  let n=Math.imul(x,0x6728c1a3)^Math.imul(z,0x504552bd)^seed;
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
};

function tileAt(map,x,z) {
  return x>=0 && z>=0 && x<map.w && z<map.h
    ? map.tiles[Math.floor(z)*map.w+Math.floor(x)] : 3;
}

// Trace oriented grid boundaries, keeping land on the right. At diagonal
// contacts the clockwise turn separates islands instead of welding corners.
function boundaries(map,inside) {
  const {w,h,tiles}=map;
  const stride=w+1, steps=[1,stride,-1,-stride];
  const starts=new Uint8Array((w+1)*(h+1));
  for(let z=0;z<h;z++) for(let x=0;x<w;x++) {
    const i=z*w+x, p=z*stride+x;
    if(!inside(tiles[i])) continue;
    if(z===0   || !inside(tiles[i-w])) starts[p]|=1;
    if(x===w-1 || !inside(tiles[i+1])) starts[p+1]|=2;
    if(z===h-1 || !inside(tiles[i+w])) starts[p+stride+1]|=4;
    if(x===0   || !inside(tiles[i-1])) starts[p+stride]|=8;
  }
  const loops=[];
  for(let start=0;start<starts.length;start++) while(starts[start]) {
    let p=start, dir=0;
    while(!(starts[p] & (1<<dir))) dir++;
    const ring=[];
    do {
      ring.push(new T.Vector2(p%stride,Math.floor(p/stride)));
      starts[p]&=~(1<<dir);
      p+=steps[dir];
      if(p===start)break;
      if(starts[p]&(1<<((dir+1)&3)))dir=(dir+1)&3;
      else if(!(starts[p]&(1<<dir)))dir=(dir+3)&3;
    } while(starts[p]);
    if(ring.length>=3)loops.push(ring);
  }
  return loops;
}

function nearBridge(map,p) {
  for(const dx of [-.5,.5]) for(const dz of [-.5,.5]){
    if(tileAt(map,p.x+dx,p.y+dz)===6)return true;
  }
  return false;
}

// Smooth paths more than collision boundaries. The same outlines supply the
// beach geometry and surf field, so an island can have coves and inland water.
function contours(map,inside,type) {
  const shore=type==='shore', cliffs=type==='cliff';
  const steps=cliffs ? 1 : shore ? 1 : type==='road' ? 3 : 2;
  const phase=(map.seed%97)*.17;
  return boundaries(map,inside).map(original=>{
    const n=original.length;
    const fixed=shore ? original.map(p=>nearBridge(map,p)) : [];
    let points=original;
    for(let k=0;k<steps;k++){
      points=points.map((v,i)=>{
        if(fixed[i])return v;
        const a=points[(n+i-1)%n], b=points[(i+1)%n];
        const amount=shore ? .128 : cliffs ? .186 : .21;
        return new T.Vector2(v.x+amount*(a.x+b.x-2*v.x),v.y+amount*(a.y+b.y-2*v.y));
      });
    }
    const path=[];
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      const bevel=cliffs ? .185+.117*noise(i,n,map.seed) : .228;
      for (const t of [fixed[i] ? .028 : bevel, fixed[j] ? .972 : 1-bevel]) {
        const p=points[i].clone().lerp(points[j],t);
        if(!fixed[i]&&!fixed[j]){
          const x=p.x,z=p.y;
          p.x+=.061*Math.sin(z*1.55+x*.75+phase)+.029*Math.sin(z*3.9-x*2.3);
          p.y+=.067*Math.cos(x*1.24-z*.69+phase)+.027*Math.sin(x*3.7+z*.71);
        }
        path.push(p);
      }
    }
    if(!cliffs)return path;
    // Longer uninterrupted rock faces alternate with tight bevels at corners.
    return path.filter((v,i)=>{
      if((i&1)===0)return true;
      const a=path[i-1],b=path[(i+1)%path.length];
      const turn=Math.abs((a.x-v.x)*(b.y-v.y)-(b.x-v.x)*(a.y-v.y));
      return turn>.097 || (turn>.04 && noise(i,n,74)>.745);
    });
  });
}

function contains(ring,x,z) {
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i];
    if((a.y>z)!==(b.y>z) && x<a.x+(z-a.y)*(b.x-a.x)/(b.y-a.y)) yes=!yes;
  }
  return yes;
}

function islands(loops) {
  const outer=[],holes=[];
  for(const ring of loops) {
    const area=T.ShapeUtils.area(ring);
    if(area>0)outer.push({ring,area,holes:[]});
    else holes.push(ring);
  }
  outer.sort((a,b)=>a.area-b.area);
  for(const hole of holes) {
    const v=hole[0];
    outer.find(q=>contains(q.ring,v.x,v.y))?.holes.push(hole);
  }
  return outer;
}

// Exact distance to each polyline within a narrow band and scanline parity
// for the sign. Negative on the inside. Sample centres match GPU texel centres.
function distanceField(width,height,loops,radius) {
  const d=new Float32Array(width*height).fill(radius*radius);
  const rows=Array.from({length:height},()=>[]);
  const from=v=>Math.max(0,Math.ceil((v+MARGIN)*SCALE-.5));
  for(const ring of loops) for(let i=0;i<ring.length;i++) {
    const a=ring[i],b=ring[(i+1)%ring.length];
    const dx=b.x-a.x, dz=b.y-a.y, inv=1/(dx*dx+dz*dz);
    const minZ=Math.min(a.y,b.y), maxZ=Math.max(a.y,b.y);
    const x0=from(Math.min(a.x,b.x)-radius), x1=Math.min(width,from(Math.max(a.x,b.x)+radius));
    const z0=from(minZ-radius), z1=Math.min(height,from(maxZ+radius));
    for(let j=z0;j<z1;j++) {
      const z=(j+.5)/SCALE-MARGIN, v=z-a.y;
      if(z>=minZ && z<maxZ) rows[j].push(a.x+v*dx/dz);
      let u=(x0+.5)/SCALE-MARGIN-a.x;
      for(let k=j*width+x0,end=j*width+x1;k<end;k++,u+=1/SCALE) {
        const t=Math.min(1,Math.max(0,(u*dx+v*dz)*inv));
        const px=u-dx*t, pz=v-dz*t, sq=px*px+pz*pz;
        if(sq<d[k])d[k]=sq;
      }
    }
  }
  for(let j=0;j<height;j++){
    const row=rows[j].sort((a,b)=>a-b);
    let edge=0;
    for(let i=0,k=j*width;i<width;i++,k++){
      const x=(i+.5)/SCALE-MARGIN;
      while(edge<row.length&&x>=row[edge])edge++;
      d[k]=Math.sqrt(d[k])*(edge&1?-1:1);
    }
  }
  return d;
}

function makeFields(map,shore,cliffs) {
  const w=(map.w+2*MARGIN)*SCALE, h=(map.h+2*MARGIN)*SCALE;
  const coast=distanceField(w,h,shore,8);
  const walls=distanceField(w,h,cliffs,2.8);
  const road=distanceField(w,h,contours(map,t=>t===1||t===6,'road'),1.25);
  const sand=distanceField(w,h,contours(map,t=>t===2,'sand'),1.5);
  const woods=distanceField(w,h,contours(map,t=>t===5,'woods'),1.5);
  const pixels=new Uint8Array(4*w*h);
  for(let i=0;i<w*h;i++){
    const ao=1-smoothstep(walls[i],-.2,1.24);
    const grove=(1-smoothstep(woods[i],-1.1,1.5))*.73;
    pixels[i*4]=Math.round(255*(.5-road[i]/2.5));
    pixels[i*4+1]=Math.round(255*(.5-sand[i]/3));
    pixels[i*4+2]=Math.round(255*Math.max(ao,grove));
    pixels[i*4+3]=Math.round(255*(.5+coast[i]/16));
  }
  const texture=new T.DataTexture(pixels,w,h);
  texture.name='Road_Sand_Occlusion_Shore';
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return {texture,walls,w,h};
}

// A small seamless set of mathematical marks. R gives broad painterly
// variation, G angular facets, B caustic ridges and A sparse chips.
function makeGrain(seed) {
  const n=384, data=new Uint8Array(4*n*n);
  const lattice=(size,s)=>{
    const arr=new Float32Array(size*size);
    for(let i=0;i<arr.length;i++) arr[i]=noise(i,0,s);
    return (x,z)=>arr[(x+size)%size+((z+size)%size)*size];
  };
  const low=lattice(8,seed), mid=lattice(16,seed+1);
  const jitterX=lattice(24,seed+2), jitterZ=lattice(24,seed+3);
  const faces=lattice(32,seed+4),split=lattice(32,seed+5);
  function sample(grid,u,v){
    const x=Math.floor(u),z=Math.floor(v);
    const s=smoothstep(u-x,0,1),t=smoothstep(v-z,0,1);
    return lerp(lerp(grid(x,z),grid(x+1,z),s),lerp(grid(x,z+1),grid(x+1,z+1),s),t);
  }
  for(let j=0,k=0;j<n;j++) for(let i=0;i<n;i++,k+=4){
    const u=i/n, v=j/n;
    const a=sample(low,8*u,8*v), b=sample(mid,16*u,16*v);
    const px=u*32+b*.67,pz=v*32+a*.72;
    const x=Math.floor(px),z=Math.floor(pz);
    const first=split(x,z)>.5 ? px-x>pz-z : 1-px+x>pz-z;
    let d1=4, d2=4;
    const sx=u*24,sz=v*24;
    for(let q=Math.floor(sz)-1;q<=Math.floor(sz)+1;q++){
      for(let p=Math.floor(sx)-1;p<=Math.floor(sx)+1;p++){
        const dx=sx-p-.11-.78*jitterX(p,q), dz=sz-q-.11-.78*jitterZ(p,q);
        const ds=dx*dx+dz*dz;
        if(ds<d1){ d2=d1; d1=ds; }
        else if(ds<d2)d2=ds;
      }
    }
    data[k]=255*(.66*a+.34*b);
    data[k+1]=255*(first?faces(x,z):faces(z,x+1));
    data[k+2]=255*(1-smoothstep(Math.sqrt(d2)-Math.sqrt(d1),0,.155));
    data[k+3]=255*(1-smoothstep(d1,.004,.047))*(.43+.57*b);
  }
  const texture=new T.DataTexture(data,n,n);
  texture.name='SurfaceMarks';
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

// Only the material albedo changes; the renderer's lights, shadow pass, fog
// and colour transform remain the ordinary Three Lambert implementation.
const sharedShader=/* glsl */`
  uniform vec2 terrainExtent;
  uniform sampler2D terrainMarks;
  uniform float tideTime;
  uniform vec3 shadeA, shadeB, shadeC, shadeD;
`;
const startShader=/* glsl */`
  vec2 p = vMapUv*terrainExtent - vec2(${MARGIN}.0);
  vec4 field = texture2D(map,vMapUv);
  float shoreDist = (field.a - .5) * 16.;
  float ebb = sin(tideTime*1.19 + p.x*.71 + p.y*.33)*.059
            + sin(tideTime*.74 - p.x*.32 + p.y*.47)*.037;
`;
const landShader=/* glsl */`
  vec4 meadow = texture2D(terrainMarks,p/38.);
  vec4 detail = texture2D(terrainMarks,p/14. + vec2(.34,.1));
  vec4 grit = texture2D(terrainMarks,p/7.3 + vec2(.1,.62));
  float patchValue = meadow.r*.81 + detail.r*.15 + grit.r*.04;
  float patchLight = smoothstep(.32,.359,patchValue)*.13
                   + smoothstep(.545,.567,patchValue)*.22
                   + smoothstep(.731,.769,patchValue)*.08;
  vec3 turf = mix(shadeA,shadeB,patchLight);
  turf *= .89 + patchValue*.18 + (meadow.g-.5)*.043 + (detail.g-.5)*.054
        + (grit.g-.5)*.038 + smoothstep(.51,.61,detail.a)*.067;

  float chop=(grit.r-.5)*.091+(detail.r-.5)*.13+(grit.g-.5)*.016;
  float dry = max(smoothstep(.444,.541,field.g+chop),
                  smoothstep(-.72,-.47,shoreDist+chop*2.));
  float wet = smoothstep(-.39,-.34,shoreDist+ebb+chop*.34);
  float chips = smoothstep(.42,.55,detail.a)*.145 + smoothstep(.49,.61,grit.a)*.092;
  vec3 beach = shadeD*(.973+(detail.g-.5)*.069+(grit.r-.5)*.095+chips);
  beach *= mix(vec3(1.),vec3(.936,.809,.78),wet);
  vec3 ground = mix(turf,beach,dry);
  ground *= 1.-.128*dry*(1.-dry)*4.;

  float track=field.r+chop*.73;
  float path=smoothstep(.449,.51,track);
  float verge=smoothstep(.39,.468,track)*(1.-smoothstep(.455,.534,track));
  float wear=smoothstep(.5,.77,track);
  vec3 gravel = shadeC*(.908 + wear*.111 + (detail.r-.5)*.121
                       + (grit.g-.5)*.087 + chips*1.24);
  ground = mix(ground,gravel,path);
  ground *= 1.-verge*.187;
  ground *= mix(vec3(1.),vec3(.56,.663,.68),field.b);
  diffuseColor.rgb *= ground;
`;
const seaShader=/* glsl */`
  vec2 drift = vec2(.0055,.0031)*tideTime;
  vec4 swell = texture2D(terrainMarks,p/34. + drift);
  vec2 bent = (swell.rg - .5) * vec2(.026,.003);
  vec4 seaFace = texture2D(terrainMarks,p/24. + vec2(.49,.23) - drift*.36 + bent);
  vec4 ripples = texture2D(terrainMarks,p/11.2 + vec2(.3,.15) + drift*1.69 - bent*.46);
  vec4 lightNet = texture2D(terrainMarks,p/15.6 - drift*1.06 + bent);
  float wave = ebb + (swell.r-.5)*.204 + (ripples.r-.5)*.132;
  float surf = shoreDist+wave;
  float depth = surf + (seaFace.g-.5)*.29 + (swell.r-.5)*.69;

  vec3 lagoon = mix(shadeA,shadeB,smoothstep(.31,1.69,depth));
  lagoon = mix(lagoon,shadeC,smoothstep(1.57,3.51,depth));
  lagoon = mix(lagoon,shadeD,smoothstep(3.29,7.77,depth));
  lagoon *= .995 + (seaFace.g-.5)*.22 + (ripples.g-.5)*.112 + (swell.r-.5)*.331;

  // Two drifting cellular projections suggest refracted light below the
  // surface. They fade out over the deep shelf, leaving just sky reflections.
  float shallow = smoothstep(.18,.8,surf) * (1.-smoothstep(1.32,4.64,depth));
  float caustic = pow(max(lightNet.b,ripples.b*.85),1.57);
  lagoon += vec3(.145,.204,.166)*caustic*shallow*(.35+.65*seaFace.r);
  float spark = smoothstep(.52,.83,seaFace.a)*smoothstep(.61,.87,ripples.r);
  lagoon=mix(lagoon,vec3(.84,.996,1.),spark*.91);

  float breaker = 1.-smoothstep(.243,.374,surf + .073*(ripples.g-.5));
  float rush = surf - .57 + (seaFace.r-.5)*.38 + ebb*.8;
  float curl = (1.-smoothstep(.024,.088,abs(rush)))*smoothstep(.285,.55,ripples.r);
  float spume = smoothstep(.42,.734,ripples.a)*(1.-smoothstep(.33,.85,surf));
  float froth = max(max(breaker,curl*.947),spume);
  diffuseColor.rgb *= mix(lagoon,vec3(.964,1.,1.),froth);
`;

function paintedMaterial(fields,grain,colors,clock,sea) {
  const material=new T.MeshLambertMaterial({map:fields.texture});
  material.name=sea ? 'Lagoon' : 'Meadow';
  const palette=sea ? colors.sea : [colors.lawn,colors.sunny,colors.path,colors.sand];
  const uniforms={
    terrainExtent:{value:new T.Vector2(fields.w/SCALE,fields.h/SCALE)},
    terrainMarks:{value:grain},tideTime:clock,
    shadeA:{value:tint(palette[0])},shadeB:{value:tint(palette[1])},
    shadeC:{value:tint(palette[2])},shadeD:{value:tint(palette[3])}
  };
  material.customProgramCacheKey=()=>sea?'warfare-lagoon-1':'warfare-meadow-1';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader=sharedShader+shader.fragmentShader
      .replace('#include <map_fragment>',startShader+(sea?seaShader:landShader));
  };
  return material;
}

function buildMesh(parent,name,positions,colors,material,casts=false) {
  if(!positions.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  if(colors) {
    // Keep full-precision world positions along shared cliff edges. The
    // remaining channels use normalized bytes, halving vertex bandwidth.
    const rgb=new Uint8Array(colors.length);
    const normals=new Int8Array(colors.length);
    const n=geo.attributes.normal.array;
    for(let i=0;i<n.length;i++) {
      rgb[i]=Math.min(255,Math.round(WHITE*colors[i]));
      normals[i]=Math.round(127*n[i]);
    }
    geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
    geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  }
  const mesh=new T.Mesh(geo,material);
  mesh.name=name;
  mesh.castShadow=casts;
  mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function paintUV(mesh,fields) {
  if(!mesh)return;
  const p=mesh.geometry.attributes.position;
  const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    uv[2*i]=(p.getX(i)+MARGIN)*SCALE/fields.w;
    uv[2*i+1]=(p.getZ(i)+MARGIN)*SCALE/fields.h;
  }
  mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
}

// All 3D faces use (x, height, z). A positive XZ polygon has a downward
// normal in Three, so flip the cap triangles and keep their side walls outward.
function point(v,y) { return [v.x,y,v.y]; }
function cap(ring,holes,onTriangle) {
  const pts=[ring,...holes].flat();
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring,holes)) {
    onTriangle(pts[a],pts[c],pts[b]);
  }
}

function floorMeshes(root,map,fields,shore,ground,water) {
  const p=[];
  for(const {ring,holes} of islands(shore)){
    cap(ring,holes,(a,b,c)=>p.push(...point(a,0),...point(b,0),...point(c,0)));
  }
  paintUV(buildMesh(root,'Ground',p,null,ground),fields);
  const a=-176,b=map.w+176,d=map.h+176;
  const sea=buildMesh(root,'Sea',[
    a,WATER,a, a,WATER,d, b,WATER,d,
    a,WATER,a, b,WATER,d, b,WATER,a
  ],null,water);
  // Let opaque land and buildings reject hidden ocean fragments first.
  sea.renderOrder=3;
  paintUV(sea,fields);
}

function triangles(cellSize=0) {
  const cells=new Map();
  let last;
  function tri(a,b,c,A,B=A,C=A) {
    const key=cellSize
      ? (Math.floor((a[0]+b[0]+c[0])/(3*cellSize))<<16)
        ^Math.floor((a[2]+b[2]+c[2])/(3*cellSize))
      : 0;
    if(last?.key!==key) {
      last=cells.get(key);
      if(!last) {
        last={key,xyz:[],rgb:[]};
        cells.set(key,last);
      }
    }
    last.xyz.push(...a,...b,...c);
    last.rgb.push(A.r,A.g,A.b,B.r,B.g,B.b,C.r,C.g,C.b);
  }
  function strip(a,b,c,d,bottom,top=bottom) {
    tri(a,d,c,bottom,top,top);
    tri(a,c,b,bottom,top,bottom);
  }
  function flush(root,name,material,castShadows=false) {
    material.color.setScalar(255/WHITE);
    let i=0;
    for(const {xyz,rgb} of cells.values()) {
      buildMesh(root,i===0?name:name+'_'+i,xyz,rgb,material,castShadows);
      i++;
    }
    cells.clear();
    last=null;
  }
  return {tri,strip,flush};
}

function outward(ring,i) {
  const n=ring.length, a=ring[(i+n-1)%n], b=ring[(i+1)%n];
  return new T.Vector2(b.y-a.y,a.x-b.x).normalize();
}

function banks(batch,shore,colors,seed) {
  const dry=tint(colors.sand,1.07), damp=tint(colors.sand,.87);
  const wet=tint(colors.sand,.66);
  for(const ring of shore) {
    const beach=ring.map((v,i)=>{
      const out=outward(ring,i);
      const d=Math.min(.129,.35*v.distanceTo(ring[(i+1)%ring.length]));
      return [
        point(v,0),point(v.clone().addScaledVector(out,d*.56),-.062),
        point(v.clone().addScaledVector(out,d),WATER-.084)
      ];
    });
    for(let i=0;i<beach.length;i++){
      const a=beach[i],b=beach[(i+1)%beach.length];
      const foot=wet.clone().multiplyScalar(.85+noise(i,11,seed)*.27);
      batch.strip(a[1],b[1],b[0],a[0],damp,dry);
      batch.strip(a[2],b[2],b[1],a[1],foot,damp);
    }
  }
}

function rockWall(batch,ring,height,colors,seed,offshore) {
  const center=offshore ? new T.Box2().setFromPoints(ring).getCenter(new T.Vector2()) : null;
  const ridge=ring.map((p,i)=>{
    const dir=outward(ring,i);
    const jitter=noise(seed,i,3)-.5, n=noise(seed,i,7);
    const span=Math.min(p.distanceTo(ring[(i+1)%ring.length]),p.distanceTo(ring[(i+ring.length-1)%ring.length]));
    const inset=Math.min(.119+n*.219,.362*span);
    const seam=height*(.451+.105*Math.sin(p.x*.96+p.y*.5)+.171*jitter);
    const cap=p.clone().addScaledVector(dir,-inset);
    if(center)cap.lerp(center,.189);
    const along=(t,r,y)=>[lerp(p.x,cap.x,t)+dir.x*r,y,lerp(p.y,cap.y,t)+dir.y*r];
    const fracture=.137*(noise(i,40,seed)-.5);
    const shelf=.043+.08*n;
    return {
      cap,
      course:[
        along(0,.157,WATER-.121),along(0,.109+jitter*.113,.124*height),
        along(.22,fracture,seam-.043),
        along(.25,fracture-shelf*.53,seam),
        along(.28,fracture+shelf*.32,seam+.036),
        along(.72,jitter*.082,height-.282+n*.144),
        along(.78,.013,height-.069),point(cap,height)
      ]
    };
  });
  for(let i=0;i<ridge.length;i++) {
    const a=ridge[i].course,b=ridge[(i+1)%ridge.length].course;
    const variation=.763+.471*noise(i,7,seed);
    const v=.742+noise(i,18,seed)*.456;
    const [foot,lower,upper,rim]=colors.stone;
    const ledge=noise(i,76,seed)>.41;
    const light=tint(upper,variation);
    const dim=tint(lower,v);
    const low=offshore?tint(foot,.871):tint(foot,.91).lerp(dim,.27);
    const tintLine=dim.clone().lerp(light,.28);
    const beds=[
      [tint(foot,.559),low],
      [low,dim],
      [dim,ledge?tint(lower,.698*v):tintLine],
      [ledge?tint(rim,.86*variation):tintLine,ledge?light:tintLine],
      [ledge?light:tintLine,light],
      [light,tint(rim,variation*.928)],
      [tint(rim,1.123),tint(offshore?rim:colors.crown,1.006)]
    ];
    const length=ring[i].distanceTo(ring[(i+1)%ring.length]);
    const joint=length>.693 || noise(i,97,seed)>.817;
    const split=joint ? a.map((p,k)=>{
      const width=(.006+.072*noise(i,k,seed))/length;
      return p.map((q,j)=>lerp(q,b[k][j],width));
    }) : null;
    for(let k=0;k<beds.length;k++){
      const [lo,hi]=beds[k];
      if(split) {
        batch.strip(a[k],split[k],split[k+1],a[k+1],lo.clone().multiplyScalar(.58),hi.clone().multiplyScalar(.769));
      }
      const edge=split||a;
      if((k===1||k===4) && length>.53 && noise(i,k,seed)>.352) {
        // A split plane, pitched towards the light, interrupts the long bands.
        const A=edge[k],B=b[k],C=b[k+1],D=edge[k+1];
        const u=.178+.637*noise(i,k+8,seed),f=.213+.616*noise(i,k+39,seed);
        const mid=A.map((v,j)=>lerp(lerp(v,B[j],u),lerp(D[j],C[j],u),f));
        const bulge=(.046+.111*noise(k,i,seed))/length;
        mid[0]+=(B[2]-A[2])*bulge;
        mid[2]-=(B[0]-A[0])*bulge;
        const cut=lo.clone().lerp(hi,f).multiplyScalar(1.079);
        batch.tri(A,D,mid,lo,hi,cut);batch.tri(D,C,mid,hi,hi,cut);
        batch.tri(C,B,mid,hi,lo,cut);batch.tri(B,A,mid,lo,lo,cut);
      } else batch.strip(edge[k],b[k],b[k+1],edge[k+1],lo,hi);
    }
  }
  return ridge.map(q=>q.cap);
}

// Broken talus grows out of the escarpment. A long tangent and a short
// outward radius keep the heavier stones inside the navigation obstacle.
const talus={
  coast:[0x565469,0x8f8381,0xd1b49b],
  grove:[0x555466,0x837b7d,0xb6ae95],
  mesa:[0x614147,0x9c6049,0xd39063],
  highland:[0x475374,0x7486a3,0xc5cee0]
};

function boulder(batch,c,seed,p,out,along,depth,h,base) {
  const count=h>.52 ? 6 : 5;
  const yaw=noise(seed,3,5)*TAU;
  const lean=(noise(seed,5,14)-.5)*.537;
  const ridge=[];
  for(let i=0;i<count;i++){
    const angle=yaw+TAU/count*(i+.27*noise(seed,i,4));
    const width=along*Math.cos(angle)*(.81+.23*noise(seed,i,26));
    const radius=depth*Math.sin(angle)*(.814+.214*noise(seed,i,2));
    const sample=(r,y)=>{
      const x=width*r+lean*along*y,z=radius*r;
      return [p.x-out.y*x-out.x*z,base+h*y,p.y+out.x*x-out.y*z];
    };
    ridge.push([
      sample(1.09,-.25), sample(.86+.185*noise(seed,i,8),.306+.299*noise(seed,i,35)),
      sample(.491+.269*noise(seed,i,24),.826+.166*noise(seed,i,45))
    ]);
  }
  const apex=[p.x-out.y*lean*along,base+h,p.y+out.x*lean*along];
  const colorA=tint(c[0],.72), colorB=tint(c[2],.94);
  for(let i=0;i<count;i++){
    const a=ridge[i],b=ridge[(i+1)%count];
    const flank=tint(c[1],.709+.48*noise(i,4,seed));
    const cut=flank.clone().lerp(colorB,.593);
    batch.strip(a[0],b[0],b[1],a[1],colorA,flank);
    batch.tri(a[1],a[2],b[2],flank,cut,cut);
    batch.tri(a[1],b[2],b[1],flank,cut,flank);
    batch.tri(apex,b[2],a[2],colorB,cut,colorB);
  }
}

function fractureBeds(batch,map,ring,h,seed,offshore,fall) {
  const c=talus[map.biome] || talus.coast;
  let prev=null;
  for(let i=0;i<ring.length;i++) {
    const a=ring[i],b=ring[(i+1)%ring.length];
    const p=a.clone().lerp(b,.37+.31*noise(i,238,seed));
    if(fall && p.distanceTo(fall.p)<1.36)continue;
    const out=new T.Vector2(b.y-a.y,a.x-b.x).normalize();
    const near=tileAt(map,p.x+out.x*.62,p.y+out.y*.62);
    if(near===1||near===4||near===6)continue;
    const sea=near===3;
    const probability=offshore ? .543 : sea ? .422 : .236;
    if(noise(seed,83,i)>probability || (prev && prev.distanceToSquared(p)<.927))continue;
    const size=.522+.489*noise(i,29,seed);
    const height=Math.min(h*.794,(sea?1.28:.98)*size);
    const depth=sea ? size*.625 : .248+.09*size;
    const foot=sea ? WATER : -.015;
    p.addScaledVector(out,sea ? .241 : -.052);
    boulder(batch,c,seed+i,p,out,size*(sea?.773:.631),depth,height,foot);
    const tangent=new T.Vector2(-out.y,out.x);
    const q=p.clone().addScaledVector(tangent,size*.497).addScaledVector(out,depth*.429);
    boulder(batch,c,seed+i+100,q,out,size*.451,depth*.719,height*.55,foot);
    if(sea || noise(seed,32,i)>.416) {
      const chip=p.clone().addScaledVector(tangent,-size*.445).addScaledVector(out,depth*.722);
      boulder(batch,c,seed+i+300,chip,out,size*.299,depth*.477,height*.295,foot);
    }
    prev=p;
  }
}

// Chosen viewpoints near the coastal trails and the highland crossings.
// Each spring snaps to an actual free ledge with deep water below it. The
// tests also let a revised map omit a ledge without leaving a floating sheet.
const springs={
  coast:[[14,69],[63,52]],
  grove:[[7,38],[45,36]],
  highland:[[25,32],[55,27],[86,63],[50,95]]
};

function findSpring(map,ring,h,seed) {
  const anchors=springs[map.biome];
  if(!anchors)return null;
  let best=null,cost=5.76;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    const p=a.clone().lerp(b,.5);
    const error=Math.min(...anchors.map(([x,z])=>(p.x-x)**2+(p.y-z)**2));
    if(error>=cost || a.distanceTo(b)<.416)continue;
    const n=new T.Vector2(b.y-a.y,a.x-b.x).normalize();
    const u=new T.Vector2(-n.y,n.x);
    const cell=(along,side)=>tileAt(map,p.x+n.x*along+u.x*side,p.y+n.y*along+u.y*side);
    const clear=[-.53,0,.53].every(s=>
      cell(-.47,s)===4 && cell(-.94,s)===4 && cell(-1.56,s)===4 &&
      cell(.54,s)===3 && cell(1.12,s)===3 && cell(1.67,s)===3);
    if(!clear)continue;
    best={p,n,u,h,seed};
    cost=error;
  }
  return best;
}

function springDetail(batch,map,fall) {
  const {p,n,u,h,seed}=fall;
  const shift=(d,s)=>p.clone().addScaledVector(n,d).addScaledVector(u,s);
  const c=talus[map.biome];
  boulder(batch,c,seed,shift(-1.64,.02),n,.669,.456,.695,h-.012);
  for(const s of [-1,1]) {
    boulder(batch,c,seed+s,shift(-1.34,.535*s),n,.308,.493,.433,h-.018);
    boulder(batch,c,seed+2*s,shift(-.792,.57*s),n,.239,.307,.277,h-.012);
    boulder(batch,c,seed+4*s,shift(.279,.779*s),n,.368,.461,.641,WATER);
    boulder(batch,c,seed+6*s,shift(.62,.697*s),n,.21,.319,.303,WATER);
  }
}

function cascades(root,falls,grain,clock) {
  if(!falls.length)return null;
  const positions=[],coords=[];
  const tri=(a,b,c)=>{
    for(const v of [a,b,c]) {
      positions.push(v[0],v[1],v[2]);
      coords.push(v[3],v[4]);
    }
  };
  for(const {p,n,u,h,seed} of falls){
    const pos=(d,s,y,a,b)=>[p.x+n.x*d+u.x*s,y,p.y+n.y*d+u.y*s,a,b];
    // UV islands: the impact pool, the folded stream, then little drops.
    const pool=(x,z)=>pos(.683+.934*z,x*1.197,WATER+.029,5+x,z);
    const A=pool(-1,-1),B=pool(1,-1),C=pool(1,1),D=pool(-1,1);
    tri(A,B,C);tri(A,C,D);
    const sheet=[
      [-1.692,h+.023,.232,-1],[-1.39,h+.025,.537,-.78],[-1.151,h+.024,.541,-.59],
      [-.81,h+.026,.488,-.371],[-.477,h+.021,.449,-.198],[-.193,h+.031,.474,-.07],
      [-.038,h+.023,.493,0],[.114,h-.009,.508,.053],[.226,h-.117,.524,.119],
      [.321,h-.354,.511,.212],[.386,h*.56,.524,.452],[.448,h*.192,.553,.762],
      [.564,WATER+.161,.621,.944],[.71,WATER+.033,.727,1.003]
    ];
    let prev;
    for(const [d,y,w,v] of sheet){
      const row=[-1,-.803,-.449,-.184,.103,.491,.831,1].map(x=>{
        const bulge=(1-x*x)*.042;
        return pos(d+(v>0?bulge:0),x*w+.078*Math.sin(v*4.87),y+(v<=0?bulge*.31:0),x,v);
      });
      if(prev) for(let i=1;i<row.length;i++){
        tri(prev[i-1],row[i-1],row[i]);
        tri(prev[i-1],row[i],prev[i]);
      }
      prev=row;
    }
    for(let j=0;j<14;j++){
      const d=.568+.452*noise(seed,7,j), s=.799*(noise(seed,8,j)*2-1);
      const r=.021+.041*noise(seed,9,j), phase=9+noise(seed,16,j);
      const apex=.098+.304*noise(seed,3,j);
      const drop=(x,y,z)=>pos(d+x*r,s+z*r,WATER+.052+y*r,phase,apex);
      const tip=drop(0,1.33,0),base=drop(0,-.88,0);
      const equator=[drop(-1,0,0),drop(0,0,1),drop(1,0,0),drop(0,0,-1)];
      for(let i=0;i<4;i++){
        const a=equator[i],b=equator[(i+1)%4];
        tri(a,b,base);tri(b,a,tip);
      }
    }
  }
  const material=new T.MeshBasicMaterial({
    map:grain,side:T.DoubleSide,transparent:true,depthWrite:false
  });
  material.name='Cascade';
  material.forceSinglePass=true;
  material.customProgramCacheKey=()=>'warfare-cascade-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.tideTime=clock;
    shader.vertexShader='uniform float tideTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',/* glsl */`
      #include <begin_vertex>
      if(uv.x>8.) {
        float age=fract(uv.x+tideTime*1.39);
        transformed.y+=4.*age*(1.-age)*uv.y;
        transformed.xz+=vec2(cos(uv.x*37.),sin(uv.x*37.))*age*.272;
      }
    `);
    shader.fragmentShader='uniform float tideTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',/* glsl */`
      vec2 q=vMapUv;
      if(q.x>8.) {
        diffuseColor=vec4(.927,.99,1.,.943);
      } else if(q.x>3.) {
        q.x-=5.;
        float ripple=texture2D(map,q*.117+vec2(.23,tideTime*.096)).r;
        float d=length(q)+.136*(ripple-.5);
        float wake=fract(2.24*d-tideTime*.76);
        float foam=(1.-smoothstep(.283,.483,d))
                  + (1.-smoothstep(.041,.144,abs(wake-.5)))*.993;
        diffuseColor.rgb=mix(vec3(.037,.758,.836),vec3(.972,1.,1.),min(1.,foam));
        diffuseColor.a=(1.-smoothstep(.441,.972,d))*.969;
      } else {
        vec4 river=texture2D(map,vec2(q.x*.299,q.y*.24-tideTime*.213));
        vec4 stream=texture2D(map,vec2(q.x*.72+.03*river.r,q.y*.331-tideTime*.473));
        float thread=smoothstep(.561,.712,river.r)+smoothstep(.643,.811,stream.r)*.696;
        float froth=smoothstep(.716,.974,abs(q.x)+(stream.g-.5)*.15);
        froth+=smoothstep(.796,.972,q.y+river.r*.078);
        froth+=.392*(1.-smoothstep(.014,.127,abs(q.y-.048)));
        vec3 blue=mix(vec3(.008,.337,.57),vec3(.032,.832,.819),river.r);
        diffuseColor.rgb=mix(blue,vec3(.932,.995,1.),min(1.,froth+thread*.801));
      }
    `);
  };
  const mesh=buildMesh(root,'Waterfalls',positions,null,material);
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  mesh.renderOrder=4;
  return material;
}

function peak(batch,x,z,y,r,seed) {
  const yaw=noise(seed,37,9)*TAU;
  const dx=Math.cos(yaw),dz=Math.sin(yaw);
  const height=Math.min(7.23-y,r*(1.131+noise(71,9,seed)*.514));
  // Offset the summit from the centre of its catchment. Subsidiary spurs
  // overlap the scree skirt but stay inside the same foliage exclusion.
  function spire(cx,cz,width,h,lean,key,count,snow) {
    const tip=[cx+lean*dx,y+h,cz+lean*dz];
    const ridge=[];
    for(let i=0;i<count;i++){
      const a=yaw+(i+.31*noise(key,5,i))*TAU/count;
      const d=width*(.771+.25*noise(i,4,key));
      const bx=cx+Math.cos(a)*d, bz=cz-Math.sin(a)*d;
      const knee=.129+noise(i,13,key)*.183;
      const ice=(i%2?.47:.594)+noise(i,5,key)*.194;
      const flute=i%2 ? .915 : 1.077;
      ridge.push([
        [bx,y-.039,bz],
        [lerp(tip[0],bx,(1-knee)*flute),y+knee*h,lerp(tip[2],bz,(1-knee)*flute)],
        [lerp(tip[0],bx,(1-ice)*flute),y+ice*h,lerp(tip[2],bz,(1-ice)*flute)]
      ]);
    }
    for(let i=0;i<count;i++){
      const a=ridge[i],b=ridge[(i+1)%count];
      const v=noise(i,44,key);
      const foot=tint(0x5f6d87,.72+v*.405), face=tint(0x929bb5,.755+v*.313);
      const shoulder=tint(0xb6c2d6,.63+.317*v);
      batch.tri(a[0],b[0],b[1],foot,foot,face);
      batch.tri(a[0],b[1],a[1],foot,face,face);
      batch.tri(a[1],b[1],a[2],face,face,shoulder);
      batch.tri(a[2],b[1],b[2],shoulder,face,shoulder);
      if(snow)batch.tri(a[2],b[2],tip,tint(0xd4e0ff,.885+.184*v),tint(0xedf1ff),tint(0xfffcf4));
      else batch.tri(a[2],b[2],tip,shoulder,shoulder,tint(0xc6cddd));
    }
  }
  spire(x,z,r,height,-.253*r,seed,11,true);
  spire(x+dx*r*.434,z+dz*r*.434,r*.553,height*(.551+.232*noise(seed,17,19)),r*.048,seed+1,8,true);
  if(r>1.25)spire(x-dz*r*.489,z+dx*r*.489,r*.476,height*.399,-r*.089,seed+2,7,false);
}

function weatheredRock(grain) {
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.name='RockStrata';
  mat.customProgramCacheKey=()=>'warfare-rock-1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.terrainMarks={value:grain};
    shader.vertexShader='varying vec2 vStrata;\n'+shader.vertexShader.replace('#include <begin_vertex>',/* glsl */`
      #include <begin_vertex>
      vStrata=(position.xz + position.y*vec2(-.713,.679))/22.;
    `);
    shader.fragmentShader='varying vec2 vStrata;\nuniform sampler2D terrainMarks;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',/* glsl */`
        #include <color_fragment>
        vec4 tintPatch=texture2D(terrainMarks,vStrata);
        vec4 fleck=texture2D(terrainMarks,vStrata*2.89+vec2(.33,.71));
        float wear=tintPatch.r*.77+fleck.r*.23;
        diffuseColor.rgb *= .899+.118*wear+.078*smoothstep(.447,.48,wear)
                          +.076*(tintPatch.g-.5)+.128*smoothstep(.585,.71,fleck.a);
      `);
  };
  return mat;
}

function escarpments(batch,map,fields,cliffs,colors,falls) {
  const plateaus=new Float32Array(map.w*map.h), summits=[];
  const cliffDistance=(x,z)=>{
    const u=(x+MARGIN)*SCALE-.5,v=(z+MARGIN)*SCALE-.5;
    const i=Math.floor(u), j=Math.floor(v), k=j*fields.w+i;
    const d=fields.walls,w=fields.w;
    return lerp(lerp(d[k],d[k+1],u-i),lerp(d[k+w],d[k+w+1],u-i),v-j);
  };
  for(const {ring,holes,area} of islands(cliffs)) {
    const seed=Math.floor(noise(ring[0].x*64,ring[0].y*64,map.seed)*2147483647);
    const offshore=ring.every((v,i)=>{
      const dir=outward(ring,i);
      const tile=tileAt(map,v.x+dir.x*.71,v.y+dir.y*.71);
      return tile===3 || tile===4 || tile===6;
    });
    const rise=.713+Math.min(1.574,Math.sqrt(area)*.198)+noise(seed,4,16)*.411;
    const h=rise*colors.height*(offshore ? .711+.441*noise(seed,8,15) : 1);
    const rim=rockWall(batch,ring,h,colors,seed,offshore);
    const cutouts=holes.map((path,i)=>rockWall(batch,path,h,colors,seed+i+1,offshore));
    const spring=!offshore && area>8 && findSpring(map,ring,h,seed);
    if(spring) {
      falls.push(spring);
      springDetail(batch,map,spring);
    }
    fractureBeds(batch,map,ring,h,seed,offshore,spring);
    const topColor=offshore && area<3.3 ? colors.stone[3] : colors.crown;
    const crown=p=>tint(topColor,.888+.155*noise(p.x*31,p.y*31,map.seed)+.063*Math.sin(p.x+p.y));
    cap(rim,cutouts,(a,b,c)=>batch.tri(point(a,h),point(b,h),point(c,h),crown(a),crown(b),crown(c)));
    if(offshore)continue;
    const bounds=new T.Box2().setFromPoints(ring);
    const candidates=[];
    for(let j=Math.max(0,Math.floor(bounds.min.y));j<Math.min(map.h,bounds.max.y);j++){
      for(let i=Math.max(0,Math.floor(bounds.min.x));i<Math.min(map.w,bounds.max.x);i++){
        const x=i+.5,z=j+.5,k=j*map.w+i;
        if(map.tiles[k]!==4 || !contains(ring,x,z) || holes.some(l=>contains(l,x,z)))continue;
        plateaus[k]=h;
        if(map.biome!=='highland')continue;
        const r=Math.min(2.45,-cliffDistance(x,z)-.316);
        if(r>.901)candidates.push({x,z,r});
      }
    }
    candidates.sort((a,b)=>b.r-a.r);
    let count=0;
    for(const q of candidates){
      if(spring && (q.x-spring.p.x)**2+(q.z-spring.p.y)**2<(q.r+1.24)**2)continue;
      if(summits.some(s=>(q.x-s.x)**2+(q.z-s.z)**2<(.897*(q.r+s.r))**2))continue;
      summits.push(q);
      peak(batch,q.x,q.z,h,q.r,seed+count);
      if(++count>=Math.min(5,Math.ceil(area/31)))break;
    }
  }
  // Foliage only uses the level portions of the plateaus. The bevels and snow
  // slopes are deliberately excluded, since a trunk would appear to float.
  return (x,z)=>{
    const tile=tileAt(map,x,z);
    if(tile===3 || tile===6)return WATER;
    if(tile!==4)return 0;
    const y=plateaus[Math.floor(z)*map.w+Math.floor(x)];
    if(!y || cliffDistance(x,z)>-.411)return null;
    if(falls.some(({p,n})=>(x-p.x+n.x)**2+(z-p.y+n.y)**2<1.619))return null;
    if(summits.some(s=>(s.x-x)**2+(s.z-z)**2<(s.r+.145)**2))return null;
    return y;
  };
}

export function createTerrain(scene,map) {
  const root=new T.Group();
  root.name='Terrain';
  const colors=themes[map.biome] || themes.coast;
  const shore=contours(map,t=>t!==3 && t!==6,'shore');
  const cliffs=contours(map,t=>t===4,'cliff');
  const fields=makeFields(map,shore,cliffs);
  const grain=makeGrain(map.seed);
  const clock={value:0};
  const ground=paintedMaterial(fields,grain,colors,clock,false);
  const water=paintedMaterial(fields,grain,colors,clock,true);
  const beach=new T.MeshLambertMaterial({vertexColors:true});
  const solid=weatheredRock(grain);
  floorMeshes(root,map,fields,shore,ground,water);
  // A single cliff batch is cheaper on the compact introductory island. On
  // larger maps the camera and the shadow pass can cull 24 m cells separately.
  const shoreBatch=triangles(),cliffBatch=triangles(map.w*map.h>7500?24:0),falls=[];
  banks(shoreBatch,shore,colors,map.seed);
  const surfaceAt=escarpments(cliffBatch,map,fields,cliffs,colors,falls);
  shoreBatch.flush(root,'Beach',beach);
  cliffBatch.flush(root,'Cliffs',solid,true);
  const cascade=cascades(root,falls,grain,clock);
  scene.add(root);
  function update(seconds) {
    clock.value=Number.isFinite(seconds)?seconds:0;
  }
  let disposed=false;
  function dispose() {
    if(disposed)return;
    disposed=true;
    root.removeFromParent();
    root.traverse(o=>o.geometry?.dispose());
    root.clear();
    ground.dispose();water.dispose();beach.dispose();solid.dispose();cascade?.dispose();
    fields.texture.dispose();grain.dispose();
  }
  return {update,dispose,surfaceAt};
}
