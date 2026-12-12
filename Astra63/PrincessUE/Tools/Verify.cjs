// Compare raw renders from the same framing. No resizing or color remapping.
// Uses sharp only for lossless PNG decoding.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),sharp=require("sharp");
const root=path.resolve(__dirname,'..');
const results=path.resolve(process.argv[2]||path.join(root,'Saved/Review'));
async function compare(id,name){
  const files=[path.join(root,'Saved/Import/Art/Reference'+id+'.png'),path.join(results,name+'.png')];
  const [a,b]=await Promise.all(files.map(file=>sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true})));
  assert.equal(a.info.width,b.info.width);
  assert.equal(a.info.height,b.info.height);
  const n=a.info.width*a.info.height;
  let sum=0,big=0;
  for(let i=0;i<n;i++){
    let e=0;
    for(let c=0;c<3;c++)e+=Math.abs(a.data[3*i+c]-b.data[3*i+c]);
    sum+=e;
    if(e>96)big++;
  }
  console.log(name,'mean absolute channel difference', (sum/n/3).toFixed(3),'/255; pixels over 32 mean error', (100*big/n).toFixed(2)+'%');
  assert.ok(sum/n/3<12 && big/n<.1,'Check framing, visibility and texture quality');
}
(async()=>{
  for(let [id,name] of [[0,'Summer'],[4,'Wave'],[11,'Hooray']])await compare(id,name);
  for(let name of ['Welcome','Home','Wardrobe','Calendar','Poses','Mouth','Brows','Chat','Diary','Settings','Spring','Autumn']){
    const file=path.join(results,name+'.png');
    assert(fs.statSync(file).size>30000,'Blank render: '+name);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
