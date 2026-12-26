import * as THREE from 'three';

// The plates are drawn at manuscript scale, with the fold on the inside.
const bone = '#ffe1a1', ink = '#421924', red = '#ad2733', darkRed = '#73192d', gold = '#d28636';
const TAU = Math.PI * 2;

function atelier(w, h, scale, seed) {
  const surface = document.createElement('canvas');
  surface.width = w * scale;
  surface.height = h * scale;
  const c = surface.getContext('2d');
  c.scale(scale, scale);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  function rng() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function paint(p, fill, line, t=1) {
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = t; c.stroke(p); }
  }
  const path = (s,...a) => paint(new Path2D(s),...a);
  function circle(x,y,r,...a) {
    const p = new Path2D(); p.arc(x,y,r,0,TAU); paint(p,...a);
  }
  function at(x,y,angle,f,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); f(); c.restore();
  }
  function cycle(n,f,offset=0) {
    for(let i=0;i<n;i++) at(0,0,TAU*(i+offset)/n,()=>f(i));
  }
  function star(x,y,r,color=red) {
    at(x,y,0,()=>path('M0 -1 Q.09 -.1 .7 0 Q.09 .1 0 1 Q-.09 .1 -.7 0 Q-.09 -.1 0 -1Z',color),r);
  }
  function finish(name) {
    const t = new THREE.CanvasTexture(surface);
    t.name = name;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  return {c,rng,path,paint,circle,at,cycle,star,finish};
}

function vellum(a,w,h) {
  const {c,rng,circle} = a;
  c.fillStyle = '#f9dc9d'; c.fillRect(0,0,w,h);
  for(let i=0;i<280;i++) {
    let x=rng()*w, y=rng()*h, r=rng()*125+14;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rng()<.37?'#a3471622':'#fffcdb56');
    g.addColorStop(1,'#ffe7af00');
    circle(x,y,r,g);
  }
  for(let i=0;i<7800;i++) {
    const x = w*rng(), y = h*rng();
    circle(x,y,.25+rng()**4*3.7, rng()>.5?'#632f1514':'#fffbdc61');
  }
  for(const vertical of [false,true]) {
    const g=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    for (const [s,col] of [[0,'#8a3612ba'],[.011,'#ad4e1990'],[.038,'#c3762b55'],[.09,'#cc842911'],[.4,'#fffacc25']]) {
      g.addColorStop(s,col); g.addColorStop(1-s,col);
    }
    c.fillStyle=g; c.fillRect(0,0,w,h);
  }
  for(let i=0;i<95;i++) {
    const x=rng()*w, y = (rng()>.5?0:h)+(rng()-.5)*53;
    circle(x,y,rng()**2*24+1,'#6f2d1620');
  }
}

function frame(a,leather=false) {
  const {c,at,circle,star,path} = a;
  const line = leather?'#efb958':'#98372a', light=leather?'#956033':gold;
  for(const [i,t,color] of [[46,3,line],[54,1,line],[68,2,light]]) {
    c.lineWidth=t; c.strokeStyle=color; c.strokeRect(i,i,1000-2*i,1340-2*i);
  }
  for(const x of [0,1000]) for(const y of [0,1340]) at(x,y,0,()=>{
    path('M30 30 Q68 46 125 42L81 59Q80 80 59 81L42 125Q46 68 30 30Z',line);
    path('M41 41 L73 52L59 59L52 73Z',bone);
    for (let k=0;k<=1;k++) at(63,63,k*Math.PI/2,()=>{
      path('M0 0C5 57 87 66 81 28C75 0 39 21 57 32C72 40 71 20 66 25M73 15Q90 0 143 -4',null,line,3);
      path('M9 5Q32 37 57 5Q36 17 9 5M90 26Q111 2 138 8Q121 8 107 23Z',line);
      circle(96,15,4,light); star(156,-4,13,line);
    },1,k?-1:1);
    star(116,116,24,line);
  },x?-1:1,y?-1:1);
  for(const s of [1,-1]) at(500,670,0,()=>{
    path('M-185 -599 Q-73 -603 -55 -617L-20 -617L0 -638L20 -617L55 -617Q73 -603 185 -599 Q68 -594 32 -597L0 -569L-32 -597Z',line);
    star(0,-604,23,bone);
    for(const d of [-1,1]) {
      star(0,-550,10,light); star(445*d,0,40,line);
      circle(d*450,0,6,bone);
    }
  },s);
}

const glyphs = [
  'M0 -9L5 0L10 -6M5 0L1 10','M1 -10L9 -3L3 4L3 10M0 2L10 2',
  'M5 -10L5 10M0 -5L5 0L10 -5M0 3L5 8L10 3','M0 -8L11 -2L1 8L1 -8',
  'M0 -10L0 10M0 -4L8 -10L8 1L0 7','M0 3L6 -9L11 3Z M6 3L6 10',
  'M-1 -6L4 -10L9 -5L0 5L5 10L10 6', 'M-1 0L5 -10L10 0L5 9ZM5 -4L5 4',
  'M0 9L0 -6L8 2L8 -10M-1 2L8 9'
];

