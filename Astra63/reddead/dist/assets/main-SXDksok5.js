const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./town-CDt0ucAc.js","./index-CfcNerMw.js","./index-DR6S14b0.css"])))=>i.map(i=>d[i]);
import{_ as Ad}from"./index-CfcNerMw.js";const bt=(i,e=0,t=1)=>Math.min(t,Math.max(e,i)),Et=(i,e,t)=>i+(e-i)*t;function ht(i,e,t){const n=bt((t-i)/(e-i));return n*n*(3-2*n)}function en(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296)}const{sin:hs,cos:bs,abs:Mn,min:au,max:vo,hypot:Rd}=Math,Ln=i=>2.3*hs(i*.092)+hs(i*.171),Cd=[-36,Ln(-36)],Tl=[[[0,185],[0,96],[3,78],[20,56],[30,27],[30,-31],[17,-72],[5,-103],[-6,-145],[-5,-176]],[[0,96],[-20,66],[-36,21],Cd,[-35,-25],[-20,-62],[5,-103]],[[0,96],[-7,64],[0,9],[-1,-12],[-9,-32],[-20,-62]],[[-36,12],[0,9],[30,28]],[[-20,-62],[-24,-90],[-15,-124],[-6,-145]],[[-35,119],[24,119]],[[-42,146],[24,146]]],vc=[];for(const i of Tl)for(let e=1;e<i.length;e++){const[t,n]=i[e-1],[s,r]=i[e],a=s-t,o=r-n;vc.push([t,n,a,o,1/(a*a+o*o)])}function ii(i,e){let t=1e5;for(let n=0;n<vc.length;n++){const s=vc[n],r=i-s[0],a=e-s[1],o=bt((r*s[2]+a*s[3])*s[4]);t=au(t,(r-o*s[2])**2+(a-o*s[3])**2)}return Math.sqrt(t)}const ds=(i,e)=>e>=89&&e<=180&&Mn(i)<55||e<-157&&e>-206&&i>-29&&i<17||Mn(i-30)<4.65||Rd(i,e-8)<4;function Ht(i,e){const t=Mn(e-Ln(i)),n=Mn(i-30),s=Mn(e);let r=2.3+1.4*hs(.07*i+.027*e)+.91*bs(.12*e-.03*i)+.23*bs(.21*i+.14*e)+.085*hs(.52*i+.3*e)+.04*bs(.72*e-.89*i);r+=ht(59,230,vo(Mn(i),s-95))*(23+10*hs(i*.058+e*.014)+6*bs(.097*e-.04*i)+1.6*hs(.29*i+.134*e));const a=vo(Mn(i)-55,89-e,e-181),o=vo(-29-i,i-17,e+158,-206-e);r=Et(2,r,ht(0,19,au(a,o)));const l=Et(1.65,3.1,1-ht(0,9,n));r=Et(l,r,ht(10,32,t)),r=Et(r,3-ht(28,88,s),1-ht(1.95,7,n));const c=4.1+.49*hs(i*.61)+.62*bs(i*.31),f=-.49+.09*bs(i*1.56+e*.6)+.18*(1-ht(0,7,Mn(i+36)));return Et(f,r,ht(c-2.25,c+6.2,t))}const Yr=(i,e)=>Mn(i-30)<3.5&&Mn(e)<=25;function ft(i,e){return Yr(i,e)?3.06:Ht(i,e)+(.06+.1*(1-ht(.7,1.2,Mn(i-30))))*(1-ht(1.2,1.8,Mn(i-30)))*ht(22,26,Mn(e))}const wn={ink:[1,3,"물에 번진 잉크"],law:[-6.5,120,"보안관 베일"],stable:[6.5,106,"마구간 주인"],tracks:[-9,-32,"깨진 편자 자국"],cloth:[-21.7,-62,"철조망의 붉은 천"],proof:[-5,-175,"인쇄공 토비"],fork:[5,-103,"갈림길"],bridge:[30,-27,"철교"],ford:[-36,-9,"버드나무 여울"],home:[0,95,"마을 입구"],print:[6.5,146,"머시 인쇄소"],witness:[-6,143,"우물가의 메이"]},{sin:Rr,cos:Cr,hypot:Fr,abs:Fn,atan2:ou,min:xc}=Math,io=(i,e)=>ou(Rr(e-i),Cr(e-i)),ms=(i,[e,t])=>Fr(i.x-e,i.z-t),kr=(i,[e,t])=>ou(e-i.x,i.z-t),_c=()=>({version:1,x:0,z:7.4,yaw:.77,time:0,speed:0,turn:0,stamina:1,mounted:!0,horseX:0,horseZ:7.4,horseYaw:.77,call:!1,law:!1,ink:!1,stable:!1,tracks:!1,cloth:!1,witness:!1,proof:!1,wet:0,fade:0,rainAt:155,phase:"search",ending:null,danger:0,route:null,chaseTime:0,goal:"ink",travel:0});function Pd(i){return JSON.stringify({...i,speed:0,turn:0,call:!1})}function Ld(i){try{const e=JSON.parse(i);if(e?.version===1&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&["search","read","chase","choose","end"].includes(e.phase))return{..._c(),...e}}catch{}return _c()}function Dd(i){const{phase:e,ending:t,z:n,x:s}=i;return t&&i.epilogue?["머시 크리크","여정 완료　·　계곡 자유 탐험"]:t?[t==="print"?"잉크가 마르기 전에":"빚 없는 아침",t==="print"?"호외를 읽는 주민과 이야기하기":"문을 닫은 인쇄소에 들르기",t==="print"?"witness":"print"]:e==="choose"?["넬의 선택","보안관에게 인도하거나 인쇄소로 호위하기","law","print"]:e==="read"?["두 장의 서명","수첩에서 교정쇄를 대조한 뒤 토비와 출발하기","proof"]:e==="chase"?n>26?["마지막 질주","마을의 종탑을 향해 달리기","home"]:n<-110?["기마대가 쫓아온다","남쪽 갈림길까지 달리기","fork"]:n>0?["강을 건너라","강을 벗어나 마을로 돌아가기","home"]:s>18?["철교 위로","높은 속도를 유지해 추격을 따돌리기","bridge"]:s<-20?["버드나무 그늘로","서쪽 여울의 얕은 물 건너기","ford"]:["두 갈래 길","동쪽 철교로 질주하거나 서쪽 여울에 숨기","bridge","ford"]:i.cloth||n<-78?["멈추지 않는 물레방아","북쪽 폐제재소에서 인쇄공 찾기","proof"]:i.tracks||i.fade>=1||n<-39?["비가 지운 길","철조망에 걸린 붉은 천 조사하기","cloth"]:i.ink||i.law||i.stable||n<-5?["사라진 인쇄공","개울 북쪽에서 깨진 편자 자국 찾기","tracks",...!i.law&&n>0?["law"]:[]]:["붉은 물길","잉크를 조사하거나 남쪽 보안관을 만나기","ink","law"]}function cu(i){return(i.ending?["witness","print","law","stable"]:i.phase==="choose"?["law","print"]:i.phase==="chase"?[]:["ink","tracks","cloth","stable","law","proof","witness","print"]).filter(t=>!(t==="tracks"&&i.fade===1)&&ms(i,wn[t])<(t==="ink"||t==="tracks"?7:5.5)).sort((t,n)=>ms(i,wn[t])-ms(i,wn[n]))[0]}function Id(i,e){const{tracks:t,law:n,cloth:s,ending:r,ink:a}=i;if(r==="law")return{witness:["아침에 보안관이 인쇄기를 가져갔어. 이젠 물이 어디로 가는지 누가 써 줄까."],print:["봉인한 종이 밑에 토비의 마지막 한 줄이 남았다. “우리는 도둑맞은 강을 보았다.”"],law:["약속대로 빚은 없소. 이 일은 여기서 잊어주시오."],stable:["압류표는 뗐어. 녀석, 이제야 네 말이 됐군."]}[e];if(r==="print")return{witness:["어제는 내 남편이 급료를 술로 다 썼다더니, 전부 베일의 장부에 있었잖아.","오늘은 우물 말고 역 앞에 모이기로 했어. 넬, 이건 네 몫이야."],print:["잉크를 두 통이나 썼어요. 그래도 내일 또 찍을 겁니다."],law:["이 마을에서 다시 우편 일을 할 수 있을 것 같소?"],stable:["기사 잘 읽었어. 하지만 마흔여덟 달러는 여전히 네 빚이야."]}[e];if(i.phase==="choose")return e==="law"?["넬, 토비를 내게 넘기면 압류표를 떼 주겠소. 교정쇄도 두고 가시오.","인쇄공을 넘기고 빚을 갚을까?"]:["한 번만 손잡이를 당겨 줘요. 첫 장은 넬, 당신이 가져요.","호외를 인쇄하고 압류를 감수할까?"];switch(e){case"ink":return[n?"급료 자루라면 왜 이런 색이 빠질까. 인쇄소 냄새다.":"풀 한 포기 젖지 않았는데 물이 흐른다. 붉은 인쇄 잉크 냄새가 난다.","물가 건너 북쪽 흙길에 발자국이 있다."];case"tracks":return[i.stable?"왼쪽 뒷굽의 이가 빠졌다. 마구간에서 들은 그대로야.":"네 걸음마다 한 번씩 끊기는 자국. 왼쪽 뒷편자가 깨진 말이다.","주인이 고삐를 잡고 걸었나 봐. 자국이 북서쪽 철조망으로 이어진다."];case"cloth":return[t?"발자국이 여기서 끊겼다. 대신 철사에 앞치마 한 조각이 걸려 있다.":"웃옷 자락인 줄 알았는데, 잉크가 밴 앞치마다.","북쪽에서 물레방아 소리가 난다. 폐제재소에 물이 돌아왔나?"];case"stable":return["어젯밤 토비한테 밤색 말을 빌려 줬어. 왼쪽 뒷편자가 깨진 녀석이지.",t?"벌써 봤다고? 그럼 철조망 옆 샛길로 가.":"개울 건너 북쪽에서 자국을 찾아봐. 비가 오면 소리라도 들어.","넬, 네 말 압류 기한은 내일까지야. 나도 어쩔 수 없어."];case"law":return n?["돈과 인쇄공, 둘 다 돌아와야 하오."]:["철도 급료가 사라졌소. 토비라는 인쇄공이 돈을 들고 달아났지.",s?"북쪽 제재소라고? 혼자서는 그 자루를 못 옮길 텐데.":a||t?"벌써 흔적을 찾았군. 그러면 더 빠르겠어.":"개울 건너로 갔다더군. 마구간에 들러 보면 알 거요.","데려오면 당신 빚 48달러를 없애 주겠소. 내 서명도 여기 있소."];case"print":return["인쇄기만 식어 있다. 탁자 위에는 붉은 잉크로 쓴 활자 시편이 널려 있다."];case"witness":return["우물은 말랐는데 철도 급수탑은 넘쳐나. 북쪽 제재소 수문을 열었다니까.","비가 퍼부어도 그 물레방아 소리는 들릴 거야."];case"proof":return i.proof?["각자 말을 타고 가요. 갈림길에서 왼쪽은 철교, 오른쪽은 여울이에요.","준비됐어요? 회사 기마대가 오기 전에 출발해야 해요."]:[s?"제 앞치마를 보셨군요. 물길을 열다가 철사에 걸렸어요.":"우편 기수군요. 저 물레방아가 돈다는 게 무슨 뜻인지 아세요?","회사가 농가의 물을 가로챘어요. 수문을 조금 열었더니 물이 돌아왔죠. 사라진 급료도 이 장부에 있어요.",n?"당신이 받은 의뢰서를 꺼내 봐요. 그 밑의 이름과 이 장부를 대조해 봐요.":"여기 다른 기수에게 보낸 의뢰서 사본도 있어요. 장부와 같은 서명이죠.","저랑 마을로 돌아가요. 이걸 호외로 찍으면 모두 알게 될 거예요."]}}function Ud(i,e){return i.ending?!i.epilogue&&e===(i.ending==="print"?"witness":"print")?(i.epilogue=!0,"epilogue"):"done":i.phase==="choose"?(i.ending=e,i.phase="end",i.speed=0,i.wet=0,i.danger=0,Object.assign(i,{x:0,z:131,yaw:e==="law"?2.96:1.87,horseX:2.5,horseZ:130,horseYaw:-2.4,mounted:!1,call:!1}),"end"):e==="proof"&&i.proof?(lu(i),"ride"):(e!=="print"&&(i[e]=!0),e==="cloth"&&(i.rainAt=xc(i.rainAt,i.time)),e==="proof"?(i.phase="read","book"):e==="law"?"book":"done")}function lu(i){Object.assign(i,{phase:"chase",mounted:!0,call:!1,x:-4,z:-169,yaw:Math.PI,horseX:-4,horseZ:-169,horseYaw:Math.PI,stamina:1,speed:0,turn:0,danger:0,route:null,chaseTime:0})}function yc(i,e,t,n=.53){if(Fn(i)>122||e<-216||e>185)return!0;for(const s of t)if(i>s[0]-n&&i<s[2]+n&&e>s[1]-n&&e<s[3]+n)return!0;return!1}function dh(i,e,t,n,s,r){const a=Math.ceil(Fr(i-t,e-n)/.26);for(let o=1;o<=a;o++)if(yc(Et(i,t,o/a),Et(e,n,o/a),s,r))return!1;return!0}function Nd(i,e){if(i.phase==="chase")return!1;if(i.mounted)for(const t of[-1.57,1.57,3.14,0]){const n=i.x+1.46*Rr(i.yaw+t),s=i.z-1.46*Cr(i.yaw+t);if(dh(i.x,i.z,n,s,e,.33)&&Fn(ft(i.x,i.z)-ft(n,s))<.65)return i.x=n,i.z=s,i.mounted=!1,i.speed=0,!0}else if(Fr(i.horseX-i.x,i.horseZ-i.z)<3.8&&dh(i.x,i.z,i.horseX,i.horseZ,e,.32)&&Fn(ft(i.horseX,i.horseZ)-ft(i.x,i.z))<1)return i.call=!1,i.x=i.horseX,i.z=i.horseZ,i.speed=0,i.yaw=i.horseYaw,i.mounted=!0,!0;return!1}function Fd(i,e,t,n){if(!(n>0))return;const{forward:s=0,steer:r=0,run:a=!1,slow:o=!1,trot:l=!1}=e;i.time+=n,i.z<-92&&(i.rainAt=xc(i.rainAt,i.time-5)),i.wet=i.ending?0:ht(0,13,i.time-i.rainAt),i.fade=ht(3,36,i.time-i.rainAt);const c=i.mounted,f=ft(i.x,i.z),h=f<.02,u=ft(i.x+Rr(i.yaw),i.z-Cr(i.yaw))-f,d=h?.58:1,g=c?o?2.08:l?4:a&&i.stamina>.04?12.4:6.45:a?4.7:1.85,b=s===1?g*d*bt(1-u*.76,.54,1.05):s===-1?i.speed>1?0:-1.8:0;i.turn=Et(i.turn,r,1-Math.exp(-n*(c?8:15))),i.yaw+=i.turn*(c?Et(1.9,1.1,Fn(i.speed)/13):2.87)*n;const m=c?(s===-1?11:6.4)*bt(1+u*.7,.6,1.33):15;i.speed+=bt(b-i.speed,-m*n,(c?5.3:12)*n),i.stamina=bt(i.stamina+n*(c&&i.speed>8?-.041:i.speed>4?.013:.07));const p=i.x+Rr(i.yaw)*i.speed*n,v=i.z-Cr(i.yaw)*i.speed*n,_=c?.5:.32,x=(R,P)=>!yc(R,P,t,_)&&Fn(ft(R,P)-f)<.62,S=i.x,w=i.z;x(p,i.z)&&(i.x=p),x(i.x,v)&&(i.z=v);const T=Fr(i.x-S,i.z-w);if(i.travel+=T,T<Fn(i.speed*n)*.3&&(i.speed*=.63),c)i.horseX=i.x,i.horseZ=i.z,i.horseYaw=i.yaw;else if(i.call){const R=kr({x:i.horseX,z:i.horseZ},[i.x,i.z]);if(i.horseYaw+=io(i.horseYaw,R)*xc(n*6,1),Fr(i.horseX-i.x,i.horseZ-i.z)>2.25){const P=i.horseX+Rr(R)*n*5,I=i.horseZ-Cr(R)*n*5;!yc(P,I,t,.44)&&Fn(ft(P,I)-ft(i.horseX,i.horseZ))<.55?(i.horseX=P,i.horseZ=I):i.call=!1}else i.call=!1}if(i.phase!=="chase")return;i.chaseTime+=n,Fn(i.z-Ln(i.x))<4&&(Yr(i.x,i.z)?i.route="bridge":Fn(i.x+36)<13?i.route="ford":i.route="open");const E=i.x<-19&&Fn(i.z)<53,y=i.x>20&&Fn(i.z)<50,M=bt((i.z-w)/n,0,14),A=E?2.35:y?9.9:7.2;if(i.chaseTime>3&&(i.danger=bt(i.danger+(A-M)*n/66,0,1)),i.danger>=1)return"caught";if(i.z>=89)return i.phase="choose",i.danger=0,"escape"}function kd(i){const{x:e,z:t}=i;return Yr(e,t)?"wood":Ht(e,t)<.03?"water":Ht(e,t)<.6||i.wet>.48?"mud":ii(e,t)<2.4?"gravel":"grass"}const Al="180",Od=0,ph=1,zd=2,hu=1,fu=2,xi=3,oi=0,fn=1,kt=2,ji=0,Gs=1,mh=2,gh=3,bh=4,Bd=5,fs=100,Hd=101,Vd=102,Gd=103,Wd=104,Xd=200,jd=201,qd=202,Yd=203,Mc=204,Sc=205,Kd=206,$d=207,Jd=208,Zd=209,Qd=210,ep=211,tp=212,np=213,ip=214,wc=0,Ec=1,Tc=2,Ks=3,Ac=4,Rc=5,Cc=6,Pc=7,Rl=0,sp=1,rp=2,qi=0,ap=1,op=2,cp=3,uu=4,lp=5,hp=6,fp=7,vh="attached",up="detached",du=300,$s=301,Js=302,Va=303,Lc=304,so=306,Dn=1e3,Gi=1001,Ga=1002,Yt=1003,pu=1004,wr=1005,Ot=1006,Da=1007,ln=1008,ci=1009,mu=1010,gu=1011,Or=1012,Cl=1013,Ki=1014,Hn=1015,$i=1016,Pl=1017,Ll=1018,zr=1020,bu=35902,vu=35899,xu=1021,_u=1022,mn=1023,Br=1026,Hr=1027,ro=1028,Dl=1029,yu=1030,Il=1031,Ul=1033,Ia=33776,Ua=33777,Na=33778,Fa=33779,Dc=35840,Ic=35841,Uc=35842,Nc=35843,Fc=36196,kc=37492,Oc=37496,zc=37808,Bc=37809,Hc=37810,Vc=37811,Gc=37812,Wc=37813,Xc=37814,jc=37815,qc=37816,Yc=37817,Kc=37818,$c=37819,Jc=37820,Zc=37821,Qc=36492,el=36494,tl=36495,nl=36283,il=36284,sl=36285,rl=36286,Vr=2300,Gr=2301,xo=2302,xh=2400,_h=2401,yh=2402,dp=2500,pp=0,Mu=1,al=2,mp=3200,gp=3201,Nl=0,bp=1,Hi="",Ct="srgb",tn="srgb-linear",Wa="linear",xt="srgb",vs=7680,Mh=519,vp=512,xp=513,_p=514,Su=515,yp=516,Mp=517,Sp=518,wp=519,ol=35044,Xa=35048,Sh="300 es",si=2e3,ja=2001;class ar{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let wh=1234567;const Pr=Math.PI/180,Zs=180/Math.PI;function Gn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Kt[i&255]+Kt[i>>8&255]+Kt[i>>16&255]+Kt[i>>24&255]+"-"+Kt[e&255]+Kt[e>>8&255]+"-"+Kt[e>>16&15|64]+Kt[e>>24&255]+"-"+Kt[t&63|128]+Kt[t>>8&255]+"-"+Kt[t>>16&255]+Kt[t>>24&255]+Kt[n&255]+Kt[n>>8&255]+Kt[n>>16&255]+Kt[n>>24&255]).toLowerCase()}function tt(i,e,t){return Math.max(e,Math.min(t,i))}function Fl(i,e){return(i%e+e)%e}function Ep(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Tp(i,e,t){return i!==e?(t-i)/(e-i):0}function Lr(i,e,t){return(1-t)*i+t*e}function Ap(i,e,t,n){return Lr(i,e,1-Math.exp(-t*n))}function Rp(i,e=1){return e-Math.abs(Fl(i,e*2)-e)}function Cp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Pp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Lp(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Dp(i,e){return i+Math.random()*(e-i)}function Ip(i){return i*(.5-Math.random())}function Up(i){i!==void 0&&(wh=i);let e=wh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Np(i){return i*Pr}function Fp(i){return i*Zs}function kp(i){return(i&i-1)===0&&i!==0}function Op(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function zp(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Bp(i,e,t,n,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),f=a((e+n)/2),h=r((e-n)/2),u=a((e-n)/2),d=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*f,l*h,l*u,o*c);break;case"YZY":i.set(l*u,o*f,l*h,o*c);break;case"ZXZ":i.set(l*h,l*u,o*f,o*c);break;case"XZX":i.set(o*f,l*g,l*d,o*c);break;case"YXY":i.set(l*d,o*f,l*g,o*c);break;case"ZYZ":i.set(l*g,l*d,o*f,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function On(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function mt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Qs={DEG2RAD:Pr,RAD2DEG:Zs,generateUUID:Gn,clamp:tt,euclideanModulo:Fl,mapLinear:Ep,inverseLerp:Tp,lerp:Lr,damp:Ap,pingpong:Rp,smoothstep:Cp,smootherstep:Pp,randInt:Lp,randFloat:Dp,randFloatSpread:Ip,seededRandom:Up,degToRad:Np,radToDeg:Fp,isPowerOfTwo:kp,ceilPowerOfTwo:Op,floorPowerOfTwo:zp,setQuaternionFromProperEuler:Bp,normalize:mt,denormalize:On};class Te{constructor(e=0,t=0){Te.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class qt{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],f=n[s+2],h=n[s+3];const u=r[a+0],d=r[a+1],g=r[a+2],b=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=f,e[t+3]=h;return}if(o===1){e[t+0]=u,e[t+1]=d,e[t+2]=g,e[t+3]=b;return}if(h!==b||l!==u||c!==d||f!==g){let m=1-o;const p=l*u+c*d+f*g+h*b,v=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){const S=Math.sqrt(_),w=Math.atan2(S,p*v);m=Math.sin(m*w)/S,o=Math.sin(o*w)/S}const x=o*v;if(l=l*m+u*x,c=c*m+d*x,f=f*m+g*x,h=h*m+b*x,m===1-o){const S=1/Math.sqrt(l*l+c*c+f*f+h*h);l*=S,c*=S,f*=S,h*=S}}e[t]=l,e[t+1]=c,e[t+2]=f,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],f=n[s+3],h=r[a],u=r[a+1],d=r[a+2],g=r[a+3];return e[t]=o*g+f*h+l*d-c*u,e[t+1]=l*g+f*u+c*h-o*d,e[t+2]=c*g+f*d+o*u-l*h,e[t+3]=f*g-o*h-l*u-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),f=o(s/2),h=o(r/2),u=l(n/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*f*h+c*d*g,this._y=c*d*h-u*f*g,this._z=c*f*g+u*d*h,this._w=c*f*h-u*d*g;break;case"YXZ":this._x=u*f*h+c*d*g,this._y=c*d*h-u*f*g,this._z=c*f*g-u*d*h,this._w=c*f*h+u*d*g;break;case"ZXY":this._x=u*f*h-c*d*g,this._y=c*d*h+u*f*g,this._z=c*f*g+u*d*h,this._w=c*f*h-u*d*g;break;case"ZYX":this._x=u*f*h-c*d*g,this._y=c*d*h+u*f*g,this._z=c*f*g-u*d*h,this._w=c*f*h+u*d*g;break;case"YZX":this._x=u*f*h+c*d*g,this._y=c*d*h+u*f*g,this._z=c*f*g-u*d*h,this._w=c*f*h-u*d*g;break;case"XZY":this._x=u*f*h-c*d*g,this._y=c*d*h-u*f*g,this._z=c*f*g+u*d*h,this._w=c*f*h+u*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],f=t[6],h=t[10],u=n+o+h;if(u>0){const d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(f-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>h){const d=2*Math.sqrt(1+n-o-h);this._w=(f-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>h){const d=2*Math.sqrt(1+o-n-h);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+f)/d}else{const d=2*Math.sqrt(1+h-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,f=t._w;return this._x=n*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-n*c,this._z=r*f+a*c+n*l-s*o,this._w=a*f-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),f=Math.atan2(c,o),h=Math.sin((1-t)*f)/c,u=Math.sin(t*f)/c;return this._w=a*h+this._w*u,this._x=n*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(e=0,t=0,n=0){N.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Eh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Eh.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),f=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*f,this.y=n+l*f+o*c-r*h,this.z=s+l*h+r*f-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _o.copy(this).projectOnVector(e),this.sub(_o)}reflect(e){return this.sub(_o.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const _o=new N,Eh=new qt;class Qe{constructor(e,t,n,s,r,a,o,l,c){Qe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=l,f[6]=n,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],f=n[4],h=n[7],u=n[2],d=n[5],g=n[8],b=s[0],m=s[3],p=s[6],v=s[1],_=s[4],x=s[7],S=s[2],w=s[5],T=s[8];return r[0]=a*b+o*v+l*S,r[3]=a*m+o*_+l*w,r[6]=a*p+o*x+l*T,r[1]=c*b+f*v+h*S,r[4]=c*m+f*_+h*w,r[7]=c*p+f*x+h*T,r[2]=u*b+d*v+g*S,r[5]=u*m+d*_+g*w,r[8]=u*p+d*x+g*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8];return t*a*f-t*o*c-n*r*f+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],h=f*a-o*c,u=o*l-f*r,d=c*r-a*l,g=t*h+n*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const b=1/g;return e[0]=h*b,e[1]=(s*c-f*n)*b,e[2]=(o*n-s*a)*b,e[3]=u*b,e[4]=(f*t-s*l)*b,e[5]=(s*r-o*t)*b,e[6]=d*b,e[7]=(n*l-c*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(yo.makeScale(e,t)),this}rotate(e){return this.premultiply(yo.makeRotation(-e)),this}translate(e,t){return this.premultiply(yo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const yo=new Qe;function wu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hp(){const i=Wr("canvas");return i.style.display="block",i}const Th={};function Xr(i){i in Th||(Th[i]=!0,console.warn(i))}function Vp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Ah=new Qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Rh=new Qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gp(){const i={enabled:!0,workingColorSpace:tn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===xt&&(s.r=Ei(s.r),s.g=Ei(s.g),s.b=Ei(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===xt&&(s.r=Ws(s.r),s.g=Ws(s.g),s.b=Ws(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Hi?Wa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Xr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Xr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[tn]:{primaries:e,whitePoint:n,transfer:Wa,toXYZ:Ah,fromXYZ:Rh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ct},outputColorSpaceConfig:{drawingBufferColorSpace:Ct}},[Ct]:{primaries:e,whitePoint:n,transfer:xt,toXYZ:Ah,fromXYZ:Rh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ct}}}),i}const at=Gp();function Ei(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ws(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let xs;class Wp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{xs===void 0&&(xs=Wr("canvas")),xs.width=e.width,xs.height=e.height;const s=xs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=xs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Wr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ei(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ei(t[n]/255)*255):t[n]=Ei(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Xp=0;class kl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=Gn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Mo(s[a].image)):r.push(Mo(s[a]))}else r=Mo(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Mo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Wp.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let jp=0;const So=new N;class Gt extends ar{constructor(e=Gt.DEFAULT_IMAGE,t=Gt.DEFAULT_MAPPING,n=Gi,s=Gi,r=Ot,a=ln,o=mn,l=ci,c=Gt.DEFAULT_ANISOTROPY,f=Hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=Gn(),this.name="",this.source=new kl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(So).x}get height(){return this.source.getSize(So).y}get depth(){return this.source.getSize(So).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==du)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Dn:e.x=e.x-Math.floor(e.x);break;case Gi:e.x=e.x<0?0:1;break;case Ga:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Dn:e.y=e.y-Math.floor(e.y);break;case Gi:e.y=e.y<0?0:1;break;case Ga:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Gt.DEFAULT_IMAGE=null;Gt.DEFAULT_MAPPING=du;Gt.DEFAULT_ANISOTROPY=1;class ot{constructor(e=0,t=0,n=0,s=1){ot.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],f=l[4],h=l[8],u=l[1],d=l[5],g=l[9],b=l[2],m=l[6],p=l[10];if(Math.abs(f-u)<.01&&Math.abs(h-b)<.01&&Math.abs(g-m)<.01){if(Math.abs(f+u)<.1&&Math.abs(h+b)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const _=(c+1)/2,x=(d+1)/2,S=(p+1)/2,w=(f+u)/4,T=(h+b)/4,E=(g+m)/4;return _>x&&_>S?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=w/n,r=T/n):x>S?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=w/s,r=E/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=T/r,s=E/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(h-b)*(h-b)+(u-f)*(u-f));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(h-b)/v,this.z=(u-f)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class qp extends ar{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ot,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ot(0,0,e,t),this.scissorTest=!1,this.viewport=new ot(0,0,e,t);const s={width:e,height:t,depth:n.depth},r=new Gt(s);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Ot,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new kl(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ri extends qp{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Eu extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Yp extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ci{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(In.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(In.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=In.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,In):In.fromBufferAttribute(r,a),In.applyMatrix4(e.matrixWorld),this.expandByPoint(In);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qr.copy(n.boundingBox)),Qr.applyMatrix4(e.matrixWorld),this.union(Qr)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,In),In.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ur),ea.subVectors(this.max,ur),_s.subVectors(e.a,ur),ys.subVectors(e.b,ur),Ms.subVectors(e.c,ur),Di.subVectors(ys,_s),Ii.subVectors(Ms,ys),es.subVectors(_s,Ms);let t=[0,-Di.z,Di.y,0,-Ii.z,Ii.y,0,-es.z,es.y,Di.z,0,-Di.x,Ii.z,0,-Ii.x,es.z,0,-es.x,-Di.y,Di.x,0,-Ii.y,Ii.x,0,-es.y,es.x,0];return!wo(t,_s,ys,Ms,ea)||(t=[1,0,0,0,1,0,0,0,1],!wo(t,_s,ys,Ms,ea))?!1:(ta.crossVectors(Di,Ii),t=[ta.x,ta.y,ta.z],wo(t,_s,ys,Ms,ea))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,In).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(In).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const fi=[new N,new N,new N,new N,new N,new N,new N,new N],In=new N,Qr=new Ci,_s=new N,ys=new N,Ms=new N,Di=new N,Ii=new N,es=new N,ur=new N,ea=new N,ta=new N,ts=new N;function wo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ts.fromArray(i,r);const o=s.x*Math.abs(ts.x)+s.y*Math.abs(ts.y)+s.z*Math.abs(ts.z),l=e.dot(ts),c=t.dot(ts),f=n.dot(ts);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}const Kp=new Ci,dr=new N,Eo=new N;class En{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Kp.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;dr.subVectors(e,this.center);const t=dr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(dr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Eo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(dr.copy(e.center).add(Eo)),this.expandByPoint(dr.copy(e.center).sub(Eo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const ui=new N,To=new N,na=new N,Ui=new N,Ao=new N,ia=new N,Ro=new N;class ao{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ui)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ui.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ui.copy(this.origin).addScaledVector(this.direction,t),ui.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){To.copy(e).add(t).multiplyScalar(.5),na.copy(t).sub(e).normalize(),Ui.copy(this.origin).sub(To);const r=e.distanceTo(t)*.5,a=-this.direction.dot(na),o=Ui.dot(this.direction),l=-Ui.dot(na),c=Ui.lengthSq(),f=Math.abs(1-a*a);let h,u,d,g;if(f>0)if(h=a*l-o,u=a*o-l,g=r*f,h>=0)if(u>=-g)if(u<=g){const b=1/f;h*=b,u*=b,d=h*(h+a*u+2*o)+u*(a*h+u+2*l)+c}else u=r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-a*r+o)),u=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(h=Math.max(0,-(a*r+o)),u=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c);else u=a>0?-r:r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(To).addScaledVector(na,u),d}intersectSphere(e,t){ui.subVectors(e.center,this.origin);const n=ui.dot(this.direction),s=ui.dot(ui)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),f>=0?(r=(e.min.y-u.y)*f,a=(e.max.y-u.y)*f):(r=(e.max.y-u.y)*f,a=(e.min.y-u.y)*f),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ui)!==null}intersectTriangle(e,t,n,s,r){Ao.subVectors(t,e),ia.subVectors(n,e),Ro.crossVectors(Ao,ia);let a=this.direction.dot(Ro),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ui.subVectors(this.origin,e);const l=o*this.direction.dot(ia.crossVectors(Ui,ia));if(l<0)return null;const c=o*this.direction.dot(Ao.cross(Ui));if(c<0||l+c>a)return null;const f=-o*Ui.dot(Ro);return f<0?null:this.at(f/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ge{constructor(e,t,n,s,r,a,o,l,c,f,h,u,d,g,b,m){Ge.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,f,h,u,d,g,b,m)}set(e,t,n,s,r,a,o,l,c,f,h,u,d,g,b,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=f,p[10]=h,p[14]=u,p[3]=d,p[7]=g,p[11]=b,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ge().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Ss.setFromMatrixColumn(e,0).length(),r=1/Ss.setFromMatrixColumn(e,1).length(),a=1/Ss.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const u=a*f,d=a*h,g=o*f,b=o*h;t[0]=l*f,t[4]=-l*h,t[8]=c,t[1]=d+g*c,t[5]=u-b*c,t[9]=-o*l,t[2]=b-u*c,t[6]=g+d*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*f,d=l*h,g=c*f,b=c*h;t[0]=u+b*o,t[4]=g*o-d,t[8]=a*c,t[1]=a*h,t[5]=a*f,t[9]=-o,t[2]=d*o-g,t[6]=b+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*f,d=l*h,g=c*f,b=c*h;t[0]=u-b*o,t[4]=-a*h,t[8]=g+d*o,t[1]=d+g*o,t[5]=a*f,t[9]=b-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*f,d=a*h,g=o*f,b=o*h;t[0]=l*f,t[4]=g*c-d,t[8]=u*c+b,t[1]=l*h,t[5]=b*c+u,t[9]=d*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,d=a*c,g=o*l,b=o*c;t[0]=l*f,t[4]=b-u*h,t[8]=g*h+d,t[1]=h,t[5]=a*f,t[9]=-o*f,t[2]=-c*f,t[6]=d*h+g,t[10]=u-b*h}else if(e.order==="XZY"){const u=a*l,d=a*c,g=o*l,b=o*c;t[0]=l*f,t[4]=-h,t[8]=c*f,t[1]=u*h+b,t[5]=a*f,t[9]=d*h-g,t[2]=g*h-d,t[6]=o*f,t[10]=b*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($p,e,Jp)}lookAt(e,t,n){const s=this.elements;return xn.subVectors(e,t),xn.lengthSq()===0&&(xn.z=1),xn.normalize(),Ni.crossVectors(n,xn),Ni.lengthSq()===0&&(Math.abs(n.z)===1?xn.x+=1e-4:xn.z+=1e-4,xn.normalize(),Ni.crossVectors(n,xn)),Ni.normalize(),sa.crossVectors(xn,Ni),s[0]=Ni.x,s[4]=sa.x,s[8]=xn.x,s[1]=Ni.y,s[5]=sa.y,s[9]=xn.y,s[2]=Ni.z,s[6]=sa.z,s[10]=xn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],f=n[1],h=n[5],u=n[9],d=n[13],g=n[2],b=n[6],m=n[10],p=n[14],v=n[3],_=n[7],x=n[11],S=n[15],w=s[0],T=s[4],E=s[8],y=s[12],M=s[1],A=s[5],R=s[9],P=s[13],I=s[2],F=s[6],D=s[10],O=s[14],k=s[3],$=s[7],K=s[11],J=s[15];return r[0]=a*w+o*M+l*I+c*k,r[4]=a*T+o*A+l*F+c*$,r[8]=a*E+o*R+l*D+c*K,r[12]=a*y+o*P+l*O+c*J,r[1]=f*w+h*M+u*I+d*k,r[5]=f*T+h*A+u*F+d*$,r[9]=f*E+h*R+u*D+d*K,r[13]=f*y+h*P+u*O+d*J,r[2]=g*w+b*M+m*I+p*k,r[6]=g*T+b*A+m*F+p*$,r[10]=g*E+b*R+m*D+p*K,r[14]=g*y+b*P+m*O+p*J,r[3]=v*w+_*M+x*I+S*k,r[7]=v*T+_*A+x*F+S*$,r[11]=v*E+_*R+x*D+S*K,r[15]=v*y+_*P+x*O+S*J,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],f=e[2],h=e[6],u=e[10],d=e[14],g=e[3],b=e[7],m=e[11],p=e[15];return g*(+r*l*h-s*c*h-r*o*u+n*c*u+s*o*d-n*l*d)+b*(+t*l*d-t*c*u+r*a*u-s*a*d+s*c*f-r*l*f)+m*(+t*c*h-t*o*d-r*a*h+n*a*d+r*o*f-n*c*f)+p*(-s*o*f-t*l*h+t*o*u+s*a*h-n*a*u+n*l*f)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],h=e[9],u=e[10],d=e[11],g=e[12],b=e[13],m=e[14],p=e[15],v=h*m*c-b*u*c+b*l*d-o*m*d-h*l*p+o*u*p,_=g*u*c-f*m*c-g*l*d+a*m*d+f*l*p-a*u*p,x=f*b*c-g*h*c+g*o*d-a*b*d-f*o*p+a*h*p,S=g*h*l-f*b*l-g*o*u+a*b*u+f*o*m-a*h*m,w=t*v+n*_+s*x+r*S;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/w;return e[0]=v*T,e[1]=(b*u*r-h*m*r-b*s*d+n*m*d+h*s*p-n*u*p)*T,e[2]=(o*m*r-b*l*r+b*s*c-n*m*c-o*s*p+n*l*p)*T,e[3]=(h*l*r-o*u*r-h*s*c+n*u*c+o*s*d-n*l*d)*T,e[4]=_*T,e[5]=(f*m*r-g*u*r+g*s*d-t*m*d-f*s*p+t*u*p)*T,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*p-t*l*p)*T,e[7]=(a*u*r-f*l*r+f*s*c-t*u*c-a*s*d+t*l*d)*T,e[8]=x*T,e[9]=(g*h*r-f*b*r-g*n*d+t*b*d+f*n*p-t*h*p)*T,e[10]=(a*b*r-g*o*r+g*n*c-t*b*c-a*n*p+t*o*p)*T,e[11]=(f*o*r-a*h*r-f*n*c+t*h*c+a*n*d-t*o*d)*T,e[12]=S*T,e[13]=(f*b*s-g*h*s+g*n*u-t*b*u-f*n*m+t*h*m)*T,e[14]=(g*o*s-a*b*s-g*n*l+t*b*l+a*n*m-t*o*m)*T,e[15]=(a*h*s-f*o*s+f*n*l-t*h*l-a*n*u+t*o*u)*T,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,f=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+n,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,f=a+a,h=o+o,u=r*c,d=r*f,g=r*h,b=a*f,m=a*h,p=o*h,v=l*c,_=l*f,x=l*h,S=n.x,w=n.y,T=n.z;return s[0]=(1-(b+p))*S,s[1]=(d+x)*S,s[2]=(g-_)*S,s[3]=0,s[4]=(d-x)*w,s[5]=(1-(u+p))*w,s[6]=(m+v)*w,s[7]=0,s[8]=(g+_)*T,s[9]=(m-v)*T,s[10]=(1-(u+b))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=Ss.set(s[0],s[1],s[2]).length();const a=Ss.set(s[4],s[5],s[6]).length(),o=Ss.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Un.copy(this);const c=1/r,f=1/a,h=1/o;return Un.elements[0]*=c,Un.elements[1]*=c,Un.elements[2]*=c,Un.elements[4]*=f,Un.elements[5]*=f,Un.elements[6]*=f,Un.elements[8]*=h,Un.elements[9]*=h,Un.elements[10]*=h,t.setFromRotationMatrix(Un),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=si,l=!1){const c=this.elements,f=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s);let g,b;if(l)g=r/(a-r),b=a*r/(a-r);else if(o===si)g=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===ja)g=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=si,l=!1){const c=this.elements,f=2/(t-e),h=2/(n-s),u=-(t+e)/(t-e),d=-(n+s)/(n-s);let g,b;if(l)g=1/(a-r),b=a/(a-r);else if(o===si)g=-2/(a-r),b=-(a+r)/(a-r);else if(o===ja)g=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Ss=new N,Un=new Ge,$p=new N(0,0,0),Jp=new N(1,1,1),Ni=new N,sa=new N,xn=new N,Ch=new Ge,Ph=new qt;class jn{constructor(e=0,t=0,n=0,s=jn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],h=s[2],u=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-tt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ch.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ch,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ph.setFromEuler(this),this.setFromQuaternion(Ph,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}jn.DEFAULT_ORDER="XYZ";class Tu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Zp=0;const Lh=new N,ws=new qt,di=new Ge,ra=new N,pr=new N,Qp=new N,em=new qt,Dh=new N(1,0,0),Ih=new N(0,1,0),Uh=new N(0,0,1),Nh={type:"added"},tm={type:"removed"},Es={type:"childadded",child:null},Co={type:"childremoved",child:null};class Mt extends ar{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zp++}),this.uuid=Gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Mt.DEFAULT_UP.clone();const e=new N,t=new jn,n=new qt,s=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ge},normalMatrix:{value:new Qe}}),this.matrix=new Ge,this.matrixWorld=new Ge,this.matrixAutoUpdate=Mt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Tu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ws.setFromAxisAngle(e,t),this.quaternion.multiply(ws),this}rotateOnWorldAxis(e,t){return ws.setFromAxisAngle(e,t),this.quaternion.premultiply(ws),this}rotateX(e){return this.rotateOnAxis(Dh,e)}rotateY(e){return this.rotateOnAxis(Ih,e)}rotateZ(e){return this.rotateOnAxis(Uh,e)}translateOnAxis(e,t){return Lh.copy(e).applyQuaternion(this.quaternion),this.position.add(Lh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Dh,e)}translateY(e){return this.translateOnAxis(Ih,e)}translateZ(e){return this.translateOnAxis(Uh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ra.copy(e):ra.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt(pr,ra,this.up):di.lookAt(ra,pr,this.up),this.quaternion.setFromRotationMatrix(di),s&&(di.extractRotation(s.matrixWorld),ws.setFromRotationMatrix(di),this.quaternion.premultiply(ws.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nh),Es.child=e,this.dispatchEvent(Es),Es.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(tm),Co.child=e,this.dispatchEvent(Co),Co.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nh),Es.child=e,this.dispatchEvent(Es),Es.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,e,Qp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,em,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),f=a(e.images),h=a(e.shapes),u=a(e.skeletons),d=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const f=o[c];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Mt.DEFAULT_UP=new N(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Nn=new N,pi=new N,Po=new N,mi=new N,Ts=new N,As=new N,Fh=new N,Lo=new N,Do=new N,Io=new N,Uo=new ot,No=new ot,Fo=new ot;class zn{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Nn.subVectors(e,t),s.cross(Nn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Nn.subVectors(s,t),pi.subVectors(n,t),Po.subVectors(e,t);const a=Nn.dot(Nn),o=Nn.dot(pi),l=Nn.dot(Po),c=pi.dot(pi),f=pi.dot(Po),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;const u=1/h,d=(c*l-o*f)*u,g=(a*f-o*l)*u;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,mi)===null?!1:mi.x>=0&&mi.y>=0&&mi.x+mi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,mi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,mi.x),l.addScaledVector(a,mi.y),l.addScaledVector(o,mi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Uo.setScalar(0),No.setScalar(0),Fo.setScalar(0),Uo.fromBufferAttribute(e,t),No.fromBufferAttribute(e,n),Fo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Uo,r.x),a.addScaledVector(No,r.y),a.addScaledVector(Fo,r.z),a}static isFrontFacing(e,t,n,s){return Nn.subVectors(n,t),pi.subVectors(e,t),Nn.cross(pi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Nn.subVectors(this.c,this.b),pi.subVectors(this.a,this.b),Nn.cross(pi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return zn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return zn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return zn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return zn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return zn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Ts.subVectors(s,n),As.subVectors(r,n),Lo.subVectors(e,n);const l=Ts.dot(Lo),c=As.dot(Lo);if(l<=0&&c<=0)return t.copy(n);Do.subVectors(e,s);const f=Ts.dot(Do),h=As.dot(Do);if(f>=0&&h<=f)return t.copy(s);const u=l*h-f*c;if(u<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(n).addScaledVector(Ts,a);Io.subVectors(e,r);const d=Ts.dot(Io),g=As.dot(Io);if(g>=0&&d<=g)return t.copy(r);const b=d*c-l*g;if(b<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(As,o);const m=f*g-d*h;if(m<=0&&h-f>=0&&d-g>=0)return Fh.subVectors(r,s),o=(h-f)/(h-f+(d-g)),t.copy(s).addScaledVector(Fh,o);const p=1/(m+b+u);return a=b*p,o=u*p,t.copy(n).addScaledVector(Ts,a).addScaledVector(As,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Au={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fi={h:0,s:0,l:0},aa={h:0,s:0,l:0};function ko(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ae{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ct){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=at.workingColorSpace){if(e=Fl(e,1),t=tt(t,0,1),n=tt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ko(a,r,e+1/3),this.g=ko(a,r,e),this.b=ko(a,r,e-1/3)}return at.colorSpaceToWorking(this,s),this}setStyle(e,t=Ct){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ct){const n=Au[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ei(e.r),this.g=Ei(e.g),this.b=Ei(e.b),this}copyLinearToSRGB(e){return this.r=Ws(e.r),this.g=Ws(e.g),this.b=Ws(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ct){return at.workingToColorSpace($t.copy(this),e),Math.round(tt($t.r*255,0,255))*65536+Math.round(tt($t.g*255,0,255))*256+Math.round(tt($t.b*255,0,255))}getHexString(e=Ct){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.workingToColorSpace($t.copy(this),t);const n=$t.r,s=$t.g,r=$t.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const f=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=f<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=f,e}getRGB(e,t=at.workingColorSpace){return at.workingToColorSpace($t.copy(this),t),e.r=$t.r,e.g=$t.g,e.b=$t.b,e}getStyle(e=Ct){at.workingToColorSpace($t.copy(this),e);const t=$t.r,n=$t.g,s=$t.b;return e!==Ct?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Fi),this.setHSL(Fi.h+e,Fi.s+t,Fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Fi),e.getHSL(aa);const n=Lr(Fi.h,aa.h,t),s=Lr(Fi.s,aa.s,t),r=Lr(Fi.l,aa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $t=new Ae;Ae.NAMES=Au;let nm=0;class Wn extends ar{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=Gn(),this.name="",this.type="Material",this.blending=Gs,this.side=oi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mc,this.blendDst=Sc,this.blendEquation=fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vs,this.stencilZFail=vs,this.stencilZPass=vs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Gs&&(n.blending=this.blending),this.side!==oi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Mc&&(n.blendSrc=this.blendSrc),this.blendDst!==Sc&&(n.blendDst=this.blendDst),this.blendEquation!==fs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ks&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==vs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==vs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==vs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Si extends Wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.combine=Rl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const yi=im();function im(){const i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,f=0;for(;(c&8388608)===0;)c<<=1,f-=8388608;c&=-8388609,f+=947912704,r[l]=c|f}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function sm(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=tt(i,-65504,65504),yi.floatView[0]=i;const e=yi.uint32View[0],t=e>>23&511;return yi.baseTable[t]+((e&8388607)>>yi.shiftTable[t])}function rm(i){const e=i>>10;return yi.uint32View[0]=yi.mantissaTable[yi.offsetTable[e]+(i&1023)]+yi.exponentTable[e],yi.floatView[0]}class kh{static toHalfFloat(e){return sm(e)}static fromHalfFloat(e){return rm(e)}}const zt=new N,oa=new Te;let am=0;class At{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:am++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ol,this.updateRanges=[],this.gpuType=Hn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.applyMatrix3(e),this.setXY(t,oa.x,oa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=On(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=mt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=On(t,this.array)),t}setX(e,t){return this.normalized&&(t=mt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=On(t,this.array)),t}setY(e,t){return this.normalized&&(t=mt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=On(t,this.array)),t}setZ(e,t){return this.normalized&&(t=mt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=On(t,this.array)),t}setW(e,t){return this.normalized&&(t=mt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array),s=mt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array),s=mt(s,this.array),r=mt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ol&&(e.usage=this.usage),e}}class Ol extends At{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Ru extends At{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Je extends At{constructor(e,t,n){super(new Float32Array(e),t,n)}}let om=0;const Rn=new Ge,Oo=new Mt,Rs=new N,_n=new Ci,mr=new Ci,jt=new N;class ct extends ar{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=Gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(wu(e)?Ru:Ol)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Rn.makeRotationFromQuaternion(e),this.applyMatrix4(Rn),this}rotateX(e){return Rn.makeRotationX(e),this.applyMatrix4(Rn),this}rotateY(e){return Rn.makeRotationY(e),this.applyMatrix4(Rn),this}rotateZ(e){return Rn.makeRotationZ(e),this.applyMatrix4(Rn),this}translate(e,t,n){return Rn.makeTranslation(e,t,n),this.applyMatrix4(Rn),this}scale(e,t,n){return Rn.makeScale(e,t,n),this.applyMatrix4(Rn),this}lookAt(e){return Oo.lookAt(e),Oo.updateMatrix(),this.applyMatrix4(Oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Je(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ci);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];_n.setFromBufferAttribute(r),this.morphTargetsRelative?(jt.addVectors(this.boundingBox.min,_n.min),this.boundingBox.expandByPoint(jt),jt.addVectors(this.boundingBox.max,_n.max),this.boundingBox.expandByPoint(jt)):(this.boundingBox.expandByPoint(_n.min),this.boundingBox.expandByPoint(_n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new En);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){const n=this.boundingSphere.center;if(_n.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];mr.setFromBufferAttribute(o),this.morphTargetsRelative?(jt.addVectors(_n.min,mr.min),_n.expandByPoint(jt),jt.addVectors(_n.max,mr.max),_n.expandByPoint(jt)):(_n.expandByPoint(mr.min),_n.expandByPoint(mr.max))}_n.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(jt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)jt.fromBufferAttribute(o,c),l&&(Rs.fromBufferAttribute(e,c),jt.add(Rs)),s=Math.max(s,n.distanceToSquared(jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new At(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let E=0;E<n.count;E++)o[E]=new N,l[E]=new N;const c=new N,f=new N,h=new N,u=new Te,d=new Te,g=new Te,b=new N,m=new N;function p(E,y,M){c.fromBufferAttribute(n,E),f.fromBufferAttribute(n,y),h.fromBufferAttribute(n,M),u.fromBufferAttribute(r,E),d.fromBufferAttribute(r,y),g.fromBufferAttribute(r,M),f.sub(c),h.sub(c),d.sub(u),g.sub(u);const A=1/(d.x*g.y-g.x*d.y);isFinite(A)&&(b.copy(f).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(A),m.copy(h).multiplyScalar(d.x).addScaledVector(f,-g.x).multiplyScalar(A),o[E].add(b),o[y].add(b),o[M].add(b),l[E].add(m),l[y].add(m),l[M].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let E=0,y=v.length;E<y;++E){const M=v[E],A=M.start,R=M.count;for(let P=A,I=A+R;P<I;P+=3)p(e.getX(P+0),e.getX(P+1),e.getX(P+2))}const _=new N,x=new N,S=new N,w=new N;function T(E){S.fromBufferAttribute(s,E),w.copy(S);const y=o[E];_.copy(y),_.sub(S.multiplyScalar(S.dot(y))).normalize(),x.crossVectors(w,y);const A=x.dot(l[E])<0?-1:1;a.setXYZW(E,_.x,_.y,_.z,A)}for(let E=0,y=v.length;E<y;++E){const M=v[E],A=M.start,R=M.count;for(let P=A,I=A+R;P<I;P+=3)T(e.getX(P+0)),T(e.getX(P+1)),T(e.getX(P+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);const s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,f=new N,h=new N;if(e)for(let u=0,d=e.count;u<d;u+=3){const g=e.getX(u+0),b=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,m),f.subVectors(a,r),h.subVectors(s,r),f.cross(h),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,m),o.add(f),l.add(f),c.add(f),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=t.count;u<d;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),f.subVectors(a,r),h.subVectors(s,r),f.cross(h),n.setXYZ(u+0,f.x,f.y,f.z),n.setXYZ(u+1,f.x,f.y,f.z),n.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)jt.fromBufferAttribute(e,t),jt.normalize(),e.setXYZ(t,jt.x,jt.y,jt.z)}toNonIndexed(){function e(o,l){const c=o.array,f=o.itemSize,h=o.normalized,u=new c.constructor(l.length*f);let d=0,g=0;for(let b=0,m=l.length;b<m;b++){o.isInterleavedBufferAttribute?d=l[b]*o.data.stride+o.offset:d=l[b]*f;for(let p=0;p<f;p++)u[g++]=c[d++]}return new At(u,f,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ct,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let f=0,h=c.length;f<h;f++){const u=c[f],d=e(u,n);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],f=[];for(let h=0,u=c.length;h<u;h++){const d=c[h];f.push(d.toJSON(e.data))}f.length>0&&(s[l]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const f=s[c];this.setAttribute(c,f.clone(t))}const r=e.morphAttributes;for(const c in r){const f=[],h=r[c];for(let u=0,d=h.length;u<d;u++)f.push(h[u].clone(t));this.morphAttributes[c]=f}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,f=a.length;c<f;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Oh=new Ge,ns=new ao,ca=new En,zh=new N,la=new N,ha=new N,fa=new N,zo=new N,ua=new N,Bh=new N,da=new N;class ut extends Mt{constructor(e=new ct,t=new Si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){ua.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const f=o[l],h=r[l];f!==0&&(zo.fromBufferAttribute(h,e),a?ua.addScaledVector(zo,f):ua.addScaledVector(zo.sub(t),f))}t.add(ua)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ca.copy(n.boundingSphere),ca.applyMatrix4(r),ns.copy(e.ray).recast(e.near),!(ca.containsPoint(ns.origin)===!1&&(ns.intersectSphere(ca,zh)===null||ns.origin.distanceToSquared(zh)>(e.far-e.near)**2))&&(Oh.copy(r).invert(),ns.copy(e.ray).applyMatrix4(Oh),!(n.boundingBox!==null&&ns.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ns)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,h=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,b=u.length;g<b;g++){const m=u[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let x=v,S=_;x<S;x+=3){const w=o.getX(x),T=o.getX(x+1),E=o.getX(x+2);s=pa(this,p,e,n,c,f,h,w,T,E),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),b=Math.min(o.count,d.start+d.count);for(let m=g,p=b;m<p;m+=3){const v=o.getX(m),_=o.getX(m+1),x=o.getX(m+2);s=pa(this,a,e,n,c,f,h,v,_,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,b=u.length;g<b;g++){const m=u[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let x=v,S=_;x<S;x+=3){const w=x,T=x+1,E=x+2;s=pa(this,p,e,n,c,f,h,w,T,E),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),b=Math.min(l.count,d.start+d.count);for(let m=g,p=b;m<p;m+=3){const v=m,_=m+1,x=m+2;s=pa(this,a,e,n,c,f,h,v,_,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function cm(i,e,t,n,s,r,a,o){let l;if(e.side===fn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===oi,o),l===null)return null;da.copy(o),da.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(da);return c<t.near||c>t.far?null:{distance:c,point:da.clone(),object:i}}function pa(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,la),i.getVertexPosition(l,ha),i.getVertexPosition(c,fa);const f=cm(i,e,t,n,la,ha,fa,Bh);if(f){const h=new N;zn.getBarycoord(Bh,la,ha,fa,h),s&&(f.uv=zn.getInterpolatedAttribute(s,o,l,c,h,new Te)),r&&(f.uv1=zn.getInterpolatedAttribute(r,o,l,c,h,new Te)),a&&(f.normal=zn.getInterpolatedAttribute(a,o,l,c,h,new N),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new N,materialIndex:0};zn.getNormal(la,ha,fa,u.normal),f.face=u,f.barycoord=h}return f}class qn extends ct{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],f=[],h=[];let u=0,d=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Je(c,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(h,2));function g(b,m,p,v,_,x,S,w,T,E,y){const M=x/T,A=S/E,R=x/2,P=S/2,I=w/2,F=T+1,D=E+1;let O=0,k=0;const $=new N;for(let K=0;K<D;K++){const J=K*A-P;for(let fe=0;fe<F;fe++){const ae=fe*M-R;$[b]=ae*v,$[m]=J*_,$[p]=I,c.push($.x,$.y,$.z),$[b]=0,$[m]=0,$[p]=w>0?1:-1,f.push($.x,$.y,$.z),h.push(fe/T),h.push(1-K/E),O+=1}}for(let K=0;K<E;K++)for(let J=0;J<T;J++){const fe=u+J+F*K,ae=u+J+F*(K+1),se=u+(J+1)+F*(K+1),Se=u+(J+1)+F*K;l.push(fe,ae,Se),l.push(ae,se,Se),k+=6}o.addGroup(d,k,y),d+=k,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function er(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function on(i){const e={};for(let t=0;t<i.length;t++){const n=er(i[t]);for(const s in n)e[s]=n[s]}return e}function lm(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Cu(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}const zl={clone:er,merge:on};var hm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,fm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class nn extends Wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hm,this.fragmentShader=fm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=er(e.uniforms),this.uniformsGroups=lm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Pu extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ge,this.projectionMatrix=new Ge,this.projectionMatrixInverse=new Ge,this.coordinateSystem=si,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ki=new N,Hh=new Te,Vh=new Te;class Zt extends Pu{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Zs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Pr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Zs*2*Math.atan(Math.tan(Pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ki.x,ki.y).multiplyScalar(-e/ki.z),ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ki.x,ki.y).multiplyScalar(-e/ki.z)}getViewSize(e,t){return this.getViewBounds(e,Hh,Vh),t.subVectors(Vh,Hh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Pr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Cs=-90,Ps=1;class um extends Mt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Zt(Cs,Ps,e,t);s.layers=this.layers,this.add(s);const r=new Zt(Cs,Ps,e,t);r.layers=this.layers,this.add(r);const a=new Zt(Cs,Ps,e,t);a.layers=this.layers,this.add(a);const o=new Zt(Cs,Ps,e,t);o.layers=this.layers,this.add(o);const l=new Zt(Cs,Ps,e,t);l.layers=this.layers,this.add(l);const c=new Zt(Cs,Ps,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===si)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ja)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,f]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=b,e.setRenderTarget(n,5,s),e.render(t,f),e.setRenderTarget(h,u,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Lu extends Gt{constructor(e=[],t=$s,n,s,r,a,o,l,c,f){super(e,t,n,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class dm extends Ri{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Lu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new qn(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:fn,blending:ji});r.uniforms.tEquirect.value=t;const a=new ut(s,r),o=t.minFilter;return t.minFilter===ln&&(t.minFilter=Ot),new um(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Vn extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const pm={type:"move"};class Bo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Vn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Vn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Vn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const b of e.hand.values()){const m=t.getJointPose(b,n),p=this._getHandJoint(c,b);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const f=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=f.position.distanceTo(h.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(pm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Vn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Bl{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ae(e),this.density=t}clone(){return new Bl(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class mm extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new jn,this.environmentIntensity=1,this.environmentRotation=new jn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class gm{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=ol,this.updateRanges=[],this.version=0,this.uuid=Gn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Gn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Gn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const rn=new N;class Hl{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix4(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyNormalMatrix(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.transformDirection(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=On(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=mt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=mt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=On(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=On(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=On(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=On(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array),s=mt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=mt(t,this.array),n=mt(n,this.array),s=mt(s,this.array),r=mt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new At(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Hl(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const Gh=new N,Wh=new ot,Xh=new ot,bm=new N,jh=new Ge,ma=new N,Ho=new En,qh=new Ge,Vo=new ao;class Du extends ut{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=vh,this.bindMatrix=new Ge,this.bindMatrixInverse=new Ge,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ci),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ma),this.boundingBox.expandByPoint(ma)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new En),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ma),this.boundingSphere.expandByPoint(ma)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ho.copy(this.boundingSphere),Ho.applyMatrix4(s),e.ray.intersectsSphere(Ho)!==!1&&(qh.copy(s).invert(),Vo.copy(e.ray).applyMatrix4(qh),!(this.boundingBox!==null&&Vo.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Vo)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new ot,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===vh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===up?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,s=this.geometry;Wh.fromBufferAttribute(s.attributes.skinIndex,e),Xh.fromBufferAttribute(s.attributes.skinWeight,e),Gh.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const a=Xh.getComponent(r);if(a!==0){const o=Wh.getComponent(r);jh.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(bm.copy(Gh).applyMatrix4(jh),a)}}return t.applyMatrix4(this.bindMatrixInverse)}}class Vl extends Mt{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Pi extends Gt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Yt,f=Yt,h,u){super(null,a,o,l,c,f,s,r,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Yh=new Ge,vm=new Ge;class oo{constructor(e=[],t=[]){this.uuid=Gn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Ge)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Ge;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){const o=e[r]?e[r].matrixWorld:vm;Yh.multiplyMatrices(o,t[r]),Yh.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new oo(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Pi(t,e,e,mn,Hn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){const r=e.bones[n];let a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Vl),this.bones.push(a),this.boneInverses.push(new Ge().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){const a=t[s];e.bones.push(a.uuid);const o=n[s];e.boneInverses.push(o.toArray())}return e}}class jr extends At{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ls=new Ge,Kh=new Ge,ga=[],$h=new Ci,xm=new Ge,gr=new ut,br=new En;class Kr extends ut{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new jr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,xm)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ci),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),$h.copy(e.boundingBox).applyMatrix4(Ls),this.boundingBox.union($h)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new En),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),br.copy(e.boundingSphere).applyMatrix4(Ls),this.boundingSphere.union(br)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(gr.geometry=this.geometry,gr.material=this.material,gr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),br.copy(this.boundingSphere),br.applyMatrix4(n),e.ray.intersectsSphere(br)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ls),Kh.multiplyMatrices(n,Ls),gr.matrixWorld=Kh,gr.raycast(e,ga);for(let a=0,o=ga.length;a<o;a++){const l=ga[a];l.instanceId=r,l.object=this,t.push(l)}ga.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new jr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Pi(new Float32Array(s*this.count),s,this.count,ro,Hn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Go=new N,_m=new N,ym=new Qe;class Bi{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Go.subVectors(n,t).cross(_m.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Go),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||ym.getNormalMatrix(e),s=this.coplanarPoint(Go).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const is=new En,Mm=new Te(.5,.5),ba=new N;class Gl{constructor(e=new Bi,t=new Bi,n=new Bi,s=new Bi,r=new Bi,a=new Bi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=si,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],h=r[5],u=r[6],d=r[7],g=r[8],b=r[9],m=r[10],p=r[11],v=r[12],_=r[13],x=r[14],S=r[15];if(s[0].setComponents(c-a,d-f,p-g,S-v).normalize(),s[1].setComponents(c+a,d+f,p+g,S+v).normalize(),s[2].setComponents(c+o,d+h,p+b,S+_).normalize(),s[3].setComponents(c-o,d-h,p-b,S-_).normalize(),n)s[4].setComponents(l,u,m,x).normalize(),s[5].setComponents(c-l,d-u,p-m,S-x).normalize();else if(s[4].setComponents(c-l,d-u,p-m,S-x).normalize(),t===si)s[5].setComponents(c+l,d+u,p+m,S+x).normalize();else if(t===ja)s[5].setComponents(l,u,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),is.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),is.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(is)}intersectsSprite(e){is.center.set(0,0,0);const t=Mm.distanceTo(e.center);return is.radius=.7071067811865476+t,is.applyMatrix4(e.matrixWorld),this.intersectsSphere(is)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(ba.x=s.normal.x>0?e.max.x:e.min.x,ba.y=s.normal.y>0?e.max.y:e.min.y,ba.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ba)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Wl extends Wn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const qa=new N,Ya=new N,Jh=new Ge,vr=new ao,va=new En,Wo=new N,Zh=new N;class Xl extends Mt{constructor(e=new ct,t=new Wl){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)qa.fromBufferAttribute(t,s-1),Ya.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=qa.distanceTo(Ya);e.setAttribute("lineDistance",new Je(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),va.copy(n.boundingSphere),va.applyMatrix4(s),va.radius+=r,e.ray.intersectsSphere(va)===!1)return;Jh.copy(s).invert(),vr.copy(e.ray).applyMatrix4(Jh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,f=n.index,u=n.attributes.position;if(f!==null){const d=Math.max(0,a.start),g=Math.min(f.count,a.start+a.count);for(let b=d,m=g-1;b<m;b+=c){const p=f.getX(b),v=f.getX(b+1),_=xa(this,e,vr,l,p,v,b);_&&t.push(_)}if(this.isLineLoop){const b=f.getX(g-1),m=f.getX(d),p=xa(this,e,vr,l,b,m,g-1);p&&t.push(p)}}else{const d=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let b=d,m=g-1;b<m;b+=c){const p=xa(this,e,vr,l,b,b+1,b);p&&t.push(p)}if(this.isLineLoop){const b=xa(this,e,vr,l,g-1,d,g-1);b&&t.push(b)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function xa(i,e,t,n,s,r,a){const o=i.geometry.attributes.position;if(qa.fromBufferAttribute(o,s),Ya.fromBufferAttribute(o,r),t.distanceSqToSegment(qa,Ya,Wo,Zh)>n)return;Wo.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Wo);if(!(c<e.near||c>e.far))return{distance:c,point:Zh.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}const Qh=new N,ef=new N;class jl extends Xl{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Qh.fromBufferAttribute(t,s),ef.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Qh.distanceTo(ef);e.setAttribute("lineDistance",new Je(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Sm extends Xl{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Iu extends Wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const tf=new Ge,cl=new ao,_a=new En,ya=new N;class ql extends Mt{constructor(e=new ct,t=new Iu){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_a.copy(n.boundingSphere),_a.applyMatrix4(s),_a.radius+=r,e.ray.intersectsSphere(_a)===!1)return;tf.copy(s).invert(),cl.copy(e.ray).applyMatrix4(tf);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){const u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=u,b=d;g<b;g++){const m=c.getX(g);ya.fromBufferAttribute(h,m),nf(ya,m,l,s,e,t,this)}}else{const u=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let g=u,b=d;g<b;g++)ya.fromBufferAttribute(h,g),nf(ya,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function nf(i,e,t,n,s,r,a){const o=cl.distanceSqToPoint(i);if(o<t){const l=new N;cl.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class Ji extends Gt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Yl extends Gt{constructor(e,t,n=Ki,s,r,a,o=Yt,l=Yt,c,f=Br,h=1){if(f!==Br&&f!==Hr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:h};super(u,s,r,a,o,l,f,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new kl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Uu extends Gt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class tr extends ct{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const f=[],h=[],u=[],d=[];let g=0;const b=[],m=n/2;let p=0;v(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(f),this.setAttribute("position",new Je(h,3)),this.setAttribute("normal",new Je(u,3)),this.setAttribute("uv",new Je(d,2));function v(){const x=new N,S=new N;let w=0;const T=(t-e)/n;for(let E=0;E<=r;E++){const y=[],M=E/r,A=M*(t-e)+e;for(let R=0;R<=s;R++){const P=R/s,I=P*l+o,F=Math.sin(I),D=Math.cos(I);S.x=A*F,S.y=-M*n+m,S.z=A*D,h.push(S.x,S.y,S.z),x.set(F,T,D).normalize(),u.push(x.x,x.y,x.z),d.push(P,1-M),y.push(g++)}b.push(y)}for(let E=0;E<s;E++)for(let y=0;y<r;y++){const M=b[y][E],A=b[y+1][E],R=b[y+1][E+1],P=b[y][E+1];(e>0||y!==0)&&(f.push(M,A,P),w+=3),(t>0||y!==r-1)&&(f.push(A,R,P),w+=3)}c.addGroup(p,w,0),p+=w}function _(x){const S=g,w=new Te,T=new N;let E=0;const y=x===!0?e:t,M=x===!0?1:-1;for(let R=1;R<=s;R++)h.push(0,m*M,0),u.push(0,M,0),d.push(.5,.5),g++;const A=g;for(let R=0;R<=s;R++){const I=R/s*l+o,F=Math.cos(I),D=Math.sin(I);T.x=y*D,T.y=m*M,T.z=y*F,h.push(T.x,T.y,T.z),u.push(0,M,0),w.x=F*.5+.5,w.y=D*.5*M+.5,d.push(w.x,w.y),g++}for(let R=0;R<s;R++){const P=S+R,I=A+R;x===!0?f.push(I,I+1,P):f.push(I+1,I,P),E+=3}c.addGroup(p,E,x===!0?1:2),p+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Kl extends ct{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),f(),this.setAttribute("position",new Je(r,3)),this.setAttribute("normal",new Je(r.slice(),3)),this.setAttribute("uv",new Je(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const _=new N,x=new N,S=new N;for(let w=0;w<t.length;w+=3)d(t[w+0],_),d(t[w+1],x),d(t[w+2],S),l(_,x,S,v)}function l(v,_,x,S){const w=S+1,T=[];for(let E=0;E<=w;E++){T[E]=[];const y=v.clone().lerp(x,E/w),M=_.clone().lerp(x,E/w),A=w-E;for(let R=0;R<=A;R++)R===0&&E===w?T[E][R]=y:T[E][R]=y.clone().lerp(M,R/A)}for(let E=0;E<w;E++)for(let y=0;y<2*(w-E)-1;y++){const M=Math.floor(y/2);y%2===0?(u(T[E][M+1]),u(T[E+1][M]),u(T[E][M])):(u(T[E][M+1]),u(T[E+1][M+1]),u(T[E+1][M]))}}function c(v){const _=new N;for(let x=0;x<r.length;x+=3)_.x=r[x+0],_.y=r[x+1],_.z=r[x+2],_.normalize().multiplyScalar(v),r[x+0]=_.x,r[x+1]=_.y,r[x+2]=_.z}function f(){const v=new N;for(let _=0;_<r.length;_+=3){v.x=r[_+0],v.y=r[_+1],v.z=r[_+2];const x=m(v)/2/Math.PI+.5,S=p(v)/Math.PI+.5;a.push(x,1-S)}g(),h()}function h(){for(let v=0;v<a.length;v+=6){const _=a[v+0],x=a[v+2],S=a[v+4],w=Math.max(_,x,S),T=Math.min(_,x,S);w>.9&&T<.1&&(_<.2&&(a[v+0]+=1),x<.2&&(a[v+2]+=1),S<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function d(v,_){const x=v*3;_.x=e[x+0],_.y=e[x+1],_.z=e[x+2]}function g(){const v=new N,_=new N,x=new N,S=new N,w=new Te,T=new Te,E=new Te;for(let y=0,M=0;y<r.length;y+=9,M+=6){v.set(r[y+0],r[y+1],r[y+2]),_.set(r[y+3],r[y+4],r[y+5]),x.set(r[y+6],r[y+7],r[y+8]),w.set(a[M+0],a[M+1]),T.set(a[M+2],a[M+3]),E.set(a[M+4],a[M+5]),S.copy(v).add(_).add(x).divideScalar(3);const A=m(S);b(w,M+0,v,A),b(T,M+2,_,A),b(E,M+4,x,A)}}function b(v,_,x,S){S<0&&v.x===1&&(a[_]=v.x-1),x.x===0&&x.z===0&&(a[_]=S/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Kl(e.vertices,e.indices,e.radius,e.details)}}class $l extends Kl{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new $l(e.radius,e.detail)}}class Li{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let s=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const f=n[s],u=n[s+1]-f,d=(a-f)/u;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Te:new N);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new N,s=[],r=[],a=[],o=new N,l=new Ge;for(let d=0;d<=e;d++){const g=d/e;s[d]=this.getTangentAt(g,new N)}r[0]=new N,a[0]=new N;let c=Number.MAX_VALUE;const f=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);f<=c&&(c=f,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(tt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,g))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(tt(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],d*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Nu extends Li{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Te){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const f=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*f-d*h+this.aX,c=u*h+d*f+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class wm extends Nu{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Jl(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,f,h){let u=(a-r)/c-(o-r)/(c+f)+(o-a)/f,d=(o-a)/f-(l-a)/(f+h)+(l-o)/h;u*=f,d*=f,s(a,o,u,d)},calc:function(r){const a=r*r,o=a*r;return i+e*r+t*a+n*o}}}const Ma=new N,Xo=new Jl,jo=new Jl,qo=new Jl;class Em extends Li{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new N){const n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,f;this.closed||o>0?c=s[(o-1)%r]:(Ma.subVectors(s[0],s[1]).add(s[0]),c=Ma);const h=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?f=s[(o+2)%r]:(Ma.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=Ma),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),d),b=Math.pow(h.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(f),d);b<1e-4&&(b=1),g<1e-4&&(g=b),m<1e-4&&(m=b),Xo.initNonuniformCatmullRom(c.x,h.x,u.x,f.x,g,b,m),jo.initNonuniformCatmullRom(c.y,h.y,u.y,f.y,g,b,m),qo.initNonuniformCatmullRom(c.z,h.z,u.z,f.z,g,b,m)}else this.curveType==="catmullrom"&&(Xo.initCatmullRom(c.x,h.x,u.x,f.x,this.tension),jo.initCatmullRom(c.y,h.y,u.y,f.y,this.tension),qo.initCatmullRom(c.z,h.z,u.z,f.z,this.tension));return n.set(Xo.calc(l),jo.calc(l),qo.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new N().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function sf(i,e,t,n,s){const r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function Tm(i,e){const t=1-i;return t*t*e}function Am(i,e){return 2*(1-i)*i*e}function Rm(i,e){return i*i*e}function Dr(i,e,t,n){return Tm(i,e)+Am(i,t)+Rm(i,n)}function Cm(i,e){const t=1-i;return t*t*t*e}function Pm(i,e){const t=1-i;return 3*t*t*i*e}function Lm(i,e){return 3*(1-i)*i*i*e}function Dm(i,e){return i*i*i*e}function Ir(i,e,t,n,s){return Cm(i,e)+Pm(i,t)+Lm(i,n)+Dm(i,s)}class Im extends Li{constructor(e=new Te,t=new Te,n=new Te,s=new Te){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Te){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ir(e,s.x,r.x,a.x,o.x),Ir(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Um extends Li{constructor(e=new N,t=new N,n=new N,s=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new N){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ir(e,s.x,r.x,a.x,o.x),Ir(e,s.y,r.y,a.y,o.y),Ir(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Nm extends Li{constructor(e=new Te,t=new Te){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Te){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Te){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Fm extends Li{constructor(e=new N,t=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new N){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class km extends Li{constructor(e=new Te,t=new Te,n=new Te){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Te){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Dr(e,s.x,r.x,a.x),Dr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Zl extends Li{constructor(e=new N,t=new N,n=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new N){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Dr(e,s.x,r.x,a.x),Dr(e,s.y,r.y,a.y),Dr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Om extends Li{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Te){const n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],f=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return n.set(sf(o,l.x,c.x,f.x,h.x),sf(o,l.y,c.y,f.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new Te().fromArray(s))}return this}}var zm=Object.freeze({__proto__:null,ArcCurve:wm,CatmullRomCurve3:Em,CubicBezierCurve:Im,CubicBezierCurve3:Um,EllipseCurve:Nu,LineCurve:Nm,LineCurve3:Fm,QuadraticBezierCurve:km,QuadraticBezierCurve3:Zl,SplineCurve:Om});class Fu extends ct{constructor(e=[new Te(0,-.5),new Te(.5,0),new Te(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=tt(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],f=1/t,h=new N,u=new Te,d=new N,g=new N,b=new N;let m=0,p=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,d.x=p*1,d.y=-m,d.z=p*0,b.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case e.length-1:l.push(b.x,b.y,b.z);break;default:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=b.x,d.y+=b.y,d.z+=b.z,d.normalize(),l.push(d.x,d.y,d.z),b.copy(g)}for(let v=0;v<=t;v++){const _=n+v*f*s,x=Math.sin(_),S=Math.cos(_);for(let w=0;w<=e.length-1;w++){h.x=e[w].x*x,h.y=e[w].y,h.z=e[w].x*S,a.push(h.x,h.y,h.z),u.x=v/t,u.y=w/(e.length-1),o.push(u.x,u.y);const T=l[3*w+0]*x,E=l[3*w+1],y=l[3*w+0]*S;c.push(T,E,y)}}for(let v=0;v<t;v++)for(let _=0;_<e.length-1;_++){const x=_+v*e.length,S=x,w=x+e.length,T=x+e.length+1,E=x+1;r.push(S,w,E),r.push(T,E,w)}this.setIndex(r),this.setAttribute("position",new Je(a,3)),this.setAttribute("uv",new Je(o,2)),this.setAttribute("normal",new Je(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fu(e.points,e.segments,e.phiStart,e.phiLength)}}class Yn extends ct{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,f=l+1,h=e/o,u=t/l,d=[],g=[],b=[],m=[];for(let p=0;p<f;p++){const v=p*u-a;for(let _=0;_<c;_++){const x=_*h-r;g.push(x,-v,0),b.push(0,0,1),m.push(_/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<o;v++){const _=v+c*p,x=v+c*(p+1),S=v+1+c*(p+1),w=v+1+c*p;d.push(_,x,w),d.push(x,S,w)}this.setIndex(d),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(b,3)),this.setAttribute("uv",new Je(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Yn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ql extends ct{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const f=[],h=new N,u=new N,d=[],g=[],b=[],m=[];for(let p=0;p<=n;p++){const v=[],_=p/n;let x=0;p===0&&a===0?x=.5/t:p===n&&l===Math.PI&&(x=-.5/t);for(let S=0;S<=t;S++){const w=S/t;h.x=-e*Math.cos(s+w*r)*Math.sin(a+_*o),h.y=e*Math.cos(a+_*o),h.z=e*Math.sin(s+w*r)*Math.sin(a+_*o),g.push(h.x,h.y,h.z),u.copy(h).normalize(),b.push(u.x,u.y,u.z),m.push(w+x,1-_),v.push(c++)}f.push(v)}for(let p=0;p<n;p++)for(let v=0;v<t;v++){const _=f[p][v+1],x=f[p][v],S=f[p+1][v],w=f[p+1][v+1];(p!==0||a>0)&&d.push(_,x,w),(p!==n-1||l<Math.PI)&&d.push(x,S,w)}this.setIndex(d),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(b,3)),this.setAttribute("uv",new Je(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ql(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class co extends ct{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],l=[],c=[],f=new N,h=new N,u=new N;for(let d=0;d<=n;d++)for(let g=0;g<=s;g++){const b=g/s*r,m=d/n*Math.PI*2;h.x=(e+t*Math.cos(m))*Math.cos(b),h.y=(e+t*Math.cos(m))*Math.sin(b),h.z=t*Math.sin(m),o.push(h.x,h.y,h.z),f.x=e*Math.cos(b),f.y=e*Math.sin(b),u.subVectors(h,f).normalize(),l.push(u.x,u.y,u.z),c.push(g/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=s;g++){const b=(s+1)*d+g-1,m=(s+1)*(d-1)+g-1,p=(s+1)*(d-1)+g,v=(s+1)*d+g;a.push(b,m,v),a.push(m,p,v)}this.setIndex(a),this.setAttribute("position",new Je(o,3)),this.setAttribute("normal",new Je(l,3)),this.setAttribute("uv",new Je(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new co(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class eh extends ct{constructor(e=new Zl(new N(-1,-1,0),new N(-1,1,0),new N(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new N,l=new N,c=new Te;let f=new N;const h=[],u=[],d=[],g=[];b(),this.setIndex(g),this.setAttribute("position",new Je(h,3)),this.setAttribute("normal",new Je(u,3)),this.setAttribute("uv",new Je(d,2));function b(){for(let _=0;_<t;_++)m(_);m(r===!1?t:0),v(),p()}function m(_){f=e.getPointAt(_/t,f);const x=a.normals[_],S=a.binormals[_];for(let w=0;w<=s;w++){const T=w/s*Math.PI*2,E=Math.sin(T),y=-Math.cos(T);l.x=y*x.x+E*S.x,l.y=y*x.y+E*S.y,l.z=y*x.z+E*S.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=f.x+n*l.x,o.y=f.y+n*l.y,o.z=f.z+n*l.z,h.push(o.x,o.y,o.z)}}function p(){for(let _=1;_<=t;_++)for(let x=1;x<=s;x++){const S=(s+1)*(_-1)+(x-1),w=(s+1)*_+(x-1),T=(s+1)*_+x,E=(s+1)*(_-1)+x;g.push(S,w,E),g.push(w,T,E)}}function v(){for(let _=0;_<=t;_++)for(let x=0;x<=s;x++)c.x=_/t,c.y=x/s,d.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new eh(new zm[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Qt extends Wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Nl,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class li extends Qt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Te(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return tt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ae(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ae(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ae(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class lo extends Wn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Nl,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.combine=Rl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Bm extends Wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Hm extends Wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Sa(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Vm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Gm(i){function e(s,r){return i[s]-i[r]}const t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function rf(i,e,t){const n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){const o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function ku(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}class $r{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){const o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class Wm extends $r{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:xh,endingEnd:xh}}intervalChanged_(e,t,n){const s=this.parameterPositions;let r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case _h:r=e,o=2*t-n;break;case yh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case _h:a=e,l=2*n-t;break;case yh:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}const c=(n-t)*.5,f=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(n-t)/(s-t),b=g*g,m=b*g,p=-u*m+2*u*b-u*g,v=(1+u)*m+(-1.5-2*u)*b+(-.5+u)*g+1,_=(-1-d)*m+(1.5+d)*b+.5*g,x=d*m-d*b;for(let S=0;S!==o;++S)r[S]=p*a[f+S]+v*a[c+S]+_*a[l+S]+x*a[h+S];return r}}class Xm extends $r{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=(n-t)/(s-t),h=1-f;for(let u=0;u!==o;++u)r[u]=a[c+u]*h+a[l+u]*f;return r}}class jm extends $r{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}}class Kn{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Sa(t,this.TimeBufferType),this.values=Sa(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sa(e.times,Array),values:Sa(e.values,Array)};const s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new jm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Xm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wm(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vr:t=this.InterpolantFactoryMethodDiscrete;break;case Gr:t=this.InterpolantFactoryMethodLinear;break;case xo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return Gr;case this.InterpolantFactoryMethodSmooth:return xo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){const n=this.times,s=n.length;let r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);const o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Vm(s))for(let o=0,l=s.length;o!==l;++o){const c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===xo,r=e.length-1;let a=1;for(let o=1;o<r;++o){let l=!1;const c=e[o],f=e[o+1];if(c!==f&&(o!==1||c!==e[0]))if(s)l=!0;else{const h=o*n,u=h-n,d=h+n;for(let g=0;g!==n;++g){const b=t[h+g];if(b!==t[u+g]||b!==t[d+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];const h=o*n,u=a*n;for(let d=0;d!==n;++d)t[u+d]=t[h+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}}Kn.prototype.ValueTypeName="";Kn.prototype.TimeBufferType=Float32Array;Kn.prototype.ValueBufferType=Float32Array;Kn.prototype.DefaultInterpolation=Gr;class or extends Kn{constructor(e,t,n){super(e,t,n)}}or.prototype.ValueTypeName="bool";or.prototype.ValueBufferType=Array;or.prototype.DefaultInterpolation=Vr;or.prototype.InterpolantFactoryMethodLinear=void 0;or.prototype.InterpolantFactoryMethodSmooth=void 0;class Ou extends Kn{constructor(e,t,n,s){super(e,t,n,s)}}Ou.prototype.ValueTypeName="color";class nr extends Kn{constructor(e,t,n,s){super(e,t,n,s)}}nr.prototype.ValueTypeName="number";class qm extends $r{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t);let c=e*o;for(let f=c+o;c!==f;c+=4)qt.slerpFlat(r,0,a,c-o,a,c,l);return r}}class ir extends Kn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new qm(this.times,this.values,this.getValueSize(),e)}}ir.prototype.ValueTypeName="quaternion";ir.prototype.InterpolantFactoryMethodSmooth=void 0;class cr extends Kn{constructor(e,t,n){super(e,t,n)}}cr.prototype.ValueTypeName="string";cr.prototype.ValueBufferType=Array;cr.prototype.DefaultInterpolation=Vr;cr.prototype.InterpolantFactoryMethodLinear=void 0;cr.prototype.InterpolantFactoryMethodSmooth=void 0;class sr extends Kn{constructor(e,t,n,s){super(e,t,n,s)}}sr.prototype.ValueTypeName="vector";class Ym{constructor(e="",t=-1,n=[],s=dp){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Gn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push($m(n[a]).scale(s));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){const t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(Kn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){const r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);const f=Gm(l);l=rf(l,1,f),c=rf(c,1,f),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new nr(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){const c=e[o],f=c.name.match(r);if(f&&f.length>1){const h=f[1];let u=s[h];u||(s[h]=u=[]),u.push(c)}}const a=[];for(const o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,u,d,g,b){if(d.length!==0){const m=[],p=[];ku(d,m,p,g),m.length!==0&&b.push(new h(u,m,p))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let h=0;h<c.length;h++){const u=c[h].keys;if(!(!u||u.length===0))if(u[0].morphTargets){const d={};let g;for(g=0;g<u.length;g++)if(u[g].morphTargets)for(let b=0;b<u[g].morphTargets.length;b++)d[u[g].morphTargets[b]]=-1;for(const b in d){const m=[],p=[];for(let v=0;v!==u[g].morphTargets.length;++v){const _=u[g];m.push(_.time),p.push(_.morphTarget===b?1:0)}s.push(new nr(".morphTargetInfluence["+b+"]",m,p))}l=d.length*a}else{const d=".bones["+t[h].name+"]";n(sr,d+".position",u,"pos",s),n(ir,d+".quaternion",u,"rot",s),n(sr,d+".scale",u,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,s=e.length;n!==s;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());const t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function Km(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return nr;case"vector":case"vector2":case"vector3":case"vector4":return sr;case"color":return Ou;case"quaternion":return ir;case"bool":case"boolean":return or;case"string":return cr}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function $m(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=Km(i.type);if(i.times===void 0){const t=[],n=[];ku(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const wi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Jm{constructor(e,t,n){const s=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,h){return c.push(f,h),this},this.removeHandler=function(f){const h=c.indexOf(f);return h!==-1&&c.splice(h,2),this},this.getHandler=function(f){for(let h=0,u=c.length;h<u;h+=2){const d=c[h],g=c[h+1];if(d.global&&(d.lastIndex=0),d.test(f))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const Zm=new Jm;class lr{constructor(e){this.manager=e!==void 0?e:Zm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}lr.DEFAULT_MATERIAL_NAME="__DEFAULT";const gi={};class Qm extends Error{constructor(e,t){super(e),this.response=t}}class zu extends lr{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=wi.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(gi[e]!==void 0){gi[e].push({onLoad:t,onProgress:n,onError:s});return}gi[e]=[],gi[e].push({onLoad:t,onProgress:n,onError:s});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const f=gi[e],h=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=u?parseInt(u):0,g=d!==0;let b=0;const m=new ReadableStream({start(p){v();function v(){h.read().then(({done:_,value:x})=>{if(_)p.close();else{b+=x.byteLength;const S=new ProgressEvent("progress",{lengthComputable:g,loaded:b,total:d});for(let w=0,T=f.length;w<T;w++){const E=f[w];E.onProgress&&E.onProgress(S)}p.enqueue(x),v()}},_=>{p.error(_)})}}});return new Response(m)}else throw new Qm(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(f=>new DOMParser().parseFromString(f,o));case"json":return c.json();default:if(o==="")return c.text();{const h=/charset="?([^;"\s]*)"?/i.exec(o),u=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(u);return c.arrayBuffer().then(g=>d.decode(g))}}}).then(c=>{wi.add(`file:${e}`,c);const f=gi[e];delete gi[e];for(let h=0,u=f.length;h<u;h++){const d=f[h];d.onLoad&&d.onLoad(c)}}).catch(c=>{const f=gi[e];if(f===void 0)throw this.manager.itemError(e),c;delete gi[e];for(let h=0,u=f.length;h<u;h++){const d=f[h];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Ds=new WeakMap;class eg extends lr{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=wi.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=Ds.get(a);h===void 0&&(h=[],Ds.set(a,h)),h.push({onLoad:t,onError:s})}return a}const o=Wr("img");function l(){f(),t&&t(this);const h=Ds.get(this)||[];for(let u=0;u<h.length;u++){const d=h[u];d.onLoad&&d.onLoad(this)}Ds.delete(this),r.manager.itemEnd(e)}function c(h){f(),s&&s(h),wi.remove(`image:${e}`);const u=Ds.get(this)||[];for(let d=0;d<u.length;d++){const g=u[d];g.onError&&g.onError(h)}Ds.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function f(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),wi.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}}class Bu extends lr{constructor(e){super(e)}load(e,t,n,s){const r=new Gt,a=new eg(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class ho extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class tg extends ho{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Yo=new Ge,af=new N,of=new N;class th{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Te(512,512),this.mapType=ci,this.map=null,this.mapPass=null,this.matrix=new Ge,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Gl,this._frameExtents=new Te(1,1),this._viewportCount=1,this._viewports=[new ot(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;af.setFromMatrixPosition(e.matrixWorld),t.position.copy(af),of.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(of),t.updateMatrixWorld(),Yo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yo,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Yo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class ng extends th{constructor(){super(new Zt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=Zs*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class ig extends ho{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new ng}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const cf=new Ge,xr=new N,Ko=new N;class sg extends th{constructor(){super(new Zt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Te(4,2),this._viewportCount=6,this._viewports=[new ot(2,1,1,1),new ot(0,1,1,1),new ot(3,1,1,1),new ot(1,1,1,1),new ot(3,0,1,1),new ot(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),xr.setFromMatrixPosition(e.matrixWorld),n.position.copy(xr),Ko.copy(n.position),Ko.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ko),n.updateMatrixWorld(),s.makeTranslation(-xr.x,-xr.y,-xr.z),cf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cf,n.coordinateSystem,n.reversedDepth)}}class rg extends ho{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new sg}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class fo extends Pu{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class ag extends th{constructor(){super(new fo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Hu extends ho{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new ag}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Ur{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}const $o=new WeakMap;class og extends lr{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=wi.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{if($o.has(a)===!0)s&&s($o.get(a)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(c),r.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}const o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return wi.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),$o.set(l,c),wi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});wi.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class cg extends Zt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const nh="\\[\\]\\.:\\/",lg=new RegExp("["+nh+"]","g"),ih="[^"+nh+"]",hg="[^"+nh.replace("\\.","")+"]",fg=/((?:WC+[\/:])*)/.source.replace("WC",ih),ug=/(WCOD+)?/.source.replace("WCOD",hg),dg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ih),pg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ih),mg=new RegExp("^"+fg+ug+dg+pg+"$"),gg=["material","materials","bones","map"];class bg{constructor(e,t,n){const s=n||gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class gt{constructor(e,t,n){this.path=t,this.parsedPath=n||gt.parseTrackName(t),this.node=gt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new gt.Composite(e,t,n):new gt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(lg,"")}static parseTrackName(e){const t=mg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);gg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let a=0;a<r.length;a++){const o=r[a];if(o.name===t||o.uuid===t)return o;const l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=gt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===c){c=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const a=e[s];if(a===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}gt.Composite=bg;gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};gt.prototype.GetterByBindingType=[gt.prototype._getValue_direct,gt.prototype._getValue_array,gt.prototype._getValue_arrayElement,gt.prototype._getValue_toArray];gt.prototype.SetterByBindingTypeAndVersioning=[[gt.prototype._setValue_direct,gt.prototype._setValue_direct_setNeedsUpdate,gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_array,gt.prototype._setValue_array_setNeedsUpdate,gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_arrayElement,gt.prototype._setValue_arrayElement_setNeedsUpdate,gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_fromArray,gt.prototype._setValue_fromArray_setNeedsUpdate,gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];function lf(i,e,t,n){const s=vg(n);switch(t){case xu:return i*e;case ro:return i*e/s.components*s.byteLength;case Dl:return i*e/s.components*s.byteLength;case yu:return i*e*2/s.components*s.byteLength;case Il:return i*e*2/s.components*s.byteLength;case _u:return i*e*3/s.components*s.byteLength;case mn:return i*e*4/s.components*s.byteLength;case Ul:return i*e*4/s.components*s.byteLength;case Ia:case Ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Na:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ic:case Nc:return Math.max(i,16)*Math.max(e,8)/4;case Dc:case Uc:return Math.max(i,8)*Math.max(e,8)/2;case Fc:case kc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Oc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case zc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Bc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Hc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Vc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Gc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Wc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Xc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case jc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case qc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Yc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Kc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case $c:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Jc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Zc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Qc:case el:case tl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case nl:case il:return Math.ceil(i/4)*Math.ceil(e/4)*8;case sl:case rl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function vg(i){switch(i){case ci:case mu:return{byteLength:1,components:1};case Or:case gu:case $i:return{byteLength:2,components:1};case Pl:case Ll:return{byteLength:2,components:4};case Ki:case Cl:case Hn:return{byteLength:4,components:1};case bu:case vu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Al}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Al);function Vu(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function xg(i){const e=new WeakMap;function t(o,l){const c=o.array,f=o.usage,h=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,f),o.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){const f=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,f);else{h.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<h.length;d++){const g=h[u],b=h[d];b.start<=g.start+g.count+1?g.count=Math.max(g.count,b.start+b.count-g.start):(++u,h[u]=b)}h.length=u+1;for(let d=0,g=h.length;d<g;d++){const b=h[d];i.bufferSubData(c,b.start*f.BYTES_PER_ELEMENT,f,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var _g=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,yg=`#ifdef USE_ALPHAHASH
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
#endif`,Mg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Eg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tg=`#ifdef USE_AOMAP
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
#endif`,Ag=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Rg=`#ifdef USE_BATCHING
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
#endif`,Cg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ig=`#ifdef USE_IRIDESCENCE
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
#endif`,Ug=`#ifdef USE_BUMPMAP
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
#endif`,Ng=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Fg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Og=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Bg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Hg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vg=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Gg=`#define PI 3.141592653589793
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
} // validated`,Wg=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Xg=`vec3 transformedNormal = objectNormal;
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
#endif`,jg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Kg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$g="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Zg=`#ifdef USE_ENVMAP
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
#endif`,Qg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,e0=`#ifdef USE_ENVMAP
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
#endif`,t0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,n0=`#ifdef USE_ENVMAP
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
#endif`,i0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,s0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,r0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,a0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,o0=`#ifdef USE_GRADIENTMAP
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
}`,c0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,l0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,h0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,f0=`uniform bool receiveShadow;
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
#endif`,u0=`#ifdef USE_ENVMAP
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
#endif`,d0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,p0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,m0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,g0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,b0=`PhysicalMaterial material;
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
#endif`,v0=`struct PhysicalMaterial {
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
}`,x0=`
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
#endif`,_0=`#if defined( RE_IndirectDiffuse )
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
#endif`,y0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,S0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,w0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,T0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,A0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,R0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,C0=`#if defined( USE_POINTS_UV )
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
#endif`,P0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,L0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,D0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,I0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,U0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N0=`#ifdef USE_MORPHTARGETS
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
#endif`,F0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,O0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,B0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,H0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,V0=`#ifdef USE_NORMALMAP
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
#endif`,G0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,W0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,X0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,j0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Y0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,K0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,J0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Z0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Q0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,e1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,t1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,n1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,i1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,s1=`float getShadowMask() {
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
}`,r1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,a1=`#ifdef USE_SKINNING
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
#endif`,o1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,c1=`#ifdef USE_SKINNING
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
#endif`,l1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,h1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,f1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,u1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,d1=`#ifdef USE_TRANSMISSION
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
#endif`,p1=`#ifdef USE_TRANSMISSION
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
#endif`,m1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,g1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,b1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,v1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const x1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_1=`uniform sampler2D t2D;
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
}`,y1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,S1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,w1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,E1=`#include <common>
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
}`,T1=`#if DEPTH_PACKING == 3200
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
}`,A1=`#define DISTANCE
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
}`,R1=`#define DISTANCE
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
}`,C1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,P1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L1=`uniform float scale;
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
}`,D1=`uniform vec3 diffuse;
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
}`,I1=`#include <common>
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
}`,U1=`uniform vec3 diffuse;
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
}`,N1=`#define LAMBERT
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
}`,F1=`#define LAMBERT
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
}`,k1=`#define MATCAP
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
}`,O1=`#define MATCAP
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
}`,z1=`#define NORMAL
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
}`,B1=`#define NORMAL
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
}`,H1=`#define PHONG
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
}`,V1=`#define PHONG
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
}`,G1=`#define STANDARD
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
}`,W1=`#define STANDARD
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
}`,X1=`#define TOON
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
}`,j1=`#define TOON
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
}`,q1=`uniform float size;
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
}`,Y1=`uniform vec3 diffuse;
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
}`,K1=`#include <common>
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
}`,$1=`uniform vec3 color;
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
}`,J1=`uniform float rotation;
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
}`,Z1=`uniform vec3 diffuse;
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
}`,et={alphahash_fragment:_g,alphahash_pars_fragment:yg,alphamap_fragment:Mg,alphamap_pars_fragment:Sg,alphatest_fragment:wg,alphatest_pars_fragment:Eg,aomap_fragment:Tg,aomap_pars_fragment:Ag,batching_pars_vertex:Rg,batching_vertex:Cg,begin_vertex:Pg,beginnormal_vertex:Lg,bsdfs:Dg,iridescence_fragment:Ig,bumpmap_pars_fragment:Ug,clipping_planes_fragment:Ng,clipping_planes_pars_fragment:Fg,clipping_planes_pars_vertex:kg,clipping_planes_vertex:Og,color_fragment:zg,color_pars_fragment:Bg,color_pars_vertex:Hg,color_vertex:Vg,common:Gg,cube_uv_reflection_fragment:Wg,defaultnormal_vertex:Xg,displacementmap_pars_vertex:jg,displacementmap_vertex:qg,emissivemap_fragment:Yg,emissivemap_pars_fragment:Kg,colorspace_fragment:$g,colorspace_pars_fragment:Jg,envmap_fragment:Zg,envmap_common_pars_fragment:Qg,envmap_pars_fragment:e0,envmap_pars_vertex:t0,envmap_physical_pars_fragment:u0,envmap_vertex:n0,fog_vertex:i0,fog_pars_vertex:s0,fog_fragment:r0,fog_pars_fragment:a0,gradientmap_pars_fragment:o0,lightmap_pars_fragment:c0,lights_lambert_fragment:l0,lights_lambert_pars_fragment:h0,lights_pars_begin:f0,lights_toon_fragment:d0,lights_toon_pars_fragment:p0,lights_phong_fragment:m0,lights_phong_pars_fragment:g0,lights_physical_fragment:b0,lights_physical_pars_fragment:v0,lights_fragment_begin:x0,lights_fragment_maps:_0,lights_fragment_end:y0,logdepthbuf_fragment:M0,logdepthbuf_pars_fragment:S0,logdepthbuf_pars_vertex:w0,logdepthbuf_vertex:E0,map_fragment:T0,map_pars_fragment:A0,map_particle_fragment:R0,map_particle_pars_fragment:C0,metalnessmap_fragment:P0,metalnessmap_pars_fragment:L0,morphinstance_vertex:D0,morphcolor_vertex:I0,morphnormal_vertex:U0,morphtarget_pars_vertex:N0,morphtarget_vertex:F0,normal_fragment_begin:k0,normal_fragment_maps:O0,normal_pars_fragment:z0,normal_pars_vertex:B0,normal_vertex:H0,normalmap_pars_fragment:V0,clearcoat_normal_fragment_begin:G0,clearcoat_normal_fragment_maps:W0,clearcoat_pars_fragment:X0,iridescence_pars_fragment:j0,opaque_fragment:q0,packing:Y0,premultiplied_alpha_fragment:K0,project_vertex:$0,dithering_fragment:J0,dithering_pars_fragment:Z0,roughnessmap_fragment:Q0,roughnessmap_pars_fragment:e1,shadowmap_pars_fragment:t1,shadowmap_pars_vertex:n1,shadowmap_vertex:i1,shadowmask_pars_fragment:s1,skinbase_vertex:r1,skinning_pars_vertex:a1,skinning_vertex:o1,skinnormal_vertex:c1,specularmap_fragment:l1,specularmap_pars_fragment:h1,tonemapping_fragment:f1,tonemapping_pars_fragment:u1,transmission_fragment:d1,transmission_pars_fragment:p1,uv_pars_fragment:m1,uv_pars_vertex:g1,uv_vertex:b1,worldpos_vertex:v1,background_vert:x1,background_frag:_1,backgroundCube_vert:y1,backgroundCube_frag:M1,cube_vert:S1,cube_frag:w1,depth_vert:E1,depth_frag:T1,distanceRGBA_vert:A1,distanceRGBA_frag:R1,equirect_vert:C1,equirect_frag:P1,linedashed_vert:L1,linedashed_frag:D1,meshbasic_vert:I1,meshbasic_frag:U1,meshlambert_vert:N1,meshlambert_frag:F1,meshmatcap_vert:k1,meshmatcap_frag:O1,meshnormal_vert:z1,meshnormal_frag:B1,meshphong_vert:H1,meshphong_frag:V1,meshphysical_vert:G1,meshphysical_frag:W1,meshtoon_vert:X1,meshtoon_frag:j1,points_vert:q1,points_frag:Y1,shadow_vert:K1,shadow_frag:$1,sprite_vert:J1,sprite_frag:Z1},Me={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},ti={basic:{uniforms:on([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:on([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new Ae(0)}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:on([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:on([Me.common,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.roughnessmap,Me.metalnessmap,Me.fog,Me.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:on([Me.common,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.gradientmap,Me.fog,Me.lights,{emissive:{value:new Ae(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:on([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:on([Me.points,Me.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:on([Me.common,Me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:on([Me.common,Me.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:on([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:on([Me.sprite,Me.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distanceRGBA:{uniforms:on([Me.common,Me.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distanceRGBA_vert,fragmentShader:et.distanceRGBA_frag},shadow:{uniforms:on([Me.lights,Me.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};ti.physical={uniforms:on([ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};const wa={r:0,b:0,g:0},ss=new jn,Q1=new Ge;function eb(i,e,t,n,s,r,a){const o=new Ae(0);let l=r===!0?0:1,c,f,h=null,u=0,d=null;function g(_){let x=_.isScene===!0?_.background:null;return x&&x.isTexture&&(x=(_.backgroundBlurriness>0?t:e).get(x)),x}function b(_){let x=!1;const S=g(_);S===null?p(o,l):S&&S.isColor&&(p(S,1),x=!0);const w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,x){const S=g(x);S&&(S.isCubeTexture||S.mapping===so)?(f===void 0&&(f=new ut(new qn(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:er(ti.backgroundCube.uniforms),vertexShader:ti.backgroundCube.vertexShader,fragmentShader:ti.backgroundCube.fragmentShader,side:fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(w,T,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),ss.copy(x.backgroundRotation),ss.x*=-1,ss.y*=-1,ss.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(ss.y*=-1,ss.z*=-1),f.material.uniforms.envMap.value=S,f.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(Q1.makeRotationFromEuler(ss)),f.material.toneMapped=at.getTransfer(S.colorSpace)!==xt,(h!==S||u!==S.version||d!==i.toneMapping)&&(f.material.needsUpdate=!0,h=S,u=S.version,d=i.toneMapping),f.layers.enableAll(),_.unshift(f,f.geometry,f.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new ut(new Yn(2,2),new nn({name:"BackgroundMaterial",uniforms:er(ti.background.uniforms),vertexShader:ti.background.vertexShader,fragmentShader:ti.background.fragmentShader,side:oi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=at.getTransfer(S.colorSpace)!==xt,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(h!==S||u!==S.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=S,u=S.version,d=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,x){_.getRGB(wa,Cu(i)),n.buffers.color.setClear(wa.r,wa.g,wa.b,x,a)}function v(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,x=1){o.set(_),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(o,l)},render:b,addToRenderList:m,dispose:v}}function tb(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function o(M,A,R,P,I){let F=!1;const D=h(P,R,A);r!==D&&(r=D,c(r.object)),F=d(M,P,R,I),F&&g(M,P,R,I),I!==null&&e.update(I,i.ELEMENT_ARRAY_BUFFER),(F||a)&&(a=!1,x(M,A,R,P),I!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(I).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function f(M){return i.deleteVertexArray(M)}function h(M,A,R){const P=R.wireframe===!0;let I=n[M.id];I===void 0&&(I={},n[M.id]=I);let F=I[A.id];F===void 0&&(F={},I[A.id]=F);let D=F[P];return D===void 0&&(D=u(l()),F[P]=D),D}function u(M){const A=[],R=[],P=[];for(let I=0;I<t;I++)A[I]=0,R[I]=0,P[I]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:R,attributeDivisors:P,object:M,attributes:{},index:null}}function d(M,A,R,P){const I=r.attributes,F=A.attributes;let D=0;const O=R.getAttributes();for(const k in O)if(O[k].location>=0){const K=I[k];let J=F[k];if(J===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(J=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(J=M.instanceColor)),K===void 0||K.attribute!==J||J&&K.data!==J.data)return!0;D++}return r.attributesNum!==D||r.index!==P}function g(M,A,R,P){const I={},F=A.attributes;let D=0;const O=R.getAttributes();for(const k in O)if(O[k].location>=0){let K=F[k];K===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(K=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(K=M.instanceColor));const J={};J.attribute=K,K&&K.data&&(J.data=K.data),I[k]=J,D++}r.attributes=I,r.attributesNum=D,r.index=P}function b(){const M=r.newAttributes;for(let A=0,R=M.length;A<R;A++)M[A]=0}function m(M){p(M,0)}function p(M,A){const R=r.newAttributes,P=r.enabledAttributes,I=r.attributeDivisors;R[M]=1,P[M]===0&&(i.enableVertexAttribArray(M),P[M]=1),I[M]!==A&&(i.vertexAttribDivisor(M,A),I[M]=A)}function v(){const M=r.newAttributes,A=r.enabledAttributes;for(let R=0,P=A.length;R<P;R++)A[R]!==M[R]&&(i.disableVertexAttribArray(R),A[R]=0)}function _(M,A,R,P,I,F,D){D===!0?i.vertexAttribIPointer(M,A,R,I,F):i.vertexAttribPointer(M,A,R,P,I,F)}function x(M,A,R,P){b();const I=P.attributes,F=R.getAttributes(),D=A.defaultAttributeValues;for(const O in F){const k=F[O];if(k.location>=0){let $=I[O];if($===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&($=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&($=M.instanceColor)),$!==void 0){const K=$.normalized,J=$.itemSize,fe=e.get($);if(fe===void 0)continue;const ae=fe.buffer,se=fe.type,Se=fe.bytesPerElement,X=se===i.INT||se===i.UNSIGNED_INT||$.gpuType===Cl;if($.isInterleavedBufferAttribute){const Z=$.data,pe=Z.stride,_e=$.offset;if(Z.isInstancedInterleavedBuffer){for(let le=0;le<k.locationSize;le++)p(k.location+le,Z.meshPerAttribute);M.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let le=0;le<k.locationSize;le++)m(k.location+le);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let le=0;le<k.locationSize;le++)_(k.location+le,J/k.locationSize,se,K,pe*Se,(_e+J/k.locationSize*le)*Se,X)}else{if($.isInstancedBufferAttribute){for(let Z=0;Z<k.locationSize;Z++)p(k.location+Z,$.meshPerAttribute);M.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Z=0;Z<k.locationSize;Z++)m(k.location+Z);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let Z=0;Z<k.locationSize;Z++)_(k.location+Z,J/k.locationSize,se,K,J*Se,J/k.locationSize*Z*Se,X)}}else if(D!==void 0){const K=D[O];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(k.location,K);break;case 3:i.vertexAttrib3fv(k.location,K);break;case 4:i.vertexAttrib4fv(k.location,K);break;default:i.vertexAttrib1fv(k.location,K)}}}}v()}function S(){E();for(const M in n){const A=n[M];for(const R in A){const P=A[R];for(const I in P)f(P[I].object),delete P[I];delete A[R]}delete n[M]}}function w(M){if(n[M.id]===void 0)return;const A=n[M.id];for(const R in A){const P=A[R];for(const I in P)f(P[I].object),delete P[I];delete A[R]}delete n[M.id]}function T(M){for(const A in n){const R=n[A];if(R[M.id]===void 0)continue;const P=R[M.id];for(const I in P)f(P[I].object),delete P[I];delete R[M.id]}}function E(){y(),a=!0,r!==s&&(r=s,c(r.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:y,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfProgram:T,initAttributes:b,enableAttribute:m,disableUnusedAttributes:v}}function nb(i,e,t){let n;function s(c){n=c}function r(c,f){i.drawArrays(n,c,f),t.update(f,n,1)}function a(c,f,h){h!==0&&(i.drawArraysInstanced(n,c,f,h),t.update(f,n,h))}function o(c,f,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,f,0,h);let d=0;for(let g=0;g<h;g++)d+=f[g];t.update(d,n,1)}function l(c,f,h,u){if(h===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],f[g],u[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,f,0,u,0,h);let g=0;for(let b=0;b<h;b++)g+=f[b]*u[b];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function ib(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(T){return!(T!==mn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){const E=T===$i&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==ci&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Hn&&!E)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const f=l(c);f!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);const h=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:b,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:S,maxSamples:w}}function sb(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new Bi,o=new Qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const d=h.length!==0||u||n!==0||s;return s=u,n=h.length,d},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=f(h,u,0)},this.setState=function(h,u,d){const g=h.clippingPlanes,b=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?f(null):c();else{const v=r?0:n,_=v*4;let x=p.clippingState||null;l.value=x,x=f(g,u,_,d);for(let S=0;S!==_;++S)x[S]=t[S];p.clippingState=x,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(h,u,d,g){const b=h!==null?h.length:0;let m=null;if(b!==0){if(m=l.value,g!==!0||m===null){const p=d+b*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,x=d;_!==b;++_,x+=4)a.copy(h[_]).applyMatrix4(v,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}function rb(i){let e=new WeakMap;function t(a,o){return o===Va?a.mapping=$s:o===Lc&&(a.mapping=Js),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Va||o===Lc)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new dm(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Vs=4,hf=[.125,.215,.35,.446,.526,.582],us=20,Jo=new fo,ff=new Ae;let Zo=null,Qo=0,ec=0,tc=!1;const ls=(1+Math.sqrt(5))/2,Is=1/ls,uf=[new N(-ls,Is,0),new N(ls,Is,0),new N(-Is,0,ls),new N(Is,0,ls),new N(0,ls,-Is),new N(0,ls,Is),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],ab=new N;class ll{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=ab}=r;Zo=this._renderer.getRenderTarget(),Qo=this._renderer.getActiveCubeFace(),ec=this._renderer.getActiveMipmapLevel(),tc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Zo,Qo,ec),this._renderer.xr.enabled=tc,e.scissorTest=!1,Ea(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===$s||e.mapping===Js?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Zo=this._renderer.getRenderTarget(),Qo=this._renderer.getActiveCubeFace(),ec=this._renderer.getActiveMipmapLevel(),tc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ot,minFilter:Ot,generateMipmaps:!1,type:$i,format:mn,colorSpace:tn,depthBuffer:!1},s=df(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=df(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ob(r)),this._blurMaterial=cb(r,e,t)}return s}_compileMaterial(e){const t=new ut(this._lodPlanes[0],e);this._renderer.compile(t,Jo)}_sceneToCubeUV(e,t,n,s,r){const l=new Zt(90,1,t,n),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(ff),h.toneMapping=qi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));const b=new Si({name:"PMREM.Background",side:fn,depthWrite:!1,depthTest:!1}),m=new ut(new qn,b);let p=!1;const v=e.background;v?v.isColor&&(b.color.copy(v),e.background=null,p=!0):(b.color.copy(ff),p=!0);for(let _=0;_<6;_++){const x=_%3;x===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[_],r.y,r.z)):x===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[_]));const S=this._cubeSize;Ea(s,x*S,_>2?S:0,S,S),h.setRenderTarget(s),p&&h.render(m,l),h.render(e,l)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=v}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===$s||e.mapping===Js;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=mf()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=pf());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new ut(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Ea(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Jo)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=uf[(s-r-1)%uf.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const f=3,h=new ut(this._lodPlanes[s],c),u=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*us-1),b=r/g,m=isFinite(r)?1+Math.floor(f*b):us;m>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${us}`);const p=[];let v=0;for(let T=0;T<us;++T){const E=T/b,y=Math.exp(-E*E/2);p.push(y),T===0?v+=y:T<m&&(v+=2*y)}for(let T=0;T<p.length;T++)p[T]=p[T]/v;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:_}=this;u.dTheta.value=g,u.mipInt.value=_-n;const x=this._sizeLods[s],S=3*x*(s>_-Vs?s-_+Vs:0),w=4*(this._cubeSize-x);Ea(t,S,w,3*x,2*x),l.setRenderTarget(t),l.render(h,Jo)}}function ob(i){const e=[],t=[],n=[];let s=i;const r=i-Vs+1+hf.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Vs?l=hf[a-i+Vs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),f=-c,h=1+c,u=[f,f,h,f,h,h,f,f,h,h,f,h],d=6,g=6,b=3,m=2,p=1,v=new Float32Array(b*g*d),_=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let w=0;w<d;w++){const T=w%3*2/3-1,E=w>2?0:-1,y=[T,E,0,T+2/3,E,0,T+2/3,E+1,0,T,E,0,T+2/3,E+1,0,T,E+1,0];v.set(y,b*g*w),_.set(u,m*g*w);const M=[w,w,w,w,w,w];x.set(M,p*g*w)}const S=new ct;S.setAttribute("position",new At(v,b)),S.setAttribute("uv",new At(_,m)),S.setAttribute("faceIndex",new At(x,p)),e.push(S),s>Vs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function df(i,e,t){const n=new Ri(i,e,t);return n.texture.mapping=so,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ea(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function cb(i,e,t){const n=new Float32Array(us),s=new N(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:sh(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function pf(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:sh(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function mf(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:sh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function sh(){return`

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
	`}function lb(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Va||l===Lc,f=l===$s||l===Js;if(c||f){let h=e.get(o);const u=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return t===null&&(t=new ll(i)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{const d=o.image;return c&&d&&d.height>0||f&&d&&s(d)?(t===null&&(t=new ll(i)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0;const c=6;for(let f=0;f<c;f++)o[f]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function hb(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Xr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function fb(i,e,t,n){const s={},r=new WeakMap;function a(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete s[u.id];const d=r.get(u);d&&(e.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(h,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function l(h){const u=h.attributes;for(const d in u)e.update(u[d],i.ARRAY_BUFFER)}function c(h){const u=[],d=h.index,g=h.attributes.position;let b=0;if(d!==null){const v=d.array;b=d.version;for(let _=0,x=v.length;_<x;_+=3){const S=v[_+0],w=v[_+1],T=v[_+2];u.push(S,w,w,T,T,S)}}else if(g!==void 0){const v=g.array;b=g.version;for(let _=0,x=v.length/3-1;_<x;_+=3){const S=_+0,w=_+1,T=_+2;u.push(S,w,w,T,T,S)}}else return;const m=new(wu(u)?Ru:Ol)(u,1);m.version=b;const p=r.get(h);p&&e.remove(p),r.set(h,m)}function f(h){const u=r.get(h);if(u){const d=h.index;d!==null&&u.version<d.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:f}}function ub(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),t.update(d,n,1)}function c(u,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,u*a,g),t.update(d,n,g))}function f(u,d,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];t.update(m,n,1)}function h(u,d,g,b){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)c(u[p]/a,d[p],b[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,u,0,b,0,g);let p=0;for(let v=0;v<g;v++)p+=d[v]*b[v];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=h}function db(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function pb(i,e,t){const n=new WeakMap,s=new ot;function r(a,o,l){const c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=f!==void 0?f.length:0;let u=n.get(o);if(u===void 0||u.count!==h){let y=function(){T.dispose(),n.delete(o),o.removeEventListener("dispose",y)};u!==void 0&&u.texture.dispose();const d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],v=o.morphAttributes.color||[];let _=0;d===!0&&(_=1),g===!0&&(_=2),b===!0&&(_=3);let x=o.attributes.position.count*_,S=1;x>e.maxTextureSize&&(S=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);const w=new Float32Array(x*S*4*h),T=new Eu(w,x,S,h);T.type=Hn,T.needsUpdate=!0;const E=_*4;for(let M=0;M<h;M++){const A=m[M],R=p[M],P=v[M],I=x*S*4*M;for(let F=0;F<A.count;F++){const D=F*E;d===!0&&(s.fromBufferAttribute(A,F),w[I+D+0]=s.x,w[I+D+1]=s.y,w[I+D+2]=s.z,w[I+D+3]=0),g===!0&&(s.fromBufferAttribute(R,F),w[I+D+4]=s.x,w[I+D+5]=s.y,w[I+D+6]=s.z,w[I+D+7]=0),b===!0&&(s.fromBufferAttribute(P,F),w[I+D+8]=s.x,w[I+D+9]=s.y,w[I+D+10]=s.z,w[I+D+11]=P.itemSize===4?s.w:1)}}u={count:h,texture:T,size:new Te(x,S)},n.set(o,u),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let b=0;b<c.length;b++)d+=c[b];const g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function mb(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,f=l.geometry,h=e.get(l,f);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Gu=new Gt,gf=new Yl(1,1),Wu=new Eu,Xu=new Yp,ju=new Lu,bf=[],vf=[],xf=new Float32Array(16),_f=new Float32Array(9),yf=new Float32Array(4);function hr(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=bf[s];if(r===void 0&&(r=new Float32Array(s),bf[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Xt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function uo(i,e){let t=vf[e];t===void 0&&(t=new Int32Array(e),vf[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function gb(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function bb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2fv(this.addr,e),Xt(t,e)}}function vb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Wt(t,e))return;i.uniform3fv(this.addr,e),Xt(t,e)}}function xb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4fv(this.addr,e),Xt(t,e)}}function _b(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;yf.set(n),i.uniformMatrix2fv(this.addr,!1,yf),Xt(t,n)}}function yb(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;_f.set(n),i.uniformMatrix3fv(this.addr,!1,_f),Xt(t,n)}}function Mb(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;xf.set(n),i.uniformMatrix4fv(this.addr,!1,xf),Xt(t,n)}}function Sb(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function wb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2iv(this.addr,e),Xt(t,e)}}function Eb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3iv(this.addr,e),Xt(t,e)}}function Tb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4iv(this.addr,e),Xt(t,e)}}function Ab(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Rb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2uiv(this.addr,e),Xt(t,e)}}function Cb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3uiv(this.addr,e),Xt(t,e)}}function Pb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4uiv(this.addr,e),Xt(t,e)}}function Lb(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(gf.compareFunction=Su,r=gf):r=Gu,t.setTexture2D(e||r,s)}function Db(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Xu,s)}function Ib(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||ju,s)}function Ub(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Wu,s)}function Nb(i){switch(i){case 5126:return gb;case 35664:return bb;case 35665:return vb;case 35666:return xb;case 35674:return _b;case 35675:return yb;case 35676:return Mb;case 5124:case 35670:return Sb;case 35667:case 35671:return wb;case 35668:case 35672:return Eb;case 35669:case 35673:return Tb;case 5125:return Ab;case 36294:return Rb;case 36295:return Cb;case 36296:return Pb;case 35678:case 36198:case 36298:case 36306:case 35682:return Lb;case 35679:case 36299:case 36307:return Db;case 35680:case 36300:case 36308:case 36293:return Ib;case 36289:case 36303:case 36311:case 36292:return Ub}}function Fb(i,e){i.uniform1fv(this.addr,e)}function kb(i,e){const t=hr(e,this.size,2);i.uniform2fv(this.addr,t)}function Ob(i,e){const t=hr(e,this.size,3);i.uniform3fv(this.addr,t)}function zb(i,e){const t=hr(e,this.size,4);i.uniform4fv(this.addr,t)}function Bb(i,e){const t=hr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Hb(i,e){const t=hr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Vb(i,e){const t=hr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Gb(i,e){i.uniform1iv(this.addr,e)}function Wb(i,e){i.uniform2iv(this.addr,e)}function Xb(i,e){i.uniform3iv(this.addr,e)}function jb(i,e){i.uniform4iv(this.addr,e)}function qb(i,e){i.uniform1uiv(this.addr,e)}function Yb(i,e){i.uniform2uiv(this.addr,e)}function Kb(i,e){i.uniform3uiv(this.addr,e)}function $b(i,e){i.uniform4uiv(this.addr,e)}function Jb(i,e,t){const n=this.cache,s=e.length,r=uo(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Gu,r[a])}function Zb(i,e,t){const n=this.cache,s=e.length,r=uo(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Xu,r[a])}function Qb(i,e,t){const n=this.cache,s=e.length,r=uo(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||ju,r[a])}function ev(i,e,t){const n=this.cache,s=e.length,r=uo(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Wu,r[a])}function tv(i){switch(i){case 5126:return Fb;case 35664:return kb;case 35665:return Ob;case 35666:return zb;case 35674:return Bb;case 35675:return Hb;case 35676:return Vb;case 5124:case 35670:return Gb;case 35667:case 35671:return Wb;case 35668:case 35672:return Xb;case 35669:case 35673:return jb;case 5125:return qb;case 36294:return Yb;case 36295:return Kb;case 36296:return $b;case 35678:case 36198:case 36298:case 36306:case 35682:return Jb;case 35679:case 36299:case 36307:return Zb;case 35680:case 36300:case 36308:case 36293:return Qb;case 36289:case 36303:case 36311:case 36292:return ev}}class nv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Nb(t.type)}}class iv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=tv(t.type)}}class sv{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const nc=/(\w+)(\])?(\[|\.)?/g;function Mf(i,e){i.seq.push(e),i.map[e.id]=e}function rv(i,e,t){const n=i.name,s=n.length;for(nc.lastIndex=0;;){const r=nc.exec(n),a=nc.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Mf(t,c===void 0?new nv(o,i,e):new iv(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new sv(o),Mf(t,h)),t=h}}}class ka{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);rv(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function Sf(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const av=37297;let ov=0;function cv(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const wf=new Qe;function lv(i){at._getMatrix(wf,at.workingColorSpace,i);const e=`mat3( ${wf.elements.map(t=>t.toFixed(4))} )`;switch(at.getTransfer(i)){case Wa:return[e,"LinearTransferOETF"];case xt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Ef(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+cv(i.getShaderSource(e),o)}else return r}function hv(i,e){const t=lv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function fv(i,e){let t;switch(e){case ap:t="Linear";break;case op:t="Reinhard";break;case cp:t="Cineon";break;case uu:t="ACESFilmic";break;case hp:t="AgX";break;case fp:t="Neutral";break;case lp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ta=new N;function uv(){at.getLuminanceCoefficients(Ta);const i=Ta.x.toFixed(4),e=Ta.y.toFixed(4),t=Ta.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function dv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Er).join(`
`)}function pv(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function mv(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Er(i){return i!==""}function Tf(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Af(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const gv=/^[ \t]*#include +<([\w\d./]+)>/gm;function hl(i){return i.replace(gv,vv)}const bv=new Map;function vv(i,e){let t=et[e];if(t===void 0){const n=bv.get(e);if(n!==void 0)t=et[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return hl(t)}const xv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rf(i){return i.replace(xv,_v)}function _v(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Cf(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function yv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===hu?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===fu?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===xi&&(e="SHADOWMAP_TYPE_VSM"),e}function Mv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case $s:case Js:e="ENVMAP_TYPE_CUBE";break;case so:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Sv(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Js&&(e="ENVMAP_MODE_REFRACTION"),e}function wv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Rl:e="ENVMAP_BLENDING_MULTIPLY";break;case sp:e="ENVMAP_BLENDING_MIX";break;case rp:e="ENVMAP_BLENDING_ADD";break}return e}function Ev(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Tv(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=yv(t),c=Mv(t),f=Sv(t),h=wv(t),u=Ev(t),d=dv(t),g=pv(r),b=s.createProgram();let m,p,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Er).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Er).join(`
`),p.length>0&&(p+=`
`)):(m=[Cf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Er).join(`
`),p=[Cf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+f:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==qi?"#define TONE_MAPPING":"",t.toneMapping!==qi?et.tonemapping_pars_fragment:"",t.toneMapping!==qi?fv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",et.colorspace_pars_fragment,hv("linearToOutputTexel",t.outputColorSpace),uv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Er).join(`
`)),a=hl(a),a=Tf(a,t),a=Af(a,t),o=hl(o),o=Tf(o,t),o=Af(o,t),a=Rf(a),o=Rf(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Sh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Sh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const _=v+m+a,x=v+p+o,S=Sf(s,s.VERTEX_SHADER,_),w=Sf(s,s.FRAGMENT_SHADER,x);s.attachShader(b,S),s.attachShader(b,w),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function T(A){if(i.debug.checkShaderErrors){const R=s.getProgramInfoLog(b)||"",P=s.getShaderInfoLog(S)||"",I=s.getShaderInfoLog(w)||"",F=R.trim(),D=P.trim(),O=I.trim();let k=!0,$=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,S,w);else{const K=Ef(s,S,"vertex"),J=Ef(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+F+`
`+K+`
`+J)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(D===""||O==="")&&($=!1);$&&(A.diagnostics={runnable:k,programLog:F,vertexShader:{log:D,prefix:m},fragmentShader:{log:O,prefix:p}})}s.deleteShader(S),s.deleteShader(w),E=new ka(s,b),y=mv(s,b)}let E;this.getUniforms=function(){return E===void 0&&T(this),E};let y;this.getAttributes=function(){return y===void 0&&T(this),y};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(b,av)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ov++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=S,this.fragmentShader=w,this}let Av=0;class Rv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Cv(e),t.set(e,n)),n}}class Cv{constructor(e){this.id=Av++,this.code=e,this.usedTimes=0}}function Pv(i,e,t,n,s,r,a){const o=new Tu,l=new Rv,c=new Set,f=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures;let d=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(y){return c.add(y),y===0?"uv":`uv${y}`}function m(y,M,A,R,P){const I=R.fog,F=P.geometry,D=y.isMeshStandardMaterial?R.environment:null,O=(y.isMeshStandardMaterial?t:e).get(y.envMap||D),k=O&&O.mapping===so?O.image.height:null,$=g[y.type];y.precision!==null&&(d=s.getMaxPrecision(y.precision),d!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",d,"instead."));const K=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,J=K!==void 0?K.length:0;let fe=0;F.morphAttributes.position!==void 0&&(fe=1),F.morphAttributes.normal!==void 0&&(fe=2),F.morphAttributes.color!==void 0&&(fe=3);let ae,se,Se,X;if($){const dt=ti[$];ae=dt.vertexShader,se=dt.fragmentShader}else ae=y.vertexShader,se=y.fragmentShader,l.update(y),Se=l.getVertexShaderID(y),X=l.getFragmentShaderID(y);const Z=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),_e=P.isInstancedMesh===!0,le=P.isBatchedMesh===!0,Pe=!!y.map,ze=!!y.matcap,z=!!O,Ce=!!y.aoMap,ne=!!y.lightMap,ie=!!y.bumpMap,re=!!y.normalMap,Xe=!!y.displacementMap,me=!!y.emissiveMap,we=!!y.metalnessMap,ge=!!y.roughnessMap,Ze=y.anisotropy>0,U=y.clearcoat>0,C=y.dispersion>0,G=y.iridescence>0,Y=y.sheen>0,Q=y.transmission>0,W=Ze&&!!y.anisotropyMap,be=U&&!!y.clearcoatMap,oe=U&&!!y.clearcoatNormalMap,ve=U&&!!y.clearcoatRoughnessMap,Re=G&&!!y.iridescenceMap,ee=G&&!!y.iridescenceThicknessMap,ce=Y&&!!y.sheenColorMap,Oe=Y&&!!y.sheenRoughnessMap,Ue=!!y.specularMap,ye=!!y.specularColorMap,je=!!y.specularIntensityMap,B=Q&&!!y.transmissionMap,de=Q&&!!y.thicknessMap,xe=!!y.gradientMap,De=!!y.alphaMap,he=y.alphaTest>0,te=!!y.alphaHash,Ne=!!y.extensions;let Ye=qi;y.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Ye=i.toneMapping);const St={shaderID:$,shaderType:y.type,shaderName:y.name,vertexShader:ae,fragmentShader:se,defines:y.defines,customVertexShaderID:Se,customFragmentShaderID:X,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:d,batching:le,batchingColor:le&&P._colorsTexture!==null,instancing:_e,instancingColor:_e&&P.instanceColor!==null,instancingMorph:_e&&P.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:Z===null?i.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:tn,alphaToCoverage:!!y.alphaToCoverage,map:Pe,matcap:ze,envMap:z,envMapMode:z&&O.mapping,envMapCubeUVHeight:k,aoMap:Ce,lightMap:ne,bumpMap:ie,normalMap:re,displacementMap:u&&Xe,emissiveMap:me,normalMapObjectSpace:re&&y.normalMapType===bp,normalMapTangentSpace:re&&y.normalMapType===Nl,metalnessMap:we,roughnessMap:ge,anisotropy:Ze,anisotropyMap:W,clearcoat:U,clearcoatMap:be,clearcoatNormalMap:oe,clearcoatRoughnessMap:ve,dispersion:C,iridescence:G,iridescenceMap:Re,iridescenceThicknessMap:ee,sheen:Y,sheenColorMap:ce,sheenRoughnessMap:Oe,specularMap:Ue,specularColorMap:ye,specularIntensityMap:je,transmission:Q,transmissionMap:B,thicknessMap:de,gradientMap:xe,opaque:y.transparent===!1&&y.blending===Gs&&y.alphaToCoverage===!1,alphaMap:De,alphaTest:he,alphaHash:te,combine:y.combine,mapUv:Pe&&b(y.map.channel),aoMapUv:Ce&&b(y.aoMap.channel),lightMapUv:ne&&b(y.lightMap.channel),bumpMapUv:ie&&b(y.bumpMap.channel),normalMapUv:re&&b(y.normalMap.channel),displacementMapUv:Xe&&b(y.displacementMap.channel),emissiveMapUv:me&&b(y.emissiveMap.channel),metalnessMapUv:we&&b(y.metalnessMap.channel),roughnessMapUv:ge&&b(y.roughnessMap.channel),anisotropyMapUv:W&&b(y.anisotropyMap.channel),clearcoatMapUv:be&&b(y.clearcoatMap.channel),clearcoatNormalMapUv:oe&&b(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&b(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Re&&b(y.iridescenceMap.channel),iridescenceThicknessMapUv:ee&&b(y.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&b(y.sheenColorMap.channel),sheenRoughnessMapUv:Oe&&b(y.sheenRoughnessMap.channel),specularMapUv:Ue&&b(y.specularMap.channel),specularColorMapUv:ye&&b(y.specularColorMap.channel),specularIntensityMapUv:je&&b(y.specularIntensityMap.channel),transmissionMapUv:B&&b(y.transmissionMap.channel),thicknessMapUv:de&&b(y.thicknessMap.channel),alphaMapUv:De&&b(y.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(re||Ze),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!F.attributes.uv&&(Pe||De),fog:!!I,useFog:y.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:y.flatShading===!0&&y.wireframe===!1,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:pe,skinning:P.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:fe,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ye,decodeVideoTexture:Pe&&y.map.isVideoTexture===!0&&at.getTransfer(y.map.colorSpace)===xt,decodeVideoTextureEmissive:me&&y.emissiveMap.isVideoTexture===!0&&at.getTransfer(y.emissiveMap.colorSpace)===xt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===kt,flipSided:y.side===fn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Ne&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ne&&y.extensions.multiDraw===!0||le)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return St.vertexUv1s=c.has(1),St.vertexUv2s=c.has(2),St.vertexUv3s=c.has(3),c.clear(),St}function p(y){const M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(const A in y.defines)M.push(A),M.push(y.defines[A]);return y.isRawShaderMaterial===!1&&(v(M,y),_(M,y),M.push(i.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function v(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function _(y,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),M.gradientMap&&o.enable(22),y.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),y.push(o.mask)}function x(y){const M=g[y.type];let A;if(M){const R=ti[M];A=zl.clone(R.uniforms)}else A=y.uniforms;return A}function S(y,M){let A;for(let R=0,P=f.length;R<P;R++){const I=f[R];if(I.cacheKey===M){A=I,++A.usedTimes;break}}return A===void 0&&(A=new Tv(i,M,y,r),f.push(A)),A}function w(y){if(--y.usedTimes===0){const M=f.indexOf(y);f[M]=f[f.length-1],f.pop(),y.destroy()}}function T(y){l.remove(y)}function E(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:S,releaseProgram:w,releaseShaderCache:T,programs:f,dispose:E}}function Lv(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Dv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Pf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Lf(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,u,d,g,b,m){let p=i[e];return p===void 0?(p={id:h.id,object:h,geometry:u,material:d,groupOrder:g,renderOrder:h.renderOrder,z:b,group:m},i[e]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=d,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=b,p.group=m),e++,p}function o(h,u,d,g,b,m){const p=a(h,u,d,g,b,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):t.push(p)}function l(h,u,d,g,b,m){const p=a(h,u,d,g,b,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):t.unshift(p)}function c(h,u){t.length>1&&t.sort(h||Dv),n.length>1&&n.sort(u||Pf),s.length>1&&s.sort(u||Pf)}function f(){for(let h=e,u=i.length;h<u;h++){const d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:f,sort:c}}function Iv(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new Lf,i.set(n,[a])):s>=r.length?(a=new Lf,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Uv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new N,color:new Ae};break;case"SpotLight":t={position:new N,direction:new N,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new N,halfWidth:new N,halfHeight:new N};break}return i[e.id]=t,t}}}function Nv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Fv=0;function kv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Ov(i){const e=new Uv,t=Nv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);const s=new N,r=new Ge,a=new Ge;function o(c){let f=0,h=0,u=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let d=0,g=0,b=0,m=0,p=0,v=0,_=0,x=0,S=0,w=0,T=0;c.sort(kv);for(let y=0,M=c.length;y<M;y++){const A=c[y],R=A.color,P=A.intensity,I=A.distance,F=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)f+=R.r*P,h+=R.g*P,u+=R.b*P;else if(A.isLightProbe){for(let D=0;D<9;D++)n.probe[D].addScaledVector(A.sh.coefficients[D],P);T++}else if(A.isDirectionalLight){const D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const O=A.shadow,k=t.get(A);k.shadowIntensity=O.intensity,k.shadowBias=O.bias,k.shadowNormalBias=O.normalBias,k.shadowRadius=O.radius,k.shadowMapSize=O.mapSize,n.directionalShadow[d]=k,n.directionalShadowMap[d]=F,n.directionalShadowMatrix[d]=A.shadow.matrix,v++}n.directional[d]=D,d++}else if(A.isSpotLight){const D=e.get(A);D.position.setFromMatrixPosition(A.matrixWorld),D.color.copy(R).multiplyScalar(P),D.distance=I,D.coneCos=Math.cos(A.angle),D.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),D.decay=A.decay,n.spot[b]=D;const O=A.shadow;if(A.map&&(n.spotLightMap[S]=A.map,S++,O.updateMatrices(A),A.castShadow&&w++),n.spotLightMatrix[b]=O.matrix,A.castShadow){const k=t.get(A);k.shadowIntensity=O.intensity,k.shadowBias=O.bias,k.shadowNormalBias=O.normalBias,k.shadowRadius=O.radius,k.shadowMapSize=O.mapSize,n.spotShadow[b]=k,n.spotShadowMap[b]=F,x++}b++}else if(A.isRectAreaLight){const D=e.get(A);D.color.copy(R).multiplyScalar(P),D.halfWidth.set(A.width*.5,0,0),D.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=D,m++}else if(A.isPointLight){const D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),D.distance=A.distance,D.decay=A.decay,A.castShadow){const O=A.shadow,k=t.get(A);k.shadowIntensity=O.intensity,k.shadowBias=O.bias,k.shadowNormalBias=O.normalBias,k.shadowRadius=O.radius,k.shadowMapSize=O.mapSize,k.shadowCameraNear=O.camera.near,k.shadowCameraFar=O.camera.far,n.pointShadow[g]=k,n.pointShadowMap[g]=F,n.pointShadowMatrix[g]=A.shadow.matrix,_++}n.point[g]=D,g++}else if(A.isHemisphereLight){const D=e.get(A);D.skyColor.copy(A.color).multiplyScalar(P),D.groundColor.copy(A.groundColor).multiplyScalar(P),n.hemi[p]=D,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Me.LTC_FLOAT_1,n.rectAreaLTC2=Me.LTC_FLOAT_2):(n.rectAreaLTC1=Me.LTC_HALF_1,n.rectAreaLTC2=Me.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=h,n.ambient[2]=u;const E=n.hash;(E.directionalLength!==d||E.pointLength!==g||E.spotLength!==b||E.rectAreaLength!==m||E.hemiLength!==p||E.numDirectionalShadows!==v||E.numPointShadows!==_||E.numSpotShadows!==x||E.numSpotMaps!==S||E.numLightProbes!==T)&&(n.directional.length=d,n.spot.length=b,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+S-w,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=T,E.directionalLength=d,E.pointLength=g,E.spotLength=b,E.rectAreaLength=m,E.hemiLength=p,E.numDirectionalShadows=v,E.numPointShadows=_,E.numSpotShadows=x,E.numSpotMaps=S,E.numLightProbes=T,n.version=Fv++)}function l(c,f){let h=0,u=0,d=0,g=0,b=0;const m=f.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){const _=c[p];if(_.isDirectionalLight){const x=n.directional[h];x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(_.isSpotLight){const x=n.spot[d];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),d++}else if(_.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){const x=n.point[u];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),u++}else if(_.isHemisphereLight){const x=n.hemi[b];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(m),b++}}}return{setup:o,setupView:l,state:n}}function Df(i){const e=new Ov(i),t=[],n=[];function s(f){c.camera=f,t.length=0,n.length=0}function r(f){t.push(f)}function a(f){n.push(f)}function o(){e.setup(t)}function l(f){e.setupView(t,f)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function zv(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Df(i),e.set(s,[o])):r>=a.length?(o=new Df(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Bv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Hv=`uniform sampler2D shadow_pass;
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
}`;function Vv(i,e,t){let n=new Gl;const s=new Te,r=new Te,a=new ot,o=new Bm({depthPacking:gp}),l=new Hm,c={},f=t.maxTextureSize,h={[oi]:fn,[fn]:oi,[kt]:kt},u=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Te},radius:{value:4}},vertexShader:Bv,fragmentShader:Hv}),d=u.clone();d.defines.HORIZONTAL_PASS=1;const g=new ct;g.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const b=new ut(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hu;let p=this.type;this.render=function(w,T,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const y=i.getRenderTarget(),M=i.getActiveCubeFace(),A=i.getActiveMipmapLevel(),R=i.state;R.setBlending(ji),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const P=p!==xi&&this.type===xi,I=p===xi&&this.type!==xi;for(let F=0,D=w.length;F<D;F++){const O=w[F],k=O.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const $=k.getFrameExtents();if(s.multiply($),r.copy(k.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/$.x),s.x=r.x*$.x,k.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/$.y),s.y=r.y*$.y,k.mapSize.y=r.y)),k.map===null||P===!0||I===!0){const J=this.type!==xi?{minFilter:Yt,magFilter:Yt}:{};k.map!==null&&k.map.dispose(),k.map=new Ri(s.x,s.y,J),k.map.texture.name=O.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();const K=k.getViewportCount();for(let J=0;J<K;J++){const fe=k.getViewport(J);a.set(r.x*fe.x,r.y*fe.y,r.x*fe.z,r.y*fe.w),R.viewport(a),k.updateMatrices(O,J),n=k.getFrustum(),x(T,E,k.camera,O,this.type)}k.isPointLightShadow!==!0&&this.type===xi&&v(k,E),k.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(y,M,A)};function v(w,T){const E=e.update(b);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Ri(s.x,s.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(T,null,E,u,b,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(T,null,E,d,b,null)}function _(w,T,E,y){let M=null;const A=E.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(A!==void 0)M=A;else if(M=E.isPointLight===!0?l:o,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const R=M.uuid,P=T.uuid;let I=c[R];I===void 0&&(I={},c[R]=I);let F=I[P];F===void 0&&(F=M.clone(),I[P]=F,T.addEventListener("dispose",S)),M=F}if(M.visible=T.visible,M.wireframe=T.wireframe,y===xi?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:h[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,E.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const R=i.properties.get(M);R.light=E}return M}function x(w,T,E,y,M){if(w.visible===!1)return;if(w.layers.test(T.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===xi)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,w.matrixWorld);const P=e.update(w),I=w.material;if(Array.isArray(I)){const F=P.groups;for(let D=0,O=F.length;D<O;D++){const k=F[D],$=I[k.materialIndex];if($&&$.visible){const K=_(w,$,y,M);w.onBeforeShadow(i,w,T,E,P,K,k),i.renderBufferDirect(E,null,P,K,w,k),w.onAfterShadow(i,w,T,E,P,K,k)}}}else if(I.visible){const F=_(w,I,y,M);w.onBeforeShadow(i,w,T,E,P,F,null),i.renderBufferDirect(E,null,P,F,w,null),w.onAfterShadow(i,w,T,E,P,F,null)}}const R=w.children;for(let P=0,I=R.length;P<I;P++)x(R[P],T,E,y,M)}function S(w){w.target.removeEventListener("dispose",S);for(const E in c){const y=c[E],M=w.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}const Gv={[wc]:Ec,[Tc]:Cc,[Ac]:Pc,[Ks]:Rc,[Ec]:wc,[Cc]:Tc,[Pc]:Ac,[Rc]:Ks};function Wv(i,e){function t(){let B=!1;const de=new ot;let xe=null;const De=new ot(0,0,0,0);return{setMask:function(he){xe!==he&&!B&&(i.colorMask(he,he,he,he),xe=he)},setLocked:function(he){B=he},setClear:function(he,te,Ne,Ye,St){St===!0&&(he*=Ye,te*=Ye,Ne*=Ye),de.set(he,te,Ne,Ye),De.equals(de)===!1&&(i.clearColor(he,te,Ne,Ye),De.copy(de))},reset:function(){B=!1,xe=null,De.set(-1,0,0,0)}}}function n(){let B=!1,de=!1,xe=null,De=null,he=null;return{setReversed:function(te){if(de!==te){const Ne=e.get("EXT_clip_control");te?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT),de=te;const Ye=he;he=null,this.setClear(Ye)}},getReversed:function(){return de},setTest:function(te){te?Z(i.DEPTH_TEST):pe(i.DEPTH_TEST)},setMask:function(te){xe!==te&&!B&&(i.depthMask(te),xe=te)},setFunc:function(te){if(de&&(te=Gv[te]),De!==te){switch(te){case wc:i.depthFunc(i.NEVER);break;case Ec:i.depthFunc(i.ALWAYS);break;case Tc:i.depthFunc(i.LESS);break;case Ks:i.depthFunc(i.LEQUAL);break;case Ac:i.depthFunc(i.EQUAL);break;case Rc:i.depthFunc(i.GEQUAL);break;case Cc:i.depthFunc(i.GREATER);break;case Pc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}De=te}},setLocked:function(te){B=te},setClear:function(te){he!==te&&(de&&(te=1-te),i.clearDepth(te),he=te)},reset:function(){B=!1,xe=null,De=null,he=null,de=!1}}}function s(){let B=!1,de=null,xe=null,De=null,he=null,te=null,Ne=null,Ye=null,St=null;return{setTest:function(dt){B||(dt?Z(i.STENCIL_TEST):pe(i.STENCIL_TEST))},setMask:function(dt){de!==dt&&!B&&(i.stencilMask(dt),de=dt)},setFunc:function(dt,hi,$n){(xe!==dt||De!==hi||he!==$n)&&(i.stencilFunc(dt,hi,$n),xe=dt,De=hi,he=$n)},setOp:function(dt,hi,$n){(te!==dt||Ne!==hi||Ye!==$n)&&(i.stencilOp(dt,hi,$n),te=dt,Ne=hi,Ye=$n)},setLocked:function(dt){B=dt},setClear:function(dt){St!==dt&&(i.clearStencil(dt),St=dt)},reset:function(){B=!1,de=null,xe=null,De=null,he=null,te=null,Ne=null,Ye=null,St=null}}}const r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let f={},h={},u=new WeakMap,d=[],g=null,b=!1,m=null,p=null,v=null,_=null,x=null,S=null,w=null,T=new Ae(0,0,0),E=0,y=!1,M=null,A=null,R=null,P=null,I=null;const F=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let D=!1,O=0;const k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(k)[1]),D=O>=1):k.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),D=O>=2);let $=null,K={};const J=i.getParameter(i.SCISSOR_BOX),fe=i.getParameter(i.VIEWPORT),ae=new ot().fromArray(J),se=new ot().fromArray(fe);function Se(B,de,xe,De){const he=new Uint8Array(4),te=i.createTexture();i.bindTexture(B,te),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ne=0;Ne<xe;Ne++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(de,0,i.RGBA,1,1,De,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D(de+Ne,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return te}const X={};X[i.TEXTURE_2D]=Se(i.TEXTURE_2D,i.TEXTURE_2D,1),X[i.TEXTURE_CUBE_MAP]=Se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[i.TEXTURE_2D_ARRAY]=Se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),X[i.TEXTURE_3D]=Se(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(i.DEPTH_TEST),a.setFunc(Ks),ie(!1),re(ph),Z(i.CULL_FACE),Ce(ji);function Z(B){f[B]!==!0&&(i.enable(B),f[B]=!0)}function pe(B){f[B]!==!1&&(i.disable(B),f[B]=!1)}function _e(B,de){return h[B]!==de?(i.bindFramebuffer(B,de),h[B]=de,B===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=de),B===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=de),!0):!1}function le(B,de){let xe=d,De=!1;if(B){xe=u.get(de),xe===void 0&&(xe=[],u.set(de,xe));const he=B.textures;if(xe.length!==he.length||xe[0]!==i.COLOR_ATTACHMENT0){for(let te=0,Ne=he.length;te<Ne;te++)xe[te]=i.COLOR_ATTACHMENT0+te;xe.length=he.length,De=!0}}else xe[0]!==i.BACK&&(xe[0]=i.BACK,De=!0);De&&i.drawBuffers(xe)}function Pe(B){return g!==B?(i.useProgram(B),g=B,!0):!1}const ze={[fs]:i.FUNC_ADD,[Hd]:i.FUNC_SUBTRACT,[Vd]:i.FUNC_REVERSE_SUBTRACT};ze[Gd]=i.MIN,ze[Wd]=i.MAX;const z={[Xd]:i.ZERO,[jd]:i.ONE,[qd]:i.SRC_COLOR,[Mc]:i.SRC_ALPHA,[Qd]:i.SRC_ALPHA_SATURATE,[Jd]:i.DST_COLOR,[Kd]:i.DST_ALPHA,[Yd]:i.ONE_MINUS_SRC_COLOR,[Sc]:i.ONE_MINUS_SRC_ALPHA,[Zd]:i.ONE_MINUS_DST_COLOR,[$d]:i.ONE_MINUS_DST_ALPHA,[ep]:i.CONSTANT_COLOR,[tp]:i.ONE_MINUS_CONSTANT_COLOR,[np]:i.CONSTANT_ALPHA,[ip]:i.ONE_MINUS_CONSTANT_ALPHA};function Ce(B,de,xe,De,he,te,Ne,Ye,St,dt){if(B===ji){b===!0&&(pe(i.BLEND),b=!1);return}if(b===!1&&(Z(i.BLEND),b=!0),B!==Bd){if(B!==m||dt!==y){if((p!==fs||x!==fs)&&(i.blendEquation(i.FUNC_ADD),p=fs,x=fs),dt)switch(B){case Gs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mh:i.blendFunc(i.ONE,i.ONE);break;case gh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case Gs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mh:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case gh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}v=null,_=null,S=null,w=null,T.set(0,0,0),E=0,m=B,y=dt}return}he=he||de,te=te||xe,Ne=Ne||De,(de!==p||he!==x)&&(i.blendEquationSeparate(ze[de],ze[he]),p=de,x=he),(xe!==v||De!==_||te!==S||Ne!==w)&&(i.blendFuncSeparate(z[xe],z[De],z[te],z[Ne]),v=xe,_=De,S=te,w=Ne),(Ye.equals(T)===!1||St!==E)&&(i.blendColor(Ye.r,Ye.g,Ye.b,St),T.copy(Ye),E=St),m=B,y=!1}function ne(B,de){B.side===kt?pe(i.CULL_FACE):Z(i.CULL_FACE);let xe=B.side===fn;de&&(xe=!xe),ie(xe),B.blending===Gs&&B.transparent===!1?Ce(ji):Ce(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),a.setFunc(B.depthFunc),a.setTest(B.depthTest),a.setMask(B.depthWrite),r.setMask(B.colorWrite);const De=B.stencilWrite;o.setTest(De),De&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),me(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?Z(i.SAMPLE_ALPHA_TO_COVERAGE):pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function ie(B){M!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),M=B)}function re(B){B!==Od?(Z(i.CULL_FACE),B!==A&&(B===ph?i.cullFace(i.BACK):B===zd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):pe(i.CULL_FACE),A=B}function Xe(B){B!==R&&(D&&i.lineWidth(B),R=B)}function me(B,de,xe){B?(Z(i.POLYGON_OFFSET_FILL),(P!==de||I!==xe)&&(i.polygonOffset(de,xe),P=de,I=xe)):pe(i.POLYGON_OFFSET_FILL)}function we(B){B?Z(i.SCISSOR_TEST):pe(i.SCISSOR_TEST)}function ge(B){B===void 0&&(B=i.TEXTURE0+F-1),$!==B&&(i.activeTexture(B),$=B)}function Ze(B,de,xe){xe===void 0&&($===null?xe=i.TEXTURE0+F-1:xe=$);let De=K[xe];De===void 0&&(De={type:void 0,texture:void 0},K[xe]=De),(De.type!==B||De.texture!==de)&&($!==xe&&(i.activeTexture(xe),$=xe),i.bindTexture(B,de||X[B]),De.type=B,De.texture=de)}function U(){const B=K[$];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function C(){try{i.compressedTexImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function G(){try{i.compressedTexImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Y(){try{i.texSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Q(){try{i.texSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function W(){try{i.compressedTexSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function be(){try{i.compressedTexSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function oe(){try{i.texStorage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ve(){try{i.texStorage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Re(){try{i.texImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ee(){try{i.texImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ce(B){ae.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),ae.copy(B))}function Oe(B){se.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),se.copy(B))}function Ue(B,de){let xe=c.get(de);xe===void 0&&(xe=new WeakMap,c.set(de,xe));let De=xe.get(B);De===void 0&&(De=i.getUniformBlockIndex(de,B.name),xe.set(B,De))}function ye(B,de){const De=c.get(de).get(B);l.get(de)!==De&&(i.uniformBlockBinding(de,De,B.__bindingPointIndex),l.set(de,De))}function je(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},$=null,K={},h={},u=new WeakMap,d=[],g=null,b=!1,m=null,p=null,v=null,_=null,x=null,S=null,w=null,T=new Ae(0,0,0),E=0,y=!1,M=null,A=null,R=null,P=null,I=null,ae.set(0,0,i.canvas.width,i.canvas.height),se.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Z,disable:pe,bindFramebuffer:_e,drawBuffers:le,useProgram:Pe,setBlending:Ce,setMaterial:ne,setFlipSided:ie,setCullFace:re,setLineWidth:Xe,setPolygonOffset:me,setScissorTest:we,activeTexture:ge,bindTexture:Ze,unbindTexture:U,compressedTexImage2D:C,compressedTexImage3D:G,texImage2D:Re,texImage3D:ee,updateUBOMapping:Ue,uniformBlockBinding:ye,texStorage2D:oe,texStorage3D:ve,texSubImage2D:Y,texSubImage3D:Q,compressedTexSubImage2D:W,compressedTexSubImage3D:be,scissor:ce,viewport:Oe,reset:je}}function Xv(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Te,f=new WeakMap;let h;const u=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(U,C){return d?new OffscreenCanvas(U,C):Wr("canvas")}function b(U,C,G){let Y=1;const Q=Ze(U);if((Q.width>G||Q.height>G)&&(Y=G/Math.max(Q.width,Q.height)),Y<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){const W=Math.floor(Y*Q.width),be=Math.floor(Y*Q.height);h===void 0&&(h=g(W,be));const oe=C?g(W,be):h;return oe.width=W,oe.height=be,oe.getContext("2d").drawImage(U,0,0,W,be),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+W+"x"+be+")."),oe}else return"data"in U&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),U;return U}function m(U){return U.generateMipmaps}function p(U){i.generateMipmap(U)}function v(U){return U.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?i.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(U,C,G,Y,Q=!1){if(U!==null){if(i[U]!==void 0)return i[U];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let W=C;if(C===i.RED&&(G===i.FLOAT&&(W=i.R32F),G===i.HALF_FLOAT&&(W=i.R16F),G===i.UNSIGNED_BYTE&&(W=i.R8)),C===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(W=i.R8UI),G===i.UNSIGNED_SHORT&&(W=i.R16UI),G===i.UNSIGNED_INT&&(W=i.R32UI),G===i.BYTE&&(W=i.R8I),G===i.SHORT&&(W=i.R16I),G===i.INT&&(W=i.R32I)),C===i.RG&&(G===i.FLOAT&&(W=i.RG32F),G===i.HALF_FLOAT&&(W=i.RG16F),G===i.UNSIGNED_BYTE&&(W=i.RG8)),C===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(W=i.RG8UI),G===i.UNSIGNED_SHORT&&(W=i.RG16UI),G===i.UNSIGNED_INT&&(W=i.RG32UI),G===i.BYTE&&(W=i.RG8I),G===i.SHORT&&(W=i.RG16I),G===i.INT&&(W=i.RG32I)),C===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(W=i.RGB8UI),G===i.UNSIGNED_SHORT&&(W=i.RGB16UI),G===i.UNSIGNED_INT&&(W=i.RGB32UI),G===i.BYTE&&(W=i.RGB8I),G===i.SHORT&&(W=i.RGB16I),G===i.INT&&(W=i.RGB32I)),C===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(W=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(W=i.RGBA16UI),G===i.UNSIGNED_INT&&(W=i.RGBA32UI),G===i.BYTE&&(W=i.RGBA8I),G===i.SHORT&&(W=i.RGBA16I),G===i.INT&&(W=i.RGBA32I)),C===i.RGB&&(G===i.UNSIGNED_INT_5_9_9_9_REV&&(W=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(W=i.R11F_G11F_B10F)),C===i.RGBA){const be=Q?Wa:at.getTransfer(Y);G===i.FLOAT&&(W=i.RGBA32F),G===i.HALF_FLOAT&&(W=i.RGBA16F),G===i.UNSIGNED_BYTE&&(W=be===xt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(W=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(W=i.RGB5_A1)}return(W===i.R16F||W===i.R32F||W===i.RG16F||W===i.RG32F||W===i.RGBA16F||W===i.RGBA32F)&&e.get("EXT_color_buffer_float"),W}function x(U,C){let G;return U?C===null||C===Ki||C===zr?G=i.DEPTH24_STENCIL8:C===Hn?G=i.DEPTH32F_STENCIL8:C===Or&&(G=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===Ki||C===zr?G=i.DEPTH_COMPONENT24:C===Hn?G=i.DEPTH_COMPONENT32F:C===Or&&(G=i.DEPTH_COMPONENT16),G}function S(U,C){return m(U)===!0||U.isFramebufferTexture&&U.minFilter!==Yt&&U.minFilter!==Ot?Math.log2(Math.max(C.width,C.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?C.mipmaps.length:1}function w(U){const C=U.target;C.removeEventListener("dispose",w),E(C),C.isVideoTexture&&f.delete(C)}function T(U){const C=U.target;C.removeEventListener("dispose",T),M(C)}function E(U){const C=n.get(U);if(C.__webglInit===void 0)return;const G=U.source,Y=u.get(G);if(Y){const Q=Y[C.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&y(U),Object.keys(Y).length===0&&u.delete(G)}n.remove(U)}function y(U){const C=n.get(U);i.deleteTexture(C.__webglTexture);const G=U.source,Y=u.get(G);delete Y[C.__cacheKey],a.memory.textures--}function M(U){const C=n.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),n.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(C.__webglFramebuffer[Y]))for(let Q=0;Q<C.__webglFramebuffer[Y].length;Q++)i.deleteFramebuffer(C.__webglFramebuffer[Y][Q]);else i.deleteFramebuffer(C.__webglFramebuffer[Y]);C.__webglDepthbuffer&&i.deleteRenderbuffer(C.__webglDepthbuffer[Y])}else{if(Array.isArray(C.__webglFramebuffer))for(let Y=0;Y<C.__webglFramebuffer.length;Y++)i.deleteFramebuffer(C.__webglFramebuffer[Y]);else i.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&i.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&i.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let Y=0;Y<C.__webglColorRenderbuffer.length;Y++)C.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(C.__webglColorRenderbuffer[Y]);C.__webglDepthRenderbuffer&&i.deleteRenderbuffer(C.__webglDepthRenderbuffer)}const G=U.textures;for(let Y=0,Q=G.length;Y<Q;Y++){const W=n.get(G[Y]);W.__webglTexture&&(i.deleteTexture(W.__webglTexture),a.memory.textures--),n.remove(G[Y])}n.remove(U)}let A=0;function R(){A=0}function P(){const U=A;return U>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+s.maxTextures),A+=1,U}function I(U){const C=[];return C.push(U.wrapS),C.push(U.wrapT),C.push(U.wrapR||0),C.push(U.magFilter),C.push(U.minFilter),C.push(U.anisotropy),C.push(U.internalFormat),C.push(U.format),C.push(U.type),C.push(U.generateMipmaps),C.push(U.premultiplyAlpha),C.push(U.flipY),C.push(U.unpackAlignment),C.push(U.colorSpace),C.join()}function F(U,C){const G=n.get(U);if(U.isVideoTexture&&we(U),U.isRenderTargetTexture===!1&&U.isExternalTexture!==!0&&U.version>0&&G.__version!==U.version){const Y=U.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(G,U,C);return}}else U.isExternalTexture&&(G.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+C)}function D(U,C){const G=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&G.__version!==U.version){X(G,U,C);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+C)}function O(U,C){const G=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&G.__version!==U.version){X(G,U,C);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+C)}function k(U,C){const G=n.get(U);if(U.version>0&&G.__version!==U.version){Z(G,U,C);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+C)}const $={[Dn]:i.REPEAT,[Gi]:i.CLAMP_TO_EDGE,[Ga]:i.MIRRORED_REPEAT},K={[Yt]:i.NEAREST,[pu]:i.NEAREST_MIPMAP_NEAREST,[wr]:i.NEAREST_MIPMAP_LINEAR,[Ot]:i.LINEAR,[Da]:i.LINEAR_MIPMAP_NEAREST,[ln]:i.LINEAR_MIPMAP_LINEAR},J={[vp]:i.NEVER,[wp]:i.ALWAYS,[xp]:i.LESS,[Su]:i.LEQUAL,[_p]:i.EQUAL,[Sp]:i.GEQUAL,[yp]:i.GREATER,[Mp]:i.NOTEQUAL};function fe(U,C){if(C.type===Hn&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===Ot||C.magFilter===Da||C.magFilter===wr||C.magFilter===ln||C.minFilter===Ot||C.minFilter===Da||C.minFilter===wr||C.minFilter===ln)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(U,i.TEXTURE_WRAP_S,$[C.wrapS]),i.texParameteri(U,i.TEXTURE_WRAP_T,$[C.wrapT]),(U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY)&&i.texParameteri(U,i.TEXTURE_WRAP_R,$[C.wrapR]),i.texParameteri(U,i.TEXTURE_MAG_FILTER,K[C.magFilter]),i.texParameteri(U,i.TEXTURE_MIN_FILTER,K[C.minFilter]),C.compareFunction&&(i.texParameteri(U,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(U,i.TEXTURE_COMPARE_FUNC,J[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===Yt||C.minFilter!==wr&&C.minFilter!==ln||C.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||n.get(C).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(U,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy}}}function ae(U,C){let G=!1;U.__webglInit===void 0&&(U.__webglInit=!0,C.addEventListener("dispose",w));const Y=C.source;let Q=u.get(Y);Q===void 0&&(Q={},u.set(Y,Q));const W=I(C);if(W!==U.__cacheKey){Q[W]===void 0&&(Q[W]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),Q[W].usedTimes++;const be=Q[U.__cacheKey];be!==void 0&&(Q[U.__cacheKey].usedTimes--,be.usedTimes===0&&y(C)),U.__cacheKey=W,U.__webglTexture=Q[W].texture}return G}function se(U,C,G){return Math.floor(Math.floor(U/G)/C)}function Se(U,C,G,Y){const W=U.updateRanges;if(W.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,C.width,C.height,G,Y,C.data);else{W.sort((ee,ce)=>ee.start-ce.start);let be=0;for(let ee=1;ee<W.length;ee++){const ce=W[be],Oe=W[ee],Ue=ce.start+ce.count,ye=se(Oe.start,C.width,4),je=se(ce.start,C.width,4);Oe.start<=Ue+1&&ye===je&&se(Oe.start+Oe.count-1,C.width,4)===ye?ce.count=Math.max(ce.count,Oe.start+Oe.count-ce.start):(++be,W[be]=Oe)}W.length=be+1;const oe=i.getParameter(i.UNPACK_ROW_LENGTH),ve=i.getParameter(i.UNPACK_SKIP_PIXELS),Re=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,C.width);for(let ee=0,ce=W.length;ee<ce;ee++){const Oe=W[ee],Ue=Math.floor(Oe.start/4),ye=Math.ceil(Oe.count/4),je=Ue%C.width,B=Math.floor(Ue/C.width),de=ye,xe=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,je),i.pixelStorei(i.UNPACK_SKIP_ROWS,B),t.texSubImage2D(i.TEXTURE_2D,0,je,B,de,xe,G,Y,C.data)}U.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,oe),i.pixelStorei(i.UNPACK_SKIP_PIXELS,ve),i.pixelStorei(i.UNPACK_SKIP_ROWS,Re)}}function X(U,C,G){let Y=i.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),C.isData3DTexture&&(Y=i.TEXTURE_3D);const Q=ae(U,C),W=C.source;t.bindTexture(Y,U.__webglTexture,i.TEXTURE0+G);const be=n.get(W);if(W.version!==be.__version||Q===!0){t.activeTexture(i.TEXTURE0+G);const oe=at.getPrimaries(at.workingColorSpace),ve=C.colorSpace===Hi?null:at.getPrimaries(C.colorSpace),Re=C.colorSpace===Hi||oe===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,C.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,C.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re);let ee=b(C.image,!1,s.maxTextureSize);ee=ge(C,ee);const ce=r.convert(C.format,C.colorSpace),Oe=r.convert(C.type);let Ue=_(C.internalFormat,ce,Oe,C.colorSpace,C.isVideoTexture);fe(Y,C);let ye;const je=C.mipmaps,B=C.isVideoTexture!==!0,de=be.__version===void 0||Q===!0,xe=W.dataReady,De=S(C,ee);if(C.isDepthTexture)Ue=x(C.format===Hr,C.type),de&&(B?t.texStorage2D(i.TEXTURE_2D,1,Ue,ee.width,ee.height):t.texImage2D(i.TEXTURE_2D,0,Ue,ee.width,ee.height,0,ce,Oe,null));else if(C.isDataTexture)if(je.length>0){B&&de&&t.texStorage2D(i.TEXTURE_2D,De,Ue,je[0].width,je[0].height);for(let he=0,te=je.length;he<te;he++)ye=je[he],B?xe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ye.width,ye.height,ce,Oe,ye.data):t.texImage2D(i.TEXTURE_2D,he,Ue,ye.width,ye.height,0,ce,Oe,ye.data);C.generateMipmaps=!1}else B?(de&&t.texStorage2D(i.TEXTURE_2D,De,Ue,ee.width,ee.height),xe&&Se(C,ee,ce,Oe)):t.texImage2D(i.TEXTURE_2D,0,Ue,ee.width,ee.height,0,ce,Oe,ee.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){B&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Ue,je[0].width,je[0].height,ee.depth);for(let he=0,te=je.length;he<te;he++)if(ye=je[he],C.format!==mn)if(ce!==null)if(B){if(xe)if(C.layerUpdates.size>0){const Ne=lf(ye.width,ye.height,C.format,C.type);for(const Ye of C.layerUpdates){const St=ye.data.subarray(Ye*Ne/ye.data.BYTES_PER_ELEMENT,(Ye+1)*Ne/ye.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,Ye,ye.width,ye.height,1,ce,St)}C.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,ye.width,ye.height,ee.depth,ce,ye.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,Ue,ye.width,ye.height,ee.depth,0,ye.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else B?xe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,ye.width,ye.height,ee.depth,ce,Oe,ye.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,Ue,ye.width,ye.height,ee.depth,0,ce,Oe,ye.data)}else{B&&de&&t.texStorage2D(i.TEXTURE_2D,De,Ue,je[0].width,je[0].height);for(let he=0,te=je.length;he<te;he++)ye=je[he],C.format!==mn?ce!==null?B?xe&&t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,ye.width,ye.height,ce,ye.data):t.compressedTexImage2D(i.TEXTURE_2D,he,Ue,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):B?xe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ye.width,ye.height,ce,Oe,ye.data):t.texImage2D(i.TEXTURE_2D,he,Ue,ye.width,ye.height,0,ce,Oe,ye.data)}else if(C.isDataArrayTexture)if(B){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Ue,ee.width,ee.height,ee.depth),xe)if(C.layerUpdates.size>0){const he=lf(ee.width,ee.height,C.format,C.type);for(const te of C.layerUpdates){const Ne=ee.data.subarray(te*he/ee.data.BYTES_PER_ELEMENT,(te+1)*he/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,te,ee.width,ee.height,1,ce,Oe,Ne)}C.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,ce,Oe,ee.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ue,ee.width,ee.height,ee.depth,0,ce,Oe,ee.data);else if(C.isData3DTexture)B?(de&&t.texStorage3D(i.TEXTURE_3D,De,Ue,ee.width,ee.height,ee.depth),xe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,ce,Oe,ee.data)):t.texImage3D(i.TEXTURE_3D,0,Ue,ee.width,ee.height,ee.depth,0,ce,Oe,ee.data);else if(C.isFramebufferTexture){if(de)if(B)t.texStorage2D(i.TEXTURE_2D,De,Ue,ee.width,ee.height);else{let he=ee.width,te=ee.height;for(let Ne=0;Ne<De;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,Ue,he,te,0,ce,Oe,null),he>>=1,te>>=1}}else if(je.length>0){if(B&&de){const he=Ze(je[0]);t.texStorage2D(i.TEXTURE_2D,De,Ue,he.width,he.height)}for(let he=0,te=je.length;he<te;he++)ye=je[he],B?xe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ce,Oe,ye):t.texImage2D(i.TEXTURE_2D,he,Ue,ce,Oe,ye);C.generateMipmaps=!1}else if(B){if(de){const he=Ze(ee);t.texStorage2D(i.TEXTURE_2D,De,Ue,he.width,he.height)}xe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,Oe,ee)}else t.texImage2D(i.TEXTURE_2D,0,Ue,ce,Oe,ee);m(C)&&p(Y),be.__version=W.version,C.onUpdate&&C.onUpdate(C)}U.__version=C.version}function Z(U,C,G){if(C.image.length!==6)return;const Y=ae(U,C),Q=C.source;t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+G);const W=n.get(Q);if(Q.version!==W.__version||Y===!0){t.activeTexture(i.TEXTURE0+G);const be=at.getPrimaries(at.workingColorSpace),oe=C.colorSpace===Hi?null:at.getPrimaries(C.colorSpace),ve=C.colorSpace===Hi||be===oe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,C.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,C.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ve);const Re=C.isCompressedTexture||C.image[0].isCompressedTexture,ee=C.image[0]&&C.image[0].isDataTexture,ce=[];for(let te=0;te<6;te++)!Re&&!ee?ce[te]=b(C.image[te],!0,s.maxCubemapSize):ce[te]=ee?C.image[te].image:C.image[te],ce[te]=ge(C,ce[te]);const Oe=ce[0],Ue=r.convert(C.format,C.colorSpace),ye=r.convert(C.type),je=_(C.internalFormat,Ue,ye,C.colorSpace),B=C.isVideoTexture!==!0,de=W.__version===void 0||Y===!0,xe=Q.dataReady;let De=S(C,Oe);fe(i.TEXTURE_CUBE_MAP,C);let he;if(Re){B&&de&&t.texStorage2D(i.TEXTURE_CUBE_MAP,De,je,Oe.width,Oe.height);for(let te=0;te<6;te++){he=ce[te].mipmaps;for(let Ne=0;Ne<he.length;Ne++){const Ye=he[Ne];C.format!==mn?Ue!==null?B?xe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne,0,0,Ye.width,Ye.height,Ue,Ye.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne,je,Ye.width,Ye.height,0,Ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne,0,0,Ye.width,Ye.height,Ue,ye,Ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne,je,Ye.width,Ye.height,0,Ue,ye,Ye.data)}}}else{if(he=C.mipmaps,B&&de){he.length>0&&De++;const te=Ze(ce[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,De,je,te.width,te.height)}for(let te=0;te<6;te++)if(ee){B?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,ce[te].width,ce[te].height,Ue,ye,ce[te].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,je,ce[te].width,ce[te].height,0,Ue,ye,ce[te].data);for(let Ne=0;Ne<he.length;Ne++){const St=he[Ne].image[te].image;B?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne+1,0,0,St.width,St.height,Ue,ye,St.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne+1,je,St.width,St.height,0,Ue,ye,St.data)}}else{B?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,Ue,ye,ce[te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,je,Ue,ye,ce[te]);for(let Ne=0;Ne<he.length;Ne++){const Ye=he[Ne];B?xe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne+1,0,0,Ue,ye,Ye.image[te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ne+1,je,Ue,ye,Ye.image[te])}}}m(C)&&p(i.TEXTURE_CUBE_MAP),W.__version=Q.version,C.onUpdate&&C.onUpdate(C)}U.__version=C.version}function pe(U,C,G,Y,Q,W){const be=r.convert(G.format,G.colorSpace),oe=r.convert(G.type),ve=_(G.internalFormat,be,oe,G.colorSpace),Re=n.get(C),ee=n.get(G);if(ee.__renderTarget=C,!Re.__hasExternalTextures){const ce=Math.max(1,C.width>>W),Oe=Math.max(1,C.height>>W);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,W,ve,ce,Oe,C.depth,0,be,oe,null):t.texImage2D(Q,W,ve,ce,Oe,0,be,oe,null)}t.bindFramebuffer(i.FRAMEBUFFER,U),me(C)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,Q,ee.__webglTexture,0,Xe(C)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,Q,ee.__webglTexture,W),t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(U,C,G){if(i.bindRenderbuffer(i.RENDERBUFFER,U),C.depthBuffer){const Y=C.depthTexture,Q=Y&&Y.isDepthTexture?Y.type:null,W=x(C.stencilBuffer,Q),be=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=Xe(C);me(C)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,oe,W,C.width,C.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,W,C.width,C.height):i.renderbufferStorage(i.RENDERBUFFER,W,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,be,i.RENDERBUFFER,U)}else{const Y=C.textures;for(let Q=0;Q<Y.length;Q++){const W=Y[Q],be=r.convert(W.format,W.colorSpace),oe=r.convert(W.type),ve=_(W.internalFormat,be,oe,W.colorSpace),Re=Xe(C);G&&me(C)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Re,ve,C.width,C.height):me(C)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Re,ve,C.width,C.height):i.renderbufferStorage(i.RENDERBUFFER,ve,C.width,C.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function le(U,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,U),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(C.depthTexture);Y.__renderTarget=C,(!Y.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),F(C.depthTexture,0);const Q=Y.__webglTexture,W=Xe(C);if(C.depthTexture.format===Br)me(C)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,W):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(C.depthTexture.format===Hr)me(C)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,W):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Pe(U){const C=n.get(U),G=U.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==U.depthTexture){const Y=U.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),Y){const Q=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,Y.removeEventListener("dispose",Q)};Y.addEventListener("dispose",Q),C.__depthDisposeCallback=Q}C.__boundDepthTexture=Y}if(U.depthTexture&&!C.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");const Y=U.texture.mipmaps;Y&&Y.length>0?le(C.__webglFramebuffer[0],U):le(C.__webglFramebuffer,U)}else if(G){C.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer[Y]),C.__webglDepthbuffer[Y]===void 0)C.__webglDepthbuffer[Y]=i.createRenderbuffer(),_e(C.__webglDepthbuffer[Y],U,!1);else{const Q=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=C.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,W),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,W)}}else{const Y=U.texture.mipmaps;if(Y&&Y.length>0?t.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=i.createRenderbuffer(),_e(C.__webglDepthbuffer,U,!1);else{const Q=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=C.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,W),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,W)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ze(U,C,G){const Y=n.get(U);C!==void 0&&pe(Y.__webglFramebuffer,U,U.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Pe(U)}function z(U){const C=U.texture,G=n.get(U),Y=n.get(C);U.addEventListener("dispose",T);const Q=U.textures,W=U.isWebGLCubeRenderTarget===!0,be=Q.length>1;if(be||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=C.version,a.memory.textures++),W){G.__webglFramebuffer=[];for(let oe=0;oe<6;oe++)if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer[oe]=[];for(let ve=0;ve<C.mipmaps.length;ve++)G.__webglFramebuffer[oe][ve]=i.createFramebuffer()}else G.__webglFramebuffer[oe]=i.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer=[];for(let oe=0;oe<C.mipmaps.length;oe++)G.__webglFramebuffer[oe]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(be)for(let oe=0,ve=Q.length;oe<ve;oe++){const Re=n.get(Q[oe]);Re.__webglTexture===void 0&&(Re.__webglTexture=i.createTexture(),a.memory.textures++)}if(U.samples>0&&me(U)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let oe=0;oe<Q.length;oe++){const ve=Q[oe];G.__webglColorRenderbuffer[oe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[oe]);const Re=r.convert(ve.format,ve.colorSpace),ee=r.convert(ve.type),ce=_(ve.internalFormat,Re,ee,ve.colorSpace,U.isXRRenderTarget===!0),Oe=Xe(U);i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe,ce,U.width,U.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,G.__webglColorRenderbuffer[oe])}i.bindRenderbuffer(i.RENDERBUFFER,null),U.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),_e(G.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(W){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),fe(i.TEXTURE_CUBE_MAP,C);for(let oe=0;oe<6;oe++)if(C.mipmaps&&C.mipmaps.length>0)for(let ve=0;ve<C.mipmaps.length;ve++)pe(G.__webglFramebuffer[oe][ve],U,C,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,ve);else pe(G.__webglFramebuffer[oe],U,C,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0);m(C)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let oe=0,ve=Q.length;oe<ve;oe++){const Re=Q[oe],ee=n.get(Re);let ce=i.TEXTURE_2D;(U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(ce=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ce,ee.__webglTexture),fe(ce,Re),pe(G.__webglFramebuffer,U,Re,i.COLOR_ATTACHMENT0+oe,ce,0),m(Re)&&p(ce)}t.unbindTexture()}else{let oe=i.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(oe=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(oe,Y.__webglTexture),fe(oe,C),C.mipmaps&&C.mipmaps.length>0)for(let ve=0;ve<C.mipmaps.length;ve++)pe(G.__webglFramebuffer[ve],U,C,i.COLOR_ATTACHMENT0,oe,ve);else pe(G.__webglFramebuffer,U,C,i.COLOR_ATTACHMENT0,oe,0);m(C)&&p(oe),t.unbindTexture()}U.depthBuffer&&Pe(U)}function Ce(U){const C=U.textures;for(let G=0,Y=C.length;G<Y;G++){const Q=C[G];if(m(Q)){const W=v(U),be=n.get(Q).__webglTexture;t.bindTexture(W,be),p(W),t.unbindTexture()}}}const ne=[],ie=[];function re(U){if(U.samples>0){if(me(U)===!1){const C=U.textures,G=U.width,Y=U.height;let Q=i.COLOR_BUFFER_BIT;const W=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=n.get(U),oe=C.length>1;if(oe)for(let Re=0;Re<C.length;Re++)t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer);const ve=U.texture.mipmaps;ve&&ve.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let Re=0;Re<C.length;Re++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),oe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,be.__webglColorRenderbuffer[Re]);const ee=n.get(C[Re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ee,0)}i.blitFramebuffer(0,0,G,Y,0,0,G,Y,Q,i.NEAREST),l===!0&&(ne.length=0,ie.length=0,ne.push(i.COLOR_ATTACHMENT0+Re),U.depthBuffer&&U.resolveDepthBuffer===!1&&(ne.push(W),ie.push(W),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ie)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ne))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),oe)for(let Re=0;Re<C.length;Re++){t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,be.__webglColorRenderbuffer[Re]);const ee=n.get(C[Re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,ee,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&l){const C=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[C])}}}function Xe(U){return Math.min(s.maxSamples,U.samples)}function me(U){const C=n.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function we(U){const C=a.render.frame;f.get(U)!==C&&(f.set(U,C),U.update())}function ge(U,C){const G=U.colorSpace,Y=U.format,Q=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||G!==tn&&G!==Hi&&(at.getTransfer(G)===xt?(Y!==mn||Q!==ci)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),C}function Ze(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=P,this.resetTextureUnits=R,this.setTexture2D=F,this.setTexture2DArray=D,this.setTexture3D=O,this.setTextureCube=k,this.rebindTextures=ze,this.setupRenderTarget=z,this.updateRenderTargetMipmap=Ce,this.updateMultisampleRenderTarget=re,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=me}function jv(i,e){function t(n,s=Hi){let r;const a=at.getTransfer(s);if(n===ci)return i.UNSIGNED_BYTE;if(n===Pl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ll)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===mu)return i.BYTE;if(n===gu)return i.SHORT;if(n===Or)return i.UNSIGNED_SHORT;if(n===Cl)return i.INT;if(n===Ki)return i.UNSIGNED_INT;if(n===Hn)return i.FLOAT;if(n===$i)return i.HALF_FLOAT;if(n===xu)return i.ALPHA;if(n===_u)return i.RGB;if(n===mn)return i.RGBA;if(n===Br)return i.DEPTH_COMPONENT;if(n===Hr)return i.DEPTH_STENCIL;if(n===ro)return i.RED;if(n===Dl)return i.RED_INTEGER;if(n===yu)return i.RG;if(n===Il)return i.RG_INTEGER;if(n===Ul)return i.RGBA_INTEGER;if(n===Ia||n===Ua||n===Na||n===Fa)if(a===xt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ua)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Na)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Dc||n===Ic||n===Uc||n===Nc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Dc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ic)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Uc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Nc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Fc||n===kc||n===Oc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Fc||n===kc)return a===xt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Oc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===zc||n===Bc||n===Hc||n===Vc||n===Gc||n===Wc||n===Xc||n===jc||n===qc||n===Yc||n===Kc||n===$c||n===Jc||n===Zc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===zc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Hc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Vc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Gc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Wc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Xc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===jc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===qc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Yc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Kc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===$c)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Jc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zc)return a===xt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Qc||n===el||n===tl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Qc)return a===xt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===el)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===nl||n===il||n===sl||n===rl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===nl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===il)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===sl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===rl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===zr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const qv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yv=`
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

}`;class Kv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Uu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new nn({vertexShader:qv,fragmentShader:Yv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ut(new Yn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class $v extends ar{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,h=null,u=null,d=null,g=null;const b=typeof XRWebGLBinding<"u",m=new Kv,p={},v=t.getContextAttributes();let _=null,x=null;const S=[],w=[],T=new Te;let E=null;const y=new Zt;y.viewport=new ot;const M=new Zt;M.viewport=new ot;const A=[y,M],R=new cg;let P=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let Z=S[X];return Z===void 0&&(Z=new Bo,S[X]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(X){let Z=S[X];return Z===void 0&&(Z=new Bo,S[X]=Z),Z.getGripSpace()},this.getHand=function(X){let Z=S[X];return Z===void 0&&(Z=new Bo,S[X]=Z),Z.getHandSpace()};function F(X){const Z=w.indexOf(X.inputSource);if(Z===-1)return;const pe=S[Z];pe!==void 0&&(pe.update(X.inputSource,X.frame,c||a),pe.dispatchEvent({type:X.type,data:X.inputSource}))}function D(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",O);for(let X=0;X<S.length;X++){const Z=w[X];Z!==null&&(w[X]=null,S[X].disconnect(Z))}P=null,I=null,m.reset();for(const X in p)delete p[X];e.setRenderTarget(_),d=null,u=null,h=null,s=null,x=null,Se.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h===null&&b&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",D),s.addEventListener("inputsourceschange",O),v.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,_e=null,le=null;v.depth&&(le=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=v.stencil?Hr:Br,_e=v.stencil?zr:Ki);const Pe={colorFormat:t.RGBA8,depthFormat:le,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(Pe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),x=new Ri(u.textureWidth,u.textureHeight,{format:mn,type:ci,depthTexture:new Yl(u.textureWidth,u.textureHeight,_e,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const pe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,pe),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),x=new Ri(d.framebufferWidth,d.framebufferHeight,{format:mn,type:ci,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Se.setContext(s),Se.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(X){for(let Z=0;Z<X.removed.length;Z++){const pe=X.removed[Z],_e=w.indexOf(pe);_e>=0&&(w[_e]=null,S[_e].disconnect(pe))}for(let Z=0;Z<X.added.length;Z++){const pe=X.added[Z];let _e=w.indexOf(pe);if(_e===-1){for(let Pe=0;Pe<S.length;Pe++)if(Pe>=w.length){w.push(pe),_e=Pe;break}else if(w[Pe]===null){w[Pe]=pe,_e=Pe;break}if(_e===-1)break}const le=S[_e];le&&le.connect(pe)}}const k=new N,$=new N;function K(X,Z,pe){k.setFromMatrixPosition(Z.matrixWorld),$.setFromMatrixPosition(pe.matrixWorld);const _e=k.distanceTo($),le=Z.projectionMatrix.elements,Pe=pe.projectionMatrix.elements,ze=le[14]/(le[10]-1),z=le[14]/(le[10]+1),Ce=(le[9]+1)/le[5],ne=(le[9]-1)/le[5],ie=(le[8]-1)/le[0],re=(Pe[8]+1)/Pe[0],Xe=ze*ie,me=ze*re,we=_e/(-ie+re),ge=we*-ie;if(Z.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(ge),X.translateZ(we),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),le[10]===-1)X.projectionMatrix.copy(Z.projectionMatrix),X.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{const Ze=ze+we,U=z+we,C=Xe-ge,G=me+(_e-ge),Y=Ce*z/U*Ze,Q=ne*z/U*Ze;X.projectionMatrix.makePerspective(C,G,Y,Q,Ze,U),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function J(X,Z){Z===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(Z.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let Z=X.near,pe=X.far;m.texture!==null&&(m.depthNear>0&&(Z=m.depthNear),m.depthFar>0&&(pe=m.depthFar)),R.near=M.near=y.near=Z,R.far=M.far=y.far=pe,(P!==R.near||I!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),P=R.near,I=R.far),R.layers.mask=X.layers.mask|6,y.layers.mask=R.layers.mask&3,M.layers.mask=R.layers.mask&5;const _e=X.parent,le=R.cameras;J(R,_e);for(let Pe=0;Pe<le.length;Pe++)J(le[Pe],_e);le.length===2?K(R,y,M):R.projectionMatrix.copy(y.projectionMatrix),fe(X,R,_e)};function fe(X,Z,pe){pe===null?X.matrix.copy(Z.matrixWorld):(X.matrix.copy(pe.matrixWorld),X.matrix.invert(),X.matrix.multiply(Z.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(Z.projectionMatrix),X.projectionMatrixInverse.copy(Z.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Zs*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(X){l=X,u!==null&&(u.fixedFoveation=X),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=X)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(X){return p[X]};let ae=null;function se(X,Z){if(f=Z.getViewerPose(c||a),g=Z,f!==null){const pe=f.views;d!==null&&(e.setRenderTargetFramebuffer(x,d.framebuffer),e.setRenderTarget(x));let _e=!1;pe.length!==R.cameras.length&&(R.cameras.length=0,_e=!0);for(let z=0;z<pe.length;z++){const Ce=pe[z];let ne=null;if(d!==null)ne=d.getViewport(Ce);else{const re=h.getViewSubImage(u,Ce);ne=re.viewport,z===0&&(e.setRenderTargetTextures(x,re.colorTexture,re.depthStencilTexture),e.setRenderTarget(x))}let ie=A[z];ie===void 0&&(ie=new Zt,ie.layers.enable(z),ie.viewport=new ot,A[z]=ie),ie.matrix.fromArray(Ce.transform.matrix),ie.matrix.decompose(ie.position,ie.quaternion,ie.scale),ie.projectionMatrix.fromArray(Ce.projectionMatrix),ie.projectionMatrixInverse.copy(ie.projectionMatrix).invert(),ie.viewport.set(ne.x,ne.y,ne.width,ne.height),z===0&&(R.matrix.copy(ie.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),_e===!0&&R.cameras.push(ie)}const le=s.enabledFeatures;if(le&&le.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){h=n.getBinding();const z=h.getDepthInformation(pe[0]);z&&z.isValid&&z.texture&&m.init(z,s.renderState)}if(le&&le.includes("camera-access")&&b){e.state.unbindTexture(),h=n.getBinding();for(let z=0;z<pe.length;z++){const Ce=pe[z].camera;if(Ce){let ne=p[Ce];ne||(ne=new Uu,p[Ce]=ne);const ie=h.getCameraImage(Ce);ne.sourceTexture=ie}}}}for(let pe=0;pe<S.length;pe++){const _e=w[pe],le=S[pe];_e!==null&&le!==void 0&&le.update(_e,Z,c||a)}ae&&ae(X,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),g=null}const Se=new Vu;Se.setAnimationLoop(se),this.setAnimationLoop=function(X){ae=X},this.dispose=function(){}}}const rs=new jn,Jv=new Ge;function Zv(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Cu(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,_,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),f(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),b(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,v,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===fn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===fn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const v=e.get(p),_=v.envMap,x=v.envMapRotation;_&&(m.envMap.value=_,rs.copy(x),rs.x*=-1,rs.y*=-1,rs.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(rs.y*=-1,rs.z*=-1),m.envMapRotation.value.setFromMatrix4(Jv.makeRotationFromEuler(rs)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=_*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function f(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===fn&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function b(m,p){const v=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Qv(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,_){const x=_.program;n.uniformBlockBinding(v,x)}function c(v,_){let x=s[v.id];x===void 0&&(g(v),x=f(v),s[v.id]=x,v.addEventListener("dispose",m));const S=_.program;n.updateUBOMapping(v,S);const w=e.render.frame;r[v.id]!==w&&(u(v),r[v.id]=w)}function f(v){const _=h();v.__bindingPointIndex=_;const x=i.createBuffer(),S=v.__size,w=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,S,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,x),x}function h(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const _=s[v.id],x=v.uniforms,S=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let w=0,T=x.length;w<T;w++){const E=Array.isArray(x[w])?x[w]:[x[w]];for(let y=0,M=E.length;y<M;y++){const A=E[y];if(d(A,w,y,S)===!0){const R=A.__offset,P=Array.isArray(A.value)?A.value:[A.value];let I=0;for(let F=0;F<P.length;F++){const D=P[F],O=b(D);typeof D=="number"||typeof D=="boolean"?(A.__data[0]=D,i.bufferSubData(i.UNIFORM_BUFFER,R+I,A.__data)):D.isMatrix3?(A.__data[0]=D.elements[0],A.__data[1]=D.elements[1],A.__data[2]=D.elements[2],A.__data[3]=0,A.__data[4]=D.elements[3],A.__data[5]=D.elements[4],A.__data[6]=D.elements[5],A.__data[7]=0,A.__data[8]=D.elements[6],A.__data[9]=D.elements[7],A.__data[10]=D.elements[8],A.__data[11]=0):(D.toArray(A.__data,I),I+=O.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,R,A.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(v,_,x,S){const w=v.value,T=_+"_"+x;if(S[T]===void 0)return typeof w=="number"||typeof w=="boolean"?S[T]=w:S[T]=w.clone(),!0;{const E=S[T];if(typeof w=="number"||typeof w=="boolean"){if(E!==w)return S[T]=w,!0}else if(E.equals(w)===!1)return E.copy(w),!0}return!1}function g(v){const _=v.uniforms;let x=0;const S=16;for(let T=0,E=_.length;T<E;T++){const y=Array.isArray(_[T])?_[T]:[_[T]];for(let M=0,A=y.length;M<A;M++){const R=y[M],P=Array.isArray(R.value)?R.value:[R.value];for(let I=0,F=P.length;I<F;I++){const D=P[I],O=b(D),k=x%S,$=k%O.boundary,K=k+$;x+=$,K!==0&&S-K<O.storage&&(x+=S-K),R.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=x,x+=O.storage}}}const w=x%S;return w>0&&(x+=S-w),v.__size=x,v.__cache={},this}function b(v){const _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){const _=v.target;_.removeEventListener("dispose",m);const x=a.indexOf(_.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(const v in s)i.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}class ex{constructor(e={}){const{canvas:t=Hp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;const g=new Uint32Array(4),b=new Int32Array(4);let m=null,p=null;const v=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=qi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let S=!1;this._outputColorSpace=Ct;let w=0,T=0,E=null,y=-1,M=null;const A=new ot,R=new ot;let P=null;const I=new Ae(0);let F=0,D=t.width,O=t.height,k=1,$=null,K=null;const J=new ot(0,0,D,O),fe=new ot(0,0,D,O);let ae=!1;const se=new Gl;let Se=!1,X=!1;const Z=new Ge,pe=new N,_e=new ot,le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Pe=!1;function ze(){return E===null?k:1}let z=n;function Ce(L,H){return t.getContext(L,H)}try{const L={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Al}`),t.addEventListener("webglcontextlost",xe,!1),t.addEventListener("webglcontextrestored",De,!1),t.addEventListener("webglcontextcreationerror",he,!1),z===null){const H="webgl2";if(z=Ce(H,L),z===null)throw Ce(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let ne,ie,re,Xe,me,we,ge,Ze,U,C,G,Y,Q,W,be,oe,ve,Re,ee,ce,Oe,Ue,ye,je;function B(){ne=new hb(z),ne.init(),Ue=new jv(z,ne),ie=new ib(z,ne,e,Ue),re=new Wv(z,ne),ie.reversedDepthBuffer&&u&&re.buffers.depth.setReversed(!0),Xe=new db(z),me=new Lv,we=new Xv(z,ne,re,me,ie,Ue,Xe),ge=new rb(x),Ze=new lb(x),U=new xg(z),ye=new tb(z,U),C=new fb(z,U,Xe,ye),G=new mb(z,C,U,Xe),ee=new pb(z,ie,we),oe=new sb(me),Y=new Pv(x,ge,Ze,ne,ie,ye,oe),Q=new Zv(x,me),W=new Iv,be=new zv(ne),Re=new eb(x,ge,Ze,re,G,d,l),ve=new Vv(x,G,ie),je=new Qv(z,Xe,ie,re),ce=new nb(z,ne,Xe),Oe=new ub(z,ne,Xe),Xe.programs=Y.programs,x.capabilities=ie,x.extensions=ne,x.properties=me,x.renderLists=W,x.shadowMap=ve,x.state=re,x.info=Xe}B();const de=new $v(x,z);this.xr=de,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const L=ne.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=ne.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(L){L!==void 0&&(k=L,this.setSize(D,O,!1))},this.getSize=function(L){return L.set(D,O)},this.setSize=function(L,H,j=!0){if(de.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}D=L,O=H,t.width=Math.floor(L*k),t.height=Math.floor(H*k),j===!0&&(t.style.width=L+"px",t.style.height=H+"px"),this.setViewport(0,0,L,H)},this.getDrawingBufferSize=function(L){return L.set(D*k,O*k).floor()},this.setDrawingBufferSize=function(L,H,j){D=L,O=H,k=j,t.width=Math.floor(L*j),t.height=Math.floor(H*j),this.setViewport(0,0,L,H)},this.getCurrentViewport=function(L){return L.copy(A)},this.getViewport=function(L){return L.copy(J)},this.setViewport=function(L,H,j,q){L.isVector4?J.set(L.x,L.y,L.z,L.w):J.set(L,H,j,q),re.viewport(A.copy(J).multiplyScalar(k).round())},this.getScissor=function(L){return L.copy(fe)},this.setScissor=function(L,H,j,q){L.isVector4?fe.set(L.x,L.y,L.z,L.w):fe.set(L,H,j,q),re.scissor(R.copy(fe).multiplyScalar(k).round())},this.getScissorTest=function(){return ae},this.setScissorTest=function(L){re.setScissorTest(ae=L)},this.setOpaqueSort=function(L){$=L},this.setTransparentSort=function(L){K=L},this.getClearColor=function(L){return L.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor(...arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha(...arguments)},this.clear=function(L=!0,H=!0,j=!0){let q=0;if(L){let V=!1;if(E!==null){const ue=E.texture.format;V=ue===Ul||ue===Il||ue===Dl}if(V){const ue=E.texture.type,Ee=ue===ci||ue===Ki||ue===Or||ue===zr||ue===Pl||ue===Ll,Ie=Re.getClearColor(),Le=Re.getClearAlpha(),He=Ie.r,We=Ie.g,ke=Ie.b;Ee?(g[0]=He,g[1]=We,g[2]=ke,g[3]=Le,z.clearBufferuiv(z.COLOR,0,g)):(b[0]=He,b[1]=We,b[2]=ke,b[3]=Le,z.clearBufferiv(z.COLOR,0,b))}else q|=z.COLOR_BUFFER_BIT}H&&(q|=z.DEPTH_BUFFER_BIT),j&&(q|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",xe,!1),t.removeEventListener("webglcontextrestored",De,!1),t.removeEventListener("webglcontextcreationerror",he,!1),Re.dispose(),W.dispose(),be.dispose(),me.dispose(),ge.dispose(),Ze.dispose(),G.dispose(),ye.dispose(),je.dispose(),Y.dispose(),de.dispose(),de.removeEventListener("sessionstart",$n),de.removeEventListener("sessionend",oh),Zi.stop()};function xe(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function De(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;const L=Xe.autoReset,H=ve.enabled,j=ve.autoUpdate,q=ve.needsUpdate,V=ve.type;B(),Xe.autoReset=L,ve.enabled=H,ve.autoUpdate=j,ve.needsUpdate=q,ve.type=V}function he(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function te(L){const H=L.target;H.removeEventListener("dispose",te),Ne(H)}function Ne(L){Ye(L),me.remove(L)}function Ye(L){const H=me.get(L).programs;H!==void 0&&(H.forEach(function(j){Y.releaseProgram(j)}),L.isShaderMaterial&&Y.releaseShaderCache(L))}this.renderBufferDirect=function(L,H,j,q,V,ue){H===null&&(H=le);const Ee=V.isMesh&&V.matrixWorld.determinant()<0,Ie=yd(L,H,j,q,V);re.setMaterial(q,Ee);let Le=j.index,He=1;if(q.wireframe===!0){if(Le=C.getWireframeAttribute(j),Le===void 0)return;He=2}const We=j.drawRange,ke=j.attributes.position;let it=We.start*He,vt=(We.start+We.count)*He;ue!==null&&(it=Math.max(it,ue.start*He),vt=Math.min(vt,(ue.start+ue.count)*He)),Le!==null?(it=Math.max(it,0),vt=Math.min(vt,Le.count)):ke!=null&&(it=Math.max(it,0),vt=Math.min(vt,ke.count));const It=vt-it;if(It<0||It===1/0)return;ye.setup(V,q,Ie,j,Le);let Tt,yt=ce;if(Le!==null&&(Tt=U.get(Le),yt=Oe,yt.setIndex(Tt)),V.isMesh)q.wireframe===!0?(re.setLineWidth(q.wireframeLinewidth*ze()),yt.setMode(z.LINES)):yt.setMode(z.TRIANGLES);else if(V.isLine){let Be=q.linewidth;Be===void 0&&(Be=1),re.setLineWidth(Be*ze()),V.isLineSegments?yt.setMode(z.LINES):V.isLineLoop?yt.setMode(z.LINE_LOOP):yt.setMode(z.LINE_STRIP)}else V.isPoints?yt.setMode(z.POINTS):V.isSprite&&yt.setMode(z.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)Xr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),yt.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(ne.get("WEBGL_multi_draw"))yt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Be=V._multiDrawStarts,Pt=V._multiDrawCounts,lt=V._multiDrawCount,bn=Le?U.get(Le).bytesPerElement:1,gs=me.get(q).currentProgram.getUniforms();for(let vn=0;vn<lt;vn++)gs.setValue(z,"_gl_DrawID",vn),yt.render(Be[vn]/bn,Pt[vn])}else if(V.isInstancedMesh)yt.renderInstances(it,It,V.count);else if(j.isInstancedBufferGeometry){const Be=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Pt=Math.min(j.instanceCount,Be);yt.renderInstances(it,It,Pt)}else yt.render(it,It)};function St(L,H,j){L.transparent===!0&&L.side===kt&&L.forceSinglePass===!1?(L.side=fn,L.needsUpdate=!0,Zr(L,H,j),L.side=oi,L.needsUpdate=!0,Zr(L,H,j),L.side=kt):Zr(L,H,j)}this.compile=function(L,H,j=null){j===null&&(j=L),p=be.get(j),p.init(H),_.push(p),j.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),L!==j&&L.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights();const q=new Set;return L.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ue=V.material;if(ue)if(Array.isArray(ue))for(let Ee=0;Ee<ue.length;Ee++){const Ie=ue[Ee];St(Ie,j,V),q.add(Ie)}else St(ue,j,V),q.add(ue)}),p=_.pop(),q},this.compileAsync=function(L,H,j=null){const q=this.compile(L,H,j);return new Promise(V=>{function ue(){if(q.forEach(function(Ee){me.get(Ee).currentProgram.isReady()&&q.delete(Ee)}),q.size===0){V(L);return}setTimeout(ue,10)}ne.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let dt=null;function hi(L){dt&&dt(L)}function $n(){Zi.stop()}function oh(){Zi.start()}const Zi=new Vu;Zi.setAnimationLoop(hi),typeof self<"u"&&Zi.setContext(self),this.setAnimationLoop=function(L){dt=L,de.setAnimationLoop(L),L===null?Zi.stop():Zi.start()},de.addEventListener("sessionstart",$n),de.addEventListener("sessionend",oh),this.render=function(L,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),de.enabled===!0&&de.isPresenting===!0&&(de.cameraAutoUpdate===!0&&de.updateCamera(H),H=de.getCamera()),L.isScene===!0&&L.onBeforeRender(x,L,H,E),p=be.get(L,_.length),p.init(H),_.push(p),Z.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),se.setFromProjectionMatrix(Z,si,H.reversedDepth),X=this.localClippingEnabled,Se=oe.init(this.clippingPlanes,X),m=W.get(L,v.length),m.init(),v.push(m),de.enabled===!0&&de.isPresenting===!0){const ue=x.xr.getDepthSensingMesh();ue!==null&&go(ue,H,-1/0,x.sortObjects)}go(L,H,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort($,K),Pe=de.enabled===!1||de.isPresenting===!1||de.hasDepthSensing()===!1,Pe&&Re.addToRenderList(m,L),this.info.render.frame++,Se===!0&&oe.beginShadows();const j=p.state.shadowsArray;ve.render(j,L,H),Se===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();const q=m.opaque,V=m.transmissive;if(p.setupLights(),H.isArrayCamera){const ue=H.cameras;if(V.length>0)for(let Ee=0,Ie=ue.length;Ee<Ie;Ee++){const Le=ue[Ee];lh(q,V,L,Le)}Pe&&Re.render(L);for(let Ee=0,Ie=ue.length;Ee<Ie;Ee++){const Le=ue[Ee];ch(m,L,Le,Le.viewport)}}else V.length>0&&lh(q,V,L,H),Pe&&Re.render(L),ch(m,L,H);E!==null&&T===0&&(we.updateMultisampleRenderTarget(E),we.updateRenderTargetMipmap(E)),L.isScene===!0&&L.onAfterRender(x,L,H),ye.resetDefaultState(),y=-1,M=null,_.pop(),_.length>0?(p=_[_.length-1],Se===!0&&oe.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function go(L,H,j,q){if(L.visible===!1)return;if(L.layers.test(H.layers)){if(L.isGroup)j=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(H);else if(L.isLight)p.pushLight(L),L.castShadow&&p.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||se.intersectsSprite(L)){q&&_e.setFromMatrixPosition(L.matrixWorld).applyMatrix4(Z);const Ee=G.update(L),Ie=L.material;Ie.visible&&m.push(L,Ee,Ie,j,_e.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||se.intersectsObject(L))){const Ee=G.update(L),Ie=L.material;if(q&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),_e.copy(L.boundingSphere.center)):(Ee.boundingSphere===null&&Ee.computeBoundingSphere(),_e.copy(Ee.boundingSphere.center)),_e.applyMatrix4(L.matrixWorld).applyMatrix4(Z)),Array.isArray(Ie)){const Le=Ee.groups;for(let He=0,We=Le.length;He<We;He++){const ke=Le[He],it=Ie[ke.materialIndex];it&&it.visible&&m.push(L,Ee,it,j,_e.z,ke)}}else Ie.visible&&m.push(L,Ee,Ie,j,_e.z,null)}}const ue=L.children;for(let Ee=0,Ie=ue.length;Ee<Ie;Ee++)go(ue[Ee],H,j,q)}function ch(L,H,j,q){const V=L.opaque,ue=L.transmissive,Ee=L.transparent;p.setupLightsView(j),Se===!0&&oe.setGlobalState(x.clippingPlanes,j),q&&re.viewport(A.copy(q)),V.length>0&&Jr(V,H,j),ue.length>0&&Jr(ue,H,j),Ee.length>0&&Jr(Ee,H,j),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function lh(L,H,j,q){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[q.id]===void 0&&(p.state.transmissionRenderTarget[q.id]=new Ri(1,1,{generateMipmaps:!0,type:ne.has("EXT_color_buffer_half_float")||ne.has("EXT_color_buffer_float")?$i:ci,minFilter:ln,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:at.workingColorSpace}));const ue=p.state.transmissionRenderTarget[q.id],Ee=q.viewport||A;ue.setSize(Ee.z*x.transmissionResolutionScale,Ee.w*x.transmissionResolutionScale);const Ie=x.getRenderTarget(),Le=x.getActiveCubeFace(),He=x.getActiveMipmapLevel();x.setRenderTarget(ue),x.getClearColor(I),F=x.getClearAlpha(),F<1&&x.setClearColor(16777215,.5),x.clear(),Pe&&Re.render(j);const We=x.toneMapping;x.toneMapping=qi;const ke=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),p.setupLightsView(q),Se===!0&&oe.setGlobalState(x.clippingPlanes,q),Jr(L,j,q),we.updateMultisampleRenderTarget(ue),we.updateRenderTargetMipmap(ue),ne.has("WEBGL_multisampled_render_to_texture")===!1){let it=!1;for(let vt=0,It=H.length;vt<It;vt++){const Tt=H[vt],yt=Tt.object,Be=Tt.geometry,Pt=Tt.material,lt=Tt.group;if(Pt.side===kt&&yt.layers.test(q.layers)){const bn=Pt.side;Pt.side=fn,Pt.needsUpdate=!0,hh(yt,j,q,Be,Pt,lt),Pt.side=bn,Pt.needsUpdate=!0,it=!0}}it===!0&&(we.updateMultisampleRenderTarget(ue),we.updateRenderTargetMipmap(ue))}x.setRenderTarget(Ie,Le,He),x.setClearColor(I,F),ke!==void 0&&(q.viewport=ke),x.toneMapping=We}function Jr(L,H,j){const q=H.isScene===!0?H.overrideMaterial:null;for(let V=0,ue=L.length;V<ue;V++){const Ee=L[V],Ie=Ee.object,Le=Ee.geometry,He=Ee.group;let We=Ee.material;We.allowOverride===!0&&q!==null&&(We=q),Ie.layers.test(j.layers)&&hh(Ie,H,j,Le,We,He)}}function hh(L,H,j,q,V,ue){L.onBeforeRender(x,H,j,q,V,ue),L.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),V.onBeforeRender(x,H,j,q,L,ue),V.transparent===!0&&V.side===kt&&V.forceSinglePass===!1?(V.side=fn,V.needsUpdate=!0,x.renderBufferDirect(j,H,q,V,L,ue),V.side=oi,V.needsUpdate=!0,x.renderBufferDirect(j,H,q,V,L,ue),V.side=kt):x.renderBufferDirect(j,H,q,V,L,ue),L.onAfterRender(x,H,j,q,V,ue)}function Zr(L,H,j){H.isScene!==!0&&(H=le);const q=me.get(L),V=p.state.lights,ue=p.state.shadowsArray,Ee=V.state.version,Ie=Y.getParameters(L,V.state,ue,H,j),Le=Y.getProgramCacheKey(Ie);let He=q.programs;q.environment=L.isMeshStandardMaterial?H.environment:null,q.fog=H.fog,q.envMap=(L.isMeshStandardMaterial?Ze:ge).get(L.envMap||q.environment),q.envMapRotation=q.environment!==null&&L.envMap===null?H.environmentRotation:L.envMapRotation,He===void 0&&(L.addEventListener("dispose",te),He=new Map,q.programs=He);let We=He.get(Le);if(We!==void 0){if(q.currentProgram===We&&q.lightsStateVersion===Ee)return uh(L,Ie),We}else Ie.uniforms=Y.getUniforms(L),L.onBeforeCompile(Ie,x),We=Y.acquireProgram(Ie,Le),He.set(Le,We),q.uniforms=Ie.uniforms;const ke=q.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(ke.clippingPlanes=oe.uniform),uh(L,Ie),q.needsLights=Sd(L),q.lightsStateVersion=Ee,q.needsLights&&(ke.ambientLightColor.value=V.state.ambient,ke.lightProbe.value=V.state.probe,ke.directionalLights.value=V.state.directional,ke.directionalLightShadows.value=V.state.directionalShadow,ke.spotLights.value=V.state.spot,ke.spotLightShadows.value=V.state.spotShadow,ke.rectAreaLights.value=V.state.rectArea,ke.ltc_1.value=V.state.rectAreaLTC1,ke.ltc_2.value=V.state.rectAreaLTC2,ke.pointLights.value=V.state.point,ke.pointLightShadows.value=V.state.pointShadow,ke.hemisphereLights.value=V.state.hemi,ke.directionalShadowMap.value=V.state.directionalShadowMap,ke.directionalShadowMatrix.value=V.state.directionalShadowMatrix,ke.spotShadowMap.value=V.state.spotShadowMap,ke.spotLightMatrix.value=V.state.spotLightMatrix,ke.spotLightMap.value=V.state.spotLightMap,ke.pointShadowMap.value=V.state.pointShadowMap,ke.pointShadowMatrix.value=V.state.pointShadowMatrix),q.currentProgram=We,q.uniformsList=null,We}function fh(L){if(L.uniformsList===null){const H=L.currentProgram.getUniforms();L.uniformsList=ka.seqWithValue(H.seq,L.uniforms)}return L.uniformsList}function uh(L,H){const j=me.get(L);j.outputColorSpace=H.outputColorSpace,j.batching=H.batching,j.batchingColor=H.batchingColor,j.instancing=H.instancing,j.instancingColor=H.instancingColor,j.instancingMorph=H.instancingMorph,j.skinning=H.skinning,j.morphTargets=H.morphTargets,j.morphNormals=H.morphNormals,j.morphColors=H.morphColors,j.morphTargetsCount=H.morphTargetsCount,j.numClippingPlanes=H.numClippingPlanes,j.numIntersection=H.numClipIntersection,j.vertexAlphas=H.vertexAlphas,j.vertexTangents=H.vertexTangents,j.toneMapping=H.toneMapping}function yd(L,H,j,q,V){H.isScene!==!0&&(H=le),we.resetTextureUnits();const ue=H.fog,Ee=q.isMeshStandardMaterial?H.environment:null,Ie=E===null?x.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:tn,Le=(q.isMeshStandardMaterial?Ze:ge).get(q.envMap||Ee),He=q.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,We=!!j.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),ke=!!j.morphAttributes.position,it=!!j.morphAttributes.normal,vt=!!j.morphAttributes.color;let It=qi;q.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(It=x.toneMapping);const Tt=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,yt=Tt!==void 0?Tt.length:0,Be=me.get(q),Pt=p.state.lights;if(Se===!0&&(X===!0||L!==M)){const sn=L===M&&q.id===y;oe.setState(q,L,sn)}let lt=!1;q.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==Pt.state.version||Be.outputColorSpace!==Ie||V.isBatchedMesh&&Be.batching===!1||!V.isBatchedMesh&&Be.batching===!0||V.isBatchedMesh&&Be.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Be.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Be.instancing===!1||!V.isInstancedMesh&&Be.instancing===!0||V.isSkinnedMesh&&Be.skinning===!1||!V.isSkinnedMesh&&Be.skinning===!0||V.isInstancedMesh&&Be.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Be.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Be.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Be.instancingMorph===!1&&V.morphTexture!==null||Be.envMap!==Le||q.fog===!0&&Be.fog!==ue||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==oe.numPlanes||Be.numIntersection!==oe.numIntersection)||Be.vertexAlphas!==He||Be.vertexTangents!==We||Be.morphTargets!==ke||Be.morphNormals!==it||Be.morphColors!==vt||Be.toneMapping!==It||Be.morphTargetsCount!==yt)&&(lt=!0):(lt=!0,Be.__version=q.version);let bn=Be.currentProgram;lt===!0&&(bn=Zr(q,H,V));let gs=!1,vn=!1,fr=!1;const Lt=bn.getUniforms(),Tn=Be.uniforms;if(re.useProgram(bn.program)&&(gs=!0,vn=!0,fr=!0),q.id!==y&&(y=q.id,vn=!0),gs||M!==L){re.buffers.depth.getReversed()&&L.reversedDepth!==!0&&(L._reversedDepth=!0,L.updateProjectionMatrix()),Lt.setValue(z,"projectionMatrix",L.projectionMatrix),Lt.setValue(z,"viewMatrix",L.matrixWorldInverse);const un=Lt.map.cameraPosition;un!==void 0&&un.setValue(z,pe.setFromMatrixPosition(L.matrixWorld)),ie.logarithmicDepthBuffer&&Lt.setValue(z,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Lt.setValue(z,"isOrthographic",L.isOrthographicCamera===!0),M!==L&&(M=L,vn=!0,fr=!0)}if(V.isSkinnedMesh){Lt.setOptional(z,V,"bindMatrix"),Lt.setOptional(z,V,"bindMatrixInverse");const sn=V.skeleton;sn&&(sn.boneTexture===null&&sn.computeBoneTexture(),Lt.setValue(z,"boneTexture",sn.boneTexture,we))}V.isBatchedMesh&&(Lt.setOptional(z,V,"batchingTexture"),Lt.setValue(z,"batchingTexture",V._matricesTexture,we),Lt.setOptional(z,V,"batchingIdTexture"),Lt.setValue(z,"batchingIdTexture",V._indirectTexture,we),Lt.setOptional(z,V,"batchingColorTexture"),V._colorsTexture!==null&&Lt.setValue(z,"batchingColorTexture",V._colorsTexture,we));const An=j.morphAttributes;if((An.position!==void 0||An.normal!==void 0||An.color!==void 0)&&ee.update(V,j,bn),(vn||Be.receiveShadow!==V.receiveShadow)&&(Be.receiveShadow=V.receiveShadow,Lt.setValue(z,"receiveShadow",V.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Tn.envMap.value=Le,Tn.flipEnvMap.value=Le.isCubeTexture&&Le.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&H.environment!==null&&(Tn.envMapIntensity.value=H.environmentIntensity),vn&&(Lt.setValue(z,"toneMappingExposure",x.toneMappingExposure),Be.needsLights&&Md(Tn,fr),ue&&q.fog===!0&&Q.refreshFogUniforms(Tn,ue),Q.refreshMaterialUniforms(Tn,q,k,O,p.state.transmissionRenderTarget[L.id]),ka.upload(z,fh(Be),Tn,we)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(ka.upload(z,fh(Be),Tn,we),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Lt.setValue(z,"center",V.center),Lt.setValue(z,"modelViewMatrix",V.modelViewMatrix),Lt.setValue(z,"normalMatrix",V.normalMatrix),Lt.setValue(z,"modelMatrix",V.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){const sn=q.uniformsGroups;for(let un=0,bo=sn.length;un<bo;un++){const Qi=sn[un];je.update(Qi,bn),je.bind(Qi,bn)}}return bn}function Md(L,H){L.ambientLightColor.needsUpdate=H,L.lightProbe.needsUpdate=H,L.directionalLights.needsUpdate=H,L.directionalLightShadows.needsUpdate=H,L.pointLights.needsUpdate=H,L.pointLightShadows.needsUpdate=H,L.spotLights.needsUpdate=H,L.spotLightShadows.needsUpdate=H,L.rectAreaLights.needsUpdate=H,L.hemisphereLights.needsUpdate=H}function Sd(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(L,H,j){const q=me.get(L);q.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),me.get(L.texture).__webglTexture=H,me.get(L.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:j,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,H){const j=me.get(L);j.__webglFramebuffer=H,j.__useDefaultFramebuffer=H===void 0};const wd=z.createFramebuffer();this.setRenderTarget=function(L,H=0,j=0){E=L,w=H,T=j;let q=!0,V=null,ue=!1,Ee=!1;if(L){const Le=me.get(L);if(Le.__useDefaultFramebuffer!==void 0)re.bindFramebuffer(z.FRAMEBUFFER,null),q=!1;else if(Le.__webglFramebuffer===void 0)we.setupRenderTarget(L);else if(Le.__hasExternalTextures)we.rebindTextures(L,me.get(L.texture).__webglTexture,me.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){const ke=L.depthTexture;if(Le.__boundDepthTexture!==ke){if(ke!==null&&me.has(ke)&&(L.width!==ke.image.width||L.height!==ke.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");we.setupDepthRenderbuffer(L)}}const He=L.texture;(He.isData3DTexture||He.isDataArrayTexture||He.isCompressedArrayTexture)&&(Ee=!0);const We=me.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(We[H])?V=We[H][j]:V=We[H],ue=!0):L.samples>0&&we.useMultisampledRTT(L)===!1?V=me.get(L).__webglMultisampledFramebuffer:Array.isArray(We)?V=We[j]:V=We,A.copy(L.viewport),R.copy(L.scissor),P=L.scissorTest}else A.copy(J).multiplyScalar(k).floor(),R.copy(fe).multiplyScalar(k).floor(),P=ae;if(j!==0&&(V=wd),re.bindFramebuffer(z.FRAMEBUFFER,V)&&q&&re.drawBuffers(L,V),re.viewport(A),re.scissor(R),re.setScissorTest(P),ue){const Le=me.get(L.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+H,Le.__webglTexture,j)}else if(Ee){const Le=H;for(let He=0;He<L.textures.length;He++){const We=me.get(L.textures[He]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+He,We.__webglTexture,j,Le)}}else if(L!==null&&j!==0){const Le=me.get(L.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Le.__webglTexture,j)}y=-1},this.readRenderTargetPixels=function(L,H,j,q,V,ue,Ee,Ie=0){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Le=me.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Ee!==void 0&&(Le=Le[Ee]),Le){re.bindFramebuffer(z.FRAMEBUFFER,Le);try{const He=L.textures[Ie],We=He.format,ke=He.type;if(!ie.textureFormatReadable(We)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ie.textureTypeReadable(ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=L.width-q&&j>=0&&j<=L.height-V&&(L.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Ie),z.readPixels(H,j,q,V,Ue.convert(We),Ue.convert(ke),ue))}finally{const He=E!==null?me.get(E).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,He)}}},this.readRenderTargetPixelsAsync=async function(L,H,j,q,V,ue,Ee,Ie=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Le=me.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Ee!==void 0&&(Le=Le[Ee]),Le)if(H>=0&&H<=L.width-q&&j>=0&&j<=L.height-V){re.bindFramebuffer(z.FRAMEBUFFER,Le);const He=L.textures[Ie],We=He.format,ke=He.type;if(!ie.textureFormatReadable(We))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ie.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const it=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,it),z.bufferData(z.PIXEL_PACK_BUFFER,ue.byteLength,z.STREAM_READ),L.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Ie),z.readPixels(H,j,q,V,Ue.convert(We),Ue.convert(ke),0);const vt=E!==null?me.get(E).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,vt);const It=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Vp(z,It,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,it),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ue),z.deleteBuffer(it),z.deleteSync(It),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,H=null,j=0){const q=Math.pow(2,-j),V=Math.floor(L.image.width*q),ue=Math.floor(L.image.height*q),Ee=H!==null?H.x:0,Ie=H!==null?H.y:0;we.setTexture2D(L,0),z.copyTexSubImage2D(z.TEXTURE_2D,j,0,0,Ee,Ie,V,ue),re.unbindTexture()};const Ed=z.createFramebuffer(),Td=z.createFramebuffer();this.copyTextureToTexture=function(L,H,j=null,q=null,V=0,ue=null){ue===null&&(V!==0?(Xr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ue=V,V=0):ue=0);let Ee,Ie,Le,He,We,ke,it,vt,It;const Tt=L.isCompressedTexture?L.mipmaps[ue]:L.image;if(j!==null)Ee=j.max.x-j.min.x,Ie=j.max.y-j.min.y,Le=j.isBox3?j.max.z-j.min.z:1,He=j.min.x,We=j.min.y,ke=j.isBox3?j.min.z:0;else{const An=Math.pow(2,-V);Ee=Math.floor(Tt.width*An),Ie=Math.floor(Tt.height*An),L.isDataArrayTexture?Le=Tt.depth:L.isData3DTexture?Le=Math.floor(Tt.depth*An):Le=1,He=0,We=0,ke=0}q!==null?(it=q.x,vt=q.y,It=q.z):(it=0,vt=0,It=0);const yt=Ue.convert(H.format),Be=Ue.convert(H.type);let Pt;H.isData3DTexture?(we.setTexture3D(H,0),Pt=z.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(we.setTexture2DArray(H,0),Pt=z.TEXTURE_2D_ARRAY):(we.setTexture2D(H,0),Pt=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,H.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,H.unpackAlignment);const lt=z.getParameter(z.UNPACK_ROW_LENGTH),bn=z.getParameter(z.UNPACK_IMAGE_HEIGHT),gs=z.getParameter(z.UNPACK_SKIP_PIXELS),vn=z.getParameter(z.UNPACK_SKIP_ROWS),fr=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,Tt.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Tt.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,He),z.pixelStorei(z.UNPACK_SKIP_ROWS,We),z.pixelStorei(z.UNPACK_SKIP_IMAGES,ke);const Lt=L.isDataArrayTexture||L.isData3DTexture,Tn=H.isDataArrayTexture||H.isData3DTexture;if(L.isDepthTexture){const An=me.get(L),sn=me.get(H),un=me.get(An.__renderTarget),bo=me.get(sn.__renderTarget);re.bindFramebuffer(z.READ_FRAMEBUFFER,un.__webglFramebuffer),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,bo.__webglFramebuffer);for(let Qi=0;Qi<Le;Qi++)Lt&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,me.get(L).__webglTexture,V,ke+Qi),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,me.get(H).__webglTexture,ue,It+Qi)),z.blitFramebuffer(He,We,Ee,Ie,it,vt,Ee,Ie,z.DEPTH_BUFFER_BIT,z.NEAREST);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(V!==0||L.isRenderTargetTexture||me.has(L)){const An=me.get(L),sn=me.get(H);re.bindFramebuffer(z.READ_FRAMEBUFFER,Ed),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,Td);for(let un=0;un<Le;un++)Lt?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,An.__webglTexture,V,ke+un):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,An.__webglTexture,V),Tn?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,sn.__webglTexture,ue,It+un):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,sn.__webglTexture,ue),V!==0?z.blitFramebuffer(He,We,Ee,Ie,it,vt,Ee,Ie,z.COLOR_BUFFER_BIT,z.NEAREST):Tn?z.copyTexSubImage3D(Pt,ue,it,vt,It+un,He,We,Ee,Ie):z.copyTexSubImage2D(Pt,ue,it,vt,He,We,Ee,Ie);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Tn?L.isDataTexture||L.isData3DTexture?z.texSubImage3D(Pt,ue,it,vt,It,Ee,Ie,Le,yt,Be,Tt.data):H.isCompressedArrayTexture?z.compressedTexSubImage3D(Pt,ue,it,vt,It,Ee,Ie,Le,yt,Tt.data):z.texSubImage3D(Pt,ue,it,vt,It,Ee,Ie,Le,yt,Be,Tt):L.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ue,it,vt,Ee,Ie,yt,Be,Tt.data):L.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ue,it,vt,Tt.width,Tt.height,yt,Tt.data):z.texSubImage2D(z.TEXTURE_2D,ue,it,vt,Ee,Ie,yt,Be,Tt);z.pixelStorei(z.UNPACK_ROW_LENGTH,lt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,bn),z.pixelStorei(z.UNPACK_SKIP_PIXELS,gs),z.pixelStorei(z.UNPACK_SKIP_ROWS,vn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,fr),ue===0&&H.generateMipmaps&&z.generateMipmap(Pt),re.unbindTexture()},this.initRenderTarget=function(L){me.get(L).__webglFramebuffer===void 0&&we.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?we.setTextureCube(L,0):L.isData3DTexture?we.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?we.setTexture2DArray(L,0):we.setTexture2D(L,0),re.unbindTexture()},this.resetState=function(){w=0,T=0,E=null,re.reset(),ye.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return si}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=at._getDrawingBufferColorSpace(e),t.unpackColorSpace=at._getUnpackColorSpace()}}function tx(i){const t=document.createElement("canvas");t.width=t.height=128;const n=t.getContext("2d"),s=en(10091);n.save(),n.translate(64,65),n.lineCap="round";function r(m,p,v,_){n.strokeStyle=v,n.lineWidth=_,n.beginPath(),n.ellipse(0,p,m,m*1.14,0,2.37,7.04),n.stroke()}r(38,0,"#130c0688",20),r(43,2,"#936442ac",6),r(37,-1,"#24150cf5",9),r(31,-2,"#1c1009bb",4),n.beginPath(),n.moveTo(-22,25),n.lineTo(-4,-16),n.lineTo(0,14),n.lineTo(5,-16),n.lineTo(22,25),n.closePath(),n.fillStyle="#301f14a2",n.fill();for(let m=0;m<860;m++){const p=s()*6.283,v=34+s()*22;n.fillStyle=m%2?"#ae8c6b56":"#2a140d7c",n.fillRect(Math.cos(p)*v,Math.sin(p)*v*1.06,s()*3.2,s()*2.8)}n.restore();const a=new Ji(t);a.colorSpace=Ct,a.anisotropy=4;const o=new Yn(.222,.247,2,2).rotateX(-Math.PI/2),l=new jr(new Float32Array(116).fill(-100),1);o.setAttribute("birth",l);const c={imprint:{value:a},age:{value:0},rain:{value:0}},f=new nn({uniforms:c,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,vertexShader:`
      attribute float birth;
      varying vec2 coord;
      varying float visibility;
      uniform float age,rain;
      void main(){
        coord=uv;
        visibility=(1.-smoothstep(6.,18.,age-birth))*(.61-.18*rain);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,fragmentShader:`
      uniform sampler2D imprint;
      varying vec2 coord;
      varying float visibility;
      void main(){
        vec4 col=texture2D(imprint,coord);
        gl_FragColor=vec4(col.rgb,col.a*visibility);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),h=new Kr(o,f,116);h.count=0,h.frustumCulled=!1,h.renderOrder=1,i.add(h);const u=new Mt,d=new N,g=new N(0,1,0);let b=0;return{age(m,p){c.age.value+=m*(1+3.7*p),c.rain.value=p},step(m,p,v,_){p<.038||Yr(m,v)||Math.abs(m-30)<1.46||v>98&&v<178&&Math.abs(m)>6.5&&Math.abs(m)<19||(d.set(ft(m-.081,v)-ft(m+.081,v),.162,ft(m,v-.081)-ft(m,v+.081)).normalize(),u.position.set(m,p+.009,v),u.quaternion.setFromUnitVectors(g,d),u.rotateY(-_+.14*(s()-.5)),u.scale.setScalar(.91+.145*s()),u.updateMatrix(),h.setMatrixAt(b,u.matrix),l.setX(b,c.age.value),l.needsUpdate=h.instanceMatrix.needsUpdate=!0,h.count=Math.min(116,h.count+1),b=(b+1)%116)}}}function nx(){const i=document.createElement("canvas");i.width=i.height=96;const e=i.getContext("2d"),t=e.createRadialGradient(48,48,1,48,48,48);for(const[n,s]of[[0,.93],[.3,.7],[.63,.23],[1,0]])t.addColorStop(n,"rgba(255,255,255,"+s+")");return e.fillStyle=t,e.fillRect(0,0,96,96),new Ji(i)}function ic(i,e,t,n,s,r){const a=new Vn;a.position.set(e,ft(e,t),t),a.rotation.y=s;const o=new ut(new qn(.14,2.45,.16),new Qt({color:5649961}));o.position.y=1.12,o.castShadow=!0,a.add(o);const l=document.createElement("canvas");l.width=640,l.height=128;const c=l.getContext("2d"),f=en(981);c.fillStyle="#753322",c.fillRect(0,0,640,128),c.strokeStyle="#fff3d3",c.lineWidth=3,c.strokeRect(9,10,622,108),c.fillStyle="#f6e5b8",c.font="bold 64px Georgia",c.textAlign="center",c.fillText(n,320+r*36,86,490),c.save(),c.translate(r>0?70:570,64),c.scale(r,1),c.beginPath(),c.moveTo(-36,0),c.lineTo(5,-31),c.lineTo(5,-10),c.lineTo(43,-10),c.lineTo(43,10),c.lineTo(5,10),c.lineTo(5,31),c.fill(),c.restore();for(let d=0;d<900;d++)c.fillStyle=f()>.4?"#120c072d":"#fffac721",c.fillRect(f()*640,f()*128,f()*49,f()*3);const h=new Ji(l);h.colorSpace=Ct,h.anisotropy=4;const u=new ut(new qn(2.34,.47,.085),new Qt({map:h,roughness:.92}));u.position.set(-.1*r,r===1?2.09:1.53,.13),u.rotation.z=-.025*r,u.castShadow=!0,a.add(u),i.add(a)}function ix(i,e){ic(i,-24,-65,"SAW MILL",.7,-1),ic(i,9,-100,"RAIL BRIDGE",Math.PI,1),ic(i,1,-100,"WILLOW FORD",Math.PI,-1);const t=en(1894),n=nx(),s=new Mt,r=["FL3","FR3","HL3","HR3"].map(w=>e.root.getObjectByName(w)),a=new Si({color:1314573,map:n,transparent:!0,depthWrite:!1,opacity:.65,polygonOffset:!0,polygonOffsetFactor:-2}),o=new Kr(new Yn(1,1).rotateX(-Math.PI/2),a,28);o.frustumCulled=!1,i.add(o);function l(w,T,E,y,M=0,A=ft(w,T)+.034){if(A<0)return;const R=(ft(w-.27,T)-ft(w+.27,T))/.54,P=(ft(w,T+.27)-ft(w,T-.27))/.54;s.position.set(w,A,T),s.rotation.set(Math.atan(P),-M,Math.atan(R),"ZXY"),s.scale.set(E,1,y),s.updateMatrix(),o.setMatrixAt(o.count++,s.matrix)}const c=tx(i),f=260,h=new N,u=new Float32Array(f*3),d=new Float32Array(f*3),g=new Float32Array(f),b=new ct,m=new Float32Array(3*f);b.setAttribute("life",new At(m,3)),b.setAttribute("position",new At(u,3)),b.setAttribute("shade",new At(d,3)),b.setAttribute("size",new At(g,1));const p=new ql(b,new nn({transparent:!0,depthWrite:!1,lights:!0,uniforms:{...zl.clone(Me.lights),height:{value:900}},vertexShader:`
    #include <packing>
    uniform float height;
    #if NUM_DIR_LIGHT_SHADOWS > 0
      uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
      uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
    #endif
    attribute float size;
    attribute vec3 shade,life;
    varying vec3 tone,params;
    varying vec4 shape;
    void main(){
      vec4 p=vec4(position,1.);
      vec4 q=modelViewMatrix*p;
      gl_Position=size>0.?projectionMatrix*q:vec4(2.,2.,2.,1.);
      float px=.5*height*projectionMatrix[1][1]/max(.1,-q.z);
      gl_PointSize=clamp(px*size,1.,221.);
      float lit=1.;
      #if NUM_DIR_LIGHT_SHADOWS > 0
        vec3 sc=(directionalShadowMatrix[0]*p).xyz;
        float blocker=unpackRGBAToDepth(texture2D(directionalShadowMap[0],sc.xy));
        lit=smoothstep(-.00038,.0001,blocker-sc.z);
      #endif
      tone=shade*mix(vec3(.29,.356,.46),vec3(1.,.93,.75),lit);
      params=life;
      shape=vec4((mat3(viewMatrix)*vec3(0,1,0)).xy*gl_PointSize/max(1.,px),size,float(gl_VertexID)*.618);
    }`,fragmentShader:`
    varying vec3 tone,params;
    varying vec4 shape;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*1597.137);}
    float noise(vec2 p){
      vec2 q=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(q),hash(q+vec2(1.,0.)),f.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),f.x),f.y);
    }
    void main(){
      vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
      float above=params.z+dot(p,shape.xy);
      float life=params.x;
      float alpha;
      if(params.y<.5){
        float billow=noise(p*5.+shape.w+life*.51);
        billow=.77*billow+.23*noise(p*15.-shape.w+life);
        float density=1.-smoothstep(.017,.48,length(p)+.17*(.49-billow));
        float soil=smoothstep(-.012,.123,above);
        alpha=density*(.125+billow*.31)*soil*smoothstep(.0,.16,life)*(1.-smoothstep(.18,1.,life));
      }else{
        alpha=(1.-smoothstep(.025,.24,dot(p,p)))*(.91-.88*life)*smoothstep(-.015,.021,above);
      }
      gl_FragColor=vec4(tone,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));p.onBeforeRender=w=>{p.material.uniforms.height.value=w.domElement.height},p.frustumCulled=!1,i.add(p);const v=Array.from({length:f},()=>({life:0})),_=[!1,!1,!1,!1],x=r.map(()=>new N(0,0,2));let S=0;return(w,T,E,y,M)=>{for(const I of x)I.z+=w;if(c.age(w,T.wet),o.count=0,!e.root.visible)return p.visible=!1,x;p.visible=!0;const{horseX:A,horseZ:R,horseYaw:P}=T;l(A,R,1.58,3.18,P),T.mounted||l(T.x,T.z,.96,.68);for(const{person:I}of E)if(I.root.visible){const F=I.root.position;l(F.x,F.z,.87,.82,0,F.y+.025)}for(const{mare:I,person:F}of y)if(I.root.visible){const D=I.root.position;l(D.x,D.z,1.58,3.18,-I.root.rotation.y),F.root.parent===i&&l(F.root.position.x,F.root.position.z,.82,.72)}for(const[I,F]of r.entries()){F.localToWorld(h.set(0,-.178,-.08));const D=ft(h.x,h.z),O=h.y-D<.057;if(O&&l(h.x,h.z,.39,.47,P),O&&!_[I]&&T.mounted&&Math.abs(T.speed)>.8&&!Yr(A,R)){const k=D<.035||T.wet>.4,$=k&&D>.035;k&&x[I].set(h.x,h.z,0),c.step(h.x,D,h.z,P);for(let K=0;K<(k?23:12);K++){const J=S++%f,fe=!k&&K<5,ae=fe?.49+t()*.42:.28+t()*.29,se=T.speed*t()*(fe?.137:.217);v[J]={life:ae,total:ae,dust:fe,floor:Math.max(0,D),diameter:fe?.48+t()*.48:k?.013+.028*t():.007+.019*t(),x:(t()-.5)*1.95-Math.sin(P)*se,y:fe?.28+t()*.52:.45+t()*2.7,z:(t()-.5)*1.73+Math.cos(P)*se},u.set([h.x,Math.max(0,D)+.032,h.z],J*3),d.set(k?$?[.23,.141,.074]:[1.05,1.22,1.44]:fe?[.602,.423,.233]:[.19,.117,.061],J*3)}}_[I]=O}for(let I=0;I<f;I++){const F=v[I];if(F.life<=0){g[I]=0,u[I*3+1]=-100;continue}F.life-=w,u[I*3]+=F.x*w,u[I*3+1]+=F.y*w,u[I*3+2]+=F.z*w;const D=1-bt(F.life/F.total);F.dust?(F.x+=w*.5,F.y*=1-.58*w):F.y-=w*9.81;const O=u[I*3+1]-F.floor;O<-.06&&(F.life=0),g[I]=F.diameter*(F.dust?.19+Math.sqrt(D):1-.64*D),m.set([D,F.dust?0:1,O],I*3)}o.instanceMatrix.needsUpdate=!0;for(const I of Object.values(b.attributes))I.needsUpdate=!0;return x}}let Aa;function If(i,e){const t=new Pi(i,e,e);return t.wrapS=t.wrapT=Dn,t.minFilter=ln,t.magFilter=Ot,t.generateMipmaps=!0,t.anisotropy=4,t.needsUpdate=!0,t}function sx(){if(Aa)return Aa;const i=512,e=en(1861),t=new Uint8Array(i*i*4),n=new Uint8Array(i*i*4),s=new Float32Array(i*i);for(let u=0;u<21500;u++){const d=e()*i,g=e()*i,b=7+e()**2*62,m=e()*2-1,p=(e()-.5)*.128,v=(e()-.5)*1.1;for(let _=0;_<b;_++){const x=_/b,S=g+_*p+m*x*(1-x)*5,w=S-Math.floor(S),T=d+_&511,E=v*(1-Math.abs(2*x-1)**3);s[T+(Math.floor(S)&511)*i]+=E*(1-w),s[T+(Math.floor(S+1)&511)*i]+=E*w}}const r=[4,8,16,32,64,128,256],a=r.map(u=>Float32Array.from({length:u*u},()=>e()-.5)),o=Float32Array.from({length:512},()=>e()*.84+.08),l=u=>bt(u)*255,{sin:c,cos:f,floor:h}=Math;for(let u=0;u<i;u++)for(let d=0;d<i;d++){const g=d+i*u,b=4*g;let m=0,p=0;for(let A=0;A<r.length;A++){const R=r[A],P=R-1,I=a[A],F=d*R/i,D=u*R/i,O=h(F),k=h(D),$=O+1&P,K=k+1&P,J=F-O,fe=D-k,ae=J*J*(3-2*J),se=fe*fe*(3-2*fe),Se=Et(Et(I[O+k*R],I[$+k*R],ae),Et(I[O+K*R],I[$+K*R],ae),se);m+=Se*(.83*.64**A),p+=Se*(A<3?.06:A===3?.38:.52)}const v=d/32,_=u/32;let x=9,S=9;for(let A=h(_)-1;A<=h(_)+1;A++)for(let R=h(v)-1;R<=h(v)+1;R++){const P=2*((A&15)*16+(R&15)),I=(v-R-o[P])**2+(_-A-o[P+1])**2;I<x?(S=x,x=I):I<S&&(S=I)}const w=Math.sqrt(S)-Math.sqrt(x),T=e()-.5;n[b]=l(.5+m),n[b+1]=l(.5+p*.73+T*.083),n[b+2]=l(Math.sqrt(x)),n[b+3]=l(w*2.35);const E=f(1.570796*d+.38*m),y=f(1.570796*u+.38*p),M=c(.392699*(d+u)+m*.4);t[b]=l(.5+.47*s[g]+.1*T),t[b+1]=l(.5+T*.84+p*.23),t[b+2]=l(.47+.26*(M>0?E:y)+.19*M+.094*p+T*.21),t[b+3]=l(.39+.22*p+.36*T+.21*bt(w*7)-.38*bt(1-w*18))}return Aa={fibres:{value:If(t,i)},marble:{value:If(n,i)}},Aa}const Uf=`
  varying vec3 vRest,vAxes,vComb;
  varying vec2 vRegion;
`,rx=`
  uniform sampler2D fibres, marble;
  uniform float rainOnCoat;
  uniform float stubble;
  float maskAt(float slot,float key){return 1.-step(.45,abs(slot-key));}
  float seam(float d,float halfWidth){
    float aa=max(.0001,fwidth(d)*.61);
    return (1.-smoothstep(max(0.,halfWidth-aa),halfWidth+aa,abs(d)))*min(1.,halfWidth/aa);
  }
  vec4 projectCloth(sampler2D field,vec3 p,vec3 w){
    return texture2D(field,p.zy)*w.x+texture2D(field,p.xz)*w.y+texture2D(field,p.xy)*w.z;
  }
  // Convert a relief height in metres into a view-space gradient. The
  // derivatives include the animated deformations and camera projection.
  vec3 emboss(vec3 n,vec3 p,float height){
    vec3 dx=dFdx(p), dy=dFdy(p);
    vec3 r1=cross(dy,n),r2=cross(n,dx);
    float det=dot(dx,r1);
    vec3 slope=(r1*dFdx(height)+r2*dFdy(height))*sign(det)/max(1.e-10,abs(det));
    return normalize(n-slope*inversesqrt(1.+dot(slope,slope)*3.));
  }
`,ax=`
  #include <color_fragment>
  vec3 p=vRest;
  vec3 planes=vAxes*vAxes;
  planes*=planes;
  planes/=max(.0001,dot(planes,vec3(1.)));
  float slot=floor(vRegion.x+.5);
  float ao=vRegion.y;
  float wetness=rainOnCoat;
  float scalePx=length(fwidth(p));
  float fine=1.-smoothstep(.003,.011,scalePx);
  vec4 m=projectCloth(marble,p*1.72,planes);
  vec4 d=projectCloth(marble,2.98*p+.36,planes);
  vec4 f=projectCloth(fibres,p*3.8,planes);
  float pores=f.a-.5;
  float speck=f.g-.5;
  float thread=f.b-.5;
  float rough=.66, metallic=0., sheen=0., strand=0., skin=0., relief=0., spec=1.;
  vec3 albedo=diffuseColor.rgb;
`,ox=`
  float brass=maskAt(slot,6.);
  float kerchief=maskAt(slot,4.);
  float leather=maskAt(slot,10.);
  float felt=maskAt(slot,1.);
  float sleeve=maskAt(slot,12.);
  float cape=maskAt(slot,11.);
  float oil=maskAt(slot,2.)+maskAt(slot,5.)+sleeve+cape;
  float twill=maskAt(slot,3.);
  float woven=oil+twill+kerchief+felt;
  skin=maskAt(slot,8.);
  float eye=maskAt(slot,9.);
  float hair=maskAt(slot,7.);
  float dust=(1.-smoothstep(.19,.85,p.y+.18*m.r))*smoothstep(.38,.83,d.r);
  // Directional folds follow the body instead of the screen. Bunched cloth
  // below the shoulder and at the elbow breaks up the smooth sleeve.
  float side=abs(p.x);
  float tension=exp(-pow(abs(p.y-1.115)*7.7,2.));
  float dart=(side-.04)*14.+p.y*3.+m.r*.42;
  float pleat=sin(6.283*dart+2.6*sin(p.y*14.))*.38;
  float wrinkle=sin(p.y*126.+p.z*33.+side*24.+m.r*4.+sin(13.*side)*4.);
  float narrow=sin(p.y*202.-p.z*35.-side*51.+d.r*2.+sin(p.y*41.));
  float fold=mix(pleat,wrinkle*.59+.26*narrow,.16+.73*tension);
  fold*=.56+.52*d.r;
  fold=mix(fold,wrinkle*.25+narrow*.32+.2*pleat,cape*.85+kerchief);
  float seams=seam(side-.044-.038*abs(p.y-1.08),.0019)*maskAt(slot,2.)*smoothstep(.07,.108,p.z);
  float armSeam=seam(p.z-.021-.015*sin(p.y*9.),.0024)*sleeve;
  float shoulderRadius=length(vec2((p.x-sign(p.x)*.181)*.94,p.z));
  float capDistance=p.y-1.354-.013*sin(21.*side+11.*p.z)-.18*shoulderRadius;
  float capSeam=seam(capDistance,.0026)*sleeve;
  float whip=seam(capDistance-.0042,.00122)*sleeve*(.53+.46*sin(594.*(p.x+p.z)));
  float buttons=sin(p.y*670.)*.5+.5;
  float binding=seam(p.y-.895,.0021)*sleeve+seam(p.y-.907,.0013)*sleeve;
  float yokeDist=p.y-1.337+.069*pow(abs(p.z-.005)/.15,3.);
  float stitch=seam(yokeDist-.015,.00175)*cape*(.6+.4*sin(538.*p.x));
  float piping=seam(yokeDist-.021,.0011)*cape;
  float rimDist=length(vec2(p.x,(p.z+.018)/1.13));
  float brim=felt*(seam(rimDist-.187,.0018)+seam(rimDist-.181,.0012));
  float fade=clamp(.4+.5*m.r+.18*d.g+.14*fold,0.,1.);
  float bleached=smoothstep(.47,.88,d.r*.7+m.r*.3);
  float rain=wetness*clamp(.65+.4*vAxes.y+.48*m.r+.19*d.g,0.,1.);
  vec3 cloth=albedo*(.69+.39*fade+.19*(m.g-.5)+.39*(d.r-.5)+(.56-.36*felt)*thread+.23*speck);
  cloth*=1.+(.21+.09*sleeve)*fold-(seams+armSeam+capSeam)*.31;
  cloth=mix(cloth,vec3(.49,.301,.137),.13*oil*bleached);
  cloth*=1.-.34*rain;
  cloth+=vec3(.29,.17,.068)*(piping*.68+stitch+whip*.6+brim*.32+binding*.56+buttons*.6*(armSeam+seams));
  // Tiny cream calico diamonds printed into the red foulard.
  vec2 silk=vec2(p.x+.44*p.z,p.y-.43*p.z)/.034;
  vec2 repeatPrint=abs(fract(silk)-.5);
  float flower=seam((repeatPrint.x+repeatPrint.y-.18)*.034,.0014);
  float printInk=flower+.55*seam(length(repeatPrint)*.034,.0015);
  cloth=mix(cloth,vec3(.73,.49,.23)*(.77+.28*m.r),min(1.,kerchief*printInk*.83));
  albedo=mix(albedo,cloth,woven);
  // Burnished satchel flap. Hand stitching, abrasion along raised edges,
  // scoring on the shoulder strap and pebbled grain on darker hides.
  vec2 pouch=abs(p.xy-vec2(.081,1.085));
  float nearFlap=step(.188,p.z)*step(.942,p.y)*step(p.y,1.15)*step(pouch.x,.15);
  float edge=max(pouch.x-.133,pouch.y-.047);
  float holes=seam(edge,.0017)*(.62+.38*sin(592.*(p.x+p.y)));
  float belt=seam(abs(p.x+.168-.820*(1.416-p.y))-.019,.0018)*step(1.14,p.y)*step(.074,abs(p.z));
  vec3 hide=albedo*(.86+.34*(m.g-.5)+.34*(d.r-.5)+.44*pores+.13*speck);
  hide+=vec3(.124,.061,.027)*smoothstep(.55,.87,d.r)*(.16+.68*m.g);
  hide+=vec3(.35,.19,.083)*(nearFlap*holes+(.52+.23*sin(702.*p.y))*belt);
  albedo=mix(albedo,hide*(1.-rain*.22),leather);
  albedo=mix(albedo,vec3(.235,.132,.063),dust*.33*(1.-rain));
  // Rest-space perfusion over the cheeks, nasal tip and ears. Cheekbone
  // freckles and jaw stubble fade out well before their texels alias.
  vec2 cheeks=(vec2(side,p.y)-vec2(.039,1.568))/vec2(.026,.017);
  vec2 nose=vec2(p.x,p.y-1.557)/vec2(.014,.011);
  float face=smoothstep(.049,.087,-p.z);
  float blush=face*(.79*exp(-dot(cheeks,cheeks))+.75*exp(-dot(nose,nose)))+.37*smoothstep(.069,.082,side);
  vec4 pores2=texture2D(marble,p.xy*8.+.42);
  float freckles=(1.-smoothstep(.049,.146,pores2.b))*smoothstep(.36,.67,pores2.g)*fine*blush;
  float shadowLine=1.531+.037*smoothstep(.021,.072,side)+.008*(pores2.r-.5);
  float beard=(1.-smoothstep(shadowLine-.016,shadowLine+.006,p.y))+
      .49*exp(-pow(abs(p.y-1.538+.2*side)*132.,2.));
  vec3 flesh=albedo*vec3(.94,.963,.99)*(1.+.126*speck+.083*(pores2.g-.5)-.31*freckles);
  flesh*=1.+vec3(.081,-.147,-.129)*blush;
  flesh*=1.-stubble*vec3(.345,.249,.189)*clamp(beard,0.,1.)*smoothstep(.019,.078,-p.z)*(.77+1.08*speck);
  albedo=mix(albedo,flesh,skin);
  vec2 roots=vec2(p.y-.42*side+.21*p.z,side+.83*p.y+.35*p.z);
  float tress=texture2D(fibres,roots*vec2(1.68,4.36)).r-.5;
  albedo*=1.+hair*(.24*speck+.41*(d.g-.5)+1.05*tress);
  albedo*=1.-brass*.37*smoothstep(.4,.68,m.g);
  // Only waxed and tanned finishes collect a sharp film of water.
  rough=.88*felt+.82*twill+.8*kerchief+.777*oil+.639*leather+.343*brass+.623*skin+.208*eye+.49*hair;
  rough+=.094*(.52-d.g)+.049*speck-rain*(.162*oil+.144*leather+.065*(felt+twill+skin+hair));
  metallic=.86*brass;
  spec=1.-.62*woven-.59*skin-.41*leather+rain*.127;
  sheen=.6*felt+.35*(oil+twill)+.55*kerchief+.17*leather;
  strand=hair*.66;
  relief=woven*((.00043-.00031*felt)*thread+.00024*speck+.00096*(m.g-.5)+.00053*stitch+.00028*binding);
  relief+=(oil+.51*twill+.32*kerchief)*.00227*fold+.00072*whip-.00096*capSeam;
  relief+=leather*(.00037*pores+.00081*(d.g-.5)+.00042*nearFlap*holes);
  relief+=skin*.00012*speck+brass*.00016*pores+hair*(.00039*speck+.00061*tress);
  // Water beads on the hydrophobic finish. Wool and cotton absorb the rain.
  // The field follows the bind pose so points of water stay on the cloth.
  if(wetness>.025){
    float above=smoothstep(-.48,.76,vAxes.y);
    float exposed=(.23+.77*above)*(.56+.44*ao)*wetness;
    vec4 droplet=projectCloth(marble,vec3(p.x*5.8,p.y*4.7,p.z*5.8)+.56,planes);
    float radius=.061+.178*smoothstep(.17,.81,droplet.r);
    float cap=1.-smoothstep(.031,radius+.031,droplet.b);
    float wax=oil+.87*leather+.64*brass;
    float bead=cap*exposed*wax*fine*smoothstep(.25,.74,droplet.g);
    float film=exposed*wax*smoothstep(.27,.91,.39*m.r+.33*d.r+.27*m.g+.21*above);
    rough=mix(rough,.302-.13*bead,clamp(.86*film+bead,0.,1.));
    spec+=.62*film+.59*bead;
    albedo*=1.-.26*film-.3*bead;
    relief+=.00192*bead;
  }
`,cx=`
  float hide=maskAt(slot,0.);
  float fur=maskAt(slot,1.);
  float mane=maskAt(slot,2.);
  float tail=maskAt(slot,3.);
  float brass=maskAt(slot,4.);
  float lid=maskAt(slot,5.);
  float eye=maskAt(slot,9.);
  float hoof=maskAt(slot,6.);
  float wool=maskAt(slot,7.);
  float muzzle=maskAt(slot,8.);
  float plume=mane+tail;
  // Comb the body along the ribs, fan out at the whorl on the flank and
  // turn the nap down over the croup and forelegs.
  float hip=smoothstep(.21,.78,p.z);
  float neck=1.-smoothstep(-1.26,-.68,p.z);
  float leg=1.-smoothstep(.66,1.22,p.y);
  float turn=max(max(leg,neck*.82),hip*.82);
  float ripple=.0037*(d.g-.5)+.006*(m.r-.5);
  vec2 side=vec2(p.z,p.y+.066*sin(6.4*p.z+4.*p.y)+.018*cos(12.*p.x));
  vec2 sideB=vec2(p.y,p.z+.076*sin(5.7*p.y+3.*p.z));
  vec2 rear=vec2(p.y,p.x*(1.+.23*sin(7.*p.y-3.*p.z))-.024*sin(p.y*6.3+2.*p.z));
  vec2 top=vec2(p.z,p.x+.059*sin(p.z*5.2+1.83*p.x)+.012*cos(p.y*16.));
  vec2 scaleNap=mix(vec2(2.29,3.58),vec2(.82,4.4),plume);
  // Lower frequency strokes remain resolved at the normal riding distance.
  vec2 waves=vec2(0.,ripple);
  float napS=mix(texture2D(fibres,scaleNap*(side+waves)).r,
                 texture2D(fibres,scaleNap*(sideB+waves)).r,max(turn,plume));
  float napX=texture2D(fibres,(top+waves)*scaleNap).r;
  float napY=texture2D(fibres,(rear+waves)*scaleNap).r;
  float nap=dot(planes,vec3(napS,napX,napY))-.5;
  // Hair fans out from above the eyes and lies along the bridge of the
  // nose. Use a separate, finer pattern to break up the long flank streaks.
  vec2 skull=vec2(p.y+.028*sin(p.z*15.+p.y*3.),p.z-.67*p.y+.052*sin(9.*p.y));
  float cheek=smoothstep(1.01,1.31,-p.z)*smoothstep(1.35,1.58,p.y);
  float headNap=texture2D(fibres,(skull+waves*.47)*vec2(3.56,5.2)).r;
  float frontal=texture2D(fibres,vec2(p.y*3.27,p.x*(4.76+.71*sin(p.y*19.)))).r;
  nap=mix(nap,mix(headNap,frontal,planes.z)-.5,cheek*fur*.84);
  float clumps=dot(planes,vec3(
    texture2D(fibres,(mix(side,sideB,turn)+waves)*vec2(1.05,1.55)).r,
    texture2D(fibres,(top+waves)*vec2(1.,1.6)).r,
    texture2D(fibres,(rear+waves)*vec2(.77,1.5)).r))-.5;
  // Dapple rings break into roaning flecks at the edges. Soften the
  // central blaze, darken the dock and keep the stockings clean.
  vec3 fleece=p+.024*(m.rgb-.5)+.009*(d.rgb-.5);
  vec4 bloom=projectCloth(marble,fleece*.697,planes);
  float fleck=texture2D(marble,(rear+waves)*1.39).g;
  float islands=1.-smoothstep(.08,.49,bloom.b+.29*(m.g-.5)+.16*nap+.21*(d.g-.5));
  float cloud=smoothstep(.31,.7,bloom.r*.62+.38*d.r);
  float roan=(.31+.69*cloud)*smoothstep(.68,1.14,p.y)*(1.-neck);
  float dock=exp(-abs(p.x)*15.)*smoothstep(.82,.98,p.z);
  float pad=(1.-smoothstep(.43,.62,abs(p.z)))*smoothstep(.73,1.23,p.y);
  float bloomShade=.87+(.55*islands-.16)*roan+.17*(bloom.g-.5)+.13*(fleck-.5);
  bloomShade*=1.-.34*dock-.29*pad-.13*smoothstep(1.44,1.63,p.y)*hip;
  vec3 coat=albedo*bloomShade;
  coat=mix(coat,coat*vec3(.64,.68,.76),smoothstep(.19,.71,1.-bloom.r)*roan);
  // The blaze is part of the grey coat, with individual hairs running
  // across its irregular boundary. The skin can deform without a raised seam.
  float center=.0043*sin(28.*p.y)+.0035*sin(47.*p.y+1.);
  float stripe=.011+.017*exp(-pow(abs(p.y-1.89)*17.,2.))+.01*exp(-pow(abs(p.y-1.544)*21.,2.));
  float blaze=(1.-smoothstep(stripe*.51,stripe*1.23,abs(p.x-center)+.012*nap+.011*(d.g-.5)));
  blaze*=smoothstep(1.523,1.567,p.y)*(1.-smoothstep(1.91,1.975,p.y))*smoothstep(1.307,1.345,-p.z);
  coat=mix(coat,vec3(.789,.728,.641)*(.84+.22*m.g),blaze);
  float orbit=length(vec2((p.y-1.876-.2*(p.z+1.302))/.031,(p.z+1.302)/.046));
  float socket=(1.-smoothstep(.65,1.64,orbit+.139*nap))*smoothstep(.066,.12,abs(p.x));
  coat*=1.-.69*socket;
  // A little brown-pink skin shows through the lower lip and nostril rim.
  // Velvet at the muzzle, a curved lip line and the shadow in the flared
  // nostril all live on the same surface as the face.
  float velvet=(1.-smoothstep(1.522,1.646,p.y+.024*(d.g-.51)+.006*nap))*smoothstep(1.26,1.376,-p.z);
  float noseA=.571*(abs(p.x)-.072)+.821*(p.z+1.507);
  float noseB=p.y-1.504+.244*noseA;
  float nostril=length(vec2(noseA/(.038+.007*smoothstep(-.021,.02,noseB)),
                          noseB/(.018+.006*smoothstep(-.017,.026,-noseA))));
  float outer=smoothstep(.019,.046,.821*abs(p.x)-.571*(p.z+1.48));
  float opening=(1.-smoothstep(.68,.936,nostril+.062*pores))*outer;
  float lip=seam(p.y-1.453-.16*(p.z+1.495),.0029)*smoothstep(1.422,1.514,-p.z);
  vec3 muzzleTint=mix(vec3(.044,.035,.031),vec3(.167,.129,.105),.46*m.g+.27*d.r+.2*pores);
  muzzleTint*=1.-.43*(1.-smoothstep(.85,1.17,nostril))*outer-.77*lip;
  muzzleTint+=vec3(.046,.018,.012)*seam(1.-nostril,.179)*outer;
  muzzleTint+=vec3(.042,.017,.009)*(1.-smoothstep(1.42,1.456,p.y))*d.r;
  muzzleTint=mix(muzzleTint,vec3(.008,.004,.003),opening);
  coat=mix(coat,muzzleTint,velvet);
  float wetLocks=wetness*smoothstep(.35,.75,.52*clumps+.46*m.g+.46*d.r+.2*nap);
  coat*=1.+.91*nap+.42*clumps+.21*speck-.128*wetLocks;
  float rain=wetness*clamp(.73+.24*vAxes.y+.63*(m.r-.3)+.23*clumps,.12,1.);
  coat*=1.-.27*rain;
  coat=mix(coat,vec3(.12,.064,.031),.53*(1.-smoothstep(.09,.37,p.y+.08*(d.g-.5)))*(.53+.47*wetness));
  albedo=mix(albedo,coat,fur);
  albedo*=1.+plume*(1.18*nap+.4*clumps-.25*rain);
  albedo*=1.+hide*(.71*pores+.27*(d.g-.5)+.48*(m.r-.5)-.22*rain);
  albedo+=vec3(.101,.043,.019)*smoothstep(.55,.79,m.g)*d.r*hide;
  albedo*=1.+wool*(.73*thread+.27*speck+.46*(m.g-.5)-.28*rain);
  albedo*=1.-brass*.39*smoothstep(.39,.69,d.g);
  albedo*=1.+muzzle*(.94*nap+.64*speck+.28*(d.r-.5));
  float tip=smoothstep(2.079,2.164,p.y);
  albedo*=1.-tip*(.68+.23*nap)*(fur+muzzle);
  metallic=brass*.84;
  float muscle=.5+.5*sin(19.*p.y+8.*p.z+2.7*sin(9.*p.z));
  rough=fur*(.565+.063*muscle-.18*rain+.049*velvet)+plume*(.437-.111*rain)+
    (.548-.204*rain)*hide+brass*.32+lid*.471+eye*.14+(.48-.18*rain)*hoof+
    (.85-.17*rain)*wool+.371*muzzle;
  rough-=.099*nap+.115*(m.g-.5)+.041*wetLocks*(fur+plume);
  strand=fur*(.7+.38*clumps)*(1.-velvet)+plume*1.46;
  spec=1.-(.48+.49*opening)*fur-.69*plume-.58*wool-.21*hide-.52*lid;
  sheen=.63*fur+.34*plume+.54*wool+.13*hide;
  relief=fur*(.00053*nap+(.00042+.00033*wetLocks)*clumps+.00029*(m.g-.5)+.0016*muscle);
  relief+=plume*(.00082*nap+.00068*clumps);
  relief+=wool*(.00066*thread+.00047*(d.g-.5))+muzzle*.00059*nap;
  relief+=hide*(.00107*pores+.00072*(d.g-.5))+brass*.00019*pores;
  vec2 iris=vec2((p.z+1.304)*36.,(p.y-1.876-.141*(p.z+1.304))*48.);
  float irisR=length(iris);
  float pupil=1.-smoothstep(.82,1.06,length(iris*vec2(1.33,2.64)));
  float limbus=1.-smoothstep(.75,1.,irisR);
  float theta=atan(iris.y,iris.x);
  float radial=.67+.13*sin(theta*48.+irisR*3.+m.g)+.09*cos(theta*73.-irisR*7.)+.17*speck;
  vec3 amber=vec3(.113,.044,.013)*radial*(1.-pupil)*limbus*(.84-.51*iris.y);
  albedo=mix(albedo,vec3(.006,.003,.0019)+amber,eye);
  rough=mix(rough,.143,eye);
  rough=mix(rough,.306,lid);
  spec+=.19*lid;
`,lx=`
  // Directional sheen, and a narrower shifted reflection following the
  // skinned hair tangent. Both use the actual visibility of the sun.
  vec3 eyeDir=normalize(vViewPosition);
  float facing=clamp(dot(normal,eyeDir),0.,1.);
  vec3 lightDir=directLight.direction;
  float nDotL=dot(normal,lightDir);
  float towards=max(0.,dot(-eyeDir,lightDir));
  float grazing=pow(1.-facing,3.);
  vec3 fibreTint=sqrt(max(vec3(.004),albedo));
  float fuzz=sheen*(1.-.58*wetness)*grazing;
  outgoingLight+=fibreTint*fuzz*ao*(vec3(.176,.202,.26)+
      directLight.color*(.47+.76*towards)*smoothstep(-.55,.22,nDotL));
  vec3 groom=vComb-normal*dot(normal,vComb);
  vec3 tangent=groom*inversesqrt(max(1.e-5,dot(groom,groom)));
  vec3 halfVec=normalize(lightDir+eyeDir);
  float axial=dot(tangent,halfVec)+.081+.06*(m.g-.5);
  float lobe=exp(-axial*axial*mix(33.,71.,wetness));
  float soft=exp(-abs(axial-.159)*7.);
  float catchLight=(.05*lobe+.042*soft)*(.35+.65*max(0.,nDotL));
  outgoingLight+=ao*strand*catchLight*(.53+.84*fibreTint)*directLight.color*
     smoothstep(-.18,.41,nDotL)*(.62+.38*wetness);
  // Thin skin admits a warm, wrapped light contribution around the terminator.
  outgoingLight+=skin*albedo*vec3(.145,.047,.024)*directLight.color*
     smoothstep(-.58,-.02,nDotL)*(1.-smoothstep(-.01,.61,nDotL));
  // Reflection of the bright half of the sky on the convex eye.
  vec3 vista=reflect(-eyeDir,normal)*mat3(viewMatrix);
  outgoingLight+=eye*vec3(.039,.055,.066)*smoothstep(.15,.49,vista.y)*
    (.55+.38*smoothstep(.01,.83,abs(vista.x)))*(.87-.39*wetness);
  #include <opaque_fragment>
`;function qu(i,e,t=!1){const n=i.clone();n.side=e?oi:kt,n.shadowSide=kt,n.forceSinglePass=!0;const s=n.userData.rainOnCoat={value:0},r=n.userData.blink={value:0},a=sx();return n.customProgramCacheKey=()=>e?"groomed mare":"courier cloth",n.onBeforeCompile=o=>{Object.assign(o.uniforms,a,{rainOnCoat:s,stubble:{value:Number(t)},blink:r});const l=e?`
      vRegion=vec2(floor(uv.x*16.+.0001),uv.y);
      float mane=step(1.5,vRegion.x)*step(vRegion.x,3.5);
      float hang=max(mane,max(smoothstep(.12,.78,position.z),1.-smoothstep(.62,1.33,position.y)));
      hang=max(hang,1.-smoothstep(-1.21,-.66,position.z));
      vec3 hairDir=mix(vec3(.062,-.28,1.),vec3(.07,-1.,.23),hang);
    `:`
      vRegion=vec2(floor(uv.y*16.),fract(uv.y*16.)/.875);
      vec3 hairDir=vec3(.015,-1.,.12);
    `;o.vertexShader=`uniform float blink;
`+Uf+o.vertexShader.replace("#include <skinnormal_vertex>",`
      #include <skinnormal_vertex>
      vRest=position;
      vAxes=normal;
      ${l}
      vComb=normalMatrix*mat3(skinMatrix)*hairDir;
    `),e||(o.vertexShader=o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float around=1.-smoothstep(.013,.021,abs(abs(position.x)-.031));
      float lids=1.-smoothstep(.006,.014,abs(position.y-1.596));
      float amount=blink*around*lids*smoothstep(.074,.091,-position.z);
      transformed.y=mix(position.y,1.5943,amount);
      if(vRegion.x==9.)transformed.z+=.007*amount;
    `)),o.fragmentShader=Uf+rx+o.fragmentShader.replace("#include <color_fragment>",ax+(e?cx:ox)+`
        diffuseColor.rgb=clamp(albedo,vec3(.001),vec3(1.));
      `).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(rough,.108,.97);").replace("#include <metalnessmap_fragment>","float metalnessFactor=metallic;").replace("#include <normal_fragment_maps>","normal=emboss(normal,-vViewPosition,relief*(.45+.55*fine));").replace("#include <lights_physical_fragment>",`
        #include <lights_physical_fragment>
        material.specularColor*=spec;
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float occlusion=mix(.31,1.,ao);
        reflectedLight.indirectDiffuse*=occlusion;
        reflectedLight.indirectSpecular*=occlusion;
        reflectedLight.directDiffuse*=.71+.29*ao;
      `).replace("#include <opaque_fragment>",lx)},n}function hx(i){const{uv:e,position:t}=i.attributes,n=new Int32Array(e.count).fill(-1),s=i.index.array;function r(l){for(;n[l]!==l;)l=n[l];return l}for(let l=0;l<e.count;l++){const c=e.getX(l)*16;(c>2&&c<2.5||c>3&&c<3.5)&&(n[l]=l)}for(let l=0;l<s.length;l+=3){const c=s[l],f=s[l+1],h=s[l+2];if(n[c]<0||n[f]<0||n[h]<0)continue;const u=r(c);n[r(f)]=u,n[r(h)]=u}const a=new Map,o=new N;for(let l=0;l<e.count;l++){if(n[l]<0)continue;const c=r(l);let f=a.get(c);f||(f=[],a.set(c,f));const h=Math.round(e.getX(l)*16%1*64)-1,u=f[h]??={p:new N,id:l,n:0};u.n++,u.p.add(o.fromBufferAttribute(t,l))}for(const l of a.values())for(const c of l)c.p.divideScalar(c.n);return a}function fx(i){const{position:e,color:t,normal:n,skinIndex:s,skinWeight:r,uv:a}=i.attributes,o=en(19377),l=Math.PI,c={position:[],normal:[],color:[],width:[],comb:[],fly:[],skinIndex:[],skinWeight:[]},f=[],h=new N,u=new N,d=new N,g=new N,b=new N,m=new N,p=new N,v=new N;function _(R,P,I,F=0,D=0){if(c.position.push(h.x,h.y,h.z),c.normal.push(u.x,u.y,u.z),c.comb.push(g.x,g.y,g.z),c.color.push(d.x,d.y,d.z),c.width.push(R,P),c.fly.push(F,D),typeof I=="number"){const O=I*4;for(let k=O;k<O+4;k++)c.skinIndex.push(s.array[k]),c.skinWeight.push(r.array[k])}else for(let O=0;O<4;O++)c.skinIndex.push(I[O]?.[0]??0),c.skinWeight.push(I[O]?.[1]??0)}const x=hx(i);for(const R of x.values()){const P=R.length>12,I=P?11:7;for(let F=0;F<I;F++){const D=o()*l*2,O=o()*l*2,k=(o()-.5)*(P?.073:.055),$=.002+o()*(P?.023:.017),K=32e-5+o()*47e-5,J=.54+o()**2*2.03,fe=c.position.length/3;for(let ae=0;ae<R.length;ae++){const se=R[ae],Se=ae/(R.length-1);g.subVectors(R[Math.min(ae+1,R.length-1)].p,R[Math.max(ae-1,0)].p).normalize(),p.set(Math.cos(D),0,Math.sin(D)).addScaledVector(g,-p.dot(g)).normalize(),u.copy(p);const X=$*(1+.42*Math.sin(Se*10+O))*Math.min(1,Se*5);h.copy(se.p).addScaledVector(u,X),h.x+=Se*Se*k,h.y-=Se**3*(.027+.022*Math.sin(O)),d.fromBufferAttribute(t,se.id).multiplyScalar(J*(.7+.3*Se));const Z=K*(1-Se**3*.984),pe=Se*Se*(P?1:.74);_(Z,1,se.id,pe,O),_(-Z,1,se.id,pe,O);const _e=fe+ae*2;ae&&f.push(_e-2,_e-1,_e,_e,_e-1,_e+1)}}}const S=f.length,w=i.index.array,T=(R,P)=>P[1]-R[1],E=new Map;let y=0;for(let R=0;R<w.length;R+=3){const P=Math.min(w[R],w[R+1],w[R+2]),I=w[R]===P?0:w[R+1]===P?1:2,F=P,D=w[R+(I+1)%3],O=w[R+(I+2)%3];if(a.getX(F)!==1/16||e.getY(F)<.56)continue;p.fromBufferAttribute(e,F),b.fromBufferAttribute(e,D).sub(p),m.fromBufferAttribute(e,O).sub(p);const k=v.crossVectors(b,m).length()*.5,$=Math.floor(k*8520+o());for(let K=0;K<$;K++){let J=o(),fe=o();if(J+fe>1&&(J=1-J,fe=1-fe),h.copy(p).addScaledVector(b,J).addScaledVector(m,fe),Math.abs(h.z)<.49&&h.y>1.04||h.z<-1.32&&h.y<1.75||((h.z+1.302)/.046)**2+((h.y-1.877)/.039)**2<1)continue;const ae=1-J-fe;u.set(0,0,0),d.set(0,0,0),E.clear();for(const Pe of[F,D,O]){const ze=Pe===F?ae:Pe===D?J:fe;v.fromBufferAttribute(n,Pe),u.addScaledVector(v,ze),v.fromBufferAttribute(t,Pe),d.addScaledVector(v,ze);for(let z=0;z<4;z++){const Ce=Pe*4+z,ne=s.array[Ce],ie=r.array[Ce]*ze;ie>0&&E.set(ne,(E.get(ne)??0)+ie)}}u.normalize();const se=Array.from(E).sort(T).slice(0,4),Se=se.reduce((Pe,ze)=>Pe+ze[1],0);for(const Pe of se)Pe[1]/=Se;d.multiplyScalar(.56+o()*.57);const X=Math.max(1-ht(.69,1.24,h.y),ht(.16,.9,h.z),1-ht(-1.17,-.65,h.z));g.set(.23*(o()-.5)+.13*Math.sin(7*h.z),-.25-.82*X+.075*Math.sin(8*h.y),1-.88*X),g.addScaledVector(u,-u.dot(g)).normalize();const Z=ht(-1.34,-.97,h.z),pe=(.009+o()*.013)*(.6+.4*ht(.56,1,h.y))*(.47+.53*Z),_e=(34e-5+4e-4*o())*(.64+.36*Z),le=c.position.length/3;h.addScaledVector(u,-51e-5),_(_e,0,se),_(-_e,0,se),h.addScaledVector(g,pe).addScaledVector(u,pe*(.16+.23*o())),_(0,0,se),f.push(le,le+1,le+2),y++}}const M=new ct;for(const[R,P]of Object.entries(c)){const I=R==="width"||R==="fly"?2:R.startsWith("skin")?4:3,F=R==="skinIndex"?Ol:Je;M.setAttribute(R,new F(P,I))}M.setIndex(f);const A=Array.from(x.values()).reduce((R,P)=>R+(P.length>12?11:7),0);return M.userData={guides:x.size,strands:A,hairs:y,longIndices:S},M}function ux(i){const e=fx(i.geometry),t=new lo({vertexColors:!0,side:kt}),n=i.material.userData.rainOnCoat,s=t.userData.breeze={value:new N};t.customProgramCacheKey=()=>"separate guard coat",t.onBeforeCompile=a=>{a.uniforms.squall=n,a.uniforms.breeze=s,a.vertexShader=`
      attribute vec2 width,fly;
      uniform vec3 breeze;
      attribute vec3 comb;
      varying vec3 strand;
      varying float longHair;
      uniform float squall;
    `+a.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float t=breeze.x;
      float gust=sin(t*3.4-4.*position.y+fly.y*.25)+.43*sin(6.4*t+fly.y+position.z*5.);
      float lift=fly.x*(1.-.44*squall);
      transformed.x+=lift*(gust*(.006+.012*breeze.y)-.017*breeze.z);
      transformed.y+=lift*(.004+.011*breeze.y)*sin(t*5.2+fly.y+position.y*4.);
      transformed.z+=lift*breeze.y*(.039+.017*gust);
    `).replace("#include <project_vertex>",`
      strand=normalize(normalMatrix*mat3(skinMatrix)*comb);
      longHair=width.y;
      vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
      vec3 edge=cross(strand,normalize(-mvPosition.xyz));
      float size=width.x*(1.-.24*squall)*(1.-smoothstep(6.,10.,-mvPosition.z));
      mvPosition.xyz+=edge*inversesqrt(max(.00001,dot(edge,edge)))*size;
      gl_Position=projectionMatrix*mvPosition;
    `),a.fragmentShader=`varying vec3 strand; varying float longHair; uniform float squall;
`+a.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal*=faceDirection;`).replace("#include <opaque_fragment>",`
        vec3 eye=normalize(vViewPosition);
        vec3 h=normalize(eye+directLight.direction);
        float a=dot(normalize(strand),h)+.08;
        float light=exp(-43.*a*a);
        float edge=1.-abs(dot(eye,normal));
        float back=max(0.,dot(directLight.direction,-eye));
        outgoingLight=outgoingLight*(1.-.29*squall)+diffuseColor.rgb*.12;
        outgoingLight+=directLight.color*(.025*light*longHair+
           (.075+.43*back*back)*pow(edge,3.)*sqrt(diffuseColor.rgb));
        #include <opaque_fragment>
      `)};const r=new Du(e,t);return r.name="Clove guard hairs",r.bind(i.skeleton,i.bindMatrix),r.boundingSphere=i.boundingSphere.clone(),r.receiveShadow=!0,i.add(r),r}function Nf(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new ct;let c=0;for(let f=0;f<i.length;++f){const h=i[f];let u=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in h.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(h.attributes[d]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in h.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;a[d]===void 0&&(a[d]=[]),a[d].push(h.morphAttributes[d])}if(e){let d;if(t)d=h.index.count;else if(h.attributes.position!==void 0)d=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,f),c+=d}}if(t){let f=0;const h=[];for(let u=0;u<i.length;++u){const d=i[u].index;for(let g=0;g<d.count;++g)h.push(d.getX(g)+f);f+=i[u].attributes.position.count}l.setIndex(h)}for(const f in r){const h=Ff(r[f]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,h)}for(const f in a){const h=a[f][0].length;if(h===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let u=0;u<h;++u){const d=[];for(let b=0;b<a[f].length;++b)d.push(a[f][b][u]);const g=Ff(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(g)}}return l}function Ff(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const f=i[c];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=f.itemSize),t!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=f.normalized),n!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=f.gpuType),s!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=f.count*t}const a=new e(r),o=new At(a,t,n);let l=0;for(let c=0;c<i.length;++c){const f=i[c];if(f.isInterleavedBufferAttribute){const h=l/t;for(let u=0,d=f.count;u<d;u++)for(let g=0;g<t;g++){const b=f.getComponent(u,g);o.setComponent(u+h,g,b)}}else a.set(f.array,l);l+=f.count*t}return s!==void 0&&(o.gpuType=s),o}function kf(i,e){if(e===pp)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===al||e===Mu){let t=i.getIndex();if(t===null){const a=[],o=i.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,s=[];if(e===al)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}class Yu extends lr{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new bx(t)}),this.register(function(t){return new vx(t)}),this.register(function(t){return new Ax(t)}),this.register(function(t){return new Rx(t)}),this.register(function(t){return new Cx(t)}),this.register(function(t){return new _x(t)}),this.register(function(t){return new yx(t)}),this.register(function(t){return new Mx(t)}),this.register(function(t){return new Sx(t)}),this.register(function(t){return new gx(t)}),this.register(function(t){return new wx(t)}),this.register(function(t){return new xx(t)}),this.register(function(t){return new Tx(t)}),this.register(function(t){return new Ex(t)}),this.register(function(t){return new px(t)}),this.register(function(t){return new Px(t)}),this.register(function(t){return new Lx(t)})}load(e,t,n,s){const r=this;let a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){const c=Ur.extractUrlBase(e);a=Ur.resolveURL(c,this.path)}else a=Ur.extractUrlBase(e);this.manager.itemStart(e);const o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new zu(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(f){t(f),r.manager.itemEnd(e)},o)}catch(f){o(f)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r;const a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Ku){try{a[nt.KHR_BINARY_GLTF]=new Dx(e)}catch(h){s&&s(h);return}r=JSON.parse(a[nt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new Xx(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let f=0;f<this.pluginCallbacks.length;f++){const h=this.pluginCallbacks[f](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let f=0;f<r.extensionsUsed.length;++f){const h=r.extensionsUsed[f],u=r.extensionsRequired||[];switch(h){case nt.KHR_MATERIALS_UNLIT:a[h]=new mx;break;case nt.KHR_DRACO_MESH_COMPRESSION:a[h]=new Ix(r,this.dracoLoader);break;case nt.KHR_TEXTURE_TRANSFORM:a[h]=new Ux;break;case nt.KHR_MESH_QUANTIZATION:a[h]=new Nx;break;default:u.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){const n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}}function dx(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const nt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class px{constructor(e){this.parser=e,this.name=nt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let s=t.cache.get(n);if(s)return s;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const f=new Ae(16777215);l.color!==void 0&&f.setRGB(l.color[0],l.color[1],l.color[2],tn);const h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Hu(f),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new rg(f),c.distance=h;break;case"spot":c=new ig(f),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Qn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}}class mx{constructor(){this.name=nt.KHR_MATERIALS_UNLIT}getMaterialType(){return Si}extendParams(e,t,n){const s=[];e.color=new Ae(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],tn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Ct))}return Promise.all(s)}}class gx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class bx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){const o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Te(o,o)}return Promise.all(r)}}class vx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class xx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}}class _x{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new Ae(0,0,0),t.sheenRoughness=0,t.sheen=1;const a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){const o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],tn)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Ct)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}}class yx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}}class Mx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;const o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ae().setRGB(o[0],o[1],o[2],tn),Promise.all(r)}}class Sx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class wx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));const o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ae().setRGB(o[0],o[1],o[2],tn),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Ct)),Promise.all(r)}}class Ex{constructor(e){this.parser=e,this.name=nt.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}}class Tx{constructor(e){this.parser=e,this.name=nt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:li}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}}class Ax{constructor(e){this.parser=e,this.name=nt.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;const r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}}class Rx{constructor(e){this.parser=e,this.name=nt.EXT_TEXTURE_WEBP}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}}class Cx{constructor(e){this.parser=e,this.name=nt.EXT_TEXTURE_AVIF}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}}class Px{constructor(e){this.name=nt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){const l=s.byteOffset||0,c=s.byteLength||0,f=s.count,h=s.byteStride,u=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(f,h,u,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){const d=new ArrayBuffer(f*h);return a.decodeGltfBuffer(new Uint8Array(d),f,h,u,s.mode,s.filter),d})})}else return null}}class Lx{constructor(e){this.name=nt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const s=t.meshes[n.mesh];for(const c of s.primitives)if(c.mode!==Pn.TRIANGLES&&c.mode!==Pn.TRIANGLE_STRIP&&c.mode!==Pn.TRIANGLE_FAN&&c.mode!==void 0)return null;const a=n.extensions[this.name].attributes,o=[],l={};for(const c in a)o.push(this.parser.getDependency("accessor",a[c]).then(f=>(l[c]=f,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{const f=c.pop(),h=f.isGroup?f.children:[f],u=c[0].count,d=[];for(const g of h){const b=new Ge,m=new N,p=new qt,v=new N(1,1,1),_=new Kr(g.geometry,g.material,u);for(let x=0;x<u;x++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,x),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,x),l.SCALE&&v.fromBufferAttribute(l.SCALE,x),_.setMatrixAt(x,b.compose(m,p,v));for(const x in l)if(x==="_COLOR_0"){const S=l[x];_.instanceColor=new jr(S.array,S.itemSize,S.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&g.geometry.setAttribute(x,l[x]);Mt.prototype.copy.call(_,g),this.parser.assignFinalMaterial(_),d.push(_)}return f.isGroup?(f.clear(),f.add(...d),f):d[0]}))}}const Ku="glTF",_r=12,Of={JSON:1313821514,BIN:5130562};class Dx{constructor(e){this.name=nt.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,_r),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Ku)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-_r,r=new DataView(e,_r);let a=0;for(;a<s;){const o=r.getUint32(a,!0);a+=4;const l=r.getUint32(a,!0);if(a+=4,l===Of.JSON){const c=new Uint8Array(e,_r+a,o);this.content=n.decode(c)}else if(l===Of.BIN){const c=_r+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class Ix{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=nt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(const f in a){const h=fl[f]||f.toLowerCase();o[h]=a[f]}for(const f in e.attributes){const h=fl[f]||f.toLowerCase();if(a[f]!==void 0){const u=n.accessors[e.attributes[f]],d=Xs[u.componentType];c[h]=d.name,l[h]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(f){return new Promise(function(h,u){s.decodeDracoFile(f,function(d){for(const g in d.attributes){const b=d.attributes[g],m=l[g];m!==void 0&&(b.normalized=m)}h(d)},o,c,tn,u)})})}}class Ux{constructor(){this.name=nt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Nx{constructor(){this.name=nt.KHR_MESH_QUANTIZATION}}class $u extends $r{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,f=s-t,h=(n-t)/f,u=h*h,d=u*h,g=e*c,b=g-c,m=-2*d+3*u,p=d-u,v=1-m,_=p-u+h;for(let x=0;x!==o;x++){const S=a[b+x+o],w=a[b+x+l]*f,T=a[g+x+o],E=a[g+x]*f;r[x]=v*S+_*w+m*T+p*E}return r}}const Fx=new qt;class kx extends $u{interpolate_(e,t,n,s){const r=super.interpolate_(e,t,n,s);return Fx.fromArray(r).normalize().toArray(r),r}}const Pn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Xs={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},zf={9728:Yt,9729:Ot,9984:pu,9985:Da,9986:wr,9987:ln},Bf={33071:Gi,33648:Ga,10497:Dn},sc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},fl={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Oi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ox={CUBICSPLINE:void 0,LINEAR:Gr,STEP:Vr},rc={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function zx(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Qt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:oi})),i.DefaultMaterial}function as(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Qn(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Bx(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,f=e.length;c<f;c++){const h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);const a=[],o=[],l=[];for(let c=0,f=e.length;c<f;c++){const h=e[c];if(n){const u=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(u)}if(s){const u=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(u)}if(r){const u=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(u)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){const f=c[0],h=c[1],u=c[2];return n&&(i.morphAttributes.position=f),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=u),i.morphTargetsRelative=!0,i})}function Hx(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Vx(i){let e;const t=i.extensions&&i.extensions[nt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+ac(t.attributes):e=i.indices+":"+ac(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+ac(i.targets[n]);return e}function ac(i){let e="";const t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function ul(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Gx(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const Wx=new Ge;class Xx{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new dx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){const o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;const l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new Bu(this.options.manager):this.textureLoader=new og(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new zu(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){const o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return as(r,o,s),Qn(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(const l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){const a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){const a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const s=n.clone(),r=(a,o)=>{const l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(const[c,f]of a.children.entries())r(f,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const s=e(t[n]);if(s)return s}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let s=0;s<t.length;s++){const r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[nt.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(r,a){n.load(Ur.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){const t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){const a=sc[s.type],o=Xs[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new At(c,a,l))}const r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){const o=a[0],l=sc[s.type],c=Xs[s.componentType],f=c.BYTES_PER_ELEMENT,h=f*l,u=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0;let b,m;if(d&&d!==h){const p=Math.floor(u/d),v="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count;let _=t.cache.get(v);_||(b=new c(o,p*d,s.count*d/f),_=new gm(b,d/f),t.cache.add(v,_)),m=new Hl(_,l,u%d/f,g)}else o===null?b=new c(s.count*l):b=new c(o,u,s.count*l),m=new At(b,l,g);if(s.sparse!==void 0){const p=sc.SCALAR,v=Xs[s.sparse.indices.componentType],_=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,S=new v(a[1],_,s.sparse.count*p),w=new c(a[2],x,s.sparse.count*l);o!==null&&(m=new At(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let T=0,E=S.length;T<E;T++){const y=S[T];if(m.setX(y,w[T*l]),l>=2&&m.setY(y,w[T*l+1]),l>=3&&m.setZ(y,w[T*l+2]),l>=4&&m.setW(y,w[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r];let o=this.textureLoader;if(a.uri){const l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){const s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(f){f.flipY=!1,f.name=a.name||o.name||"",f.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(f.name=o.uri);const u=(r.samplers||{})[a.sampler]||{};return f.magFilter=zf[u.magFilter]||Ot,f.minFilter=zf[u.minFilter]||ln,f.wrapS=Bf[u.wrapS]||Dn,f.wrapT=Bf[u.wrapT]||Dn,f.generateMipmaps=!f.isCompressedTexture&&f.minFilter!==Yt&&f.minFilter!==Ot,s.associations.set(f,{textures:e}),f}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());const a=s.images[e],o=self.URL||self.webkitURL;let l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(h){c=!0;const u=new Blob([h],{type:a.mimeType});return l=o.createObjectURL(u),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const f=Promise.resolve(l).then(function(h){return new Promise(function(u,d){let g=u;t.isImageBitmapLoader===!0&&(g=function(b){const m=new Gt(b);m.needsUpdate=!0,u(m)}),t.load(Ur.resolveURL(h,r.path),g,void 0,d)})}).then(function(h){return c===!0&&o.revokeObjectURL(l),Qn(h,a),h.userData.mimeType=a.mimeType||Gx(a.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=f,f}assignTexture(e,t,n,s){const r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[nt.KHR_TEXTURE_TRANSFORM]){const o=n.extensions!==void 0?n.extensions[nt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){const l=r.associations.get(a);a=r.extensions[nt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){const o="PointsMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Iu,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){const o="LineBasicMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Wl,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Qt}loadMaterial(e){const t=this,n=this.json,s=this.extensions,r=n.materials[e];let a;const o={},l=r.extensions||{},c=[];if(l[nt.KHR_MATERIALS_UNLIT]){const h=s[nt.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,r,t))}else{const h=r.pbrMetallicRoughness||{};if(o.color=new Ae(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){const u=h.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],tn),o.opacity=u[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,Ct)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=kt);const f=r.alphaMode||rc.OPAQUE;if(f===rc.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,f===rc.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Si&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Te(1,1),r.normalTexture.scale!==void 0)){const h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==Si&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Si){const h=r.emissiveFactor;o.emissive=new Ae().setRGB(h[0],h[1],h[2],tn)}return r.emissiveTexture!==void 0&&a!==Si&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Ct)),Promise.all(c).then(function(){const h=new a(o);return r.name&&(h.name=r.name),Qn(h,r),t.associations.set(h,{materials:e}),r.extensions&&as(s,h,r),h})}createUniqueName(e){const t=gt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[nt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Hf(l,o,t)})}const a=[];for(let o=0,l=e.length;o<l;o++){const c=e[o],f=Vx(c),h=s[f];if(h)a.push(h.promise);else{let u;c.extensions&&c.extensions[nt.KHR_DRACO_MESH_COMPRESSION]?u=r(c):u=Hf(new ct,c,t),s[f]={primitive:c,promise:u},a.push(u)}}return Promise.all(a)}loadMesh(e){const t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){const f=a[l].material===void 0?zx(this.cache):this.getDependency("material",a[l].material);o.push(f)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){const c=l.slice(0,l.length-1),f=l[l.length-1],h=[];for(let d=0,g=f.length;d<g;d++){const b=f[d],m=a[d];let p;const v=c[d];if(m.mode===Pn.TRIANGLES||m.mode===Pn.TRIANGLE_STRIP||m.mode===Pn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new Du(b,v):new ut(b,v),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===Pn.TRIANGLE_STRIP?p.geometry=kf(p.geometry,Mu):m.mode===Pn.TRIANGLE_FAN&&(p.geometry=kf(p.geometry,al));else if(m.mode===Pn.LINES)p=new jl(b,v);else if(m.mode===Pn.LINE_STRIP)p=new Xl(b,v);else if(m.mode===Pn.LINE_LOOP)p=new Sm(b,v);else if(m.mode===Pn.POINTS)p=new ql(b,v);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&Hx(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Qn(p,r),m.extensions&&as(s,p,m),t.assignFinalMaterial(p),h.push(p)}for(let d=0,g=h.length;d<g;d++)t.associations.set(h[d],{meshes:e,primitives:d});if(h.length===1)return r.extensions&&as(s,h[0],r),h[0];const u=new Vn;r.extensions&&as(s,u,r),t.associations.set(u,{meshes:e});for(let d=0,g=h.length;d<g;d++)u.add(h[d]);return u})}loadCamera(e){let t;const n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Zt(Qs.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new fo(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Qn(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){const r=s.pop(),a=s,o=[],l=[];for(let c=0,f=a.length;c<f;c++){const h=a[c];if(h){o.push(h);const u=new Ge;r!==null&&u.fromArray(r.array,c*16),l.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new oo(o,l)})}loadAnimation(e){const t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],f=[];for(let h=0,u=s.channels.length;h<u;h++){const d=s.channels[h],g=s.samplers[d.sampler],b=d.target,m=b.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,v=s.parameters!==void 0?s.parameters[g.output]:g.output;b.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",v)),c.push(g),f.push(b))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(f)]).then(function(h){const u=h[0],d=h[1],g=h[2],b=h[3],m=h[4],p=[];for(let _=0,x=u.length;_<x;_++){const S=u[_],w=d[_],T=g[_],E=b[_],y=m[_];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();const M=n._createAnimationTracks(S,w,T,E,y);if(M)for(let A=0;A<M.length;A++)p.push(M[A])}const v=new Ym(r,void 0,p);return Qn(v,s),v})}createNodeMesh(e){const t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){const a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){const t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,f=o.length;c<f;c++)a.push(n.getDependency("node",o[c]));const l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){const f=c[0],h=c[1],u=c[2];u!==null&&f.traverse(function(d){d.isSkinnedMesh&&d.bind(u,Wx)});for(let d=0,g=h.length;d<g;d++)f.add(h[d]);return f})}_loadNodeShallow(e){const t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let f;if(r.isBone===!0?f=new Vl:c.length>1?f=new Vn:c.length===1?f=c[0]:f=new Mt,f!==c[0])for(let h=0,u=c.length;h<u;h++)f.add(c[h]);if(r.name&&(f.userData.name=r.name,f.name=a),Qn(f,r),r.extensions&&as(n,f,r),r.matrix!==void 0){const h=new Ge;h.fromArray(r.matrix),f.applyMatrix4(h)}else r.translation!==void 0&&f.position.fromArray(r.translation),r.rotation!==void 0&&f.quaternion.fromArray(r.rotation),r.scale!==void 0&&f.scale.fromArray(r.scale);if(!s.associations.has(f))s.associations.set(f,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){const h=s.associations.get(f);s.associations.set(f,{...h})}return s.associations.get(f).nodes=e,f}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],s=this,r=new Vn;n.name&&(r.name=s.createUniqueName(n.name)),Qn(r,n),n.extensions&&as(t,r,n);const a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let f=0,h=l.length;f<h;f++)r.add(l[f]);const c=f=>{const h=new Map;for(const[u,d]of s.associations)(u instanceof Wn||u instanceof Gt)&&h.set(u,d);return f.traverse(u=>{const d=s.associations.get(u);d!=null&&h.set(u,d)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){const a=[],o=e.name?e.name:e.uuid,l=[];Oi[r.path]===Oi.weights?e.traverse(function(u){u.morphTargetInfluences&&l.push(u.name?u.name:u.uuid)}):l.push(o);let c;switch(Oi[r.path]){case Oi.weights:c=nr;break;case Oi.rotation:c=ir;break;case Oi.translation:case Oi.scale:c=sr;break;default:n.itemSize===1?c=nr:c=sr;break}const f=s.interpolation!==void 0?Ox[s.interpolation]:Gr,h=this._getArrayFromAccessor(n);for(let u=0,d=l.length;u<d;u++){const g=new c(l[u]+"."+Oi[r.path],t.array,h,f);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),a.push(g)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=ul(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const s=this instanceof ir?kx:$u;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function jx(i,e,t){const n=e.attributes,s=new Ci;if(n.POSITION!==void 0){const o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new N(l[0],l[1],l[2]),new N(c[0],c[1],c[2])),o.normalized){const f=ul(Xs[o.componentType]);s.min.multiplyScalar(f),s.max.multiplyScalar(f)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const o=new N,l=new N;for(let c=0,f=r.length;c<f;c++){const h=r[c];if(h.POSITION!==void 0){const u=t.json.accessors[h.POSITION],d=u.min,g=u.max;if(d!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),u.normalized){const b=ul(Xs[u.componentType]);l.multiplyScalar(b)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;const a=new En;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function Hf(i,e,t){const n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(const a in n){const o=fl[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){const a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return at.workingColorSpace!==tn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${at.workingColorSpace}" not supported.`),Qn(i,e),jx(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Bx(i,e.targets,t):i})}var Ju=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q:Odkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq;w8Wqdbk;esezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9Uc;WFbGgocjdaocjd6EhDaicefhocbhqdnindndndnaeaq9nmbaDaeaq9RaqaDfae6Egkcsfglcl4cifcd4hxalc9WGgmTmecbhPawcjdfhsaohzinaraz9Rax6mvarazaxfgo9RcK6mvczhlcbhHinalgic9WfgOawcj;cbffhldndndndndnazaOco4fRbbaHcoG4ciGPlbedibkal9cb83ibalcwf9cb83ibxikalaoRblaoRbbgOco4gAaAciSgAE86bbawcj;cbfaifglcGfaoclfaAfgARbbaOcl4ciGgCaCciSgCE86bbalcVfaAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc7faAaCfgARbbaOciGgOaOciSgOE86bbalctfaAaOfgARbbaoRbegOco4gCaCciSgCE86bbalc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc93faAaCfgARbbaOciGgOaOciSgOE86bbalc94faAaOfgARbbaoRbdgOco4gCaCciSgCE86bbalc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc97faAaCfgARbbaOciGgOaOciSgOE86bbalc98faAaOfgORbbaoRbigoco4gAaAciSgAE86bbalc99faOaAfgORbbaocl4ciGgAaAciSgAE86bbalc9:faOaAfgORbbaocd4ciGgAaAciSgAE86bbalcufaOaAfglRbbaociGgoaociSgoE86bbalaofhoxdkalaoRbwaoRbbgOcl4gAaAcsSgAE86bbawcj;cbfaifglcGfaocwfaAfgARbbaOcsGgOaOcsSgOE86bbalcVfaAaOfgORbbaoRbegAcl4gCaCcsSgCE86bbalc7faOaCfgORbbaAcsGgAaAcsSgAE86bbalctfaOaAfgORbbaoRbdgAcl4gCaCcsSgCE86bbalc91faOaCfgORbbaAcsGgAaAcsSgAE86bbalc4faOaAfgORbbaoRbigAcl4gCaCcsSgCE86bbalc93faOaCfgORbbaAcsGgAaAcsSgAE86bbalc94faOaAfgORbbaoRblgAcl4gCaCcsSgCE86bbalc95faOaCfgORbbaAcsGgAaAcsSgAE86bbalc96faOaAfgORbbaoRbvgAcl4gCaCcsSgCE86bbalc97faOaCfgORbbaAcsGgAaAcsSgAE86bbalc98faOaAfgORbbaoRbogAcl4gCaCcsSgCE86bbalc99faOaCfgORbbaAcsGgAaAcsSgAE86bbalc9:faOaAfgORbbaoRbrgocl4gAaAcsSgAE86bbalcufaOaAfglRbbaocsGgoaocsSgoE86bbalaofhoxekalao8Pbb83bbalcwfaocwf8Pbb83bbaoczfhokdnaiam9pmbaHcdfhHaiczfhlarao9RcL0mekkaiam6mvaoTmvdnakTmbawaPfRbbhHawcj;cbfhlashiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkkascefhsaohzaPcefgPad9hmbxikkcbc99arao9Radcaadca0ESEhoxlkaoaxad2fhCdnakmbadhlinaoTmlarao9Rax6mlaoaxfhoalcufglmbkaChoxekcbhmawcjdfhAinarao9Rax6miawamfRbbhHawcj;cbfhlaAhiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkaAcefhAaoaxfhoamcefgmad9hmbkaChokabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqaombkc9:hoxekc9:hokavcj;ebf8Kjjjjbaok;cseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;oiliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabaiavcefciGfcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavciGfgkcd7cetfaD87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavcufciGfcetfaD87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohvxekcjjjj94hvkabakcetfav87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklzNbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q:6dkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq:p9sqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:N8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhlaicefhodnaeTmbadTmbalc;WFbGglcjdalcjd6EhwcbhDinawaeaD9RaDawfae6Egqcsfglc9WGgkci2hxakcethmalcl4cifcd4hPabaDad2fhsakc;ab6hzcbhHincbhOaohAdndninaraA9RaP6meavcj;cbfaOak2fhCaAaPfhocbhidnazmbarao9Rc;Gb6mbcbhlinaCalfhidndndndndnaAalco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklbaoczfhokdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklzaoczfhokdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklaaoczfhokdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaoclfaYpQbfaXc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaocwfaYpQbfaXc:q:yjjbfRbbfhoxekaiaopbbbpkl8Waoczfhokalc;abfhialcjefak0meaihlarao9Rc;Fb0mbkkdnaiak9pmbaici4hlinarao9RcK6miaCaifhXdndndndndnaAaico4fRbbalcoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpkbbxikaXaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaXaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaXaopbbbpkbbaoczfhokalcdfhlaiczfgiak6mbkkaoTmeaohAaOcefgOclSmdxbkkc9:hoxlkdnakTmbavcjdfaHfhiavaHfpbdbhYcbhXinaiavcj;cbfaXfglpblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLalakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEalamfpblbg3cep9Ta3aQp9op9Hp9rg3alaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfhiaXczfgXak6mbkkaHclfgHad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfgDae6mbkkcbc99arao9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk::seHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:wPliuo97eue978Jjjjjbca9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskdnalTmbcbhvabhdinadczfgxaxpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiaeciGgvcitgdfcbcaad9R;8kbaiabalcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaialciGgecdtgdVcbc;abad9R;8kbaiabavcdtfgvad;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkavaiad;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(p){r=p.instance,r.exports.__wasm_call_ctors()});function o(p){for(var v=new Uint8Array(p.length),_=0;_<p.length;++_){var x=p.charCodeAt(_);v[_]=x>96?x-97:x>64?x-39:x+4}for(var S=0,_=0;_<p.length;++_)v[S++]=v[_]<60?n[v[_]]:(v[_]-60)*64+v[++_];return v.buffer.slice(0,S)}function l(p,v,_,x,S,w,T){var E=p.exports.sbrk,y=x+3&-4,M=E(y*S),A=E(w.length),R=new Uint8Array(p.exports.memory.buffer);R.set(w,A);var P=v(M,x,S,A,w.length);if(P==0&&T&&T(M,y,S),_.set(R.subarray(M,M+x*S)),E(M-E(0)),P!=0)throw new Error("Malformed buffer data: "+P)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},f={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],u=0;function d(p){var v={object:new Worker(p),pending:0,requests:{}};return v.object.onmessage=function(_){var x=_.data;v.pending-=x.count,v.requests[x.id][x.action](x.value),delete v.requests[x.id]},v}function g(p){for(var v="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+l.toString()+m.toString(),_=new Blob([v],{type:"text/javascript"}),x=URL.createObjectURL(_),S=h.length;S<p;++S)h[S]=d(x);for(var S=p;S<h.length;++S)h[S].object.postMessage({});h.length=p,URL.revokeObjectURL(x)}function b(p,v,_,x,S){for(var w=h[0],T=1;T<h.length;++T)h[T].pending<w.pending&&(w=h[T]);return new Promise(function(E,y){var M=new Uint8Array(_),A=++u;w.pending+=p,w.requests[A]={resolve:E,reject:y},w.object.postMessage({id:A,count:p,size:v,source:M,mode:x,filter:S},[M.buffer])})}function m(p){var v=p.data;if(!v.id)return self.close();self.ready.then(function(_){try{var x=new Uint8Array(v.count*v.size);l(_,_.exports[v.mode],x,v.count,v.size,v.source,_.exports[v.filter]),self.postMessage({id:v.id,count:v.count,action:"resolve",value:x},[x.buffer])}catch(S){self.postMessage({id:v.id,count:v.count,action:"reject",value:S})}})}return{ready:a,supported:!0,useWorkers:function(p){g(p)},decodeVertexBuffer:function(p,v,_,x,S){l(r,r.exports.meshopt_decodeVertexBuffer,p,v,_,x,r.exports[c[S]])},decodeIndexBuffer:function(p,v,_,x){l(r,r.exports.meshopt_decodeIndexBuffer,p,v,_,x)},decodeIndexSequence:function(p,v,_,x){l(r,r.exports.meshopt_decodeIndexSequence,p,v,_,x)},decodeGltfBuffer:function(p,v,_,x,S,w){l(r,r.exports[f[S]],p,v,_,x,r.exports[c[w]])},decodeGltfBufferAsync:function(p,v,_,x,S){return h.length>0?b(p,v,_,f[x],c[S]):a.then(function(){var w=new Uint8Array(p*v);return l(r,r.exports[f[x]],w,p,v,_,r.exports[c[S]]),w})}}})();function Zu(i){const e=new Map,t=new Map,n=i.clone();return Qu(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;const r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Qu(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Qu(i.children[n],e.children[n],t)}const{sin:st,cos:yn,abs:dl,min:ed,max:ps,PI:pl,hypot:Vf,atan2:zs,acos:oc}=Math,td=pl*2,{lerp:wt,clamp:dn,smoothstep:js}=Qs;let qx,ml,Yx=0;const Ka=[];function Kx(){return qx??=new Yu().setMeshoptDecoder(Ju).loadAsync("./models/horse.glb").then(({scene:i})=>{ml=i;const e=i.getObjectByName("Clove"),t=e.geometry;e.boundingSphere=new En(new N(0,1.15,0),2.7),e.castShadow=e.receiveShadow=!0,Ka[0]=t;for(let n=1;n<=2;n++){const s=t.attributes.color.clone(),r=new ct;for(const[a,o]of Object.entries(t.attributes))r.setAttribute(a,o);r.setAttribute("color",s),r.index=t.index;for(let a=0;a<s.count;a++){const o=s.getX(a);if(t.attributes.uv.getX(a)===1/16&&o<.71){const l=n===1?[.48,.17,.072]:[.097,.087,.082];s.setXYZ(a,o*l[0],o*l[1],o*l[2])}}Ka[n]=r}})}function $x(i,e,t){const n=(e?"F":"H")+(t?"L":"R"),[s,r,a,o]=[0,1,2,3].map(T=>i[n+T]),l=[r,a,o].map(T=>zs(-T.position.z,-T.position.y)),[c,f,h]=[r,a,o].map(T=>T.position.length()),u=s.position.z+r.position.z+a.position.z+o.position.z,d=e?1:-1,g=new N,b=new qt,m=new N,p=new N(1,0,0),v=s.position.x,_=s.position.z,x=s.position.y;let S=0,w=0;return(T,E,y,M,A,R,P,I,F)=>{const D=js(y,2.25,3.6),O=js(y,4.8,6.45),k=js(y,7.5,10),$=e?t?0:.5:t?.75:.25,K=e?t?0:.5:t?.5:0,J=e?t?.24:.36:t?0:.12,fe=e?t?.2:.4:t?0:.2,ae=wt(wt($,K,D),wt(fe,J,k),O),se=E-ae,Se=se-Math.floor(se),X=wt(wt(.65,.4,D),wt(.31,.22,k),O),Z=dn((Se-X)/(1-X),0,1),pe=st(pl*Z)**(1+O*.34),_e=y*X/ps(.01,R),le=st(td*Z)*.035,Pe=(Se<X?Se/X-.5:.5*yn(pl*Z)+le)*_e*M,ze=u+Pe*A-.08-st(F)*.58,z=I?I(v,ze-.06):0,Ce=I?I(v,ze+.06):0,ne=dn(.5*(z+Ce),-.53,.52),ie=dn(zs(z-Ce,.12),-.44,.44);w=wt(w,ie,1-Math.exp(-42*T)),S=wt(S,ne,1-Math.exp(-T*44));const re=-.61*pe*A*ps(0,1.2-Z)+w*(1-pe),Xe=ze+.178*st(re)+.08*yn(re),me=.18*yn(re)-.08*st(re)+wt(ne,S,pe)+pe*A*(.115+.057*D+.045*O);b.copy(P.quaternion).invert(),g.set(v,x,_+Pe*A*(e?.19:.095)).applyQuaternion(P.quaternion).add(P.position),g.x=v,m.set(0,g.y-me,g.z-Xe);const we=m.length()-(c+f+h-.01);we>0&&g.addScaledVector(m.normalize(),-ed(.147,we)),s.position.copy(g).sub(P.position).applyQuaternion(b);const ge=g.z-Xe,Ze=g.y-me,U=zs(ge,Ze),C=ps(.16,Vf(ge,Ze)),G=oc(dn((C*C+c*c-(f+h)**2)/(2*c*C),-1,1)),Y=dn(wt(l[0],U-d*(.41+.5*pe)*(.93-.36*O),A),U-G,U+G),Q=ge-c*st(Y),W=Ze-c*yn(Y),be=dn(Vf(W,Q),dl(f-h)+1e-5,f+h-1e-6),oe=zs(Q,W)+d*oc(dn((f*f+be*be-h*h)/(2*f*be),-1,1)),ve=zs(Q,W)-d*oc(dn((h*h+be*be-f*f)/(2*h*be),-1,1));s.quaternion.setFromAxisAngle(p,Y-l[0]).premultiply(b),r.rotation.x=oe-l[1]-Y+l[0],a.rotation.x=ve-l[2]-oe+l[1],o.rotation.x=re-ve+l[2]}}function Gf(i=0){if(!ml)throw Error("Call loadHorse() before creating the herd");const e=Zu(ml),t={};e.traverse(ae=>{ae.isBone&&(t[ae.name]=ae)});const{body:n,neck:s,head:r,tail:a,tuft:o,swing:l,ends:c,earL:f,earR:h,tag:u,gripL:d,gripR:g,lidL:b,lidR:m,noseL:p,noseR:v}=t,_=e.getObjectByName("Clove"),x=Array.from({length:6},(ae,se)=>t["crest"+se]);_.geometry=Ka[i]||Ka[0],_.material=qu(_.material,!0);const S=i?null:ux(_),w=["FL","FR","HL","HR"].map(ae=>$x(t,ae[0]==="F",ae[1]==="L")),T=new Mt;T.name="Saddle",T.position.set(0,.465,0),n.add(T);const E=Yx++*4.813,y=new N;function M(ae,se,Se){return s.rotation.x=se-1.68*ae,r.rotation.x=Se+1.195*ae,y.set(0,-.502,-.391).applyQuaternion(r.quaternion).add(r.position).applyQuaternion(s.quaternion).add(s.position).applyQuaternion(n.quaternion).add(n.position)}let A=E%1,R=0,P=0,I=0,F=0,D=0,O=0,k=0,$=0,K=0,J=0;function fe(ae,{speed:se=0,turn:Se=0,time:X=0,drink:Z=!1,ear:pe=!1,wet:_e=0,stamina:le=1,tag:Pe=!1,mounted:ze=!0,ground:z}={}){const Ce=X+E,ne=dl(se),ie=se<0?-1:1,re=ed(ne*.94,.75+.14*ne,2.4),Xe=js(ne,4.8,6.45),me=js(ne,7.5,11);A+=ae*re,e.userData.stride=A;const we=td*A,ge=1-Math.exp(-ae*6);P=wt(P,js(ne,0,.95),ge),F=wt(F,dn(Se,-1,1),ge),I=wt(I,pe?1:0,ge),R=wt(R,Z&&ne<.35?1:0,1-Math.exp(-ae*2.3));const Ze=st(Ce*(2.4+2.5*(1-le))),U=wt(-st(2*we-.8)*.028,-yn(we-1.55)*(.054+.017*me),Xe);O=wt(O,dn((ne-D)/ps(.012,ae),-12,8),ge),D=ne;const C=z?dn(z(0,-.69),-.4,.38):0,G=z?dn(z(0,.59),-.4,.38):0;k=wt(k,dn(zs(C-G,1.28),-.37,.37),1-Math.exp(-ae*23)),$=wt($,.5*(C+G)-.09*dl(k),1-Math.exp(-ae*32)),n.position.y=1.2+$+P*(U-.033-.04*me)+Ze*.002-.047*R,n.rotation.set(k+P*wt(.022*st(we*2),-.061*yn(we+.62),Xe)+O*.004-.066*R,.018*P*st(we),.026*st(we)*P-F*.13*P);for(const ee of w)ee(ae,A,ne,ie,P,re,n,z,k);const Y=.024*Ze+P*wt(-.059*yn(we*2),-.11*st(we),Xe),Q=.034*st(Ce*1.82)+P*.062*st(we);s.rotation.set(Y,-.185*F+.038*st(Ce*.79),.018*yn(Ce*1.61)),r.rotation.set(Q,-.17*F,.026*st(Ce*.58));let W=R;if(z&&R>.001){const ee=-e.position.y-.014+.01*st(Ce*5.7);let ce=0,Oe=1.219;for(let Ue=0;Ue<10;Ue++){const ye=(ce+Oe)*.5,je=M(ye,Y,Q);je.y>ps(ee,z(je.x,je.z)+.017)?ce=ye:Oe=ye}W=R*(ce+Oe)*.5}M(W,Y,Q),y.applyQuaternion(e.quaternion).add(e.position),g.position.x=wt(g.position.x,ze?.1:.027,ge),d.position.x=-g.position.x;const be=R*.079,oe=F*.057;d.position.y=g.position.y=wt(g.position.y,ze?.775-be+.039*P*st(we):.596,ge),d.position.z=wt(d.position.z,ze?-.4-be-oe:-.248,ge),g.position.z=wt(g.position.z,ze?-.4-be+oe:-.248,ge),b.scale.y=m.scale.y=1-.95*Math.pow(ps(0,yn(Ce*1.14+.7*st(Ce*.93))),338),p.scale.y=v.scale.y=1+.092*Ze+.09*P;for(let ee=0;ee<x.length;ee++){const ce=x[ee];ce.rotation.x=1.26*W-.17*P*(1-_e*.77)*st(we-ee*.54)-.16*me,ce.scale.x=1-.105*_e}f.rotation.y=-I*1.5+.19*st(Ce*4),h.rotation.y=I*1.16+.15*yn(Ce*3),f.rotation.x=.11*Ze+.25*I,h.rotation.x=.08*yn(Ce*1.61)-.26*I;const ve=st(Ce*6)*Math.pow(ps(0,st(Ce*1.654)),12),Re=.035*st(Ce*1.4)+.064*st(we)*P+ve*.28+.12*F;K=wt(K,Re,1-Math.exp(-ae*12)),J=wt(J,K,1-Math.exp(-ae*9)),a.rotation.set(-.021-.32*me-.145*P+.032*st(Ce*3.3)-k*.67,.18*Re,Re),o.rotation.set(.065*st(we-.68)*P+.044*st(Ce*2.38)-.08*P,.24*K,K+.045*yn(Ce*1.37)),l.rotation.set(.04*st(Ce*2.12)+.088*P*yn(we-.6),.27*J,.76*J+.102*st(Ce*1.41)),c.rotation.set(.068*P*st(we-2.22)+.058*st(Ce*1.94),.28*J,1.4*J+.073*st(Ce*1.41-1.71)),u.scale.setScalar(Pe?1:1e-4),u.position.x=Pe?-.39:0,u.rotation.z=.082*st(Ce*2.4)+P*.19*st(we),_.material.userData.rainOnCoat.value=_e,S?.material.userData.breeze.value.set(Ce,dn(ne/12,0,1),Se)}return fe(0),{root:e,seat:T,update:fe,muzzle:y}}let gl,Jx;const cc=new Map,pt=Math.sin,lc=Math.cos,os=Qs.damp,Ut=i=>Math.min(1,Math.max(0,i)),Xn=N,bl={nell:["4d3427","ad7236","39393a","ab2113"],sheriff:["282321","28333a","242226","7a3923"],stable:["98704a","795338","454953","53666d"],printer:["805936","62897e","302d27","efd7a5"],pursuer:["272126","352f30","211f21","3b4044"],citizen:["705037","637077","343334","a66237"],merchant:["785841","66362e","383231","c19248"]},hc={citizen:[["a67544","5c797a","52504c","d4c2a0",.93,.98,0],["3e3327","b28254","342921","904136",1.04,1.05,1],["ac8554","523747","3e3128","dfa25d",1.1,.95,0],["654330","55604c","4d4c44","decdad",.95,1.02,1]],merchant:[["8d6040","853e2c","3b2e23","eac17a",1.13,.99,1],["4c3530","b49870","48352f","5b2933",1.07,.945,0],["664332","263444","483837","739586",.96,1.083,1]],pursuer:[["29232a","3a3033","211f21","601b1c",1.06,1,1],["44342f","525347","2e302e","7c4a2b",1,1,1]]},Wf={};let Zx=0;function Qx(){return Jx??=new Yu().setMeshoptDecoder(Ju).loadAsync("./models/person.glb").then(({scene:i})=>{gl=i})}function e_(i,e,t,n,s){if(cc.has(n))return cc.get(n);const r=i.geometry.clone(),{uv:a,position:o,color:l,skinIndex:c,skinWeight:f}=r.attributes,h=(t||bl[e]).slice(0,4).map((S,w)=>{const T=new Ae("#"+S),E=new Ae("#"+bl.nell[w]);return new Ae(T.r/E.r,T.g/E.g,T.b/E.b)}),u=new Ae,d=t&&!s,g=i.skeleton.bones.map(S=>S.name),b=g.indexOf("HandL"),m=g.indexOf("HandR"),p=g.indexOf("Paper");for(let S=0;S<o.count;S++){const w=Math.round(a.getX(S)*16);let T=o.getX(S),E=o.getY(S),y=o.getZ(S);const M=Ut((1.27-E)*1.31),A=c.getX(S);if(A===b||A===m){const R=Ut((.772-E)*44)*Ut((.255-Math.abs(T))*33);R>0&&(c.setY(S,g.length+(A===m?1:0)),f.setXY(S,1-R,R))}if(u.fromBufferAttribute(l,S),w&&u.multiply(h[w===5?1:w-1]),w===1&&e!=="nell"){const R=e==="printer",P=Math.hypot(T,(y+.018)/1.13),I=R?1-.81*Ut((P-.107)/Math.max(P,.001)):1+(e==="stable"?.28:d?.35:e==="merchant"?-.37:-.08)*Ut((P-.118)/.08);T*=I,y=(y+.018)*I-.018,(e==="printer"||d)&&(E=1.65+(E-1.65)*(R?.81:.9)),R&&(y-=.057*Ut((-y-.08)/.061)*Ut((P-.106)/.082),E-=.012*Ut((1.706-E)/.052)),e==="merchant"&&s&&(E=1.65+(E-1.65)*1.28),d&&(E-=.12*Math.abs(T))}if(w===0&&e==="printer"&&E>1.659&&(E-=.015,T*=1.04,y=(y+.018)*1.04-.018),w===2&&Math.abs(E-.825)<1e-4&&Math.abs(T)>.169&&(T=.23*Math.sign(T),E=.842,y=0,u.multiplyScalar(.37)),w===3&&E>.8&&(T*=1-.125*Ut((E-.8)/.08),y*=1-.11*Ut((E-.8)/.08)),w===5&&d){const R=Ut((1.045-E)/(.53+.14*y/.18));E=1.045-.83*R,T*=1+.35*R,y*=1+.54*R,u.multiplyScalar(.78-.36*R)}else if(w===5&&e!=="nell"&&e!=="sheriff"){const R=e==="pursuer"?.42:.84,P=Ut((1.03-E)/.47);E<.92&&(E+=(.92-E)*R),T*=1-.238*P*R,y*=1-.2*P*R}if(s&&E>1.485&&w===0&&(T*=1.045,e==="stable"&&u.multiplyScalar(.6),e==="printer"&&(T*=1+.065*Ut((1.554-E)/.055)),e==="sheriff"&&u.r<.11&&u.lerp(t_,.43),e==="printer"&&u.r>.12&&u.multiplyScalar(.94)),e==="stable"&&w===2&&Math.abs(T)>.187&&u.lerp(Xf,.42),e==="printer"&&w===2&&Math.abs(T)>.192&&E>1.12&&u.lerp(Xf,.21),e==="merchant"&&E<1.34&&E>.85&&w===2&&(y*=1.12),e==="sheriff"&&E<1.31&&E>.92&&(y*=1+.14*pt((E-.92)*8.06)),w===2||w===5){const R=Math.exp(-Math.pow((Math.abs(T)-.157)/.033,2)),P=Math.exp(-Math.pow((E-1.033)/.047,2));u.multiplyScalar((1-.22*M)*(1-.37*R*Ut((E-.96)/.2)*Ut((1.42-E)/.07))*(1-.3*P))}w===2&&E>1.38&&Math.abs(T)<.13&&u.multiplyScalar(.81),w===0&&E>1.6&&E<1.646&&u.multiplyScalar(1-(E-1.6)*5.2),l.setXYZ(S,Math.min(1,u.r),Math.min(1,u.g),Math.min(1,u.b)),o.setXYZ(S,T,E,y)}const v=[];for(let S=0;S<r.index.count;S+=3)c.getX(r.index.getX(S))!==p&&v.push(r.index.getX(S),r.index.getX(S+1),r.index.getX(S+2));r.setIndex(v);const _=qu(i.material,!1,s),x={geometry:r,material:_};return cc.set(n,x),x}const t_=new Ae(9536634),Xf=new Ae(13479808);let fc;function n_(){if(!fc){let e=null;if(typeof document<"u"){const t=document.createElement("canvas");t.width=512,t.height=368;const n=t.getContext("2d");n.fillStyle="#f9e7bb",n.fillRect(0,0,512,368),n.fillStyle=n.strokeStyle="#422a18",n.strokeRect(13,11,486,344),n.font="bold 48px Georgia,serif",n.textAlign="center",n.fillText("The Mercy Press",256,61),n.fillRect(27,70,458,4),n.font="bold 20px Georgia,serif",n.fillText("THE STOLEN WATER OF MERCY CREEK",256,100);for(let s=0;s<3;s++)for(let r=0;r<22;r++){if(s===2&&r>13)continue;const a=r%6===5?74:122+10*pt(s*21+r*17);n.fillRect(29+156*s,115+r*10,a,3)}n.fillStyle="#95291a",n.font="italic bold 33px Georgia,serif",n.fillText("E. Vale",403,304),n.fillRect(331,311,135,2),e=new Ji(t),e.colorSpace=Ct,e.anisotropy=2}fc=new Qt({map:e,side:kt,roughness:.9})}const i=new ut(new Yn(.35,.238,12,4),fc);return i.rotation.order="ZXY",i.rotation.z=Math.PI,i.castShadow=!0,i}function i_(i,e){const{bones:t,boneInverses:n}=i.skeleton,s=t.slice(),r=n.slice();for(const a of["L","R"]){const o=e["Hand"+a],l=new Vl;l.name="Fingers"+a,l.position.set(a==="L"?-.014:.014,.013,-.085),o.add(l),e[l.name]=l,s.push(l);const c=new Ge().makeTranslation(l.position).invert();r.push(c.multiply(r[t.indexOf(o)]))}i.bind(new oo(s,r),i.bindMatrix)}const Jn=new Xn,bi=new Xn,Us=new Xn,uc=new Xn,jf=new Xn,qf=new Xn,Ns=new Xn,dc=new qt,nd=new Xn(0,0,-1);function Yf(i,e,t,n,s,r,a,o,l,c){const f=Us.subVectors(s,n).length();Us.normalize();const h=Math.min(a+o-1e-5,Math.max(.045,f)),u=(h*h+a*a-o*o)/(2*h);uc.copy(r).addScaledVector(Us,-r.dot(Us)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-u*u))).addScaledVector(Us,u),jf.copy(Us).multiplyScalar(h).sub(uc).normalize(),i.quaternion.setFromUnitVectors(l,uc.normalize()),e.quaternion.setFromUnitVectors(nd,jf),t.quaternion.premultiply(dc.copy(e.quaternion).invert()),e.quaternion.premultiply(dc.copy(i.quaternion).invert()),c&&i.quaternion.premultiply(dc.copy(c).invert())}function pc(i="nell"){if(!gl)throw Error("Await loadPerson() before creating a character");bl[i]||(i="citizen");const e=new Vn,t=Zu(gl),n={};e.name=i,e.add(t);const s=Wf[i]??0;Wf[i]=s+1;const r=hc[i]?.[s%hc[i].length],a=r?!!r[6]:["sheriff","stable","pursuer","printer"].includes(i);let o,l;t.traverse(F=>{if(F.isBone&&(n[F.name]=F),F.isSkinnedMesh){l=F;const D=e_(F,i,r,i+(r?s%hc[i].length:""),a);F.geometry=D.geometry,o=F.material=D.material,F.castShadow=F.receiveShadow=!0,F.boundingSphere=new En(new Xn(0,.62,0),1.45)}});const c=n;i_(l,c);const h=Zx++*5.221%6.283,u=r?.[5]??{sheriff:1.076,stable:1.026}[i]??1,d=r?.[4]??{sheriff:1.193,stable:1.14,printer:.975}[i]??1;t.scale.set(d,u,u),i!=="nell"&&(c.Bag.scale.setScalar(1e-4),c.Sling.scale.setScalar(1e-4)),i!=="sheriff"&&c.Badge.scale.setScalar(1e-4),a?c.Braid.scale.setScalar(1e-4):c.Beard.scale.setScalar(1e-4),i==="printer"&&c.Beard.scale.setScalar(1e-4);const g=[-1,1].map(F=>{const D=F<0?"L":"R";return{s:F,suffix:D,arm:c["Arm"+D],fore:c["Fore"+D],hand:c["Hand"+D],fingers:c["Fingers"+D],thigh:c["Thigh"+D],shin:c["Shin"+D],foot:c["Foot"+D],bind:new Xn(.046*F,0,-.295).normalize()}}),b=new Xn,m=new qt;let p=0,v=0,_=0,x=0,S=0,w=0,T=0,E=0,y=null,M,A=0,R=0,P=0;function I(F,{speed:D=0,time:O=0,turn:k=0,wet:$=0,mounted:K=!1,talk:J=!1,paper:fe=!1,lift:ae}={}){J?(T+=F,E+=F):T=0,w=os(w,J?1:0,9,F);const se=O+h+E,Se=Math.abs(D),X=K?0:(1-v)*(1-w)*(1-S),Z=X*pt(se*.78+h),pe=i==="printer"?.055:i==="sheriff"?-.047:.018;if(K&&M!==e.parent){M=e.parent;for(const ge of g)ge.grip=M?.parent?.getObjectByName("grip"+ge.suffix)}else K||(M=null);R=os(R,K?Math.max(-1,Math.min(1,(P-D)/Math.max(.12,F*15))):0,7,F),P=D,A=os(A,K?Ut(((g[0].grip?.position.z??-.4)+(g[1].grip?.position.z??-.4)+.8)*-5.8):0,6,F);const _e=K?Ut((Se-2)/10):0,le=K?0:Ut((Se-1.8)/2.3);v=os(v,K?0:Ut(Se*1.6),12,F),x=os(x,k,7,F),_=os(_,_e,5,F),S=os(S,fe?1:0,6.8,F);const Pe=i==="printer"?Ut((T-.46)*1.68)*w:0;p+=F*(K?3.8+Se*.78:Math.sign(D)*Math.PI*Math.min(3.76,Se/(.48+.26*le)));const ze=M?.parent?.parent?.userData?.stride,z=ze!=null?ze*2*Math.PI:p,Ce=pt(se*2.13),ne=pt(z-.56),ie=v*pt(p),re=v*(1+lc(2*p))*.5;o.userData.rainOnCoat.value=$;const Xe=Math.abs((se+.21*pt(se*.93))%4.43-2.13);o.userData.blink.value=1-Qs.smoothstep(Xe,.015,.109),c.Hips.position.y=K?.112+.023*(1+ne)*_:.932-v*(.022+.062*le)+re*(.025+.026*le),ae!=null&&(c.Hips.position.y=.932-.82*ae),c.Hips.position.x=K?-.034*x*(.4+_):.022*v*lc(p)+.032*Z,c.Spine.rotation.set(-.018-.31*_-.115*le-.021*v+.014*Ce-.065*Pe-.19*A+.133*R-pe*X,-.107*x*(.28+_)-.04*ie-.038*Z,.093*ie-.05*x+.065*Z),ae!=null&&(c.Spine.rotation.x-=.41*pt(Math.PI*ae)),c.Chest.rotation.set(.018*Ce-.084*_*ne-.047*w,.015*ie+.029*Z,.052*ie-.11*x+.035*pt(.96*se)-.074*w*pt(se*2)),c.Head.rotation.set(.019*Ce+.2*_+.087*le-.32*S+.43*Pe+w*(.049*pt(se*5.8)+.035)-.19*A,.033*pt(se*1.47)+.042*x+.045*Z,-.265*x-.14*ie+.047*pt(se*.9)+X*.24*pt(.71*se)),c.Jaw.rotation.x=-w*.047*(1+pt(se*14.3)+.23*pt(se*23.8)),c.Beard.rotation.x=c.Jaw.rotation.x,c.Tail.rotation.set(-.62*_+.09*pt(.77*se+p)+_*.23*pt(16*se),.13*pt(se*2.3)+.14*ie-.27*x,0),c.Braid.rotation.set(-.062-.07*v-.27*_+.047*pt(p+se),.087*ie+.054*pt(se*2.44)-.235*x,.14*x),c.Bag.rotation.y=.026*pt(2*se)+.05*ie,m.copy(c.Spine.quaternion).multiply(c.Chest.quaternion),b.copy(c.Chest.position).applyQuaternion(c.Spine.quaternion).add(c.Spine.position);const me=Ut((S-.13)/.8),we=.022+.091*(1-me)+.011*pt(se*2);if(S>.13){y||(y=n_(),c.Chest.add(y)),y.visible=!0;const ge=y.geometry.attributes.position;y.rotation.x=Math.PI*.5+.5-.7*Pe+.025*pt(se*2.7),y.position.set(0,.212+.14*me+.185*Pe,.035-.224*(1-me)+.039*Pe+.008*Ce),y.scale.set(.34+.66*me,.96,.99);for(let Ze=0;Ze<ge.count;Ze++){const U=Math.abs(ge.getX(Ze)/.175);ge.setZ(Ze,we*(1-U)+U*U*.006*pt(se*4+ge.getY(Ze)*18))}ge.needsUpdate=!0,y.geometry.computeVertexNormals()}else y&&(y.visible=!1);for(const{s:ge,arm:Ze,fore:U,hand:C,fingers:G,thigh:Y,shin:Q,foot:W,bind:be,grip:oe}of g){const ve=ge*ie,Re=v*Math.max(0,ge*lc(p)*Math.sign(D));if(K?(Y.position.x=ge*.108,Jn.set(.409*ge/d-c.Hips.position.x,.082,-.553-c.Hips.position.y),bi.set(.91*ge,1,0),W.rotation.set(.045,-.038*ge,-.12*ge)):(Y.position.x=ge*.093,Jn.set((.099+.024*X)*ge-c.Hips.position.x,(.23+.12*le)*ve-.11*le*Re+ge*.045*X,.094-c.Hips.position.y+(.111+.165*le)*Re*Re),bi.set(.064*ge,1,0),W.rotation.set(-Re*(.26+.56*le)+.08*ve,0,-ge*.094)),ae!=null){const ee=ae,ce=pt(ee*Math.PI);Y.position.x=.093+.015*ee,Jn.set((.094+.315*ee)*ge,.082*ee-(ge>0?.5:.02)*ce,-.838+.174*ee+(ge>0?.51:.24)*ce),bi.set(ge*(.15+.76*ee),1,.2*ce)}if(Yf(Y,Q,W,Y.position,Jn,bi,.448,.403,nd),qf.copy(Ze.position).applyQuaternion(m).add(b),K){if(C.rotation.set(1.25-.12*A,ge*.22,ge*.38),oe&&M){const ee=oe.position,ce=M.position;Ns.set(-ge*.007,.014,-.076).applyQuaternion(C.quaternion),Jn.set((ee.x-ce.x)/d-c.Hips.position.x,ce.z-ee.z,ee.y-ce.y-c.Hips.position.y).sub(Ns)}else Jn.set(ge*.142,.334,.331-c.Hips.position.y);bi.set(ge*.35,-.69,-1)}else{const ee=w*(ge>0?.45+.24*pt(4*se):.095),ce=X*(ge>0?i==="sheriff"?.95:.5+.43*pt(se*.83):i==="stable"?.92:0);Jn.set(ge*(.236+.045*le-.083*ce-.097*ee),.077-ve*(.214+.055*le)+.115*le+.37*ee+.017*ce,-.105+.013*Ce+.075*ve*ve+.175*le+.61*ee+.225*ce),bi.set(ge*(.47+ce),-1,-.18-ee),C.rotation.set(.12-.25*ve+.77*le+2.9*ee+.4*ce,ge*.59*ce,ge*.62*ee)}if(ae!=null&&(Jn.lerp(Ns.set(.17*ge,.402,-.234),Math.min(1,ae*3)),bi.set(ge*.35,-.69,-1)),G.rotation.y=-ge*(K?.085*A:(.31+.12*pt(se*2.3)+.4*w)*(1-S)+.46*S),S>.13){const ee=Ut((S-.13)/.52);Ns.set(ge*(.175*y.scale.x+.018),y.position.y-.066,y.position.z-.035).applyQuaternion(m).add(b),Jn.lerp(Ns,ee),bi.lerp(Ns.set(ge*.43,-.35,-1),ee),C.rotation.x+=(1.94-.34*Pe-C.rotation.x)*ee,C.rotation.y+=ge*.23*ee}Yf(Ze,U,C,qf,Jn,bi,.29856,.259,be,m)}}return I(0),{root:e,update:I}}const Oa=Math.PI*2,Ft=2631466,cn=2105121,Dt=13736785,Jt=9075824,Bn=8467495,za=5711137,$a=3229505,s_=3157552,vl=new qn,Kf=new tr(1,1,1,16),$f=new Ql(1,10,7),r_=new $l(1),id=new N(1,0,0),qr=new N(0,1,0),a_=new N(0,0,1),pn=new qt().setFromUnitVectors(qr,id),Cn=new qt().setFromUnitVectors(qr,a_),rt=(i,e,t)=>new N(i,e,t);class po{constructor(){this.v=[],this.n=[],this.c=[],this.i=[],this.alloy=[]}add(e,t,n,s,r=new qt){const a=new Ge().compose(t,r,n),o=new Qe().getNormalMatrix(a),l=new Ae(s),c=new N,f=this.v.length/3,{position:h,normal:u}=e.attributes;for(let d=0;d<h.count;d++){c.fromBufferAttribute(h,d).applyMatrix4(a),this.v.push(c.x,c.y,c.z),c.fromBufferAttribute(u,d).applyNormalMatrix(o),this.n.push(c.x,c.y,c.z);const g=Math.min(1,.79+.072*h.getY(d)+.074*Math.sin(4.6*c.x+23.56*c.z+3.83*c.y));this.c.push(l.r*(.2+.8*g),l.g*g,l.b*g);const b=s===Dt||s===Jt?1:s===Ft||s===cn?.61:s===$a?.36:.085;this.alloy.push(b,l.r>2?1:s===13603665?.095:0)}for(let d=0;d<(e.index?.count??h.count);d++)this.i.push(f+(e.index?e.index.getX(d):d))}box(e,t,n,s,r,a,o){this.add(vl,rt(e,t,n),rt(s,r,a),o)}drum(e,t,n,s,r,a,o){this.add(Kf,rt(e,t,n),rt(s,r,s),a,o)}beam(e,t,n,s,r){const a=t.clone().sub(e);this.add(vl,e.clone().lerp(t,.5),rt(n,a.length(),s),r,new qt().setFromUnitVectors(qr,a.normalize()))}pipe(e,t,n,s){const r=t.clone().sub(e);this.add(Kf,e.clone().lerp(t,.5),rt(n,r.length(),n),s,new qt().setFromUnitVectors(qr,r.normalize()))}cast(e){const t=new ct;t.setAttribute("finish",new Je(this.alloy,2));for(const[s,r]of[["position",this.v],["normal",this.n],["color",this.c]])t.setAttribute(s,new Je(r,3));t.setIndex(this.i);const n=new ut(t,e);return n.castShadow=!0,n.receiveShadow=!0,n}}function o_(i,e){function n(...s){for(let r=1;r<s.length;r++){const a=([o,l])=>rt(e*1.319,1.995+l,-o*e);i.beam(a(s[r-1]),a(s[r]),.03,.068,16767883)}}n([-1.416,.326],[-1.788,.342],[-1.945,.156],[-1.945,-.156],[-1.788,-.342],[-1.416,-.326]),n([-1.416,.382],[-1.416,.169]),n([-1.416,-.382],[-1.416,-.169]),n([-.29,-.148],[-.279,-.211]),n([.238,.108],[.064,-.202],[-.102,-.213],[-.197,-.108],[-.179,-.039],[.06,.127],[.056,.214],[-.066,.234],[-.15,.158],[.194,-.222],[.295,-.222]),n([1.167,.338],[1.356,-.34],[1.615,.21],[1.818,-.34],[2.049,.338]);for(const s of[1.167,2.049])n([s-.102,.34],[s+.102,.34]);for(const s of[-1,1]){const r=s*.39,a=s*.974;n([r,.006],[a,.006]);for(const o of[-1,1])n([r*1.4,.1*o],[a,.006])}}function Ja(i,e,t=.42){i.drum(0,t,e,.13,2.14,Ft,pn);for(const n of[-1,1])i.drum(n*.755,t,e,t,.16,Jt,pn),i.drum(n*.79,t,e,t*.87,.135,cn,pn),i.drum(n*.88,t,e,t*.56,.09,Ft,pn),i.box(n*1.01,t+.14,e,.21,.45,.32,cn),i.box(n*1.03,t,e,.23,.18,.2,Jt)}function c_(i){const e=new po;e.drum(0,0,0,.15,1.95,cn,pn);for(const t of[-1,1]){const n=new co(.717,.062,6,32);e.add(n,rt(.77*t,0,0),rt(1,1,1.4),Jt,new qt().setFromAxisAngle(qr,Math.PI/2));for(let s=0;s<9;s++)e.add(vl,rt(.775*t,0,0),rt(.08,1.412,.05),Bn,new qt().setFromAxisAngle(id,Oa*s/18));e.drum(.815*t,0,0,.196,.15,Bn,pn),e.drum(.94*t,0,0,.125,.12,Dt,pn),e.box(.86*t,.18,0,.102,.42,.17,Bn),e.drum(t*.963,.35,0,.092,.19,Jt,pn)}return e.cast(i)}function l_(i){const e=new po;e.box(0,1,-5.52,1.3,.36,8.94,cn),e.box(0,.79,-10.26,.27,.19,.861,Ft),e.box(0,1.254,-6.34,1.32,.426,5.958,cn);for(const t of[-1,1]){e.box(t*.664,.828,-8.62,.119,.242,2.54,Ft),e.box(t*1.021,.647,-2.814,.105,.14,1.87,Ft),e.box(t*1.087,1.746,-4.739,.363,.022,5.645,Dt);for(const n of[.76,1.053])e.box(t*.74,n,-8.64,.083,.052,2.53,Jt)}e.box(0,1.37,-8.64,2.76,.2,2.78,Ft),e.box(0,1.24,-1.51,2.63,.28,.34,Bn);for(const t of[-1,1]){e.beam(rt(0,.17,0),rt(1.43*t,.17,-.74),.14,.16,Bn),e.beam(rt(t*1.12,1.35,-1.7),rt(t*1.12,1.91,-2.65),.053,.053,Dt);for(let n=0;n<9;n++){const s=(n+.55)/9;e.beam(rt(s*t*1.38,.18,-.736*s),rt(s*t*1.29,1.12,-1.48),.067,.11,Bn)}}Ja(e,-2.12),Ja(e,-3.52),e.drum(0,2.26,-5.36,.84,5.26,$a,Cn),e.drum(0,2.26,-2.82,.858,1.73,Ft,Cn);for(const t of[-2,-3.66,-4.65,-5.84,-7.2])e.drum(0,2.26,t,.87,.075,Dt,Cn);for(const[t,n,s]of[[-1.93,.771,cn],[-1.86,.581,Jt],[-1.824,.54,Ft],[-1.77,.178,Dt]])e.drum(0,2.26,t,n,.086,s,Cn);for(let t=0;t<16;t++)e.drum(.68*Math.sin(t*Oa/16),2.26+.68*Math.cos(t*Oa/16),-1.86,.042,.08,Jt,Cn);e.drum(0,3.55,-2.86,.246,1.22,Ft),e.drum(0,3.12,-2.86,.346,.21,cn),e.add(new tr(.642,.24,.692,20),rt(0,4.02,-2.86),rt(1,1,1),Ft),e.add(new tr(.465,.642,.3,20),rt(0,4.512,-2.86),rt(1,1,1),cn),e.drum(0,4.36,-2.86,.649,.045,Dt),e.drum(0,4.68,-2.86,.491,.066,Ft);for(const t of[-4.3,-6.42]){e.drum(0,3.326,t,.373,.73,$a),e.add($f,rt(0,3.677,t),rt(.398,.245,.398),Dt);for(const n of[3.14,3.26,3.59,3.67])e.drum(0,n,t,.41,.065,Dt)}e.box(0,3.415,-2.104,.712,.675,.596,Ft),e.drum(0,3.42,-1.805,.303,.104,Dt,Cn),e.drum(0,3.42,-1.74,.243,.048,new Ae(6,4.39,1.62),Cn),e.box(0,2.13,-8.59,2.58,1.32,2.55,Bn),e.box(0,3.18,-8.6,2.42,1.04,2.36,2367004),e.box(0,3.82,-8.59,2.63,.23,2.56,za),e.box(0,4.024,-8.59,2.99,.18,3.12,Ft),e.box(0,4.136,-8.59,2.53,.064,2.81,cn);for(const t of[-1,1]){e.box(1.027*t,1.788,-4.766,.475,.11,5.62,Ft),e.drum(t*.914,2.317,-5.037,.035,5.08,Dt,Cn);for(let s=0;s<7;s++)e.drum(.854*t,2.31,-2.56-.77*s,.041,.205,Dt,pn);e.drum(t*.997,.887,-3.46,.321,.958,Ft,Cn);for(const s of[-3.95,-3])e.drum(t*.997,.887,s,.339,.07,Dt,Cn);const n=[rt(t*1.114,1.135,-3.237),rt(t*1.114,1.51,-3.237),rt(t*1.114,1.61,-3.334),rt(t*1.114,1.61,-4.35),rt(t*.961,1.61,-4.526),rt(t*.961,1.61,-6.914),rt(t*.961,1.912,-7.21),rt(t*.961,2.089,-7.21)];for(let s=1;s<n.length;s++)e.pipe(n[s-1],n[s],.048,Jt);for(const s of[-3.519,-4.145,-5.516,-6.174,-6.74])e.drum(t*(s<-4.4?.961:1.114),1.61,s,.065,.096,Dt,Cn);e.drum(t*1.169,.624,-3.358,.048,.193,Jt),e.drum(t*1.234,.564,-3.358,.054,.178,Dt,pn);for(let s=0;s<22;s++){const r=-2.228-.225*s;e.drum(t*1.264,1.792,r,.021,.024,Jt,pn);const a=r<-3.68?.84:.858;e.drum(t*a*.882,2.26+a*.472,r,.022,.034,Jt,pn)}for(let s=0;s<10;s++){const r=Oa*s/10;e.drum(t*.997+.284*Math.cos(r),.887+.284*Math.sin(r),-2.952,.025,.04,Jt,Cn)}e.box(.934*t,.71,-6,.2,.2,3.88,cn);for(let s=0;s<9;s++)e.box(t*1.303,2.026,-9.762+s*.29,.036,1.098,.024,za);for(const s of[1.6,2.589,2.728,3.769])e.box(t*1.307,s,-8.59,.068,.044,2.608,Dt);e.drum(1.33*t,2.078,-8.601,.424,.049,Dt,pn),e.drum(1.359*t,2.078,-8.601,.368,.025,za,pn);for(const s of[-1,1]){for(const r of[-1,0,1])e.box(t*1.377,2.078+r*.158,-8.601-s*t*.123,.029,.046,.149,16764539);e.box(t*1.378,2.078,-8.601-t*(s*.123+.083),.029,.36,.04,16764539)}e.box(t*1.378,2.149,-8.601-t*.049,.029,.179,.04,16764539);for(const s of[-9.81,-8.87,-8.71,-7.45])e.box(t*1.228,3.213,s,.135,1.002,.132,Bn);e.box(t*1.225,3.22,-7.976,.016,.743,.968,6319721),e.box(t*1.215,3.11,-9.226,.216,.332,.369,3617585),e.add($f,rt(t*1.29,3.428,-9.179),rt(.14,.174,.132),11105359),e.drum(t*1.29,3.556,-9.179,.237,.062,cn);for(let s=0;s<3;s++)e.box(t*1.23,.454+.29*s,-9.829,.403,.063,.61,Jt)}return e.cast(i)}function Jf(i,e){const t=new po,n=e?3:6.35;t.box(0,1.005,0,2.772,.27,2*n,cn),t.box(0,.79,0,.274,.185,2*n+.95,Ft);for(const s of[-1,1]){const r=s*(n-1.46);Ja(t,r-.696),Ja(t,r+.696);for(const a of[-1,1])t.box(a*1.016,.62,r,.143,.168,2.05,Ft)}if(e){t.box(0,1.946,0,2.59,1.721,5.956,$a),t.box(0,2.82,0,2.674,.076,5.98,Ft);for(const s of[-1,1]){o_(t,s);for(const r of[1.35,2.6])t.box(1.302*s,r,0,.044,.035,5.74,Dt);for(const r of[-2.869,2.869])t.box(1.302*s,1.987,r,.046,1.245,.045,Dt);for(let r=0;r<17;r++)for(const a of[1.208,2.717])t.box(1.303*s,a,-2.753+r*.344,.047,.04,.04,Jt)}for(let s=0;s<92;s++){const r=Math.sin(s*7.1)*2.468,a=Math.cos(s*4.1)*.912;t.add(r_,rt(a,3.241-.25*a*a-.048*r*r,r),rt(.393,.193,.476),s%3?s_:cn)}}else{const s=n*2-1.46;t.box(0,2.556,0,2.629,2.794,s,za),t.box(0,4.002,0,2.986,.176,n*2,Ft),t.box(0,4.135,0,2.603,.138,n*2-.031,Ft),t.box(0,4.311,0,1.442,.242,s,Bn),t.box(0,4.471,0,1.699,.103,s+.21,cn);for(const r of[-1,1]){t.box(0,2.423,r*(n-.7),.805,2.356,.093,Bn),t.box(0,3.019,r*(n-.641),.552,.683,.053,4738118);for(const a of[-1,1]){for(let o=0;o<5;o++)t.box(a*(.497+o*.178),1.651,(n-.028)*r,.049,1.091,.05,Ft);t.box(.878*a,2.218,(n-.028)*r,.905,.064,.057,Dt)}for(const a of[1.357,2.191,3.53,3.855])t.box(r*1.33,a,0,.054,.033,s,Dt);for(let a=0;a<11;a++){const o=a-5;t.box(r*1.329,2.891,o,.074,1.117,.79,11697218),t.box(r*1.379,2.91,o,.039,.986,.667,a%4===0?13603665:4212802),t.box(r*1.395,3.114,o,.041,.045,.703,Dt),t.box(r*1.332,1.815,o,.063,.631,.792,Bn),t.box(r*.726,4.309,o,.043,.153,.785,4474687)}}}return t.cast(i)}function h_(){const i=new ct,e=70,t=116,n=e+t,s=new At(new Float32Array(n*12),3).setUsage(Xa),r=[],a=[],o=new At(new Float32Array(n*16),4).setUsage(Xa);for(let b=0;b<n;b++){const m=b*4;r.push(-1,-1,1,-1,1,1,-1,1),a.push(m,m+1,m+2,m,m+2,m+3)}i.setAttribute("position",s),i.setAttribute("uv",new Je(r,2)),i.setAttribute("life",o),i.setIndex(a);const l=new Uint8Array(16384*4);let c=37559;for(let b=0;b<l.length;b++)c=Math.imul(c,1664525)+1013904223>>>0,l[b]=c>>>24;const f=new Pi(l,128,128);f.wrapS=f.wrapT=Dn,f.generateMipmaps=!0,f.minFilter=ln,f.magFilter=Ot,f.needsUpdate=!0;const h=zl.clone(Me.fog);h.swirl={value:f};const u=new nn({transparent:!0,depthWrite:!1,fog:!0,uniforms:h,vertexShader:`
      attribute vec4 life;
      varying vec2 q;
      varying vec4 state;
      #include <fog_pars_vertex>
      void main(){
        vec4 mvPosition = modelViewMatrix * vec4(position,1.);
        mvPosition.xy += uv * life.x;
        gl_Position = projectionMatrix * mvPosition;
        float a=life.w*13.4+life.x*(life.w-.42);
        q=mat2(cos(a),sin(a),-sin(a),cos(a))*uv;
        state=life;
        #include <fog_vertex>
      }`,fragmentShader:`
      varying vec2 q;
      varying vec4 state;
      uniform sampler2D swirl;
      #include <fog_pars_fragment>
      void main(){
        float r2=dot(q,q);
        if(r2>1.)discard;
        vec2 offset=state.w*vec2(.857,1.6)+state.x*vec2(.008,-.004);
        vec2 p=q*.027;
        vec2 billow=texture2D(swirl,p+offset).rg-.5;
        p+=.006*billow;
        float n=billow.r+.59*texture2D(swirl,2.34*p+offset).b+
                .3*texture2D(swirl,5.56*p+offset).a+.16*texture2D(swirl,10.17*p+offset).r-.525;
        float density=clamp(.78-1.05*r2+.46*n+.32*billow.g,0.,1.);
        float alpha=state.y*density*(1.-smoothstep(.58,.96,r2));
        vec3 color=vec3(1.,.957,.901)*state.z*(.88+.23*n+.42*r2);
        gl_FragColor = vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`}),d=new ut(i,u);d.frustumCulled=!1;function g(b,m){for(let p=0;p<n;p++){const v=p>=e,_=v?96:17,x=Math.floor(b*_)-(v?n-1-p:e-1-p),S=b-x/_,w=-100+13*x/_-(v?3.358:2.86),T=x%2?-1:1,E=Math.sin(x*2.465),y=Math.cos(x*4.759),M=.5+.5*Math.cos(w/.779*2+T*1.57),A=Math.max(0,1-S*_/(v?t:e)),R=30+(v?T*(1.261+S*(.903+.44*E)):.115*E+S*(.917+.284*y)),P=v?.548+S*(.691+.457*y):4.679+S*(3.83+E*.67),I=m(Math.min(260,Math.max(-300,w)))+P,F=v?.258+S*(.947+.253*E):.634+S*(1.16+.28*y),D=v?(.089+.191*M)*A**2.1:(.83+.135*E)*A**1.38,O=v?.974:.012+.019*M+.026*S;for(let k=4*p;k<4*p+4;k++)s.setXYZ(k,R,I,w+S*(v?5.66+.63*E:4.86+.56*y)),o.setXYZW(k,F,D*Math.min(1,S*_),O,.5+.5*Math.sin(x*153.131))}s.needsUpdate=o.needsUpdate=!0}return{root:d,update:g}}function f_(i,e){const t=new Qt({vertexColors:!0,roughness:.612,metalness:.29});t.onBeforeCompile=g=>{g.vertexShader=`attribute vec2 finish; varying vec2 vFinish; varying vec3 vRest;
`+g.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=finish;vRest=position;`),g.fragmentShader=`varying vec2 vFinish; varying vec3 vRest;
`+g.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 here=vec2(vRest.z+vRest.x*.63,vRest.y);
        float stain=sin(26.*here.x+1.2*sin(here.y*5.))+sin(41.*here.x+here.y*2.)+.7*sin(93.*here.x);
        float streak=.065*stain+.081*sin(here.y*8.-sin(here.x*5.));
        diffuseColor.rgb*=1.+streak*(.74-.52*vFinish.x);
      `).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(roughness+.091-.41*vFinish.x+.14*streak,.184,.85);").replace("#include <metalnessmap_fragment>","float metalnessFactor=.83*vFinish.x;").replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=diffuseColor.rgb*vFinish.y*2.18;")};const n=new Vn;n.name="C & W 39",i.add(n);const s=l_(t),r=Jf(t,!0),a=Jf(t,!1),o=[s,r,a,a.clone()],l=[-5,-13.47,-23.57,-37.02],c=[c_(t)];c.push(c[0].clone());for(const[g,b]of c.entries())b.position.set(0,.779,-4.88-1.973*g),s.add(b);const f=new po;for(const g of[-1,1])f.box(1.039*g,0,-5.86,.077,.129,2.124,Jt),f.box(1.127*g,0,-4.172,.067,.086,1.684,Dt);const h=f.cast(t);s.add(h),n.add(...o);const u=h_();n.add(u.root);function d(g,b=0){const m=-100+13*g;if(n.visible=m<260,!n.visible)return;t.roughness=.61-.26*b;for(let v=0;v<o.length;v++){const _=m+l[v],x=v===1?1.6:v===0?2.8:4.95,S=e(_-x),w=e(Math.min(260,_+x)),T=Math.atan2(S-w,x*2),E=v===0?5:0,y=o[v];y.rotation.x=T,y.position.set(30,(S+w)*.5-Math.sin(T)*E+.013*Math.sin(g*18+v),_+E*Math.cos(T))}const p=m/.779;for(const v of c)v.rotation.x=p;h.position.set(0,.779+.35*Math.cos(p),.35*Math.sin(p)),u.update(g,e)}return d(0),{update:d}}function u_(i){const t=document.createElement("canvas");t.width=512,t.height=512*2;const n=t.getContext("2d"),s=n.createImageData(512,512*2),r=Float32Array.from({length:512},()=>i()-.5),a=new Float32Array(4096).map(()=>i()-.5),o=(c,f)=>{const h=Math.floor(c),u=Math.floor(f),d=c-h,g=f-u,b=(u&63)<<6,m=(u+1&63)<<6;return(1-g)*((1-d)*a[b+(h&63)]+d*a[b+(h+1&63)])+g*((1-d)*a[m+(h&63)]+d*a[m+(h+1&63)])};for(let c=0;c<2*512;c++)for(let f=0;f<512;f++){const h=4*(c*512+f);let u=222+(i()-.5)*35+29*o(f/21,c/29);if(c<512){const d=f+4*Math.sin(c*.02+.01*f)+21*o(f/89,c/85),g=Math.hypot(f-173,(c-244)*.48),b=d+16*Math.exp(-g*.03);u+=r[Math.floor(b)&511]*66+o(b/9,c/80)*49,u-=100*Math.exp(-g*.08)+42*Math.cos(g*.9)*Math.exp(-g*.04),o(b*.8,c/78)<-.37&&(u-=60)}else{const d=o(f/33,c/29)+o(f/11,c/9)*.6+o(f*.5,c*.5)*.35;if(u+=d*40,d<-.29){s.data[h]=255,s.data[h+1]=u*.72,s.data[h+2]=u*.51,s.data[h+3]=255;continue}}s.data[h]=s.data[h+1]=s.data[h+2]=u,s.data[h+3]=255}n.putImageData(s,0,0);const l=new Ji(t);return l.flipY=!1,l.anisotropy=4,l.colorSpace=Ct,l}function d_(){const i=document.createElement("canvas");i.width=1024,i.height=160;const e=i.getContext("2d");e.fillStyle="#251f1a",e.fillRect(0,0,1024,160),e.lineWidth=4,e.strokeStyle=e.fillStyle="#e9cd91",e.strokeRect(10,10,1004,140),e.textAlign="center",e.font="bold 83px Georgia, serif",e.fillText("MERCY  CREEK",512,109,625),e.font="bold 32px Georgia, serif",e.fillText("C & W",96,91),e.fillText("1889",928,91);for(const n of[96,928])for(const s of[46,114])e.fillRect(n-35,s,70,3);const t=new Ji(i);return t.colorSpace=Ct,new Qt({map:t,roughness:.9})}function p_(i,e,t){const n=[],s=[],r=[],a=[],o=[],l=new qn,c=new tr(.5,.5,1,6),f=new N,h=new N,u=new N,d=new Ae;function g(p,v,_,x,S,w=!1,T=!1){const E=T?c:l,{position:y,normal:M}=E.attributes;h.set(v[0]-p[0],v[1]-p[1],v[2]-p[2]);const A=h.length();if(A<1e-5)return;h.multiplyScalar(1/A),Math.abs(h.x)<.95?f.set(1,0,0):f.set(0,0,-1),u.crossVectors(f,h).normalize(),f.crossVectors(h,u);const R=(p[0]+v[0])*.5,P=(p[1]+v[1])*.5,I=(p[2]+v[2])*.5,F=n.length/3,D=Math.min(.92,Math.max(_,x)*1.25),O=Math.min(.476,A*.071),k=.5+(i()-.5)*(.96-D),$=(w?.25:.75)+(i()-.5)*(.48-O);d.setHex(S).multiplyScalar(.89+i()*.22);for(let J=0;J<y.count;++J){const fe=y.getX(J),ae=y.getY(J),se=y.getZ(J),Se=M.getX(J),X=M.getY(J),Z=M.getZ(J),pe=fe*_,_e=ae*A,le=se*x;n.push(R+f.x*pe+h.x*_e+u.x*le,P+f.y*pe+h.y*_e+u.y*le,I+f.z*pe+h.z*_e+u.z*le),s.push(f.x*Se+h.x*X+u.x*Z,f.y*Se+h.y*X+u.y*Z,f.z*Se+h.z*X+u.z*Z),r.push(d.r,d.g,d.b),a.push(k+D*(Math.abs(Se)>.5?se:fe),$+O*(Math.abs(X)>.5?se:ae))}const K=E.index.array;for(let J=0;J<K.length;J++)o.push(F+K[J])}function b(p,v,_,x,S,w,T,E=!1){x>S&&x>w?g([p-x/2,v,_],[p+x/2,v,_],w,S,T,E):w>S?g([p,v,_-w/2],[p,v,_+w/2],x,S,T,E):g([p,v-S/2,_],[p,v+S/2,_],x,w,T,E)}function m(p){const v=new ct,_=(S,w,T=3)=>v.setAttribute(S,new Je(w,T));_("position",n),_("normal",s),_("color",r),_("uv",a,2),v.setIndex(o),v.computeBoundingSphere();const x=new ut(v,e);x.name=p,x.castShadow=x.receiveShadow=!0,t.add(x),n.length=s.length=r.length=a.length=o.length=0}return{beam:g,block:b,flush:m}}function m_(i){const e=new Vn;e.position.x=30,e.name="C & W / Mercy Creek viaduct",i.add(e);let t=1889;function n(){return t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296}const s=u_(n),r=new Qt({map:s,bumpMap:s,bumpScale:.007,vertexColors:!0,roughness:.84});r.onBeforeCompile=E=>{E.fragmentShader=E.fragmentShader.replace("#include <roughnessmap_fragment>",`
        float ironMask=step(.5,vMapUv.y);
        float oxide=smoothstep(.093,.32,sampledDiffuseColor.r-sampledDiffuseColor.b);
        float roughnessFactor=clamp(roughness-(.226-.245*oxide)*ironMask+.14*(.66-sampledDiffuseColor.g),.208,.97);
      `).replace("#include <metalnessmap_fragment>","float metalnessFactor=ironMask*(.581-.415*oxide);")};const{beam:a,block:o,flush:l}=p_(n,r,e),c=[],f=[-1,1],h=4340018,u=6837833,d=3485483,g=9986116,b=9004356,m=5653044,p=14927507,v=d_(),_=E=>(Math.abs(E)<=25?3:Ht(30,E))+.155;for(const E of[-23,-16,-5,5,16,23]){for(const y of f){for(let M=0;M<4;M++)o(y*3,-.93+M*.46,E,1.48-M*.09,.445,1.43-M*.08,8943969);o(y*3,.84,E,1.45,.29,1.48,11837571),a([y*3,.95,E],[y*2.7,2.47,E],.46,.48,m,!0),a([y*3,.95,E],[y*1,2.47,E],.29,.34,b,!0);for(const M of f)a([y*3,.96,E],[y*2.86,2.38,E+M*1.8],.25,.23,m,!0)}o(0,2.21,E,7.66,.35,.56,m,!0)}for(const E of[-3.35,-2.75,-.765,.765,2.75,3.35])o(E,2.59,0,.33,.44,50,m,!0);o(0,2.91,0,7.18,.205,50,2958366,!0);for(let E=0;E<180;E++){const y=(E+.5)*50/180-25,M=[8676169,10782830,10322015,10781538,9074018][Math.floor(n()*5)];if(o(0,2.972+n()*.007,y,7.42+n()*.09,.15,.267,M,!0),E%3===0)for(const A of f)o(1.02*A,3.055,y,.064,.019,.064,d),o(3.12*A,3.055,y,.064,.019,.064,d)}for(const E of f){const y=3.57*E;c.push([30+y-.17,30+y+.17,-24.8,24.8,2.1]),o(y,2.88,0,.32,.71,50,h),o(y,3.25,0,.41,.075,50,g),o(y,2.52,0,.41,.075,50,u);for(const R of[3.56,4.12])o(y-.11*E,R,0,.115,.122,49.6,b,!0);for(let R=0;R<=40;R++){const P=R*1.235-24.7;o(y-.11*E,3.64,P,.098,1.05,.098,m,!0),R%4===0&&(o(y-.11*E,3.39,P,.17,.21,.19,h),o(y-.11*E,4.11,P,.156,.148,.097,h),a([y-.19*E,4.12,P],[y-.22*E,4.12,P],.044,.044,g,!1,!0))}const M=R=>10.98-1.49*(R/20)**2;for(let R=0;R<=8;R++){const P=R*5-20,I=M(P);o(y,(I+3.06)/2,P,.18,I-3.06,.27,h);for(const F of f)o(y+F*.102,(I+3.06)/2,P,.054,I-3.06,.33,u);if(R<8){const F=M(P+5);a([y,I,P],[y,F,P+5],.235,.37,u),a([y,I+.185,P],[y,F+.185,P+5],.39,.059,g),a([y,I-.2,P],[y,F-.2,P+5],.38,.063,h);for(const D of f){const O=R<4?P:P+5,k=R<4?P+5:P,$=y+D*.103;a([$,M(O),O],[$,3.08,k],.063,.178,u)}Math.abs(P+2.5)<8&&a([y,3.16,P],[y,F,P+5],.048,.063,d),a([y,I,P],[-y,F,P+5],.058,.06,h)}for(const F of[3.13,I])for(const D of f){o(y+D*.15,F,P,.05,.65,.61,h);for(const O of f)for(const k of f)a([y+D*.174,F+.204*O,P+.216*k],[y+D*.209,F+.204*O,P+.216*k],.072,.072,g,!1,!0)}if(E===1){o(0,I,P,7.21,.23,.22,h);for(const F of f)a([3.57*F,I-1.49,P],[1.96*F,I,P],.138,.17,u)}}a([y,3.12,-24.7],[y,M(-20),-20],.32,.34,u),a([y,3.12,24.7],[y,M(20),20],.32,.34,u),o(0,9.52,E*20,5.76,.97,.34,h);const A=new ut(new Yn(5.6,.875),v);A.position.set(0,9.52,E*20.18),A.rotation.y=E===1?0:Math.PI,e.add(A)}l("Parker truss, decking and trestle");for(let E=-300;E<260;E+=35){const y=E+35;for(let M=E;M<y;M+=1){const A=_(M),R=_(M+1),P=(A+R)*.5,I=Math.abs(M)<220;Math.abs(M+.5)>25&&o(0,P-.19,M+.5,2.61+n()*.11,.19,.231,m,!0);for(const F of f){const D=.765*F;a([D,A-.055,M],[D,R-.055,M+1],.089,.11,9799033),I&&(a([D,A-.119,M],[D,R-.119,M+1],.167,.046,h),o(D,P-.099,M+.5,.27,.043,.21,h),o(D+F*.097,P-.064,M+.5,.052,.07,.053,d))}}l("Track "+E)}const x=[];let S;for(let E=-280;E<260;E+=28){if(Math.abs(E)<25)continue;const y=5.3,M=Ht(30+y,E),A=M+6.75+n()*.4;a([y,M-.5,E],[y,A+.29,E],.212,.212,m,!0,!0),o(y,A-.17,E,2.13,.143,.14,b,!0);for(const R of f)a([y,A-.86,E],[y+.68*R,A-.17,E],.06,.06,h);c.push([y+29.86,y+30.14,E-.14,E+.14,7]);for(const R of[-.9,-.42,.9]){const P=y+R;if(o(P,A-.015,E,.075,.25,.075,d),o(P,A+.07,E,.132,.103,.132,4618094),S){const I=S,F=D=>[P,Qs.lerp(I.top,A,D)+.08-.069*(E-I.z)*D*(1-D),Qs.lerp(I.z,E,D)];for(let D=0;D<12;D++)x.push(...F(D/12),...F((D+1)/12))}}S={top:A,z:E}}const w=new ct;w.setAttribute("position",new Je(x,3)),e.add(new jl(w,new Wl({color:2694422,transparent:!0,opacity:.59})));for(const E of f){const y=E*29,M=_(y)-.155,A=E*3.2;o(A,M+1.91,y,.14,4.3,.14,m,!0);for(const R of f)a([A-R*.95,M+2.89,y+.1*R],[A+R*.95,M+3.97,y+.1*R],.067,.224,p,!0);o(A,M+3.45,y,.25,.25,.32,9843740);for(const R of f)for(const P of f)a([A+R*P*.72,M+3.43+P*.41,y+.1*R],[A+R*P*.85,M+3.43+P*.483,y+.1*R],.079,.226,u);c.push([A+29.91,A+30.09,y-.09,y+.09,4])}l("Telegraph line and crossing signs");const T=f_(i,_);return{blocks:c,update(E,{time:y,wet:M=0}){r.color.setScalar(1-.31*M),r.roughness=.84-M*.47,T.update(y,M)}}}function g_(i,{clock:e,wet:t,grain:n}){const s=en(7041),r=7800,a=new Float32Array(6*r);for(let b=0;b<a.length;b+=6){const m=s()*42,p=s()*19,v=s()*42;a.set([m,p,v,m,p,v],b)}const o=new ct;o.setAttribute("position",new At(a,3));const l=new jl(o,new nn({transparent:!0,depthWrite:!1,uniforms:{clock:e,wet:t},vertexShader:`
      uniform float clock,wet;
      varying float intensity;
      void main(){
        vec3 seed=fract(position*vec3(.715,.819,.346));
        float endPoint=mod(float(gl_VertexID),2.);
        float wind=1.63+.5*sin(clock*.53+position.z*.15);
        vec3 velocity=vec3(-wind,-12.5-5.2*seed.r,-.96+.48*seed.b);
        vec3 volume=vec3(42.,19.,42.);
        vec3 head=position+velocity*clock;
        // All drops share a drifting crosswind, independent of lifetime.
        head.x=position.x-1.63*clock+.94*cos(clock*.53+position.z*.15);
        vec3 world=mod(head+volume*.5-cameraPosition,volume)-volume*.5+cameraPosition;
        world-=velocity*endPoint*(.006+.011*seed.y);
        vec4 view=modelViewMatrix*vec4(world,1.);
        float nearFade=smoothstep(1.42,5.3,-view.z);
        float farFade=1.-smoothstep(12.,22.,length(view.xyz));
        float depthFade=nearFade*farFade;
        float sheltered=step(99.,world.z)*step(world.z,177.)*step(6.34,abs(world.x))*
          step(abs(world.x),12.)*step(world.y,5.);
        intensity=wet*(.09+.189*seed.z)*mix(1.,.09,endPoint)*depthFade*(1.-sheltered);
        gl_Position=projectionMatrix*view;
      }
    `,fragmentShader:`
      varying float intensity;
      void main(){
        gl_FragColor=vec4(.69,.786,.87,intensity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}));l.frustumCulled=!1,l.renderOrder=5,i.add(l);const c=60,f=new ct,h=new At(new Float32Array(c*c*3*3),3);f.setAttribute("position",h);const u=new ql(f,new nn({transparent:!0,depthWrite:!1,uniforms:{clock:e,wet:t,grain:n},vertexShader:`
      uniform sampler2D grain;
      uniform float clock,wet;
      varying float a;
      void main(){
        vec3 salt=textureLod(grain,(position.xz+.5)/512.,0.).gba;
        float t=fract(.92*clock+salt.r)*6.4;
        float k=mod(float(gl_VertexID),3.);
        float theta=k*2.094+salt.g*6.28;
        vec2 xz=(position.xz+.28+.44*salt.gb)/2.1;
        xz+=vec2(cos(theta),sin(theta))*t*(.037+salt.b*.041);
        float y=position.y+.007+(.131+.082*fract(salt.b+k*.39))*t*(1.-t);
        vec4 mv=modelViewMatrix*vec4(xz.x,y,xz.y,1.);
        float distanceToEye=length(mv.xyz);
        a=wet*.37*(1.-smoothstep(.11,1.,t))*(1.-smoothstep(6.,12.5,distanceToEye));
        gl_PointSize=clamp(11./distanceToEye,1.,3.8);
        gl_Position=a>.005?projectionMatrix*mv:vec4(2.,2.,2.,1.);
      }
    `,fragmentShader:`
      varying float a;
      void main(){
        vec2 delta=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(.71,.815,.91,a*(1.-smoothstep(.12,1.,dot(delta,delta))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}));u.frustumCulled=!1,u.renderOrder=4,i.add(u);let d,g;return b=>{if(l.visible=u.visible=b.wet>.052,!u.visible)return;const m=Math.round(b.x*2.1/10)*10,p=Math.round(b.z*2.1/10)*10;if(m===d&&p===g)return;d=m,g=p;let v=0;for(let _=d-c/2;_<d+c/2;_++)for(let x=g-c/2;x<g+c/2;x++){const S=(_+.5)/2.1,w=(x+.5)/2.1;if(w>98&&w<178&&Math.abs(S)>6.2&&Math.abs(S)<21||w<-178&&w>-194&&S>-21&&S<9)continue;const T=Math.max(0,ft(S,w));for(let E=0;E<3;E++)h.setXYZ(v++,_,T,x)}f.setDrawRange(0,v),h.needsUpdate=!0}}function b_(i){const e=new Zt,t=new Bi,n=new N(0,1,0),s=new N,r=new ot,a=()=>new Ri(1,1,{type:$i,minFilter:ln,magFilter:Ot,generateMipmaps:!0}),o=a(),l=a(),c={shopfront:{value:l.texture},shopProjection:{value:new Ge},shopSide:{value:new Te}},f={mirror:{value:o.texture},mirrorView:{value:new Ge},planeLevel:{value:new Te}};function h(g){g.traverse(b=>{b.isMesh&&b.geometry.attributes.soil&&b.layers.enable(2),(b.isLight||b.isMesh&&!b.material.transparent&&!b.material.userData.glazing&&!b.geometry.attributes.species&&!b.geometry.attributes.comb&&!b.geometry.attributes.bed&&!b.geometry.attributes.soil)&&b.layers.enable(1)})}function u(g,b,m,p,v,_){e.layers.set(1),m===l&&e.layers.enable(2),m.setSize(Math.ceil(i.domElement.width/_),Math.ceil(i.domElement.height/_));const x=n.dot(b.position)+v;e.position.copy(b.position).addScaledVector(n,-2*x),e.up.set(0,1,0).applyQuaternion(b.quaternion).reflect(n),s.set(0,0,-1).applyQuaternion(b.quaternion).reflect(n).add(e.position),e.lookAt(s),e.updateMatrixWorld(),e.projectionMatrix.copy(b.projectionMatrix),p.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),t.set(n,v+(m===l?-.103:.028)).applyMatrix4(e.matrixWorldInverse);const S=t.normal,w=e.projectionMatrix.elements;r.set(Math.sign(S.x)/w[0],Math.sign(S.y)/w[5],-1,(1+w[10])/w[14]);const T=S.x*r.x+S.y*r.y-S.z+t.constant*r.w;if(T<.001)return!1;const E=2/T;w[2]=S.x*E,w[6]=S.y*E,w[10]=1+S.z*E,w[14]=t.constant*E,e.projectionMatrixInverse.copy(e.projectionMatrix).invert();const y=i.shadowMap.autoUpdate;i.shadowMap.autoUpdate=!1;try{i.setRenderTarget(m),i.render(g,e)}finally{i.shadowMap.autoUpdate=y,i.setRenderTarget(null)}return!0}function d(g,b,m,p){const v=f.planeLevel.value,_=Math.abs(b.position.z),x=m.wet>.24&&(m.z>76&&m.z<195||m.z<-141&&m.z>-219),S=x?2:0,w=x?ht(.24,.75,m.wet):1-ht(19,32,_);v.set(S,0);const T=c.shopSide.value;if(T.set(0,0),p===0||!i.shadowMap.enabled)return!1;if(p===2&&m.z>85&&m.z<194){b.getWorldDirection(s);const E=Math.sign(s.x),y=8.86-E*b.position.x,M=ht(.27,.59,Math.abs(s.x))*(1-ht(11,16,y));n.set(-E,0,0),M>.002&&y>.21&&u(g,b,l,c.shopProjection.value,8.86,3.25)&&T.set(E,M)}return!w||b.position.y<=S+.09||(n.set(0,1,0),!u(g,b,o,f.mirrorView.value,-S,p===2?2.5:4))?!1:(v.y=w,!0)}return{uniforms:f,glass:c,paint:d,include:h}}const v_=`
  uniform sampler2D mirror;
  uniform mat4 mirrorView;
  uniform vec2 planeLevel;
  vec3 planar(vec3 p,vec2 distortion,vec3 fallback,float lod){
    float onPlane=(1.-smoothstep(.035,.18,abs(p.y-planeLevel.x)))*planeLevel.y;
    if(onPlane<.01)return fallback;
    vec4 projected=mirrorView*vec4(p.x,planeLevel.x,p.z,1.);
    vec2 uv=projected.xy/max(.0001,projected.w)*.5+.5;
    vec2 limit=abs(uv-.5);
    float inside=1.-smoothstep(.451,.498,max(limit.x,limit.y));
    vec3 value=textureLod(mirror,clamp(uv+distortion,.001,.999),lod).rgb;
    return mix(fallback,min(value,vec3(4.)),onPlane*inside);
  }
`,{sin:qs,cos:x_,abs:__,min:y_}=Math,Zf=en(1894);function sd(i,e,t=2){const n=new Pi(i,e,e);return n.wrapS=n.wrapT=Dn,n.generateMipmaps=!0,n.magFilter=Ot,n.minFilter=ln,n.anisotropy=t,n.needsUpdate=!0,n}function M_(){const e=new Uint8Array(1048576),t=new Float32Array(512*512);for(let n=4;n<=512;n*=2){const s=Float32Array.from({length:n*n},()=>Zf()-.5),r=.95*Math.pow(4/n,.49);for(let a=0;a<512;a++)for(let o=0;o<512;o++){const l=o*n/512,c=a*n/512,f=l|0,h=c|0,u=(f+1)%n,d=(h+1)%n,g=ht(0,1,l-f),b=ht(0,1,c-h);t[o+a*512]+=r*Et(Et(s[f+h*n],s[u+h*n],g),Et(s[f+d*n],s[u+d*n],g),b)}}for(let n=0;n<t.length;n++){const s=n&511,r=n>>9;e[n*4]=255*bt(.5+t[n]*.73),e[n*4+1]=255*Zf(),e[n*4+2]=255*bt(.5+2.5*(t[(s+1&511)+r*512]-t[(s-1&511)+r*512])),e[n*4+3]=255*bt(.5+2.5*(t[s+(r+1&511)*512]-t[s+(r-1&511)*512]))}return sd(e,512)}function S_(){const e=en(22867),t=new Float32Array(512*512),n=new Float32Array(512*512),s=new Uint8Array(512*512*4),r=(a,o)=>(a&511)+(o&511)*512;for(let a=0;a<n.length;a++){const o=e();n[a]=o*.14,t[a]=.21+.52*o}for(let a=0;a<7300;a++){const o=e()*512,l=e()*512,c=e()*6.28,f=x_(c),h=qs(c),u=a<160,d=u?7+e()*13:1.4+8*e()**5,g=u?.45+e()*.78:d*(.38+.61*e()),b=u?.13:.17+d*.21,m=u?.46+.5*e():.2+.71*e(),p=.035+e()*.16;for(let v=Math.floor(l-d-1);v<=l+d+1;v++)for(let _=Math.floor(o-d-1);_<=o+d+1;_++){const x=_-o,S=v-l,w=(x*f-S*h)/d,T=(x*h+S*f)/g,E=u?w*w+(T+w*w*.7)**2:w*w+T*T+p*(qs(w*7)+qs(T*3)+e()*.46);if(E>1.35)continue;const y=r(_,v);if(E>=1){t[y]*=.77;continue}const M=Math.sqrt(1-E);n[y]=M*b+.11*e(),t[y]=m*(.63+.37*M)+.13*(e()-.5)}}for(let a=0;a<n.length;a++){const o=a&511,l=a>>9;s[a*4]=255*bt(t[a]),s[a*4+1]=255*bt(.5+(n[r(o-1,l)]-n[r(o+1,l)])*.67),s[a*4+2]=255*bt(.5+(n[r(o,l-1)]-n[r(o,l+1)])*.67),s[a*4+3]=255*bt(n[a]*.55)}return sd(s,512,6)}const rd=`
 #include <lights_fragment_end>
 float sunlight=1.;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   sunlight=clamp(directLight.color.r/max(.0001,directionalLight.color.r),0.,1.);
   reflectedLight.indirectDiffuse*=mix(mix(vec3(.52,.63,.72),vec3(.84),wet),vec3(1.),sunlight);
 #endif
`,ad=v_+`
 uniform sampler2D grain,sediment;
 uniform vec3 lips,impacts[4];
 uniform float wet,clock;
 // Rain dimples travel out from randomly timed impacts. A larger concentric
 // wave responds to the rider entering water or passing through pooled mud.
 vec3 ripples(vec2 p) {
   vec2 cell=p*2.1;
   vec3 salt=textureLod(grain,(floor(cell)+.5)/512.,0.).gba;
   float age=fract(.92*clock+salt.r);
   vec2 center=fract(cell)-.28-.44*salt.gb;
   float d=length(center);
   float t=d-.35*age;
   float fleck=sin(83.*t)*exp(-24.*abs(t))*(1.-age);
   vec2 drop=center/max(.01,d)*fleck*wet*(1.-smoothstep(.19,.27,d));
   vec2 pulses=vec2(0.);
   for(int k=0;k<4;k++){
     vec3 splash=impacts[k];
     if(splash.z>=1.)continue;
     vec2 off=p-splash.xy;
     float radius=length(off);
     float a=radius-splash.z*1.41;
     float pulse=sin(30.*a)*exp(-abs(a)*7.5)*(1.-splash.z);
     pulses+=off/max(.01,radius)*pulse*.278;
   }
   if(lips.z>.001){
     vec2 off=p-lips.xy;
     float r=length(off);
     pulses+=off/max(.01,r)*(.095*sin(43.*r-9.7*clock)+.031*cos(71.*r-11.8*clock))*exp(-r*2.95)*lips.z;
   }
   float spray=(1.-smoothstep(.025,.065,d))*(1.-smoothstep(.01,.115,age))*wet;
   return vec3(drop*.095+pulses,spray);
 }
`;function w_(i,e){const t=new Qt({roughness:.94});t.onBeforeCompile=o=>{Object.assign(o.uniforms,e),o.vertexShader=`attribute vec2 soil; varying vec2 vSoil; varying vec3 vP;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vP=position;vSoil=soil;`),o.fragmentShader=ad+`uniform sampler2D meadowShade; uniform vec2 meadowCenter; varying vec2 vSoil; varying vec3 vP;
`+o.fragmentShader.replace("#include <color_fragment>",`
    vec2 p=vP.xz;
    vec4 banks=texture2D(grain,p*.029);
    vec4 earth=texture2D(grain,p*.173);
    vec4 loam=texture2D(grain,p*.654);
    vec4 grit=texture2D(sediment,p*.268);
    vec4 soil=texture2D(sediment,mat2(.62,.43,-.43,.62)*p);
    vec4 stones=texture2D(sediment,p*.117+vec2(.53,.14));
    float inland=smoothstep(5.,8.4,vSoil.y);
    float yard=(1.-smoothstep(4.9,8.,abs(p.x)))*(1.-smoothstep(36.,48.,abs(p.y-136.)));
    float mill=(1.-smoothstep(5.,14.,abs(p.x+4.)))*(1.-smoothstep(8.,17.,abs(p.y+174.)));
    float bank=1.-smoothstep(.17,.91,vP.y+earth.r*.21);
    float grainMix=loam.r*.29+earth.r*.44+banks.r*.27;
    float pathWidth=vSoil.x+.56*(loam.r-.5)+.86*(earth.r-.5)+.43*(grit.r-.5);
    float roadMask=max(max(yard*.91,mill*.75),1.-smoothstep(1.51,2.6,pathWidth));
    float d=vSoil.x-.85-.12*(earth.r-.5)-.071*(loam.r-.5)-.038*(grit.r-.5);
    float crossing=sin(p.y*.307+.3*earth.r)*.17;
    d+=yard*(crossing+.1*sin(p.y*.429-.213*p.x));
    float rut=(1.-smoothstep(.031,.15,abs(d)))*inland*(.54+.68*grainMix);
    float track=(1.-smoothstep(.02,.15,abs(abs(p.x+2.35+crossing+.19*earth.r)-.91)))*yard;
    float rim=(1.-smoothstep(.018,.078,abs(abs(d)-.145)))*inland;
    float worn=1.-smoothstep(.13,.53,abs(d+.18));
    float gravel=clamp(.15+.68*bank+.25*(1.-inland)+.36*(1.-roadMask)+.3*earth.r-.4*worn,0.,1.);
    vec3 dry=mix(vec3(.113,.061,.034),vec3(.416,.235,.108),.7*grainMix+.15);
    vec3 grass=mix(vec3(.053,.051,.018),vec3(.189,.141,.064),smoothstep(.22,.72,banks.r*.51+earth.r*.49));
    vec3 clay=mix(grass,dry,roadMask*.94+.06);
    vec2 field=(p-meadowCenter)/80.;
    float underGrass=texture2D(meadowShade,field+.5).r*(1.-smoothstep(.328,.478,length(field)));
    clay*=1.-.49*underGrass;
    clay=mix(clay,vec3(.129,.08,.046)*(.45+grainMix),bank);
    // Mineral chips and bits of straw retain individual highlights.
    float mosaic=.6*(grit.r-.48)+.44*(soil.r-.48)+.72*(stones.r-.48)*gravel;
    float pebbles=clamp(stones.a*gravel+.48*grit.a,0.,1.);
    clay=mix(clay,vec3(.235,.181,.135),pebbles);
    clay*=max(.18,.96+1.27*mosaic+.44*(loam.r-.5)-.13*worn-.32*rut+.071*rim-.18*track);
    // The drainage channels wet first. Under boardwalks and the mill roof
    // the soil stays dusty until the rivulets reach them.
    float shade=step(90.,p.y)*step(p.y,180.)*smoothstep(6.2,7.2,abs(p.x)+.38*earth.r);
    shade=max(shade,step(p.y,-178.)*step(-192.,p.y)*(1.-smoothstep(7.,10.,abs(p.x+6.))));
    float rain=wet*(1.-.87*shade);
    float absorption=clamp(rain*(1.+.43*rut+.28*track+.25*(1.-grainMix)),0.,1.);
    float mud=max(bank,absorption);
    float depression=.47*earth.r+.34*banks.r+.19*loam.r-.148*rut-.065*track+.034*rim+.086*pebbles;
    vec3 geomNormal=normalize(cross(dFdx(vP),dFdy(vP)));
    float puddle=smoothstep(depression+.252,depression+.37,.79*rain)*smoothstep(.981,.999,geomNormal.y);
    puddle*=.57+.43*roadMask;
    float cloud=texture2D(grain,p*.0025+clock*.00048).r;
    diffuseColor.rgb=clay*mix(.72,1.09,smoothstep(.19,.72,cloud))*(1.-mud*.46)*(1.-.32*puddle);
    vec3 rainDrop=vec3(0.);
    if(wet>.03 && puddle>.02) rainDrop=ripples(p);
  `).replace("#include <roughnessmap_fragment>",`
    float roughnessFactor=mix(.95-.33*mud,.18,puddle);
  `).replace("#include <normal_fragment_maps>",`
    vec2 relief=(soil.gb-.5)*.5+(grit.gb-.5)*.81+(stones.gb-.5)*gravel*.93+(earth.ba-.5)*.17;
    vec2 grad=vec2(dFdx(d),dFdy(d));
    vec2 du=dFdx(p), dv=dFdy(p);
    float det=du.x*dv.y-dv.x*du.y;
    vec2 rutSlope=vec2(dv.y*grad.x-du.y*grad.y,du.x*grad.y-dv.x*grad.x)*sign(det)/max(.000001,abs(det));
    relief-=rutSlope*sign(d)*rut*(1.-rut)*1.12;
    relief=mix(relief,.04*relief+rainDrop.xy,puddle);
    normal=normalize(normal+mat3(viewMatrix)*vec3(relief.x,0.,relief.y));
  `).replace("#include <lights_fragment_end>",rd).replace("#include <opaque_fragment>",`
    vec3 eye=normalize(cameraPosition-vP);
    vec3 reflected=reflect(-eye,normal*mat3(viewMatrix));
    float sheen=.064+.71*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    vec3 overcast=mix(vec3(.31,.35,.39),vec3(.13,.16,.2),smoothstep(.03,.98,reflected.y));
    float skyline=texture2D(grain,reflected.xz*.33).r;
    float blocked=(1.-smoothstep(.0,.24,reflected.y-.2*skyline));
    // The mill and storefronts cut the skyline reflected in low puddles.
    vec2 wall=p.xy+reflected.xz*4.5/max(.03,reflected.y);
    float timber=yard*smoothstep(8.,9.,abs(wall.x));
    timber=max(timber,mill*(1.-smoothstep(8.,11.,abs(wall.x+6.)))*(1.-smoothstep(-180.,-178.,wall.y)));
    vec3 mirrored=mix(overcast,vec3(.092,.057,.046),timber);
    if(puddle>.006){
      vec2 jitter=vec2(.5,-1.)*(.012*(earth.ba-.5)+.124*rainDrop.xy+.011*relief);
      vec3 damp=planar(vP,jitter,mirrored*(1.-.69*blocked),1.46-.91*puddle+.42*grit.a);
      outgoingLight-=reflectedLight.indirectSpecular*puddle*.95;
      outgoingLight=mix(outgoingLight,damp,clamp(puddle*sheen,.0,.92));
    }
    outgoingLight+=vec3(.112,.122,.147)*rainDrop.z*puddle;
    #include <opaque_fragment>
  `)};const n=[-550,-128,-49,49,128,550],s=[-550,-228,-18,18,210,550],r=[6.5,1.95,.43,1.95,6.5],a=[6,.88,.32,.88,6];for(let o=0;o<5;o++)for(let l=0;l<5;l++){const c=n[o+1]-n[o],f=s[l+1]-s[l],h=Math.ceil(c/r[o]),u=Math.ceil(f/a[l]),d=new Yn(c,f,h,u);d.rotateX(-Math.PI/2),d.translate(n[o]+c/2,0,s[l]+f/2);const g=d.attributes.position,b=new Float32Array(g.count*2);for(let v=0;v<g.count;v++){const _=g.getX(v),x=g.getZ(v);g.setY(v,Ht(_,x)),b[2*v]=y_(14,ii(_,x)),b[2*v+1]=__(x-Ln(_))}d.setAttribute("soil",new At(b,2)),d.computeVertexNormals();const m=d.attributes.normal;for(let v=0;v<g.count;v++){if(v>h&&v<g.count-h-1&&v%(h+1)!==0&&v%(h+1)!==h)continue;const _=g.getX(v),x=g.getZ(v);m.setXYZ(v,Ht(_-.25,x)-Ht(_+.25,x),.5,Ht(_,x-.25)-Ht(_,x+.25))}d.normalizeNormals();const p=new ut(d,t);p.receiveShadow=!0,i.add(p)}}function E_(i,e){const t=new Yn(920,11.3,1380,25);t.rotateX(-Math.PI/2);const n=t.attributes.position,s=[];for(let o=0;o<n.count;o++){const l=n.getX(o),c=n.getZ(o)+Ln(l);n.setZ(o,c),s.push(Ht(l,c))}t.setAttribute("bed",new Je(s,1));const r=new Qt({color:16777215,roughness:.225,metalness:.04});r.onBeforeCompile=o=>{Object.assign(o.uniforms,e),o.vertexShader=`attribute float bed; varying float depth; varying vec3 wp; uniform float clock;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   transformed.y+=.013*sin(position.x*2.2-clock*2.+position.z)*sin(position.z*3.+clock);
   wp=transformed;depth=-bed+transformed.y;`),o.fragmentShader=ad+`varying vec3 wp; varying float depth;
`+o.fragmentShader.replace("#include <color_fragment>",`
    vec2 p=wp.xz;
    vec2 q=vec2(p.x-clock*.38,p.y-.18*sin(p.x*.158));
    // Project a stationary wind ripple over a pair of advected layers.
    vec4 a=texture2D(grain,q*vec2(.124,.172));
    vec4 b=texture2D(grain,p*vec2(.076,.096)-clock*vec2(.019,.004));
    vec4 micro=texture2D(grain,p*vec2(.43,.68)-clock*vec2(.136,.032));
    vec2 smoothWave=.061*vec2(cos(p.x*5.8-clock*4.+a.r*3.),sin(p.y*7.+p.x*1.6-clock*1.5+b.r*4.));
    vec2 slopeWater=(a.ba-.5)*.175+(b.ba-.5)*.133+(micro.ba-.5)*.047+smoothWave*.77;
    vec3 impact=ripples(p);
    slopeWater+=impact.xy;
    vec3 wave=normalize(vec3(slopeWater.x,1.,slopeWater.y));
    vec3 viewRay=normalize(cameraPosition-wp);
    vec3 ref=reflect(-viewRay,wave);
    float fres=.045+.84*pow(1.-clamp(dot(viewRay,wave),0.,1.),4.);
    // Refract a shallow gravel bed, modulating it with moving caustic bands.
    vec2 bedPoint=p-depth*(viewRay.xz*.24+slopeWater*.38);
    vec4 gravel=texture2D(sediment,bedPoint*.115);
    float caustic=pow(max(0.,1.-abs(a.r+b.r-.94)*3.),4.);
    vec3 creekBed=mix(vec3(.093,.059,.034),vec3(.32,.222,.127),gravel.r);
    creekBed*=.64+gravel.a*.6+.43*caustic*(1.-wet);
    vec3 riverCol=mix(creekBed,vec3(.009,.064,.056),smoothstep(-.08,.52,depth)*.99);
    // Pigment coils around small eddies under the bank. Two scales of
    // domain warping keep separate veins of ink visible as they disperse.
    vec2 dye=vec2(p.x-clock*.38,p.y-2.01-.092*p.x)+.164*slopeWater;
    dye+=vec2(.13*(a.r-.5),.36*(b.r-.5));
    float cell=floor(dye.x/2.6);
    float spin=mod(cell,2.)*2.-1.;
    vec2 offset=vec2(mod(dye.x,2.6)-1.3,dye.y-.22*spin);
    offset.y*=1.24+.24*sin(1.16*cell+clock*.67);
    float angle=spin*(2.71+.97*sin(1.89*cell+.44*clock))*exp(-dot(offset,offset)*3.38);
    vec2 eddy=dye+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*offset-offset;
    vec2 curl=vec2(texture2D(grain,eddy*.156).r,texture2D(grain,eddy*.092+.31).r)-.5;
    vec2 swirl=eddy+.57*curl;
    float vein=texture2D(grain,swirl*.28+vec2(.033,.01)*clock).r;
    float width=.18+.295*vein+.14*curl.x;
    float fleck=swirl.y+.12*sin(2.5*swirl.x+vein*2.)+.19*sin(swirl.x*1.3+clock*.23);
    float plume=1.-smoothstep(.067,width,abs(fleck));
    float wisp=1.-smoothstep(.0,.183,abs(fleck+.56+.27*curl.x+.15*vein));
    float threads=1.-smoothstep(.0,.083,abs(fleck-.418-.36*curl.y));
    float pigment=1.-smoothstep(.15,.71,abs(fleck));
    float ink=clamp(plume+.62*wisp+.45*threads+.24*pigment,0.,1.)*smoothstep(-5.1,-2.,p.x)* (1.-smoothstep(3.3,7.3,p.x));
    ink*=smoothstep(-.06,.12,depth)*(.71+.28*smoothstep(.22,.5,vein));
    riverCol=mix(riverCol,mix(vec3(.081,.001,.004),vec3(.36,.007,.005),vein),ink);
    float wash=1.-smoothstep(-.12,.1,depth+.12*(b.r-.5));
    float bubbles=smoothstep(.57,.81,micro.r+.21*b.r+.1*a.g);
    float froth=wash*bubbles+.09*smoothstep(.75,.9,a.r)*bubbles+impact.z*.76;
    diffuseColor.rgb=mix(riverCol,vec3(.53,.49,.375),froth*.7);
   `).replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*wave);").replace("#include <lights_fragment_end>",rd).replace("#include <opaque_fragment>",`
    // Inexpensive environment estimate. Intersect the reflected ray with
    // the trestle's girder and deck planes and break it up in the current.
    float range=(26.58-wp.x)/(abs(ref.x)<.001?.001:ref.x);
    vec2 beam=wp.zy+range*ref.zy;
    float beamU=abs(fract(beam.x/6.25)-.5)*6.25;
    float diagonal=abs(beamU*1.49-(beam.y-3.));
    float girder=1.-smoothstep(.03,.36,min(min(beamU,diagonal),min(abs(beam.y-3.),abs(beam.y-7.64))));
    girder*=step(0.,range)*(1.-smoothstep(23.,26.,abs(beam.x)))*(1.-smoothstep(2.21,2.54,abs(beam.y-5.33)));
    vec2 deck=wp.xz+ref.xz*2.87/max(.002,ref.y);
    float underside=(1.-smoothstep(3.09,4.14,abs(deck.x-30.)))*(1.-smoothstep(23.,25.,abs(deck.y)));
    vec3 reflectedSky=mix(vec3(.82,.56,.325),vec3(.12,.244,.36),smoothstep(.01,.87,ref.y));
    reflectedSky=mix(reflectedSky,vec3(.284,.331,.37),wet);
    float reflectionNoise=texture2D(grain,ref.xz*.49+wp.xz*.009).r;
    float hills=1.-smoothstep(.018,.199,ref.y-.19*reflectionNoise);
    vec3 landscape=mix(reflectedSky,vec3(.081,.085,.054),hills);
    landscape=mix(landscape,vec3(.042,.027,.021),max(girder,underside)*.83);
    vec2 offsetWave=vec2(-.071,.164)*slopeWater;
    vec3 reflected=planar(wp,offsetWave,landscape,.42+min(1.64,length(slopeWater)*6.));
    float glints=pow(max(0.,dot(ref,normalize(vec3(.78,.346,-.49)))),1380.);
    outgoingLight-=reflectedLight.directSpecular*.94+reflectedLight.indirectSpecular*.91;
    outgoingLight=mix(outgoingLight,reflected,fres*(.81+.19*sunlight)*(1.-.81*ink));
    outgoingLight+=vec3(1.,.71,.32)*glints*sunlight*(1.-wet)*3.81;
    #include <opaque_fragment>
   `)};const a=new ut(t,r);a.receiveShadow=!0,i.add(a)}function T_(i){const e=new Qt({color:3151880,roughness:1,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2,depthWrite:!1}),t=[];for(let c=0;c<55;c++){const f=-14-c*.89,h=-1+(f+12)*.39+.18*qs(c*.28)+(c%2===0?.29:-.29),u=new co(.108,.032,5,14,c%4===0?3.5:4.65);u.rotateX(-Math.PI/2),u.rotateY(-.36),u.scale(.84,.48,1.25);const d=u.attributes.position;for(let g=0;g<d.count;g++)d.setY(g,d.getY(g)+Ht(h+d.getX(g),f+d.getZ(g))+.041);u.translate(h,0,f),t.push(u)}i.add(new ut(Nf(t),e));const n=new Qt({color:6901820}),s=new Qt({color:5192233}),r=[];for(let c=0;c<9;c++){const f=-22-c*.75,h=-62-c*2.4,u=Ht(f,h);if(r.push(new qn(.132,1.55,.14).translate(f,u+.64,h)),!!c)for(const d of[.54,1.14]){const g=new N(f,u+d,h),b=new N(f+.75,Ht(f+.75,h+2.4)+d,h+2.4),m=new eh(new Zl(b,b.clone().lerp(g,.5).add(new N(0,-.21,0)),g),8,.015,4);i.add(new ut(m,s))}}const a=new ut(Nf(r),n);a.castShadow=!0,i.add(a);const o=new Yn(.6,1,14,22),l=new ut(o,new Qt({side:kt,color:10363929,roughness:.83}));return l.position.set(-22,Ht(-22,-62)+.75,-62.37),i.add(l),(c,f)=>{e.opacity=1-f;const h=o.attributes.position;for(let u=0;u<h.count;u++)h.setZ(u,qs(h.getX(u)*23+c*2)*.06+(.5-h.getY(u))*(.38+.23*qs(c*3+h.getY(u)*6)));h.needsUpdate=!0,o.computeVertexNormals()}}function A_(i,e){const t={...e,clock:{value:0},wet:{value:0},grain:{value:M_()},sediment:{value:S_()},impacts:{value:[]},lips:{value:new N}};w_(i,t),E_(i,t);const n=T_(i),s=g_(i,t);return(r,a,{muzzle:o,impacts:l})=>{t.clock.value=a.time,t.wet.value=a.wet,t.impacts.value=l;const c=t.lips.value;o&&o.y<.056?c.set(o.x,o.z,1-ht(.003,.056,o.y)):c.z*=Math.exp(-r*4),n(a.time,a.fade),s(a)}}const Ti=new N(.78,.346,-.49).normalize(),od=new N().crossVectors(new N(0,1,0),Ti).normalize(),R_=new N().crossVectors(Ti,od),yr=new N;function C_(i){const n=new Uint16Array(131072),{sin:s,cos:r,exp:a,max:o,pow:l}=Math;for(let u=0;u<128;u++){const d=((u+.5)/128-.5)*Math.PI,g=s(d),b=r(d);for(let m=0;m<256;m++){const p=((m+.5)/256-.5)*Math.PI*2,v=b*r(p),_=b*s(p),x=o(0,v*Ti.x+g*Ti.y+_*Ti.z),S=a(-o(0,g)*5),w=.47*l(x,6)+2.7*l(x,80),T=.083+.04*s(8*p)+.012*s(29*p)+.029*r(22*p),E=.68+.19*r(2*p)+.09*s(17*p);let y=[.22+.78*S+w,.43+.49*S+.71*w,.79+.15*S+.38*w];g<T&&(y=g>-.04?[.048,.054,.051]:[.168*E,.121*E,.078*E]);const M=4*(u*256+m);for(let A=0;A<3;A++)n[M+A]=kh.toHalfFloat(y[A]);n[M+3]=kh.toHalfFloat(1)}}const c=new Pi(n,256,128,mn,$i);c.mapping=Va,c.colorSpace=tn,c.needsUpdate=!0;const f=new ll(i),h=f.fromEquirectangular(c);return f.dispose(),c.dispose(),h}const P_=`
  uniform vec3 weatherClock;
  uniform vec3 solarAxis;
  uniform sampler2D canopy;
`,L_=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
  float prairieShadow(sampler2D depthMap,DirectionalLightShadow light,vec4 coord,float span,bool soft){
    vec2 uv=coord.xy;
    if(any(greaterThan(abs(uv-.5),vec2(.496)))||coord.z>1.)return 1.;
    if(soft){
      float compare=coord.z+light.shadowBias;
      float radius=max(.06,span*1.74/light.shadowMapSize.x);
      vec2 offset=vec2(radius/span,0.);
      float distanceSum=0.;
      float total=0.;
      // The packed sun maps have one level. Avoid implicit derivatives
      // inside branches whose blocker coverage changes across pixels.
      for(int k=0;k<7;k++){
        float gap=(compare-unpackRGBAToDepth(textureLod(depthMap,uv+(k==0?vec2(0.):offset),0.)))*209.5;
        float opaque=smoothstep(.25,.56,gap);
        distanceSum+=opaque*min(18.,gap);
        total+=opaque;
        offset=mat2(.5,.866025,-.866025,.5)*offset;
      }
      float distance=distanceSum/max(1.,total);
      float width=.0104*distance*light.shadowMapSize.x/span;
      if(width>1.3){
        float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 disk=vec2(cos(angle),sin(angle))*min(14.,width)/light.shadowMapSize.x;
        float lightAmount=0.;
        for(int j=0;j<20;j++){
          float r=sqrt((float(j)+.38)/20.);
          // Ignore small depth differences along the receiving plane.
          float z=compare-r*.36*distance*.0104/209.5;
          lightAmount+=step(z,unpackRGBAToDepth(textureLod(depthMap,uv+disk*r,0.)));
          disk=mat2(-.7373689,-.6754903,.6754903,-.7373689)*disk;
        }
        float amount=smoothstep(1.3,2.51,width);
        if(amount>.99)return lightAmount*.05;
        return mix(getShadow(depthMap,light.shadowMapSize,1.,light.shadowBias,1.,coord),lightAmount*.05,amount);
      }
    }
    return getShadow(depthMap,light.shadowMapSize,1.,light.shadowBias,1.,coord);
  }
#endif
`,D_=`
  DirectionalLight directionalLight=directionalLights[0];
  getDirectionalLightInfo(directionalLight,directLight);
  float sunshine=1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
    if(receiveShadow){
      vec3 sc=vDirectionalShadowCoord[0].xyz;
      vec2 edge=abs(sc.xy-.5);
      float fade=smoothstep(.375,.49,max(edge.x,edge.y));
      DirectionalLightShadow nearSun=directionalLightShadows[0];
      DirectionalLightShadow farSun=directionalLightShadows[1];
      bool soften=nearSun.shadowMapSize.x>=2048.&&weatherClock.y<.87;
      if(fade<1.){
        sunshine=prairieShadow(directionalShadowMap[0],nearSun,vDirectionalShadowCoord[0],16.,soften);
      }
      if(fade>0.){
        vec2 wide=abs(vDirectionalShadowCoord[1].xy-.5);
        float visibility=prairieShadow(directionalShadowMap[1],farSun,vDirectionalShadowCoord[1],117.,soften);
        sunshine=mix(sunshine,mix(visibility,1.,smoothstep(.42,.498,max(wide.x,wide.y))),fade);
      }
    }
  #endif
  vec3 prairiePos=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec2 driftUV=(prairiePos.xz-prairiePos.y*solarAxis.xz/solarAxis.y)*.00236;
  driftUV+=vec2(weatherClock.x*.00058,-weatherClock.x*.00023)+vec2(.227,.432);
  float cumulus=texture2D(canopy,driftUV).r;
  float drySun=1.-weatherClock.y;
  float filtered=1.-.58*smoothstep(.34,.96,cumulus);
  sunshine=mix(mix(.61,1.,sunshine),sunshine*filtered,drySun);
  directLight.color*=sunshine;
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  // Paired porch lanterns repeat down both blocks. Select only the nearest
  // shop per fragment, reducing twenty-four lights to two local evaluations.
  vec3 street=vec3(abs(prairiePos.x),prairiePos.y,prairiePos.z);
  if(street.x>3.1&&street.x<10.6&&street.z>100.&&street.z<179.&&street.y<7.2){
    float number=clamp(floor((street.z-99.)/13.24),0.,5.);
    float shop=number<.5?106.:number<1.5?120.:number<2.5?(prairiePos.x<0.?133.3:133.):
      number<3.5?146.:number<4.5?(prairiePos.x<0.?159.431:159.32):172.28;
    float wick=(1.74+4.65*weatherClock.y)*(1.+.043*sin(weatherClock.x*11.+shop)+.019*cos(weatherClock.x*23.+shop));
    if(shop==146.&&prairiePos.x>0.&&weatherClock.z<-.5)wick=0.;
    // The overhang and solid rear wall keep the spill within the porch.
    wick*=(1.-smoothstep(5.,5.68,street.y))*(1.-smoothstep(9.01,9.28,street.x));
    for(int b=0;b<2;b++){
      vec3 offset=vec3(sign(prairiePos.x)*8.559,4.094,shop+(float(b)*2.-1.)*1.143)-prairiePos;
      float d2=dot(offset,offset);
      vec3 towardsLamp=mat3(viewMatrix)*offset*inversesqrt(max(.0001,d2));
      float wrap=max(0.,dot(geometryNormal,towardsLamp)*.86+.14);
      float weight=wick*(1.-smoothstep(4.,25.,d2))/(.32+d2);
      vec3 radiance=vec3(1.,.408,.111)*weight;
      reflectedLight.directDiffuse+=material.diffuseColor*radiance*(wrap*.31831);
      #ifdef STANDARD
        vec3 hLamp=normalize(towardsLamp+geometryViewDir);
        float gloss=1.-material.roughness;
        float highlight=pow(max(0.,dot(hLamp,geometryNormal)),10.+87.*gloss);
        reflectedLight.directSpecular+=material.specularColor*radiance*(highlight*gloss*1.5*wrap);
      #endif
    }
  }
`,Za=et.lights_fragment_begin,rh=Za.indexOf("#if ( NUM_DIR_LIGHTS > 0 )"),cd=Za.indexOf("#if ( NUM_RECT_AREA_LIGHTS > 0 )",rh);if(rh<0||cd<0)throw new Error("Unexpected Three.js light shader layout");const I_=Za.slice(0,rh)+D_+Za.slice(cd),U_=`
  {
  vec3 toEye=normalize(vViewPosition);
  float rangeToEye=length(vViewPosition);
  vec3 rayDirection=-toEye*mat3(viewMatrix);
  float hot=pow(max(0.,dot(rayDirection,solarAxis)),4.);
  float distanceAir=max(0.,rangeToEye-4.);
  float atGround=exp(-max(0.,prairiePos.y-3.)*.051);
  float rainFront=weatherClock.y;
  vec3 dust=mix(vec3(.239,.309,.383),vec3(.822,.506,.231),hot);
  dust=mix(dust,vec3(.268,.352,.414)+.081*hot,rainFront);
  float haze=(.00162+.00198*rainFront+.0009*hot)*(.36+.64*atGround);
  float opacity=1.-exp(-distanceAir*haze*(.44+smoothstep(6.,162.,distanceAir)));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,dust,opacity);
  }
`;function N_(i,e,t){if(!i||!(i.isMeshStandardMaterial||i.isMeshLambertMaterial)||i.userData.prairieSun)return;i.userData.prairieSun=!0;const n=i.onBeforeCompile,s=i.customProgramCacheKey();i.onBeforeCompile=function(r,a){n.call(this,r,a),Object.assign(r.uniforms,{weatherClock:e,solarAxis:{value:Ti},canopy:t}),r.fragmentShader=P_+r.fragmentShader.replace("#include <shadowmap_pars_fragment>",`#include <shadowmap_pars_fragment>
`+L_).replace("#include <lights_fragment_begin>",I_).replace("#include <fog_fragment>","").replace("#include <tonemapping_fragment>",U_+`
#include <tonemapping_fragment>`)},i.customProgramCacheKey=()=>s+" / nested shadows",i.needsUpdate=!0}function Qf(i,e,t,n){const s=new Hu(16769454,0);s.castShadow=!0;const r=e/2,a=s.shadow;Object.assign(a.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:210}),a.camera.updateProjectionMatrix(),a.bias=t,a.normalBias=n,i.add(s,s.target);function o(c,f,h){const u=e/a.mapSize.x;yr.set(c,f,h);for(const d of[od,R_]){const g=yr.dot(d);yr.addScaledVector(d,Math.round(g/u)*u-g)}s.target.position.copy(yr),s.position.copy(yr).addScaledVector(Ti,104)}function l(c){c!==a.mapSize.x&&(a.mapSize.set(c,c),a.map?.dispose(),a.map=null)}return{lamp:s,follow:o,resize:l}}function F_(i,e,t){const n=new tg(13033471,13211760,1.27),s=Qf(i,16,-29e-6,.007),r=Qf(i,117,-14e-5,.036),a=new Ae,o=new Ae,l=new Ae(10532547),c=new Ae(7503495),f=s.lamp,h={value:new N};i.add(n);const u=e.extensions.has("EXT_color_buffer_float");u&&(i.environment=C_(e).texture);function d(m){m.traverse(p=>{p.material&&N_(p.material,h,t)})}function g(m){const p=e.capabilities.maxTextureSize;s.resize(Math.min(p,[1024,1536,2048][m])),r.resize(Math.min(p,[1536,2048,3072][m]))}function b(m,p,v,{wet:_,time:x,ending:S}){h.value.set(x,_,S==="law"?-1:S?1:0),s.follow(m,p+1.29,v),r.follow(m,p+1.29,v),f.color.setHex(S?16772039:16768425).lerp(l,_*.88),f.intensity=4.85-3.81*_,a.setHex(S?14741247:13033727).lerp(l,_*.65),o.setHex(12489846).lerp(c,_*.88),n.color.copy(a),n.groundColor.copy(o),n.intensity=(u?1.05:1.61)+.315*_,i.environmentIntensity=.43+.22*_,i.fog.color.setHex(15190176).lerp(l,_),i.fog.density=.0035+.0026*_,e.toneMappingExposure=1.04+_*.22}return{illuminate:d,update:b,setQuality:g,near:f.shadow,far:r.lamp.shadow,hdr:u}}const ld=Math.PI*2,k_=`
uniform float weather, t, morning;
uniform vec3 sun;
uniform sampler2D transport;
varying vec3 ray;
vec2 polar(vec3 d) {
  return vec2(atan(d.z, d.x)*.15915494+.5, asin(clamp(d.y,.0,1.))*.63661977);
}
void main() {
  vec3 d = normalize(ray);
  float h = max(d.y,.0), alignment = max(dot(d,sun),0.);
  float a = length(d-sun);
  vec3 noon = mix(vec3(1.16,.682,.34),vec3(.83,.816,.68),morning);
  vec3 zenith = mix(vec3(.026,.125,.251),vec3(.048,.17,.33),morning);
  vec3 sky = mix(zenith,noon,exp(-h*9.8)) + vec3(.045,.135,.162)*exp(-h*2.);
  float shaft = .243/(.21+6.*a*a);
  sky += vec3(1.0,.59,.214)*shaft;
  // Low sun with a forward-scattering aureole.
  float disc = 1.-smoothstep(.011,.0135,a);
  sky += vec3(1.,.674,.235)*(.009/(.0015+a*a) + 34.*disc);
  vec2 drift = vec2(.143*sin(t*.012),.071*sin(t*.009)) + cameraPosition.xz*.00029;
  vec2 cloudUV = polar(normalize(d+vec3(drift.x,.0,drift.y)*h));
  cloudUV.x += t*.00029;
  vec2 clouds = textureLod(transport,cloudUV,0.).rg;
  float veil = textureLod(transport,polar(d)+vec2(-t*.00013,0.),.6).b;
  sky += vec3(.41,.365,.29)*veil*(.41+shaft);
  float fog = exp(-h*9.);
  float cloud = smoothstep(.02,.975,clouds.r);
  float direct = min(cloud,clouds.g);
  vec3 shade = mix(vec3(.115,.129,.152),vec3(.41,.322,.275),fog);
  shade += vec3(.12,.075,.048)*alignment;
  vec3 rim = vec3(1.35,.842,.369)*(.81+shaft*1.32);
  sky = mix(sky,shade,cloud*.981) + rim*direct;
  sky += vec3(1.,.737,.411)*(.031/(.012+a*a)+21.*disc)*exp(-cloud*3.2);
  sky += vec3(.70,.438,.172)*max(.0,clouds.r-cloud)*shaft;
  // Rain fronts draw over the clear sky in the same air mass.
  float front = textureLod(transport,polar(d)+vec2(.336-t*.00067,.04),.33).r;
  vec3 overcast = mix(vec3(.108,.134,.183),vec3(.523,.553,.57),exp(-h*3.4));
  overcast += vec3(.149,.172,.199)*(direct-.79*cloud+.63*veil-.73*front+.94*alignment);
  overcast += vec3(.31,.36,.42)*pow(alignment,12.)*(1.-.76*cloud);
  overcast=max(vec3(.054,.073,.094),overcast);
  sky = mix(sky,overcast,smoothstep(-.03,1.,weather + .13*front*(1.-weather)*weather));
  sky = mix(sky,mix(noon,vec3(.502,.541,.57),weather),fog*.72);
  gl_FragColor=vec4(sky,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function O_(i,e){const t=new nn({uniforms:e,side:fn,depthWrite:!1,vertexShader:`
    varying vec3 ray;
    void main() {
      ray = position;
      vec4 projected = projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position = projected.xyww;
    }`,fragmentShader:k_}),n=new ut(new qn(2,2,2),t);n.name="Prairie squall",n.frustumCulled=!1,n.renderOrder=999,i.add(n)}function z_(){const i=en(87109),e=Float32Array.from({length:4096},()=>i()*2-1);function t(h){const u=Math.floor(h),d=h-u;return e[u&4095]+(e[u+1&4095]-e[u&4095])*d*d*(3-2*d)}function n(h,u){let d=0;for(let g=0;g<5;g++){const b=Math.floor(h),m=Math.floor(u),p=h-b,v=u-m,_=b+47*m;d+=((e[_&4095]*(1-p)+e[_+1&4095]*p)*(1-v)+(e[_+47&4095]*(1-p)+e[_+48&4095]*p)*v)*.55**g;const x=h*1.72+u*1.12;u=u*1.72-h*1.12,h=x}return d}const s=[],r=[],a=[];function o(h,u,d){const g=s.length/3;for(let b=0;b<h;b++){const m=b/h,p=(_,x=0)=>t(m*_%_+x)*(1-m)+t(m*_-_+x)*m,v=d(ld*m,p);for(let _=0;_<=u;_++){const[x,S,w,T]=v(_/u,_);if(s.push(x,S,w),a.push(T),_===u)continue;const E=g+b*(u+1)+_,y=g+(b+1)%h*(u+1)+_;r.push(E,E+1,y,y,E+1,y+1)}}}for(let h=0;h<3;h++){const u=[255,473,817][h],d=[350,550,806][h],g=[7,8,5][h];o([950,975,845][h],g,(b,m)=>{const p=Math.cos(b),v=Math.sin(b),_=(Math.abs(p/u)**6+Math.abs(v/d)**6)**(-1/6),x=h*390,S=m(64,x)+.54*m(139,x)+.22*m(330,x),w=m(13,x)+.45*m(28,x)+.31*S,T=[53,88,157][h]*(1+.49*w+.085*m(251,x)+.029*m(512,x)),E=26*m(17,x)+18*S+5*m(236,x),y=Math.max(27,T);return(M,A)=>{const R=_+E*.33+M*(145+h*98),P=n(p*R*.039,v*R*.039),I=-15+(y+15)*M+P*(5+h*2)+4*m(317,x+A);return[R*p,I,R*v,h===0?-.5:h===1?.1:-1]}})}function l(h,u,d,g,b,m){o(d>30?128:57,14,(p,v)=>{const _=Math.cos(p),x=Math.sin(p),S=Math.sign(_)*Math.pow(Math.abs(_),.72),w=Math.sign(x)*Math.pow(Math.abs(x),.72),T=.11*v(9,m)+.103*v(21,m)+.045*v(39,m),E=b+6*v(6,m)+4*v(31,m)+1.2*v(69,m),y=Math.max(0,-v(15,m)-.31);return(M,A)=>{const R=(E+11)*M-11,P=R/b,I=Math.max(0,.67-P),D=(1+I*I*2.4+(1-P)*.19-.43*y+T+.061*t(R*.13+m)+.037*t(R*.49)+.049*v(44,A))*(A===14?.93:1);return[h+d*D*S,R,u+g*D*w,.85+T-.55*y]}})}[[362,-375,71,38,122],[352,-322,26,20,111],[357,-295,11,13,129],[317,-366,16,30,95],[326,-309,23,32,86],[327,-286,9,23,79],[402,-188,17,11,92],[416,-137,45,28,111],[403,-98,34,14,91],[384,-121,26,27,91],[395,-164,17,19,81],[378,-174,9,14,73],[427,85,55,41,102],[427,138,17,20,75],[415,247,28,22,84],[216,481,77,41,105],[156,467,24,25,119],[-119,484,63,48,85],[-308,410,31,22,125],[-399,150,58,32,104],[-389,90,12,16,101],[-390,-201,41,69,79],[-379,-277,11,14,102],[-349,-381,41,15,92],[-164,-479,48,44,96],[-89,-456,15,18,110],[129,-510,51,38,98]].forEach((h,u)=>l(...h,u*117));const f=new ct;return f.setAttribute("position",new Je(s,3)),f.setAttribute("rock",new Je(a,1)),f.setIndex(r),f.computeVertexNormals(),f}function B_(i){return new nn({uniforms:i,side:kt,vertexShader:`
      attribute float rock;
      varying vec3 p, norm;
      varying float cliff;
      void main() {
        p=position;
        norm=normal;
        cliff=rock;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      uniform float weather, t;
      uniform vec3 sun;
      uniform sampler2D transport, rockNoise;
      varying vec3 p, norm;
      varying float cliff;
      void main(){
        vec3 toEye = cameraPosition-p;
        float dist = length(toEye);
        vec3 eye = toEye/dist;
        vec3 N = normalize(norm);
        N *= sign(dot(N,eye));
        vec3 face = normalize(cross(dFdx(p),dFdy(p)));
        vec2 uv = vec2(p.x*.84+p.z*.67,p.y);
        vec3 rough=texture2D(rockNoise,p.xz*.005+p.y*.008).rgb;
        float fissure = texture2D(rockNoise,uv*vec2(.0012,.00027)).g;
        float grain = texture2D(rockNoise,uv*vec2(.0064,.0041)).g;
        N = normalize(mix(N,face,.42)+(rough-.5)*.96);
        float strata = (p.y+p.x*.028+p.z*.019+fissure*.79+grain*.37);
        float bands = .56+.088*sin(strata*1.13)+.046*sin(strata*2.92)
                    +.14*sin(strata*.32)+.14*grain;
        float upward = smoothstep(.34,.9,N.y);
        float terracotta = smoothstep(-.43,.45,cliff);
        vec3 shade = mix(vec3(.037,.044,.061),vec3(.131,.054,.038),terracotta);
        vec3 light = mix(vec3(.177,.145,.087),vec3(.72,.248,.085),terracotta);
        light = mix(light,vec3(.16,.135,.064),upward*.77);
        float exposure = smoothstep(-.15,.9,dot(N,sun))*(1.-weather*.73);
        vec3 stone = mix(shade,light,exposure);
        float rim = .38*pow(1.-abs(dot(N,eye)),3.)*smoothstep(-.22,.2,dot(sun,N));
        stone += vec3(.91,.49,.15)*rim*(1.-weather);
        stone *= (.58+bands*.71+cliff*.14-fissure*.72+.35*grain);
        stone *= smoothstep(.17,.62,fissure)*.32+.68;
        stone *= .61+.52*smoothstep(.24,.75,texture2D(rockNoise,uv*vec2(.00052,.00011)).r);
        float shadow = texture2D(transport,p.xz*.00047+vec2(t*.00072,.52)).r;
        stone *= (1.-shadow*.25);
        float toward = pow(max(dot(-eye,sun),0.),3.);
        vec3 air = mix(vec3(.24,.253,.284),vec3(.748,.48,.284),toward);
        air = mix(air,vec3(.314,.373,.418),weather);
        float scatter = (.00088+.00119*weather+.00013*toward);
        float trans = exp(-max(0.,dist-110.)*scatter);
        trans *= mix(.8,1.,smoothstep(24.,101.,p.y));
        stone = mix(air,stone,trans);
        gl_FragColor = vec4(stone,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}function H_(){const i=en(10543),e=new Uint8Array(256*256*4);for(let n=0;n<e.length;n++)e[n]=i()*255;const t=new Pi(e,256,256,mn);return t.wrapS=t.wrapT=Dn,t.magFilter=Ot,t.minFilter=ln,t.generateMipmaps=!0,t.needsUpdate=!0,t}function V_(i){const e=en(7009),t=Array.from({length:12},()=>[e()*18-9,e()*6-3,e()*21-10,e()*ld]),n=[];t.forEach((o,l)=>{const c=l*12;for(const f of[c,c+6])n.push(f,f+1,f+2,f+1,f+3,f+2,f+2,f+3,f+4,f,f+5,f+1)});const s=new ct,r=new Je(new Float32Array(t.length*12*3),3);r.setUsage(Xa),s.setAttribute("position",r),s.setIndex(n);const a=new ut(s,new Si({color:3614504,side:kt}));return a.frustumCulled=!1,a.name="Reed swallows",i.add(a),(o,l)=>{const c=o*.117-.83,f=Math.cos(c),h=Math.sin(c);if(a.position.set(f*63,21+3*Math.sin(.6*c)-18*l,h*49),a.rotation.y=-c,a.visible=l<.98,!a.visible)return;let u=0;for(const[d,g,b,m]of t){const p=o*21+m,v=Math.max(0,Math.sin(o*1.7+m)),_=.068*Math.sin(p)*v+.057,x=.24*Math.sin(p-1)*v+.022,S=g+Math.cos(c*3+m);for(const w of[-1,1])r.setXYZ(u++,d,S,b+.175),r.setXYZ(u++,d+w*.036,S,b-.069),r.setXYZ(u++,d+w*.19,S+_,b+.135),r.setXYZ(u++,d+w*.21,S+_,b+.018),r.setXYZ(u++,d+w*.448,S+x,b-.107),r.setXYZ(u++,d+w*.061,S-.013,b-.264)}r.needsUpdate=!0}}function G_(i){const e={weather:{value:0},t:{value:0},morning:{value:0},sun:{value:Ti},transport:{value:null},rockNoise:{value:H_()}},t=new Bu().loadAsync("./sky.webp").then(r=>{r.wrapS=r.wrapT=Dn,e.transport.value=r});O_(i,e);const n=new ut(z_(),B_(e));n.name="Twin Buttes",i.add(n);const s=V_(i);return{ready:t,cloud:e.transport,update(r,{time:a,wet:o,ending:l}){e.weather.value=o,e.t.value=a,e.morning.value=l?1:0,s(a,o)}}}const W_=`
varying vec2 frameUV;
void main(){
  frameUV=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`,hd=`
varying vec2 frameUV;
uniform sampler2D zBuffer;
uniform vec2 pixel, clipRange, tanFov;
uniform float rainfall;
uniform vec3 sunlight;
float linearZ(vec2 uv){
  // These single-level targets are sampled in depth-dependent loops.
  float raw=textureLod(zBuffer,uv,0.).r;
  return clipRange.x/(1.-raw*(1.-clipRange.x/clipRange.y));
}
vec3 viewPoint(vec2 uv,float z){
  return vec3((uv*2.-1.)*tanFov,-1.)*z;
}
float interleave(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
`,eu=hd+`
#include <packing>
uniform mat4 sunMatrix;
uniform sampler2D lightDepth;
uniform float eyeHeight;
uniform vec3 vertical;
#ifdef NEAR_BOUNCE
uniform sampler2D beauty;
layout(location=1) out highp vec4 irradiance;
#endif
const mat2 turn=mat2(-.73736888,-.67549029,.67549029,-.73736888);

// View-space obscurance. Select the shorter derivative across a depth edge
// so sky and stone samples don't skew the normal of a nearby rider.
vec3 delta(vec2 uv,vec3 p,vec2 dx){
  vec3 plus=viewPoint(uv+dx,linearZ(uv+dx))-p;
  vec3 minus=p-viewPoint(uv-dx,linearZ(uv-dx));
  return abs(plus.z)<abs(minus.z)?plus:minus;
}
float occlusion(vec2 uv,vec3 p,float seed,out vec3 bounce){
  bounce=vec3(0.);
  if(-p.z>65.)return 0.;
  vec3 n=cross(delta(uv,p,vec2(pixel.x,0.)),delta(uv,p,vec2(0.,pixel.y)));
  n*=inversesqrt(max(1.e-14,dot(n,n)));
  float radius=clamp(.16-p.z*.025,.18,1.22);
  float extent=clamp(.5*radius/(-p.z*tanFov.y*pixel.y),4.,73.);
  float a=seed*6.2831853;
  vec2 dir=vec2(cos(a),sin(a));
  float sum=0.;
  for(int i=0;i<AO_SAMPLES;i++){
    dir=turn*dir;
    float r=(float(i)+.47+.43*seed)/float(AO_SAMPLES);
    vec2 location=uv+floor(dir*(1.3+extent*r*r)+.5)*pixel;
    vec3 diff=viewPoint(location,linearZ(location))-p;
    float dist2=dot(diff,diff);
    float angle=dot(diff,n)*inversesqrt(max(dist2,1.e-9));
    float contact=clamp(1.-dist2/(radius*radius),0.,1.);
    float coverage=max(0.,angle-.075)*contact*contact;
    sum+=coverage;
    #ifdef NEAR_BOUNCE
      // Surfaces obscuring the hemisphere also radiate light back into
      // the receiver. Reject offscreen taps and limit specular outliers.
      float edge=max(abs(location.x-.5),abs(location.y-.5));
      vec3 sampleLight=max(vec3(0.),textureLod(beauty,location,0.).rgb);
      sampleLight/=1.+max(sampleLight.r,max(sampleLight.g,sampleLight.b))*.45;
      bounce+=sampleLight*coverage*(1.-smoothstep(.451,.494,edge));
    #endif
  }
  bounce*=(1.-smoothstep(13.,32.,-p.z))*(2.6/float(AO_SAMPLES));
  return min(.73,sum*2.3/float(AO_SAMPLES))*(1.-smoothstep(36.,65.,-p.z));
}

// Single scattering in the light volume, with the same blocker depth as
// the far sun shadow. Dust hugs the ground and fades above the tree line.
float lightPath(vec3 p,float seed){
  float dist=min(61.,length(p));
  if(dist<1.||rainfall>.998)return 0.;
  vec3 ray=normalize(p);
  vec3 start=sunMatrix[3].xyz;
  vec3 stepRay=mat3(sunMatrix)*ray;
  float intensity=0.;
  float part=dist/float(RAY_SAMPLES);
  float slope=dot(ray,vertical);
  for(int i=0;i<RAY_SAMPLES;i++){
    float t=(float(i)+seed)*part;
    vec3 pLight=start+t*stepRay;
    float shadow=unpackRGBAToDepth(textureLod(lightDepth,pLight.xy,0.));
    float window=1.-smoothstep(.415,.49,max(abs(pLight.x-.5),abs(pLight.y-.5)));
    float mist=exp(-.083*max(0.,eyeHeight+t*slope-2.7));
    intensity+=mix(.61,step(pLight.z-.00018,shadow),window)*mist;
  }
  return intensity*part/61.;
}
void main(){
  // Snap the half-resolution centre to an actual depth sample.
  vec2 uv=(floor(frameUV/pixel)+.5)*pixel;
  float z=linearZ(uv);
  vec3 p=viewPoint(uv,z);
  float seed=interleave(gl_FragCoord.xy);
  vec3 bounce;
  float ao=occlusion(uv,p,seed,bounce);
  gl_FragColor=vec4(ao,lightPath(p,seed),z,1.);
  #ifdef NEAR_BOUNCE
    irradiance=vec4(bounce,1.);
  #endif
}`,X_=`
varying vec2 frameUV;
uniform sampler2D source;
uniform vec2 size;
uniform float prefilter;
vec3 sampleLight(vec2 p){
  vec3 c=clamp(texture2D(source,p).rgb,0.,24.);
  if(prefilter>0.){
    float peak=max(c.r,max(c.g,c.b));
    float shoulder=clamp(peak-.38,0.,.83);
    float gain=max(shoulder*shoulder*.61,peak-.8)/max(.0001,peak);
    c*=gain;
  }
  return c;
}
void main(){
  vec2 d=size;
  vec3 c=sampleLight(frameUV)*.25;
  c+=(sampleLight(frameUV+vec2(d.x,d.y))+sampleLight(frameUV+vec2(-d.x,d.y))+
      sampleLight(frameUV+vec2(d.x,-d.y))+sampleLight(frameUV-d))*.125;
  c+=(sampleLight(frameUV+vec2(d.x*2.,0.))+sampleLight(frameUV-vec2(d.x*2.,0.))+
      sampleLight(frameUV+vec2(0.,d.y*2.))+sampleLight(frameUV-vec2(0.,d.y*2.)))*.0625;
  gl_FragColor=vec4(c,1.);
}`,tu=hd+`
uniform sampler2D beauty,shading,glow1,glow2,glow3,glow4;
#ifdef NEAR_BOUNCE
uniform sampler2D reflected;
#endif
uniform vec2 halfPixel;
uniform float focus,portrait,photo,morning;
const vec3 luma=vec3(.2126,.7152,.0722);
vec2 horizon(vec2 uv,float z,out vec3 bounce){
  bounce=vec3(0.);
  vec2 sum=vec2(0.);
  float mass=.00001;
  vec2 at=uv/halfPixel-.5;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 d=vec2(float(i),float(j));
    vec2 outPixel=floor(at+.5)+d;
    vec3 s=texture2D(shading,(outPixel+.5)*halfPixel).xyz;
    float dz=(s.z-z)/(.037+.027*z);
    vec2 q=outPixel-at;
    float w=1./((1.+dz*dz)*(1.+.66*dot(q,q)));
    sum+=s.xy*w;
    #ifdef NEAR_BOUNCE
      bounce+=texture2D(reflected,(outPixel+.5)*halfPixel).rgb*w;
    #endif
    mass+=w;
  }
  bounce/=mass;
  return sum/mass;
}
vec3 lensBlur(vec2 uv,vec3 c,float z){
  // A narrow circle of confusion on long shots. In a conversation focus
  // is computed from the speaker and the nearby paper stays readable.
  float coc=abs(1.-focus/max(.001,z));
  float radius=min(1.,max(0.,coc-.21)*1.32)*mix(.93,5.4,portrait);
  radius*=clamp(1./(1080.*pixel.y),.65,1.68)*(1.-photo*.85);
  if(radius<.24)return c;
  vec3 total=c;
  float weight=1.;
  vec2 dir=vec2(.825,.565);
  int count=portrait>.29?16:6;
  for(int i=0;i<16;i++){
    if(i>=count)break;
    dir=mat2(-.737369,-.67549,.67549,-.737369)*dir;
    vec2 p=uv+pixel*dir*radius*sqrt((float(i)+.5)/float(count));
    float depth=linearZ(p);
    float w=smoothstep(z*.82,z*.963,depth);
    vec3 col=textureLod(beauty,p,0.).rgb;
    w*=1.+portrait*min(1.,dot(col,luma)*.36);
    total+=col*w;
    weight+=w;
  }
  return total/weight;
}
void main(){
  vec2 uv=frameUV;
  float z=linearZ(uv);
  vec3 p=viewPoint(uv,z);
  vec3 ray=normalize(p);
  vec3 bounce;
  vec2 light=horizon(uv,z,bounce);
  vec3 c=max(vec3(0.),texture2D(beauty,uv).rgb);
  vec3 local=(texture2D(beauty,uv+pixel*vec2(.86,0.)).rgb+
              texture2D(beauty,uv-pixel*vec2(.86,0.)).rgb+
              texture2D(beauty,uv+pixel*vec2(0.,.86)).rgb+
              texture2D(beauty,uv-pixel*vec2(0.,.86)).rgb)*.25;
  vec3 detail=clamp(c-local,-.23*c,.23*c);
  c=lensBlur(uv,c,z)+.32*detail*(1.-smoothstep(5.,15.,z));
  c*=1.-light.r*vec3(.93,.889,.822);
  #ifdef NEAR_BOUNCE
    // The direct pass lacks a separate albedo buffer. A bounded reflectance
    // estimate keeps the bounced light dim on dark leather and black hair.
    vec3 tint=sqrt(max(vec3(.001),c));
    vec3 reflectedLight=bounce*(.024+.49*tint/(tint+.42));
    c+=min(reflectedLight,.39*c+.003);
  #endif
  float direct=max(0.,dot(ray,sunlight));
  float scatter=.007+.036*pow(direct,3.)+.21*pow(direct,16.);
  vec3 dust=mix(vec3(1.,.59,.275),vec3(1.,.85,.56),morning);
  c+=dust*light.g*scatter*(1.-rainfall);
  vec3 diffusion=texture2D(glow1,uv).rgb*.38+texture2D(glow2,uv).rgb*.27+
                 texture2D(glow3,uv).rgb*.23+texture2D(glow4,uv).rgb*.23;
  c+=diffusion*vec3(.23,.197,.161);
  // The shoulder is controlled by ACES; preserve colour in dark shadows.
  float Y=dot(c,luma);
  float softness=1.-smoothstep(.00,.215,Y);
  vec3 balance=mix(vec3(1.029,1.001,.974),vec3(.947,1.,1.055),rainfall);
  c*=balance*mix(vec3(1.),vec3(.936,1.018,1.066),softness);
  c=mix(vec3(Y),c,.93-.09*rainfall);
  vec2 off=uv-.5;
  c*=1.025-.27*dot(off,off);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  // Soft print toe prevents blue shadow detail from clipping to zero.
  gl_FragColor.rgb+=vec3(.0031,.0043,.0054)*(1.-smoothstep(.00,.14,Y));
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(interleave(gl_FragCoord.xy)-.5)*.004;
}`;function Ra(i,e=!1,t=!1,n=1){const s=t?Yt:Ot,r=new Ri(1,1,{count:n,minFilter:s,magFilter:s,type:$i,depthBuffer:e,stencilBuffer:!1,generateMipmaps:!1});return e&&(r.depthTexture=new Yl(1,1,Ki),r.depthTexture.minFilter=r.depthTexture.magFilter=Yt),r.divisor=i,r}function j_(i,e,t){const n=Ra(1,!0),s=Ra(3,!1,!0),r=Ra(2,!1,!0,2);let a=r;const o=[2,4,8,16,32].map(T=>Ra(T)),l=new ct;l.setAttribute("position",new Je([-1,-1,0,3,-1,0,-1,3,0],3));const c={beauty:{value:n.texture},zBuffer:{value:n.depthTexture},shading:{value:a.texture},reflected:{value:r.textures[1]},lightDepth:{value:null},sunMatrix:{value:new Ge},clipRange:{value:new Te(e.near,e.far)},pixel:{value:new Te},halfPixel:{value:new Te},tanFov:{value:new Te},sunlight:{value:new N},rainfall:{value:0},focus:{value:4.5},portrait:{value:0},photo:{value:0},morning:{value:0},eyeHeight:{value:0},vertical:{value:new N}};for(let T=1;T<5;T++)c["glow"+T]={value:o[T].texture};const f=(T,E,y={})=>new nn({vertexShader:W_,fragmentShader:T,depthWrite:!1,depthTest:!1,uniforms:E,defines:y}),h=[null,f(eu,c,{AO_SAMPLES:9,RAY_SAMPLES:9}),f(eu,c,{AO_SAMPLES:16,RAY_SAMPLES:18,NEAR_BOUNCE:1})],u=[null,f(tu,c),f(tu,c,{NEAR_BOUNCE:1})],d=o.map((T,E)=>{const y=E?o[E-1]:n;return f(X_,{source:{value:y.texture},size:{value:new Te},prefilter:{value:E?0:1}})}),g=new ut(l,u[1]),b=new fo(-1,1,1,-1,0,1);g.frustumCulled=!1;const m=new Te;let p=0;const v={draws:0,triangles:0,pipeline:""};function _(T){p=t.hdr?T:0,t.setQuality(p),i.getDrawingBufferSize(m);const y=Math.min(p===2?4:2,i.capabilities.maxSamples);n.samples!==y&&(n.dispose(),n.samples=y);const M=p===2?r:s;a!==M&&(a.dispose(),a=M),c.shading.value=a.texture;for(const A of[n,a,...o])A.setSize(Math.ceil(m.x/A.divisor),Math.ceil(m.y/A.divisor)),p||A.dispose();c.pixel.value.set(1/n.width,1/n.height),c.halfPixel.value.set(1/a.width,1/a.height),d.forEach((A,R)=>{const P=R?o[R-1]:n;A.uniforms.size.value.set(1.18/P.width,1.18/P.height)}),v.pipeline=p?"HDR16F / "+y+"x MSAA / AO "+h[p].defines.AO_SAMPLES+" / shafts "+h[p].defines.RAY_SAMPLES+(p===2?" / screen bounce":"")+" / ACES":"Direct / ACES",v.shadows=[t.near.mapSize.x,t.far.mapSize.x],v.size=m.toArray()}function x(T,E){g.material=T,i.setRenderTarget(E),i.render(g,b)}function S(T,E,y,M,A){if(i.setRenderTarget(p?n:null),i.render(T,e),v.draws=i.info.render.calls,v.triangles=i.info.render.triangles,!!p){c.tanFov.value.set(1/e.projectionMatrix.elements[0],1/e.projectionMatrix.elements[5]),c.sunlight.value.copy(Ti).transformDirection(e.matrixWorldInverse),c.sunMatrix.value.multiplyMatrices(t.far.matrix,e.matrixWorld),c.vertical.value.set(0,1,0).transformDirection(e.matrixWorldInverse),c.lightDepth.value=t.far.map.texture,c.eyeHeight.value=e.position.y,c.rainfall.value=E.wet,c.morning.value=+!!E.ending,c.focus.value=y,c.portrait.value=M,c.photo.value=+!!A,x(h[p],a);for(let R=0;R<o.length;R++)x(d[R],o[R]);x(u[p],null)}}function w(T){i.setRenderTarget(p?n:null);try{i.compile(T,e)}finally{i.setRenderTarget(null)}}return{render:S,resize:_,prepare:w,stats:v}}function q_(i){const t=new Uint8Array(262144),n=Float32Array.from({length:256*256},i),s=(a,o,l)=>{const c=Math.floor(a),f=Math.floor(o),h=l-1,u=a-c,d=o-f,g=(b,m)=>n[(b&h)+(m&h)*256];return(1-d)*((1-u)*g(c,f)+u*g(c+1,f))+d*((1-u)*g(c,f+1)+u*g(c+1,f+1))};for(let a=0;a<256;a++)for(let o=0;o<256;o++){const l=4*(o+a*256),c=s(o/32,a/32,8),f=s(o/8,a/8,32),h=Math.cos(a*Math.PI/8+c*5+f*1.8);t.set([255*c,255*f,255*i(),127+126*h],l)}const r=new Pi(t,256,256);return r.wrapS=r.wrapT=Dn,r.generateMipmaps=!0,r.minFilter=ln,r.magFilter=Ot,r.needsUpdate=!0,r}function Y_(i,e){const t=new Qt({vertexColors:!0});return t.customProgramCacheKey=()=>"bank stone",t.onBeforeCompile=n=>{n.uniforms.sandGrain={value:i},n.uniforms.outdoors=e,n.vertexShader=`varying vec3 strata,stoneAxis;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      strata=position;
      stoneAxis=normal;
    `),n.fragmentShader=`
      varying vec3 strata,stoneAxis;
      uniform sampler2D sandGrain;
      uniform vec4 outdoors;
      vec4 mineral(vec3 p,vec3 w){
        return texture2D(sandGrain,p.zy)*w.x+texture2D(sandGrain,p.xz)*w.y+texture2D(sandGrain,p.xy)*w.z;
      }
    `+n.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 axis=normalize(stoneAxis);
      vec3 w=axis*axis;
      w=w*w/max(.001,dot(w,w));
      vec3 p=strata;
      p.y+=.16*p.x+.11*p.z;
      vec4 broad=mineral(p*.51,w);
      vec4 grains=mineral(p*1.39+.031*broad.r,w);
      vec4 dust=mineral(4.2*p,w);
      float layers=.33*(broad.a-.5)+.12*(grains.a-.5);
      float fissure=1.-smoothstep(.016,.081,abs(broad.r-.52+.22*(grains.g-.5)));
      float mica=smoothstep(.78,.93,dust.b);
      float erosion=.42*broad.r+.24*grains.r+.16*grains.g+.18*dust.g;
      float wetRock=max(outdoors.y*(.91-.21*erosion),1.-smoothstep(.018,.28,strata.y+.067*(grains.r-.5)));
      float patina=smoothstep(.51,.85,broad.g+.19*(grains.r-.48))*smoothstep(.12,.85,axis.y);
      vec3 face=mix(diffuseColor.rgb,vec3(.14,.123,.067),patina*.53);
      diffuseColor.rgb=face*max(.13,.17+1.27*erosion+layers-.36*fissure+.24*(dust.b-.5)+.22*mica);
      diffuseColor.rgb*=1.-.45*wetRock;
      float micro=.0064*(erosion+layers-.42*fissure)+.00063*(grains.b-.5)+.0004*dust.b;
    `).replace("#include <roughnessmap_fragment>",`
      float roughnessFactor=clamp(.86-.47*wetRock+.26*(grains.r-.41)-.19*mica,.235,.97);
    `).replace("#include <normal_fragment_maps>",`
      vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
      vec3 plane=normalize(cross(dpdx,dpdy));
      normal=normalize(mix(normal,plane,.28+.22*grains.r));
      vec3 a=cross(dpdy,normal),b=cross(normal,dpdx);
      float det=dot(dpdx,a);
      vec3 slope=(a*dFdx(micro)+b*dFdy(micro))*sign(det)/max(.00000001,abs(det));
      normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)*2.2));
    `)},t}function K_(i){const e=document.createElement("canvas");e.width=e.height=256;const t=e.getContext("2d");t.lineCap="round";const n=(r,a,o,l,c)=>{const f=r+Math.sin(o)*l,h=a-Math.cos(o)*l;if(t.strokeStyle=c>2?"#61513a":"#887450",t.lineWidth=1.2+c*1.2,t.beginPath(),t.moveTo(r,a),t.lineTo(f,h),t.stroke(),c){n(f,h,o*.74+i()*.45-.225,l*.74,c-1);for(const u of[-1,1]){const d=.45+i()*.45;n(r+(f-r)*d,a+(h-a)*d,o*.7+u*(.42+i()*.5),l*.73,c-1)}}if(c<2){const u=["#718065","#919770","#9ba986","#b6bb94","#c4c69c","#d2c187"];for(let d=0;d<13;d++){const g=o+i()*2.4-1.2,b=i()*12;t.fillStyle=u[Math.min(5,Math.max(0,Math.floor(i()*4+2-h/58)))],t.beginPath(),t.ellipse(f+Math.sin(g)*b,h-Math.cos(g)*b,1.3+i()*1.7,4+i()*6,g,0,2*Math.PI),t.fill()}}};n(128,258,0,74,4);const s=new Ji(e);return s.colorSpace=Ct,s.anisotropy=2,s}function nu(){const i=[],e=[],t=[],n=[];return{point(s,r,a,o,l,c,f){return e.push(o.r*l,o.g*l,o.b*l),t.push(c,f),i.push(s,r,a),i.length/3-1},tri(s,r,a){n.push(s,r,a)},build(s,r,a){const o=new ct;o.setAttribute("position",new Je(i,3)),o.setAttribute("color",new Je(e,3)),o.setAttribute("uv",new Je(t,2)),o.setIndex(n),o.computeVertexNormals();const l=new ut(o,a);l.name=r,l.receiveShadow=!0,l.castShadow=!!a.isMeshStandardMaterial,s.add(l)}}}function $_(i,e){const t=en(176378004),n=en(39065),s=Math.PI*2,r=nu(),a=nu(),o=[10062197,8745828,11505774,7759192,9995897,11903366],l=[6379344,7563871,6446681,5854028,9075823],c=g=>g[Math.floor(t()*g.length)],f=86e3;let h=0;function u(g,b,m,p,v=!1){if(h>f||!v&&ds(g,b))return;const _=Ht(g,b)-.25*m,x=m>.42?8:m>.14?5:4,S=new Ae(c(p?l:o)),w=(.42+t()*.68)*m,T=(.46+t()*.51)*m,E=t()*.41-.2,y=t()*s,M=Math.cos(y),A=Math.sin(y),R=[],P=[],I=[],F=(O,k,$,K)=>r.point(g+O*M-$*A,_+k+E*O,b+O*A+$*M,S,K,O*.6+$*.12,k*.6+$*.29),D=F(.12*m,w,0,1.03);for(let O=0;O<x;O++){const k=(O+t()*.33)*s/x,$=.77+t()*.38,K=Math.cos(k)*$*m,J=Math.sin(k)*$*T,fe=m>.4?Math.min(-m*.2,Ht(g+K*M-J*A,b+K*A+J*M)-_-E*K-.1):-m*.2;if(R.push(F(K,fe,J,.27+t()*.15)),x>4){const ae=1+.17*(n()-.5);I.push(F(K*ae,w*(.31+n()*.18),J*ae,.475+.29*n()));const se=p?.74:1;P.push(F(K*(.51+t()*.43)*se,w*(.59+t()*.4),J*(.54+t()*.33)*se,.7+t()*.31))}}for(let O=0;O<x;O++){const k=(O+1)%x;x>4?(r.tri(R[O],I[O],R[k]),r.tri(R[k],I[O],I[k]),r.tri(I[O],P[O],I[k]),r.tri(I[k],P[O],P[k]),r.tri(P[O],D,P[k]),h+=5):(r.tri(R[O],D,R[k]),h++)}}function d(g,b,m){if(h>f||ds(g,b)||ii(g,b)<3.4||Math.abs(b-Ln(g))<6.1)return;const p=Ht(g,b)-m*.09,v=new Ae().setRGB(.68+t()*.38,.71+t()*.32,.62+t()*.29);for(let _=0;_<10;_++){const x=_*2.4+t()*.28,S=Math.cos(x),w=Math.sin(x),T=(.28+t()*.21)*m,E=(.72+t()*.44-_*.032)*m,y=m*(.06+.086*_),M=a.point(g-T*w,p,b+T*S,v,.26,0,0);a.point(g+T*w,p,b-T*S,v,.34,1,0),a.point(g+T*w+S*y,p+E,b-T*S+w*y,v,1,1,1),a.point(g-T*w+S*y,p+E,b+T*S+w*y,v,.91,0,1),a.tri(M,M+1,M+2),a.tri(M,M+2,M+3),h+=2}}for(let g=0;g<58;g++){const b=(g%2?-1:1)*(132+t()*41),m=t()*472-248;for(let p=0;p<6;p++)u(b+t()*9-4,m+t()*10,1+t()*4,!1)}for(let g=0;g<210;g++){const b=t()*260-130,m=t()*418-222;if(!(ds(b,m)||ii(b,m)<4)){for(let p=0;p<4;p++)d(b+t()*6,m+t()*6,.33+t()*.62);for(let p=0;p<3;p++)u(b+t()*2,m+t()*2,.06+t()*.42,!1)}}for(let g=0;g<223;g++){const b=t()*252-126,m=g%2?1:-1,p=3.45+t()*2.2;for(let v=0;v<12;v++){const _=b+t()*2.3,x=Ln(_)+m*(p+t()*1.16-.55);ii(_,x)>3.1&&u(_,x,v===0?.15+t()*.52:.043+.19*t()**3,p<5)}}for(let g=0;g<4200&&h<f;g++){const b=t()*160-80,m=t()*390-205;if(ds(b,m))continue;const p=ii(b,m);if(!(p<1.45||p>4.3))for(let v=0;v<9;v++)u(b+t()*1.08,m+t()*1.08,.024+t()**2*.087,!1)}for(const[g,b,m]of[[-9,197,9],[6,209,8],[12,193,7],[-39,-184,10],[-50,-195,9],[19,-182,6]])for(let p=0;p<m;p++){const v=g+(t()-.5)*13,_=b+(t()-.5)*10;u(v,_,.61+t()*1.83,!1);for(let x=0;x<5;x++)d(v+t()*4-2,_+t()*3,.26+t()*.94)}for(let g=0;g<84;g++){const b=g%3===0,m=b?-10+t()*3:(g%2?1:-1)*(4.2+t()*2),p=b?-178+t()*14:98+t()*79;for(let v=0;v<7;v++)u(m+t()*.55,p+t()*1.15,.027+t()**2*.1,b,!0)}r.build(i,"Scree and gravel",Y_(q_(t),e)),a.build(i,"Silver sage",new lo({vertexColors:!0,map:K_(t),side:kt,alphaTest:.37,alphaToCoverage:!0}))}const Sn=Math.PI*2;function rr(i){let e=i|0;return()=>((e=Math.imul(e,1664525)+1013904223|0)>>>0)/4294967296}const hn=(i,e,t)=>new N(i,e,t),_i=(i,e,t)=>hn(Math.cos(i)*t,e,Math.sin(i)*t);function J_(){const i=document.createElement("canvas");i.width=2048,i.height=1024;const e=i.getContext("2d"),t=rr(84620);function n(a,o,l,c,f,h){e.strokeStyle=h,e.lineWidth=f,e.beginPath(),e.moveTo(a,o),e.lineTo(l,c),e.stroke()}function s(a,o,l,c,f,h){const u=f/(Math.hypot(l,c)||1);e.fillStyle=h,e.beginPath(),e.moveTo(a,o),e.quadraticCurveTo(a+l*.4-c*u,o+c*.4+l*u,a+l,o+c),e.quadraticCurveTo(a+l*.4+c*u,o+c*.4-l*u,a,o),e.fill()}for(let a=0;a<8;a++){if(e.save(),e.translate(a%4*512,Math.floor(a/4)*512),e.beginPath(),e.rect(5,5,502,502),e.clip(),a===0||a===1){const o=a?["#47552c","#728338","#91993d","#a7ac55","#b5bd64","#d2ca73"]:["#435331","#657337","#8a903b","#a4a549","#c2b756","#e0cf72"];if(a)for(let l=0;l<22;l++){let c=256,f=509;const h=(l-10.5)*19.4+(t()-.5)*27,u=(242+t()*216)*(1-.21*Math.abs(h)/230),d=6+18*t(),g=Sn*t(),b=Math.floor(t()*3);for(let m=1;m<=26;m++){const p=m/26,v=256+h*(1-(1-p)**4)+d*Math.sin(p*5+g)*p,_=509-p*u;n(c,f,v,_,2.2-p*1.56,"#626437");for(const x of[-1,1]){const S=11+t()*19;s(v,_,x*(4+t()*17),-S,2.2+t()*3.7,o[b+Math.floor(t()*4)])}c=v,f=_}}else{let l=function(c,f,h,u,d){const g=d/4,b=Math.min(484,Math.max(92,c+u*Math.sin(h))),m=Math.max(29,f-u*Math.cos(h));if(n(c,f,b,m,.6+5*g*g,d>2?"#50422a":"#656137"),d)for(let p=-1;p<=1;p++)l(b,m,.68*h+p*(.53+.59*t()),u*(.56+t()*.27),d-1);else{const p=Math.floor(t()*3);for(let v=0;v<23;v++){const _=t()*Sn,x=28*Math.sqrt(t()),S=b+Math.sin(_)*x,w=m+Math.cos(_)*x,T=8+t()*10,E=T*Math.sin(_),y=T*Math.cos(_);if(S>481||S<94||w<24||w>488)continue;const M=o[p+Math.floor(t()*4)];s(S,w,E,y,T*(.47+.35*t()),M),v<6&&n(S,w,S+.81*E,w+.81*y,.8,"#d2c985")}}};l(278,505,.015,125,4),l(282,450,-1.08,117,3),l(282,448,1.04,123,3)}}else if(a===2||a===3){let l=function(c,f,h,u,d,g){n(c,f,h,u,g,"#403b2f");for(let b=0;b<d;b++){const m=b/d,p=b%2*2-1,v=c+(h-c)*m,_=f+(u-f)*m,x=(.32+t()*.63)*(1-m*.76),S=v+p*x*(u-f)*.36+(h-c)*.2,w=_-p*x*(h-c)*.36+(u-f)*.16-8;n(v,_,S,w,g*.6,"#3e482f");for(let T=0;T<23;T++){const E=t(),y=Sn*t(),M=6+t()*(a===2?38:11);s(v+(S-v)*E,_+(w-_)*E,M*Math.sin(y),M*Math.cos(y)-7,a===2?11:5,o[Math.min(5,Math.floor(4*t()+2*E))])}}};const o=["#23362c","#2e4031","#3d4f38","#526244","#627146","#858355"];if(a===2)l(255,510,255,58,82,9);else for(let c=0;c<2;c++){e.save(),e.translate(c*256,0),e.scale(.5,1);const f=c?26:41,h=c?433:347,u=c?39:30,d=(c?-1:1)*13;for(let b=0;b<18;b++){const m=505-(505-f)*b/18;n(255+d*b/18,m,255+d*(b+1)/18,m-(505-f)/18-1,4+19*(1-b/18),"#433b32")}const g=rr(59241+c);for(let b=0;b<63;b++){const m=(b+.5*g())/63,p=255+d*m,v=h-(h-f-10)*m,_=(.38+.61*g())*(18+88*Math.pow(1-m,.69));for(let x=0;x<11;x++){const S=x%2?1:-1,w=_*(.26+.78*g()),T=(g()-.51)*27;s(p-S*6,v+g()*7,S*w,T-7+c*w*.21,8+7*g(),o[Math.floor(g()*4)])}}for(let b=0;b<u;b++){const m=(b+t()*.5)/u,p=1-b%2*2,v=(c?206:221)*Math.pow(1-m,c?.77:.51),_=h-(h-f-8)*m,x=v*(.46+.48*t()),S=255+d*m,w=_+(c?31:-17)*(1-m)-t()*13;n(S,_,S+p*x,w,5-3*m,"#4a4031");for(let T=0;T<7;T++){const E=.23+T*.121,y=S+p*x*E,M=_+(w-_)*E,A=6+(11+22*t())*(1-m);n(y,M,y+p*A,M-A*.45,2,"#384625");for(let R=0;R<34;R++){const P=t()*Sn,I=(.55+t()*.52)*A,F=I*Math.sin(P),D=.52*I*Math.cos(P),O=Math.min(5,Math.floor(t()*3+1.36*E+1.44*m)),k=y+F+p*A*.67,$=M+D-A*.32;k<15||k>495||$<17||s(k,$,p*(6+10*t()),-3-t()*12,5+4*t(),o[O])}}}n(255+d,f+35,255+d,f-7,4,"#455239"),e.restore()}}else{const o=a===5,l=a===6,c=o?["#71732d","#919041","#adb25b","#c0af56"]:a===7?["#b59550","#ceb06e","#f3da9e","#c1a65a"]:["#94813a","#b19b46","#dcbb6d","#cbaa53"];for(let f=0;f<156;f++){const h=134+t()*244,u=(h-256)*.79+(t()-.5)*74,d=(.28+t()*.72)*(1-Math.abs(h-256)/265)*(l?254:430),g=h+u,b=512-d,m=e.createLinearGradient(0,510,0,b);m.addColorStop(0,o?"#473f25":"#705831"),m.addColorStop(1,c[Math.floor(t()*4)]),e.fillStyle=m,e.beginPath(),e.moveTo(h,512),e.quadraticCurveTo(h,b+25,g,b),e.quadraticCurveTo(h+(o?8:4.5),b+44,h+(o?8:4),512),e.fill()}for(let f=0;f<(o?5:l?21:a===4?11:17);f++){const h=128+t()*256,u=(h-256)*.46+(t()-.5)*52,d=82+t()*155+.56*Math.abs(h-256),g=h+u,b=c[Math.floor(t()*4)];if(n(h,508,g,d,2.18,l?"#7a8348":b),l)for(let m=0;m<4;m++){const p=g+t()*31-15,v=d+t()*18-12;n(g,d+9,p,v,1.7,"#7c8941");for(let _=0;_<6;_++){const x=Sn*_/6+.4*m;s(p,v,Math.cos(x)*8,Math.sin(x)*7,4,f%4?"#fff2cd":"#ffc249")}e.fillStyle="#c69035",e.beginPath(),e.arc(p,v,3.6,0,Sn),e.fill()}else if(o)n(g,d,g+u*.12,d-54,12,"#72502b");else{const m=u*.13+t()*22-11,p=37+t()*27,v=a===4?"#af9659":"#d3b570";n(g,d,g+m,d-p,1.83,v);for(let _=0;_<12;_++){const x=_/12,S=g+m*x,w=d-p*x,T=(1-_%2*2)*(6-3.7*x)+m*.17;s(S,w,T,-10,2.9,_%3===1?b:v),n(S+T,w-8,S+T*2.4,w-20-t()*12,.97,v)}}}}e.restore()}e.clearRect(0,0,57,512),e.fillStyle="#d8cbbf",e.fillRect(0,0,42,512);for(let a=0;a<320;a++){const o=t()*42,l=t()*520;n(o,l,o+t()*4-2,l+t()*60,.5+t()*.9,t()<.45?"#f3e8d7":"#948370")}const r=new Ji(i);return r.colorSpace=Ct,r.anisotropy=4,r}class ah{pos=[];normal=[];uv=[];colors=[];index=[];flex=[];point(e,t,n,s,r,a){this.pos.push(...e),this.normal.push(...t),this.colors.push(...n),this.uv.push(s,r),this.flex.push(a)}limb(e,t,n,s,r,a=4){const o=t.clone().sub(e).normalize(),l=Math.abs(o.y)>.85?hn(1,0,0):hn(0,1,0),c=o.clone().cross(l).normalize(),f=o.clone().cross(c).normalize(),h=this.pos.length/3;for(let u=0;u<a;u++){let d=Sn*u/a,g=c.clone().multiplyScalar(Math.cos(d)).addScaledVector(f,Math.sin(d));const b=new Ae("#766451").multiplyScalar(.6+r()*.81);this.point(e.clone().addScaledVector(g,n),g,b,u%2?.016:.002,.99,0),this.point(t.clone().addScaledVector(g,s),g,b,u%2?.016:.002,.51,0);const m=h+2*u,p=h+2*((u+1)%a);this.index.push(m,p,p+1,m,p+1,m+1)}}card(e,t,n,s,r,a,o,l){const c=this.pos.length/3,f=_i(s,0,r*.5);for(let h of[0,1])for(let u of[-1,1]){const d=(h?n:t).clone().addScaledVector(f,u*(e>=4&&!h?.71:1)),g=o.clone().multiplyScalar(h?1:e>=4?.34:.57),b=e===0?.565+.424*u:e===3?3.25+.237*u:e%4+.5+.489*u;this.point(d,a,g,b/4,1-(Math.floor(e/4)+.99-h*.98)/2,h*l)}this.index.push(c,c+1,c+2,c+2,c+1,c+3)}bough(e,t,n,s,r,a,o,l){const c=e===1,f=c?3:2,h=_i(s-1.57,0,1);for(let u=0;u<=f;u++){const d=u/f,g=4*d*(1-d),b=_i(s+d*l,.05*l*d,r*(.39+.119*g+.04*d)),m=t.clone().lerp(n,d).addScaledVector(h,g*(c?.455:.165));m.y+=g*(c?.047:.24);const p=this.pos.length/3;for(const v of[-1,1]){const _=m.clone().addScaledVector(b,v),x=a.clone().addScaledVector(b,v*.435);x.y+=c?.07-.63*d:.46-.57*d;const S=o.clone().multiplyScalar(.41+.5*d+.107*g+.062*v*l),w=c?1.5+.484*v:.565+.424*v;this.point(_,x.normalize(),S,w/4,.505+.49*d,(c?.27:.167)*d*d)}u&&this.index.push(p-2,p-1,p,p,p-1,p+1)}}geometry(){const e=new ct;for(let[t,n,s]of[["position",this.pos,3],["normal",this.normal,3],["color",this.colors,3],["uv",this.uv,2],["flex",this.flex,1]])e.setAttribute(t,new Je(n,s));return e.setIndex(this.index),e}}function Z_(i){const e=rr(65934+i*395),t=new ah,n=i===1,s=i===2,r=s?15:n?7:10,a=n?13231297:i===3?16760949:16774858;let o=hn(0,-.45,0);for(let l=0;l<6;l++){const c=l*Sn/6;t.limb(hn(0,.51,0),_i(c,-.18,.75+e()*.4),.21,.06,e)}for(let l=0;l<10;l++){const c=l/10,f=o.clone().add(hn((e()-.5)*(s?.08:.34),r*.1,(e()-.5)*(s?.08:.34)));if(t.limb(o,f,.32*(1-c)+.02,.32*(.9-c)+.023,e,9),l>=(n?2:3))for(let h=0;h<(s?4:3);h++){const u=l*2.4+h*Sn/(s?4:3)+e()*.54,d=o.clone().lerp(f,e()),g=(s?3.7*(1-c)+.22:(n?4.1:3.7)*Math.sqrt(1-c)+.32)*(.63+e()*.57),b=d.clone().add(_i(u,s?.25-e()*.82:.3+e()*1.27,g)),m=d.clone().lerp(b,.52).add(hn(.28*e(),(n?.53:-.29)*e(),-.19*e()));t.limb(d,m,s?.069:.137,s?.048:.081,e),t.limb(m,b,s?.05:.087,.018,e);for(let p=-1;p<=1;p++){const v=p===0?b:m,_=u+p*(.48+.65*e()),x=v.clone().add(_i(_,s?.14+e()*.51:.44+e()*1.13,.46+e()*(s?.46:1.02)));t.limb(v,x,.041,.01,e,3);const S=new Ae(a).multiplyScalar((.53+c*.55)*(.6+e()*.63)),w=_i(_,.86,.47);for(let T=0;T<2;T++){const E=n&&T===1?x:v,y=x.clone().add(_i(_+(T-.5)*1.3,n&&T===1?-1.36-e()*2.3:s?.26+e()*.55:.67+e()*1.78,s?.63:1.13));if(s)t.card(2,E,y,_+1.34+T*.6,1.76,w,S,.13);else{const M=n&&T===1;if(t.bough(M?1:0,E,y,_+1.22+T*.63,(M?1.63:2.25)+e()*.93,w,S,e()*.94-.47),M){const A=y.clone().lerp(E,.07+e()*.27).add(_i(_+.86,0,.81));t.bough(1,E,A,_+.48,1.33+e()*.61,w,S,e()*.82-.41)}}}}}o=f}return t.geometry()}function Q_(){const i=new ah;for(let e of[0,Math.PI/2])i.card(3,hn(0,-1.16,0),hn(0,16,0),e,9,hn(0,1,0),new Ae(16117724),.1);return i.geometry()}function fd(i,e,t){const n=new lo({map:i,color:16777215,alphaTest:t?.285:.32,alphaToCoverage:!0,vertexColors:!0,side:kt});return n.shadowSide=kt,n.customProgramCacheKey=()=>t?"mc:meadow":"mc:trees",n.onBeforeCompile=s=>{s.uniforms.flora=e,s.vertexShader=`uniform vec4 flora; attribute float flex; varying float sunlightThrough;
`+s.vertexShader,t?s.vertexShader=`attribute float species;
`+s.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
vMapUv.x+=species*.25;`):s.vertexShader=s.vertexShader.replace("#include <uv_vertex>",`
      #include <uv_vertex>
      if (uv.x>.75 && uv.y>.5 && instanceMatrix[0].x<0.) vMapUv.x+=.125;
    `),s.vertexShader=s.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec2 origin=instanceMatrix[3].xz;
      vec2 offset=origin-flora.zw;
      float rain=flora.y;
      float t=flora.x;
      float gust=sin(origin.x*.31+origin.y*.21+t*1.7)+.52*sin(origin.y*1.12+t*2.8);
      sunlightThrough=clamp(flex*5.,0.,1.);
      ${t?`
        float contact=1.-smoothstep(.1,1.38,length(offset));
        sunlightThrough=flex;
        float sway=(.15+.24*rain)*gust;
        transformed.y*=1.-.21*rain-.57*contact;
        transformed.y-=smoothstep(45.,68.,length(offset));
        transformed.xz+=flex*(vec2(sway,.22*sway)+offset*contact*.95)*mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);
      `:`
        float rustle=sin(position.y*1.4+position.x*.89+origin.x*.42+t*3.9);
        float bend=flex*(.59*gust+.39*rustle)*(.8+rain);
        transformed.xz+=mat2(instanceMatrix[0].xz,instanceMatrix[2].xz)*vec2(bend,.36*bend);
        transformed.y+=flex*(.28*gust+.17*rustle);
      `}
    `),s.fragmentShader=`uniform vec4 flora; varying float sunlightThrough;
`+s.fragmentShader.replace("#include <alphatest_fragment>",`
        // Fade leaves crossing the camera's near field using ordered coverage.
        float keep=smoothstep(1.12,3.03,vViewPosition.z);
        float width=clamp(fwidth(diffuseColor.a)*.55,.058,.29);
        diffuseColor.a=keep*smoothstep(alphaTest-width,alphaTest+width,diffuseColor.a);
        if(diffuseColor.a<.105)discard;`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal *= faceDirection;`).replace("#include <color_fragment>",`
        #include <color_fragment>
        // Discard dark RGB from the transparent atlas gutters in mip levels.
        diffuseColor.rgb *= (1. - flora.y * .22)/max(${t?".72":".54"},diffuseColor.a);
      `).replace("#include <opaque_fragment>",ud)},n}const ud=`
  float scatter=max(0.,dot(-normalize(vViewPosition),directLight.direction));
  float through=sunlightThrough*(.034+.297*pow(scatter,3.7));
  outgoingLight+=through*directLight.color*sqrt(max(vec3(0.),diffuseColor.rgb))*vec3(1.,.73,.345);
  #include <opaque_fragment>
`;function e2(i){const e=new ct,t=[],n=[],s=[],r=[],a=[],o=rr(41001);for(let c=0;c<27;c++){const f=Sn*o(),h=.136+.324*o(),u=h*Math.cos(f),d=h*Math.sin(f),g=f+1.57+(o()-.5)*1.57,b=.0033+o()*.0051,m=(1.17-h)*(.47+.73*o()),p=.09+.22*o(),v=o()*1.47-.7,_=new Ae([14399846,14395988,10984517,13482608,15187057,9669959][c%6]),x=t.length/3;for(let S=0;S<3;S++){const w=[0,.53,1][S],T=p*w*w,E=Math.cos(g+v*w),y=Math.sin(g+v*w);for(const M of S<2?[-1,1]:[0])t.push(u+T*Math.cos(f)+M*b*E*(1-.36*w),-.106+w*m,d+T*Math.sin(f)+M*b*y*(1-.36*w)),n.push(-y*.42,.71+.26*w,E*.42),s.push(_.r*(.25+.82*w),_.g*(.25+.76*w),_.b*(.29+.66*w)),r.push(w*w)}a.push(x,x+1,x+2,x+2,x+1,x+3,x+2,x+3,x+4)}for(const[c,f]of Object.entries({position:t,normal:n,color:s,flex:r}))e.setAttribute(c,new Je(f,c==="flex"?1:3));e.setIndex(a);const l=new lo({side:kt,vertexColors:!0});return l.customProgramCacheKey=()=>"meadow close blades",l.onBeforeCompile=c=>{c.uniforms.flora=i,c.vertexShader=`uniform vec4 flora; varying float sunlightThrough; attribute float species,flex;
`+c.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec2 origin=instanceMatrix[3].xz;
      vec2 off=origin-flora.zw;
      float mask=(1.-smoothstep(10.,21.,length(off)));
      float pressed=1.-smoothstep(.12,1.37,length(off));
      float gust=sin(origin.x*.31+origin.y*.21+flora.x*1.7)+.52*sin(origin.y*1.12+flora.x*2.8);
      float sway=(.155+.24*flora.y)*gust;
      transformed.y*=mask*(1.-.21*flora.y-.57*pressed);
      transformed.xz+=flex*(vec2(sway,.22*sway)+off*pressed*.95)*mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);
      if(species==1.)vColor.rgb*=vec3(.535,.82,.453);
      vColor.rgb*=1.-.25*flora.y;
      sunlightThrough=.3+.7*flex;
    `),c.fragmentShader=`varying float sunlightThrough;
`+c.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal*=faceDirection;`).replace("#include <opaque_fragment>",ud)},c=>{if(!c.blades){const h=new ct;h.index=e.index,h.attributes={...e.attributes,species:c.geometry.attributes.species};const u=new Kr(h,l,1);u.instanceMatrix=c.instanceMatrix,u.instanceColor=c.instanceColor,u.receiveShadow=!0,c.add(u),c.blades=u}const f=c.blades;f.count=c.count,f.boundingSphere=c.boundingSphere}}function xl(i,e,t,n,s){const r=new Kr(e,t,n);return r.castShadow=s,r.receiveShadow=!0,r.count=0,r.instanceMatrix.setUsage(Xa),i.add(r),r}function _l(i){i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),i.computeBoundingSphere()}function t2(i,e){const t=Math.abs(i);if(e>=89&&e<=180&&t<55){if(t>5.68&&t<6.59&&e>98&&e<178)return .13+.17*(t-5.68);if(t>22||e<98||e>178)return .72}if(e<-157&&e>-206&&i>-29&&i<17){if(i<-22||i>7||e<-195||e>-167)return .88;if(e>-179&&(i<-19||i>-2||i>-13&&i<-10))return .43}return 0}function n2(i,e,t){const n=fd(e,t,!0),s=e2(t),r=new Pi(new Uint8Array(512*512),512,512,ro);r.magFilter=r.minFilter=Ot;const a=new Te,o=new ah,l=545;for(let v of[0,Math.PI*.43])o.card(4,hn(0,-.16,0),hn(0,1,0),v,1.56,hn(0,1,0),new Ae(16777215),1);const c=new Map,f=16,h=[],u=new Ge,d=new Ae,g=new N;function b(v,_){const x=rr(Math.imul(v,22134589)^Math.imul(_,3274561)^256331),S=h.pop()||xl(i,o.geometry().setAttribute("species",new jr(new Float32Array(l),1)),n,l,!1),w=S.geometry.getAttribute("species");S.count=0;for(let T=0;T<l;T++){const E=(v+x())*f,y=(_+x())*f,M=Math.abs(y-Ln(E));if(M<3.73||Math.abs(E-30)<4.65)continue;const A=ds(E,y)?t2(E,y):1;if(!A||A===.72&&x()<.66)continue;const R=Math.min(1,Math.max(0,(ii(E,y)-3)*.65));if(R<x())continue;const P=M<6.7+.75*Math.sin(E*1.4),I=Math.sin(E*.46+Math.sin(y*.43)*2.4)+Math.cos(y*.92+E*.65)+Math.sin(y*.24-E*.08);if(P&&x()>.72+.4*Math.sin(E*.73+y*.33)||!P&&x()>.68+.27*I)continue;const F=Math.sin(E*.15+y*.12)+Math.sin(.47*E-.26*y),D=P?1:x()<.16&&I>1?2:F>.34?3:0,O=A*(.35+.65*R)*(P?.43+x()*.83:(.33+x()*.49)*(.93+I*.12)),k=(.64+x()*.72)*Math.sqrt(A);u.makeRotationY(x()*Sn),u.scale(g.set(k,O,k)),u.setPosition(E,Ht(E,y)-.02,y),d.setHex(P?16119261:F<-.66?11787978:16774623).multiplyScalar(.52+.48*x()),w.setX(S.count,D),S.setMatrixAt(S.count,u),S.setColorAt(S.count++,d)}return w.needsUpdate=!0,S.visible=S.count>0,_l(S),S}let m="";return{update:(v,_,x)=>{const S=Math.round(v/f),w=Math.round(_/f),T=S+","+w+":"+x;if(m===T)return;m=T;const E=new Set;for(let M=S-5;M<S+5;M++)for(let A=w-5;A<w+5;A++)Math.hypot(M+.5-S,A+.5-w)<5.4&&E.add(M+","+A);for(const[M,A]of c)E.has(M)||(A.visible=!1,h.push(A),c.delete(M));const y=r.image.data;y.fill(0),a.set(S*f,w*f);for(const M of E){const[A,R]=M.split(",").map(Number);c.has(M)||c.set(M,b(A,R));const P=c.get(M),I=Math.hypot(A+.5-S,R+.5-w),F=x>0&&I<2.71&&P.count>0;if(F&&s(P),P.blades&&(P.blades.visible=F,P.blades.geometry.setDrawRange(0,x===2?243:108)),I>3.6)continue;const D=P.instanceMatrix.array;for(let O=0;O<P.count*16;O+=16){const k=256+(D[O+12]-a.x)*6.4,$=256+(D[O+14]-a.y)*6.4;if(k<4||k>507||$<4||$>507)continue;const K=2.1+D[O+5]*1.41;for(let J=Math.floor(k-3);J<=k+3;J++)for(let fe=Math.floor($-3);fe<=$+3;fe++){const ae=Math.max(0,1-((J+.5-k)**2+(fe+.5-$)**2)/(K*K)),se=J+fe*512;y[se]=Math.min(255,y[se]+238*ae*ae)}}}r.needsUpdate=!0},uniforms:{meadowShade:{value:r},meadowCenter:{value:a}}}}function i2(i){const e={value:new ot(0,0,0,9)},t=J_(),n=[],s=rr(246039),r=fd(t,e,!1),a=[0,1,2,3].map(p=>xl(i,Z_(p),r,480,!0)),o=xl(i,Q_(),r,13e3,!1);o.frustumCulled=!1,o.boundingSphere=new En(hn(0,0,0),800);const l=[],c=new Ge,f=new Set;function h(p,v,_,x){const S=Ht(p,v)-.09,w=Math.round(p/4)+","+Math.round(v/4);if(f.has(w))return;f.add(w);const T=_===2?.96+.21*Math.sin(p*1.65+v*2.9):1;if(c.makeRotationY(Sn*s()),c.scale(hn(x*T,x,x*T)),c.setPosition(p,S,v),_===2){const y=.87+.29*Math.sin(p*.63+v*1.18),M=new Ae().setRGB(y,y+.03,y+.09*Math.cos(v));if(l.push([p,v,c.clone(),M]),Math.abs(p)>140||Math.abs(v+12)>218)return}else{const y=a[_];if(y.count>=480)return;y.setMatrixAt(y.count++,c)}const E=.31*x;n.push([p-E,v-E,p+E,v+E,x*7])}for(let p=-167;p<167;p+=2.1+s()*4.5)for(let v of[-1,1]){const _=Ln(p)+v*(5.6+s()*8);ds(p,_)||ii(p,_)<4.9||p>-5&&p<25||s()<.36||h(p,_,Math.abs(p+36)<27||s()<.22?1:s()<.35?3:0,.63+s()*.69)}for(let p=0;p<17700;p++){const v=(s()-.5)*810,_=(s()-.5)*920,x=Math.abs(v),S=Math.abs(_+11);if(ds(v,_)||Math.abs(_-Ln(v))<11||ii(v,_)<5.8)continue;const w=Math.sin(v*.073+_*.052)+Math.cos(.057*_-.04*v)+.6*Math.sin(.119*_),T=x>100||S>195;if(w<(T?-.23:1.12)||!T&&s()<.47)continue;const E=T||S>140||s()<.47?2:s()<.69?0:3;h(v,_,E,E===2?.41+s()*.9:.53+s()*.61)}const u=[[-10,185,3,4],[9,190,0,4],[-2,202,2,6],[2,220,2,6],[-35,-180,2,6],[-49,-189,2,6],[-23,-208,3,3],[16,-191,2,4],[-43,-198,3,2],[9,-205,2,5]];for(const[p,v,_,x]of u)for(let S=0;S<x;S++){const w=s()*Sn,T=S?4+s()*8:0,E=p+T*Math.cos(w),y=v+T*Math.sin(w);ii(E,y)<6.5||Math.abs(E-30)<5||y>0&&y<182||y<0&&y>-196&&E>-29&&E<14||h(E,y,_,S?.37+s()*.44:.88+s()*.26)}for(const p of a)_l(p);const d=n2(i,t,e);$_(i,e);let g=1/0,b=1/0;function m(p,{time:v,wet:_,x,z:S},w=2){if(e.value.set(v,_,x,S),d.update(x,S,w),(x-g)**2+(S-b)**2<64)return;g=x,b=S;const T=a[2];T.count=o.count=0;for(const[E,y,M,A]of l){const R=(E-x)**2+(y-S)**2,P=R<75**2&&T.count<480?T:o;R<425**2&&P.count<13e3&&(P.setColorAt(P.count,A),P.setMatrixAt(P.count++,M))}_l(T),o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0)}return m(0,{time:0,wet:0,x:0,z:9}),{blocks:n,update:m,uniforms:d.uniforms}}const{sin:ni,cos:kn,abs:Mi,hypot:Bs,min:s2,max:Qa,PI:iu}=Math,an=new N,Fs=new N,yl=i=>["proof","stable","law","witness"].includes(i);function Mr(i,e){return i.add(e.root),e}function vi(i,e,t,n,s=ft(e,t)){i.root.position.set(e,s,t),i.root.rotation.y=-n}function r2(i,e){const t=Mr(i,Gf()),n=Mr(i,pc("nell")),s=[["sheriff","law"],["stable","stable"],["citizen","witness"],["merchant",-5,108],["citizen",4,126],["merchant",-3,131],["citizen",6,157],["citizen",-2,158],["merchant",4,149]].map(([h,u,d])=>({person:Mr(i,pc(h)),k:u,x:d?u:wn[u][0],z:d??wn[u][1]})),r=[1,2,2].map((h,u)=>({mare:Mr(i,Gf(h)),person:Mr(i,pc(u?"pursuer":"printer"))})),a=[],o=ix(i,t),l=new N;let c,f=0;return(h,u,d)=>{const{horseX:g,horseZ:b,horseYaw:m,time:p,wet:v,mounted:_,ending:x}=u,S=ft(g,b);t.root.visible=n.root.visible=!d.photo&&!yl(d.talk),vi(t,g,b,m,S);const w=Mi(b)<9&&S<.98;t.update(h,{...u,speed:_?u.speed:u.call?5:0,drink:w&&Mi(u.speed)<.12,tag:x!=="law",ear:p>5&&p<12,ground:(M,A)=>ft(g+kn(m)*M-ni(m)*A,b+ni(m)*M+kn(m)*A)-S});const T=d.climb,E=_&&!T?t.seat:i;if(n.root.parent!==E&&E.add(n.root),T){const M=T.lift;t.seat.getWorldPosition(l);const A=ht(.04,.86,M),R=ht(.11,.9,M),P=Et(T.ground,l.y,R)+.24*ni(iu*M);vi(n,Et(T.x,l.x,A),Et(T.z,l.z,A),T.yaw+io(T.yaw,m)*A,P)}else _?vi(n,0,0,0,0):vi(n,u.x,u.z,u.yaw);n.update(h,{...u,mounted:_&&!T,lift:T?.lift,talk:!!d.talk,paper:d.book}),f=Et(f,v,bt(h*1.8)),s.forEach(({person:M,x:A,z:R,k:P},I)=>{if(M.root.visible=u.z>35,!M.root.visible)return;const F=I>2,D=F&&!x?ni(p*.37+I*13):0;let O=A,k=R;const $=x==="print"&&I>=2;if(F&&(O=Et(A,Math.sign(A)*7.15,f),x&&I===5&&(O=-5.5,k=134),k+=D*3*(1-f),x==="law"&&I===8&&(O=4+3*kn(p*.61))),F&&Bs(e.position.x-O,e.position.z-k)<1.06){M.root.visible=!1;return}const K=Bs(u.x-O,u.z-k)<5,J=K?Math.atan2(u.x-O,k-u.z):F&&!x&&f<.5?kn(p*.37+I*13)>0?iu:0:O<0?1.57:-1.57;vi(M,O,k,J,2+(Mi(O)>6.65?.103:0)),M.update(h,{time:p+I*3,wet:v,talk:d.talk===P,paper:$,speed:F&&!x&&!K?Mi(kn(p*.37+I*13))*(1-f)*1.1:0})}),(c!==u.phase||Bs((a[0]?.x??u.x)-u.x,(a[0]?.z??u.z)-u.z)>5)&&(a.length=0),c=u.phase,(!a.length||Bs(a[0].x-u.x,a[0].z-u.z)>.27)&&(a.unshift({x:u.x,z:u.z,a:u.yaw}),a.length>155&&a.pop());for(let M=0;M<r.length;M++){const{mare:A,person:R}=r[M],P=u.phase==="chase"||!M&&u.phase==="choose",I=P||!M&&(x==="print"||!x&&u.z<-92);if(R.root.visible=I,A.root.visible=I,!I)continue;if(!P){R.root.parent!==i&&i.add(R.root);const fe=x?6.6:-5,ae=x?146:-175;vi(R,fe,ae,Math.atan2(u.x-fe,ae-u.z)),vi(A,x?4.62:fe+3,x?151:ae+1,2.3),R.update(h,{time:p,wet:v,talk:d.talk==="proof",paper:d.talk==="proof"||u.proof}),A.update(h,{time:p,wet:v,mounted:!1});continue}const F=M?3+(1-u.danger)*19+(M-1)*2:1.38;let D=a[0],O=F;for(const fe of a){if(O<=0)break;O-=Bs(D.x-fe.x,D.z-fe.z),D=fe}const k=M===1?-1.13:M===2?1.26:-1.84;let $=D.x+kn(D.a)*k-ni(D.a)*Qa(0,O),K=D.z+ni(D.a)*k+kn(D.a)*Qa(0,O);Math.abs(K)<26&&Math.abs(D.x-30)<3.45&&($=bt($,27.35,32.65)),K>96&&Math.abs(D.x)<3.3&&($=bt($,-3.1,3.1)),vi(A,$,K,D.a),R.root.parent!==A.seat&&(A.seat.add(R.root),vi(R,0,0,0,0));const J={time:p+M,wet:v,mounted:!0,speed:u.speed};R.update(h,J),A.update(h,J)}return{impacts:o(h,u,s,r),muzzle:t.root.visible?t.muzzle:null,stridePhase:t.root.userData.stride,pursuer:[r[1].mare.root.position.x,r[1].mare.root.position.z]}}}async function a2(i){const e=new ex({canvas:i,antialias:!0,powerPreference:"high-performance"});e.toneMapping=uu,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=fu;const t=e.getContext(),n=t.getExtension("WEBGL_debug_renderer_info"),s=n?t.getParameter(n.UNMASKED_RENDERER_WEBGL):"unknown",r=new mm,a=new Zt(55,1,.095,1800),o=Promise.all([Kx(),Qx()]);r.background=new Ae(16768953),r.fog=new Bl(16768953,.0034);const l=b_(e),c=G_(r),f=i2(r),h=A_(r,{...l.uniforms,...f.uniforms}),u=m_(r),d=f.blocks.concat(u.blocks.map(([D,O,k,$,K])=>[D,k,O,$,K]));await Promise.all([c.ready,o]);const g=r2(r,a),b=F_(r,e,c.cloud);b.illuminate(r);const m=j_(e,a,b),p=r.getObjectByName("Clove guard hairs"),v=p.parent.skeleton.getBoneByName("head"),_=p.geometry;m.stats.coat=_.userData;const x=["light","balanced","high"];let S=x.indexOf(localStorage.getItem("mc-quality"));S<0&&(S=/SwiftShader|llvmpipe/i.test(s)?0:2),b.hdr||(S=0);function w(){a.aspect=innerWidth/innerHeight,a.updateProjectionMatrix();const D=[1440,1920,2560][S];e.setPixelRatio(s2(devicePixelRatio,1.75,D/innerWidth,Math.sqrt(D*D*.625/(innerHeight*innerWidth)))),e.setSize(innerWidth,innerHeight,!1),p.visible=S>0,_.setDrawRange(0,S===2?_.index.count:_.userData.longIndices),m.resize(S)}addEventListener("resize",w),w();let T,E=1.02,y=.13,M=0,A=1,R=null;async function P(D){const O=Ad(async()=>{const{createTown:k}=await import("./town-CDt0ucAc.js");return{createTown:k}},__vite__mapDeps([0,1,2]),import.meta.url).then(({createTown:k})=>k(r,l.glass));m.prepare(r),T=await O,d.push(...T.blocks),b.illuminate(r),l.include(r),D("빛과 그림자를 준비합니다"),m.prepare(r)}async function I(){const D=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);t.flush();try{for(let O=0;O<120&&(await new Promise(k=>requestAnimationFrame(k)),!(O>=4&&(!D||t.clientWaitSync(D,0,0)!==t.TIMEOUT_EXPIRED)));O++);}finally{D&&t.deleteSync(D)}}function F(D,O,k){const{wet:$,time:K}=O,J=k.climb?Et(k.climb.x,O.horseX,k.climb.lift):O.x,fe=k.climb?Et(k.climb.z,O.horseZ,k.climb.lift):O.z,ae=ft(J,fe),se=bt(Mi(O.speed)/12),Se=k.climb?k.climb.lift:Number(O.mounted),X=1.28+.64*Se;b.update(J,ae,fe,O),c.update(D,O),f.update(D,O,S),u.update(D,O),T?.update(D,O);const Z=g(D,O,k);h(D,O,Z),m.stats.muzzle=Z.muzzle?.toArray();const pe=Mi(O.speed)>.18||Mi(O.turn)>.1;(pe||k.climb||k.talk||k.photo||O.call||O.phase==="chase")&&(R=null),M-=D,M<=0&&pe&&(E+=io(E,O.yaw)*(1-Math.exp(-D*6)),y=Et(y,.185+se*.046,1-Math.exp(-D*2.2)));let _e=E,le=y;const Pe=3.3+1.5*Se,ze=k.talk&&wn[k.talk];ze&&(_e=kr(O,ze)+.42,le=.31);const z=ze?0:1-ht(.397,.68,A),Ce=ze?1.03:.84-.56*z;R&&(_e=R.yaw,le=R.pitch);const ne=ni(_e),ie=-kn(_e),re=-ie,Xe=ne;let me=ze?Pe*.77:(Pe+1.8*se)*A,we=ae+X+z*(.119+.204*Se);if(an.set(J+re*Ce,we,fe+Xe*Ce),R){v.getWorldPosition(an);const Q=ht(-.095,.806,kn(_e-O.horseYaw)),W=.084+Q*.48;an.x=Et(an.x+ni(O.horseYaw)*.073,O.horseX-ni(O.horseYaw)*.65,Q),an.z=Et(an.z-kn(O.horseYaw)*.073,O.horseZ+kn(O.horseYaw)*.65,Q),we=an.y=Et(an.y-.163,ft(O.horseX,O.horseZ)+1.253,Q),me=R.distance+W;const be=(1-Q)*ht(1.34,1.68,R.distance)*Se;we+=.119*be,an.y=we,me+=.287*be}let ge=me;for(let Q=.32;Q<=me;Q+=.22){const W=an.x-ne*Q,be=an.z-ie*Q;if(d.some(ve=>W>ve[0]-.12&&W<ve[2]+.12&&be>ve[1]-.12&&be<ve[3]+.12&&ft(W,be)+ve[4]>we+Math.tan(le)*Q)){ge=Qa(.68,Q-.23);break}}const Ze=an.x-ne*ge,U=an.z-ie*ge,C=Qa(ft(Ze,U)+.25,.31,we+Math.tan(le)*ge+.036*ni(K*10)*se);a.position.set(Ze,C,U),Fs.set(an.x,we,an.z),a.lookAt(Fs),a.fov=R?38:54+se*7-9*z;let G=a.position.distanceTo(Fs);if(ze&&yl(k.talk)){const[Q,W]=ze,be=kr(O,ze),oe=Math.sin(be),ve=-Math.cos(be),Re=bt(ms(O,ze)-.65,1.48,2.46),ee=ft(Q,W);a.position.set(Q-oe*Re-ve*.36,ee+1.54,W-ve*Re+oe*.36),Fs.set(Q,ee+1.13,W),a.lookAt(Fs),G=a.position.distanceTo(Fs)-.15,a.fov=42}a.updateProjectionMatrix(),m.stats.planar=!!T&&!!b.far.map&&l.paint(r,a,O,S),m.stats.shopReflection=l.glass.shopSide.value.y;const Y=yl(k.talk)?1:R?.7:.48*z;return m.render(r,O,G,Y,k.photo),{...Z,yaw:_e}}return{draw:F,preload:P,present:I,blocks:d,gpu:s,camera:a,renderer:e,get quality(){return x[S]},canHDR:b.hdr,setQuality(D){const O=x.indexOf(D);O<0||O===S||!b.hdr||(S=O,localStorage.setItem("mc-quality",D),w())},get inspecting(){return!!R},inspect(D){return R?(R=null,!0):D.phase==="chase"||D.call||Mi(D.speed)>.18||Mi(D.turn)>.1||Bs(D.horseX-D.x,D.horseZ-D.z)>3.8?!1:(R={yaw:D.horseYaw-2.17,pitch:.053,distance:1.68},!0)},orbit(D,O){R?(R.yaw+=D,R.pitch=bt(R.pitch+O,-.43,.95)):(E+=D,y=bt(y+O,-.2,1.07),M=1.12)},zoom(D){if(R){R.distance=bt(R.distance+1.38*D,.89,3.85);return}const O=bt(A+D,.397,1.6);A=(A-.68)*(O-.68)<0?.68:O},reset(D,O=.18){E=D,y=O,M=0,A=1,R=null},info(){return{yaw:E,pitch:y,zoom:A,inspection:R&&{...R},camera:a.position.toArray(),fov:a.fov,quality:x[S],...m.stats}}}}const Vt=24e3,Nr=2*Math.PI,zi=i=>Math.max(0,Math.min(1,i)),qe=(i=0,e=1)=>i+Math.random()*(e-i),Zn=(i,e)=>1/(1+(i/e)**2);function Bt(i,e,t){for(const[n,s,r]of t){const a=Nr*n/Vt,o=Math.exp(-5/(Vt*r)),l=2*o*Math.cos(a),c=o*o;let f=0,h=-Math.sin(a)*s;const u=Math.min(i.length,Math.ceil((e+r)*Vt));for(let d=Math.floor(e*Vt);d<u;d++){const g=l*f-c*h;i[d]+=f,h=f,f=g}}}function Nt(i,e,t,n,s,r,a=.01,o=0){const l=1-Math.exp(-Nr*s/Vt),c=1-Math.exp(-Nr*r/Vt),f=Math.floor(e*Vt),h=Math.min(i.length-f,t*Vt);let u=0,d=0;for(let g=0;g<h;g++){u+=c*(qe(-1,1)-u),d+=l*(u-d);const b=g/Vt,m=Math.min(1,b/a)*(1-g/h)**2,p=o?.64+.36*Math.sin(Nr*o*b*(1-.33*b)):1;i[f+g]+=n*m*p*(u-d)}}function o2(i,e,t){const n=e==="wood",s=e==="mud",r=e==="water",a=e==="gravel",o=qe(76,94);if(Bt(i,.004,[[o,.43,.128],[o*1.49,.18,.08],[216,.2,.048]]),Nt(i,0,.12,1.2,74,850,.002),t||(Bt(i,.008,[[373,.24,.045],[637,.15,.04],[1290,.045,.025]]),Bt(i,.024,[[451,.12,.038],[923,.05,.021]])),Nt(i,.004,.06,t?.24:.39,650,4800,.001),n)Bt(i,.005,[[111,.34,.28],[307,.21,.176],[776,.19,.12],[1930,.09,.05]]),Bt(i,.037,[[173,.14,.18],[376,.12,.11]]);else if(s||r){Nt(i,.014,.28,.84,330,r?5400:1460,.032),Nt(i,.099,.23,.35,620,r?7100:2450,.033);for(let l=0;l<28;l++){const c=qe(410,r?3400:1200);Bt(i,qe(.04,.3),[[c,qe(.012,.056),qe(.01,.042)]])}}else{Nt(i,.005,.17,a?.4:.27,1450,8e3,.021);for(let l=0;l<(a?20:6);l++)Nt(i,qe(.015,.14),.019,qe(.03,.21),900,6300,.001)}}function c2(i,e){const t=Vt/e,n=Math.floor(t),s=t-n,r=qe(.17,.32);let a=0;for(let o=0;o<n;o++){const l=o/n,c=Math.min(l/r,(1-l)/(1-r));i[o]=(c-.5)*.8+.16*qe(-1,1)}for(let o=n;o<i.length;o++){const l=i[o-n]*(1-s)+(i[o-n-1]||0)*s;a=a*.3+l*.7,i[o]=.986*(l*.57+a*.43)}Bt(i,0,[[101,.19,.185],[205,.12,.13],[356,.09,.095]]),Nt(i,0,.053,.11,1200,6e3,.001)}function su(i,e){const t=e?[274,328,411,486,552]:[1250,2500],n=new Float64Array(t.length);for(let s=0;s<i.length;s++){const r=s/Vt,a=s/i.length,o=e?.986+.026*Math.sin(a*Math.PI)-.027*a:1+.28*Math.sin(Math.sqrt(a)*Math.PI)-.13*a,l=Math.min(1,a*11,(1-a)*5),c=(o+.005*Math.sin(r*36)+qe(-.004,.004))/Vt;for(let f=0;f<t.length;f++){let h=n[f]+t[f]*c;h>.5&&(h-=1),n[f]=h;const u=h*8*(1-Math.abs(h)*2);i[s]+=u*l*(e?.13:f?.043:.53)}}Nt(i,0,i.length/Vt,.52,320,4200,.1)}function l2(i){for(const[e,t,n,s]of[[0,.22,2240,760],[.33,.11,1810,390],[.46,.16,1640,525]]){let r=0;for(let a=0;a<Vt*t;a++){const o=a/(Vt*t),l=n+s*Math.sin(Math.PI*(o+.13))-560*o+47*Math.sin(o*29);r+=Nr*l/Vt;const c=Math.sin(Math.PI*o);i[Math.floor(e*Vt)+a]=(.54*Math.sin(r)+.061*Math.sin(r*2))*c*c}}}function h2(){let i,e,t,n,s,r,a,o=-1,l=-1,c=null,f=0,h=0,u=0,d=0;const g=new Map,b=new Map;function m(M,A){const R=i.createGain();return R.gain.value=A,R.connect(M),R}function p(M,A,R=.08){M.setTargetAtTime(A,i.currentTime,R)}function v(M,A,R){if(!g.has(M)){const P=i.createBuffer(1,Math.ceil(A*Vt),Vt),I=P.getChannelData(0);R(I);const F=Math.min(I.length>>2,240);for(let D=0;D<F;D++)I[I.length-1-D]*=D/F;g.set(M,P)}return g.get(M)}function _(M,A,R=0,P=1,I=0,F=t){if(!(A>6e-4))return;const D=i.createBufferSource(),O=i.createStereoPanner();D.buffer=M,D.playbackRate.value=P,O.pan.value=Math.max(-1,Math.min(1,R)),D.connect(O).connect(m(F,A)),D.start(i.currentTime+I)}function x(M,A,R=0,P=0,I=t){_(v("string"+M,2.1,F=>c2(F,M)),A,P,1,R,I)}function S(M,A,R="bandpass"){const P=i.createBufferSource(),I=i.createBiquadFilter(),F=m(t,0),D=i.createStereoPanner();return P.buffer=r,P.loop=!0,P.playbackRate.value=qe(.82,1.04),I.type=R,I.frequency.value=M,I.Q.value=A,P.connect(I).connect(D).connect(F),P.start(i.currentTime,qe(0,2)),(O,k,$)=>{p(F.gain,O),p(D.pan,k),$&&p(I.frequency,$,.2)}}function w(){if(i){i.state==="suspended"&&i.resume().catch(()=>{});return}if(!window.AudioContext)return;i=new AudioContext;const M=i.createDynamicsCompressor();M.threshold.value=-13,M.ratio.value=6,M.knee.value=10,M.connect(i.destination),e=m(M,0),t=m(e,1),s=m(t,0),n=m(e,.08);for(const[A,R]of[[.069,-.69],[.112,.71]]){const P=i.createDelay(.25),I=i.createBiquadFilter(),F=i.createStereoPanner();F.pan.value=R,I.frequency.value=1800,P.delayTime.value=A,t.connect(P).connect(I).connect(F).connect(n),I.connect(m(P,.29))}r=v("air",4.7,A=>{for(let R=0;R<A.length;R++)A[R]=qe(-1,1)}),a={gust:S(185,.66),grass:S(1340,.81),stream:S(568,.64),drizzle:S(2440,.64),rain:S(4900,.36),roof:S(323,1.1),mill:S(812,.78),train:S(110,.74),wheels:S(1480,1)},i.resume().catch(()=>{})}function T(M){if(i)if(M==="paper"||M==="talk"||M==="mount"){const A=M==="paper";_(v(M,.64,R=>{if(Nt(R,0,.34,.44,230,A?8100:1750,.053),Nt(R,.18,.36,.28,500,A?6600:3100,.026),A)for(let P=0;P<20;P++)Nt(R,qe(.045,.34),.024,.2,630,7e3,.002);else M==="mount"&&(Bt(R,.08,[[581,.21,.19],[1870,.13,.14],[2880,.085,.24]]),Bt(R,.28,[[84,.49,.22],[151,.23,.18],[360,.1,.14]]))}),A?.49:.36,-.18,qe(.92,1.11))}else if(M==="clue")x(146.83,.185),x(220,.125,.093,-.3);else if(M==="whistle"){const A=v("whistle",.36,R=>su(R,!1));_(A,.174,-.16,.95),_(A,.14,-.1,1.14,.335)}else(M==="fail"||M==="finish")&&(M==="finish"?[73.42,110,146.83,220,329.63]:[110,103.83,73.42]).forEach((R,P)=>x(R,.21,P*.16,qe(-.38,.38)))}function E(M,A,R,P,I=1){const F=v(M+A+Math.floor(qe(0,3)),.36,D=>o2(D,M,A));_(F,R*qe(.81,1.03),P,I*qe(.92,1.08))}function y(M,A){if(!i||!A)return;const R=A.paused?0:zi(A.volume??.7);if(R!==o&&(p(e.gain,R,.025),o=R),!R||i.state!=="running")return;const{time:P,x:I,z:F,wet:D,yaw:O,mounted:k,surface:$,chase:K}=A,J=Math.abs(A.speed),fe=zi(A.danger||0),ae=(ne,ie)=>{const re=ne-I,Xe=ie-F,me=Math.hypot(re,Xe);return[me,.86*(re*Math.cos(O)+Xe*Math.sin(O))/Math.max(2,me)]};(P<l||P-l>3)&&(b.clear(),d=0),l=P;function se(ne,ie,re=0){return b.has(ne)||b.set(ne,P+re),P<b.get(ne)?!1:(b.set(ne,P+ie),!0)}const[Se,X]=ae(-17,-185),[Z,pe]=ae(I,0),[_e,le]=ae(30,-100+P*13),Pe=P<25?Zn(_e,35)*zi((25-P)/3):0,ze=zi((10-Math.hypot(I+6,F+180))/3),z=zi((8-Math.abs(I-30))/5)*zi((29-Math.abs(F))/6);if(i.currentTime>=d){d=i.currentTime+.052;const ne=Math.sin(P*.55)+Math.sin(P*1.3+.34)*.31;a.gust(.133+.048*ne+.006*J,Math.sin(P*.23)*.39,181+ne*32+J*6),a.grass(.017+.006*ne+J*.001,-.52,1340+ne*140),a.stream(.099*Zn(Z,10),pe,625+Math.sin(2*P)*75),a.drizzle(D*.061*(1-.7*ze),-.6),a.rain(D*.044*(1-.83*ze),.67),a.roof(D*.144*ze,-.18),a.mill(.17*Zn(Se,24)*(1-.57*ze),X),a.train(.57*Pe,le),a.wheels(.096*Pe,le),p(n.gain,.091+.29*z+.16*ze)}if(J>.21){const ne=k?Math.min(J*.94,.75+J*.14,2.4):.84+.19*J,ie=f;f=k&&Number.isFinite(A.stridePhase)?A.stridePhase%1:(f+ne*M)%1;const re=k?J<3?[0,.25,.5,.75]:J<6?[0,.5]:J<9?[0,.2,.4]:[0,.12,.24,.36]:[0,.5];for(let Xe=0;Xe<re.length;Xe++){const me=re[Xe];if(!(ie<f?me>ie&&me<=f:ie>f&&(me>ie||me<=f)))continue;const we=k?.22+.012*J:.157;E($,!k,we,Xe%2?-.17:.17),k&&Xe===0&&_(v("leather",.26,ge=>{Nt(ge,0,.244,.36,350,1740,.043),Bt(ge,.065,[[1379,.13,.147],[2250,.096,.099],[4120,.036,.168]])}),.24,-.23,qe(.82,1.13))}}else f=k&&Number.isFinite(A.stridePhase)?A.stridePhase%1:.985;const Ce=Math.max(1-zi(A.stamina??1),zi(J/11));if(se("snort",Ce>.46?.82+(1-Ce)*.87:qe(5.1,10),1.1)){const[ne,ie]=k?[0,.061]:ae(A.horseX??2e3,A.horseZ??2e3);_(v("breath",.86,re=>{Nt(re,0,.79,1.38,98,667,.095,28),Nt(re,.03,.58,.35,460,2180,.073,21),Nt(re,.38,.46,.23,610,3600,.15)}),(.2+Ce*.265)*Zn(ne,6),ie,qe(.81,1.07)+Ce*.22)}if(D>.06&&se("rain",qe(.038,.22))){const ne=ze>.42?"tin":"drop";_(v(ne,.118,ie=>{ne==="tin"&&Bt(ie,0,[[906,.21,.056],[410,.35,.11],[1381,.16,.07]]),Nt(ie,0,.07,.99,1200,6800,.001)}),D*qe(.014,.066),qe(-1,1),qe(.64,1.35))}if(D<.35&&!K&&se("birds",qe(8,22),qe(2,6))){const ne=v("lark",.65,l2),ie=qe(.79,1.17),re=qe(-.88,.88);_(ne,qe(.035,.068),re,ie),Math.random()<.6&&_(ne,.029,-re,ie*.9,qe(.84,1.65))}if(Z<18&&se("ripple",qe(.13,.58))){const ne=v("ripple",.34,ie=>{Nt(ie,0,.32,.66,440,2770,.082);for(let re=0;re<12;re++)Bt(ie,qe(.02,.24),[[qe(520,2130),qe(.036,.15),qe(.018,.052)]])});_(ne,.13*Zn(Z,9),pe+qe(-.45,.45),qe(.64,1.16))}if(P<25&&Pe>.022){const ne=1-.035*(-100+P*13-F)/Math.max(2,_e);se("rail",.258)&&_(v("piston",.29,ie=>{Nt(ie,.02,.26,.55,120,1980,.02),Bt(ie,.003,[[94,.33,.14],[409,.13,.19],[1520,.11,.076]]),Bt(ie,.096,[[126,.19,.19],[782,.12,.13]])}),.38*Pe,le,ne),P>1&&P<10&&se("steam",4.08)&&_(v("steam",1.75,ie=>su(ie,!0)),.34*Zn(_e,86),le,ne)}if(se("bell",qe(51,86),3.1)){const[ne,ie]=ae(0,93),re=v("bell",3.5,Xe=>Bt(Xe,0,[[209,.24,3.4],[418,.38,3],[421,.17,2.9],[499,.18,2.31],[627,.11,1.75],[841,.19,1.7],[1385,.17,.66]]));_(re,.25*Zn(ne,95),ie),_(re,.21*Zn(ne,95),ie,.998,1.36)}if(Se<98&&se("mill",.853)&&_(v("spoke",.91,ne=>{Bt(ne,0,[[86,.4,.28],[155,.26,.24],[511,.14,.144]]),Nt(ne,.11,.76,.58,440,2900,.095),Nt(ne,.34,.55,.23,236,966,.19,14)}),.56*Zn(Se,31),X,qe(.78,1)),A.ending==="print"&&se("press",1.12)){const[ne,ie]=ae(9,146);_(v("press",1,re=>{Bt(re,0,[[117,.51,.18],[311,.24,.14],[2260,.12,.12]]),Bt(re,.183,[[81,.53,.29],[443,.18,.14],[851,.11,.12]]),Nt(re,.36,.59,.54,650,4700,.105),Bt(re,.71,[[217,.19,.22],[483,.081,.24]])}),.51*Zn(ne,13),ie)}if(K!==c&&(c=K,p(s.gain,K?1:0,K?.53:.24),h=0,u=0),K){if(se("riders",qe(.087,.17))){const ne=A.pursuer?ae(...A.pursuer)[1]:.46*Math.sin(P*1.3);E($,!1,.059+.162*fe,ne+qe(-.22,.22),.79)}if(u-=M,u<=0){u+=.246-fe*.052;const ne=[73.42,0,110,0,146.83,0,110,82.41,73.42,0,110,0,164.81,174.61,110,0],ie=ne[h%ne.length];ie&&x(ie,.175+.09*fe,0,h%4?-.23:.23,s),h%4===0&&_(v("drum",.49,re=>{Bt(re,0,[[56,.59,.45],[83,.31,.29],[133,.16,.21]]),Nt(re,0,.094,.54,92,710,.008)}),.42,0,1,0,s),h++}}}return{start:w,update:y,cue:T}}const Ba=i=>Math.round(222+i*1.14),Ml=i=>Math.round(263+i*1.14),mc=([i,e])=>Ba(i)+","+Ml(e),Rt=(i,e="")=>`<path d="${i}" ${e}/>`,mo=(i,e,t)=>`<svg viewBox="0 0 ${i} ${e}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${t}</svg>`,Wi=(i,e)=>Array.from({length:i},(t,n)=>e(n)).join(""),Yi='fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"';function Vi(i,e,t,n){const s=en(n),r=[[0,28],[14,17],[25,20],[49,3],[53,6],[59,5],[74,14],[80,11],[100,29]];let a="";for(let o=1;o<r.length;o++){const[l,c]=r[o-1],[f,h]=r[o];for(let u=l;u<f;u+=1+s()*.7){const d=c+(h-c)*(u-l)/(f-l),g=(28-d)*(.1+s()*.8)*(h>c?1:.43);a+=Rt(`M${u.toFixed(1)} ${d.toFixed(1)}l${(g*.56).toFixed(1)} ${g.toFixed(1)}`)}}return`<g transform="translate(${i} ${e}) scale(${t})" ${Yi}>
    ${Rt("M"+r.map(o=>o.join(",")).join("L"))}
    <g stroke-width=".58">${a}</g></g>`}function Tr(i,e,t){return`<g transform="translate(${i} ${e}) scale(${t})" ${Yi}>
    ${Rt("M0 0V-18M-3 -10L0 -17 3 -11M-5 -6L0 -13 5 -6M-6 -3L0 -10 6 -3M-4 -3L0 -7 4 -3M-2 -2L0 -5 2 -2")}</g>`}function ei(i,e,t,n){const s=en(n);return Wi(t,r=>Tr(Math.round(i+r*7),Math.round(e+s()*12),(.48+.53*s()).toFixed(2)))}function f2(i){const e=Tl.map(a=>Rt("M"+a.map(mc).join("L"))).join(""),t="M"+Array.from({length:101},(a,o)=>mc([(o-50)*4,Ln((o-50)*4)])).join("L"),n=(a,o,l,c,f,h="#422f24")=>{const u=l<Ba(a),d=u?"end":"start";return`<g fill="${h}">
      ${Rt(`M${mc([a,o])}L${l+(u?6:-6)} ${c-6}`,`stroke="${h}" stroke-width="1.3"`)}
      <circle cx="${Ba(a)}" cy="${Ml(o)}" r="3.8"/>
      <text x="${l}" y="${c}" text-anchor="${d}">${f}</text></g>`},s=Ba(i.x||0),r=Ml(i.z||0);return mo(444,505,`
    <g opacity=".62">
      ${Vi(7,31,1.34,1)}${Vi(77,52,.94,2)}${Vi(293,95,1.55,3)}
      ${Vi(-8,356,1.28,6)}${Vi(321,314,1.38,7)}
      ${ei(45,99,14,3)}${ei(316,155,12,5)}${ei(29,230,10,6)}${ei(116,272,7,7)}
      ${ei(303,294,14,11)}${ei(76,344,9,12)}${ei(367,440,9,15)}
    </g>
    <g ${Yi} stroke="#316469">
      ${Rt(t,'stroke="#396965" stroke-width="12" opacity=".36"')}
      ${[-6,-3,3,6].map(a=>Rt(t,`stroke="#234845" stroke-width="0.8" opacity="${Math.abs(a)===6?1:.55}" transform="translate(0 ${a})"`)).join("")}
      ${Rt("M0 0Q-16 -37 -7 -54T-16 -102T-14 -175T-11 -281",'transform="translate(213 262)" stroke="#335955" stroke-width="4" opacity=".52"')}
    </g>
    <g fill="none" stroke="#783e24" stroke-width="3" stroke-linejoin="round">${e}</g>
    <g fill="none" stroke="#f5e3b5" stroke-width="1.3" stroke-dasharray="4 2">${e}</g>
    <g ${Yi}>${Rt("M254 -1V505M258 -1V505",'stroke-width="1.4"')}
      ${Wi(76,a=>Rt(`M252 ${a*6.7}h8`))}
      ${Rt("M250 237V289M262 237V289",'stroke-width="2.8"')}</g>
    <g fill="currentColor">
      ${Wi(5,a=>`<rect x="202" y="${375+a*15}" width="10" height="12"/><rect x="231" y="${374+a*16}" width="13" height="10"/>`)}
      ${Rt("M192 51h26v11h-26zM198 44h13v6h-13z")}
    </g>
    <g transform="translate(378 56)" ${Yi}>
      <circle r="25"/><circle r="21" stroke-dasharray="1 3"/>
      ${Wi(8,a=>`<g transform="rotate(${a*45}) scale(${a%2?.6:1})">${Rt("M-5 0L0 -32L5 0")}${Rt("M-5 0L0 -32V0Z",'fill="currentColor"')}</g>`)}
      <text y="-35" text-anchor="middle" fill="currentColor" stroke="none">N</text>
    </g>
    ${n(-5,-175,168,86,"폐제재소")}
    ${n(-36,0,146,302,"버드나무 여울")}
    ${n(30,0,302,242,"철교")}
    ${n(-7,120,160,413,"보안관 사무소")}
    ${n(7,106,296,388,"마구간")}
    ${n(7,146,296,447,"인쇄소")}
    ${i.witness||i.ending?n(-6,143,164,451,"우물가의 메이"):""}
    ${i.tracks?n(-9,-32,307,199,"편자 자국","#802921"):""}
    ${i.cloth?n(-21.7,-62,131,184,"찢긴 천","#802921"):""}
    ${i.ink?n(1,3,299,281,"붉은 잉크","#802921"):""}
    <g transform="translate(${s} ${r})">
      <circle r="11" stroke="#8e2319" stroke-width="2" fill="#f6db99"/>
      <circle r="6" fill="#a93022"/>
      ${Rt("M0 -15V-9M0 9V15M-15 0H-9M9 0H15",'stroke="#8e2319" stroke-width="2"')}
    </g>
    <text x="14" y="487" style="font:italic 20px Georgia">Mercy Creek</text>
    <circle cx="334" cy="481" r="5" fill="#a93022"/><text x="346" y="487" style="font-size:16px">현재 위치</text>
  `)}function u2(){return mo(410,100,`
    <g opacity=".8">
      ${Vi(35,5,1.35,72)}${Vi(121,16,1.1,63)}${Vi(245,12,1,74)}
      ${ei(54,46,10,91)}${ei(159,56,11,83)}${ei(300,48,10,38)}
    </g>
    <g ${Yi}>
      ${Rt("M20 58Q92 49 145 66T293 61T392 64M14 75Q76 57 133 74T281 72T398 76M88 93Q145 74 209 92M294 90Q313 86 366 88")}
      ${Wi(25,i=>Rt(`M${i*14+32} ${68+Math.round(Math.sin(i*.54)*5+i%4*2)}l-19 5`))}
      ${Rt("M234 57V38L251 26L266 38H311V61M266 38V57M251 26H295L311 38M280 26V11H287V26M283 10Q301 -1 316 8T355 8M242 56V42H252V58")}
      ${Wi(9,i=>Rt(`M${233+i*2} ${38-1.3*i}l16 0`))}
      ${Wi(6,i=>Rt("M266 "+(40+i*3)+"h43"))}
      <g transform="translate(267 59)"><circle r="17" fill="#dbbd83"/><circle r="14"/>
      ${Wi(14,i=>Rt("M0 -3V-16",`transform="rotate(${i*360/14})"`))}</g>
      ${Tr(44,69,3.1)}${Tr(29,68,2.3)}${Tr(367,65,2.8)}${Tr(348,66,1.8)}
    </g>`)}function d2(){return mo(100,100,`<g ${Yi} transform="translate(50 50)">
    <circle r="46" stroke-width="3"/><circle r="40" stroke-width="4" stroke-dasharray="1.5 4"/>
    <circle r="33" stroke-width="1.5"/>
    ${Rt("M0 -31 L7 -9 30 -9 12 4 19 26 0 13 -19 26 -12 4 -30 -9 -7 -9Z",'fill="currentColor"')}
    <circle r="9" fill="#ddc388" stroke="none"/>
    <text text-anchor="middle" y="4" font-size="12" font-weight="bold" stroke="none" fill="currentColor">M</text>
  </g>`)}function dd(i){const e=mo(200,77,`
    <g ${Yi}>
      ${Rt("M8 38C43 55 85 -9 51 9C32 19 21 43 61 29C77 23 23 38 18 54C15 70 51 53 60 45M66 50L66 48M42 24C68 2 97 13 87 60Q104 43 130 7C144 -9 147 13 118 34C96 50 102 61 118 46C129 34 120 33 111 42Q102 56 123 40Q115 57 130 44C160 16 166 -5 146 20C130 39 123 65 158 36C164 25 145 36 147 45C149 54 159 50 191 25",'stroke-width="2.2"')}
      ${Rt("M22 67Q105 44 186 60M41 69Q135 52 162 65",'stroke-width="1.5"')}
    </g>`);return`<div class="ld-sign"><span>${i}</span>
    <div aria-label="E. Vale 서명">${e}</div></div>`}function p2(i){const e=[i.ink&&"마른 개울에 물이 돈다. 붉은 자국을 손끝으로 비벼 보니 잉크 냄새가 났다.",i.stable&&"마구간 주인 말로는 토비가 빌린 말의 왼쪽 뒷편자가 깨졌다.",i.tracks&&"왼쪽에 홈이 난 발굽 자국이 북쪽으로 이어진다.",i.witness&&!i.proof&&!i.law&&"메이가 제재소 수문이 열렸다고 했다.",i.cloth&&"울타리의 천에도 그 붉은 잉크가 묻었다. 북쪽에서 물레가 돈다.",i.law&&!i.proof&&"토비를 넘기면 48달러 빚을 지워 준단다. 말의 압류표를 뗄 수 있다.",i.proof&&"토비가 내민 교정쇄. 물도 급료도 회사로 흘러갔다. 보안관은 왜 입을 다물었을까?"].filter(Boolean);return`<span class="ld-fine">A LETTER CARRIER’S FIELD BOOK</span>
    <h2>넬의 수첩</h2>
    <div class="ld-art">${u2()}</div>
    <div class="ld-notes">
    ${e.length?e.map(t=>`<p>${t}</p>`).join(""):"<p>밤새 비 한 방울 안 왔는데 개울에서 물소리가 난다. 말도 무언가 맡은 모양이다.</p><p>북쪽 둑에 내려가 볼까. 남쪽 마을에서는 벌써 종이 울린다.</p>"}
    </div>
    <div class="ld-debt">${i.ending==="law"?"빚 청산 · 인쇄소 봉쇄":i.ending==="print"?"호외 발행 · 남은 빚 $48":"마구간에 갚을 돈　$48"}</div>`}function m2(i){return`<div class="ld-framed">
    <span class="ld-fine">★　MERCY CREEK COUNTY　★</span>
    <h2>SHERIFF’S OFFICE</h2>
    <div class="ld-sub"><b>제 48 호</b>　1894년 늦여름　<b>${i.law?"원본":"보관용 사본"}</b></div>
    <h3>인쇄공 인도 의뢰서</h3>
    <p>철도 노동자의 급료를 훔친 혐의로 인쇄공 토비를 수배한다. 신병을 확보하는 즉시 보안관 사무소로 인도할 것.</p>
    <p>${i.law?"우편 기수 넬이 그를 데려올 경우, 마구간에 진 빚 전액을 본관이 대신 갚는다.":"토비를 데려오는 우편 기수에게는 아래 금액을 수고비로 지급할 것을 약속한다."}</p>
    <div class="ld-price">FORTY-EIGHT DOLLARS <strong>$48</strong></div>
    <div class="ld-seal">${d2()}</div>
    ${dd("보안관 서명")}
    </div>`}function g2(){return`<div class="ld-proof">
    <span class="ld-fine">EST. 1886   ❖   THE INDEPENDENT WEEKLY</span>
    <h2>The Mercy Press</h2>
    <div class="ld-sub"><b>호외</b>　　　　머시 크리크　　　　<b>교정쇄</b></div>
    <h3>누가 물을 훔쳤나</h3>
    <p>철도회사는 농가의 수로를 막고 기관차 급수탑으로 물길을 돌렸다. 농부들에게 돌아갈 물은 한 방울도 남지 않았다.</p>
    <p>장부에는 급료를 지급했다고 적혀 있다. 회사가 숨긴 전표는 달랐다.</p>
    <div class="ld-receipt">급료 전액을 수로 공사비로 전용함</div>
    ${dd("전표 승인자")}
    </div>`}let Ca;function b2(){if(Ca)return Ca;const i=document.createElement("canvas");i.width=i.height=280;const e=i.getContext("2d"),t=en(431),n=e.createImageData(280,280);for(let s=0;s<n.data.length;s+=4)n.data[s]=65,n.data[s+1]=39,n.data[s+2]=13,n.data[s+3]=t()**4*55;e.putImageData(n,0,0),e.strokeStyle="rgba(85,52,19,.10)";for(let s=0;s<680;s++){e.beginPath(),e.lineWidth=t();const r=t()*280,a=t()*280;e.moveTo(r,a),e.lineTo(r+t()*10-5,a+t()*4-2),e.stroke()}return Ca="url("+i.toDataURL()+")",Ca}let Hs;function ru(){Hs&&(Hs.events.abort(),Hs.overlay.remove(),Hs.previous?.focus?.({preventScroll:!0}),Hs=null)}function v2(i,e){ru();const t=document.createElement("section"),n=document.activeElement,s=new AbortController,r={signal:s.signal};Hs={overlay:t,events:s,previous:n},t.id="mc-ledger",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","넬의 여행 기록"),t.style.setProperty("--fibre",b2());const a=!!(i.law||i.proof);let o=i.page==="map"||!a,l=!1,c=!1;t.innerHTML=`<div class="ld-desk">
    <header>
      <div class="ld-logo">MERCY CREEK <small>✦　1894</small></div>
      <button data-action="map">지도와 수첩</button>
      ${a?'<button data-action="papers">의뢰서'+(i.proof?"와 교정쇄":"")+"</button>":""}
      <button data-action="close">덮기 <kbd>Esc</kbd></button>
    </header>
    <div class="ld-binding">
      <div class="ld-spread" aria-live="polite"></div>
    </div>
    <footer></footer>
  </div>`,document.body.appendChild(t);const f=m=>t.querySelector(m),h=f(".ld-spread"),u=()=>t.style.setProperty("--fit",Math.min(innerWidth/1080,innerHeight/728,1.6));function d(){h.classList.toggle("ld-compare",l),f("footer").innerHTML=o||!i.proof?`<span>${a?"<kbd>←</kbd> <kbd>→</kbd>　쪽 넘기기":"여정에서 발견한 단서를 이곳에 적는다."}</span>`:l?'<span>두 서명 모두 E. 베일이다. 보안관은 돈의 행방을 알고 있었다.</span><button data-action="compare">표시 지우기</button>':'<button data-action="compare"><kbd>Space</kbd>　두 서명 대조하기</button>'}function g(){t.querySelectorAll("header [data-action]:not([data-action=close])").forEach(v=>{v.setAttribute("aria-pressed",String(v.dataset.action===(o?"map":"papers")))});const m=o?`<div class="ld-map">${f2(i)}</div>`:m2(i),p=!o&&i.proof?g2():p2(i);h.innerHTML=`<article>${m}</article><article>${p}</article>`,d()}function b(m){m==="close"?(ru(),e?.()):m==="compare"?!o&&i.proof&&(l=!l,d(),f("footer button")?.focus({preventScroll:!0})):a&&o!==(m==="map")&&(o=m==="map",l=!1,g(),f("button[data-action="+m+"]")?.focus({preventScroll:!0}))}t.addEventListener("click",m=>{const p=m.target.closest("button");p?b(p.dataset.action):m.target.closest(".ld-sign")&&b("compare")},r),window.addEventListener("keydown",m=>{if(!(m.ctrlKey||m.altKey||m.metaKey)&&(m.stopImmediatePropagation(),m.preventDefault(),!m.repeat&&(m.code==="Escape"&&b("close"),(m.code==="Enter"||m.code==="NumpadEnter")&&(b(c&&document.activeElement?.dataset.action||"close"),c=!1),m.code==="KeyM"&&b("map"),(m.code==="ArrowLeft"||m.code==="ArrowRight")&&b(o?"papers":"map"),m.code==="Space"&&(b(c&&document.activeElement?.dataset.action||"compare"),c=!1),m.code==="Tab"))){c=!0;const p=[...t.querySelectorAll("button")],v=p.indexOf(document.activeElement)+(m.shiftKey?-1:1);p[(v+p.length)%p.length].focus()}},{...r,capture:!0}),window.addEventListener("resize",u,r),u(),g(),f("button[aria-pressed=true]").focus({preventScroll:!0})}const Ke=i=>document.getElementById(i),{PI:pd,abs:ks,cos:x2,sin:_2,round:gc}=Math,Fe=Ke("compass").getContext("2d"),y2=[0,1].map(i=>{const e=document.createElement("div");return e.className="way"+(i?" extra":""),Ke("markers").append(e),e}),Os=new N;function Pa(i,e,t,n){Fe.beginPath(),Fe.arc(0,0,i,0,2*pd),n&&(Fe.fillStyle=n,Fe.fill()),Fe.strokeStyle=e,Fe.lineWidth=t,Fe.stroke()}function cs(i,e,t){Fe.beginPath();for(const n of i)Fe.lineTo(n[0],n[1]);Fe.strokeStyle=e,Fe.lineWidth=t,Fe.stroke()}function M2(i,e,t){const n="#362618",s="#f0cd88";Fe.setTransform(1,0,0,1,207,207),Fe.clearRect(-207,-207,414,414),Pa(191,n,6,"#1f1a14ee"),Pa(182,s,2),Fe.save(),Fe.rotate(-e),Pa(151,"#b09367",3,"#dbbf87"),Fe.save(),Fe.clip(),Fe.scale(2.18,2.18),Fe.translate(-i.x,-i.z);const r=[];for(let a=-150;a<=150;a+=2)r.push([a,Ln(a)]);cs(r,"#776e50",11),cs(r,"#6e9390",9);for(const a of Tl)cs(a,"#9e794f",2.9),cs(a,"#ffe0a2",1.52);cs([[30,-300],[30,300]],n,1.7),Fe.setLineDash([1,2]),cs([[30,-300],[30,300]],n,3.2),Fe.setLineDash([]),Fe.fillStyle="#71523b";for(let a=0;a<6;a++)for(const o of[-19,9])Fe.fillRect(o,101+a*13,10,9);Fe.fillRect(-16,-193,19,13);for(const a of["stable","law","print","proof","witness"])Fe.save(),Fe.translate(...wn[a].slice(0,2)),Pa(2,"#f5db9d",.7,n),Fe.restore();Fe.restore(),Fe.fillStyle=s,Fe.textAlign="center",Fe.textBaseline="middle",Fe.font="bold 23px Georgia";for(let a=0;a<48;a++)a%12===0?Fe.fillText("NESW"[a/12],0,-166):cs([[0,-154],[0,-(a%3?159:166)]],s,1.8),Fe.rotate(pd/24);t.forEach((a,o)=>{const l=kr(i,wn[a]),c=bt(ms(i,wn[a])*2.18,19,138);Fe.save(),Fe.translate(_2(l)*c,-x2(l)*c),Fe.rotate(.785),Fe.fillStyle=o?"#8c3021":"#ffe494",Fe.strokeStyle=n,Fe.lineWidth=4,Fe.fillRect(-9,-9,18,18),Fe.strokeRect(-9,-9,18,18),Fe.restore()}),Fe.rotate(i.yaw),Fe.beginPath(),Fe.moveTo(0,-19),Fe.lineTo(12,14),Fe.lineTo(0,9),Fe.lineTo(-12,14),Fe.closePath(),Fe.fillStyle=n,Fe.fill(),Fe.lineWidth=2,Fe.strokeStyle="#fff2d3",Fe.stroke(),Fe.restore()}function Sr(i,e){Ke(i).textContent!==e&&(Ke(i).textContent=e)}function bc(i,e){Ke(i).innerHTML!==e&&(Ke(i).innerHTML=e)}function Sl(i,e,t,n){if(Ke("hud").hidden=!!(n.hide||n.talk||n.pause||n.fail||n.book||e.inspecting),Ke("hud").hidden)return;const[s,r,...a]=Dd(i),o=cu(i),l=i.phase==="chase";Sr("title",s),Sr("goal",r),Sr("act",i.ending?"EPILOGUE":i.phase==="choose"?"THE VERDICT":l?"THE PURSUIT":"MERCY CREEK"),M2(i,t,a),y2.forEach((f,h)=>{const u=a[h];if(f.hidden=!0,!u)return;const d=wn[u],g=ms(i,d);if(g<6||ks(io(t,kr(i,d)))>1.25||(Os.set(d[0],ft(...d)+1.93,d[1]).project(e.camera),ks(Os.x)>.9||ks(Os.y)>.78||Os.z>1))return;f.hidden=!1,f.style.left=50+Os.x*50+"%",f.style.top=50-Os.y*50+"%";const b=d[2]+"　"+gc(g)+" m<i></i>";f.innerHTML!==b&&(f.innerHTML=b)});const c=ks(i.speed);Sr("pace",i.z>=89?"MERCY":i.z<-156?"MILL":i.x>21&&ks(i.z)<28?"RAIL":ks(i.z)<18?"CREEK":"PRAIRIE"),Sr("gait",i.mounted?c>8?"전력 질주":c>5?"구보":c>3?"속보":i.speed<0?"후진":c>.12?"평보":"클로버":"넬"),Ke("energy").style.width=100*i.stamina+"%",Ke("energy").style.background=i.stamina<.2?"#d25028":"",bc("mountHint",l?"마을까지 "+gc(ms(i,wn.home))+" m":i.mounted?"<kbd>F</kbd> 내리기":Math.hypot(i.x-i.horseX,i.z-i.horseZ)<3.8?"<kbd>F</kbd> 말 타기":"<kbd>H</kbd> 말 부르기"),Ke("danger").hidden=!l,l&&(Ke("danger").querySelector("span").textContent=gc(3+(1-i.danger)*19)+" m",Ke("danger").querySelector(".meter div").style.width=100*i.danger+"%"),bc("context",o?"<kbd>E</kbd>"+(i.phase==="read"&&o==="proof"?"마을로 출발":wn[o][2]+(["ink","cloth","tracks","print"].includes(o)?" 조사":" 대화")):""),bc("tips",l?"<kbd>Shift</kbd> 질주　<kbd>S</kbd> 제동":i.travel<35?"<kbd>W</kbd> 전진　<kbd>A</kbd><kbd>D</kbd> 회전　<kbd>Shift</kbd> 질주　드래그로 둘러보기":"")}const md="mercy-creek-v1",ri=new Set,gn=h2();let $e=Ld(localStorage.getItem(md)),_t,La=!1,Xi=null,gd=!1,wl,eo=[],bd=0;const Ve={talk:null,pause:!1,fail:!1,book:!1,hide:!1},Ys=()=>Ve.talk||Ve.pause||Ve.fail||Ve.book;function ai(i){Ke("toast").textContent=i,Ke("toast").style.opacity=1,clearTimeout(wl),wl=setTimeout(()=>Ke("toast").style.opacity=0,3300)}function Ai(){if(!Ve.fail)try{localStorage.setItem(md,Pd($e)),bd=$e.time}catch{ai("이 브라우저에서 저장할 수 없습니다")}}function Ar(i){ri.clear(),Ve.pause=i,Ke("pause").hidden=!i,Ke("reset").textContent="새로운 여정",i&&Ai()}function to(i=!1){ri.clear(),Ve.book=!0,gn.cue("paper"),v2({...$e,page:i?"map":""},()=>{Ve.book=!1,gn.cue("paper"),$e.phase==="read"&&ai("토비에게 다시 말을 걸어 출발하세요")})}function S2(){const i=cu($e);if(!i){ai("조금 더 가까이 다가가세요");return}ri.clear(),$e.speed=0,Ve.talk=i,Xi={text:Id($e,i),line:0},gn.cue(["ink","cloth","tracks"].includes(i)?"clue":"talk"),Ke("talk").hidden=!1,vd()}function vd(){const i=Ke("talk");i.querySelector("h2").textContent=wn[Ve.talk][2],i.querySelector("p").textContent=Xi.text[Xi.line],i.querySelector("footer").innerHTML="<kbd>E</kbd> "+(Xi.line<Xi.text.length-1?"다음":$e.phase==="choose"?"선택 확정":"계속")+"　 <kbd>Esc</kbd> 물러나기"}function El(i=!1){if(!i&&++Xi.line<Xi.text.length){vd();return}const e=Ve.talk;if(Ve.talk=null,Ke("talk").hidden=!0,Xi=null,i)return;const t=Ud($e,e);Ai(),t==="epilogue"&&(gn.cue("finish"),ai("여정 완료　·　비가 지운 길")),t==="book"&&to(),t==="ride"&&(_t.reset(Math.PI),ai("남쪽으로 달려요!　Shift + W")),t==="end"&&(gn.cue("finish"),_t.reset($e.yaw),ai("다음 날 아침　·　"+($e.ending==="print"?"첫 호외가 나오다":"인쇄소가 문을 닫다")))}function xd(){ri.clear(),lu($e),Ve.fail=!1,Ke("lost").hidden=!0,_t.reset($e.yaw),Ai()}function w2(i){if(!_t||Ve.book)return;gn.start();const e=i.code;if(!i.repeat){if(Ve.fail){(e==="Enter"||e==="KeyE"||e==="Space")&&xd();return}if(Ve.talk){e==="Escape"?El(!0):["KeyE","Enter","Space"].includes(e)&&El();return}if(e==="Escape"&&_t.inspecting&&!Ve.pause){_t.inspect($e);return}if(e==="Escape"){Ar(!Ve.pause);return}if(!Ve.pause&&!(Ve.climb&&["KeyE","KeyF","KeyH"].includes(e))){if(e==="KeyZ"&&!Ve.climb){_t.inspect($e)?(Ve.photo&&(Ve.hide=!1),Ve.photo=!1):ai("클로버 곁에 멈추면 가까이 볼 수 있습니다");return}if(ri.add(e),e==="KeyF"){const t={...$e};if(Nd($e,_t.blocks)){const n=$e.mounted?t:$e;Ve.climb={x:n.x,z:n.z,yaw:n.yaw,ground:ft(n.x,n.z),elapsed:0,lift:$e.mounted?0:1},gn.cue("mount"),Ai()}else ai($e.phase==="chase"?"추격 중에는 내릴 수 없습니다":"말 가까이의 평지에서 시도하세요")}e==="KeyH"&&!$e.mounted&&(gn.cue("whistle"),$e.call=!0),e==="KeyE"&&S2(),e==="KeyP"&&(Ve.photo=!Ve.photo,Ve.hide=Ve.photo),e==="KeyV"&&(Ve.hide=!Ve.hide),(e==="KeyM"||e==="KeyJ")&&to(e==="KeyM")}}}function E2(){const i=Ke("quality");i.value=_t.quality,i.disabled=!_t.canHDR,i.onchange=()=>{_t.setQuality(i.value),no=!1},addEventListener("resize",()=>{no=!1});for(const e of["sens","volume"]){const t=Ke(e);t.value=localStorage.getItem("mc-"+e)??t.value,t.oninput=()=>localStorage.setItem("mc-"+e,t.value)}addEventListener("keydown",w2),addEventListener("keyup",e=>ri.delete(e.code)),addEventListener("blur",()=>{ri.clear(),La=!1}),document.addEventListener("visibilitychange",()=>{document.hidden&&(ri.clear(),Ai(),Ys()||Ar(!0),gn.update(.01,{...$e,volume:0,paused:!0}))}),addEventListener("pagehide",Ai),addEventListener("pointerdown",()=>gn.start()),Ke("game").onpointerdown=e=>{La=!0,Ke("game").setPointerCapture(e.pointerId)},addEventListener("pointerup",()=>La=!1),addEventListener("pointermove",e=>{!Ys()&&La&&_t.orbit(e.movementX*.005*Ke("sens").value,e.movementY*.004*Ke("sens").value)}),Ke("game").onwheel=e=>{Ys()||_t.zoom(Math.sign(e.deltaY)*.104)},Ke("talk").onclick=()=>El(),Ke("retry").onclick=xd,Ke("menuBtn").onclick=()=>Ar(!0),Ke("bookBtn").onclick=()=>to(),Ke("mapBtn").onclick=()=>to(!0),Ke("resume").onclick=()=>Ar(!1),Ke("reset").onclick=()=>{if(Ke("reset").textContent==="새로운 여정"){Ke("reset").textContent="저장 덮어쓰고 시작";return}clearTimeout(wl),Ke("toast").style.opacity=0,$e=_c(),Ai(),Ar(!1),Ve.photo=!1,Ve.climb=null,Ve.hide=!1,_t.reset(1.02,.13)}}function T2(i){if(Ve.climb){const n=Ve.climb;n.elapsed+=i;const s=ht(0,.79,n.elapsed);n.lift=$e.mounted?s:1-s,s>=1&&(Ve.climb=null);return}const e=(...n)=>n.some(s=>ri.has(s)),t={forward:+e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),steer:+e("KeyD","ArrowRight")-e("KeyA","ArrowLeft"),run:e("ShiftLeft","ShiftRight"),slow:e("KeyC"),trot:e("KeyX")};for(;i>1e-6;){const n=Math.min(.016666666666666666,i);i-=n;const s=Fd($e,t,_t.blocks,n);if(s==="caught"){ri.clear(),gn.cue("fail"),Ve.fail=!0,Ke("lost").hidden=!1;return}s==="escape"&&(gn.cue("finish"),ai("따돌렸다. 이제 토비의 운명은 내 손에 달렸다."),Ai())}$e.time-bd>4&&$e.phase!=="chase"&&Ai()}let Ha,no=!1;function _d(i){const e=Math.max(0,i-Ha),t=Math.min(.1,e*.001);if(Ha=Math.max(Ha,i),Ys()||(T2(t),gd&&eo.length<1e4&&eo.push(e)),!Ys()||!no||Ve.talk){const n=_t.draw(t,$e,Ve);Sl($e,_t,n.yaw,Ve),gn.update(t,{...$e,...n,volume:+Ke("volume").value,paused:Ve.pause||Ve.fail||Ve.book,chase:$e.phase==="chase",surface:kd($e)})}else Sl($e,_t,0,Ve);no=Ys(),requestAnimationFrame(_d)}async function A2(i){i("넬과 클로버, 초원을 준비합니다"),_t=await a2(Ke("game")),$e.time>0&&_t.reset($e.yaw),i("철교와 마을을 불러옵니다"),await _t.preload(i),_t.draw(0,$e,Ve);const e=_t.draw(0,$e,Ve);Sl($e,_t,e.yaw,Ve),Ke("gate").classList.add("present"),await _t.present(),E2(),gn.start();const t=performance.now();Ha=t,$e.time>0&&$e.phase!=="chase"&&ai("저장된 여정을 이어갑니다"),requestAnimationFrame(_d),gd=!0,location.search.includes("measure")&&(window.mercy={get state(){return{...$e}},get ui(){return{...Ve}},get frames(){return eo.slice()},resetFrames(){eo=[]},info:()=>_t.info(),gpu:_t.gpu,ready:t,blocks:_t.blocks})}const C2=Object.freeze(Object.defineProperty({__proto__:null,boot:A2},Symbol.toStringTag,{value:"Module"}));export{mh as A,ct as B,Ae as C,kt as D,Je as F,Vn as G,Fu as L,Si as M,Gs as N,rg as P,Dn as R,Ct as S,Bu as T,Ol as U,Te as V,Qt as a,ut as b,At as c,Ql as d,tr as e,nn as f,Yn as g,Qs as h,ql as i,C2 as j,Nf as m};
