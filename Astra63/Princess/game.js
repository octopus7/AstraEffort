"use strict";

const SAVE_ID = "princess.salon.v1";
const settingsNames=["Princess","Architecture","Furniture","Garden"];
const clothingFiles=["Rose","Meadow","Midnight"];

function newGame() {
  return {screen:"main",equipped:0,preview:0,day:1,hearts:1,talked:false,history:[],page:0,
    visible:[true,true,true,true],full:false,zoom:1,sound:false,angle:0,saved:true,
    toast:"",line:""};
}

function saveData(s) {
  const {equipped,day,hearts,talked,history,full,sound} = s;
  return JSON.stringify({equipped,day,hearts,talked,history,full,sound});
}

function restore(raw) {
  const state=newGame();
  if (!raw) return state;
  const v=JSON.parse(raw);
  const choice=i=>Number.isInteger(i) && i>=0 && i<4;
  if (!v || !choice(v.equipped) || !Number.isSafeInteger(v.day) || v.day<1 ||
      !Number.isInteger(v.hearts) || v.hearts<0 || v.hearts>5 || !Array.isArray(v.history) ||
      !v.history.every(e=>e && choice(e.suit) && Number.isInteger(e.day) && typeof e.talked==="boolean")) return state;
  return Object.assign(state,{equipped:v.equipped,preview:v.equipped,day:v.day,hearts:v.hearts,
    talked:v.talked===true,history:v.history,full:v.full===true,sound:v.sound===true});
}

function act(s,id,clothes) {
  s.toast="";
  const leave=()=>{
    s.screen="main";
    s.preview=s.equipped;
    s.angle=0;
  };
  if (id==="close") {
    if (s.screen==="wardrobe") leave();
    else s.screen="main";
  } else if (id==="wardrobe") {
    s.screen="wardrobe";
    s.preview=s.equipped;
    s.angle=0;
  } else if (s.screen==="wardrobe") {
    if (/^suit[0-3]$/.test(id)) s.preview=Number(id.slice(-1));
    if (id==="spinL") s.angle-=Math.PI/4;
    if (id==="spinR") s.angle+=Math.PI/4;
    if (id==="equip") {
      if (s.equipped!==s.preview) s.toast=clothes[s.preview].name+" 착용 완료";
      s.equipped=s.preview;
      s.visible[0]=true;
      leave();
    }
  } else if (id==="camera") {
    s.screen="photo";
  } else if (id==="sound") {
    s.sound=!s.sound;
  } else if (id==="settings") {
    s.screen="settings";
  } else if (id==="full" || id==="home") {
    s.full=id==="full";
    s.zoom=1;
  } else if (id==="reset") {
    s.angle=0;
    s.zoom=1;
  } else if (/^part[0-3]$/.test(id)) {
    const i=Number(id.slice(-1));
    s.visible[i]=!s.visible[i];
  } else if (id==="journal") {
    s.screen="journal";
    s.page=0;
  } else if (id==="previous" || id==="next") {
    s.page=Math.max(0, Math.min(Math.ceil(s.history.length/4)-1, s.page+(id==="next"?1:-1)));
  } else if (id==="talk") {
    const greet=["오늘은 수국이 유난히 파랗네요.","책갈피로 쓸 꽃잎을 골랐어요.",
      "창문을 여니까 풀 냄새가 나요.","창가에 앉아서 차 한 잔 하실래요?"];
    s.screen="talk";
    s.visible[0]=true;
    s.angle=0;
    const closer=!s.talked && s.hearts<5;
    if (closer) s.hearts++;
    s.talked=true;
    s.line=clothes[s.equipped].line+"\n"+(closer?"친밀도가 올랐어요.  ♥ "+s.hearts+" / 5":
       s.hearts===5?"이렇게 함께 있는 시간이 제일 좋아요.":greet[(s.day-1)%greet.length]);
  } else if (id==="tomorrow") {
    s.screen="tomorrow";
  } else if (s.screen==="tomorrow" && id==="advance") {
    s.history.push({day:s.day,suit:s.equipped,talked:s.talked});
    s.day++;
    s.talked=false;
    leave();
    s.toast="여름 "+s.day+"일의 아침이에요.";
  }
}

async function loadGameFiles(upload) {
  const element=id=>document.getElementById(id);
  const list=[...settingsNames,...clothingFiles];
  let folder;
  if (location.protocol==="file:") {
    const picker=element("files");
    picker.hidden=false;
    const label=element("message");
    label.textContent="의상까지 함께 불러오려면 이 페이지가 있는 Princess 폴더를 선택하세요. 필요한 모델 7개만 기기에서 읽습니다.";
    folder=await new Promise(resolve=>{
      picker.onchange=()=>{
        const files=new Map();
        for (const f of picker.files) {
          const path=f.webkitRelativePath?.split("/").slice(1).join("/") || f.name;
          if (list.some(id=>path===modelPath(id))) files.set(path,f);
        }
        const missing=list.filter(id=>!files.has(modelPath(id)));
        if (!missing.length) resolve(files);
        else label.textContent="Princess 폴더를 다시 선택해 주세요. 찾을 수 없는 모델은 "+missing.join(", ")+"입니다.";
      };
    });
    picker.hidden=true;
    label.textContent="여름 응접실을 준비하고 있어요.";
  }
  function modelPath(id) {
    return (clothingFiles.includes(id)?"outfits/":"")+id+".glb";
  }
  return new Map(await Promise.all(list.map(async id=>{
    const path=modelPath(id);
    const source=folder?folder.get(path):await fetch(path);
    if (!folder && !source.ok) throw Error(path+"을 불러오지 못했습니다.");
    const parts=await upload(await source.arrayBuffer());
    element("progress").value++;
    return [id,parts];
  })));
}

async function startGame() {
  const el=id=>document.getElementById(id);
  const canvas=el("view"), overlay=el("hud"), controls=el("controls");
  const ctx=overlay.getContext("2d");
  const {upload,draw,thumbnail}=renderer(canvas);
  const models=await loadGameFiles(upload);
  const {base,aqua}=separateClothes(models.get("Princess"));
  const wardrobe=[aqua,...clothingFiles.map(id=>models.get(id))];
  const thumbs=wardrobe.map(thumbnail);
  let s;
  try {s=restore(localStorage.getItem(SAVE_ID));}
  catch {s=newGame();}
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

  function click(id) {
    const before=s.screen;
    act(s,id,suits);
    if (before!==s.screen) hover="";
    save();
    clearTimeout(timer);
    if(s.toast) timer=setTimeout(()=>{s.toast="";redraw(false);},2000);
    el("live").textContent=s.toast || (s.screen==="talk"?s.line:s.screen==="wardrobe"?suits[s.preview].name:"");
    redraw();
    play(id);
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
        const background=settingsNames.slice(1).filter((_,i)=>s.visible[i+1]).map(id=>models.get(id));
        draw({background,actor:(s.visible[0]||layout)?base:null,
              dress:wardrobe[layout?s.preview:s.equipped],angle:s.angle,full:s.full,zoom:s.zoom,layout});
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

if (typeof document!=="undefined") {
  startGame().catch(error=>{
    document.getElementById("message").textContent=error.message;
    console.error(error);
  });
} else if(typeof module!=="undefined") module.exports={newGame,restore,act,saveData,settingsNames,clothingFiles};
