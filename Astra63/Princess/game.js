"use strict";

const SAVE_ID = "princess.salon.v1";
const gameLanguage=typeof module==="undefined"?salonLanguage:require("./language.js");
const gameCatalog=gameLanguage.catalog("ko");
const clothingFiles=gameCatalog.suits.slice(1).map(s=>s.key);
const gardens=gameCatalog.seasons.map(s=>s.key);
const settingsNames=["Princess","Architecture","Furniture"];
const allModels=[...settingsNames,...gardens,...clothingFiles,"Mouths"];
const SUMMER=1;
const isSuit=i=>Number.isInteger(i) && i>=0 && i<gameCatalog.suits.length;
const validSeason=i=>Number.isInteger(i) && i>=0 && i<gardens.length;
const validPose=i=>Number.isInteger(i) && i>=0 && i<gameCatalog.poses.length;
const validEyes=i=>Object.values(gameCatalog.eyeStyles).includes(i);
const validBrow=i=>Number.isInteger(i) && i>=0 && i<gameCatalog.browStyles.length;
const validMouth=i=>Number.isInteger(i) && i>=0 && i<=gameCatalog.poses.length+gameCatalog.extraMouths.length;

function newGame(lang="ko") {
  return {lang,screen:"main",equipped:0,preview:0,day:1,hearts:1,talked:false,history:[],page:0,season:SUMMER,
    visible:[true,true,true,true],full:false,zoom:1,sound:false,angle:0,saved:true,
    pose:0,previewPose:0,eyes:0,previewEyes:0,mouth:0,previewMouth:0,
    brow:0,previewBrow:0,faceTab:"",toast:"",line:""};
}

function saveData(s) {
  const {equipped,day,hearts,talked,history,season,pose,eyes,mouth,brow,full,sound} = s;
  return JSON.stringify({equipped,day,hearts,talked,history,season,pose,eyes,mouth,brow,full,sound});
}

function restore(raw,lang="ko") {
  const state=newGame(lang);
  if (!raw) return state;
  let v;
  try {v=JSON.parse(raw);} catch {return state;}
  if (!v || !isSuit(v.equipped) || !Number.isSafeInteger(v.day) || v.day<1 ||
      !Number.isInteger(v.hearts) || v.hearts<0 || v.hearts>5 || !Array.isArray(v.history) ||
      !v.history.every(e=>e && isSuit(e.suit) && Number.isInteger(e.day) && typeof e.talked==="boolean")) return state;
  const pose=validPose(v.pose)?v.pose:0;
  const eyes=validEyes(v.eyes)?v.eyes:gameCatalog.eyeStyles.natural;
  const mouth=validMouth(v.mouth)?v.mouth:0;
  const brow=validBrow(v.brow)?v.brow:0;
  return Object.assign(state,{equipped:v.equipped,preview:v.equipped,day:v.day,hearts:v.hearts,
    pose,previewPose:pose,eyes,previewEyes:eyes,mouth,previewMouth:mouth,brow,previewBrow:brow,
    season:validSeason(v.season)?v.season:SUMMER,talked:v.talked===true,
    history:v.history.map(e=>({...e,season:validSeason(e.season)?e.season:SUMMER})),
    full:v.full===true,sound:v.sound===true});
}

