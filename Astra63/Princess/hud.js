"use strict";

// Both the game and the offline proof sheet use these drawing operations.
const hudLanguage=typeof module==="undefined"?salonLanguage:require("./language.js");
const hudLabels=typeof module==="undefined"?salonUI:require("./ui.js");

function drawHUD(ctx, width, height, state, thumbs, hover="", portraits=[], faceIcons=[]) {
  const {suits,seasons,poses,posePageSize,widePoses,eyeStyles}=hudLanguage.catalog(state.lang);
  const ui=hudLabels[state.lang||"ko"],en=state.lang==="en";
  const actions = [];
  const compact = width/height < .98;
  const scale = compact ? Math.min(width/396,height/666) : Math.min(height/750,width/1040);
  const W=width/scale, H=height/scale;
  const gold="#ab7737", dark="#56391f", cream="#fff6d9", deep="#194e51", teal="#28736f";
  const ink="#513727", white="#ffffed";
  const c=ctx;
  c.clearRect(0,0,width,height);
  c.save();
  c.scale(scale,scale);
  c.lineCap=c.lineJoin="round";

  function gradient(y,h,...colors) {
    const grad=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));
    return grad;
  }

  function fill(color,edge,thick=1) {
    if(color){c.fillStyle=color;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=thick;c.stroke();}
  }
  function box(x,y,w,h,r,color,edge,t) {
    c.beginPath(); c.roundRect(x,y,w,h,r); fill(color,edge,t);
  }
  function dot(x,y,r,col,edge,t) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); fill(col,edge,t);
  }
  function path(points,color,edge,t) {
    c.beginPath();
    for (const p of points) {
      if(!p.length)c.closePath();
      else if (p.length===6)c.bezierCurveTo(...p);
      else if (p.length===4)c.quadraticCurveTo(...p);
      else if (p===points[0])c.moveTo(...p);
      else c.lineTo(...p);
    }
    fill(color,edge,t);
  }
  function at(x,y,size,fn,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size); fn(); c.restore();
  }
  function shade(fn,blur=9,y=4) {
    c.save(); c.shadowColor="#32181665"; c.shadowBlur=blur*scale;
    c.shadowOffsetY=y*scale; fn(); c.restore();
  }
  function text(str,x,y,size,color=ink,weight=700,align="center",serif=true,max=1000) {
    c.fillStyle=color;
    const family=serif?'Georgia,"Noto Serif KR",Batang,serif':en?'Arial,sans-serif':'"Noto Sans KR","Malgun Gothic",sans-serif';
    c.font=weight+" "+size+"px "+family;
    c.textBaseline="middle"; c.textAlign=align;
    c.fillText(str,x,y,max);
  }
  function action(id,label,x,y,w,h,pressed) {
    actions.push({id,label,x:x*scale,y:y*scale,w:w*scale,h:h*scale,pressed});
    return hover===id;
  }
  function sparkle(x,y,s,col=cream) {
    at(x,y,s,()=>path([[0,-1],[.1,-.14,.75,0],[.11,.1,0,1],[-.11,.1,-.75,0],[-.11,-.14,0,-1]],col));
  }
  function diamond(x,y,w,col,edge) {
    path([[x,y-w],[x+w*.73,y],[x,y+w],[x-w*.73,y],[]],col,edge);
  }
  function gem(x,y,r,blue=true) {
    diamond(x,y,r+2,cream,gold);
    diamond(x,y,r,blue?"#168b87":"#c74e63",blue?deep:"#913342");
    path([[x-r*.65,y],[x,y-r*.9],[x+r*.6,y],[]],blue?"#7de9ce":"#ffa59f");
    sparkle(x-r*.17,y-r*.34,r*.43,white);
  }
  function flourish(x,y,w) {
    for(const d of [-1,1]) {
      c.save(); c.translate(x,y); c.scale(d*w/95,1);
      path([[7,0],[30,0],[48,0,46,-7,64,-3],[78,0,85,0,94,0]],null,gold,1);
      path([[13,0],[30,-9,38,0,32,2],[25,6,21,-2,31,-1]],null,gold,1.2);
      diamond(76,-.5,2.6,gold);
      c.restore();
    }
    gem(x,y,4);
  }
  function enamel(y,h,active) {
    return active ? gradient(y,h,"#509d90","#2e7d77","#1a595d","#124247") :
      gradient(y,h,"#fffef3","#fff6dd","#f9e9c7","#e9cc99");
  }
  function metal(y,h) {
    return gradient(y,h,"#b77c3d","#ffe7a2","#cb8b40","#f9d888","#996127");
  }
  function plaque(x,y,w,h,active=false) {
    const r=h*.5;
    shade(()=>box(x,y,w,h,r,metal(y,h),"#80512d",1.2),5,3);
    box(x+2,y+2,w-4,h-4,r-2,enamel(y,h,active),cream,1.15);
    box(x+5,y+5,w-10,h-10,r-5,null,active?"#ffdfa280":"#ba8e546e",1);
  }
  function button(id,label,x,y,w,h,active=false) {
    const hot=action(id,label,x-w/2,y-h/2,w,h);
    at(x,y,hot?1.03:1,()=>{
      plaque(-w/2,-h/2,w,h,active);
      text(label,0,1,Math.min(19,h*.41),active?cream:ink,700,"center",true,w-51);
      for(const d of [-1,1]) diamond(d*(w*.5-21),0,3.5,active?"#fae3ab":gold);
    });
  }
  function medallion(r,active=false) {
    shade(()=>dot(0,0,r,metal(-r,2*r),"#694223",1.4),6,3);
    dot(0,0,r-2,enamel(-r,2*r,active),white,1);
    dot(0,0,r-5,null,active?"#ffe7b5b5":"#bd8d47ab",1.1);
    for(const d of [-1,1]) diamond(d*(r-4),0,r*.087,active?cream:gold);
  }
  function heart(x,y,size) {
    at(x,y,size,()=>{
      path([[0,14],[-5,9,-20,0,-13,-9],[-8,-15,-2,-11,0,-7],
        [3,-12,10,-15,14,-8],[19,0,5,11,0,14],[]],gradient(-12,27,"#ffb5a6","#e65b72","#af354f"),"#8b3845",1.4);
      path([[-11,-2],[-12,-6,-9,-9,-6,-8]],null,"#fff3dc",2.5);
      sparkle(7,0,3.5);
    });
  }
  function sun() {
    medallion(43);
    dot(0,0,36,gradient(-35,70,"#4092b4","#7ed6e0","#ffdf9c"),"#8d5928",1.3);
    for(let i=0;i<12;i++)at(-3,-4,1,()=>{
      path([[0,-16],[-2.3,-19],[0,-25],[2.3,-19],[]],"#ffed96","#ffe49a");
    },i*Math.PI/6);
    dot(-3,-4,14,gradient(-18,30,"#fffaab","#f6a336"),"#fff6c0",2);
    for(const [x,y,r] of [[2,13,7],[11,9,11],[21,13,7],[12,14,8]])dot(x,y,r,"#fff8e8");
    path([[-5,16],[5,20,20,19,27,15],[22,23,5,26,-5,16]],"#d9ebea");
    for(let i=0;i<8;i++)at(0,0,1,()=>diamond(0,-39,2.6,"#fffac7"),i*Math.PI/4);
    sparkle(-23,16,5);
  }
  function seasonIcon(i) {
    if (i===1) {sun();return;}
    medallion(43);
    const palette=[["#de748d","#ffdebb"],null,["#a84336","#ffb945"],["#496b9c","#a9e3eb"]][i];
    dot(0,0,36,gradient(-35,70,...palette),"#835332",1.2);
    if (i===0) {
      for (let n=0;n<5;n++) at(0,0,1,()=>{
        path([[0,0],[-15,-12,-12,-34,0,-24],[12,-34,15,-12,0,0]],gradient(-25,25,"#fffeeb","#ffd1d7"),"#fffbe4",1.7);
        path([[0,-2],[2,-13]],null,"#d77582",1.3);
        dot(2,-13,1.7,gold);
      },n*Math.PI*.4);
      dot(0,0,5,"#ffd569","#b55357");
    } else if (i===2) {
      at(0,-1,1,()=>{
        path([[0,-30],[7,-12],[14,-18],[13,-4],[26,-11],[22,1],[29,3],
          [10,13],[16,18],[0,16],[-16,18],[-10,13],[-29,3],[-22,1],[-26,-11],
          [-13,-4],[-14,-18],[-7,-12],[]],gradient(-24,43,"#fff5a2","#ff933c","#c13220"),cream,1.4);
        for(const p of [[0,-23],[-19,-3],[19,-3]])path([[0,12],p],null,"#ffdf8e",1.6);
        path([[0,10],[0,27]],null,cream,2.6);
      },.38);
    } else {
      for(let n=0;n<6;n++)at(0,0,1,()=>{
        path([[0,0],[0,-25]],null,white,3);
        path([[-7,-18],[0,-12],[7,-18]],null,white,2.5);
        diamond(0,-25,4,white);
      },n*Math.PI/3);
      dot(0,0,5,"#92b6df",white,1.9);
    }
    for(let j=0;j<8;j++)at(0,0,1,()=>diamond(0,-39,2.6,cream),j*Math.PI/4);
    sparkle(-22,19,5,white);sparkle(22,-19,4,white);
  }
  function book() {
    at(0,0,1,()=>{
      box(-24,-21,40,50,5,"#7d4734","#653b23",2);
      box(-21,-24,38,49,4,"#fff3cb","#a67842",1.6);
      box(-25,-27,38,48,4,gradient(-27,48,"#307d72","#193f48"),"#693c25",2);
      box(-20,-23,29,40,2,null,"#edc477",1.2);
      path([[-19,21],[-19,32],[-15,28],[-11,32],[-11,21]],"#bd475c","#6a3829",1);
      for(let i=0;i<4;i++)at(-6,-3,1,()=>{
        path([[0,0],[-9,-7,-1,-15,0,-13],[5,-10,6,-5,0,0]],"#e7c279");
      },i*Math.PI/2);
      dot(-6,-3,3,cream);
    },-.19);
    path([[4,13],[6,-12,17,-24,32,-28],[30,-15,25,-11],[19,-8],[25,-9],
      [22,3,14,8,4,13],[]],gradient(-23,38,"#fffdeb","#e7ba63"),"#85532f",1.45);
    path([[0,24],[6,6,16,-10,25,-18]],null,"#845337",1.6);
  }
  function speech() {
    path([[-6,-12],[26,-21,36,13,15,17],[16,25],[5,19],[-21,17,-24,-4,-6,-12]],
         "#eba3a1","#8d4d45",1.6);
    path([[-27,-5],[-27,-29,14,-31,17,-9],[21,4,11,13,-5,13],[-18,20],
          [-16,11],[-23,8,-27,3,-27,-5]],gradient(-26,44,"#fffef8","#f8dcaa"),"#996039",2);
    heart(-5,-6,.76);
    sparkle(21,-22,7,"#bf792b");
  }
  function dressIcon() {
    const pink=gradient(-27,58,"#fff0e1","#f7c0c2","#d56585");
    for (const s of [-1,1]) {
      c.save(); c.scale(s,1);
      path([[6,-26],[16,-34,25,-23,21,-15],[17,-10],[10,-15]],cream,"#794551",1.8);
      c.restore();
    }
    path([[-13,-28],[0,-18,13,-28],[9,-7],[19,2,22,10,29,19],[16,33,-14,33,-29,19],
      [-20,10,-19,3,-9,-7],[]],pink,"#854854",1.5);
    for(const s of [-1,1]) {
      path([[s*6,-6],[s*9,8,s*17,23]],null,"#fff1d9",2);
      path([[0,-7],[s*15,-16,s*16,-2],[s*12,2,0,-7]],"#74b5ae","#22545a",1.5);
    }
    path([[-27,18],[-14,28,14,28,27,18]],null,cream,4);
    gem(0,-7,3.8);
    sparkle(-25,0,7); sparkle(29,-18,9);sparkle(23,-7,3.4);
  }
  function moon() {
    dot(0,0,26,gradient(-26,50,"#293664","#726393"),"#a2783f",1.2);
    path([[5,-18],[-22,-17,-23,17,-1,19],[6,20,14,15,16,9],[0,12,-8,-6,5,-18]],
      gradient(-18,38,"#fffecf","#edb359"),"#ffdf94",1.25);
    sparkle(11,-9,8);sparkle(4,0,3);sparkle(-19,-12,3);
  }
  function smallIcon(type) {
    if(type==="settings"){
      for(let i=0;i<8;i++)at(0,0,1,()=>box(-2.15,-13,4.3,6,1,deep),i*Math.PI/4);
      dot(0,0,9.8,deep);dot(0,0,4.3,cream);
    } else if(type==="camera"){
      box(-12,-7,24,16,3,null,deep,2.2);
      path([[-6,-7],[-4,-11],[4,-11],[6,-7]],null,deep,2.2);
      dot(0,1,4.6,null,deep,2.2);dot(8,-4,1,deep);
    } else if(type==="sound"){
      path([[-12,-4],[-7,-4],[0,-10],[0,10],[-7,4],[-12,4],[]],deep);
      if(state.sound){
        path([[5,-5],[10,0,5,5]],null,deep,2);
        path([[9,-9],[18,0,9,9]],null,deep,2);
      } else {
        path([[5,-4],[12,4]],null,deep,2);
        path([[12,-4],[5,4]],null,deep,2);
      }
    } else if(type==="close"){
      path([[-6,-6],[6,6]],null,deep,2.4);path([[-6,6],[6,-6]],null,deep,2.4);
    } else if(type==="left"||type==="right"){
      const s=type==="right"?1:-1;
      path([[-4*s,-8],[4*s,0],[-4*s,8]],null,deep,2.4);
    }
  }
  function small(type,label,x,y,r=24,id=type) {
    const hot=action(id,label,x-r,y-r,r*2,r*2,type==="sound"?state.sound:undefined);
    at(x,y,hot?1.09:1,()=>{medallion(r);smallIcon(type);});
  }
  function command(id,label,x,y,art,main=false) {
    const s=(compact?.74:1)*(main?1.2:1);
    const hot=action(id,label,x-50*s,y-47*s,100*s,109*s);
    at(x,y-(hot?4:0),s,()=>{
      if(main){
        for(const d of [-1,1]) {
          path([[d*9,14],[d*23,65],[d*31,56],[d*42,58],[d*30,16]],"#175356","#edc373",1.5);
        }
        for(let i=0;i<8;i++) at(0,0,1,()=>diamond(0,-45,8.5,"#ffeda9","#936438"),i*Math.PI/4);
      }
      medallion(44,main);
      at(0,-4,.94,art);
      plaque(-43,28,86,30,main);
      text(label,0,44,en?14:main?16:15,main?white:ink,700,"center",true,68);
      gem(0,-44,4.3,!main);
    });
  }
  function panel(x,y,w,h) {
    shade(()=>box(x,y,w,h,26,metal(y,h),"#70441f",1.6),18,7);
    box(x+3,y+3,w-6,h-6,24,gradient(y,h,"#fffcf0","#f8ebd3","#f4dfbc"),"#fffae7",2);
    box(x+9,y+9,w-18,h-18,19,null,"#c39b62",1.1);
    box(x+12,y+12,w-24,h-24,16,null,"#d1ac758c",.85);
    for (const a of [0,1])for (const b of [0,1]){
      c.save();c.translate(x+(a?w:0),y+(b?h:0));c.scale(a?-1:1,b?-1:1);
      path([[10,52],[8,27,24,37,28,24],[33,12,43,10,54,10]],null,"#bf8d47",1.75);
      path([[22,45],[22,31,37,26,40,33],[42,38,31,41,34,34]],null,"#b58540",1.35);
      diamond(21,21,5,gold);c.restore();
    }
  }
  function header(s,x,y) {
    flourish(x,y+27,103);
    text(s,x,y,27,deep);
  }
  function scrim() {box(0,0,W,H,0,"#26182d56");}
  function status(){
    const season=seasons[state.season], x0=compact?13:30,y0=compact?14:27,size=compact?.72:1;
    const hot=action("seasons",ui.changeSeason+season.name,x0,y0,263*size,94*size);
    at(x0,y0,size,()=>{
      plaque(27,3,236,70);
      if (en) {
        text(season.name,132,29,18,ink,700,"center",true,89);
        text("Day "+state.day,132,49,13,deep,600,"center",false,88);
      } else text(season.name+" "+state.day+"일",134,38,23,ink,700,"center",true,89);
      text(season.weather,209,39,en?13:16,deep,700,"center",true,46);
      diamond(182,38,3.5,gold);
      path([[234,35],[240,41],[246,35]],null,hot?teal:gold,2.5);
      plaque(30,62,184,34,true);
      text(ui.elise,92,79.5,15,cream);
      for(let i=0;i<5;i++){
        const x=131+i*16;
        if(i<state.hearts)heart(x,80,.44);
        else dot(x,80,3.5,"#ffffff4d","#ffedbc9a");
      }
      at(42,41,hot?1.055:1,()=>seasonIcon(state.season));
    });
    const r=compact?20:25;
    const x=W-(compact?31:52),y=compact?38:51;
    small("settings",ui.settings,x,y,r);
    small("camera",ui.camera,x-r*2.37,y,r);
    small("sound",state.sound?ui.mute:ui.sound,x-r*4.74,y,r);
    button("poses",ui.poses,x-r*1.19,y+r*2.43,r*4.45,r*1.82,true);
  }

  function card(i,x,y,w,h) {
    const {name,tone}=suits[i];
    const hot=action("suit"+i,name,x,y,w,h,i===state.preview);
    const selected=state.preview===i;
    const line=selected?"#177675":hot?gold:"#cfac74";
    const little=h<140;
    shade(()=>box(x,y,w,h,14,"#fffaf0",line,selected?3:1.35),4,2);
    box(x+4,y+4,w-8,h-8,11,tone+(selected?"49":"1c"),hot?gold:"#d9b88390",1);
    const bar=little?0:32;
    const d=Math.min(w-10,h-bar-6),cx=x+w/2,cy=y+(h-bar)/2;
    dot(cx,cy,d*.395,"#ffffff70","#ffffffce",1.5);
    for(const side of [-1,1]){
      sparkle(cx+side*d*.35,cy+side*d*.11,7,"#f9f4da");
      sparkle(cx+side*d*.35,cy-side*d*.19,4,tone);
    }
    if (thumbs[i]) {
      c.save();c.shadowOffsetY=scale*3;c.shadowColor="#381c2442";c.shadowBlur=scale*4;
      c.drawImage(thumbs[i],cx-d/2,cy-d/2,d,d);c.restore();
    }
    if (!little) {
      box(x+4,y+h-35,w-8,31,[1,1,10,10],selected?teal:"#f8e9cf");
      text(name,cx,y+h-19,15,selected?white:ink,700,"center",true,w-17);
    }
    if (suits[i].winter) {
      dot(x+14,y+14,11,deep,cream,1.5);
      text(String(i-3),x+14,y+15,13,white);
    }
    if(i===state.equipped){
      dot(x+w-14,y+14,12,teal,cream,2);
      path([[x+w-19,y+14],[x+w-15,y+18],[x+w-9,y+10]],null,white,2.2);
    }
  }
  function dressingRoom() {
    box(0,0,W,H,0,"#30203012");
    const x=compact ? 9 : W-438, y=compact?H-308:(H-666)/2;
    const w=compact?W-18:402,h=compact?298:666, mid=x+w/2;
    const cx=compact?W/2:x/2;
    const bottom=compact?y:H;
    const cy=bottom/2;
    // A 1.83 m vertical frame at the fitting camera's 2.55 m distance
    // includes the pompom and the front and back hems throughout a full turn.
    const wide=widePoses.includes(state.pose);
    const span=wide?.53:.43;
    const fit=Math.min((bottom-38)*2.55/(H*1.83), (compact?W-18:x-90)/(H*span));
    const rack=Math.floor(state.preview/4);
    panel(x,y,w,h);
    small("close",ui.closeWardrobe,x+w-20,y+21,21);
    const tabW=(w-52)/3,tabY=y+(compact?78:106);
    ui.tabs.forEach((title,i)=>{
      const tx=mid+(i-1)*tabW,active=rack===i;
      const hot=action("rack"+i,title,tx-tabW/2,tabY-20,tabW,40,active);
      box(tx-tabW/2+3,tabY-17,tabW-6,34,15,active?teal:hot?white:"#fff4dc",active?deep:gold,1.1);
      text(title,tx,tabY+1,15,active?white:ink);
    });
    if(compact) {
      text(ui.wardrobe,x+30,y+34,en?15:18,deep,700,"left");
      text(suits[state.preview].name,mid+24,y+34,16,deep,700,"center",true,w-205);
      for(let i=0;i<4;i++)card(i+rack*4,x+20+i*(w-33)/4,y+108,(w-33)/4-7,91);
      button("equip",state.preview===state.equipped?ui.wearing:ui.equip,mid,y+246,w-64,48,true);
    } else {
      header(ui.myWardrobe,mid,y+56);
      for(let i=0;i<4;i++)card(i+rack*4,x+28+i%2*180,y+133+Math.floor(i/2)*205,166,191);
      text(suits[state.preview].line,mid,y+552,15,ink,600,"center",true,350);
      button("equip",state.preview===state.equipped?ui.wearing:ui.equip,mid,y+606,276,55,true);
    }
    const dx=Math.min(cx-32,Math.max(157,fit*H*(wide?.26:.184)));
    small("left",ui.left,cx-dx,cy,23,"spinL");
    small("right",ui.right,cx+dx,cy,23,"spinR");
    return {cx:cx/W,cy:cy/H,f:fit,distance:2.55,height:.745};
  }

  function eyeIcon(style) {
    if (style===eyeStyles.heart) {
      heart(0,0,.92);
    } else if (style===eyeStyles.spiral) {
      dot(0,0,13,white,"#c39b62");
      c.beginPath();
      for (let i=0;i<=76;i++) {
        const t=i/76,a=4.44*Math.PI*t;
        c.lineTo(11*t*Math.cos(a),11*t*Math.sin(a));
      }
      fill(null,"#4a2c46",2.5);
    } else if (style===eyeStyles.squeeze) {
      for (const d of [-1,1]) path([[d*16,-8],[d*4,0],[d*16,8]],null,"#4d2931",3.6);
    } else {
      path([[-17,0],[-9,-16,10,-16,17,0],[9,14,-9,14,-17,0]],white,"#633a42",1.6);
      dot(0,0,10,gradient(-9,18,"#28335c","#377db0","#8feafa"),"#2a3e5b",1);
      if (style===eyeStyles.pupil) heart(0,0,.51);
      else {dot(0,0,5,"#192b53");dot(-4,-4,2.5,white);dot(4,2,1.4,cream);}
      path([[-17,0],[-9,-16,10,-16,17,0],[20,-4]],null,"#422833",2.3);
    }
  }
  function eyePicker(x,y,w) {
    const mid=x+w/2,step=(w-36)/ui.eyeNames.length,h=compact?56:64;
    for (const d of [-1,1]) {
      path([[mid+d*41,y],[mid+d*(w/2-28),y]],null,"#cfa86c",1);
      diamond(mid+d*41,y,3,gold);
    }
    text(ui.eyes,mid,y,compact?14:15,deep);
    ui.eyeNames.forEach((name,i)=>{
      const left=x+18+i*step,top=y+13,cx=left+step/2;
      const active=state.previewEyes===i;
      const hot=action("eyes"+i,ui.eyes+" · "+name,left,top,step,h,active);
      box(left+2,top,step-4,h,11,active?teal:hot?white:"#fff6de",active?deep:gold,1.2);
      box(left+4,top+2,step-8,h-4,9,null,active?"#b0ebe096":"#d7b07970",1);
      at(cx,top+(compact?19:22),compact?.9:1,()=>eyeIcon(i));
      text(name,cx,top+h-13,en?13:14,active?white:ink,700,"center",false,step-10);
    });
  }
  function facePicker(x,y,w) {
    const brows=state.faceTab==="brows",prefix=brows?"brow":"mouth";
    const names=brows?ui.browNames:ui.mouthNames,title=brows?ui.brows:ui.mouth;
    const current=brows?state.previewBrow:state.previewMouth,follow=current===0;
    const cy=y+(compact?73:134),bw=compact?132:140,bx=x+w-bw-22;
    const hot=action(prefix+"0",title+" · "+names[0],bx,cy-18,bw,36,follow);
    box(bx,cy-15,bw,30,15,follow?teal:hot?white:"#fff6de",follow?deep:gold,1);
    text(names[0],bx+bw/2,cy+1,14,follow?white:ink,700,"center",false,bw-12);
    gem(x+31,cy,5,follow);
    text(follow?(brows?poses[state.previewPose]:names[state.previewPose+1]):names[current],x+46,cy+1,16,deep,700,"left",false,w-bw-78);

    const cols=brows?(compact?4:2):(compact?6:3);
    const count=names.length-1,step=(w-36)/cols,rise=(compact?126:348)/Math.ceil(count/cols);
    const bar=brows?(compact?18:21):(compact?0:19);
    // Extra mouth drawings precede the original mouths in pose order.
    for(let n=0;n<count;n++){
      const i=brows?n+1:(poses.length+n)%count+1,selected=current===i;
      const l=x+18+n%cols*step,t=y+(compact?92:157)+Math.floor(n/cols)*rise;
      const cx=l+step/2,h=rise-(compact?4:5);
      const active=action(prefix+i,title+" · "+names[i],l,t,step,rise,selected);
      box(l+2,t,step-4,h,10,selected?teal:active?white:"#fff1d4",selected?deep:active?teal:"#c9a169",selected?2:1);
      const icon=faceIcons[i];
      if(icon) {
        const ih=brows?h-bar-4:(compact?34:38);
        const iw=ih*icon.width/icon.height,windowW=Math.min(step-10,iw);
        c.save();
        c.beginPath();c.roundRect(cx-windowW/2,t+3,windowW,h-bar-6,7);c.clip();
        c.drawImage(icon,cx-iw/2,t+(h-bar-ih)/2,iw,ih);
        c.restore();
      }
      if(bar) text(names[i],cx,t+h-11,brows&&!compact?15:13,selected?white:ink,700,"center",false,step-12);
      if(selected) {
        dot(l+9,t+8,7,teal,cream,1);
        path([[l+6,t+8],[l+8,t+10],[l+12,t+6]],null,white,1.6);
      }
    }
  }
  function poseCards(x,y,w,start) {
    const cols=compact?3:2,step=(w-36)/cols,rise=compact?83:132;
    poses.slice(start,start+posePageSize).forEach((label,slot)=>{
      const i=start+slot;
      const selected=state.previewPose===i;
      const l=x+22+slot%cols*step,t=y+(compact?58:115)+Math.floor(slot/cols)*rise;
      const cw=step-8,ch=rise-8,cx=l+cw/2,bar=compact?22:29;
      const hot=action("pose"+i,label,l,t,cw,ch,selected);
      const edge=selected?teal:hot?gold:"#cfa969";
      shade(()=>box(l,t,cw,ch,13,white,edge,selected?3:1.3),4,2);
      box(l+3,t+3,cw-6,ch-6,10,gradient(t,ch,selected?"#b9e1d9":"#f3e1c4","#fff9ed"));
      const d=ch-bar;
      if(portraits[i]) c.drawImage(portraits[i],cx-d/2,t+1,d,d);
      box(l+3,t+d,cw-6,bar-3,[1,1,10,10],selected?teal:hot?"#ffe4ad":"#f6e5c8");
      text(label,cx,t+ch-bar/2,compact?14:16,selected?white:ink,700,"center",true,cw-12);
      if(selected) {
        dot(l+14,t+14,10,teal,cream,1.5);
        path([[l+10,t+14],[l+13,t+17],[l+19,t+11]],null,white,2.1);
      }
    });
  }
  function poseMenu() {
    const w=compact?W-18:336,h=compact?373:716;
    const x=compact?9:W-w-28,y=compact?H-h-9:(H-h)/2,mid=x+w/2;
    panel(x,y,w,h);
    small("close",ui.closePoses,x+w-20,y+21,21);
    if(compact) text(ui.poses,x+27,y+34,en?16:18,deep,700,"left");
    else header(ui.poses,mid,y+34);
    const page=Math.floor(state.previewPose/posePageSize);
    const tabs=Array.from({length:Math.ceil(poses.length/posePageSize)},(_,n)=>[
      "posePage"+n,(n*posePageSize+1)+"–"+Math.min(poses.length,(n+1)*posePageSize)
    ]);
    tabs.push(["mouths",ui.mouth],["brows",ui.brows]);
    const tabW=(w-(compact?137:44))/tabs.length,tabY=y+(compact?33:89);
    const selectedTab=state.faceTab||"posePage"+page;
    tabs.forEach(([id,title],n)=>{
      const tx=mid+(compact?13:0)+(n-(tabs.length-1)/2)*tabW,active=id===selectedTab;
      const range=id.startsWith("posePage");
      const hot=action(id,range?ui.poses+" "+title:title,tx-tabW/2,tabY-20,tabW,40,active);
      box(tx-tabW/2+2,tabY-17,tabW-4,34,15,active?teal:hot?white:"#fff4dc",active?deep:gold,1.1);
      text(title,tx,tabY+1,range?17:15,active?white:ink,700,"center",true,tabW-11);
    });
    if(state.faceTab) facePicker(x,y,w);
    else poseCards(x,y,w,page*posePageSize);
    eyePicker(x,y+(compact?230:522),w);
    if(!compact) text(ui.turn,mid,y+618,14,ink,500,"center",false);
    button("applyPose",ui.applyPose,mid,y+(compact?331:664),w-64,compact?44:50,true);
    // Reserve space for both outstretched arms without changing scale between poses.
    const roomW=compact?W:x,roomH=compact?y:H;
    if(state.faceTab) {
      const brows=state.faceTab==="brows";
      const f=Math.min((brows?4.25:3.68)*roomH/H,(roomW-18)/(H*.32));
      return {cx:roomW/(2*W),cy:roomH/(2*H),f,distance:1.72,height:brows?1.349:1.326};
    }
    const f=Math.min(1.39*roomH/H,(roomW-22)/(H*.74));
    return {cx:roomW/(2*W),cy:roomH/(2*H),f,distance:1.72,height:1.07};
  }
  function calendar() {
    scrim();
    const w=Math.min(W-32,476),x=(W-w)/2,y=(H-474)/2;
    panel(x,y,w,474);
    header(ui.seasons,W/2,y+58);
    small("close",ui.closeSeasons,x+w-20,y+20,21);
    seasons.forEach((season,i)=>{
      const active=state.season===i;
      const tw=(w-74)/2,tx=x+30+(i%2)*(tw+14),ty=y+110+Math.floor(i/2)*149;
      const hot=action("season"+i,season.name,tx,ty,tw,136,active);
      box(tx,ty,tw,136,18,active?enamel(ty,136,true):hot?white:"#fff6e4",gold,1.5);
      box(tx+4,ty+4,tw-8,128,15,null,active?cream:"#d3b47d",.8);
      at(tx+tw/2,ty+53,hot?.96:.88,()=>seasonIcon(i));
      text(season.name,tx+tw/2,ty+110,20,active?cream:deep);
      if(active) gem(tx+tw-17,ty+17,5,false);
    });
    text(ui.seasonHint,W/2,y+432,15,ink,500,"center",false,w-58);
  }
  function talk() {
    const w=Math.min(W-40,790),x=(W-w)/2;
    const size=compact?16:20;
    const lines=[];
    c.font='600 '+size+'px Georgia,"Noto Serif KR",Batang,serif';
    for(const paragraph of state.line.split("\n")) {
      let row="";
      for (const word of paragraph.split(" ")) {
        const next=row?row+" "+word:word;
        if (row && c.measureText(next).width>w-83) {lines.push(row);row=word;}
        else row=next;
      }
      lines.push(row);
    }
    const h=139+32*Math.max(0,lines.length-2),y=H-h-32;
    panel(x,y,w,h);
    plaque(x+26,y-24,142,45,true);
    text(ui.elise,x+97,y-1,20,cream);
    lines.forEach((line,i)=>text(line,x+35,y+53+i*32,size,ink,600,"left",true,w-83));
    path([[x+w-58,y+h-38],[x+w-38,y+h-38],[x+w-48,y+h-28],[]],gold);
    action("close",ui.closeTalk,x,y,w,h);
  }
  function journal(){
    scrim();
    const w=Math.min(W-36,570),x=(W-w)/2,y=(H-498)/2;
    panel(x,y,w,498);
    header(ui.diaryTitle,W/2,y+55);
    small("close",ui.closeDiary,x+w-22,y+22,21);
    const entries=state.history.slice().reverse();
    const page=state.page;
    if (!entries.length) {
      at(W/2,y+207,1.4,book);
      text(ui.emptyDiary,W/2,y+292,18,deep);
      text(ui.diaryHint,W/2,y+325,14,ink,500,"center",false,w-55);
    }
    for(const [i,entry] of entries.slice(page*4,page*4+4).entries()) {
      const row=y+96+i*81;
      c.drawImage(thumbs[entry.suit],x+31,row+5,64,64);
      text(seasons[entry.season].name+(en?", Day "+entry.day:" "+entry.day+"일"),x+104,row+21,14,"#8c5c32",500,"left",false);
      text(suits[entry.suit].name,x+104,row+49,17,deep,700,"left",true,w-178);
      if(entry.talked)heart(x+w-54,row+37,.75);
      path([[x+33,row+76],[x+w-33,row+76]],null,"#c39b6277");
    }
    if(page>0)small("left",ui.previous,W/2-72,y+449,19,"previous");
    if((page+1)*4<entries.length)small("right",ui.next,W/2+72,y+449,19,"next");
    text((page+1)+"  /  "+Math.max(1,Math.ceil(entries.length/4)),W/2,y+450,16,deep);
  }
  function settings() {
    scrim();
    const w=Math.min(W-40,425), x=(W-w)/2, y=(H-564)/2;
    panel(x,y,w,564);
    header(ui.viewSettings,W/2,y+58);
    small("close",ui.closeSettings,x+w-20,y+20,21);
    const modes=ui.modes;
    modes.forEach((name,i)=>button(["home","full","reset"][i],name,
      W/2+(i-1)*(w-40)/3,y+135,(w-58)/3,43,i===(state.full?1:0)));
    flourish(W/2,y+184,134);
    ui.layers.forEach((name,i)=>{
      const row=y+226+i*60, active=state.visible[i];
      action("part"+i,name,x+25,row-25,w-50,50,active);
      text(name,x+43,row,18,deep,700,"left");
      box(x+w-97,row-14,54,28,14,active?teal:"#ad9b8c",gold);
      dot(x+w-(active?58:82),row,11.3,cream,"#deb673");
    });
    text(ui.viewHint,W/2,y+470,14,ink,500,"center",false);
    text(state.saved?ui.saved:ui.sessionOnly,
      W/2,y+508,14,"#856343",500,"center",false);
  }
  let layout=null;
  if(state.screen==="wardrobe") layout=dressingRoom();
  else if(state.screen==="poses") layout=poseMenu();
  else if(state.screen==="photo") action("close",ui.exitPhoto,0,0,W,H);
  else if(state.screen==="seasons") calendar();
  else if(state.screen==="journal") journal();
  else if(state.screen==="settings")settings();
  else if(state.screen==="tomorrow"){
    scrim();
    const w=Math.min(W-32,450),y=(H-316)/2;
    panel((W-w)/2,y,w,316);
    at(W/2,y+65,1.19,moon);
    text(ui.finishDay,W/2,y+131,24,deep);
    text(ui.record,W/2,y+176,16,ink,500,"center",false);
    button("close",ui.back,W/2-w*.212,y+247,w*.39,50);
    button("advance",ui.tomorrow,W/2+w*.212,y+247,w*.39,50,true);
  } else if(state.screen==="talk")talk();
  else {
    status();
    const d=compact?54:86,y=H-(compact?61:96);
    command("journal",ui.journal,d,y,book);
    command("talk",ui.talk,d+(compact?87:114),y,speech);
    command("wardrobe",ui.wardrobe,W-d-(compact?92:128),y-(compact?9:13),dressIcon,true);
    command("tomorrow",ui.tomorrow,W-d,y,moon);
  }
  if (state.toast) {
    const w=Math.min(W-40,366),y=state.screen==="main"?H-(compact?196:89):20;
    plaque(W/2-w/2,y,w,45,true);
    text(state.toast,W/2,y+23,16,cream,700,"center",true,w-40);
  }
  c.restore();
  return {actions,layout};
}
if (typeof module!=="undefined") module.exports={drawHUD,suits:hudLanguage.catalog("ko").suits};
