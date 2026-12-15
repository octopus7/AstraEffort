// Run from the warfare directory after building both esbuild entries.
// Only the runtime files enter the release. No browser state or QA saves.
import {readFileSync as bytes,writeFileSync,mkdirSync} from 'node:fs';
import {crc32,deflateRawSync} from 'node:zlib';
import {catalog,conceptPath} from '../../src/catalog.js';

const text=file=>bytes(file,'utf8');
const pages=['index.html','viewer.html'];
const style=['src/game/menu.css','src/game/hud.css','src/style.css'];
const art=['concepts/keyart.avif','concepts/chapters.avif',
  ...new Set(catalog.map(m=>conceptPath(m.sheet))), ...catalog.map(m=>'public/thumbs/'+m.id+'.png')];
const atlas='public/game/portrait-atlas.js';
const files=[...pages,...style,...art,atlas,'public/game.js','public/viewer.js',
  'public/THREE-LICENSE.txt',...catalog.map(m=>'public/models/'+m.id+'.glb')];
const target='release';
mkdirSync(target,{recursive:true});

// Standard single-volume ZIP32, UTF-8 names. Fixed ZIP timestamps make output
// byte-for-byte reproducible with the same assets, Node and zlib version.
function zip(out,entries){
  const body=[],directory=[];
  let at=0;
  for(const path of entries) {
    const name=Buffer.from(path);
    const input=bytes(path),checksum=crc32(input);
    const deflate=deflateRawSync(input,{level:9});
    const data=deflate.length<input.length?deflate:input;
    const local=Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50,0);
    local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);
    local.writeUInt16LE(data===input?0:8,8);
    local.writeUInt16LE(((2026-1980)<<9)|(12<<5)|16,12);
    local.writeUInt32LE(checksum,14);local.writeUInt32LE(data.length,18);
    local.writeUInt32LE(input.length,22);local.writeUInt16LE(name.length,26);
    const header=Buffer.alloc(46);
    header.writeUInt32LE(0x02014b50);header.writeUInt16LE(20,4);
    local.copy(header,6,4,30);
    header.writeUInt32LE(at,42);
    directory.push(header,name);
    body.push(local,name,data);at+=local.length+name.length+data.length;
  }
  const index=Buffer.concat(directory),end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);
  end.writeUInt32LE(index.length,12);end.writeUInt32LE(at,16);
  const result=Buffer.concat([...body,index,end]);
  writeFileSync(out,result);console.log(out,entries.length,'files',result.length,'bytes');
}

function singleFile(out) {
  const [main,viewer]=pages.map(text);
  const body=source=>source.split('<body>')[1].split('<script src=')[0];
  const data={};
  for(const path of [...art,atlas])data[path]=bytes(path).toString('base64');
  const pageData={
    game:{title:'WARFARE · 코발트 전선',body:body(main),css:style.slice(0,2).map(text).join('\n')},
    models:{title:'WARFARE · 3D 모델 뷰어',body:body(viewer).replace('href="index.html"','href="#home"'),css:text(style[2])}
  };
  const boot=String.raw`
(function(){
  const blobs=new Map();
  function url(path) {
    if(path==='viewer.html')return '#models';
    if(blobs.has(path))return blobs.get(path);
    if(!Object.hasOwn(data,path))throw Error('Missing asset '+path);
    const binary=atob(data[path]);
    const buffer=new Uint8Array(binary.length);
    for(let i=0;i<buffer.length;i++)buffer[i]=binary.charCodeAt(i);
    const type=path.endsWith('.js')?'application/javascript':path.endsWith('.avif')?'image/avif':'image/png';
    const link=URL.createObjectURL(new Blob([buffer],{type}));
    blobs.set(path,link);
    return link;
  }
  globalThis.warfareAsset=url;
  const isViewer=()=>!!location.hash&&location.hash!=='#home';
  const models=isViewer();
  addEventListener('hashchange',()=>{if(isViewer()!==models)location.reload();});
  const page=models?pages.models:pages.game;
  document.title=page.title;
  const skin=document.createElement('style');
  skin.textContent=page.css.replace(/\.\.\/\.\.\/(concepts\/\w+\.avif)/g,(_,path)=>url(path));
  document.head.append(skin);
  document.currentScript.insertAdjacentHTML('beforebegin',page.body);
  if(models)showModels();else playGame();
})();
`;
  const script='const data='+JSON.stringify(data)+';\nconst pages='+JSON.stringify(pageData)
    +';\nfunction playGame(){\n'+text('public/game.js')+'\n}\nfunction showModels(){\n'+text('public/viewer.js')+'\n}\n'+boot;
  const head=main.slice(0,main.indexOf('<link rel="preload"'));
  const html=head+'\n<!--\n'+text('public/THREE-LICENSE.txt')+'\n-->\n</head><body>\n<script>\n'
    +script.replace(/<\/script/gi,'<\\/script')+'\n</script>\n</body></html>\n';
  writeFileSync(out,html);console.log(out,Buffer.byteLength(html),'bytes');
}

singleFile(target+'/Warfare.html');
zip(target+'/Warfare-web.zip',files);