function act(s,id,clothes) {
  const {poses,seasons,suits}=gameLanguage.catalog(s.lang);
  const en=s.lang==="en";
  clothes ||= suits;
  s.toast="";
  const leave=()=>{
    s.screen="main";
    s.preview=s.equipped;
    s.angle=0;
  };
  const resetPreview=()=>{
    s.previewPose=s.pose;
    s.previewEyes=s.eyes;
    s.previewMouth=s.mouth;
    s.previewBrow=s.brow;
    s.faceTab="";
  };
  if (id==="close") {
    if (s.screen==="wardrobe") leave();
    else {
      resetPreview();
      s.screen="main";
    }
  } else if (id==="poses") {
    s.screen="poses";
    resetPreview();
  } else if (s.screen==="poses") {
    if (id==="mouths" || id==="brows") s.faceTab=id;
    if (s.faceTab==="brows" && /^brow\d+$/.test(id) && validBrow(Number(id.slice(4))))
      s.previewBrow=Number(id.slice(4));
    if (s.faceTab==="mouths" && /^mouth\d+$/.test(id) && validMouth(Number(id.slice(5))))
      s.previewMouth=Number(id.slice(5));
    if (/^posePage\d+$/.test(id)) {
      const size=gameCatalog.posePageSize;
      const page=Number(id.slice(8)),first=page*size;
      if (validPose(first)) {
        s.faceTab="";
        if (page!==Math.floor(s.previewPose/size))
          s.previewPose=page===Math.floor(s.pose/size)?s.pose:first;
      }
    }
    if (/^pose\d+$/.test(id) && validPose(Number(id.slice(4)))) s.previewPose=Number(id.slice(4));
    if (/^eyes\d+$/.test(id) && validEyes(Number(id.slice(4)))) s.previewEyes=Number(id.slice(4));
    if (id==="applyPose") {
      s.pose=s.previewPose;
      s.eyes=s.previewEyes;
      s.mouth=s.previewMouth;
      s.brow=s.previewBrow;
      s.faceTab="";
      s.visible[0]=true;
      s.screen="main";
      s.toast=en?poses[s.pose]+" pose selected.":poses[s.pose]+" 포즈를 적용했어요.";
    }
  } else if (id==="wardrobe") {
    s.screen="wardrobe";
    s.preview=s.equipped;
    s.angle=0;
  } else if (s.screen==="wardrobe") {
    if (/^rack[0-2]$/.test(id)) {
      const rack=Number(id.slice(-1));
      if (rack!==Math.floor(s.preview/4)) s.preview=Math.floor(s.equipped/4)===rack?s.equipped:rack*4;
    }
    if (/^suit\d+$/.test(id) && isSuit(Number(id.slice(4)))) s.preview=Number(id.slice(4));
    if (id==="spinL") s.angle-=Math.PI/4;
    if (id==="spinR") s.angle+=Math.PI/4;
    if (id==="equip") {
      if (s.equipped!==s.preview) s.toast=en?"Now wearing "+clothes[s.preview].name+".":clothes[s.preview].name+" 착용 완료";
      s.equipped=s.preview;
      s.visible[0]=true;
      leave();
    }
  } else if (id==="seasons") {
    s.screen="seasons";
  } else if (s.screen==="seasons" && /^season[0-3]$/.test(id)) {
    s.season=Number(id.slice(-1));
    s.screen="main";
    s.toast=seasons[s.season].line;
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
    const greet=seasons[s.season].line;
    s.screen="talk";
    s.visible[0]=true;
    s.angle=0;
    const closer=!s.talked && s.hearts<5;
    if (closer) s.hearts++;
    s.talked=true;
    const gained=(en?"We’re closer now!":"친밀도가 올랐어요.")+"  ♥ "+s.hearts+" / 5";
    const close=en?"I love spending time with you.":"이렇게 함께 있는 시간이 제일 좋아요.";
    s.line=clothes[s.equipped].line+"\n"+(closer?gained:s.hearts===5?close:greet);
  } else if (id==="tomorrow") {
    s.screen="tomorrow";
  } else if (s.screen==="tomorrow" && id==="advance") {
    s.history=s.history.concat({day:s.day,season:s.season,suit:s.equipped,talked:s.talked});
    s.day++;
    s.talked=false;
    leave();
    const season=seasons[s.season].name;
    s.toast=en?"Good morning! "+season+", Day "+s.day:season+" "+s.day+"일의 아침이에요.";
  }
}

function modelPath(id) {
  const folder=clothingFiles.includes(id)?"outfits/":gardens.includes(id) && id!=="Garden"?"seasons/":"";
  return folder+id+".glb";
}

// Only load the visible four cards, or the entries on the current diary page.
function cardsFor(s) {
  if(s.screen==="wardrobe") return [0,1,2,3].map(i=>4*Math.floor(s.preview/4)+i);
  if(s.screen==="journal") return s.history.slice().reverse().slice(s.page*4,s.page*4+4).map(e=>e.suit);
  return [];
}

function requiredModels(s) {
  const indices=[s.equipped,...cardsFor(s)];
  const ids=new Set([...settingsNames,gardens[s.season],...indices.filter(i=>i!==0).map(i=>gameCatalog.suits[i].key)]);
  if (s.faceTab==="mouths" || s.mouth>gameCatalog.poses.length || s.previewMouth>gameCatalog.poses.length) ids.add("Mouths");
  return [...ids];
}

function loadSession(lang="ko") {
  try {return restore(localStorage.getItem(SAVE_ID),lang);}
  catch {return newGame(lang);}
}

function sizeOf(id) {
  const bytes=typeof module==="undefined" ? salonModelBytes : require("./sizes.js");
  return bytes[id];
}

function modelSize(ids) {
  return ids.reduce((sum,id)=>sum+sizeOf(id),0);
}

function inMB(bytes) {
  return (bytes/1e6).toFixed(1)+" MB";
}

// These estimates count the models a fresh session actually requests.
// The default Aqua dress is already part of Princess.glb.
function loadingEstimate(state) {
  const initial=requiredModels(state);
  const extra=ids=>modelSize(ids.filter(id=>!initial.includes(id)));
  const tabs=[0,4,8].map(preview=>extra(requiredModels({...state,screen:"wardrobe",preview})));
  const otherGardens=gardens.filter(id=>!initial.includes(id));
  const range=ids=>[Math.min(...ids.map(sizeOf)),Math.max(...ids.map(sizeOf))];
  return {
    initial:modelSize(initial), tabs,
    outfits:range(clothingFiles), gardens:range(otherGardens),
    base:modelSize(settingsNames), garden:sizeOf(gardens[state.season]),
    mouths:initial.includes("Mouths")?sizeOf("Mouths"):0,extraMouths:extra(["Mouths"]),
    equipped:state.equipped?sizeOf(gameCatalog.suits[state.equipped].key):0
  };
}

if(typeof module!=="undefined") module.exports={newGame,restore,act,saveData,allModels,modelPath,requiredModels,cardsFor,loadingEstimate,inMB};
