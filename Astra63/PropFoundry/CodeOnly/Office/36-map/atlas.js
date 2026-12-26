import * as THREE from 'three';

// Ink on vellum. The open chart occupies 1600 x 1200 drawing units.
export function paintChart(back = false) {
  let seed = back ? 67373 : 16719;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (a,b) => a + (b-a)*random();
  const tau = Math.PI * 2, paper = '#ffdf99', ink = '#542f24';
  const margin = back ? 700 : 200, width = 1600 + margin*2;
  const canvas = document.createElement('canvas');
  const scale = back ? 0.8 : 1.28;
  canvas.width = width*scale;
  canvas.height = 1200*scale;
  const g = canvas.getContext('2d');
  g.scale(scale,scale);
  g.translate(margin,0);
  g.lineJoin = g.lineCap = 'round';

  function shape(points, fill, stroke, weight=1, close=true) {
    g.beginPath();
    if (typeof points === 'string') {
      const path = new Path2D(points);
      if (fill) { g.fillStyle=fill; g.fill(path); }
      if (stroke) { g.lineWidth=weight; g.strokeStyle=stroke; g.stroke(path); }
      return;
    }
    g.moveTo(points[0][0],points[0][1]);
    for (let i=1;i<points.length;i++) g.lineTo(...points[i]);
    if (close) g.closePath();
    if (fill) { g.fillStyle=fill; g.fill(); }
    if (stroke) { g.lineWidth=weight; g.strokeStyle=stroke; g.stroke(); }
  }
  function line(points, stroke=ink, weight=2) { shape(points,null,stroke,weight,false); }
  function ellipse(x,y,rx,ry,fill,stroke,weight=1) {
    g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,tau);
    if (fill) { g.fillStyle=fill; g.fill(); }
    if (stroke) { g.lineWidth=weight; g.strokeStyle=stroke; g.stroke(); }
  }
  function local(x,y,rot,s,cb) {
    g.save();
    g.translate(x,y);
    g.rotate(rot);
    g.scale(s,s);
    cb();
    g.restore();
  }
  function gradient(x1,y1,x2,y2,colors) {
    const grad=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad;
  }
  function wash(x,y,r,color,a=1,stretch=1) {
    g.save();
    g.translate(x,y); g.scale(1,stretch);
    const grad=g.createRadialGradient(0,0,0,0,0,r);
    grad.addColorStop(0,color);
    grad.addColorStop(.6,color+'96');
    grad.addColorStop(1,color+'00');
    g.globalAlpha*=a;
    g.fillStyle=grad;
    g.fillRect(-r,-r,2*r,2*r);
    g.restore();
  }
  function diamond(x,y,w,h,fill,stroke=ink,b=2) {
    shape([[x,y-h],[x+w,y],[x,y+h],[x-w,y]], fill,stroke,b);
  }
  function rose(x,y,r,outline) {
    local(x,y,-.17,r/160,()=>{
      const brass=outline?'#bf7326':'#f4b344', red=outline?'#bc7226':'#af3425';
      const dark=outline?'#87421e':'#253d3f', white=outline?'#fff0bd':'#fff0b7';
      ellipse(0,0,122,122,outline?null:'#efd694ce',dark,3);
      ellipse(0,0,116,116,null,dark,1.8);
      ellipse(0,0,95,95,null,dark,3);
      ellipse(0,0,86,86,null,dark,2);
      for (let i=0;i<64;i++) local(0,0,i*tau/64,1,()=>{
        line([[0,-115],[0,-(i%2===0?96:105)]],dark,i%2?2:3);
        if (i%8===4) diamond(0,-130,5,8,brass,dark);
      });
      for (const diag of [true,false]) for (let i=0;i<4;i++) {
        local(0,0,i*tau/4+(diag?tau/8:0),diag?.69:1,()=>{
          const tip = i===0&&!diag ? -183 : -161;
          shape([[0,tip],[-28,-28],[0,0],[28,-28]],white,dark,5);
          shape([[0,tip],[0,0],[28,-28]],diag?dark:red,dark,3);
          if (!diag) {
            shape([[-5,-105],[-20,-31],[-5,-10]],brass);
            shape([[3,tip+22],[15,-64],[3,-27]],'#722b2755');
          }
        });
      }
      ellipse(0,0,27,27,brass,dark,5);
      ellipse(0,0,16,16,red,dark,2);
      diamond(0,0,7,12,white,dark);
    });
  }
  // Uneven warm edges, translucent water stains, long linen fibers.
  g.fillStyle=gradient(0,0,0,1200,['#a05526','#edaf5e','#ffda91','#ffda98','#ffd992','#f5c170','#a55527']);
  g.fillRect(-margin,0,width,1200);
  for (let i=0;i<260;i++) {
    const y=between(0,1200);
    wash(between(-margin,1600+margin),y,between(16,150),i%3?'#a25520':'#fff3b1',between(.025,.11),between(.35,1.5));
  }
  for (let i=0;i<130;i++) {
    const dark=i%4, yr=i%2?between(0,55):between(1145,1200);
    wash(between(-margin,1600+margin),yr,between(12,83),dark?'#713015':'#ffd480',between(.12,.36),between(.5,1.3));
  }
  if (!back) {
    // Lapis wash in the sea, with a light buckled edge to the paint.
    const frame=[];
    for (let i=0;i<=80;i++) frame.push([i*20,76+between(-8,8)+Math.sin(i*.61)*6]);
    for (let i=80;i>=0;i--) frame.push([i*20,1125+between(-8,8)+Math.sin(i*.38)*5]);
    shape(frame,gradient(0,60,1200,1120,['#bad19f','#7ebbae','#58a997','#78b7a6','#d0d59c']),'#cf984f',6);
    g.save();
    g.clip();
    for (let i=0;i<220;i++) {
      wash(between(0,1600),between(65,1135),between(36,202),i%3?'#217f81':'#ffe598',between(.05,.24),between(.28,1));
    }
    for (let i=0;i<20;i++) local(334,276,i*tau/20-.17,1,()=>line([[0,0],[0,-1800]],'#2f625652',1.8));
    for (let i=0;i<50;i++) {
      const x=between(36,1550),y=between(62,1120);
      local(x,y,-.04,between(.6,1.3),()=>{
        line('M-28 0 Q-20 4 -12 0 Q-4 -5 4 0 Q12 5 20 0 Q28 -5 36 0','#2e635cab',3);
        line('M-13 9 Q-5 4 3 9 Q11 14 19 9','#fff2bf96',2.5);
      });
    }
    for (const [cx,cy] of [[1206,918],[1190,221],[263,527]]) {
      for (let i=0;i<4;i++) ellipse(cx,cy,60+i*65,60+i*65,null,'#265f5236',1.6);
    }
    g.restore();
  } else {
    g.save(); g.globalAlpha=.42;
    rose(800,600,338,true);
    for (let i=0;i<4;i++) {
      local(800,600,i*tau/4,1,()=>{
        line('M-63 -266 Q-126 -352 -232 -302 C-390 -234 -263 -129 -221 -197 C-196 -248 -269 -255 -257 -220','#85441d',5);
        line('M-60 -280 Q-128 -371 -246 -314 C-414 -231 -260 -116 -212 -192','#a2561f',2.5);
        diamond(-286,-286,12,12,paper,'#89421e',3);
      });
    }
    g.restore();
    for (let i=0;i<3;i++) {
      g.strokeStyle='#a86228'; g.lineWidth=i===1?5:2;
      g.strokeRect(176+i*11,132+i*10,1248-i*22,936-i*20);
    }
    for (const x of [238,1362]) for (const y of [193,1007]) diamond(x,y,42,42,'#eab763','#9c5623',4);
    // Repeating die work on the outside wraps. The two motifs sit half a
    // revolution from the flat page and read down the curve of each cylinder.
    for(const [cx,scale] of [[-475,1],[1927,.88]]) local(cx,600,0,scale,()=>{
      const reach=521/scale;
      g.globalAlpha=.58;
      for(const s of [-1,1]) {
        line([[s*107,-reach],[s*107,reach]],'#975227',3.5);
        line([[s*97,-reach],[s*97,-152],[s*60,-77],[s*60,77],[s*97,152],[s*97,reach]],'#a3632a',2.5);
        for(const e of [-1,1]) {
          local(0,e*reach,e===1?Math.PI:0,1,()=>{
            g.scale(s,1);
            shape('M0 0 Q8 41 37 50 C83 60 82 9 60 15 C39 23 55 39 63 32 Q51 33 58 24 C75 20 66 60 37 41 Q13 30 7 1Z','#8f441f');
            line('M0 128 Q3 81 46 66 T98 10','#964d1e',4.5);
            shape('M13 96 Q16 66 44 62 Q22 71 13 96','#ab5420');
            shape('M83 58 Q54 82 34 95 Q62 91 83 58','#9c471c');
          });
        }
      }
      for(const s of [-1,1]) {
        const inset=(reach-142)*s;
        diamond(0,inset,10,22,'#ab4d21','#8c421c');
        ellipse(0,inset-s*36,4,4,'#9a4a1e');
        line([[0,152*s],[0,inset-s*53]],'#9f5522',2.6);
        diamond(0,134*s,6,12,'#98491c');
      }
      g.globalAlpha=.5;
      diamond(0,0,70,108,null,'#9d5422',4);
      diamond(0,0,57,89,null,'#a15820',2);
      shape([[0,-75],[13,-14],[47,0],[13,13],[0,72],[-13,13],[-47,0],[-13,-14]],'#a24c1e');
      diamond(0,0,10,19,'#ffe49b','#783b1c',3);
      for(const s of [-1,1]) diamond(82*s,0,7,13,'#a64f1f');
    });
  }
  function subdivide(points,depth) {
    let poly=points;
    for (let k=0;k<depth;k++) {
      const jagged=[];
      poly.forEach(([x,y],i)=>{
        const [u,v]=poly[(i+1)%poly.length];
        const a=between(.36,.64),b=between(-.22,.22);
        jagged.push([x,y],[x+(u-x)*a+(v-y)*b,y+(v-y)*a-(u-x)*b]);
      });
      poly=jagged;
    }
    return poly;
  }
  function coast(points,major,fn) {
    const poly=subdivide(points,major?3:2);
    const olive=gradient(400,240,710,971,['#e9d182','#bdd375','#b7cb6a','#dfc568','#f1cd83']);
    for (const [factor,col] of [[80,'#387e70a3'],[65,'#b4dcc1a8'],[52,'#538f7f'],[34,'#cbe5bb'],[25,'#f8e4a1'],[17,'#55452a']]) {
      shape(poly,null,col,factor*(major?1:.55));
    }
    shape(poly,olive,'#773f24',major?7:4);
    g.save();
    g.clip();
    if (major) {
      for(let i=0;i<165;i++) wash(between(270,1390),between(90,1040),between(40,165),i%3?'#ffde80':'#34874e',between(.06,.28),between(.4,1.3));
      for(let i=0;i<158;i++) {
        const x=between(270,1320), y=between(165,963);
        line([[x,y],[x+between(4,18),y-1]],'#7b762459',between(1,3));
      }
    }
    shape(poly,null,'#b1743755',major?53:20);
    shape(poly,null,'#ffe6a1',major?23:11);
    shape(poly,null,'#5d4229',major?7:4);
    if (fn) fn();
    g.restore();
  }
  function mountain(x,y,w,h) {
    local(x,y,0,1,()=>{
      const l=-w*.48,r=w*.52, p=-h;
      ellipse(4,-2,.59*w,.13*h,'#836d3270');
      const top=[[l,1],[.54*l,p*.51],[.39*l,p*.58],[.07*l,p*.95],[0,p],[.17*r,p*.9],[.42*r,p*.61],[.57*r,p*.56],[r,1]];
      shape(top,gradient(l,p,r,0,['#f9de90','#e5a04a','#ad5327']));
      shape([[0,p+4],[r*.4,p*.57],[r*.54,p*.54],[r,1],[r*.43,-4],[r*.25,.02*p],[r*.07,p*.31],[.11*l,p*.36],[r*.13,p*.5],[.07*l,p*.64]],'#94532e');
      shape([[.41*l,p*.56],[.06*l,p*.98],[0,p],[.14*r,p*.92],[.53*r,p*.56],[.27*r,p*.68],[.15*r,p*.59],[.02*l,p*.75],[.22*l,p*.6],[.25*l,p*.7]],'#fff0bf',ink,2.5);
      line(top,ink,4);
      for (let i=0;i<4;i++) {
        const t=i*.092;
        line([[l*(.24+t),p*(.35-t)],[l*(.48+t),p*(.13-t*.41)]],'#82421f',2.3);
        line([[r*(.23+t),p*(.45-t)],[r*(.48+t),p*(.21-t*.62)]],'#633524',2);
      }
      line([[l-2,5],[l*.37,2],[l*.22,7]],'#a56c2d',3);
    });
  }
  function tree(x,y,size) {
    local(x,y,between(-.11,.11),size,()=>{
      line([[0,0],[0,-9]],'#513324',3);
      const tip=between(-34,-27);
      shape([[-12,-5],[-6,-15],[-9,-14],[0,tip],[9,-14],[6,-15],[13,-6],[3,-7]],random()>.5?'#358551':'#48894d','#214c38',2.6);
      shape([[-9,-8],[0,tip+5],[-1,-15],[3,-12]],'#a7c454');
    });
  }
  function grove(x,y,count,size) {
    for (let j=0;j<count;j++) {
      const n=1+Math.floor(Math.sin(Math.PI*(j+.4)/count)*count);
      ellipse(x,y+j*size*17,n*size*13,11*size,'#5e793573');
      for(let i=0;i<n;i++) tree(x+(i-(n-1)*.5)*24*size+between(-8,8),y+j*size*17+between(-3,4),size*between(.77,1.25));
    }
  }
  function stronghold(x,y,s) {
    local(x,y,0,s,()=>{
      function pennant(x,y,left) {
        local(x,y,0,1,()=>{
          line([[0,5],[0,-43]],ink,4);
          if(left) g.scale(-1,1);
          shape('M0 -43 Q18 -54 29 -44 T64 -43 Q55 -32 31 -32 Q10 -36 0 -18Z','#b63027',ink,3);
          line([[8,-39],[21,-43]],'#ffb143',4);
        });
      }
      function tower(tx,ty,h,w,high) {
        local(tx,ty,0,w/58,()=>{
          shape([[-26,0],[-23,-h],[24,-h],[27,0]],'#ffe4a0',ink,5);
          shape([[6,-h],[21,-h],[26,-1],[7,-2]],'#ad6637');
          shape([[-30,-h],[-4,-h-65],[0,-h-79],[5,-h-64],[33,-h],[16,-h+5],[-14,-h+4]],'#b73324',ink,5);
          shape([[-22,-h],[-1,-h-60],[-8,-h-4]],'#ff9836');
          shape([[7,-h-40],[8,-h],[28,-h]],'#742824');
          line([[-21,-h+12],[21,-h+12]],ink,4);
          shape([[-12,-h+47],[-12,-h+29],[-7,-h+22],[-2,-h+29],[-2,-h+47]],ink);
          if(high) pennant(0,-h-77,false);
          line([[7,-24],[20,-24]],'#763823',3);
          line([[-20,-14],[-12,-14]],'#b77d3b',3);
        });
      }
      ellipse(4,6,145,19,'#84552e80');
      shape('M-145 11 Q-108 -16 -85 -29 L-43 -40 L0 -25 L72 -32 L146 12 L42 17 L-40 11Z','#927035',ink,5);
      tower(0,-26,88,69,true);
      tower(-78,-9,74,53,false);
      tower(79,-10,63,54,false);
      shape('M-75 0 V-61 H-56 V-48 H-37 V-67 H-16 V-54 H1 V-67 H21 V-53 H40 V-67 H56 V-49 H74 V0Z','#ffda84',ink,5);
      shape('M-57 -37 H60 V-30 H-57Z','#c18844');
      shape('M-19 0 V-22 Q0 -50 19 -22 V0Z',ink,ink,4);
      shape('M-11 0 V-14 Q-3 -24 3 -22 V0Z','#774329');
      line([[-24,4],[22,4]],ink,5);
      for(const xx of [-46,46]) {
        line([[xx-6,-17],[xx+6,-17]],'#a96326',3);
        line([[xx,-10],[xx+10,-10]],'#a96326',3);
      }
    });
  }
  function ship(x,y) {
    local(x,y,.10,.97,()=>{
      ellipse(0,44,99,12,'#276e6c88');
      for(let i=0;i<3;i++) local(i*40-50,64+(i%2)*10,0,1,()=>line('M-24 0 Q-10 5 2 0 T32 -1','#f3e5a2',4));
      line([[9,31],[1,-121]],ink,6);
      line([[-58,18],[-61,-79]],ink,5);
      line([[-91,6],[0,-106],[113,-7]],ink,3);
      shape('M-77 5 Q-19 23 90 -6 Q67 32 44 41 H-54 L-89 15 L-100 10Z','#7b3e23',ink,5);
      line('M-87 12 Q-16 37 75 4 L124 -25','#f0ac4b',4);
      line('M-85 14 Q-11 43 68 10','#391f1b',3);
      for (let i=-48;i<53;i+=18) ellipse(i,29-Math.max(0,i*.21),4,4,paper);
      shape('M-30 -92 L37 -86 Q62 -57 45 -18 Q1 -27 -36 -11 Q-15 -59 -30 -92Z','#fff1b1',ink,5);
      shape('M-23 -84 Q-5 -67 -2 -27 L-28 -16 Q-16 -56 -23 -84Z','#dfad56');
      diamond(14,-56,13,20,'#c34629',ink,2);
      shape('M-80 -54 L-42 -54 Q-32 -25 -46 -5 L-90 -8 Q-72 -22 -80 -54Z','#f7d887',ink,4);
      shape('M57 -62 Q83 -39 103 -20 L58 -7 Q69 -39 57 -62Z','#ffeca5',ink,4);
      shape('M0 -119 Q-16 -134 -45 -121 Q-60 -116 -78 -122 Q-64 -109 -39 -108 Q-10 -113 0 -102Z','#c43628',ink,4);
    });
  }
  if (!back) {
    const continent = [
      [540,293],[597,232],[589,185],[643,178],[676,114],[745,154],[752,205],
      [814,187],[849,140],[919,156],[970,204],[1043,161],[1081,200],[1042,278],
      [1112,289],[1079,342],[1130,378],[1211,307],[1294,341],[1350,303],
      [1313,403],[1363,460],[1290,535],[1350,600],[1238,620],[1192,600],
      [1140,693],[1059,711],[1030,797],[938,831],[996,897],[937,981],
      [833,934],[765,1048],[695,989],[674,930],[595,916],[567,840],
      [443,855],[472,777],[399,745],[309,784],[251,717],[343,661],[305,627],
      [341,536],[447,525],[411,473],[490,436],[495,382],[571,342]
    ];
    const isles=[
      [[1165,207],[1214,135],[1256,161],[1310,131],[1281,210],[1232,227],[1195,269]],
      [[205,513],[258,453],[301,481],[273,537],[220,577]],
      [[511,962],[578,981],[612,1036],[527,1060],[490,1013]],
      [[367,410],[380,380],[425,397],[397,423]],
      [[1086,782],[1123,743],[1179,777],[1112,815]],
      [[437,965],[456,944],[474,975],[447,993]],
      [[1041,967],[1056,924],[1084,944],[1070,992]],
      [[207,632],[235,623],[243,666],[218,670]],
      [[353,1076],[400,1042],[408,1083],[381,1092]]
    ];
    for(const island of isles) coast(island,false);
    coast(continent,true,()=>{
      const river='M978 278 C912 370 997 394 953 463 S845 537 904 582 S920 707 819 723 C719 742 772 822 682 842 S701 931 627 956';
      const brook='M488 529 C504 621 431 590 425 636 S412 734 358 758';
      for(const [width,color] of [[20,'#5e5434'],[15,'#fff0b4'],[11,'#419d9d']]) {
        line(river,color,width);
        line(brook,color,width*.65);
      }
      shape('M909 547 Q948 568 967 540 Q990 561 949 601 Q951 642 914 651 Q875 615 851 630 Q832 615 872 578 Q879 545 909 547Z','#408d8c','#493c25',5);
      line('M911 554 Q949 578 957 559 M859 608 Q888 585 887 561','#c6e4af',5);
      line('M892 592 Q902 586 912 592 T936 592','#f5da88',3);
    });
    grove(675,202,4,.92);
    grove(1224,197,2,.85);
    grove(557,1007,2,.8);
    grove(1212,382,4,1.11);
    grove(561,327,3,1.03);
    grove(360,688,3,1.05);
    grove(728,592,5,1.17);
    grove(855,759,4,.98);
    grove(1061,425,3,1);
    grove(579,794,3,.9);
    for (const peak of [
      [924,276,138,105],[982,299,116,85],[882,313,118,85],
      [1033,302,105,112],[966,336,148,142],[1060,365,76,58],
      [619,389,90,94],[556,459,116,105],[646,472,130,157],
      [542,527,149,142],[461,532,97,72],[601,550,114,99],
      [845,890,140,92],[905,927,110,85],[794,929,144,133],[746,945,101,79]
    ]) mountain(...peak);
    stronghold(794,501,1.04);
    stronghold(656,847,.42);
    ship(311,947);
    rose(317,274,145,false);
    const route='M395 877 C475 833 409 763 512 748 S618 658 576 630 S592 551 652 562 S760 510 809 537 C851 558 786 669 877 689 S1030 682 1033 580 S1093 516 1160 531';
    g.setLineDash([23,18]);
    line(route,'#ffe8b2',17);
    line(route,'#a22d1a',10);
    g.setLineDash([]);
    for(const [x,y] of [[475,758],[646,560],[809,537],[1035,599]]) {
      ellipse(x,y,13,13,'#ffde9c','#8c2d1a',6);
      ellipse(x,y,5,5,'#aa311c');
    }
    local(1179,524,-.14,1,()=>{
      for(let i=0;i<12;i++) local(0,0,i*tau/12,1,()=>line([[0,72],[0,i%2?80:92]],'#8e5224',3.7));
      const cross=[[-50,-43],[-32,-52],[-3,-16],[38,-49],[50,-38],[13,1],[46,34],[36,52],[0,17],[-39,51],[-53,39],[-17,0]];
      shape(cross,'#e43e1c','#ffedb1',19);
      shape(cross,'#d62e1c','#741d16',5);
      line([[-40,-42],[0,2],[39,39]],'#f7742d',4);
    });
  }
  // Continuous border follows the parchment around both rolls.
  for(const bottom of [false,true]) {
    g.save();
    if(bottom) { g.translate(0,1200); g.scale(1,-1); }
    for (const [y,w,col] of [[31,3,'#682f18a8'],[39,2,'#843b1d'],[67,5,'#873b1e'],[73,2,'#fece79'],[79,3,'#713a20']]) {
      line([[-margin,y],[1600+margin,y]],col,w);
    }
    for(let x=-margin-10;x<=1600+margin;x+=54) {
      diamond(x,53,16,9,'#a85a28','#8d451f',2.5);
      diamond(x,53,7,5,'#ffdb83',null);
      ellipse(x+27,53,3.3,3.3,'#9b471d');
    }
    g.restore();
  }
  // Foxing is primarily along the trimmed edges; keep the iconographic center quiet.
  for(let i=0;i<3300;i++) {
    const x=between(-margin,1600+margin), y=between(0,1200);
    const nearEdge=Math.min(y,1200-y)<90;
    const rad=between(.5,nearEdge?4:2.2);
    ellipse(x,y,rad*between(.9,2),rad,i%2?'#7b331817':'#fff1c521');
  }
  for(let i=0;i<700;i++) {
    const x=between(-margin,1600+margin),y=between(0,1200);
    line([[x,y],[x+between(5,32),y+between(-1.3,1.3)]],i%2?'#4d1e101c':'#ffe5ab3a',between(.8,2.1));
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=6;
  tex.name=back?'Vellum | verso and rolled borders':'Kingdom of the Three Peaks | hand-inked chart';
  return tex;
}
