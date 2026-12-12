// Bake the three authored GLB sets to the SalonImport static geometry format.
// Coordinates in the artwork are metres, X right, Y into the garden, Z up.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=path.join(__dirname,'..','Saved','Decor');
const out=path.join(root,'Import');
const readScene=require('../../Princess/scene.js').readScene;
fs.mkdirSync(out,{recursive:true});
const num=x=>{const b=Buffer.alloc(4);b.writeInt32LE(x);return b};
const str=s=>Buffer.concat([num(s.length+1),Buffer.from(s+'\0','ascii')]);
const expected=[];
function save(name,groups){
  const chunks=[num(0),num(groups.size)];
  for(const [key,parts] of groups){
    const [kind,tex]=key.split('/');
    let n=0;
    for(const item of parts){
      for(let j=0;j<item.idx.length;j++)item.idx[j]+=n;
      n+=item.v.length/16;
    }
    const indices=Buffer.concat(parts.map(p=>Buffer.from(p.idx.buffer)));
    chunks.push(str('Decor'+kind),str(tex),num(n),num(indices.length/4),
      ...parts.map(p=>Buffer.from(p.v.buffer)),indices,num(0));
  }
  fs.writeFileSync(path.join(out,name+'.mesh'),Buffer.concat(chunks));
  expected.push(name);
  console.log(name,groups.size,'materials');
}
function style(region,name){
  if(region==='Garden'){
    if(name==='Garden | Lantern panes')return 29;
    if(name==='Garden | Mountain ridges')return 30;
    if(/Far wood|summer clouds/i.test(name))return 12;
    if(/Fountain water/i.test(name))return 13;
    if(/Palace glazing/i.test(name))return 14;
    if(/Linden grove|Boxwood|Hydrangea|Rose garlands|Flower border|Foliage|Blossom|Sprigs|Cypress|Spruce/i.test(name))return 11;
    return 10;
  }
  if(/^Glazing/i.test(name))return 15;
  if(name==='Reading lamp | shade')return 25;
  if(name==='Reading lamp | metal')return 26;
  if(name==='Reading lamp | bulb')return 27;
  if(name==='Hearth | hot coals')return 28;
  if(/Oak/i.test(name))return 1;
  if(/Aubusson/i.test(name))return 2;
  if(/brass|candlesticks|minute hand/i.test(name))return 5;
  if(/voile|curtain|drapery|swag/i.test(name))return 3;
  if(/damask|panels|wallpaper/i.test(name))return 4;
  if(/gilt|brass|clock|gold|metal|jewel/i.test(name))return 5;
  if(/mantel|hearth|stone|marble/i.test(name))return 6;
  if(/porcelain|teapot|china|glass|tea service/i.test(name))return 8;
  if(/bookcase|walnut|library|table|casework|parquet/i.test(name)&&!/ivy|book[s ]|bust/i.test(name))return 7;
  if(/chair|throw|cushion|pillow|velvet/i.test(name))return 9;
  return 0;
}
// Fan-shaped wings with an inlaid leading edge. Signed hinge distance and
// phase in UV0 let the two wings flap at a common thorax in the vertex stage.
function butterflies(groups){
  const v=[],idx=[];
  for(const [x,y,z,phase] of [[-1.056,5.67,1.46,.18],[1.15,5.45,1.02,.62]]){
    const upper=phase<.5?[.23,.68,1]:[1,.611,.099],lower=phase<.5?[.125,.405,.913]:[.958,.32,.051];
    const at=(a,b,color)=>{
      const i=v.length/16;
      v.push(y*100,x*100+a,z*100+b,-1,0,0,...color,a,phase,0,0,0,0,0);
      return i;
    };
    const tri=(a,b,c)=>idx.push(a,b,c,a,c,b);
    const edge=[.053,.032,.098];
    for(const side of [-1,1]){
      for(const [outline,col] of [
        [[[.24,.12],[1.28,2.3],[3.15,3.84],[4.94,4.06],[5.21,3.54],[4.76,1.48],[3.72,.15],[2.37,-.3],[.21,-.4]],upper],
        [[[.26,-.16],[2.88,-.11],[4.01,-.76],[3.9,-1.59],[2.83,-2.94],[1.51,-2.91],[.6,-2.34],[.26,-.5]],lower]]){
        const center=at(1.65*side,col===upper?.81:-1.14,col);
        let prev;
        for(const [a,b] of outline){
          const inner=at(a*side*.87,b*.87,col),outer=at(a*side,b,edge);
          if(prev){tri(center,prev[0],inner);tri(prev[0],prev[1],outer);tri(prev[0],outer,inner);}
          prev=[inner,outer];
        }
      }
    }
    const a=at(-.36,1.27,edge),b=at(.36,1.27,edge),c=at(0,-2.08,edge);
    tri(a,b,c);
  }
  groups.set('24/White',[{v:new Float32Array(v),idx:new Uint32Array(idx)}]);
}
function convert(folder,file,name){
  const src=fs.readFileSync(path.join(root,folder,file+'.glb'));
  const {doc,bytes}=readScene(src.buffer.slice(src.byteOffset,src.byteOffset+src.length));
  function values(ix){
    if(ix===undefined)return null;
    const entry=doc.accessors[ix],raw=bytes(entry.bufferView);
    const ArrayClass={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[entry.componentType];
    if(doc.bufferViews[entry.bufferView].byteStride||entry.sparse)throw Error('Unexpected artwork layout');
    return new ArrayClass(raw.buffer,raw.byteOffset+(entry.byteOffset||0),
      entry.count*{SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[entry.type]);
  }
  const maps=(doc.images||[]).map(i=>{
    const buff=Buffer.from(bytes(i.bufferView));
    // Preserve the original package references when repainting architecture.
    // Other images deduplicate by content.
    const fixed=folder==='Architecture'&&file==='Common'?{
      Oak:'326c9e5055091',Aubusson:'28a0aff62da9a',FleurDamask:'5cb06370771cc',LyonSilk:'57563c480f014'
    }[i.name]:null;
    const key='Studio_'+(fixed||crypto.createHash('sha256').update(buff).digest('hex').slice(0,13));
    fs.writeFileSync(path.join(out,key+(i.mimeType==='image/png'?'.png':'.jpg')),buff);
    return key;
  });
  const groups=new Map();
  for(const m of doc.meshes)for(const p of m.primitives){
    const a=p.attributes,P=values(a.POSITION),N=values(a.NORMAL),C=values(a.COLOR_0),T=values(a.TEXCOORD_0);
    const color=doc.materials[p.material].pbrMetallicRoughness.baseColorTexture;
    const id=style(folder,m.name);
    if(id===15&&!T)throw Error('Missing pane UVs');
    const key=id+'/'+(color?maps[doc.textures[color.index].source]:'White');
    const v=new Float32Array(16*P.length/3);
    for(let i=0;i<P.length/3;i++){
      v.set([-100*P[3*i+2],100*P[3*i],100*P[3*i+1],-N[3*i+2],N[3*i],N[3*i+1],
        C?C[4*i]/255:1,C?C[4*i+1]/255:1,C?C[4*i+2]/255:1,T?.[2*i]||0,T?.[2*i+1]||0],16*i);
    }
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({v,idx:Uint32Array.from(values(p.indices))});
    if(process.argv.includes('--verbose'))console.log(id,m.name);
  }
  if(name==='Spring')butterflies(groups);
  if(folder==='Garden'){
    // World-space rain sits between the glazing, the terrace and the middle
    // distance. Solid foliage and window hardware occlude the two layers.
    const sheets=[];
    for(const [y,w] of [[6.1,6.4],[10.7,9.6]]){
      const v=[];
      for(let j=0;j<4;j++){
        const u=j%2,z=j>>1;
        v.push(100*y,(u-.5)*200*w,610*z,-1,0,0,1,1,1,u,1-z,0,0,0,0,0);
      }
      sheets.push({v:new Float32Array(v),idx:Uint32Array.from([0,2,1,2,3,1])});
    }
    groups.set('31/White',sheets);
  }
  save(name,groups);
}
// Each effect occupies real scene space and gets occluded by nearby geometry.
// Seed is constant over a quad so the vertex shader can move it as a unit.
let seed=239751;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function effects(name,build){
  const data=new Map();
  const quad=(kind,x,y,z,w,h,dx=1,dy=0,lean=0,s=rand())=>{
    if(!data.has(kind))data.set(kind,{vertices:[],faces:[]});
    const {vertices,faces}=data.get(kind),base=vertices.length/16;
    for(let i=0;i<4;i++){
      const u=i%2,v=i>>1,U=(u-.5)*w,V=(.5-v)*h;
      vertices.push(100*(y+dy*U),100*(x+dx*U+lean*V),100*(z+V),-dx,dy,0,s,.9,1,u,v,0,0,0,0,0);
    }
    for(const j of [0,1,2,2,1,3])faces.push(j+base);
  };
  build(quad);
  const groups=new Map();
  for(const [id,g] of data)groups.set(id+'/White',[{v:new Float32Array(g.vertices),idx:new Uint32Array(g.faces)}]);
  save(name,groups);
}
effects('Hearthlight',quad=>{
  // The fire follows the slanted brass grate behind the table.
  const f=(k,x,h,w,z,d=0)=>quad(k,2.59514+.74317*x-.6691*d,2.60102-.66910*x-.74317*d,z,w,h,.74317,-.66910);
  f(16,0,.88,1.19,.399,.023);
  for(let i=0;i<12;i++){
    const t=(i/11-.5)*.62,h=(.245+.36*rand())*(1-.8*Math.abs(t));
    f(17,t,h,.13+rand()*.158,.19+h*.5,.035+i*.0015);
  }
  for(let i=0;i<20;i++)f(18,rand()*.53-.265,.018,.009,.21+i*.024,.064);
  for(const [x,y,z] of [[2.134006,3.016199,1.937],[2.203864,2.953304,1.978],[2.273722,2.890408,1.937]]){
    quad(19,x,y,z+.035,.25,.25,.74317,-.66910);
    quad(20,x,y-.003,z+.025,.032,.066,.74317,-.66910);
  }
  for(let i=0;i<3;i++)quad(21,1.194+(i-1)*.018,.777+i*.001,.835,.089,.166);
  quad(19,-2.094035,2.185,1.735,.64,.58);
  for(let i=0;i<44;i++){
    const d=.011+rand()**2*.019;
    quad(23,-1.06-rand()*1.08,.82+rand()*1.17,.78+rand()*1.44,d,d);
  }
});
effects('Sunbeams',quad=>{
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=side*(.8+.31*i),y=4.52-.9*Math.abs(x);
      quad(22,x-.32,y,1.53,.53+.18*rand(),3.30,1,0,.29);
    }
  }
  for(let i=0;i<156;i++){
    const x=(rand()*.9+.58)*(rand()<.5?1:-1), y=.12+rand()*3.28;
    const d=.009+rand()**2*.027;
    quad(23,x,y,rand()*2.7,d,d);
  }
});
if(!process.argv.includes('--effects')){
  convert('Architecture','Common','Architecture');
  convert('Architecture','Open','ShutterOpen');
  convert('Architecture','Closed','ShutterClosed');
  convert('Furnishings','Common','Furniture');
  convert('Furnishings','Clock','Clock');
  for(const s of ['Spring','Summer','Autumn','Winter']){
    convert('Garden',s,s==='Summer'?'Garden':s);
    convert('Furnishings',s,'Dressing'+s);
  }
}
fs.writeFileSync(path.join(out,'assets.txt'),expected.join('\n')+'\n');
