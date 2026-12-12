// Offline only. All gameplay runs natively and does not need the web project.
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname,'..');
const source = path.resolve(root,'../Princess');
const read = name => require(path.join(source,name));
const game = read('game.js'), rig = read('pose.js'), language = read('language.js'), ui = read('ui.js');
const out = path.join(root,'Saved/Import');
fs.mkdirSync(out,{recursive:true});
const files = new Map(), images = new Map();
const int = n => {const b=Buffer.alloc(4); b.writeInt32LE(n); return b;};
const str = s => Buffer.concat([int(s.length+1),Buffer.from(s+'\0','ascii')]);
const floats = nums => Buffer.from(Float32Array.from(nums).buffer);
const smooth = (a,b,x) => {let u=Math.min(1,Math.max(0,(x-a)/(b-a))); return u*u*(3-2*u);};
// Convert the continuous pivot fields in scene.js to a shared nine-bone rig.
function binding(j,x,y) {
  const arm=x<0?3:6;
  if(j===2||j>=5)return [1,2,smooth(1.025,1.23,y)];
  if(j===3||j===4) {
    if(j===3&&y<.808)return [arm+1,arm+2,1-smooth(.757,.808,y)];
    if(j===3&&y<1.006)return [arm,arm+1,1-smooth(.912,1.006,y)];
    return [1,arm,(1-smooth(1.122,1.213,y))*(j===4?smooth(.073,.18,Math.abs(x)):1)];
  }
  return [0,1,smooth(.78,1.05,y)];
}
for(const id of game.allModels) {
  const buffer=fs.readFileSync(path.join(source,game.modelPath(id)));
  const {doc:d,bytes}=read('scene.js').readScene(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length));
  function data(index) {
    if(index===undefined)return null;
    const a=d.accessors[index],v=d.bufferViews[a.bufferView];
    const ctor={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    if(v.byteStride||a.sparse)throw Error('Unexpected GLB layout');
    const raw=bytes(a.bufferView);
    return new ctor(raw.buffer,raw.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type]);
  }
  const background=['Architecture','Furniture','Spring','Garden','Autumn','Winter'].includes(id);
  const textures=(d.images||[]).map((image,i)=>{
    const pixels=Buffer.from(bytes(image.bufferView));
    const key=require('crypto').createHash('sha256').update(pixels).digest('hex');
    if(!images.has(key)){
      const name=id+'_'+i;
      fs.writeFileSync(path.join(out,name+(image.mimeType==='image/png'?'.png':'.jpg')),pixels);
      images.set(key,name);
    }
    return images.get(key);
  });
  for(const mesh of d.meshes) for(const part of mesh.primitives) {
    const j=background?0:rig.joint(mesh.name);
    const decal=Number(mesh.name.split(' ').at(-1))||1;
    let name=id;
    if(id==='Princess')name=/^1[789] /.test(mesh.name)?'Aqua':/^1[56] /.test(mesh.name)?'SummerLegs':
      [5,6].includes(j)?'Eyes':j===10?'Brows':j===7?'Lips':j===8?'Face':'Elise';
    if(j===9) name='Smile'+decal;
    const attr=part.attributes, pos=data(attr.POSITION), normals=data(attr.NORMAL);
    const colors=data(attr.COLOR_0),uv=data(attr.TEXCOORD_0),lids=data(attr.TEXCOORD_1);
    const idx=data(part.indices), count=pos.length/3;
    const img=d.materials[part.material].pbrMetallicRoughness.baseColorTexture;
    const tex=img?textures[d.textures[img.index].source]:'White';
    const kind= j===5?'Iris':j===8&&uv?'Skin':j===9?'Smile':j===10?'Brow':
      mesh.name.startsWith('10 ')?'Ribbon':background?'Room':'Paint';
    const verts=new Float32Array(count*16);
    for(let i=0;i<count;i++) {
      const [x,y,z]=pos.subarray(i*3,i*3+3);
      const [a,b,t]=binding(j,x,y);
      verts.set([-100*z,100*x,100*y,-normals[i*3+2],normals[i*3],normals[i*3+1],
        colors?colors[4*i]/255:1,colors?colors[4*i+1]/255:1,colors?colors[4*i+2]/255:1,
        uv?.[i*2]||0,uv?.[i*2+1]||0,lids?.[i*2]||0,lids?.[i*2+1]||0,a,b,t],16*i);
    }
    const deltas=[];
    function addMorph(label,delta,side=0){
      const dst=new Float32Array(count*3);
      for(let i=0;i<count;i++)if(!side || (pos[i*3]<0?-1:1)===side) {
        dst[i*3]=-100*delta[i*3+2];dst[i*3+1]=100*delta[i*3];dst[i*3+2]=100*delta[i*3+1];
      }
      deltas.push(Buffer.concat([str(label),Buffer.from(dst.buffer)]));
    }
    for(const [k,target] of (part.targets||[]).entries()) {
      const delta=data(target.POSITION);
      if(([5,6,10].includes(j)&&k<2)||(j===3&&k===0)) {
        for(let s of [-1,1])addMorph((j===3?'Open':k?'Joy':'Blink')+(s<0?'L':'R'),delta,s);
      } else addMorph(j===3?'Fist':j===10?'Brow'+(k-1):j===7?['HideLip','Pout'][k]:'Smile'+k,delta);
    }
    if(j===10) {
      const up=new Float32Array(count*3), tilt=new Float32Array(count*3);
      for(let i=0;i<count;i++){up[i*3+1]=.01;tilt[i*3+1]=.01*Math.max(-1,Math.min(1,(Math.abs(pos[i*3]+.01)-.049)/.026));}
      addMorph('Lift',up);addMorph('Tilt',tilt);
    }
    if(!files.has(name))files.set(name,{background,parts:[]});
    files.get(name).parts.push(Buffer.concat([str(kind),str(tex),int(count),int(idx.length),Buffer.from(verts.buffer),
      Buffer.from(Uint32Array.from(idx).buffer),int(deltas.length),...deltas]));
  }
}
for(const [name,{background,parts}] of files){
  fs.writeFileSync(path.join(out,name+'.mesh'),Buffer.concat([int(background?0:1),int(parts.length),...parts]));
}
console.log(game.allModels.length,'GLBs ->',files.size,'meshes and',images.size,'unique textures');
// Retain the shipped quaternion tables without a JS VM in the game.
const lit=s=>'TEXT('+JSON.stringify(s)+')';
const arr=a=>'{'+a.join(', ')+'}';
const num=x=>Number(x.toFixed(8));
const vector=(a,type)=>type+'('+a.map(x=>type==='FLinearColor'?num(x).toFixed(3)+'f':num(x)).join(', ')+')';
const face=p=>arr([vector(p.mouth,'FVector4'),Number(p.decal.split(' ').at(-1))||1,p.ink]);
const pose=rig.poses.map(p=>{
  const joints=Array.from({length:8},(_,i)=>{
    const [x,y,z,w]=p.joints.slice(i*4,i*4+4),side=i>=2&&i<5?-1:1;
    return vector([side*z,-x,-side*y,w],'FQuat')+'.GetNormalized()';
  });
  return arr([arr(joints),vector(p.spread,'FVector2D'),p.fist,vector(p.lids,'FVector4'),
    vector(p.brows,'FVector2D'),p.blush,vector(p.gaze,'FVector2D'),face(p)]);
});
const catalog=language.catalog('ko');
let cpp=['// Generated by Tools/Extract.cjs from the offline Princess catalog and pose rig.',
  'static const FPreset Poses[] = {\n    '+pose.join(',\n    ')+'\n};',
  'static const FSmile Smiles[] = '+arr(rig.mouths.map(m=>face(m||rig.poses[0])))+';',
  'static const FLinearColor Light[] = '+arr(catalog.seasons.map(s=>vector(s.light,'FLinearColor')))+';',
  'static const FLinearColor Ribbon[] = '+arr(catalog.suits.map(s=>vector(s.ribbon||[0,0,0],'FLinearColor')))+';',
  'static const TCHAR* const Garments[] = '+arr(catalog.suits.map(s=>lit(s.key)))+';',
  'static const TCHAR* const Gardens[] = '+arr(catalog.seasons.map(s=>lit(s.key)))+';'];
for (const [key,get] of Object.entries({
  Outfit:(l,c)=>c.suits.map(s=>s.name),Line:(l,c)=>c.suits.map(s=>s.line),
  Season:(l,c)=>c.seasons.map(s=>s.name),Weather:(l,c)=>c.seasons.map(s=>s.weather),Greeting:(l,c)=>c.seasons.map(s=>s.line),
  PoseName:(l,c)=>c.poses,Mouth:l=>l.mouthNames,Brow:l=>l.browNames,Eye:l=>l.eyeNames,
  Rack:l=>l.tabs,Layer:l=>l.layers,Mode:l=>l.modes
})){
  const pair=['ko','en'].map(l=>get(ui[l],language.catalog(l)));
  cpp.push('static const TCHAR* const '+key+'[2]['+pair[0].length+'] = {\n    '+pair.map(items=>arr(items.map(lit))).join(',\n    ')+'\n};');
}
fs.writeFileSync(path.join(root,'Source/PrincessUE/SalonData.inl'),cpp.join('\n')+'\n','utf8');
