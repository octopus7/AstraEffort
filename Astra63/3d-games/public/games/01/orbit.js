(()=>{var up=Object.defineProperty;var fp=(n,t,e)=>t in n?up(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var Ji=(n,t,e)=>fp(n,typeof t!="symbol"?t+"":t,e);var Xe=[800,1600,2400,3200],pe=(n,t,e)=>Math.min(e,Math.max(t,n)),Te=(n,t,e)=>n+(t-n)*e,xe=n=>(n=pe(n,0,1),n*n*(3-2*n)),$i=(n,t,e,i)=>Te(n,t,1-Math.exp(-e*i));function Ce(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}var Ki=[[35,118,35],[137,237,-28],[271,362,-57],[400,527,24],[545,620,56],[650,724,7],[764,855,-8],[888,975,39],[990,1110,-38],[1142,1244,-62],[1244,1364,16],[1394,1473,49],[1473,1578,-21],[1620,1713,-49],[1745,1850,22],[1880,1960,64],[1995,2113,-15],[2113,2186,-49],[2212,2320,14],[2340,2446,38],[2452,2550,-30],[2560,2636,16],[2688,2792,62],[2811,2935,-32],[2955,3044,-57],[3044,3140,4]];function Vl(n){let t=0;for(let[e,i,r]of Ki){if(n<i)return Te(t,r,xe((n-e)/(i-e)))*Math.PI/180;t=r}return t*Math.PI/180}function Gl(n){return 6*Math.sin(n/102)+2.9*Math.sin(n/47+.6)+1.3*Math.sin(n/28+3.45)+.25*Math.sin(n/10.1)+.09*Math.sin(n/5.3)}var Vh=0,Gh=80,Mo=[];for(let n=-80;n<=3450;n++){let t=Vl(n),e=Gl(n),i=(Gl(n+1)-Gl(n-1))*.5;Mo.push({x:Vh,z:Gh,y:e,a:t,grade:i}),Vh+=Math.sin(Vl(n+.5)),Gh-=Math.cos(Vl(n+.5))}function $t(n,t=0){let e=pe(n+80,0,Mo.length-1.001),i=e|0,r=e-i,s=Mo[i],o=Mo[i+1],a=Te(s.a,o.a,r),l=Te(s.grade,o.grade,r);return{x:Te(s.x,o.x,r)+t*Math.cos(a),y:Te(s.y,o.y,r),z:Te(s.z,o.z,r)+t*Math.sin(a),a,grade:l}}function Ir(){return{s:0,x:0,v:0,vx:0,steer:0,drift:0,tail:0,charge:0,boost:0,surge:0,lock:-1,yaw:0,roll:0,gas:0,brake:0,off:0,t:0,sector:0,hit:0,marks:[]}}function bo(n,t,e){let i=($t(n.s+3).a-$t(n.s-3).a)/6,r=xe((Math.abs(n.x)-6.4+.55)/2),s=t.right-t.left,o=t.hand&&n.v>8?1:0,a=t.down||Math.abs(n.x)>6.4||n.hit>0||n.v<15;a&&(n.charge=0,n.boost=0),!o&&n.charge&&(n.charge>=1&&(n.boost=1.09,n.lock=n.s+45),n.charge=0),o&&(n.boost=0),n.boost=Math.max(0,n.boost-e),n.surge=$i(n.surge,n.boost>0&&t.up?1:0,n.boost?11:6,e),n.steer=$i(n.steer,s,s?7.2:10,e),n.drift=$i(n.drift,o,o?5.6:3.9,e),n.tail=$i(n.tail,o*n.steer,o?8.6:4.85,e),o&&!a&&n.tail*Math.sign(i)>.26&&Math.abs(i)>.003&&n.s>n.lock?n.charge=Math.min(1,n.charge+e/.298):o&&n.charge<1&&(n.charge=Math.max(0,n.charge-e*1.8)),n.gas=t.up,n.brake=t.down||o,n.off=r;let c=1-.44*n.drift-.27*r,h=n.boost>0&&t.up?14:0,u=h+t.up*(13.9-.096*n.v)-t.down*25-1.3-.00275*n.v*n.v-6.65*n.drift-r*(4+.029*n.v*n.v)-4*$t(n.s).grade;n.v=pe(n.v+u*e,0,h?62:Math.max(53,n.v-6*e));let f=n.steer*Math.min(14,n.v*.49)*(1+.068*n.drift),p=i*n.v*n.v*.39*(1-.23*n.drift);n.vx=$i(n.vx,f-p,5.3*c,e),n.vx=pe(n.vx,-n.v*.7,n.v*.7),n.x+=n.vx*e,n.hit=Math.max(0,n.hit-e),Math.abs(n.x)>9.15&&(n.x=Math.sign(n.x)*9.15,n.vx*=-.35,!n.hit&&n.v>8&&(n.hit=.5,n.v*=.78)),n.roll=$i(n.roll,(n.steer*.061+i*.8)*pe(n.v*.06,0,1),7,e),n.yaw=$i(n.yaw,(n.steer*.17+n.tail*.52+n.vx*.006)*Math.min(1,n.v*.12),6.8,e),n.t+=e;let m=n.v*e*Math.cos(n.yaw*.85);if(n.s+=m,n.s>=Xe[n.sector]){let x=Xe[n.sector];return n.marks.push(n.t-e*(n.s-x)/Math.max(1e-6,m)),n.sector++,n.s>=3200&&(n.s=3200,n.t=n.marks[3]),n.sector}return 0}function Mn(n){if(n===null||!Number.isFinite(n))return"--:--.---";let t=Math.round(n*1e3);return String(Math.floor(t/6e4)).padStart(2,"0")+":"+String(Math.floor(t/1e3)%60).padStart(2,"0")+"."+String(t%1e3).padStart(3,"0")}var Hh=Ki.map(([n,t,e],i)=>{let r=e-(Ki[i-1]?.[2]||0),s=Math.abs(r)/(t-n),o=r>0,a=s<.36?0:s<.6?1:2,l=["Easy ","","Tight "][a]+(o?"Right":"Left");return{start:n,end:t,right:o,level:a,name:l,index:i,entry:n+(t-n)*.19,apex:(n+t)*.5}}),So={index:Hh.length,name:"Finish",level:3,entry:3200},dp=["#69fbdd","#d9ff36","#ffb34d","#ffffff"];function pp(n){let t=Hh.find(i=>n<i.apex)||So,e=Math.max(0,t.entry-n);return{turn:t,meters:Math.ceil(e/5)*5}}function Wh(){let n=h=>document.getElementById(h),t=n("chart").getContext("2d"),e=n("navigator"),i=n("turnDistance"),r=t.createRadialGradient(180,180,18,180,180,175);r.addColorStop(0,"#140e2e73"),r.addColorStop(.88,"#170f30a3"),r.addColorStop(1,"#110c26c9");function s(h,u){t.lineWidth=u,t.strokeStyle=h,t.stroke()}function o(h,u,f){t.beginPath(),t.arc(h,u,f,0,6.284)}function a(h){t.fillStyle=h,t.fill()}let l=null,c=-1;return function(u,f){let{turn:p,meters:m}=pp(u.s),x=dp[p.level];l!==p&&(l=p,e.style.setProperty("--turn",x),e.dataset.index=p.index,n("turnName").textContent=p.name,n("turnSymbol").setAttribute("href",p===So?"#flag":"#turn"+p.level),n("turnIcon").style.transform=p.right||p===So?"":"scaleX(-1)"),c!==m&&(c=m,e.classList.toggle("now",!m),i.textContent=m?m+" m":"Now");let g=$t(u.s,u.x),d=g.a*.72+$t(u.s+90).a*.28,S=1.48;t.clearRect(0,0,360,360),o(180,180,170),a(r),s("#fff5",2),t.save(),t.clip(),t.lineJoin="round",t.lineCap="round",o(180,180,107),s("#ffffff24",1.8),t.save(),t.translate(180,180),t.beginPath();for(let T=0;T<40;T++)t.moveTo(0,-164),t.lineTo(0,T%5?-159:-152),t.rotate(Math.PI/20);s("#ffffff67",2.7),t.restore(),t.translate(180,282),t.rotate(-d);function y(T){let E=$t(T);return[(E.x-g.x)*S,(E.z-g.z)*S]}function w(T,E){t.beginPath();for(let M=T;M<E;M+=3)t.lineTo(...y(M));t.lineTo(...y(E))}let b=Math.min(u.s+210,3200);w(u.s-46,b),s("#130d29ef",28),s("#fff7fa",12),p!==So&&(w(Math.max(u.s,p.start),Math.min(b,p.end)),s(x,15),u.s<p.entry-12&&(o(...y(p.entry),10),a(x),s("#170b26",4)));for(let T of Xe)if(!(T<u.s+5||T>b)){t.save(),t.translate(...y(T)),t.rotate($t(T).a),t.fillStyle="#110b29",t.fillRect(-21,-9,42,18),t.fillStyle="#fff";for(let E=0;E<6;E++)t.fillRect(-21+E*7,-7+E%2*7,7,7);t.restore()}if(f&&Math.abs(f.s-u.s)<205){let T=$t(f.s,f.x);o((T.x-g.x)*S,(T.z-g.z)*S,11),a("#46faff"),s("#16172d",4)}t.rotate(g.a+u.yaw),t.beginPath(),t.moveTo(0,-29),t.lineTo(-20,18),t.lineTo(0,10),t.lineTo(20,18),t.closePath(),s("#180d31",9),a("#d9ff36"),s("#ffffed",2),t.restore()}}var Hl="orbit-rally.ember-pass.1",Xh=Hl+".pace",Pr=2,Re=n=>Math.round(n*1e3),wo=n=>n<0?"ahead":n>0?"behind":"even";function To(n,t=3){return(n<0?"\u2212":n>0?"+":"")+(Math.abs(n)/1e3).toFixed(t)+"s"}function qh(n){let t=null,e=null;try{let u=Number(n.getItem(Hl));Number.isFinite(u)&&u>0&&(t=u);let f=JSON.parse(n.getItem(Xh));t&&Array.isArray(f)&&f.length===3200/Pr+1&&f[0]===0&&f.at(-1)===Re(t)&&f.every((p,m)=>Number.isSafeInteger(p)&&(!m||p>f[m-1]))&&(e=f)}catch{}let i,r,s;function o(){i=[0],r=s=0}o();function a(u){for(;i.length*Pr<=u.s;){let f=(i.length*Pr-r)/(u.s-r);i.push(Re(s+(u.t-s)*f))}r=u.s,s=u.t}function l(){if(!e||r<10)return null;let u=i.length-1;return Math.max(i[u]-e[u],Re(s)-(e[u+1]??e[u]))}function c(u){return e?i[u/Pr]-e[u/Pr]:u===3200&&t?i[u/Pr]-Re(t):null}function h(u,f=!1){let p=!t||Re(u)<Re(t);if(p||(!e||f)&&Re(u)===Re(t)){p&&(t=u),e=i;try{n.setItem(Hl,String(t)),n.setItem(Xh,JSON.stringify(e))}catch{}}return p}return{reset:o,sample:a,live:l,delta:c,save:h,get best(){return t}}}var gu=0,Sc=1,xu=2;var wc=1,vu=2,qn=3,pn=0,Ge=1,Jt=2,Fn=0,ir=1,fi=2,Tc=3,Ac=4,is=5,Ii=100,_u=101,yu=102,Mu=103,bu=104,Su=200,fr=201,wu=202,Tu=203,$o=204,Jr=205,Au=206,Eu=207,Cu=208,Ru=209,Iu=210,Pu=211,Lu=212,Du=213,Uu=214,va=0,_a=1,ya=2,rr=3,Ma=4,ba=5,Sa=6,wa=7,Ta=0,Fu=1,Nu=2,di=0,Bu=1,Ou=2,zu=3,ku=4,Vu=5,Gu=6,Hu=7;var Ec=300,dr=301,pr=302,Aa=303,Ea=304,Ks=306,Pi=1e3,Ci=1001,Ko=1002,on=1003,Wu=1004;var js=1005;var Ie=1006,Ca=1007;var Oe=1008;var Nn=1009,Cc=1010,Rc=1011,Oi=1012,Ra=1013,zi=1014,wn=1015,rs=1016,Ia=1017,Pa=1018,ss=1020,Ic=35902,Pc=35899,Lc=1021,Dc=1022,Ee=1023,$r=1026,os=1027,pi=1028,La=1029,Qs=1030,Da=1031;var Ua=1033,to=33776,eo=33777,no=33778,io=33779,Fa=35840,Na=35841,Ba=35842,Oa=35843,za=36196,ka=37492,Va=37496,Ga=37808,Ha=37809,Wa=37810,Xa=37811,qa=37812,Ya=37813,Za=37814,Ja=37815,$a=37816,Ka=37817,ja=37818,Qa=37819,tl=37820,el=37821,nl=36492,il=36494,rl=36495,sl=36283,ol=36284,al=36285,ll=36286;var Cs=2300,jo=2301,Jo=2302,mc=2400,gc=2401,xc=2402;var Xu=3200,qu=3201;var cl=0,Yu=1,mi="",en="srgb",sr="srgb-linear",Rs="linear",le="srgb";var nr=7680;var vc=519,Zu=512,Ju=513,$u=514,ro=515,Ku=516,ju=517,Qu=518,tf=519,Qo=35044,gi=35048;var Uc="300 es",Pn=2e3,Is=2001;var li=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let r=i[t];if(r!==void 0){let s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,t);t.target=null}}},qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wl=Math.PI/180,ta=180/Math.PI;function Ri(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qe[n&255]+qe[n>>8&255]+qe[n>>16&255]+qe[n>>24&255]+"-"+qe[t&255]+qe[t>>8&255]+"-"+qe[t>>16&15|64]+qe[t>>24&255]+"-"+qe[e&63|128]+qe[e>>8&255]+"-"+qe[e>>16&255]+qe[e>>24&255]+qe[i&255]+qe[i>>8&255]+qe[i>>16&255]+qe[i>>24&255]).toLowerCase()}function jt(n,t,e){return Math.max(t,Math.min(e,n))}function mp(n,t){return(n%t+t)%t}function Xl(n,t,e){return(1-e)*n+e*t}function Gn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function he(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Vt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(jt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*i-o*r+t.x,this.y=s*r+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ci=class{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,o,a){let l=i[r+0],c=i[r+1],h=i[r+2],u=i[r+3],f=s[o+0],p=s[o+1],m=s[o+2],x=s[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=m,t[e+3]=x;return}if(u!==x||l!==f||c!==p||h!==m){let g=1-a,d=l*f+c*p+h*m+u*x,S=d>=0?1:-1,y=1-d*d;if(y>Number.EPSILON){let b=Math.sqrt(y),T=Math.atan2(b,d*S);g=Math.sin(g*T)/b,a=Math.sin(a*T)/b}let w=a*S;if(l=l*g+f*w,c=c*g+p*w,h=h*g+m*w,u=u*g+x*w,g===1-a){let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,r,s,o){let a=i[r],l=i[r+1],c=i[r+2],h=i[r+3],u=s[o],f=s[o+1],p=s[o+2],m=s[o+3];return t[e]=a*m+h*u+l*p-c*f,t[e+1]=l*m+h*f+c*u-a*p,t[e+2]=c*m+h*p+a*f-l*u,t[e+3]=h*m-a*u-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,r=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(r/2),u=a(s/2),f=l(i/2),p=l(r/2),m=l(s/2);switch(o){case"XYZ":this._x=f*h*u+c*p*m,this._y=c*p*u-f*h*m,this._z=c*h*m+f*p*u,this._w=c*h*u-f*p*m;break;case"YXZ":this._x=f*h*u+c*p*m,this._y=c*p*u-f*h*m,this._z=c*h*m-f*p*u,this._w=c*h*u+f*p*m;break;case"ZXY":this._x=f*h*u-c*p*m,this._y=c*p*u+f*h*m,this._z=c*h*m+f*p*u,this._w=c*h*u-f*p*m;break;case"ZYX":this._x=f*h*u-c*p*m,this._y=c*p*u+f*h*m,this._z=c*h*m-f*p*u,this._w=c*h*u+f*p*m;break;case"YZX":this._x=f*h*u+c*p*m,this._y=c*p*u+f*h*m,this._z=c*h*m-f*p*u,this._w=c*h*u-f*p*m;break;case"XZY":this._x=f*h*u-c*p*m,this._y=c*p*u-f*h*m,this._z=c*h*m+f*p*u,this._w=c*h*u+f*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],r=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+a+u;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(s-c)*p,this._z=(o-r)*p}else if(i>a&&i>u){let p=2*Math.sqrt(1+i-a-u);this._w=(h-l)/p,this._x=.25*p,this._y=(r+o)/p,this._z=(s+c)/p}else if(a>u){let p=2*Math.sqrt(1+a-i-u);this._w=(s-c)/p,this._x=(r+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-i-a);this._w=(o-r)/p,this._x=(s+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,r=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+r*c-s*l,this._y=r*h+o*l+s*a-i*c,this._z=s*h+o*c+i*l-r*a,this._w=o*h-i*a-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,r=this._y,s=this._z,o=this._w,a=o*t._w+i*t._x+r*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=r,this._z=s,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*i+e*this._x,this._y=p*r+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=i*u+this._x*f,this._y=r*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Yh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Yh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,r=this.z,s=t.elements,o=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,r=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*r-a*i),h=2*(a*e-s*r),u=2*(s*i-o*e);return this.x=e+l*c+o*u-a*h,this.y=i+l*h+a*c-s*u,this.z=r+l*u+s*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,r=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=r*l-s*a,this.y=s*o-i*l,this.z=i*a-r*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ql.copy(this).projectOnVector(t),this.sub(ql)}reflect(t){return this.sub(ql.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(jt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ql=new B,Yh=new ci,Xt=class n{constructor(t,e,i,r,s,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,o,a,l,c)}set(t,e,i,r,s,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=r,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,r=e.elements,s=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],p=i[5],m=i[8],x=r[0],g=r[3],d=r[6],S=r[1],y=r[4],w=r[7],b=r[2],T=r[5],E=r[8];return s[0]=o*x+a*S+l*b,s[3]=o*g+a*y+l*T,s[6]=o*d+a*w+l*E,s[1]=c*x+h*S+u*b,s[4]=c*g+h*y+u*T,s[7]=c*d+h*w+u*E,s[2]=f*x+p*S+m*b,s[5]=f*g+p*y+m*T,s[8]=f*d+p*w+m*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*s*h+i*a*l+r*s*c-r*o*l}invert(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*s,p=c*s-o*l,m=e*u+i*f+r*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(r*c-h*i)*x,t[2]=(a*i-r*o)*x,t[3]=f*x,t[4]=(h*e-r*l)*x,t[5]=(r*s-a*e)*x,t[6]=p*x,t[7]=(i*l-c*e)*x,t[8]=(o*e-i*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-r*c,r*l,-r*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Yl.makeScale(t,e)),this}rotate(t){return this.premultiply(Yl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Yl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Yl=new Xt;function Fc(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Ps(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function ef(){let n=Ps("canvas");return n.style.display="block",n}var Zh={};function Kr(n){n in Zh||(Zh[n]=!0,console.warn(n))}function nf(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}var Jh=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$h=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gp(){let n={enabled:!0,workingColorSpace:sr,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===le&&(r.r=ai(r.r),r.g=ai(r.g),r.b=ai(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===le&&(r.r=Zr(r.r),r.g=Zr(r.g),r.b=Zr(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===mi?Rs:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return Kr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return Kr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(r,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[sr]:{primaries:t,whitePoint:i,transfer:Rs,toXYZ:Jh,fromXYZ:$h,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:t,whitePoint:i,transfer:le,toXYZ:Jh,fromXYZ:$h,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),n}var ne=gp();function ai(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Zr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Lr,ea=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Lr===void 0&&(Lr=Ps("canvas")),Lr.width=t.width,Lr.height=t.height;let r=Lr.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),i=Lr}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ps("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=ai(s[o]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ai(e[i]/255)*255):e[i]=ai(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},xp=0,jr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:xp++}),this.uuid=Ri(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Zl(r[o].image)):s.push(Zl(r[o]))}else s=Zl(r);i.url=s}return e||(t.images[this.uuid]=i),i}};function Zl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ea.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var vp=0,Jl=new B,nn=class n extends li{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Ci,r=Ci,s=Ie,o=Oe,a=Ee,l=Nn,c=n.DEFAULT_ANISOTROPY,h=mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vp++}),this.uuid=Ri(),this.name="",this.source=new jr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Vt(0,0),this.repeat=new Vt(1,1),this.center=new Vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Jl).x}get height(){return this.source.getSize(Jl).y}get depth(){return this.source.getSize(Jl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ec)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pi:t.x=t.x-Math.floor(t.x);break;case Ci:t.x=t.x<0?0:1;break;case Ko:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pi:t.y=t.y-Math.floor(t.y);break;case Ci:t.y=t.y<0?0:1;break;case Ko:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=Ec;nn.DEFAULT_ANISOTROPY=1;var fe=class n{constructor(t=0,e=0,i=0,r=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,r=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*e+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*e+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*e+o[7]*i+o[11]*r+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],p=l[5],m=l[9],x=l[2],g=l[6],d=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,w=(p+1)/2,b=(d+1)/2,T=(h+f)/4,E=(u+x)/4,M=(m+g)/4;return y>w&&y>b?y<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(y),r=T/i,s=E/i):w>b?w<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(w),i=T/r,s=M/r):b<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(b),i=E/s,r=M/s),this.set(i,r,s,e),this}let S=Math.sqrt((g-m)*(g-m)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(S)<.001&&(S=1),this.x=(g-m)/S,this.y=(u-x)/S,this.z=(f-h)/S,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this.w=jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this.w=jt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},na=class extends li{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ie,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new fe(0,0,t,e),this.scissorTest=!1,this.viewport=new fe(0,0,t,e);let r={width:t,height:e,depth:i.depth},s=new nn(r);this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:Ie,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let r=Object.assign({},t.textures[e].image);this.textures[e].source=new jr(r)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Je=class extends na{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Ls=class extends nn{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=on,this.minFilter=on,this.wrapR=Ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ia=class extends nn{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=on,this.minFilter=on,this.wrapR=Ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Li=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Cn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Cn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Cn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Cn):Cn.fromBufferAttribute(s,o),Cn.applyMatrix4(t.matrixWorld),this.expandByPoint(Cn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ao.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ao.copy(i.boundingBox)),Ao.applyMatrix4(t.matrixWorld),this.union(Ao)}let r=t.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Cn),Cn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ms),Eo.subVectors(this.max,Ms),Dr.subVectors(t.a,Ms),Ur.subVectors(t.b,Ms),Fr.subVectors(t.c,Ms),bi.subVectors(Ur,Dr),Si.subVectors(Fr,Ur),ji.subVectors(Dr,Fr);let e=[0,-bi.z,bi.y,0,-Si.z,Si.y,0,-ji.z,ji.y,bi.z,0,-bi.x,Si.z,0,-Si.x,ji.z,0,-ji.x,-bi.y,bi.x,0,-Si.y,Si.x,0,-ji.y,ji.x,0];return!$l(e,Dr,Ur,Fr,Eo)||(e=[1,0,0,0,1,0,0,0,1],!$l(e,Dr,Ur,Fr,Eo))?!1:(Co.crossVectors(bi,Si),e=[Co.x,Co.y,Co.z],$l(e,Dr,Ur,Fr,Eo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Cn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Cn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ei),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ei=[new B,new B,new B,new B,new B,new B,new B,new B],Cn=new B,Ao=new Li,Dr=new B,Ur=new B,Fr=new B,bi=new B,Si=new B,ji=new B,Ms=new B,Eo=new B,Co=new B,Qi=new B;function $l(n,t,e,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){Qi.fromArray(n,s);let a=r.x*Math.abs(Qi.x)+r.y*Math.abs(Qi.y)+r.z*Math.abs(Qi.z),l=t.dot(Qi),c=e.dot(Qi),h=i.dot(Qi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var _p=new Li,bs=new B,Kl=new B,hi=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):_p.setFromPoints(t).getCenter(i);let r=0;for(let s=0,o=t.length;s<o;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;bs.subVectors(t,this.center);let e=bs.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(bs,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Kl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(bs.copy(t.center).add(Kl)),this.expandByPoint(bs.copy(t.center).sub(Kl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ni=new B,jl=new B,Ro=new B,wi=new B,Ql=new B,Io=new B,tc=new B,Ds=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ni)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ni.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ni.copy(this.origin).addScaledVector(this.direction,e),ni.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){jl.copy(t).add(e).multiplyScalar(.5),Ro.copy(e).sub(t).normalize(),wi.copy(this.origin).sub(jl);let s=t.distanceTo(e)*.5,o=-this.direction.dot(Ro),a=wi.dot(this.direction),l=-wi.dot(Ro),c=wi.lengthSq(),h=Math.abs(1-o*o),u,f,p,m;if(h>0)if(u=o*l-a,f=o*a-l,m=s*h,u>=0)if(f>=-m)if(f<=m){let x=1/h;u*=x,f*=x,p=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=s,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;else f=-s,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-o*s+a)),f=u>0?-s:Math.min(Math.max(-s,-l),s),p=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-s,-l),s),p=f*(f+2*l)+c):(u=Math.max(0,-(o*s+a)),f=u>0?s:Math.min(Math.max(-s,-l),s),p=-u*u+f*(f+2*l)+c);else f=o>0?-s:s,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(jl).addScaledVector(Ro,f),p}intersectSphere(t,e){ni.subVectors(t.center,this.origin);let i=ni.dot(this.direction),r=ni.dot(ni)-i*i,s=t.radius*t.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,r=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,r=(t.min.x-f.x)*c),h>=0?(s=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||a>r)||((a>i||i!==i)&&(i=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,ni)!==null}intersectTriangle(t,e,i,r,s){Ql.subVectors(e,t),Io.subVectors(i,t),tc.crossVectors(Ql,Io);let o=this.direction.dot(tc),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;wi.subVectors(this.origin,t);let l=a*this.direction.dot(Io.crossVectors(wi,Io));if(l<0)return null;let c=a*this.direction.dot(Ql.cross(wi));if(c<0||l+c>o)return null;let h=-a*wi.dot(tc);return h<0?null:this.at(h/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},oe=class n{constructor(t,e,i,r,s,o,a,l,c,h,u,f,p,m,x,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,o,a,l,c,h,u,f,p,m,x,g)}set(t,e,i,r,s,o,a,l,c,h,u,f,p,m,x,g){let d=this.elements;return d[0]=t,d[4]=e,d[8]=i,d[12]=r,d[1]=s,d[5]=o,d[9]=a,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=m,d[11]=x,d[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,r=1/Nr.setFromMatrixColumn(t,0).length(),s=1/Nr.setFromMatrixColumn(t,1).length(),o=1/Nr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,r=t.y,s=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=o*h,p=o*u,m=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+m*c,e[5]=f-x*c,e[9]=-a*l,e[2]=x-f*c,e[6]=m+p*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,p=l*u,m=c*h,x=c*u;e[0]=f+x*a,e[4]=m*a-p,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=p*a-m,e[6]=x+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,p=l*u,m=c*h,x=c*u;e[0]=f-x*a,e[4]=-o*u,e[8]=m+p*a,e[1]=p+m*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,p=o*u,m=a*h,x=a*u;e[0]=l*h,e[4]=m*c-p,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=p*c-m,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,p=o*c,m=a*l,x=a*c;e[0]=l*h,e[4]=x-f*u,e[8]=m*u+p,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=p*u+m,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*l,p=o*c,m=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=o*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yp,t,Mp)}lookAt(t,e,i){let r=this.elements;return fn.subVectors(t,e),fn.lengthSq()===0&&(fn.z=1),fn.normalize(),Ti.crossVectors(i,fn),Ti.lengthSq()===0&&(Math.abs(i.z)===1?fn.x+=1e-4:fn.z+=1e-4,fn.normalize(),Ti.crossVectors(i,fn)),Ti.normalize(),Po.crossVectors(fn,Ti),r[0]=Ti.x,r[4]=Po.x,r[8]=fn.x,r[1]=Ti.y,r[5]=Po.y,r[9]=fn.y,r[2]=Ti.z,r[6]=Po.z,r[10]=fn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,r=e.elements,s=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],p=i[13],m=i[2],x=i[6],g=i[10],d=i[14],S=i[3],y=i[7],w=i[11],b=i[15],T=r[0],E=r[4],M=r[8],v=r[12],_=r[1],C=r[5],I=r[9],D=r[13],U=r[2],z=r[6],F=r[10],W=r[14],G=r[3],j=r[7],rt=r[11],ct=r[15];return s[0]=o*T+a*_+l*U+c*G,s[4]=o*E+a*C+l*z+c*j,s[8]=o*M+a*I+l*F+c*rt,s[12]=o*v+a*D+l*W+c*ct,s[1]=h*T+u*_+f*U+p*G,s[5]=h*E+u*C+f*z+p*j,s[9]=h*M+u*I+f*F+p*rt,s[13]=h*v+u*D+f*W+p*ct,s[2]=m*T+x*_+g*U+d*G,s[6]=m*E+x*C+g*z+d*j,s[10]=m*M+x*I+g*F+d*rt,s[14]=m*v+x*D+g*W+d*ct,s[3]=S*T+y*_+w*U+b*G,s[7]=S*E+y*C+w*z+b*j,s[11]=S*M+y*I+w*F+b*rt,s[15]=S*v+y*D+w*W+b*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],p=t[14],m=t[3],x=t[7],g=t[11],d=t[15];return m*(+s*l*u-r*c*u-s*a*f+i*c*f+r*a*p-i*l*p)+x*(+e*l*p-e*c*f+s*o*f-r*o*p+r*c*h-s*l*h)+g*(+e*c*u-e*a*p-s*o*u+i*o*p+s*a*h-i*c*h)+d*(-r*a*h-e*l*u+e*a*f+r*o*u-i*o*f+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],p=t[11],m=t[12],x=t[13],g=t[14],d=t[15],S=u*g*c-x*f*c+x*l*p-a*g*p-u*l*d+a*f*d,y=m*f*c-h*g*c-m*l*p+o*g*p+h*l*d-o*f*d,w=h*x*c-m*u*c+m*a*p-o*x*p-h*a*d+o*u*d,b=m*u*l-h*x*l-m*a*f+o*x*f+h*a*g-o*u*g,T=e*S+i*y+r*w+s*b;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/T;return t[0]=S*E,t[1]=(x*f*s-u*g*s-x*r*p+i*g*p+u*r*d-i*f*d)*E,t[2]=(a*g*s-x*l*s+x*r*c-i*g*c-a*r*d+i*l*d)*E,t[3]=(u*l*s-a*f*s-u*r*c+i*f*c+a*r*p-i*l*p)*E,t[4]=y*E,t[5]=(h*g*s-m*f*s+m*r*p-e*g*p-h*r*d+e*f*d)*E,t[6]=(m*l*s-o*g*s-m*r*c+e*g*c+o*r*d-e*l*d)*E,t[7]=(o*f*s-h*l*s+h*r*c-e*f*c-o*r*p+e*l*p)*E,t[8]=w*E,t[9]=(m*u*s-h*x*s-m*i*p+e*x*p+h*i*d-e*u*d)*E,t[10]=(o*x*s-m*a*s+m*i*c-e*x*c-o*i*d+e*a*d)*E,t[11]=(h*a*s-o*u*s-h*i*c+e*u*c+o*i*p-e*a*p)*E,t[12]=b*E,t[13]=(h*x*r-m*u*r+m*i*f-e*x*f-h*i*g+e*u*g)*E,t[14]=(m*a*r-o*x*r-m*i*l+e*x*l+o*i*g-e*a*g)*E,t[15]=(o*u*r-h*a*r+h*i*l-e*u*l-o*i*f+e*a*f)*E,this}scale(t){let e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),r=Math.sin(e),s=1-i,o=t.x,a=t.y,l=t.z,c=s*o,h=s*a;return this.set(c*o+i,c*a-r*l,c*l+r*a,0,c*a+r*l,h*a+i,h*l-r*o,0,c*l-r*a,h*l+r*o,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,o){return this.set(1,i,s,0,t,1,o,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){let r=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,h=o+o,u=a+a,f=s*c,p=s*h,m=s*u,x=o*h,g=o*u,d=a*u,S=l*c,y=l*h,w=l*u,b=i.x,T=i.y,E=i.z;return r[0]=(1-(x+d))*b,r[1]=(p+w)*b,r[2]=(m-y)*b,r[3]=0,r[4]=(p-w)*T,r[5]=(1-(f+d))*T,r[6]=(g+S)*T,r[7]=0,r[8]=(m+y)*E,r[9]=(g-S)*E,r[10]=(1-(f+x))*E,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){let r=this.elements,s=Nr.set(r[0],r[1],r[2]).length(),o=Nr.set(r[4],r[5],r[6]).length(),a=Nr.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],Rn.copy(this);let c=1/s,h=1/o,u=1/a;return Rn.elements[0]*=c,Rn.elements[1]*=c,Rn.elements[2]*=c,Rn.elements[4]*=h,Rn.elements[5]*=h,Rn.elements[6]*=h,Rn.elements[8]*=u,Rn.elements[9]*=u,Rn.elements[10]*=u,e.setFromRotationMatrix(Rn),i.x=s,i.y=o,i.z=a,this}makePerspective(t,e,i,r,s,o,a=Pn,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(i-r),f=(e+t)/(e-t),p=(i+r)/(i-r),m,x;if(l)m=s/(o-s),x=o*s/(o-s);else if(a===Pn)m=-(o+s)/(o-s),x=-2*o*s/(o-s);else if(a===Is)m=-o/(o-s),x=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,r,s,o,a=Pn,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-r),f=-(e+t)/(e-t),p=-(i+r)/(i-r),m,x;if(l)m=1/(o-s),x=o/(o-s);else if(a===Pn)m=-2/(o-s),x=-(o+s)/(o-s);else if(a===Is)m=-1/(o-s),x=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Nr=new B,Rn=new oe,yp=new B(0,0,0),Mp=new B(1,1,1),Ti=new B,Po=new B,fn=new B,Kh=new oe,jh=new ci,Sn=class n{constructor(t=0,e=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let r=t.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],h=r[9],u=r[2],f=r[6],p=r[10];switch(e){case"XYZ":this._y=Math.asin(jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(jt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-jt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Kh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Kh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return jh.setFromEuler(this),this.setFromQuaternion(jh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Sn.DEFAULT_ORDER="XYZ";var Us=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},bp=0,Qh=new B,Br=new ci,ii=new oe,Lo=new B,Ss=new B,Sp=new B,wp=new ci,tu=new B(1,0,0),eu=new B(0,1,0),nu=new B(0,0,1),iu={type:"added"},Tp={type:"removed"},Or={type:"childadded",child:null},ec={type:"childremoved",child:null},Be=class n extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:bp++}),this.uuid=Ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new B,e=new Sn,i=new ci,r=new B(1,1,1);function s(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new oe},normalMatrix:{value:new Xt}}),this.matrix=new oe,this.matrixWorld=new oe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Us,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Br.setFromAxisAngle(t,e),this.quaternion.multiply(Br),this}rotateOnWorldAxis(t,e){return Br.setFromAxisAngle(t,e),this.quaternion.premultiply(Br),this}rotateX(t){return this.rotateOnAxis(tu,t)}rotateY(t){return this.rotateOnAxis(eu,t)}rotateZ(t){return this.rotateOnAxis(nu,t)}translateOnAxis(t,e){return Qh.copy(t).applyQuaternion(this.quaternion),this.position.add(Qh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(tu,t)}translateY(t){return this.translateOnAxis(eu,t)}translateZ(t){return this.translateOnAxis(nu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ii.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Lo.copy(t):Lo.set(t,e,i);let r=this.parent;this.updateWorldMatrix(!0,!1),Ss.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ii.lookAt(Ss,Lo,this.up):ii.lookAt(Lo,Ss,this.up),this.quaternion.setFromRotationMatrix(ii),r&&(ii.extractRotation(r.matrixWorld),Br.setFromRotationMatrix(ii),this.quaternion.premultiply(Br.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(iu),Or.child=t,this.dispatchEvent(Or),Or.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tp),ec.child=t,this.dispatchEvent(ec),ec.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ii.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ii.multiply(t.parent.matrixWorld)),t.applyMatrix4(ii),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(iu),Or.child=t,this.dispatchEvent(Or),Or.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,t,Sp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,wp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));r.material=a}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),p=o(t.animations),m=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=r,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let r=t.children[i];this.add(r.clone())}return this}};Be.DEFAULT_UP=new B(0,1,0);Be.DEFAULT_MATRIX_AUTO_UPDATE=!0;Be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var In=new B,ri=new B,nc=new B,si=new B,zr=new B,kr=new B,ru=new B,ic=new B,rc=new B,sc=new B,oc=new fe,ac=new fe,lc=new fe,oi=class n{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),In.subVectors(t,e),r.cross(In);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){In.subVectors(r,e),ri.subVectors(i,e),nc.subVectors(t,e);let o=In.dot(In),a=In.dot(ri),l=In.dot(nc),c=ri.dot(ri),h=ri.dot(nc),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;let f=1/u,p=(c*l-a*h)*f,m=(o*h-a*l)*f;return s.set(1-p-m,m,p)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getInterpolation(t,e,i,r,s,o,a,l){return this.getBarycoord(t,e,i,r,si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,si.x),l.addScaledVector(o,si.y),l.addScaledVector(a,si.z),l)}static getInterpolatedAttribute(t,e,i,r,s,o){return oc.setScalar(0),ac.setScalar(0),lc.setScalar(0),oc.fromBufferAttribute(t,e),ac.fromBufferAttribute(t,i),lc.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(oc,s.x),o.addScaledVector(ac,s.y),o.addScaledVector(lc,s.z),o}static isFrontFacing(t,e,i,r){return In.subVectors(i,e),ri.subVectors(t,e),In.cross(ri).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return In.subVectors(this.c,this.b),ri.subVectors(this.a,this.b),In.cross(ri).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return n.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,r=this.b,s=this.c,o,a;zr.subVectors(r,i),kr.subVectors(s,i),ic.subVectors(t,i);let l=zr.dot(ic),c=kr.dot(ic);if(l<=0&&c<=0)return e.copy(i);rc.subVectors(t,r);let h=zr.dot(rc),u=kr.dot(rc);if(h>=0&&u<=h)return e.copy(r);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(zr,o);sc.subVectors(t,s);let p=zr.dot(sc),m=kr.dot(sc);if(m>=0&&p<=m)return e.copy(s);let x=p*c-l*m;if(x<=0&&c>=0&&m<=0)return a=c/(c-m),e.copy(i).addScaledVector(kr,a);let g=h*m-p*u;if(g<=0&&u-h>=0&&p-m>=0)return ru.subVectors(s,r),a=(u-h)/(u-h+(p-m)),e.copy(r).addScaledVector(ru,a);let d=1/(g+x+f);return o=x*d,a=f*d,e.copy(i).addScaledVector(zr,o).addScaledVector(kr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},rf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ai={h:0,s:0,l:0},Do={h:0,s:0,l:0};function cc(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Ut=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=en){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.colorSpaceToWorking(this,e),this}setRGB(t,e,i,r=ne.workingColorSpace){return this.r=t,this.g=e,this.b=i,ne.colorSpaceToWorking(this,r),this}setHSL(t,e,i,r=ne.workingColorSpace){if(t=mp(t,1),e=jt(e,0,1),i=jt(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,o=2*i-s;this.r=cc(o,s,t+1/3),this.g=cc(o,s,t),this.b=cc(o,s,t-1/3)}return ne.colorSpaceToWorking(this,r),this}setStyle(t,e=en){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=en){let i=rf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ai(t.r),this.g=ai(t.g),this.b=ai(t.b),this}copyLinearToSRGB(t){return this.r=Zr(t.r),this.g=Zr(t.g),this.b=Zr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=en){return ne.workingToColorSpace(Ye.copy(this),t),Math.round(jt(Ye.r*255,0,255))*65536+Math.round(jt(Ye.g*255,0,255))*256+Math.round(jt(Ye.b*255,0,255))}getHexString(t=en){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.workingToColorSpace(Ye.copy(this),e);let i=Ye.r,r=Ye.g,s=Ye.b,o=Math.max(i,r,s),a=Math.min(i,r,s),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-i)/u+2;break;case s:l=(i-r)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.workingToColorSpace(Ye.copy(this),e),t.r=Ye.r,t.g=Ye.g,t.b=Ye.b,t}getStyle(t=en){ne.workingToColorSpace(Ye.copy(this),t);let e=Ye.r,i=Ye.g,r=Ye.b;return t!==en?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(Ai),this.setHSL(Ai.h+t,Ai.s+e,Ai.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ai),t.getHSL(Do);let i=Xl(Ai.h,Do.h,e),r=Xl(Ai.s,Do.s,e),s=Xl(Ai.l,Do.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ye=new Ut;Ut.NAMES=rf;var Ap=0,Ln=class extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ap++}),this.uuid=Ri(),this.name="",this.type="Material",this.blending=ir,this.side=pn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$o,this.blendDst=Jr,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ut(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nr,this.stencilZFail=nr,this.stencilZPass=nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ir&&(i.blending=this.blending),this.side!==pn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==$o&&(i.blendSrc=this.blendSrc),this.blendDst!==Jr&&(i.blendDst=this.blendDst),this.blendEquation!==Ii&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==rr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==vc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==nr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==nr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==nr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(e){let s=r(t.textures),o=r(t.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},mn=class extends Ln{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Ta,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ae=new B,Uo=new Vt,Ep=0,ae=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ep++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Qo,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Uo.fromBufferAttribute(this,e),Uo.applyMatrix3(t),this.setXY(e,Uo.x,Uo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Gn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=he(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Gn(e,this.array)),e}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Gn(e,this.array)),e}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Gn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Gn(e,this.array)),e}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array),r=he(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array),r=he(r,this.array),s=he(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Qo&&(t.usage=this.usage),t}},Fs=class extends ae{constructor(t,e,i){super(new Int8Array(t),e,i)}},Hn=class extends ae{constructor(t,e,i){super(new Uint8Array(t),e,i)}};var Ns=class extends ae{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Bs=class extends ae{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Lt=class extends ae{constructor(t,e,i){super(new Float32Array(t),e,i)}},Cp=0,bn=new oe,hc=new Be,Vr=new B,dn=new Li,ws=new Li,Ne=new B,Ht=class n extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=Ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Fc(t)?Bs:Ns)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Xt().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return bn.makeRotationFromQuaternion(t),this.applyMatrix4(bn),this}rotateX(t){return bn.makeRotationX(t),this.applyMatrix4(bn),this}rotateY(t){return bn.makeRotationY(t),this.applyMatrix4(bn),this}rotateZ(t){return bn.makeRotationZ(t),this.applyMatrix4(bn),this}translate(t,e,i){return bn.makeTranslation(t,e,i),this.applyMatrix4(bn),this}scale(t,e,i){return bn.makeScale(t,e,i),this.applyMatrix4(bn),this}lookAt(t){return hc.lookAt(t),hc.updateMatrix(),this.applyMatrix4(hc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Vr).negate(),this.translate(Vr.x,Vr.y,Vr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let r=0,s=t.length;r<s;r++){let o=t[r];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Lt(i,3))}else{let i=Math.min(t.length,e.count);for(let r=0;r<i;r++){let s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Li);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){let s=e[i];dn.setFromBufferAttribute(s),this.morphTargetsRelative?(Ne.addVectors(this.boundingBox.min,dn.min),this.boundingBox.expandByPoint(Ne),Ne.addVectors(this.boundingBox.max,dn.max),this.boundingBox.expandByPoint(Ne)):(this.boundingBox.expandByPoint(dn.min),this.boundingBox.expandByPoint(dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(dn.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){let a=e[s];ws.setFromBufferAttribute(a),this.morphTargetsRelative?(Ne.addVectors(dn.min,ws.min),dn.expandByPoint(Ne),Ne.addVectors(dn.max,ws.max),dn.expandByPoint(Ne)):(dn.expandByPoint(ws.min),dn.expandByPoint(ws.max))}dn.getCenter(i);let r=0;for(let s=0,o=t.count;s<o;s++)Ne.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Ne));if(e)for(let s=0,o=e.length;s<o;s++){let a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ne.fromBufferAttribute(a,c),l&&(Vr.fromBufferAttribute(t,c),Ne.add(Vr)),r=Math.max(r,i.distanceToSquared(Ne))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ae(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let M=0;M<i.count;M++)a[M]=new B,l[M]=new B;let c=new B,h=new B,u=new B,f=new Vt,p=new Vt,m=new Vt,x=new B,g=new B;function d(M,v,_){c.fromBufferAttribute(i,M),h.fromBufferAttribute(i,v),u.fromBufferAttribute(i,_),f.fromBufferAttribute(s,M),p.fromBufferAttribute(s,v),m.fromBufferAttribute(s,_),h.sub(c),u.sub(c),p.sub(f),m.sub(f);let C=1/(p.x*m.y-m.x*p.y);isFinite(C)&&(x.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(C),g.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(C),a[M].add(x),a[v].add(x),a[_].add(x),l[M].add(g),l[v].add(g),l[_].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let M=0,v=S.length;M<v;++M){let _=S[M],C=_.start,I=_.count;for(let D=C,U=C+I;D<U;D+=3)d(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let y=new B,w=new B,b=new B,T=new B;function E(M){b.fromBufferAttribute(r,M),T.copy(b);let v=a[M];y.copy(v),y.sub(b.multiplyScalar(b.dot(v))).normalize(),w.crossVectors(T,v);let C=w.dot(l[M])<0?-1:1;o.setXYZW(M,y.x,y.y,y.z,C)}for(let M=0,v=S.length;M<v;++M){let _=S[M],C=_.start,I=_.count;for(let D=C,U=C+I;D<U;D+=3)E(t.getX(D+0)),E(t.getX(D+1)),E(t.getX(D+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new ae(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let r=new B,s=new B,o=new B,a=new B,l=new B,c=new B,h=new B,u=new B;if(t)for(let f=0,p=t.count;f<p;f+=3){let m=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);r.fromBufferAttribute(e,m),s.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),a.fromBufferAttribute(i,m),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),a.add(h),l.add(h),c.add(h),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)r.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ne.fromBufferAttribute(t,e),Ne.normalize(),t.setXYZ(e,Ne.x,Ne.y,Ne.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),p=0,m=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?p=l[x]*a.data.stride+a.offset:p=l[x]*h;for(let d=0;d<h;d++)f[m++]=c[p++]}return new ae(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=t(l,i);e.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],p=t(f,i);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(r[l]=h,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let r=t.attributes;for(let c in r){let h=r[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},su=new oe,tr=new Ds,Fo=new hi,ou=new B,No=new B,Bo=new B,Oo=new B,uc=new B,zo=new B,au=new B,ko=new B,zt=class extends Be{constructor(t=new Ht,e=new mn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(r,t);let a=this.morphTargetInfluences;if(s&&a){zo.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=a[l],u=s[l];h!==0&&(uc.fromBufferAttribute(u,t),o?zo.addScaledVector(uc,h):zo.addScaledVector(uc.sub(e),h))}e.add(zo)}return e}raycast(t,e){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Fo.copy(i.boundingSphere),Fo.applyMatrix4(s),tr.copy(t.ray).recast(t.near),!(Fo.containsPoint(tr.origin)===!1&&(tr.intersectSphere(Fo,ou)===null||tr.origin.distanceToSquared(ou)>(t.far-t.near)**2))&&(su.copy(s).invert(),tr.copy(t.ray).applyMatrix4(su),!(i.boundingBox!==null&&tr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,tr)))}_computeIntersections(t,e,i){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,p=s.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],d=o[g.materialIndex],S=Math.max(g.start,p.start),y=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let w=S,b=y;w<b;w+=3){let T=a.getX(w),E=a.getX(w+1),M=a.getX(w+2);r=Vo(this,d,t,i,c,h,u,T,E,M),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let m=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let g=m,d=x;g<d;g+=3){let S=a.getX(g),y=a.getX(g+1),w=a.getX(g+2);r=Vo(this,o,t,i,c,h,u,S,y,w),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],d=o[g.materialIndex],S=Math.max(g.start,p.start),y=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let w=S,b=y;w<b;w+=3){let T=w,E=w+1,M=w+2;r=Vo(this,d,t,i,c,h,u,T,E,M),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let m=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=m,d=x;g<d;g+=3){let S=g,y=g+1,w=g+2;r=Vo(this,o,t,i,c,h,u,S,y,w),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}}};function Rp(n,t,e,i,r,s,o,a){let l;if(t.side===Ge?l=i.intersectTriangle(o,s,r,!0,a):l=i.intersectTriangle(r,s,o,t.side===pn,a),l===null)return null;ko.copy(a),ko.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(ko);return c<e.near||c>e.far?null:{distance:c,point:ko.clone(),object:n}}function Vo(n,t,e,i,r,s,o,a,l,c){n.getVertexPosition(a,No),n.getVertexPosition(l,Bo),n.getVertexPosition(c,Oo);let h=Rp(n,t,e,i,No,Bo,Oo,au);if(h){let u=new B;oi.getBarycoord(au,No,Bo,Oo,u),r&&(h.uv=oi.getInterpolatedAttribute(r,a,l,c,u,new Vt)),s&&(h.uv1=oi.getInterpolatedAttribute(s,a,l,c,u,new Vt)),o&&(h.normal=oi.getInterpolatedAttribute(o,a,l,c,u,new B),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new B,materialIndex:0};oi.getNormal(No,Bo,Oo,f.normal),h.face=f,h.barycoord=u}return h}var Wn=class n extends Ht{constructor(t=1,e=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,p=0;m("z","y","x",-1,-1,i,e,t,o,s,0),m("z","y","x",1,-1,i,e,-t,o,s,1),m("x","z","y",1,1,t,i,e,r,o,2),m("x","z","y",1,-1,t,i,-e,r,o,3),m("x","y","z",1,-1,t,e,i,r,s,4),m("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new Lt(c,3)),this.setAttribute("normal",new Lt(h,3)),this.setAttribute("uv",new Lt(u,2));function m(x,g,d,S,y,w,b,T,E,M,v){let _=w/E,C=b/M,I=w/2,D=b/2,U=T/2,z=E+1,F=M+1,W=0,G=0,j=new B;for(let rt=0;rt<F;rt++){let ct=rt*C-D;for(let Rt=0;Rt<z;Rt++){let Pt=Rt*_-I;j[x]=Pt*S,j[g]=ct*y,j[d]=U,c.push(j.x,j.y,j.z),j[x]=0,j[g]=0,j[d]=T>0?1:-1,h.push(j.x,j.y,j.z),u.push(Rt/E),u.push(1-rt/M),W+=1}}for(let rt=0;rt<M;rt++)for(let ct=0;ct<E;ct++){let Rt=f+ct+z*rt,Pt=f+ct+z*(rt+1),Qt=f+(ct+1)+z*(rt+1),Gt=f+(ct+1)+z*rt;l.push(Rt,Pt,Gt),l.push(Pt,Qt,Gt),G+=6}a.addGroup(p,G,v),p+=G,f+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function mr(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function $e(n){let t={};for(let e=0;e<n.length;e++){let i=mr(n[e]);for(let r in i)t[r]=i[r]}return t}function Ip(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Nc(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var sf={clone:mr,merge:$e},Pp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zt=class extends Ln{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pp,this.fragmentShader=Lp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=mr(t.uniforms),this.uniformsGroups=Ip(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?e.uniforms[r]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[r]={type:"m4",value:o.toArray()}:e.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},or=class extends Be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new oe,this.projectionMatrix=new oe,this.projectionMatrixInverse=new oe,this.coordinateSystem=Pn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ei=new B,lu=new Vt,cu=new Vt,Ze=class extends or{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ta*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ta*2*Math.atan(Math.tan(Wl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z),Ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ei.x,Ei.y).multiplyScalar(-t/Ei.z)}getViewSize(t,e){return this.getViewBounds(t,lu,cu),e.subVectors(cu,lu)}setViewOffset(t,e,i,r,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wl*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,e-=o.offsetY*i/c,r*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Gr=-90,Hr=1,Qr=class extends Be{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ze(Gr,Hr,t,e);r.layers=this.layers,this.add(r);let s=new Ze(Gr,Hr,t,e);s.layers=this.layers,this.add(s);let o=new Ze(Gr,Hr,t,e);o.layers=this.layers,this.add(o);let a=new Ze(Gr,Hr,t,e);a.layers=this.layers,this.add(a);let l=new Ze(Gr,Hr,t,e);l.layers=this.layers,this.add(l);let c=new Ze(Gr,Hr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,r,s,o,a,l]=e;for(let c of e)this.remove(c);if(t===Pn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Is)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,o),t.setRenderTarget(i,2,r),t.render(e,a),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(u,f,p),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Os=class extends nn{constructor(t=[],e=dr,i,r,s,o,a,l,c,h){super(t,e,i,r,s,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ts=class extends Je{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new Os(r),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Wn(5,5,5),s=new Zt({name:"CubemapFromEquirect",uniforms:mr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ge,blending:Fn});s.uniforms.tEquirect.value=e;let o=new zt(r,s),a=e.minFilter;return e.minFilter===Oe&&(e.minFilter=Ie),new Qr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,r=!0){let s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,r);t.setRenderTarget(s)}},Ve=class extends Be{constructor(){super(),this.isGroup=!0,this.type="Group"}},Dp={type:"move"},es=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ve,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ve,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ve,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),d=this._getHandJoint(c,x);g!==null&&(d.matrix.fromArray(g.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=g.radius),d.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,m=.005;c.inputState.pinching&&f>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Dp)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Ve;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},zs=class n{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ut(t),this.density=e}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var ks=class extends Be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sn,this.environmentIntensity=1,this.environmentRotation=new Sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Vs=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Qo,this.updateRanges=[],this.version=0,this.uuid=Ri()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let r=0,s=this.stride;r<s;r++)this.array[t+r]=e.array[i+r];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ri()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ri()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},tn=new B,ns=class n{constructor(t,e,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.applyMatrix4(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.applyNormalMatrix(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)tn.fromBufferAttribute(this,e),tn.transformDirection(t),this.setXYZ(e,tn.x,tn.y,tn.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=Gn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=he(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Gn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Gn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Gn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Gn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array),r=he(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array),r=he(r,this.array),s=he(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return new ae(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Di=class extends Ln{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Wr,Ts=new B,Xr=new B,qr=new B,Yr=new Vt,As=new Vt,of=new oe,Go=new B,Es=new B,Ho=new B,hu=new Vt,fc=new Vt,uu=new Vt,ar=class extends Be{constructor(t=new Di){if(super(),this.isSprite=!0,this.type="Sprite",Wr===void 0){Wr=new Ht;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Vs(e,5);Wr.setIndex([0,1,2,0,2,3]),Wr.setAttribute("position",new ns(i,3,0,!1)),Wr.setAttribute("uv",new ns(i,2,3,!1))}this.geometry=Wr,this.material=t,this.center=new Vt(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Xr.setFromMatrixScale(this.matrixWorld),of.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),qr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Xr.multiplyScalar(-qr.z);let i=this.material.rotation,r,s;i!==0&&(s=Math.cos(i),r=Math.sin(i));let o=this.center;Wo(Go.set(-.5,-.5,0),qr,o,Xr,r,s),Wo(Es.set(.5,-.5,0),qr,o,Xr,r,s),Wo(Ho.set(.5,.5,0),qr,o,Xr,r,s),hu.set(0,0),fc.set(1,0),uu.set(1,1);let a=t.ray.intersectTriangle(Go,Es,Ho,!1,Ts);if(a===null&&(Wo(Es.set(-.5,.5,0),qr,o,Xr,r,s),fc.set(0,1),a=t.ray.intersectTriangle(Go,Ho,Es,!1,Ts),a===null))return;let l=t.ray.origin.distanceTo(Ts);l<t.near||l>t.far||e.push({distance:l,point:Ts.clone(),uv:oi.getInterpolation(Ts,Go,Es,Ho,hu,fc,uu,new Vt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Wo(n,t,e,i,r,s){Yr.subVectors(n,e).addScalar(.5).multiply(i),r!==void 0?(As.x=s*Yr.x-r*Yr.y,As.y=r*Yr.x+s*Yr.y):As.copy(Yr),n.copy(t),n.x+=As.x,n.y+=As.y,n.applyMatrix4(of)}var Dn=class extends nn{constructor(t=null,e=1,i=1,r,s,o,a,l,c=on,h=on,u,f){super(null,o,a,l,c,h,r,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Xn=class extends ae{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var dc=new B,Up=new B,Fp=new Xt,Vn=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let r=dc.subVectors(i,e).cross(Up.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(dc),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Fp.getNormalMatrix(t),r=this.coplanarPoint(dc).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},er=new hi,Np=new Vt(.5,.5),Xo=new B,Ui=class{constructor(t=new Vn,e=new Vn,i=new Vn,r=new Vn,s=new Vn,o=new Vn){this.planes=[t,e,i,r,s,o]}set(t,e,i,r,s,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Pn,i=!1){let r=this.planes,s=t.elements,o=s[0],a=s[1],l=s[2],c=s[3],h=s[4],u=s[5],f=s[6],p=s[7],m=s[8],x=s[9],g=s[10],d=s[11],S=s[12],y=s[13],w=s[14],b=s[15];if(r[0].setComponents(c-o,p-h,d-m,b-S).normalize(),r[1].setComponents(c+o,p+h,d+m,b+S).normalize(),r[2].setComponents(c+a,p+u,d+x,b+y).normalize(),r[3].setComponents(c-a,p-u,d-x,b-y).normalize(),i)r[4].setComponents(l,f,g,w).normalize(),r[5].setComponents(c-l,p-f,d-g,b-w).normalize();else if(r[4].setComponents(c-l,p-f,d-g,b-w).normalize(),e===Pn)r[5].setComponents(c+l,p+f,d+g,b+w).normalize();else if(e===Is)r[5].setComponents(l,f,g,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),er.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),er.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(er)}intersectsSprite(t){er.center.set(0,0,0);let e=Np.distanceTo(t.center);return er.radius=.7071067811865476+e,er.applyMatrix4(t.matrixWorld),this.intersectsSphere(er)}intersectsSphere(t){let e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let r=e[i];if(Xo.x=r.normal.x>0?t.max.x:t.min.x,Xo.y=r.normal.y>0?t.max.y:t.min.y,Xo.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(Xo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ra=class extends Ln{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},fu=new oe,_c=new Ds,qo=new hi,Yo=new B,Gs=class extends Be{constructor(t=new Ht,e=new ra){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),qo.copy(i.boundingSphere),qo.applyMatrix4(r),qo.radius+=s,t.ray.intersectsSphere(qo)===!1)return;fu.copy(r).invert(),_c.copy(t.ray).applyMatrix4(fu);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let m=f,x=p;m<x;m++){let g=c.getX(m);Yo.fromBufferAttribute(u,g),du(Yo,g,l,r,t,e,this)}}else{let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let m=f,x=p;m<x;m++)Yo.fromBufferAttribute(u,m),du(Yo,m,l,r,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function du(n,t,e,i,r,s,o){let a=_c.distanceSqToPoint(n);if(a<e){let l=new B;_c.closestPointToPoint(n,l),l.applyMatrix4(i);let c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var lr=class extends nn{constructor(t,e,i,r,s,o,a,l,c){super(t,e,i,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},cr=class extends nn{constructor(t,e,i=zi,r,s,o,a=on,l=on,c,h=$r,u=1){if(h!==$r&&h!==os)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,r,s,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new jr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Hs=class extends nn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Fi=class n extends Ht{constructor(t=1,e=1,i=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};let c=this;r=Math.floor(r),s=Math.floor(s);let h=[],u=[],f=[],p=[],m=0,x=[],g=i/2,d=0;S(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Lt(u,3)),this.setAttribute("normal",new Lt(f,3)),this.setAttribute("uv",new Lt(p,2));function S(){let w=new B,b=new B,T=0,E=(e-t)/i;for(let M=0;M<=s;M++){let v=[],_=M/s,C=_*(e-t)+t;for(let I=0;I<=r;I++){let D=I/r,U=D*l+a,z=Math.sin(U),F=Math.cos(U);b.x=C*z,b.y=-_*i+g,b.z=C*F,u.push(b.x,b.y,b.z),w.set(z,E,F).normalize(),f.push(w.x,w.y,w.z),p.push(D,1-_),v.push(m++)}x.push(v)}for(let M=0;M<r;M++)for(let v=0;v<s;v++){let _=x[v][M],C=x[v+1][M],I=x[v+1][M+1],D=x[v][M+1];(t>0||v!==0)&&(h.push(_,C,D),T+=3),(e>0||v!==s-1)&&(h.push(C,I,D),T+=3)}c.addGroup(d,T,0),d+=T}function y(w){let b=m,T=new Vt,E=new B,M=0,v=w===!0?t:e,_=w===!0?1:-1;for(let I=1;I<=r;I++)u.push(0,g*_,0),f.push(0,_,0),p.push(.5,.5),m++;let C=m;for(let I=0;I<=r;I++){let U=I/r*l+a,z=Math.cos(U),F=Math.sin(U);E.x=v*F,E.y=g*_,E.z=v*z,u.push(E.x,E.y,E.z),f.push(0,_,0),T.x=z*.5+.5,T.y=F*.5*_+.5,p.push(T.x,T.y),m++}for(let I=0;I<r;I++){let D=b+I,U=C+I;w===!0?h.push(U,U+1,D):h.push(U+1,U,D),M+=3}c.addGroup(d,M,w===!0?1:2),d+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var an=class n extends Ht{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};let s=t/2,o=e/2,a=Math.floor(i),l=Math.floor(r),c=a+1,h=l+1,u=t/a,f=e/l,p=[],m=[],x=[],g=[];for(let d=0;d<h;d++){let S=d*f-o;for(let y=0;y<c;y++){let w=y*u-s;m.push(w,-S,0),x.push(0,0,1),g.push(y/a),g.push(1-d/l)}}for(let d=0;d<l;d++)for(let S=0;S<a;S++){let y=S+c*d,w=S+c*(d+1),b=S+1+c*(d+1),T=S+1+c*d;p.push(y,w,T),p.push(w,b,T)}this.setIndex(p),this.setAttribute("position",new Lt(m,3)),this.setAttribute("normal",new Lt(x,3)),this.setAttribute("uv",new Lt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var ui=class n extends Ht{constructor(t=1,e=32,i=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new B,f=new B,p=[],m=[],x=[],g=[];for(let d=0;d<=i;d++){let S=[],y=d/i,w=0;d===0&&o===0?w=.5/e:d===i&&l===Math.PI&&(w=-.5/e);for(let b=0;b<=e;b++){let T=b/e;u.x=-t*Math.cos(r+T*s)*Math.sin(o+y*a),u.y=t*Math.cos(o+y*a),u.z=t*Math.sin(r+T*s)*Math.sin(o+y*a),m.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(T+w,1-y),S.push(c++)}h.push(S)}for(let d=0;d<i;d++)for(let S=0;S<e;S++){let y=h[d][S+1],w=h[d][S],b=h[d+1][S],T=h[d+1][S+1];(d!==0||o>0)&&p.push(y,w,T),(d!==i-1||l<Math.PI)&&p.push(w,b,T)}this.setIndex(p),this.setAttribute("position",new Lt(m,3)),this.setAttribute("normal",new Lt(x,3)),this.setAttribute("uv",new Lt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ws=class n extends Ht{constructor(t=1,e=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);let o=[],a=[],l=[],c=[],h=new B,u=new B,f=new B;for(let p=0;p<=i;p++)for(let m=0;m<=r;m++){let x=m/r*s,g=p/i*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(x),u.y=(t+e*Math.cos(g))*Math.sin(x),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(m/r),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=r;m++){let x=(r+1)*p+m-1,g=(r+1)*(p-1)+m-1,d=(r+1)*(p-1)+m,S=(r+1)*p+m;o.push(x,g,S),o.push(g,d,S)}this.setIndex(o),this.setAttribute("position",new Lt(a,3)),this.setAttribute("normal",new Lt(l,3)),this.setAttribute("uv",new Lt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var sa=class extends Ln{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ut(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=cl,this.normalScale=new Vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Xs=class extends sa{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Vt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return jt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ut(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ut(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ut(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var qs=class extends Ln{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=cl,this.normalScale=new Vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Ta,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},oa=class extends Ln{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},aa=class extends Ln{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Zo(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Bp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var hr=class{constructor(t,e,i,r){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,r=e[i],s=e[i-1];n:{t:{let o;e:{i:if(!(t<r)){for(let a=i+2;;){if(r===void 0){if(t<s)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=e[++i],t<r)break t}o=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(i=2,s=a);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(r=s,s=e[--i-1],t>=s)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(r=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,t,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=t*r;for(let o=0;o!==r;++o)e[o]=i[s+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},la=class extends hr{constructor(t,e,i,r){super(t,e,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:mc,endingEnd:mc}}intervalChanged_(t,e,i){let r=this.parameterPositions,s=t-2,o=t+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case gc:s=t,a=2*e-i;break;case xc:s=r.length-2,a=e+r[s]-r[s+1];break;default:s=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case gc:o=t,l=2*i-e;break;case xc:o=1,l=i+r[1]-r[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,p=this._weightNext,m=(i-e)/(r-e),x=m*m,g=x*m,d=-f*g+2*f*x-f*m,S=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*m+1,y=(-1-p)*g+(1.5+p)*x+.5*m,w=p*g-p*x;for(let b=0;b!==a;++b)s[b]=d*o[h+b]+S*o[c+b]+y*o[l+b]+w*o[u+b];return s}},ca=class extends hr{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(r-e),u=1-h;for(let f=0;f!==a;++f)s[f]=o[c+f]*u+o[l+f]*h;return s}},ha=class extends hr{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t){return this.copySampleValue_(t-1)}},gn=class{constructor(t,e,i,r){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Zo(e,this.TimeBufferType),this.values=Zo(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Zo(t.times,Array),values:Zo(t.values,Array)};let r=t.getInterpolation();r!==t.DefaultInterpolation&&(i.interpolation=r)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new ha(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new la(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Cs:e=this.InterpolantFactoryMethodDiscrete;break;case jo:e=this.InterpolantFactoryMethodLinear;break;case Jo:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Cs;case this.InterpolantFactoryMethodLinear:return jo;case this.InterpolantFactoryMethodSmooth:return Jo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,r=e.length;i!==r;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,r=e.length;i!==r;++i)e[i]*=t}return this}trim(t,e){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<t;)++s;for(;o!==-1&&i[o]>e;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,r=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(r!==void 0&&Bp(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===Jo,s=t.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(r)l=!0;else{let u=a*i,f=u-i,p=u+i;for(let m=0;m!==i;++m){let x=e[u+m];if(x!==e[f+m]||x!==e[p+m]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*i,f=o*i;for(let p=0;p!==i;++p)e[f+p]=e[u+p]}++o}}if(s>0){t[o]=t[s];for(let a=s*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,r=new i(this.name,t,e);return r.createInterpolant=this.createInterpolant,r}};gn.prototype.ValueTypeName="";gn.prototype.TimeBufferType=Float32Array;gn.prototype.ValueBufferType=Float32Array;gn.prototype.DefaultInterpolation=jo;var Ni=class extends gn{constructor(t,e,i){super(t,e,i)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Cs;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var ua=class extends gn{constructor(t,e,i,r){super(t,e,i,r)}};ua.prototype.ValueTypeName="color";var fa=class extends gn{constructor(t,e,i,r){super(t,e,i,r)}};fa.prototype.ValueTypeName="number";var da=class extends hr{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(r-e),c=t*a;for(let h=c+a;c!==h;c+=4)ci.slerpFlat(s,0,o,c-a,o,c,l);return s}},Ys=class extends gn{constructor(t,e,i,r){super(t,e,i,r)}InterpolantFactoryMethodLinear(t){return new da(this.times,this.values,this.getValueSize(),t)}};Ys.prototype.ValueTypeName="quaternion";Ys.prototype.InterpolantFactoryMethodSmooth=void 0;var Bi=class extends gn{constructor(t,e,i){super(t,e,i)}};Bi.prototype.ValueTypeName="string";Bi.prototype.ValueBufferType=Array;Bi.prototype.DefaultInterpolation=Cs;Bi.prototype.InterpolantFactoryMethodLinear=void 0;Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var pa=class extends gn{constructor(t,e,i,r){super(t,e,i,r)}};pa.prototype.ValueTypeName="vector";var ma=class{constructor(t,e,i){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(h){a++,s===!1&&r.onStart!==void 0&&r.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let p=c[u],m=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},af=new ma,ga=class{constructor(t){this.manager=t!==void 0?t:af,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(r,s){i.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};ga.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zs=class extends Be{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ut(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Js=class extends Zs{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Be.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ut(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},pc=new oe,pu=new B,mu=new B,yc=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Vt(512,512),this.mapType=Nn,this.map=null,this.mapPass=null,this.matrix=new oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ui,this._frameExtents=new Vt(1,1),this._viewportCount=1,this._viewports=[new fe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;pu.setFromMatrixPosition(t.matrixWorld),e.position.copy(pu),mu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(mu),e.updateMatrixWorld(),pc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pc,e.coordinateSystem,e.reversedDepth),e.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(pc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Un=class extends or{constructor(t=-1,e=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-t,o=i+t,a=r+e,l=r-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Mc=class extends yc{constructor(){super(new Un(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},$s=class extends Zs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Be.DEFAULT_UP),this.updateMatrix(),this.target=new Be,this.shadow=new Mc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var ur=class extends Ht{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var xa=class extends Ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Bc="\\[\\]\\.:\\/",Op=new RegExp("["+Bc+"]","g"),Oc="[^"+Bc+"]",zp="[^"+Bc.replace("\\.","")+"]",kp=/((?:WC+[\/:])*)/.source.replace("WC",Oc),Vp=/(WCOD+)?/.source.replace("WCOD",zp),Gp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Oc),Hp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Oc),Wp=new RegExp("^"+kp+Vp+Gp+Hp+"$"),Xp=["material","materials","bones","map"],bc=class{constructor(t,e,i){let r=i||ge.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,r)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},ge=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Op,"")}static parseTrackName(t){let e=Wp.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);Xp.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},r=i(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)t[e++]=i[r]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,r=e.propertyName,s=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[r];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ge.Composite=bc;ge.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ge.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ge.prototype.GetterByBindingType=[ge.prototype._getValue_direct,ge.prototype._getValue_array,ge.prototype._getValue_arrayElement,ge.prototype._getValue_toArray];ge.prototype.SetterByBindingTypeAndVersioning=[[ge.prototype._setValue_direct,ge.prototype._setValue_direct_setNeedsUpdate,ge.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_array,ge.prototype._setValue_array_setNeedsUpdate,ge.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_arrayElement,ge.prototype._setValue_arrayElement_setNeedsUpdate,ge.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_fromArray,ge.prototype._setValue_fromArray_setNeedsUpdate,ge.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yv=new Float32Array(1);function zc(n,t,e,i){let r=qp(i);switch(e){case Lc:return n*t;case pi:return n*t/r.components*r.byteLength;case La:return n*t/r.components*r.byteLength;case Qs:return n*t*2/r.components*r.byteLength;case Da:return n*t*2/r.components*r.byteLength;case Dc:return n*t*3/r.components*r.byteLength;case Ee:return n*t*4/r.components*r.byteLength;case Ua:return n*t*4/r.components*r.byteLength;case to:case eo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case no:case io:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Na:case Oa:return Math.max(n,16)*Math.max(t,8)/4;case Fa:case Ba:return Math.max(n,8)*Math.max(t,8)/2;case za:case ka:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Va:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ga:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ha:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Wa:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Xa:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case qa:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Ya:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Za:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Ja:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case $a:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Ka:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case ja:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Qa:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case tl:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case el:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case nl:case il:case rl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case sl:case ol:return Math.ceil(n/4)*Math.ceil(t/4)*8;case al:case ll:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function qp(n){switch(n){case Nn:case Cc:return{byteLength:1,components:1};case Oi:case Rc:case rs:return{byteLength:2,components:1};case Ia:case Pa:return{byteLength:2,components:4};case zi:case Ra:case wn:return{byteLength:4,components:1};case Ic:case Pc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Pf(){let n=null,t=!1,e=null,i=null;function r(s,o){e(s,o),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function Kp(n){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),a.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<u.length;p++){let m=u[f],x=u[p];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,u[f]=x)}u.length=f+1;for(let p=0,m=u.length;p<m;p++){let x=u[p];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,tm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,em=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,im=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,om=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,am=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,lm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,hm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,um=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,fm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ym=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Mm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,bm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Sm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Em=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Im=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Dm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Um=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Fm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Nm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Om=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,km=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Wm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,qm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ym=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$m=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Km=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,jm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,tg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,eg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ng=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ig=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,sg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,og=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,ag=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,cg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,hg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ug=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,fg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,pg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,gg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_g=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,yg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Mg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,bg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Sg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,wg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ag=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Eg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Cg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Rg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ig=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Pg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Lg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Ug=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Fg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ng=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Bg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Og=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Vg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,qg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$g=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Kg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,t0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,n0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,i0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,r0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,s0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,o0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,a0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,l0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,c0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,h0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,u0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,f0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,p0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,g0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,v0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,_0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,y0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,M0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,b0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,w0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,A0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,E0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,C0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,R0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,I0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:jp,alphahash_pars_fragment:Qp,alphamap_fragment:tm,alphamap_pars_fragment:em,alphatest_fragment:nm,alphatest_pars_fragment:im,aomap_fragment:rm,aomap_pars_fragment:sm,batching_pars_vertex:om,batching_vertex:am,begin_vertex:lm,beginnormal_vertex:cm,bsdfs:hm,iridescence_fragment:um,bumpmap_pars_fragment:fm,clipping_planes_fragment:dm,clipping_planes_pars_fragment:pm,clipping_planes_pars_vertex:mm,clipping_planes_vertex:gm,color_fragment:xm,color_pars_fragment:vm,color_pars_vertex:_m,color_vertex:ym,common:Mm,cube_uv_reflection_fragment:bm,defaultnormal_vertex:Sm,displacementmap_pars_vertex:wm,displacementmap_vertex:Tm,emissivemap_fragment:Am,emissivemap_pars_fragment:Em,colorspace_fragment:Cm,colorspace_pars_fragment:Rm,envmap_fragment:Im,envmap_common_pars_fragment:Pm,envmap_pars_fragment:Lm,envmap_pars_vertex:Dm,envmap_physical_pars_fragment:Wm,envmap_vertex:Um,fog_vertex:Fm,fog_pars_vertex:Nm,fog_fragment:Bm,fog_pars_fragment:Om,gradientmap_pars_fragment:zm,lightmap_pars_fragment:km,lights_lambert_fragment:Vm,lights_lambert_pars_fragment:Gm,lights_pars_begin:Hm,lights_toon_fragment:Xm,lights_toon_pars_fragment:qm,lights_phong_fragment:Ym,lights_phong_pars_fragment:Zm,lights_physical_fragment:Jm,lights_physical_pars_fragment:$m,lights_fragment_begin:Km,lights_fragment_maps:jm,lights_fragment_end:Qm,logdepthbuf_fragment:tg,logdepthbuf_pars_fragment:eg,logdepthbuf_pars_vertex:ng,logdepthbuf_vertex:ig,map_fragment:rg,map_pars_fragment:sg,map_particle_fragment:og,map_particle_pars_fragment:ag,metalnessmap_fragment:lg,metalnessmap_pars_fragment:cg,morphinstance_vertex:hg,morphcolor_vertex:ug,morphnormal_vertex:fg,morphtarget_pars_vertex:dg,morphtarget_vertex:pg,normal_fragment_begin:mg,normal_fragment_maps:gg,normal_pars_fragment:xg,normal_pars_vertex:vg,normal_vertex:_g,normalmap_pars_fragment:yg,clearcoat_normal_fragment_begin:Mg,clearcoat_normal_fragment_maps:bg,clearcoat_pars_fragment:Sg,iridescence_pars_fragment:wg,opaque_fragment:Tg,packing:Ag,premultiplied_alpha_fragment:Eg,project_vertex:Cg,dithering_fragment:Rg,dithering_pars_fragment:Ig,roughnessmap_fragment:Pg,roughnessmap_pars_fragment:Lg,shadowmap_pars_fragment:Dg,shadowmap_pars_vertex:Ug,shadowmap_vertex:Fg,shadowmask_pars_fragment:Ng,skinbase_vertex:Bg,skinning_pars_vertex:Og,skinning_vertex:zg,skinnormal_vertex:kg,specularmap_fragment:Vg,specularmap_pars_fragment:Gg,tonemapping_fragment:Hg,tonemapping_pars_fragment:Wg,transmission_fragment:Xg,transmission_pars_fragment:qg,uv_pars_fragment:Yg,uv_pars_vertex:Zg,uv_vertex:Jg,worldpos_vertex:$g,background_vert:Kg,background_frag:jg,backgroundCube_vert:Qg,backgroundCube_frag:t0,cube_vert:e0,cube_frag:n0,depth_vert:i0,depth_frag:r0,distanceRGBA_vert:s0,distanceRGBA_frag:o0,equirect_vert:a0,equirect_frag:l0,linedashed_vert:c0,linedashed_frag:h0,meshbasic_vert:u0,meshbasic_frag:f0,meshlambert_vert:d0,meshlambert_frag:p0,meshmatcap_vert:m0,meshmatcap_frag:g0,meshnormal_vert:x0,meshnormal_frag:v0,meshphong_vert:_0,meshphong_frag:y0,meshphysical_vert:M0,meshphysical_frag:b0,meshtoon_vert:S0,meshtoon_frag:w0,points_vert:T0,points_frag:A0,shadow_vert:E0,shadow_frag:C0,sprite_vert:R0,sprite_frag:I0},ft={common:{diffuse:{value:new Ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new Vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new Ut(16777215)},opacity:{value:1},center:{value:new Vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},Yn={basic:{uniforms:$e([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:$e([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:$e([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Ut(0)},specular:{value:new Ut(1118481)},shininess:{value:30}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:$e([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new Ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:$e([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:$e([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:$e([ft.points,ft.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:$e([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:$e([ft.common,ft.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:$e([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:$e([ft.sprite,ft.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distanceRGBA:{uniforms:$e([ft.common,ft.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distanceRGBA_vert,fragmentShader:Yt.distanceRGBA_frag},shadow:{uniforms:$e([ft.lights,ft.fog,{color:{value:new Ut(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};Yn.physical={uniforms:$e([Yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new Vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new Ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new Vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new Ut(0)},specularColor:{value:new Ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new Vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var hl={r:0,b:0,g:0},gr=new Sn,P0=new oe;function L0(n,t,e,i,r,s,o){let a=new Ut(0),l=s===!0?0:1,c,h,u=null,f=0,p=null;function m(y){let w=y.isScene===!0?y.background:null;return w&&w.isTexture&&(w=(y.backgroundBlurriness>0?e:t).get(w)),w}function x(y){let w=!1,b=m(y);b===null?d(a,l):b&&b.isColor&&(d(b,1),w=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?i.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||w)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(y,w){let b=m(w);b&&(b.isCubeTexture||b.mapping===Ks)?(h===void 0&&(h=new zt(new Wn(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:mr(Yn.backgroundCube.uniforms),vertexShader:Yn.backgroundCube.vertexShader,fragmentShader:Yn.backgroundCube.fragmentShader,side:Ge,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,E,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),gr.copy(w.backgroundRotation),gr.x*=-1,gr.y*=-1,gr.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(gr.y*=-1,gr.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(P0.makeRotationFromEuler(gr)),h.material.toneMapped=ne.getTransfer(b.colorSpace)!==le,(u!==b||f!==b.version||p!==n.toneMapping)&&(h.material.needsUpdate=!0,u=b,f=b.version,p=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new zt(new an(2,2),new Zt({name:"BackgroundMaterial",uniforms:mr(Yn.background.uniforms),vertexShader:Yn.background.vertexShader,fragmentShader:Yn.background.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=ne.getTransfer(b.colorSpace)!==le,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||f!==b.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,u=b,f=b.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function d(y,w){y.getRGB(hl,Nc(n)),i.buffers.color.setClear(hl.r,hl.g,hl.b,w,o)}function S(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,w=1){a.set(y),l=w,d(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,d(a,l)},render:x,addToRenderList:g,dispose:S}}function D0(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=f(null),s=r,o=!1;function a(_,C,I,D,U){let z=!1,F=u(D,I,C);s!==F&&(s=F,c(s.object)),z=p(_,D,I,U),z&&m(_,D,I,U),U!==null&&t.update(U,n.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,w(_,C,I,D),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return n.createVertexArray()}function c(_){return n.bindVertexArray(_)}function h(_){return n.deleteVertexArray(_)}function u(_,C,I){let D=I.wireframe===!0,U=i[_.id];U===void 0&&(U={},i[_.id]=U);let z=U[C.id];z===void 0&&(z={},U[C.id]=z);let F=z[D];return F===void 0&&(F=f(l()),z[D]=F),F}function f(_){let C=[],I=[],D=[];for(let U=0;U<e;U++)C[U]=0,I[U]=0,D[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:I,attributeDivisors:D,object:_,attributes:{},index:null}}function p(_,C,I,D){let U=s.attributes,z=C.attributes,F=0,W=I.getAttributes();for(let G in W)if(W[G].location>=0){let rt=U[G],ct=z[G];if(ct===void 0&&(G==="instanceMatrix"&&_.instanceMatrix&&(ct=_.instanceMatrix),G==="instanceColor"&&_.instanceColor&&(ct=_.instanceColor)),rt===void 0||rt.attribute!==ct||ct&&rt.data!==ct.data)return!0;F++}return s.attributesNum!==F||s.index!==D}function m(_,C,I,D){let U={},z=C.attributes,F=0,W=I.getAttributes();for(let G in W)if(W[G].location>=0){let rt=z[G];rt===void 0&&(G==="instanceMatrix"&&_.instanceMatrix&&(rt=_.instanceMatrix),G==="instanceColor"&&_.instanceColor&&(rt=_.instanceColor));let ct={};ct.attribute=rt,rt&&rt.data&&(ct.data=rt.data),U[G]=ct,F++}s.attributes=U,s.attributesNum=F,s.index=D}function x(){let _=s.newAttributes;for(let C=0,I=_.length;C<I;C++)_[C]=0}function g(_){d(_,0)}function d(_,C){let I=s.newAttributes,D=s.enabledAttributes,U=s.attributeDivisors;I[_]=1,D[_]===0&&(n.enableVertexAttribArray(_),D[_]=1),U[_]!==C&&(n.vertexAttribDivisor(_,C),U[_]=C)}function S(){let _=s.newAttributes,C=s.enabledAttributes;for(let I=0,D=C.length;I<D;I++)C[I]!==_[I]&&(n.disableVertexAttribArray(I),C[I]=0)}function y(_,C,I,D,U,z,F){F===!0?n.vertexAttribIPointer(_,C,I,U,z):n.vertexAttribPointer(_,C,I,D,U,z)}function w(_,C,I,D){x();let U=D.attributes,z=I.getAttributes(),F=C.defaultAttributeValues;for(let W in z){let G=z[W];if(G.location>=0){let j=U[W];if(j===void 0&&(W==="instanceMatrix"&&_.instanceMatrix&&(j=_.instanceMatrix),W==="instanceColor"&&_.instanceColor&&(j=_.instanceColor)),j!==void 0){let rt=j.normalized,ct=j.itemSize,Rt=t.get(j);if(Rt===void 0)continue;let Pt=Rt.buffer,Qt=Rt.type,Gt=Rt.bytesPerElement,N=Qt===n.INT||Qt===n.UNSIGNED_INT||j.gpuType===Ra;if(j.isInterleavedBufferAttribute){let X=j.data,K=X.stride,ut=j.offset;if(X.isInstancedInterleavedBuffer){for(let st=0;st<G.locationSize;st++)d(G.location+st,X.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let st=0;st<G.locationSize;st++)g(G.location+st);n.bindBuffer(n.ARRAY_BUFFER,Pt);for(let st=0;st<G.locationSize;st++)y(G.location+st,ct/G.locationSize,Qt,rt,K*Gt,(ut+ct/G.locationSize*st)*Gt,N)}else{if(j.isInstancedBufferAttribute){for(let X=0;X<G.locationSize;X++)d(G.location+X,j.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let X=0;X<G.locationSize;X++)g(G.location+X);n.bindBuffer(n.ARRAY_BUFFER,Pt);for(let X=0;X<G.locationSize;X++)y(G.location+X,ct/G.locationSize,Qt,rt,ct*Gt,ct/G.locationSize*X*Gt,N)}}else if(F!==void 0){let rt=F[W];if(rt!==void 0)switch(rt.length){case 2:n.vertexAttrib2fv(G.location,rt);break;case 3:n.vertexAttrib3fv(G.location,rt);break;case 4:n.vertexAttrib4fv(G.location,rt);break;default:n.vertexAttrib1fv(G.location,rt)}}}}S()}function b(){M();for(let _ in i){let C=i[_];for(let I in C){let D=C[I];for(let U in D)h(D[U].object),delete D[U];delete C[I]}delete i[_]}}function T(_){if(i[_.id]===void 0)return;let C=i[_.id];for(let I in C){let D=C[I];for(let U in D)h(D[U].object),delete D[U];delete C[I]}delete i[_.id]}function E(_){for(let C in i){let I=i[C];if(I[_.id]===void 0)continue;let D=I[_.id];for(let U in D)h(D[U].object),delete D[U];delete I[_.id]}}function M(){v(),o=!0,s!==r&&(s=r,c(s.object))}function v(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:M,resetDefaultState:v,dispose:b,releaseStatesOfGeometry:T,releaseStatesOfProgram:E,initAttributes:x,enableAttribute:g,disableUnusedAttributes:S}}function U0(n,t,e){let i;function r(c){i=c}function s(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),e.update(h,i,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,i,1)}function l(c,h,u,f){if(u===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)o(c[m],h[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,u);let m=0;for(let x=0;x<u;x++)m+=h[x]*f[x];e.update(m,i,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function F0(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){let E=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(E){return!(E!==Ee&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let M=E===rs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Nn&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==wn&&!M)}function l(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),S=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),b=m>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:d,maxVertexUniforms:S,maxVaryings:y,maxFragmentUniforms:w,vertexTextures:b,maxSamples:T}}function N0(n){let t=this,e=null,i=0,r=!1,s=!1,o=new Vn,a=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let p=u.length!==0||f||i!==0||r;return r=f,i=u.length,p},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,p){let m=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,d=n.get(u);if(!r||m===null||m.length===0||s&&!g)s?h(null):c();else{let S=s?0:i,y=S*4,w=d.clippingState||null;l.value=w,w=h(m,f,y,p);for(let b=0;b!==y;++b)w[b]=e[b];d.clippingState=w,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,p,m){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,m!==!0||g===null){let d=p+x*4,S=f.matrixWorldInverse;a.getNormalMatrix(S),(g===null||g.length<d)&&(g=new Float32Array(d));for(let y=0,w=p;y!==x;++y,w+=4)o.copy(u[y]).applyMatrix4(S,a),o.normal.toArray(g,w),g[w+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function B0(n){let t=new WeakMap;function e(o,a){return a===Aa?o.mapping=dr:a===Ea&&(o.mapping=pr),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Aa||a===Ea)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new ts(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",r),e(c.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}var ls=4,lf=[.125,.215,.35,.446,.526,.582],_r=20,kc=new Un,cf=new Ut,Vc=null,Gc=0,Hc=0,Wc=!1,vr=(1+Math.sqrt(5))/2,as=1/vr,hf=[new B(-vr,as,0),new B(vr,as,0),new B(-as,0,vr),new B(as,0,vr),new B(0,vr,-as),new B(0,vr,as),new B(-1,1,-1),new B(1,1,-1),new B(-1,1,1),new B(1,1,1)],O0=new B,dl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100,s={}){let{size:o=256,position:a=O0}=s;Vc=this._renderer.getRenderTarget(),Gc=this._renderer.getActiveCubeFace(),Hc=this._renderer.getActiveMipmapLevel(),Wc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,r,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=df(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ff(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Vc,Gc,Hc),this._renderer.xr.enabled=Wc,t.scissorTest=!1,ul(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===dr||t.mapping===pr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Vc=this._renderer.getRenderTarget(),Gc=this._renderer.getActiveCubeFace(),Hc=this._renderer.getActiveMipmapLevel(),Wc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ie,minFilter:Ie,generateMipmaps:!1,type:rs,format:Ee,colorSpace:sr,depthBuffer:!1},r=uf(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=uf(t,e,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=z0(s)),this._blurMaterial=k0(s,t,e)}return r}_compileMaterial(t){let e=new zt(this._lodPlanes[0],t);this._renderer.compile(e,kc)}_sceneToCubeUV(t,e,i,r,s){let l=new Ze(90,1,e,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,p=u.toneMapping;u.getClearColor(cf),u.toneMapping=di,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(r),u.clearDepth(),u.setRenderTarget(null));let x=new mn({name:"PMREM.Background",side:Ge,depthWrite:!1,depthTest:!1}),g=new zt(new Wn,x),d=!1,S=t.background;S?S.isColor&&(x.color.copy(S),t.background=null,d=!0):(x.color.copy(cf),d=!0);for(let y=0;y<6;y++){let w=y%3;w===0?(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+h[y],s.y,s.z)):w===1?(l.up.set(0,0,c[y]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+h[y],s.z)):(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+h[y]));let b=this._cubeSize;ul(r,w*b,y>2?b:0,b,b),u.setRenderTarget(r),d&&u.render(g,l),u.render(t,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=p,u.autoClear=f,t.background=S}_textureToCubeUV(t,e){let i=this._renderer,r=t.mapping===dr||t.mapping===pr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=df()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ff());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new zt(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;let l=this._cubeSize;ul(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,kc)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=hf[(r-s-1)%hf.length];this._blur(t,s-1,s,o,a)}e.autoClear=i}_blur(t,e,i,r,s){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,r,"latitudinal",s),this._halfBlur(o,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new zt(this._lodPlanes[r],c),f=c.uniforms,p=this._sizeLods[i]-1,m=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*_r-1),x=s/m,g=isFinite(s)?1+Math.floor(h*x):_r;g>_r&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${_r}`);let d=[],S=0;for(let E=0;E<_r;++E){let M=E/x,v=Math.exp(-M*M/2);d.push(v),E===0?S+=v:E<g&&(S+=2*v)}for(let E=0;E<d.length;E++)d[E]=d[E]/S;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=d,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=m,f.mipInt.value=y-i;let w=this._sizeLods[r],b=3*w*(r>y-ls?r-y+ls:0),T=4*(this._cubeSize-w);ul(e,b,T,3*w,2*w),l.setRenderTarget(e),l.render(u,kc)}};function z0(n){let t=[],e=[],i=[],r=n,s=n-ls+1+lf.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);e.push(a);let l=1/a;o>n-ls?l=lf[o-n+ls-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,x=3,g=2,d=1,S=new Float32Array(x*m*p),y=new Float32Array(g*m*p),w=new Float32Array(d*m*p);for(let T=0;T<p;T++){let E=T%3*2/3-1,M=T>2?0:-1,v=[E,M,0,E+2/3,M,0,E+2/3,M+1,0,E,M,0,E+2/3,M+1,0,E,M+1,0];S.set(v,x*m*T),y.set(f,g*m*T);let _=[T,T,T,T,T,T];w.set(_,d*m*T)}let b=new Ht;b.setAttribute("position",new ae(S,x)),b.setAttribute("uv",new ae(y,g)),b.setAttribute("faceIndex",new ae(w,d)),t.push(b),r>ls&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function uf(n,t,e){let i=new Je(n,t,e);return i.texture.mapping=Ks,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ul(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function k0(n,t,e){let i=new Float32Array(_r),r=new B(0,1,0);return new Zt({name:"SphericalGaussianBlur",defines:{n:_r,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:th(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function ff(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:th(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function df(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:th(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function th(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function V0(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Aa||l===Ea,h=l===dr||l===pr;if(c||h){let u=t.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new dl(n)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let p=a.image;return c&&p&&p.height>0||h&&p&&r(p)?(e===null&&(e=new dl(n)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function s(a){let l=a.target;l.removeEventListener("dispose",s);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function G0(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let r=e(i);return r===null&&Kr("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function H0(n,t,e,i){let r={},s=new WeakMap;function o(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",o),delete r[f.id];let p=s.get(f);p&&(t.remove(p),s.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return r[f.id]===!0||(f.addEventListener("dispose",o),r[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let p in f)t.update(f[p],n.ARRAY_BUFFER)}function c(u){let f=[],p=u.index,m=u.attributes.position,x=0;if(p!==null){let S=p.array;x=p.version;for(let y=0,w=S.length;y<w;y+=3){let b=S[y+0],T=S[y+1],E=S[y+2];f.push(b,T,T,E,E,b)}}else if(m!==void 0){let S=m.array;x=m.version;for(let y=0,w=S.length/3-1;y<w;y+=3){let b=y+0,T=y+1,E=y+2;f.push(b,T,T,E,E,b)}}else return;let g=new(Fc(f)?Bs:Ns)(f,1);g.version=x;let d=s.get(u);d&&t.remove(d),s.set(u,g)}function h(u){let f=s.get(u);if(f){let p=u.index;p!==null&&f.version<p.version&&c(u)}else c(u);return s.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function W0(n,t,e){let i;function r(f){i=f}let s,o;function a(f){s=f.type,o=f.bytesPerElement}function l(f,p){n.drawElements(i,p,s,f*o),e.update(p,i,1)}function c(f,p,m){m!==0&&(n.drawElementsInstanced(i,p,s,f*o,m),e.update(p,i,m))}function h(f,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,s,f,0,m);let g=0;for(let d=0;d<m;d++)g+=p[d];e.update(g,i,1)}function u(f,p,m,x){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let d=0;d<f.length;d++)c(f[d]/o,p[d],x[d]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,s,f,0,x,0,m);let d=0;for(let S=0;S<m;S++)d+=p[S]*x[S];e.update(d,i,1)}}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function X0(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(s/3);break;case n.LINES:e.lines+=a*(s/2);break;case n.LINE_STRIP:e.lines+=a*(s-1);break;case n.LINE_LOOP:e.lines+=a*s;break;case n.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function q0(n,t,e){let i=new WeakMap,r=new fe;function s(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==u){let v=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",v)};f!==void 0&&f.texture.dispose();let p=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],d=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let w=a.attributes.position.count*y,b=1;w>t.maxTextureSize&&(b=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);let T=new Float32Array(w*b*4*u),E=new Ls(T,w,b,u);E.type=wn,E.needsUpdate=!0;let M=y*4;for(let _=0;_<u;_++){let C=g[_],I=d[_],D=S[_],U=w*b*4*_;for(let z=0;z<C.count;z++){let F=z*M;p===!0&&(r.fromBufferAttribute(C,z),T[U+F+0]=r.x,T[U+F+1]=r.y,T[U+F+2]=r.z,T[U+F+3]=0),m===!0&&(r.fromBufferAttribute(I,z),T[U+F+4]=r.x,T[U+F+5]=r.y,T[U+F+6]=r.z,T[U+F+7]=0),x===!0&&(r.fromBufferAttribute(D,z),T[U+F+8]=r.x,T[U+F+9]=r.y,T[U+F+10]=r.z,T[U+F+11]=D.itemSize===4?r.w:1)}}f={count:u,texture:E,size:new Vt(w,b)},i.set(a,f),a.addEventListener("dispose",v)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let m=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:s}}function Y0(n,t,e,i){let r=new WeakMap;function s(l){let c=i.render.frame,h=l.geometry,u=t.get(l,h);if(r.get(u)!==c&&(t.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==c&&(f.update(),r.set(f,c))}return u}function o(){r=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:o}}var Lf=new nn,pf=new cr(1,1),Df=new Ls,Uf=new ia,Ff=new Os,mf=[],gf=[],xf=new Float32Array(16),vf=new Float32Array(9),_f=new Float32Array(4);function hs(n,t,e){let i=n[0];if(i<=0||i>0)return n;let r=t*e,s=mf[r];if(s===void 0&&(s=new Float32Array(r),mf[r]=s),t!==0){i.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(s,a)}return s}function Pe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Le(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function ml(n,t){let e=gf[t];e===void 0&&(e=new Int32Array(t),gf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Z0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function J0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;n.uniform2fv(this.addr,t),Le(e,t)}}function $0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Pe(e,t))return;n.uniform3fv(this.addr,t),Le(e,t)}}function K0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;n.uniform4fv(this.addr,t),Le(e,t)}}function j0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Pe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,i))return;_f.set(i),n.uniformMatrix2fv(this.addr,!1,_f),Le(e,i)}}function Q0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Pe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,i))return;vf.set(i),n.uniformMatrix3fv(this.addr,!1,vf),Le(e,i)}}function tx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Pe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,i))return;xf.set(i),n.uniformMatrix4fv(this.addr,!1,xf),Le(e,i)}}function ex(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function nx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;n.uniform2iv(this.addr,t),Le(e,t)}}function ix(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;n.uniform3iv(this.addr,t),Le(e,t)}}function rx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;n.uniform4iv(this.addr,t),Le(e,t)}}function sx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function ox(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;n.uniform2uiv(this.addr,t),Le(e,t)}}function ax(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;n.uniform3uiv(this.addr,t),Le(e,t)}}function lx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;n.uniform4uiv(this.addr,t),Le(e,t)}}function cx(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(pf.compareFunction=ro,s=pf):s=Lf,e.setTexture2D(t||s,r)}function hx(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||Uf,r)}function ux(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||Ff,r)}function fx(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||Df,r)}function dx(n){switch(n){case 5126:return Z0;case 35664:return J0;case 35665:return $0;case 35666:return K0;case 35674:return j0;case 35675:return Q0;case 35676:return tx;case 5124:case 35670:return ex;case 35667:case 35671:return nx;case 35668:case 35672:return ix;case 35669:case 35673:return rx;case 5125:return sx;case 36294:return ox;case 36295:return ax;case 36296:return lx;case 35678:case 36198:case 36298:case 36306:case 35682:return cx;case 35679:case 36299:case 36307:return hx;case 35680:case 36300:case 36308:case 36293:return ux;case 36289:case 36303:case 36311:case 36292:return fx}}function px(n,t){n.uniform1fv(this.addr,t)}function mx(n,t){let e=hs(t,this.size,2);n.uniform2fv(this.addr,e)}function gx(n,t){let e=hs(t,this.size,3);n.uniform3fv(this.addr,e)}function xx(n,t){let e=hs(t,this.size,4);n.uniform4fv(this.addr,e)}function vx(n,t){let e=hs(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function _x(n,t){let e=hs(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function yx(n,t){let e=hs(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Mx(n,t){n.uniform1iv(this.addr,t)}function bx(n,t){n.uniform2iv(this.addr,t)}function Sx(n,t){n.uniform3iv(this.addr,t)}function wx(n,t){n.uniform4iv(this.addr,t)}function Tx(n,t){n.uniform1uiv(this.addr,t)}function Ax(n,t){n.uniform2uiv(this.addr,t)}function Ex(n,t){n.uniform3uiv(this.addr,t)}function Cx(n,t){n.uniform4uiv(this.addr,t)}function Rx(n,t,e){let i=this.cache,r=t.length,s=ml(e,r);Pe(i,s)||(n.uniform1iv(this.addr,s),Le(i,s));for(let o=0;o!==r;++o)e.setTexture2D(t[o]||Lf,s[o])}function Ix(n,t,e){let i=this.cache,r=t.length,s=ml(e,r);Pe(i,s)||(n.uniform1iv(this.addr,s),Le(i,s));for(let o=0;o!==r;++o)e.setTexture3D(t[o]||Uf,s[o])}function Px(n,t,e){let i=this.cache,r=t.length,s=ml(e,r);Pe(i,s)||(n.uniform1iv(this.addr,s),Le(i,s));for(let o=0;o!==r;++o)e.setTextureCube(t[o]||Ff,s[o])}function Lx(n,t,e){let i=this.cache,r=t.length,s=ml(e,r);Pe(i,s)||(n.uniform1iv(this.addr,s),Le(i,s));for(let o=0;o!==r;++o)e.setTexture2DArray(t[o]||Df,s[o])}function Dx(n){switch(n){case 5126:return px;case 35664:return mx;case 35665:return gx;case 35666:return xx;case 35674:return vx;case 35675:return _x;case 35676:return yx;case 5124:case 35670:return Mx;case 35667:case 35671:return bx;case 35668:case 35672:return Sx;case 35669:case 35673:return wx;case 5125:return Tx;case 36294:return Ax;case 36295:return Ex;case 36296:return Cx;case 35678:case 36198:case 36298:case 36306:case 35682:return Rx;case 35679:case 36299:case 36307:return Ix;case 35680:case 36300:case 36308:case 36293:return Px;case 36289:case 36303:case 36311:case 36292:return Lx}}var qc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=dx(e.type)}},Yc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Dx(e.type)}},Zc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(t,e[a.id],i)}}},Xc=/(\w+)(\])?(\[|\.)?/g;function yf(n,t){n.seq.push(t),n.map[t.id]=t}function Ux(n,t,e){let i=n.name,r=i.length;for(Xc.lastIndex=0;;){let s=Xc.exec(i),o=Xc.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){yf(e,c===void 0?new qc(a,n,t):new Yc(a,n,t));break}else{let u=e.map[a];u===void 0&&(u=new Zc(a),yf(e,u)),e=u}}}var cs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let s=t.getActiveUniform(e,r),o=t.getUniformLocation(e,s.name);Ux(s,o,this)}}setValue(t,e,i,r){let s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){let r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,o=e.length;s!==o;++s){let a=e[s],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,r)}}static seqWithValue(t,e){let i=[];for(let r=0,s=t.length;r!==s;++r){let o=t[r];o.id in e&&i.push(o)}return i}};function Mf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Fx=37297,Nx=0;function Bx(n,t){let e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=r;o<s;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var bf=new Xt;function Ox(n){ne._getMatrix(bf,ne.workingColorSpace,n);let t=`mat3( ${bf.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(n)){case Rs:return[t,"LinearTransferOETF"];case le:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Sf(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=(n.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+Bx(n.getShaderSource(t),a)}else return s}function zx(n,t){let e=Ox(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function kx(n,t){let e;switch(t){case Bu:e="Linear";break;case Ou:e="Reinhard";break;case zu:e="Cineon";break;case ku:e="ACESFilmic";break;case Gu:e="AgX";break;case Hu:e="Neutral";break;case Vu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var fl=new B;function Vx(){ne.getLuminanceCoefficients(fl);let n=fl.x.toFixed(4),t=fl.y.toFixed(4),e=fl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(so).join(`
`)}function Hx(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Wx(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(t,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function so(n){return n!==""}function wf(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Tf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Xx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jc(n){return n.replace(Xx,Yx)}var qx=new Map;function Yx(n,t){let e=Yt[t];if(e===void 0){let i=qx.get(t);if(i!==void 0)e=Yt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Jc(e)}var Zx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Af(n){return n.replace(Zx,Jx)}function Jx(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Ef(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function $x(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===wc?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===vu?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===qn&&(t="SHADOWMAP_TYPE_VSM"),t}function Kx(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case dr:case pr:t="ENVMAP_TYPE_CUBE";break;case Ks:t="ENVMAP_TYPE_CUBE_UV";break}return t}function jx(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case pr:t="ENVMAP_MODE_REFRACTION";break}return t}function Qx(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Ta:t="ENVMAP_BLENDING_MULTIPLY";break;case Fu:t="ENVMAP_BLENDING_MIX";break;case Nu:t="ENVMAP_BLENDING_ADD";break}return t}function t1(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function e1(n,t,e,i){let r=n.getContext(),s=e.defines,o=e.vertexShader,a=e.fragmentShader,l=$x(e),c=Kx(e),h=jx(e),u=Qx(e),f=t1(e),p=Gx(e),m=Hx(s),x=r.createProgram(),g,d,S=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),g.length>0&&(g+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),d.length>0&&(d+=`
`)):(g=[Ef(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(so).join(`
`),d=[Ef(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==di?"#define TONE_MAPPING":"",e.toneMapping!==di?Yt.tonemapping_pars_fragment:"",e.toneMapping!==di?kx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,zx("linearToOutputTexel",e.outputColorSpace),Vx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(so).join(`
`)),o=Jc(o),o=wf(o,e),o=Tf(o,e),a=Jc(a),a=wf(a,e),a=Tf(a,e),o=Af(o),a=Af(a),e.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,d=["#define varying in",e.glslVersion===Uc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Uc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let y=S+g+o,w=S+d+a,b=Mf(r,r.VERTEX_SHADER,y),T=Mf(r,r.FRAGMENT_SHADER,w);r.attachShader(x,b),r.attachShader(x,T),e.index0AttributeName!==void 0?r.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(x,0,"position"),r.linkProgram(x);function E(C){if(n.debug.checkShaderErrors){let I=r.getProgramInfoLog(x)||"",D=r.getShaderInfoLog(b)||"",U=r.getShaderInfoLog(T)||"",z=I.trim(),F=D.trim(),W=U.trim(),G=!0,j=!0;if(r.getProgramParameter(x,r.LINK_STATUS)===!1)if(G=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,x,b,T);else{let rt=Sf(r,b,"vertex"),ct=Sf(r,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(x,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+z+`
`+rt+`
`+ct)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(F===""||W==="")&&(j=!1);j&&(C.diagnostics={runnable:G,programLog:z,vertexShader:{log:F,prefix:g},fragmentShader:{log:W,prefix:d}})}r.deleteShader(b),r.deleteShader(T),M=new cs(r,x),v=Wx(r,x)}let M;this.getUniforms=function(){return M===void 0&&E(this),M};let v;this.getAttributes=function(){return v===void 0&&E(this),v};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=r.getProgramParameter(x,Fx)),_},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Nx++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=b,this.fragmentShader=T,this}var n1=0,$c=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Kc(t),e.set(t,i)),i}},Kc=class{constructor(t){this.id=n1++,this.code=t,this.usedTimes=0}};function i1(n,t,e,i,r,s,o){let a=new Us,l=new $c,c=new Set,h=[],u=r.logarithmicDepthBuffer,f=r.vertexTextures,p=r.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(v){return c.add(v),v===0?"uv":`uv${v}`}function g(v,_,C,I,D){let U=I.fog,z=D.geometry,F=v.isMeshStandardMaterial?I.environment:null,W=(v.isMeshStandardMaterial?e:t).get(v.envMap||F),G=W&&W.mapping===Ks?W.image.height:null,j=m[v.type];v.precision!==null&&(p=r.getMaxPrecision(v.precision),p!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",p,"instead."));let rt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ct=rt!==void 0?rt.length:0,Rt=0;z.morphAttributes.position!==void 0&&(Rt=1),z.morphAttributes.normal!==void 0&&(Rt=2),z.morphAttributes.color!==void 0&&(Rt=3);let Pt,Qt,Gt,N;if(j){let se=Yn[j];Pt=se.vertexShader,Qt=se.fragmentShader}else Pt=v.vertexShader,Qt=v.fragmentShader,l.update(v),Gt=l.getVertexShaderID(v),N=l.getFragmentShaderID(v);let X=n.getRenderTarget(),K=n.state.buffers.depth.getReversed(),ut=D.isInstancedMesh===!0,st=D.isBatchedMesh===!0,at=!!v.map,mt=!!v.matcap,P=!!W,wt=!!v.aoMap,gt=!!v.lightMap,xt=!!v.bumpMap,ot=!!v.normalMap,kt=!!v.displacementMap,dt=!!v.emissiveMap,Bt=!!v.metalnessMap,Se=!!v.roughnessMap,we=v.anisotropy>0,L=v.clearcoat>0,A=v.dispersion>0,H=v.iridescence>0,J=v.sheen>0,Q=v.transmission>0,Z=we&&!!v.anisotropyMap,Ct=L&&!!v.clearcoatMap,lt=L&&!!v.clearcoatNormalMap,Tt=L&&!!v.clearcoatRoughnessMap,At=H&&!!v.iridescenceMap,nt=H&&!!v.iridescenceThicknessMap,_t=J&&!!v.sheenColorMap,Nt=J&&!!v.sheenRoughnessMap,Et=!!v.specularMap,pt=!!v.specularColorMap,qt=!!v.specularIntensityMap,O=Q&&!!v.transmissionMap,it=Q&&!!v.thicknessMap,ht=!!v.gradientMap,Mt=!!v.alphaMap,tt=v.alphaTest>0,$=!!v.alphaHash,St=!!v.extensions,Wt=di;v.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(Wt=n.toneMapping);let de={shaderID:j,shaderType:v.type,shaderName:v.name,vertexShader:Pt,fragmentShader:Qt,defines:v.defines,customVertexShaderID:Gt,customFragmentShaderID:N,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:p,batching:st,batchingColor:st&&D._colorsTexture!==null,instancing:ut,instancingColor:ut&&D.instanceColor!==null,instancingMorph:ut&&D.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:X===null?n.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:sr,alphaToCoverage:!!v.alphaToCoverage,map:at,matcap:mt,envMap:P,envMapMode:P&&W.mapping,envMapCubeUVHeight:G,aoMap:wt,lightMap:gt,bumpMap:xt,normalMap:ot,displacementMap:f&&kt,emissiveMap:dt,normalMapObjectSpace:ot&&v.normalMapType===Yu,normalMapTangentSpace:ot&&v.normalMapType===cl,metalnessMap:Bt,roughnessMap:Se,anisotropy:we,anisotropyMap:Z,clearcoat:L,clearcoatMap:Ct,clearcoatNormalMap:lt,clearcoatRoughnessMap:Tt,dispersion:A,iridescence:H,iridescenceMap:At,iridescenceThicknessMap:nt,sheen:J,sheenColorMap:_t,sheenRoughnessMap:Nt,specularMap:Et,specularColorMap:pt,specularIntensityMap:qt,transmission:Q,transmissionMap:O,thicknessMap:it,gradientMap:ht,opaque:v.transparent===!1&&v.blending===ir&&v.alphaToCoverage===!1,alphaMap:Mt,alphaTest:tt,alphaHash:$,combine:v.combine,mapUv:at&&x(v.map.channel),aoMapUv:wt&&x(v.aoMap.channel),lightMapUv:gt&&x(v.lightMap.channel),bumpMapUv:xt&&x(v.bumpMap.channel),normalMapUv:ot&&x(v.normalMap.channel),displacementMapUv:kt&&x(v.displacementMap.channel),emissiveMapUv:dt&&x(v.emissiveMap.channel),metalnessMapUv:Bt&&x(v.metalnessMap.channel),roughnessMapUv:Se&&x(v.roughnessMap.channel),anisotropyMapUv:Z&&x(v.anisotropyMap.channel),clearcoatMapUv:Ct&&x(v.clearcoatMap.channel),clearcoatNormalMapUv:lt&&x(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Tt&&x(v.clearcoatRoughnessMap.channel),iridescenceMapUv:At&&x(v.iridescenceMap.channel),iridescenceThicknessMapUv:nt&&x(v.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&x(v.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&x(v.sheenRoughnessMap.channel),specularMapUv:Et&&x(v.specularMap.channel),specularColorMapUv:pt&&x(v.specularColorMap.channel),specularIntensityMapUv:qt&&x(v.specularIntensityMap.channel),transmissionMapUv:O&&x(v.transmissionMap.channel),thicknessMapUv:it&&x(v.thicknessMap.channel),alphaMapUv:Mt&&x(v.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(ot||we),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!z.attributes.uv&&(at||Mt),fog:!!U,useFog:v.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:v.flatShading===!0&&v.wireframe===!1,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:K,skinning:D.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:Rt,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:Wt,decodeVideoTexture:at&&v.map.isVideoTexture===!0&&ne.getTransfer(v.map.colorSpace)===le,decodeVideoTextureEmissive:dt&&v.emissiveMap.isVideoTexture===!0&&ne.getTransfer(v.emissiveMap.colorSpace)===le,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Jt,flipSided:v.side===Ge,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:St&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(St&&v.extensions.multiDraw===!0||st)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return de.vertexUv1s=c.has(1),de.vertexUv2s=c.has(2),de.vertexUv3s=c.has(3),c.clear(),de}function d(v){let _=[];if(v.shaderID?_.push(v.shaderID):(_.push(v.customVertexShaderID),_.push(v.customFragmentShaderID)),v.defines!==void 0)for(let C in v.defines)_.push(C),_.push(v.defines[C]);return v.isRawShaderMaterial===!1&&(S(_,v),y(_,v),_.push(n.outputColorSpace)),_.push(v.customProgramCacheKey),_.join()}function S(v,_){v.push(_.precision),v.push(_.outputColorSpace),v.push(_.envMapMode),v.push(_.envMapCubeUVHeight),v.push(_.mapUv),v.push(_.alphaMapUv),v.push(_.lightMapUv),v.push(_.aoMapUv),v.push(_.bumpMapUv),v.push(_.normalMapUv),v.push(_.displacementMapUv),v.push(_.emissiveMapUv),v.push(_.metalnessMapUv),v.push(_.roughnessMapUv),v.push(_.anisotropyMapUv),v.push(_.clearcoatMapUv),v.push(_.clearcoatNormalMapUv),v.push(_.clearcoatRoughnessMapUv),v.push(_.iridescenceMapUv),v.push(_.iridescenceThicknessMapUv),v.push(_.sheenColorMapUv),v.push(_.sheenRoughnessMapUv),v.push(_.specularMapUv),v.push(_.specularColorMapUv),v.push(_.specularIntensityMapUv),v.push(_.transmissionMapUv),v.push(_.thicknessMapUv),v.push(_.combine),v.push(_.fogExp2),v.push(_.sizeAttenuation),v.push(_.morphTargetsCount),v.push(_.morphAttributeCount),v.push(_.numDirLights),v.push(_.numPointLights),v.push(_.numSpotLights),v.push(_.numSpotLightMaps),v.push(_.numHemiLights),v.push(_.numRectAreaLights),v.push(_.numDirLightShadows),v.push(_.numPointLightShadows),v.push(_.numSpotLightShadows),v.push(_.numSpotLightShadowsWithMaps),v.push(_.numLightProbes),v.push(_.shadowMapType),v.push(_.toneMapping),v.push(_.numClippingPlanes),v.push(_.numClipIntersection),v.push(_.depthPacking)}function y(v,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),_.gradientMap&&a.enable(22),v.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reversedDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),v.push(a.mask)}function w(v){let _=m[v.type],C;if(_){let I=Yn[_];C=sf.clone(I.uniforms)}else C=v.uniforms;return C}function b(v,_){let C;for(let I=0,D=h.length;I<D;I++){let U=h[I];if(U.cacheKey===_){C=U,++C.usedTimes;break}}return C===void 0&&(C=new e1(n,_,v,s),h.push(C)),C}function T(v){if(--v.usedTimes===0){let _=h.indexOf(v);h[_]=h[h.length-1],h.pop(),v.destroy()}}function E(v){l.remove(v)}function M(){l.dispose()}return{getParameters:g,getProgramCacheKey:d,getUniforms:w,acquireProgram:b,releaseProgram:T,releaseShaderCache:E,programs:h,dispose:M}}function r1(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function r(o,a,l){n.get(o)[a]=l}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function s1(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Cf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Rf(){let n=[],t=0,e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function o(u,f,p,m,x,g){let d=n[t];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:m,renderOrder:u.renderOrder,z:x,group:g},n[t]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=m,d.renderOrder=u.renderOrder,d.z=x,d.group=g),t++,d}function a(u,f,p,m,x,g){let d=o(u,f,p,m,x,g);p.transmission>0?i.push(d):p.transparent===!0?r.push(d):e.push(d)}function l(u,f,p,m,x,g){let d=o(u,f,p,m,x,g);p.transmission>0?i.unshift(d):p.transparent===!0?r.unshift(d):e.unshift(d)}function c(u,f){e.length>1&&e.sort(u||s1),i.length>1&&i.sort(f||Cf),r.length>1&&r.sort(f||Cf)}function h(){for(let u=t,f=n.length;u<f;u++){let p=n[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:a,unshift:l,finish:h,sort:c}}function o1(){let n=new WeakMap;function t(i,r){let s=n.get(i),o;return s===void 0?(o=new Rf,n.set(i,[o])):r>=s.length?(o=new Rf,s.push(o)):o=s[r],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function a1(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new B,color:new Ut};break;case"SpotLight":e={position:new B,direction:new B,color:new Ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new Ut,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new Ut,groundColor:new Ut};break;case"RectAreaLight":e={color:new Ut,position:new B,halfWidth:new B,halfHeight:new B};break}return n[t.id]=e,e}}}function l1(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var c1=0;function h1(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function u1(n){let t=new a1,e=l1(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new B);let r=new B,s=new oe,o=new oe;function a(c){let h=0,u=0,f=0;for(let v=0;v<9;v++)i.probe[v].set(0,0,0);let p=0,m=0,x=0,g=0,d=0,S=0,y=0,w=0,b=0,T=0,E=0;c.sort(h1);for(let v=0,_=c.length;v<_;v++){let C=c[v],I=C.color,D=C.intensity,U=C.distance,z=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=I.r*D,u+=I.g*D,f+=I.b*D;else if(C.isLightProbe){for(let F=0;F<9;F++)i.probe[F].addScaledVector(C.sh.coefficients[F],D);E++}else if(C.isDirectionalLight){let F=t.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let W=C.shadow,G=e.get(C);G.shadowIntensity=W.intensity,G.shadowBias=W.bias,G.shadowNormalBias=W.normalBias,G.shadowRadius=W.radius,G.shadowMapSize=W.mapSize,i.directionalShadow[p]=G,i.directionalShadowMap[p]=z,i.directionalShadowMatrix[p]=C.shadow.matrix,S++}i.directional[p]=F,p++}else if(C.isSpotLight){let F=t.get(C);F.position.setFromMatrixPosition(C.matrixWorld),F.color.copy(I).multiplyScalar(D),F.distance=U,F.coneCos=Math.cos(C.angle),F.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),F.decay=C.decay,i.spot[x]=F;let W=C.shadow;if(C.map&&(i.spotLightMap[b]=C.map,b++,W.updateMatrices(C),C.castShadow&&T++),i.spotLightMatrix[x]=W.matrix,C.castShadow){let G=e.get(C);G.shadowIntensity=W.intensity,G.shadowBias=W.bias,G.shadowNormalBias=W.normalBias,G.shadowRadius=W.radius,G.shadowMapSize=W.mapSize,i.spotShadow[x]=G,i.spotShadowMap[x]=z,w++}x++}else if(C.isRectAreaLight){let F=t.get(C);F.color.copy(I).multiplyScalar(D),F.halfWidth.set(C.width*.5,0,0),F.halfHeight.set(0,C.height*.5,0),i.rectArea[g]=F,g++}else if(C.isPointLight){let F=t.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),F.distance=C.distance,F.decay=C.decay,C.castShadow){let W=C.shadow,G=e.get(C);G.shadowIntensity=W.intensity,G.shadowBias=W.bias,G.shadowNormalBias=W.normalBias,G.shadowRadius=W.radius,G.shadowMapSize=W.mapSize,G.shadowCameraNear=W.camera.near,G.shadowCameraFar=W.camera.far,i.pointShadow[m]=G,i.pointShadowMap[m]=z,i.pointShadowMatrix[m]=C.shadow.matrix,y++}i.point[m]=F,m++}else if(C.isHemisphereLight){let F=t.get(C);F.skyColor.copy(C.color).multiplyScalar(D),F.groundColor.copy(C.groundColor).multiplyScalar(D),i.hemi[d]=F,d++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ft.LTC_FLOAT_1,i.rectAreaLTC2=ft.LTC_FLOAT_2):(i.rectAreaLTC1=ft.LTC_HALF_1,i.rectAreaLTC2=ft.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let M=i.hash;(M.directionalLength!==p||M.pointLength!==m||M.spotLength!==x||M.rectAreaLength!==g||M.hemiLength!==d||M.numDirectionalShadows!==S||M.numPointShadows!==y||M.numSpotShadows!==w||M.numSpotMaps!==b||M.numLightProbes!==E)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=g,i.point.length=m,i.hemi.length=d,i.directionalShadow.length=S,i.directionalShadowMap.length=S,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=S,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=w+b-T,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=E,M.directionalLength=p,M.pointLength=m,M.spotLength=x,M.rectAreaLength=g,M.hemiLength=d,M.numDirectionalShadows=S,M.numPointShadows=y,M.numSpotShadows=w,M.numSpotMaps=b,M.numLightProbes=E,i.version=c1++)}function l(c,h){let u=0,f=0,p=0,m=0,x=0,g=h.matrixWorldInverse;for(let d=0,S=c.length;d<S;d++){let y=c[d];if(y.isDirectionalLight){let w=i.directional[u];w.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(g),u++}else if(y.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let w=i.rectArea[m];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),o.identity(),s.copy(y.matrixWorld),s.premultiply(g),o.extractRotation(s),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let w=i.hemi[x];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(g),x++}}}return{setup:a,setupView:l,state:i}}function If(n){let t=new u1(n),e=[],i=[];function r(h){c.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:o}}function f1(n){let t=new WeakMap;function e(r,s=0){let o=t.get(r),a;return o===void 0?(a=new If(n),t.set(r,[a])):s>=o.length?(a=new If(n),o.push(a)):a=o[s],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var d1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,p1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function m1(n,t,e){let i=new Ui,r=new Vt,s=new Vt,o=new fe,a=new oa({depthPacking:qu}),l=new aa,c={},h=e.maxTextureSize,u={[pn]:Ge,[Ge]:pn,[Jt]:Jt},f=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Vt},radius:{value:4}},vertexShader:d1,fragmentShader:p1}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Ht;m.setAttribute("position",new ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new zt(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wc;let d=this.type;this.render=function(T,E,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;let v=n.getRenderTarget(),_=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),I=n.state;I.setBlending(Fn),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let D=d!==qn&&this.type===qn,U=d===qn&&this.type!==qn;for(let z=0,F=T.length;z<F;z++){let W=T[z],G=W.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;r.copy(G.mapSize);let j=G.getFrameExtents();if(r.multiply(j),s.copy(G.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/j.x),r.x=s.x*j.x,G.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/j.y),r.y=s.y*j.y,G.mapSize.y=s.y)),G.map===null||D===!0||U===!0){let ct=this.type!==qn?{minFilter:on,magFilter:on}:{};G.map!==null&&G.map.dispose(),G.map=new Je(r.x,r.y,ct),G.map.texture.name=W.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();let rt=G.getViewportCount();for(let ct=0;ct<rt;ct++){let Rt=G.getViewport(ct);o.set(s.x*Rt.x,s.y*Rt.y,s.x*Rt.z,s.y*Rt.w),I.viewport(o),G.updateMatrices(W,ct),i=G.getFrustum(),w(E,M,G.camera,W,this.type)}G.isPointLightShadow!==!0&&this.type===qn&&S(G,M),G.needsUpdate=!1}d=this.type,g.needsUpdate=!1,n.setRenderTarget(v,_,C)};function S(T,E){let M=t.update(x);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Je(r.x,r.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(E,null,M,f,x,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(E,null,M,p,x,null)}function y(T,E,M,v){let _=null,C=M.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)_=C;else if(_=M.isPointLight===!0?l:a,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let I=_.uuid,D=E.uuid,U=c[I];U===void 0&&(U={},c[I]=U);let z=U[D];z===void 0&&(z=_.clone(),U[D]=z,E.addEventListener("dispose",b)),_=z}if(_.visible=E.visible,_.wireframe=E.wireframe,v===qn?_.side=E.shadowSide!==null?E.shadowSide:E.side:_.side=E.shadowSide!==null?E.shadowSide:u[E.side],_.alphaMap=E.alphaMap,_.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,_.map=E.map,_.clipShadows=E.clipShadows,_.clippingPlanes=E.clippingPlanes,_.clipIntersection=E.clipIntersection,_.displacementMap=E.displacementMap,_.displacementScale=E.displacementScale,_.displacementBias=E.displacementBias,_.wireframeLinewidth=E.wireframeLinewidth,_.linewidth=E.linewidth,M.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let I=n.properties.get(_);I.light=M}return _}function w(T,E,M,v,_){if(T.visible===!1)return;if(T.layers.test(E.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&_===qn)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,T.matrixWorld);let D=t.update(T),U=T.material;if(Array.isArray(U)){let z=D.groups;for(let F=0,W=z.length;F<W;F++){let G=z[F],j=U[G.materialIndex];if(j&&j.visible){let rt=y(T,j,v,_);T.onBeforeShadow(n,T,E,M,D,rt,G),n.renderBufferDirect(M,null,D,rt,T,G),T.onAfterShadow(n,T,E,M,D,rt,G)}}}else if(U.visible){let z=y(T,U,v,_);T.onBeforeShadow(n,T,E,M,D,z,null),n.renderBufferDirect(M,null,D,z,T,null),T.onAfterShadow(n,T,E,M,D,z,null)}}let I=T.children;for(let D=0,U=I.length;D<U;D++)w(I[D],E,M,v,_)}function b(T){T.target.removeEventListener("dispose",b);for(let M in c){let v=c[M],_=T.target.uuid;_ in v&&(v[_].dispose(),delete v[_])}}}var g1={[va]:_a,[ya]:Sa,[Ma]:wa,[rr]:ba,[_a]:va,[Sa]:ya,[wa]:Ma,[ba]:rr};function x1(n,t){function e(){let O=!1,it=new fe,ht=null,Mt=new fe(0,0,0,0);return{setMask:function(tt){ht!==tt&&!O&&(n.colorMask(tt,tt,tt,tt),ht=tt)},setLocked:function(tt){O=tt},setClear:function(tt,$,St,Wt,de){de===!0&&(tt*=Wt,$*=Wt,St*=Wt),it.set(tt,$,St,Wt),Mt.equals(it)===!1&&(n.clearColor(tt,$,St,Wt),Mt.copy(it))},reset:function(){O=!1,ht=null,Mt.set(-1,0,0,0)}}}function i(){let O=!1,it=!1,ht=null,Mt=null,tt=null;return{setReversed:function($){if(it!==$){let St=t.get("EXT_clip_control");$?St.clipControlEXT(St.LOWER_LEFT_EXT,St.ZERO_TO_ONE_EXT):St.clipControlEXT(St.LOWER_LEFT_EXT,St.NEGATIVE_ONE_TO_ONE_EXT),it=$;let Wt=tt;tt=null,this.setClear(Wt)}},getReversed:function(){return it},setTest:function($){$?X(n.DEPTH_TEST):K(n.DEPTH_TEST)},setMask:function($){ht!==$&&!O&&(n.depthMask($),ht=$)},setFunc:function($){if(it&&($=g1[$]),Mt!==$){switch($){case va:n.depthFunc(n.NEVER);break;case _a:n.depthFunc(n.ALWAYS);break;case ya:n.depthFunc(n.LESS);break;case rr:n.depthFunc(n.LEQUAL);break;case Ma:n.depthFunc(n.EQUAL);break;case ba:n.depthFunc(n.GEQUAL);break;case Sa:n.depthFunc(n.GREATER);break;case wa:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Mt=$}},setLocked:function($){O=$},setClear:function($){tt!==$&&(it&&($=1-$),n.clearDepth($),tt=$)},reset:function(){O=!1,ht=null,Mt=null,tt=null,it=!1}}}function r(){let O=!1,it=null,ht=null,Mt=null,tt=null,$=null,St=null,Wt=null,de=null;return{setTest:function(se){O||(se?X(n.STENCIL_TEST):K(n.STENCIL_TEST))},setMask:function(se){it!==se&&!O&&(n.stencilMask(se),it=se)},setFunc:function(se,ti,kn){(ht!==se||Mt!==ti||tt!==kn)&&(n.stencilFunc(se,ti,kn),ht=se,Mt=ti,tt=kn)},setOp:function(se,ti,kn){($!==se||St!==ti||Wt!==kn)&&(n.stencilOp(se,ti,kn),$=se,St=ti,Wt=kn)},setLocked:function(se){O=se},setClear:function(se){de!==se&&(n.clearStencil(se),de=se)},reset:function(){O=!1,it=null,ht=null,Mt=null,tt=null,$=null,St=null,Wt=null,de=null}}}let s=new e,o=new i,a=new r,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,p=[],m=null,x=!1,g=null,d=null,S=null,y=null,w=null,b=null,T=null,E=new Ut(0,0,0),M=0,v=!1,_=null,C=null,I=null,D=null,U=null,z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,W=0,G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=W>=1):G.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=W>=2);let j=null,rt={},ct=n.getParameter(n.SCISSOR_BOX),Rt=n.getParameter(n.VIEWPORT),Pt=new fe().fromArray(ct),Qt=new fe().fromArray(Rt);function Gt(O,it,ht,Mt){let tt=new Uint8Array(4),$=n.createTexture();n.bindTexture(O,$),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let St=0;St<ht;St++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(it,0,n.RGBA,1,1,Mt,0,n.RGBA,n.UNSIGNED_BYTE,tt):n.texImage2D(it+St,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,tt);return $}let N={};N[n.TEXTURE_2D]=Gt(n.TEXTURE_2D,n.TEXTURE_2D,1),N[n.TEXTURE_CUBE_MAP]=Gt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),N[n.TEXTURE_2D_ARRAY]=Gt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),N[n.TEXTURE_3D]=Gt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),X(n.DEPTH_TEST),o.setFunc(rr),xt(!1),ot(Sc),X(n.CULL_FACE),wt(Fn);function X(O){h[O]!==!0&&(n.enable(O),h[O]=!0)}function K(O){h[O]!==!1&&(n.disable(O),h[O]=!1)}function ut(O,it){return u[O]!==it?(n.bindFramebuffer(O,it),u[O]=it,O===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=it),O===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=it),!0):!1}function st(O,it){let ht=p,Mt=!1;if(O){ht=f.get(it),ht===void 0&&(ht=[],f.set(it,ht));let tt=O.textures;if(ht.length!==tt.length||ht[0]!==n.COLOR_ATTACHMENT0){for(let $=0,St=tt.length;$<St;$++)ht[$]=n.COLOR_ATTACHMENT0+$;ht.length=tt.length,Mt=!0}}else ht[0]!==n.BACK&&(ht[0]=n.BACK,Mt=!0);Mt&&n.drawBuffers(ht)}function at(O){return m!==O?(n.useProgram(O),m=O,!0):!1}let mt={[Ii]:n.FUNC_ADD,[_u]:n.FUNC_SUBTRACT,[yu]:n.FUNC_REVERSE_SUBTRACT};mt[Mu]=n.MIN,mt[bu]=n.MAX;let P={[Su]:n.ZERO,[fr]:n.ONE,[wu]:n.SRC_COLOR,[$o]:n.SRC_ALPHA,[Iu]:n.SRC_ALPHA_SATURATE,[Cu]:n.DST_COLOR,[Au]:n.DST_ALPHA,[Tu]:n.ONE_MINUS_SRC_COLOR,[Jr]:n.ONE_MINUS_SRC_ALPHA,[Ru]:n.ONE_MINUS_DST_COLOR,[Eu]:n.ONE_MINUS_DST_ALPHA,[Pu]:n.CONSTANT_COLOR,[Lu]:n.ONE_MINUS_CONSTANT_COLOR,[Du]:n.CONSTANT_ALPHA,[Uu]:n.ONE_MINUS_CONSTANT_ALPHA};function wt(O,it,ht,Mt,tt,$,St,Wt,de,se){if(O===Fn){x===!0&&(K(n.BLEND),x=!1);return}if(x===!1&&(X(n.BLEND),x=!0),O!==is){if(O!==g||se!==v){if((d!==Ii||w!==Ii)&&(n.blendEquation(n.FUNC_ADD),d=Ii,w=Ii),se)switch(O){case ir:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fi:n.blendFunc(n.ONE,n.ONE);break;case Tc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ac:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case ir:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Tc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ac:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}S=null,y=null,b=null,T=null,E.set(0,0,0),M=0,g=O,v=se}return}tt=tt||it,$=$||ht,St=St||Mt,(it!==d||tt!==w)&&(n.blendEquationSeparate(mt[it],mt[tt]),d=it,w=tt),(ht!==S||Mt!==y||$!==b||St!==T)&&(n.blendFuncSeparate(P[ht],P[Mt],P[$],P[St]),S=ht,y=Mt,b=$,T=St),(Wt.equals(E)===!1||de!==M)&&(n.blendColor(Wt.r,Wt.g,Wt.b,de),E.copy(Wt),M=de),g=O,v=!1}function gt(O,it){O.side===Jt?K(n.CULL_FACE):X(n.CULL_FACE);let ht=O.side===Ge;it&&(ht=!ht),xt(ht),O.blending===ir&&O.transparent===!1?wt(Fn):wt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),s.setMask(O.colorWrite);let Mt=O.stencilWrite;a.setTest(Mt),Mt&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),dt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?X(n.SAMPLE_ALPHA_TO_COVERAGE):K(n.SAMPLE_ALPHA_TO_COVERAGE)}function xt(O){_!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),_=O)}function ot(O){O!==gu?(X(n.CULL_FACE),O!==C&&(O===Sc?n.cullFace(n.BACK):O===xu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):K(n.CULL_FACE),C=O}function kt(O){O!==I&&(F&&n.lineWidth(O),I=O)}function dt(O,it,ht){O?(X(n.POLYGON_OFFSET_FILL),(D!==it||U!==ht)&&(n.polygonOffset(it,ht),D=it,U=ht)):K(n.POLYGON_OFFSET_FILL)}function Bt(O){O?X(n.SCISSOR_TEST):K(n.SCISSOR_TEST)}function Se(O){O===void 0&&(O=n.TEXTURE0+z-1),j!==O&&(n.activeTexture(O),j=O)}function we(O,it,ht){ht===void 0&&(j===null?ht=n.TEXTURE0+z-1:ht=j);let Mt=rt[ht];Mt===void 0&&(Mt={type:void 0,texture:void 0},rt[ht]=Mt),(Mt.type!==O||Mt.texture!==it)&&(j!==ht&&(n.activeTexture(ht),j=ht),n.bindTexture(O,it||N[O]),Mt.type=O,Mt.texture=it)}function L(){let O=rt[j];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function A(){try{n.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function H(){try{n.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function J(){try{n.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Q(){try{n.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{n.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function lt(){try{n.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Tt(){try{n.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function At(){try{n.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function nt(){try{n.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function _t(O){Pt.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),Pt.copy(O))}function Nt(O){Qt.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),Qt.copy(O))}function Et(O,it){let ht=c.get(it);ht===void 0&&(ht=new WeakMap,c.set(it,ht));let Mt=ht.get(O);Mt===void 0&&(Mt=n.getUniformBlockIndex(it,O.name),ht.set(O,Mt))}function pt(O,it){let Mt=c.get(it).get(O);l.get(it)!==Mt&&(n.uniformBlockBinding(it,Mt,O.__bindingPointIndex),l.set(it,Mt))}function qt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},j=null,rt={},u={},f=new WeakMap,p=[],m=null,x=!1,g=null,d=null,S=null,y=null,w=null,b=null,T=null,E=new Ut(0,0,0),M=0,v=!1,_=null,C=null,I=null,D=null,U=null,Pt.set(0,0,n.canvas.width,n.canvas.height),Qt.set(0,0,n.canvas.width,n.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:X,disable:K,bindFramebuffer:ut,drawBuffers:st,useProgram:at,setBlending:wt,setMaterial:gt,setFlipSided:xt,setCullFace:ot,setLineWidth:kt,setPolygonOffset:dt,setScissorTest:Bt,activeTexture:Se,bindTexture:we,unbindTexture:L,compressedTexImage2D:A,compressedTexImage3D:H,texImage2D:At,texImage3D:nt,updateUBOMapping:Et,uniformBlockBinding:pt,texStorage2D:lt,texStorage3D:Tt,texSubImage2D:J,texSubImage3D:Q,compressedTexSubImage2D:Z,compressedTexSubImage3D:Ct,scissor:_t,viewport:Nt,reset:qt}}function v1(n,t,e,i,r,s,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Vt,h=new WeakMap,u,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,A){return p?new OffscreenCanvas(L,A):Ps("canvas")}function x(L,A,H){let J=1,Q=we(L);if((Q.width>H||Q.height>H)&&(J=H/Math.max(Q.width,Q.height)),J<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let Z=Math.floor(J*Q.width),Ct=Math.floor(J*Q.height);u===void 0&&(u=m(Z,Ct));let lt=A?m(Z,Ct):u;return lt.width=Z,lt.height=Ct,lt.getContext("2d").drawImage(L,0,0,Z,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+Z+"x"+Ct+")."),lt}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),L;return L}function g(L){return L.generateMipmaps}function d(L){n.generateMipmap(L)}function S(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(L,A,H,J,Q=!1){if(L!==null){if(n[L]!==void 0)return n[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Z=A;if(A===n.RED&&(H===n.FLOAT&&(Z=n.R32F),H===n.HALF_FLOAT&&(Z=n.R16F),H===n.UNSIGNED_BYTE&&(Z=n.R8)),A===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.R8UI),H===n.UNSIGNED_SHORT&&(Z=n.R16UI),H===n.UNSIGNED_INT&&(Z=n.R32UI),H===n.BYTE&&(Z=n.R8I),H===n.SHORT&&(Z=n.R16I),H===n.INT&&(Z=n.R32I)),A===n.RG&&(H===n.FLOAT&&(Z=n.RG32F),H===n.HALF_FLOAT&&(Z=n.RG16F),H===n.UNSIGNED_BYTE&&(Z=n.RG8)),A===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RG8UI),H===n.UNSIGNED_SHORT&&(Z=n.RG16UI),H===n.UNSIGNED_INT&&(Z=n.RG32UI),H===n.BYTE&&(Z=n.RG8I),H===n.SHORT&&(Z=n.RG16I),H===n.INT&&(Z=n.RG32I)),A===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),H===n.UNSIGNED_INT&&(Z=n.RGB32UI),H===n.BYTE&&(Z=n.RGB8I),H===n.SHORT&&(Z=n.RGB16I),H===n.INT&&(Z=n.RGB32I)),A===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),H===n.UNSIGNED_INT&&(Z=n.RGBA32UI),H===n.BYTE&&(Z=n.RGBA8I),H===n.SHORT&&(Z=n.RGBA16I),H===n.INT&&(Z=n.RGBA32I)),A===n.RGB&&(H===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),A===n.RGBA){let Ct=Q?Rs:ne.getTransfer(J);H===n.FLOAT&&(Z=n.RGBA32F),H===n.HALF_FLOAT&&(Z=n.RGBA16F),H===n.UNSIGNED_BYTE&&(Z=Ct===le?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function w(L,A){let H;return L?A===null||A===zi||A===ss?H=n.DEPTH24_STENCIL8:A===wn?H=n.DEPTH32F_STENCIL8:A===Oi&&(H=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===zi||A===ss?H=n.DEPTH_COMPONENT24:A===wn?H=n.DEPTH_COMPONENT32F:A===Oi&&(H=n.DEPTH_COMPONENT16),H}function b(L,A){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==on&&L.minFilter!==Ie?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function T(L){let A=L.target;A.removeEventListener("dispose",T),M(A),A.isVideoTexture&&h.delete(A)}function E(L){let A=L.target;A.removeEventListener("dispose",E),_(A)}function M(L){let A=i.get(L);if(A.__webglInit===void 0)return;let H=L.source,J=f.get(H);if(J){let Q=J[A.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&v(L),Object.keys(J).length===0&&f.delete(H)}i.remove(L)}function v(L){let A=i.get(L);n.deleteTexture(A.__webglTexture);let H=L.source,J=f.get(H);delete J[A.__cacheKey],o.memory.textures--}function _(L){let A=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(A.__webglFramebuffer[J]))for(let Q=0;Q<A.__webglFramebuffer[J].length;Q++)n.deleteFramebuffer(A.__webglFramebuffer[J][Q]);else n.deleteFramebuffer(A.__webglFramebuffer[J]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[J])}else{if(Array.isArray(A.__webglFramebuffer))for(let J=0;J<A.__webglFramebuffer.length;J++)n.deleteFramebuffer(A.__webglFramebuffer[J]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let J=0;J<A.__webglColorRenderbuffer.length;J++)A.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[J]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let H=L.textures;for(let J=0,Q=H.length;J<Q;J++){let Z=i.get(H[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),o.memory.textures--),i.remove(H[J])}i.remove(L)}let C=0;function I(){C=0}function D(){let L=C;return L>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+r.maxTextures),C+=1,L}function U(L){let A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function z(L,A){let H=i.get(L);if(L.isVideoTexture&&Bt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&H.__version!==L.version){let J=L.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{N(H,L,A);return}}else L.isExternalTexture&&(H.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+A)}function F(L,A){let H=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&H.__version!==L.version){N(H,L,A);return}e.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+A)}function W(L,A){let H=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&H.__version!==L.version){N(H,L,A);return}e.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+A)}function G(L,A){let H=i.get(L);if(L.version>0&&H.__version!==L.version){X(H,L,A);return}e.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+A)}let j={[Pi]:n.REPEAT,[Ci]:n.CLAMP_TO_EDGE,[Ko]:n.MIRRORED_REPEAT},rt={[on]:n.NEAREST,[Wu]:n.NEAREST_MIPMAP_NEAREST,[js]:n.NEAREST_MIPMAP_LINEAR,[Ie]:n.LINEAR,[Ca]:n.LINEAR_MIPMAP_NEAREST,[Oe]:n.LINEAR_MIPMAP_LINEAR},ct={[Zu]:n.NEVER,[tf]:n.ALWAYS,[Ju]:n.LESS,[ro]:n.LEQUAL,[$u]:n.EQUAL,[Qu]:n.GEQUAL,[Ku]:n.GREATER,[ju]:n.NOTEQUAL};function Rt(L,A){if(A.type===wn&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===Ie||A.magFilter===Ca||A.magFilter===js||A.magFilter===Oe||A.minFilter===Ie||A.minFilter===Ca||A.minFilter===js||A.minFilter===Oe)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,j[A.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,j[A.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,j[A.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,rt[A.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,rt[A.minFilter]),A.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,ct[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===on||A.minFilter!==js&&A.minFilter!==Oe||A.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");n.texParameterf(L,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,r.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function Pt(L,A){let H=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",T));let J=A.source,Q=f.get(J);Q===void 0&&(Q={},f.set(J,Q));let Z=U(A);if(Z!==L.__cacheKey){Q[Z]===void 0&&(Q[Z]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,H=!0),Q[Z].usedTimes++;let Ct=Q[L.__cacheKey];Ct!==void 0&&(Q[L.__cacheKey].usedTimes--,Ct.usedTimes===0&&v(A)),L.__cacheKey=Z,L.__webglTexture=Q[Z].texture}return H}function Qt(L,A,H){return Math.floor(Math.floor(L/H)/A)}function Gt(L,A,H,J){let Z=L.updateRanges;if(Z.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,A.width,A.height,H,J,A.data);else{Z.sort((nt,_t)=>nt.start-_t.start);let Ct=0;for(let nt=1;nt<Z.length;nt++){let _t=Z[Ct],Nt=Z[nt],Et=_t.start+_t.count,pt=Qt(Nt.start,A.width,4),qt=Qt(_t.start,A.width,4);Nt.start<=Et+1&&pt===qt&&Qt(Nt.start+Nt.count-1,A.width,4)===pt?_t.count=Math.max(_t.count,Nt.start+Nt.count-_t.start):(++Ct,Z[Ct]=Nt)}Z.length=Ct+1;let lt=n.getParameter(n.UNPACK_ROW_LENGTH),Tt=n.getParameter(n.UNPACK_SKIP_PIXELS),At=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,A.width);for(let nt=0,_t=Z.length;nt<_t;nt++){let Nt=Z[nt],Et=Math.floor(Nt.start/4),pt=Math.ceil(Nt.count/4),qt=Et%A.width,O=Math.floor(Et/A.width),it=pt,ht=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,qt),n.pixelStorei(n.UNPACK_SKIP_ROWS,O),e.texSubImage2D(n.TEXTURE_2D,0,qt,O,it,ht,H,J,A.data)}L.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,lt),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Tt),n.pixelStorei(n.UNPACK_SKIP_ROWS,At)}}function N(L,A,H){let J=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&(J=n.TEXTURE_3D);let Q=Pt(L,A),Z=A.source;e.bindTexture(J,L.__webglTexture,n.TEXTURE0+H);let Ct=i.get(Z);if(Z.version!==Ct.__version||Q===!0){e.activeTexture(n.TEXTURE0+H);let lt=ne.getPrimaries(ne.workingColorSpace),Tt=A.colorSpace===mi?null:ne.getPrimaries(A.colorSpace),At=A.colorSpace===mi||lt===Tt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,At);let nt=x(A.image,!1,r.maxTextureSize);nt=Se(A,nt);let _t=s.convert(A.format,A.colorSpace),Nt=s.convert(A.type),Et=y(A.internalFormat,_t,Nt,A.colorSpace,A.isVideoTexture);Rt(J,A);let pt,qt=A.mipmaps,O=A.isVideoTexture!==!0,it=Ct.__version===void 0||Q===!0,ht=Z.dataReady,Mt=b(A,nt);if(A.isDepthTexture)Et=w(A.format===os,A.type),it&&(O?e.texStorage2D(n.TEXTURE_2D,1,Et,nt.width,nt.height):e.texImage2D(n.TEXTURE_2D,0,Et,nt.width,nt.height,0,_t,Nt,null));else if(A.isDataTexture)if(qt.length>0){O&&it&&e.texStorage2D(n.TEXTURE_2D,Mt,Et,qt[0].width,qt[0].height);for(let tt=0,$=qt.length;tt<$;tt++)pt=qt[tt],O?ht&&e.texSubImage2D(n.TEXTURE_2D,tt,0,0,pt.width,pt.height,_t,Nt,pt.data):e.texImage2D(n.TEXTURE_2D,tt,Et,pt.width,pt.height,0,_t,Nt,pt.data);A.generateMipmaps=!1}else O?(it&&e.texStorage2D(n.TEXTURE_2D,Mt,Et,nt.width,nt.height),ht&&Gt(A,nt,_t,Nt)):e.texImage2D(n.TEXTURE_2D,0,Et,nt.width,nt.height,0,_t,Nt,nt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){O&&it&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Mt,Et,qt[0].width,qt[0].height,nt.depth);for(let tt=0,$=qt.length;tt<$;tt++)if(pt=qt[tt],A.format!==Ee)if(_t!==null)if(O){if(ht)if(A.layerUpdates.size>0){let St=zc(pt.width,pt.height,A.format,A.type);for(let Wt of A.layerUpdates){let de=pt.data.subarray(Wt*St/pt.data.BYTES_PER_ELEMENT,(Wt+1)*St/pt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,tt,0,0,Wt,pt.width,pt.height,1,_t,de)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,tt,0,0,0,pt.width,pt.height,nt.depth,_t,pt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,tt,Et,pt.width,pt.height,nt.depth,0,pt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else O?ht&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,tt,0,0,0,pt.width,pt.height,nt.depth,_t,Nt,pt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,tt,Et,pt.width,pt.height,nt.depth,0,_t,Nt,pt.data)}else{O&&it&&e.texStorage2D(n.TEXTURE_2D,Mt,Et,qt[0].width,qt[0].height);for(let tt=0,$=qt.length;tt<$;tt++)pt=qt[tt],A.format!==Ee?_t!==null?O?ht&&e.compressedTexSubImage2D(n.TEXTURE_2D,tt,0,0,pt.width,pt.height,_t,pt.data):e.compressedTexImage2D(n.TEXTURE_2D,tt,Et,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?ht&&e.texSubImage2D(n.TEXTURE_2D,tt,0,0,pt.width,pt.height,_t,Nt,pt.data):e.texImage2D(n.TEXTURE_2D,tt,Et,pt.width,pt.height,0,_t,Nt,pt.data)}else if(A.isDataArrayTexture)if(O){if(it&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Mt,Et,nt.width,nt.height,nt.depth),ht)if(A.layerUpdates.size>0){let tt=zc(nt.width,nt.height,A.format,A.type);for(let $ of A.layerUpdates){let St=nt.data.subarray($*tt/nt.data.BYTES_PER_ELEMENT,($+1)*tt/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,$,nt.width,nt.height,1,_t,Nt,St)}A.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,_t,Nt,nt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Et,nt.width,nt.height,nt.depth,0,_t,Nt,nt.data);else if(A.isData3DTexture)O?(it&&e.texStorage3D(n.TEXTURE_3D,Mt,Et,nt.width,nt.height,nt.depth),ht&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,_t,Nt,nt.data)):e.texImage3D(n.TEXTURE_3D,0,Et,nt.width,nt.height,nt.depth,0,_t,Nt,nt.data);else if(A.isFramebufferTexture){if(it)if(O)e.texStorage2D(n.TEXTURE_2D,Mt,Et,nt.width,nt.height);else{let tt=nt.width,$=nt.height;for(let St=0;St<Mt;St++)e.texImage2D(n.TEXTURE_2D,St,Et,tt,$,0,_t,Nt,null),tt>>=1,$>>=1}}else if(qt.length>0){if(O&&it){let tt=we(qt[0]);e.texStorage2D(n.TEXTURE_2D,Mt,Et,tt.width,tt.height)}for(let tt=0,$=qt.length;tt<$;tt++)pt=qt[tt],O?ht&&e.texSubImage2D(n.TEXTURE_2D,tt,0,0,_t,Nt,pt):e.texImage2D(n.TEXTURE_2D,tt,Et,_t,Nt,pt);A.generateMipmaps=!1}else if(O){if(it){let tt=we(nt);e.texStorage2D(n.TEXTURE_2D,Mt,Et,tt.width,tt.height)}ht&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,_t,Nt,nt)}else e.texImage2D(n.TEXTURE_2D,0,Et,_t,Nt,nt);g(A)&&d(J),Ct.__version=Z.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function X(L,A,H){if(A.image.length!==6)return;let J=Pt(L,A),Q=A.source;e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+H);let Z=i.get(Q);if(Q.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+H);let Ct=ne.getPrimaries(ne.workingColorSpace),lt=A.colorSpace===mi?null:ne.getPrimaries(A.colorSpace),Tt=A.colorSpace===mi||Ct===lt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);let At=A.isCompressedTexture||A.image[0].isCompressedTexture,nt=A.image[0]&&A.image[0].isDataTexture,_t=[];for(let $=0;$<6;$++)!At&&!nt?_t[$]=x(A.image[$],!0,r.maxCubemapSize):_t[$]=nt?A.image[$].image:A.image[$],_t[$]=Se(A,_t[$]);let Nt=_t[0],Et=s.convert(A.format,A.colorSpace),pt=s.convert(A.type),qt=y(A.internalFormat,Et,pt,A.colorSpace),O=A.isVideoTexture!==!0,it=Z.__version===void 0||J===!0,ht=Q.dataReady,Mt=b(A,Nt);Rt(n.TEXTURE_CUBE_MAP,A);let tt;if(At){O&&it&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Mt,qt,Nt.width,Nt.height);for(let $=0;$<6;$++){tt=_t[$].mipmaps;for(let St=0;St<tt.length;St++){let Wt=tt[St];A.format!==Ee?Et!==null?O?ht&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St,0,0,Wt.width,Wt.height,Et,Wt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St,qt,Wt.width,Wt.height,0,Wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?ht&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St,0,0,Wt.width,Wt.height,Et,pt,Wt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St,qt,Wt.width,Wt.height,0,Et,pt,Wt.data)}}}else{if(tt=A.mipmaps,O&&it){tt.length>0&&Mt++;let $=we(_t[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Mt,qt,$.width,$.height)}for(let $=0;$<6;$++)if(nt){O?ht&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,_t[$].width,_t[$].height,Et,pt,_t[$].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,qt,_t[$].width,_t[$].height,0,Et,pt,_t[$].data);for(let St=0;St<tt.length;St++){let de=tt[St].image[$].image;O?ht&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St+1,0,0,de.width,de.height,Et,pt,de.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St+1,qt,de.width,de.height,0,Et,pt,de.data)}}else{O?ht&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,Et,pt,_t[$]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,qt,Et,pt,_t[$]);for(let St=0;St<tt.length;St++){let Wt=tt[St];O?ht&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St+1,0,0,Et,pt,Wt.image[$]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,St+1,qt,Et,pt,Wt.image[$])}}}g(A)&&d(n.TEXTURE_CUBE_MAP),Z.__version=Q.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function K(L,A,H,J,Q,Z){let Ct=s.convert(H.format,H.colorSpace),lt=s.convert(H.type),Tt=y(H.internalFormat,Ct,lt,H.colorSpace),At=i.get(A),nt=i.get(H);if(nt.__renderTarget=A,!At.__hasExternalTextures){let _t=Math.max(1,A.width>>Z),Nt=Math.max(1,A.height>>Z);Q===n.TEXTURE_3D||Q===n.TEXTURE_2D_ARRAY?e.texImage3D(Q,Z,Tt,_t,Nt,A.depth,0,Ct,lt,null):e.texImage2D(Q,Z,Tt,_t,Nt,0,Ct,lt,null)}e.bindFramebuffer(n.FRAMEBUFFER,L),dt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,Q,nt.__webglTexture,0,kt(A)):(Q===n.TEXTURE_2D||Q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,Q,nt.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ut(L,A,H){if(n.bindRenderbuffer(n.RENDERBUFFER,L),A.depthBuffer){let J=A.depthTexture,Q=J&&J.isDepthTexture?J.type:null,Z=w(A.stencilBuffer,Q),Ct=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=kt(A);dt(A)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,lt,Z,A.width,A.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,lt,Z,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Z,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,L)}else{let J=A.textures;for(let Q=0;Q<J.length;Q++){let Z=J[Q],Ct=s.convert(Z.format,Z.colorSpace),lt=s.convert(Z.type),Tt=y(Z.internalFormat,Ct,lt,Z.colorSpace),At=kt(A);H&&dt(A)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,At,Tt,A.width,A.height):dt(A)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At,Tt,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Tt,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function st(L,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(A.depthTexture);J.__renderTarget=A,(!J.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),z(A.depthTexture,0);let Q=J.__webglTexture,Z=kt(A);if(A.depthTexture.format===$r)dt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0);else if(A.depthTexture.format===os)dt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function at(L){let A=i.get(L),H=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){let J=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),J){let Q=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,J.removeEventListener("dispose",Q)};J.addEventListener("dispose",Q),A.__depthDisposeCallback=Q}A.__boundDepthTexture=J}if(L.depthTexture&&!A.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");let J=L.texture.mipmaps;J&&J.length>0?st(A.__webglFramebuffer[0],L):st(A.__webglFramebuffer,L)}else if(H){A.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[J]),A.__webglDepthbuffer[J]===void 0)A.__webglDepthbuffer[J]=n.createRenderbuffer(),ut(A.__webglDepthbuffer[J],L,!1);else{let Q=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=A.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,Z)}}else{let J=L.texture.mipmaps;if(J&&J.length>0?e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),ut(A.__webglDepthbuffer,L,!1);else{let Q=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,Z)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function mt(L,A,H){let J=i.get(L);A!==void 0&&K(J.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&at(L)}function P(L){let A=L.texture,H=i.get(L),J=i.get(A);L.addEventListener("dispose",E);let Q=L.textures,Z=L.isWebGLCubeRenderTarget===!0,Ct=Q.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=A.version,o.memory.textures++),Z){H.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(A.mipmaps&&A.mipmaps.length>0){H.__webglFramebuffer[lt]=[];for(let Tt=0;Tt<A.mipmaps.length;Tt++)H.__webglFramebuffer[lt][Tt]=n.createFramebuffer()}else H.__webglFramebuffer[lt]=n.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){H.__webglFramebuffer=[];for(let lt=0;lt<A.mipmaps.length;lt++)H.__webglFramebuffer[lt]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let lt=0,Tt=Q.length;lt<Tt;lt++){let At=i.get(Q[lt]);At.__webglTexture===void 0&&(At.__webglTexture=n.createTexture(),o.memory.textures++)}if(L.samples>0&&dt(L)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let lt=0;lt<Q.length;lt++){let Tt=Q[lt];H.__webglColorRenderbuffer[lt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[lt]);let At=s.convert(Tt.format,Tt.colorSpace),nt=s.convert(Tt.type),_t=y(Tt.internalFormat,At,nt,Tt.colorSpace,L.isXRRenderTarget===!0),Nt=kt(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,Nt,_t,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,H.__webglColorRenderbuffer[lt])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),ut(H.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Rt(n.TEXTURE_CUBE_MAP,A);for(let lt=0;lt<6;lt++)if(A.mipmaps&&A.mipmaps.length>0)for(let Tt=0;Tt<A.mipmaps.length;Tt++)K(H.__webglFramebuffer[lt][Tt],L,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Tt);else K(H.__webglFramebuffer[lt],L,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);g(A)&&d(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let lt=0,Tt=Q.length;lt<Tt;lt++){let At=Q[lt],nt=i.get(At),_t=n.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(_t=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(_t,nt.__webglTexture),Rt(_t,At),K(H.__webglFramebuffer,L,At,n.COLOR_ATTACHMENT0+lt,_t,0),g(At)&&d(_t)}e.unbindTexture()}else{let lt=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(lt=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(lt,J.__webglTexture),Rt(lt,A),A.mipmaps&&A.mipmaps.length>0)for(let Tt=0;Tt<A.mipmaps.length;Tt++)K(H.__webglFramebuffer[Tt],L,A,n.COLOR_ATTACHMENT0,lt,Tt);else K(H.__webglFramebuffer,L,A,n.COLOR_ATTACHMENT0,lt,0);g(A)&&d(lt),e.unbindTexture()}L.depthBuffer&&at(L)}function wt(L){let A=L.textures;for(let H=0,J=A.length;H<J;H++){let Q=A[H];if(g(Q)){let Z=S(L),Ct=i.get(Q).__webglTexture;e.bindTexture(Z,Ct),d(Z),e.unbindTexture()}}}let gt=[],xt=[];function ot(L){if(L.samples>0){if(dt(L)===!1){let A=L.textures,H=L.width,J=L.height,Q=n.COLOR_BUFFER_BIT,Z=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(L),lt=A.length>1;if(lt)for(let At=0;At<A.length;At++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer);let Tt=L.texture.mipmaps;Tt&&Tt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let At=0;At<A.length;At++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(Q|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(Q|=n.STENCIL_BUFFER_BIT)),lt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[At]);let nt=i.get(A[At]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,nt,0)}n.blitFramebuffer(0,0,H,J,0,0,H,J,Q,n.NEAREST),l===!0&&(gt.length=0,xt.length=0,gt.push(n.COLOR_ATTACHMENT0+At),L.depthBuffer&&L.resolveDepthBuffer===!1&&(gt.push(Z),xt.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,xt)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,gt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),lt)for(let At=0;At<A.length;At++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[At]);let nt=i.get(A[At]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+At,n.TEXTURE_2D,nt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let A=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function kt(L){return Math.min(r.maxSamples,L.samples)}function dt(L){let A=i.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Bt(L){let A=o.render.frame;h.get(L)!==A&&(h.set(L,A),L.update())}function Se(L,A){let H=L.colorSpace,J=L.format,Q=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||H!==sr&&H!==mi&&(ne.getTransfer(H)===le?(J!==Ee||Q!==Nn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),A}function we(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=I,this.setTexture2D=z,this.setTexture2DArray=F,this.setTexture3D=W,this.setTextureCube=G,this.rebindTextures=mt,this.setupRenderTarget=P,this.updateRenderTargetMipmap=wt,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=at,this.setupFrameBufferTexture=K,this.useMultisampledRTT=dt}function _1(n,t){function e(i,r=mi){let s,o=ne.getTransfer(r);if(i===Nn)return n.UNSIGNED_BYTE;if(i===Ia)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Pa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ic)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Pc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Cc)return n.BYTE;if(i===Rc)return n.SHORT;if(i===Oi)return n.UNSIGNED_SHORT;if(i===Ra)return n.INT;if(i===zi)return n.UNSIGNED_INT;if(i===wn)return n.FLOAT;if(i===rs)return n.HALF_FLOAT;if(i===Lc)return n.ALPHA;if(i===Dc)return n.RGB;if(i===Ee)return n.RGBA;if(i===$r)return n.DEPTH_COMPONENT;if(i===os)return n.DEPTH_STENCIL;if(i===pi)return n.RED;if(i===La)return n.RED_INTEGER;if(i===Qs)return n.RG;if(i===Da)return n.RG_INTEGER;if(i===Ua)return n.RGBA_INTEGER;if(i===to||i===eo||i===no||i===io)if(o===le)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===to)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===eo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===no)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===io)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===to)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===eo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===no)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===io)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Fa||i===Na||i===Ba||i===Oa)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Fa)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Na)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ba)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Oa)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===za||i===ka||i===Va)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===za||i===ka)return o===le?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Va)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ga||i===Ha||i===Wa||i===Xa||i===qa||i===Ya||i===Za||i===Ja||i===$a||i===Ka||i===ja||i===Qa||i===tl||i===el)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Ga)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ha)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Wa)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Xa)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qa)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ya)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Za)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ja)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===$a)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ka)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ja)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Qa)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===tl)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===el)return o===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===nl||i===il||i===rl)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===nl)return o===le?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===il)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===rl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===sl||i===ol||i===al||i===ll)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===sl)return s.COMPRESSED_RED_RGTC1_EXT;if(i===ol)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===al)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ll)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ss?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var y1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,jc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Hs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Zt({vertexShader:y1,fragmentShader:M1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new zt(new an(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Qc=class extends li{constructor(t,e){super();let i=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,p=null,m=null,x=typeof XRWebGLBinding<"u",g=new jc,d={},S=e.getContextAttributes(),y=null,w=null,b=[],T=[],E=new Vt,M=null,v=new Ze;v.viewport=new fe;let _=new Ze;_.viewport=new fe;let C=[v,_],I=new xa,D=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(N){let X=b[N];return X===void 0&&(X=new es,b[N]=X),X.getTargetRaySpace()},this.getControllerGrip=function(N){let X=b[N];return X===void 0&&(X=new es,b[N]=X),X.getGripSpace()},this.getHand=function(N){let X=b[N];return X===void 0&&(X=new es,b[N]=X),X.getHandSpace()};function z(N){let X=T.indexOf(N.inputSource);if(X===-1)return;let K=b[X];K!==void 0&&(K.update(N.inputSource,N.frame,c||o),K.dispatchEvent({type:N.type,data:N.inputSource}))}function F(){r.removeEventListener("select",z),r.removeEventListener("selectstart",z),r.removeEventListener("selectend",z),r.removeEventListener("squeeze",z),r.removeEventListener("squeezestart",z),r.removeEventListener("squeezeend",z),r.removeEventListener("end",F),r.removeEventListener("inputsourceschange",W);for(let N=0;N<b.length;N++){let X=T[N];X!==null&&(T[N]=null,b[N].disconnect(X))}D=null,U=null,g.reset();for(let N in d)delete d[N];t.setRenderTarget(y),p=null,f=null,u=null,r=null,w=null,Gt.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(N){s=N,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(N){a=N,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(N){c=N},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(r,e)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(N){if(r=N,r!==null){if(y=t.getRenderTarget(),r.addEventListener("select",z),r.addEventListener("selectstart",z),r.addEventListener("selectend",z),r.addEventListener("squeeze",z),r.addEventListener("squeezestart",z),r.addEventListener("squeezeend",z),r.addEventListener("end",F),r.addEventListener("inputsourceschange",W),S.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(E),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let K=null,ut=null,st=null;S.depth&&(st=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,K=S.stencil?os:$r,ut=S.stencil?ss:zi);let at={colorFormat:e.RGBA8,depthFormat:st,scaleFactor:s};u=this.getBinding(),f=u.createProjectionLayer(at),r.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),w=new Je(f.textureWidth,f.textureHeight,{format:Ee,type:Nn,depthTexture:new cr(f.textureWidth,f.textureHeight,ut,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let K={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,e,K),r.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Je(p.framebufferWidth,p.framebufferHeight,{format:Ee,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),Gt.setContext(r),Gt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(N){for(let X=0;X<N.removed.length;X++){let K=N.removed[X],ut=T.indexOf(K);ut>=0&&(T[ut]=null,b[ut].disconnect(K))}for(let X=0;X<N.added.length;X++){let K=N.added[X],ut=T.indexOf(K);if(ut===-1){for(let at=0;at<b.length;at++)if(at>=T.length){T.push(K),ut=at;break}else if(T[at]===null){T[at]=K,ut=at;break}if(ut===-1)break}let st=b[ut];st&&st.connect(K)}}let G=new B,j=new B;function rt(N,X,K){G.setFromMatrixPosition(X.matrixWorld),j.setFromMatrixPosition(K.matrixWorld);let ut=G.distanceTo(j),st=X.projectionMatrix.elements,at=K.projectionMatrix.elements,mt=st[14]/(st[10]-1),P=st[14]/(st[10]+1),wt=(st[9]+1)/st[5],gt=(st[9]-1)/st[5],xt=(st[8]-1)/st[0],ot=(at[8]+1)/at[0],kt=mt*xt,dt=mt*ot,Bt=ut/(-xt+ot),Se=Bt*-xt;if(X.matrixWorld.decompose(N.position,N.quaternion,N.scale),N.translateX(Se),N.translateZ(Bt),N.matrixWorld.compose(N.position,N.quaternion,N.scale),N.matrixWorldInverse.copy(N.matrixWorld).invert(),st[10]===-1)N.projectionMatrix.copy(X.projectionMatrix),N.projectionMatrixInverse.copy(X.projectionMatrixInverse);else{let we=mt+Bt,L=P+Bt,A=kt-Se,H=dt+(ut-Se),J=wt*P/L*we,Q=gt*P/L*we;N.projectionMatrix.makePerspective(A,H,J,Q,we,L),N.projectionMatrixInverse.copy(N.projectionMatrix).invert()}}function ct(N,X){X===null?N.matrixWorld.copy(N.matrix):N.matrixWorld.multiplyMatrices(X.matrixWorld,N.matrix),N.matrixWorldInverse.copy(N.matrixWorld).invert()}this.updateCamera=function(N){if(r===null)return;let X=N.near,K=N.far;g.texture!==null&&(g.depthNear>0&&(X=g.depthNear),g.depthFar>0&&(K=g.depthFar)),I.near=_.near=v.near=X,I.far=_.far=v.far=K,(D!==I.near||U!==I.far)&&(r.updateRenderState({depthNear:I.near,depthFar:I.far}),D=I.near,U=I.far),I.layers.mask=N.layers.mask|6,v.layers.mask=I.layers.mask&3,_.layers.mask=I.layers.mask&5;let ut=N.parent,st=I.cameras;ct(I,ut);for(let at=0;at<st.length;at++)ct(st[at],ut);st.length===2?rt(I,v,_):I.projectionMatrix.copy(v.projectionMatrix),Rt(N,I,ut)};function Rt(N,X,K){K===null?N.matrix.copy(X.matrixWorld):(N.matrix.copy(K.matrixWorld),N.matrix.invert(),N.matrix.multiply(X.matrixWorld)),N.matrix.decompose(N.position,N.quaternion,N.scale),N.updateMatrixWorld(!0),N.projectionMatrix.copy(X.projectionMatrix),N.projectionMatrixInverse.copy(X.projectionMatrixInverse),N.isPerspectiveCamera&&(N.fov=ta*2*Math.atan(1/N.projectionMatrix.elements[5]),N.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(N){l=N,f!==null&&(f.fixedFoveation=N),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=N)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function(N){return d[N]};let Pt=null;function Qt(N,X){if(h=X.getViewerPose(c||o),m=X,h!==null){let K=h.views;p!==null&&(t.setRenderTargetFramebuffer(w,p.framebuffer),t.setRenderTarget(w));let ut=!1;K.length!==I.cameras.length&&(I.cameras.length=0,ut=!0);for(let P=0;P<K.length;P++){let wt=K[P],gt=null;if(p!==null)gt=p.getViewport(wt);else{let ot=u.getViewSubImage(f,wt);gt=ot.viewport,P===0&&(t.setRenderTargetTextures(w,ot.colorTexture,ot.depthStencilTexture),t.setRenderTarget(w))}let xt=C[P];xt===void 0&&(xt=new Ze,xt.layers.enable(P),xt.viewport=new fe,C[P]=xt),xt.matrix.fromArray(wt.transform.matrix),xt.matrix.decompose(xt.position,xt.quaternion,xt.scale),xt.projectionMatrix.fromArray(wt.projectionMatrix),xt.projectionMatrixInverse.copy(xt.projectionMatrix).invert(),xt.viewport.set(gt.x,gt.y,gt.width,gt.height),P===0&&(I.matrix.copy(xt.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),ut===!0&&I.cameras.push(xt)}let st=r.enabledFeatures;if(st&&st.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let P=u.getDepthInformation(K[0]);P&&P.isValid&&P.texture&&g.init(P,r.renderState)}if(st&&st.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let P=0;P<K.length;P++){let wt=K[P].camera;if(wt){let gt=d[wt];gt||(gt=new Hs,d[wt]=gt);let xt=u.getCameraImage(wt);gt.sourceTexture=xt}}}}for(let K=0;K<b.length;K++){let ut=T[K],st=b[K];ut!==null&&st!==void 0&&st.update(ut,X,c||o)}Pt&&Pt(N,X),X.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:X}),m=null}let Gt=new Pf;Gt.setAnimationLoop(Qt),this.setAnimationLoop=function(N){Pt=N},this.dispose=function(){}}},xr=new Sn,b1=new oe;function S1(n,t){function e(g,d){g.matrixAutoUpdate===!0&&g.updateMatrix(),d.value.copy(g.matrix)}function i(g,d){d.color.getRGB(g.fogColor.value,Nc(n)),d.isFog?(g.fogNear.value=d.near,g.fogFar.value=d.far):d.isFogExp2&&(g.fogDensity.value=d.density)}function r(g,d,S,y,w){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(g,d):d.isMeshToonMaterial?(s(g,d),u(g,d)):d.isMeshPhongMaterial?(s(g,d),h(g,d)):d.isMeshStandardMaterial?(s(g,d),f(g,d),d.isMeshPhysicalMaterial&&p(g,d,w)):d.isMeshMatcapMaterial?(s(g,d),m(g,d)):d.isMeshDepthMaterial?s(g,d):d.isMeshDistanceMaterial?(s(g,d),x(g,d)):d.isMeshNormalMaterial?s(g,d):d.isLineBasicMaterial?(o(g,d),d.isLineDashedMaterial&&a(g,d)):d.isPointsMaterial?l(g,d,S,y):d.isSpriteMaterial?c(g,d):d.isShadowMaterial?(g.color.value.copy(d.color),g.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(g,d){g.opacity.value=d.opacity,d.color&&g.diffuse.value.copy(d.color),d.emissive&&g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.bumpMap&&(g.bumpMap.value=d.bumpMap,e(d.bumpMap,g.bumpMapTransform),g.bumpScale.value=d.bumpScale,d.side===Ge&&(g.bumpScale.value*=-1)),d.normalMap&&(g.normalMap.value=d.normalMap,e(d.normalMap,g.normalMapTransform),g.normalScale.value.copy(d.normalScale),d.side===Ge&&g.normalScale.value.negate()),d.displacementMap&&(g.displacementMap.value=d.displacementMap,e(d.displacementMap,g.displacementMapTransform),g.displacementScale.value=d.displacementScale,g.displacementBias.value=d.displacementBias),d.emissiveMap&&(g.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,g.emissiveMapTransform)),d.specularMap&&(g.specularMap.value=d.specularMap,e(d.specularMap,g.specularMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest);let S=t.get(d),y=S.envMap,w=S.envMapRotation;y&&(g.envMap.value=y,xr.copy(w),xr.x*=-1,xr.y*=-1,xr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(xr.y*=-1,xr.z*=-1),g.envMapRotation.value.setFromMatrix4(b1.makeRotationFromEuler(xr)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=d.reflectivity,g.ior.value=d.ior,g.refractionRatio.value=d.refractionRatio),d.lightMap&&(g.lightMap.value=d.lightMap,g.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,g.lightMapTransform)),d.aoMap&&(g.aoMap.value=d.aoMap,g.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,g.aoMapTransform))}function o(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform))}function a(g,d){g.dashSize.value=d.dashSize,g.totalSize.value=d.dashSize+d.gapSize,g.scale.value=d.scale}function l(g,d,S,y){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.size.value=d.size*S,g.scale.value=y*.5,d.map&&(g.map.value=d.map,e(d.map,g.uvTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function c(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.rotation.value=d.rotation,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function h(g,d){g.specular.value.copy(d.specular),g.shininess.value=Math.max(d.shininess,1e-4)}function u(g,d){d.gradientMap&&(g.gradientMap.value=d.gradientMap)}function f(g,d){g.metalness.value=d.metalness,d.metalnessMap&&(g.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,g.metalnessMapTransform)),g.roughness.value=d.roughness,d.roughnessMap&&(g.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,g.roughnessMapTransform)),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)}function p(g,d,S){g.ior.value=d.ior,d.sheen>0&&(g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),g.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(g.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,g.sheenColorMapTransform)),d.sheenRoughnessMap&&(g.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,g.sheenRoughnessMapTransform))),d.clearcoat>0&&(g.clearcoat.value=d.clearcoat,g.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(g.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,g.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(g.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Ge&&g.clearcoatNormalScale.value.negate())),d.dispersion>0&&(g.dispersion.value=d.dispersion),d.iridescence>0&&(g.iridescence.value=d.iridescence,g.iridescenceIOR.value=d.iridescenceIOR,g.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(g.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,g.iridescenceMapTransform)),d.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),d.transmission>0&&(g.transmission.value=d.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),d.transmissionMap&&(g.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,g.transmissionMapTransform)),g.thickness.value=d.thickness,d.thicknessMap&&(g.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=d.attenuationDistance,g.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(g.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(g.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=d.specularIntensity,g.specularColor.value.copy(d.specularColor),d.specularColorMap&&(g.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,g.specularColorMapTransform)),d.specularIntensityMap&&(g.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,d){d.matcap&&(g.matcap.value=d.matcap)}function x(g,d){let S=t.get(d).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function w1(n,t,e,i){let r={},s={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,y){let w=y.program;i.uniformBlockBinding(S,w)}function c(S,y){let w=r[S.id];w===void 0&&(m(S),w=h(S),r[S.id]=w,S.addEventListener("dispose",g));let b=y.program;i.updateUBOMapping(S,b);let T=t.render.frame;s[S.id]!==T&&(f(S),s[S.id]=T)}function h(S){let y=u();S.__bindingPointIndex=y;let w=n.createBuffer(),b=S.__size,T=S.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,b,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,w),w}function u(){for(let S=0;S<a;S++)if(o.indexOf(S)===-1)return o.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(S){let y=r[S.id],w=S.uniforms,b=S.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let T=0,E=w.length;T<E;T++){let M=Array.isArray(w[T])?w[T]:[w[T]];for(let v=0,_=M.length;v<_;v++){let C=M[v];if(p(C,T,v,b)===!0){let I=C.__offset,D=Array.isArray(C.value)?C.value:[C.value],U=0;for(let z=0;z<D.length;z++){let F=D[z],W=x(F);typeof F=="number"||typeof F=="boolean"?(C.__data[0]=F,n.bufferSubData(n.UNIFORM_BUFFER,I+U,C.__data)):F.isMatrix3?(C.__data[0]=F.elements[0],C.__data[1]=F.elements[1],C.__data[2]=F.elements[2],C.__data[3]=0,C.__data[4]=F.elements[3],C.__data[5]=F.elements[4],C.__data[6]=F.elements[5],C.__data[7]=0,C.__data[8]=F.elements[6],C.__data[9]=F.elements[7],C.__data[10]=F.elements[8],C.__data[11]=0):(F.toArray(C.__data,U),U+=W.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,I,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(S,y,w,b){let T=S.value,E=y+"_"+w;if(b[E]===void 0)return typeof T=="number"||typeof T=="boolean"?b[E]=T:b[E]=T.clone(),!0;{let M=b[E];if(typeof T=="number"||typeof T=="boolean"){if(M!==T)return b[E]=T,!0}else if(M.equals(T)===!1)return M.copy(T),!0}return!1}function m(S){let y=S.uniforms,w=0,b=16;for(let E=0,M=y.length;E<M;E++){let v=Array.isArray(y[E])?y[E]:[y[E]];for(let _=0,C=v.length;_<C;_++){let I=v[_],D=Array.isArray(I.value)?I.value:[I.value];for(let U=0,z=D.length;U<z;U++){let F=D[U],W=x(F),G=w%b,j=G%W.boundary,rt=G+j;w+=j,rt!==0&&b-rt<W.storage&&(w+=b-rt),I.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=w,w+=W.storage}}}let T=w%b;return T>0&&(w+=b-T),S.__size=w,S.__cache={},this}function x(S){let y={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(y.boundary=4,y.storage=4):S.isVector2?(y.boundary=8,y.storage=8):S.isVector3||S.isColor?(y.boundary=16,y.storage=12):S.isVector4?(y.boundary=16,y.storage=16):S.isMatrix3?(y.boundary=48,y.storage=48):S.isMatrix4?(y.boundary=64,y.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),y}function g(S){let y=S.target;y.removeEventListener("dispose",g);let w=o.indexOf(y.__bindingPointIndex);o.splice(w,1),n.deleteBuffer(r[y.id]),delete r[y.id],delete s[y.id]}function d(){for(let S in r)n.deleteBuffer(r[S]);o=[],r={},s={}}return{bind:l,update:c,dispose:d}}var pl=class{constructor(t={}){let{canvas:e=ef(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,d=null,S=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,b=!1;this._outputColorSpace=en;let T=0,E=0,M=null,v=-1,_=null,C=new fe,I=new fe,D=null,U=new Ut(0),z=0,F=e.width,W=e.height,G=1,j=null,rt=null,ct=new fe(0,0,F,W),Rt=new fe(0,0,F,W),Pt=!1,Qt=new Ui,Gt=!1,N=!1,X=new oe,K=new B,ut=new fe,st={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},at=!1;function mt(){return M===null?G:1}let P=i;function wt(R,k){return e.getContext(R,k)}try{let R={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",ht,!1),e.addEventListener("webglcontextrestored",Mt,!1),e.addEventListener("webglcontextcreationerror",tt,!1),P===null){let k="webgl2";if(P=wt(k,R),P===null)throw wt(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let gt,xt,ot,kt,dt,Bt,Se,we,L,A,H,J,Q,Z,Ct,lt,Tt,At,nt,_t,Nt,Et,pt,qt;function O(){gt=new G0(P),gt.init(),Et=new _1(P,gt),xt=new F0(P,gt,t,Et),ot=new x1(P,gt),xt.reversedDepthBuffer&&f&&ot.buffers.depth.setReversed(!0),kt=new X0(P),dt=new r1,Bt=new v1(P,gt,ot,dt,xt,Et,kt),Se=new B0(w),we=new V0(w),L=new Kp(P),pt=new D0(P,L),A=new H0(P,L,kt,pt),H=new Y0(P,A,L,kt),nt=new q0(P,xt,Bt),lt=new N0(dt),J=new i1(w,Se,we,gt,xt,pt,lt),Q=new S1(w,dt),Z=new o1,Ct=new f1(gt),At=new L0(w,Se,we,ot,H,p,l),Tt=new m1(w,H,xt),qt=new w1(P,kt,xt,ot),_t=new U0(P,gt,kt),Nt=new W0(P,gt,kt),kt.programs=J.programs,w.capabilities=xt,w.extensions=gt,w.properties=dt,w.renderLists=Z,w.shadowMap=Tt,w.state=ot,w.info=kt}O();let it=new Qc(w,P);this.xr=it,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let R=gt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=gt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(R){R!==void 0&&(G=R,this.setSize(F,W,!1))},this.getSize=function(R){return R.set(F,W)},this.setSize=function(R,k,q=!0){if(it.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=R,W=k,e.width=Math.floor(R*G),e.height=Math.floor(k*G),q===!0&&(e.style.width=R+"px",e.style.height=k+"px"),this.setViewport(0,0,R,k)},this.getDrawingBufferSize=function(R){return R.set(F*G,W*G).floor()},this.setDrawingBufferSize=function(R,k,q){F=R,W=k,G=q,e.width=Math.floor(R*q),e.height=Math.floor(k*q),this.setViewport(0,0,R,k)},this.getCurrentViewport=function(R){return R.copy(C)},this.getViewport=function(R){return R.copy(ct)},this.setViewport=function(R,k,q,Y){R.isVector4?ct.set(R.x,R.y,R.z,R.w):ct.set(R,k,q,Y),ot.viewport(C.copy(ct).multiplyScalar(G).round())},this.getScissor=function(R){return R.copy(Rt)},this.setScissor=function(R,k,q,Y){R.isVector4?Rt.set(R.x,R.y,R.z,R.w):Rt.set(R,k,q,Y),ot.scissor(I.copy(Rt).multiplyScalar(G).round())},this.getScissorTest=function(){return Pt},this.setScissorTest=function(R){ot.setScissorTest(Pt=R)},this.setOpaqueSort=function(R){j=R},this.setTransparentSort=function(R){rt=R},this.getClearColor=function(R){return R.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor(...arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha(...arguments)},this.clear=function(R=!0,k=!0,q=!0){let Y=0;if(R){let V=!1;if(M!==null){let et=M.texture.format;V=et===Ua||et===Da||et===La}if(V){let et=M.texture.type,vt=et===Nn||et===zi||et===Oi||et===ss||et===Ia||et===Pa,bt=At.getClearColor(),yt=At.getClearAlpha(),Ft=bt.r,Ot=bt.g,It=bt.b;vt?(m[0]=Ft,m[1]=Ot,m[2]=It,m[3]=yt,P.clearBufferuiv(P.COLOR,0,m)):(x[0]=Ft,x[1]=Ot,x[2]=It,x[3]=yt,P.clearBufferiv(P.COLOR,0,x))}else Y|=P.COLOR_BUFFER_BIT}k&&(Y|=P.DEPTH_BUFFER_BIT),q&&(Y|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ht,!1),e.removeEventListener("webglcontextrestored",Mt,!1),e.removeEventListener("webglcontextcreationerror",tt,!1),At.dispose(),Z.dispose(),Ct.dispose(),dt.dispose(),Se.dispose(),we.dispose(),H.dispose(),pt.dispose(),qt.dispose(),J.dispose(),it.dispose(),it.removeEventListener("sessionstart",kn),it.removeEventListener("sessionend",Fh),Yi.stop()};function ht(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function Mt(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let R=kt.autoReset,k=Tt.enabled,q=Tt.autoUpdate,Y=Tt.needsUpdate,V=Tt.type;O(),kt.autoReset=R,Tt.enabled=k,Tt.autoUpdate=q,Tt.needsUpdate=Y,Tt.type=V}function tt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function $(R){let k=R.target;k.removeEventListener("dispose",$),St(k)}function St(R){Wt(R),dt.remove(R)}function Wt(R){let k=dt.get(R).programs;k!==void 0&&(k.forEach(function(q){J.releaseProgram(q)}),R.isShaderMaterial&&J.releaseShaderCache(R))}this.renderBufferDirect=function(R,k,q,Y,V,et){k===null&&(k=st);let vt=V.isMesh&&V.matrixWorld.determinant()<0,bt=sp(R,k,q,Y,V);ot.setMaterial(Y,vt);let yt=q.index,Ft=1;if(Y.wireframe===!0){if(yt=A.getWireframeAttribute(q),yt===void 0)return;Ft=2}let Ot=q.drawRange,It=q.attributes.position,Kt=Ot.start*Ft,ce=(Ot.start+Ot.count)*Ft;et!==null&&(Kt=Math.max(Kt,et.start*Ft),ce=Math.min(ce,(et.start+et.count)*Ft)),yt!==null?(Kt=Math.max(Kt,0),ce=Math.min(ce,yt.count)):It!=null&&(Kt=Math.max(Kt,0),ce=Math.min(ce,It.count));let be=ce-Kt;if(be<0||be===1/0)return;pt.setup(V,Y,bt,q,yt);let me,ue=_t;if(yt!==null&&(me=L.get(yt),ue=Nt,ue.setIndex(me)),V.isMesh)Y.wireframe===!0?(ot.setLineWidth(Y.wireframeLinewidth*mt()),ue.setMode(P.LINES)):ue.setMode(P.TRIANGLES);else if(V.isLine){let Dt=Y.linewidth;Dt===void 0&&(Dt=1),ot.setLineWidth(Dt*mt()),V.isLineSegments?ue.setMode(P.LINES):V.isLineLoop?ue.setMode(P.LINE_LOOP):ue.setMode(P.LINE_STRIP)}else V.isPoints?ue.setMode(P.POINTS):V.isSprite&&ue.setMode(P.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)Kr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ue.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(gt.get("WEBGL_multi_draw"))ue.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Dt=V._multiDrawStarts,ye=V._multiDrawCounts,re=V._multiDrawCount,hn=yt?L.get(yt).bytesPerElement:1,Rr=dt.get(Y).currentProgram.getUniforms();for(let un=0;un<re;un++)Rr.setValue(P,"_gl_DrawID",un),ue.render(Dt[un]/hn,ye[un])}else if(V.isInstancedMesh)ue.renderInstances(Kt,be,V.count);else if(q.isInstancedBufferGeometry){let Dt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,ye=Math.min(q.instanceCount,Dt);ue.renderInstances(Kt,be,ye)}else ue.render(Kt,be)};function de(R,k,q){R.transparent===!0&&R.side===Jt&&R.forceSinglePass===!1?(R.side=Ge,R.needsUpdate=!0,yo(R,k,q),R.side=pn,R.needsUpdate=!0,yo(R,k,q),R.side=Jt):yo(R,k,q)}this.compile=function(R,k,q=null){q===null&&(q=R),d=Ct.get(q),d.init(k),y.push(d),q.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),R!==q&&R.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),d.setupLights();let Y=new Set;return R.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let et=V.material;if(et)if(Array.isArray(et))for(let vt=0;vt<et.length;vt++){let bt=et[vt];de(bt,q,V),Y.add(bt)}else de(et,q,V),Y.add(et)}),d=y.pop(),Y},this.compileAsync=function(R,k,q=null){let Y=this.compile(R,k,q);return new Promise(V=>{function et(){if(Y.forEach(function(vt){dt.get(vt).currentProgram.isReady()&&Y.delete(vt)}),Y.size===0){V(R);return}setTimeout(et,10)}gt.get("KHR_parallel_shader_compile")!==null?et():setTimeout(et,10)})};let se=null;function ti(R){se&&se(R)}function kn(){Yi.stop()}function Fh(){Yi.start()}let Yi=new Pf;Yi.setAnimationLoop(ti),typeof self<"u"&&Yi.setContext(self),this.setAnimationLoop=function(R){se=R,it.setAnimationLoop(R),R===null?Yi.stop():Yi.start()},it.addEventListener("sessionstart",kn),it.addEventListener("sessionend",Fh),this.render=function(R,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(it.cameraAutoUpdate===!0&&it.updateCamera(k),k=it.getCamera()),R.isScene===!0&&R.onBeforeRender(w,R,k,M),d=Ct.get(R,y.length),d.init(k),y.push(d),X.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Qt.setFromProjectionMatrix(X,Pn,k.reversedDepth),N=this.localClippingEnabled,Gt=lt.init(this.clippingPlanes,N),g=Z.get(R,S.length),g.init(),S.push(g),it.enabled===!0&&it.isPresenting===!0){let et=w.xr.getDepthSensingMesh();et!==null&&zl(et,k,-1/0,w.sortObjects)}zl(R,k,0,w.sortObjects),g.finish(),w.sortObjects===!0&&g.sort(j,rt),at=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,at&&At.addToRenderList(g,R),this.info.render.frame++,Gt===!0&&lt.beginShadows();let q=d.state.shadowsArray;Tt.render(q,R,k),Gt===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();let Y=g.opaque,V=g.transmissive;if(d.setupLights(),k.isArrayCamera){let et=k.cameras;if(V.length>0)for(let vt=0,bt=et.length;vt<bt;vt++){let yt=et[vt];Bh(Y,V,R,yt)}at&&At.render(R);for(let vt=0,bt=et.length;vt<bt;vt++){let yt=et[vt];Nh(g,R,yt,yt.viewport)}}else V.length>0&&Bh(Y,V,R,k),at&&At.render(R),Nh(g,R,k);M!==null&&E===0&&(Bt.updateMultisampleRenderTarget(M),Bt.updateRenderTargetMipmap(M)),R.isScene===!0&&R.onAfterRender(w,R,k),pt.resetDefaultState(),v=-1,_=null,y.pop(),y.length>0?(d=y[y.length-1],Gt===!0&&lt.setGlobalState(w.clippingPlanes,d.state.camera)):d=null,S.pop(),S.length>0?g=S[S.length-1]:g=null};function zl(R,k,q,Y){if(R.visible===!1)return;if(R.layers.test(k.layers)){if(R.isGroup)q=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(k);else if(R.isLight)d.pushLight(R),R.castShadow&&d.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||Qt.intersectsSprite(R)){Y&&ut.setFromMatrixPosition(R.matrixWorld).applyMatrix4(X);let vt=H.update(R),bt=R.material;bt.visible&&g.push(R,vt,bt,q,ut.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||Qt.intersectsObject(R))){let vt=H.update(R),bt=R.material;if(Y&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ut.copy(R.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),ut.copy(vt.boundingSphere.center)),ut.applyMatrix4(R.matrixWorld).applyMatrix4(X)),Array.isArray(bt)){let yt=vt.groups;for(let Ft=0,Ot=yt.length;Ft<Ot;Ft++){let It=yt[Ft],Kt=bt[It.materialIndex];Kt&&Kt.visible&&g.push(R,vt,Kt,q,ut.z,It)}}else bt.visible&&g.push(R,vt,bt,q,ut.z,null)}}let et=R.children;for(let vt=0,bt=et.length;vt<bt;vt++)zl(et[vt],k,q,Y)}function Nh(R,k,q,Y){let V=R.opaque,et=R.transmissive,vt=R.transparent;d.setupLightsView(q),Gt===!0&&lt.setGlobalState(w.clippingPlanes,q),Y&&ot.viewport(C.copy(Y)),V.length>0&&_o(V,k,q),et.length>0&&_o(et,k,q),vt.length>0&&_o(vt,k,q),ot.buffers.depth.setTest(!0),ot.buffers.depth.setMask(!0),ot.buffers.color.setMask(!0),ot.setPolygonOffset(!1)}function Bh(R,k,q,Y){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[Y.id]===void 0&&(d.state.transmissionRenderTarget[Y.id]=new Je(1,1,{generateMipmaps:!0,type:gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float")?rs:Nn,minFilter:Oe,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let et=d.state.transmissionRenderTarget[Y.id],vt=Y.viewport||C;et.setSize(vt.z*w.transmissionResolutionScale,vt.w*w.transmissionResolutionScale);let bt=w.getRenderTarget(),yt=w.getActiveCubeFace(),Ft=w.getActiveMipmapLevel();w.setRenderTarget(et),w.getClearColor(U),z=w.getClearAlpha(),z<1&&w.setClearColor(16777215,.5),w.clear(),at&&At.render(q);let Ot=w.toneMapping;w.toneMapping=di;let It=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),d.setupLightsView(Y),Gt===!0&&lt.setGlobalState(w.clippingPlanes,Y),_o(R,q,Y),Bt.updateMultisampleRenderTarget(et),Bt.updateRenderTargetMipmap(et),gt.has("WEBGL_multisampled_render_to_texture")===!1){let Kt=!1;for(let ce=0,be=k.length;ce<be;ce++){let me=k[ce],ue=me.object,Dt=me.geometry,ye=me.material,re=me.group;if(ye.side===Jt&&ue.layers.test(Y.layers)){let hn=ye.side;ye.side=Ge,ye.needsUpdate=!0,Oh(ue,q,Y,Dt,ye,re),ye.side=hn,ye.needsUpdate=!0,Kt=!0}}Kt===!0&&(Bt.updateMultisampleRenderTarget(et),Bt.updateRenderTargetMipmap(et))}w.setRenderTarget(bt,yt,Ft),w.setClearColor(U,z),It!==void 0&&(Y.viewport=It),w.toneMapping=Ot}function _o(R,k,q){let Y=k.isScene===!0?k.overrideMaterial:null;for(let V=0,et=R.length;V<et;V++){let vt=R[V],bt=vt.object,yt=vt.geometry,Ft=vt.group,Ot=vt.material;Ot.allowOverride===!0&&Y!==null&&(Ot=Y),bt.layers.test(q.layers)&&Oh(bt,k,q,yt,Ot,Ft)}}function Oh(R,k,q,Y,V,et){R.onBeforeRender(w,k,q,Y,V,et),R.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),V.onBeforeRender(w,k,q,Y,R,et),V.transparent===!0&&V.side===Jt&&V.forceSinglePass===!1?(V.side=Ge,V.needsUpdate=!0,w.renderBufferDirect(q,k,Y,V,R,et),V.side=pn,V.needsUpdate=!0,w.renderBufferDirect(q,k,Y,V,R,et),V.side=Jt):w.renderBufferDirect(q,k,Y,V,R,et),R.onAfterRender(w,k,q,Y,V,et)}function yo(R,k,q){k.isScene!==!0&&(k=st);let Y=dt.get(R),V=d.state.lights,et=d.state.shadowsArray,vt=V.state.version,bt=J.getParameters(R,V.state,et,k,q),yt=J.getProgramCacheKey(bt),Ft=Y.programs;Y.environment=R.isMeshStandardMaterial?k.environment:null,Y.fog=k.fog,Y.envMap=(R.isMeshStandardMaterial?we:Se).get(R.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&R.envMap===null?k.environmentRotation:R.envMapRotation,Ft===void 0&&(R.addEventListener("dispose",$),Ft=new Map,Y.programs=Ft);let Ot=Ft.get(yt);if(Ot!==void 0){if(Y.currentProgram===Ot&&Y.lightsStateVersion===vt)return kh(R,bt),Ot}else bt.uniforms=J.getUniforms(R),R.onBeforeCompile(bt,w),Ot=J.acquireProgram(bt,yt),Ft.set(yt,Ot),Y.uniforms=bt.uniforms;let It=Y.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(It.clippingPlanes=lt.uniform),kh(R,bt),Y.needsLights=ap(R),Y.lightsStateVersion=vt,Y.needsLights&&(It.ambientLightColor.value=V.state.ambient,It.lightProbe.value=V.state.probe,It.directionalLights.value=V.state.directional,It.directionalLightShadows.value=V.state.directionalShadow,It.spotLights.value=V.state.spot,It.spotLightShadows.value=V.state.spotShadow,It.rectAreaLights.value=V.state.rectArea,It.ltc_1.value=V.state.rectAreaLTC1,It.ltc_2.value=V.state.rectAreaLTC2,It.pointLights.value=V.state.point,It.pointLightShadows.value=V.state.pointShadow,It.hemisphereLights.value=V.state.hemi,It.directionalShadowMap.value=V.state.directionalShadowMap,It.directionalShadowMatrix.value=V.state.directionalShadowMatrix,It.spotShadowMap.value=V.state.spotShadowMap,It.spotLightMatrix.value=V.state.spotLightMatrix,It.spotLightMap.value=V.state.spotLightMap,It.pointShadowMap.value=V.state.pointShadowMap,It.pointShadowMatrix.value=V.state.pointShadowMatrix),Y.currentProgram=Ot,Y.uniformsList=null,Ot}function zh(R){if(R.uniformsList===null){let k=R.currentProgram.getUniforms();R.uniformsList=cs.seqWithValue(k.seq,R.uniforms)}return R.uniformsList}function kh(R,k){let q=dt.get(R);q.outputColorSpace=k.outputColorSpace,q.batching=k.batching,q.batchingColor=k.batchingColor,q.instancing=k.instancing,q.instancingColor=k.instancingColor,q.instancingMorph=k.instancingMorph,q.skinning=k.skinning,q.morphTargets=k.morphTargets,q.morphNormals=k.morphNormals,q.morphColors=k.morphColors,q.morphTargetsCount=k.morphTargetsCount,q.numClippingPlanes=k.numClippingPlanes,q.numIntersection=k.numClipIntersection,q.vertexAlphas=k.vertexAlphas,q.vertexTangents=k.vertexTangents,q.toneMapping=k.toneMapping}function sp(R,k,q,Y,V){k.isScene!==!0&&(k=st),Bt.resetTextureUnits();let et=k.fog,vt=Y.isMeshStandardMaterial?k.environment:null,bt=M===null?w.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:sr,yt=(Y.isMeshStandardMaterial?we:Se).get(Y.envMap||vt),Ft=Y.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Ot=!!q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),It=!!q.morphAttributes.position,Kt=!!q.morphAttributes.normal,ce=!!q.morphAttributes.color,be=di;Y.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(be=w.toneMapping);let me=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ue=me!==void 0?me.length:0,Dt=dt.get(Y),ye=d.state.lights;if(Gt===!0&&(N===!0||R!==_)){let Qe=R===_&&Y.id===v;lt.setState(Y,R,Qe)}let re=!1;Y.version===Dt.__version?(Dt.needsLights&&Dt.lightsStateVersion!==ye.state.version||Dt.outputColorSpace!==bt||V.isBatchedMesh&&Dt.batching===!1||!V.isBatchedMesh&&Dt.batching===!0||V.isBatchedMesh&&Dt.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Dt.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Dt.instancing===!1||!V.isInstancedMesh&&Dt.instancing===!0||V.isSkinnedMesh&&Dt.skinning===!1||!V.isSkinnedMesh&&Dt.skinning===!0||V.isInstancedMesh&&Dt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Dt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Dt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Dt.instancingMorph===!1&&V.morphTexture!==null||Dt.envMap!==yt||Y.fog===!0&&Dt.fog!==et||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==lt.numPlanes||Dt.numIntersection!==lt.numIntersection)||Dt.vertexAlphas!==Ft||Dt.vertexTangents!==Ot||Dt.morphTargets!==It||Dt.morphNormals!==Kt||Dt.morphColors!==ce||Dt.toneMapping!==be||Dt.morphTargetsCount!==ue)&&(re=!0):(re=!0,Dt.__version=Y.version);let hn=Dt.currentProgram;re===!0&&(hn=yo(Y,k,V));let Rr=!1,un=!1,ys=!1,Me=hn.getUniforms(),_n=Dt.uniforms;if(ot.useProgram(hn.program)&&(Rr=!0,un=!0,ys=!0),Y.id!==v&&(v=Y.id,un=!0),Rr||_!==R){ot.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Me.setValue(P,"projectionMatrix",R.projectionMatrix),Me.setValue(P,"viewMatrix",R.matrixWorldInverse);let sn=Me.map.cameraPosition;sn!==void 0&&sn.setValue(P,K.setFromMatrixPosition(R.matrixWorld)),xt.logarithmicDepthBuffer&&Me.setValue(P,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&Me.setValue(P,"isOrthographic",R.isOrthographicCamera===!0),_!==R&&(_=R,un=!0,ys=!0)}if(V.isSkinnedMesh){Me.setOptional(P,V,"bindMatrix"),Me.setOptional(P,V,"bindMatrixInverse");let Qe=V.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),Me.setValue(P,"boneTexture",Qe.boneTexture,Bt))}V.isBatchedMesh&&(Me.setOptional(P,V,"batchingTexture"),Me.setValue(P,"batchingTexture",V._matricesTexture,Bt),Me.setOptional(P,V,"batchingIdTexture"),Me.setValue(P,"batchingIdTexture",V._indirectTexture,Bt),Me.setOptional(P,V,"batchingColorTexture"),V._colorsTexture!==null&&Me.setValue(P,"batchingColorTexture",V._colorsTexture,Bt));let yn=q.morphAttributes;if((yn.position!==void 0||yn.normal!==void 0||yn.color!==void 0)&&nt.update(V,q,hn),(un||Dt.receiveShadow!==V.receiveShadow)&&(Dt.receiveShadow=V.receiveShadow,Me.setValue(P,"receiveShadow",V.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(_n.envMap.value=yt,_n.flipEnvMap.value=yt.isCubeTexture&&yt.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&k.environment!==null&&(_n.envMapIntensity.value=k.environmentIntensity),un&&(Me.setValue(P,"toneMappingExposure",w.toneMappingExposure),Dt.needsLights&&op(_n,ys),et&&Y.fog===!0&&Q.refreshFogUniforms(_n,et),Q.refreshMaterialUniforms(_n,Y,G,W,d.state.transmissionRenderTarget[R.id]),cs.upload(P,zh(Dt),_n,Bt)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(cs.upload(P,zh(Dt),_n,Bt),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&Me.setValue(P,"center",V.center),Me.setValue(P,"modelViewMatrix",V.modelViewMatrix),Me.setValue(P,"normalMatrix",V.normalMatrix),Me.setValue(P,"modelMatrix",V.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){let Qe=Y.uniformsGroups;for(let sn=0,kl=Qe.length;sn<kl;sn++){let Zi=Qe[sn];qt.update(Zi,hn),qt.bind(Zi,hn)}}return hn}function op(R,k){R.ambientLightColor.needsUpdate=k,R.lightProbe.needsUpdate=k,R.directionalLights.needsUpdate=k,R.directionalLightShadows.needsUpdate=k,R.pointLights.needsUpdate=k,R.pointLightShadows.needsUpdate=k,R.spotLights.needsUpdate=k,R.spotLightShadows.needsUpdate=k,R.rectAreaLights.needsUpdate=k,R.hemisphereLights.needsUpdate=k}function ap(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(R,k,q){let Y=dt.get(R);Y.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),dt.get(R.texture).__webglTexture=k,dt.get(R.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:q,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,k){let q=dt.get(R);q.__webglFramebuffer=k,q.__useDefaultFramebuffer=k===void 0};let lp=P.createFramebuffer();this.setRenderTarget=function(R,k=0,q=0){M=R,T=k,E=q;let Y=!0,V=null,et=!1,vt=!1;if(R){let yt=dt.get(R);if(yt.__useDefaultFramebuffer!==void 0)ot.bindFramebuffer(P.FRAMEBUFFER,null),Y=!1;else if(yt.__webglFramebuffer===void 0)Bt.setupRenderTarget(R);else if(yt.__hasExternalTextures)Bt.rebindTextures(R,dt.get(R.texture).__webglTexture,dt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let It=R.depthTexture;if(yt.__boundDepthTexture!==It){if(It!==null&&dt.has(It)&&(R.width!==It.image.width||R.height!==It.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Bt.setupDepthRenderbuffer(R)}}let Ft=R.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(vt=!0);let Ot=dt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Ot[k])?V=Ot[k][q]:V=Ot[k],et=!0):R.samples>0&&Bt.useMultisampledRTT(R)===!1?V=dt.get(R).__webglMultisampledFramebuffer:Array.isArray(Ot)?V=Ot[q]:V=Ot,C.copy(R.viewport),I.copy(R.scissor),D=R.scissorTest}else C.copy(ct).multiplyScalar(G).floor(),I.copy(Rt).multiplyScalar(G).floor(),D=Pt;if(q!==0&&(V=lp),ot.bindFramebuffer(P.FRAMEBUFFER,V)&&Y&&ot.drawBuffers(R,V),ot.viewport(C),ot.scissor(I),ot.setScissorTest(D),et){let yt=dt.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+k,yt.__webglTexture,q)}else if(vt){let yt=k;for(let Ft=0;Ft<R.textures.length;Ft++){let Ot=dt.get(R.textures[Ft]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Ft,Ot.__webglTexture,q,yt)}}else if(R!==null&&q!==0){let yt=dt.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,yt.__webglTexture,q)}v=-1},this.readRenderTargetPixels=function(R,k,q,Y,V,et,vt,bt=0){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=dt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&vt!==void 0&&(yt=yt[vt]),yt){ot.bindFramebuffer(P.FRAMEBUFFER,yt);try{let Ft=R.textures[bt],Ot=Ft.format,It=Ft.type;if(!xt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=R.width-Y&&q>=0&&q<=R.height-V&&(R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+bt),P.readPixels(k,q,Y,V,Et.convert(Ot),Et.convert(It),et))}finally{let Ft=M!==null?dt.get(M).__webglFramebuffer:null;ot.bindFramebuffer(P.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(R,k,q,Y,V,et,vt,bt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=dt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&vt!==void 0&&(yt=yt[vt]),yt)if(k>=0&&k<=R.width-Y&&q>=0&&q<=R.height-V){ot.bindFramebuffer(P.FRAMEBUFFER,yt);let Ft=R.textures[bt],Ot=Ft.format,It=Ft.type;if(!xt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Kt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Kt),P.bufferData(P.PIXEL_PACK_BUFFER,et.byteLength,P.STREAM_READ),R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+bt),P.readPixels(k,q,Y,V,Et.convert(Ot),Et.convert(It),0);let ce=M!==null?dt.get(M).__webglFramebuffer:null;ot.bindFramebuffer(P.FRAMEBUFFER,ce);let be=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await nf(P,be,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Kt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,et),P.deleteBuffer(Kt),P.deleteSync(be),et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,k=null,q=0){let Y=Math.pow(2,-q),V=Math.floor(R.image.width*Y),et=Math.floor(R.image.height*Y),vt=k!==null?k.x:0,bt=k!==null?k.y:0;Bt.setTexture2D(R,0),P.copyTexSubImage2D(P.TEXTURE_2D,q,0,0,vt,bt,V,et),ot.unbindTexture()};let cp=P.createFramebuffer(),hp=P.createFramebuffer();this.copyTextureToTexture=function(R,k,q=null,Y=null,V=0,et=null){et===null&&(V!==0?(Kr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),et=V,V=0):et=0);let vt,bt,yt,Ft,Ot,It,Kt,ce,be,me=R.isCompressedTexture?R.mipmaps[et]:R.image;if(q!==null)vt=q.max.x-q.min.x,bt=q.max.y-q.min.y,yt=q.isBox3?q.max.z-q.min.z:1,Ft=q.min.x,Ot=q.min.y,It=q.isBox3?q.min.z:0;else{let yn=Math.pow(2,-V);vt=Math.floor(me.width*yn),bt=Math.floor(me.height*yn),R.isDataArrayTexture?yt=me.depth:R.isData3DTexture?yt=Math.floor(me.depth*yn):yt=1,Ft=0,Ot=0,It=0}Y!==null?(Kt=Y.x,ce=Y.y,be=Y.z):(Kt=0,ce=0,be=0);let ue=Et.convert(k.format),Dt=Et.convert(k.type),ye;k.isData3DTexture?(Bt.setTexture3D(k,0),ye=P.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Bt.setTexture2DArray(k,0),ye=P.TEXTURE_2D_ARRAY):(Bt.setTexture2D(k,0),ye=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,k.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,k.unpackAlignment);let re=P.getParameter(P.UNPACK_ROW_LENGTH),hn=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Rr=P.getParameter(P.UNPACK_SKIP_PIXELS),un=P.getParameter(P.UNPACK_SKIP_ROWS),ys=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,me.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,me.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Ft),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ot),P.pixelStorei(P.UNPACK_SKIP_IMAGES,It);let Me=R.isDataArrayTexture||R.isData3DTexture,_n=k.isDataArrayTexture||k.isData3DTexture;if(R.isDepthTexture){let yn=dt.get(R),Qe=dt.get(k),sn=dt.get(yn.__renderTarget),kl=dt.get(Qe.__renderTarget);ot.bindFramebuffer(P.READ_FRAMEBUFFER,sn.__webglFramebuffer),ot.bindFramebuffer(P.DRAW_FRAMEBUFFER,kl.__webglFramebuffer);for(let Zi=0;Zi<yt;Zi++)Me&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,dt.get(R).__webglTexture,V,It+Zi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,dt.get(k).__webglTexture,et,be+Zi)),P.blitFramebuffer(Ft,Ot,vt,bt,Kt,ce,vt,bt,P.DEPTH_BUFFER_BIT,P.NEAREST);ot.bindFramebuffer(P.READ_FRAMEBUFFER,null),ot.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(V!==0||R.isRenderTargetTexture||dt.has(R)){let yn=dt.get(R),Qe=dt.get(k);ot.bindFramebuffer(P.READ_FRAMEBUFFER,cp),ot.bindFramebuffer(P.DRAW_FRAMEBUFFER,hp);for(let sn=0;sn<yt;sn++)Me?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,yn.__webglTexture,V,It+sn):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,yn.__webglTexture,V),_n?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Qe.__webglTexture,et,be+sn):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Qe.__webglTexture,et),V!==0?P.blitFramebuffer(Ft,Ot,vt,bt,Kt,ce,vt,bt,P.COLOR_BUFFER_BIT,P.NEAREST):_n?P.copyTexSubImage3D(ye,et,Kt,ce,be+sn,Ft,Ot,vt,bt):P.copyTexSubImage2D(ye,et,Kt,ce,Ft,Ot,vt,bt);ot.bindFramebuffer(P.READ_FRAMEBUFFER,null),ot.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else _n?R.isDataTexture||R.isData3DTexture?P.texSubImage3D(ye,et,Kt,ce,be,vt,bt,yt,ue,Dt,me.data):k.isCompressedArrayTexture?P.compressedTexSubImage3D(ye,et,Kt,ce,be,vt,bt,yt,ue,me.data):P.texSubImage3D(ye,et,Kt,ce,be,vt,bt,yt,ue,Dt,me):R.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,et,Kt,ce,vt,bt,ue,Dt,me.data):R.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,et,Kt,ce,me.width,me.height,ue,me.data):P.texSubImage2D(P.TEXTURE_2D,et,Kt,ce,vt,bt,ue,Dt,me);P.pixelStorei(P.UNPACK_ROW_LENGTH,re),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,hn),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Rr),P.pixelStorei(P.UNPACK_SKIP_ROWS,un),P.pixelStorei(P.UNPACK_SKIP_IMAGES,ys),et===0&&k.generateMipmaps&&P.generateMipmap(ye),ot.unbindTexture()},this.initRenderTarget=function(R){dt.get(R).__webglFramebuffer===void 0&&Bt.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Bt.setTextureCube(R,0):R.isData3DTexture?Bt.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Bt.setTexture2DArray(R,0):Bt.setTexture2D(R,0),ot.unbindTexture()},this.resetState=function(){T=0,E=0,M=null,ot.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var gl=20,xl=192,Nf=new Float32Array(gl*xl*4),T1=new Uint8Array(xl),eh=new Dn(Nf,gl,xl,Ee,wn);eh.needsUpdate=!0;var Tn={ores:{value:eh}};function Bf({p:n,h:t,shards:e,zone:i}){let r=e[0].apex,s=.55*n[0]+.45*r[0],o=n[1]+.45*t,a=.55*n[2]+.45*r[2],l=12+1.65*t;for(let c=185+Math.floor((a-l)/16);c<=185+Math.floor((a+l)/16);c++){let h=T1[c]++;if(h>=gl||c<0||c>=xl)throw new Error("Light grid capacity");Nf.set([s,o,a,t+16*i],4*(gl*c+h))}eh.needsUpdate=!0}var An=`
uniform highp sampler2D ores;
varying vec3 oreLight;
vec3 spill(vec3 point,vec3 n){
int row=int(floor(point.z/16.))+185;
vec3 energy=vec3(0.);
if(row<0||row>=192)return energy;
for(int i=0;i<20;i++){
vec4 src=texelFetch(ores,ivec2(i,row),0);
if(src.w==0.)break;
vec3 q=src.xyz-point;
float h=mod(src.w,16.),r=12.+1.65*h,d2=dot(q,q);
if(d2>=r*r)continue;
float zone=floor(src.w/16.);
vec3 tint=zone<1.?vec3(.049,.73,1.):zone<2.?vec3(.067,.43,1.):
zone<3.?vec3(1.,.192,.039):vec3(.398,.135,1.);
float a=d2/(r*r),fade=1.-a*a;
float area=h*h;
float cosine=max(0.,dot(q,n)*inversesqrt(d2+.036*area)+.079);
energy+=tint*(3.94*area*fade*fade*cosine/(d2+.14*area));
}
return energy;
}
`;var nh=1/Math.hypot(1,1.47),xi=[1.47*nh*Math.sin(.24),nh,-1.47*nh*Math.cos(.24)],Zn="vec3("+xi.map(n=>n.toFixed(6)).join(",")+")",us=16768955;var ih=1024,ki=new B(...xi),rh=new B().crossVectors(new B(0,1,0),ki).normalize(),Of=new B().crossVectors(ki,rh),oo=new B,sh="vec4(-512.,-3200.,1024.,3584.)",Ke={sunDepth:{value:null},sunFilter:{value:null},sunMatrix:{value:new oe},cloudDepth:{value:null}};function A1(){let n=new Un(-128,128,128,-128,1,641);return n.layers.set(2),n}function E1(n,t){let e=$t(t);oo.set(e.x,e.y,e.z);let i=a=>Math.round(oo.dot(a)*4)*.25,r=i(rh),s=i(Of),o=i(ki);oo.copy(rh).multiplyScalar(r).addScaledVector(Of,s).addScaledVector(ki,o),n.position.copy(oo).addScaledVector(ki,321),n.lookAt(oo),n.updateMatrixWorld(),Ke.sunMatrix.value.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)}function oh(n){let t=new cr(n,n,Oi);return t.compareFunction=ro,t.minFilter=t.magFilter=Ie,new Je(n,n,{depthTexture:t,format:pi})}var C1=new Zt({side:Jt,depthWrite:!1,blending:is,blendSrc:fr,blendDst:fr,vertexShader:`
attribute vec2 section;
varying vec2 cut;
void main(){
cut=section;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,fragmentShader:`
varying vec2 cut;
void main(){
float chord=(gl_FrontFacing?cut.x:-cut.x)/16.;
vec2 layers=gl_FrontFacing?vec2(1.,cut.y)*(8./255.):vec2(0.);
gl_FragColor=vec4(max(chord,0.),max(-chord,0.),layers);
}`});function zf(n){let t=[],e=[],i=[],r=new B,s=new B,o=new B;for(let{base:c,apex:h,a:u,b:f,zone:p}of n){let m=t.length/3,x=u.length;r.fromArray(h).sub(o.fromArray(c));let g=r.dot(ki);s.copy(r).addScaledVector(ki,-g),s.multiplyScalar(g/Math.max(1e-4,s.lengthSq()));for(let d of[...u,...f,h])t.push(...d),o.set(d[0]-c[0],d[1]-c[1],d[2]-c[2]),e.push(o.dot(ki)-o.dot(s),p);for(let d=0;d<x;d++){let S=m+d,y=m+(d+1)%x;i.push(S,y+x,y,S,S+x,y+x,S+x,m+2*x,y+x),d>0&&d<x-1&&i.push(m,S,y)}}let a=new Ht;a.setAttribute("position",new Lt(t,3)),a.setAttribute("section",new Lt(e,2)),a.setIndex(i);let l=new zt(a,C1);return l.layers.set(3),l}function kf(n,t){let e=oh(ih);e.texture.format=Ee,Ke.sunFilter.value=e.texture,Ke.sunDepth.value=e.depthTexture;let i=A1(),r=new mn({side:Jt,colorWrite:!1}),s=-1;return function(a,l){let c=32*Math.floor(a/32)+48;if(s===c)return;s=c,E1(i,c);let h=n.getClearAlpha(),u=n.autoClear;n.setClearAlpha(0);for(let{group:f,i:p}of l)f.visible=Math.abs(p+50-c)<315,f.bed&&(f.bed.drawRange.count=f.bed.opaqueCount);t.overrideMaterial=r,n.setRenderTarget(e),n.render(t,i),t.overrideMaterial=null;for(let{group:f}of l)f.bed&&(f.bed.drawRange.count=1/0);n.autoClear=!1,i.layers.set(3),n.render(t,i),i.layers.set(2),n.autoClear=u,n.setClearAlpha(h),n.setRenderTarget(null)}}var ao=`
uniform highp sampler2DShadow sunDepth;
uniform mat4 sunMatrix;
float visibilityAt(vec3 world){
vec3 q=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
#ifdef TRACK_FILTER


vec3 rayStep=dFdy(q);
#endif
float border=max(abs(q.x-.5),abs(q.y-.5));
if(border>=.49)return 1.;
q.z-=.00014;
vec2 p=vec2(.69,.23)/${ih}.;
vec3 a=vec3(p.x,p.y,0.),b=vec3(-p.y,p.x,0.);
#ifdef TRACK_FILTER


float span=max(.001,length(rayStep.xy)*${ih}.);
float stretch=smoothstep(.91,2.36,span);
vec3 dir=rayStep/span;
vec3 side=vec3(-dir.y,dir.x,0.)*.46;
vec3 stepV=dir*min(.83,.161*span);
a=mix(a,stepV*3.-side,stretch);
b=mix(b,stepV+side,stretch);
#endif
float lit=.25*(texture(sunDepth,q+a)+texture(sunDepth,q-a)+texture(sunDepth,q+b)+texture(sunDepth,q-b));
#ifdef TRACK_FILTER
if(stretch>0.){
vec3 endTap=stepV*5.+side;
lit=mix(lit,.5*(textureLod(sunDepth,q+endTap,0.)+textureLod(sunDepth,q-endTap,0.)),stretch/3.);
}
#endif
return mix(lit,1.,smoothstep(.38,.49,border));
}


uniform sampler2D sunFilter;
uniform sampler2D cloudDepth;
float cloudSun(vec3 p){
vec4 region=${sh};
vec3 s=${Zn};
vec2 uv=(p.xz-s.xz*(p.y/s.y)-region.xy)/region.zw;
return 1.-textureLod(cloudDepth,uv,0.).r;
}
vec3 sunlightAt(vec3 world){
float shadow=visibilityAt(world)*cloudSun(world);
vec2 uv=(sunMatrix*vec4(world,1.)).xy*.5+.5;
vec4 samplePath=texture2D(sunFilter,uv);
float border=max(abs(uv.x-.5),abs(uv.y-.5));
if(samplePath.b<.0001||border>=.49)return vec3(shadow);
float zone=samplePath.a/samplePath.b;
vec3 sigma=zone<.5?vec3(1.59,.377,.18):zone<1.5?vec3(1.92,.58,.145):
zone<2.5?vec3(.15,.895,1.85):vec3(.672,1.34,.17);
float lengthM=max(0.,16.*(samplePath.r-samplePath.g));
vec3 trans=exp(-sigma*lengthM-.086*samplePath.b*31.875);
return shadow*mix(trans,vec3(1.),smoothstep(.38,.49,border));
}
float sunPower(vec3 t){return dot(t,vec3(.213,.715,.072));}
`,R1=new Ut(us).toArray().map(n=>n.toFixed(5)).join(","),Jn=ao+`
const vec3 keyLight=${Zn};


vec3 tilted(vec3 n,vec3 grad){
return normalize(n-grad+n*dot(grad,n));
}
vec3 sediment(sampler2D tex,vec2 p){
return texture2D(tex,p/256.).rgb-vec3(.5,128./255.,128./255.);
}
float smoothSlope(float a,float b,float x){
float t=clamp((x-a)/(b-a),0.,1.);
return 6.*t*(1.-t)/(b-a);
}
float grooveSlope(float x,float w,float f){
return -sign(x)*smoothSlope(w-f,w+f,abs(x));
}


vec3 mineral(vec3 pigment,vec3 n,vec3 v,float r,vec3 illumination,float open,vec3 fill){
vec3 albedo=sRGBTransferEOTF(vec4(clamp(pigment,0.,1.),1.)).rgb;
vec3 h=normalize(v+keyLight);
float nl=max(dot(n,keyLight),0.),nv=max(dot(n,v),.025);
float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
float a2=r*r*r*r,b=nh*nh*(a2-1.)+1.;
float D=a2/(3.141593*b*b);
float G=.5/max(.001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
float F=.035+.965*pow(max(0.,1.-vh),5.);
vec3 direct=(albedo*((1.-F)*.31831)+vec3(D*G*F))*nl*3.5*vec3(${R1});


float sky=.5+.5*n.y;
vec3 hemi=mix(vec3(.78,.304,.224),vec3(.69,.715,1.),sky)*.57;
hemi*=mix(vec3(.68,.85,1.08),vec3(1.),illumination);
vec3 specSky=mix(vec3(.149,.051,.087),vec3(.21,.176,.53),.5+.5*reflect(-v,n).y);
float env=.035+.53*(.965-r)*pow(1.-min(nv,1.),5.);
vec3 ambient=(albedo*hemi*(1.-env)+specSky*env)*open;
vec3 c=direct*illumination+ambient+(.965*albedo+vec3(.035))*.31831*fill*open;
vec3 high=max(c-.65,vec3(0.));
c=min(c,vec3(.65))+high/(1.+2.85*high);
return sRGBTransferOETF(vec4(max(c,vec3(0.)),1.)).rgb;
}
vec3 basinAir(float glare,vec3 v){
float low=1.-smoothstep(.0,.143,abs(v.y+.018));
return vec3(.48,.234,.43)+low*vec3(.245,.14,.08)+vec3(.282,.195,.069)*glare;
}
vec3 hazeAt(vec3 color,vec3 view,float d){
float glare=pow(max(0.,-dot(view,keyLight)),4.);
vec3 air=mix(vec3(.728,.354,.48)+glare*vec3(.149,.099,.076),basinAir(glare,view),smoothstep(76.,272.,d));
return mix(color,air,1.-exp(-.000035*d*d));
}
`;var Bn={bodyDepth:{value:null},bodyMatrix:{value:new oe},archPose:{value:new oe}},ah=new B(1,0,0),Vf=320;function Gf(n,t){let e=[],i=[],r=[],s=new Map;for(let[f,p]of t.children.entries()){s.clear();for(let m of p.children){if(!m.isMesh||m.material.transparent)continue;let x=m.geometry.attributes.position.array;for(let g=0;g<x.length;g+=3){let d=x[g],S=x[g+1],y=x[g+2],w=(Math.round(d*1e4)*65536+Math.round(S*1e4))*65536+Math.round(y*1e4),b=s.get(w);(b===void 0||e[3*b]!==d||e[3*b+1]!==S||e[3*b+2]!==y)&&(b=i.length,s.set(w,b),e.push(d,S,y),i.push(f)),r.push(b)}}}let o=new Ht;o.setAttribute("position",new Lt(e,3)),o.setAttribute("joint",new Hn(i,1)),o.setIndex(r);let a=new Zt({side:Jt,colorWrite:!1,uniforms:{pose:{value:t.children.map(f=>f.matrixWorld)}},vertexShader:`
attribute float joint;
uniform mat4 pose[5];
void main(){gl_Position=projectionMatrix*viewMatrix*(pose[int(joint)]*vec4(position,1.));}`,fragmentShader:"void main(){gl_FragColor=vec4(0.);}"}),l=new zt(o,a),c=oh(Vf);l.frustumCulled=!1,Bn.bodyDepth.value=c.depthTexture,Bn.archPose.value=t.children[0].matrixWorld;let h=new Un(-3.2,3.2,3.2,-3.2,.25,12.25),u=new B(...xi);return h.position.copy(u),h.lookAt(0,0,0),function(p){let m=t.children[1].rotation.y;ah.set(Math.cos(m),Math.sin(m),p),t.updateMatrixWorld(),h.position.copy(t.position).addScaledVector(u,6.25),h.position.y+=.95,h.updateMatrixWorld(),Bn.bodyMatrix.value.multiplyMatrices(h.projectionMatrix,h.matrixWorldInverse),n.setRenderTarget(c),n.render(l,h),n.setRenderTarget(null)}}var Vi=`
uniform highp sampler2DShadow bodyDepth;
uniform mat4 bodyMatrix;
float bodySun(vec3 p,float radius){
vec3 q=(bodyMatrix*vec4(p,1.)).xyz*.5+.5;
if(max(abs(q.x-.5),abs(q.y-.5))>.49)return 1.;
q.z-=.00072;
vec2 r=vec2(.89,.37)*(radius/${Vf}.);
vec3 a=vec3(r,0.),b=vec3(-r.y,r.x,0.);
return .25*(texture(bodyDepth,q+a)+texture(bodyDepth,q-a)+texture(bodyDepth,q+b)+texture(bodyDepth,q-b));
}
`;var Hf=`
float strip(float a,float b,float height){
vec2 u=vec2(a,b);
vec2 extent=u*inversesqrt(u*u+height*height);
return .5*(extent.y-extent.x);
}


vec2 openEdge(float d,float t,vec2 angle){
vec2 w=.004+t*angle;
return .5+.5*d*inversesqrt(d*d+w*w);
}


vec2 aerial(vec3 p,vec3 r,vec2 cone){
vec2 k=vec2(.075,.542);
vec2 o=p.xz-vec2(.5,.45)-(p.y-1.665)*k,v=r.xz-r.y*k;
float t=max(0.,-dot(o,v)/max(.0001,dot(v,v)));
float d=length(o+t*v),h=abs(p.y+t*r.y-1.932)-.267;
return 1.-(openEdge(d+.0065,t,cone)-openEdge(d-.0065,t,cone))*(1.-openEdge(h,t,cone));
}
void crop(inout vec4 hit,float d,float v){
float rate=max(abs(v),.0001);
float t=d/rate;
if(v<0.){if(t>hit.x)hit.xz=vec2(t,rate);}
else if(-t<hit.y)hit.yw=vec2(-t,rate);
}


vec3 roofView(vec3 p,vec3 r,vec2 rough){
vec2 cone=2.*rough*rough;
vec2 pad=max(abs(p.xz-vec2(.5,.45))-vec2(.026,.037),0.);
float ao=1.-.78*.00067/(.00067+dot(pad,pad));
float rim=max(abs(p.x)+.18*p.z-.37,abs(p.z-.076)-.31);
float rise=clamp(1.772-.208*p.z-p.y,.008,.11);
ao*=1.-.61*(rise/(rise+2.2*max(rim,0.)))*smoothstep(.005,.065,rise);
vec2 sky=aerial(p,r,cone);
if(r.z<-.04){
vec4 hit=vec4(0.,1.7,1.,1.);
crop(hit,-.217-p.z,-r.z);
crop(hit,p.z-.383,r.z);
crop(hit,p.y-1.782,r.y);
crop(hit,p.y+.32*p.z-1.796,r.y+.32*r.z);
crop(hit,p.y+.16*p.z-1.765,r.y+.16*r.z);
for(int i=0;i<2;i++){
float x=i==0?p.x:-p.x,v=i==0?r.x:-r.x;
crop(hit,x-.07*p.z-.402,v-.07*r.z);
crop(hit,x+.2*p.z-.374,v+.2*r.z);
crop(hit,x+p.y+.27*p.z-2.092,v+r.y+.27*r.z);
crop(hit,x+p.y+.49*p.z-2.101,v+r.y+.49*r.z);
crop(hit,.42*x+p.y-.24*p.z-1.941,.42*v+r.y-.24*r.z);
crop(hit,.43*x+p.y+.34*p.z-1.899,.43*v+r.y+.34*r.z);
crop(hit,.22*x+p.y+.37*p.z-1.852,.22*v+r.y+.37*r.z);
crop(hit,.11*x+p.y+.36*p.z-1.824,.11*v+r.y+.36*r.z);
}
float weight=hit.z/(hit.z+hit.w);
float t=clamp(mix(hit.y,hit.x,weight),0.,1.7);
sky*=openEdge((hit.x-hit.y)*weight*hit.w,t,cone);
}
return vec3(ao,sky);
}
vec3 deckView(vec3 p,vec3 r,vec2 rough){
vec2 cone=2.*rough*rough;
float x=abs(p.x),u=min(x/1.22,1.),u2=u*u;
float rise=.026*u2+.046*u2*u2*u2;
float height=1.477+rise-p.y;
float a=1.728+.05*u2*u2-p.z;

float foil=strip(a,a+.443,height)*strip(-1.22-x,1.22-x,height);
vec2 foot=max(abs(vec2(x-.718,p.z-1.862))-vec2(.072,.169),0.);
float joint=dot(foot,foot);
float ambient=(1.-.85*foil)*(1.-.8*.0014/(joint+.0014));
ambient*=1.-.21*(1.-smoothstep(1.36,1.91,p.z))*smoothstep(1.08,1.16,p.y);
vec2 sky=aerial(p,r,cone);


if(r.z<-.04){
float v=(p.y-1.191)/.396,d=r.y/.396;
float t=clamp(-(.5*r.z+(.2975+.188*v)*d+.23*p.x*r.x)/max(.188*d*d+.23*r.x*r.x,.0001),0.,2.);
float side=sign(p.x+r.x*t);
float limit=max(0.,1.029-side*p.x-.62*(p.y-1.142))/max(side*r.x+.62*r.y,.001);
t=min(t,limit);
vec3 q=p+r*t;
float f=v+d*t;
float glass=q.z-1.589+(.595+.188*f)*f+.23*q.x*q.x;
float clearance=glass*.5;
vec2 dist=vec2(1.529,1.432)-p.z;
vec2 w=p.x+r.x*dist/r.z;
vec2 dt=max((dist-.121*w*w)/r.z,0.);
w=abs(p.x+dt*r.x);
vec2 ribs=max(p.y+dt*r.y-vec2(1.265,1.323)+.055*w*w,w-vec2(.882,.851));
float rib=min(ribs.x,ribs.y);
sky*=openEdge(min(clearance,rib),mix(t,min(dt.x,dt.y),1.-smoothstep(-.012,.012,rib-clearance)),cone);
}


float rate=r.y-.056*r.z;
if(rate>.03){
float t=(height+.056*(p.z-1.97))/rate;
float span=clamp((p.x+t*r.x)/1.22,-1.,1.);
float b=span*span;
t=(1.486+.026*b+.046*b*b*b+.056*(p.z-1.97-.05*b*b)-p.y)/rate;
vec3 q=p+t*r;
float front=(1.728+.05*b*b-p.z)*r.y-(1.483+.026*b+.046*b*b*b-p.y)*r.z;
front+=min(0.,min(.017*(r.y+r.z),.055*r.y+.028*r.z));
float gap=max(abs(q.x)-1.22,max(front,(q.z-2.171-.05*b*b)*rate));
sky*=openEdge(gap,t,cone);
}
if(abs(r.x)>.06){
float t=(1.197-sign(r.x)*p.x)/abs(r.x);
vec2 d=p.zy+t*r.zy-vec2(1.967,1.579);
vec2 edge=abs(vec2(d.x,d.y-.17*d.x))-vec2(.288,.133+.128*d.x);
sky*=openEdge(max(edge.x,edge.y),t,cone);
}

for(int i=0;i<2;i++){
float side=i==0?-1.:1.;
vec3 v=vec3(side*r.x-.19*r.y,r.y,r.z-.33*r.y);
vec3 o=vec3(side*p.x-.752-.19*(p.y-1.324),p.y-1.324,p.z-1.926-.33*(p.y-1.324));
vec3 av=abs(v),extent=vec3(.023,.166,.104);
vec3 offset=abs(cross(o,v));
vec3 d=(offset-av.yzx*extent.zxy-av.zxy*extent.yzx)*inversesqrt(av.yzx*av.yzx+av.zxy*av.zxy+.0001);
float t=clamp(-dot(o,v)/dot(v,v),0.,1.67);
vec2 hole=(vec2(.087,.05)*av.x-offset.zy-.018*av.yz)/max(av.x,.08);
float gap=max(max(d.x,d.y),max(d.z,min(hole.x,hole.y)));
vec3 away=sign(v)*o-extent;
sky*=openEdge(max(gap,max(away.x,max(away.y,away.z))),t,cone);
vec3 pad=vec3(side*p.x-.718,p.y-1.189,p.z-1.862);
float base=clamp(-pad.y/max(r.y,.03),0.,.22);
vec3 delta=abs(pad+base*r)-vec3(.065,.009,.154);
sky*=openEdge(max(delta.y,max(delta.x,delta.z)),base,cone);
}

return vec3(ambient,mix(vec2(.048),vec2(1.),sky));
}`;var Wf={value:null};function Xf(n,t,e){let i=new ts(128,{generateMipmaps:!0,minFilter:Oe});Wf.value=i.texture;let r=new Qr(.16,7200,i);r.layers.set(1),e.layers.enable(1);let s=[2,5,0,4,1,3],o=-1,a=0,l=-1;return function(h,u,f){let p=o<0||Math.abs(u-o)>12||f===0&&l>0;if(!(!p&&Math.abs(u-o)<.36&&Math.abs(f-l)<.06&&!(f===1&&l!==1))){if(r.position.copy(h),r.position.y+=1.13,e.position.copy(r.position),e.material.uniforms.probe.value=!0,p)r.update(n,t),a=0;else{r.updateMatrixWorld();let m=s[a];n.setRenderTarget(i,m),n.render(t,r.children[m]),n.setRenderTarget(null),a=(a+1)%6}e.material.uniforms.probe.value=!1,o=u,l=f}}}var I1=new Ut(0);function P1(n,t){n.uniforms.localSky=Wf,n.uniforms.intake={value:t},Object.assign(n.uniforms,Ke,Bn,Tn),n.vertexShader=n.vertexShader.replace("#include <common>",An+`
#include <common>
varying vec3 sunPoint;`).replace("#include <project_vertex>",`#include <project_vertex>
sunPoint=(modelMatrix*vec4(transformed,1.)).xyz;oreLight=spill(sunPoint,inverseTransformDirection(normalize(transformedNormal),viewMatrix));`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`
#include <common>
${ao}
${Vi}
varying vec3 sunPoint,oreLight;
uniform samplerCube localSky;
#ifdef WHEEL_ARCH
uniform mat4 modelMatrix,archPose;
#endif
#ifdef BODY_PAINT
uniform mat4 modelMatrix;
uniform vec3 intake;
${Hf}
#endif
vec3 panoramaAt(vec3 dir,float width){
vec3 ray=inverseTransformDirection(dir,viewMatrix);



vec3 x=dFdx(ray),y=dFdy(ray);
float area=max(dot(x,x),dot(y,y))*pow2(64./max3(abs(ray)));
float mip=.5*log2(clamp(pow2(108.*width*width)+area,1.,4096.));
vec4 rgb=textureLod(localSky,ray,mip);

return sRGBTransferEOTF(rgb).rgb*(6.-5.*rgb.a)*mix(.48,1.,smoothstep(-.42,.13,ray.y));
}`).replace("#include <lights_fragment_maps>",`
vec3 surfaceNormal=inverseTransformDirection(geometryNormal,viewMatrix);
vec3 visibleSun=sunlightAt(sunPoint)*bodySun(sunPoint+.021*surfaceNormal,.67);
reflectedLight.directDiffuse*=visibleSun;
reflectedLight.directSpecular*=visibleSun;
irradiance*=mix(.73,1.,sunPower(visibleSun));
irradiance+=oreLight;
#ifdef USE_CLEARCOAT
clearcoatSpecularDirect*=visibleSun;
#endif
vec3 look=reflect(-geometryViewDir,geometryNormal);
vec3 nearby=vec3(1.);
#ifdef WHEEL_ARCH


vec3 hub=modelMatrix[3].xyz;
if(length(hub-archPose[3].xyz)>1.){
mat3 basis=mat3(archPose);
vec3 p=(sunPoint-archPose[3].xyz)*basis;
vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
vec2 q=vec2(p.y-.484,abs(p.z)-1.445),v=vec2(ray.y,ray.z*sign(p.z));
float gap=max(.012,.516-length(q)),lip=1.265-abs(p.x);
float shelter=smoothstep(-.09,.13,q.x)*(.5+.5*lip*inversesqrt(lip*lip+gap*gap));
float h=max(0.,.48+sunPoint.y-hub.y);
float contact=1.-.84*.0036/(.0036+h*h);
nearby.x=contact*(1.-.82*shelter);


float a=max(.0001,dot(v,v)),b=dot(q,v);
float t=max(0.,(sqrt(max(0.,b*b+a*(.516*.516-dot(q,q))))-b)/a);
float edge=max(abs(p.x+t*ray.x)-1.265,-q.x-t*v.x);
float blur=.011+t*material.roughness*material.roughness;
nearby.y=contact*(.56+.44*edge*inversesqrt(edge*edge+blur*blur));
irradiance*=nearby.x;
}
#endif
#ifdef BODY_PAINT
mat3 basis=mat3(modelMatrix);
vec3 p=(sunPoint-modelMatrix[3].xyz)*basis;
if(p.z>1.18&&p.y>1.043&&p.y<1.21){
vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
float apron=smoothstep(1.18,1.5,p.z)*smoothstep(.38,.86,(surfaceNormal*basis).y);
nearby=mix(nearby,deckView(p,ray,vec2(material.roughness,material.clearcoatRoughness)),apron);
}else if(max3(intake)>0.&&p.y>1.58&&p.z>-.36&&p.z<.82){
vec3 ray=inverseTransformDirection(look,viewMatrix)*basis;
float roof=smoothstep(1.58,1.64,p.y)*smoothstep(.52,.93,(surfaceNormal*basis).y);
nearby=mix(nearby,roofView(p,ray,vec2(material.roughness,material.clearcoatRoughness)),roof);
vec3 bounce=intake*mix(.18,.61,sunPower(visibleSun));
radiance+=(1.-nearby.y)*bounce;
clearcoatRadiance+=(1.-nearby.z)*bounce;
}
irradiance*=nearby.x;
#endif
radiance+=2.46*nearby.y*panoramaAt(look,material.roughness);
iblIrradiance+=1.34*nearby.x*panoramaAt(geometryNormal,.93);
#ifdef USE_CLEARCOAT
clearcoatRadiance+=2.88*nearby.z*panoramaAt(reflect(-geometryViewDir,geometryClearcoatNormal),material.clearcoatRoughness);
#endif`).replace("#include <opaque_fragment>",`
#if defined(LAMINATE) || defined(OPTIC)
float facing=abs(dot(geometryNormal,geometryViewDir));
float inside=sqrt(1.-(1.-facing*facing)/pow2(material.ior));
float pass=1.-F_Schlick(material.specularColor,1.,facing).r;
#ifdef OPTIC
float transmission=exp(-.074/inside)*pass*pass;
#else


float path=exp(-1.015/inside);
float transmission=path*pass*pass/(1.-pow2((1.-pass)*path));
outgoingLight+=totalSpecular*(transmission*path);
#endif
#endif


float top=max3(outgoingLight);
float peak=max(0.,top-.53);
float film=(min(top,.53)+peak/(1.+peak/.47))/max(top,.00001);
outgoingLight*=film;
outgoingLight=mix(outgoingLight,vec3(top*film),.57*smoothstep(3.,19.,top));
#if defined(LAMINATE) || defined(OPTIC)
diffuseColor.a=1.-transmission*(1.-max3(outgoingLight));
#endif
#include <opaque_fragment>`)}function ze(n,t,e=0,i=0,r=null){let s=new Xs({color:n,roughness:t,metalness:e,clearcoat:i,clearcoatRoughness:.115,side:Jt,map:r,alphaTest:r?.18:0});return s.onBeforeCompile=o=>P1(o,s.userData.intake||I1),s}function lh(n,t=!1){t?(n.defines.OPTIC="",n.side=pn):n.defines.LAMINATE="",n.transparent=!0,n.blending=is,n.blendSrc=fr,n.blendDst=Jr}function fs(n,t){let e=ze(n,.315,.245,1,t);return e.defines.BODY_PAINT="",e}function ds(n,t=!1){let e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),r=new Set(Object.keys(n[0].morphAttributes)),s={},o={},a=n[0].morphTargetsRelative,l=new Ht,c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(u.attributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!r.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p])}if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0,u=[];for(let f=0;f<n.length;++f){let p=n[f].index;for(let m=0;m<p.count;++m)u.push(p.getX(m)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in s){let u=qf(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let p=[];for(let x=0;x<o[h].length;++x)p.push(o[h][x][f]);let m=qf(p);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}return l}function qf(n){let t,e,i,r=-1,s=0;for(let c=0;c<n.length;++c){let h=n[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=h.gpuType),r!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*e}let o=new t(s),a=new ae(o,e,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let f=0,p=h.count;f<p;f++)for(let m=0;m<e;m++){let x=h.getComponent(f,m);a.setComponent(f+u,m,x)}}else o.set(h.array,l);l+=h.count*e}return r!==void 0&&(a.gpuType=r),a}function ch(n){let t=new Map;for(let e of[...n.children]){if(!e.isMesh||e.material.transparent||e.userData.keep)continue;e.updateMatrix(),t.has(e.material)||t.set(e.material,[]);let i=e.geometry.index?e.geometry.toNonIndexed():e.geometry;e.geometry.index&&e.geometry.dispose(),e.material.map||i.deleteAttribute("uv"),t.get(e.material).push(i.applyMatrix4(e.matrix)),n.remove(e)}for(let[e,i]of t)n.add(new zt(ds(i),e)),i.forEach(r=>r.dispose())}function Gi(n,t,e){let i=document.createElement("canvas");i.width=n,i.height=t,e(i.getContext("2d"),n,t);let r=new lr(i);return r.colorSpace=en,r.anisotropy=4,r}function Yf(n,t,e,i=!1){let r=Gi(n,t,e),s=i?qs:mn;return new s({map:r,side:Jt,alphaTest:.18})}function Zf(){return Gi(128,128,n=>{let t=n.createRadialGradient(64,64,1,64,64,64);for(let[e,i]of[[0,1],[.15,.71],[.32,.35],[.6,.1],[1,0]])t.addColorStop(e,"rgba(255,255,255,"+i+")");n.fillStyle=t,n.fillRect(0,0,128,128)})}function Jf(){let n=fs(16777215,Gi(768,512,()=>{})),t=Yf(512,136,(r,s,o)=>{r.fillStyle="#100d1a",r.fillRect(0,0,s,o),r.fillStyle="#fff3d8",r.textAlign="center",r.font="italic 1000 105px Arial",r.fillText("ORBIT",258,108),r.fillStyle="#daff32",r.fillRect(18,28,14,79),r.fillRect(476,28,14,79)}),e=Yf(512,96,(r,s,o)=>{r.fillStyle="#120e1c",r.fillRect(0,0,s,o),r.strokeStyle="#4a4359",r.lineWidth=3;for(let a=0;a<18;a++)for(let l=0;l<6;l++){r.beginPath();for(let c=0;c<6;c++){let h=c*Math.PI/3;r.lineTo(a*30+l%2*15+10*Math.sin(h),l*18+10*Math.cos(h))}r.closePath(),r.stroke()}}),i=ze(16777215,.84,0,0,Gi(512,512,r=>{r.translate(256,256),r.fillStyle="#191721",r.beginPath(),r.arc(0,0,251,0,Math.PI*2),r.fill();for(let[s,o,a]of[[232,"#100e16",4],[224,"#423c49",2],[180,"#10101b",11],[173,"#393442",3],[163,"#d79c47",3]])r.strokeStyle=o,r.lineWidth=a,r.beginPath(),r.arc(0,0,s,0,Math.PI*2),r.stroke();r.textAlign="center",r.fillStyle="#e3c990",r.font="italic 900 30px Arial";for(let s=0;s<2;s++){r.rotate(-.38);for(let o of"RALLY")r.fillText(o,0,-191),r.rotate(.12);r.rotate(Math.PI-.22)}}));return{door:n,plate:t,vent:e,rubber:i}}function lo(n,t,e,i=!1){let r=[],s=[],o=[],a=[],l=n.length;for(let m of t)for(let x=0;x<l;x++){let[g,d,S,y,w]=e(n[x],m),b=r.length;r.push(new B(g,d,S)),y!=null&&s.push(y,w),b>=l&&x&&o.push(b-l-1,b-1,b,b,b-l,b-l-1)}let c=new B,h=c.clone(),u=c.clone();function f(m,x,g,d,S){return m.subVectors(r[x],r[x-(d?g:0)]).normalize(),m.add(u.subVectors(r[x+(S?g:0)],r[x]).normalize())}for(let m=0;m<r.length;m++)f(c,m,1,m%l,m%l<l-1),f(h,m,l,m>=l,m+l<r.length),h.cross(c).normalize(),i&&h.negate(),a.push(h.x,h.y,h.z);let p=new Ht().setFromPoints(r);return s.length&&p.setAttribute("uv",new Lt(s,2)),p.setAttribute("normal",new Lt(a,3)),p.setIndex(i?o.reverse():o),p}function $f(n,t,e,i){i=Math.min(i,.489*Math.min(n,t,e));let r=new Wn(n,t,e,3,3,3),{position:s,normal:o}=r.attributes,a=new B,l=new B;for(let c=0;c<s.count;c++){let h=s.getX(c),u=s.getY(c),f=s.getZ(c);a.set(Math.abs(h)>.34*n?Math.sign(h):0,Math.abs(u)>.34*t?Math.sign(u):0,Math.abs(f)>.34*e?Math.sign(f):0).normalize(),l.set(Math.sign(h)*(n/2-i),Math.sign(u)*(t/2-i),Math.sign(f)*(e/2-i)).addScaledVector(a,i),s.setXYZ(c,l.x,l.y,l.z),o.setXYZ(c,a.x,a.y,a.z)}return r}var ps=n=>4*n*(1-n),yr=(n,t,e)=>n+(t-n)*e;function Kf(n,t,e,i,r,s,o=i){let a=(M,...v)=>n(lo(...v),M,0,0,0),l=[[-2.37,.788,.912],[-2.35,.857,.95],[-2.28,.914,.985],[-2.14,.965,1.015],[-1.79,1.064,1.071],[-1.5,1.105,1.105],[-1.27,1.113,1.084],[-1.05,1.111,1.045],[-.91,1.108,1.031],[-.805,1.104,1.024],[-.68,1.102,1.022],[-.41,1.1,1.018],[-.08,1.102,1.017],[.28,1.111,1.018],[.56,1.124,1.024],[.723,1.135,1.034],[.83,1.145,1.049],[1.013,1.164,1.082],[1.24,1.182,1.116],[1.46,1.191,1.128],[1.59,1.192,1.128,.492],[1.785,1.185,1.121,.355],[1.989,1.17,1.111,.207],[2.098,1.154,1.093,.14],[2.15,1.135,1.075,.099],[2.177,1.105,1.062,.065],[2.184,1.068,1.052,.032],[2.184,1.032,1.048,.006]],c=[[0,0],[.34,.004],[.63,.012],[.795,.018],[.875,.022],[.921,.028],[.958,.042],[.984,.067],[.998,.1],[1.006,.15],[1.009,.24],[1.002,.39],[.988,.524],[.973,.58],[.943,.63],[.91,.651]];function h(M,[v,_],[C,I,D]){let U=ps(Math.min(1,Math.max(0,(C+2.4)/.8)));return[M*v*D,I-_*(I-.452)/.651,C-.048*v**4*Math.max(0,(C-1.59)/.6)**2+.055*v**4*U]}for(let M of[-1,1]){a(t,c,l,(_,C)=>h(M,_,C),M<0);let v=c.slice(6,13);a(s,v,l.slice(9,16),(_,C)=>{let[I,D,U]=h(M,_,C);return[I+.004*M,D+.002,U,.5-M*(U+.041)/1.528,.505+.49*(.524-_[1])/.482]},M<0);for(let _ of[9,15])a(i,[0,1],v,(C,I)=>{let[D,U,z]=h(M,I,l[_]);return[D+M*.007,U+.004,z+(C-.5)*.014]},M<0);a(i,[[.935,.029],[.957,.038]],l.slice(7,20),(_,C)=>h(M,_,C),M<0)}let u=c.slice(0,5);a(s,[...u.slice(1).reverse().map(([M,v])=>[-M,v]),...u],l.slice(20),(M,v)=>{let[_,C,I]=h(1,M,v);return[_,C+.003,I+.003,.5+_/2,v[3]]});function f(M,v,_){let C=[..._(1,v[0])],I=[0,1,2];for(let U of v.slice(1)){let z=C.length/3;C.push(..._(-1,U),..._(1,U)),z>1&&I.push(z-2,z,z+1,z-2,z+1,z-1)}let D=new Ht;D.setAttribute("position",new Lt(C,3)),D.setIndex(I),D.computeVertexNormals(),n(D,M,0,0,0)}for(let M of[l[0],l.at(-1)])f(t,c,(v,_)=>h(v,_,M));let p=[0,.035,.085,.16,.32,.5,.66,.82,.92,.962,1],m=[0,.045,.1,.19,.32,.5,.68,.81,.9,.955,1];function x(M,v,_){let C=ps(_),I=-1.043+.747*_-.045*C,D=1.465-.735*_+.047*C,U=1.058+.084*v**3,z=1.538+.034*ps(v);return[(yr(.993+.038*v**3,.754+.025*ps(v),_)+.016*C)*M,yr(U,z,_),yr(I,D,v)]}function g(M,v,_){let[C,I,D]=x(1,M,_),U=M?1:-1;return[C*v,I+.049*(1-v*v),D+U*(.124-.048*_)*(1-v*v)]}for(let M of[0,1]){let v=M?.857:.933,_=(C,I)=>g(M,(C*2-1)*v,I);a(r,m,p,_,!!M),a(i,m,[.01,.071],(C,I)=>{let[D,U,z]=_(C,I);return[D,U+.006,z+(M?.006:-.006)]})}for(let M of[-1,1]){let v=function(C){let I=(1-ps(C))**5;return[.035+.038*I,.922-.061*I]},_=function(C,I){let[D,U]=v(I);return x(M,yr(D,U,C),I)};a(r,m,p,_,M<0);for(let C of[[.015,.069],[.938,1]])a(i,m,C,(I,D)=>{let[U,z,F]=_(I,D);return[U+.006*M,z,F]});a(i,[0,.12,.88,1],p,(C,I)=>{let[D,U,z]=x(M,0,I),F=x(M,1,I)[2],W=(.279-z+.028*I+(C-.5)*.089)/(F-z),G=x(M,W,I);return G[0]+=M*(.007+.012*ps(C)),G});for(let C of[0,1])a(C?t:e,[0,.09,.24,.5,.72,.89,1],p,(D,U)=>{let z=_(C,U),F=x(M,C,U),W=g(C,M*(C?.857:.933),U);return z.map((G,j)=>yr(yr(G,F[j],D),yr(F[j],W[j],D),D))},!!C!=M<0),a(i,[0,.014],p,(D,U)=>{let[z,F,W]=_(C?1-D:D,U);return[z+M*.005,F,W]})}let d=[[-.392,1.567,.735],[-.363,1.603,.761],[-.289,1.633,.785],[-.118,1.663,.797],[.123,1.678,.802],[.376,1.676,.801],[.589,1.658,.797],[.718,1.629,.785],[.792,1.598,.764],[.817,1.557,.741]],S=[[0,0],[.36,.005],[.63,.015],[.8,.025],[.906,.038],[.953,.052],[.987,.073],[1,.093],[.996,.112],[.966,.126],[.93,.132]],y=M=>[...M.slice(1).reverse().map(([v,_])=>[-v,_]),...M],w=([M,v],[_,C,I])=>[M*I,C-v,_-.052*M*M*(_-.19)];a(e,y(S),d,w);for(let M of[-1,1])a(i,[[M*.869,.03],[M*.885,.032]],d,w);for(let M of[d[0],d.at(-1)])f(e,S,(v,[_,C])=>w([v*_,C],M));let b=[[-.235,1.739,.365],[-.208,1.77,.386],[-.13,1.784,.39],[.075,1.755,.357],[.26,1.714,.306],[.387,1.673,.265]],T=[[0,0],[.6,.003],[.82,.01],[.933,.024],[.986,.044],[1,.077],[1.02,.136]];a(t,y(T),b,w),f(i,T,(M,[v,_])=>w([M*v,_],b[0]));for(let M of[-1,1])a(i,[.828,.852,.864],p,(v,_)=>{let[C,I,D]=g(1,M*v,_);return[C,I+.003,D+.003]});function E(M,v,_,C){a(M,m,_,(I,D)=>{let[U,z,F]=g(1,(2*I-1)*v,D);return[U,z+C,F+C]},!0)}E(i,.855,[.824,.88,.941,1],.006),E(o,.375,[.863,.871,.899,.907],.011);for(let M=0;M<2;M++){let v=.132+.145*M;a(i,m,[[-.026,.006],[.006,.022],[.014,.022],[.021,.016],[.019,.009]],(_,[C,I])=>{let[D,U,z]=g(1,(2*_-1)*.88,v+C);return[D,U+I,z+I]})}}var vl=Array.from({length:33},(n,t)=>{let e=t%32*Math.PI/16,i=r=>Math.sign(r)*Math.abs(r)**.59;return[i(Math.cos(e)),i(Math.sin(e))]});function hh(n,t,e,i,r){let o=lo(vl,r,([h,u],[f,p])=>{let[m,x,g]=i(p*h,p*u);return[e*(m+f),x,g]},e>0),a=o.attributes.normal,l=new B,c=l.clone();for(let h=0;h<a.count;h+=vl.length){let u=h+vl.length-1;l.fromBufferAttribute(a,h).add(c.fromBufferAttribute(a,u)).normalize(),a.setXYZ(h,l.x,l.y,l.z),a.setXYZ(u,l.x,l.y,l.z)}n(o,t,0,0,0)}function jf(n,t,e,i,r,s){let o=new Ht,a=[],l=[];for(let[c,h]of vl.slice(0,-1)){let[u,f,p]=i(s*c,s*h);l.push(e*(u+r),f,p)}for(let c=2;c<32;c++)a.push(0,c,c-1);o.setAttribute("position",new Lt(l,3)),o.setIndex(r>0==e>0?a:a.reverse()),o.computeVertexNormals(),n(o,t,0,0,0)}function Qf(n,t,e,i,r,s,o,a,l){let c=ze(2302516,.32,.13,.78);c.clearcoatRoughness=.174;let h=[-1,-.983,-.924,-.836,-.73,-.585,-.431,-.224,0,.224,.431,.585,.73,.836,.924,.983,1],u=(p,[m,x])=>[1.22*p,x+.026*p*p+.046*p**6,m+.05*p**4];t(c,h,[[2.163,1.534],[2.097,1.511],[1.976,1.476],[1.857,1.454],[1.783,1.455],[1.745,1.466],[1.728,1.483],[1.729,1.499],[1.748,1.518],[1.797,1.532],[1.887,1.536],[1.988,1.537],[2.06,1.546],[2.117,1.567],[2.151,1.574],[2.165,1.568],[2.171,1.555],[2.17,1.543],[2.163,1.534]],u),t(s,h,[[2.125,1.572],[2.149,1.579],[2.166,1.573],[2.173,1.56],[2.174,1.553]],u);let f=(p,m,x,g,d)=>{let S=new Fi(d*.89,d,.012,10);n(S,l,p*m,x,g).rotation.z=-p*Math.PI/2};for(let p of[-1,1]){let m=(g,d)=>[.752+.034*d,1.324+.179*d,1.926+.059*d+g*(.102-.025*d+.017*d*d)];hh(n,o,p,m,[[.023,.568],[.023,.907],[.018,.976],[.01,1],[-.01,1],[-.018,.976],[-.023,.907],[-.023,.568],[-.019,.515],[-.012,.49],[.012,.49],[.019,.515],[.023,.568]]),hh(n,l,p,m,[[.0236,.56],[.0236,.615]]),e(a,p*.718,1.164,1.862,.163,.051,.353,.023),e(l,p*.718,1.189,1.862,.13,.018,.308,.008),e(o,p*.783,1.47,1.966,.101,.062,.213,.028).rotation.x=-.19;for(let g of[-1,1])f(p,.752,1.218,1.884+g*.074,.017),f(p,.834,1.464,1.969+g*.054,.014);let x=(g,d)=>[1.216+.018*d,1.579+.049*g+d*(.133+.037*g),1.967+.288*g-.023*d];hh(n,c,p,x,[[.022,.849],[.022,.92],[.018,.977],[.008,1],[-.008,1],[-.018,.977],[-.022,.926],[-.022,.849]]),jf(n,i,p,x,.022,.849),jf(n,a,p,x,-.022,.849);for(let g of[-.48,.29]){let[d,S,y]=x(g,0);f(p,d+.025,S,y,.017)}for(let g=-1;g<=1;g++)t(g?r:s,[-1,1],[-.64,.64],(d,S)=>{let[y,w,b]=x(.158*g+.046*d-.109*S-.048,S);return[p*(y+.0235),w,b]},p<0)}}var vi=new fe;function td(){let n=[],t=[];for(let s of[-1,1])for(let o=1;o<=15;o++){let a=n.length/3;for(let l=0;l<4;l++)n.push(l%2*2-1,l>>1,s*o);t.push(a,a+1,a+2,a+2,a+1,a+3)}let e=new Ht;e.setAttribute("position",new Lt(n,3)),e.setIndex(t);let i=new Zt({transparent:!0,depthWrite:!1,blending:fi,side:Jt,uniforms:{motor:{value:vi}},vertexShader:`
uniform vec4 motor;
varying vec4 uvp;
void main(){
float side=sign(position.z),id=abs(position.z)-1.;
float t=motor.x,boost=motor.y,charge=motor.z;
float a=position.x,b=position.y;
float scale=.13*charge+.22*step(1.,charge)+boost*1.78;
float phase=t*37.+side*1.4;
float x=.43*a,y=0.,z=b*scale*(.95+.055*sin(phase));
float alpha=1.;
if(id>0.){
float seed=id+side*.27;
float age=fract(seed*.618+t*(4.+fract(seed*.32)*4.));
float speed=boost+.43*charge;
z=(age+b*.139)*(.65+fract(seed*.78)*1.66)*speed;
x=(.105+age*(.33+speed*.33))*sin(seed*8.3)+a*(.009+.014*(1.-age));
y=age*(.14+.34*cos(seed*2.7));
alpha=sin(age*3.14)*speed;
}
vec3 p=vec3(side*.73+x+z*(motor.w*.42+side*.052),.457+y-z*.034,2.369+z-.102*x*side);
uvp=vec4(a,b,id,alpha);
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:`
uniform vec4 motor;
varying vec4 uvp;
void main(){
float t=motor.x,charge=motor.z;
float x=uvp.x,b=uvp.y;
vec3 hot=mix(vec3(1.,.47,.045),vec3(.7,1.,.035),step(1.,charge));
if(uvp.z>.5){
gl_FragColor=vec4(charge>0.?hot:vec3(.32,.97,1.),uvp.w*(1.-abs(x))*(1.-abs(b-.5)*2.));
return;
}
float wave=sin(b*24.-t*41.);
float d=abs(x+.079*b*sin(19.*b-t*29.));
float r=(.44+.082*wave+.062*sin(b*41.-t*54.+x*6.))*(1.-.81*b);
float core=1.-smoothstep(.12,.78,d/r+.68*b);
float shell=1.-smoothstep(.48,1.15,d/r);
float aura=1.-smoothstep(.05,.94,d);
vec3 c=mix(vec3(.02,.79,1.),vec3(.28,.12,1.),b);
if(charge>0.)c=hot;
float power=motor.y+charge*(.44+.56*step(1.,charge));
gl_FragColor=vec4(c*(1.03*shell+.45*aura*aura)+vec3(.85,1.,.96)*core,power*(1.-b*b));
}`});i.forceSinglePass=!0;let r=new zt(e,i);return r.frustumCulled=!1,r}function L1(){let n=ze(10064538,.332,.75),t=n.onBeforeCompile;return n.defines.NOZZLE="",n.onBeforeCompile=e=>{t(e),e.uniforms.motor={value:vi};let i=`uniform vec4 motor; varying vec3 toPort;
`;e.vertexShader=i+e.vertexShader.replace("#include <begin_vertex>",`
#include <begin_vertex>
float s=sign(position.x);
vec3 emitter=vec3(s*clamp(abs(position.x),.625,.835),.455,2.317+.093*motor.y+.047*motor.z);
toPort=mat3(modelViewMatrix)*(emitter-position);`),e.fragmentShader=i+e.fragmentShader.replace("#include <lights_fragment_end>",`
float d2=max(.000001,dot(toPort,toPort));
float ready=step(1.,motor.z);
vec3 jetColor=mix(vec3(.012,.67,1.),mix(vec3(1.,.37,.024),vec3(.6,1.,.014),ready),step(.001,motor.z));
float watts=.004+.079*motor.y+motor.z*(.025+.029*ready);
directLight.direction=toPort*inversesqrt(d2);
directLight.color=jetColor*watts*(1.-smoothstep(.021,.11,d2))/(.0036+d2);
directLight.visible=true;
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#include <lights_fragment_end>`)},n}function ed(n,t,e,i,r,s,o,a){let l=L1(),c=[-1.095,-1.076,-1.03,-.986,-.925,-.846,-.735,-.62,-.516,-.445,-.28,0,.28,.445,.516,.62,.735,.846,.925,.986,1.03,1.076,1.095],h=(m,[x,g])=>[m,x+.045*m**6,g-.027*m*m-.092*m**10];t(i,0,.449,2.057,2.202,.308,.276,.102),n(r,c,[[.543,2.159],[.566,2.229],[.586,2.267],[.602,2.275],[.62,2.271],[.638,2.251],[.646,2.196],[.636,2.131]],h,!0),n(r,c,[[.246,2.033],[.244,2.25],[.251,2.321],[.264,2.342],[.279,2.344],[.294,2.329],[.309,2.268],[.329,2.159]],h,!0),n(i,[-.54,-.46,-.25,0,.25,.46,.54],[[.277,2.265],[.305,2.26],[.341,2.239],[.399,2.215],[.486,2.208],[.527,2.218],[.551,2.238],[.564,2.264]],h,!0);let u=[[-1,.175],[-1,.031],[-.94,.009],[-.63,.002],[0,0],[.63,.002],[.94,.009],[1,.031],[1,.175]],f=[[.223,2.351,.007],[.229,2.376,.014],[.246,2.389,.017],[.279,2.388,.017],[.359,2.364,.016],[.483,2.308,.015],[.533,2.286,.015],[.563,2.252,.022]];for(let m=-2;m<=2;m++){let x=([g,d],[S,y,w])=>[m*(.193+.102*(y-2.25-d))+g*w,S+.007*m*m,y-d-.009*m*m];n(r,u,f,x,!0),n(s,[[-.42,-.001],[.42,-.001]],f.slice(1,-1),x,!0)}let p=[];for(let m=0;m<4;m++)for(let x=0;x<=5;x++){let g=(m+x/5)*Math.PI/2;p.push([m===0||m===3?1:-1,m<2?1:-1,Math.cos(g),Math.sin(g)])}p.push(p[0]);for(let m of[-1,1]){let x=([g,d,S,y],[w,b])=>{let T=d*.03+y*b,E=g*.126+S*b+.115*T;return[m*(.733+E),.452+T+.035*E,w-.102*E-.051*T]};n(i,p,[[2.129,.12],[2.241,.119],[2.285,.112],[2.297,.099],[2.286,.084]],x,m>0),n(l,p,[[2.238,.094],[2.298,.091],[2.331,.083],[2.351,.07],[2.357,.06],[2.354,.052],[2.343,.047],[2.292,.042],[2.239,.041]],x,m>0),n(s,p,[[2.348,.074],[2.354,.068],[2.357,.064]],x,m>0),t(i,m*.733,.452,2.216,.364,.161,.06,.026),t(o,m*.733,.452,2.276,.312,.119,.025,.012),t(a,m*.733,.434,2.292,.292,.031,.011,.005);for(let g of[-.092,-.031,.031,.092])n(l,[[-.008,-.062],[-.008,-.01],[-.005,-.002],[0,0],[.005,-.002],[.008,-.01],[.008,-.062]],[-.073,.073],([d,S],y)=>[m*(.733+g+d+.156*y),.452+y,2.326+S-.102*g],m>0);n(e,[[.959,2.183],[.978,2.244],[.997,2.262],[1.037,2.254],[1.078,2.222],[1.102,2.173],[1.113,2.103],[1.106,2.009]],[[.322,-.035],[.343,.002],[.387,.013],[.477,.012],[.558,-.008],[.601,-.026],[.621,-.064]],([g,d],[S,y])=>[m*(g+.045*(S-.46)),S,d+y],m>0)}}var je=[-52,-38,-29,-22,-17,-14,-11,-9,-7,-6,-3,0,3,6,7,9,11,14,17,22,29,38,52],uh=new Map;function Hi(n){if(uh.has(n))return uh.get(n);let t=Ce(1732+Math.imul(n,12839)),e=je.map(i=>{let r=Math.abs(i),s=xe((r-8)/22),o=$t(n,i+(t()-.5)*s*.52),a=Math.sin(n*.073+i*.034)*1.9+Math.cos(i*.5+n*.11)*1.1+Math.sin(n*.34+i*.3)*.46+t()*.37+2.91;return o.y+=s*a-xe((r-30)/22)*9,o});return uh.set(n,e),e}function He(n,t){let e=Math.floor(n*.5)*2,i=1;for(;i<je.length-1&&je[i]<t;)i++;let r=(n-e)*.5,s=pe((t-je[i-1])/(je[i]-je[i-1]),0,1),o=Hi(e),a=Hi(e+2),l=o[i-1],c=a[i],h=r>s?a[i-1]:o[i],u=1-Math.max(r,s),f=Math.min(r,s),p=1-u-f;return[u*l.x+p*h.x+f*c.x,u*l.y+p*h.y+f*c.y,u*l.z+p*h.z+f*c.z]}function nd(n,t,e,i,r){let s=t.x-n.x,o=t.z-n.z,a=e.x-n.x,l=e.z-n.z,c=i-n.x,h=r-n.z,u=s*l-o*a,f=(c*l-h*a)/u,p=(s*h-o*c)/u;if(f>=-1e-7&&p>=-1e-7&&f+p<=1.0000001)return n.y+f*(t.y-n.y)+p*(e.y-n.y)}var id=[0,-1,1];function En(n,t,e,i){let r=Math.floor(e/2)*2,s=1;for(;s<je.length-1&&je[s]<i;)s++;for(let o of id){let a=Hi(r+o*2),l=Hi(r+o*2+2);for(let c of id){let h=s+c;if(h<=0||h>=je.length)continue;let u=nd(a[h-1],a[h],l[h],n,t)??nd(a[h-1],l[h],l[h-1],n,t);if(u!==void 0)return u}}}var On=1.445,_i=1.041,ln=.48;function _l(){let n=Array.from({length:4},()=>[0,0,0]),t,e,i,r,s,o,a,l,c=0,h=0,u=0,f=0,p=0,m=0,x={feet:n,point:g,sample:d,base:0,spin:0,rear:0};function g(S,y,w){let b=s-S*l-y*a,T=o+S*a-y*l;return w[0]=t+i*S-r*y,w[2]=e+r*S+i*y,w[1]=En(w[0],w[2],b,T)??He(b,T)[1],w}function d(S,y,w=0){let b=$t(S.s,S.x),T=S.yaw+w;x.path=b,x.angle=b.a+T,t=b.x,e=b.z,i=Math.cos(x.angle),r=Math.sin(x.angle),s=S.s,o=S.x,a=Math.cos(T),l=Math.sin(T);for(let U=0;U<4;U++)g(U<2?-_i:_i,U%2?On:-On,n[U]);let E=n[0][1],M=n[1][1],v=n[2][1],_=n[3][1],C=(E+M+v+_)*.25,I=Math.atan2(E+v-M-_,4*On),D=Math.atan2(v+_-E-M,4*_i);if(!y)c=h=u=f=p=m=x.spin=x.rear=0;else{let U=(C-x.base)/y,z=pe((S.v-c)/y,-27,20),F=(Math.sin(S.s*2.41)*.011+Math.sin(S.s*.78)*.012)*(1+S.off*1.8);f+=.48*(h-U)+y*(420*(F-u)-25*f),u=pe(u+f*y,-.041,.065),m+=y*(235*(.00124*z-p)-20*m),p+=m*y,h=U,c=S.v;let W=S.v*y/ln;x.spin-=W,x.rear-=W*(1-S.drift*.94)}x.base=C,x.pitch=I+p,x.roll=D+S.roll*.79,x.heave=u}return x}var ms=[["07","Ember","#ff4108","#fff2df","#ff4108"],["24","Ion","#135fff","#13ffe6","#e3ff33"],["19","Solar","#ffbb10","#1a1938","#ff4223"],["88","Nova","#9627ed","#ff2c8e","#54faff"],["42","Frost","#fffafa","#0bd3bd","#192349"]];function rd(n,[t,,e,i,r]){let s="#17162c",o="#fff5e3",a=(h,u,f,p,m)=>{n.fillStyle=h,n.fillRect(u,f,p,m)},l=(h,...u)=>{n.fillStyle=h,n.beginPath();for(let f=0;f<u.length;f+=2)n.lineTo(u[f],u[f+1]);n.closePath(),n.fill()};if(n.clearRect(0,0,768,512),n.save(),n.beginPath(),n.rect(0,0,768,256),n.clip(),a(e,0,0,768,256),n.transform(1,0,-.38,1,54,0),t==="07"){a(o,-60,0,900,256),a(s,20,0,105,256),a(e,125,0,36,256),a("#ffb715",161,0,19,256),a(s,502,0,400,256),a(e,523,0,358,256),a(s,584,0,39,256);for(let h=0;h<3;h++)a(o,30+h*30,45,19,39);a(o,31,95,76,5),a(o,31,108,62,5)}else if(t==="24"){a(s,168,0,378,256);for(let h of[47,604])l(i,h-5,0,h+147,0,h+76,96,h+155,96,h-7,256,h+40,141,h-31,141),a(r,h-27,0,11,91)}else if(t==="19"){a(i,20,0,729,256),a(e,166,0,411,256);for(let h=0;h<5;h++)for(let u of[39,594])a(o,u+52*(h%2),h*52,52,52);a(r,166,0,20,256),a(r,557,0,20,256)}else if(t==="88"){a(s,-80,0,910,256);for(let h=0;h<3;h++)for(let u of[-68,547]){let f=u+h*73;l([i,e,r][h],f,0,f+54,0,f+125,128,f+54,256,f,256,f+70,128)}}else for(let h of[-32,556])l(r,h,256,h+114,0,h+246,256),l(i,h+66,256,h+154,76,h+230,256);n.fillStyle=t==="24"||t==="88"?o:s,n.font="1000 232px Arial",n.fillText(t,231,208),n.fillRect(236,221,261,8),n.fillRect(351,14,142,11),a(r,238,14,108,11),n.restore(),n.save(),n.translate(0,256),n.beginPath(),n.rect(0,3,768,251),n.clip();let c=(h,u,f)=>a(h,u,3,f,251);if(t==="07")c(i,203,94),c(i,150,29);else if(t==="24"){c(s,240,288);for(let h=0;h<3;h++){let u=-43+h*83;l(h===1?r:i,241,u,384,u+72,527,u,527,u+33,384,u+105,241,u+33)}}else if(t==="19"){c(s,285,198),c(r,257,15),c(r,496,15);for(let h=0;h<4;h++)a(o,285+h%2*99,3+h*63,99,63)}else if(t==="88")for(let h of[108,522])c(i,h,137),c(s,h+70,13),c(r,h+97,13);else c(i,97,214),c(r,316,62),c(r,388,18),l(r,110,222,204,26,298,222,210,146);n.restore()}function fh(n,t,e,i=!1,r=!1){let s=[],o=[],a=[],l=i?e+1:e;for(let[h,u]of t){let f=s.length/3;for(let p=0;p<l;p++){let m=Math.PI*((i?1:2)*p/e-.5),x=u*Math.cos(m),g=u*Math.sin(m);if(s.push(n*h,x,g),r&&a.push(.5-n*g,.5+x),f&&p<e){let d=f+p-l,S=f+(p+1)%l-l;o.push(d,S,d+l,S,S+l,d+l)}}}if(i)for(let h of[0,e]){let u=s.length/3;for(let[f,p]of t)s.push(n*f,0,h?p:-p);for(let f=2;f<t.length;f++)h?o.push(u,u+f,u+f-1):o.push(u,u+f-1,u+f)}n<0&&o.reverse();let c=new Ht;return c.setAttribute("position",new Lt(s,3)),r&&c.setAttribute("uv",new Lt(a,2)),c.setIndex(o),c.computeVertexNormals(),c}function sd(n){let t=[],e=[];for(let s=0;s<6;s++){let c=function(h){let u=t.length/3;for(let[f,p,m,x]of h){let g=t.length/3;for(let[d,S]of[[-.034,-x],[-.006,-x],[0,.005-x],[0,x-.005],[-.006,x],[-.034,x]])t.push(n*(f+d),p*a-(m+S)*l,p*l+(m+S)*a);if(g>u)for(let d=0;d<6;d++){let S=g+d,y=g+(d+1)%6;e.push(S-6,S,y,y,y-6,S-6)}}},o=s*Math.PI/3,a=Math.cos(o),l=Math.sin(o);c([[.2,.056,0,.034],[.214,.114,0,.027],[.222,.154,.003,.024]]);for(let h of[-1,1])c([[.218,.14,.009*h,.015],[.229,.203,.039*h,.013],[.226,.28,.081*h,.018]])}n<0&&e.reverse();let i=new Ht;i.setAttribute("position",new Lt(t,3)),i.setIndex(e);let r=i.toNonIndexed();return r.computeVertexNormals(),r}function od(){let n=new Ve,t=new Ve,e=[];n.add(t);let i=N=>new mn({color:N,side:Jt}),r=fs(16773855),s=fs(16728328),o=fs(16728328);r.userData.intake=s.color;let a=ze(1315107,.56,.085),l=ze(2697018,.42,.19),c=ze(527646,.078),h=ze(1578271,.89),u=ze(12369611,.255,.94);c.ior=1.52;let f=i(4586239),p=i(16722985),m=i(16755820),{door:x,plate:g,vent:d,rubber:S}=Jf(),y=Zf();for(let N of[S,h,u,a,l])N.defines.WHEEL_ARCH="";let w=[],b=td();t.add(b);function T(N,X,K,ut,st,at=t){let mt=new zt(N,X);return mt.position.set(K,ut,st),at.add(mt),mt}function E(N,X,K,ut,st,at,mt,P){return T(new Wn(st,at,mt),N,X,K,ut,P)}function M(N,X,K,ut,st,at,mt,P=.02){return T($f(st,at,mt,P),N,X,K,ut)}function v(N,X,K,ut,st,at,mt=0,P){let wt=T(new an(st,at),N,X,K,ut,P);return wt.rotation.y=mt,wt}function _(N,X,K,ut,st){let at=new B(...X),mt=new B(...K),P=at.clone().lerp(mt,.5);E(N,P.x,P.y,P.z,ut,st,at.distanceTo(mt)).quaternion.setFromUnitVectors(new B(0,0,1),mt.sub(at).normalize())}function C(N,X,K,ut,st,at){let mt=new Di({map:y,blending:fi,depthWrite:!1,color:at,opacity:.65});X<.6&&(mt.onBeforeCompile=wt=>{wt.vertexShader=wt.vertexShader.replace("mvPosition.xy += rotatedPosition;","mvPosition.xy += rotatedPosition; mvPosition.xyz*=1.+.155/mvPosition.z;")});let P=new ar(mt);return P.position.set(N,X,K),P.scale.set(ut,st,1),t.add(P),P}E(a,0,.535,0,1.91,.39,4.23);let I=ze(6359324,.16);Kf(T,s,r,a,c,x,I),M(h,0,1.109,.294,1.815,.098,2.013,.049),M(h,0,1.136,-.525,1.551,.141,.379,.066);let D=-.389;M(a,D,1.217,-.038,.422,.231,.215,.102);let U=(N,X,K,ut,st,at)=>{let mt=new ui(1,20,10,K,ut,st,at);mt.scale(.129*X,.158*X,.159*X),T(mt,N,D,1.427,-.047)};U(r,1,0,Math.PI*2,0,Math.PI),U(a,1.041,3.307,2.81,1.043,.686),U(u,1.046,3.307,2.81,1.023,.089),M(l,D,1.362,-.151,.219,.075,.126,.037);let z=new Ws(.141,.016,7,24);T(z,h,D,1.254,-.283).rotation.x=-.28,M(a,D,1.254,-.291,.262,.043,.044,.021);function F(N,X,K=.026){let ut=new B(...N),st=new B(...X),at=ut.clone().lerp(st,.5);T(new Fi(K,K,ut.distanceTo(st),12,1,!0),u,at.x,at.y,at.z).quaternion.setFromUnitVectors(new B(0,1,0),st.sub(ut).normalize())}F([-.68,1.518,.518],[.68,1.518,.518]);for(let N of[-1,1]){let X=N*.389;M(l,X,1.224,.132,.486,.317,.158,.078).rotation.x=.169,M(a,X,1.413,.182,.314,.209,.173,.084).rotation.x=.169;for(let K of[-1,1])M(a,X+K*.227,1.297,.076,.104,.155,.218,.05),M(o,X+K*.098,1.298,.232,.058,.174,.017,.008).rotation.x=.146;F([N*.826,1.105,.423],[N*.665,1.546,.522],.032),F([N*.675,1.52,.508],[N*.68,1.521,-.238]),F([N*.67,1.524,.519],[-N*.681,1.161,.961+.137*N],.024)}M(a,.5,1.658,.45,.067,.052,.089),_(a,[.5,1.665,.45],[.54,2.2,.74],.013,.012);let W=[0,.08,.19,.34,.5,.66,.81,.92,1],G=N=>2.241-.034*N*N-.062*N**8;I.emissive.set(3342858);let j=i(13565951),rt=(N,...X)=>T(lo(...X),N,0,0,0),ct=[-1.061,-1.049,-1.026,-1,-.95,-.89,-.8,-.66,-.46,-.23,0,.23,.46,.66,.8,.89,.95,1,1.026,1.049,1.061];M(a,0,.824,2.08,2.108,.414,.213,.08),rt(a,ct,[[.607,-.096],[.637,-.018],[.664,-.002],[.8,.002],[1.001,0],[1.02,-.009],[1.036,-.03],[1.04,-.097]],(N,[X,K])=>[N,X-.015*N*N,G(N)+K],!0),ed(rt,M,s,a,l,u,f,j),M(l,0,.786,2.246,.584,.174,.034),v(g,0,.786,2.266,.521,.136),E(u,0,.953,2.256,.229,.013,.02);for(let N=-1;N<=1;N++)E(r,N*.048,.958,2.274,.028,.058,.018).rotation.z=-.38;Qf(T,rt,M,s,r,o,l,a,u);let Rt=ze(1835528,.105),Pt=ze(6554907,.285,.44);Rt.ior=1.585;for(let N of[-1,1]){M(a,N*1.059,.477,0,.14,.146,1.86),E(o,N*1.116,.451,.005,.068,.032,1.75),M(a,N*1.044,.989,.46,.027,.05,.214),M(l,N*1.059,1.002,.454,.028,.031,.172),_(a,[N*.935,1.13,-.678],[N*1.19,1.244,-.668],.055,.055),M(a,N*1.169,1.236,-.689,.244,.137,.133,.05),M(o,N*1.175,1.266,-.705,.248,.105,.158,.049),M(u,N*1.169,1.246,-.62,.18,.077,.016);let X=(at,mt,P,wt)=>rt(at,mt,P,(gt,xt)=>{let[ot,kt,dt]=wt(gt,xt);return[N*ot,.805+.197*kt+.01*(ot-.7)-.012*ot*ot,G(ot)+dt]},N>0),K=(at,mt)=>{let P=.398+.077*mt+.019*mt*mt;return P+(1.028-.026*mt**4-P)*at},ut=(at,mt)=>X(at,W,mt,(P,[wt,gt])=>[K(P,wt),wt,gt]);ut(a,[[-.044,-.008],[-.019,.014],[.028,.021],[.974,.021],[1.025,.017],[1.054,-.008]]),ut(Pt,[[.021,.022],[.095,.028],[.161,.021],[.831,.021],[.931,.028],[.982,.022]]),ut(p,[[.052,.03],[.076,.034],[.115,.032]]),ut(m,[[.872,.029],[.898,.034],[.922,.03]]),X(Rt,[0,.016,.035,.067,.14,.28,.5,.72,.86,.933,.965,.984,1],[[.018,.015],[.052,.042],[.106,.056],[.195,.062],[.38,.068],[.625,.068],[.817,.063],[.897,.056],[.958,.042],[.984,.013]],(at,[mt,P])=>{let wt=(2*at-1)**12;return[K(at,mt),mt+.035*wt*(1-2*mt),P*(1-.72*wt)]});for(let at=0;at<3;at++){let mt=.549+at*.163,P=(wt,gt,xt)=>X(wt,[-1,-.84,0,.84,1],xt,(ot,[kt,dt,Bt=1])=>[mt+.092*(kt-.5)+gt*ot*Bt,kt,dt-.004*ot**6]);P(l,.056,[[.128,.027,.68],[.164,.032],[.826,.032],[.861,.027,.68]]),P(p,.044,[[.141,.033,.61],[.167,.038,.94],[.211,.042],[.78,.042],[.819,.038,.94],[.843,.033,.61]]),P(m,.018,[[.189,.044,.51],[.225,.046],[.763,.046],[.801,.044,.51]])}rt(d,W,[0,1],(at,mt)=>{let P=.34+.652*at;return[N*P,.685+.104*mt,G(P)+.008,at,mt]},N>0),w.push(C(N*.75,.912,2.334,.95,.455,16719889)),w.push(C(N*.73,.456,2.387,.84,.445,1629695));for(let at of[-On,On]){let mt=(gt,xt)=>T(fh(N,xt,28,!0),gt,0,.484,at);mt(s,[[.97,.639],[1.07,.638],[1.13,.634],[1.187,.623],[1.232,.601],[1.25,.579],[1.252,.556]]),mt(l,[[1.241,.577],[1.258,.574],[1.267,.567],[1.27,.553],[1.27,.536],[1.262,.526]]),mt(a,[[1.265,.531],[1.249,.52],[1.225,.516],[1.138,.516],[1.127,.51],[1.121,.476],[1.121,.33]]);let P=new Ve;P.position.set(N*_i,ln,at),n.add(P),e.push(P);let wt=(gt,xt,ot=48)=>T(fh(N,xt,ot,!1,gt===S),gt,0,0,0,P);wt(S,[[-.21,.28],[-.21,.415],[-.2,.444],[-.177,.46],[-.14,.467],[.14,.467],[.176,.46],[.198,.445],[.214,.419],[.222,.384],[.22,.336],[.206,.288]]),wt(a,[[.094,.001],[.094,.298],[.207,.298],[.22,.276],[.16,.252]],36),wt(l,[[.115,.233],[.136,.233],[.14,.223],[.14,.124],[.137,.115]],36),wt(u,[[.185,.292],[.213,.305],[.228,.302],[.237,.294],[.237,.281],[.228,.274],[.197,.27]]),wt(u,[[.15,.088],[.194,.094],[.21,.09],[.217,.08],[.217,.047]],30),wt(a,[[.21,.05],[.223,.049],[.228,.04],[.228,.001]],24),wt(o,[[.227,.034],[.234,.03],[.234,.001]],24),T(sd(N),u,0,0,0,P);for(let gt=0;gt<6;gt++){let xt=(gt+.5)*Math.PI/3,ot=new Fi(.014,.017,.016,6);ot.rotateZ(Math.PI/2),T(ot,a,N*.221,.067*Math.cos(xt),.067*Math.sin(xt),P)}for(let gt=0;gt<36;gt++)for(let xt of[-1,1]){let ot=(2*gt+(xt>0?.42:0))*Math.PI/36,kt=E(h,xt*.098,.463*Math.cos(ot),.463*Math.sin(ot),.183,.026,.057,P);kt.rotation.x=ot,kt.rotateY(xt*.24)}ch(P),E(a,N*1.039,.368,at+.511,.381,.389,.036).rotation.x=-.064}}ch(t),lh(c),lh(Rt,!0);function Qt(N,X,K){let{pitch:ut,roll:st,base:at,heave:mt}=X,P=ln*Math.cos(st);t.position.set(ln*Math.sin(st),ln-P*Math.cos(ut)+mt+Math.sin(K*29)*.002,-P*Math.sin(ut)),t.rotation.set(ut,0,st,"YXZ");for(let kt=0;kt<e.length;kt++){let dt=e[kt],Bt=kt%2===0;dt.position.y=ln+X.feet[kt][1]-at,dt.rotation.set(Bt?X.spin:X.rear,Bt?-N.steer*.3:0,0,"YXZ")}Pt.emissive.set(N.brake?15077391:2294022),Rt.emissive.set(N.brake?3605253:524289),p.color.set(N.brake?16732714:16190482),m.color.set(N.brake?16777178:16737079),I.emissive.set(N.brake?16724506:3867405);let wt=N.charge,gt=wt>=1,xt=N.boost>0&&N.gas?N.surge:0,ot=gt?.63+.086*Math.sin(22*N.t):wt*.35;vi.set(N.t,xt,wt,N.yaw),b.visible=wt>.025||xt>.01,f.color.set(gt?15400771:wt?16757049:4586239);for(let kt=0;kt<2;kt++){w[kt*2].material.opacity=N.brake?1:.46;let dt=w[kt*2+1];dt.material.color.set(gt?13303586:wt?16750357:1629695),dt.material.opacity=(N.gas?.86:.53)+.055*Math.sin(K*51)+xt*.39+ot*.67,dt.scale.set(.88+.7*xt+.81*ot,.48+.55*xt+.76*ot,1)}}function Gt(N){s.color.set(N[2]),r.color.set(N[3]),o.color.set(N[4]),rd(x.map.image.getContext("2d"),N),x.map.needsUpdate=!0}return{root:n,update:Qt,repaint:Gt}}var co="orbit-rally.ember-pass.1.ghost1",dh=8192;function ad(n,t){let e=null,i=!0;try{let[m,x]=JSON.parse(n.getItem(co));t&&m===Re(t)&&Array.isArray(x)&&x.length&&x.length<=dh&&x.every((g,d)=>Number.isSafeInteger(g)&&g>=0&&g<m*4+32&&(d?Math.floor(g/32)>Math.floor(x[d-1]/32):g<32))&&(e=x)}catch{}try{i=n.getItem(co+".hide")!=="1"}catch{}let r,s,o,a,l,c;function h(){r=[],s=a=0,o=-1,l=e?Ir():null,c={}}h();function u(m,x){let g=m.up|m.down<<1|m.left<<2|m.right<<3|m.hand<<4;if(g!==o&&r.length<=dh&&r.push(s*32+g),o=g,l&&l.s<3200){let d=e[a];Math.floor(d/32)===s&&(c.up=d&1,c.down=d>>1&1,c.left=d>>2&1,c.right=d>>3&1,c.hand=d>>4&1,a++),bo(l,c,x)}s++}function f(m,x,g){if(!(!x&&(e||Re(m)!==Re(g)))){e=r.length<=dh?r:null;try{e?n.setItem(co,JSON.stringify([Re(m),e])):n.removeItem(co)}catch{}}}function p(){i=!i;try{n.setItem(co+".hide",i?"0":"1")}catch{}}return{reset:h,step:u,save:f,toggle:p,get enabled(){return i},get available(){return!!e},get car(){return i&&l&&l.s<3200?l:null}}}function ld(n,t){let e=t.s-n.s,i=Math.max(e,1.7*Math.abs(t.x-n.x));return xe((i-2.5)/3)*xe((e+.75)/2)*(1-xe((e-65)/33))}function D1(n){let t=[];for(let[i,r]of n.root.children.entries())for(let s of r.children){if(!s.isMesh||s.material.transparent&&s.material.defines?.LAMINATE===void 0||!i&&s.material.map)continue;let o=s.geometry.index?s.geometry.toNonIndexed():s.geometry.clone();s.updateMatrix(),o.applyMatrix4(s.matrix),i&&o.translate(r.position.x,ln,r.position.z),o.deleteAttribute("uv");let a=s.material.color,l=a?Math.max(a.r,a.g,a.b):.25;o.setAttribute("shade",new ae(new Float32Array(o.attributes.position.count).fill(l),1)),t.push(o)}let e=ds(t);return t.forEach(i=>i.dispose()),e}function cd(n){let t=new Ve,e=_l(),i={value:0},r;function s(){let a=D1(n),l=new zt(a,new mn({transparent:!0,depthWrite:!0,colorWrite:!1,side:Jt})),c=new zt(a,new Zt({uniforms:{alpha:i},transparent:!0,depthWrite:!1,side:Jt,vertexShader:`
attribute float shade;
varying float tint,edge,height;
void main(){
vec4 pos=modelViewMatrix*vec4(position,1.);
vec3 n=normalize(normalMatrix*normal);
edge=pow(max(0.,1.-abs(dot(n,normalize(pos.xyz)))),2.);
tint=.1+.59*shade+.22*n.y;
height=position.y;
gl_Position=projectionMatrix*pos;
}`,fragmentShader:`
uniform float alpha;
varying float tint,edge,height;
void main(){
float glow=smoothstep(.65,1.,sin(height*66.))*.17;
vec3 color=mix(vec3(.015,.19,.41),vec3(.29,1.,1.),clamp(tint+edge+glow,0.,1.));
gl_FragColor=vec4(color,alpha*(.67+.14*tint+.17*edge));
}`}));l.material.forceSinglePass=c.material.forceSinglePass=!0,l.renderOrder=3,c.renderOrder=4;let h=Gi(192,88,u=>{u.fillStyle="#121738",u.beginPath(),u.moveTo(14,0),u.lineTo(192,0),u.lineTo(178,64),u.lineTo(116,64),u.lineTo(96,86),u.lineTo(76,64),u.lineTo(0,64),u.fill(),u.fillStyle="#6fffff",u.font="italic 900 48px Arial",u.textAlign="center",u.fillText("BEST",96,50)});r=new ar(new Di({map:h,transparent:!0,depthWrite:!1,fog:!1})),r.renderOrder=5,t.add(l,c,r)}function o(a,l){l&&!r&&s();let c=l?ld(a,l):0;if(t.visible=c>.015,!t.visible)return;e.sample(l,0),t.position.set(e.path.x,e.base,e.path.z),t.rotation.set(e.pitch,-e.angle,e.roll,"YXZ"),i.value=r.material.opacity=c;let h=1.05+.058*(l.s-a.s);r.scale.set(h,h*.46,1),r.position.set(0,2.26+.3*h,0)}return{root:t,update:o}}var U1=Ce(31),yi=Uint8Array.from({length:256*256},()=>U1()*256),yl=(n,t)=>yi[((t&255)<<8)+(n&255)];function Ml(n){let t=.0213*n+41.2-.5,e=.0127*n+9.8-.5,i=Math.floor(t),r=Math.floor(e),s=t-i,o=e-r,a=yl(i,r)*(1-s)+yl(i+1,r)*s,l=yl(i,r+1)*(1-s)+yl(i+1,r+1)*s;return(a*(1-o)+l*o)/255}function F1(){let n=Ce(69257),t=512,e=t*t,i=new Float32Array(e),r=new Float32Array(e),s=new Uint8ClampedArray(e*4),o,a;for(let c=0;c<8400;c++){c%4===0&&(o=n()*t,a=n()*t);let h=c%4?4+22*n():0,u=o+h*(n()-.5),f=a+h*(n()-.5),p=1.03+(c%4?2.87:4.26)*n()**2.7,m=n()*6.283,x=Math.cos(m)/p,g=Math.sin(m)/p,d=1.01+.87*n(),S=n()*.64-.32,y=p*(.23+.31*n()),w=n()*.64-.25;for(let b=Math.floor(f-p-1);b<=f+p+1;b++)for(let T=Math.floor(u-p-1);T<=u+p+1;T++){let E=(T-u)*x+(b-f)*g,M=((b-f)*x-(T-u)*g)*d,v=1-E*E-M*M+.23*E*M*(E+M);if(v<-.48)continue;let _=(b&511)*512+(T&511),C=y*Math.min(v,.72+.21*E+S*M,1.29+.9*M-.49*E);C>i[_]?(i[_]=C,r[_]=w*Math.min(1,3*v)-.16*Math.max(0,1-4*v)):i[_]||(r[_]=Math.min(r[_],-.16*(1+2*v)))}}for(let c=0;c<e;c++){let h=c&-512;s[c*4]=128+255*r[c],s[c*4+1]=128+63*(i[h|c+1&511]-i[h|c-1&511]),s[c*4+2]=128+63*(i[c+t&e-1]-i[c-t&e-1]),s[c*4+3]=Math.min(255,245*i[c])}let l=new Dn(new Uint8Array(s.buffer),t,t,Ee);return l.wrapS=l.wrapT=Pi,l.magFilter=Ie,l.minFilter=Oe,l.anisotropy=2,l.generateMipmaps=!0,l.needsUpdate=!0,l}var bl=F1(),hd=`
uniform sampler2D chips;
const mat2 chipBasis=mat2(.93,-.367,.367,.93);
vec2 chipUV(vec2 p){
return chipBasis*p*.192+.021*sin(p.yx*vec2(.85,1.18)+p*.24);
}
vec4 fragmentsAt(vec2 p){return texture2D(chips,chipUV(p));}
`;var ho={imprint:{value:null},printCenter:{value:new Vt}};function ud(n){let t=new Je(512,512,{format:Qs,depthBuffer:!1,generateMipmaps:!0,minFilter:Oe}),e=new Un,i=ho.printCenter.value;ho.imprint.value=t.texture;let r=90,s=r*4,o=new Ht,a=[],l=new ae(new Float32Array(s*3),3).setUsage(gi),c=new ae(new Float32Array(s*4),4).setUsage(gi),h=new ae(new Float32Array(s),1).setUsage(gi);o.setAttribute("position",l),o.setAttribute("mark",c),o.setAttribute("shear",h);for(let T=r-2;T>=0;T--)for(let E=0;E<2;E++){let M=4*T+2*E;a.push(M,M+1,M+4,M+1,M+5,M+4)}o.setIndex(a),o.setDrawRange(0,0);let u=new Zt({uniforms:{printCenter:ho.printCenter},depthTest:!1,depthWrite:!1,side:Jt,blending:Fn,vertexShader:`
attribute vec4 mark;
attribute float shear;
uniform vec2 printCenter;
varying vec4 trail;
varying float push;
void main(){
trail=mark;push=shear;
gl_Position=vec4((position.xz-printCenter)*.25,0.,1.);
}`,fragmentShader:`
varying vec4 trail;
varying float push;
void main(){
float x=abs(trail.x);

float t=trail.y*${(36/(2*Math.PI*ln)).toFixed(5)}+.71*x+.42*step(0.,trail.x);
float sharp=1.-smoothstep(.14,.69,fwidth(t));
float lug=1.-smoothstep(.238,.36,abs(fract(t)-.5));


float smear=smoothstep(.05,.48,trail.w);
float pattern=mix(.55,lug,sharp*(1.-smear));
float groove=smoothstep(.014,.086,x);
float tex=(.29+.71*pattern)*mix(.41+.59*groove,1.,smear);
float lip=smoothstep(.57,.81,x);
float berm=lip*(1.-smoothstep(.8,1.,x))*(.64+.56*push*trail.x);
gl_FragColor=vec4(vec2((1.-lip)*tex,berm)*trail.z,0.,1.);
}`}),f=new zt(o,u);f.frustumCulled=!1;let p=Array.from({length:r},()=>({p:Array.from({length:4},()=>[0,0,0]),s:0,opacity:0,slip:0})),m=0,x=0,g=-1,d=!1,S=!1;function y(){g=-1,x=0,m=0,o.setDrawRange(0,0)}function w(T,E){if(T.s<g&&y(),T.v<1.5||T.s-g<.27)return;let M=p[m];g=T.s,M.s=-E.rear*ln;let v=pe(Math.abs(T.vx)*.038+.65*T.drift+.29*T.brake,0,1),_=Ml(T.s-On);M.opacity=(.4+.36*v)*(.69+.59*_),M.slip=Math.max(T.drift,.68*v),M.push=pe((T.vx-Math.sin(T.yaw)*T.v)*.085,-1,1);for(let C=0;C<4;C++){let I=(C<2?-1:1)*_i+(C%2?1:-1)*(.231+.045*_+v*.066);E.point(I,On,M.p[C])}x=Math.min(x+1,r),m=(m+1)%r,d=!0}function b(T,E){if(T.s<=0){y(),n&&!S&&(n.setRenderTarget(t),n.render(f,e),n.setRenderTarget(null),S=!0);return}if(!d)return;for(let v=0;v<x;v++){let _=p[(m+r-1-v)%r];for(let C=0;C<4;C++){let[I,D,U]=_.p[C],z=v*4+C;l.setXYZ(z,I,D,U),h.setX(z,_.push),c.setXYZW(z,C%2?1:-1,_.s,_.opacity*Math.min(1,(x-1-v)/7),_.slip)}}if(l.needsUpdate=!0,c.needsUpdate=!0,h.needsUpdate=!0,o.setDrawRange((r-x)*12,Math.max(0,x-1)*12),d=!1,!n)return;let M=E.path;i.set(Math.round((M.x-3.3*Math.sin(M.a))*64)/64,Math.round((M.z+3.3*Math.cos(M.a))*64)/64),n.setRenderTarget(t),n.render(f,e),n.setRenderTarget(null),S=!1}return{mesh:f,sample:w,update:b}}var Mr=10,uo=48,fo={stoneDepth:{value:null},stoneCenter:{value:new B}};function N1(n,t){let e=new Uint8Array(262144),i=new Dn(e,512,512,pi);i.magFilter=Ie,i.minFilter=Oe,i.generateMipmaps=!0,fo.stoneDepth.value=i;let r=64/3,s=fo.stoneCenter.value,[o,a,l]=xi,c=o/Math.hypot(o,l),h=l/Math.hypot(o,l);return u=>{let f=$t(4*u+2),p=Math.round(f.x*r),m=Math.round(f.z*r);s.x=p/r,s.y=m/r,e.fill(0);for(let x=0;x<n.count;x++){let g=r*Math.sqrt(t.getX(x)*t.getZ(x)),d=.42*r*t.getY(x)*Math.hypot(o,l)/a,S=n.getX(x)*r-p+255.5-c*d,y=n.getZ(x)*r-m+255.5-h*d,w=g+.51,b=w+d,T=1.43*b,E=231*Math.min(1,g*g);for(let M=Math.max(0,Math.ceil(y-T));M<=y+T&&M<512;M++)for(let v=Math.max(0,Math.ceil(S-T));v<=S+T&&v<512;v++){let _=v-S,C=M-y,I=(_*c+C*h)/b,D=(C*c-_*h)/w,U=M*512+v;e[U]=Math.max(e[U],E*(1-.5*(I*I+D*D)))}}i.needsUpdate=!0}}function fd(n=[]){let t=new ur().copy(new ui(1,8,5));t.instanceCount=Mr*uo;let e=new Xn(new Float32Array(Mr*uo*4),4),i=new Xn(new Float32Array(Mr*uo*4),4),r=N1(e,i),s=e.count+n.length,o=S=>new Xn(new Float32Array(s*S),S).setUsage(gi),a=o(4),l=o(4),c=o(1);t.setAttribute("roll",c),t.setAttribute("anchor",a),t.setAttribute("shape",l);let h=new Ui,u=new oe,f=new hi(new B,.21),p=new Zt({uniforms:{...Ke,...Bn,...Tn},vertexShader:An+`
attribute vec4 anchor,shape;
attribute float roll;
varying vec3 world,slope,shade;
void main(){
float sn=sin(anchor.w),cs=cos(anchor.w);
mat2 spin=mat2(cs,sn,-sn,cs);
vec3 scale=shape.xyz;
vec3 q=position;
q.x+=.23*q.z*q.y+.082*q.z;
q.z+=.124*q.x*q.x;
q*=scale;
slope=normalize(normal/scale);
if(roll!=0.){
float c=cos(roll),s=sin(roll);
mat2 turn=mat2(c,s,-s,c);
q.xy=turn*q.xy;slope.xy=turn*slope.xy;
}
q.xz=spin*q.xz;
float fade=1.-smoothstep(19.,28.,length(anchor.xz-cameraPosition.xz));
world=anchor.xyz+q*fade;
slope.xz=spin*slope.xz;
oreLight=spill(world,slope);
shade=mix(vec3(.326,.13,.14),vec3(.975,.667,.385),shape.w);
shade*=roll!=0.?1.:.38+.62*smoothstep(-.1,.83,position.y);
gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,fragmentShader:Jn+Vi+`
varying vec3 oreLight;
varying vec3 world,slope,shade;
void main(){
vec3 v=normalize(cameraPosition-world);
vec3 lit=sunlightAt(world+vec3(0.,.24,0.))*bodySun(world,1.5);
gl_FragColor=vec4(mineral(shade,normalize(slope),v,.86,lit,.83,oreLight),1.);
}`}),m=new zt(t,p);m.frustumCulled=!1;let x=Array(Mr),g;function d(S,y){let w=Math.floor(S/4);if(g!==w)for(let T=w-3;T<w+Mr-3;T++){let E=(T+Mr)%Mr;if(x[E]===T)continue;x[E]=T;let M=Ce(Math.imul(T+71,982157)),v,_,C;for(let I=0;I<uo;I++){I%3===0&&(v=T*4+M()*4,C=Ml(v),_=(M()<.5?1:-1)*(I%9===0?M()*5.8:4.92-1.62*C+M()*5.4));let D=v+(M()-.5)*.77,U=_+(M()-.5)*1.1,[z,F,W]=He(D,U),G=(.017+.063*M()**2)*(Math.abs(U)<4.9?.68:1)*(.66+.66*C),j=G*(.44+.42*M()),rt=E*uo+I;e.setXYZW(rt,z,F-j*.18,W,M()*6.28),i.setXYZW(rt,G,j,G*(.57+.72*M()),M())}}g!==w&&r(w),fo.stoneCenter.value.z=S,g=w,y&&(y.updateMatrixWorld(),h.setFromProjectionMatrix(u.multiplyMatrices(y.projectionMatrix,y.matrixWorldInverse)));let b=0;for(let T=0;T<e.count;T++){if(y){f.center.fromBufferAttribute(e,T);let E=f.center.x-y.position.x,M=f.center.z-y.position.z;if(E*E+M*M>784||!h.intersectsSphere(f))continue}a.copyAt(b,e,T),l.copyAt(b,i,T),c.setX(b,0),b++}for(let T=0;T<n.length;T++){let E=n[T];if(E.life<=0||(f.center.set(E.x,E.y,E.z),y&&!h.intersectsSphere(f)))continue;let M=E.size*Math.min(1,E.life*9);a.setXYZW(b,E.x,E.y,E.z,E.angle),l.setXYZW(b,.53*M,.32*M,.61*M,.16+.67*(T*37%71)/71),c.setX(b++,.69*E.angle)}t.instanceCount=b,a.needsUpdate=l.needsUpdate=c.needsUpdate=!0}return{mesh:m,update:d}}var dd=new Map;function ph(n){let t=dd.get(n);if(t)return t;let e=document.createElement("canvas");e.width=240,e.height=432;let i=e.getContext("2d",{alpha:!1});i.fillStyle="white",i.fillRect(0,0,240,432),i.fillStyle="black";let r=new lr(e);return r.flipY=!1,t={g:i,texture:r},dd.set(n,t),t}function B1(n,t,e){let i=Math.floor(n/100)*100,r=s=>{if(s<-100||s>3300)return;let{g:o,texture:a}=ph(s);o.setTransform(5,0,0,4,(24+t)*5,(n-s+4)*4),e(o),a.needsUpdate=!0};r(i),n-i<30&&r(i-100),n-i>70&&r(i+100)}function $n(n,t,e,i,r=.32){B1(n,t,s=>{s.globalAlpha=r*.46;for(let o of[1,.75,.5])s.beginPath(),s.ellipse(0,0,e*o,i*o,0,0,Math.PI*2),s.fill()})}var br=new B(1e4,1e4,1);function O1(){let n=[],t=[];function e(p,m,x,g,d=g){n.push(...p,...m,...x),t.push(...g,...g,...d)}function i(p,m,x,g,d,S=d){e(p,m,x,d,S),e(x,g,p,S,d)}let r=[34,21,74],s=[131,46,136],o=[26,77,145],a=[255,102,98],l=[255,239,189],c=[80,255,246],h=[255,169,78],u=[[0,-7,10,2.61],[2.6,-7.7,8.6,2.13],[5.1,-5.7,6.3,1.12],[9,-4.8,4.8,.86],[14,-2.3,4.9,.58],[18,1.8,6.2,.39],[21,6.9,7,.02]];for(let p of[-1,1]){for(let x of[-1,1]){let g;for(let d=0;d<u.length;d++){let[S,y,w,b]=u[d],T=[[0,0],[.08,.48],[.17,.76],[.39,1],[.61,.77],[.74,.47],[.82,.27],[1,0]].map(([v,_])=>[p*S,b*_*x,y+(w-y)*v]),E=x===1?s:o,M=[d<3?l:h,a,r,E,r,d<2?s:c,s,a];if(g)for(let v=0;v<7;v++)i(g[v],T[v],T[v+1],g[v+1],M[v],M[v+1]);g=T}}let m=(x,g,d)=>[x*p,g,d];i(m(1,-.49,-5),m(3,.15,-6),m(3.9,.18,-11.7),m(3.24,-.26,-10.1),a,h),i(m(2.51,-1.43,-6.96),m(3.8,-.99,-6.16),m(4.35,-.82,-4.6),m(2.66,-1.8,-5.66),l,c);for(let x=0;x<3;x++){let g=-3.2+x*1.39;e(m(1.7,-2.5,g+1.1),m(4.53,-1.44,g-1.4),m(3.16,-2.15,g+1.07),c,o)}}for(let p of[-1,0,1]){let m;for(let x=0;x<=20;x++){let g=x/20,d=6+g*(p?18:30),S=p*(1.67+4.66*g),y=g*(p?2:-2),w=.16+.31*(1-g)+Math.max(0,1-Math.abs(x-18)*.5)*.73,b=[[S,y-w,d],[S,y+w,d]];m&&i(...m,b[1],b[0],x>17?l:p?a:c,x>17||p?h:c),m=b}}let f=new Ht;return f.setAttribute("position",new Lt(n,3)),f.setAttribute("color",new Hn(t,3,!0)),f}function pd(){let n=new Ve,t=O1(),e=$t(1128);n.position.set(e.x,0,e.z),n.rotation.y=-e.a;let i={value:0},r=new Zt({uniforms:{clock:i},vertexColors:!0,side:Jt,transparent:!0,vertexShader:`
uniform float clock;
varying vec3 tint;
varying vec2 field;
void main(){
float u=abs(position.x)/21.,v=max(0.,position.z-8.);
float size=length(modelMatrix[0].xyz);
float phase=clock*(3.15-.73*size)+size*6.4;
field=vec2(abs(position.x),position.z);
vec3 p=position;
p.y+=u*u*(1.+7.*sin(phase-u*2.2-p.z*.065));
p.y+=v*.123*sin(phase-v*.31+p.x*.19);
p.x+=v*.082*cos(phase-v*.29);
vec4 eye=modelViewMatrix*vec4(p,1.);
tint=mix(color,vec3(.92,.46,.61),.55*smoothstep(35.,250.,-eye.z));
gl_Position=projectionMatrix*eye;
}`,fragmentShader:`
varying vec3 tint;
varying vec2 field;
uniform float clock;
void main(){
float x=field.x-7.;
vec2 q=vec2(fract(x*.5)-.5,field.y+1.3-.042*x*x);
float spot=(1.-smoothstep(.10,.24,dot(q,q)))*step(.0,x)*step(x,10.);
vec3 glow=vec3(.44,.92,1.)*(.63+.31*sin(clock*4.1-x*.51));
gl_FragColor=vec4(tint+spot*glow,smoothstep(-3.42,-2.1,clock)*(1.-smoothstep(7.,9.,clock)));
}`});r.forceSinglePass=!0;let s;function o(c){c.s<950?s=null:s==null&&(s=c.t)}let a=[[0,0,0,1],[-42,5,-20,.56],[38,8,-36,.48]];for(let[,,,c]of a){let h=new zt(t,r);h.scale.setScalar(c),n.add(h)}function l(c){c.s<950&&(s=null);let h=c.t-s-3.42;if(n.visible=s!=null&&c.s<1470&&h<9,!n.visible)return br.set(1e4,1e4,1),0;i.value=h,n.children.forEach((y,w)=>{let[b,T,E]=a[w],M=h*(2.42+w*.19)+w*1.86;y.position.set(b+15*h,T+29.4+1.11*Math.sin(M),E-117+9*h),y.rotation.set(.05*Math.cos(M),-2.111,.43+.12*Math.cos(h*.83+w),"YXZ")});let u=15*h-30,f=-95+9*h,p=Math.cos(e.a),m=Math.sin(e.a);br.set(e.x+p*u-m*f,e.z+m*u+p*f,1+.13*Math.sin(h*2.42));let x=$t(c.s,c.x),g=x.x-br.x,d=x.z-br.y,S=Math.abs(.122*g+.992*d)*br.z;return .62*xe(.5+(7.75-.425*S-Math.abs(-.992*g+.122*d-.0195*S*S))/3)}return{group:n,update:l,sample:o}}var po=new Uint8Array(yi.length*4);for(let n=0;n<yi.length;n++){let t=n&65280;po[4*n]=yi[n],po[4*n+1]=128+Math.round(.498*(yi[t|n+1&255]-yi[t|n-1&255])),po[4*n+2]=128+Math.round(.498*(yi[n+256&65535]-yi[n-256&65535])),po[4*n+3]=255}var cn=new Dn(po,256,256,Ee);cn.wrapS=cn.wrapT=Pi;cn.magFilter=Ie;cn.minFilter=Oe;cn.generateMipmaps=!0;cn.needsUpdate=!0;var md=`
uniform sampler2D grain;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return n(p)*.52+n(p*2.3)*.26+n(p*5.1)*.14+n(p*11.2)*.08;}
float sat(float a){return clamp(a,0.,1.);}
float band(float v,float w,float f){return 1.-smoothstep(w-f,w+f,abs(v));}
`,gd=md+`
const mat2 wind=mat2(.849,.528,-.528,.849);
float column(vec3 origin,vec3 r,out vec2 cell,out float pile){
vec2 hit=(origin.xz+r.xz*((3670.-origin.y)/r.y))*.00061;
cell=wind*hit;
float warp=fbm(cell*.83);
cell=cell*vec2(.95,2.04)+vec2(6.4,1.53)+vec2(.56,1.47)*(warp-.5);
pile=fbm(cell);
float wisps=fbm(cell*vec2(2.7,4.2)+1.1*pile);
float mass=smoothstep(.371,.824,pile+.36*(wisps-.5));
float trans=exp(-1.01*mass/max(r.y,.52));
return (1.-trans)*smoothstep(.18,.71,r.y);
}`;function xd(n){let t=new Je(64,224,{format:pi,depthBuffer:!1}),e=new Zt({uniforms:{grain:{value:cn}},vertexShader:"void main(){gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:gd+`
void main(){
vec3 s=${Zn},a=normalize(cross(s,vec3(0.,1.,0.))),b=cross(a,s);
vec4 bounds=${sh};
vec2 p=bounds.xy+16.*gl_FragCoord.xy;
vec2 cell;
float pile,sum=0.;
for(int i=0;i<16;i++){
float t=float(i)*2.399963;
vec3 ray=normalize(s+.0375*sqrt((float(i)+.5)/16.)*(cos(t)*a+sin(t)*b));
sum+=column(vec3(p.x,0.,p.y),ray,cell,pile);
}
gl_FragColor=vec4(sum/16.,0.,0.,1.);
}`}),i=new zt(new an(2,2),e);return i.frustumCulled=!1,n.setRenderTarget(t),n.render(i,new or),n.setRenderTarget(null),i.geometry.dispose(),e.dispose(),Ke.cloudDepth.value=t.texture,t}var mh=new B,mo=new zt(new ui(520,40,24),new Zt({side:Ge,depthWrite:!1,fog:!1,uniforms:{grain:{value:cn},giant:{value:mh},probe:{value:!1}},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:gd+`
varying vec3 ray;
uniform vec3 giant;
uniform bool probe;
void main(){
vec3 r=normalize(ray);
vec2 uv=vec2(atan(r.x,-r.z),asin(r.y));
float h=uv.y;
float haze=fbm(uv*vec2(4.,7.))-.5;
float d=h+haze*.08;
vec3 col=mix(vec3(1.,.69,.49),vec3(1.,.444,.493),smoothstep(-.03,.105,d));
col=mix(col,vec3(.463,.244,.692),smoothstep(.052,.27,d));
col=mix(col,vec3(.064,.068,.296),smoothstep(.19,.56,d));
float sun=length(r-${Zn});
col+=vec3(.6,.325,.13)*exp(-4.*sun)+vec3(.21,.092,.033)*exp(-3.*abs(uv.x-.24)-6.*abs(h));

if(!probe)col=mix(col,vec3(1.,1.,.8),1.-smoothstep(.037,.038,sun));
vec2 st=uv*146.;
float id=n(floor(st)+.5);
float br=1.-smoothstep(.01,.14,length(fract(st)-.5));
col+=step(.956,id)*br*sat(h*4.5);

vec2 u=uv-giant.xy;
u.x*=1.-.625*max(0.,giant.y-.146);
u=mat2(.945,-.327,.327,.945)*u;
u/=giant.z;
float size=length(u),ring=length(u*vec2(1.,5.65));
float plane=smoothstep(1.32,1.34,ring)*(1.-smoothstep(2.08,2.1,ring));
plane*=.56+.22*sin(ring*50.)+.08*sin(ring*116.);
plane+=band(ring-1.79,.026,.006)*.52+band(ring-2.21,.012,.006)*.53+band(ring-1.24,.012,.008)*.46;
vec3 peach=vec3(1.,.835,.659);
col+=vec3(.27,.15,.16)*exp(-abs(size-1.)*3.);
if(u.y>0.)col=mix(col,peach,plane);
float z=sqrt(max(0.,1.-size*size));
float belt=u.y-.19*z+.058*(fbm(u*5.)-.4);
vec3 bands=mix(vec3(.812,.36,.471),vec3(1.,.79,.57),smoothstep(.25,.82,fbm(vec2(u.x*1.6,belt*15.))));
bands+=.085*sin(belt*14.)+.027*sin(belt*93.);
float diffuse=smoothstep(-.35,.6,dot(vec3(u,z),normalize(vec3(-1.,.3,.14))));
vec3 planet=mix(vec3(.46,.207,.537)+bands*.16,bands,diffuse);
planet+=pow(1.-z,2.)*vec3(.61,.45,.22);
planet=mix(planet,vec3(1.,.58,.53),sat(.24-h)*2.3);
col=mix(col,planet,1.-smoothstep(.995,1.005,size));
if(u.y<0.)col=mix(col,peach,plane);
float moon=length(uv-vec2(.157,.216));
col=mix(col,vec3(1.,.87,.69),1.-smoothstep(.019,.02,moon));


vec2 q=r.xz/max(.14,.145+r.y)+cameraPosition.xz/1780.;
vec2 shear=vec2(q.x-.48*q.y,q.y+.22*q.x);
shear*=vec2(2.6,4.7);
float curl=fbm(q*3.5);
vec2 p=shear+vec2(1.9,2.5)*curl;
float cloud=fbm(p)*.74+.26*curl;
vec2 toward=${Zn}.xz;
vec2 breeze=vec2(toward.x-.48*toward.y,toward.y+.22*toward.x);
float lit=clamp(.54+3.2*(cloud-n(p+vec2(.22,.36)*breeze)),0.,1.);
float cover=smoothstep(.48,.79,cloud)*smoothstep(.03,.145,h)*(1.-smoothstep(.19,.53,h));
vec3 vapor=mix(vec3(.534,.258,.526),vec3(1.,.655,.543),lit*.77+.22*exp(-sun*2.));
col=mix(col,vapor,.6*cover);


if(r.y>.18){
vec2 cell;
float pile;
float opacity=column(cameraPosition,r,cell,pile);
vec2 lightStep=(wind*toward)*vec2(.17,.36);
float rim=clamp(.56+2.7*(pile-n(cell+lightStep)),.15,1.);

float phase=.8064*pow(1.1936-.88*dot(r,${Zn}),-1.5);
vec3 radiance=vec3(.12,.095,.248)+vec3(.88,.497,.387)*rim*(.21+phase*.72);
vec3 skyLight=sRGBTransferEOTF(vec4(col,1.)).rgb;
vec3 outLight=mix(skyLight,radiance,opacity);
float high=max(max(outLight.r,outLight.g),outLight.b);


float scale=probe?max(1.,high):1.+max(0.,high-.66)*.79;
col=sRGBTransferOETF(vec4(outLight/scale,1.)).rgb;
gl_FragColor=vec4(col,probe?1.-(scale-1.)*.2:1.);
}else gl_FragColor=vec4(col,1.);
}`}));mo.renderOrder=-100;var Sl=new fe,vd=n=>new Zt({defines:{TRACK_FILTER:1},uniforms:{...Ke,...Bn,...Tn,...ho,...fo,contactPose:{value:ah},car:{value:Sl},ray:{value:br},motor:{value:vi},grain:{value:cn},chips:{value:bl},shadows:{value:ph(n).texture},tile:{value:n}},side:Jt,vertexShader:An+`
varying vec2 coord;
varying vec3 pos,grade;
void main(){
coord=uv;pos=position;grade=normal;
oreLight=spill(position,normal);
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,fragmentShader:md+Jn+Vi+hd+`
varying vec3 oreLight;
uniform vec3 contactPose;
varying vec2 coord;
varying vec3 pos,grade;
uniform sampler2D shadows,imprint,stoneDepth;
uniform vec3 stoneCenter;
uniform vec2 printCenter;
uniform float tile;
uniform vec4 car,motor;
uniform vec3 ray;
float roundedBox(vec2 p,vec2 size){
vec2 q=abs(p)-size;
return length(max(q,0.))+min(max(q.x,q.y),0.);
}


vec3 gravelBed(vec2 uv,float density,float size){
vec2 ax=dFdx(uv),ay=dFdy(uv);
float pixel=sqrt(dot(ax,ax)+dot(ay,ay));
vec2 id=floor(uv);
vec3 k=fract(vec3(id.xyx)*vec3(.1031,.11369,.13787));
k+=dot(k,k.yzx+33.33);
k=fract((k.xxy+k.yzz)*k.zyx);
float seed=fract(dot(k,vec3(3.71,7.3,2.79)));
float r=(.073+.135*k.z*k.z)*size;
float fill=smoothstep(.85,1.14,seed+density)*(1.-smoothstep(.71,3.04,pixel/r));
vec2 p=fract(uv)-.5-.39*(k.xy-.5);
float shear=(k.x-.5)*.67,stretch=.96+.59*k.y;
vec2 e=vec2(p.x+shear*p.y,p.y*stretch)/r;
float q=length(e)+.17*clamp(e.x*e.y,-.64,.64)*sign(k.y-.5),blur=clamp(.39*pixel/r,.21,.54);
float rock=(1.-smoothstep(.82-blur,.82+blur,q))*fill;
float pit=(1.-smoothstep(.95-blur,.95+blur,q))*fill;
vec2 slope=vec2(e.x,shear*e.x+stretch*e.y);
return vec3(rock*(.012+.568*fract(5.3*k.z+2.1*k.x))-.21*pit,-.87*slope*rock);
}
void main(){
float dist=length(pos-cameraPosition);


vec3 dx=dFdx(pos),dy=dFdy(pos);
float resolved=1.-smoothstep(.024,.09,sqrt(dot(dx,dx)+dot(dy,dy)));
float x=abs(coord.x),s=coord.y;
float section=n(vec2(.0213*s+41.2,.0127*s+9.8));
float mass=n(vec2(.37*coord.x+.052*s,.19*s-.15*coord.x));
float patchiness=smoothstep(.22,.78,.62*mass+.38*section);
float drift=(n(vec2(63.7,s*.066))-.5)*.62+.13*sin(.083*s);
vec3 fine=sediment(grain,coord*36.),pack=sediment(grain,coord*4.);
float b=n(coord*.4),sand=pack.r+.5,grainy=fine.r*(.63+.37*resolved)+.5;
float marks=n(coord*vec2(6.,.31));
float edge=smoothstep(5.8,6.8,x+.94*(b-.5)+.64*(sand-.5));
vec3 floorColor=mix(vec3(.842,.41,.223),vec3(.63,.246,.216),edge);
float streak=fbm(coord*vec2(1.2,.12));
floorColor+=vec3(1.,.78,.75)*(.13*(b-.5)+.15*(sand-.5)+.18*(grainy-.5)+(streak-.5)*.23+(marks-.5)*.13);


float wear=smoothstep(4.85,7.55,x+b*.61-.26);
float deposited=smoothstep(.446,.756,.46*mass+.34*b+.20*section+.21*wear+.135*(streak-.5));
float path=abs(coord.x-drift+.102*(b-.5)+.034*(sand-.5));
float old=abs(coord.x+.53*drift+.93*(n(vec2(27.2,.034*s+1.35))-.5)+.074*(b-.5));
float g1=path-1.06,g2=old-3.51;
float remnant=(.21+.58*smoothstep(.18,.78,streak+.26*(marks-.5)))*(1.-.59*deposited);
float rut=band(g1,.28,.22)+remnant*band(g2,.26,.22)+.24*band(old-5.2,.21,.2);
float pressure=clamp(.92+.47*(streak-.5)-.36*patchiness+.27*(marks-.5)-.25*deposited,.24,1.);
float packedLane=rut*pressure;
float loose=clamp(.12+.81*patchiness+.29*edge-.79*packedLane,0.,1.);
floorColor*=1.-(.115+marks*.152)*packedLane;
floorColor+=vec3(.104,.083,.051)*(loose-.34)+.068*pressure*band(path-1.52,.12,.09);
floorColor*=1.-.2*smoothstep(7.,13.,x);

float fringe=band(x-6.15+.4*(b-.5)+.27*(sand-.5),.19,.17);
float ridges=fbm(vec2(coord.x*11.5+.52*sin(s*.19),s*.8))-.5;
floorColor+=vec3(1.,.81,.57)*(.144*ridges+.068*fringe)*(1.-.5*edge);
float flecks=n(coord*vec2(10.,13.));
floorColor-=smoothstep(.66,.92,flecks)*(.067+.065*wear)*resolved;
floorColor+=smoothstep(.79,.974,1.-flecks)*(.047+.055*wear)*resolved;
float across=abs(g1)<abs(g2)?g1:g2;
float bank=abs(g1)<abs(g2)?1.:remnant;
float groove=band(g1,.203,.051)+remnant*band(g2,.211,.057);
float phase=s*${(36/(2*Math.PI*ln)).toFixed(5)}+abs(across)*2.85+.42*step(0.,across)+1.21*section+.6*mass;
float tread=.5+(.5-smoothstep(.225,.39,abs(fract(phase)-.5)))*(1.-smoothstep(.2,.75,fwidth(phase)));
float lip=band(abs(across)-.273,.041,.04)*bank;
vec2 chipCoord=chipUV(pos.xz);
vec4 shard=texture2D(chips,chipCoord);

float height=texture2D(chips,chipCoord+chipBasis*keyLight.xz*(.00096/keyLight.y)).a;
float shelter=smoothstep(.14,.79,height-shard.a)*resolved*resolved;
vec2 at=pos.xz-printCenter;
float taper=1.-smoothstep(3.29,3.98,max(abs(at.x),abs(at.y)));
vec2 print=texture2D(imprint,at*.125+.5).rg*taper*(1.-.78*shard.a);
float compact=print.r*(1.03+.29*loose+.15*pack.r);
float pushed=print.g*(.92+.36*loose+.32*pack.r);
float displacement=.022*pushed-.025*compact;
float wheelprint=groove*(.28+.72*tread)*(.58+.42*marks)*pressure*(1.-.73*shard.a);
floorColor+=vec3(1.,.76,.6)*(.082*lip*pressure-.144*wheelprint)*(1.-smoothstep(8.,48.,dist));


const mat2 B=mat2(.799,.601,-.601,.799);

float blanket=deposited*(1.-.96*packedLane)*(1.-.69*smoothstep(6.3,11.,x));
const vec2 wind=vec2(14.1,18.5);
float eddy=n(B*pos.xz*vec2(1.16,.68)+.43*mass);
float p=dot(pos.xz,wind)+5.8*mass+3.9*b+.7*sand+4.3*eddy;
float span=fwidth(p);
float ripple=blanket*resolved*smoothstep(.18,.68,.54*marks+.46*eddy)*(1.-smoothstep(.71,2.15,span));
float crest=.21*(1.-smoothstep(.34,1.45,span));
float dune=sin(p)+crest*sin(2.*p);
float rise=.0046*ripple*(cos(p)+2.*crest*cos(2.*p));
floorColor+=vec3(.066,.065,.043)*blanket+vec3(.058,.046,.032)*ripple*dune;
float clump=smoothstep(.3,.82,.51*b+.34*mass+.15*sand);
float exposed=(.58+.59*clump+.38*loose)*(1.-.54*packedLane)*(1.-.31*blanket)*resolved;
vec3 small=(shard.rgb-vec3(128./255.))*vec3(.94,1.67,1.67)*exposed;
vec3 large=gravelBed(B*coord*3.38+.32*mass,.07+.53*clump+.19*wear-.34*packedLane,.76+.34*patchiness);
vec3 grit=sediment(grain,B*coord*vec2(21.,16.)+vec2(.81*b,.54*mass));
large*=1.-.34*blanket;
floorColor*=1.+small.x+large.x;
floorColor+=vec3(1.,.87,.68)*grit.r*(.082+.125*loose+.136*blanket*resolved)*(.63+.37*resolved);
floorColor*=1.-compact*.62;
floorColor+=vec3(.27,.19,.088)*pushed;


vec2 grad=.104*pack.gb+(.63+.37*resolved)*((.175+.16*loose)*fine.gb+(.16+.18*loose)*grit.gb*B);
float du=-.024*(grooveSlope(g1,.28,.22)+remnant*grooveSlope(g2,.26,.22));
du+=.011*sign(across)*grooveSlope(abs(across)-.273,.041,.04)*bank;
float rib=-sign(fract(phase)-.5)*smoothSlope(.225,.39,abs(fract(phase)-.5));
float slope=-.009*groove*.68*(.66+.34*marks)*rib*(1.-smoothstep(.14,.51,fwidth(phase)));
grad+=pressure*vec2(sign(coord.x-drift)*(du+2.85*sign(across)*slope),11.94*slope);
grad+=large.yz*B;
vec3 n0=normalize(grade);
vec3 a=cross(dy,n0),by=cross(n0,dx);
float det=dot(dx,a);
vec3 bumps=(a*dot(grad,dFdx(coord))+by*dot(grad,dFdy(coord)))*sign(det)/max(abs(det),.000001);
bumps=bumps*(1.-.47*compact)+(a*dFdx(displacement)+by*dFdy(displacement))*sign(det)/max(abs(det),.000001);
vec2 spall=small.yz*chipBasis+rise*wind;
vec3 normal=tilted(n0,bumps*(1.-smoothstep(12.,46.,dist))+vec3(spall.x,0.,spall.y));
vec3 view=normalize(cameraPosition-pos);
floorColor*=1.-.23*band(x-7.78+.59*b,1.23,.87);

float line=abs(mod(s+400.,800.)-400.);
float finish=step(3190.,s);
float halfSpan=max(.058,.65*fwidth(s));
if(s>500.&&line<1.2+halfSpan){
float check=mod(floor((coord.x+.11)*1.65)+floor(s*1.65),2.);
vec3 paint=mix(vec3(.131,.088,.165),vec3(1.,.954,.835),check);
float w=mix(.13,1.2,finish);
float fill=clamp((w+halfSpan-line)/(2.*halfSpan),0.,min(1.,w/halfSpan))*(1.-smoothstep(6.32,6.5,x));
floorColor=mix(floorColor,mix(vec3(1.,.98,.81),paint,finish),fill*(.61+.35*sand));
}
vec2 atlas=vec2(.5+coord.x/48.,(s-tile+4.)/108.);
vec3 field=texture2D(shadows,atlas).rgb;
float verge=1.-smoothstep(21.,24.,x);
float contact=(1.-field.r)*verge;
float pebble=texture2D(stoneDepth,(pos.xz-stoneCenter.xy)/24.+.5).r;
pebble*=(1.-smoothstep(6.3,8.65,length(vec2(coord.x,s-stoneCenter.z))))*(.31+.69*resolved);
shelter*=1.-.49*blanket;
contact+=(.74*pebble+.21*shelter)*(1.-contact);
vec3 lit=sunlightAt(pos+n0*.23);
lit*=(1.-.66*pebble)*(1.-.58*shelter);
vec2 wing=pos.xz-ray.xy;
if(dot(wing,wing)<625.){
float u=abs(dot(wing,vec2(.122,.992)))*ray.z;
float v=dot(wing,vec2(-.992,.122))-.0195*u*u;
lit*=1.-.62*smoothstep(-1.5,1.5,7.75-.425*u-abs(v));
}
vec2 offset=pos.xz-car.xy;
vec2 local=mat2(car.z,-car.w,car.w,car.z)*offset;
if(dot(offset,offset)<49.){
lit*=bodySun(pos,1.74);

vec2 pad=local-sign(local)*vec2(${_i},${On});
vec2 turn=contactPose.xy;
if(local.y<0.)pad=mat2(turn.x,turn.y,-turn.y,turn.x)*pad;
float gap=roundedBox(pad,vec2(.219,.112));
float tyre=1.-smoothstep(-.053,.108,gap);
float halo=1.-smoothstep(.015,.47,gap);
float under=1.-smoothstep(-.24,.54,roundedBox(local,vec2(.987,1.97)));
contact=1.-(1.-contact)*(1.-(.78-contactPose.z)*under)*(1.-.76*halo)*(1.-tyre);
}
float roughness=clamp(.824+.124*loose+.092*(sand-.5)-.148*packedLane-.15*exposed*shard.a+.063*blanket-.23*compact+.1*pushed,.586,.962);
float open=(1.-.973*contact)*mix(.63,1.,sunPower(lit))*(1.-.32*compact);
floorColor=mineral(floorColor*.946,normal,view,roughness,lit*(1.-.79*contact),open,oreLight);
if(dot(offset,offset)<30.){
if(local.y>1.36&&motor.y+motor.z>.0){
float z=local.y-2.35;
float x=abs(local.x-z*motor.w*.42)-.73;
vec2 d=vec2(1.63*x,(z-.24*motor.y)*(1.48-.61*motor.y));
float glow=1.-smoothstep(.0,1.,dot(d,d));
vec3 heat=mix(vec3(1.,.4,.0),vec3(.55,1.,.05),step(1.,motor.z));
floorColor+=glow*(.62+.38*sand)*(heat*motor.z*(.14+.29*step(1.,motor.z))+vec3(.0,.34,.67)*motor.y);
}
}
gl_FragColor=vec4(hazeAt(floorColor,view,dist),1.);
}`});var xn=640,z1=[[530,2240,55],[1210,3060,132],[2470,4500,293]],_d=[-.59,.09,.37,.68,1,.47];function yd(n){let t=[],e=[],i=[],r=[],s=Ce(74039),o=Array.from({length:256},()=>s());function a(p,m){let x=Math.floor(p*m);return Te(o[x%m],o[(x+1)%m],xe(p*m-x))}for(let[p,[m,x,g]]of z1.entries()){let d=t.length/3;for(let S=0;S<_d.length;S++)for(let y=0;y<xn;y++){let w=y/xn,b=w*Math.PI*2,T=Math.sin(b),E=Math.cos(b),M=_d[S],v=1-Math.max(M,0),_=w+p*.17+.012*v+.007*a(w+p*.19,28),C=.4*a(_,17)+.27*a(_,48)+.2*a(_,113)+.13*a(_,227),I=a(_+.019*S,69),D=.085*a(_,198)+.058*I,U=.957+.087*(a(_,21)-.5)+.043*(I-.5)-.201*v+(S===5?.225:0),z=.13+1.31*C+D,F=(M*z+.32*v*(I-.54))*g*(1+.31*Math.max(0,E));if(t.push(T*m*U,S?F:-620,-1340-E*x*U),e.push(M,p),!S)continue;let W=d+(S-1)*xn+y,G=d+(S-1)*xn+(y+1)%xn;if(i.push(W,G,W+xn,G,G+xn,W+xn),y%5===0){let j=d+(S-1)*xn+(y+5)%xn;r.push(W,j,W+xn,j,j+xn,W+xn)}}}let l=new Ht;l.setAttribute("position",new Lt(t,3)),l.setAttribute("strata",new Lt(e,2)),l.setIndex(i),l.computeVertexNormals();let c=new Ht;for(let[p,m]of Object.entries(l.attributes))c.setAttribute(p,m);c.setIndex(r);let h=new Zt({side:Jt,uniforms:{grain:{value:n}},vertexShader:`
attribute vec2 strata;
varying vec3 world,slope;
varying vec2 ridge;
void main(){
world=position;slope=normal;ridge=strata;
gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`,fragmentShader:Jn+`
varying vec3 world,slope;
varying vec2 ridge;
uniform sampler2D grain;
void main(){
vec3 v=normalize(cameraPosition-world),n=normalize(slope);

float d=distance(world,cameraPosition);
float scale=1.+1.35*ridge.y;
vec2 p=vec2(world.x-.64*world.z,world.y)/scale;
vec3 base=sediment(grain,world.xz/(29.*scale));
float rock=base.r;
vec3 cut=sediment(grain,vec2(p.x+.37*p.y, p.y*.3)*.175+rock);
float ravine=cut.r;
vec3 shelf=sediment(grain,p*vec2(.047,.23)+ravine*.17);
float rib=shelf.r,phase=p.y*.48+.066*p.x+rock+rib;
float bed=sin(phase);
vec3 dx=vec3(1.,0.,-.64),dy=vec3(0.,1.,0.);
vec3 a=vec3(base.g,0.,base.b)/29.;
vec3 b=.175*(cut.g*(dx+.37*dy)+cut.b*.3*dy)+(cut.g+cut.b)*a;
vec3 c=.047*dx*shelf.g+.23*dy*shelf.b+.17*(shelf.g+shelf.b)*b;
vec3 fold=.24*cos(phase)*(.066*dx+.48*dy+a+c);
vec3 normal=tilted(n,1.91*a+1.57*b+1.12*c+fold);
float sky=smoothstep(-.09,1.,ridge.x);
vec3 stone=mix(vec3(.27,.157,.304),vec3(.591,.327,.357),sky*.69+.35*rock);
stone*=.94+.25*ravine+.12*rib+.052*bed;
vec3 color=mineral(stone,normal,v,.87,vec3(1.),.77+.2*sky,vec3(0.));
float glare=pow(max(0.,-dot(v,keyLight)),4.);
vec3 dust=mix(vec3(.814,.378,.56),vec3(1.,.611,.5),.12+.88*glare);
float optical=.19+.00027*d+.24*ridge.y+.21*(1.-sky);
color=mix(color,dust,1.-exp(-optical));
float valley=smoothstep(-.26,.87,ridge.x+.19*rock+.08*ravine);
color=mix(basinAir(glare,v),color,valley);
gl_FragColor=vec4(color,1.);
}`}),u=new zt(l,h),f=new zt(c,h);return f.layers.set(1),u.renderOrder=f.renderOrder=-80,[u,f]}var gh=[],xh=[],Tl=[],wl=Ce(41379);function Md({p:n,h:t,tip:e,tint:i}){for(let r=0;r<6;r++){let s=r?n:e,o=wl()*Math.PI*2,a=r?(wl()*.38+.25)*t:0;gh.push(s[0]+a*Math.cos(o),s[1]+(r?(.29+.51*wl())*t:.018),s[2]+a*Math.sin(o)),Tl.push((r===0?1.42:.16+wl()*.18)*t),xh.push(i[0]/255,i[1]/255,i[2]/255)}}var bd={value:0},Sd={value:1},k1=new Zt({uniforms:{tick:bd,scale:Sd},transparent:!0,depthWrite:!1,vertexColors:!0,blending:fi,vertexShader:`
attribute float size;
uniform float tick,scale;
varying vec3 tint;
varying float strength;
varying float small;
void main(){
float a=position.x+position.y*.83;
small=1.-step(2.55,size);
float wave=sin(a*3.+tick*1.56);
vec3 p=position+small*vec3(.083*cos(a+tick),.32*wave,.15*sin(a-tick));
vec4 eye=modelViewMatrix*vec4(p,1.);
float d=-eye.z;
tint=color;
strength=(1.-smoothstep(39.,90.,d))*(.71+.25*wave);
gl_Position=projectionMatrix*eye;
gl_PointSize=clamp(scale*size/max(d,1.),1.,200.);
}`,fragmentShader:`
varying vec3 tint;
varying float strength,small;
void main(){
vec2 q=abs(gl_PointCoord*2.-1.);
float r=length(q);
float light=mix(.38*exp(-r*r*6.),.15*exp(-r*r*16.),small);
float star=exp(-min(q.x,q.y)*310.-r*9.);
light+=.84*exp(-r*r*680.)+.57*star;
gl_FragColor=vec4(tint,light*strength);
}`});function wd(n){if(!Tl.length)return;let t=new Ht;t.setAttribute("position",new Lt(gh,3)),t.setAttribute("color",new Lt(xh,3)),t.setAttribute("size",new Lt(Tl,1)),gh.length=xh.length=Tl.length=0;let e=new Gs(t,k1);n.add(e)}function Td(n,t){bd.value=n,Sd.value=t.height*.62}function Ad(){let n=h=>Array.from({length:h},()=>({life:0})),t=n(112),e=n(72),i,r,s,o,a;function l(){for(let h of t)h.life=0;for(let h of e)h.life=0;i=Ce(337),r=s=o=a=0}l();function c(h,u,f){let p=pe((h.v-1.5)/25,0,1),m=pe(h.drift+.75*h.off+.46*h.surge+.43*Math.max(0,h.brake-h.drift)+Math.abs(h.vx)*.027,0,1.45),x=p*(.55+m),g=Math.cos(u.angle),d=Math.sin(u.angle),S=Math.cos(u.path.a),y=Math.sin(u.path.a);for(let b of t)if(!(b.life<=0)){if(b.life-=f,h.s-b.s>13){b.life=0;continue}if(b.x+=b.vx*f,b.z+=b.vz*f,b.s+=(y*b.vx-S*b.vz)*f,b.d+=(S*b.vx+y*b.vz)*f,b.vx*=.979,b.vz*=.979,b.vy-=19*f,b.y+=b.vy*f,b.angle+=b.spin*f,b.vy<0){let T=En(b.x,b.z,b.s,b.d);if(T!==void 0&&b.y<=T+b.size*.32){if(b.landed||b.vy>-.9){b.life=0;continue}b.y=T+b.size*.32,b.vy*=-.35,b.vx*=.57,b.vz*=.57,b.landed=!0}}}for(let b of e)b.life<=0||(b.life-=f,b.x+=b.vx*f,b.z+=b.vz*f,b.y+=b.vy*f,b.s+=(y*b.vx-S*b.vz)*f,b.d+=(S*b.vx+y*b.vz)*f,b.vx*=.978,b.vz*=.978,b.vy*=.985,b.angle+=b.spin*f);function w(b,T,E){let M=u.feet[T<0?1:3],v=T*(E?.12+i()*.18:.063+i()*.137),_=.11+i()*.16;b.x=M[0]+g*v-d*_,b.z=M[2]+d*v+g*_;let C=T*(2.7+i()*(E?8:3))*(.6+x*.81)-h.tail*2+T*h.surge*(E?1:5),I=E?h.v*(.18+.33*i())-3:i()*2.8+h.v*.094-3.2;b.vx=g*C+y*I,b.vz=d*C-S*I,b.vy=E?2.2+i()*(3.8+x*3.4)+I*u.path.grade:1.03+i()*(1.7+2.25*m)+h.surge*1.15,b.angle=i()*6.28;let D=b.x-u.path.x,U=b.z-u.path.z;b.s=h.s+y*D-S*U,b.d=h.x+S*D+y*U,b.y=(En(b.x,b.z,b.s,b.d)??M[1])+(E?.06:.108),E?(b.size=(.023+.052*i()**2)*(.77+.28*x),b.spin=T*(9+i()*32),b.life=.74,b.landed=!1):(b.size=(.8+i()*.64)*(.73+x*.41),b.strength=(.185+.259*x)*(.77+.37*i()),b.spin=T*(.5+i()*1.7),b.life=.45)}for(o+=f*h.v*p*(.46+2.55*m),a+=f*p*(30+23*m);o>=1;){o--;for(let b of[-1,1])w(t[r++%t.length],b,!0)}for(;a>=1;){a--;for(let b of[-1,1])w(e[s++%e.length],b,!1)}}return{stones:t,puffs:e,clear:l,sample:c}}function V1(n,t,e){return new Zt({uniforms:{...Ke,...Bn,...Tn,grain:{value:n},tail:{value:e},car:{value:t},motor:{value:vi},sunColor:{value:new Ut(us)}},transparent:!0,depthWrite:!1,vertexShader:ao+Vi+An+`
attribute vec3 centre,bed;
attribute vec4 style;
uniform vec4 car,motor;
uniform vec2 tail;
uniform vec3 sunColor;
varying vec3 light;
varying vec4 coord;
varying vec2 fog;
void main(){
vec4 eye=viewMatrix*vec4(centre,1.);
vec2 p=position.xy*vec2(1.,.78)*style.x;
vec3 offset=(vec4(p,0.,0.)*viewMatrix).xyz;
vec3 world=centre+offset;
eye.xy+=p;
gl_Position=projectionMatrix*eye;
float height=bed.z+offset.y-dot(bed.xy,offset.xz);
float s=sin(style.y),c=cos(style.y);
coord=vec4(position.xy*2.,mat2(c,s,-s,c)*position.xy*8.+vec2(23.71,38.17)*style.w);
fog=vec2(style.z*smoothstep(1.72,3.68,-eye.z),height);

float u=dot(normalize(world-cameraPosition),${Zn});
float phase=.7791*pow(1.2209-.94*u,-1.5);
vec3 sun=sunlightAt(world)*bodySun(world,1.39);
vec3 fill=spill(centre,vec3(0.,1.,0.));
vec3 sky=mix(vec3(.124,.044,.048),vec3(.187,.104,.118),smoothstep(.02,1.26,height));
light=sky+.14*fill+vec3(.99,.51,.263)*sunColor*sun*(.32+.58*phase);


vec2 d=mat2(car.z,-car.w,car.w,car.z)*(world.xz-car.xy);
vec3 q=vec3(abs(d.x)-.73,world.y-tail.x-.465,d.y-2.35);
vec3 hot=mix(vec3(1.,.32,.028),vec3(.74,1.,.046),step(1.,motor.z));
vec3 lamp=vec3(.008,.058,.105)+motor.z*.28*hot+motor.y*vec3(.021,.54,.93);
light+=lamp/(.35+dot(q,q)*2.4);
q.y-=.54;
light+=vec3(.24,.019,.004)*tail.y/(.49+dot(q,q)*2.3);
}`,fragmentShader:`
uniform sampler2D grain;
varying vec3 light;
varying vec4 coord;
varying vec2 fog;
float noiseAt(vec2 p){return texture2D(grain,p/256.).r-.5;}
void main(){
vec2 a=coord.zw;
float v=noiseAt(a);
vec2 eddy=a+vec2(v,noiseAt(a+61.))*.93;
float f=.52*v+.37*noiseAt(eddy*2.37)+.21*noiseAt(eddy*5.5)+.09*noiseAt(eddy*11.7);

float r=dot(coord.xy,coord.xy);
float span=max(0.,.94-r+.68*f*(1.-smoothstep(.43,1.,r)));
float tau=fog.x*span*span*(1.04+1.31*f)*smoothstep(.005,.24,fog.y);
vec3 tint=light*(.965+.24*f);
vec3 high=max(tint-.68,vec3(0.));
tint=min(tint,vec3(.68))+high/(1.+3.125*high);
gl_FragColor=vec4(sRGBTransferOETF(vec4(tint,1.)).rgb,1.-exp(-tau));
}`})}function Ed(n,t){let e=Ad(),i=new Vt,r=[],s=new an(1,1,4,4),o=new ur;o.index=s.index,o.attributes=s.attributes;let a=(x,g)=>{let d=new Xn(new Float32Array(e.puffs.length*g),g);return d.setUsage(gi),o.setAttribute(x,d),d},l=a("centre",3),c=a("style",4),h=a("bed",3),u=new zt(o,V1(n,t,i));u.frustumCulled=!1,u.renderOrder=-1;let f=!1;function p(x,g,d){f=!0,i.set(g.base,x.brake),e.sample(x,g,d)}function m(x,g){!x.t&&f&&(e.clear(),f=!1),r.length=0,g.updateMatrixWorld();let d=g.matrixWorldInverse.elements;for(let y of e.puffs)y.life<=0||(y.depth=d[2]*y.x+d[6]*y.y+d[10]*y.z+d[14],y.depth<-1.72&&r.push(y));r.sort((y,w)=>y.depth-w.depth);let S=0;for(let y of r){let w=.45-y.life,b=En(y.x,y.z,y.s,y.d)??y.y-.16,T=En(y.x+.2,y.z,y.s,y.d)??b,E=En(y.x,y.z+.2,y.s,y.d)??b;h.setXYZ(S,5*(T-b),5*(E-b),y.y-b),l.setXYZ(S,y.x,y.y,y.z),c.setXYZW(S++,(.81+w*11.8)*y.size,y.angle,y.strength*pe(y.life*4,0,1),y.angle-y.spin*w)}o.instanceCount=S,l.needsUpdate=c.needsUpdate=h.needsUpdate=!0}return{group:u,update:m,sample:p,stones:e.stones}}var Al=Ki.flatMap(([n,t,e],i)=>{let r=e-(Ki[i-1]?.[2]||0);if(Math.abs(r)<22)return[];let s=Math.sign(r),o=t-2,a=Math.min(5,Math.max(3,Math.round((t-n)*.76/17)+1)),l=(t-n)*.76/(a-1),c=Array.from({length:a},(h,u)=>o-(a-u-1)*l).filter(h=>Xe.every(u=>Math.abs(h-u)>7));return[{a:n,b:t,dir:s,arrows:c,from:n+7,to:t+3}]});function qi(n,t,e,i=0){return[...new Ut(n).toArray(),t,e,i].map(r=>Math.round(r*255))}var We=qi(3157059,.32,.51),ke=qi(9541030,.81,.33),yh=qi(14745390,.04,.42,.45),Xi=qi(16732439,.08,.37,.33),go=qi(16772568,.06,.39,.25),Wi=qi(13090747,.86,.28),rn=qi(4539225,.64,.48),Cd=qi(2498346,.04,.88),El=ze(16777215,.42,.7);El.vertexColors=!0;var G1=El.onBeforeCompile;El.onBeforeCompile=n=>{G1(n),n.vertexShader=`attribute vec3 coating;centroid varying vec3 filmGrade;
`+n.vertexShader.replace("#include <color_pars_vertex>","centroid varying vec3 vColor;").replace("#include <color_vertex>",`#include <color_vertex>
filmGrade=coating;`),n.fragmentShader=`centroid varying vec3 filmGrade;
`+n.fragmentShader.replace("#include <color_pars_fragment>","centroid varying vec3 vColor;").replace("#include <metalnessmap_fragment>",`
float metalnessFactor=filmGrade.x;
roughnessFactor=min(1.,filmGrade.y+.18*smoothstep(15.,65.,length(vViewPosition)));
totalEmissiveRadiance+=filmGrade.z*diffuseColor.rgb;`).replace("sunlightAt(sunPoint)","sunlightAt(sunPoint+.13*surfaceNormal)")};var Id=n=>Array.from({length:n},(t,e)=>[Math.cos(2*Math.PI*e/n),Math.sin(2*Math.PI*e/n)]),H1=Id(8),W1=Id(12),Cl=n=>Array.from({length:n},(t,e)=>e),X1=[0,2,4,6],q1=[0,3,6,9],Y1=[0,3,4,7,8,11,12,15],Z1=[1,5,9,13],J1=Cl(8),$1=Cl(12),vh=Cl(16),_h=Cl(22),Rl=[[-.17,.168,Cd],[.071,.168,Cd],[.113,.134,rn,.78],[.122,.103,ke,.9]],K1=[...Rl,[.164,.059,rn],[5.751,.055,ke],[5.776,.046,Wi,1.1]],j1=[...Rl,[.163,.096,rn],[1.67,.091,rn],[1.724,.109,ke],[1.806,.109,ke],[1.84,.089,rn],[2.54,.089,rn]],Rd=[...Rl,[.176,.109,We],[.706,.092,We],[.724,.1,Wi,.35],[.753,.099,We],[.754,.099,go],[.948,.099,go],[.949,.099,We],[.977,.104,We],[.984,.106,Xi],[1.065,.106,Xi],[1.079,.1,Xi,.65],[1.089,.084,We,1.4]],Q1=[...Rl,[.165,.096,rn],[.755,.091,rn],[.79,.081,ke,.61],[.805,.052,Wi,1.4]],tv=[[.32,-.028,-2.89,rn],[.267,-.019,-1.81,ke],[.259,.016,-1.41,ke],[.305,.143,-1.03,ke],[.327,.164,-.46,Wi],[.351,.168,.09,Wi],[.372,.151,.8,ke],[.434,.046,.91,rn],[.451,.035,0,rn],[.472,.045,-.84,rn],[.53,.151,-.96,ke],[.552,.174,-.39,Wi],[.571,.177,0,We],[.581,.178,0,We],[.582,.178,0],[.71,.178,0],[.711,.178,0,We],[.727,.175,.26,We],[.75,.157,.91,Wi],[.797,.038,1.26,ke],[.804,-.003,1.71,Wi],[.79,-.028,2.76,rn]];function Pd(){let n=[],t=[],e=[],i=[],r=[],s,o;function a(y){s=[],o=[],r.push({s:y,index:s,far:o})}let l=()=>n.length/3;function c(y,w,b,T,E,M,v){n.push(y,w,b),t.push(Math.round(T*127),Math.round(E*127),Math.round(M*127)),e.push(v[0],v[1],v[2]),i.push(v[3],v[4],v[5])}function h(y,w,b,T,E=!1){for(let M=0;M<T.length;M++){let v=T[M],_=T[(M+1)%T.length],C=w+v,I=w+_;E?y.push(C,b+_,b+v,C,I,b+_):y.push(C,b+v,b+_,C,b+_,I)}}function u(y,w,b,T){for(let E=1;E<b.length-1;E++)y.push(w+b[0],w+b[E+(T?1:0)],w+b[E+(T?0:1)])}function f(y,w,b,T,E=H1){let M=E.length,v=M===8?J1:$1,_=M===8?X1:q1,C=-1;for(let I=0;I<T.length;I++){let[D,U,z,F=0]=T[I],W=l(),G=Math.cos(F),j=Math.sin(F);for(let[rt,ct]of E)c(y+U*rt,w+D,b+U*ct,G*rt,j,G*ct,z);I&&h(s,W-M,W,v),(I<2||I===4||I===T.length-1||T===Rd&&(I>=7&&I<=10||I===12))&&(C>=0&&h(o,C,W,_),C=W)}u(s,C,v,!0),u(o,C,_,!0)}function p(y,w,b,T,E,M,v,_=0,C=0){let I=Math.cos(_),D=Math.sin(_),U=Math.cos(C),z=Math.sin(C),F=Math.min(.156,E*.22,M*.22),W=Math.min(v*.246,F*.42),G=l(),j=(ct,Rt,Pt,Qt,Gt,N)=>{let X=U*ct-z*Rt,K=U*Qt-z*Gt;c(w+I*X+D*Pt,b+z*ct+U*Rt,T-D*X+I*Pt,I*K+D*N,z*Qt+U*Gt,-D*K+I*N,y)};for(let ct=0;ct<4;ct++){let Rt=ct===0||ct===3,Pt=Rt?F-W:F,Qt=[-v*.5,-v*.5+W,v*.5-W,v*.5][ct];for(let Gt=0;Gt<4;Gt++){let N=(Gt===0||Gt===3?1:-1)*(E/2-F),X=(Gt<2?1:-1)*(M/2-F);for(let K=0;K<4;K++){let ut=Math.PI*(Gt/2+K/6),st=Math.cos(ut),at=Math.sin(ut);j(N+Pt*st,X+Pt*at,Qt,Rt?0:st,Rt?0:at,Rt?ct?1:-1:0)}}ct&&h(s,l()-32,l()-16,vh,!0)}u(s,G,vh,!0),u(s,G+48,vh,!1);let rt=Math.max(E,M)>1?Y1:Z1;for(let ct=0;ct<48;ct+=16)h(o,G+ct,G+ct+16,rt,!0);u(o,G,rt,!0),u(o,G+48,rt,!1)}function m(y,w,b){a(y);let T=-w*12.85,E=$t(y,T),M=-E.a+w*.63,v=Math.cos(M),_=-Math.sin(M),C=He(y,T)[1]+2.125;for(let I of[-1.28,1.28]){let D=E.x+v*I,U=E.z+_*I,z=I*w*Math.sin(.63),F=I*Math.cos(.63),W=En(D,U,y+z,T+F)??He(y+z,T+F)[1];$n(y+z,T+F,.55,.44,.68),f(D,W,U,j1),p(rn,D,C-1.005,U,.294,.12,.26,M)}p(ke,E.x,C,E.z,4.013,1.86,.22,M),p(We,E.x-_*.111,C,E.z+v*.111,3.899,1.751,.058,M),b(E.x-_*.145,C,E.z+v*.145,M,w<0)}function x(y,w){a(y);let b=w*11.68,T=He(y,b);return f(...T,K1),$n(y,b,.43,.42,.61),T}function g(y,w,b,T,E,M){a(y);let v=b*11.22;for(let _ of[y,w]){let[C,I,D]=He(_,v),U=$t(_).a,z=-b*Math.cos(U),F=-b*Math.sin(U);if(_===y||M){let W=C-.076*z,G=D-.076*F;f(W,En(W,G,_,v+.076*b)??I,G,Q1),$n(_,v+.076*b,.43,.39,.66)}(_===y?E:M)&&(p(rn,C+.073*z,I+.531,D+.073*F,.247,.576,.106,-U),p(Xi,C+.073*z,I+.645,D+.073*F,.254,.139,.114,-U))}for(let _ of[y,w]){let[C,I,D]=He(_,v),U=$t(_).a,z=-b*Math.cos(U),F=-b*Math.sin(U);for(let[W,G,j,rt]of tv){let ct=Math.cos(j);c(C+G*z,I+W,D+G*F,ct*z,Math.sin(j),ct*F,rt||T)}if(_===w)for(let W of[s,o])h(W,l()-2*_h.length,l()-_h.length,_h,b>0)}$n((y+w)/2,v,.62,w-y,.29)}function d(y,w){a(y),$n(y,w,.56,.48,.65),f(...He(y,w),Rd,W1)}function S(){let y=new Ht;y.setAttribute("position",new Lt(n,3)),y.setAttribute("normal",new Fs(t,3,!0)),y.setAttribute("color",new Hn(e,3,!0)),y.setAttribute("coating",new Hn(i,3,!0)),r.sort((M,v)=>v.s-M.s);let w=[],b=[];for(let M of r)w.push(...M.index),b.push([M.s,w.length]);let T=w.length;for(let M=0;M<r.length;M++)w.push(...r[M].far),b[M].push(w.length);y.setIndex(w),y.setDrawRange(0,T);let E=new zt(y,El);return E.onBeforeRender=(M,v,_)=>{if(_.isOrthographicCamera)return y.setDrawRange(T,y.index.count-T);let C=_.station,I=0,D=T,U=0;for(let[z,F,W]of b){if(z>C+82)I=F,D=W;else{if(I)break;if(z<C-26){D=U;break}}U=F}y.setDrawRange(I,D-I)},E}return{build:S,box:p,board:m,rail:g,bollard:d,flag:x,section:a}}function Mh(n,t,e){return new Zt({uniforms:{art:{value:Gi(n,t,e)},cloth:{value:n===128?1:0},...Ke,...Tn},side:Jt,polygonOffset:!0,polygonOffsetUnits:-2,polygonOffsetFactor:-.25,vertexShader:An+`
varying vec2 st;
varying vec3 pos,direction;
void main(){
pos=position;st=uv;direction=normal;
oreLight=spill(pos,normal);

vec4 eye=modelViewMatrix*vec4(position,1.);
gl_Position=projectionMatrix*eye;
}`,fragmentShader:Jn+`
uniform sampler2D art;
uniform float cloth;
varying vec2 st;
varying vec3 pos,direction,oreLight;
void main(){
vec4 ink=texture2D(art,st);
if(ink.a<.18)discard;
vec3 n=normalize(direction)*(gl_FrontFacing?1.:-1.);
vec3 v=normalize(cameraPosition-pos);
vec3 lit=sunlightAt(pos+.21*keyLight);
float transmitted=cloth*max(0.,-dot(n,keyLight));
vec3 pigment=sRGBTransferOETF(ink).rgb;
vec3 bounce=oreLight+vec3(1.54,.85,.53)*transmitted*lit;
vec3 c=mineral(pigment,n,v,mix(.44,.81,cloth),lit,1.,bounce);


float bright=smoothstep(.09,.64,ink.g);
float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
c=mix(c,pigment,bright*(.73-.45*cloth));

c.g+=.066*(1.-cloth)*bright*max(pigment.g-pigment.b,0.);
c=mix(c,vec3(.61,.56,.77),(.036+.45*grazing)*(1.-cloth));
gl_FragColor=vec4(hazeAt(c,v,length(cameraPosition-pos)),1.);
}`})}var Ud=Mh(512,224,(n,t,e)=>{n.beginPath(),n.roundRect(0,0,t,e,13),n.clip();let i=n.createLinearGradient(0,0,0,e);i.addColorStop(0,"#3e3850"),i.addColorStop(.16,"#211d31"),i.addColorStop(1,"#120f20"),n.fillStyle=i,n.fillRect(0,0,t,e),n.strokeStyle="#8d8492",n.lineWidth=3,n.beginPath(),n.roundRect(3,3,t-6,e-6,11),n.stroke();let r=n.createLinearGradient(0,12,0,e);r.addColorStop(0,"#f3ff7e"),r.addColorStop(.32,"#deff33"),r.addColorStop(1,"#c6ec20"),n.fillStyle=r;for(let s of[25,171,317])n.beginPath(),n.moveTo(s,21),n.lineTo(s+89,21),n.lineTo(s+169,112),n.lineTo(s+89,203),n.lineTo(s,203),n.lineTo(s+77,112),n.closePath(),n.fill();for(let s of[15,t-15])for(let o of[16,e-16])for(let[a,l]of[[8,"#110f22"],[5.75,"#ded8c9"],[3,"#534350"]])n.fillStyle=l,n.beginPath(),n.arc(s,o,a,0,2*Math.PI),n.fill()});Ud.side=pn;var Ld=n=>Mh(128,512,(t,e,i)=>{t.fillStyle="#1b152c",t.fillRect(0,0,e,i),t.fillStyle="#ddff30",t.fillRect(0,0,e,86),t.fillRect(0,i-116,e,116),n&&(t.translate(e,0),t.scale(-1,1)),t.translate(88,355),t.rotate(-Math.PI/2),t.fillStyle="#fcf8ec",t.font="italic 1000 68px Arial",t.fillText("ORBIT",0,0)}),Dd=[Ld(!0),Ld(!1)];function ev(n,t){return Mh(2048,192,(e,i,r)=>{e.fillStyle=n?"#dfff32":"#181329",e.fillRect(0,0,i,r);let s=n?"#1c1530":"#dfff32";e.fillStyle=s,e.fillRect(0,0,i,6),e.fillRect(0,r-6,i,6),e.textAlign="center",e.textBaseline="middle",e.font="italic 1000 183px Arial",e.fillStyle=n?"#171227":"#fff9ee",e.save(),e.translate(i/2,r/2+10),e.scale(n?1.33:1.01,.94),e.fillText(n?"FINISH":"SPLIT  0"+t,0,0),e.restore(),e.fillStyle=s;for(let o=0;o<2;o++){if(n)for(let a=0;a<9;a++)for(let l=0;l<4;l++)(a+l)%2===0&&e.fillRect(a*48,l*48,48,48);else for(let a=0;a<4;a++){let l=70+86*a;e.fillStyle=a%2?"#fcf7e6":"#dfff32",e.beginPath(),e.moveTo(l,28),e.lineTo(l+53,28),e.lineTo(l+141,r-28),e.lineTo(l+88,r-28),e.closePath(),e.fill()}e.translate(i,0),e.scale(-1,1)}})}function nv(n,t){let e=new an(1,1,10,16),{uv:i,position:r}=e.attributes;for(let s=0;s<i.count;s++){let o=n?1-i.getX(s):i.getX(s),a=o*94/512,l=1-(1-o)*58/512,c=a+(l-a)*i.getY(s),h=o*(.17+.066*Math.sin(8*c+t*.7)+.115*Math.sin(8.9*o-4*c+t));r.setXYZ(s,(n?-1:1)*(o*(1-.07*o)-.5),c-.5-.02*o*o,h),i.setY(s,c)}return e.computeVertexNormals(),e.toNonIndexed()}var iv=new an(1,1).toNonIndexed();function Fd(n,t){let{build:e,box:i,rail:r,bollard:s,board:o,flag:a,section:l}=Pd(),c=new Map,h=m=>m>=t&&m<t+100;function u(m,x,g,d,S,y,w,b=!1){let T=(Dd.includes(m)?nv(b,d):iv.clone()).scale(S,y,1).rotateY(w).translate(x,g,d);if(b){let E=T.getAttribute("uv");for(let M=0;M<E.count;M++)E.setX(M,1-E.getX(M))}c.has(m)||c.set(m,[]),c.get(m).push(T)}let f=(m,x,g,d,S)=>u(Ud,m,x,g,3.79,1.66,d,S);for(let m of Al){if(m.to<t||m.from>=t+100)continue;for(let S of m.arrows)h(S)&&o(S,m.dir,f);let x=Math.ceil((m.to-m.from)/3.2),g=(m.to-m.from)/x,d=S=>S>=0&&S<x&&Xe.every(y=>Math.abs(y-(m.from+S*g))>=3.2);for(let S=0;S<x;S++){let y=m.from+S*g;h(y)&&d(S)&&r(y,m.from+(S+1)*g,-m.dir,S%2?go:Xi,!d(S-1),!d(S+1))}}for(let m=t;m<t+100;m+=10)if(!Xe.includes(m))for(let x of[-1,1])Al.some(g=>-g.dir===x&&m>=g.from-1&&m<=g.to+1)||s(m,10.99*x);if(Xe.includes(t)){let m=t===3200,x=m?go:yh,g=$t(t);for(let S of[-11.58,11.58])$n(t,S,2,2,.61);let d=(S,y,w,b,T,E,M,v=0)=>{let _=$t(t,S);i(M,_.x-w*Math.sin(_.a),_.y+y,_.z+w*Math.cos(_.a),b,T,E,-_.a,v)};l(t),d(0,6.55,0,24.15,2.31,1.02,We),d(0,7.718,0,23.12,.137,.93,x),d(0,5.36,0,21.6,.112,.76,x),d(0,8.51,0,23.52,.152,.41,ke),d(0,7.814,0,23.5,.123,.46,ke);for(let S=0;S<18;S++)d((S-8.5)*1.28,8.17,0,1.49,.092,.128,We,S%2?-.497:.497);u(ev(m,Xe.indexOf(t)+1),g.x-.526*Math.sin(g.a),g.y+6.55,g.z+.526*Math.cos(g.a),23.77,2.23,-g.a);for(let S of[-1,1]){l(t),d(S*11.58,3.36,0,1,7.27,1.013,We),d(S*11.58,8.094,0,.31,.942,.56,We),d(S*11.58,8.48,0,.635,.256,.614,Xi);for(let y of[-.42,.42])d(S*11.58+y,3.5,.51,.105,3.89,.163,ke);d(S*11.58,.79,0,1.305,2.05,1.52,ke),d(S*11.58,3.38,.551,.52,3.35,.18,x),d(S*11.58,4.36,.518,.938,.14,.31,ke),d(S*10.4,4.79,0,.564,2.54,.71,We,S*.84),d(S*10.4,4.79,.37,.117,2.37,.08,x,S*.84);for(let y of[.511,1.172,7.71])d(S*11.58,y,0,1.38,.185,1.57,m?yh:Xi);for(let y of[14,27]){let w=t-y;if(Al.some(v=>-v.dir===S&&v.arrows.some(_=>Math.abs(_-w)<13)))continue;let[b,T,E]=a(w,S),M=$t(w).a;u(Dd[S<0?0:1],b+S*Math.cos(M)*.558,T+3.5,E+S*Math.sin(M)*.558,1.105,4.465,-M,S<0)}}}let p=e();p.geometry.index.count&&n.add(p);for(let[m,x]of c){let g=new zt(ds(x),m);g.layers.enable(1),n.add(g)}}var bh=[[-15.8,-5,-39,-6,10,-1],[-16.4,3,-38,5,10,-1],[-18.9,7.1,-36,10,9,0],[-18.2,10.3,-34,13,9,1],[-20,12,-35,15,8.5,1],[-20.4,15.8,-34,20,8,1],[-18.5,16.6,-29,23,7,1.5],[-17.1,19.8,-26,27.8,7,1],[-13,21.7,-22,28.2,6.5,.2],[-10.4,23.3,-17,29.4,6,0],[-5,23.7,-9,30,5,-1],[-2,24.6,-5,29.4,4.4,-1],[4,24.2,3,30,5,-1.4],[7.7,23.7,9.1,29.6,5.5,-1.3],[12.4,22.1,16,31.5,6.1,-.6],[14.8,19.6,22.5,31,7,0],[17,18.3,25,27.4,7.6,1],[18.8,14.8,29,26,8.5,1],[17.8,13.2,28,21,8,1.5],[18.6,10.6,31,18,8.4,2],[17.1,6.6,32,13,9.8,2],[16.4,3,36,5,10,1.7],[15.6,-5,39,-6,11,2]],Sh=[{s:129,height:1,side:1,depth:1},{s:2198,height:.71,side:-1,depth:1.36}];var wh=Math.PI*2,vn=(n,t,e)=>[Te(n[0],t[0],e),Te(n[1],t[1],e),Te(n[2],t[2],e)],Sr=(n,t)=>[n[0]*t,n[1]*t,n[2]*t],zn=(n,t,e,i)=>[n[0]+t,n[1]+e,n[2]+i],wr=[[[81,38,73],[221,87,50],[255,158,88]],[[49,29,69],[148,62,79],[247,133,105]],[[38,26,62],[113,56,83],[235,102,76]],[[75,32,76],[196,67,58],[255,151,72]]],Il=[[[26,40,116],[5,204,226],[151,255,252]],[[37,33,132],[42,165,255],[184,251,255]],[[95,27,86],[255,82,40],[255,232,116]],[[42,24,122],[124,84,255],[179,246,255]]],Th=class{constructor(){Ji(this,"positions",[]);Ji(this,"colors",[]);Ji(this,"normals",[]);Ji(this,"indices",[]);Ji(this,"prisms",[]);Ji(this,"shards",[])}vertex(t,e,i=0,r=0,s=0){this.positions.push(t[0],t[1],t[2]),this.colors.push(e[0],e[1],e[2]),this.normals.push(Math.round(127*i),Math.round(127*r),Math.round(127*s))}tri(t,e,i,r,s=r,o=r){let a=this.positions.length/3;this.vertex(t,r),this.vertex(e,s),this.vertex(i,o),this.indices.push(a,a+1,a+2)}wall(t,e,i,r,s,o=s){let a=this.positions.length/3;this.vertex(t,s),this.vertex(e,s),this.vertex(i,o),this.vertex(r,o),this.indices.push(a,a+1,a+2,a,a+2,a+3)}shell(t,e,i=1,r=null){let s=this.positions.length/3,o=t[0].length;for(let a=0;a<t.length;a++)for(let l=0;l<o;l++){let c=t[a],h=c[l],u=(l+1)%o,f=c[(l+o-1)%o],p=c[u],m=t[a-1]?.[l]||h,x=t[a+1]?.[l]||r||h,g=p[0]-f[0],d=p[1]-f[1],S=p[2]-f[2],y=x[0]-m[0],w=x[1]-m[1],b=x[2]-m[2],T=w*S-b*d,E=b*g-y*S,M=y*d-w*g,v=i/Math.sqrt(T*T+E*E+M*M);if(T*=v,E*=v,M*=v,this.vertex(h,e(l,a,T,E,M),T,E,M),a){let _=s+a*o+l,C=s+a*o+u;this.indices.push(_-o,_,C,C,C-o,_-o)}}if(r){let a=this.positions.length/3;this.vertex(r,e(0,t.length-1,0,1,0),0,1,0);for(let l=0;l<o;l++)this.indices.push(a,a-o+(l+1)%o,a-o+l)}}packed(){return{shards:this.shards,positions:new Float32Array(this.positions),colors:new Uint8ClampedArray(this.colors),normals:new Int8Array(this.normals),opaqueCount:this.indices.length,indices:new Uint16Array(this.indices.concat(this.prisms))}}};function Kn(n,t=!0,e=.235){let i=[],r=n.length;for(let s=0;s<r;s++){let o=n[s];if(!t&&(s===0||s===r-1)){i.push(o);continue}for(let a of[n[(s+r-1)%r],n[(s+1)%r]])i.push(o.map((l,c)=>Te(l,a[c],e)))}return i}function Ah(n,t,e,i,r,s){let o=.08+.33*xe(.13+e*.77),a=vn(n[0],n[1],.73+.15*r);return Sr(vn(a,n[2],o),(.72+.28*r)*(.4+.6*s))}var Eh=n=>xe(.42+.57*Math.sin(.47-n));function Dl(n,t,e=1){let i=[],r=[],s=n()*wh;for(let o=0;o<t;o++){let a=s+wh*(o+.33*n())/t,l=.85+n()*.27;i.push(a),r.push([Math.cos(a)*l,Math.sin(a)*l*e,(n()-.5)*.055])}return{angles:i,profile:r}}function Bd(n,t,e,i,r,s,o){let a=wr[s],l=o===1?7:11,{profile:c}=Dl(t,l,.72+t()*.32),h=(t()-.5)*.31,u=(t()-.5)*.28,f=o===1?[[-.67,1,.45],[.19,.94,.61],[.36,.86,.95],[.48,.62,.77],[.56,.68,1.12],[.74,.58,.82],[.81,.39,.65],[.91,.44,1.17],[1,.29,1.12]]:o===2?[[-.47,1,.46],[.16,.92,.58],[.28,.79,.98],[.35,.74,.84],[.53,.51,.76],[.56,.6,1.19],[.71,.54,.91],[.81,.42,.75],[.87,.51,.69],[.96,.51,1.26],[1,.42,1.23]]:[[-.61,1,.52],[.13,1,.62],[.28,.86,1.04],[.4,.67,.93],[.46,.65,.78],[.47,.67,1.15],[.73,.62,1],[.82,.59,.73],[.85,.65,.63],[.96,.64,1.19],[1,.57,1.18]],p=c.map(()=>.88+.22*t()),m=c.map(()=>.85+.13*t()),x=Kn(c,!0,.186),g=Kn(f,!1,.157),d=g.map(([y,w])=>x.map(([b,T,E],M)=>{let v=w*(.97+.06*Math.sin(12*y+5*b-4*T)+.031*Math.sin(23*y+T*7)+.056*Math.sin(7*b+6*T+.7*y));return zn(e,(b*v+h*y)*i,(y+E+b*u*.18)*r,T*v*i)})),S=zn(e,h*i,r*1.027,0);n.shell(d,(y,w,b,T,E)=>{let[M,,v]=g[w],_=y>>1;return Ah(a,b,T,E,v,p[_]*(.65+.34*v+.08*M*m[_]))},1,S)}function Pl(n,t,e,i,r){let s=wr[r],o=5,{angles:a,profile:l}=Dl(t,o,1.17),c=.48+.55*t(),h=l.map(([m,x])=>zn(e,m*i,-.52*i,x*i)),u=l.map(([m,x])=>zn(e,m*i*.74,(c*.61+t()*.3)*i,x*i*.74)),f=zn(e,(t()-.5)*i,c*i,(t()-.5)*i),p=a.map(()=>t());if(i>.24){let m=Kn(h,!0,.2),x=Kn(u,!0,.19),g=[m,m.map((d,S)=>vn(d,x[S],.56+.22*p[S>>1])),x.map((d,S)=>vn(d,m[S],.13*p[S>>1])),x.map((d,S)=>vn(d,f,.05+.27*p[S>>1])),x.map(d=>vn(d,f,.73))];n.shell(g,(d,S,y,w,b)=>Ah(s,y,w,b,.74,(.49+.125*S)*(.85+.2*p[d>>1])),1,f);return}for(let m=0;m<o;m++){let x=(m+1)%o,g=vn(s[0],s[1],Eh(a[m]+.62));n.wall(h[m],h[x],u[x],u[m],Sr(g,.44),Sr(g,.84)),n.tri(u[m],u[x],f,vn(g,s[2],p[m]*.44))}}function Ll(n,t,e,i,r,s,o,a,l){let[c,h,u]=Il[a],f=5,{angles:p,profile:m}=Dl(t,f),x=(M,v,_)=>zn(e,i*r*v+M*o,i*v,i*s*v+_*o),g=m.map(([M,v])=>x(M*.84,-.2,v*.84)),d=m.map(([M,v])=>x(M,.68+.15*t(),v)),S=x(0,1,0),y=Math.floor(t()*f),w=p.map((M,v)=>{let _=vn(c,h,.28+.54*Eh(M)+.18*(v%2));return vn(_,u,v===y?.55:.04+.16*t())}),b=o>.32,T=b?Kn(g,!0,.072):g,E=b?Kn(d,!0,.057):d;l?.push({base:e,apex:S,radius:o}),n.shards.push({base:e,apex:S,a:T,b:E,zone:a});for(let M=0;M<T.length;M++){let v=(M+1)%T.length,_=b?M>>1:M,C=n.positions.length/3,I=b&&!(M%2)?vn(w[_],u,.67):w[_];n.vertex(T[M],I,1,-1,.504),n.vertex(T[v],I,1,1,.504),n.vertex(E[v],I,1,1,.875),n.vertex(E[M],I,1,-1,.875),n.vertex(S,u,1,0,1),n.prisms.push(C,C+1,C+2,C+2,C+3,C,C+3,C+2,C+4)}}function rv(n,t,e,i,r,s,o,a){let l=He(e,i),c=4+Math.floor(t()*3),h=[];Pl(n,t,l,.234*r,s);let u=(t()-.5)*.43,f=(t()-.5)*.31;Ll(n,t,l,r,u,f,.126*r,s,h);let p=$t(e).a,m=Math.cos(p),x=Math.sin(p);for(let g=0;g<c;g++){let d=g*wh/c+.41*t(),S=.156*r,y=Math.cos(d),w=Math.sin(d),b=He(e+w*S,i+y*S);Ll(n,t,b,(.27+.5*t())*r,(y*m+w*x)*.54,(y*x-w*m)*.54,(.057+.058*t())*r,s,h)}o(e,i,.51*r,.42*r,.78),a("cluster",e,Math.abs(i),{p:l,h:r,d:i,shards:h,zone:s,tip:h[0].apex,tint:Il[s][2]})}function Nd(n,t,e,i,r){let{angles:o,profile:a}=Dl(t,8),l=(u,f)=>a.map(([p,m,x])=>zn(e,p*i*f,(u+x)*i,m*i*f)),c=null,h=zn(e,0,-1.24*i,0);for(let[u,f,p]of[[-1.12,.1,1],[-.39,.64,.69],[-.34,.69,1.1],[-.28,.84,.7],[.018,1,.87],[.165,.84,1.27]]){let m=l(u,f);for(let x=0;x<8;x++){let g=(x+1)%8,d=vn(wr[r][0],wr[r][1],Eh(o[x]+.4)),S=p===1.1?Il[r][1]:Sr(d,p);c?n.wall(c[x],c[g],m[g],m[x],Sr(S,.77),S):n.tri(h,m[x],m[g],Il[r][1])}c=m}for(let u=0;u<8;u++)n.tri(zn(e,0,i*.16,0),c[u],c[(u+1)%8],Sr(wr[r][2],.85));Ll(n,t,zn(e,0,.14*i,0),i*.85,.09,-.1,.175*i,r)}function sv(n,t,e,i){let r=Ce(195*t.s),s=[[0,-.39,.18],[.105,-.79,.41],[.25,-1,.53],[.56,-1,.62],[.89,-.81,.83],[1,-.4,1],[.975,.47,.99],[.76,.93,.74],[.29,1,.52],[.07,.75,.38],[.016,.34,.23]],o=(f,p,m)=>{let x=$t(t.s+m*t.depth,f*t.side);return[x.x,x.y+p*t.height,x.z]},a=n.indices.length,l=Kn(Kn(bh,!1),!1),c=Kn(Kn(s)),h=l.map(([f,p,m,x,g,d])=>c.map(([S,y])=>{let w=Te(f,m,S),b=Te(p,x,S),T=d+y*g,E=b+.097*w+.53*Math.sin(.33*w+.16*T),M=.28*Math.sin(E*1.27)+.16*Math.sin(2.23*E-.65*T)+.23*Math.sin(.93*w+.55*T),v=(2*S-1)*M/Math.hypot(m-f,x-p);return o(w+(m-f)*v,b+(x-p)*v+.26*Math.sin(.68*w+.17*b+.43*T),T+y*(M+.49*Math.sin(.79*w+.37*b)+.38*Math.sin(E*.61)))}));n.shell(h,(f,p,m,x,g)=>{let[d,,S]=c[f],y=l[p][1],w=xe((y-5)/16),b=Ah(wr[e],m,x,g,S,.64+.43*S+.12*w),T=Sr(wr[e][0],.51+.35*S);return vn(T,b,.55+.45*xe(d*2))},t.side);let u=n.indices.length;for(let f=0;f<s.length*(4*bh.length-1);f++)r();for(let f of[-1,1]){let p=f<0?-.23:.21;for(let m=0;m<3;m++){let x=f*(26+m*5+r()*2),g=o(x,-2,6.5+m*3.5);Bd(n,r,g,6+r()*4,(21+r()*13+m*4)*t.height,e,m===1?0:2)}for(let m=0;m<5;m++){let x=(18.3+r()*8)*f*t.side;Pl(n,r,He(t.s-8-r()*6,x),1.4+r()*2.4,e)}if(e===2){let m=o(f*21,28,-.45);for(let x=0;x<4;x++)Ll(n,r,m,8+r()*12,p+(r()-.5)*.49,r()*.38,1.1+r()*1.6,e)}}i("arch",t.s,0,{first:a,shellEnd:u,last:n.indices.length})}function ov(n,t){let e=1/0;for(let i=t-115;i<=t+115;i+=5){let r=$t(i),s=r.x-n[0],o=r.z-n[2];e=Math.min(e,s*s+o*o)}return Math.sqrt(e)}function Od(n,t=()=>{},e=()=>{}){let i=new Th,r=pe(Math.floor(n/800),0,3),s=Ce(33431+Math.imul(n,13519)),o=(l,c,h)=>rv(i,s,l,c,h,r,t,e),a=(l,c,h,u,f,p=!1)=>{let m=$t(l,c),x=[m.x,m.y-1.3,m.z],g=ov(x,l)-1.35*h;if(!(g<13.5)){if(l<340&&!p)for(let d of[0,82]){let S=$t(d),y=Math.atan2(x[0]-S.x,S.z-x[2]);if(Math.abs(y-.476)<.145+Math.atan2(h,Math.max(.1,S.z-x[2])))return}e("outcrop",l,g),Bd(i,s,x,h,u,r,f)}};for(let l of[-1,1]){let c=[55,70,29,69][r];for(let u=0;u<100;u+=c){let f=n+u+c*s()*.65,p=(r===2?25:34)+s()*29,m=6+s()*(r===2?9:16),x=(r===2?18:9)+s()*(r===1?12:24),g=r===2?1:Math.floor(s()*3);a(f,l*p,m,x,g),(r!==1||s()<.42)&&a(f+m*.81,l*(p-m*.53),m*.57,x*(.42+.45*s()),1)}for(let u=5;u<100;u+=7){let f=n+u+6*s(),p=l*(12.85+7.7*s()),m=pe(.25+s()**2*2.25,.18,(Math.abs(p)-11.5)*.76);Pl(i,s,He(f,p),m,r),t(f,p,1.27*m,1.51*m,.66);for(let x=0;x<3;x++){let g=f+1+3*s(),d=l*(7.13+3.36*s());Pl(i,s,He(g,d),.043+.103*s(),r)}}let h=[29,13,28,37][r];for(let u=0;u<100;u+=h){let f=n+u+3+s()*h*.63;if(f<132||Xe.some(x=>Math.abs(f-x)<6))continue;let p=r===1?4+s()*9:1.8+s()*3.5,m=l*(13.4+.55*p+s()*3);o(Sh.some(x=>Math.abs(x.s-f)<9)?f-16:f,m,p)}if(r===3&&n<3200){let u=$t(n+28+s()*32,l*(32+s()*26)),f=5+s()*7,p=[u.x,u.y+22+s()*15,u.z];Nd(i,s,p,f,r);for(let m=0;m<3;m++){let x=zn(p,(s()-.5)*f*2.73,-f*(1.21+s()*.6),f*(.6+s()));Nd(i,s,x,f*(.13+.19*s()),r)}e("island",n,p[1]-u.y)}}n===0&&(o(17,16.5,4.85),o(27,-17.8,4.73),o(55,-18,3.63),o(78,15,3.25)),n===100&&(o(101,-16.7,5.7),o(105,16.2,6.74),o(109,17.5,3.71),o(116,-15.9,4.44),a(128,-36,12,25,0,!0),a(142,-32,7,16,2,!0),a(153,60,15,37,2,!0),a(153,45,7,21,0,!0),a(165,52,10,16,0,!0));for(let l of Sh)n<=l.s&&l.s<n+100&&sv(i,l,r,e);return i.packed()}var av=new Zt({vertexColors:!0,side:Jt,uniforms:{grain:{value:cn},chips:{value:bl},...Ke,...Tn},vertexShader:An+`
attribute vec3 slope;
varying vec3 tone,world,face,local;
void main(){
world=position;tone=color;face=slope;local=position-cameraPosition;
oreLight=dot(slope,slope)<1.1?spill(position,slope):vec3(0.);
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,fragmentShader:Jn+`
varying vec3 oreLight;
uniform sampler2D grain,chips;
varying vec3 tone,world,face,local;
float noiseAt(vec2 p){return texture2D(grain,p/256.).r-.5;}
float trace(float x,float w,float blur){
float r=max(w,blur);
return (1.-smoothstep(r-blur,r+blur,abs(x)))*w/r;
}
void main(){
float d=length(world-cameraPosition);
vec3 view=normalize(cameraPosition-world);
vec3 color=tone;


if(dot(face,face)>1.14){


vec3 n=normalize(cross(dFdx(local),dFdy(local)));
vec3 V=normalize(-local);
vec3 R=reflect(-V,n),I=refract(-V,n,.667);
float t=2.*face.z-1.,u=face.y;
float edge=min(1.,4.*(1.-t))-abs(u);
float near=1.-smoothstep(46.,145.,d);
float footprint=fwidth(t)+.16*fwidth(u);
float clear=1.-smoothstep(.025,.175,footprint);
float glint=trace(edge,.039,max(.013,.46*fwidth(u)))*(.43+.57*near);
float fresnel=.04+.96*pow(1.-clamp(dot(n,V),0.,1.),5.);
float light=visibilityAt(world+n*.18)*cloudSun(world);


float path=(.22+.84*max(0.,edge))*(1.-smoothstep(.68,1.,t))+.12;
vec2 zone=vec2(world.x+.54*world.z,world.y+.31*world.x);
float grain=noiseAt(zone*3.);
float plane=t+.19*u+.28*I.x-.13*I.z;
float seam=fract(plane*2.3+.12+.028*grain)-.5;
float streaks=noiseAt(vec2(23.*u,5.*t));
float flaw=trace(seam,.027,max(.015,1.12*footprint))*clear;
float veil=smoothstep(-.065,.046,seam)*(1.-smoothstep(.15,.51,seam))*clear;
float inner=fract(2.19*u+I.x*1.7+I.z-.29*t)-.5;
float stripe=trace(inner,.103,max(.039,1.16*fwidth(u)))*clear;
float depth=smoothstep(.08,.74,t);
vec3 hue=tone/max(.32,max(tone.b,max(tone.r,tone.g)));
vec3 filterRGB=exp(-(1.-hue)*.94*path);
vec3 glow=tone*(.38+.49*depth+.106*near*(grain+streaks)+.187*veil);
glow+=hue*(.036+.11*depth+.135*flaw+.143*stripe+.045*light);
glow=sRGBTransferEOTF(vec4(glow,1.)).rgb*filterRGB;

vec3 polished=mineral(vec3(.035,.047,.097),n,V,.205,vec3(light),.73,vec3(0.));
vec3 horizon=mix(vec3(.59,.213,.38),vec3(.37,.49,.98),smoothstep(-.16,.44,R.y));
horizon+=vec3(.76,.47,.34)*(1.-smoothstep(.006,.112,abs(R.y-.067)));
vec3 reflected=sRGBTransferEOTF(vec4(horizon,1.)).rgb;
vec3 energy=mix(glow,reflected,fresnel)+sRGBTransferEOTF(vec4(polished,1.)).rgb;
energy+=glint*(.158+.344*depth)*mix(hue,vec3(1.),.53);
vec3 high=max(energy-.68,vec3(0.));
color=sRGBTransferOETF(vec4(min(energy,vec3(.68))+high/(1.+3.125*high),1.)).rgb;
color*=.53+.47*smoothstep(.06,.33,t);
}else if(dot(face,face)>.01){
vec3 n=normalize(face);
vec2 p=vec2(world.x-.67*world.z,world.y+.11*world.z);
float bend=noiseAt(world.xz*.156)+.34*noiseAt(p*.46);
float fracture=noiseAt(p*vec2(.46,.13)+bend*.4);
vec3 pores=sediment(grain,vec2(world.z+.29*world.x,world.y-.21*world.x)*2.6);
vec3 sand=sediment(grain,p*9.8);
float h=world.y+.038*world.x-.086*world.z+.21*sin(world.x*.24-world.z*.11)+.48*bend+.057*pores.r+.021*sand.r;
float bed=h*.38+.16*sin(.52*h)+.081*fracture;
float lip=fract(bed+.5)-.5;
float close=1.-smoothstep(50.,160.,d);
float streak=noiseAt(vec2(.132*p.x,h*2.7));
vec3 grainy=sediment(grain,vec2(.62*p.x,h*10.4));


float span=fwidth(world.y+.038*world.x-.086*world.z)+.042*fwidth(p.x);
float width=max(.018,.205*span);
float seam=trace(lip,.028,width);
float ledge=trace(lip-.073,.041,width);
float parting=trace(fract(bed*3.07+.32)-.5,.032,3.*width);


vec3 joint=sediment(grain,p*vec2(.27,.068)+vec2(.036*bend,0.));
float fault=joint.r+.12*fracture+.031*pores.r+.017*grainy.r+.017*streak;
float jointWidth=.008+.53*fwidth(fault);
float wet=smoothstep(-.12,.21,fracture+.21*streak+.105*pores.r+.07*grainy.r);
float crack=trace(fault,.012,jointWidth)*wet;
float stain=trace(fault,.069,max(.077,jointWidth))*wet;


float lens=noiseAt(vec2(p.x*.23,h*.59)+bend*.59);
float hard=smoothstep(-.18,.24,.76*lens+.54*streak+.35*fracture);


vec3 unit=textureLod(grain,(vec2(3.5,49.5)+floor(bed)*vec2(7.,13.))/256.,0.).rgb;
float pitch=2.32+2.36*unit.r,dip=1.52*(unit.g-.45);
float phase=h*.83+.264*p.x+1.7*lens;
float line=h*pitch+dip*p.x+1.51*lens+.73*fracture+.19*pores.x+.85*sin(phase);
float w=max(.072,.51*fwidth(line));
float layer=fract(line)-.5;
float interior=smoothstep(.028,.134,abs(lip))*(1.-smoothstep(.13,.31,width));
float visible=interior*(1.-smoothstep(.21,.66,w));
vec3 flutes=sediment(grain,vec2(p.x*1.74+.93*bend+.42*pores.r,h*.38));
float wash=smoothstep(.058,.426,flutes.r+.16*grainy.r)*(.93-.73*hard);
float chip=smoothstep(.13,.414,-pores.r+.37*streak+.26*flutes.r)*(1.-.82*hard);
visible*=smoothstep(-.275,.195,.63*grainy.r+.37*pores.r+.52*lens+.19*hard);
float thickness=.077+.136*hard+.057*grainy.r;
float lamina=visible*trace(layer,thickness,w)*(1.-.83*wash)*clamp(.79+.68*grainy.r+.31*streak,.28,1.);
float bite=clamp((.4+seam+parting)*wash+.29*crack+.44*chip,0.,1.);


vec3 blend=n*n;
blend*=blend;blend/=dot(blend,vec3(1.));
vec3 uvw=vec3(world.x+.41*bend,1.53*h,world.z+.53*fracture)*.041;
vec4 zero=vec4(vec3(128./255.),0.);
vec4 side=texture2D(chips,uvw.zy)-zero;
vec4 top=texture2D(chips,uvw.xz)-zero;
vec4 front=texture2D(chips,uvw.xy)-zero;
vec4 pit=side*blend.x+top*blend.y+front*blend.z;
float weak=(1.-.87*hard)*min(1.,.41+.76*bite+.42*chip+.58*seam+.31*parting);
float hollow=weak*pit.a;


float rim=trace(abs(fault)-.034,.009,jointWidth)*wet*hard;
float grit=smoothstep(.09,.74,n.y)*smoothstep(-.3,.24,flutes.r+.4*streak-.35*wash);
float powder=(.53*rim+.69*grit+.33*ledge*hard)*(1.-hollow)*(1.-crack);
float dust=.21*bend+.19*fracture+.22*streak+.161*grainy.r+.204*pores.r+.14*sand.r;
float terraces=(.129*ledge-.32*seam-.12*parting)*(.69+.87*streak)*(1.-hollow)-.26*crack;
dust+=weak*.51*pit.r-.31*hollow-.116*stain-.124*wash;
vec3 dx=vec3(1.,0.,-.67),dy=vec3(0.,1.,.11);
vec3 grad=.104*(pores.g*vec3(.29,0.,1.)+pores.b*vec3(-.21,1.,0.));
grad+=.145*(sand.g*dx+sand.b*dy)+.133*(.06*grainy.g*dx+grainy.b*dy);
float ledgeSlope=.012*grooveSlope(lip-.073,.041,width)-.014*grooveSlope(lip,.028,width);
grad+=ledgeSlope*vec3(.038,1.,-.086)*(1.-smoothstep(.022,.073,width));
grad+=.0077*visible*grooveSlope(layer,thickness,w)*(dip*dx+pitch*vec3(.038,1.,-.086))
-.46*wash*flutes.g*dx-.035*wet*grooveSlope(fault,.012,jointWidth)*(.27*joint.g*dx+.068*joint.b*dy);
grad-=weak*1.73*vec3(front.g*blend.z+top.g*blend.y,
1.53*(side.b*blend.x+front.b*blend.z),side.g*blend.x+top.b*blend.y);
vec3 detail=tilted(n,grad*close);
vec3 lit=sunlightAt(world+n*.28);
float open=(.836+.164*n.y)*mix(.69,1.,sunPower(lit))*clamp(1.-.26*seam-.34*crack,.43,1.);
lit*=smoothstep(-.085,.21,dot(n,keyLight));
color*=1.+close*(dust+terraces*.65)+.062*sin(h*2.2+2.*bend);
color+=close*(vec3(.178,.128,.064)*powder+vec3(.127,.084,.045)*lamina*(.56+hard)*(1.-hollow)
+vec3(.16,.119,.065)*interior*(.53*unit.r+.47*unit.b-.5)*(.62+.38*hard)
+vec3(.102,.049,.016)*(hard-.5)-vec3(.142,.074,.04)*bite);
color=mineral(color,detail,view,.904-.091*hard+.062*pores.r+.046*hollow,lit,open*(1.-(.28*bite+.31*hollow)*close),oreLight);
}
gl_FragColor=vec4(hazeAt(color,view,d),1.);
}`});function zd(n,t){Fd(n,t);let e=Od(t,$n,(s,o,a,l)=>{s==="cluster"&&(Md(l),Bf(l))}),i=new Ht;i.setAttribute("position",new ae(e.positions,3)),i.setAttribute("color",new ae(e.colors,3,!0)),i.setAttribute("slope",new ae(e.normals,3,!0)),i.setIndex(new ae(e.indices,1)),i.opaqueCount=e.opaqueCount,n.bed=i,e.shards.length&&n.add(zf(e.shards));let r=new zt(i,av);r.layers.enable(1),n.add(r)}function lv(n,t){let e=[],i=[],r=[],s=[],o=new B,a=o.clone();for(let h=n;h<=t;h+=2){let u=Hi(h),f=Hi(h-2),p=Hi(h+2);for(let m=0;m<je.length;m++){let x=u[m],g=je[m];e.push(x.x,x.y,x.z),i.push(g,h),o.subVectors(u[m+1]||x,u[m-1]||x),a.subVectors(p[m],f[m]),o.cross(a).normalize(),o.y<0&&o.negate(),s.push(o.x,o.y,o.z);let d=e.length/3-1;h>n&&g!==je[0]&&r.push(d-je.length-1,d-je.length,d,d-je.length-1,d,d-1)}}let l=new Ht;l.setAttribute("position",new Lt(e,3)),l.setAttribute("uv",new Lt(i,2)),l.setAttribute("normal",new Lt(s,3)),l.setIndex(r);let c=new zt(l,vd(n));return c.layers.enable(1),c}function kd(n){let t=new pl({canvas:n,antialias:!0,alpha:!1,powerPreference:"high-performance"}),e=new ks,i=new Ze(55,1,.08,7200),r=new zs(12345724,.006);e.fog=r;let s=new Js(15526655,16751992,1.83),o=new $s(us,3.5);o.position.fromArray(xi),e.add(s,o,mo,...yd(cn)),xd(t);let a=Xf(t,e,mo),l=kf(t,e),c=[],h=-100,u=0,f;function p(){let F=h;h+=100,F===1e3&&(f=pd(),e.add(f.group));let W=new Ve;W.add(lv(F,F+100)),zd(W,F);for(let G of W.children)G.isMesh&&!G.layers.isEnabled(3)&&G.layers.enable(2);wd(W),c.push({group:W,i:F,mirrored:W.children.filter(G=>G.layers.isEnabled(1))}),e.add(W)}for(;h<420;)p();let m=od(),x=cd(m),g=Gf(t,m.root),d=Ed(cn,Sl),S=fd(d.stones),y=ud(t),w=_l();function b(F,W){f?.sample(F),w.sample(F,W),y.sample(F,w),d.sample(F,w,W)}e.add(m.root,d.group,x.root,S.mesh);let T=0,E=0,M=0;function v(){T=innerWidth,E=innerHeight;let F=Math.min(devicePixelRatio||1,1.6,Math.sqrt(29e5/(T*E)));t.setSize(Math.round(T*F),Math.round(E*F),!1),i.aspect=T/E,M=T<=720&&T<=E&&matchMedia("(pointer:coarse)").matches?pe((i.aspect-.57)*2.33+Math.max(0,550-E)/700,0,1):0}v();let _=new B,C=new B,I=new B,D=new B,U=!1;function z(F,W,G,j,rt=!1,ct=null){let Rt=T!==innerWidth||E!==innerHeight;if(Rt&&v(),++u>2&&h<=3300&&p(),rt&&U&&!Rt)return;U=rt,l(F.s,c);for(let{group:kt,i:dt,mirrored:Bt}of c)if(kt.visible=dt<F.s+420&&dt>F.s-200,kt.visible)for(let Se of Bt)dt<F.s+144?Se.layers.enable(1):Se.layers.disable(1);F.t||w.sample(F,0,-.245*(1-W));let{path:Pt,angle:Qt}=w;m.root.position.set(Pt.x,w.base,Pt.z),m.root.rotation.y=-Qt,Sl.set(Pt.x,Pt.z,Math.cos(Qt),Math.sin(Qt));let Gt=f?.update(F)??0;o.intensity=3.5*(1-Gt),s.intensity=1.83-.55*Gt,m.update(F,w,j),g(w.heave),x.update(F,ct);let N=pe(F.x*.21,-1.5,1.5),X=Pt.a-.012*F.vx+F.yaw*.22,K=pe(F.v*.02,0,1),ut=(F.hit*.1+F.off*.035)*K,st=6.5+K+M*(.8-.46*K)+Math.max(0,1-i.aspect)*3.5;_.set(Pt.x-Math.sin(X)*st+N*.21,Pt.y+2.82+ut*Math.sin(98*j)-st*Pt.grade*.74,Pt.z+Math.cos(X)*st);let at=$t(F.s+14,F.x*.85);C.set(at.x,Pt.y+1.35+14*Pt.grade*.61+(at.y-Pt.y)*.25,at.z);let mt=i.aspect<=1,P=pe(i.aspect,1,2.25),wt=mt?60:43,gt=mt?Math.max(10.2,5.28/i.aspect):Math.max(E<=540?8.9:7.45,13.35/P),xt=mt?.54:.4;I.set(Pt.x-Math.sin(xt)*gt,Pt.y+2.34+(gt-8)*.13,Pt.z+Math.cos(xt)*gt);let ot=xt-(mt?-.012:(T<670?.137:.119)*P);D.set(I.x+Math.sin(ot)*gt,Pt.y+(mt?3.1:(E<=540?1.42:1.64)+(gt-8)*.115),I.z-Math.cos(ot)*gt),i.station=F.s,i.position.copy(I).lerp(_,W),D.lerp(C,W),i.fov=Te(wt,(mt?69:56)+K*8+4.8*F.drift+6*F.surge,W),i.updateProjectionMatrix(),i.lookAt(D),mt||i.rotateX(-.092*xe((W-.07)/.48)*(1-xe(F.v/27))),M&&i.rotateX(-M*xe(W)*(.173-.106*K)),i.rotateZ(-F.roll*.19+ut*Math.cos(j*65)*.1),mh.set(Te(mt?.596:.265,.476,W),Te(mt?.444:.111,.146,W),Te(mt?.047:.061,.115,W)),y.update(F,w),d.update(F,i),S.update(F.s,i),a(m.root.position,F.s,W),mo.position.copy(i.position),Td(j,n),t.render(e,i)}return{show:z,sample:b,repaint:m.repaint}}function Vd(n,t,e){let i=t===1?.16+.26*e:.54+(t-2)*.048;return Math.min(1,i+(1-i)*(n-32*(t-1))/(t===6?64:32))}function Gd(){let n,t,e,i,r,s,o,a,l,c,h,u=!0,f="home",p=1,m=0,x=!1,g=!1,d=(M,v,_=.034)=>M.setTargetAtTime(v,n.currentTime,_);function S(M,v=0){let _=n.createGain();return _.gain.value=v,_.connect(M),_}function y(M,v){let _=n.createOscillator();return _.setPeriodicWave(n.createPeriodicWave(new Float32Array(M.length),Float32Array.from(M))),_.frequency.value=35,_.connect(v),_.start(),_.frequency}function w(){if(window.AudioContext){if(!n){let I=function(D){let U=n.createBiquadFilter(),z=S(e);return U.type="bandpass",U.Q.value=D,M.connect(U),U.connect(z),(F,W)=>{d(U.frequency,F,.043),d(z.gain,W)}};n=new AudioContext,t=S(n.destination),e=S(t),o=S(e),s=n.createBiquadFilter(),s.frequency.value=350,s.connect(o),i=y([0,.6,1,.23,.48,.11,.3,.18,.12,.04,.11,.07,.08],s),r=y([0,.54,.22,1,.11,.42,.23,.1],S(s,.43));let M=n.createBufferSource(),v=Ce(323);M.buffer=n.createBuffer(1,44100,22050);let _=M.buffer.getChannelData(0),C=0;for(let D=0;D<_.length;D++)C=v()<.009?1:C*.984,_[D]=(v()*2-1)*(.48+.52*C);M.loop=!0,M.start(),a=I(.8),l=I(3.8),c=I(1.1),h=I(.52)}n.state==="suspended"&&n.resume()}}function b(M){f=M,M==="count"&&(p=1,m=0,g=x=!1),n&&(d(t.gain,u&&M!=="pause"?.34:0,.012),d(e.gain,M==="count"||M==="run"?1:0,.018))}function T(M,v=M,_=.28,C=.26){if(!n||!u)return;let I=n.createOscillator(),D=S(t),U=n.currentTime;I.frequency.value=M,I.frequency.exponentialRampToValueAtTime(v,U+C*.64),I.connect(D),D.gain.linearRampToValueAtTime(_,U+.004),D.gain.exponentialRampToValueAtTime(1e-4,U+C),I.start(U),I.stop(U+C),I.onended=()=>D.disconnect()}function E(M,v,_,C){if(!n)return;v>p&&C&&(m=M.t+.093),M.charge===1&&!x&&T(980,1560,.22,.19),M.hit&&!g&&T(133,35,.57,.28),p=v,x=M.charge===1,g=M.hit>0;let I=C*(M.t<m?.18:1),D=Math.min(1,M.v/50),U=14+_*87+1.45*Math.sin(M.t*33)+M.drift*6;d(i,U,.044),d(r,U*.497,.061),d(s.frequency,290+_*420+I*790),d(o.gain,.24+.17*_+.23*I,.018);let z=Math.max(M.drift,M.brake*.48,Math.abs(M.vx)*.022);a(540+1150*D+510*M.off,Math.sqrt(D)*(.34+.69*M.off+.27*z)),l(1170+z*560+180*Math.sin(M.t*26),.96*z*Math.min(1,M.v/12)),h(160+230*D,.38*D*D+.66*M.off*D+2.4*M.hit),c(560+2850*M.boost,1.07*M.surge)}return{unlock:w,tick:E,note:T,state:b,toggle(){return w(),u=!u,n&&d(t.gain,u&&f!=="pause"?.34:0,.012),u}}}var jn=[{name:"Bronze",ms:105e3,color:"#ffab7a"},{name:"Silver",ms:82e3,color:"#e0e6fa"},{name:"Gold",ms:68e3,color:"#ffda58"},{name:"Platinum",ms:64500,color:"#7ffaff"}];function gs(n){if(n==null)return 0;let t=Re(n),e=0;for(;e<jn.length&&t<=jn[e].ms;)e++;return e}function Hd(n,t){return jn[Math.min(gs(n),gs(t)-1)]}var ee=n=>document.getElementById(n),De=(n,t)=>ee(n).toggleAttribute("hidden",!t),_e=(n,t)=>{let e=ee(n),i=String(t);e.textContent!==i&&(e.textContent=i)},Mi=Gd(),Ul;try{Ul=kd(ee("world"))}catch(n){throw _e("loading","WebGL 2 is required. Enable graphics acceleration and reload."),n}var te=Ir(),ie="home",Wd="",Tr=0,vs=0,Xd=0,Ih=0,Fl=!1,vo;try{vo=window.localStorage}catch{}var Ue=qh(vo),Qn=ad(vo,Ue.best),Zd="orbit-rally.livery",Rh=-1;function Ph(n,t=!0){if(n===Rh)return;Rh=n;let e=ms[n];if(Ul.repaint(e),_e("paintName",e[0]+" "+e[1]),cv.forEach((i,r)=>i.setAttribute("aria-pressed",String(n===r))),t)try{vo.setItem(Zd,e[0])}catch{}}var cv=ms.map(([n,t,e,i,r],s)=>{let o=document.createElement("button");return o.setAttribute("aria-label",o.title=n+" "+t),o.style.cssText="--coat:"+e+";--stripe:"+i+";--trim:"+r,o.onclick=a=>{Ph(s),a.detail&&o.blur()},ee("paints").append(o),o}),Jd;try{Jd=vo.getItem(Zd)}catch{}Ph(Math.max(0,ms.findIndex(n=>n[0]===Jd)),!1);var Er={left:0,right:0,up:0,down:0,hand:0},Nl=new Set,Ar=new Map,$d=[...document.querySelectorAll("[data-key]")],Kd={KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",KeyS:"down",ArrowDown:"down",KeyW:"up",ArrowUp:"up",Space:"hand"};function _s(){let n=[...Ar.values()];for(let t in Er)Er[t]=+(n.includes(t)||[...Nl].some(e=>Kd[e]===t));n.includes("hand")&&(Er.up=1);for(let t of $d)t.classList.toggle("active",n.includes(t.dataset.key))}function Lh(){Nl.clear(),Ar.clear(),_s()}var xo;function hv(){if(xo&&te.t*1e3<xo.ms)return;let n=Hd(Ue.best,te.t);xo!==n&&(xo=n,De("goal",!!n),n&&(ee("goal").style.color=n.color,_e("goalTime",n.name+"  "+Mn(n.ms/1e3))))}function Cr(n){ie=n,Mi.state(n),document.body.dataset.mode=ie;let t=n==="run"||n==="count";if(De("home",n==="home"),De("hud",t),t&&De("speed",vs>.61),De("panel",!t&&n!=="home"),De("stop",t),De("ghost",t&&Qn.available),document.querySelector("nav").hidden=!t&&n!=="home",_e("pb",Mn(Ue.best)),n==="home"){let r=jn[gs(Ue.best)-1];_e("bestCaption",r?r.name+" best":Ue.best?"Personal best":"Bronze target"),_e("best",Mn(Ue.best??jn[0].ms/1e3)),ee("record").style.color=r?.color??(Ue.best?"white":jn[0].color),ee("record").querySelector("use").setAttribute("href",r||!Ue.best?"#medal":"#clock")}if(document.activeElement?.blur(),t||(Lh(),n==="home"))return;De("award",!1),ee("rankLine").style.color="";let e=n==="help",i=n==="pause";De("guide",e),De("results",n==="finish"),De("limits",i),i&&(ee("limits").innerHTML=jn.map((r,s)=>'<div style="color:'+r.color+'"><svg><use href="#medal"/></svg>'+r.name+"<b>"+Mn(r.ms/1e3)+"</b><span>"+(gs(Ue.best)>s?"\u2713":"")+"</span></div>").join("")),De("menu",!e),De("restart",i),_e("caption",e?"Orbit Rally":"Ember Pass  /  Time Trial"),_e("modalTitle",e?"Controls":i?"Paused":"Finish!"),_e("accept",e?"Back":i?"Resume":"Race again")}function Bl(){te=Ir(),vs=0,Cr("home")}function Dh(){Fl=!1,Mi.unlock(),Lh(),te=Ir(),Tr=3.45,vs=0,Ih=0,Ue.reset(),Qn.reset(),xo=null,Cr("count"),ip(),Mi.note(440)}function Ol(){ie==="pause"?(Fl=!0,Cr(Wd)):(ie==="run"||ie==="count")&&(Wd=ie,Cr("pause"))}function jd(){ie==="pause"?Ol():ie==="help"?Bl():(ie==="home"||ie==="finish")&&Dh()}function uv(n){_e("signal","Split "+n),_e("crossing",Mn(te.marks[n-1]));let t=Ue.delta(Xe[n-1]);_e("difference",t===null?"":To(t)),ee("difference").dataset.gap=wo(t),Ih=te.t+2.1,Mi.note(620)}function fv(){let n=ee("splits");n.replaceChildren(),n.parentNode.classList.toggle("first",Ue.delta(3200)===null),te.marks.forEach((s,o)=>{let a=n.insertRow(),l=Ue.delta(Xe[o]),c=Re(s)-Re(te.marks[o-1]||0);a.insertCell().textContent=o===3?"Finish":"Split "+(o+1),a.insertCell().textContent=Mn(c/1e3),a.insertCell().textContent=Mn(s);let h=a.insertCell();l===null&&Ue.best&&(h.textContent="\u2014"),l!==null&&(h.textContent=To(l),h.dataset.gap=wo(l))});let t=Ue.save(te.t,!Qn.available);Qn.save(te.t,t,Ue.best),_e("final",Mn(te.t)),_e("resultBest",t?"New personal best":"Personal best   "+Mn(Ue.best)),Cr("finish");let e=gs(te.t),i=jn[e-1],r=jn[e];De("award",!!i),ee("rankLine").style.color=i?.color??"white",_e("modalTitle",i?i.name+" medal":"Finish!"),_e("nextMedal",r?((Re(te.t)-r.ms)/1e3).toFixed(3)+"s to "+r.name+"  \xB7  "+Mn(r.ms/1e3):"All four medals earned"),Mi.note(660)}ee("accept").onclick=jd;ee("menu").onclick=Bl;ee("controls").onclick=()=>Cr("help");ee("start").onclick=ee("restart").onclick=Dh;ee("stop").onclick=Ol;function Uh(n,t,e){ee(n).querySelector("use").setAttribute("href","#"+t),ee(n).setAttribute("aria-label",e),ee(n).title=e}function Qd(){let n=Mi.toggle();Uh("sound",n?"speaker":"muted",n?"Mute":"Unmute")}ee("sound").onclick=Qd;function tp(){let n=Qn.enabled;ee("ghost").setAttribute("aria-pressed",String(n)),Uh("ghost","rival",n?"Hide best ghost (G)":"Show best ghost (G)")}function ep(){Qn.available&&(Qn.toggle(),tp(),ee("ghost").blur())}ee("ghost").onclick=ep;tp();De("fullscreen",document.fullscreenEnabled);ee("fullscreen").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{}};document.onfullscreenchange=()=>Uh("fullscreen",document.fullscreenElement?"restore":"full",document.fullscreenElement?"Exit full screen":"Full screen");addEventListener("keydown",n=>{if(!(n.ctrlKey||n.altKey||n.metaKey)){if((n.code==="Enter"||n.code==="Space")&&document.activeElement?.tagName==="BUTTON"){if(n.code!=="Space"||ie!=="run"&&ie!=="count")return;document.activeElement.blur()}if(ie==="home"&&(n.code==="ArrowLeft"||n.code==="ArrowRight")){n.preventDefault(),n.repeat||Ph((Rh+(n.code==="ArrowRight"?1:-1)+ms.length)%ms.length),document.activeElement?.blur();return}n.code in Kd&&(n.preventDefault(),Nl.add(n.code),_s()),!n.repeat&&(n.code==="Enter"&&jd(),n.code==="KeyM"&&Qd(),n.code==="KeyG"&&(ie==="count"||ie==="run")&&ep(),n.code==="KeyR"&&ie!=="home"&&ie!=="help"&&Dh(),(n.code==="Escape"||n.code==="KeyP")&&(ie==="help"||ie==="finish"?Bl():Ol()))}});addEventListener("keyup",n=>{Nl.delete(n.code),_s()});function np(){Lh(),(ie==="run"||ie==="count")&&Ol()}addEventListener("blur",np);document.addEventListener("visibilitychange",()=>{document.hidden&&np()});for(let n of $d)n.onpointerdown=t=>{t.preventDefault(),n.setPointerCapture(t.pointerId),Ar.set(t.pointerId,n.dataset.key),_s()},n.onpointermove=t=>{if(!Ar.has(t.pointerId))return;let e=document.elementFromPoint(t.clientX,t.clientY)?.closest("[data-key]");e&&e.parentElement===n.parentElement&&Ar.get(t.pointerId)!==e.dataset.key&&(Ar.set(t.pointerId,e.dataset.key),_s())},n.onpointerup=n.onpointercancel=n.onlostpointercapture=t=>{Ar.delete(t.pointerId),_s()};document.oncontextmenu=n=>n.preventDefault();var dv=Wh();function ip(){let n=Math.round(te.v*3.6);_e("elapsed",Mn(te.t)),_e("kph",String(n).padStart(3,"0"));let t=Math.min(6,1+Math.floor(n/32)),e=Er.up&&!Er.down?1:0,i=Vd(n,t,e);_e("gear",t),ee("rpm").setAttribute("width",9*Math.ceil(i*10)),Mi.tick(te,t,i,e);let r=te.boost>0,s=te.drift>.1||te.charge>0,o=te.off>.33,a=r?te.gas?"Boost":"Accelerate":o?"Off track":te.charge>=1?"Release":s?"Drift":"";De("driftInfo",!!a),_e("driftState",a),ee("speed").dataset.status=r?"boost":o?"loose":s&&te.charge<1?"drift":"",ee("rev").setAttribute("stroke-dasharray",Math.max(1.2,Math.min(100,100*n/224))+" 100"),ee("charge").style.transform="scaleX("+(r?te.boost/1.09:o?1:te.charge)+")",_e("dist",((3200-te.s)/1e3).toFixed(2)+" km left"),ee("fill").style.transform="scaleX("+te.s/3200+")",hv();let l=Ue.live();if(De("pace",l!==null),l!==null){let h=Math.sign(l)*Math.round(Math.abs(l)/10)*10;_e("gap",To(h,2));let u=wo(h);ee("pace").dataset.gap!==u&&(ee("pace").dataset.gap=u,_e("relation",u))}let c=te.t<Ih;ee("cue").classList.toggle("split",c),c||_e("signal",ie==="count"?Math.min(3,Math.ceil(Tr)):te.t<.84?"Go!":""),dv(te,Qn.car)}var qd=performance.now(),Ch=0,Yd=!0,xs=1/120;function rp(n){let t=ie==="pause"||Fl?0:Math.max(0,Math.min(.1,(n-qd)*.001));for(Fl=!1,qd=n,Xd+=t,Ch+=t;Ch>=xs;)if(Ch-=xs,ie==="count"){let e=Math.ceil(Tr);Tr-=xs,vs=xe((3.45-Tr)/1.4),Tr<=0?(Cr("run"),Mi.note(880)):e<=3&&Math.ceil(Tr)<e&&Mi.note(440)}else if(ie==="run"){let e=bo(te,Er,xs);Qn.step(Er,xs),Ue.sample(te),Ul.sample(te,xs),e===4?fv():e&&uv(e)}ie==="count"&&De("speed",vs>.61),(ie==="run"||ie==="count")&&ip(),Ul.show(te,vs,ie==="run"?t:0,Xd,ie==="pause"||ie==="help"||ie==="finish",ie==="run"?Qn.car:null),Yd&&(De("loading",!1),Yd=!1),requestAnimationFrame(rp)}Bl();requestAnimationFrame(rp);})();
