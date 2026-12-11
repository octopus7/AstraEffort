// Node 18+. Build only the public static assets, without source art or tools.
const fs=require("node:fs");
const path=require("node:path");
const {allModels,modelPath}=require("../game.js");

const root=path.resolve(__dirname,"..");
const out=path.join(root,"dist");
const limit=25*1024**2;
const names=["index.html","catalog.js","scene.js","hud.js","game.js",...allModels.map(modelPath)];
const files=names.map(name=>{
  const source=path.join(root,name);
  const stat=fs.lstatSync(source);
  if (!stat.isFile() || !stat.size || stat.size>limit) throw Error("Invalid asset size or type: "+name);
  return {name,source,size:stat.size};
});
function checkContents(folder,prefix="") {
  if(!fs.existsSync(folder)) return;
  if(!fs.lstatSync(folder).isDirectory()) throw Error("Unexpected path: "+folder);
  for(const entry of fs.readdirSync(folder,{withFileTypes:true})) {
    const key=prefix+entry.name;
    if(entry.isDirectory() && names.some(name=>name.startsWith(key+"/"))) {
      checkContents(path.join(folder,entry.name),key+"/");
    } else if(!entry.isFile() || !names.includes(key)) {
      throw Error("Unexpected file in dist. Check before deploying: "+key);
    }
  }
}
checkContents(out);
for(const {name,source,size} of files) {
  const target=path.join(out,name);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(source,target);
  if (fs.statSync(target).size!==size) throw Error("Incomplete asset: "+name);
}
const largest=files.reduce((a,b)=>a.size>b.size?a:b);
const mib=n=>(n/1024**2).toFixed(2)+" MiB";
console.log(files.length,"files,",mib(files.reduce((n,f)=>n+f.size,0)),"in",out);
console.log("Largest file:",largest.name,mib(largest.size),"/",mib(limit));