// A hand with thick downstrokes and hairline ligatures, seeded per plate.
function script(a,x,y,len,size,color) {
  const {at,rng,path} = a;
  for(let i=0;i<len-8;) {
    const width = (.33+rng()*.48)*size;
    const tall = rng()<.15;
    const h = size*(.65+rng()*.4)*(tall?1.32:1);
    at(x+i,y+2*Math.sin(i*.039)+rng()*3,0,()=>{
      switch(Math.floor(rng()*5)) {
        case 0: path('M0 -8L5 -14L8 -12L5 0L10 -2L4 4L1 1L4 -10Z',color);break;
        case 1: path('M0 1Q0 -12 8 -13L10 -10L2 -1L9 -3L4 2Z',color);break;
        case 2: path('M-1 -6L5 -13L9 -9L7 0L0 3L4 0L6 -9Z',color);
          path('M3 -11Q-2 1 0 2L3 1',null,color,1.8); break;
        case 3: path('M-1 -6L6 -14L4 -2L9 -10L12 -8Q8 9 3 8Q7 4 8 -4L3 2L0 0L2 -8Z',color); break;
        default:path('M0 -8L3 -14L6 -10L4 0L8 -3L11 -11L13 -9L11 0L6 2L7 -1L1 2L3 -11Z',color);
      }
      if(rng()<.31) path('M-1 -15Q7 -17 13 -15',null,color,1.25);
      if(rng()<.35) path('M5 1Q13 -6 16 -4',null,color,1.15);
    },width*.089,h*.078);
    i+=width+(rng()<.18?.72*size:.065*size);
  }
}

function seal(a,leather=false) {
  const {c,circle,cycle,at,path,star} = a;
  const line=leather?'#f6bf59':ink, sub=leather?'#b98345':red;
  const field=leather?'#282134':'#f9d796';
  for(const [r,t,col] of [[388,2,sub],[371,6,line],[362,3,sub],[318,4,line],[311,9,sub],[299,3,line],[259,3,sub],[250,4,line],[215,2,line]]) {
    circle(0,0,r,null,col,t);
  }
  cycle(120,i=>path('M0 -372V-384',null,i%5?sub:line,i%5?1.25:5));
  cycle(48,i=>at(0,-340,0,()=>{
    if(i%6===0) star(0,0,17,sub);
    else at(-8,0,0,()=>path(glyphs[(i*i+3*i+1)%glyphs.length],null,line,2.85),1.33);
  }));
  cycle(8,i=>{
    path('M0 -291L205 -205L0 290L-205 -205Z',null,sub,2.8);
    path('M0 -305L49 -168L0 -207L-49 -168Z',i%2?sub:line);
    path('M0 -290L0 -225L-32 -190Z',gold);
    path('M0 -402L21 -371L0 -345L-21 -371Z',line);
    star(0,-373,21,bone);
    for (const d of [-1,1]) {
      at(0,0,d*.21,()=>{
        path('M0 -283L5 -263L0 -204L-5 -263Z',sub);
        circle(0,-292,4,line);
      });
    }
    at(0,0,Math.PI/8,()=>{
      circle(0,-276,19,field,line,3);
      star(0,-276,15,sub);
    });
  });
  circle(0,0,202,field,line,3);
  cycle(48,i=>{
    path(i%2?'M0 -146L0 -182':'M-5 -139L0 -197L5 -139Z',i%2?null:sub,sub,2.5);
  });
  for(const s of [-1,1]) at(0,0,0,()=>{
    path('M-228 -6 Q-132 -79 -92 -91L-44 -123L0 -162L44 -123L92 -91Q132 -79 228 -6L0 74Z',line);
    path('M-166 -40Q-81 -128 0 -132Q81 -128 166 -40Q0 -163 -166 -40',sub);
    star(0,-139,16,bone);
  },1,s);
  path('M-217 0Q0 -186 217 0Q0 186 -217 0Z',bone,darkRed,6);
  path('M-213 0Q0 -195 213 0Q0 -146 -213 0',gold);
  const iris=c.createRadialGradient(-12,22,3,0,0,90);
  iris.addColorStop(0,'#ffc24b'); iris.addColorStop(.64,'#e93f23'); iris.addColorStop(1,'#7b0b26');
  circle(0,0,91,iris,ink,9); circle(0,0,79,null,'#ffbe45',3);
  cycle(41,i=>path(i%2?'M0 -76L0 -54':'M0 -76L0 -62',null,'#ffc548',2.5));
  path('M0 -85 Q65 0 0 85Q-65 0 0 -85Z','#2d101d',darkRed,5);
  circle(-27,-27,14,'#fff6d2'); circle(-43,-9,5,'#fff2b9');
  for(const d of [-1,1]) star(d*135,0,18,darkRed);
}

