"use strict";

async function fileReader() {
  if (location.protocol!=="file:") return async path=>{
    const response=await fetch(path);
    if (!response.ok) throw Error(path+"을 불러오지 못했습니다.");
    return response.arrayBuffer();
  };
  const picker=document.getElementById("files"),label=document.getElementById("message");
  const paths=allModels.map(modelPath);
  label.textContent="이 페이지가 있는 폴더를 선택하세요. 모델 "+paths.length+"개 중 필요한 파일만 기기에서 읽습니다.";
  picker.hidden=false;
  const folder=await new Promise(resolve=>{
    picker.onchange=()=>{
      const files=new Map();
      for (const f of picker.files) {
        const path=f.webkitRelativePath?.split("/").slice(1).join("/") || f.name;
        if (paths.includes(path)) files.set(path,f);
      }
      const missing=paths.filter(path=>!files.has(path));
      if (!missing.length) resolve(files);
      else label.textContent="폴더를 다시 선택해 주세요. 찾을 수 없는 파일은 "+missing.join(", ")+"입니다.";
    };
  });
  picker.hidden=true;
  return path=>folder.get(path).arrayBuffer();
}

async function startGame() {
  const el=id=>document.getElementById(id);
  const canvas=el("view"), overlay=el("hud"), controls=el("controls");
  const ctx=overlay.getContext("2d");
  const {upload,draw,thumbnail}=renderer(canvas);
  const read=await fileReader(),models=new Map(),thumbs=[];
  const notice=el("notice"),progress=el("progress");
  notice.oncancel=e=>e.preventDefault();
  let s=loadSession(),loading=false;

  async function prepare(next) {
    const ids=requiredModels(next).filter(id=>!models.has(id));
    if (ids.length) {
      el("message").textContent=next.screen==="wardrobe"?"옷장을 준비하고 있어요.":
        next.screen==="journal"?"일기를 펼치고 있어요.":gameCatalog.seasons[next.season].name+" 응접실을 준비하고 있어요.";
      const bytes=modelSize(ids);
      el("amount").textContent=(location.protocol==="file:"?"기기에서 읽을 용량":"예상 데이터")+" 약 "+inMB(bytes);
      progress.max=bytes;
      progress.value=0;
      if(!notice.open) notice.showModal();
      const results=await Promise.allSettled(ids.map(async id=>{
        const parts=await upload(await read(modelPath(id)));
        models.set(id,parts);
        progress.value+=sizeOf(id);
      }));
      const failed=results.find(r=>r.status==="rejected");
      if (failed) throw failed.reason;
    }
  }
  await prepare(s);
  const {base,winterBase,aqua}=separateClothes(models.get("Princess"));
  const dressFor=i=>i===0?aqua:models.get(suits[i].key);
  function save(){
    try {localStorage.setItem(SAVE_ID,saveData(s));s.saved=true;}
    catch {s.saved=false;}
  }
  save();

  let hover="", pending=false, changed=false, drag=null, sound, timer;
  function play(id) {
    if(!s.sound || !window.AudioContext)return;
    sound ||= new AudioContext();
    if (sound.state==="suspended") sound.resume();
    const notes=id==="equip" || id==="advance"?[523.25,659.25,783.99]:[698.46];
    notes.forEach((hz,i)=>{
      const time=sound.currentTime+.075*i;
      const osc=sound.createOscillator(),volume=sound.createGain();
      osc.frequency.value=hz;
      volume.gain.setValueAtTime(.001,time);
      volume.gain.exponentialRampToValueAtTime(.052,time+.013);
      volume.gain.exponentialRampToValueAtTime(.001,time+.26);
      osc.connect(volume).connect(sound.destination);
      osc.start(time);
      osc.stop(time+.28);
    });
  }

  async function click(id) {
    if (loading) return;
    const before=s.screen;
    const next={...s,visible:s.visible.slice()};
    act(next,id);
    // Commit the selection only after every required model is ready.
    loading=true;
    try {
      await prepare(next);
      for (const i of cardsFor(next)) thumbs[i] ||= thumbnail(dressFor(i));
      s=next;
      if (before!==s.screen) hover="";
      save();
      play(id);
    } catch(error) {
      console.error(error);
      s.toast="불러오지 못했어요. 다시 선택해 주세요.";
    } finally {
      notice.close();
      loading=false;
    }
    clearTimeout(timer);
    if(s.toast) timer=setTimeout(()=>{s.toast="";redraw(false);},2600);
    el("live").textContent=s.toast || (s.screen==="talk"?s.line:s.screen==="wardrobe"?suits[s.preview].name:"");
    redraw();
  }

  // Keep actual keyboard-accessible buttons aligned with the illustrated controls.
  function buttons(items) {
    const keep=new Set(items.map(a=>a.id));
    for(const button of [...controls.children])if(!keep.has(button.id))button.remove();
    for(const a of items) {
      let b=el(a.id);
      if(!b) {
        b=document.createElement("button");
        b.type="button";
        b.id=a.id;
        b.onclick=()=>click(a.id);
        b.onpointerenter=()=>{hover=a.id;redraw(false);};
        b.onpointerleave=()=>{hover="";redraw(false);};
        controls.appendChild(b);
      }
      Object.assign(b.style,{left:a.x+"px",top:a.y+"px",width:a.w+"px",height:a.h+"px"});
      b.setAttribute("aria-label",a.label);
      if(a.pressed===undefined)b.removeAttribute("aria-pressed");
      else b.setAttribute("aria-pressed",String(a.pressed));
    }
  }

  function redraw(sceneChanged=true) {
    changed ||= sceneChanged;
    if (pending) return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      const dpi=Math.min(2,devicePixelRatio);
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if (w===0 || h===0) return;
      for (const layer of [canvas,overlay]) {
        const width=Math.round(w*dpi),height=Math.round(h*dpi);
        if (layer.width!==width || layer.height!==height) {
          layer.width=width;
          layer.height=height;
          changed=true;
        }
      }
      ctx.setTransform(overlay.width/w,0,0,overlay.height/h,0,0);
      const {actions,layout}=drawHUD(ctx,w,h,s,thumbs,hover);
      buttons(actions);
      if (changed) {
        const season=gameCatalog.seasons[s.season],idx=layout?s.preview:s.equipped;
        const background=[...settingsNames.slice(1),season.key].map((id,i)=>s.visible[i+1]?models.get(id):null);
        const body=suits[idx].winter?winterBase:base;
        draw({background,light:season.light,actor:(s.visible[0]||layout)?body:null,ribbon:suits[idx].ribbon,
              dress:dressFor(idx),angle:s.angle,full:s.full,zoom:s.zoom,layout});
        changed=false;
      }
    });
  }
  canvas.onpointerdown=e=>{
    if (!["main","wardrobe"].includes(s.screen)) {click("close");return;}
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,angle:s.angle};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    s.angle=drag.angle-(e.clientX-drag.x)*.012;
    redraw();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onwheel=e=>{
    if(s.screen!=="main")return;
    e.preventDefault();
    s.zoom=Math.min(1.72,Math.max(.86,s.zoom*Math.exp(-.001*e.deltaY)));
    redraw();
  };
  window.addEventListener("keydown",e=>{
    if(loading) return;
    if(e.key==="Escape" && s.screen!=="main") click("close");
    else if(["main","wardrobe"].includes(s.screen) && ["ArrowLeft","ArrowRight"].includes(e.key)){
      e.preventDefault();
      s.angle+=e.key==="ArrowRight"?Math.PI/12:-Math.PI/12;
      redraw();
    }
  });
  window.addEventListener("resize",()=>redraw());
  el("notice").close();
  redraw();
}

startGame().catch(error=>{
  document.getElementById("message").textContent=error.message;
  document.getElementById("amount").textContent="";
  document.getElementById("progress").hidden=true;
  console.error(error);
});
