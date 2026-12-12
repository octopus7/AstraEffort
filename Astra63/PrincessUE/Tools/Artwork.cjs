// Export individual vector motifs and actual model previews from the original offline renderer.
// Run once when artwork changes. There is no browser or web view in the Unreal package.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs');
const source=path.resolve(__dirname,'../../Princess'), target=path.resolve(__dirname,'../Saved/Import/Art');
const game=require(path.join(source,'game.js'));
fs.mkdirSync(target,{recursive:true});
async function exportArt() {
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage();
    page.on('pageerror',e=>console.error(e));
    for(const name of ['catalog','language','ui','pose','scene','hud']){
      let content=fs.readFileSync(path.join(source,name+'.js'),'utf8');
      if(name==='ui') content+='\nconst playText=salonUI.ko;';
      if(name==='hud')content=content.replace('  let layout=null;',`
  const images={};
  function emit(id,w,h,draw){
    c.canvas.width=w*2;c.canvas.height=h*2;
    c.scale(2,2);c.lineCap=c.lineJoin='round';c.translate(w/2,h/2);draw();
    images[id]=c.canvas.toDataURL();
  }
  for(const lang of ['ko','en']){
    const l=salonUI[lang];
    for(const [id,icon] of Object.entries({wardrobe:dressIcon,talk:speech,journal:book,tomorrow:moon})){
      emit(id+lang,148,154,()=>command(id,l[id],0,-6,icon,id==='wardrobe'));
    }
  }
  for(let id of ['settings','camera','sound','close','left','right','soundOn']){
    state.sound=id==='soundOn';
    emit(id,66,66,()=>small(state.sound?'sound':id,id,0,0,25));
  }
  for(let i=0;i<4;i++)emit('Season'+i,106,106,()=>seasonIcon(i));
  for(let i=0;i<5;i++)emit('Eye'+i,48,42,()=>eyeIcon(i));
  emit('Heart',36,36,()=>heart(0,0,1));
  emit('Flourish',218,22,()=>flourish(0,0,103));
  emit('Moon',70,70,moon);
  emit('Book',80,80,book);
  emit('Panel',462,622,()=>panel(-211,-291,422,582));
  emit('Banner',820,190,()=>panel(-390,-75,780,150));
  for(let n of [0,1]){
    emit('Pill'+n,234,68,()=>plaque(-111,-28,222,56,n));
    emit('Tile'+n,160,128,()=>{
      box(-78,-62,156,124,13,n?'#28736f':'#fff6e4',n?deep:'#c49b5e',2);
      box(-75,-59,150,118,11,null,n?'#b0ebe096':'#d7b07970',1);
    });
  }
  return images;
`);
      await page.addScriptTag({content});
    }
    const write=(name,data)=>fs.writeFileSync(path.join(target,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
    const art=await page.evaluate(()=>{
      const sheet=document.createElement('canvas');
      sheet.width=1200;sheet.height=750;
      return drawHUD(sheet.getContext('2d'),1200,750,{lang:'ko'},[]);
    });
    for(const [name,data] of Object.entries(art)) write(name,data);
    await page.evaluate(()=>{
      window.canvas=document.createElement('canvas');
      window.r=renderer(canvas);
      window.bank={};
    });
    for(const id of game.allModels){
      const raw=fs.readFileSync(path.join(source,game.modelPath(id))).toString('base64');
      await page.evaluate(async ([id,raw])=>{
        bank[id]=await r.upload(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer);
      },[id,raw]);
    }
    const cards=await page.evaluate(()=>{
      window.pieces=separateClothes(bank.Princess);
      const out={};
      for(const tab of ['mouths','brows']){
        r.faceCards(pieces.base.concat(bank.Mouths),tab).forEach((image,i)=>{
          if(image)out[tab+i]=image.toDataURL();
        });
      }
      return out;
    });
    for(const [name,data] of Object.entries(cards))write(name,data);
    for(let i=0;i<12;i++){
      const batch=await page.evaluate(i=>{
        const suit=salonCatalog.suits[i];
        const dress=i?bank[suit.key]:pieces.aqua;
        const body=suit.winter?pieces.winterBase:pieces.base;
        const out={};
        out['Dress'+i]=r.thumbnail(dress).toDataURL();
        const poses=r.portraits(body,dress,suit.ribbon,0,12,0,0,0);
        for(let n=0;n<12;n++)out['Pose'+i+'_'+n]=poses[n].toDataURL();
        if(i===0||i===4||i===11){
          canvas.width=1280;canvas.height=720;
          const season=salonCatalog.seasons[i===0?1:3];
          r.draw({actor:body,dress,ribbon:suit.ribbon,pose:poseRig.poses[i===4?1:i],
            angle:0,zoom:1,background:[bank.Architecture,bank.Furniture,bank[season.key]],light:season.light});
          out['Reference'+i]=canvas.toDataURL();
        }
        return out;
      },i);
      for(const [name,data] of Object.entries(batch))write(name,data);
    }
    console.log('Exported',fs.readdirSync(target).length,'art elements and references');
  }finally{await browser.close();}
}
exportArt().catch(e=>{console.error(e);process.exitCode=1;});