function wyvern(a) {
  const {at,path,circle,cycle,star} = a;
  at(495,543,0,()=>{
    for(const r of [311,318,355]) circle(0,0,r,null,r===318?darkRed:gold,2.5);
    cycle(28,i=>at(-7,-336,0,()=>path(glyphs[(i*5)%9],null,darkRed,2.25)));
    cycle(6,()=>path('M0 -310L269 155L-269 155Z',null,gold,1.25));
  });
  // Distant pinions and ruby webbing.
  path('M580 498Q531 241 336 153L390 267Q331 237 229 239L436 507Z',darkRed,ink,7);
  path('M379 204Q473 280 510 417L422 271Z',gold);
  path('M515 637Q497 284 141 185Q211 243 214 316Q183 380 111 412Q201 402 245 454Q247 532 202 577Q311 503 399 572L467 676Z',red,ink,9);
  path('M172 207Q269 249 408 428Q379 373 306 301L431 413Q331 268 172 207M211 323Q373 351 451 530Q367 398 211 323M246 453Q351 438 432 547Q343 456 246 453',bone,ink,5);
  path('M130 405Q247 361 306 391Q247 359 213 350M220 558Q331 481 407 563L367 514Q312 477 254 478Z',darkRed);
  for(let i=0;i<7;i++) at(0,i*6,0,()=>{
    path('M191 384Q248 333 360 438M238 531Q294 474 388 532',null,gold,1.5);
  });
  // The body is a continuous tapered brush stroke with an engraved belly.
  const knots = [
    [650,365,54],[543,423,65],[509,533,75],[575,617,75],
    [702,670,69],[726,747,56],[620,814,45],[444,809,30],
    [313,755,21],[278,673,15],[323,630,9],[369,652,3]
  ];
  function interp(t) {
    const k=Math.min(knots.length-2,Math.floor(t)), f=t-k;
    const [p,q,r,s]=[-1,0,1,2].map(j=>knots[Math.max(0,Math.min(knots.length-1,k+j))]);
    return q.map((v,i)=>v+.5*f*(r[i]-p[i]+f*(2*p[i]-5*v+4*r[i]-s[i]+f*(3*(v-r[i])+s[i]-p[i]))));
  }
  function pt(t,k) {
    const [x,y,r] = interp(t);
    const [u,v] = interp(Math.max(0,t-.01)), [a,b]=interp(Math.min(11,t+.01));
    const l=Math.hypot(a-u,b-v);
    return [x-(b-v)*k*r/l,y+(a-u)*k*r/l].join(' ');
  }
  function flank(u,v,col,outline,width) {
    let p='M'+pt(0,u);
    for(let i=1;i<=110;i++) p+='L'+pt(i/10,u);
    for(let i=110;i>=0;i--) p+='L'+pt(i/10,v);
    path(p+'Z',col,outline,width);
  }
  for(let t=.5;t<9.3;t+=.32) {
    path('M'+pt(t-.22,.88)+'Q'+pt(t-.08,1.3)+' '+pt(t+.12,1.53)+'L'+pt(t+.22,.92)+'Z',red,ink,4);
  }
  flank(-1,1,darkRed,ink,8);
  flank(-.71,.74,red,ink,3);
  flank(-.95,-.36,bone,ink,3.5);
  for(let t=.1;t<10.85;t+=.179) {
    path('M'+pt(t,-.96)+'Q'+pt(t+.11,-.69)+' '+pt(t,-.37),null,darkRed,2.75);
    for(let i=0;i<3;i++) {
      const h=i*.34-.28;
      const z=t+.07*(i%2);
      path('M'+pt(z,h)+'Q'+pt(z+.15,h+.14)+' '+pt(z,h+.33),null,i===1?gold:ink,2);
    }
  }
  path('M343 626Q377 637 397 688L339 662L362 654Z',red,ink,4);
  // Paired horns, angular cheek plates, a hooked jaw and curling breath.
  path('M698 335Q616 277 566 148Q638 198 711 293L704 231L773 323Z',darkRed,ink,6);
  path('M662 338Q585 318 445 210Q467 312 566 353L471 318L535 387L482 407L626 436Z',bone,ink,7);
  path('M640 338L542 303L468 241L539 326L619 362M530 355L606 394L559 387Z',gold);
  path('M576 393L656 303Q717 258 779 342L868 367L852 404L774 398L737 422L666 413L726 463L803 456L785 478L708 492L634 449L570 449L604 414Z',red,ink,9);
  path('M607 401L682 373L660 408L708 440L680 443L721 474L786 465L724 487L637 431L592 441Z',bone,ink,4);
  path('M674 369L730 330L771 369L746 356L719 377Z',ink);
  path('M702 362L728 346L741 358L725 367Z','#ffd652');
  circle(726,355,5,ink);
  path('M766 399L782 425L796 400M816 401L829 419L837 402M787 454L774 438L767 456Z',bone,ink,4);
  path('M783 360L858 375L836 384L809 376L823 371Z',ink);
  path('M611 377L676 315L654 315M645 373L746 320L685 326Z',gold);
  path('M747 431Q819 470 866 429Q907 398 912 442Q872 414 855 466Q863 443 829 453Q780 464 747 431Z',red);
  // Foreleg clutching a little orbit.
  path('M552 492L595 526L650 538L694 504L728 509L694 517L716 553L704 550L685 532L663 572L571 559Z',red,ink,7);
  circle(763,544,43,darkRed,ink,5); circle(763,544,34,null,gold,3); star(763,544,33,bone);
  for(const [x,y,s] of [[814,226,32],[219,663,29],[450,708,34],[518,689,16],[817,692,18],[330,872,14],[850,760,12],[637,237,15]]) star(x,y,s);
}

