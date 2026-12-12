"use strict";

async function fileReader() {
  if (location.protocol!=="file:") return async path=>{
    const response=await fetch(path);
    if (!response.ok) throw Error(playText.retry+" ("+path+")");
    return response.arrayBuffer();
  };
  const picker=document.getElementById("files"),label=document.getElementById("message");
  const paths=allModels.map(modelPath);
  label.textContent=playText.chooseFolder;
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
      else label.textContent=playText.missing+missing.join(", ");
    };
  });
  picker.hidden=true;
  return path=>folder.get(path).arrayBuffer();
}

async function startGame() {
  const el=id=>document.getElementById(id);
  const {seasons,suits,poses,posePageSize,widePoses,eyeStyles}=salonLanguage.catalog(playLang);
  const canvas=el("view"), overlay=el("hud"), controls=el("controls");
  const ctx=overlay.getContext("2d");
  const {upload,draw,thumbnail,portraits,faceCards}=renderer(canvas);
  const read=await fileReader(),models=new Map(),thumbs=[];
  const notice=el("notice"),progress=el("progress");
  notice.oncancel=e=>e.preventDefault();
  let s=loadSession(playLang),loading=false;

  async function prepare(next) {
    const ids=requiredModels(next).filter(id=>!models.has(id));
    if (ids.length) {
      el("message").textContent=next.screen==="wardrobe"?playText.loadWardrobe:
        next.screen==="journal"?playText.loadDiary:next.faceTab==="mouths"?playText.loadMouths:
        seasons[next.season].name+" · "+playText.loadRoom;
      const bytes=modelSize(ids);
      el("amount").textContent=(location.protocol==="file:"?playText.local:playText.remote)+inMB(bytes);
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
  const bodyFor=i=>{
    const body=suits[i].winter?winterBase:base;
    return models.has("Mouths")?body.concat(models.get("Mouths")):body;
  };
  const faceIcons={};
  let cards=[],portraitKey="",offset={x:0,y:0};
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let from=poseRig.poses[s.pose],target=from,started=-Infinity;
  const duration=350;
  let blinkStart=-Infinity;
  function scheduleBlink(second=false) {
    // Sleep between blinks. Only the short lid movement needs animation frames.
    const delay=second?410:2400+Math.random()*2900;
    setTimeout(()=>{
      const {lids}=target;
      const open=s.previewEyes===eyeStyles.pupil ||
        (s.previewEyes===eyeStyles.natural && lids[0]+lids[1]+lids[2]+lids[3]<2);
      const visible=!document.hidden && (s.visible[0] || layout);
      const blink=visible && open && !reduceMotion.matches;
      if (blink) {
        blinkStart=performance.now();
        redraw(true,false);
      }
      scheduleBlink(blink && !second && Math.random()<.12);
    },delay);
  }
  function poseAt(now) {
    const t=Math.max(0,Math.min(1,(now-started)/duration));
    return poseRig.interpolate(from,target,t*t*(3-2*t));
  }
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
      if (next.faceTab) {
        faceIcons[next.faceTab] ||= faceCards(bodyFor(next.equipped),next.faceTab);
      } else if (next.screen==="poses") {
        const i=next.equipped,first=Math.floor(next.previewPose/posePageSize)*posePageSize;
        const key=[i,next.previewEyes,next.previewMouth,next.previewBrow].join("/");
        if (portraitKey!==key) {cards=[];portraitKey=key;}
        if (!cards[first]) {
          const page=portraits(bodyFor(i),dressFor(i),suits[i].ribbon,first,posePageSize,
                               next.previewEyes,next.previewMouth,next.previewBrow);
          page.forEach((image,slot)=>cards[first+slot]=image);
        }
      }
      if (next.previewPose!==s.previewPose) {
        const now=performance.now();
        from=poseAt(now);
        target=poseRig.poses[next.previewPose];
        started=reduceMotion.matches?-Infinity:now;
      }
      s=next;
      if (before!==s.screen) {
        hover="";
        drag=null;
        offset={x:0,y:0,zoom:s.zoom};
      }
      save();
      play(id);
    } catch(error) {
      console.error(error);
      s.toast=playText.retry;
    } finally {
      notice.close();
      loading=false;
    }
    clearTimeout(timer);
    if(s.toast) timer=setTimeout(()=>{s.toast="";redraw(false);},2600);
    el("live").textContent=s.toast || (s.screen==="talk"?s.line:s.screen==="wardrobe"?suits[s.preview].name:
      s.screen==="poses"?(playLang==="en"?"Previewing "+poses[s.previewPose]:poses[s.previewPose]+" 포즈 미리보기")+
        " · "+playText.eyes+" "+playText.eyeNames[s.previewEyes]+" · "+playText.mouth+" "+playText.mouthNames[s.previewMouth]+
        " · "+playText.brows+" "+playText.browNames[s.previewBrow]:
      s.screen==="photo"?playText.photoHint:"");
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
      b.style.pointerEvents=s.screen==="photo"?"none":"";
      b.setAttribute("aria-label",a.label);
      if(a.pressed===undefined)b.removeAttribute("aria-pressed");
      else b.setAttribute("aria-pressed",String(a.pressed));
    }
  }

  let layout=null,hudChanged=true,lastSpin=-Infinity;
  function redraw(sceneChanged=true,menuChanged=true) {
    changed ||= sceneChanged;
    hudChanged ||= menuChanged;
    if (pending) return;
    pending=true;
    requestAnimationFrame(now=>{
      pending=false;
      const dpi=Math.min(2,devicePixelRatio);
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if (w===0 || h===0) return;
      for (const layer of [canvas,overlay]) {
        const width=Math.round(w*dpi),height=Math.round(h*dpi);
        if (layer.width!==width || layer.height!==height) {
          layer.width=width;
          layer.height=height;
          changed=hudChanged=true;
        }
      }
      if (hudChanged) {
        ctx.setTransform(overlay.width/w,0,0,overlay.height/h,0,0);
        const hud=drawHUD(ctx,w,h,s,thumbs,hover,cards,faceIcons[s.faceTab]);
        layout=hud.layout;
        buttons(hud.actions);
        hudChanged=false;
      }
      // Resting characters need no continuous redraw except for the turning spirals.
      const showActor=s.visible[0]||layout;
      const spinning=s.previewEyes===eyeStyles.spiral && showActor && !reduceMotion.matches && !document.hidden;
      if (spinning && now-lastSpin>=1000/30-1) changed=true;
      if (changed) {
        const season=seasons[s.season],idx=s.screen==="wardrobe"?s.preview:s.equipped;
        const background=[...settingsNames.slice(1),season.key].map((id,i)=>s.visible[i+1]?models.get(id):null);
        const moving=now<started+duration;
        const blinking=now<blinkStart+poseRig.blinkDuration;
        const blink=poseRig.blinkAt(now-blinkStart);
        const posed=moving||s.previewPose||s.previewEyes||s.previewMouth||s.previewBrow||blinking;
        const pose=posed?poseRig.withMouth(poseAt(now),s.previewMouth):null;
        const phase=spinning?(now%1800)*Math.PI*2/1800:0;
        if (spinning) lastSpin=now;
        draw({background,light:season.light,actor:showActor?bodyFor(idx):null,ribbon:suits[idx].ribbon,
              eyes:s.previewEyes,phase,browStyle:s.previewBrow,
              dress:dressFor(idx),angle:s.angle,full:s.full,layout,pose,offset,wide:widePoses.includes(s.pose),
              zoom:s.screen==="photo"?offset.zoom:s.zoom,blink});
        changed=false;
        if (moving || blinking) redraw(true,false);
      }
      if (spinning) redraw(false,false);
    });
  }
  canvas.onpointerdown=e=>{
    if (!["main","wardrobe","poses","photo"].includes(s.screen)) {click("close");return;}
    if (drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:s.angle,offset,moved:false};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (s.screen==="photo") {
      if (!drag.moved && Math.hypot(dx,dy)<5) return;
      drag.moved=true;
      const clamp=x=>Math.min(.85,Math.max(-.85,x));
      offset={zoom:offset.zoom,x:clamp(drag.offset.x+2*dx/canvas.clientWidth),
              y:clamp(drag.offset.y-2*dy/canvas.clientHeight)};
    } else s.angle=drag.angle-dx*.012;
    redraw(true,false);
  };
  canvas.onpointerup=e=>{
    if (drag?.id===e.pointerId && s.screen==="photo" && !drag.moved) click("close");
  };
  canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
  canvas.onwheel=e=>{
    if(s.screen!=="main" && s.screen!=="photo")return;
    e.preventDefault();
    const view=s.screen==="photo"?offset:s;
    view.zoom=Math.min(1.72,Math.max(.86,view.zoom*Math.exp(-.001*e.deltaY)));
    redraw();
  };
  window.addEventListener("keydown",e=>{
    if(loading) return;
    if(e.key==="Escape" && s.screen!=="main") click("close");
    else if(["main","wardrobe","poses"].includes(s.screen) && ["ArrowLeft","ArrowRight"].includes(e.key)){
      e.preventDefault();
      s.angle+=e.key==="ArrowRight"?Math.PI/12:-Math.PI/12;
      redraw();
    }
  });
  window.addEventListener("resize",()=>redraw());
  window.addEventListener("visibilitychange",()=>redraw(true,false));
  reduceMotion.addEventListener?.("change",()=>redraw(true,false));
  el("notice").close();
  scheduleBlink();
  redraw();
}

startGame().catch(error=>{
  document.getElementById("message").textContent=error.message;
  document.getElementById("amount").textContent="";
  document.getElementById("progress").hidden=true;
  console.error(error);
});