export function manuscript(side) {
  const a=atelier(1000,1340,1.5,side>0?4:9);
  const {at,path,circle,star,finish}=a;
  vellum(a,1000,1340);
  frame(a);
  for(let d of [-1,1]) at(500,145,0,()=>{
    path('M0 0L120 -4L274 0L120 4Z',red);
    star(296,0,12,darkRed);
  },d,1);
  at(500,145,0,()=>{circle(0,0,30,red); star(0,0,26,bone);});
  if(side>0) {
    at(500,565,0,()=>seal(a),.98);
    for(let i=0;i<6;i++) {
      script(a,114,1014+i*39, i===5?225:341,29,i===0?darkRed:ink);
      script(a,552,1014+i*39, i===5?193:329,29,i===3?red:ink);
    }
    path('M500 1002V1206',null,red,2.5);
    star(500,1089,25); star(500,1199,12);
    for(const s of [-1,1]) at(500,560,0,()=>{
      for(const j of [0,1,2]) {
        star(342,298-j*54,19-j*4);
        star(357,-294+j*44,19-j*4);
      }
    },s,1);
  } else {
    wyvern(a);
    path('M110 957H890M113 966H887',null,darkRed,2);
    star(500,962,23);
    path('M113 1003H259V1155H113Z',red,darkRed,5);
    path('M120 1010H252V1148H120Z',null,gold,3);
    path('M126 1037L161 1019L198 1045L233 1021L221 1050L194 1060L194 1098L230 1071L217 1113L166 1140L179 1110L175 1056Z',bone);
    star(147,1102,26,gold); star(226,1130,13,gold);
    for(let i=0;i<5;i++) script(a,i===4?116:288,1029+i*44,i===4?560:576,34,i===0?darkRed:ink);
  }
  return finish(side>0?'Eye of the eclipse · binding diagram':'Blood wyvern · illuminated bestiary');
}

export function tooling(front) {
  const a=atelier(1000,1340,1,front?3:2);
  const {c,at,star,path,circle,cycle,finish}=a;
  const g=c.createRadialGradient(430,550,40,500,670,810);
  g.addColorStop(0,'#6a3d63'); g.addColorStop(.7,'#452948'); g.addColorStop(1,'#22142b');
  c.fillStyle=g; c.fillRect(0,0,1000,1340);
  for(let i=0;i<10;i++) for(let j=0;j<13;j++) {
    at(50+100*i,70+100*j,0,()=>{
      path('M0 -50L50 0L0 50L-50 0Z',null,'#35162e86',3);
      star(0,0,11,'#ac714e85');
    });
  }
  frame(a,true);
  at(500,670,0,()=>{
    for (let i=0;i<4;i++) at(0,0,Math.PI*(i+.5)/2,()=>{
      path('M0 -349L-32 -390Q-65 -480 -10 -526Q-55 -451 0 -406Q55 -451 10 -526Q65 -480 32 -390Z','#bb7944');
      star(0,-487,51,'#f5c05d');
    });
    if(front) seal(a,true);
    else {
      for(const r of [196,217,299,308,332]) circle(0,0,r,null,'#cca161',4);
      cycle(16,()=>{
        path('M0 -380L-29 -279L0 -215L29 -279Z',null,'#de9240',5);
        star(0,-279,23,'#eebc58');
      });
      path('M0 -179C-245 -60 -50 205 144 50C45 310 -325 78 -117 -137Z','#e1a654');
      star(66,-54,98,'#e9b964');
    }
  });
  return finish('Plum leather · hot stamped gilt tooling');
}
